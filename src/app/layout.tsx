import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Cada página pone su título y se le añade " · Pharma Backoffice".
  title: { template: "%s · Pharma Backoffice", default: "Pharma Backoffice" },
  description: "Panel de administración de Pharma API",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      {/* suppressHydrationWarning: ignora atributos que añaden extensiones
          del navegador (p. ej. ColorZilla) a <body>. Solo afecta a esta etiqueta. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
