/** Formatage des données affichées sur l'affiche (règles DESIGN-AFFICHE.md). */

/** 85000 → « 85 000 » (espaces fines pour éviter les erreurs de zéros). */
export function formatPrix(prix: number): string {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })
    .format(prix)
    .replace(/ /g, " "); // espace normale : plus sûre en rendu image
}

/**
 * Réduction en % arrondie, avec les garde-fous d'honnêteté :
 * - ancien prix ≤ prix → null (jamais de « –0 % » ni de promo négative) ;
 * - réduction > 70 % → null (invraisemblable : on garde le prix barré seul).
 */
export function calculReduction(
  prix: number,
  ancienPrix: number | null | undefined,
): number | null {
  if (!ancienPrix || ancienPrix <= prix) return null;
  const reduction = Math.round(((ancienPrix - prix) / ancienPrix) * 100);
  if (reduction < 1 || reduction > 70) return null;
  return reduction;
}

/** « +237690000000 » ou « 690 00 00 00 » → « +237 690 00 00 00 ». */
export function formatTelephone(brut: string): string {
  const chiffres = brut.replace(/[^\d+]/g, "");
  const sansPrefixe = chiffres.replace(/^\+?237/, "");
  if (sansPrefixe.length !== 9) return brut.trim(); // format inattendu : on n'invente rien
  return `+237 ${sansPrefixe.slice(0, 3)} ${sansPrefixe.slice(3, 5)} ${sansPrefixe.slice(5, 7)} ${sansPrefixe.slice(7, 9)}`;
}
