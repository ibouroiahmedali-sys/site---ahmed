# TNTNANNAS Boutique — Guide de démarrage

Bienvenue ! Ce dossier contient votre boutique en ligne. Ce guide explique la
structure du projet et comment le modifier, même si vous débutez.

## 1. Structure des fichiers

```
boutique-tntnannas/
├── index.html            → Page d'accueil (hero, catégories, à propos, catalogue, contact)
├── panier.html            → Page panier (ajout/suppression, commande WhatsApp groupée)
├── paiement.html           → Page d'information sur les moyens de paiement
├── compte.html              → Espace client (profil, adresses, historique local — sans mot de passe)
├── dashboard.html            → Tableau de bord administrateur (protégé par identifiants)
├── css/
│   └── style.css              → L'apparence du site (couleurs, polices, mise en page)
├── js/
│   ├── script.js                → Produits, catalogue, catégories (page d'accueil)
│   ├── cart.js                    → Panier, livraison, numéro WhatsApp et email centralisés
│   ├── panier.js                    → Affichage de la page panier
│   ├── order-modal.js                 → Fenêtre de commande rapide par produit
│   ├── admin.js                         → Tableau de bord (identifiants, produits, réglages)
│   ├── compte.js                          → Espace client (profil, adresses, historique)
│   └── menu.js                              → Menu mobile, année du footer, liens communs
├── images/                                    → Logo, photo, illustrations produits, vos futures photos
└── README.md                                    → Ce guide
```

**Règle simple à retenir :**
- Le **texte et la structure** → dans les fichiers `.html`
- **Les couleurs et le style** → dans `css/style.css`
- **Les produits et les interactions** → dans les fichiers `.js`

## 2. Comment ouvrir le site

Double-cliquez simplement sur `index.html` : il s'ouvrira dans votre navigateur.
Naviguez ensuite avec le menu (Accueil, Produits, Catégories, À propos, Contact, Panier).

Pour voir vos modifications, enregistrez le fichier modifié puis rechargez la page
dans le navigateur (F5).

## 3. Ce qui est fonctionnel aujourd'hui — et ce qui ne l'est pas encore

| Fonctionnalité | État |
|---|---|
| Catalogue, filtres, catégories, cartes cliquables | ✅ Fonctionnel |
| Bouton WhatsApp (par produit et global) | ✅ Fonctionnel |
| Panier (ajout, quantité, suppression) | ✅ Fonctionnel — stocké dans le navigateur, pas de serveur |
| Sélecteur de pays (Madagascar / Comores / Mayotte) + frais de livraison | ✅ Fonctionnel — configurable dans `js/cart.js` |
| Mode de réception aux Comores (domicile / retrait au port) | ✅ Fonctionnel |
| Commande groupée envoyée sur WhatsApp | ✅ Fonctionnel |
| Page Paiement | ℹ️ Informative uniquement — aucun paiement n'est traité en ligne |
| **Tableau de bord admin** (produits, catégories, réglages) | ✅ Fonctionnel, protégé par identifiants — **limite importante, voir section 8** |
| **Espace client** (`compte.html`) | ✅ Fonctionnel — **PAS un compte avec mot de passe**, juste des infos mémorisées sur l'appareil — voir section 9 |
| Stock produit | ✅ Facultatif, affichage seulement (pas de décompte automatique réel) |

Le panier et l'espace client utilisent le stockage du navigateur (`localStorage`) :
ça fonctionne sans serveur, mais c'est propre à chaque appareil/navigateur (pas de
synchronisation entre le téléphone et l'ordinateur d'un même client, par exemple).

## 4. Les modifications à faire en premier

### a) Le nom de la boutique
Le nom `TNTNANNAS` apparaît dans `index.html`, `panier.html`, `paiement.html`
et `dashboard.html` (logo + titres de page). Un simple rechercher-remplacer
dans votre éditeur de texte fonctionne bien sur tous les fichiers à la fois.

