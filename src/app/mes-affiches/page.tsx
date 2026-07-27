"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  listerAffiches,
  supprimerAffiche,
  type AfficheSauvegardee,
} from "@/modules/galerie/db";
import { nomFichierPoster, partagerPoster, telechargerPoster } from "@/modules/poster/export";
import { useTextes } from "@/modules/i18n";
import { STYLE_CTA, UI } from "@/config/ui";
import { JournalDiagnostic } from "@/modules/diagnostic/JournalDiagnostic";
import { tracer } from "@/modules/diagnostic/journal";

/**
 * A3+ — « Mes affiches » : historique local (IndexedDB) des affiches déjà
 * générées, pour les retrouver/télécharger/partager/supprimer sans repasser
 * par tout le flux. Rien n'est envoyé à un serveur (modules/galerie/db.ts).
 */

interface AfficheAvecUrl extends AfficheSauvegardee {
  url: string;
}

export default function MesAffiches() {
  const textes = useTextes();
  const [affiches, setAffiches] = useState<AfficheAvecUrl[] | null>(null);
  const [ouverte, setOuverte] = useState<AfficheAvecUrl | null>(null);
  // Distinct de « affiches === [] » : un échec de listerAffiches() ne doit
  // jamais ressembler à une galerie vide, sinon le commerçant croit avoir
  // perdu toutes ses affiches alors que c'est un incident de lecture.
  const [erreurChargement, setErreurChargement] = useState(false);

  useEffect(() => {
    let annule = false;
    listerAffiches()
      .then((liste) => {
        if (annule) return;
        setAffiches(liste.map((a) => ({ ...a, url: URL.createObjectURL(a.image) })));
      })
      .catch((erreur) => {
        tracer(`12a. ERREUR listerAffiches() : ${erreur instanceof Error ? erreur.message : String(erreur)}`);
        if (annule) return;
        setErreurChargement(true);
        setAffiches([]);
      });
    return () => {
      annule = true;
    };
  }, []);

  useEffect(() => {
    // Révoque les URL objet créées pour les vignettes en quittant l'écran.
    return () => {
      affiches?.forEach((a) => URL.revokeObjectURL(a.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- nettoyage au démontage uniquement
  }, []);

  const surSupprimer = async (affiche: AfficheAvecUrl) => {
    if (!window.confirm(textes.galerie.confirmerSuppression)) return;
    await supprimerAffiche(affiche.id);
    URL.revokeObjectURL(affiche.url);
    setAffiches((liste) => liste?.filter((a) => a.id !== affiche.id) ?? liste);
    if (ouverte?.id === affiche.id) setOuverte(null);
  };

  const surTelecharger = async (affiche: AfficheAvecUrl) => {
    await telechargerPoster(affiche.image, nomFichierPoster(affiche.nomProduit, affiche.id.slice(0, 8)));
  };

  const surPartager = async (affiche: AfficheAvecUrl) => {
    const resultat = await partagerPoster(affiche.image, nomFichierPoster(affiche.nomProduit, affiche.id.slice(0, 8)));
    if (resultat === "indisponible") {
      window.alert(textes.galerie.partageIndisponible);
    }
  };

  return (
    <main style={STYLE_PAGE}>
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: "16px 20px 24px",
          gap: 16,
        }}
      >
        <JournalDiagnostic />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link href="/" style={{ color: UI.bleu, fontWeight: 700, fontSize: 16 }}>
            {textes.galerie.retour}
          </Link>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: UI.texte, margin: 0 }}>
            {textes.galerie.titre}
          </h1>
          <span style={{ width: 60 }} />
        </div>

        {affiches === null && (
          <p style={{ textAlign: "center", color: UI.texteSecondaire }}>…</p>
        )}

        {affiches !== null && affiches.length === 0 && (
          <p
            style={{
              textAlign: "center",
              color: erreurChargement ? "#B00020" : UI.texteSecondaire,
              marginTop: 40,
            }}
          >
            {erreurChargement ? textes.galerie.erreurChargement : textes.galerie.vide}
          </p>
        )}

        {affiches !== null && affiches.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 12,
            }}
          >
            {affiches.map((affiche) => (
              <button
                key={affiche.id}
                onClick={() => setOuverte(affiche)}
                style={{
                  padding: 0,
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  borderRadius: 12,
                  overflow: "hidden",
                  boxShadow: "0 2px 10px rgba(15,36,86,0.18)",
                  aspectRatio: "1080 / 1350",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- vignette locale (URL objet IndexedDB) */}
                <img
                  src={affiche.url}
                  alt={affiche.nomProduit}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {ouverte && (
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
            {/* eslint-disable-next-line @next/next/no-img-element -- vignette locale (URL objet IndexedDB) */}
            <img
              src={ouverte.url}
              alt={ouverte.nomProduit}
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
            <button
              onClick={() => surPartager(ouverte)}
              style={{ ...STYLE_CTA, background: UI.orange, color: "#FFFFFF" }}
            >
              {textes.galerie.partager}
            </button>
            <button
              onClick={() => surTelecharger(ouverte)}
              style={{ ...STYLE_CTA, background: "transparent", color: "#FFFFFF", border: "2px solid rgba(255,255,255,0.8)" }}
            >
              {textes.galerie.telecharger}
            </button>
            <button
              onClick={() => surSupprimer(ouverte)}
              style={{ ...STYLE_CTA, background: "transparent", color: "#FF6B6B", border: "2px solid rgba(255,107,107,0.6)" }}
            >
              {textes.galerie.supprimer}
            </button>
            <button
              onClick={() => setOuverte(null)}
              style={{ ...STYLE_CTA, background: "transparent", color: "rgba(255,255,255,0.7)" }}
            >
              {textes.galerie.fermer}
            </button>
          </div>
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
} as const;
