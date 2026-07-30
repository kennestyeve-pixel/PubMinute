"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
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
import {
  tracer,
  souscrireJournal,
  lireJournal,
  lireJournalServeur,
  viderJournal,
} from "@/modules/diagnostic/journal";

/**
 * A1 — STUDIO : accueil + import fusionnés (ARCHITECTURE.md §4).
 * Objectif : promesse comprise ET photo lancée en moins de 5 secondes.
 * Tout est local ici — aucun chargement possible.
 */

type Etape =
  | { mode: "accueil" }
  | { mode: "preparation" }
  | { mode: "apercu"; photo: PhotoPrete; erreur: CodeErreurPhoto | null };

/**
 * Marqueur figé à la main à chaque vérification manuelle du bundle servi
 * (pas `new Date()` — ça prouverait juste l'heure d'exécution, pas la
 * fraîcheur du code téléchargé). Si ce texte ne correspond pas à la dernière
 * modification connue quand on relit le journal sur le téléphone, l'appareil
 * reçoit un bundle périmé (cache HTTP, onglet jamais rechargé, bfcache…).
 */
const MARQUEUR_BUILD = "2026-07-18 23:34";

/** Clé sessionStorage partagée avec le script inline ci-dessous : marque une
 * transition propre (navigation volontaire vers /analyse) pour distinguer un
 * rechargement attendu d'un rechargement inattendu (crash, kill Android…). */
const CLE_SESSION_ACTIVE = "pubminute.session-active";

/**
 * Script brut TEMPORAIRE (diagnostic Android) : s'exécute dès que le
 * navigateur parse ce `<script>`, AVANT toute hydratation React. Preuve
 * indépendante de React que du JavaScript s'exécute réellement sur
 * l'appareil, et capture les erreurs globales (y compris une éventuelle
 * erreur d'hydratation) qu'un `useEffect` ne verrait jamais si l'hydratation
 * échoue avant d'atteindre ce composant.
 *
 * Détecte en plus, avant même React : le type de navigation (reload/back-
 * forward/bfcache) et un rechargement inattendu (session précédente jamais
 * terminée proprement via CLE_SESSION_ACTIVE).
 */
const SCRIPT_DIAGNOSTIC_PRECOCE = `(function(){
  try {
    var CLE = "pubminute.journal-diagnostic";
    var CLE_SESSION = "${CLE_SESSION_ACTIVE}";
    function heure(){
      var d = new Date();
      function p(n,t){ t = t || 2; return String(n).padStart(t, "0"); }
      return p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())+"."+p(d.getMilliseconds(),3);
    }
    function ajouter(msg){
      var lignes = [];
      try { var brut = sessionStorage.getItem(CLE); lignes = brut ? JSON.parse(brut) : []; } catch(e){}
      lignes.push(heure()+" — "+msg);
      try { sessionStorage.setItem(CLE, JSON.stringify(lignes)); } catch(e){}
      var el = document.getElementById("diag-precoce");
      if (el) el.textContent = lignes.join("\\n");
    }
    ajouter("P0. Script inline exécuté — build ${MARQUEUR_BUILD} (avant hydratation React)");
    try {
      var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      ajouter("P0a. Type de navigation : " + (nav ? nav.type : "inconnu (API indisponible)"));
    } catch(e) { ajouter("P0a. Type de navigation : erreur de lecture (" + e.message + ")"); }
    try {
      var etatPrecedent = sessionStorage.getItem(CLE_SESSION);
      if (etatPrecedent === "actif") {
        ajouter("P0b. ALERTE — rechargement détecté après une session active jamais terminée proprement (crash, kill Android, ou reload manuel avant la fin du parcours)");
      }
      sessionStorage.setItem(CLE_SESSION, "actif");
    } catch(e) {}
    window.addEventListener("pageshow", function(e){
      if (e.persisted) ajouter("P0c. pageshow persisted=true — page restaurée depuis le bfcache, AUCUN JS rechargé depuis le serveur");
    });
    document.addEventListener("visibilitychange", function(){
      ajouter("Visibilité : " + document.visibilityState);
    });
    window.addEventListener("error", function(e){
      ajouter("ERREUR GLOBALE : " + (e && e.message ? e.message : String(e)));
    });
    window.addEventListener("unhandledrejection", function(e){
      var r = e && e.reason;
      ajouter("PROMESSE REJETÉE NON GÉRÉE : " + (r instanceof Error ? r.message : String(r)));
    });
  } catch (e) {}
})();`;

