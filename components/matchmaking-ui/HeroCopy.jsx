import { CATEGORIAS } from "@/lib/constants/categories";
import Icon from "@/components/ui/Icon";

export default function HeroCopy() {
  return (
    <div>
      <h1 className="heading-xl mb-4 md:mb-0 leading-[1.1]">
        <span className="relative inline-block pb-1 md:pb-0">
          Matchmaking de
          <span
            aria-hidden
            className="
        absolute left-0 bottom-0
        translate-y-[3px]           /* 👈 pegado al texto en móvil */
        h-[3px] w-[92px]            /* línea finita y limpia en móvil */
        md:translate-y-[8px] md:h-[6px] md:w-36
        bg-[var(--accent)] rounded-sm
      "
          />
        </span>

        <br className="md:hidden" />

        <span className="relative inline-block mt-1 pb-1 md:mt-0 md:pb-0">
          Proveeduría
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
        Selecciona tus opciones clave y te mostraremos las categorías y
        proveedores más relevantes para tus compras.
      </p>

      <ul className="bullets mb-4 md:mb-6">
        <li className="bullet">
          <span className="bullet-dot" />
          <p>
            <b>Curación rápida:</b> mostramos tu <i>Top 3</i> categorías con
            base en proceso, volumen y lead time.
          </p>
        </li>
        <li className="bullet">
          <span className="bullet-dot" />
          <p>
            <b>Proveedores verificados:</b> considera certificaciones como ISO
            9001 / AS9100.
          </p>
        </li>
        <li className="bullet">
          <span className="bullet-dot" />
          <p>
            <b>Preferencias claras:</b> priorizamos tu ubicación y plazos de
            entrega.
          </p>
        </li>
      </ul>

      <div className="mt-10 md:mt-12">
        <div className="mb-2">
          <h3 className="text-[13px] md:text-[15px] font-extrabold tracking-wider uppercase inline-flex items-center gap-2">
            Oferta de proveeduría
          </h3>
          <div className="h-[3px] w-24 bg-[var(--accent)] mt-1" />
        </div>

        <div className="flex flex-wrap gap-2 md:gap-3">
          {CATEGORIAS.map((c) => (
            <div
              key={c.value}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-[12px] md:text-[13px] shadow-sm"
              title={c.label}
            >
              <span className="text-[var(--accent)]">
                <Icon name={c.icon} />
              </span>
              <span className="font-semibold">{c.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
