"use client";

import Link from "next/link";

export default function LoginForm({
  email,
  password,
  loading,
  onChangeEmail,
  onChangePassword,
  onSubmit,
  showResendVerification,
  onResendVerification,
  resendLoading,
  resendOkMsg,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      <input
        className="w-full p-2.5 rounded-xl ring-1 ring-[var(--border)] bg-transparent text-sm"
        placeholder="Correo"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => onChangeEmail(e.target.value)}
        required
      />
      <div className="relative">
        <input
          className="w-full p-2.5 pr-10 rounded-xl ring-1 ring-[var(--border)] bg-transparent text-sm"
          placeholder="Contraseña"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => onChangePassword(e.target.value)}
          required
        />
      </div>

      <button
        disabled={loading}
        className="w-full p-2.5 rounded-xl bg-black text-white font-semibold text-sm"
      >
        {loading ? "Entrando..." : "Entrar"}
      </button>

      {showResendVerification ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-left text-sm text-amber-950">
          <p className="font-medium mb-2">
            Tu cuenta aún no está verificada. Revisa spam o solicita un nuevo
            correo.
          </p>
          <button
            type="button"
            disabled={resendLoading || !email?.trim()}
            onClick={onResendVerification}
            className="w-full p-2 rounded-lg bg-amber-700 text-white font-semibold text-sm hover:bg-amber-800 disabled:opacity-50"
          >
            {resendLoading ? "Enviando…" : "Reenviar correo de verificación"}
          </button>
          {resendOkMsg ? (
            <p className="mt-2 text-xs text-green-800">{resendOkMsg}</p>
          ) : null}
        </div>
      ) : null}

      <p className="text-xs text-[var(--muted)] mt-2 text-right">
        <Link
          href="/reset-request"
          className="underline underline-offset-2 hover:opacity-80"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </p>
    </form>
  );
}
