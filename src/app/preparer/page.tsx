"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PosterTemplate } from "@/modules/poster/PosterTemplate";
import type { AfficheData } from "@/modules/poster/types";
import { selectionnerTheme } from "@/modules/poster/themes";
import { enregistrerBrouillon, type BrouillonAffiche } from "@/modules/storage/brouillon";
import {
  analyserProduitJson,
  lireProduitJsonPourPreparation,
} from "@/modules/preparation/session";
import {
  FONDS_PAR_DEFAUT,
  FOND_PAR_DEFAUT,
  fondPersonnalise,
  fondPourSousCategorie,
  fondsEgaux,
  styleCssFond,
  type FondProduit,
} from "@/modules/preparation/fonds";
import { calculerCadrageAuto } from "@/modules/preparation/cadrageAuto";
import { calculerEchelleBase, composerProduit, RATIO_RAYON_FOND } from "@/modules/preparation/compositeur";
import { DIMENSIONS_COMPOSITION, TRANSFORM_PAR_DEFAUT, type TransformProduit } from "@/modules/preparation/types";
import { useTextes } from "@/modules/i18n";
import { STYLE_CTA, UI } from "@/config/ui";
import { tracer } from "@/modules/diagnostic/journal";

/**
 * Nouvel écran « Préparer le produit » (entre A2/analyse et A3/affiche) :
 * mini studio photo — fond (blanc par défaut), position/zoom du produit,
 * comparaison avant/après, aperçu live de l'affiche finale. Le résultat
 * (produit composé sur son fond) est déposé dans `BrouillonAffiche.photoDetoureeUrl`
 * — même champ, même forme qu'aujourd'hui : /affiche n'a aucune idée de ce
 * qui s'est passé ici (voir ARCHITECTURE.md, pipeline de génération inchangé).
 */

const sansAbonnement = () => () => {};

const LARGEUR_EDITEUR = 260;
const HAUTEUR_EDITEUR = Math.round(
  (LARGEUR_EDITEUR * DIMENSIONS_COMPOSITION.hauteur) / DIMENSIONS_COMPOSITION.largeur,
);
const LARGEUR_APERCU_AFFICHE = 260;
const LIMITE_DECALAGE = 0.6;
const DELAI_DEBOUNCE_COMPOSITE_MS = 100;

const STYLE_DAMIER = {
  backgroundImage:
    "conic-gradient(#D8D8D8 90deg, transparent 90deg 180deg, #D8D8D8 180deg 270deg, transparent 270deg)",
  backgroundSize: "20px 20px",
  backgroundColor: "#F4F4F4",
} as const;

function clamp(valeur: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, valeur));
}

interface DimsNaturelles {
  largeur: number;
  hauteur: number;
}

