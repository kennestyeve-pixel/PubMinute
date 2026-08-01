"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { moteurDetourage } from "@/modules/background";
import { moteurAnalyse, type ResultatAnalyse } from "@/modules/detection";
import { enregistrerProduitPourPreparation } from "@/modules/preparation/session";
import { enregistrerBrouillon, type BrouillonAffiche } from "@/modules/storage/brouillon";
import { moteurStudio, type EtapeStudio } from "@/modules/studio";
import { tracer } from "@/modules/diagnostic/journal";
import {
  analyserInfosCommercantJson,
  enregistrerInfosCommercant,
  lireInfosCommercantJson,
} from "@/modules/storage/memoire";
import {
  analyserPhotoJson,
  effacerPhotoPourAnalyse,
  lirePhotoJsonPourAnalyse,
} from "@/modules/upload/session";
import { formatPrix, formatTelephone } from "@/modules/poster/format";
import { useLangue, useTextes } from "@/modules/i18n";
import { STYLE_CTA, UI } from "@/config/ui";
import { EtapesAnalyse, type Etape } from "./EtapesAnalyse";

/**
 * A2 — Analyse + Prix (ARCHITECTURE.md §4) : l'IA et le commerçant travaillent
 * EN MÊME TEMPS. Moitié haute : la photo et les étapes racontées. Moitié
 * basse : la saisie, active immédiatement. Zéro attente perçue.
 *
 * Moteurs branchés via modules/background et modules/detection — simulés
 * aujourd'hui (décision CEO), remplaçables sans toucher à cet écran.
 */

// sessionStorage/localStorage n'existent pas au pré-rendu serveur :
// useSyncExternalStore fournit le snapshot client et le snapshot serveur (null).
const sansAbonnement = () => () => {};

/** Délai purement narratif entre « je regarde » et « j'écris » (même appel API). */
const DELAI_REDACTION_MS = 700;
const SEUIL_LENTEUR_MS = 15000;
/**
 * Filet de sécurité : sans lui, un détourage qui ne répond jamais (fetch du
 * modèle bloqué, cf. historique CDN lent) laisse le CTA grisé indéfiniment —
 * aucune des deux promesses (résolution/rejet) du worker ne se déclenche.
 * 45 s couvre largement l'inférence mesurée (~20 s, cf. detourage.worker.ts)
 * même avec un téléchargement de modèle lent ; au-delà, la photo brute part
 * telle quelle (même repli que celui déjà prévu pour un rejet).
 */
const DELAI_MAX_DETOURAGE_MS = 45000;

