import type { Metadata, Viewport } from "next";
import { Inter, Ubuntu } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// Mismas familias que usa narcotica.com.ar: Inter para el texto y Ubuntu para títulos.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["500", "700"],
  style: ["normal", "italic"],
  variable: "--font-ubuntu",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Joel Acef · AI-first Frontend Developer",
  description:
    "Conoce el perfil de Joel Acef, AI-first Frontend Developer: experiencia en Globant, herramientas de IA, Stepwise y stack frontend.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${ubuntu.variable}`}>
      <body>{children}</body>
    </html>
  );
}