export default function Studio() {
  const router = useRouter();
  const textes = useTextes();
  const [etape, setEtape] = useState<Etape>({ mode: "accueil" });
  // Diagnostic temporaire (bug import Android en cours) : affiche l'exception
  // réelle au lieu de l'avaler, pour identifier précisément où le pipeline
  // photo → aperçu s'arrête. À retirer une fois la cause confirmée.
  const [erreurDiagnostic, setErreurDiagnostic] = useState<string | null>(null);
  // Journal persistant (sessionStorage) : survit à un rechargement complet de
  // page, contrairement à erreurDiagnostic ci-dessus. Sert à vérifier si le
  // composant est remonté/rechargé avant que l'état ci-dessus ne s'affiche.
  const journal = useSyncExternalStore(souscrireJournal, lireJournal, lireJournalServeur);

  useEffect(() => {
    tracer("0. Studio monté");
  }, []);

  // Trace le rendu effectif de chaque écran — preuve que le changement d'état
  // s'est bien propagé jusqu'au DOM, pas seulement que setEtape a été appelé.
  useEffect(() => {
    tracer(`8. Écran rendu : etape.mode = "${etape.mode}"`);
  }, [etape.mode]);

  const surFichierChoisi = async (fichier: File) => {
    tracer("7a. surFichierChoisi() appelé — setEtape(preparation)");
    setEtape({ mode: "preparation" });
    setErreurDiagnostic(null);
    try {
      const photo = await preparerPhoto(fichier);
      tracer("7b. preparerPhoto() résolu (await terminé côté appelant)");
      tracer("7c. Appel de setEtape(apercu) — équivalent setPhoto()");
      setEtape({ mode: "apercu", photo, erreur: controlerPhoto(photo) });
      tracer("7d. setEtape(apercu) exécuté — attente du prochain rendu (voir étape 8)");
    } catch (erreur) {
      const message = erreur instanceof Error ? erreur.message : String(erreur);
      tracer(`7e. ERREUR catch dans surFichierChoisi : ${message}`);
      console.error("[diagnostic] preparerPhoto a échoué :", erreur);
      setErreurDiagnostic(message);
      setEtape({ mode: "accueil" });
    }
  };

  const surValidation = (photo: PhotoPrete) => {
    tracer("9a. Bouton « C'est bon » cliqué");
    try {
      enregistrerPhotoPourAnalyse(photo);
    } catch (erreur) {
      const message = erreur instanceof Error ? erreur.message : String(erreur);
      tracer(`9c. ERREUR — enregistrerPhotoPourAnalyse() a levé, navigation annulée : ${message}`);
      setErreurDiagnostic(message);
      return;
    }
    try {
      sessionStorage.setItem(CLE_SESSION_ACTIVE, "termine");
    } catch {
      // ignoré : au pire le prochain chargement affichera une fausse alerte P0b
    }
    tracer("9c. router.push('/analyse') appelé");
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
        {/* Journal de diagnostic TEMPORAIRE (bug import Android) : dev uniquement,
            jamais inclus dans un build de production (voir garde ci-dessous) —
            persiste en sessionStorage, donc reste visible même après un
            rechargement complet de la page en dev. Placé en tout premier pour
            être vu sans scroll pendant le développement. */}
        {process.env.NODE_ENV !== "production" && (
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 11,
              lineHeight: 1.5,
              background: "#111318",
              color: "#4AF626",
              padding: 8,
              borderRadius: 8,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              maxHeight: 220,
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", color: "#8899AA", marginBottom: 4 }}>
              <span>JOURNAL DIAGNOSTIC ({journal.length})</span>
              <span onClick={viderJournal} style={{ textDecoration: "underline", cursor: "pointer" }}>
                vider
              </span>
            </div>
            {/* Rempli par un <script> brut, indépendamment de React/hydratation. */}
            <div id="diag-precoce" suppressHydrationWarning style={{ color: "#FFD24A", marginBottom: 4 }}>
              (script pas encore exécuté)
            </div>
            {/* eslint-disable-next-line @next/next/no-sync-scripts -- doit s'exécuter avant l'hydratation, pas de defer/async */}
            <script dangerouslySetInnerHTML={{ __html: SCRIPT_DIAGNOSTIC_PRECOCE }} />
            {journal.length === 0 ? "(rien via React)" : journal.join("\n")}
          </div>
        )}

        {/* 1. Bandeau : langue + logo + promesse */}
        <header>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Link href="/mes-affiches" style={{ color: UI.bleu, fontWeight: 700, fontSize: 14 }}>
              {textes.affiche.mesAffiches}
            </Link>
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

        {/* Diagnostic temporaire (dev uniquement) : exception réelle du pipeline photo */}
        {process.env.NODE_ENV !== "production" && erreurDiagnostic && (
          <p
            style={{
              background: "#FFE5E5",
              color: "#B00020",
              fontSize: 14,
              fontWeight: 600,
              padding: "10px 12px",
              borderRadius: 8,
              wordBreak: "break-word",
            }}
          >
            Diagnostic : {erreurDiagnostic}
          </p>
        )}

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
