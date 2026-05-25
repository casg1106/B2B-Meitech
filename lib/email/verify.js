// lib/verify.js
import crypto from "crypto";
import { prisma } from "@/lib/clients/prisma";
import { sendMail } from "@/lib/email/mail";

function genToken() {
  return crypto.randomBytes(32).toString("hex");
}

export async function createVerificationForUser(userId) {
  const token = genToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h

  await prisma.user.update({
    where: { id: userId },
    data: { verifyToken: token, verifyExpires: expiresAt },
  });

  return token;
}

export async function sendVerificationEmail({ to, token }) {
  const base = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const verifyUrl = `${base}/api/auth/verify?token=${encodeURIComponent(
    token
  )}`;

  await sendMail({
    to,
    subject: "Verifica tu correo",
    text: `Verifica tu correo aquí: ${verifyUrl}`,
    html: `
      <p>Hola,</p>
      <p>Para activar tu cuenta, verifica tu correo dando clic aquí:
      <a href="${verifyUrl}">Verificar correo</a></p>
      <p>El enlace expira en 24 horas.</p>
    `,
  });
}
