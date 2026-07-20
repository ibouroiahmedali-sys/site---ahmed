/* ==========================================================================
   AINA / TNTNANNAS BOUTIQUE — cart.js
   ==========================================================================
   Panier simple, stocké dans le navigateur (localStorage).
   Aucun serveur, aucun paiement réel : c'est une démonstration fonctionnelle
   qui permet d'ajouter/retirer des produits et de préparer une commande
   groupée envoyée par WhatsApp.

   Ce fichier est utilisé par : index.html, panier.html, paiement.html,
   dashboard.html (au minimum pour afficher le nombre d'articles dans le menu).
   ========================================================================== */

const CART_STORAGE_KEY = "tntnannas_cart";
const SHIPPING_STORAGE_KEY = "tntnannas_shipping";
const SAVED_ADDRESSES_KEY = "tntnannas_saved_addresses";
const ORDER_HISTORY_KEY = "tntnannas_order_history";

/* ==========================================================================
   NUMÉRO WHATSAPP — SOURCE UNIQUE
   ==========================================================================
   Ce numéro est utilisé par TOUS les boutons WhatsApp du site (produits,
   panier, contact, bouton flottant). Pour changer de numéro, il suffit de
   modifier cette seule ligne : cart.js est chargé sur toutes les pages
   (index.html, panier.html, paiement.html, dashboard.html), donc le
   changement s'applique automatiquement partout.

   Format obligatoire : indicatif international, uniquement des chiffres,
   SANS le signe "+" ni espaces. Exemple pour Madagascar : "261340330053".
   ========================================================================== */
const WHATSAPP_NUMBER = "261340330053";

/* ---- Email de contact — même principe que le numéro WhatsApp ci-dessus :
   un seul endroit à modifier, répercuté automatiquement partout (voir
   js/menu.js qui alimente tous les éléments [data-contact-email]). ---- */
const CONTACT_EMAIL = "ibouroiahmedali@gmail.com";

/** Construit une URL WhatsApp valide et correctement encodée à partir d'un
 *  numéro et d'un message. Utilisée par TOUS les boutons WhatsApp du site
 *  pour garantir un format identique et toujours correct.
 *
 *  On utilise "https://api.whatsapp.com/send?phone=...&text=..." plutôt que
 *  "https://wa.me/...". Les deux sont des domaines officiels WhatsApp et
 *  ouvrent la même conversation, MAIS wa.me tente activement de lancer
 *  WhatsApp Desktop via son gestionnaire de protocole : si l'application
 *  installée est ancienne ou mal enregistrée auprès de Windows/Mac, Chrome
 *  échoue silencieusement et affiche à la place une page générique "à
 *  télécharger / mettre à jour". L'adresse api.whatsapp.com/send n'essaie
 *  pas ce lancement direct et propose systématiquement le bouton
 *  "Utiliser WhatsApp Web", ce qui évite ce problème sur ordinateur — tout
 *  en ouvrant normalement l'application native sur téléphone.
 *
 *  Le numéro est nettoyé automatiquement (on ne garde que les chiffres)
 *  pour éviter tout bug lié à un "+", un espace ou un tiret oublié.
 */
function buildWhatsAppUrl(number, message) {
  const cleanNumber = String(number).replace(/\D/g, ""); // ne garde que les chiffres
  return `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encodeURIComponent(message)}`;
}

