/* ==========================================================================
   TNTNANNAS BOUTIQUE — script.js
   ==========================================================================
   Ce fichier contient :
   1. La liste des produits (à modifier avec vos vrais produits)
   2. La logique d'affichage (catalogue, filtres, recherche, catégories)

   Le numéro WhatsApp de la boutique est défini une seule fois, dans
   js/cart.js (constante WHATSAPP_NUMBER) — c'est ce fichier qu'il faut
   modifier si vous changez de numéro, car cart.js est chargé sur toutes
   les pages du site (accueil, panier, paiement, tableau de bord).

   >>> POUR AJOUTER VOS VRAIS PRODUITS <<<
   Il suffit de modifier le tableau "products" ci-dessous. Chaque produit
   est un objet avec : id, name, category, price, description, image.
   Champs optionnels :
   - images : tableau de plusieurs photos (galerie). Si absent, "image" est
     utilisée seule — la galerie s'adapte automatiquement au nombre de photos.
   - colors, sizes : tableaux, uniquement si le produit en propose vraiment.
   - badge : "Nouveau", "Promo" ou "Meilleure vente" (ou tout texte court).
   - stock : nombre disponible (facultatif, purement informatif).
   - source ("maison" ou "fournisseur"), supplierName (si "fournisseur").
   Le reste du site (catalogue, recherche, filtres, fiche produit) se met à
   jour automatiquement.

   >>> PUBLIER UN PRODUIT DEPUIS LE TABLEAU DE BORD <<<
   Le formulaire de dashboard.html (protégé par identifiants, voir
   js/admin.js) génère automatiquement le code à coller ici pour publier un
   nouveau produit, avec le bon format.
   ========================================================================== */

/* ---- Liste des produits (exemples à remplacer) ---- */
const products = [
  {
    id: 1,
    name: "Sac en toile",
    category: "Accessoires",
    price: "45 000 Ar",
    description: "Sac en toile épaisse, doublure intérieure, anses renforcées.",
    // Remplacez ce chemin par votre vraie photo quand vous l'aurez, ex : "images/sac-toile.jpg"
    image: "images/sac-toile.svg",
    // "colors" et "sizes" sont optionnels : n'ajoutez ce tableau que si le
    // produit existe réellement en plusieurs couleurs/tailles. Le bouton de
    // commande n'affichera le champ que si le tableau est présent et non vide.
    colors: ["Naturel", "Kaki", "Noir"],
    // "badge" est optionnel : "Nouveau", "Promo" ou "Meilleure vente".
    // Retirez cette ligne pour qu'aucun badge ne s'affiche sur la carte.
    badge: "Nouveau"
  },
  {
    id: 2,
    name: "Bougie parfumée",
    category: "Maison",
    price: "18 000 Ar",
    description: "Cire végétale, parfum vanille et bois de santal, 40h de combustion.",
    image: "images/bougie.svg",
    badge: "Promo"
  },
  {
    id: 3,
    name: "Carnet artisanal",
    category: "Accessoires",
    price: "12 000 Ar",
    description: "Couverture en cuir végétal, papier recyclé, format A5.",
    image: "images/carnet.svg",
    badge: "Meilleure vente"
  },
  {
    id: 4,
    name: "Écharpe en coton",
    category: "Accessoires",
    price: "32 000 Ar",
    description: "Coton tissé main, teinture naturelle, unisexe.",
    image: "images/echarpe.svg",
    colors: ["Beige", "Gris anthracite", "Bordeaux"]
  },
  {
    id: 5,
    name: "Tasse en céramique",
    category: "Maison",
    price: "15 000 Ar",
    description: "Pièce unique tournée à la main, finition émaillée mate.",
    image: "images/tasse.svg"
  },
  {
    id: 6,
    name: "Huile essentielle",
    category: "Beauté",
    price: "22 000 Ar",
    description: "Extraction pure, flacon 10ml, plusieurs parfums disponibles.",
    image: "images/huile.svg"
  }
];

/* ---- Les 9 catégories officielles de la boutique -----------------------
   Toutes apparaissent dans la section "Catégories" et dans le filtre, même
   celles qui n'ont pas encore de produit (utile pour montrer où la
   boutique va s'agrandir). Ajoutez vos produits avec la catégorie
   correspondante pour qu'ils y apparaissent automatiquement. */
