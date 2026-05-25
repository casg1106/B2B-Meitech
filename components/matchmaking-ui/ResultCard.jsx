"use client";
import { useState } from "react";
import ScheduleModal from "./ScheduleModal";

export default function ResultCard({ item, rank }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="card p-6 shadow-sm rounded-xl bg-white border border-gray-200 hover:shadow-lg transition-shadow">
      {/* Badge de posición */}
      <div className="flex items-start justify-between mb-4">
        <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--accent)] text-black font-bold text-sm">
          #{rank}
        </div>
        <div className="text-xs text-[var(--muted)] text-right">
          Score: {Math.round(item.score || 0)}
        </div>
      </div>

      {/* Nombre de la empresa */}
      <h3 className="text-xl font-extrabold text-gray-900 mb-2">
        {item.companyName}
      </h3>

      {/* Ubicación del proveedor */}
      {(item.city || item.state) && (
        <div className="mb-3">
          <div className="text-xs font-semibold text-[var(--muted)] uppercase mb-1">
            Ubicación (empresa)
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span>
            {item.city}
            {item.city && item.state && ", "}
            {item.state}
          </span>
          </div>
        </div>
      )}

      {item.volume ? (
        <div className="text-sm text-gray-600 mb-3">
          <span className="text-xs font-semibold text-[var(--muted)] uppercase">
            Volumen declarado
          </span>
          <span className="ml-2 capitalize">{item.volume}</span>
        </div>
      ) : null}

      {/* Sector en registro del proveedor */}
      {item.sector && (
        <div className="mb-3">
          <div className="text-xs font-semibold text-[var(--muted)] uppercase mb-1">
            Sector (registro proveedor)
          </div>
          <span className="inline-block px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium capitalize">
            {item.sector}
          </span>
        </div>
      )}

      {/* Categorías que ofrece */}
      {item.tags && item.tags.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-semibold text-[var(--muted)] uppercase mb-1.5">
            Especialidades (oferta en el evento)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="inline-block px-2 py-0.5 rounded text-xs bg-[var(--accent)]/20 text-gray-700 capitalize"
              >
                {tag.replaceAll("_", " ")}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Descripción de oferta */}
      {item.details && (
        <div className="mb-4">
          <div className="text-xs font-semibold text-[var(--muted)] uppercase mb-1.5">
            Qué ofrece
          </div>
          <p
            className="text-sm text-gray-600 line-clamp-3"
            title={item.details}
          >
            {item.details}
          </p>
        </div>
      )}

      {/* Botón de agendar */}
      <button
        onClick={() => setOpen(true)}
        className="w-full mt-2 px-4 py-2.5 rounded-lg bg-[var(--accent)] text-black font-semibold hover:opacity-90 transition-opacity"
      >
        Agendar cita
      </button>

      {open && (
        <ScheduleModal
          vendorOfferingId={item.vendorOfferingId}
          companyName={item.companyName}
          contactName={item.contactName}
          contactEmail={item.contactEmail}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
