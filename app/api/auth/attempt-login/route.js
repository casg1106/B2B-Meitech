import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/clients/prisma";

export const runtime = "nodejs";

/**
 * Valida correo+contraseña antes de signIn para distinguir cuenta sin verificar.
 * 403 + { code: "unverified" } = contraseña correcta pero email no verificado.
 */
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const email =
    typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ code: "invalid" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.passwordHash) {
    return NextResponse.json({ code: "invalid" }, { status: 401 });
  }

  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) {
    return NextResponse.json({ code: "invalid" }, { status: 401 });
  }

  if (!user.emailVerified) {
    return NextResponse.json({ code: "unverified" }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}