const categoryIcons = {
  "Cuisine": "🍽️",
  "Mode Homme": "👔",
  "Mode Femme": "👗",
  "Chaussures": "👟",
  "Maison": "🏠",
  "Électronique": "🔌",
  "Beauté": "💄",
  "Accessoires": "🎒",
  "Enfants": "🧸"
};
const ALL_CATEGORIES = Object.keys(categoryIcons);

/* ==========================================================================
   3. AFFICHAGE DU CATALOGUE
   ========================================================================== */
const productGrid = document.getElementById("product-grid");
const filtersContainer = document.getElementById("catalog-filters");
const categoryGrid = document.getElementById("category-grid");

/** Crée le HTML d'une carte produit */
function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card reveal";
  card.dataset.category = product.category;
  card.id = `produit-${product.id}`; // permet un lien direct vers ce produit (ex. index.html#produit-3)

  // Le badge est optionnel (voir le champ "badge" dans le tableau "products").
  // "Nouveau" -> pastille verte, "Promo"/"Promotion" -> pastille brique,
  // "Meilleure vente" -> pastille dorée. Tout autre texte utilise le style
  // "Nouveau" par défaut.
  let badgeClass = "badge-nouveau";
  if (/promo/i.test(product.badge || "")) badgeClass = "badge-promo";
  else if (/vente/i.test(product.badge || "")) badgeClass = "badge-bestseller";
  const badgeHtml = product.badge
    ? `<span class="product-badge ${badgeClass}">${product.badge}</span>`
    : "";

  // L'étiquette "Fournisseur" n'apparaît que pour les produits publiés avec
  // source = "fournisseur" (voir le tableau de bord). Les produits achetés par la boutique
  // (ou sans champ "source" du tout, comme les produits d'exemple) n'ont
  // aucune étiquette, pour ne pas surcharger l'affichage.
  const supplierHtml = product.source === "fournisseur"
    ? `<p class="product-supplier">Fournisseur : ${product.supplierName || "non précisé"}</p>`
    : "";

  // Le stock est optionnel (champ "stock" dans js/script.js ou renseigné
  // depuis le tableau de bord). S'il n'est pas défini, rien ne s'affiche —
  // beaucoup de petites boutiques ne suivent pas un stock précis produit
  // par produit, et ce n'est pas obligatoire.
  let stockHtml = "";
  if (product.stock !== undefined && product.stock !== null) {
    if (product.stock <= 0) {
      stockHtml = `<p class="product-stock stock-out">Rupture de stock</p>`;
    } else if (product.stock <= 3) {
      stockHtml = `<p class="product-stock stock-low">Plus que ${product.stock} en stock</p>`;
    } else {
      stockHtml = `<p class="product-stock stock-ok">En stock</p>`;
    }
  }

  card.innerHTML = `
    ${badgeHtml}
    <div class="product-image-frame">
      <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
      <button type="button" class="product-quickview-btn" aria-label="Aperçu rapide de ${product.name}">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
      </button>
    </div>
    <div class="product-body">
      <span class="product-category">${product.category}</span>
      <h3 class="product-name">${product.name}</h3>
      <p class="product-desc">${product.description}</p>
      ${supplierHtml}
      ${stockHtml}
      <p class="product-price">${product.price}</p>
      <div class="product-actions">
        <button type="button" class="product-cart-btn" data-id="${product.id}"${product.stock === 0 ? " disabled" : ""}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
          <span class="btn-label">Ajouter au panier</span>
        </button>
        <button type="button" class="product-order-btn" data-id="${product.id}">
          Commander sur WhatsApp
        </button>
      </div>
    </div>
  `;

  /** Ajoute le produit au panier + petit retour visuel sur le bouton concerné */
  function handleAddToCart(feedbackBtn) {
    if (product.stock === 0) return; // rupture de stock : on ignore le clic
    addToCart(product);
    if (!feedbackBtn) return;
    const label = feedbackBtn.querySelector(".btn-label") || feedbackBtn;
    const originalText = label.textContent;
    label.textContent = "Ajouté ✓";
    feedbackBtn.classList.add("added");
    setTimeout(() => {
      label.textContent = originalText;
      feedbackBtn.classList.remove("added");
    }, 1200);
  }

  const cartBtn = card.querySelector(".product-cart-btn");
  cartBtn.addEventListener("click", (e) => {
    e.stopPropagation(); // évite un double-ajout si le clic remonte à la carte
    handleAddToCart(e.currentTarget);
  });

  // Le bouton "Commander sur WhatsApp" ouvre le formulaire de commande
  // (quantité, taille/couleur si disponibles, informations de livraison),
  // géré par js/order-modal.js. C'est ce fichier qui construit le message
  // WhatsApp final et ouvre la conversation.
  const orderBtn = card.querySelector(".product-order-btn");
  orderBtn.addEventListener("click", (e) => {
    e.stopPropagation(); // n'ajoute pas au panier en plus d'ouvrir la commande
    openOrderModal(product);
  });

  // Bouton "loupe" sur l'image : ouvre la fiche produit détaillée (galerie,
  // zoom, caractéristiques complètes), gérée par js/product-modal.js.
  const quickviewBtn = card.querySelector(".product-quickview-btn");
  quickviewBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openProductModal(product);
  });

  // Toute la carte est cliquable : cliquer n'importe où dessus (image,
  // titre, description...) ajoute le produit au panier — un raccourci en
  // plus des boutons, pratique sur mobile. Les clics sur les boutons
  // eux-mêmes sont exclus via stopPropagation() ci-dessus.
  card.addEventListener("click", () => {
    handleAddToCart(cartBtn);
  });

  return card;
}

