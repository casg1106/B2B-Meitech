import { NextResponse } from "next/server";
import { createResetForEmail, sendResetEmail } from "@/lib/email/reset";

export async function POST(req) {
  const { email } = await req.json().catch(() => ({}));
  const emailNorm = String(email || "")
    .toLowerCase()
    .trim();
  if (!emailNorm)
    return NextResponse.json({ error: "Email requerido" }, { status: 400 });

  try {
    const r = await createResetForEmail(emailNorm);
    if (r?.token) {
      await sendResetEmail({ to: emailNorm, token: r.token });
    }
  } catch (_) {
    // swallow para no filtrar existencia
  }
  // Siempre 200 para evitar enumeración de usuarios
  return NextResponse.json({ ok: true });
}
