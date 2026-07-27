import type { MoteurDetourage } from "./types";

/**
 * Détourage RÉEL, dans le navigateur : @imgly/background-removal (WASM).
 * 0 FCFA par image (décision STACK.md §3). Le modèle IA est téléchargé à la
 * première affiche puis mis en cache par le navigateur.
 *
 * - Fichiers du modèle servis depuis NOTRE origine (/detourage/, préparé par
 *   scripts/telecharger-detourage.mjs) : le CDN imgly plafonnait à ~38 Ko/s
 *   depuis le Cameroun (test 12/07) — détourage bloqué sans fin.
 * - Toute l'inférence tourne dans detourage.worker.ts : le thread principal
 *   reste libre, le commerçant saisit son prix pendant le travail de l'IA.
 * - Sortie WebP : transparence comme le PNG mais ~3× plus léger — ménage le
 *   quota sessionStorage où voyage le brouillon.
 * - Le worker est un singleton gardé vivant entre affiches (session ONNX déjà
 *   chauffée) : deux détourages peuvent donc se chevaucher (le commerçant
 *   enchaîne une 2ᵉ photo avant la fin du traitement de la 1ʳᵉ). Chaque
 *   requête porte un `id` corrélé à sa réponse — sans ça, le résultat d'un
 *   détourage pouvait être livré au mauvais appelant (photo A rendue alors
 *   que B était en cours), bug confirmé en RC1.
 *
 * Repli prévu si trop lent sur l'entrée de gamme (STACK.md) : une API
 * serveur derrière la MÊME interface MoteurDetourage.
 */

type ReponseWorker =
  | { id: number; ok: true; dataUrl: string }
  | { id: number; ok: false; message: string };

interface RequetePendante {
  resolve: (dataUrl: string) => void;
  reject: (erreur: Error) => void;
}

let worker: Worker | null = null;
let prochainId = 0;
const enAttente = new Map<number, RequetePendante>();

/** Worker unique, gardé vivant : la session ONNX chauffée sert aux affiches suivantes. */
function obtenirWorker(): Worker {
  if (worker) return worker;

  const nouveauTravailleur = new Worker(new URL("./detourage.worker.ts", import.meta.url));

  // Handlers posés UNE SEULE FOIS (pas à chaque appel de detourer()) : sinon,
  // avec des requêtes qui se chevauchent, la dernière assignation écraserait
  // les précédentes et le résultat d'une photo finirait livré à un autre appel.
  nouveauTravailleur.onmessage = (evenement: MessageEvent<ReponseWorker>) => {
    const requete = enAttente.get(evenement.data.id);
    if (!requete) return; // réponse pour une requête déjà réglée/inconnue
    enAttente.delete(evenement.data.id);
    if (evenement.data.ok) requete.resolve(evenement.data.dataUrl);
    else requete.reject(new Error(evenement.data.message));
  };
  nouveauTravailleur.onerror = (evenement) => {
    // Worker irrécupérable (script illisible…) : on le jette, le prochain
    // appel repartira d'un worker neuf. TOUTES les requêtes en attente sur ce
    // worker échouent ici — pas seulement la plus récente, sinon les autres
    // resteraient bloquées pour toujours (plus aucun message ne peut arriver).
    worker = null;
    nouveauTravailleur.terminate();
    const erreur = new Error(evenement.message || "Worker de détourage en échec");
    enAttente.forEach((requete) => requete.reject(erreur));
    enAttente.clear();
  };

  worker = nouveauTravailleur;
  return worker;
}

export const moteurDetourageImgly: MoteurDetourage = {
  detourer(photoDataUrl: string): Promise<string> {
    const travailleur = obtenirWorker();
    const id = prochainId++;
    return new Promise((resolve, reject) => {
      enAttente.set(id, { resolve, reject });
      travailleur.postMessage({
        id,
        photoDataUrl,
        publicPath: new URL("/detourage/", window.location.href).toString(),
      });
    });
  },
};
