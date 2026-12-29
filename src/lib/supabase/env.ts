export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      url.startsWith("https://") &&
      !url.includes("your-project") &&
      key.length > 20
  );
}

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.AI_PROVIDER && process.env.AI_API_KEY);
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function isMapsConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_MAPS_API_KEY);
}

export function getIntegrationsStatus() {
  return {
    supabase: isSupabaseConfigured(),
    razorpay: isRazorpayConfigured(),
    razorpayMode:
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.startsWith("rzp_live_")
        ? "live"
        : isRazorpayConfigured()
          ? "test"
          : "unconfigured",
    ai: isAiConfigured(),
    aiProvider: process.env.AI_PROVIDER || null,
    email: isEmailConfigured(),
    maps: isMapsConfigured(),
  };
}
