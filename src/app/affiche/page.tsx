"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PosterTemplate } from "@/modules/poster/PosterTemplate";
import type { AfficheData } from "@/modules/poster/types";
import { selectionnerTheme } from "@/modules/poster/themes";
import { enregistrerOuPartagerPoster, nomFichierPoster, rasteriserPoster } from "@/modules/poster/export";
import { enregistrerAffiche } from "@/modules/galerie/db";
import {
  analyserBrouillonJson,
  effacerBrouillon,
  lireBrouillonJson,
} from "@/modules/storage/brouillon";
import { effacerPhotoPourAnalyse } from "@/modules/upload/session";
import {
  effacerProduitPourPreparation,
  lireProduitJsonPourPreparation,
} from "@/modules/preparation/session";
import { useTextes } from "@/modules/i18n";
import { STYLE_CTA, UI } from "@/config/ui";
import { tracer } from "@/modules/diagnostic/journal";
import { JournalDiagnostic } from "@/modules/diagnostic/JournalDiagnostic";

/**
 * Aperçu final du flux (écran A3) : le brouillon composé en A2 est posé sur
 * le template validé, exporté en PNG 1080×1350 identique à l'écran (rendu
 * caché à résolution native rasterisé par html-to-image — voir
 * modules/poster/export.ts) et enregistré automatiquement dans « Mes
 * affiches » (IndexedDB, modules/galerie/db.ts).
 */

const sansAbonnement = () => () => {};

