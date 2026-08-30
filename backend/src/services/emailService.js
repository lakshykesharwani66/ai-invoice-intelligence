import { Resend } from "resend";

export async function sendEmail({ to, subject, html }) {
  if (!process.env.RESEND_API_KEY) {
    console.log("RESEND_API_KEY missing. Email skipped:", { to, subject });
    return { skipped: true };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  return resend.emails.send({
    from: process.env.FROM_EMAIL,
    to,
    subject,
    html
  });
}
