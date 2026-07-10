# ARCHITECTURE & BLUEPRINT UX — MVP PubMinute (v2)

Document de référence unique de la conception. Aucun code n'est écrit tant que
ce Blueprint n'est pas validé par le CEO. Le développement se fera ensuite
écran par écran, chacun validé avant le suivant.

**Décisions déjà validées par le CEO** : la stack technique (STACK.md), les
5 décisions d'architecture v1 (pas de compte, bouton Partager, un seul template,
choix manuel de l'image vidéo, développement commençant par le template d'affiche).

**Nouvel objectif fixé par le CEO : une affiche professionnelle en moins de 30 secondes.**
Ce document réorganise le parcours pour l'atteindre.

---

## 1. Contraintes terrain (pèsent sur chaque décision)

| Réalité | Conséquence UX |
|---|---|
| Android d'entrée/milieu de gamme, écrans 5–6,5" | App légère, cibles tactiles ≥ 48 dp, pas d'animations lourdes |
| Data chère, réseau 3G/4G instable | Compression locale des photos (max 1280 px), résilience aux coupures, < 300 Ko au chargement |
| Usage en plein soleil (boutique, marché) | Contraste AA minimum, corps de texte ≥ 18 px |
| Français parlé plus que lu | Phrases ≤ 8 mots, icônes systématiques, zéro jargon (jamais « IA », « upload ») |
| WhatsApp = canal de vente ET référence UX universelle | Réutiliser ses conventions : partage natif, coches, états d'envoi (loi de Jakob) |
| Le prix et le numéro WhatsApp sont LES infos qui vendent | Au cœur du parcours et de l'affiche |

**Références** : Canva (montrer le résultat avant l'effort), ChatGPT (attente IA
racontée étape par étape), Google Photos (automatique d'abord, ajustement ensuite ;
avant/après), WhatsApp (résilience, zéro tutoriel, travail jamais perdu),
Material Design (cibles 48 dp+, CTA en zone du pouce, feedback < 400 ms),
YouTube (saisir les infos PENDANT le traitement).
**Lois appliquées** : Jakob, Hick, Fitts, Doherty, gradient d'objectif, pic-et-fin.

---

## 2. Comment on passe sous les 30 secondes

Le parcours v1 (5 écrans, ~60 s) contenait deux gisements de temps. Le v2 les exploite :

### Optimisation 1 — L'accueil EST l'écran d'import (fusion E1+E2)

L'app s'ouvre directement sur « Montrez-moi votre produit » avec le bouton caméra.
La promesse (mini-carrousel avant/après) coexiste sur le même écran au lieu
d'occuper un écran entier. **Gain : 1 écran, 1 tap, ~4 s.**
*Pattern : les apps « camera-first » (WhatsApp statut, Instagram) — quand l'action
principale est évidente, on la met dans la main immédiatement.*

### Optimisation 2 — L'attente devient la saisie (fusion E3+E4)

Pendant que l'analyse tourne (détourage + IA, 5–10 s), le commerçant **tape son
prix sur le même écran** : moitié haute = le détourage en direct (le moment
magique), moitié basse = le champ prix, clavier numérique déjà ouvert.
Quand il a fini de taper, l'analyse est finie aussi. **Gain : ~8–10 s d'attente
pure transformées en temps utile. Temps d'attente perçu : zéro.**
*Pattern : YouTube fait saisir titre et description PENDANT l'upload de la vidéo.
L'attente active est perçue comme 2× plus courte que l'attente passive.*

### Chronométrage v2

| Étape | Écran | Temps |
|---|---|---|
| Ouvrir l'app, taper « Prendre une photo » | A1 | ~3 s |
| Photo (appareil natif) + « C'est bon » | A1 | ~10 s |
| Taper le prix pendant l'analyse | A2 | ~8 s (analyse en parallèle) |
| « Créer mon affiche » → affiche → « Partager » | A2 → A3 | ~5 s |
| **Total (dès la 2ᵉ affiche)** | | **~26 s** ✅ |

