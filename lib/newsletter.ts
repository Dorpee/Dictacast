/**
 * E-mail-safe newsletter HTML (tables + inline styles), ready to paste into
 * Mailchimp, Klaviyo, Flodesk or any ESP via the "Copy HTML" button.
 */

export interface NewsletterInput {
  clinicName: string;
  brandColor: string;
  accentColor: string;
  subject: string;
  preheader?: string;
  greeting: string;
  sections: { heading: string; body: string }[];
  ctaText: string;
  ctaUrl: string;
  footer?: string;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function renderNewsletterHtml(n: NewsletterInput): string {
  const sections = n.sections
    .map(
      (s) => `
          <tr><td style="padding:0 40px 24px 40px;">
            <h2 style="margin:0 0 8px 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:normal;color:${n.brandColor};">${esc(s.heading)}</h2>
            <p style="margin:0;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#374151;">${esc(s.body)}</p>
          </td></tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(n.subject)}</title></head>
<body style="margin:0;padding:0;background:#F5F6F8;">
  <span style="display:none;max-height:0;overflow:hidden;">${esc(n.preheader || "")}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F6F8;">
    <tr><td align="center" style="padding:32px 12px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;">
        <tr><td style="background:${n.brandColor};padding:28px 40px;">
          <span style="font-family:Georgia,'Times New Roman',serif;font-size:24px;color:#ffffff;">${esc(n.clinicName)}</span>
        </td></tr>
        <tr><td style="height:4px;background:${n.accentColor};line-height:4px;font-size:0;">&nbsp;</td></tr>
        <tr><td style="padding:36px 40px 16px 40px;">
          <h1 style="margin:0 0 12px 0;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:normal;line-height:1.2;color:${n.brandColor};">${esc(n.subject)}</h1>
          <p style="margin:0;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#374151;">${esc(n.greeting)}</p>
        </td></tr>
        ${sections}
        <tr><td style="padding:8px 40px 40px 40px;">
          <a href="${esc(n.ctaUrl)}" style="display:inline-block;background:${n.accentColor};color:${n.brandColor};font-family:Helvetica,Arial,sans-serif;font-size:16px;font-weight:bold;text-decoration:none;padding:14px 28px;border-radius:999px;">${esc(n.ctaText)}</a>
        </td></tr>
        <tr><td style="padding:20px 40px;background:#F9FAFB;font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:1.5;color:#6B7280;">
          ${esc(n.footer || `You are receiving this e-mail because you are a patient of ${n.clinicName}.`)}<br>Unsubscribe anytime by replying "unsubscribe".
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
