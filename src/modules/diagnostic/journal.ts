/**
 * Journal de traçage TEMPORAIRE (bug import Android en cours) : chaque étape
 * du pipeline photo → aperçu écrit une ligne horodatée, gardée en mémoire ET
 * dans sessionStorage. Contrairement à un simple `useState`, ce journal
 * survit à un rechargement complet de page — nécessaire pour vérifier
 * l'hypothèse d'un remount/reload qui effacerait un état React avant qu'il
 * ne s'affiche.
 *
 * `lireJournal`/`lireJournalServeur` renvoient toujours la même référence de
 * tableau tant que rien n'a changé (requis par `useSyncExternalStore`).
 *
 * À supprimer une fois la localisation du bug terminée.
 */

const CLE = "pubminute.journal-diagnostic";
const VIDE: string[] = [];
const auditeurs = new Set<() => void>();

let lignes: string[] = VIDE;
let charge = false;

function horodatage(): string {
  const d = new Date();
  const partie = (n: number, taille = 2) => String(n).padStart(taille, "0");
  return `${partie(d.getHours())}:${partie(d.getMinutes())}:${partie(d.getSeconds())}.${partie(d.getMilliseconds(), 3)}`;
}

function assurerCharge(): void {
  if (charge || typeof window === "undefined") return;
  charge = true;
  try {
    const brut = sessionStorage.getItem(CLE);
    lignes = brut ? (JSON.parse(brut) as string[]) : VIDE;
  } catch {
    lignes = VIDE;
  }
}

/** Ajoute une ligne au journal, visible immédiatement même après un reload. */
export function tracer(etape: string): void {
  if (typeof window === "undefined") return;
  assurerCharge();
  lignes = [...lignes, `${horodatage()} — ${etape}`];
  try {
    sessionStorage.setItem(CLE, JSON.stringify(lignes));
  } catch {
    // sessionStorage indisponible (mode privé strict) : le journal ne persiste pas au-delà du re-render.
  }
  auditeurs.forEach((auditeur) => auditeur());
}

export function viderJournal(): void {
  lignes = VIDE;
  try {
    sessionStorage.removeItem(CLE);
  } catch {
    // ignoré
  }
  auditeurs.forEach((auditeur) => auditeur());
}

export function souscrireJournal(auditeur: () => void): () => void {
  auditeurs.add(auditeur);
  return () => auditeurs.delete(auditeur);
}

/** Référence stable : ne change que quand tracer()/viderJournal() sont appelés. */
export function lireJournal(): string[] {
  assurerCharge();
  return lignes;
}

export function lireJournalServeur(): string[] {
  return VIDE;
}
