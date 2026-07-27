/**
 * « Mes affiches » — historique local des affiches générées (IndexedDB : la
 * seule option web capable de stocker des Blob images en quantité sur
 * l'appareil, contrairement à localStorage/sessionStorage limités en taille
 * et en chaînes de caractères). Rien n'est envoyé à un serveur.
 */

export interface AfficheSauvegardee {
  id: string;
  /** Date.now() — horodatage de génération. */
  dateCreation: number;
  nomProduit: string;
  /** PNG 1080×1350, identique au rendu écran. */
  image: Blob;
}

const NOM_BASE = "pubminute";
const VERSION_BASE = 1;
const MAGASIN = "affiches";

/** crypto.randomUUID() exige un contexte sécurisé (https ou localhost) —
 * indisponible sur http://<ip-lan>:3000 utilisé pour tester sur téléphone. */
function genererId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function ouvrirBase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const requete = indexedDB.open(NOM_BASE, VERSION_BASE);
    requete.onupgradeneeded = () => {
      const base = requete.result;
      if (!base.objectStoreNames.contains(MAGASIN)) {
        const magasin = base.createObjectStore(MAGASIN, { keyPath: "id" });
        magasin.createIndex("dateCreation", "dateCreation");
      }
    };
    requete.onsuccess = () => resolve(requete.result);
    requete.onerror = () => reject(requete.error);
  });
}

export async function enregistrerAffiche(
  image: Blob,
  nomProduit: string,
): Promise<AfficheSauvegardee> {
  const base = await ouvrirBase();
  const affiche: AfficheSauvegardee = {
    id: genererId(),
    dateCreation: Date.now(),
    nomProduit,
    image,
  };
  return new Promise((resolve, reject) => {
    const transaction = base.transaction(MAGASIN, "readwrite");
    transaction.objectStore(MAGASIN).add(affiche);
    transaction.oncomplete = () => resolve(affiche);
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function listerAffiches(): Promise<AfficheSauvegardee[]> {
  const base = await ouvrirBase();
  return new Promise((resolve, reject) => {
    const transaction = base.transaction(MAGASIN, "readonly");
    const requete = transaction.objectStore(MAGASIN).getAll();
    requete.onsuccess = () => {
      const resultats = requete.result as AfficheSauvegardee[];
      resultats.sort((a, b) => b.dateCreation - a.dateCreation);
      resolve(resultats);
    };
    requete.onerror = () => reject(requete.error);
  });
}

export async function supprimerAffiche(id: string): Promise<void> {
  const base = await ouvrirBase();
  return new Promise((resolve, reject) => {
    const transaction = base.transaction(MAGASIN, "readwrite");
    transaction.objectStore(MAGASIN).delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}
