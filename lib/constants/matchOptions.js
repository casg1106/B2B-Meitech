import { CATEGORIAS } from "./categories";

/** Opciones de industria del match: mismos `value` que usa `lib/match/score.js` → boostByIndustria */
export const INDUSTRIAS_MATCH = [
  { value: "automotriz", label: "Automotriz" },
  { value: "aeroespacial", label: "Aeroespacial" },
  { value: "electronica", label: "Electrónica" },
  { value: "consumo", label: "Consumo" },
  { value: "medico", label: "Médico" },
  { value: "energetico", label: "Energético" },
];

export const VOLUMEN_MATCH = [
  { value: "bajo", label: "Bajo" },
  { value: "medio", label: "Medio" },
  { value: "alto", label: "Alto" },
];

export const UBICACION_MATCH = [
  { value: "local", label: "Local" },
  { value: "nacional", label: "Nacional" },
  { value: "internacional", label: "Internacional" },
];

/** Intenta mapear texto libre de CompanyProfile.sector / volume a valores del formulario */
export function guessIndustriaFromSector(sector) {
  if (!sector || typeof sector !== "string") return null;
  const s = sector
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim();
  if (!s) return null;
  const keywords = [
    ["medico", "medico"],
    ["salud", "medico"],
    ["hospital", "medico"],
    ["energet", "energetico"],
    ["petroleo", "energetico"],
    ["solar", "energetico"],
    ["eolico", "energetico"],
    ["automotriz", "automotriz"],
    ["automot", "automotriz"],
    ["vehiculo", "automotriz"],
    ["aeroespacial", "aeroespacial"],
    ["aeroespacial", "aeroespacial"],
    ["avion", "aeroespacial"],
    ["aviacion", "aeroespacial"],
    ["electronica", "electronica"],
    ["electron", "electronica"],
    ["pcb", "electronica"],
    ["consumo", "consumo"],
    ["retail", "consumo"],
    ["bienes", "consumo"],
  ];
  for (const [needle, val] of keywords) {
    const n = needle.normalize("NFD").replace(/\p{M}/gu, "");
    if (s.includes(n)) return val;
  }
  const allowed = new Set(INDUSTRIAS_MATCH.map((i) => i.value));
  if (allowed.has(s)) return s;
  return null;
}

export function guessVolumenFromProfile(volume) {
  if (!volume || typeof volume !== "string") return null;
  const s = volume.toLowerCase();
  if (/\b(alto|high|grande)\b/i.test(s)) return "alto";
  if (/\b(bajo|low|pequeño|pequeno)\b/i.test(s)) return "bajo";
  if (/\b(medio|medium|moderad)\b/i.test(s)) return "medio";
  return null;
}

/** Etiquetas legibles para el resumen bajo resultados */
export function summarizeMatchCriteria(form) {
  if (!form) return null;
  const ind =
    INDUSTRIAS_MATCH.find((i) => i.value === form.industria)?.label ??
    form.industria;
  const proc =
    CATEGORIAS.find((c) => c.value === form.proceso)?.label ?? form.proceso;
  const vol =
    VOLUMEN_MATCH.find((v) => v.value === form.volumen)?.label ?? form.volumen;
  const loc =
    UBICACION_MATCH.find((u) => u.value === form.ubicacion)?.label ??
    form.ubicacion;
  const cert =
    form.certificado === true || form.certificado === "true";
  return {
    industria: ind,
    proceso: proc,
    volumen: vol,
    ubicacion: loc,
    certificaciones: cert ? "Sí" : "No",
  };
}
