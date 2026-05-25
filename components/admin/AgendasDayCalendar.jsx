"use client";

function dayKey(dateLike) {
  const d = new Date(dateLike);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toMinutes(dateLike) {
  const d = new Date(dateLike);
  return d.getHours() * 60 + d.getMinutes();
}

function formatTime(dateLike) {
  return new Date(dateLike).toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDayLabel(dateStr) {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function humanizeTag(tag) {
  return String(tag || "").replaceAll("_", " ");
}

const PROVIDER_COLOR_PALETTE = [
  { bg: "bg-blue-100", border: "border-blue-300", text: "text-blue-900", dot: "bg-blue-400" },
  { bg: "bg-emerald-100", border: "border-emerald-300", text: "text-emerald-900", dot: "bg-emerald-400" },
  { bg: "bg-amber-100", border: "border-amber-300", text: "text-amber-900", dot: "bg-amber-400" },
  { bg: "bg-purple-100", border: "border-purple-300", text: "text-purple-900", dot: "bg-purple-400" },
  { bg: "bg-rose-100", border: "border-rose-300", text: "text-rose-900", dot: "bg-rose-400" },
  { bg: "bg-cyan-100", border: "border-cyan-300", text: "text-cyan-900", dot: "bg-cyan-400" },
  { bg: "bg-lime-100", border: "border-lime-300", text: "text-lime-900", dot: "bg-lime-400" },
  { bg: "bg-fuchsia-100", border: "border-fuchsia-300", text: "text-fuchsia-900", dot: "bg-fuchsia-400" },
];

function hashString(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function providerColor(providerId) {
  const idx = hashString(String(providerId || "")) % PROVIDER_COLOR_PALETTE.length;
  return PROVIDER_COLOR_PALETTE[idx];
}

function collectCalendarSlots(providers, selectedProviderId, selectedDate) {
  const aptBySlot = new Map();
  for (const p of providers) {
    for (const apt of p.appointments || []) {
      if (apt.slotId) aptBySlot.set(apt.slotId, apt);
    }
  }

  const rows = [];
  for (const p of providers) {
    if (selectedProviderId && p.id !== selectedProviderId) continue;
    for (const slot of p.slots || []) {
      if (dayKey(slot.startsAt) !== selectedDate) continue;
      if (!slot.isBooked) continue; // UX: solo mostrar espacios ocupados
      const apt = aptBySlot.get(slot.id);
      rows.push({
        slotId: slot.id,
        providerId: p.id,
        providerName: p.companyName,
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        isBooked: slot.isBooked,
        catalogTag: slot.catalogTag,
        buyerName: apt?.buyerName || null,
      });
    }
  }
  rows.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  return rows;
}

export default function AgendasDayCalendar({
  providers,
  selectedProviderId,
  selectedDate,
  onChangeDate,
  onSelectProvider,
}) {
  const slots = collectCalendarSlots(providers, null, selectedDate);

  const HOUR_START = 8 * 60;
  const HOUR_END = 18 * 60;
  const minuteSpan = HOUR_END - HOUR_START;
  const displayName = selectedProviderId
    ? providers.find((p) => p.id === selectedProviderId)?.companyName
    : null;
  const providerLegend = [];
  const seenProvider = new Set();
  for (const s of slots) {
    if (seenProvider.has(s.providerId)) continue;
    seenProvider.add(s.providerId);
    providerLegend.push({
      providerId: s.providerId,
      providerName: s.providerName,
      color: providerColor(s.providerId),
    });
  }

  const moveDay = (delta) => {
    const [y, m, d] = selectedDate.split("-").map(Number);
    const next = new Date(y, m - 1, d + delta);
    onChangeDate(dayKey(next));
  };

  return (
    <div className="bg-white shadow rounded-lg p-4 md:p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-lg font-bold text-gray-900">Vista de día</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => moveDay(-1)}
            className="px-2.5 py-1.5 rounded border border-gray-300 text-sm"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => onChangeDate(dayKey(new Date()))}
            className="px-2.5 py-1.5 rounded border border-gray-300 text-sm"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => moveDay(1)}
            className="px-2.5 py-1.5 rounded border border-gray-300 text-sm"
          >
            →
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-600 capitalize">
        {formatDayLabel(selectedDate)}
      </p>
      <p className="text-xs text-gray-500 mt-1">
        {displayName
          ? `Proveedor resaltado: ${displayName}`
          : "Mostrando todos los proveedores filtrados"}
      </p>

      <div className="mt-3">
        <p className="text-xs text-gray-500 mb-1">
          Mostrando solo espacios ocupados. Si seleccionas un proveedor, sus bloques se resaltan.
        </p>
        <div className="rounded-lg border border-gray-200 bg-white p-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-1.5">
            Empresas con citas este día
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-28 overflow-auto pr-1 text-xs text-gray-600">
          {providerLegend.length === 0 ? (
            <span className="text-gray-500">Sin citas para este día.</span>
          ) : (
            providerLegend.map((item) => (
              <span
                key={item.providerId}
                className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 min-w-0"
                title={item.providerName}
              >
                <span className={`inline-block h-2.5 w-2.5 rounded-full ${item.color.dot}`} />
                <span className="max-w-[110px] truncate">{item.providerName}</span>
              </span>
            ))
          )}
          </div>
        </div>
      </div>

      <div className="mt-4 md:sticky md:top-4">
        <div className="relative border rounded-lg bg-gray-50 h-[700px] max-h-[calc(100vh-220px)] overflow-auto">
        {[8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((h) => (
          <div key={h} className="absolute left-0 right-0 border-t border-gray-200" style={{ top: `${((h * 60 - HOUR_START) / minuteSpan) * 100}%` }}>
            <span className="absolute -left-1 -top-2 text-[11px] text-gray-400 bg-gray-50 pr-1">
              {String(h).padStart(2, "0")}:00
            </span>
          </div>
        ))}

        {slots.map((s) => {
          const start = toMinutes(s.startsAt);
          const end = toMinutes(s.endsAt);
          const top = ((start - HOUR_START) / minuteSpan) * 100;
          const height = (Math.max(28, end - start) / minuteSpan) * 100;
          const isSelected = selectedProviderId === s.providerId;
          const hasSelection = Boolean(selectedProviderId);
          return (
            <button
              key={s.slotId}
              type="button"
              onClick={() => onSelectProvider?.(s.providerId)}
              className={`absolute left-14 right-2 rounded-md border px-2 py-1 text-left shadow-sm ${
                providerColor(s.providerId).bg
              } ${providerColor(s.providerId).border} ${providerColor(s.providerId).text} ${
                hasSelection ? (isSelected ? "opacity-100 ring-2 ring-gray-700" : "opacity-35") : "opacity-100"
              }`}
              style={{ top: `${top}%`, height: `${height}%` }}
              title={`${s.providerName} · ${formatTime(s.startsAt)} - ${formatTime(
                s.endsAt
              )}`}
            >
              <div className="text-[11px] font-semibold truncate leading-tight">
                {s.providerName}
              </div>
              <div className="text-[10px] font-medium leading-tight">
                {formatTime(s.startsAt)} - {formatTime(s.endsAt)}
              </div>
              <div className="text-[10px] truncate opacity-80 leading-tight capitalize">
                {humanizeTag(s.catalogTag)}
              </div>
              {s.isBooked && s.buyerName ? (
                <div className="text-[10px] truncate leading-tight">
                  {s.buyerName}
                </div>
              ) : null}
            </button>
          );
        })}

          {slots.length === 0 ? (
            <div className="absolute inset-0 grid place-items-center text-sm text-gray-500 px-6 text-center">
              No hay bloques para este día con el filtro actual.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

