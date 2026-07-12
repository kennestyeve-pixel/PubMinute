import { removeBackground } from "@imgly/background-removal";

/**
 * Worker dédié au détourage : l'inférence ONNX (WASM) est synchrone et gelait
 * le thread principal ~20 s (mesure 12/07) — l'écran A2 devenait insaisissable,
 * contraire à son principe (le commerçant tape son prix PENDANT que l'IA
 * travaille). Le `proxyToWorker` de la bibliothèque ne s'applique qu'en WebGPU,
 * d'où ce worker maison, qui couvre aussi le chemin CPU des téléphones.
 *
 * Le worker reste vivant entre deux affiches : le modèle et la session ONNX
 * déjà initialisés servent aux détourages suivants (bien plus rapides).
 */

interface Demande {
  photoDataUrl: string;
  /** Origine absolue de /detourage/ — window n'existe pas ici. */
  publicPath: string;
}

type Reponse =
  | { ok: true; dataUrl: string }
  | { ok: false; message: string };

const portee = self as unknown as {
  onmessage: ((evenement: MessageEvent<Demande>) => void) | null;
  postMessage: (reponse: Reponse) => void;
};

portee.onmessage = async (evenement) => {
  try {
    const blob = await removeBackground(evenement.data.photoDataUrl, {
      publicPath: evenement.data.publicPath,
      model: "isnet_quint8", // « small » : moitié du poids du modèle par défaut
      output: { format: "image/webp", quality: 0.9 },
    });
    portee.postMessage({ ok: true, dataUrl: await blobVersDataUrl(blob) });
  } catch (erreur) {
    portee.postMessage({ ok: false, message: String(erreur) });
  }
};

function blobVersDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resolve(lecteur.result as string);
    lecteur.onerror = () => reject(lecteur.error);
    lecteur.readAsDataURL(blob);
  });
}
