"use client";

import type { CodeErreurPhoto } from "./controle";
import type { PhotoPrete } from "./types";
import { useTextes } from "@/modules/i18n";
import { STYLE_CTA, UI } from "@/config/ui";

/**
 * État « Aperçu » de l'écran A1 : la photo plein écran, puis « ✓ C'est bon »
 * ou « ↻ Reprendre ». Si le contrôle local a échoué (photo trop petite),
 * seul « Reprendre » est proposé — jamais d'alerte bloquante.
 */

interface Props {
  photo: PhotoPrete;
  /** Code du contrôle qualité local, ou null si la photo est bonne. */
  erreur: CodeErreurPhoto | null;
  onValider: () => void;
  onReprendre: () => void;
}

export function ApercuValidation({ photo, erreur, onValider, onReprendre }: Props) {
  const textes = useTextes();

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#10131C",
        display: "flex",
        flexDirection: "column",
        zIndex: 10,
      }}
    >
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- data-URL locale, dimensions libres */}
        <img
          src={photo.dataUrl}
          alt={textes.studio.altVotrePhoto}
          style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: 12 }}
        />
      </div>

      <div
        style={{
          padding: "16px 20px 28px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          maxWidth: 480,
          width: "100%",
          margin: "0 auto",
        }}
      >
        {erreur && (
          <p
            style={{
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 600,
              textAlign: "center",
              marginBottom: 4,
            }}
          >
            {textes.studio.erreursPhoto[erreur]}
          </p>
        )}

        {!erreur && (
          <button
            onClick={onValider}
            style={{ ...STYLE_CTA, background: UI.orange, color: "#FFFFFF" }}
          >
            {textes.studio.cestBon}
          </button>
        )}

        <button
          onClick={onReprendre}
          style={{
            ...STYLE_CTA,
            background: "transparent",
            color: "#FFFFFF",
            border: "2px solid rgba(255,255,255,0.8)",
          }}
        >
          {textes.studio.reprendre}
        </button>
      </div>
    </div>
  );
}
