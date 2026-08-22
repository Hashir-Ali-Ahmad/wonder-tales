/**
 * Transactional email layer — Resend implementation.
 *
 * The app works fine without RESEND_API_KEY / EMAIL_FROM set: every
 * `send*` helper below silently no-ops (logs a warning once at boot).
 * This keeps FYP/local dev fully functional without a Resend account.
 *
 * Never throws — a failed email must not crash a payment flow. Callers
 * fire-and-forget; failures land in the logs.
 */

import { Resend } from "resend";

let _resend: Resend | null = null;
let _warned = false;

function client(): Resend | null {
  if (_resend) return _resend;
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    if (!_warned && process.env.NODE_ENV !== "test") {
      // eslint-disable-next-line no-console
      console.warn(
        "[email] RESEND_API_KEY / EMAIL_FROM not set — transactional emails are disabled. Set them in .env to enable.",
      );
      _warned = true;
    }
    return null;
  }
  _resend = new Resend(key);
  return _resend;
}

export function hasEmail(): boolean {
  return !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
}

async function send(to: string, subject: string, html: string): Promise<void> {
  const r = client();
  if (!r) return;
  try {
    await r.emails.send({
      from: process.env.EMAIL_FROM!,
      to,
      subject,
      html,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(`[email] Failed to send "${subject}" to ${to}:`, err);
  }
}

/* ============================================================
 * Public helpers — one per event type. Each accepts a plain
 * object of the fields it needs, so callers don't need to build
 * HTML themselves.
 * ============================================================ */

export async function sendLifetimeApprovedEmail(input: {
  to: string;
  contactName: string;
  organizationName: string;
  paymentLinkUrl: string;
  paymentLinkExpiresAt: Date;
  amountLabel: string; // "$99.00" or "PKR 19,999"
  approvedKidCount: number;
}): Promise<void> {
  const html = wrapEmail(
    "Your WonderTales Lifetime request is approved",
    /* html */ `
      <p style="margin:0 0 16px">Hi ${escape(input.contactName)},</p>
      <p style="margin:0 0 16px">
        Great news — your Lifetime request for
        <strong>${escape(input.organizationName)}</strong> has been approved.
        Complete payment below to activate access for up to
        <strong>${input.approvedKidCount} kid ${input.approvedKidCount === 1 ? "profile" : "profiles"}</strong>.
      </p>
      <div style="background:#F4F1EC;border-radius:16px;padding:20px;margin:20px 0">
        <p style="margin:0 0 6px;font-size:12px;font-weight:800;letter-spacing:0.15em;color:#7C3AED;text-transform:uppercase">
          One-time payment
        </p>
        <p style="margin:0;font-size:24px;font-weight:900;color:#3D3548">${escape(input.amountLabel)}</p>
      </div>
      <p style="margin:0 0 20px">
        <a href="${escape(input.paymentLinkUrl)}"
           style="display:inline-block;background:#3D3548;color:#FFD93D;padding:14px 24px;border-radius:14px;font-weight:900;text-decoration:none;font-size:15px">
          Complete payment →
        </a>
      </p>
      <p style="margin:0 0 12px;font-size:13px;color:#666">
        This link expires on <strong>${escape(input.paymentLinkExpiresAt.toDateString())}</strong>.
        If you have questions, reply to this email.
      </p>
      <p style="margin:0;font-size:13px;color:#666">
        Already paying for Pro? We'll cancel that subscription and refund
        the current month automatically once Lifetime is active — you
        won't be charged for both.
      </p>
    `,
  );
  await send(input.to, "Your WonderTales Lifetime is approved", html);
}

export async function sendLifetimeDeniedEmail(input: {
  to: string;
  contactName: string;
  organizationName: string;
  denialReason: string; // enum key
  denialReasonHuman: string; // human-readable
}): Promise<void> {
  const html = wrapEmail(
    "About your WonderTales Lifetime request",
    /* html */ `
      <p style="margin:0 0 16px">Hi ${escape(input.contactName)},</p>
      <p style="margin:0 0 16px">
        Thanks for your interest in a Lifetime plan for
        <strong>${escape(input.organizationName)}</strong>.
      </p>
      <p style="margin:0 0 16px">
        After reviewing your request, we're unable to approve it at this
        time — <em>${escape(input.denialReasonHuman)}</em>.
      </p>
      <p style="margin:0 0 16px">
        You&apos;re very welcome to try our Pro plan — cancel anytime,
        works for up to 5 kids. Or reply to this email if you have
        additional context you'd like us to consider.
      </p>
      <p style="margin:0 0 20px">
        <a href="${escape(baseUrl())}/pricing"
           style="display:inline-block;background:#3D3548;color:#FFD93D;padding:12px 20px;border-radius:12px;font-weight:900;text-decoration:none;font-size:14px">
          See other plans →
        </a>
      </p>
      <p style="margin:0;font-size:13px;color:#666">
        Warm regards,<br>The WonderTales team
      </p>
    `,
  );
  await send(input.to, "About your WonderTales Lifetime request", html);
}

export async function sendRefundConfirmationEmail(input: {
  to: string;
  refundedAmountLabel: string; // "$4.99"
  downgraded: boolean;
}): Promise<void> {
  const html = wrapEmail(
    "Refund confirmed",
    /* html */ `
      <p style="margin:0 0 16px">
        We've processed your refund of
        <strong>${escape(input.refundedAmountLabel)}</strong>.
        You should see it back on your card within 5–10 business days,
        depending on your bank.
      </p>
      ${
        input.downgraded
          ? `<p style="margin:0 0 16px">
              Your account has been moved back to the Free plan. Your
              kids' progress, stories, and profiles are all preserved.
            </p>`
          : `<p style="margin:0 0 16px">
              Your subscription remains active for the rest of the
              current billing period.
            </p>`
      }
      <p style="margin:0;font-size:13px;color:#666">
        If this refund was unexpected, please reply to this email so
        we can help right away.
      </p>
    `,
  );
  await send(input.to, "Refund confirmed", html);
}

/**
 * Bank asked for 3-D Secure on a renewal. Time-critical: Stripe retries
 * for a few days and then gives up, so this is the one window where a
 * nudge saves the subscription.
 */
export async function sendPaymentActionRequiredEmail(input: {
  to: string;
  invoiceUrl: string;
}): Promise<void> {
  const html = wrapEmail(
    "Your bank needs to confirm this payment",
    /* html */ `
      <p style="margin:0 0 16px">
        Your bank has asked you to confirm this month's WonderTales
        payment — a quick security check, nothing has gone wrong.
      </p>
      <p style="margin:0 0 20px">
        <a href="${escape(input.invoiceUrl)}"
           style="display:inline-block;background:#3D3548;color:#FFD93D;padding:14px 24px;border-radius:14px;font-weight:900;text-decoration:none;font-size:15px">
          Confirm payment →
        </a>
      </p>
      <p style="margin:0 0 16px">
        Your kids keep full access in the meantime. If the confirmation
        isn't completed in a few days, the payment will fail and the
        account will drop back to the Free plan — all progress and
        stories are kept either way.
      </p>
      <p style="margin:0;font-size:13px;color:#666">
        Didn't expect this? Reply to this email and we'll look into it.
      </p>
    `,
  );
  await send(input.to, "Action needed: confirm your WonderTales payment", html);
}

/* --------------------------- Layout helpers --------------------------- */

/**
 * Wrap a snippet of body HTML in a branded shell — WonderTales purple
 * top-bar, generous padding, footer with contact info. All inline
 * styles because email clients (Gmail, Outlook) strip <style> tags.
 */
function wrapEmail(title: string, bodyHtml: string): string {
  return /* html */ `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${escape(title)}</title>
      </head>
      <body style="margin:0;padding:0;background:#F4F1EC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#3D3548;line-height:1.55">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F1EC">
          <tr>
            <td align="center" style="padding:32px 16px">
              <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:24px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06)">
                <tr>
                  <td style="background:linear-gradient(135deg,#4A3D6A,#3D3548);padding:20px 28px;text-align:center">
                    <p style="margin:0;color:#FFD93D;font-size:12px;font-weight:900;letter-spacing:0.2em;text-transform:uppercase">
                      WonderTales
                    </p>
                    <p style="margin:6px 0 0;color:#FFF;font-size:18px;font-weight:900">
                      ${escape(title)}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:28px">
                    ${bodyHtml}
                  </td>
                </tr>
                <tr>
                  <td style="padding:20px 28px;background:#F9F7F3;border-top:1px solid #EAE4DA;text-align:center;font-size:12px;color:#7A7386">
                    <p style="margin:0">© WonderTales · Bilingual learning for Pakistani families</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

function escape(s: string): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function baseUrl(): string {
  return process.env.NEXTAUTH_URL || "https://wondertales.pk";
}
