"use client";

import { useState, useEffect, Suspense } from "react";
import { signIn } from "next-auth/react";
import { fetchJson } from "@/lib/core/http";
import { useSearchParams } from "next/navigation";

import SignInHero from "@/components/signin-ui/SignInHero";
import SignInCard from "@/components/signin-ui/SignInCard";
import SignInTabs from "@/components/signin-ui/SignInTabs";
import Alerts from "@/components/signin-ui/Alerts";
import LoginForm from "@/components/signin-ui/LoginForm";
import RegisterForm from "@/components/signin-ui/RegisterForm";
import GoogleButton from "@/components/signin-ui/GoogleButton";

function SignInContent() {
  const search = useSearchParams();
  const [tab, setTab] = useState("login");

  // login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // registro
  const [name, setName] = useState("");
  const [role, setRole] = useState("BUYER");
  const [registrationSegment, setRegistrationSegment] = useState(null);

  const [loading, setLoading] = useState(false);
  const [okMsg, setOkMsg] = useState("");
  const [err, setErr] = useState("");
  const [showResendVerification, setShowResendVerification] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendOkMsg, setResendOkMsg] = useState("");

  useEffect(() => {
    const verif = search.get("verif");
    const reset = search.get("reset");
    const authErr = search.get("error");

    if (verif === "ok") {
      setOkMsg("Tu correo fue verificado.");
      setErr("");
      setTab("login");
    } else if (verif === "invalid") {
      setErr("El enlace de verificación es inválido o ya expiró.");
    } else if (reset === "ok") {
      setOkMsg("Tu contraseña fue actualizada");
      setErr("");
      setTab("login");
    }

    if (authErr === "CredentialsSignin") {
      setErr(
        "Correo o contraseña incorrectos. Si ya verificaste tu cuenta, revisa que los datos sean correctos."
      );
      setShowResendVerification(false);
    }
    if (authErr === "google_blocked") {
      setErr(
        "Este correo ya tiene una cuenta manual. Inicia sesión con tu correo y contraseña."
      );
    }
  }, [search]);

  const onResendVerification = async () => {
    setResendOkMsg("");
    setErr("");
    setResendLoading(true);
    try {
      const res = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(data?.error || "No se pudo reenviar el correo.");
        return;
      }
      if (data.already) {
        setResendOkMsg(
          "Tu correo ya estaba verificado. Intenta iniciar sesión de nuevo."
        );
        setShowResendVerification(false);
      } else {
        setResendOkMsg("Listo. Revisa tu bandeja (y spam) en los próximos minutos.");
      }
    } catch {
      setErr("Error de red al reenviar el correo.");
    } finally {
      setResendLoading(false);
    }
  };

  const onLogin = async (e) => {
    e.preventDefault();
    setErr("");
    setResendOkMsg("");
    setShowResendVerification(false);
    setLoading(true);
    try {
      const { ok, data } = await fetchJson(
        `/api/auth/check-email?email=${encodeURIComponent(email)}`
      );
      if (!ok || !data)
        return setErr("No se pudo validar el correo. Intenta de nuevo.");

      if (data.mode === "google")
        return setErr(
          "Ese correo se registró con Google. Usa 'Continuar con Google'."
        );
      if (data.mode === "none")
        return setErr(
          "No encontramos una cuenta con ese correo. Crea una cuenta o usa Google."
        );

      const needsVerifyHint = data.needsVerification === true;

      const attempt = await fetch("/api/auth/attempt-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const attemptData = await attempt.json().catch(() => ({}));

      if (attempt.status === 403 && attemptData.code === "unverified") {
        setErr(
          "La contraseña es correcta, pero debes verificar tu correo antes de entrar."
        );
        setShowResendVerification(true);
        return;
      }

      if (!attempt.ok) {
        if (needsVerifyHint) {
          setShowResendVerification(true);
          setErr(
            "Correo o contraseña incorrectos. Si no verificaste tu cuenta, reenvía el correo abajo; si la contraseña es incorrecta, corrígela e intenta de nuevo."
          );
        } else {
          setErr("Correo o contraseña incorrectos.");
        }
        return;
      }

      await signIn("credentials", {
        email,
        password,
        callbackUrl: "/postlogin",
        redirect: true,
      });
    } catch {
      setErr("No se pudo iniciar sesión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async (e) => {
    e.preventDefault();
    setErr("");
    setOkMsg("");
    if (!registrationSegment) {
      setErr("Selecciona piezas inyectadas o casting.");
      return;
    }
    setLoading(true);
    try {
      const { ok, data } = await fetchJson("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          registrationSegment,
        }),
      });

      if (!ok) {
        setErr(data?.error || "No se pudo registrar. Intenta de nuevo");
        return;
      }
      setOkMsg("Te enviamos un correo para verificar tu cuenta.");
      setTab("login");
    } catch {
      setErr("No se pudo registrar. Intenta de nuevo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[var(--bg)] text-[var(--text)]">
      <section className="max-w-5xl mx-auto px-4 md:px-6 min-h-[calc(100vh-96px)] pt-10 md:pt-16 grid place-items-start md:place-items-center">
        <div className="w-full text-center">
          <SignInHero />

          <p className="mx-auto max-w-[18rem] md:max-w-xl text-sm md:text-base text-[var(--muted)] mb-6 md:mb-8">
            Inicia sesión manualmente con tu correo o usa Google.
          </p>

          <SignInCard>
            <Alerts okMsg={okMsg} err={err} />
            <SignInTabs tab={tab} onTab={setTab} />

            {tab === "login" ? (
              <LoginForm
                email={email}
                password={password}
                loading={loading}
                onChangeEmail={(v) => {
                  setEmail(v);
                  setShowResendVerification(false);
                  setResendOkMsg("");
                }}
                onChangePassword={setPassword}
                onSubmit={onLogin}
                showResendVerification={showResendVerification}
                onResendVerification={onResendVerification}
                resendLoading={resendLoading}
                resendOkMsg={resendOkMsg}
              />
            ) : (
              <RegisterForm
                name={name}
                email={email}
                password={password}
                role={role}
                registrationSegment={registrationSegment}
                loading={loading}
                onChangeName={setName}
                onChangeEmail={setEmail}
                onChangePassword={setPassword}
                onChangeRole={setRole}
                onChangeRegistrationSegment={setRegistrationSegment}
                onSubmit={onRegister}
              />
            )}

            <div className="relative my-5">
              <div className="h-px bg-[var(--border)] w-full" />
            </div>

            <GoogleButton />
          </SignInCard>
        </div>
      </section>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SignInContent />
    </Suspense>
  );
}