export default function Analyse() {
  const router = useRouter();
  const textes = useTextes();
  const langue = useLangue();

  const photoJson = useSyncExternalStore(
    sansAbonnement,
    lirePhotoJsonPourAnalyse,
    () => null,
  );
  const photo = useMemo(() => analyserPhotoJson(photoJson), [photoJson]);

  const infosJson = useSyncExternalStore(
    sansAbonnement,
    lireInfosCommercantJson,
    () => null,
  );
  const infosMemorisees = useMemo(
    () => analyserInfosCommercantJson(infosJson),
    [infosJson],
  );

  // ---- État du travail des moteurs ----
  const lance = useRef(false);
  const detourageResolu = useRef(false);
  const [photoDetouree, setPhotoDetouree] = useState<string | null>(null);
  const [resultat, setResultat] = useState<ResultatAnalyse | null>(null);
  const [redactionFinie, setRedactionFinie] = useState(false);
  const [lent, setLent] = useState(false);

  // ---- État de la saisie ----
  const [prixChiffres, setPrixChiffres] = useState("");
  const [nomProduit, setNomProduit] = useState("");
  const [telephone, setTelephone] = useState("");
  const [boutique, setBoutique] = useState("");
  const [modifierInfos, setModifierInfos] = useState(false);
  const [erreur, setErreur] = useState<"prix" | "telephone" | "nomProduit" | null>(null);

  // ---- Pipeline studio (après le CTA) ----
  /** null = pas lancé ; sinon l'étape moteur courante ("demarrage" avant le 1er événement). */
  const [etapeStudio, setEtapeStudio] = useState<EtapeStudio | "demarrage" | null>(null);
  /** Dialogue de consentement niveau 2 : callback à résoudre, ou null. */
  const [consentement, setConsentement] = useState<((accord: boolean) => void) | null>(null);
  /** Niveau 3 : brouillon prêt mais qualité non garantie — on propose de reprendre. */
  const [avertissement, setAvertissement] = useState<BrouillonAffiche | null>(null);

  const premiereFois = infosMemorisees === null;
  const infosVisibles = premiereFois || modifierInfos;

  useEffect(() => {
    if (!photo || lance.current) return;
    lance.current = true;

    // background/ et detection/ en parallèle (ARCHITECTURE.md §8)
    moteurDetourage.detourer(photo.dataUrl).then(
      (dataUrl) => {
        if (detourageResolu.current) return; // la minuterie de repli a déjà tranché
        detourageResolu.current = true;
        setPhotoDetouree(dataUrl);
      },
      (erreur) => {
        // Jamais bloquant : sans détourage, l'affiche part de la photo brute
        // plutôt que de laisser le commerçant attendre sans fin.
        if (detourageResolu.current) return;
        detourageResolu.current = true;
        console.error("Détourage impossible, photo brute utilisée :", erreur);
        setPhotoDetouree(photo.dataUrl);
      },
    );
    moteurAnalyse.analyser(photo.dataUrl, langue).then(
      (res) => {
        setResultat(res);
        setNomProduit(res.nomProduit);
        setTimeout(() => setRedactionFinie(true), DELAI_REDACTION_MS);
      },
      (erreur) => {
        // Filet de sécurité : les moteurs actuels (moteur-claude.ts,
        // moteur-simule.ts) ne rejettent jamais (secours interne systématique),
        // mais sans ce repli un rejet inattendu laisserait le CTA grisé pour
        // toujours — même logique que le filet de détourage ci-dessus.
        console.error("moteurAnalyse.analyser() a rejeté, secours générique :", erreur);
        const secours = textes.accrochesSecours.autre;
        setResultat({
          nomProduit: "",
          categorie: "autre",
          sousCategorie: "autre",
          detailQuiVend: null,
          accroche: secours[photo.dataUrl.length % secours.length],
          boiteProduit: null,
        });
        setNomProduit("");
        setTimeout(() => setRedactionFinie(true), DELAI_REDACTION_MS);
      },
    );
  }, [photo, langue, textes]);

  // Minuteries « c'est plus long que d'habitude » et filet de sécurité
  // détourage, à part : sous StrictMode (dev), le nettoyage du 1er passage
  // annulait la minuterie pour toujours quand elle vivait dans l'effet
  // gardé par lance.current.
  useEffect(() => {
    if (!photo) return;
    const minuterieLenteur = setTimeout(() => setLent(true), SEUIL_LENTEUR_MS);
    const minuterieDetourage = setTimeout(() => {
      if (detourageResolu.current) return; // déjà résolu (succès ou rejet) entre-temps
      detourageResolu.current = true;
      console.error(
        `Détourage : délai dépassé (${DELAI_MAX_DETOURAGE_MS / 1000}s), photo brute utilisée`,
      );
      setPhotoDetouree(photo.dataUrl);
    }, DELAI_MAX_DETOURAGE_MS);
    return () => {
      clearTimeout(minuterieLenteur);
      clearTimeout(minuterieDetourage);
    };
  }, [photo]);

  // Dès la 2ᵉ affiche : les infos mémorisées servent telles quelles ;
  // « Modifier mes infos » les recopie dans les champs pour édition.
  const surModifierInfos = () => {
    if (infosMemorisees) {
      setTelephone(infosMemorisees.telephone);
      setBoutique(infosMemorisees.boutique);
    }
    setModifierInfos(true);
  };

  const analyseFinie = resultat !== null && redactionFinie;
  const toutPret = analyseFinie && photoDetouree !== null;
  const prixSaisi = prixChiffres.length > 0;

  // Progression du pipeline studio : les 4 premières étapes (photo, détection,
  // catégorie, découpe) sont déjà faites quand le CTA part — affichées ✓
  // d'emblée ; les suivantes suivent les événements du moteur.
  const ORDRE_STUDIO: (EtapeStudio | "demarrage")[] = [
    "demarrage",
    "controle",
    "recadrage",
    "nettoyage",
    "amelioration",
    "fond",
    "composition",
    "termine",
  ];
  const idxStudio = etapeStudio === null ? -1 : ORDRE_STUDIO.indexOf(etapeStudio);
  const etatSelonSeuil = (seuilEncours: number): Etape["etat"] =>
    idxStudio < seuilEncours ? "attente" : idxStudio === seuilEncours ? "encours" : "fini";
  const etapesStudio: Etape[] = [
    { texte: textes.pipeline.etapePhotoRecue, etat: "fini" },
    { texte: textes.pipeline.etapeDetection, etat: "fini" },
    { texte: textes.pipeline.etapeCategorie, etat: "fini" },
    { texte: textes.pipeline.etapeDecoupe, etat: "fini" },
    // controle/recadrage/nettoyage regroupés sous « nettoyage des parasites »
    { texte: textes.pipeline.etapeNettoyage, etat: idxStudio <= 3 ? "encours" : "fini" },
    { texte: textes.pipeline.etapeAmelioration, etat: etatSelonSeuil(4) },
    { texte: textes.pipeline.etapeFond, etat: etatSelonSeuil(5) },
    { texte: textes.pipeline.etapeStyle, etat: etatSelonSeuil(5) },
    { texte: textes.pipeline.etapeCreation, etat: etatSelonSeuil(6) },
    { texte: textes.pipeline.etapeTerminee, etat: idxStudio >= 7 ? "fini" : "attente" },
  ];

  const etapes: Etape[] = [
    {
      texte: textes.analyse.etapeDecoupe,
      etat: photoDetouree ? "fini" : "encours",
    },
    {
      texte: textes.analyse.etapeRegard,
      etat: resultat ? "fini" : "encours",
    },
    {
      texte: textes.analyse.etapeRedaction,
      etat: redactionFinie ? "fini" : resultat ? "encours" : "attente",
    },
  ];

  const finaliser = (brouillon: BrouillonAffiche) => {
    enregistrerBrouillon(brouillon);
    router.push("/affiche");
  };

  const surReprendrePhoto = () => {
    effacerPhotoPourAnalyse();
    router.push("/");
  };

  const surCreation = async () => {
    if (etapeStudio !== null) return; // pipeline déjà en cours
    if (!prixSaisi || Number(prixChiffres) <= 0) {
      setErreur("prix");
      return;
    }
    const telBrut = infosVisibles ? telephone : (infosMemorisees?.telephone ?? "");
    const chiffresTel = telBrut.replace(/\D/g, "").replace(/^237/, "");
    if (chiffresTel.length !== 9) {
      setErreur("telephone");
      if (!infosVisibles) surModifierInfos();
      return;
    }
    if (!photo || !resultat || !photoDetouree) return; // CTA grisé : ne devrait pas arriver

    // Si l'IA n'a pas reconnu le produit (nomProduit vide) et que le
    // commerçant n'a rien saisi à la place, on ne génère pas une affiche
    // avec un nom vide — sans ce garde-fou, l'affiche part quand même.
    const nomProduitFinal = nomProduit.trim() || resultat.nomProduit.trim();
    if (!nomProduitFinal) {
      setErreur("nomProduit");
      return;
    }

    const boutiqueFinale = infosVisibles
      ? boutique
      : (infosMemorisees?.boutique ?? "");
    enregistrerInfosCommercant({ telephone: chiffresTel, boutique: boutiqueFinale });
    // Alimente l'écran optionnel « Ajuster le produit » (accessible depuis /affiche).
    enregistrerProduitPourPreparation({
      photoOriginaleUrl: photo.dataUrl,
      photoDetoureeUrl: photoDetouree,
      sousCategorie: resultat.sousCategorie,
      nomProduit: nomProduitFinal,
      detailQuiVend: resultat.detailQuiVend,
      accroche: resultat.accroche,
      categorie: resultat.categorie,
      prix: Number(prixChiffres),
      telephone: chiffresTel,
      boutique: boutiqueFinale,
    });

    const brouillonDe = (imageUrl: string): BrouillonAffiche => ({
      photoDetoureeUrl: imageUrl,
      sousCategorie: resultat.sousCategorie,
      nomProduit: nomProduitFinal,
      detailQuiVend: resultat.detailQuiVend,
      accroche: resultat.accroche,
      categorie: resultat.categorie,
      prix: Number(prixChiffres),
      telephone: chiffresTel,
      boutique: boutiqueFinale,
    });

    setEtapeStudio("demarrage");
    tracer("15. Studio : pipeline lancé depuis le CTA");
    try {
      const resultatStudio = await moteurStudio.traiter(
        {
          photoOriginaleUrl: photo.dataUrl,
          photoDetoureeUrl: photoDetouree,
          analyse: resultat,
        },
        {
          onEtape: setEtapeStudio,
          demanderConsentementServeur: () =>
            new Promise<boolean>((resoudre) => {
              setConsentement(() => (accord: boolean) => {
                setConsentement(null);
                resoudre(accord);
              });
            }),
        },
      );
      const brouillon = brouillonDe(resultatStudio.imageComposeeUrl);
      if (resultatStudio.rapport.conseilReprise) {
        setAvertissement(brouillon); // niveau 3 : on propose de reprendre, sans jamais bloquer
        return;
      }
      finaliser(brouillon);
    } catch (erreurStudio) {
      // Jamais bloquant (décision CEO) : en cas d'échec du pipeline studio,
      // l'affiche part avec le détourage brut, comme avant cette étape.
      const message = erreurStudio instanceof Error ? erreurStudio.message : String(erreurStudio);
      tracer(`15h. ERREUR pipeline studio, repli sur le détourage brut : ${message}`);
      finaliser(brouillonDe(photoDetouree));
    }
  };

  if (!photo) {
    return (
      <main style={STYLE_PAGE}>
        <p style={{ fontSize: 18, fontWeight: 600, textAlign: "center" }}>
          {textes.analyse.aucunePhoto}
        </p>
        <Link href="/" style={{ color: UI.bleu, fontWeight: 700, fontSize: 18 }}>
          {textes.analyse.retourStudio}
        </Link>
      </main>
    );
  }

  return (
    <main style={STYLE_PAGE}>
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: "20px 20px 24px",
          gap: 18,
        }}
      >
        {/* Moitié haute — le moment magique : la photo et le travail visible */}
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- data-URL locale */}
          <img
            src={photoDetouree ?? photo.dataUrl}
            alt={textes.analyse.altVotreProduit}
            style={{
              width: 110,
              height: 138,
              objectFit: "cover",
              borderRadius: 12,
              flexShrink: 0,
            }}
          />
          <EtapesAnalyse etapes={etapes} />
        </div>

        {lent && !toutPret && (
          <p style={{ fontSize: 18, color: UI.texteSecondaire }}>
            {textes.analyse.lenteur}
          </p>
        )}

        {/* Moitié basse — la saisie, active immédiatement */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <label style={STYLE_LABEL}>
            {textes.analyse.labelPrix}
            <div style={{ position: "relative" }}>
              <input
                type="text"
                inputMode="numeric"
                autoFocus
                value={prixChiffres ? formatPrix(Number(prixChiffres)) : ""}
                onChange={(e) => {
                  // Zéros de tête refusés : un prix de « 0 FCFA » n'existe pas (audit 10/07)
                  setPrixChiffres(
                    e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 9),
                  );
                  if (erreur === "prix") setErreur(null);
                }}
                style={{
                  ...STYLE_CHAMP,
                  paddingRight: 70,
                  borderColor: erreur === "prix" ? UI.orange : "#D0D0D0",
                }}
              />
              <span style={STYLE_SUFFIXE}>FCFA</span>
            </div>
            {erreur === "prix" && (
              <span style={{ color: UI.orange, fontSize: 18, fontWeight: 700 }}>
                {textes.analyse.erreurPrix}
              </span>
            )}
          </label>

          {infosVisibles ? (
            <>
              <label style={STYLE_LABEL}>
                {textes.analyse.labelNumero}
                <div style={{ position: "relative" }}>
                  <span style={STYLE_PREFIXE}>+237</span>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={telephone}
                    onChange={(e) => {
                      setTelephone(e.target.value.replace(/\D/g, "").slice(0, 9));
                      if (erreur === "telephone") setErreur(null);
                    }}
                    style={{
                      ...STYLE_CHAMP,
                      paddingLeft: 74,
                      borderColor:
                        erreur === "telephone" ? UI.orange : "#D0D0D0",
                    }}
                  />
                </div>
                {erreur === "telephone" && (
                  <span
                    style={{ color: UI.orange, fontSize: 18, fontWeight: 700 }}
                  >
                    {textes.analyse.erreurNumero}
                  </span>
                )}
              </label>

              <label style={STYLE_LABEL}>
                {textes.analyse.labelBoutique}
                <input
                  type="text"
                  value={boutique}
                  onChange={(e) => setBoutique(e.target.value.slice(0, 60))}
                  placeholder={textes.analyse.placeholderBoutique}
                  style={STYLE_CHAMP}
                />
              </label>
            </>
          ) : (
            <button
              onClick={surModifierInfos}
              style={{
                background: "none",
                border: "none",
                color: UI.bleu,
                fontSize: 18,
                fontWeight: 600,
                cursor: "pointer",
                textAlign: "left",
                padding: 0,
                fontFamily: "var(--font-manrope)",
              }}
            >
              {textes.analyse.modifierInfos} ({infosMemorisees ? formatTelephone(infosMemorisees.telephone) : ""})
            </button>
          )}

          {resultat && (
            <label style={STYLE_LABEL}>
              {textes.analyse.labelNomProduit}{" "}
              {/* La coche n'affirme « trouvé » que si le moteur a vraiment un nom */}
              {resultat.nomProduit && <span style={{ color: UI.vert }}>✓</span>}
              <input
                type="text"
                value={nomProduit}
                onChange={(e) => {
                  setNomProduit(e.target.value.slice(0, 60));
                  if (erreur === "nomProduit") setErreur(null);
                }}
                style={{
                  ...STYLE_CHAMP,
                  borderColor: erreur === "nomProduit" ? UI.orange : "#D0D0D0",
                }}
              />
              {erreur === "nomProduit" && (
                <span style={{ color: UI.orange, fontSize: 18, fontWeight: 700 }}>
                  {textes.analyse.erreurNomProduit}
                </span>
              )}
            </label>
          )}
        </div>

        <div style={{ marginTop: "auto" }}>
          <button
            onClick={surCreation}
            disabled={!toutPret || etapeStudio !== null}
            style={{
              ...STYLE_CTA,
              background: toutPret ? UI.orange : "#C9C9C9",
              color: "#FFFFFF",
              animation:
                !toutPret && prixSaisi
                  ? "pulsationEtape 1.2s ease-in-out infinite"
                  : undefined,
            }}
          >
            {!toutPret && prixSaisi
              ? textes.analyse.ctaTermine
              : textes.analyse.ctaCreer}
          </button>
        </div>
      </div>

      {/* Pipeline studio en cours : progression plein écran (une seule action,
          PubMinute s'occupe du reste) + dialogues consentement/reprise. */}
      {etapeStudio !== null && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: UI.fond,
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          {avertissement ? (
            <div style={{ maxWidth: 420, display: "flex", flexDirection: "column", gap: 18 }}>
              <p style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.45 }}>
                {textes.pipeline.avertissementTexte}
              </p>
              <button
                onClick={surReprendrePhoto}
                style={{ ...STYLE_CTA, background: "#FFFFFF", color: UI.bleu, border: `2px solid ${UI.bleu}` }}
              >
                {textes.pipeline.reprendrePhoto}
              </button>
              <button
                onClick={() => finaliser(avertissement)}
                style={{ ...STYLE_CTA, background: UI.orange, color: "#FFFFFF" }}
              >
                {textes.pipeline.continuerQuandMeme}
              </button>
            </div>
          ) : consentement ? (
            <div style={{ maxWidth: 420, display: "flex", flexDirection: "column", gap: 18 }}>
              <p style={{ fontSize: 20, fontWeight: 800 }}>{textes.pipeline.consentementTitre}</p>
              <p style={{ fontSize: 17, fontWeight: 500, lineHeight: 1.45, color: UI.texteSecondaire }}>
                {textes.pipeline.consentementTexte}
              </p>
              <button
                onClick={() => consentement(true)}
                style={{ ...STYLE_CTA, background: UI.orange, color: "#FFFFFF" }}
              >
                {textes.pipeline.consentementAccepter}
              </button>
              <button
                onClick={() => consentement(false)}
                style={{ ...STYLE_CTA, background: "transparent", color: UI.texteSecondaire }}
              >
                {textes.pipeline.consentementRefuser}
              </button>
            </div>
          ) : (
            <div style={{ minWidth: 280 }}>
              <EtapesAnalyse etapes={etapesStudio} />
            </div>
          )}
        </div>
      )}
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

const STYLE_LABEL = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  fontSize: 18,
  fontWeight: 700,
} as const;

const STYLE_CHAMP = {
  width: "100%",
  minHeight: 56,
  borderRadius: 16,
  border: "2px solid #D0D0D0",
  padding: "0 16px",
  fontSize: 20,
  fontWeight: 600,
  fontFamily: "var(--font-manrope)",
  color: UI.texte,
  background: "#FFFFFF",
} as const;

const STYLE_SUFFIXE = {
  position: "absolute",
  right: 16,
  top: "50%",
  transform: "translateY(-50%)",
  fontSize: 18,
  fontWeight: 700,
  color: UI.texteSecondaire,
} as const;

const STYLE_PREFIXE = {
  position: "absolute",
  left: 16,
  top: "50%",
  transform: "translateY(-50%)",
  fontSize: 20,
  fontWeight: 700,
  color: UI.texte,
} as const;
