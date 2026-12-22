import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { escapeHtml } from "@/lib/email-templates/escape-html";

// Choices the form offers. Anything else in packageInterest is dropped.
const PACKAGE_OPTIONS = new Set([
    "Workflow automation",
    "Tool integration",
    "AI assistant or internal tool",
    "Dashboards and reporting",
    "Process audit and efficiency review",
    "Investigative consultation",
    "Issue investigation and resolution",
    "Cloud tool consulting",
    "Not sure yet, just want to talk",
]);

const ALLOWED_ORIGINS = new Set(["https://sud0ops.com", "https://www.sud0ops.com"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Trimmed, single-line text no longer than max characters, or "" for anything that isn't a string.
function field(value: unknown, max: number, multiline = false): string {
    if (typeof value !== "string") return "";
    const text = multiline ? value.trim() : value.replace(/[\r\n]+/g, " ").trim();
    return text.length > max ? "" : text;
}

export async function POST(req: NextRequest) {
    try {
        // Only this site's own pages may post here (local development aside). Scripts can fake the header,
        // but it stops other web pages from using the form.
        const origin = req.headers.get("origin");
        if (origin && !ALLOWED_ORIGINS.has(origin) && process.env.NODE_ENV === "production") {
            return NextResponse.json({ error: "Not allowed." }, { status: 403 });
        }

        const body = await req.json().catch(() => null);
        if (!body || typeof body !== "object") {
            return NextResponse.json({ error: "Invalid request." }, { status: 400 });
        }

        // Honeypot: a field people never see. Bots that fill every input get a quiet "success" and no email.
        if (typeof body.website === "string" && body.website.trim() !== "") {
            return NextResponse.json({ success: true });
        }

        const name = field(body.name, 100);
        const email = field(body.email, 254);
        const company = field(body.company, 150);
        const packageInterest = PACKAGE_OPTIONS.has(body.packageInterest) ? (body.packageInterest as string) : "";
        const message = field(body.message, 5000, true);

        if (!name || !email || !message) {
            return NextResponse.json({ error: "Please fill in your name, email and message (messages up to 5,000 characters)." }, { status: 400 });
        }
        if (!EMAIL_PATTERN.test(email)) {
            return NextResponse.json({ error: "Please check your email address." }, { status: 400 });
        }

        // Escaped copies for the HTML body; the plain-text body and subject use the raw values.
        const safe = {
            name: escapeHtml(name),
            email: escapeHtml(email),
            company: company ? escapeHtml(company) : "",
            packageInterest: packageInterest ? escapeHtml(packageInterest) : "",
            message: escapeHtml(message),
        };

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_SECURE === "true",
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        await transporter.sendMail({
            from: `"Sud0ops Enquiry" <webmaster@sud0ops.com>`,
            to: "alex@sud0ops.com",
            replyTo: email,
            subject: `New Enquiry from ${name}${company ? ` (${company})` : ""}${packageInterest ? `: ${packageInterest}` : ""}`,
            text: `Name: ${name}\nEmail: ${email}\nCompany: ${company || "N/A"}\nPackage: ${packageInterest || "N/A"}\n\nMessage:\n${message}`,
            html: `
                <div style="font-family: 'Inter', sans-serif; background: #0F172A; border: 1px solid #273449; border-top: 2px solid #38BDF8; color: #f8fafc; padding: 32px; max-width: 600px;">
                    <div style="border-bottom: 1px solid #273449; padding-bottom: 16px; margin-bottom: 24px;">
                        <p style="font-family: 'JetBrains Mono', Consolas, Menlo, monospace; color: #94A3B8; font-size: 12px; margin: 0 0 6px 0;"><span style="color: #FFB800;">$</span> new enquiry</p>
                        <h2 style="color: #F8FAFC; font-size: 20px; margin: 0;">New enquiry via sud0ops.com</h2>
                    </div>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px 0; color: #94a3b8; width: 100px;">Name</td>
                            <td style="padding: 8px 0; color: #f8fafc;">${safe.name}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #94a3b8;">Email</td>
                            <td style="padding: 8px 0; color: #f8fafc;"><a href="mailto:${safe.email}" style="color: #38BDF8;">${safe.email}</a></td>
                        </tr>
                        ${safe.company ? `<tr>
                            <td style="padding: 8px 0; color: #94a3b8;">Company</td>
                            <td style="padding: 8px 0; color: #f8fafc;">${safe.company}</td>
                        </tr>` : ""}
                        ${safe.packageInterest ? `<tr>
                            <td style="padding: 8px 0; color: #94a3b8;">Package</td>
                            <td style="padding: 8px 0; color: #38BDF8; font-weight: 600;">${safe.packageInterest}</td>
                        </tr>` : ""}
                    </table>
                    <div style="margin-top: 24px; padding: 16px; background: #142036; border: 1px solid #273449; border-left: 2px solid #38BDF8;">
                        <p style="color: #94a3b8; font-size: 12px; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.05em;">Message</p>
                        <p style="color: #f8fafc; margin: 0; white-space: pre-wrap;">${safe.message}</p>
                    </div>
                </div>
            `,
        });

        // No automatic confirmation email to the address typed in the form: anyone could use that to make
        // sud0ops.com send mail to strangers. The page itself confirms the message was sent. The template is
        // kept in lib/email-templates in case the form gets bot protection (such as Turnstile) later.

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("Mail error:", err);
        return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
    }
}
