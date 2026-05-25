/** Segmento de registro: piezas inyectadas vs casting (todos los roles). */

export function normalizeRegistrationSegment(input) {
  const v = String(input ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  if (v === "INJECTED_PARTS" || v === "PIEZAS_INYECTADAS") {
    return "INJECTED_PARTS";
  }
  if (v === "CASTING") {
    return "CASTING";
  }
  return null;
}

export function registrationSegmentLabel(segment) {
  if (segment === "INJECTED_PARTS") return "Piezas inyectadas";
  if (segment === "CASTING") return "Casting";
  return "";
}
