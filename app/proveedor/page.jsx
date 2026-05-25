// app/proveedor/page.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import VendorHero from "@/components/proveedor-ui/VendorHero";
import LeadsList from "@/components/proveedor-ui/LeadsList";

export default function ProveedorPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const isAuthed = status === "authenticated";

  const [leads, setLeads] = useState([]);
  const [vendorTags, setVendorTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const leadsRef = useRef(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/signin");
      return;
    }

    if (status === "authenticated") {
      fetchLeads();
    }
  }, [status, router]);

  const fetchLeads = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/vendor/leads");

      if (res.status === 401) {
        router.push("/signin");
        return;
      }

      if (res.status === 403) {
        setError("No tienes permisos para acceder a esta sección.");
        return;
      }

      if (res.status === 402) {
        router.push("/suscripcion");
        return;
      }

      const data = await res.json();
      setLeads(data.leads || []);
      setVendorTags(data.vendorTags || []);
    } catch (e) {
      setError("Error al cargar los datos. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  // Scroll to leads when loaded
  useEffect(() => {
    if (leads.length > 0 && leadsRef.current) {
      requestAnimationFrame(() => {
        leadsRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [leads]);

  if (status === "loading" || loading) {
    return (
      <section className="max-w-6xl mx-auto px-4 md:px-6 pt-10 md:pt-16 pb-12">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="inline-flex items-center gap-3">
              <svg
                className="animate-spin h-6 w-6 text-[var(--accent)]"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
              <span className="text-lg font-medium">
                Buscando compradores potenciales...
              </span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="max-w-6xl mx-auto px-4 md:px-6 pt-10 md:pt-16 pb-12">
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
            <svg
              className="w-8 h-8 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <p className="text-red-600 font-medium mb-2">{error}</p>
          <button
            onClick={fetchLeads}
            className="mt-4 px-4 py-2 rounded-lg bg-[var(--accent)] text-black font-semibold hover:opacity-90"
          >
            Reintentar
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 md:px-6 pt-10 md:pt-16 pb-12">
      <div className="max-w-3xl">
        <VendorHero vendorTags={vendorTags} />
      </div>

      <LeadsList leads={leads} leadsRef={leadsRef} />

      {/* Refresh button */}
      <div className="mt-8 text-center">
        <button
          onClick={fetchLeads}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Actualizar resultados
        </button>
      </div>
    </section>
  );
}

