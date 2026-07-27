"use client";

import type { ChangeEvent, CSSProperties } from "react";
import { useTextes } from "@/modules/i18n";
import { STYLE_CTA, UI } from "@/config/ui";
import { tracer } from "@/modules/diagnostic/journal";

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

/**
 * L'input est l'élément réellement touché par le doigt : il est superposé
 * (invisible) sur toute la surface du `<label>`. Sur Chrome Android, un
 * `input.click()` déclenché depuis un `<button>` séparé peut ne pas ouvrir le
 * sélecteur natif (activation utilisateur non propagée à l'élément cible) —
 * en supprimant cette indirection, le tap atteint directement l'input natif,
 * seul mécanisme fiable sur tous les navigateurs mobiles.
 */
const STYLE_CHAMP_SUPERPOSE: CSSProperties = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  opacity: 0,
};

export function BoutonsImport({ onFichierChoisi, desactive = false }: Props) {
  const textes = useTextes();

  const surChoix = (source: "camera" | "galerie") => (evenement: ChangeEvent<HTMLInputElement>) => {
    tracer(`2. onChange déclenché (${source})`);
    tracer(`3. files.length = ${evenement.target.files?.length ?? 0}`);
    const fichier = evenement.target.files?.[0];
    if (fichier) {
      tracer(`4. File créé : nom="${fichier.name}", taille=${fichier.size} o, type="${fichier.type}"`);
      onFichierChoisi(fichier);
    } else {
      tracer("4. Aucun File dans evenement.target.files — sélection annulée ou vide");
    }
    // Réinitialise pour pouvoir re-choisir le même fichier après « Reprendre »
    evenement.target.value = "";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
      <label
        style={{
          ...STYLE_CTA,
          background: UI.orange,
          color: "#FFFFFF",
          opacity: desactive ? 0.6 : 1,
          position: "relative",
          cursor: desactive ? "default" : "pointer",
        }}
      >
        {textes.studio.prendrePhoto}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          disabled={desactive}
          onClick={() => tracer("1. Input caméra cliqué (ouverture attendue)")}
          onChange={surChoix("camera")}
          style={STYLE_CHAMP_SUPERPOSE}
        />
      </label>

      <label
        style={{
          ...STYLE_CTA,
          background: "#FFFFFF",
          color: UI.bleu,
          border: `2px solid ${UI.bleu}`,
          opacity: desactive ? 0.6 : 1,
          position: "relative",
          cursor: desactive ? "default" : "pointer",
        }}
      >
        {textes.studio.choisirGalerie}
        <input
          type="file"
          accept="image/*"
          disabled={desactive}
          onClick={() => tracer("1. Input galerie cliqué (ouverture attendue)")}
          onChange={surChoix("galerie")}
          style={STYLE_CHAMP_SUPERPOSE}
        />
      </label>
    </div>
  );
}
