"use client";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-[#0b0b0b] text-white">
      {/* contenedor: menos padding en móvil, igual que antes en md+ */}
      <div className="max-w-6xl mx-auto px-4 md:px-10 py-10 md:py-14">
        {/* grid: 1 col en móvil, 2 cols en md+ */}
        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-10 md:gap-14">
          {/* Columna izquierda: centrada en móvil, sin márgenes negativos */}
          <div className="text-center md:text-left">
            <Image
              src="/logo.png"
              alt="Diecasting Expo México"
              width={170}
              height={58}
              className="mb-6 mx-auto md:mx-0"
              priority
            />
            <div className="space-y-2 text-[14px] md:text-[15px] leading-relaxed text-white/85">
              <div className="font-semibold text-white tracking-wide">
                QUERÉTARO, CENTRO DE CONGRESOS QCC
              </div>

              <div>
                <a
                  href="mailto:adriana.tavares@meitechexpo.com"
                  className="footer-link"
                >
                  adriana.tavares@meitechexpo.com
                </a>
              </div>

              <div>52 44 21 49 62 92</div>

              <div className="pt-5 md:pt-6">
                <div className="font-semibold text-white tracking-wide">
                  Horario
                </div>
                <div>15 Abril de 9 a.m a 6 p.m</div>
                <div>16 Abril de 9 a.m a 6 p.m</div>
              </div>
            </div>
          </div>

          {/* Columna derecha: centrada en móvil, a la izquierda en md+ */}
          <div className="text-center md:text-left">
            <div className="footer-heading mb-3 md:mb-4">Social</div>
            <ul className="space-y-2 text-[14px] md:text-[15px] text-white/85">
              <li>
                <a
                  className="footer-link"
                  href="https://facebook.com"
                  target="_blank"
                >
                  Facebook
                </a>
              </li>
              <li>
                <a
                  className="footer-link"
                  href="https://www.linkedin.com"
                  target="_blank"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  className="footer-link"
                  href="https://instagram.com"
                  target="_blank"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  className="footer-link"
                  href="https://tiktok.com"
                  target="_blank"
                >
                  TikTok
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* divisor y leyenda: centrado siempre */}
        <div className="border-t border-white/10 mt-8 md:mt-10 pt-5 md:pt-6 text-center text-[11px] md:text-[12px] tracking-wide text-white/70">
          © 2025 Meitech Expo — Todos los derechos reservados
        </div>
      </div>
    </footer>
  );
}
