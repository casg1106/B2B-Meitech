// app/comprador/page.jsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import HeroCopy from "@/components/matchmaking-ui/HeroCopy";
import MatchForm from "@/components/matchmaking-ui/MatchForm";
import ResultsList from "@/components/matchmaking-ui/ResultsList";
import InvitationCard from "@/components/comprador-ui/InvitationCard";
import EmpresaForm from "@/components/comprador-ui/EmpresaForm";
import { buildDirectorioHref } from "@/lib/match/directorioHref";
import {
  guessIndustriaFromSector,
  guessVolumenFromProfile,
  summarizeMatchCriteria,
} from "@/lib/constants/matchOptions";

export default function CompradorPage() {
  const router = useRouter();
  const { status } = useSession();
  const isAuthed = status === "authenticated";

  const [form, setForm] = useState({
    industria: "automotriz",
    proceso: "moldes_de_inyeccion",
    volumen: "medio",
    certificado: false,
    ubicacion: "nacional",
    details: "",
  });

  const [result, setResult] = useState(null);
  /** Criterios del último match exitoso (para enlazar al directorio ampliado). */
  const [matchCriteria, setMatchCriteria] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paywallMsg, setPaywallMsg] = useState("");
  
  // Invitations state
  const [invitations, setInvitations] = useState([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);

  const resultsRef = useRef(null);
  const invitationScrollDoneRef = useRef(null);
  const matchPrefillAppliedRef = useRef(false);
  const [tagCounts, setTagCounts] = useState({});
  const [totalVendors, setTotalVendors] = useState(undefined);
  const [deepLinkMsg, setDeepLinkMsg] = useState(null);
  const [guestInviteInUrl, setGuestInviteInUrl] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setGuestInviteInUrl(Boolean(new URLSearchParams(window.location.search).get("invitation")));
  }, []);

  useEffect(() => {
    if (!isAuthed) return;
    let cancelled = false;
    (async () => {
      try {
        const [empRes, metaRes] = await Promise.all([
          fetch("/api/comprador/empresa"),
          fetch("/api/match/meta"),
        ]);
        if (cancelled) return;
        if (metaRes.ok) {
          const m = await metaRes.json();
          setTagCounts(m.tagCounts && typeof m.tagCounts === "object" ? m.tagCounts : {});
          setTotalVendors(
            typeof m.totalVendors === "number" ? m.totalVendors : undefined
          );
        }
        if (!matchPrefillAppliedRef.current && empRes.ok) {
          const d = await empRes.json();
          const cp = d.companyProfile;
          if (cp) {
            matchPrefillAppliedRef.current = true;
            setForm((f) => ({
              ...f,
              industria: guessIndustriaFromSector(cp.sector) ?? f.industria,
              volumen: guessVolumenFromProfile(cp.volume) ?? f.volumen,
            }));
          }
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthed]);

  const criteriaSummary = useMemo(
    () =>
      matchCriteria ? summarizeMatchCriteria(matchCriteria) : null,
    [matchCriteria]
  );

  // Fetch invitations when authenticated
  useEffect(() => {
    if (isAuthed) {
      fetchInvitations();
    }
  }, [isAuthed]);

  const fetchInvitations = async () => {
    setLoadingInvitations(true);
    try {
      const res = await fetch("/api/invitations");
      const data = await res.json();
      setInvitations(data.invitations || []);
    } catch (err) {
      console.error("Error fetching invitations:", err);
    } finally {
      setLoadingInvitations(false);
    }
  };

  useEffect(() => {
    if (!isAuthed || loadingInvitations) return;
    if (typeof window === "undefined") return;

    const q = new URLSearchParams(window.location.search);
    const invitationId = q.get("invitation");
    const respond = q.get("respond");

    if (!invitationId) return;

    const match = invitations.find((i) => i.id === invitationId);

    if (respond === "accept" || respond === "reject") {
      const lockKey = `invitation-respond-${invitationId}-${respond}`;
      const lockState = sessionStorage.getItem(lockKey);
      if (lockState === "done") {
        if (window.location.search) {
          router.replace("/comprador", { scroll: false });
        }
        return;
      }
      if (lockState === "pending") return;

      if (!match) {
        setDeepLinkMsg(
          "No encontramos esa invitación pendiente. Puede que ya la hayas respondido o que debas iniciar sesión con el correo que recibió la invitación."
        );
        router.replace("/comprador", { scroll: false });
        return;
      }

      sessionStorage.setItem(lockKey, "pending");
      const action = respond;
      (async () => {
        try {
          const res = await fetch(`/api/invitations/${invitationId}/respond`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action }),
          });
          const data = await res.json();
          if (!res.ok) {
            sessionStorage.removeItem(lockKey);
            setDeepLinkMsg(data.error || "No se pudo completar la acción.");
            router.replace("/comprador", { scroll: false });
            return;
          }
          sessionStorage.setItem(lockKey, "done");
          setInvitations((prev) => prev.filter((inv) => inv.id !== invitationId));
          router.replace("/comprador", { scroll: false });
          if (action === "accept") {
            alert("¡Cita agendada! El proveedor ha sido notificado.");
          } else {
            alert("Invitación rechazada.");
          }
        } catch {
          sessionStorage.removeItem(lockKey);
          setDeepLinkMsg("Error de red al responder la invitación.");
        }
      })();
      return;
    }

    if (match && invitationScrollDoneRef.current !== invitationId) {
      invitationScrollDoneRef.current = invitationId;
      requestAnimationFrame(() => {
        document
          .getElementById(`invitation-card-${invitationId}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }, [isAuthed, loadingInvitations, invitations, router]);

  useEffect(() => {
    if (result && resultsRef.current) {
      requestAnimationFrame(() => {
        resultsRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [result]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: name === "certificado" ? value === "true" : value,
    }));
  };
  // Ensure details is sent as string (textarea)
  const formPayload = { ...form, details: form.details ?? "" };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthed) {
      const qs =
        typeof window !== "undefined" ? window.location.search || "" : "";
      await signIn("google", { callbackUrl: `/comprador${qs}` });
      return;
    }

    setLoading(true);
    setPaywallMsg("");
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formPayload),
      });

      if (res.status === 402) {
        const j = await res.json().catch(() => ({}));
        setPaywallMsg(
          j?.error || "Se requiere suscripción activa para continuar."
        );
        setResult(null);
        setMatchCriteria(null);
        return;
      }

      const json = await res.json();
      setResult(json);
      setMatchCriteria(formPayload);
    } finally {
      setLoading(false);
    }
  };

  const handleInvitationRespond = (action, invitationId) => {
    // Remove the invitation from the list immediately
    setInvitations((prev) => prev.filter((inv) => inv.id !== invitationId));

    if (action === "accept") {
      alert("¡Cita agendada! El proveedor ha sido notificado.");
    } else {
      alert("Invitación rechazada.");
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 md:px-6 pt-10 md:pt-16 pb-12">
      {!isAuthed && guestInviteInUrl && (
        <div className="mb-8 p-4 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent)]/10">
          <p className="font-semibold text-gray-900 mb-2">
            Tienes un enlace de invitación
          </p>
          <p className="text-sm text-gray-700 mb-3">
            Inicia sesión con el mismo correo al que te llegó la invitación para verla y confirmarla.
          </p>
          <button
            type="button"
            onClick={() => {
              const path =
                typeof window !== "undefined"
                  ? `${window.location.pathname}${window.location.search}`
                  : "/comprador";
              signIn("google", { callbackUrl: path });
            }}
            className="px-4 py-2 rounded-lg bg-[var(--accent)] text-black font-semibold"
          >
            Iniciar sesión con Google
          </button>
        </div>
      )}

      {deepLinkMsg && (
        <div className="mb-6 p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-sm">
          {deepLinkMsg}
        </div>
      )}

      {/* Invitations Section - Show prominently if there are pending invitations */}
      {isAuthed && invitations.length > 0 && (
        <div className="mb-10">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-extrabold text-gray-900">
              🎯 Tienes {invitations.length} invitación{invitations.length > 1 ? "es" : ""} pendiente{invitations.length > 1 ? "s" : ""}
            </h2>
            <p className="text-[var(--muted)] mt-1">
              Proveedores te han invitado a reunirte con ellos
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {invitations.map((invitation) => (
              <InvitationCard
                key={invitation.id}
                invitation={invitation}
                onRespond={handleInvitationRespond}
              />
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-7">
          <div className="md:-ml-8 lg:-ml-16 xl:-ml-24">
            <HeroCopy />
          </div>
        </div>

        <div className="md:col-span-5 md:-mr-12 lg:-mr-20 xl:-mr-20 space-y-6">
          {isAuthed && (
            <EmpresaForm />
          )}
          {paywallMsg ? (
            <div className="p-3 mb-3 rounded-md bg-yellow-50 border border-yellow-200 text-yellow-900 text-sm">
              {paywallMsg}{" "}
              <a href="/suscripcion" className="underline">
                Suscribirme
              </a>
            </div>
          ) : null}

          <MatchForm
            form={form}
            onChange={onChange}
            onSubmit={onSubmit}
            loading={loading}
            tagCounts={tagCounts}
            totalVendors={totalVendors}
          />
        </div>
      </div>

      {result && (
        <ResultsList
          result={result}
          resultsRef={resultsRef}
          directoryHref={
            matchCriteria ? buildDirectorioHref(matchCriteria) : undefined
          }
          criteriaSummary={criteriaSummary}
        />
      )}
    </section>
  );
}
