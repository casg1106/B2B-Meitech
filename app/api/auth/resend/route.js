import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";
import {
  createVerificationForUser,
  sendVerificationEmail,
} from "@/lib/email/verify";

export async function POST(req) {
  const { email } = await req.json().catch(() => ({}));
  if (!email) {
    return NextResponse.json({ error: "Email requerido" }, { status: 400 });
  }
  const emailNorm = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email: emailNorm } });
  if (!user?.passwordHash) {
    return NextResponse.json(
      { error: "Usuario no encontrado" },
      { status: 404 }
    );
  }
  if (user.emailVerified) {
    return NextResponse.json({ ok: true, already: true });
  }

  // (Opcional) rate-limit por usuario/ip aquí

  const token = await createVerificationForUser(user.id);
  await sendVerificationEmail({ to: user.email, token });
  return NextResponse.json({ ok: true });
}
