// lib/reset.js
import crypto from "crypto";
import { prisma } from "@/lib/clients/prisma";
import { sendMail } from "@/lib/email/mail";

function genToken() {
  return crypto.randomBytes(32).toString("hex");
}

export async function createResetForEmail(email) {
  const user = await prisma.user.findUnique({ where: { email } });
  // No “enumerar” usuarios: solo creamos si existe y tiene password local
  if (!user?.passwordHash) return null;

  const token = genToken();
  const expires = new Date(Date.now() + 1000 * 60 * 60); // 1h
  await prisma.user.update({
    where: { email },
    data: { resetToken: token, resetExpires: expires },
  });
  return { token, user };
}

export async function sendResetEmail({ to, token }) {
  const base = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const url = `${base}/reset?token=${encodeURIComponent(token)}`;

  await sendMail({
    to,
    subject: "Restablecer contraseña",
    text: `Cambia tu contraseña aquí: ${url}`,
    html: `
      <p>Solicitaste restablecer tu contraseña.</p>
      <p>Haz clic para continuar: <a href="${url}">Restablecer contraseña</a></p>
      <p>El enlace expira en 1 hora.</p>
    `,
  });
}
