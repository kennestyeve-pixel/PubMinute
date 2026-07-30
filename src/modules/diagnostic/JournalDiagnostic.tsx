"use client";

import { useSyncExternalStore } from "react";
import { souscrireJournal, lireJournal, lireJournalServeur, viderJournal } from "./journal";

/**
 * Encart de diagnostic TEMPORAIRE (bug import Android) réutilisé sur les
 * écrans ajoutés après coup (export, galerie) — mêmes styles que l'encart
 * historique de src/app/page.tsx, sans le script pré-hydratation (déjà
 * prouvé fiable, inutile de le dupliquer ici).
 */
export function JournalDiagnostic() {
  const journal = useSyncExternalStore(souscrireJournal, lireJournal, lireJournalServeur);

  // Outillage de debug développeur uniquement : absent de tout build de
  // production (`next build`, donc aussi des previews Vercel), jamais visible
  // par un commerçant.
  if (process.env.NODE_ENV === "production") return null;

  return (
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
        width: "100%",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", color: "#8899AA", marginBottom: 4 }}>
        <span>JOURNAL DIAGNOSTIC ({journal.length})</span>
        <span onClick={viderJournal} style={{ textDecoration: "underline", cursor: "pointer" }}>
          vider
        </span>
      </div>
      {journal.length === 0 ? "(rien via React)" : journal.join("\n")}
    </div>
  );
}
