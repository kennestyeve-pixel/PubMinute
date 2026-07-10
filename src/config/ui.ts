/**
 * Mini design system de l'application (ARCHITECTURE.md §6).
 * L'orange est réservé au SEUL CTA principal de chaque écran.
 * (La palette de l'affiche elle-même vit dans modules/poster/.)
 */

export const UI = {
  bleu: "#1B4FD8",
  orange: "#FF6B2C",
  vert: "#1FA855",
  texte: "#1A1A1A",
  texteSecondaire: "#555555",
  fond: "#FFFFFF",
} as const;

/** CTA pleine largeur, 56 dp, coins 16 px, texte 20 px (§6 boutons). */
export const STYLE_CTA = {
  width: "100%",
  minHeight: 56,
  borderRadius: 16,
  fontSize: 20,
  fontWeight: 700,
  fontFamily: "var(--font-manrope)",
  border: "none",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
} as const;
