// app/api/registro/route.js
import { prisma } from "@/lib/clients/prisma";
import { publishDefaultSlotsForProfile } from "@/lib/scheduling/slots";
import { z } from "zod";
import { json, badRequest, serverError } from "@/lib/core/http";
import { saveCompanyProfileRow } from "@/lib/repos/perfilesRepo";
import { markPerfilOK, upsertUser } from "@/lib/repos/usersRepo";
import QRCode from "qrcode";
import { sendMail } from "@/lib/email/mail";
import { requireProviderGuard } from "@/lib/auth/role";

export const runtime = "nodejs";

const Payload = z.object({
  empresa: z.string().min(1, "El nombre de la empresa es requerido"),
  direccion: z.string().min(1, "La dirección es requerida"),
  cp: z.string().min(1, "El código postal es requerido"),
  ciudad: z.string().min(1, "La ciudad es requerida"),
  estado: z.string().min(1, "El estado es requerido"),
  telefono: z.string().min(1, "El teléfono es requerido"),
  sector: z.string().min(1, "El sector es requerido"),
  volumen: z.string().min(1, "El volumen es requerido"),
  productosServicios: z.array(z.string()).optional().default([]),
  otroServicio: z.string().optional().default(""),
  details: z
    .string()
    .optional()
    .transform((s) => (s != null ? String(s).trim() : undefined))
    .refine((s) => s === undefined || s.length <= 1000, "Máximo 1000 caracteres"),
});

export async function POST(req) {
  try {
    const guard = await requireProviderGuard();
    if (!guard.ok) {
      // 401/403/402 vienen del guard
      return json(
        { error: guard.error || "No autorizado" },
        { status: guard.status || 403 }
      );
    }
    const session = {
      user: { email: guard.user.email, name: guard.user.name },
    };

    const body = Payload.parse(await req.json());

    // Al menos un producto o servicio (seleccionado o escrito en "otro")
    const otroTrim = (body.otroServicio || "").trim();
    const hasProducts = (body.productosServicios?.length ?? 0) > 0 || otroTrim.length > 0;
    if (!hasProducts) {
      return json(
        { error: "Indica al menos un producto o servicio que ofrece tu empresa." },
        { status: 400 }
      );
    }

    // Merge selected + "otro", trim, remove empties and duplicates (case-insensitive)
    const merged = [
      ...(body.productosServicios || []),
      ...(body.otroServicio ? [body.otroServicio] : []),
    ];
    const productosServicios = Array.from(
      new Map(
        merged
          .map((s) => (s ?? "").trim())
          .filter(Boolean)
          // key = lowercased (for dedupe), value = original (keep casing)
          .map((s) => [s.toLowerCase(), s])
      ).values()
    );

    await upsertUser({
      email: session.user.email,
      name: session.user.name,
    });

    await saveCompanyProfileRow({
      email: session.user.email,
      empresa: body.empresa,
      direccion: body.direccion,
      cp: body.cp,
      ciudad: body.ciudad,
      estado: body.estado,
      telefono: body.telefono,
      sector: body.sector,
      productosServicios,
      volumen: body.volumen,
      details: body.details,
    });

    await markPerfilOK(session.user.email);
    // Obtén el perfil recién guardado
    const profile = await prisma.companyProfile.findUnique({
      where: { userId: guard?.user?.id },
    });

    // Recupera los tags ya normalizados que guardaste en VendorOffering
    let tags = [];
    if (profile) {
      const offs = await prisma.vendorOffering.findMany({
        where: { profileId: profile.id },
        select: { catalogTag: true },
      });
      tags = offs.map((o) => o.catalogTag);
    }

    // Fallback: si por alguna razón aún no hay VendorOffering, normaliza desde productosServicios
    if (!tags.length) {
      const toTag = (s = "") =>
        String(s)
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/\s+/g, "_")
          .replace(/[^a-z0-9_]/g, "_")
          .replace(/_+/g, "_")
          .replace(/^_|_$/g, "");
      tags = Array.from(
        new Set((productosServicios || []).map(toTag).filter(Boolean))
      );
    }

    try {
      if (profile && tags.length) {
        await publishDefaultSlotsForProfile({
          profileId: profile.id,
          tags,
          capacity: 1, // o lo que necesites
        });
      }
    } catch (e) {
      console.warn("[registro] publishDefaultSlotsForProfile:", e?.message);
    }

    // ---------- QR: crea un enlace de check-in y genera PNG ----------
    const base = (
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    ).replace(/\/$/, "");
    // Puedes codificar lo que quieras. Aquí un link de check-in por email:
    const checkinUrl = `${base}/empresa?mail=${encodeURIComponent(
      session.user.email
    )}`;

    // Genera PNG del QR (Buffer)
    const qrPng = await QRCode.toBuffer(checkinUrl, {
      width: 512,
      errorCorrectionLevel: "M",
      margin: 1,
    });

    // Envía correo con el QR inline (CID)
    await sendMail({
      to: session.user.email,
      subject: "Tu código QR de registro",
      text: `Gracias por registrar ${body.empresa}. Guarda este QR o usa este enlace: ${checkinUrl}`,
      html: `
        <p>¡Gracias por registrar <b>${body.empresa}</b>!</p>
  
          <img src="cid:qr_registro_meitech" alt="QR" width="240" height="240" />
        </p>
        <p>Si no ves la imagen, también puedes abrir este enlace:<br>
          <a href="${checkinUrl}">${checkinUrl}</a>
        </p>
      `,
      attachments: [
        {
          filename: "qr.png",
          content: qrPng,
          cid: "qr_registro_meitech", // Debe coincidir con el src="cid:..."
        },
      ],
    });
    // ---------------------------------------------------------------

    return json({ ok: true });
  } catch (e) {
    if (e?.name === "ZodError") {
      const first = e.errors?.[0];
      const msg = first?.message || "Revisa que todos los campos obligatorios estén completos.";
      return badRequest(msg);
    }
    return serverError(e);
  }
}
