"use client";

import { UI } from "@/config/ui";

/**
 * Les étapes de l'analyse racontées à la première personne (pattern ChatGPT,
 * ARCHITECTURE.md A2) : l'attente expliquée construit la confiance dans le
 * résultat. Chaque étape : en attente (grisée), en cours (point pulsant),
 * finie (✓ verte).
 */

export type EtatEtape = "attente" | "encours" | "fini";

export interface Etape {
  texte: string;
  etat: EtatEtape;
}

export function EtapesAnalyse({ etapes }: { etapes: Etape[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <style>{`@keyframes pulsationEtape { 0%, 100% { opacity: 1 } 50% { opacity: 0.35 } }`}</style>
      {etapes.map((etape) => (
        <div
          key={etape.texte}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 18,
            fontWeight: 600,
            color: etape.etat === "attente" ? "#B5B5B5" : UI.texte,
            animation:
              etape.etat === "encours"
                ? "pulsationEtape 1.2s ease-in-out infinite"
                : undefined,
          }}
        >
          <span
            aria-hidden
            style={{
              width: 22,
              display: "inline-flex",
              justifyContent: "center",
              color: UI.vert,
              fontWeight: 800,
            }}
          >
            {etape.etat === "fini" ? "✓" : "•"}
          </span>
          {etape.texte}
        </div>
      ))}
    </div>
  );
}
