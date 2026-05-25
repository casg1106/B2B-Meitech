import { z } from "zod";
import { requireSessionGuard } from "@/lib/auth/guard";
import { json, badRequest, serverError } from "@/lib/core/http";
import { prisma } from "@/lib/clients/prisma";

const Body = z.object({
  registrationSegment: z.enum(["INJECTED_PARTS", "CASTING"]),
});

export async function POST(req) {
  try {
    const { ok, session, res } = await requireSessionGuard();
    if (!ok) return res;

    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return badRequest("Segmento inválido");

    const email = session.user.email.toLowerCase();
    const u = await prisma.user.findUnique({ where: { email } });
    if (u?.role === "ADMIN") {
      return json({ ok: true });
    }

    await prisma.user.update({
      where: { email },
      data: {
        registrationSegment: parsed.data.registrationSegment,
        updatedAt: new Date(),
      },
    });

    return json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
