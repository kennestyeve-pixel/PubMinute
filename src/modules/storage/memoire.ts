/**
 * MemoireAppareil (ARCHITECTURE.md §7) — localStorage, jamais envoyé à un
 * serveur. Le numéro WhatsApp n'est demandé qu'UNE fois dans la vie de
 * l'app : c'est ce qui fait passer la création sous les 30 secondes dès la
 * deuxième affiche.
 */

export interface InfosCommercant {
  /** Numéro WhatsApp (9 chiffres après le +237). */
  telephone: string;
  /** « Boutique — Ville », facultatif. */
  boutique: string;
}

const CLE_INFOS = "pubminute.infos-commercant";

export function enregistrerInfosCommercant(infos: InfosCommercant): void {
  localStorage.setItem(CLE_INFOS, JSON.stringify(infos));
}

/** Lecture brute (chaîne stable) — snapshot pour useSyncExternalStore. */
export function lireInfosCommercantJson(): string | null {
  return localStorage.getItem(CLE_INFOS);
}

export function analyserInfosCommercantJson(
  brut: string | null,
): InfosCommercant | null {
  if (!brut) return null;
  try {
    return JSON.parse(brut) as InfosCommercant;
  } catch {
    return null;
  }
}
