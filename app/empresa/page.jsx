"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { fetchJson } from "@/lib/core/http";

function EmpresaContent() {
  const search = useSearchParams();
  const email = (search.get("mail") || search.get("email") || "").trim();

  const [loading, setLoading] = useState(true);
  const [perfil, setPerfil] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let ignore = false;
    (async () => {
      setLoading(true);
      setErr("");
      try {
        if (!email) {
          setErr("Falta el parámetro 'mail'.");
          setLoading(false);
          return;
        }

        const { ok, data } = await fetchJson(
          `/api/empresa?email=${encodeURIComponent(email)}`
        );

        if (!ok) {
          const msg = (data && data.error) || "No encontrado";
          if (!ignore) setErr(msg);
          return;
        }

        if (!ignore) setPerfil(data?.perfil || null);
      } catch {
        if (!ignore) setErr("Error al cargar el registro.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [email]);

  // Evita duplicados si “otro” coincide con una categoría
  const productosUnicos = useMemo(() => {
    const arr = perfil?.productosServicios || [];
    return Array.from(new Set(arr.filter(Boolean)));
  }, [perfil]);

  const direccionFmt = `${perfil?.direccion || ""}${
    perfil?.cp ? `, CP ${perfil.cp}` : ""
  }`.trim();

  return (
    <main className="bg-[var(--bg)] text-[var(--text)]">
      <section className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        {/* Título con underline acento (igual al Sign In) */}
        <h1 className="font-extrabold tracking-tight mb-2 md:mb-3 text-3xl md:text-5xl leading-tight text-center md:text-left">
          <span className="relative inline-block pb-1">
            Información de la empresa
            <span
              aria-hidden
              className="absolute bottom-0 left-1/2 md:left-0 -translate-x-1/2 md:translate-x-0 h-[4px] w-48 md:w-64 bg-[var(--accent)] rounded-sm"
            />
          </span>
        </h1>

        {/* Cards con el mismo “shell” del Sign In */}
        {loading ? (
          <div className="max-w-3xl mx-auto rounded-2xl ring-1 ring-[var(--border)] bg-white/60 backdrop-blur p-4 md:p-5 shadow-sm">
            Cargando…
          </div>
        ) : err ? (
          <div className="max-w-3xl mx-auto rounded-2xl ring-1 ring-[var(--border)] bg-white/60 backdrop-blur p-4 md:p-5 shadow-sm">
            {err}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto rounded-2xl ring-1 ring-[var(--border)] bg-white/70 backdrop-blur shadow-md overflow-hidden">
            {/* Header con avatar + chips */}
            <div className="px-5 md:px-6 py-4 border-b border-[var(--border)] bg-white/60 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[var(--accent)] text-black font-bold grid place-items-center">
                {getInitials(perfil?.empresa)}
              </div>
              <div className="flex-1">
                <p className="text-lg font-semibold leading-tight capitalize">
                  {perfil?.empresa || "—"}
                </p>
                <p className="text-xs text-[var(--muted)] break-all">
                  {perfil?.email || "—"}
                </p>
              </div>
              <div className="hidden md:flex gap-2">
                <Pill>{perfil?.sector || "—"}</Pill>
                <Pill>{perfil?.volumen || "—"}</Pill>
              </div>
            </div>

            {/* Cuerpo en dos columnas con separadores */}
            <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
              <div className="space-y-4 pr-0 md:pr-6">
                <Field label="Teléfono" value={perfil?.telefono} />
                <Field label="Dirección" value={direccionFmt || "—"} />
                <Field label="Ciudad" value={perfil?.ciudad} />
              </div>
              <div className="space-y-4 pl-0 md:pl-6">
                <Field label="Sector" value={perfil?.sector} cap />
                <Field
                  label="Volumen de producción"
                  value={perfil?.volumen}
                  cap
                />
                <Field label="Estado" value={perfil?.estado} />
              </div>
            </div>

            {/* Productos / Servicios como chips */}
            <div className="px-5 md:px-6 pb-5">
              <p className="text-xs text-[var(--muted)] mb-1">
                Productos / Servicios
              </p>
              {productosUnicos.length ? (
                <div className="flex flex-wrap gap-2">
                  {productosUnicos.map((s) => (
                    <Pill key={s} soft>
                      {s}
                    </Pill>
                  ))}
                </div>
              ) : (
                <p>—</p>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function Field({ label, value, strong, mono, cap }) {
  return (
    <div>
      <p className="text-xs text-[var(--muted)] mb-1">{label}</p>
      <p
        className={[
          strong ? "font-semibold text-lg" : "",
          mono ? "font-mono text-sm" : "",
          cap ? "capitalize" : "",
        ].join(" ")}
      >
        {value || "—"}
      </p>
    </div>
  );
}

function Pill({ children, soft }) {
  return (
    <span
      className={
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs " +
        (soft
          ? "bg-[var(--accent)]/40 text-black"
          : "bg-[var(--accent)] text-black font-medium")
      }
    >
      {children}
    </span>
  );
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "EQ";
  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export default function EmpresaPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EmpresaContent />
    </Suspense>
  );
}
