import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";

export const runtime = "nodejs";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const emailRaw = searchParams.get("email");
  if (!emailRaw) {
    return NextResponse.json({ error: "Email requerido" }, { status: 400 });
  }
  const email = emailRaw.toLowerCase().trim();

  // Solo necesitamos estos campos para determinar el modo de login.
  // Evita fallar si hay columnas nuevas aún no aplicadas en la DB.
  const dbUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, emailVerified: true },
  });

  let mode = "none";
  if (dbUser?.passwordHash) mode = "manual";
  else if (dbUser) mode = "google"; // existe en DB pero sin passwordHash

  const needsVerification =
    !!dbUser?.passwordHash && !dbUser.emailVerified;

  return NextResponse.json({
    mode,
    inSheets: false,
    inDb: !!dbUser,
    needsVerification,
  });
}
