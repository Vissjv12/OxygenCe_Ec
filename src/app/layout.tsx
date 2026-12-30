import type { Metadata } from "next";
import { Lora, Roboto } from "next/font/google";
import { AccessibilityProvider } from "@/modules/accessibility/presentation/AccessibilityProvider";
import { AccessibilityWidget } from "@/modules/accessibility/presentation/AccessibilityWidget";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "OxygenCeuticals Ecuador | Dermocosmética Profesional con Oxígeno",
    template: "%s | OxygenCeuticals Ecuador",
  },
  description:
    "Accede en Ecuador a la línea profesional de dermocosmética coreana OxygenCeuticals. Cuidado diario y recuperación post-procedimiento con asesoría directa por WhatsApp.",
  icons: {
    icon: "/sitio/marca/favicon.png",
    apple: "/sitio/marca/favicon.png",
  },
  openGraph: {
    images: [{ url: "/sitio/marca/og-logo.jpg" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${roboto.variable} ${lora.variable}`}>
      <body className="min-h-screen bg-white text-oxy-title antialiased">
        <AccessibilityProvider>
          {children}
          <AccessibilityWidget />
        </AccessibilityProvider>
      </body>
    </html>
  );
}
