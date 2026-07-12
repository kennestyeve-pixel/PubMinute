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
 *
 * Repli prévu si trop lent sur l'entrée de gamme (STACK.md) : une API
 * serveur derrière la MÊME interface MoteurDetourage.
 */

type ReponseWorker =
  | { ok: true; dataUrl: string }
  | { ok: false; message: string };

let worker: Worker | null = null;

/** Worker unique, gardé vivant : la session ONNX chauffée sert aux affiches suivantes. */
function obtenirWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL("./detourage.worker.ts", import.meta.url));
  }
  return worker;
}

export const moteurDetourageImgly: MoteurDetourage = {
  detourer(photoDataUrl: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const travailleur = obtenirWorker();
      travailleur.onmessage = (evenement: MessageEvent<ReponseWorker>) => {
        if (evenement.data.ok) resolve(evenement.data.dataUrl);
        else reject(new Error(evenement.data.message));
      };
      travailleur.onerror = (evenement) => {
        // Worker irrécupérable (script illisible…) : on le jette, le prochain
        // appel repartira d'un worker neuf.
        worker = null;
        travailleur.terminate();
        reject(new Error(evenement.message || "Worker de détourage en échec"));
      };
      travailleur.postMessage({
        photoDataUrl,
        publicPath: new URL("/detourage/", window.location.href).toString(),
      });
    });
  },
};
