import Link from "next/link";
import ResultCard from "./ResultCard";

export default function ResultsList({
  result,
  resultsRef,
  directoryHref,
  criteriaSummary,
}) {
  const items = result?.top ?? [];
  const relatedTotal = result?.relatedVendorCount;
  const extraCount =
    typeof relatedTotal === "number"
      ? Math.max(0, relatedTotal - items.length)
      : 0;

  if (!items.length) {
    return (
      <section ref={resultsRef} id="resultados" className="mt-22 scroll-mt-24">
        <div className="text-center py-12">
          <p className="text-gray-600">
            No se encontraron proveedores que coincidan con tu búsqueda.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section ref={resultsRef} id="resultados" className="mt-22 scroll-mt-24">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold">
          Mejores proveedores para ti
        </h2>
        <div className="h-[3px] w-24 bg-[var(--accent)] mx-auto mt-2" />
        <p className="text-[var(--muted)] mt-3">
          Orden por afinidad con <strong>tu perfil de búsqueda</strong> y las
          categorías que ofrece cada empresa.
        </p>
        {criteriaSummary ? (
          <div className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-2 text-xs text-gray-700 max-w-3xl mx-auto">
            <span className="font-semibold text-gray-900">Tu búsqueda:</span>
            <span className="rounded-full bg-gray-100 px-2.5 py-1">
              Industria: {criteriaSummary.industria}
            </span>
            <span className="rounded-full bg-gray-100 px-2.5 py-1">
              Categoría: {criteriaSummary.proceso}
            </span>
            <span className="rounded-full bg-gray-100 px-2.5 py-1">
              Volumen: {criteriaSummary.volumen}
            </span>
            <span className="rounded-full bg-gray-100 px-2.5 py-1">
              Certif.: {criteriaSummary.certificaciones}
            </span>
            <span className="rounded-full bg-gray-100 px-2.5 py-1">
              Alcance: {criteriaSummary.ubicacion}
            </span>
          </div>
        ) : null}
        {typeof relatedTotal === "number" && relatedTotal > 0 ? (
          <p className="text-sm text-gray-600 mt-4 max-w-xl mx-auto">
            Hay{" "}
            <strong>{relatedTotal}</strong>{" "}
            {relatedTotal === 1
              ? "empresa registrada"
              : "empresas registradas"}{" "}
            con categorías relacionadas a tu búsqueda. Estas son las{" "}
            <strong>tres</strong> con mejor afinidad; no es el total del evento.
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item, idx) => (
          <ResultCard
            key={item.vendorOfferingId || item.profileId}
            item={item}
            rank={idx + 1}
          />
        ))}
      </div>

      {directoryHref && extraCount > 0 ? (
        <div className="mt-10 text-center">
          <Link
            href={directoryHref}
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl border-2 border-gray-900 bg-white text-gray-900 font-semibold hover:bg-gray-50 transition-colors"
          >
            Ver más proveedores ({extraCount}{" "}
            {extraCount === 1 ? "adicional" : "adicionales"})
          </Link>
          <p className="text-xs text-[var(--muted)] mt-2 max-w-md mx-auto">
            Listado ampliado con el mismo criterio: solo empresas que ofrecen
            categorías vinculadas a tu perfil (hasta 50 por relevancia).
          </p>
        </div>
      ) : null}
    </section>
  );
}
