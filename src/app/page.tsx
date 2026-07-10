"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApercuValidation } from "@/modules/upload/ApercuValidation";
import { BandeauConseils } from "@/modules/upload/BandeauConseils";
import { BoutonsImport } from "@/modules/upload/BoutonsImport";
import { CarrouselAvantApres } from "@/modules/upload/CarrouselAvantApres";
import { preparerPhoto } from "@/modules/upload/compression";
import { controlerPhoto, type CodeErreurPhoto } from "@/modules/upload/controle";
import { enregistrerPhotoPourAnalyse } from "@/modules/upload/session";
import type { PhotoPrete } from "@/modules/upload/types";
import { SelecteurLangue } from "@/modules/i18n/SelecteurLangue";
import { useTextes } from "@/modules/i18n";
import { UI } from "@/config/ui";

/**
 * A1 — STUDIO : accueil + import fusionnés (ARCHITECTURE.md §4).
 * Objectif : promesse comprise ET photo lancée en moins de 5 secondes.
 * Tout est local ici — aucun chargement possible.
 */

type Etape =
  | { mode: "accueil" }
  | { mode: "preparation" }
  | { mode: "apercu"; photo: PhotoPrete; erreur: CodeErreurPhoto | null };

export default function Studio() {
  const router = useRouter();
  const textes = useTextes();
  const [etape, setEtape] = useState<Etape>({ mode: "accueil" });

  const surFichierChoisi = async (fichier: File) => {
    setEtape({ mode: "preparation" });
    try {
      const photo = await preparerPhoto(fichier);
      setEtape({ mode: "apercu", photo, erreur: controlerPhoto(photo) });
    } catch {
      // Fichier illisible : retour à l'accueil, le commerçant réessaie.
      setEtape({ mode: "accueil" });
    }
  };

  const surValidation = (photo: PhotoPrete) => {
    enregistrerPhotoPourAnalyse(photo);
    router.push("/analyse");
  };

  return (
    <main
      style={{
        minHeight: "100dvh",
        background: UI.fond,
        color: UI.texte,
        fontFamily: "var(--font-manrope)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: "12px 20px 24px",
          gap: 16,
        }}
      >
        {/* 1. Bandeau : langue + logo + promesse */}
        <header>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <SelecteurLangue />
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: UI.bleu }}>
              ⚡ PubMinute
            </div>
            <p style={{ fontSize: 18, color: UI.texteSecondaire, marginTop: 2 }}>
              {textes.studio.promesse}
            </p>
          </div>
        </header>

        {/* 2. La preuve avant l'effort */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CarrouselAvantApres />
        </div>

        {/* 3–5. Le seul chemin est le bon */}
        <h1 style={{ fontSize: 18, fontWeight: 700, textAlign: "center" }}>
          {textes.studio.montrezMoi}
        </h1>
        <BoutonsImport
          onFichierChoisi={surFichierChoisi}
          desactive={etape.mode === "preparation"}
        />

        {/* 6. Conseils, jamais bloquants */}
        <BandeauConseils />
      </div>

      {etape.mode === "apercu" && (
        <ApercuValidation
          photo={etape.photo}
          erreur={etape.erreur}
          onValider={() => surValidation(etape.photo)}
          onReprendre={() => setEtape({ mode: "accueil" })}
        />
      )}
    </main>
  );
}
