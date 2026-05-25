// components/registro-ui/RegistroHero.jsx
export default function RegistroHero() {
  return (
    <div>
      <h1 className="heading-xl mb-4 md:mb-0 leading-[1.1] inline-flex flex-wrap items-baseline gap-x-2 md:gap-x-3">
        <span className="relative inline-block pb-1 md:pb-0 pr-1">
          Registro de
          <span
            aria-hidden
            className="
        absolute left-0 bottom-0
        translate-y-[3px]
        h-[3px] w-[82px]
        md:translate-y-[8px] md:h-[6px] md:w-28
        bg-[var(--accent)] rounded-sm
      "
          />
        </span>

        <span className="relative inline-block pb-1 md:pb-0">
          empresa
          <span
            aria-hidden
            className="
        absolute left-0 bottom-0
        translate-y-[3px]
        h-[3px] w-[78px]
        md:translate-y-[8px] md:h-[6px] md:w-24
        bg-[var(--accent)] rounded-sm
      "
          />
        </span>
      </h1>

      <p className="section-subtitle mt-4 md:mt-10">
        Completa el perfil de tu compañía para que aparezca en el catálogo y
        podamos darte mejores coincidencias en el Matchmaking.
      </p>

      <ul className="bullets mb-4 md:mb-6">
        <li className="bullet">
          <span className="bullet-dot" />
          <p>
            <b>Más visibilidad:</b> clientes potenciales podrán encontrarte por
            categoría y sector.
          </p>
        </li>
        <li className="bullet">
          <span className="bullet-dot" />
          <p>
            <b>Mejores matches:</b> usamos tu sector, volumen y oferta de
            servicios para priorizar resultados.
          </p>
        </li>
        <li className="bullet">
          <span className="bullet-dot" />
          <p>
            <b>Edición sencilla:</b> podrás actualizar tu información cuando lo
            necesites.
          </p>
        </li>
      </ul>

      <div className="mt-10 md:mt-12">
        <div className="mb-2">
          <h3 className="text-[13px] md:text-[15px] font-extrabold tracking-wider uppercase inline-flex items-center gap-2">
            ¿Qué datos solicitamos?
          </h3>
          <div className="h-[3px] w-24 bg-[var(--accent)] mt-1" />
        </div>

        {/* Chips en vez de párrafos */}
        <div className="flex flex-wrap gap-2 md:gap-3">
          {[
            "Empresa",
            "Dirección",
            "Código postal",
            "Ciudad",
            "Estado",
            "Teléfono",
            "Sector",
            "Volumen de producción",
            "Productos / Servicios",
          ].map((label) => (
            <div
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-[12px] md:text-[13px] shadow-sm"
              title={label}
            >
              <span className="font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
