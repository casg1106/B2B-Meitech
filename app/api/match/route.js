// app/api/match/route.js
import "server-only";
import { z } from "zod";
import { requireSessionGuard } from "@/lib/auth/guard";
import { json, badRequest, serverError } from "@/lib/core/http";
import { upsertUser, getUserStatus } from "@/lib/repos/usersRepo";
import { getCatalog } from "@/lib/repos/catalogoRepo";
import { appendMatchRow } from "@/lib/repos/respuestasRepo";
import { computeMatch } from "@/lib/match/score";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";

export const runtime = "nodejs";

const MatchBody = z.object({
  industria: z.string(),
  proceso: z.string(),
  volumen: z.string(),
  ubicacion: z.string(),
  certificado: z
    .union([z.boolean(), z.literal("true"), z.literal("false")])
    .optional()
    .default(false),
  details: z
    .string()
    .optional()
    .transform((s) => (s != null ? String(s).trim() : undefined))
    .refine((s) => s === undefined || s.length <= 1000, "Máximo 1000 caracteres"),
  skipAnalytics: z.boolean().optional().default(false),
});

export async function POST(req) {
  try {
    // 1) Requiere sesión
    const { ok, session, res } = await requireSessionGuard();
    if (!ok) return res;

    // 2) Parseo payload
    const parse = MatchBody.safeParse(await req.json());
    if (!parse.success) return badRequest("Payload inválido");
    const data = parse.data;

    // 3) Asegura fila mínima de usuario
    await upsertUser({ email: session.user.email, name: session.user.name });

    // 4) Get user from DB for ID
    const dbUser = await prisma.user.findUnique({
      where: { email: session.user.email.toLowerCase() },
    });
    
    // 5) Estado de usuario (rol / suscripción si la devuelves desde usersRepo)
    const { role, suscrito } = await getUserStatus(session.user.email);

    // 6) Scoring contra catálogo
    const catalogo = await getCatalog();
    const result = computeMatch(data, catalogo); // { top: [{ tag, oferta? ... }], ... }

    // 7) Get active event
    const eventId = await getActiveEventId();
    
    // 8) Obtener proveedores reales y calcular su score total
    if (eventId) {
      // Obtener todos los offerings con sus perfiles
      const offerings = await prisma.vendorOffering.findMany({
        where: { 
          eventId: eventId,
          CompanyProfile: {
            User: {
              OR: [
                { role: "EXHIBITOR" },
                { role: "EXTERNAL_VENDOR", subscribed: true },
              ],
              profileOk: true,
            },
          },
        },
        include: { 
          CompanyProfile: {
            include: {
              User: true,
            },
          },
        },
      });

      // Agrupar offerings por perfil y sumar scores
      const vendorScores = new Map();
      
      for (const offering of offerings) {
        const profileId = offering.profileId;
        const tagScore = result.score[offering.catalogTag] || 0;
        
        if (!vendorScores.has(profileId)) {
          vendorScores.set(profileId, {
            profileId,
            profile: offering.CompanyProfile,
            totalScore: 0,
            tags: [],
            offerings: [],
          });
        }
        
        const vendor = vendorScores.get(profileId);
        vendor.totalScore += tagScore;
        vendor.tags.push(offering.catalogTag);
        vendor.offerings.push(offering);
      }

      const formatVendor = (v) => {
        const mainOffering = v.offerings.reduce((best, current) => {
          const currentScore = result.score[current.catalogTag] || 0;
          const bestScore = result.score[best.catalogTag] || 0;
          return currentScore > bestScore ? current : best;
        });
        return {
          vendorOfferingId: mainOffering.id,
          profileId: v.profileId,
          companyName: v.profile.companyName,
          city: v.profile.city,
          state: v.profile.state,
          sector: v.profile.sector,
          volume: v.profile.volume ?? undefined,
          phone: v.profile.phone,
          contactName: mainOffering.contactName,
          contactEmail: mainOffering.contactEmail,
          contactPhone: mainOffering.contactPhone,
          tags: v.tags,
          score: v.totalScore,
          details: v.profile.details ?? undefined,
        };
      };

      // Proveedores con al menos una categoría puntuada (> 0) para esta búsqueda
      const ranked = Array.from(vendorScores.values())
        .filter((v) => v.totalScore > 0)
        .sort((a, b) => b.totalScore - a.totalScore);

      const RELATED_CAP = 50;
      const capped = ranked.slice(0, RELATED_CAP);

      result.relatedVendorCount = ranked.length;
      result.top = capped.slice(0, 3).map(formatVendor);
      result.more = capped.slice(3).map(formatVendor);
    }

    // 9) Guarda el envío (para analítica) de forma no bloqueante
    if (!data.skipAnalytics) {
      const { skipAnalytics: _s, ...dataForLog } = data;
      appendMatchRow(
        eventId,
        {
          ...dataForLog,
          userId: dbUser?.id,
          email: session.user.email,
          nombre: session.user.name || "",
          role,
        },
        result
      ).catch((e) => console.error("Response save error:", e));
    }

    // 10) Respuesta: incluye rol y flag de suscripción si lo ocupas en el front
    return json({ ...result, role, suscrito });
  } catch (e) {
    return serverError(e);
  }
}