export default function PreparerProduit() {
  const router = useRouter();
  const textes = useTextes();

  const produitJson = useSyncExternalStore(
    sansAbonnement,
    lireProduitJsonPourPreparation,
    () => null,
  );
  const produit = useMemo(() => analyserProduitJson(produitJson), [produitJson]);

  // null = le commerçant n'a encore rien choisi → fond automatique de la
  // sous-catégorie (celui du Smart Studio Engine), dérivé sans effet.
  const [fondChoisi, setFondChoisi] = useState<FondProduit | null>(null);
  const [couleurPersonnalisee, setCouleurPersonnalisee] = useState("#9B9B9B");
  const [transform, setTransform] = useState<TransformProduit>(TRANSFORM_PAR_DEFAUT);
  const [avantApres, setAvantApres] = useState(false);
  const [sourceOuverte, setSourceOuverte] = useState(false);
  const [dimsNaturelles, setDimsNaturelles] = useState<DimsNaturelles | null>(null);
  const [compositeUrl, setCompositeUrl] = useState<string | null>(null);

  const cadrageLance = useRef(false);
  const glissementRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTransformX: number;
    startTransformY: number;
  } | null>(null);

  const fond: FondProduit =
    fondChoisi ??
    (produit?.sousCategorie ? fondPourSousCategorie(produit.sousCategorie) : FOND_PAR_DEFAUT);

  // Cadrage automatique une seule fois par produit : centre/ajuste le
  // produit détouré dans le canevas, sans que le commerçant touche à rien.
  useEffect(() => {
    if (!produit || cadrageLance.current) return;
    cadrageLance.current = true;
    tracer("14a. Écran préparer monté — calcul du cadrage automatique");
    calculerCadrageAuto(produit.photoDetoureeUrl, DIMENSIONS_COMPOSITION).then((cadrage) => {
      setTransform(cadrage);
      tracer("14b. Cadrage automatique appliqué");
    });
  }, [produit]);

  // Recompose l'image finale (fond + position + zoom) à chaque changement,
  // avec un léger débounce pour rester fluide pendant un glissement continu.
  useEffect(() => {
    if (!produit) return;
    let annule = false;
    const minuterie = setTimeout(() => {
      composerProduit(produit.photoDetoureeUrl, fond, transform, DIMENSIONS_COMPOSITION, {
        ombre: true,
      }).then((url) => {
        if (!annule) setCompositeUrl(url);
      });
    }, DELAI_DEBOUNCE_COMPOSITE_MS);
    return () => {
      annule = true;
      clearTimeout(minuterie);
    };
  }, [produit, fond, transform]);

  const brouillonActuel: BrouillonAffiche | null = useMemo(() => {
    if (!produit || !compositeUrl) return null;
    return {
      photoDetoureeUrl: compositeUrl,
      sousCategorie: produit.sousCategorie,
      nomProduit: produit.nomProduit,
      detailQuiVend: produit.detailQuiVend,
      accroche: produit.accroche,
      categorie: produit.categorie,
      prix: produit.prix,
      telephone: produit.telephone,
      boutique: produit.boutique,
    };
  }, [produit, compositeUrl]);

  // Même graine que celle que /affiche recalculera à partir de ce brouillon
  // (JSON.stringify du même objet) : le thème prévisualisé ici est
  // GARANTI identique à celui de l'affiche finale — jamais de changement de
  // thème surprise après le clic « Continuer ».
  const theme = useMemo(() => {
    if (!brouillonActuel) return null;
    return selectionnerTheme({
      categorie: brouillonActuel.categorie,
      sousCategorie: brouillonActuel.sousCategorie,
      seed: JSON.stringify(brouillonActuel),
    });
  }, [brouillonActuel]);

  const surPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    try {
      // Garde le glissement actif même si le doigt/curseur sort brièvement
      // de la zone ; peut échouer sur certains navigateurs/appareils (aucun
      // pointeur actif reconnu pour cet id) sans empêcher le glissement lui-même.
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignoré : le glissement continue de fonctionner via le bubbling normal.
    }
    glissementRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTransformX: transform.x,
      startTransformY: transform.y,
    };
  };

  const surPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = glissementRef.current;
    if (!g || g.pointerId !== e.pointerId) return;
    const dx = (e.clientX - g.startX) / LARGEUR_EDITEUR;
    const dy = (e.clientY - g.startY) / HAUTEUR_EDITEUR;
    setTransform((precedent) => ({
      ...precedent,
      x: clamp(g.startTransformX + dx, -LIMITE_DECALAGE, LIMITE_DECALAGE),
      y: clamp(g.startTransformY + dy, -LIMITE_DECALAGE, LIMITE_DECALAGE),
    }));
  };

  const terminerGlissement = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (glissementRef.current?.pointerId === e.pointerId) glissementRef.current = null;
  };

  const surRecentrer = async () => {
    if (!produit) return;
    tracer("14c. Bouton Recentrer cliqué");
    const cadrage = await calculerCadrageAuto(produit.photoDetoureeUrl, DIMENSIONS_COMPOSITION);
    setTransform(cadrage);
  };

  const surChoisirFond = (choisi: FondProduit) => {
    tracer(`14c. Fond changé : ${choisi.kind}`);
    setFondChoisi(choisi);
  };

  const libelleFond = (candidat: FondProduit): string => {
    if (candidat.kind === "transparent") return textes.preparerProduit.fondTransparent;
    switch (candidat.id) {
      case "blanc":
        return textes.preparerProduit.fondBlanc;
      case "noir":
        return textes.preparerProduit.fondNoir;
      case "gris-clair":
        return textes.preparerProduit.fondGrisClair;
      case "beige":
        return textes.preparerProduit.fondBeige;
      case "bleu-tres-clair":
        return textes.preparerProduit.fondBleuTresClair;
      default:
        return textes.preparerProduit.fondPersonnalise;
    }
  };

  const surCouleurPersonnalisee = (valeur: string) => {
    setCouleurPersonnalisee(valeur);
    surChoisirFond(fondPersonnalise(valeur));
  };

  const surContinuer = () => {
    if (!brouillonActuel) return;
    tracer("14d. Continuer cliqué — brouillon enregistré, redirection vers /affiche");
    enregistrerBrouillon(brouillonActuel);
    router.push("/affiche");
  };

  if (!produit) {
    return (
      <main style={STYLE_PAGE}>
        <p style={{ fontSize: 18, fontWeight: 600, textAlign: "center" }}>
          {textes.preparerProduit.aucunProduit}
        </p>
        <Link href="/" style={{ color: UI.bleu, fontWeight: 700, fontSize: 18 }}>
          {textes.analyse.retourStudio}
        </Link>
      </main>
    );
  }

  const echelleAffichage = dimsNaturelles
    ? calculerEchelleBase(dimsNaturelles.largeur, dimsNaturelles.hauteur, {
        largeur: LARGEUR_EDITEUR,
        hauteur: HAUTEUR_EDITEUR,
      })
    : null;

  const data: AfficheData | null = brouillonActuel
    ? {
        photoUrl: brouillonActuel.photoDetoureeUrl,
        nomProduit: brouillonActuel.nomProduit,
        detailQuiVend: brouillonActuel.detailQuiVend,
        accroche: brouillonActuel.accroche,
        categorie: brouillonActuel.categorie,
        prix: brouillonActuel.prix,
        ancienPrix: null,
        telephone: brouillonActuel.telephone,
        boutique: brouillonActuel.boutique || undefined,
      }
    : null;

  return (
    <main style={STYLE_PAGE}>
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "20px 20px 24px",
          gap: 16,
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, alignSelf: "flex-start" }}>
          {textes.preparerProduit.titre}
        </h1>

        {/* Contrôles — toujours visibles, indépendants de la section « image
            source » ci-dessous : ils pilotent fond/position/zoom quel que soit
            ce qui est affiché à l'écran, jamais superposés à l'affiche. */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: UI.texteSecondaire }}>
              {textes.preparerProduit.fondLabel}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {FONDS_PAR_DEFAUT.map((candidat) => (
                <button
                  key={candidat.kind === "couleur" ? candidat.id : candidat.kind}
                  onClick={() => surChoisirFond(candidat)}
                  aria-label={libelleFond(candidat)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    border: fondsEgaux(fond, candidat) ? `3px solid ${UI.bleu}` : "2px solid #D0D0D0",
                    cursor: "pointer",
                    padding: 0,
                    ...(styleCssFond(candidat) ?? STYLE_DAMIER),
                  }}
                />
              ))}
              <label
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  border:
                    fond.kind === "couleur" && fond.id === "personnalise"
                      ? `3px solid ${UI.bleu}`
                      : "2px solid #D0D0D0",
                  background: couleurPersonnalisee,
                  cursor: "pointer",
                  position: "relative",
                  overflow: "hidden",
                }}
                title={textes.preparerProduit.fondPersonnalise}
              >
                <input
                  type="color"
                  value={couleurPersonnalisee}
                  onChange={(e) => surCouleurPersonnalisee(e.target.value)}
                  style={{
                    position: "absolute",
                    inset: -4,
                    width: 44,
                    height: 44,
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                  }}
                />
              </label>
            </div>
          </div>

          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: UI.texteSecondaire }}>
              {textes.preparerProduit.zoomLabel}
            </span>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.01}
              value={transform.echelle}
              onChange={(e) =>
                setTransform((precedent) => ({ ...precedent, echelle: Number(e.target.value) }))
              }
              style={{ width: "100%" }}
            />
          </label>

          <button
            onClick={surRecentrer}
            style={{
              alignSelf: "flex-start",
              background: "none",
              border: "none",
              color: UI.bleu,
              fontSize: 16,
              fontWeight: 700,
              cursor: "pointer",
              padding: 0,
              fontFamily: "var(--font-manrope)",
            }}
          >
            {textes.preparerProduit.boutonRecentrer}
          </button>
        </div>

        {/* Aperçu en temps réel de l'affiche finale — premier élément visuel
            après les contrôles, même composant que /affiche. Position normale
            dans le flux (aucun positionnement absolu) : rien ne peut se
            superposer à ce bloc, ni avant ni après lui dans le DOM. */}
        <div
          style={{
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 8px 28px rgba(15,36,86,0.3)",
          }}
        >
          {data && theme ? (
            <PosterTemplate data={data} largeur={LARGEUR_APERCU_AFFICHE} textes={textes.template} theme={theme} />
          ) : (
            <div
              style={{
                width: LARGEUR_APERCU_AFFICHE,
                height: (LARGEUR_APERCU_AFFICHE * 1350) / 1080,
                background: "#F0F0F0",
              }}
            />
          )}
        </div>

        {/* Section repliable, SOUS l'affiche, fermée par défaut : l'image
            détourée/déplaçable n'apparaît plus jamais au-dessus du rendu final. */}
        <div style={{ width: "100%" }}>
          <button
            onClick={() => setSourceOuverte((v) => !v)}
            style={{
              background: "none",
              border: "none",
              color: UI.bleu,
              fontSize: 16,
              fontWeight: 700,
              cursor: "pointer",
              padding: 0,
              fontFamily: "var(--font-manrope)",
            }}
          >
            {sourceOuverte ? textes.preparerProduit.sourceFermer : textes.preparerProduit.sourceOuvrir}
          </button>

          {sourceOuverte && (
            <div
              style={{
                marginTop: 12,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
              }}
            >
              {avantApres ? (
                <div
                  style={{
                    width: LARGEUR_EDITEUR,
                    height: HAUTEUR_EDITEUR,
                    borderRadius: 16,
                    overflow: "hidden",
                    background: "#F4F4F4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- data-URL locale */}
                  <img
                    src={produit.photoOriginaleUrl}
                    alt={textes.analyse.altVotreProduit}
                    style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    position: "relative",
                    width: LARGEUR_EDITEUR,
                    height: HAUTEUR_EDITEUR,
                    borderRadius: 16,
                    overflow: "hidden",
                    touchAction: "none",
                    background: "#F4F4F4",
                  }}
                  onPointerDown={surPointerDown}
                  onPointerMove={surPointerMove}
                  onPointerUp={terminerGlissement}
                  onPointerCancel={terminerGlissement}
                >
                  {/* Disque de fond — même géométrie que composerProduit() :
                      aperçu fidèle de ce qui sera réellement composé, pas un
                      rectangle plein qui donnerait une fausse impression. */}
                  <div
                    aria-hidden
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      width: LARGEUR_EDITEUR * RATIO_RAYON_FOND * 2,
                      height: LARGEUR_EDITEUR * RATIO_RAYON_FOND * 2,
                      transform: "translate(-50%, -50%)",
                      borderRadius: "50%",
                      ...(styleCssFond(fond) ?? STYLE_DAMIER),
                    }}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element -- data-URL locale, positionnement manuel (drag/zoom) */}
                  <img
                    src={produit.photoDetoureeUrl}
                    alt={textes.preparerProduit.altApercuProduit}
                    draggable={false}
                    onLoad={(e) => {
                      const cible = e.currentTarget;
                      setDimsNaturelles({ largeur: cible.naturalWidth, hauteur: cible.naturalHeight });
                    }}
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      width:
                        dimsNaturelles && echelleAffichage
                          ? dimsNaturelles.largeur * echelleAffichage * transform.echelle
                          : "70%",
                      height: "auto",
                      transform: `translate(-50%, -50%) translate(${transform.x * LARGEUR_EDITEUR}px, ${transform.y * HAUTEUR_EDITEUR}px)`,
                      pointerEvents: "none",
                      userSelect: "none",
                    }}
                  />
                </div>
              )}

              <button
                onClick={() => setAvantApres((v) => !v)}
                style={{
                  background: "none",
                  border: "none",
                  color: UI.bleu,
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: "pointer",
                  padding: 0,
                  fontFamily: "var(--font-manrope)",
                }}
              >
                {avantApres ? textes.preparerProduit.boutonVoirApres : textes.preparerProduit.boutonVoirAvant}
              </button>
            </div>
          )}
        </div>

        <div style={{ marginTop: "auto", width: "100%" }}>
          <button
            onClick={surContinuer}
            disabled={!brouillonActuel}
            style={{
              ...STYLE_CTA,
              background: brouillonActuel ? UI.orange : "#C9C9C9",
              color: "#FFFFFF",
            }}
          >
            {textes.preparerProduit.ctaContinuer}
          </button>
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
