// app/api/auth/register/route.js
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/clients/prisma";
import { emailExistsInSheets } from "@/lib/repos/usersRepo";
import {
  createVerificationForUser,
  sendVerificationEmail,
} from "@/lib/email/verify";
import { notifyAdminNewUser } from "@/lib/email/adminNotify";
import { normalizeRole } from "@/lib/auth/role";
import { normalizeRegistrationSegment } from "@/lib/auth/registrationSegment";
import { getActiveEventId } from "@/lib/events/eventHelpers";

export const runtime = "nodejs";

export async function POST(req) {
  const { name, email, password, role, registrationSegment: segmentRaw } =
    await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: "Faltan campos" }, { status: 400 });
  }
  const segment = normalizeRegistrationSegment(segmentRaw);
  if (!segment) {
    return NextResponse.json(
      { error: "Selecciona piezas inyectadas o casting" },
      { status: 400 }
    );
  }
  const emailNorm = String(email).toLowerCase().trim();
  const safeRole = normalizeRole(role || "BUYER"); // ← mapea EXPOSITOR→EXHIBITOR, etc.
  
  // Get active event
  const eventId = await getActiveEventId();
  if (!eventId) {
    return NextResponse.json(
      { error: "No hay un evento activo en este momento" },
      { status: 503 }
    );
  }

  // ¿ya existe?
  const existing = await prisma.user.findUnique({
    where: { email: emailNorm },
  });

  let inSheets = false;
  try {
    inSheets = await emailExistsInSheets(emailNorm);
  } catch { }

  if (inSheets && (!existing || !existing.passwordHash)) {
    return NextResponse.json(
      {
        error:
          "Ese correo ya está registrado con Google. Usa 'Continuar con Google'.",
      },
      { status: 409 }
    );
  }
  if (existing?.passwordHash) {
    return NextResponse.json(
      { error: "Ese correo ya está registrado." },
      { status: 409 }
    );
  }

  const hash = await bcrypt.hash(password, 12);

  // saber si es alta nueva o “completar” cuenta sin password
  const isNewUser = !existing;
  const wasGoogleOnly = !!existing && !existing.passwordHash;

  const user = existing
    ? await prisma.user.update({
      where: { email: emailNorm },
      data: {
        name: name ?? existing.name,
        role: safeRole ?? existing.role,
        roleChosen: true,
        passwordHash: hash,
        eventId: eventId,
        registrationSegment: segment,
        updatedAt: new Date(),
      },
    })
    : await prisma.user.create({
      data: {
        id: crypto.randomUUID(),
        name: name ?? "",
        email: emailNorm,
        role: safeRole,
        roleChosen: true,
        passwordHash: hash,
        eventId: eventId,
        registrationSegment: segment,
        updatedAt: new Date(),
      },
    });

  // Notificar al admin si es un alta nueva o si se “completó” una cuenta Google con password
  try {
    if (isNewUser || wasGoogleOnly) {
      await notifyAdminNewUser({
        email: user.email,
        name: user.name,
        provider: "manual",
      });
    }
  } catch (e) {
    console.warn("[register] notifyAdminNewUser error:", e?.message);
  }

  // Verificación por email
  const token = await createVerificationForUser(user.id);
  try {
    await sendVerificationEmail({ to: user.email, token });
  } catch (e) {
    console.warn("[register] No se pudo enviar verificación:", e?.message);
  }

  return NextResponse.json({ ok: true, verify: true });
}
