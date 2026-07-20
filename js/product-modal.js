/* ==========================================================================
   AINA / TNTNANNAS BOUTIQUE — product-modal.js
   ==========================================================================
   Fenêtre "fiche produit" ouverte par le bouton loupe sur chaque carte
   (aperçu rapide). Affiche :
   - une galerie de photos (plusieurs miniatures si le produit définit un
     tableau "images", sinon la seule "image" du produit),
   - un zoom au survol sur l'image principale,
   - la description complète, la catégorie, le prix, la disponibilité,
   - les couleurs/tailles si le produit en propose,
   - 3 actions : Ajouter au panier, Acheter maintenant, Commander sur WhatsApp.

   Dépend de js/cart.js (addToCart, formatAriary...), js/script.js
   (createProductCard n'est pas utilisé ici) et js/order-modal.js
   (openOrderModal, pour le bouton WhatsApp qui reprend le flux complet
   quantité/variante/livraison déjà construit).
   ========================================================================== */

let currentModalGalleryImages = [];
let currentModalGalleryIndex = 0;

/** Construit une seule fois le HTML de la fiche produit et l'ajoute à la page */
function ensureProductModalExists() {
  if (document.getElementById("product-modal-overlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "product-modal-overlay";
  overlay.className = "modal-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="modal product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
      <button type="button" class="modal-close" id="product-modal-close" aria-label="Fermer la fenêtre">✕</button>

      <div class="product-modal-body">
        <div class="product-modal-gallery">
          <div class="product-modal-zoom-frame" id="product-modal-zoom-frame">
            <img id="product-modal-main-image" src="" alt="">
          </div>
          <div class="product-modal-thumbs" id="product-modal-thumbs"></div>
        </div>

        <div class="product-modal-info">
          <span class="product-category" id="product-modal-category"></span>
          <h2 id="product-modal-title" class="product-modal-title"></h2>
          <p class="product-modal-price" id="product-modal-price"></p>
          <p class="product-stock" id="product-modal-stock"></p>
          <p class="product-modal-desc" id="product-modal-desc"></p>

          <div id="product-modal-colors" class="product-modal-variant-row" hidden>
            <span class="product-modal-variant-label">Couleurs disponibles :</span>
            <div class="product-modal-swatches" id="product-modal-colors-list"></div>
          </div>
          <div id="product-modal-sizes" class="product-modal-variant-row" hidden>
            <span class="product-modal-variant-label">Tailles disponibles :</span>
            <div class="product-modal-swatches" id="product-modal-sizes-list"></div>
          </div>

          <div class="product-modal-actions">
            <button type="button" class="product-cart-btn" id="product-modal-add-cart">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
              <span class="btn-label">Ajouter au panier</span>
            </button>
            <button type="button" class="btn btn-primary" id="product-modal-buy-now">Acheter maintenant</button>
            <button type="button" class="product-order-btn" id="product-modal-whatsapp">Commander sur WhatsApp</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById("product-modal-close").addEventListener("click", closeProductModal);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeProductModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) closeProductModal();
  });

  // Zoom au survol : la photo s'agrandit et suit la position du curseur.
  const zoomFrame = document.getElementById("product-modal-zoom-frame");
  const mainImage = document.getElementById("product-modal-main-image");
  zoomFrame.addEventListener("mousemove", (e) => {
    const rect = zoomFrame.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    mainImage.style.transformOrigin = `${x}% ${y}%`;
  });
}

/** Affiche la galerie (miniatures) pour le produit courant */
function renderModalGallery(product) {
  currentModalGalleryImages = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : [product.image];
  currentModalGalleryIndex = 0;

  const thumbsContainer = document.getElementById("product-modal-thumbs");

  if (currentModalGalleryImages.length <= 1) {
    // Une seule photo : pas besoin de miniatures, juste l'image principale.
    thumbsContainer.innerHTML = "";
    thumbsContainer.hidden = true;
  } else {
    thumbsContainer.hidden = false;
    thumbsContainer.innerHTML = currentModalGalleryImages.map((src, i) => `
      <button type="button" class="product-modal-thumb${i === 0 ? " active" : ""}" data-index="${i}">
        <img src="${src}" alt="${product.name} — photo ${i + 1}">
      </button>
    `).join("");
    thumbsContainer.querySelectorAll(".product-modal-thumb").forEach(btn => {
      btn.addEventListener("click", () => setModalGalleryImage(Number(btn.dataset.index)));
    });
  }

  setModalGalleryImage(0);
}

