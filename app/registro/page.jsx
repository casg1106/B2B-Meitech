// app/registro/page.jsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";

import RegistroHero from "@/components/registro-ui/RegistroHero";
import RegistroForm from "@/components/registro-ui/RegistroForm";

export default function RegistroEmpresaPage() {
  const router = useRouter();
  const { status, data } = useSession();
  const isAuthed = status === "authenticated";
  const role = data?.user?.role ?? null;
  const subscribed = !!data?.user?.subscribed;
  const isProvider = role === "EXTERNAL_VENDOR" || role === "EXHIBITOR";

  useEffect(() => {
    if (status === "authenticated" && !isProvider) {
      // Un comprador no debe estar aquí
      router.replace("/matchmaking");
    }
    if (status === "authenticated") {
      // Un comprador no debe estar aquí
      if (!isProvider) {
        router.replace("/matchmaking");
        return;
      }
      // EXTERNAL_VENDOR sin suscripción -> a /suscripcion
      if (role === "EXTERNAL_VENDOR" && !subscribed) {
        router.replace("/suscripcion");
        return;
      }
    }
  }, [status, isProvider, router]);

  const [sector, setSector] = useState("automotriz");
  const [servicios, setServicios] = useState([]);
  const [form, setForm] = useState({
    empresa: "",
    direccion: "",
    cp: "",
    ciudad: "",
    estado: "",
    telefono: "",
    sector: "automotriz",
    volumen: "medio",
    productosServicios: [],
    otroServicio: "",
    details: "",
  });
  const [enviando, setEnviando] = useState(false);
  const [ok, setOk] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/categories?sector=${encodeURIComponent(sector)}`)
      .then((r) => r.json())
      .then(setServicios)
      .catch(() => setServicios([]));
  }, [sector]);

  const onChange = (e) => {
    setError("");
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const onSector = (e) => {
    setError("");
    setSector(e.target.value);
    onChange(e);
    setForm((f) => ({ ...f, productosServicios: [], otroServicio: "" }));
  };

  // ✅ nuevo: multi-select handler
  const onServiciosChange = (values) => {
    setError("");
    setForm((f) => ({ ...f, productosServicios: values }));
  };

  const onServicioToggle = () => {};

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isAuthed) {
      await signIn("google", { callbackUrl: "/registro" });
      return;
    }

    const hasProduct = (form.productosServicios?.length ?? 0) > 0 || (form.otroServicio ?? "").trim().length > 0;
    if (!hasProduct) {
      setError("Indica al menos un producto o servicio que ofrece tu empresa (selecciona de la lista o escribe en «Otro»).");
      return;
    }

    setEnviando(true);

    const payload = { ...form };

    const res = await fetch("/api/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.status === 402) {
      setEnviando(false);
      router.replace("/suscripcion");
      return;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Error al guardar. Revisa que todos los campos obligatorios estén completos.");
      setEnviando(false);
      return;
    }

    setOk(true);
    setEnviando(false);

    if (res.ok) setTimeout(() => router.replace("/matchmaking"), 600);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 pt-10 md:pt-16 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 lg:gap-16">
        <div className="md:col-span-7">
          <div className="md:-ml-8 lg:-ml-16 xl:-ml-24">
            <RegistroHero />
          </div>
        </div>

        <div className="md:col-span-5 md:-mr-8 lg:-mr-12 xl:-mr-16 md:-mt-4 lg:-mt-6">
          {ok ? (
            <div className="sticky-card">
              <div className="p-2 rounded bg-green-50 border border-green-200">
                <b>¡Listo!</b> Tu perfil quedó registrado. Te llevamos al
                Matchmaking…
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                  {error}
                </div>
              )}
              <RegistroForm
                form={form}
                servicios={servicios}
                onChange={onChange}
                onSector={onSector}
                onServiciosChange={onServiciosChange}
                onSubmit={onSubmit}
                enviando={enviando}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
