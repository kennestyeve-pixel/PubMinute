import { createRequire } from "node:module";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Télécharge UNE FOIS les fichiers du détourage (@imgly/background-removal)
 * vers public/detourage/, servis ensuite depuis notre propre origine.
 *
 * Pourquoi : par défaut la bibliothèque télécharge ~88 Mo depuis le CDN
 * staticimgly.com à la première affiche. Test du 12/07 : CDN à ~38 Ko/s
 * depuis le Cameroun → détourage bloqué sans fin. Servir depuis notre
 * hébergement (même origine) + modèle « small » = ~54 Mo, fiable, 0 tiers.
 *
 * Lancé par predev/prebuild : ne retélécharge jamais un fichier déjà complet,
 * donc coût nul une fois les fichiers en place (et reprise possible après
 * une coupure réseau — chaque morceau fait ~4 Mo).
 */

const require = createRequire(import.meta.url);
const VERSION = require(
  path.join(process.cwd(), "node_modules", "@imgly", "background-removal", "package.json"),
).version;
const CDN = `https://staticimgly.com/@imgly/background-removal-data/${VERSION}/dist/`;
const DOSSIER = path.join(process.cwd(), "public", "detourage");

/** Le moteur tourne en CPU avec le modèle « small » (moteur-imgly.ts). */
const RESSOURCES_UTILES = [
  "/onnxruntime-web/ort-wasm-simd-threaded.wasm",
  "/onnxruntime-web/ort-wasm-simd-threaded.mjs",
  "/models/isnet_quint8",
];

const TENTATIVES_MAX = 8;
const DELAI_TENTATIVE_MS = 5 * 60 * 1000; // ~4 Mo par morceau, réseau lent toléré

async function tailleFichier(chemin) {
  try {
    return (await stat(chemin)).size;
  } catch {
    return -1;
  }
}

async function telechargerMorceau(nom, tailleAttendue) {
  const destination = path.join(DOSSIER, nom);
  if ((await tailleFichier(destination)) === tailleAttendue) return false; // déjà là

  for (let tentative = 1; tentative <= TENTATIVES_MAX; tentative++) {
    try {
      const controle = new AbortController();
      const minuterie = setTimeout(() => controle.abort(), DELAI_TENTATIVE_MS);
      const reponse = await fetch(CDN + nom, { signal: controle.signal });
      clearTimeout(minuterie);
      if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
      const donnees = Buffer.from(await reponse.arrayBuffer());
      if (donnees.length !== tailleAttendue) {
        throw new Error(`taille ${donnees.length} ≠ attendue ${tailleAttendue}`);
      }
      await writeFile(destination, donnees);
      return true;
    } catch (erreur) {
      if (tentative === TENTATIVES_MAX) throw erreur;
      console.warn(`  ${nom} : tentative ${tentative} échouée (${erreur}), on réessaie…`);
    }
  }
}

async function principal() {
  await mkdir(DOSSIER, { recursive: true });

  const cheminIndex = path.join(DOSSIER, "resources.json");
  let index;
  if ((await tailleFichier(cheminIndex)) > 2) {
    index = JSON.parse(await readFile(cheminIndex, "utf8"));
  } else {
    const reponse = await fetch(CDN + "resources.json");
    if (!reponse.ok) throw new Error(`resources.json : HTTP ${reponse.status}`);
    index = await reponse.json();
    await writeFile(cheminIndex, JSON.stringify(index));
  }

  const morceaux = RESSOURCES_UTILES.flatMap((cle) => {
    const ressource = index[cle];
    if (!ressource) throw new Error(`Ressource inconnue dans resources.json : ${cle}`);
    return ressource.chunks.map((morceau) => ({
      nom: morceau.name,
      taille: morceau.offsets[1] - morceau.offsets[0],
    }));
  });

  const totalMo = Math.round(morceaux.reduce((somme, m) => somme + m.taille, 0) / 1048576);
  let faits = 0;
  let telecharges = 0;
  // 4 connexions en parallèle : le CDN plafonne le débit PAR connexion
  const file = [...morceaux];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let morceau = file.shift(); morceau; morceau = file.shift()) {
        if (await telechargerMorceau(morceau.nom, morceau.taille)) telecharges++;
        faits++;
        if (telecharges > 0) {
          console.log(`Détourage : ${faits}/${morceaux.length} morceaux (${totalMo} Mo au total)`);
        }
      }
    }),
  );

  if (telecharges === 0) {
    console.log("Détourage : fichiers du modèle déjà en place, rien à télécharger.");
  } else {
    console.log(`Détourage : ${telecharges} morceaux téléchargés dans public/detourage/.`);
  }
}

principal().catch((erreur) => {
  console.error(
    "\nImpossible de préparer les fichiers du détourage (réseau ?).\n" +
      "L'app ne peut pas détourer sans eux — relancez « npm run detourage » une fois connecté.\n",
    erreur,
  );
  process.exit(1);
});
