/* ==========================================================================
   TNTNANNAS BOUTIQUE — script.js
   ==========================================================================
   Ce fichier contient :
   1. La liste des produits (à modifier avec vos vrais produits)
   2. La logique d'affichage (catalogue, filtres, catégories)

   Le numéro WhatsApp de la boutique est défini une seule fois, dans
   js/cart.js (constante WHATSAPP_NUMBER) — c'est ce fichier qu'il faut
   modifier si vous changez de numéro, car cart.js est chargé sur toutes
   les pages du site (accueil, panier, paiement, tableau de bord).

   >>> POUR AJOUTER VOS VRAIS PRODUITS <<<
   Il suffit de modifier le tableau "products" ci-dessous. Chaque produit
   est un objet avec : id, name, category, price, description, image.
   Champs optionnels : colors, sizes, badge ("Nouveau"/"Promo"),
   source ("maison" ou "fournisseur"), supplierName (si source="fournisseur").
   Le reste du site se met à jour automatiquement.

   >>> PUBLIER UN PRODUIT DEPUIS LE TABLEAU DE BORD <<<
   Le formulaire de dashboard.html (protégé par mot de passe, voir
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
    // "badge" est optionnel : "Nouveau" ou "Promo" (ou tout texte court).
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
    category: "Papeterie",
    price: "12 000 Ar",
    description: "Couverture en cuir végétal, papier recyclé, format A5.",
    image: "images/carnet.svg"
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
    category: "Bien-être",
    price: "22 000 Ar",
    description: "Extraction pure, flacon 10ml, plusieurs parfums disponibles.",
    image: "images/huile.svg"
  }
];

/* ---- Icônes affichées pour chaque catégorie dans la section "Catégories" ---- */
/* Ajoutez une nouvelle catégorie ici si vous en créez une pour un produit. */
const categoryIcons = {
  "Accessoires": "🎒",
  "Maison": "🏠",
  "Papeterie": "📓",
  "Bien-être": "🌿"
};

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

  // Le badge est optionnel (voir le champ "badge" dans le tableau "products").
  // "Nouveau" -> pastille verte, "Promo"/"Promotion" -> pastille brique.
  // Tout autre texte utilise le style "Nouveau" par défaut.
  const badgeClass = /promo/i.test(product.badge || "") ? "badge-promo" : "badge-nouveau";
  const badgeHtml = product.badge
    ? `<span class="product-badge ${badgeClass}">${product.badge}</span>`
    : "";

  // L'étiquette "Fournisseur" n'apparaît que pour les produits publiés avec
  // source = "fournisseur" (voir le tableau de bord). Les produits "maison"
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
    <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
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

  // Toute la carte est cliquable : cliquer n'importe où dessus (image,
  // titre, description...) ajoute le produit au panier — un raccourci en
  // plus des boutons, pratique sur mobile. Les clics sur les boutons
  // eux-mêmes sont exclus via stopPropagation() ci-dessus.
  card.addEventListener("click", () => {
    handleAddToCart(cartBtn);
  });

  return card;
}

/** Affiche les produits (avec filtre optionnel par catégorie) */
function renderProducts(filter = "tous") {
  if (!productGrid) return; // page sans catalogue (ex. dashboard.html)
  productGrid.innerHTML = "";
  const filtered = filter === "tous"
    ? products
    : products.filter(p => p.category === filter);

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--color-text-light)">
      Aucun produit dans cette catégorie pour le moment.
    </p>`;
    return;
  }

  filtered.forEach(product => {
    productGrid.appendChild(createProductCard(product));
  });
}

/** Construit dynamiquement les boutons de filtre à partir des catégories existantes */
function renderFilters() {
  if (!filtersContainer) return; // page sans catalogue (ex. dashboard.html)
  const categories = ["tous", ...new Set(products.map(p => p.category))];

  filtersContainer.innerHTML = "";
  categories.forEach(category => {
    const btn = document.createElement("button");
    btn.className = "filter-btn" + (category === "tous" ? " active" : "");
    btn.dataset.filter = category;
    btn.textContent = category === "tous" ? "Tous" : category;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderProducts(category);
    });
    filtersContainer.appendChild(btn);
  });
}

/** Affiche les cartes de catégories avec le nombre d'articles de chacune */
function renderCategories() {
  if (!categoryGrid) return;
  const categories = [...new Set(products.map(p => p.category))];

  categoryGrid.innerHTML = "";
  categories.forEach(category => {
    const count = products.filter(p => p.category === category).length;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "category-card reveal";
    card.innerHTML = `
      <span class="category-icon" aria-hidden="true">${categoryIcons[category] || "🛍️"}</span>
      <span class="category-name">${category}</span>
      <span class="category-count">${count} article${count > 1 ? "s" : ""}</span>
    `;
    card.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      const matchingFilter = document.querySelector(`.filter-btn[data-filter="${category}"]`);
      if (matchingFilter) matchingFilter.classList.add("active");
      renderProducts(category);
      document.getElementById("catalogue").scrollIntoView({ behavior: "smooth" });
    });
    categoryGrid.appendChild(card);
  });
}

renderFilters();
renderProducts();
renderCategories();

/* Le menu mobile et l'année du pied de page sont gérés dans js/menu.js,
   partagé par toutes les pages du site. */
