"use client";

import { signIn } from "next-auth/react";
import Image from "next/image";

export default function GoogleButton() {
  return (
    <button
      onClick={() =>
        signIn("google", {
          callbackUrl: "/postlogin",
          prompt: "select_account",
        })
      }
      className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white text-black ring-1 ring-[var(--border)] hover:bg-[var(--accent)] transition"
      type="button"
      aria-label="Iniciar sesión con Google"
    >
      <Image src="/google-icon.png" alt="" width={16} height={16} />
      <span className="text-sm font-medium">Continuar con Google</span>
    </button>
  );
}