**Honnêteté sur la première affiche** : elle demande en plus le numéro WhatsApp
(une seule fois dans la vie de l'app, mémorisé ensuite) → ~35–40 s la toute
première fois, **< 30 s toutes les fois suivantes**. C'est la bonne mesure :
un commerçant crée des affiches chaque semaine, pas une seule fois.

---

## 3. Le parcours v2

```
        ┌───────────────────────────────┐
        │ A1 — STUDIO                   │
        │ Promesse + « Prendre une      │◄────────────────┐
        │ photo » / « Ma galerie »      │                 │
        └───────────────┬───────────────┘                 │
            photo ✓     │        vidéo                    │
                        │           │                     │
                        │  ┌────────▼─────────┐           │
                        │  │ A1b — CHOIX IMAGE│           │
                        │  │ (défiler, figer) │           │
                        │  └────────┬─────────┘           │
        ┌───────────────▼───────────────┐                 │
        │ A2 — ANALYSE + PRIX           │   photo à       │
        │ Haut : détourage en direct    │   reprendre     │
        │ Bas : prix (+ n° la 1ʳᵉ fois) ├─────────────────┘
        └───────────────┬───────────────┘
                        │ « Créer mon affiche »
        ┌───────────────▼───────────────┐
        │ A3 — AFFICHE FINALE           │
        │ Partager / Enregistrer        │──► « Nouvelle affiche » → A1
        └───────────────────────────────┘
```

**3 écrans sur le chemin nominal** (A1b seulement si vidéo). 4 taps + la saisie du prix.

---

## 4. Écran par écran

> Convention : **Objectif · Layout · Composants · États · Interactions · Justifications**.
> Les textes entre guillemets sont les libellés définitifs, à implémenter tels quels.

---

### A1 — Studio (accueil + import fusionnés)

**Objectif** : promesse comprise ET photo lancée en moins de 5 secondes.

**Layout** (haut → bas) :
1. Bandeau : logo « PubMinute » + promesse **« Votre affiche pro en 30 secondes »** (15 %)
2. Mini-carrousel avant/après : 3 paires photo banale → affiche premium, produits locaux (téléphone, pagne, plat), défilement auto 3 s (30 %)
3. Titre : **« Montrez-moi votre produit »** (18 px)
4. **« 📷 Prendre une photo »** — CTA orange, 56 dp, pleine largeur
5. **« 🖼️ Choisir dans ma galerie »** — bouton secondaire, contour bleu (photos ET vidéos)
6. Bandeau conseils (icônes) : ☀️ **« Bonne lumière »** · 📦 **« Produit seul »** · 🧱 **« Fond simple »**

**Composants** : `BandeauPromesse`, `CarrouselAvantApres`, `CarteBoutonCamera`, `CarteBoutonGalerie`, `BandeauConseils`, `ApercuValidation`.

**États** :
- *Nominal* : tout est local, aucun chargement possible.
- *Aperçu (après prise/choix)* : photo plein écran + **« ✓ C'est bon »** (orange) / **« ↻ Reprendre »** (contour).
- *Photo trop petite/floue (contrôle local)* : **« Photo trop petite. Rapprochez-vous du produit. »** + « ↻ Reprendre » seul.
- *Permission caméra refusée* : **« PubMinute a besoin de l'appareil photo. Autorisez-le dans les réglages. »** + **« Ouvrir les réglages »** ; la galerie reste disponible.
- *Brouillon en attente (app fermée en cours de route)* : bandeau en haut : **« Reprendre mon affiche en cours ? »** — « Oui » / « Non, recommencer ».

**Interactions** :
- Tap caméra → appareil photo natif (pas de viseur maison : celui du téléphone est connu et fiable).
- « C'est bon » → A2 immédiatement. La photo est compressée localement (max 1280 px) avant tout traitement.
- Vidéo choisie → A1b.

**Justifications** :
- Fusion accueil/import : loi de Hick radicale — le seul chemin est le bon ; gain ~4 s.
- Carrousel avant/après : pattern Canva, la preuve avant l'effort ; produits locaux pour que le commerçant se reconnaisse.
- Conseils visibles mais jamais bloquants : on éduque sans faire échouer (Google Photos).
- Compression locale : ~3,5 Mo de data économisés par affiche, analyse ~3× plus rapide.

---

### A1b — Choix de l'image (uniquement si vidéo)

**Objectif** : extraire de la vidéo LA vue qui met le produit en valeur.

**Layout** : titre **« Choisissez la plus belle image »** ; vidéo (70 %) en lecture
muette en boucle ; grande barre de défilement (poignée 32 dp) ; CTA **« 📸 Prendre cette image »**.

**États** :
- *Vidéo trop longue (> 60 s)* : **« Vidéo trop longue. Choisissez une vidéo de moins d'1 minute. »** + retour galerie.

**Interactions** : glisser → l'image se fige en direct ; tap CTA → l'image extraite suit le chemin photo normal → A2.

**Justifications** : le défilement vidéo est un geste connu (WhatsApp, TikTok) ;
le choix humain bat l'IA ici — le commerçant sait quelle vue vend le mieux, c'est
gratuit et instantané (décision validée).

---

### A2 — Analyse + Prix (le cœur du gain de temps)

**Objectif** : faire travailler l'IA et le commerçant EN MÊME TEMPS. Zéro attente perçue.

**Layout** :
1. **Moitié haute — le moment magique** : la photo, l'arrière-plan qui s'efface
   progressivement (rendu réel du détourage), et les étapes qui s'égrènent :
   - **« ✂️ Je découpe votre produit… »** → ✓
   - **« 👀 Je regarde ce que vous vendez… »** → ✓
   - **« ✍️ J'écris votre publicité… »** → ✓
2. **Moitié basse — la saisie** (active immédiatement, clavier numérique déjà ouvert) :
   - **« Prix »** — focus auto, suffixe FCFA, formatage auto (25000 → « 25 000 FCFA »)
   - **« Votre numéro WhatsApp »** — *première utilisation seulement* (préfixe +237 modifiable) ; mémorisé ensuite
   - **« Nom du produit »** — apparaît pré-rempli ✓ quand l'IA répond ; modifiable d'un tap
3. CTA : **« Créer mon affiche 🚀 »**

**États du CTA (règle centrale de l'écran)** :
- Prix saisi + analyse terminée → CTA orange actif.
- Prix saisi mais analyse en cours → CTA grisé animé : **« ✍️ Je termine votre publicité… »** (cas rare : l'analyse est plus rapide que la saisie).
- Analyse finie mais prix vide → CTA actif ; s'il est tapé sans prix : bordure orange sur le champ + **« Il manque le prix »** (jamais d'alerte bloquante).

**Autres états** :
- *Lenteur (> 15 s)* : ligne rassurante : **« Presque fini… votre connexion est un peu lente. »**
- *Produit non reconnu* : retour A1 (aperçu conservé) avec bandeau : **« Je n'ai pas bien vu votre produit 🙈 Reprenez la photo avec plus de lumière. »** Le prix déjà saisi est conservé.
- *Pas de réseau / échec API* : **« Pas de connexion. Vérifiez votre réseau. »** + **« Réessayer »** — relance UNIQUEMENT l'appel IA ; le détourage déjà fait et le prix saisi sont conservés.
- *Dès la 2ᵉ affiche* : seul le champ Prix est affiché (téléphone mémorisé) ; lien discret **« Modifier mes infos »** replié.

**Interactions** : saisie du prix pendant l'analyse ; tap CTA → A3 instantanément
(rendu du template < 1 s, aucun écran d'attente).

**Justifications** :
- Attente active : pattern YouTube (métadonnées pendant l'upload) — le temps d'attente IA est exactement le temps de taper un prix ; perçu : zéro attente.
- Étapes nommées à la première personne : pattern ChatGPT — l'attente racontée construit la confiance dans le résultat.
- Détourage réel comme animation : on MONTRE le travail au lieu de le cacher — effet waouh différenciant, coût nul.
- Un seul champ obligatoire (le prix) : chaque champ obligatoire en plus fait chuter la complétion ; le prix est non-négociable car c'est lui qui vend.
- « Votre numéro WhatsApp » (pas « téléphone ») : le mot de la cible, le canal réel de la transaction.
- Reprises découplées (IA seule re-tentée) : sur réseau instable, chaque seconde de travail accompli est sacrée (résilience WhatsApp).

---

### A3 — Affiche finale

**Objectif** : la fierté, puis l'affiche sur WhatsApp en 2 taps. C'est la FIN du
parcours (règle du pic et de la fin) : elle doit être impeccable.

**Layout** :
1. L'affiche plein écran (85 %), micro-animation d'apparition (300 ms, échelle 0,95 → 1) + vibration brève — le « ta-da »
2. Barre d'actions ancrée en bas :
   - **« 📲 Partager »** — orange (action n°1)
   - **« ⬇️ Enregistrer »** — bleu contour
3. Liens discrets : **« ✏️ Modifier »** · **« ➕ Nouvelle affiche »**

**Composants** : `AfficheRendue`, `BarreActions`, `LienModifier`, `LienNouvelleAffiche`.

**États** :
- *Enregistrement réussi* : toast vert **« ✓ Enregistrée dans votre galerie »**.
- *Partage* : menu de partage natif Android (WhatsApp toujours en tête).
- *Appui long sur l'affiche* : montre la photo d'origine tant que le doigt est posé (avant/après Google Photos) — le meilleur vendeur de la valeur de PubMinute.

**Interactions** :
- « Partager » → menu natif → WhatsApp : 2 taps au total.
- « Modifier » → A2 (valeurs conservées) → retour instantané.
- « Nouvelle affiche » → A1 (le commerçant connaît déjà la promesse : on ne la lui re-vend pas).

**Justifications** :
- Partager avant Enregistrer (ordre + couleur) : décision Growth validée — l'affiche qui part sur WhatsApp vend aujourd'hui ET fait connaître PubMinute auprès d'autres commerçants.
- Menu natif : zéro développement par réseau social, geste quotidien de la cible (loi de Jakob).

---

## 5. États transverses (toute l'app)

| Situation | Comportement | Texte |
|---|---|---|
| Hors ligne à l'ouverture | A1 fonctionne (tout est local) ; on ne prévient qu'au moment de l'analyse | **« Pas de connexion. Votre photo est prête, réessayez dès que le réseau revient. »** |
| Coupure pendant l'analyse | Travail local + saisie conservés | **« Réessayer »** |
| App fermée par accident | Le brouillon (photo, prix, infos) survit ; reprise proposée sur A1 | **« Reprendre mon affiche en cours ? »** |
| Erreur inattendue | Jamais de code d'erreur, toujours une issue en un bouton | **« Quelque chose s'est mal passé. Réessayons ! »** |

**Règle d'or (WhatsApp)** : le travail de l'utilisateur est sacré — une photo
prise, un prix saisi ne se perdent JAMAIS.

---

## 6. Mini design system

| Élément | Spécification |
|---|---|
| Couleurs | Fond blanc ; bleu profond `#1B4FD8` (marque, textes forts) ; **orange `#FF6B2C` réservé au seul CTA de l'écran** ; vert `#1FA855` (succès) |
| Typographie | Police système Android (zéro téléchargement) ; corps ≥ 18 px, boutons 20 px, titres 24 px |
| Boutons | CTA pleine largeur, 56 dp, coins 16 px, icône + texte, ancré en bas (zone du pouce) |
| Ton de voix | L'app parle à la première personne (« Je découpe votre produit »), vouvoiement, ≤ 8 mots, zéro jargon |
| Feedback | Toute action → réponse < 400 ms (état pressé + vibration 10 ms) ; toute attente > 1 s → état nommé visible |

---

## 7. Données et état

Aucune base de données dans le MVP.

```
AfficheDraft {            // mémoire de session, survit à la fermeture (persistance locale)
  photoOriginale          // A1
  photoDetouree           // A2 (détourage)
  produit, accroche       // A2 (IA)
  prix                    // A2 (saisie)
  telephone, boutique     // A2, 1ʳᵉ fois seulement
}

MemoireAppareil {         // localStorage, jamais envoyé à un serveur
  telephone, boutique
  compteurs : affichesCreees, affichesPartagees, tempsParcours[]
}
```

---

## 8. Correspondance écrans ↔ modules techniques (STACK.md)

| Écran | Modules |
|---|---|
| A1 / A1b | `upload/` |
| A2 | `background/` + `detection/` en parallèle |
| A3 | `poster/` (template + export PNG + partage) |

**Ordre de développement (validé)** : 1) template d'affiche (`poster/`) →
2) A1/A1b (`upload/`) → 3) A2 (`background/` + `detection/`) → 4) A3 (assemblage) →
5) finitions transverses (brouillon, compteurs).

---

## 9. Mesurer que l'UX fonctionne (dès le MVP, en local, anonyme)

1. **Taux de complétion** A1 → A3. Cible : > 70 %.
2. **Temps médian de création** (2ᵉ affiche et +). Cible : **< 30 s**.
3. **Taux de partage** (partagées / créées) — le carburant de la croissance organique.

Le point d'abandon le plus fréquent désignera l'écran à retravailler. Les faits, pas les opinions.

---

## 10. Ce qui change par rapport au Blueprint v1 (à valider)

1. **Fusion accueil + import** (A1) : un écran et un tap de moins.
2. **Fusion analyse + saisie du prix** (A2) : l'attente IA devient le temps de saisie — c'est LA clé des 30 secondes.
3. **Parcours nominal : 3 écrans, 4 taps + prix.**
4. **Engagement chiffré honnête** : < 30 s dès la 2ᵉ affiche ; ~35–40 s la toute première (saisie unique du numéro WhatsApp).

Tout le reste (textes, états, design system, décisions UX v1 : ton « je »,
Partager en premier, +237, brouillon, compression 1280 px, 3 indicateurs) est
conservé tel que validé.
