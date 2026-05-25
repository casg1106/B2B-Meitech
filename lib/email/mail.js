// lib/mail.js
import nodemailer from "nodemailer";

let transporter;
export function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

export async function sendMail({
  to,
  subject,
  html,
  text,
  attachments = [], // ✅ recibir y dar default
}) {
  const t = getTransporter();
  return t.sendMail({
    from: process.env.FROM_EMAIL,
    to,
    subject,
    text,
    html,
    attachments, // ✅ ahora existe
  });
}
