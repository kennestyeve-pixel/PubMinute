"use client";

import { useTextes } from "@/modules/i18n";
import { UI } from "@/config/ui";

/**
 * Bandeau de conseils de l'écran A1 (point 6) : on éduque sans jamais bloquer
 * (pattern Google Photos). Icônes + mots courts, lisibles en plein soleil
 * (audit du 10/07 : taille remontée à 18 px, minimum du design system §6).
 */

export function BandeauConseils() {
  const textes = useTextes();

  const conseils = [
    { icone: "☀️", texte: textes.studio.conseilLumiere },
    { icone: "📦", texte: textes.studio.conseilProduitSeul },
    { icone: "🧱", texte: textes.studio.conseilFondSimple },
  ];

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      {conseils.map((conseil) => (
        <span
          key={conseil.texte}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 18,
            fontWeight: 600,
            color: UI.texteSecondaire,
          }}
        >
          <span aria-hidden>{conseil.icone}</span>
          {conseil.texte}
        </span>
      ))}
    </div>
  );
}
