"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PosterTemplate } from "@/modules/poster/PosterTemplate";
import type { AfficheData } from "@/modules/poster/types";
import {
  analyserBrouillonJson,
  effacerBrouillon,
  lireBrouillonJson,
} from "@/modules/storage/brouillon";
import { effacerPhotoPourAnalyse } from "@/modules/upload/session";
import { useTextes } from "@/modules/i18n";
import { STYLE_CTA, UI } from "@/config/ui";

/**
 * Aperçu final du flux (première brique de l'écran A3) : le brouillon composé
 * en A2 est posé sur le template validé. « Partager » / « Enregistrer »
 * (export PNG + menu natif) arrivent avec l'écran A3 complet — on ne montre
 * pas de boutons qui ne font rien.
 */

const sansAbonnement = () => () => {};

export default function Affiche() {
  const router = useRouter();
  const textes = useTextes();

  const brouillonJson = useSyncExternalStore(
    sansAbonnement,
    lireBrouillonJson,
    () => null,
  );
  const brouillon = useMemo(
    () => analyserBrouillonJson(brouillonJson),
    [brouillonJson],
  );

  if (!brouillon) {
    return (
      <main style={STYLE_PAGE}>
        <p style={{ fontSize: 18, fontWeight: 600, textAlign: "center" }}>
          {textes.affiche.aucuneAffiche}
        </p>
        <Link href="/" style={{ color: UI.bleu, fontWeight: 700, fontSize: 18 }}>
          {textes.analyse.retourStudio}
        </Link>
      </main>
    );
  }

  const data: AfficheData = {
    photoUrl: brouillon.photoDetoureeUrl,
    nomProduit: brouillon.nomProduit,
    detailQuiVend: brouillon.detailQuiVend,
    accroche: brouillon.accroche,
    categorie: brouillon.categorie,
    prix: brouillon.prix,
    ancienPrix: null,
    telephone: brouillon.telephone,
    boutique: brouillon.boutique || undefined,
  };

  const surNouvelleAffiche = () => {
    effacerBrouillon();
    effacerPhotoPourAnalyse();
    router.push("/");
  };

  return (
    <main style={STYLE_PAGE}>
      <style>{`@keyframes tadaAffiche { from { transform: scale(0.95); opacity: 0.4 } to { transform: scale(1); opacity: 1 } }`}</style>
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "20px 20px 24px",
          gap: 18,
        }}
      >
        {/* Le « ta-da » : micro-animation d'apparition (300 ms, échelle 0,95 → 1) */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            animation: "tadaAffiche 300ms ease-out",
          }}
        >
          <div
            style={{
              borderRadius: 12,
              overflow: "hidden",
              boxShadow: "0 8px 28px rgba(15,36,86,0.3)",
            }}
          >
            <PosterTemplate data={data} largeur={320} textes={textes.template} />
          </div>
        </div>

        <button
          onClick={surNouvelleAffiche}
          style={{
            ...STYLE_CTA,
            background: "#FFFFFF",
            color: UI.bleu,
            border: `2px solid ${UI.bleu}`,
          }}
        >
          {textes.affiche.nouvelleAffiche}
        </button>
      </div>
    </main>
  );
}

const STYLE_PAGE = {
  minHeight: "100dvh",
  background: UI.fond,
  color: UI.texte,
  fontFamily: "var(--font-manrope)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
} as const;
