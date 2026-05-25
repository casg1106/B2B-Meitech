// app/api/auth/role/route.js
import { z } from "zod";
import { requireSessionGuard } from "@/lib/auth/guard";
import { json, badRequest, serverError } from "@/lib/core/http";
import { upsertUser } from "@/lib/repos/usersRepo";
import { notifyAdminNewUser } from "@/lib/email/adminNotify";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";

const Body = z.object({
  role: z.enum(["BUYER", "EXTERNAL_VENDOR", "EXHIBITOR"]),
  registrationSegment: z.enum(["INJECTED_PARTS", "CASTING"]),
});

export async function POST(req) {
  try {
    const { ok, session, res } = await requireSessionGuard();
    if (!ok) return res;

    const { role, registrationSegment } = Body.parse(await req.json());
    
    // Get active event
    const eventId = await getActiveEventId();
    if (!eventId) {
      return serverError(new Error("No hay un evento activo"));
    }

    // Guarda el rol elegido (no toques nada más)
    await upsertUser({
      email: session.user.email.toLowerCase(),
      name: session.user.name || "",
      role, // <- aquí sí pasamos el role a guardar
    });

    await prisma.user.update({
      where: { email: session.user.email.toLocaleLowerCase() },
      data: {
        roleChosen: true,
        eventId: eventId,
        registrationSegment,
      },
    });

    // Notifica al admin en este momento (flujo Google)
    try {
      await notifyAdminNewUser({
        email: session.user.email,
        name: session.user.name,
        provider: "google", // o "manual" si quisieras reutilizar
      });
    } catch (e) {
      console.warn("[users/role] notifyAdminNewUser error:", e?.message);
    }

    return json({ ok: true });
  } catch (e) {
    if (e?.name === "ZodError") return badRequest("Rol inválido");
    return serverError(e);
  }
}
