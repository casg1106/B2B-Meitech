import { Suspense } from "react";
import DirectorioClient from "./DirectorioClient";

export default function CompradorDirectorioPage() {
  return (
    <Suspense
      fallback={
        <p className="p-10 text-center text-[var(--muted)]">
          Cargando…
        </p>
      }
    >
      <DirectorioClient />
    </Suspense>
  );
}
