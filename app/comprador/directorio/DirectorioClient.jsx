"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ResultCard from "@/components/matchmaking-ui/ResultCard";

function normalizeForSearch(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim();
}

export default function DirectorioClient() {
  const searchParams = useSearchParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [companyQuery, setCompanyQuery] = useState("");
  const [nameHits, setNameHits] = useState([]);
  const [nameHitsLoading, setNameHitsLoading] = useState(false);

  useEffect(() => {
    const industria = searchParams.get("industria");
    const proceso = searchParams.get("proceso");
    const volumen = searchParams.get("volumen");
    const ubicacion = searchParams.get("ubicacion");
    const certificado = searchParams.get("certificado");

    if (!industria || !proceso || !volumen || !ubicacion) {
      setErr(
        "Faltan datos de búsqueda. Haz una búsqueda en matchmaking y usa «Ver más proveedores» desde los resultados."
      );
      setLoading(false);
      return;
    }

    const body = {
      industria,
      proceso,
      volumen,
      ubicacion,
      certificado: certificado === "true",
      details: "",
      skipAnalytics: true,
    };

    (async () => {
      try {
        const res = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const json = await res.json().catch(() => ({}));
        if (res.status === 402) {
          setErr(json?.error || "Se requiere suscripción activa para continuar.");
          setLoading(false);
          return;
        }
        if (!res.ok) {
          setErr(json.error || "No se pudo cargar el listado.");
          setLoading(false);
          return;
        }
        setData(json);
      } catch {
        setErr("Error de red al cargar el directorio.");
      } finally {
        setLoading(false);
      }
    })();
  }, [searchParams]);

  useEffect(() => {
    const raw = companyQuery.trim();
    if (raw.length < 2) {
      setNameHits([]);
      setNameHitsLoading(false);
      return;
    }

    const t = setTimeout(() => {
      (async () => {
        setNameHitsLoading(true);
        try {
          const res = await fetch("/api/comprador/proveedores-por-nombre", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ q: raw }),
          });
          const j = await res.json().catch(() => ({}));
          setNameHits(Array.isArray(j.vendors) ? j.vendors : []);
        } catch {
          setNameHits([]);
        } finally {
          setNameHitsLoading(false);
        }
      })();
    }, 320);

    return () => clearTimeout(t);
  }, [companyQuery]);

  const top = data?.top ?? [];
  const more = data?.more ?? [];
  const all = [...top, ...more];
  const relatedTotal = data?.relatedVendorCount ?? all.length;
  const truncated =
    typeof data?.relatedVendorCount === "number" &&
    data.relatedVendorCount > all.length;

  const filtered = useMemo(() => {
    const q = normalizeForSearch(companyQuery);
    if (!q) return all;

    const localMatched = all.filter((item) =>
      normalizeForSearch(item.companyName).includes(q)
    );
    const localIds = new Set(localMatched.map((i) => i.profileId));

    if (companyQuery.trim().length < 2) {
      return localMatched;
    }

    const extra = nameHits.filter(
      (v) =>
        !localIds.has(v.profileId) &&
        normalizeForSearch(v.companyName).includes(q)
    );
    return [...localMatched, ...extra];
  }, [all, companyQuery, nameHits]);

  const qNorm = normalizeForSearch(companyQuery);
  const localNameMatchCount = !qNorm
    ? all.length
    : all.filter((item) =>
        normalizeForSearch(item.companyName).includes(qNorm)
      ).length;
  const extraByNameCount = Math.max(0, filtered.length - localNameMatchCount);

  if (loading) {
    return (
      <p className="p-10 text-center text-[var(--muted)]">
        Cargando listado relacionado…
      </p>
    );
  }

  if (err) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <p className="text-red-700">{err}</p>
        <Link
          href="/comprador"
          className="inline-block mt-4 text-[var(--accent)] font-semibold underline"
        >
          Volver al matchmaking
        </Link>
      </div>
    );
  }

  const rawTrim = companyQuery.trim();
  const showNameSearchHint = rawTrim.length === 1;
  const showDbSearchPending =
    rawTrim.length >= 2 && nameHitsLoading && !filtered.length;

  return (
    <section className="max-w-6xl mx-auto px-4 md:px-6 pt-8 pb-16">
      <Link
        href="/comprador"
        className="text-sm text-gray-600 hover:text-gray-900 underline"
      >
        ← Volver al matchmaking
      </Link>

      <h1 className="text-3xl font-extrabold text-gray-900 mt-4">
        Más proveedores relacionados
      </h1>
      <p className="text-[var(--muted)] mt-2 max-w-2xl">
        Primero ves empresas cuyas <strong>categorías</strong> tienen afinidad con
        tu búsqueda. El buscador filtra ese listado y, con 2 o más caracteres,
        también consulta por <strong>nombre de empresa</strong> entre los
        expositores/proveedores registrados en el evento (no es todo internet).
      </p>
      {relatedTotal > 0 ? (
        <p className="text-sm text-gray-700 mt-3">
          <strong>{relatedTotal}</strong>{" "}
          {relatedTotal === 1 ? "empresa" : "empresas"} con categorías
          relacionadas; ordenadas por relevancia.
        </p>
      ) : null}
      {truncated ? (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3 max-w-2xl">
          Mostramos las {all.length} más relevantes de {relatedTotal} (límite
          50 por página).
        </p>
      ) : null}

      <div className="mt-8 max-w-xl">
        <label htmlFor="directorio-buscar-empresa" className="label">
          Buscar por nombre de empresa
        </label>
        <input
          id="directorio-buscar-empresa"
          type="search"
          value={companyQuery}
          onChange={(e) => setCompanyQuery(e.target.value)}
          placeholder="Ej. Moldeo pro, Pialorsi…"
          className="input w-full"
          autoComplete="off"
        />
        {showNameSearchHint ? (
          <p className="text-xs text-[var(--muted)] mt-2">
            Escribe al menos 2 letras para buscar también en la base del evento
            por nombre de empresa.
          </p>
        ) : null}
        {rawTrim.length >= 2 && nameHitsLoading ? (
          <p className="text-xs text-[var(--muted)] mt-2">
            Buscando empresas del evento por nombre…
          </p>
        ) : null}
        {rawTrim ? (
          <div className="text-xs text-[var(--muted)] mt-2 space-y-1">
            {filtered.length === 0 && !showDbSearchPending ? (
              <p>
                Sin resultados para «{rawTrim}» en este contexto (listado por
                categorías + nombre en el evento).
              </p>
            ) : filtered.length > 0 ? (
              <>
                <p>
                  Mostrando <strong>{filtered.length}</strong>{" "}
                  {filtered.length === 1 ? "empresa" : "empresas"}
                  {all.length > 0
                    ? ` (de ${all.length} en la página por categorías`
                    : ""}
                  {all.length > 0 ? ")" : ""}.
                </p>
                {extraByNameCount > 0 ? (
                  <p className="text-gray-600">
                    Incluye <strong>{extraByNameCount}</strong> que no estaban en
                    tu listado por afinidad de categorías; aparecen solo por
                    coincidencia de nombre en el evento (score 0 en tu búsqueda).
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}
      </div>

      {!filtered.length && !all.length && !rawTrim ? (
        <p className="mt-10 text-center text-gray-600">
          No hay proveedores con categorías relacionadas a estos criterios.
          Prueba buscar por nombre arriba (mínimo 2 caracteres).
        </p>
      ) : null}

      {!filtered.length && showDbSearchPending ? (
        <p className="mt-10 text-center text-gray-600">Buscando coincidencias…</p>
      ) : null}

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {filtered.map((item, idx) => (
            <ResultCard
              key={item.vendorOfferingId || item.profileId}
              item={item}
              rank={idx + 1}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
