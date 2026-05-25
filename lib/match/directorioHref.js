/** Query string para /comprador/directorio (mismos criterios que el POST /api/match, sin details). */
export function buildDirectorioHref(form) {
  const p = new URLSearchParams({
    industria: form.industria,
    proceso: form.proceso,
    volumen: form.volumen,
    ubicacion: form.ubicacion,
    certificado: String(form.certificado === true || form.certificado === "true"),
  });
  return `/comprador/directorio?${p.toString()}`;
}
