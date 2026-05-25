// components/registro-ui/RegistroForm.jsx
"use client";

export default function RegistroForm({
  form,
  servicios,
  onChange,
  onSector,
  onServiciosChange,
  onSubmit,
  enviando,
}) {
  return (
    <div className="md:sticky md:top-3 registro-form">
      <form onSubmit={onSubmit} className="sticky-card">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 md:gap-6">
          {/* Empresa */}
          <div className="md:col-span-6">
            <label className="label" htmlFor="empresa">
              Nombre de la empresa *
            </label>
            <input
              id="empresa"
              name="empresa"
              className="input"
              placeholder="Ej. Sistemas de Moldeo Pro"
              onChange={onChange}
              required
            />
          </div>

          {/* Dirección */}
          <div className="md:col-span-6">
            <label className="label" htmlFor="direccion">
              Dirección *
            </label>
            <input
              id="direccion"
              name="direccion"
              className="input"
              placeholder="Calle, número, colonia"
              onChange={onChange}
              required
            />
          </div>

          {/* CP / Ciudad / Estado */}
          <div className="md:col-span-2">
            <label className="label" htmlFor="cp">
              Código postal *
            </label>
            <input
              id="cp"
              name="cp"
              className="input"
              onChange={onChange}
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="label" htmlFor="ciudad">
              Ciudad *
            </label>
            <input
              id="ciudad"
              name="ciudad"
              className="input"
              onChange={onChange}
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="label" htmlFor="estado">
              Estado *
            </label>
            <input
              id="estado"
              name="estado"
              className="input"
              onChange={onChange}
              required
            />
          </div>

          {/* Teléfono */}
          <div className="md:col-span-6">
            <label className="label" htmlFor="telefono">
              Teléfono *
            </label>
            <input
              id="telefono"
              name="telefono"
              className="input"
              onChange={onChange}
              required
            />
          </div>

          {/* Sector / Volumen */}
          <div className="md:col-span-3">
            <label className="label">Sector *</label>
            <select
              name="sector"
              value={form.sector}
              onChange={onSector}
              className="input"
              required
            >
              <option value="automotriz">Automotriz</option>
              <option value="aeroespacial">Aeroespacial</option>
              <option value="electronica">Electrónica</option>
              <option value="consumo">Consumo</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="label">Volumen de producción *</label>
            <select
              name="volumen"
              value={form.volumen}
              onChange={onChange}
              className="input"
              required
            >
              <option value="bajo">Bajo</option>
              <option value="medio">Medio</option>
              <option value="alto">Alto</option>
            </select>
          </div>

          {/* Productos / Servicios — SINGLE SELECT como Sector */}
          <div className="md:col-span-6">
            <label className="label">Productos / Servicios que ofrece *</label>

            <select
              className="input"
              value={form.productosServicios[0] || ""}
              onChange={(e) =>
                onServiciosChange(e.target.value ? [e.target.value] : [])
              }
              aria-describedby="productos-help"
            >
              <option value="">Selecciona una opción</option>
              {servicios.map((s) => (
                <option key={s.slug} value={s.label}>
                  {s.label}
                </option>
              ))}
            </select>

            <input
              className="input mt-3"
              placeholder="Otro (especifica si no está en la lista)"
              name="otroServicio"
              value={form.otroServicio}
              onChange={onChange}
            />
            <p id="productos-help" className="mt-1 text-xs text-[var(--muted)]">
              Debes seleccionar al menos un producto o servicio, o escribir uno en &quot;Otro&quot;.
            </p>
          </div>

          {/* Descripción (qué ofreces) */}
          <div className="md:col-span-6">
            <label className="label" htmlFor="details">
              Descripción (qué buscas / qué ofreces)
            </label>
            <textarea
              id="details"
              name="details"
              value={form.details ?? ""}
              onChange={onChange}
              className="input min-h-[80px] resize-y"
              placeholder="Ej. Ofrecemos moldes de inyección para sector automotriz, certificados..."
              maxLength={1000}
              rows={3}
            />
            <p className="mt-1 text-xs text-[var(--muted)]">
              Opcional. Detalla qué ofreces para que los compradores te conozcan mejor. Máximo 1000 caracteres.
            </p>
          </div>
        </div>

        <div className="mt-5 md:mt-6 flex justify-center">
          <button
            className="rounded-lg px-6 py-3 min-h-[44px] font-semibold transition-colors bg-black text-white hover:bg-[var(--accent)] hover:text-black w-full md:w-auto"
            disabled={enviando}
            aria-busy={enviando}
          >
            {enviando ? "Guardando..." : "Guardar registro"}
          </button>
        </div>
      </form>
    </div>
  );
}