### b) Votre numéro WhatsApp
Il est défini à un **seul endroit** dans tout le projet : tout en haut de
`js/cart.js` (constante `WHATSAPP_NUMBER`). Comme ce fichier est chargé sur
les 4 pages du site, changer cette ligne met à jour automatiquement :
- les boutons "Commander sur WhatsApp" de chaque produit,
- le bouton "Commander tout le panier sur WhatsApp",
- le bouton de contact,
- le bouton flottant présent sur chaque page.

Format obligatoire : indicatif international, uniquement des chiffres,
**sans le signe "+" ni espaces** (exemple Madagascar : `261340330053`). Le
site utilise le format universel `https://wa.me/<numéro>`, recommandé par
WhatsApp : il ouvre WhatsApp Desktop s'il est installé sur l'ordinateur,
sinon WhatsApp Web dans le navigateur ; sur téléphone, il ouvre directement
l'application si elle est installée.

⚠️ Si un bouton propose malgré tout de "télécharger WhatsApp" au clic, ce
n'est pas un problème de code : ce message vient de la page d'atterrissage
de WhatsApp lui-même, et apparaît le plus souvent quand le numéro n'est pas
(ou plus) associé à un compte WhatsApp actif. Vérifiez dans ce cas que le
numéro dans `WHATSAPP_NUMBER` correspond bien à un compte WhatsApp valide.

### c) Vos vrais produits
Dans `js/script.js`, modifiez le tableau `products`. Chaque produit ressemble à :
```js
{
  id: 1,
  name: "Nom du produit",
  category: "Catégorie",
  price: "45 000 Ar",
  description: "Une courte description.",
  image: "images/mon-produit.jpg"
}
```
- La section **Catégories** de la page d'accueil se met à jour automatiquement
  (icône, nom, nombre d'articles) à partir de ce tableau.
- Pour ajouter une **nouvelle catégorie**, ajoutez aussi son icône dans l'objet
  `categoryIcons` en haut de `js/script.js` (sinon une icône 🛍️ par défaut sera utilisée).
- **Carte cliquable** : toute la carte produit (image, titre, description)
  ajoute le produit au panier au clic — pas seulement le bouton "Ajouter au
  panier". Les boutons eux-mêmes gardent leur propre action (le bouton
  WhatsApp ouvre la commande rapide, pas le panier).

### d) Vos vraies photos
Placez vos images dans `images/`, puis remplacez `image: "..."` par le bon chemin,
par exemple `image: "images/sac-toile.jpg"`. Les illustrations SVG fournies
peuvent rester comme secours pour les produits sans photo.

### d bis) Le logo et la photo du fondateur
- **Logo** : `images/logo.png`, affiché dans l'en-tête des 4 pages
  (`.logo-img` dans `css/style.css` — hauteur 52px sur ordinateur, 40px sur
  mobile). Fond blanc retiré automatiquement pour bien s'intégrer sur le
  fond ivoire du site. Pour le changer, remplacez simplement ce fichier par
  votre nouveau logo (idéalement carré, fond transparent, ≥ 400px de large).
- **Photo** : `images/fondateur.jpg`, affichée à deux endroits :
  1. Dans l'**en-tête**, à côté du logo (petit cercle doré, `.header-avatar`
     dans `css/style.css`) sur les 4 pages.
  2. Dans la section **"À propos"** de `index.html` (`.about-photo`), avec
     la légende "Fondateur de TNTNANNAS Boutique" — modifiable directement
     dans `index.html`, `<span class="about-photo-caption">`.
  Pour changer la photo partout à la fois, remplacez simplement le fichier
  `images/fondateur.jpg`.

### e) Vos coordonnées de contact
Dans `index.html`, section `<!-- CONTACT -->` : téléphone, email, adresse, horaires.

Le **pied de page** (présent sur les 4 pages) reprend aussi téléphone,
WhatsApp, email et adresse — pensez à les mettre à jour aux mêmes endroits
si vous les changez (voir point 6 plus bas).

Les icônes **Facebook, Instagram et TikTok** du footer pointent pour l'instant
vers `href="#"` (espace réservé). Dès que vous avez vos pages, remplacez
chaque `#` par la bonne URL — cherchez `footer-social-link` dans les 4
fichiers `.html`.

