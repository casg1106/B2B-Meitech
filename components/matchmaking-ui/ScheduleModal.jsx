// components/matchmaking-ui/ScheduleModal.jsx
"use client";
import { useEffect, useMemo, useState } from "react";

// ---- helpers de fecha/hora en MX ----
const TZ = "America/Mexico_City";
const fmtDate = new Intl.DateTimeFormat("es-MX", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
});
const fmtTime = new Intl.DateTimeFormat("es-MX", {
  timeZone: TZ,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function fmtHour(dateISO) {
  return fmtTime.format(new Date(dateISO));
}

function fmtFullDate(dateISO) {
  return fmtDate.format(new Date(dateISO));
}

function groupSlotsByDate(slots) {
  const groups = {};
  for (const slot of slots) {
    const dateKey = new Date(slot.startsAt).toLocaleDateString("es-MX", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(slot);
  }
  return groups;
}

export default function ScheduleModal({
  vendorOfferingId,
  companyName,
  contactName,
  onClose,
}) {
  const [loading, setLoading] = useState(true);
  const [slots, setSlots] = useState([]);
  const [booking, setBooking] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  // 🔒 bloquear scroll del body
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Cargar slots del proveedor directamente
  useEffect(() => {
    (async () => {
      setLoading(true);
      setMsg("");
      try {
        const r = await fetch(
          `/api/vendors/${vendorOfferingId}/slots`
        );
        const j = await r.json();
        if (j?.ok) setSlots(j.slots || []);
      } catch (err) {
        console.error("Error loading slots:", err);
      }
      setLoading(false);
    })();
  }, [vendorOfferingId]);

  async function book(slotId) {
    setBooking(true);
    setMsg("");
    setSuccess(false);
    try {
      const r = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId }),
      });
      const j = await r.json();
      if (r.ok && j?.ok) {
        setSuccess(true);
        setMsg(
          `✅ ¡Cita confirmada en la Mesa ${j.tableNumber}! Recibirás un correo con todos los detalles.`
        );
        // Cerrar modal automáticamente después de 2 segundos
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setMsg(j?.error || "No se pudo agendar la cita.");
      }
    } catch (err) {
      console.error("Booking error:", err);
      setMsg("Error al agendar la cita. Por favor intenta de nuevo.");
    } finally {
      setBooking(false);
    }
  }

  // Ordena todos los slots (disponibles y ocupados)
  const allSlots = useMemo(
    () => slots.sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt)),
    [slots]
  );

  const slotsByDate = useMemo(
    () => groupSlotsByDate(allSlots),
    [allSlots]
  );

  const dates = useMemo(() => Object.keys(slotsByDate).sort(), [slotsByDate]);
  
  const hasAnyAvailable = useMemo(
    () => allSlots.some((s) => s.available > 0),
    [allSlots]
  );

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900">
                {companyName}
              </h3>
              {contactName && (
                <p className="text-sm text-gray-600 mt-0.5">{contactName}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>
        </div>

        {/* Cuerpo */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-[var(--accent)] border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-3 text-sm text-gray-500">
                Cargando horarios...
              </p>
            </div>
          ) : allSlots.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">
                No hay horarios configurados para este proveedor.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {!hasAnyAvailable && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                  Todos los horarios están ocupados. Intenta más tarde o contacta directamente al proveedor.
                </div>
              )}
              {dates.map((dateKey) => (
                <div key={dateKey}>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 capitalize">
                    {fmtFullDate(slotsByDate[dateKey][0].startsAt)}
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {slotsByDate[dateKey].map((slot) => {
                      const isAvailable = slot.available > 0;
                      return (
                        <button
                          key={slot.id}
                          disabled={booking || !isAvailable}
                          onClick={() => isAvailable && book(slot.id)}
                          className={`px-4 py-3 rounded-lg border-2 transition text-center font-medium ${
                            isAvailable
                              ? "border-gray-200 hover:border-[var(--accent)] hover:bg-[var(--accent)]/5 text-gray-900 cursor-pointer"
                              : "border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed line-through"
                          } ${booking ? "opacity-50 cursor-not-allowed" : ""}`}
                          title={isAvailable ? "Disponible" : "Ocupado"}
                        >
                          {fmtHour(slot.startsAt)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {msg && (
            <div
              className={`mt-6 rounded-lg px-4 py-3 ${
                success
                  ? "bg-green-50 border border-green-200 text-green-900"
                  : "bg-red-50 border border-red-200 text-red-900"
              }`}
            >
              <p className="text-sm font-medium">{msg}</p>
              {success && (
                <p className="text-xs text-gray-600 mt-1">
                  Cerrando en 2 segundos...
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
