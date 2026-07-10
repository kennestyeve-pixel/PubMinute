"use client";

import { useEffect } from "react";
import { changerLangue, LANGUES, useLangue } from "./index";
import { UI } from "@/config/ui";

/**
 * Sélecteur FR | EN — discret, sur l'écran d'accueil uniquement.
 * Cibles tactiles ≥ 44 px malgré la petite taille visuelle.
 */
export function SelecteurLangue() {
  const langue = useLangue();

  // Aligne l'attribut lang du document sur la langue mémorisée au chargement
  useEffect(() => {
    document.documentElement.lang = langue;
  }, [langue]);

  return (
    <div style={{ display: "flex" }}>
      {LANGUES.map((l) => (
        <button
          key={l}
          onClick={() => changerLangue(l)}
          aria-pressed={langue === l}
          style={{
            minWidth: 44,
            minHeight: 44,
            border: "none",
            background: "none",
            cursor: "pointer",
            fontFamily: "var(--font-manrope)",
            fontSize: 16,
            fontWeight: langue === l ? 800 : 500,
            color: langue === l ? UI.bleu : UI.texteSecondaire,
            textDecoration: langue === l ? "underline" : "none",
            textUnderlineOffset: 4,
          }}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