### f) Les pays/villes de livraison, les quartiers et les frais
Le site sert actuellement **Madagascar**, l'**Union des Comores** et
**Mayotte** — trois destinations séparées, au même niveau. Tout est
centralisé dans `js/cart.js`, en haut du fichier, dans l'objet
`SHIPPING_CONFIG` :
```js
const SHIPPING_CONFIG = {
  MG: {
    label: "Madagascar",
    regionFieldLabel: "Ville",
    regions: ["Antananarivo", "Toamasina", "Mahajanga", "Fianarantsoa", "Antsirabe", "Autre ville"],
    neighborhoodFieldLabel: "Quartier",
    neighborhoods: {
      "Antananarivo": ["Analakely", "Antaninarenina", "Isotry", /* ... */]
    },
    baseFee: 5000
  },
  KM: {
    label: "Union des Comores",
    regionFieldLabel: "Ville",
    regions: ["Moroni", "Mitsamiouli", /* ... */, "Autre ville"],
    deliveryMethodFieldLabel: "Mode de réception",
    deliveryMethods: ["Livraison à domicile", "Retrait au port (chez nos livreurs)"],
    baseFee: 25000
  },
  YT: {
    label: "Mayotte",
    regionFieldLabel: "Ville",
    regions: ["Mamoudzou", "Koungou", /* ... */, "Autre ville"],
    baseFee: 30000
  }
};
```
- Pour **changer un frais de livraison**, modifiez `baseFee` (en Ariary).
- Pour **ajouter un pays**, copiez un bloc `MG: { ... }` avec un nouveau code
  (ex. `FR`), le reste du site (sélecteur, panier, message WhatsApp) s'adapte
  automatiquement.
- Pour **ajouter/retirer une ville**, modifiez la liste `regions` du pays concerné.
- Pour **ajouter le quartier à une autre ville** (ou à un autre pays), ajoutez
  une entrée `"NomDeLaVille": [...]` dans `neighborhoods`. Le champ "Quartier"
  n'apparaît dans le formulaire QUE pour les villes listées ici — c'est
  actuellement le cas uniquement pour Antananarivo.