type EtatExport = "preparation" | "pret" | "erreur";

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
  // Un seul tirage par brouillon (pas par rendu) : l'aperçu et le nœud
  // d'export caché doivent produire la même image. Le choix est aléatoire
  // pour l'instant ; la catégorie est déjà transmise pour la future
  // sélection par IA (voir modules/poster/themes/ThemeProvider.ts).
  const theme = useMemo(
    () =>
      selectionnerTheme({
        categorie: brouillon?.categorie,
        sousCategorie: brouillon?.sousCategorie,
        seed: brouillonJson ?? undefined,
      }),
    [brouillon, brouillonJson],
  );

  // Bouton « Ajuster le produit » : visible seulement si la session de
  // préparation existe encore (elle est posée par /analyse à chaque affiche).
  const produitPreparationJson = useSyncExternalStore(
    sansAbonnement,
    lireProduitJsonPourPreparation,
    () => null,
  );

  const noeudExportRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<Blob | null>(null);
  const dejaTraiteRef = useRef<string | null>(null);
  // Distinct de dejaTraiteRef (par brouillon) : suit si l'ajout à la galerie a
  // RÉUSSI, pour pouvoir le retenter depuis surEnregistrer() si la toute
  // première tentative (automatique, au montage) a échoué — sans ça,
  // « Mes affiches » restait vide même quand le commerçant récupérait son
  // PNG avec succès via le bouton (bug RC1 confirmé).
  const galerieAjouteeRef = useRef(false);
  const [etatExport, setEtatExport] = useState<EtatExport>("preparation");
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [pasAjouteeGalerie, setPasAjouteeGalerie] = useState(false);

  const assurerAjoutGalerie = async (blob: Blob, nomProduit: string) => {
    if (galerieAjouteeRef.current) return;
    try {
      await enregistrerAffiche(blob, nomProduit);
      galerieAjouteeRef.current = true;
      setPasAjouteeGalerie(false);
      tracer("10c. enregistrerAffiche() (IndexedDB) réussi — ajoutée à Mes affiches");
    } catch (erreur) {
      const message = erreur instanceof Error ? erreur.message : String(erreur);
      tracer(`10c. ERREUR enregistrerAffiche() (IndexedDB) : ${message}`);
      // Ne bloque pas le parcours (l'affiche reste utilisable/partageable),
      // mais sans ce signal le commerçant croirait l'affiche enregistrée
      // alors qu'elle est introuvable ensuite dans « Mes affiches ».
      setPasAjouteeGalerie(true);
    }
  };

  useEffect(() => {
    if (!brouillon || !brouillonJson) return;
    // StrictMode (dev) invoque les effets deux fois — évite un doublon dans
    // « Mes affiches » pour un même brouillon.
    if (dejaTraiteRef.current === brouillonJson) return;
    dejaTraiteRef.current = brouillonJson;

    let annule = false;
    (async () => {
      const noeud = noeudExportRef.current;
      if (!noeud) return;
      try {
        const blob = await rasteriserPoster(noeud);
        if (annule) return;
        blobRef.current = blob;
        setEtatExport("pret");
        await assurerAjoutGalerie(blob, brouillon.nomProduit);
      } catch (erreur) {
        if (annule) return;
        const message = erreur instanceof Error ? erreur.message : String(erreur);
        tracer(`10b. ERREUR rasteriserPoster() : ${message}`);
        setEtatExport("erreur");
      }
    })();

    return () => {
      annule = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- brouillon dérive de brouillonJson, même identité logique
  }, [brouillonJson]);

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
    effacerProduitPourPreparation();
    router.push("/");
  };

  const surEnregistrer = async () => {
    if (enregistrementEnCours) return;
    setEnregistrementEnCours(true);
    try {
      let blob = blobRef.current;
      if (!blob) {
        // Bouton tapé avant la fin de l'export automatique, ou après un
        // échec : on retente une rasterisation à la demande.
        const noeud = noeudExportRef.current;
        if (!noeud) return;
        blob = await rasteriserPoster(noeud);
        blobRef.current = blob;
        setEtatExport("pret");
      }
      // Filet de sécurité : si la tentative automatique d'ajout à la galerie
      // (au montage) a échoué ou n'a jamais abouti, on la retente ici — sans
      // ça, l'affiche pouvait s'exporter/se partager avec succès tout en
      // restant absente de « Mes affiches » pour toujours. AWAIT obligatoire
      // (pas de fire-and-forget) : sinon ce bouton peut se réactiver et
      // laisser le commerçant filer vers « Mes affiches » avant que
      // l'écriture IndexedDB ne soit committée — la galerie paraît vide
      // alors que le PNG a bien été téléchargé (bug RC1 confirmé).
      await assurerAjoutGalerie(blob, brouillon.nomProduit);
      await enregistrerOuPartagerPoster(blob, nomFichierPoster(brouillon.nomProduit));
    } catch (erreur) {
      const message = erreur instanceof Error ? erreur.message : String(erreur);
      tracer(`11d. ERREUR surEnregistrer() : ${message}`);
      setEtatExport("erreur");
    } finally {
      setEnregistrementEnCours(false);
    }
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
        <JournalDiagnostic />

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
            <PosterTemplate data={data} largeur={320} textes={textes.template} theme={theme} />
          </div>
        </div>

        {etatExport === "erreur" && (
          <p style={{ fontSize: 14, color: "#B00020", textAlign: "center" }}>
            {textes.affiche.erreurExport}
          </p>
        )}

        {pasAjouteeGalerie && (
          <p style={{ fontSize: 14, color: "#B00020", textAlign: "center" }}>
            {textes.affiche.pasAjouteeGalerie}
          </p>
        )}

        <button
          onClick={surEnregistrer}
          disabled={enregistrementEnCours}
          style={{
            ...STYLE_CTA,
            background: "#FFFFFF",
            color: UI.bleu,
            border: `2px solid ${UI.bleu}`,
            opacity: enregistrementEnCours ? 0.6 : 1,
          }}
        >
          {enregistrementEnCours ? textes.affiche.enregistrementEnCours : textes.affiche.enregistrer}
        </button>

        {produitPreparationJson && (
          <Link
            href="/preparer"
            style={{ color: UI.bleu, fontWeight: 700, fontSize: 16 }}
          >
            {textes.affiche.ajusterProduit}
          </Link>
        )}

        <button
          onClick={surNouvelleAffiche}
          style={{
            ...STYLE_CTA,
            background: "transparent",
            color: UI.texteSecondaire,
          }}
        >
          {textes.affiche.nouvelleAffiche}
        </button>

        <Link href="/mes-affiches" style={{ color: UI.bleu, fontWeight: 700, fontSize: 16 }}>
          {textes.affiche.mesAffiches}
        </Link>
      </div>

      {/* Rendu caché à résolution native (1080×1350, échelle 1) : c'est CE
          nœud qui est rasterisé, donc l'export est mécaniquement identique
          à l'aperçu affiché plus haut (même composant, même données). */}
      <div style={{ position: "fixed", left: -99999, top: 0, pointerEvents: "none" }} aria-hidden>
        <div ref={noeudExportRef}>
          <PosterTemplate data={data} largeur={1080} textes={textes.template} theme={theme} />
        </div>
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
