# STACK TECHNIQUE — MVP PubMinute

Objectif : une architecture **simple, évolutive, mobile-first et peu coûteuse**,
capable de transformer une photo de produit en affiche premium en moins d'une minute.

---

## Décision fondamentale : affiche par templates, pas par IA générative d'images

L'affiche finale est composée à partir de **templates HTML/CSS professionnels**
(design premium fait une fois, réutilisé à l'infini), dans lesquels on insère :

1. la photo du produit détourée (arrière-plan supprimé) ;
2. les textes (nom du produit, prix, accroche marketing générés par IA).

**Pourquoi pas une IA qui génère l'image entière ?**

- Coût : ~25–60 FCFA par image générée vs ~0 FCFA pour un template.
- Fiabilité : les IA d'images écrivent mal le texte (prix, numéros de téléphone) —
  inacceptable pour une affiche commerciale.
- Vitesse : un template se rend en < 1 seconde ; une génération IA prend 10–30 s.
- Cohérence : le rendu template est identique à 100 % à chaque fois → confiance.

L'IA fait ce qu'elle fait bien (comprendre la photo, écrire le texte),
le template fait ce qu'il fait bien (un design impeccable et déterministe).

---

## Vue d'ensemble

```
Téléphone du commerçant (navigateur)
        │
        ▼
┌─────────────────────────────────────────────┐
│  PWA Next.js (mobile-first)                 │
│  1. Import photo                            │
│  2. Détourage → dans le navigateur (gratuit)│
│  3. Rendu affiche → templates HTML/CSS      │
│  4. Téléchargement PNG                      │
└──────────────┬──────────────────────────────┘
               │ 1 seul appel serveur
               ▼
┌─────────────────────────────────────────────┐
│  API Route Next.js (serverless)             │
│  → Claude API (vision) :                    │
│    détecte le produit + génère l'accroche   │
└──────────────┬──────────────────────────────┘
               ▼
┌─────────────────────────────────────────────┐
│  Supabase : auth, base Postgres, stockage   │
└─────────────────────────────────────────────┘
```

---

## Choix techniques et justifications

### 1. Frontend + Backend : **Next.js 15 (React + TypeScript), en PWA**

| Critère | Justification |
|---|---|
| Mobile-first | Une PWA s'ouvre par un simple lien (partageable sur WhatsApp), sans passer par le Play Store. Crucial : nos utilisateurs découvrent les outils via WhatsApp/Facebook, pas via un store. |
| Simple | Un seul codebase pour le front ET l'API (API Routes). Un seul langage (TypeScript). Un seul déploiement. |
| Peu coûteux | Hébergement gratuit sur Vercel (tier hobby) jusqu'à un trafic significatif. |
| Évolutif | Quand le besoin d'une app native arrivera (Phase 3+), React Native/Expo réutilisera la logique métier TypeScript. |

> Alternative écartée : app native Android d'emblée — friction d'installation,
> cycle de publication lent, deux codebases. On y viendra si les usagers le demandent.

### 2. Base de données + Auth + Stockage : **Supabase**

| Critère | Justification |
|---|---|
| Simple | Postgres managé + authentification (numéro de téléphone/OTP possible) + stockage de fichiers, le tout dans un seul service avec un SDK JS unique. |
| Peu coûteux | Tier gratuit généreux (500 Mo DB, 1 Go stockage) — suffisant pour valider le MVP. |
| Évolutif | C'est du Postgres standard : aucune impasse technique, migration facile si besoin. |

### 3. Suppression d'arrière-plan : **@imgly/background-removal (dans le navigateur)**

| Critère | Justification |
|---|---|
| Coût | **0 FCFA par image** — le détourage s'exécute côté client (WASM), aucun serveur, aucune API payante. |
| Vitesse | 2–5 s sur un smartphone Android récent ; pas d'upload d'image lourde avant traitement. |
| Repli prévu | Si trop lent sur les téléphones d'entrée de gamme, bascule vers une API serveur (Replicate `rembg`, ~1–5 FCFA/image). L'interface du module `removeBackground()` reste identique — architecture modulaire. |

> Alternative écartée : remove.bg (~120 FCFA/image) — incompatible avec un prix de vente grand public au Cameroun.

### 4. IA — détection produit + texte marketing : **API Claude (vision + structured outputs)**

Un **seul appel API** par affiche fait tout : le modèle reçoit la photo et renvoie
un JSON structuré (garanti valide par `output_config.format`) :

```json
{
  "produit": "Sneakers Nike Air Force 1",
  "categorie": "chaussures",
  "accroche": "Marchez avec style, payez malin.",
  "infos_manquantes": ["prix"]
}
```

`infos_manquantes` pilote l'étape 4 du parcours : l'app ne pose QUE les questions nécessaires.

**Modèle : `claude-haiku-4-5`** (1 $/M tokens entrée, 5 $/M sortie)

| Critère | Justification |
|---|---|
| Adapté à la tâche | Détection + une accroche courte = tâche simple et rapide, exactement le profil Haiku. |
| Coût | Photo (~1 600 tokens) + prompt + réponse courte ≈ **0,004 $ ≈ 2,5 FCFA par affiche**. À 5 000 affiches/mois : ~12 000 FCFA de coût IA. |
| Vitesse | Le plus rapide de la gamme → contribue à l'objectif « moins d'une minute ». |
| Évolutif | Le modèle est un paramètre de config. Si la qualité des accroches déçoit en test réel, on passe à `claude-opus-4-8` (~12 FCFA/affiche) en changeant une ligne. A/B test prévu à la phase de tests commerçants. |

### 5. Rendu de l'affiche : **templates React/CSS → export PNG côté client**

| Critère | Justification |
|---|---|
| Coût | 0 FCFA — le rendu (via `html-to-image` sur un canvas) se fait dans le navigateur. |
| Qualité | Le design premium est garanti par le template (typographie, couleurs blanc/bleu/orange de la charte), pas laissé au hasard d'une IA. |
| Évolutif | Phase 2 (« plusieurs modèles ») = ajouter des fichiers de template, zéro refonte. Formats réseaux sociaux = mêmes templates avec d'autres dimensions. |

### 6. Hébergement : **Vercel**

Gratuit au démarrage, déploiement en un `git push`, CDN mondial (latence correcte
depuis l'Afrique de l'Ouest/Centrale), serverless donc zéro serveur à administrer.

### 7. Paiement (hors MVP, anticipé)

Quand la monétisation arrivera : **NotchPay ou CinetPay** pour Mobile Money
(Orange Money, MTN MoMo — les moyens de paiement réels de notre cible au Cameroun).
Rien à coder maintenant ; l'architecture modulaire l'accueillera comme un module isolé.

---

## Coût total estimé du MVP

| Poste | Coût mensuel (démarrage) |
|---|---|
| Hébergement (Vercel) | 0 FCFA |
| Base de données/Auth/Stockage (Supabase) | 0 FCFA |
| Détourage (navigateur) | 0 FCFA |
| IA Claude (~1 000 affiches) | ~2 500 FCFA (~4 $) |
| **Total** | **~2 500 FCFA/mois** |

Le coût est **variable et proportionnel à l'usage** : on ne paie presque rien tant
qu'on n'a pas d'utilisateurs, et chaque affiche coûte ~2,5 FCFA à produire.

---

## Structure modulaire du code

```
src/
├── app/                  # Pages Next.js (parcours en 4 écrans max)
├── modules/
│   ├── upload/           # Import photo/vidéo
│   ├── background/       # Détourage (interface unique, implémentation swappable)
│   ├── detection/        # Appel Claude : détection + accroche
│   ├── poster/           # Templates + rendu + export PNG
│   └── storage/          # Supabase (auth, historique des affiches)
└── config/               # Modèle IA, templates actifs, etc.
```

Chaque module expose une interface simple ; on peut remplacer son implémentation
(ex. détourage client → serveur) sans toucher au reste. Conforme au principe
d'architecture du projet : « chaque fonctionnalité doit pouvoir être ajoutée
sans modifier profondément le reste de l'application ».
