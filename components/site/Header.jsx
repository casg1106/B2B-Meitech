"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";

const MAIN_SITE_URL = "https://meitechexpo.com";

const ROLE_LABELS = {
  BUYER: "Comprador",
  EXTERNAL_VENDOR: "Proveedor",
  EXHIBITOR: "Expositor",
  ADMIN: "Admin",
};

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

function NavLink({ href, label }) {
  const pathname = usePathname();
  const active = isActive(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`px-3 py-2 font-semibold tracking-wide transition-colors hover:text-[var(--accent)] ${
        active ? "text-[var(--accent)]" : "text-white"
      }`}
    >
      {label}
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false); // menú móvil
  const [userOpen, setUserOpen] = useState(false); // popover del usuario (móvil)
  const pathname = usePathname();
  const isForms = pathname === "/" || pathname.startsWith("/matchmaking") || pathname.startsWith("/comprador") || pathname.startsWith("/proveedor");
  const { data: session, status } = useSession();
  const showRole = !!session?.user?.roleChosen && !!session?.user?.role;
  const userRole = session?.user?.role;
  
  // Inicial para el avatar si no hay foto
  const initial = (session?.user?.name ||
    session?.user?.email ||
    "?")[0]?.toUpperCase();

  // Build menu based on user role
  const isProvider = userRole === "EXTERNAL_VENDOR" || userRole === "EXHIBITOR";
  const portalHref = isProvider ? "/proveedor" : "/comprador";
  const portalLabel = isProvider ? "Portal Proveedor" : "Matchmaking";

  const menu = [
    { href: portalHref, label: portalLabel },
    { href: MAIN_SITE_URL, label: "Volver al sitio", external: true },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0d0d0d]/95 backdrop-blur border-b border-white/10 text-white/90">
      <div className="w-full">
        {/* altura y espacios responsive */}
        <div className="h-16 md:h-20 flex items-center justify-start gap-6 md:gap-8">
          <div className="pl-4 md:pl-6 shrink-0 leading-none">
            {isForms ? (
              <Image
                src="/logo.png"
                alt="DieCasting Expo México"
                width={110}
                height={32}
                className="w-[96px] md:w-[110px] h-auto"
                priority
              />
            ) : (
              <Link href="/" aria-label="Ir al inicio">
                <Image
                  src="/logo.png"
                  alt="DieCasting Expo México"
                  width={110}
                  height={32}
                  className="w-[96px] md:w-[110px] h-auto"
                  priority
                />
              </Link>
            )}
          </div>

          {/* Nav desktop */}
          <nav className="hidden md:flex items-center text-[15px]">
            <div className="w-2" />
            {menu.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="px-3 py-2 font-semibold tracking-wide hover:text-[var(--accent)]"
                  target="_blank"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink key={item.href} {...item} />
              )
            )}
          </nav>

          {/* Acciones desktop (solo si hay sesión y NO estamos en /signin) */}
          {status === "authenticated" && pathname !== "/signin" && (
            <div className="ml-auto mr-3 md:mr-4 hidden md:flex items-center gap-3">
              <span className="text-sm opacity-80">
                {session.user?.name || session.user?.email}
                {showRole ? ` • ${ROLE_LABELS[session.user.role] || session.user.role}` : ""}
              </span>
              <button
                onClick={() => signOut()}
                className="px-3 py-1.5 rounded bg-white text-black hover:bg-[var(--accent)]"
              >
                Salir
              </button>
            </div>
          )}

          {/* Botón menú móvil */}
          <button
            className="md:hidden ml-auto inline-flex items-center rounded-md border border-white/20 px-3 py-2 text-sm mr-2"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Abrir menú"
          >
            Menú
          </button>

          {/* Avatar/usuario móvil (solo si hay sesión) */}
          {status === "authenticated" && pathname !== "/signin" && (
            <div
              className="relative md:hidden mr-3"
              tabIndex={-1}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  setUserOpen(false);
              }}
            >
              <button
                onClick={() => setUserOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={userOpen}
                aria-label="Cuenta"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full overflow-hidden bg-[var(--accent)] text-black font-bold shadow"
              >
                {session.user?.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user?.name || "Avatar"}
                    width={36}
                    height={36}
                    className="w-9 h-9 object-cover rounded-full"
                  />
                ) : (
                  initial
                )}
              </button>

              {userOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-lg border border-white/10 bg-[#0d0d0d] text-white shadow-lg">
                  <div className="px-3 py-2 border-b border-white/10">
                    <p className="text-sm font-semibold truncate">
                      {session.user?.name || "Usuario"}
                    </p>
                    <p className="text-xs opacity-70 truncate">
                      {session.user?.email}
                    </p>
                  </div>
                  <button
                    onClick={() => signOut()}
                    className="w-full text-left px-3 py-2 text-sm hover:text-[var(--accent)]"
                  >
                    Salir
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Menú móvil (drawer) */}
      {open && (
        <nav className="md:hidden border-t border-white/10 bg-[#080808]">
          <div className="px-4 py-3 grid gap-2 text-[15px]">
            {menu.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="px-2 py-1.5 font-semibold tracking-wide text-white hover:text-[var(--accent)]"
                  target="_blank"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink key={item.href} {...item} />
              )
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
