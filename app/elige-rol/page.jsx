// app/elige-rol/page.jsx
"use client";

import { useState } from "react";

function Spinner() {
  return (
    <svg
      className="animate-spin h-5 w-5 inline-block align-[-2px]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
      />
    </svg>
  );
}

export default function EligeRolPage() {
  const [enviando, setEnviando] = useState(false);
  const [seleccion, setSeleccion] = useState(null); // "BUYER" | "EXTERNAL_VENDOR" | "EXHIBITOR"
  const [segmento, setSegmento] = useState(null); // "INJECTED_PARTS" | "CASTING"
  const [err, setErr] = useState("");

  async function setRole(role) {
    setErr("");
    if (!segmento) {
      setErr("Primero elige piezas inyectadas o casting.");
      return;
    }
    setSeleccion(role);
    setEnviando(true);
    try {
      const res = await fetch("/api/auth/role", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ role, registrationSegment: segmento }),
      });

      if (!res.ok) {
        const j = await res.text();
        let msg = "No se pudo guardar el rol";
        try {
          const data = j ? JSON.parse(j) : null;
          msg = data?.error || msg;
        } catch {}
        throw new Error(msg);
      }

      // Recarga completa para rehidratar sesión y redirigir según rol
      window.location.href = "/postlogin";
    } catch (e) {
      setErr(e.message || "Error al guardar el rol");
      setEnviando(false);
      setSeleccion(null);
    }
  }

  return (
    <main className="bg-[var(--bg)] text-[var(--text)]">
      <section
        className="max-w-3xl mx-auto px-4 md:px-6 py-12"
        aria-busy={enviando}
      >
        <h1 className="font-extrabold text-3xl md:text-5xl mb-2 text-center">
          Elige tu tipo de cuenta
        </h1>
        <p className="text-center text-[var(--muted)] mb-6 text-sm md:text-base max-w-xl mx-auto">
          Primero indica tu segmento; después elige si eres comprador, proveedor
          externo o expositor.
        </p>

        {err && (
          <div
            role="alert"
            className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-800 px-3 py-2 text-sm"
          >
            {err}
          </div>
        )}

        {/* Vista de “cargando” cuando se envía */}
        {enviando ? (
          <div
            className="rounded-2xl ring-1 ring-[var(--border)] bg-white/70 p-6 text-center shadow-sm"
            aria-live="polite"
          >
            <div className="inline-flex items-center gap-2 text-base font-medium">
              <Spinner />
              Guardando tu elección…
            </div>
            {seleccion && (
              <p className="mt-2 text-sm text-[var(--muted)]">
                Rol seleccionado:{" "}
                <b className="uppercase">
                  {seleccion === "BUYER"
                    ? "Comprador"
                    : seleccion === "EXTERNAL_VENDOR"
                    ? "Proveedor externo"
                    : "Expositor"}
                </b>
              </p>
            )}
          </div>
        ) : (
          <>
            <h2 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wide mb-3">
              Segmento
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
              <SegmentChoice
                label="Piezas inyectadas"
                active={segmento === "INJECTED_PARTS"}
                onClick={() => setSegmento("INJECTED_PARTS")}
              />
              <SegmentChoice
                label="Casting"
                active={segmento === "CASTING"}
                onClick={() => setSegmento("CASTING")}
              />
            </div>
            <h2 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wide mb-3">
              Tipo de cuenta
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <RoleCard
              label="Comprador"
              active={seleccion === "BUYER"}
              onClick={() => setRole("BUYER")}
            />
            <RoleCard
              label="Proveedor externo"
              active={seleccion === "EXTERNAL_VENDOR"}
              onClick={() => setRole("EXTERNAL_VENDOR")}
            />
            <RoleCard
              label="Expositor"
              active={seleccion === "EXHIBITOR"}
              onClick={() => setRole("EXHIBITOR")}
            />
          </div>
          </>
        )}
      </section>
    </main>
  );
}

function SegmentChoice({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-xl ring-1 ring-[var(--border)] bg-white/70 p-4 transition text-left",
        "hover:bg-[var(--accent)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]",
        active ? "ring-[var(--accent)] bg-[var(--accent)]/50" : "",
      ].join(" ")}
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold">{label}</span>
        {active ? (
          <span className="text-xs px-2 py-0.5 rounded-full bg-black/80 text-white">
            Seleccionado
          </span>
        ) : null}
      </div>
    </button>
  );
}

function RoleCard({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={[
        "rounded-xl ring-1 ring-[var(--border)] bg-white/70 p-4 transition text-left",
        "hover:bg-[var(--accent)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]",
        active ? "ring-[var(--accent)] bg-[var(--accent)]/50" : "",
      ].join(" ")}
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold">{label}</span>
        {active ? (
          <span className="text-xs px-2 py-0.5 rounded-full bg-black/80 text-white">
            Seleccionado
          </span>
        ) : null}
      </div>
    </button>
  );
}
