"use client";
import { CATEGORIAS } from "@/lib/constants/categories";
import {
  INDUSTRIAS_MATCH,
  UBICACION_MATCH,
  VOLUMEN_MATCH,
} from "@/lib/constants/matchOptions";

function syntheticChange(name, value) {
  return { target: { name, value } };
}

export default function MatchForm({
  form,
  onChange,
  onSubmit,
  loading,
  tagCounts = {},
  totalVendors,
}) {
  return (
    <div className="md:sticky md:top-3">
      <form onSubmit={onSubmit} className="sticky-card">
        {typeof totalVendors === "number" && totalVendors > 0 ? (
          <p className="text-xs text-[var(--muted)] mb-4 -mt-1">
            {totalVendors}{" "}
            {totalVendors === 1
              ? "empresa elegible"
              : "empresas elegibles"}{" "}
            en el evento para matchmaking (perfil verificado y ofertas
            registradas).
          </p>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div>
            <label className="label" htmlFor="industria">
              Tu industria (comprador)
            </label>
            <select
              id="industria"
              name="industria"
              value={form.industria}
              onChange={onChange}
              className="input"
              required
            >
              {INDUSTRIAS_MATCH.map((i) => (
                <option key={i.value} value={i.value}>
                  {i.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Afinidad con categorías de proveedor; no tiene que coincidir con el
              sector que ellos declararon en su ficha.
            </p>
          </div>

          <div>
            <label className="label" htmlFor="proceso">
              Proceso / categoría principal
            </label>
            <select
              id="proceso"
              name="proceso"
              value={form.proceso}
              onChange={onChange}
              className="input"
              required
            >
              {CATEGORIAS.map((c) => {
                const n = tagCounts[c.value];
                return (
                  <option key={c.value} value={c.value}>
                    {c.label}
                    {typeof n === "number"
                      ? ` · ${n} ${n === 1 ? "empresa" : "empresas"}`
                      : ""}
                  </option>
                );
              })}
            </select>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Coincide con las{" "}
              <strong>especialidades</strong> que ves en cada tarjeta de
              proveedor. El número es cuántas empresas del evento ofrecen esa
              categoría.
            </p>
          </div>

          <div className="md:col-span-2">
            <span className="label" id="volumen-label">
              Volumen mensual (tu necesidad)
            </span>
            <div
              role="radiogroup"
              aria-labelledby="volumen-label"
              className="grid grid-cols-3 gap-2 mt-1.5"
            >
              {VOLUMEN_MATCH.map((o) => {
                const active = form.volumen === o.value;
                return (
                  <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChange(syntheticChange("volumen", o.value))}
                    className={[
                      "rounded-xl border-2 px-3 py-3 text-sm font-semibold transition-colors min-h-[48px]",
                      active
                        ? "border-black bg-black text-white"
                        : "border-gray-200 bg-white text-gray-800 hover:border-gray-400",
                    ].join(" ")}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Peso en el algoritmo; las tarjetas muestran el volumen declarado
              por cada proveedor cuando lo tienen.
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="label">Certificaciones (tu empresa)</label>
            <div className="flex items-center gap-6 text-sm">
              <label className="inline-flex items-center gap-2 py-1.5 cursor-pointer">
                <input
                  className="h-5 w-5"
                  type="radio"
                  name="certificado"
                  value="true"
                  checked={form.certificado === true}
                  onChange={onChange}
                />
                Sí
              </label>

              <label className="inline-flex items-center gap-2 py-1.5 cursor-pointer">
                <input
                  className="h-5 w-5"
                  type="radio"
                  name="certificado"
                  value="false"
                  checked={form.certificado === false}
                  onChange={onChange}
                />
                No
              </label>
            </div>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Refuerza el match hacia ciertas categorías; no se muestra en la
              tarjeta del proveedor.
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="label" htmlFor="ubicacion">
              Alcance geográfico preferido (comprador)
            </label>
            <select
              id="ubicacion"
              name="ubicacion"
              value={form.ubicacion}
              onChange={onChange}
              className="input"
              required
            >
              {UBICACION_MATCH.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-[var(--muted)]">
              La tarjeta muestra la <strong>ubicación del proveedor</strong>{" "}
              (ciudad/estado), no esta preferencia.
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="label" htmlFor="details">
              Descripción (qué buscas)
            </label>
            <textarea
              id="details"
              name="details"
              value={form.details ?? ""}
              onChange={onChange}
              className="input min-h-[80px] resize-y"
              placeholder="Ej. Busco moldes de inyección para piezas automotrices, volumen medio..."
              maxLength={1000}
              rows={3}
            />
            <p className="mt-1 text-xs text-[var(--muted)]">
              Opcional. Ayuda en analítica y a que el proveedor te entienda; hoy
              no cambia el score automático.
            </p>
          </div>
        </div>

        <div className="mt-5 md:mt-6 flex justify-center">
          <button
            className="rounded-lg px-6 py-3 min-h-[44px] font-semibold transition-colors bg-black text-white hover:bg-[var(--accent)] hover:text-black w-full md:w-auto"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? "Calculando..." : "Obtener matches"}
          </button>
        </div>
      </form>
    </div>
  );
}
