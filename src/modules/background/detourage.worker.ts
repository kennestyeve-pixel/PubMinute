import { removeBackground } from "@imgly/background-removal";

/**
 * Worker dédié au détourage : l'inférence ONNX (WASM) est synchrone et gelait
 * le thread principal ~20 s (mesure 12/07) — l'écran A2 devenait insaisissable,
 * contraire à son principe (le commerçant tape son prix PENDANT que l'IA
 * travaille). Le `proxyToWorker` de la bibliothèque ne s'applique qu'en WebGPU,
 * d'où ce worker maison, qui couvre aussi le chemin CPU des téléphones.
 *
 * Le worker reste vivant entre deux affiches : le modèle et la session ONNX
 * déjà initialisés servent aux détourages suivants (bien plus rapides). Comme
 * plusieurs détourages peuvent donc se chevaucher sur CE MÊME worker (ex. le
 * commerçant enchaîne une 2ᵉ photo avant la fin du traitement de la 1ʳᵉ),
 * chaque réponse porte l'`id` de sa demande — sans ça, l'appelant (moteur-imgly.ts)
 * ne peut pas savoir à quelle photo correspond quel résultat.
 */

interface Demande {
  id: number;
  photoDataUrl: string;
  /** Origine absolue de /detourage/ — window n'existe pas ici. */
  publicPath: string;
}

type Reponse =
  | { id: number; ok: true; dataUrl: string }
  | { id: number; ok: false; message: string };

const portee = self as unknown as {
  onmessage: ((evenement: MessageEvent<Demande>) => void) | null;
  postMessage: (reponse: Reponse) => void;
};

/**
 * File d'attente stricte : removeBackground() partage une session ONNX
 * mémoïsée (même modèle, réutilisée entre affiches — voulu). Le marshaling
 * de session.run() dans onnxruntime-web passe par une pile WASM UNIQUE au
 * niveau du module (stackSave/stackAlloc/stackRestore) : deux appels
 * concurrents à removeBackground() se disputent cette même pile pendant le
 * await de l'inférence native, ce qui peut faire ressortir le résultat
 * (l'image) d'une AUTRE requête que celle demandée — bug confirmé RC1
 * (affiche avec une ancienne photo alors que le texte correspond au nouveau
 * produit). `onmessage` étant async, un 2ᵉ message peut arriver avant la fin
 * du 1ᵉʳ (ex. le commerçant enchaîne une 2ᵉ photo) ; cette file garantit
 * qu'un détourage ne démarre jamais avant que le précédent soit
 * intégralement résolu ou rejeté.
 */
let file: Promise<void> = Promise.resolve();

portee.onmessage = (evenement) => {
  file = file.then(() => traiterDemande(evenement.data));
};

async function traiterDemande({ id, photoDataUrl, publicPath }: Demande): Promise<void> {
  try {
    const blob = await removeBackground(photoDataUrl, {
      publicPath,
      model: "isnet_quint8", // « small » : moitié du poids du modèle par défaut
      output: { format: "image/webp", quality: 0.9 },
    });
    portee.postMessage({ id, ok: true, dataUrl: await blobVersDataUrl(blob) });
  } catch (erreur) {
    portee.postMessage({ id, ok: false, message: String(erreur) });
  }
}

function blobVersDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resolve(lecteur.result as string);
    lecteur.onerror = () => reject(lecteur.error);
    lecteur.readAsDataURL(blob);
  });
}
