import "./globals.css";
import { Montserrat } from "next/font/google";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import SessionProvider from "@/components/auth/SessionProvider";
import EventBanner from "@/components/site/EventBanner";
import { getActiveEvent } from "@/lib/events/eventHelpers";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Meitech Matchmaking",
  description: "Formulario de encuentro de negocios",
  icons: {
    icon: [
      { url: "/cropped-DIECASTING-icono-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: [
      { url: "/cropped-DIECASTING-icono-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/cropped-DIECASTING-icono-32x32.png", sizes: "32x32", type: "image/png" },
    ],
  },
};

export default async function RootLayout({ children }) {
  const activeEvent = await getActiveEvent();
  
  return (
    <html lang="es">
      <body
        className={`${montserrat.variable} font-sans bg-background text-foreground`}
      >
        <SessionProvider>
          <Header />
          <EventBanner event={activeEvent} />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
