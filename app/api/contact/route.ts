import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { company as site } from "@/lib/content";
import { ENQUIRY_TYPES, resolveEnquiryType, type EnquiryTypeConfig } from "@/lib/enquiry-types";

async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not configured — skip in dev

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token, ...(ip ? { remoteip: ip } : {}) }),
    }
  );
  const data = (await res.json()) as {
    success: boolean;
    "error-codes"?: string[];
    hostname?: string;
  };
  if (data.success !== true) {
    // Never log the secret; error-codes say why (e.g. invalid-input-secret).
    console.warn("[contact] Turnstile siteverify failed", {
      errorCodes: data["error-codes"] ?? [],
      hostname: data.hostname ?? null,
      tokenPresent: Boolean(token),
    });
  }
  return data.success === true;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function enquiryHtml(
  typeLabel: string,
  page: string,
  name: string,
  email: string,
  company: string,
  message: string,
  source: string
) {
  const row = (label: string, value: string) =>
    value
      ? `<tr><td style="padding:12px 0;border-top:1px solid #e5e5e5;font-size:11px;text-transform:uppercase;letter-spacing:.15em;color:#999;width:140px;vertical-align:top">${label}</td><td style="padding:12px 0;border-top:1px solid #e5e5e5;font-size:14px;color:#111">${value}</td></tr>`
      : "";
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#111;max-width:600px;margin:0 auto;padding:24px">
  <p style="font-size:24px;font-weight:600;line-height:1.3;margin:0 0 6px">${esc(typeLabel)}</p>
  <p style="font-size:16px;line-height:1.5;margin:0 0 28px;word-break:break-all">${page ? esc(page) : "Page not reported"}</p>
  <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
    ${row("From", esc(name))}
    ${row("Email", `<a href="mailto:${esc(email)}" style="color:#111">${esc(email)}</a>`)}
    ${row("Company", esc(company))}
    ${row("Source", esc(source))}
  </table>
  <div style="border-top:1px solid #e5e5e5;padding-top:20px">
    <p style="font-size:11px;text-transform:uppercase;letter-spacing:.15em;color:#999;margin:0 0 12px">Message</p>
    <p style="font-size:15px;line-height:1.7;white-space:pre-wrap;margin:0">${esc(message)}</p>
  </div>
</body></html>`;
}

function confirmationHtml(name: string, type: EnquiryTypeConfig) {
  const { greeting, text, link } = type.confirmation;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#111;max-width:600px;margin:0 auto;padding:24px">
  <p style="color:#15A04A;font-size:11px;letter-spacing:.18em;text-transform:uppercase;margin:0 0 24px">MacroKinetic</p>
  <h1 style="font-size:22px;font-weight:500;margin:0 0 16px;letter-spacing:-.01em">${esc(greeting.replace("{name}", name))}</h1>
  <p style="font-size:15px;line-height:1.7;color:#555;margin:0 0 24px">${esc(text)}</p>
  <p style="font-size:14px;line-height:1.7;margin:0 0 24px"><a href="${link}" style="color:#111">${link}</a></p>
  <p style="font-size:13px;color:#999;border-top:1px solid #e5e5e5;padding-top:20px;margin:0">MacroKinetic Global · London · Hong Kong · Shenzhen</p>
</body></html>`;
}

// Full URL of the page the form was sent from; http(s) only, no credentials.
function cleanPage(raw: unknown): string {
  if (typeof raw !== "string" || raw.length > 500) return "";
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    u.username = "";
    u.password = "";
    return u.toString();
  } catch {
    return "";
  }
}

type Mail = { to: string[]; replyTo?: string; subject: string; html: string };

const EMAIL_RE = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;
const emailList = (v: string | undefined) =>
  (v ?? "").split(",").map((s) => s.trim()).filter((s) => EMAIL_RE.test(s));