/* ==========================================================================
   ZONES DE LIVRAISON ET FRAIS
   ==========================================================================
   Toute la configuration "pays / villes / quartiers / frais de livraison"
   est centralisée ici. Pour changer un frais de livraison, ou ajouter une
   ville, il suffit de modifier cet objet — rien d'autre à toucher dans le
   code.

   - "regions" = liste des VILLES proposées pour cette destination (pas de
     quartier ici, uniquement des villes).
   - "neighborhoods" (optionnel) = pour certaines villes seulement, une
     liste de QUARTIERS proposée en plus, une fois cette ville choisie.
     Utilisé ici uniquement pour Antananarivo (capitale, où le quartier
     aide vraiment à livrer). Pour ajouter des quartiers à une autre ville,
     ajoutez simplement une entrée "NomDeLaVille: [...]" dans ce même objet.
   - "deliveryMethods" (optionnel) = si un pays propose plusieurs FAÇONS de
     recevoir la commande (ex. livraison à domicile OU retrait au port),
     listez-les ici. Le champ n'apparaît dans le formulaire QUE pour les
     pays qui définissent ce tableau — utilisé ici uniquement pour l'Union
     des Comores. Pour l'activer ailleurs, ajoutez le même champ au pays
     concerné.

   Mayotte est une destination séparée (comme Madagascar et les Comores),
   à la demande du propriétaire de la boutique.

   Les frais sont indiqués en Ariary (Ar) à titre de référence : le montant
   exact dans la devise locale (Franc comorien pour les Comores, Euro pour
   Mayotte) est confirmé avec le client directement sur WhatsApp.
   ========================================================================== */
const SHIPPING_CONFIG = {
  MG: {
    label: "Madagascar",
    regionFieldLabel: "Ville",
    // Villes proposées pour Madagascar (liste modifiable)
    regions: ["Antananarivo", "Toamasina", "Mahajanga", "Fianarantsoa", "Antsirabe", "Autre ville"],
    // Quartiers proposés UNIQUEMENT quand la ville choisie est Antananarivo
    neighborhoodFieldLabel: "Quartier",
    neighborhoods: {
      "Antananarivo": [
        "Analakely", "Antaninarenina", "Isotry", "Tsaralalàna", "Behoririka",
        "Ankorondrano", "Ivandry", "67 Ha", "Anosy", "Andravoahangy",
        "Ambohipo", "Andoharanofotsy", "Autre quartier"
      ]
    },
    baseFee: 5000
  },
  KM: {
    label: "Union des Comores",
    regionFieldLabel: "Ville",
    // Villes proposées pour les Comores (pas d'îles, pas de quartiers —
    // uniquement des villes, réparties sur les 3 îles)
    regions: [
      "Moroni", "Mitsamiouli", "Foumbouni", "Mbéni", "Ntsaoueni",  // Grande Comore
      "Mutsamudu", "Domoni", "Ouani",                              // Anjouan
      "Fomboni", "Nioumachoua",                                    // Mohéli
      "Autre ville"
    ],
    // Mode de réception de la commande, spécifique aux Comores : le client
    // choisit entre une livraison à domicile ou un retrait directement
    // auprès de nos livreurs au port.
    deliveryMethodFieldLabel: "Mode de réception",
    deliveryMethods: [
      "Livraison à domicile",
      "Retrait au port (chez nos livreurs)"
    ],
    baseFee: 25000
  },
  YT: {
    label: "Mayotte",
    regionFieldLabel: "Ville",
    regions: [
      "Mamoudzou", "Koungou", "Dzaoudzi", "Pamandzi", "Sada",
      "Tsingoni", "Bandraboua", "Chirongui", "Autre ville"
    ],
    baseFee: 30000
  }
};

/** Retourne les infos de livraison/client déjà saisies (pays, région/île,
 *  adresse, nom, téléphone, commentaire). Partagées entre le panier et le
 *  formulaire de commande rapide, pour que le client n'ait pas à ressaisir
 *  ses coordonnées deux fois. */
function getShippingInfo() {
  const empty = { country: "", region: "", neighborhood: "", deliveryMethod: "", address: "", name: "", phone: "", comment: "" };
  try {
    const raw = localStorage.getItem(SHIPPING_STORAGE_KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch (err) {
    console.error("Erreur de lecture des infos de livraison :", err);
    return empty;
  }
}

/** Enregistre les infos de livraison/client (fusionne avec ce qui est déjà stocké) */
function saveShippingInfo(info) {
  try {
    const merged = { ...getShippingInfo(), ...info };
    localStorage.setItem(SHIPPING_STORAGE_KEY, JSON.stringify(merged));
  } catch (err) {
    console.error("Erreur d'enregistrement des infos de livraison :", err);
  }
}

/** Frais de livraison (en Ar) pour un code pays donné ("MG" ou "KM") */
function getShippingFee(countryCode) {
  return SHIPPING_CONFIG[countryCode] ? SHIPPING_CONFIG[countryCode].baseFee : 0;
}

/** Récupère le panier actuel depuis le navigateur */
function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Erreur de lecture du panier :", err);
    return [];
  }
}