- Pour **ajouter un choix de mode de réception** (comme "Livraison à
  domicile" / "Retrait au port" pour les Comores) à un autre pays, ajoutez
  `deliveryMethodFieldLabel` et `deliveryMethods: [...]` à son bloc dans
  `SHIPPING_CONFIG`. Le champ n'apparaît QUE pour les pays qui définissent
  ce tableau.
- Les frais sont indiqués en Ariary à titre de référence ; le montant exact
  dans la devise locale (Franc comorien aux Comores, Euro à Mayotte) est
  confirmé avec chaque client directement sur WhatsApp.

### g) Les badges "Nouveau" / "Promo" sur les produits
Dans `js/script.js`, ajoutez `badge: "Nouveau"` ou `badge: "Promo"` à un
produit du tableau `products` pour afficher une pastille sur sa carte.
Retirez la ligne pour qu'aucun badge ne s'affiche. Tout autre texte que
"Promo"/"Promotion" prend automatiquement le style "Nouveau".

### h) Les animations au défilement ("reveal")
Les sections et cartes qui apparaissent en douceur au défilement portent la
classe `reveal` dans le HTML (ou sont générées avec cette classe en JS,
comme les cartes produit et catégories). Pour qu'un nouvel élément profite
de cette animation, ajoutez-lui simplement `class="... reveal"`. Cette
fonctionnalité est gérée par `initScrollReveal()` dans `js/menu.js`, via
`IntersectionObserver` (natif du navigateur, aucune librairie, aucun impact
sur la vitesse de chargement). Si JavaScript ne s'exécute pas, le contenu
reste normalement visible (aucun risque de page vide).

## 5. Personnaliser les couleurs et les polices

Toutes les couleurs sont regroupées en haut de `css/style.css` (`:root`).
Changez ces codes couleur : tout le site s'adapte automatiquement.

Les polices sont volontairement **100 % locales** (aucune requête vers Google
Fonts ou un autre service externe) : le site fonctionne donc même hors ligne
ou dans un réseau restreint, et se charge plus vite. Elles sont définies dans
les mêmes variables `--font-display` et `--font-body`. Si vous voulez plus
tard les polices d'origine (Fraunces / Work Sans), il faudra télécharger
manuellement leurs fichiers `.woff2` (par exemple via google-webfonts-helper)
et les ajouter dans un dossier `fonts/`.

## 6. Important : le menu et le footer apparaissent dans chaque fichier

Comme le site n'utilise pas de serveur, l'en-tête (menu) et le pied de page
sont dupliqués dans chaque fichier `.html`. Si vous changez un lien du menu
ou du footer (ex. vos vrais liens Facebook/Instagram/TikTok), pensez à le
modifier dans les 4 fichiers : `index.html`, `panier.html`, `paiement.html`,
`dashboard.html`. C'est la limite d'un site 100% statique — une vraie
évolution future serait de passer par un outil qui gère un menu/footer
commun automatiquement.

## 7. Mettre le site en ligne

Une fois satisfait du résultat, hébergez le dossier complet
(`index.html`, `panier.html`, `paiement.html`, `dashboard.html`, `css/`, `js/`,
`images/`) sur un hébergeur gratuit comme Netlify, GitHub Pages ou Vercel —
glisser-déposer suffit.

## 8. Le Tableau de bord administrateur

`dashboard.html` est protégé par un nom d'utilisateur et un mot de passe.

### Identifiants actuels
- **Nom d'utilisateur :** `admin`
- **Mot de passe :** `TntnAnnas2026`

Les deux sont définis dans `js/admin.js`, tout en haut :
```js
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "TntnAnnas2026";
```
**Changez-les** pour ce que vous seul(e) connaissez.

### ⚠️ Ce que cette protection fait — et ne fait PAS
Cette vérification se fait **entièrement dans le navigateur**, pas sur un serveur.
Concrètement :
- Elle empêche un visiteur normal de tomber sur le tableau de bord par hasard,
  et bloque bien l'accès tant que les bons identifiants ne sont pas saisis.
- Elle NE PEUT PAS empêcher quelqu'un de technique de lire le mot de passe dans
  le code source du site (Ctrl+U dans un navigateur). Ce n'est pas un défaut de
  ce site en particulier : **aucun site 100% statique ne peut offrir une vraie
  sécurité de connexion** sans serveur. Ne considérez donc pas ce mot de passe
  comme suffisant pour protéger des informations réellement sensibles.

### Ce que le tableau de bord permet de faire
- **Ajouter un produit** (acheté par la boutique ou publié par un fournisseur, avec stock facultatif)
- **Modifier ou supprimer** un produit déjà publié
- **Changer les icônes de catégories**
- **Modifier les paramètres du site** : numéro WhatsApp, email, frais de
  livraison par destination
- Voir des **statistiques simples** (nombre de produits, catégories, etc.)

### Comment ça marche concrètement
1. Connectez-vous, remplissez le formulaire concerné (produit, catégorie ou
   paramètres).
2. Une zone **"Code à publier"** apparaît en bas de page, avec des
   instructions précises (quel bloc coller, dans quel fichier).
3. Copiez ce code, ouvrez le fichier indiqué (`js/script.js` ou `js/cart.js`),
   collez au bon endroit, enregistrez, puis republiez votre site.

### ⚠️ Ce que ce système NE fait PAS (et pourquoi)
Ce site est **100% statique** (aucun serveur, aucune base de données) :
- Rien n'est publié "en direct" pour vos clients : tout ce que vous préparez
  reste dans **votre navigateur** (localStorage) jusqu'à ce que vous colliez
  le code et republiiez le site.
- **Il n'existe aucune liste de commandes** à consulter ou dont changer le
  statut : les commandes partent directement sur votre WhatsApp, le site ne
  les enregistre nulle part et ne peut donc pas les afficher.
- **Le stock ne diminue jamais automatiquement** : le champ "stock" est
  purement informatif (affiché sur la fiche produit), rien ne le fait baisser
  quand une commande est passée, puisqu'aucune commande n'est "traitée" par
  le site.
- Un vrai système de publication en direct (formulaire → site à jour
  instantanément, vraies commandes enregistrées, stock qui se décrémente)
  demande un serveur et une base de données. C'est une évolution possible,
  dites-le-moi quand vous serez prêt à en discuter.

## 9. L'espace client (`compte.html`)

**Ce n'est pas un compte avec mot de passe.** Il n'y a volontairement aucune
création de compte, aucun mot de passe client : sur un site sans serveur, un
mot de passe client stocké dans le navigateur ne protégerait rien du tout, et
présenter ça comme "sécurisé" induirait vos clients en erreur. À la place,
`compte.html` mémorise simplement, **dans le navigateur du client** :
- son **nom et son téléphone** (pré-remplissage automatique des prochaines commandes),
- ses **adresses de livraison enregistrées** (plusieurs possibles, avec un libellé comme "Maison"/"Bureau"),
- un **historique des commandes envoyées par WhatsApp depuis cet appareil**
  (pratique pour le client, mais ce n'est pas un suivi de commande officiel —
  vous, en tant que boutique, ne voyez jamais cet historique).

Ces informations ne sont ni synchronisées entre appareils, ni visibles par
vous avant qu'un client ne vous envoie réellement une commande sur WhatsApp.

## 10. Catalogue, recherche et fiche produit (mise à jour majeure)

- **9 catégories officielles** (Cuisine, Mode Homme, Mode Femme, Chaussures,
  Maison, Électronique, Beauté, Accessoires, Enfants), définies dans
  `categoryIcons` en haut de `js/script.js`. Les catégories sans produit
  s'affichent quand même ("Bientôt disponible"), prêtes à recevoir vos
  futurs produits.
- **Recherche** (nom, catégorie, description, couleurs) + **filtres**
  (prix maximum, nouveautés, promotions), combinables avec les catégories.
- **Fiche produit détaillée** (bouton loupe sur chaque carte) : galerie
  multi-photos (ajoutez `images: ["photo1.jpg", "photo2.jpg"]` à un produit
  pour l'activer — sinon la seule `image` est utilisée), zoom au survol,
  couleurs/tailles, disponibilité, et 3 actions : Ajouter au panier, Acheter
  maintenant (ajoute au panier + va directement au panier), Commander sur
  WhatsApp (réutilise le formulaire complet quantité/variante/livraison).
- **3e badge** : "Meilleure vente" (en plus de "Nouveau" et "Promo").
- **Message WhatsApp produit** : commence maintenant par "Bonjour, je
  souhaite commander ce produit :" et inclut un lien direct vers la fiche
  du produit sur votre site.
- **Images optimisées** : `logo.png`, `fondateur.jpg` et l'arrière-plan du
  hero ont une version `.webp` (plus légère) servie automatiquement aux
  navigateurs compatibles, avec repli automatique vers l'original sinon.
  Pour vos futures photos produits, faites de même si possible (un fichier
  `.jpg`/`.png` + un `.webp` équivalent).

### ⚠️ Images non utilisées, à savoir
Vous avez envoyé 3 photos générées par IA (vêtements, baskets, sandales)
pour remplacer les visuels des produits d'exemple. Je n'ai utilisé qu'une
partie de la première image (vêtements, générique). **Les deux autres
(baskets, sandales) affichaient des logos de marques reconnaissables**
(Nike, Adidas, Jordan, Timberland, Lacoste, et des inscriptions de marques
de luxe) — les utiliser comme si c'était vos propres produits aurait fait
croire que vous vendez ces marques précises, un vrai risque de contrefaçon
pour votre boutique. Utilisez plutôt de vraies photos de vos produits, ou
des visuels génériques sans logo.

## 11. Pour aller plus loin (idées pour une v2)

- Un vrai serveur + base de données, pour avoir : des comptes clients réels
  et sécurisés, une vraie liste de commandes consultable dans le tableau de
  bord, un stock qui se décrémente automatiquement, une publication de
  produit instantanée sans copier-coller de code
- Un vrai paiement en ligne (Mobile Money via API, carte bancaire)
- Des pages détaillées par produit
- Une recherche de produits
- Des avis clients

N'hésitez pas à revenir vers Claude pour construire ces étapes quand vous
serez prêt — elles demandent un serveur, donc un peu plus de préparation.
