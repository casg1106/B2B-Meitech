import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";
import { upsertUser } from "@/lib/repos/usersRepo";

export async function GET(req) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  if (!token) {
    return NextResponse.redirect(new URL("/signin?verif=missing", url));
  }

  const user = await prisma.user.findFirst({
    where: { verifyToken: token, verifyExpires: { gt: new Date() } },
  });

  if (!user) {
    return NextResponse.redirect(new URL("/signin?verif=invalid", url));
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: new Date(), verifyToken: null, verifyExpires: null },
  });

  // Refleja en DB (si quisieras “sincronizar” algo)
  try {
    await upsertUser({
      email: user.email,
      name: user.name || "",
    });
  } catch (e) {
    console.warn("[verify] upsertUser fallback falló:", e?.message);
  }

  return NextResponse.redirect(new URL("/signin?verif=ok", url));
}