/** Enregistre le panier dans le navigateur */
function saveCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error("Erreur d'enregistrement du panier :", err);
  }
  updateCartBadge();
}

/** Ajoute un produit au panier (ou augmente sa quantité s'il y est déjà) */
function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1
    });
  }
  saveCart(cart);
}

/** Modifie la quantité d'un article (supprime l'article si quantité <= 0) */
function updateQty(productId, delta) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart(cart);
}

/** Retire complètement un article du panier */
function removeFromCart(productId) {
  const cart = getCart().filter(i => i.id !== productId);
  saveCart(cart);
}

/** Vide entièrement le panier */
function clearCart() {
  saveCart([]);
}

/** Nombre total d'articles dans le panier (toutes quantités confondues) */
function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

/** Met à jour le badge "Panier" affiché dans le menu, sur toutes les pages */
function updateCartBadge() {
  const badge = document.getElementById("cart-badge");
  if (badge) badge.textContent = getCartCount();
}

/** Extrait la partie numérique d'un prix affiché, ex : "45 000 Ar" -> 45000 */
function parsePriceToNumber(priceLabel) {
  const digits = String(priceLabel).replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

/** Formate un nombre en Ariary, ex : 45000 -> "45 000 Ar" */
function formatAriary(amount) {
  return amount.toLocaleString("fr-FR") + " Ar";
}

/** Construit le message WhatsApp récapitulatif à partir du panier et des infos de livraison */
function buildCartWhatsAppMessage(cart, shipping) {
  if (cart.length === 0) return "Bonjour, je souhaite passer une commande.";

  const lines = cart.map(item => `- ${item.name} x${item.qty} (${item.price})`);
  const productsTotal = cart.reduce((sum, item) => sum + parsePriceToNumber(item.price) * item.qty, 0);

  const info = shipping || getShippingInfo();
  const countryConfig = SHIPPING_CONFIG[info.country];
  const shippingFee = countryConfig ? countryConfig.baseFee : 0;
  const grandTotal = productsTotal + shippingFee;

  const messageParts = ["Bonjour, je souhaite commander :", ...lines];

  if (countryConfig) {
    messageParts.push("");
    messageParts.push(`Pays de livraison : ${countryConfig.label}`);
    if (info.region) messageParts.push(`${countryConfig.regionFieldLabel} : ${info.region}`);
    if (info.neighborhood) messageParts.push(`Quartier : ${info.neighborhood}`);
    if (info.deliveryMethod) messageParts.push(`${countryConfig.deliveryMethodFieldLabel || "Mode de réception"} : ${info.deliveryMethod}`);
    if (info.address) messageParts.push(`Adresse de livraison : ${info.address}`);
    messageParts.push(`Sous-total produits : ${formatAriary(productsTotal)}`);
    messageParts.push(`Frais de livraison : ${formatAriary(shippingFee)}`);
    messageParts.push(`Total estimé : ${formatAriary(grandTotal)}`);
  } else {
    messageParts.push(`Total estimé : ${formatAriary(productsTotal)}`);
  }

  // Coordonnées client : ajoutées uniquement si le client les a renseignées.
  if (info.name || info.phone || info.comment) {
    messageParts.push("");
    if (info.name) messageParts.push(`Nom : ${info.name}`);
    if (info.phone) messageParts.push(`Téléphone : ${info.phone}`);
    if (info.comment) messageParts.push(`Commentaire : ${info.comment}`);
  }

  return messageParts.join("\n");
}

/** Construit le message WhatsApp pour la commande rapide d'UN SEUL produit
 *  (bouton "Commander sur WhatsApp" affiché sur chaque carte produit).
 *  `options` = { qty, size, color, shipping } — size/color/shipping sont
 *  facultatifs et n'apparaissent dans le message que s'ils sont renseignés. */
function buildSingleProductMessage(product, options) {
  const { qty, size, color, shipping } = options;
  const info = shipping || getShippingInfo();
  const countryConfig = SHIPPING_CONFIG[info.country];

  // Lien direct vers la fiche produit (ancre sur la page d'accueil).
  // Utile pour que vous retrouviez immédiatement de quel produit il s'agit.
  const productLink = `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, "")}index.html#produit-${product.id}`;

  const lines = [
    "Bonjour, je souhaite commander ce produit :",
    "",
    `Nom : ${product.name}`,
    `Prix : ${product.price}`,
    `Lien : ${productLink}`,
    `Quantité : ${qty}`
  ];

  if (size) lines.push(`Taille : ${size}`);
  if (color) lines.push(`Couleur : ${color}`);

  lines.push("");
  if (countryConfig) {
    lines.push(`Pays de livraison : ${countryConfig.label}`);
    if (info.region) lines.push(`${countryConfig.regionFieldLabel} : ${info.region}`);
    if (info.neighborhood) lines.push(`Quartier : ${info.neighborhood}`);
    if (info.deliveryMethod) lines.push(`${countryConfig.deliveryMethodFieldLabel || "Mode de réception"} : ${info.deliveryMethod}`);
    if (info.address) lines.push(`Adresse de livraison : ${info.address}`);
  }
  if (info.name) lines.push(`Nom : ${info.name}`);
  if (info.phone) lines.push(`Téléphone : ${info.phone}`);
  if (info.comment) lines.push(`Commentaire : ${info.comment}`);

  lines.push("");
  lines.push("Merci de confirmer la disponibilité ainsi que le montant total avec les frais de livraison.");

  return lines.join("\n");
}

/* ==========================================================================
   ESPACE CLIENT — adresses enregistrées + historique local
   ==========================================================================
   Important à comprendre (voir aussi le README) : il ne s'agit PAS d'un
   compte avec mot de passe. Ces informations sont juste mémorisées dans le
   navigateur du client (localStorage), pour lui éviter de tout retaper à
   chaque commande. Elles ne sont ni synchronisées ailleurs, ni visibles
   par vous en tant que propriétaire de la boutique, ni protégées par un
   quelconque identifiant — un autre navigateur ou un autre appareil ne les
   verra jamais.
   ========================================================================== */

/** Retourne la liste des adresses que le client a enregistrées sur cet appareil */
function getSavedAddresses() {
  try {
    const raw = localStorage.getItem(SAVED_ADDRESSES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Erreur de lecture des adresses enregistrées :", err);
    return [];
  }
}

function saveSavedAddresses(list) {
  try {
    localStorage.setItem(SAVED_ADDRESSES_KEY, JSON.stringify(list));
  } catch (err) {
    console.error("Erreur d'enregistrement des adresses :", err);
  }
}

/** Ajoute une adresse à la liste enregistrée sur cet appareil */
function addSavedAddress(address) {
  const list = getSavedAddresses();
  list.push({ id: Date.now(), ...address });
  saveSavedAddresses(list);
}

function removeSavedAddress(id) {
  saveSavedAddresses(getSavedAddresses().filter(a => a.id !== id));
}

/** Historique des commandes envoyées par WhatsApp DEPUIS CET APPAREIL
 *  uniquement (le site n'a aucun moyen de savoir si la commande a
 *  réellement été reçue ou traitée par la boutique). */
function getOrderHistory() {
  try {
    const raw = localStorage.getItem(ORDER_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Erreur de lecture de l'historique :", err);
    return [];
  }
}

function addOrderHistoryEntry(entry) {
  const list = getOrderHistory();
  list.unshift({ date: new Date().toISOString(), ...entry }); // plus récent en premier
  saveOrderHistory(list.slice(0, 50)); // garde un historique raisonnable
}

function saveOrderHistory(list) {
  try {
    localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(list));
  } catch (err) {
    console.error("Erreur d'enregistrement de l'historique :", err);
  }
}

/* Met à jour le badge dès le chargement de chaque page */
document.addEventListener("DOMContentLoaded", updateCartBadge);
