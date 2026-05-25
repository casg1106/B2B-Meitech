// lib/match/score.js
function add(obj, k, v = 1) {
  obj[k] = (obj[k] || 0) + v;
}

export function computeMatch(a, catalogo) {
  // tags disponibles según tu catálogo
  const tags = new Set(catalogo.map((o) => o.tag));
  const s = {};
  for (const tag of tags) s[tag] = 0;

  // --- 1) Reglas base por proceso seleccionado ---
  // El "proceso" del form es un tag (de tu catálogo). Refuérzalo fuerte.
  if (a.proceso && tags.has(a.proceso)) add(s, a.proceso, 8);

  // --- 2) Reglas por industria (sector del form) ---
  // Ajusta por sector: qué oferta suele asociarse más a cada industria
  const boostByIndustria = {
    automotriz: {
      moldes_de_inyeccion: 3,
      maquinaria_y_equipo: 2,
      servicios_especializados: 1,
      productos_especializados: 1,
    },
    electronica: {
      servicios_especializados: 2,
      productos_especializados: 2,
      maquinaria_y_equipo: 1,
    },
    aeroespacial: {
      servicios_especializados: 3,
      maquinaria_y_equipo: 2,
    },
    medico: {
      moldes_de_inyeccion: 2,
      servicios_especializados: 2,
      productos_especializados: 1,
    },
    energetico: {
      maquinaria_y_equipo: 2,
      servicios_especializados: 2,
    },
    consumo: {
      productos_especializados: 3,
      moldes_de_inyeccion: 2,
      servicios_especializados: 2,
      maquinaria_y_equipo: 1,
    },
  };
  const ind = a.industria;
  if (ind && boostByIndustria[ind]) {
    for (const [tag, v] of Object.entries(boostByIndustria[ind])) {
      if (tags.has(tag)) add(s, tag, v);
    }
  }

  // --- 3) Reglas por volumen ---
  if (a.volumen === "alto") {
    if (tags.has("maquinaria_y_equipo")) add(s, "maquinaria_y_equipo", 3);
  } else if (a.volumen === "bajo") {
    if (tags.has("servicios_especializados"))
      add(s, "servicios_especializados", 2);
  } else if (a.volumen === "medio") {
    if (tags.has("moldes_de_inyeccion")) add(s, "moldes_de_inyeccion", 1);
  }

  // --- 4) Certificación ---
  const certificado = a.certificado === true || a.certificado === "true";
  if (certificado) {
    if (tags.has("moldes_de_inyeccion")) add(s, "moldes_de_inyeccion", 1);
    if (tags.has("servicios_especializados"))
      add(s, "servicios_especializados", 1);
  }

  // --- 5) Ubicación ---
  if (a.ubicacion === "nacional") {
    if (tags.has("maquinaria_y_equipo")) add(s, "maquinaria_y_equipo", 1);
  } else if (a.ubicacion === "internacional") {
    if (tags.has("servicios_especializados"))
      add(s, "servicios_especializados", 1);
  }

  // --- 6) Prioridad del catálogo (curación manual) ---
  for (const o of catalogo) add(s, o.tag, o.prioridad || 0);

  // Construcción del top 3
  const top = Object.entries(s)
    .sort(([, A], [, B]) => B - A)
    .slice(0, 3)
    .map(([tag, score]) => {
      const ref = catalogo.find((o) => o.tag === tag);
      return {
        tag,
        score,
        oferta: ref?.nombre ?? null,
        keywords: ref?.keywords ?? [],
      };
    });

  return { score: s, top };
}
