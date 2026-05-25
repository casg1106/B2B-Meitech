"use client";

export default function SignInCard({ children }) {
  return (
    <div className="max-w-sm mx-auto text-left rounded-2xl ring-1 ring-[var(--border)] bg-white/60 backdrop-blur p-4 md:p-5 shadow-sm">
      {children}
    </div>
  );
}
