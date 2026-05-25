"use client";

export default function SignInTabs({ tab, onTab }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-4">
      <button
        type="button"
        onClick={() => onTab("login")}
        className={`px-3 py-2 rounded-xl ring-1 ring-[var(--border)] text-sm transition ${
          tab === "login" ? "bg-[var(--accent)]" : "bg-transparent"
        }`}
      >
        Entrar
      </button>
      <button
        type="button"
        onClick={() => onTab("register")}
        className={`px-3 py-2 rounded-xl ring-1 ring-[var(--border)] text-sm transition ${
          tab === "register" ? "bg-[var(--accent)]" : "bg-transparent"
        }`}
      >
        Crear cuenta
      </button>
    </div>
  );
}
