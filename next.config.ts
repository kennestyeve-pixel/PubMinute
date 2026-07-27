import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Autorise le téléphone de test (accès LAN à http://192.168.1.161:3000) à
  // requêter les ressources dev (HMR, RSC) — bloquées cross-origin par défaut
  // depuis Next.js 16 (protection anti DNS-rebinding).
  allowedDevOrigins: ["192.168.1.161"],
};

export default nextConfig;
