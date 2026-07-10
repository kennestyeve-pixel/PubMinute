# TEMPLATE D'AFFICHE PUBMINUTE — SPÉCIFICATION FINALE (v3)

*Version finale après trois itérations : v1 (fondations esthétiques), v2 (persuasion/AIDA),
v3 (audit de suppression par le Creative Strategist). Ce document est LA référence
d'implémentation du module `poster/`. Aucun code tant que le CEO n'a pas validé.*

---

## 1. Méthode de l'audit final

Deux questions posées à CHAQUE élément :

1. **Le test de suppression** : si on retire cet élément, l'affiche vend-elle moins ?
   Si la réponse est non → l'élément meurt. La beauté ne sauve personne.
2. **Le coût de friction** : si un ajout exige une saisie de plus du commerçant,
   son gain de conversion par affiche doit dépasser la perte de complétion du
   parcours (chaque champ obligatoire fait chuter le taux de complétion). Un
   élément qui vend +2 % mais fait abandonner 10 % des créateurs d'affiches est
   **net-négatif** pour les ventes totales.

Un principe cadre, issu du comportement réel WhatsApp : **tout ce qui est
nécessaire à l'achat doit vivre DANS l'image.** Quand une affiche est transférée
de groupe en groupe (le mode de diffusion n°1), la légende texte disparaît —
seule l'image voyage. Produit, prix, numéro, vendeur : dans les pixels, toujours.

---

## 2. L'audit, élément par élément

| Élément | Rôle psychologique | Verdict |
|---|---|---|
| **Produit détouré (≥ 55 %)** | L'Attention. L'image est traitée avant tout texte (supériorité de l'image) ; un produit net sur fond uni = compréhension en < 100 ms. | ✅ **GARDÉ** — c'est l'affiche. |
| **Halo lumineux** | Sépare le produit du fond (surtout produits sombres), masque les défauts de détourage, « met en vitrine ». Test de suppression : sans lui, un sac noir disparaît dans le bleu nuit et un détourage imparfait ruine le premium. | ✅ **GARDÉ** — fonctionnel, pas décoratif. Toujours présent (la constance rend les affiches PubMinute reconnaissables de loin — actif de marque pour le commerçant ET pour nous). |
| **Accroche-bénéfice (6 mots)** | L'Intérêt. Répond à « qu'est-ce que j'y gagne ? ». Test de suppression : sans elle, l'affiche est une fiche produit — correcte mais froide ; l'accroche est ce qui différencie une *publicité* d'un *catalogue*. | ✅ **GARDÉ** — avec les règles v2 (clichés bannis, banque de secours). |
| **Prix géant + ancrage (prix barré, fanion –XX %)** | Le Désir. Le prix affiché = confiance (vs « prix en inbox ») ; l'ancrage transforme un chiffre en affaire (Kahneman/Tversky). | ✅ **GARDÉ** — l'élément n°1 de conversion. Ancien prix : champ facultatif, garde-fous d'honnêteté (§5 v2). |
| **Badge orange incliné –8°** | Effet von Restorff : l'élément unique et incliné est vu et mémorisé en premier. Une seule tache orange par affiche = l'œil la trouve toujours. | ✅ **GARDÉ**. |
| **Nom du produit** | Lève l'ambiguïté quand la photo ne suffit pas (modèle exact d'un téléphone, taille, contenance). Test de suppression : pour un téléphone, le modèle EST l'info d'achat. | ✅ **GARDÉ** — rang 4, jamais en concurrence avec l'accroche. |
| **Bandeau d'action (« ● Disponible — Commandez sur WhatsApp » + numéro + signature)** | L'Action. Nomme le geste exact, lève l'objection « déjà vendu », identifie le vendeur (anti-arnaque). Le numéro en rang 3 : c'est l'objet du geste réel (capture d'écran). | ✅ **GARDÉ** (v2). Raffinement v3 : le champ boutique devient « **Boutique — Ville** » (placeholder guidé, zéro champ en plus) — la ville est un critère d'achat majeur (remise en main propre, livraison). |
| **Couleurs (bleu nuit / orange / vert + blanc)** | Confiance / désir / action. Discipline 3 + blanc = premium et lisibilité vignette. | ✅ **GARDÉ**. |
| **Typographie (Anton + Manrope)** | Autorité et énergie (condensée capitale) + lisibilité petites tailles. 2 polices max. | ✅ **GARDÉ**. |
| **Espace vide** | Élément actif : la respiration EST le signal premium (fluence de traitement : ce qui est facile à lire paraît plus fiable et de plus grande valeur). Dans un fil saturé de flyers denses, le vide est notre différence. | ✅ **GARDÉ** — protégé par des marges minimales incompressibles (8 %). |
| **Filigrane « PubMinute »** | ⚠️ **L'AUDIT LE PLUS DUR.** C'est le SEUL élément qui sert PubMinute et non la vente du commerçant. Test de suppression : l'affiche vend exactement pareil sans lui. | 🔶 **GARDÉ SOUS CONDITIONS** (décision CEO requise, voir §4). |
| Éléments envisagés puis **refusés** : compte à rebours, « stock limité » inventé, étoiles promo, QR code, icônes multi-réseaux, note/avis clients | Fausse urgence = confiance détruite ; preuve sociale infalsifiable indisponible au MVP ; QR = Phase 3 (roadmap) ; chaque ajout dilue la hiérarchie. | ❌ **MORTS** au test de suppression ou d'honnêteté. |

