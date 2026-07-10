"use client";

import { useRef } from "react";
import { useTextes } from "@/modules/i18n";
import { STYLE_CTA, UI } from "@/config/ui";

/**
 * Les deux portes d'entrée de l'écran A1 : « Prendre une photo » (appareil
 * natif via capture — pas de viseur maison, celui du téléphone est connu et
 * fiable) et « Choisir dans ma galerie ».
 *
 * Galerie limitée aux photos tant que l'écran A1b (choix d'image dans une
 * vidéo) n'est pas développé — on n'offre pas un chemin qui échoue.
 */

interface Props {
  onFichierChoisi: (fichier: File) => void;
  /** Grise les boutons pendant la compression locale (< 1 s). */
  desactive?: boolean;
}

export function BoutonsImport({ onFichierChoisi, desactive = false }: Props) {
  const textes = useTextes();
  const champCamera = useRef<HTMLInputElement>(null);
  const champGalerie = useRef<HTMLInputElement>(null);

  const lireChamp = (champ: HTMLInputElement | null) => {
    const fichier = champ?.files?.[0];
    if (fichier) onFichierChoisi(fichier);
    // Réinitialise pour pouvoir re-choisir le même fichier après « Reprendre »
    if (champ) champ.value = "";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
      <input
        ref={champCamera}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={() => lireChamp(champCamera.current)}
      />
      <input
        ref={champGalerie}
        type="file"
        accept="image/*"
        hidden
        onChange={() => lireChamp(champGalerie.current)}
      />

      <button
        onClick={() => champCamera.current?.click()}
        disabled={desactive}
        style={{
          ...STYLE_CTA,
          background: UI.orange,
          color: "#FFFFFF",
          opacity: desactive ? 0.6 : 1,
        }}
      >
        {textes.studio.prendrePhoto}
      </button>

      <button
        onClick={() => champGalerie.current?.click()}
        disabled={desactive}
        style={{
          ...STYLE_CTA,
          background: "#FFFFFF",
          color: UI.bleu,
          border: `2px solid ${UI.bleu}`,
          opacity: desactive ? 0.6 : 1,
        }}
      >
        {textes.studio.choisirGalerie}
      </button>
    </div>
  );
}