/* ==========================================================================
   RECHERCHE + FILTRES
   ==========================================================================
   Tous les filtres (recherche texte, catégorie, prix max, nouveautés,
   promotions) sont combinés ensemble dans un seul état, puis appliqués en
   une fois par getFilteredProducts(). Ça évite les incohérences entre
   plusieurs systèmes de filtres qui se marcheraient dessus.
   ========================================================================== */
const filterState = {
  search: "",
  category: "tous",
  maxPrice: null, // en Ariary, null = pas de limite
  onlyNew: false,
  onlyPromo: false
};

/** Extrait la partie numérique d'un prix affiché (réutilise la fonction de
 *  js/cart.js si disponible, sinon un repli local pour rester autonome) */
function extractPriceNumber(priceLabel) {
  if (typeof parsePriceToNumber === "function") return parsePriceToNumber(priceLabel);
  const digits = String(priceLabel).replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

/** Retourne la liste des produits qui correspondent à tous les filtres actifs */
function getFilteredProducts() {
  return products.filter(p => {
    if (filterState.category !== "tous" && p.category !== filterState.category) return false;

    if (filterState.maxPrice !== null && extractPriceNumber(p.price) > filterState.maxPrice) return false;

    if (filterState.onlyNew && !/nouveau/i.test(p.badge || "")) return false;
    if (filterState.onlyPromo && !/promo/i.test(p.badge || "")) return false;

    if (filterState.search) {
      const haystack = `${p.name} ${p.category} ${p.description} ${(p.colors || []).join(" ")}`.toLowerCase();
      if (!haystack.includes(filterState.search.toLowerCase())) return false;
    }

    return true;
  });
}

/** Relit filterState et réaffiche le catalogue en conséquence */
function applyFilters() {
  const list = getFilteredProducts();
  renderProducts(list);

  const emptyMsg = document.getElementById("search-empty-message");
  if (emptyMsg) emptyMsg.hidden = list.length !== 0;
}

/** Affiche une liste de produits déjà filtrée (utilisée par applyFilters
 *  et par le clic sur une catégorie/un filtre) */
function renderProducts(list) {
  if (!productGrid) return; // page sans catalogue (ex. dashboard.html)
  productGrid.innerHTML = "";

  if (list.length === 0) {
    productGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--color-text-light)">
      Aucun produit ne correspond à votre recherche pour le moment.
    </p>`;
    return;
  }

  list.forEach(product => {
    productGrid.appendChild(createProductCard(product));
  });
}

/** Construit dynamiquement les boutons de filtre à partir des 9 catégories officielles */
function renderFilters() {
  if (!filtersContainer) return; // page sans catalogue (ex. dashboard.html)
  const categories = ["tous", ...ALL_CATEGORIES];

  filtersContainer.innerHTML = "";
  categories.forEach(category => {
    const btn = document.createElement("button");
    btn.className = "filter-btn" + (category === "tous" ? " active" : "");
    btn.dataset.filter = category;
    btn.textContent = category === "tous" ? "Tous" : category;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      filterState.category = category;
      applyFilters();
    });
    filtersContainer.appendChild(btn);
  });
}

/** Branche la barre de recherche et les filtres avancés (prix, nouveautés, promotions) */
function initSearchAndAdvancedFilters() {
  const searchInput = document.getElementById("product-search");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      filterState.search = searchInput.value.trim();
      applyFilters();
    });
  }

  const priceRange = document.getElementById("filter-price");
  const priceValueLabel = document.getElementById("filter-price-value");
  if (priceRange) {
    priceRange.addEventListener("input", () => {
      const value = Number(priceRange.value);
      const atMax = value >= Number(priceRange.max);
      filterState.maxPrice = atMax ? null : value; // au bout du curseur = pas de limite
      priceValueLabel.textContent = atMax ? "Toutes" : formatAriary(value);
      applyFilters();
    });
  }

  const newCheckbox = document.getElementById("filter-new");
  if (newCheckbox) {
    newCheckbox.addEventListener("change", () => {
      filterState.onlyNew = newCheckbox.checked;
      applyFilters();
    });
  }

  const promoCheckbox = document.getElementById("filter-promo");
  if (promoCheckbox) {
    promoCheckbox.addEventListener("change", () => {
      filterState.onlyPromo = promoCheckbox.checked;
      applyFilters();
    });
  }
}

/** Affiche les 9 catégories officielles (même celles sans produit pour
 *  l'instant), avec le nombre d'articles de chacune */
function renderCategories() {
  if (!categoryGrid) return;

  categoryGrid.innerHTML = "";
  ALL_CATEGORIES.forEach(category => {
    const count = products.filter(p => p.category === category).length;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "category-card reveal" + (count === 0 ? " category-empty" : "");
    card.innerHTML = `
      <span class="category-icon" aria-hidden="true">${categoryIcons[category] || "🛍️"}</span>
      <span class="category-name">${category}</span>
      <span class="category-count">${count === 0 ? "Bientôt disponible" : `${count} article${count > 1 ? "s" : ""}`}</span>
    `;
    card.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      const matchingFilter = document.querySelector(`.filter-btn[data-filter="${category}"]`);
      if (matchingFilter) matchingFilter.classList.add("active");
      filterState.category = category;
      applyFilters();
      document.getElementById("catalogue").scrollIntoView({ behavior: "smooth" });
    });
    categoryGrid.appendChild(card);
  });
}

/** Construit le lien WhatsApp pour une demande de produit introuvable, et le
 *  garde à jour à chaque saisie. Contrairement aux commandes, ce message ne
 *  concerne pas un produit du catalogue : c'est une demande libre transmise
 *  directement à la boutique. */
function initProductRequestForm() {
  const nameInput = document.getElementById("request-product-name");
  const detailsInput = document.getElementById("request-product-details");
  const sendBtn = document.getElementById("request-product-btn");
  if (!nameInput || !sendBtn) return;

  function updateRequestLink() {
    const name = nameInput.value.trim();
    const details = detailsInput.value.trim();
    const lines = [
      "Bonjour, je recherche un produit que je n'ai pas trouvé sur le site :",
      "",
      `Produit recherché : ${name || "(non précisé)"}`
    ];
    if (details) lines.push(`Détails : ${details}`);
    sendBtn.href = buildWhatsAppUrl(WHATSAPP_NUMBER, lines.join("\n"));
  }

  nameInput.addEventListener("input", updateRequestLink);
  detailsInput.addEventListener("input", updateRequestLink);
  updateRequestLink();

  // Depuis le message "aucun résultat" : pré-remplit avec le terme cherché
  // et amène directement au formulaire.
  const requestLinkFromSearch = document.getElementById("search-empty-request-link");
  if (requestLinkFromSearch) {
    requestLinkFromSearch.addEventListener("click", (e) => {
      e.preventDefault();
      nameInput.value = document.getElementById("product-search")?.value.trim() || "";
      updateRequestLink();
      document.getElementById("product-request-box-anchor").scrollIntoView({ behavior: "smooth", block: "center" });
      nameInput.focus();
    });
  }
}

renderFilters();
applyFilters();
renderCategories();
initSearchAndAdvancedFilters();
initProductRequestForm();

/* Le menu mobile et l'année du pied de page sont gérés dans js/menu.js,
   partagé par toutes les pages du site. */