---

## 3. Ce que la v3 cherche à ajouter — et la conclusion de l'audit

J'ai cherché l'élément manquant qui ferait vendre plus. Candidats étudiés :
livraison (« Livraison possible ») — exige une donnée qu'on n'a pas, un champ de
plus, net-négatif ; garantie / « satisfait ou remboursé » — invérifiable,
dangereux ; deuxième vue du produit — dilue le message unique ; prix « à partir
de » — affaiblit l'ancrage ; badge « NOUVEAU » — un champ ou une supposition.

**Conclusion assumée : rien à ajouter.** Chaque candidat coûte plus de friction
ou de crédibilité qu'il ne rapporte. La v3 n'ajoute pas d'élément : elle durcit
les règles de ceux qui restent. Sur une affiche qui a 0,8 s pour exister, la
densité est l'ennemie de la vente — **le dernier avantage compétitif, c'est la retenue.**

---

## 4. Les 3 changements v3

### 4.1 — Le filigrane, rétrogradé et encadré (décision CEO requise)

Verdict de l'audit : il ne fait pas vendre le commerçant, mais c'est notre unique
canal d'acquisition à coût zéro (précédent célèbre : « Sent from my iPhone »,
signature Hotmail — la croissance portée par l'usage). Proposition :

- **Position** : coin bas-droit de la zone héros, au-dessus du bandeau.
- **Règle d'invisibilité** : opacité ≤ 12 % — il doit être **invisible au regard
  vignette (150 px)** et discret en plein écran. Il ne participe JAMAIS à la
  hiérarchie visuelle (aucun test des regards ne doit le mentionner).
- **Alternative si le CEO préfère la pureté totale** : suppression — assumée,
  au prix du canal d'acquisition organique.

### 4.2 — La règle des « survivants de vignette » (codifiée, testable)

À 150 px de large, exactement **trois choses** doivent rester lisibles/identifiables,
dans cet ordre : **1. le produit, 2. la tache orange (prix), 3. le numéro.**
Tout le reste a le droit de disparaître à cette taille. Cette règle devient un
critère d'acceptation automatique de l'implémentation (test au rendu).

### 4.3 — Signature guidée « Boutique — Ville »

Le champ boutique existant reçoit le placeholder « Nom de la boutique — Ville »
(ex. « Chez Styve — Douala »). Zéro champ ajouté, zéro friction ; la ville
répond à la 2ᵉ question de tout acheteur WhatsApp (« il est où ? »).

---

## 5. SPÉCIFICATION FINALE RÉCAPITULATIVE (référence d'implémentation)

**Format** : 1080 × 1350 px (4:5), PNG. Marges internes minimales : 8 %.

**Structure (AIDA)** :
- Zone 1 (18 %) — Accroche : Anton capitales 88 px, blanc, 6 mots max, règles de
  copywriting v2 (clichés bannis, banque de secours par catégorie).
- Zone 2 (64 %) — Héros : produit détouré ≥ 55 % de la surface, centré sur halo
  `#1D3D8F` (forme adaptée au produit, éclairci d'un cran si produit sombre) ;
  badge prix orange `#FF6B2C` incliné –8° posé sur le coin bas-droit du produit :
  prix Anton 104 px + « FCFA » ; si ancien prix saisi : prix barré Manrope 44 px
  blanc 60 % au-dessus + fanion blanc/bleu nuit « –XX % » Anton 40 px (auto,
  arrondi ; ignoré si ≤ 0 ; plafonné si > 70 %) ; nom du produit Manrope Bold
  48 px sous le héros (2 lignes max, réduction auto) ; filigrane « PubMinute »
  opacité ≤ 12 % coin bas-droit (si conservé).
- Zone 3 (18 %) — Action : bandeau blanc ; ligne 1 : ● vert `#1FA855` +
  « Disponible — Commandez sur WhatsApp » Manrope Bold 40 px bleu nuit ;
  ligne 2 : numéro Manrope Bold 52 px (formaté par groupes) ;
  ligne 3 : « Boutique — Ville » Manrope 32 px gris foncé.

**Couleurs** : bleu nuit `#0F2456` (fond), orange `#FF6B2C` (badge prix uniquement),
vert `#1FA855` (pastille), blanc. Rien d'autre, jamais.

**Hiérarchie (rangs)** : 1 prix · 2 accroche · 3 numéro · 4 nom produit ·
5 prix barré · 6 CTA · 7 signature.

**Adaptabilité** : mise à l'échelle produit avec 8 % de marge ; halo adaptatif ;
nom 2 lignes max puis réduction puis troncature ; pastille prix extensible
(chiffres jamais < 104 px) ; « PRIX EN MP » si prix masqué (déconseillé) ;
numéro formaté ; accroche de secours si règles IA violées.

**Critères d'acceptation (l'implémentation devra tous les passer)** :
1. Regard vignette 150 px : les 3 survivants (produit, orange, numéro).
2. Regard 1 s : quoi / combien / c'est une affaire / où.
3. Regard fierté : digne d'une vitrine.
4. Regard acheteur : le geste d'achat est évident (« écrire à ce numéro sur WhatsApp »).
5. Testé sur 5 produits types : téléphone, vêtement/pagne, plat, chaussures, parfum.

