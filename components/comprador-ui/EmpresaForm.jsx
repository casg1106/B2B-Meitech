"use client";

import { useEffect, useState } from "react";

const initialForm = {
  companyName: "",
  phone: "",
  sector: "",
  volume: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
};

export default function EmpresaForm() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const res = await fetch("/api/comprador/empresa");
        if (!res.ok) {
          if (!ignore) setLoading(false);
          return;
        }
        const data = await res.json();
        if (!ignore && data.companyProfile) {
          setForm({
            companyName: data.companyProfile.companyName || "",
            phone: data.companyProfile.phone || "",
            sector: data.companyProfile.sector || "",
            volume: data.companyProfile.volume || "",
            address: data.companyProfile.address || "",
            city: data.companyProfile.city || "",
            state: data.companyProfile.state || "",
            postalCode: data.companyProfile.postalCode || "",
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setMessage({ type: "", text: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setSaving(true);
    try {
      const res = await fetch("/api/comprador/empresa", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Error al guardar" });
        return;
      }
      setMessage({ type: "success", text: "Datos de empresa guardados correctamente" });
      setTimeout(() => setMessage({ type: "", text: "" }), 4000);
    } catch (err) {
      setMessage({ type: "error", text: "Error de conexión" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-white/70 backdrop-blur p-5 shadow-sm">
        <p className="text-sm text-[var(--muted)]">Cargando datos de empresa…</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-white/70 backdrop-blur p-5 md:p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-[var(--text)] mb-1">
        Datos de mi empresa
      </h3>
      <p className="text-sm text-[var(--muted)] mb-4">
        Indica la empresa a la que perteneces. Estos datos aparecerán en reportes y en tus citas.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {message.text && (
          <div
            className={`rounded-lg px-3 py-2 text-sm ${
              message.type === "error"
                ? "bg-red-50 text-red-800 border border-red-200"
                : "bg-green-50 text-green-800 border border-green-200"
            }`}
          >
            {message.text}
          </div>
        )}

        <div>
          <label className="label" htmlFor="empresa-companyName">
            Empresa *
          </label>
          <input
            id="empresa-companyName"
            name="companyName"
            type="text"
            value={form.companyName}
            onChange={handleChange}
            required
            className="input"
            placeholder="Ej. Mi Empresa S.A. de C.V."
          />
        </div>

        <div>
          <label className="label" htmlFor="empresa-phone">
            Teléfono Empresa
          </label>
          <input
            id="empresa-phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            className="input"
          />
        </div>

        <div>
          <label className="label" htmlFor="empresa-sector">
            Sector Empresa
          </label>
          <input
            id="empresa-sector"
            name="sector"
            type="text"
            value={form.sector}
            onChange={handleChange}
            className="input"
            placeholder="Ej. Automotriz"
          />
        </div>

        <div>
          <label className="label" htmlFor="empresa-volume">
            Volumen Empresa
          </label>
          <input
            id="empresa-volume"
            name="volume"
            type="text"
            value={form.volume}
            onChange={handleChange}
            className="input"
            placeholder="Ej. Medio, Alto"
          />
        </div>

        <div>
          <label className="label" htmlFor="empresa-address">
            Dirección Empresa
          </label>
          <input
            id="empresa-address"
            name="address"
            type="text"
            value={form.address}
            onChange={handleChange}
            className="input"
            placeholder="Calle y número"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label" htmlFor="empresa-city">
              Ciudad
            </label>
            <input
              id="empresa-city"
              name="city"
              type="text"
              value={form.city}
              onChange={handleChange}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="empresa-state">
              Estado
            </label>
            <input
              id="empresa-state"
              name="state"
              type="text"
              value={form.state}
              onChange={handleChange}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="empresa-postalCode">
              Código postal
            </label>
            <input
              id="empresa-postalCode"
              name="postalCode"
              type="text"
              value={form.postalCode}
              onChange={handleChange}
              className="input"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full sm:w-auto px-6 py-2.5 disabled:opacity-60"
          >
            {saving ? "Guardando…" : "Guardar datos de empresa"}
          </button>
        </div>
      </form>
    </div>
  );
}
