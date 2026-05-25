import { prisma } from "@/lib/clients/prisma";

export async function appendMatchRow(eventId, input, computed) {
  if (!eventId) {
    console.warn("No eventId provided for appendMatchRow, skipping");
    return;
  }
  
  const [t1, t2, t3] = computed?.top || [];
  const response = await prisma.response.create({
    data: {
      id: crypto.randomUUID(),
      eventId: eventId, // Associate with active event
      userId: input.userId || null,
      industry: input.industria || null,
      process: input.proceso || null,
      volume: input.volumen || null,
      certified: input?.certificado === true || input?.certificado === "true",
      location: input.ubicacion || null,
      details: input.details && input.details.trim() ? input.details.trim().slice(0, 1000) : null,
      scoreJson: computed?.score || {},
    },
  });

  const tops = [t1, t2, t3].filter(Boolean);
  for (let i = 0; i < tops.length; i++) {
    const t = tops[i];
    const catalog = t?.tag
      ? await prisma.catalogItem.findUnique({ where: { tag: t.tag } })
      : null;

    await prisma.responseTop.create({
      data: {
        id: crypto.randomUUID(),
        responseId: response.id,
        rank: i + 1,
        catalogTag: t.tag || "",
        offerName: t.oferta || null,
        catalogItemId: catalog?.id || null,
      },
    });
  }
}
