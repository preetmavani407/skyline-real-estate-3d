-- ============================================================================
-- SKYLINE — 3D Real Estate & Apartment Booking Platform
-- Migration 004: Payment Verification, Cancellation & Site-Visit Hardening
-- ============================================================================

-- 1. Harden confirm_booking_payment:
--    - Validate positive amount & valid payment_type
--    - Reconcile pre-created 'created' order row instead of duplicating rows
--    - Handle expired reservation edge case cleanly (flag for refund if unit taken)
create or replace function public.confirm_booking_payment(
  p_booking_id bigint,
  p_gateway_order_id text,
  p_gateway_payment_id text,
  p_gateway_signature text,
  p_amount_paise bigint,
  p_payment_type text,
  p_idempotency_key text,
  p_is_test_mode boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings%rowtype;
  v_existing public.booking_payments%rowtype;
  v_pending public.booking_payments%rowtype;
  v_apt public.apartments%rowtype;
  v_receipt_ref text;
  v_amount_inr bigint;
  v_new_paid bigint;
begin
  if p_amount_paise is null or p_amount_paise <= 0 then
    raise exception 'Payment amount must be greater than zero' using errcode = '22023';
  end if;

  if p_payment_type not in ('token', 'down_payment', 'installment', 'full_payment') then
    raise exception 'Invalid payment type' using errcode = '22023';
  end if;

  v_amount_inr := p_amount_paise / 100;

  -- Idempotency check on already-captured payment
  select * into v_existing
  from public.booking_payments
  where status = 'captured'
    and (gateway_payment_id = p_gateway_payment_id or idempotency_key = p_idempotency_key)
  limit 1;

  if found then
    return jsonb_build_object(
      'idempotent', true,
      'receipt_ref', v_existing.receipt_ref,
      'payment_id', v_existing.id
    );
  end if;

  select * into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking not found' using errcode = 'P0002';
  end if;

  perform pg_advisory_xact_lock(77001, v_booking.apartment_id::integer);

  select * into v_apt
  from public.apartments
  where id = v_booking.apartment_id
  for update;

  -- Prevent confirming an expired booking if another customer already locked/booked the flat
  if v_booking.status = 'expired' and v_apt.status <> 'available' then
    raise exception 'Hold expired and apartment is no longer available; initiate refund for payment %', p_gateway_payment_id
      using errcode = '23505';
  end if;

  v_receipt_ref := 'RCP-' || to_char(timezone('utc', now()), 'YYYYMMDD') || '-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6));

  -- Reuse server-created pending row when gateway_order_id matches
  select * into v_pending
  from public.booking_payments
  where booking_id = v_booking.id
    and gateway_order_id = p_gateway_order_id
    and status = 'created'
  order by id desc
  limit 1;

  if found then
    update public.booking_payments
    set receipt_ref = v_receipt_ref,
        gateway_payment_id = p_gateway_payment_id,
        gateway_signature = p_gateway_signature,
        amount_paise = p_amount_paise,
        status = 'captured',
        is_test_mode = p_is_test_mode,
        paid_at = timezone('utc', now())
    where id = v_pending.id;
  else
    insert into public.booking_payments (
      booking_id, user_id, receipt_ref, payment_type, amount_paise, currency,
      gateway, gateway_order_id, gateway_payment_id, gateway_signature,
      status, idempotency_key, is_test_mode, paid_at
    ) values (
      v_booking.id, v_booking.user_id, v_receipt_ref, p_payment_type, p_amount_paise, 'INR',
      'razorpay', p_gateway_order_id, p_gateway_payment_id, p_gateway_signature,
      'captured', p_idempotency_key, p_is_test_mode, timezone('utc', now())
    );
  end if;

  v_new_paid := v_booking.amount_paid + v_amount_inr;

  update public.bookings
  set amount_paid = v_new_paid,
      status = 'confirmed',
      payment_status = case when v_new_paid >= total_payable then 'paid' else 'partially_paid' end,
      confirmed_at = coalesce(confirmed_at, timezone('utc', now()))
  where id = v_booking.id;

  update public.apartments
  set status = 'booked',
      reserved_by = v_booking.user_id,
      reserved_until = null
  where id = v_booking.apartment_id;

  insert into public.notifications (user_id, title, body, category, link_url)
  values (
    v_booking.user_id,
    'Booking Confirmed — ' || v_booking.booking_ref,
    format('Payment verified (Receipt %s). Your apartment booking is confirmed.', v_receipt_ref),
    'payment',
    '/booking-confirmation?ref=' || v_booking.booking_ref
  );

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, new_values)
  values (
    v_booking.user_id, 'payment.verified', 'booking', v_booking.id::text,
    jsonb_build_object(
      'receipt_ref', v_receipt_ref,
      'gateway_payment_id', p_gateway_payment_id,
      'payment_type', p_payment_type,
      'amount_inr', v_amount_inr
    )
  );

  return jsonb_build_object(
    'idempotent', false,
    'receipt_ref', v_receipt_ref,
    'booking_ref', v_booking.booking_ref,
    'amount_inr', v_amount_inr
  );
end;
$$;

revoke execute on function public.confirm_booking_payment(bigint, text, text, text, bigint, text, text, boolean) from public, anon, authenticated;
grant execute on function public.confirm_booking_payment(bigint, text, text, text, bigint, text, text, boolean) to service_role;

-- 2. Admin atomic cancellation/refund resolution RPC
create or replace function public.resolve_booking_cancellation(
  p_booking_id bigint,
  p_approve boolean,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_booking public.bookings%rowtype;
begin
  if v_actor is null or not private.is_admin() then
    raise exception 'Admin authorization required' using errcode = '42501';
  end if;

  select * into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking not found' using errcode = 'P0002';
  end if;

  if p_approve then
    update public.bookings
    set status = 'cancelled',
        cancelled_at = timezone('utc', now()),
        cancellation_reason = coalesce(p_note, cancellation_reason, 'Approved by admin')
    where id = v_booking.id;

    update public.apartments
    set status = 'available',
        reserved_by = null,
        reserved_until = null
    where id = v_booking.apartment_id;

    insert into public.notifications (user_id, title, body, category, link_url)
    values (
      v_booking.user_id,
      'Cancellation Approved — ' || v_booking.booking_ref,
      'Your booking cancellation has been processed and any eligible refund will be initiated.',
      'booking',
      '/dashboard/bookings'
    );
  else
    update public.bookings
    set status = case when v_booking.amount_paid > 0 then 'confirmed' else 'reserved' end
    where id = v_booking.id;
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, new_values)
  values (
    v_actor,
    case when p_approve then 'booking.cancelled' else 'booking.cancellation_rejected' end,
    'booking',
    v_booking.id::text,
    jsonb_build_object('note', p_note)
  );

  return jsonb_build_object('booking_id', v_booking.id, 'approved', p_approve);
end;
$$;

revoke execute on function public.resolve_booking_cancellation(bigint, boolean, text) from public, anon;
grant execute on function public.resolve_booking_cancellation(bigint, boolean, text) to authenticated;
