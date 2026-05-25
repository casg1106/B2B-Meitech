"use client";

export default function SignInHero() {
  return (
    <h1 className="font-extrabold tracking-tight mb-2 md:mb-3 leading-tight">
      {/* Mobile version */}
      <span className="block md:hidden text-2xl leading-snug">
        <span className="relative inline-block pb-1">
          Accede al Matchmaking
          <span
            aria-hidden
            className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] w-20 bg-[var(--accent)] rounded-sm"
          />
        </span>
        <br />
        <span className="relative inline-block pb-1">
          de&nbsp;Proveeduría
          <span
            aria-hidden
            className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] w-16 bg-[var(--accent)] rounded-sm"
          />
        </span>
      </span>

      {/* Desktop version */}
      <span className="hidden md:block text-5xl">
        <span className="relative inline-block pb-1">
          Accede al Matchmaking de
          <span
            aria-hidden
            className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[4px] w-44 bg-[var(--accent)] rounded-sm"
          />
        </span>
        <br />
        <span className="relative inline-block pb-1">
          Proveeduría
          <span
            aria-hidden
            className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[4px] w-40 bg-[var(--accent)] rounded-sm"
          />
        </span>
      </span>
    </h1>
  );
}
