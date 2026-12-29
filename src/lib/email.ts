import { isEmailConfigured } from "@/lib/supabase/env";

export interface EmailResult {
  sent: boolean;
  provider?: "resend";
  id?: string;
  reason?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Send transactional emails via Resend HTTP API.
 * Strictly fails open with `{ sent: false, reason: "unconfigured" }` when
 * RESEND_API_KEY / EMAIL_FROM are not configured — never fabricates delivery.
 */
export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  heading: string;
  bodyLines: string[];
  ctaLabel?: string;
  ctaUrl?: string;
}): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    return { sent: false, reason: "Email service not configured (RESEND_API_KEY / EMAIL_FROM missing)" };
  }

  const linesHtml = params.bodyLines
    .map(
      (line) =>
        `<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(line)}</p>`
    )
    .join("");

  const safeUrl =
    params.ctaUrl && /^https?:\/\//i.test(params.ctaUrl)
      ? params.ctaUrl
      : undefined;

  const ctaHtml =
    params.ctaLabel && safeUrl
      ? `<p style="margin:24px 0 0;"><a href="${escapeHtml(safeUrl)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#C9A96E;color:#0B1324;text-decoration:none;font-size:13px;font-weight:700;">${escapeHtml(params.ctaLabel)}</a></p>`
      : "";

  const html = `
  <div style="background:#FAF8F4;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden;">
      <div style="background:#0B1324;padding:24px 28px;border-bottom:2px solid #C9A96E;">
        <div style="font-size:16px;letter-spacing:0.24em;font-weight:700;color:#ffffff;">SKYLINE</div>
        <div style="font-size:11px;letter-spacing:0.14em;color:#DFC491;margin-top:4px;">Discover. Visualize. Select. Book.</div>
      </div>
      <div style="padding:28px;">
        <h1 style="margin:0 0 16px;font-size:20px;color:#0B1324;">${escapeHtml(params.heading)}</h1>
        ${linesHtml}
        ${ctaHtml}
      </div>
      <div style="padding:16px 28px;background:#F4EFE6;font-size:11px;color:#64748B;">
        This transactional alert was issued by SKYLINE Real Estate India. Do not share OTPs or payment secrets.
      </div>
    </div>
  </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [params.to],
        subject: params.subject,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return { sent: false, reason: `Resend HTTP ${res.status}` };
    }
    const data = (await res.json()) as { id?: string };
    return { sent: true, provider: "resend", id: data.id };
  } catch {
    return { sent: false, reason: "Email provider request timed out or failed" };
  }
}
