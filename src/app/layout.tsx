import type { Metadata } from "next";
import { Anton, Manrope } from "next/font/google";
import "./globals.css";

// Typographies du template d'affiche (DESIGN-AFFICHE.md §6 typographie) :
// Anton (accroche + prix) et Manrope (textes). Auto-hébergées par Next au
// build — téléchargées une seule fois avec l'app, aucun coût par affiche.
const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PubMinute — Votre affiche pro en 30 secondes",
  description:
    "Transformez une photo de votre produit en affiche publicitaire professionnelle en moins de 30 secondes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${anton.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
