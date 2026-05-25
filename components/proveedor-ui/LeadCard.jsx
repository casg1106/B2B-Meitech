// components/proveedor-ui/LeadCard.jsx
"use client";

import { useState } from "react";
import InviteModal from "./InviteModal";

const INDUSTRY_LABELS = {
  automotriz: "Automotriz",
  aeroespacial: "Aeroespacial",
  electronica: "Electrónica",
  consumo: "Consumo",
  medico: "Médico",
  energetico: "Energético",
};

const VOLUME_LABELS = {
  bajo: "Bajo",
  medio: "Medio",
  alto: "Alto",
};

const LOCATION_LABELS = {
  local: "Local",
  nacional: "Nacional",
  internacional: "Internacional",
};

export default function LeadCard({ lead, rank, onInviteSent }) {
  const [showInviteModal, setShowInviteModal] = useState(false);

  const handleInviteSuccess = () => {
    setShowInviteModal(false);
    onInviteSent?.();
    alert("¡Invitación enviada! El comprador recibirá un correo.");
  };

  return (
    <div className="card p-6 shadow-sm rounded-xl bg-white border border-gray-200 hover:shadow-lg transition-shadow">
      {/* Badge de posición */}
      <div className="flex items-start justify-between mb-4">
        <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--accent)] text-black font-bold text-sm">
          #{rank}
        </div>
        {lead.matchCount > 1 && (
          <div className="text-xs text-[var(--muted)] text-right">
            {lead.matchCount} búsquedas
          </div>
        )}
      </div>

      {/* Nombre del comprador */}
      <h3 className="text-xl font-extrabold text-gray-900 mb-3">
        {lead.name}
      </h3>

      {/* Industria */}
      {lead.industry && (
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-semibold text-[var(--muted)] uppercase w-20">
            Industria
          </span>
          <span className="inline-block px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
            {INDUSTRY_LABELS[lead.industry] || lead.industry}
          </span>
        </div>
      )}

      {/* Proceso/Categoría */}
      {lead.process && (
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-semibold text-[var(--muted)] uppercase w-20">
            Busca
          </span>
          <span className="inline-block px-2.5 py-1 rounded-full bg-[var(--accent)]/20 text-gray-800 text-xs font-medium capitalize">
            {lead.process.replaceAll("_", " ")}
          </span>
        </div>
      )}

      {/* Volumen */}
      {lead.volume && (
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-semibold text-[var(--muted)] uppercase w-20">
            Volumen
          </span>
          <span className="text-sm text-gray-700">
            {VOLUME_LABELS[lead.volume] || lead.volume}
          </span>
        </div>
      )}

      {/* Ubicación */}
      {lead.location && (
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-semibold text-[var(--muted)] uppercase w-20">
            Ubicación
          </span>
          <span className="text-sm text-gray-700">
            {LOCATION_LABELS[lead.location] || lead.location}
          </span>
        </div>
      )}

      {/* Certificación */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs font-semibold text-[var(--muted)] uppercase w-20">
          Certifica
        </span>
        <span
          className={`inline-flex items-center gap-1 text-sm ${
            lead.certified ? "text-green-600" : "text-gray-500"
          }`}
        >
          {lead.certified ? (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              Sí requiere
            </>
          ) : (
            "No requerido"
          )}
        </span>
      </div>

      {/* Descripción de demanda */}
      {lead.details && (
        <div className="mb-4">
          <div className="text-xs font-semibold text-[var(--muted)] uppercase mb-1.5">
            Qué busca
          </div>
          <p
            className="text-sm text-gray-600 line-clamp-3"
            title={lead.details}
          >
            {lead.details}
          </p>
        </div>
      )}

      {/* Categorías que coinciden */}
      {lead.matchingTags && lead.matchingTags.length > 1 && (
        <div className="pt-3 border-t border-gray-100">
          <div className="text-xs font-semibold text-[var(--muted)] uppercase mb-1.5">
            Coincide con
          </div>
          <div className="flex flex-wrap gap-1.5">
            {lead.matchingTags.map((tag) => (
              <span
                key={tag}
                className="inline-block px-2 py-0.5 rounded text-xs bg-green-50 text-green-700 capitalize"
              >
                {tag.replaceAll("_", " ")}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Botón de invitar */}
      <button
        onClick={() => setShowInviteModal(true)}
        className="w-full mt-4 px-4 py-2.5 rounded-lg bg-[var(--accent)] text-black font-semibold hover:opacity-90 transition-opacity"
      >
        Invitar a reunión
      </button>

      {/* Modal de invitación */}
      {showInviteModal && (
        <InviteModal
          lead={lead}
          onClose={() => setShowInviteModal(false)}
          onSuccess={handleInviteSuccess}
        />
      )}
    </div>
  );
}

