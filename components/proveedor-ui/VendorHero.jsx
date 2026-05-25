// components/proveedor-ui/VendorHero.jsx
import Icon from "@/components/ui/Icon";

export default function VendorHero({ vendorTags = [] }) {
  return (
    <div>
      <h1 className="heading-xl mb-4 md:mb-0 leading-[1.1]">
        <span className="relative inline-block pb-1 md:pb-0">
          Tus compradores
          <span
            aria-hidden
            className="
              absolute left-0 bottom-0
              translate-y-[3px]
              h-[3px] w-[92px]
              md:translate-y-[8px] md:h-[6px] md:w-36
              bg-[var(--accent)] rounded-sm
            "
          />
        </span>

        <br className="md:hidden" />

        <span className="relative inline-block mt-1 pb-1 md:mt-0 md:pb-0">
          potenciales
          <span
            aria-hidden
            className="
              absolute left-0 bottom-0
              translate-y-[3px]
              h-[3px] w-[78px]
              md:translate-y-[8px] md:h-[6px] md:w-28
              bg-[var(--accent)] rounded-sm
            "
          />
        </span>
      </h1>

      <p className="section-subtitle mt-4 md:mt-10">
        Basándonos en los servicios que ofreces, te mostramos compradores que
        buscan activamente lo que tú provees.
      </p>

      <ul className="bullets mb-4 md:mb-6">
        <li className="bullet">
          <span className="bullet-dot" />
          <p>
            <b>Leads calificados:</b> compradores que han expresado interés en
            tus categorías de servicio.
          </p>
        </li>
        <li className="bullet">
          <span className="bullet-dot" />
          <p>
            <b>Datos de necesidad:</b> conoce la industria, volumen y
            ubicación que buscan.
          </p>
        </li>
        <li className="bullet">
          <span className="bullet-dot" />
          <p>
            <b>Oportunidades reales:</b> conecta con empresas que necesitan
            tus servicios ahora.
          </p>
        </li>
      </ul>

      {vendorTags.length > 0 && (
        <div className="mt-10 md:mt-12">
          <div className="mb-2">
            <h3 className="text-[13px] md:text-[15px] font-extrabold tracking-wider uppercase inline-flex items-center gap-2">
              Tus servicios registrados
            </h3>
            <div className="h-[3px] w-24 bg-[var(--accent)] mt-1" />
          </div>

          <div className="flex flex-wrap gap-2 md:gap-3">
            {vendorTags.map((tag) => (
              <div
                key={tag}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 px-3 py-1.5 text-[12px] md:text-[13px] shadow-sm"
              >
                <span className="text-[var(--accent)]">
                  <Icon name="star" />
                </span>
                <span className="font-semibold capitalize">
                  {tag.replaceAll("_", " ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

