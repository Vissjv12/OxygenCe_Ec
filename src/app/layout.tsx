import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "OxygenCeuticals Ecuador | Dermocosmética Profesional con Oxígeno",
    template: "%s | OxygenCeuticals Ecuador",
  },
  description:
    "Accede en Ecuador a la línea profesional de dermocosmética coreana OxygenCeuticals. Cuidado diario y recuperación post-procedimiento con asesoría directa por WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={roboto.variable}>
      <body className="min-h-screen bg-white text-oxy-title antialiased">{children}</body>
    </html>
  );
}