function setModalGalleryImage(index) {
  currentModalGalleryIndex = index;
  const mainImage = document.getElementById("product-modal-main-image");
  mainImage.src = currentModalGalleryImages[index];
  document.querySelectorAll(".product-modal-thumb").forEach((btn, i) => {
    btn.classList.toggle("active", i === index);
  });
}

/** Ouvre la fiche produit détaillée pour un produit donné */
function openProductModal(product) {
  ensureProductModalExists();

  document.getElementById("product-modal-category").textContent = product.category;
  document.getElementById("product-modal-title").textContent = product.name;
  document.getElementById("product-modal-price").textContent = product.price;
  document.getElementById("product-modal-desc").textContent = product.description;

  // Disponibilité (reprend la même logique que la carte produit)
  const stockEl = document.getElementById("product-modal-stock");
  if (product.stock !== undefined && product.stock !== null) {
    stockEl.hidden = false;
    if (product.stock <= 0) {
      stockEl.textContent = "Rupture de stock";
      stockEl.className = "product-stock stock-out";
    } else if (product.stock <= 3) {
      stockEl.textContent = `Plus que ${product.stock} en stock`;
      stockEl.className = "product-stock stock-low";
    } else {
      stockEl.textContent = "En stock";
      stockEl.className = "product-stock stock-ok";
    }
  } else {
    stockEl.hidden = true;
  }

  // Couleurs / tailles (informatif ici ; le choix précis se fait dans la
  // fenêtre de commande WhatsApp, ouverte par le 3e bouton)
  const colorsRow = document.getElementById("product-modal-colors");
  if (Array.isArray(product.colors) && product.colors.length > 0) {
    document.getElementById("product-modal-colors-list").innerHTML =
      product.colors.map(c => `<span class="product-modal-swatch">${c}</span>`).join("");
    colorsRow.hidden = false;
  } else {
    colorsRow.hidden = true;
  }

  const sizesRow = document.getElementById("product-modal-sizes");
  if (Array.isArray(product.sizes) && product.sizes.length > 0) {
    document.getElementById("product-modal-sizes-list").innerHTML =
      product.sizes.map(s => `<span class="product-modal-swatch">${s}</span>`).join("");
    sizesRow.hidden = false;
  } else {
    sizesRow.hidden = true;
  }

  renderModalGallery(product);

  // ---- Actions ----
  const addCartBtn = document.getElementById("product-modal-add-cart");
  const newAddCartBtn = addCartBtn.cloneNode(true); // retire les anciens écouteurs (produit précédent)
  addCartBtn.replaceWith(newAddCartBtn);
  newAddCartBtn.disabled = product.stock === 0;
  newAddCartBtn.addEventListener("click", () => {
    addToCart(product);
    const label = newAddCartBtn.querySelector(".btn-label");
    const original = label.textContent;
    label.textContent = "Ajouté ✓";
    newAddCartBtn.classList.add("added");
    setTimeout(() => { label.textContent = original; newAddCartBtn.classList.remove("added"); }, 1200);
  });

  const buyNowBtn = document.getElementById("product-modal-buy-now");
  const newBuyNowBtn = buyNowBtn.cloneNode(true);
  buyNowBtn.replaceWith(newBuyNowBtn);
  newBuyNowBtn.disabled = product.stock === 0;
  newBuyNowBtn.addEventListener("click", () => {
    // "Acheter maintenant" = ajoute au panier puis emmène directement à la
    // page panier pour finaliser (choix du pays/ville et envoi WhatsApp).
    addToCart(product);
    window.location.href = "panier.html";
  });

  const whatsappBtn = document.getElementById("product-modal-whatsapp");
  const newWhatsappBtn = whatsappBtn.cloneNode(true);
  whatsappBtn.replaceWith(newWhatsappBtn);
  newWhatsappBtn.addEventListener("click", () => {
    closeProductModal();
    openOrderModal(product); // réutilise le flux complet (quantité, variante, livraison)
  });

  const overlay = document.getElementById("product-modal-overlay");
  overlay.hidden = false;
  document.body.classList.add("modal-open");
}

function closeProductModal() {
  const overlay = document.getElementById("product-modal-overlay");
  if (!overlay) return;
  overlay.hidden = true;
  document.body.classList.remove("modal-open");
}