---

## 6. CONTRAINTE PRODUIT VALIDÉE — trois catégories prioritaires

**Décision CEO** : le MVP est optimisé en priorité pour **l'électronique, la
parfumerie/cosmétique et la quincaillerie**. Aucune autre catégorie n'est
prioritaire. Le template reste UNIQUE ; l'adaptation se fait par le contenu :
l'IA détecte la catégorie (`electronique | parfumerie_cosmetique | quincaillerie | autre`)
et adapte l'accroche, le « détail qui vend » et ses suggestions.

| Catégorie | Ce qui fait vendre (psychologie de l'acheteur) | Ton de l'accroche | Exemples d'accroches | « Détail qui vend » (extrait par l'IA, affiché avec le nom) |
|---|---|---|---|---|
| **Électronique** | La précision du modèle (peur de la contrefaçon et de l'arnaque), les caractéristiques chiffrées | Factuel, performance/prix | « GRAND ÉCRAN. PETIT PRIX. » · « LA PUISSANCE, SANS SE RUINER. » · « DOUBLE SIM. ZÉRO COMPROMIS. » | Marque + modèle exacts ; UNE caractéristique clé : « 128 Go », « 6,7 pouces », « 5000 mAh » |
| **Parfumerie / cosmétique** | L'émotion, l'identité, la séduction — on n'achète pas un liquide, on achète un effet sur les autres | Sensoriel, émotionnel | « ON SE RETOURNERA SUR VOUS. » · « VOTRE SIGNATURE INVISIBLE. » · « LA PEAU QUE VOUS MÉRITEZ. » | Contenance (« 100 ml ») ; gamme (« Eau de Parfum ») |
| **Quincaillerie** | La robustesse, la durée, l'usage — l'acheteur est souvent un artisan qui perd de l'argent quand l'outil casse | Pragmatique, fiabilité | « FAIT POUR DURER. » · « L'OUTIL QUI NE VOUS LÂCHE PAS. » · « DU SOLIDE, AU BON PRIX. » | Caractéristique technique : « 750 W », « inox », « 32 mm » |
| Autre (non prioritaire) | — | Règles génériques v2 | Banque générique | Aucun |

**Règles d'implémentation :**
- Le « détail qui vend » s'affiche à la suite du nom du produit, séparé par « · »
  (ex. « Samsung Galaxy A15 · 128 Go ») — il hérite des règles du nom (2 lignes max, réduction auto).
- Chaque catégorie possède sa banque d'accroches de secours (≥ 5) utilisée si
  l'IA viole les règles de copywriting (§4 v2).
- Le prompt du module `detection/` contient des exemples dédiés aux 3 catégories ;
  « autre » reçoit le traitement générique (le template universel garantit qu'aucun
  produit n'échoue, mais l'effort de qualité IA se concentre sur les 3 priorités).
- Les 5 produits types des critères d'acceptation (§5) deviennent : **téléphone,
  écouteurs (électronique), parfum (parfumerie), perceuse, marteau (quincaillerie)**.

---

## 7. Décisions v3 soumises à validation du CEO

1. **Aucun élément ajouté** — conclusion d'audit assumée : la retenue est le
   dernier avantage compétitif ; tous les candidats étudiés sont net-négatifs.
2. **Filigrane** : le garder sous la règle d'invisibilité (≤ 12 %, invisible en
   vignette) — OU le supprimer. Votre arbitrage : croissance organique vs pureté.
3. **Règle des survivants de vignette** comme critère d'acceptation automatique.
4. **Placeholder « Boutique — Ville »** (zéro champ ajouté).
5. **La spécification §5 comme contrat d'implémentation** du module `poster/` —
   le développement commence dès votre validation, démonstration sur les 5
   produits types à l'appui.