// Recipients live only in env vars (ENQUIRY_TO_HOTEL / ENQUIRY_TO_GENERAL, fallback
// ENQUIRY_FALLBACK_TO); the code holds no addresses.
function recipientsFor(type: EnquiryTypeConfig): string[] {
  const list = emailList(process.env[type.recipientsEnv]);
  if (list.length) return list;
  console.warn(`[contact] ${type.recipientsEnv} missing or empty — using ENQUIRY_FALLBACK_TO`);
  return emailList(process.env.ENQUIRY_FALLBACK_TO);
}

// Sending: Resend (transactional) when RESEND_API_KEY and MAIL_FROM are set, so
// notifications arrive as incoming mail. If Resend is not set up or rejects a send
// (e.g. domain not yet verified), the old Gmail SMTP login is used so no enquiry is
// lost — but Gmail treats that as mail sent to yourself (filed in Sent, not reliably
// in Inbox). From comes only from env (MAIL_FROM / SMTP_FROM).
function smtpSender(): ((m: Mail) => Promise<void>) | null {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM, MAIL_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT ?? 587),
    secure: SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  const from = SMTP_FROM || MAIL_FROM || SMTP_USER;
  return async (m) => {
    await transporter.sendMail({ from, to: m.to, replyTo: m.replyTo, subject: m.subject, html: m.html });
  };
}

function mailer(): ((m: Mail) => Promise<void>) | null {
  const { RESEND_API_KEY, MAIL_FROM } = process.env;
  const smtp = smtpSender();
  if (!RESEND_API_KEY || !MAIL_FROM) return smtp;
  return async (m) => {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: MAIL_FROM, to: m.to, subject: m.subject, html: m.html, ...(m.replyTo ? { reply_to: m.replyTo } : {}) }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; name?: string; message?: string };
      if (!res.ok) throw new Error(`Resend ${res.status} ${data.name ?? ""}: ${(data.message ?? "").slice(0, 200)}`);
      console.info(`[contact] Resend accepted id=${data.id} subject="${m.subject}"`);
    } catch (err) {
      if (!smtp) throw err;
      console.error("[contact] Resend failed, falling back to SMTP:", (err as Error).message);
      await smtp(m);
      console.info(`[contact] Sent via SMTP fallback subject="${m.subject}"`);
    }
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name: string;
      email: string;
      company?: string;
      message: string;
      turnstileToken?: string;
      source?: string;
      type?: string;
      page?: string;
    };

    const { name, email, company = "", message, turnstileToken = "" } = body;
    // Optional form tag (e.g. "hotels-floating-panel"); plain slug only.
    const source = /^[a-z0-9-]{1,40}$/.test(body.source ?? "") ? body.source! : "";
    const type = ENQUIRY_TYPES[resolveEnquiryType(body.type)];
    const page = cleanPage(body.page);

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    const captchaOk = await verifyTurnstile(turnstileToken, ip);
    if (!captchaOk) {
      return NextResponse.json(
        { error: "Security check failed. Please try again." },
        { status: 400 }
      );
    }

    const send = mailer();
    const to = recipientsFor(type);
    if (!send || !to.length) {
      if (!to.length) console.error("[contact] No recipients: set ENQUIRY_TO_* or ENQUIRY_FALLBACK_TO");
      console.warn("[contact] No mail sender configured — skipping email delivery");
      return NextResponse.json(
        {
          error: `Email delivery is not yet configured. Please contact us directly at ${site.salesEmail}.`,
        },
        { status: 503 }
      );
    }

    // e.g. "[Hotel – Free consultation] Sarah Jones, The Grand Hotel"
    const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();
    const subject = `[${type.label}] ${oneLine(name)}${company.trim() ? `, ${oneLine(company)}` : ""}`;

    await send({
      to,
      replyTo: email,
      subject,
      html: enquiryHtml(type.label, page, name, email, company, message, source),
    });

    await send({
      to: [email],
      subject: type.confirmation.subject,
      html: confirmationHtml(name, type),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[contact] Error:", err);
    return NextResponse.json(
      {
        error: `Something went wrong. Please try again or reach us at ${site.salesEmail}.`,
      },
      { status: 500 }
    );
  }
}
