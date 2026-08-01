/**
 * Nettoyage IA serveur (Smart Studio Engine, niveau 2) — POINT D'EXTENSION,
 * volontairement non branché (phase G du plan, en attente de la décision
 * fondateur sur le fournisseur et le budget : segmentation haute qualité type
 * BiRefNet via Replicate, ~1-3 FCFA/photo).
 *
 * Contrat déjà figé pour que le client (modules/studio/nettoyage.ts) n'ait
 * pas à changer le jour de l'activation :
 * - GET  → { disponible: boolean } — le moteur ne demande le consentement
 *   utilisateur QUE si le service est réellement disponible.
 * - POST { photo: dataUrl } → { photoNettoyee: dataUrl } | erreur.
 *
 * IMPORTANT (consentement) : cette route ne doit être appelée qu'après
 * l'accord explicite de l'utilisateur — c'est le seul endroit du pipeline où
 * une photo quitte l'appareil pour un traitement d'image.
 */

export async function GET() {
  return Response.json({ disponible: false });
}

export async function POST() {
  return Response.json(
    { erreur: "Nettoyage serveur non configuré" },
    { status: 501 },
  );
}
