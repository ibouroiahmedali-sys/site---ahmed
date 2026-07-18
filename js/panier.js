/* ==========================================================================
   AINA / TNTNANNAS BOUTIQUE — panier.js
   Affiche le contenu du panier, le formulaire de livraison (pays / ville /
   quartier / adresse) et calcule le total (produits + frais de livraison)
   sur panier.html.
   ========================================================================== */

/* Le numéro WhatsApp est défini une seule fois, dans js/cart.js
   (constante WHATSAPP_NUMBER), et réutilisé ici automatiquement. */

const cartContainer = document.getElementById("cart-container");

function renderCartPage() {
  const cart = getCart();

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="cart-empty">
        <p>Votre panier est vide pour le moment.</p>
        <a href="index.html#catalogue" class="btn btn-primary">Voir la boutique</a>
      </div>
    `;
    return;
  }

  const itemsHtml = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">${item.price}</p>
      </div>
      <div class="cart-item-qty">
        <button type="button" class="qty-btn" data-action="decrease" aria-label="Diminuer la quantité">−</button>
        <span>${item.qty}</span>
        <button type="button" class="qty-btn" data-action="increase" aria-label="Augmenter la quantité">+</button>
      </div>
      <button type="button" class="cart-remove" data-action="remove" aria-label="Retirer ${item.name}">✕</button>
    </div>
  `).join("");

  /* Construit dynamiquement les options du sélecteur de pays à partir de
     SHIPPING_CONFIG (js/cart.js) : ajouter un pays là-bas suffit à le faire
     apparaître ici automatiquement. */
  const countryOptions = Object.keys(SHIPPING_CONFIG)
    .map(code => `<option value="${code}">${SHIPPING_CONFIG[code].label}</option>`)
    .join("");

  cartContainer.innerHTML = `
    <div class="cart-list">${itemsHtml}</div>

    <div class="shipping-section">
      <h2 class="shipping-title">Livraison</h2>
      <p class="section-subtitle" style="margin:0 0 1.2em">
        Disponible à Madagascar et dans l'Union des Comores.
      </p>

      <div class="form-row">
        <label for="ship-country">Pays de livraison</label>
        <select id="ship-country" class="form-select">
          <option value="">Sélectionnez un pays</option>
          ${countryOptions}
        </select>
      </div>

      <div class="form-row" id="ship-region-row" hidden>
        <label for="ship-region" id="ship-region-label">Ville</label>
        <select id="ship-region" class="form-select"></select>
      </div>

      <!-- Le quartier n'apparaît que pour certaines villes (Antananarivo
           pour l'instant) : voir SHIPPING_CONFIG.MG.neighborhoods dans
           js/cart.js pour ajouter des quartiers à une autre ville. -->
      <div class="form-row" id="ship-neighborhood-row" hidden>
        <label for="ship-neighborhood" id="ship-neighborhood-label">Quartier</label>
        <select id="ship-neighborhood" class="form-select"></select>
      </div>

      <!-- Le mode de réception (livraison à domicile / retrait au port)
           n'apparaît que pour les pays qui définissent "deliveryMethods"
           dans SHIPPING_CONFIG (actuellement l'Union des Comores). -->
      <div class="form-row" id="ship-delivery-method-row" hidden>
        <label for="ship-delivery-method" id="ship-delivery-method-label">Mode de réception</label>
        <select id="ship-delivery-method" class="form-select"></select>
      </div>

      <div class="form-row">
        <label for="ship-address">Adresse précise (repère, numéro de rue…)</label>
        <input type="text" id="ship-address" class="form-input" placeholder="Ex : près de la pharmacie, portail bleu">
      </div>

      <div class="form-row">
        <label for="ship-name">Nom complet</label>
        <input type="text" id="ship-name" class="form-input" placeholder="Votre nom">
      </div>

      <div class="form-row">
        <label for="ship-phone">Téléphone</label>
        <input type="tel" id="ship-phone" class="form-input" placeholder="Votre numéro">
      </div>

      <div class="form-row">
        <label for="ship-comment">Commentaire (facultatif)</label>
        <textarea id="ship-comment" class="form-input" rows="2" placeholder="Une précision utile pour votre commande"></textarea>
      </div>

      <p class="form-error" id="ship-error" hidden>
        ⚠️ Merci de sélectionner votre pays de livraison avant de commander.
      </p>
    </div>

    <div class="cart-summary">
      <p class="cart-line">Sous-total produits : <strong id="products-subtotal"></strong></p>
      <p class="cart-line" id="fee-line" hidden>
        Frais de livraison (<span id="fee-country-label"></span>) : <strong id="fee-amount"></strong>
      </p>
      <p class="cart-total">Total estimé : <strong id="grand-total"></strong></p>
      <div class="cart-summary-actions">
        <button type="button" class="btn btn-outline" id="clear-cart-btn">Vider le panier</button>
        <a href="#" target="_blank" rel="noopener" class="btn btn-whatsapp" id="whatsapp-order-btn">Commander tout le panier sur WhatsApp</a>
      </div>
    </div>
  `;

  wireQuantityControls();
  wireShippingForm(cart);
}

/** Branche les boutons +/- et de suppression de chaque ligne du panier */
function wireQuantityControls() {
  cartContainer.querySelectorAll(".cart-item").forEach(row => {
    const id = Number(row.dataset.id);
    row.querySelector('[data-action="increase"]').addEventListener("click", () => {
      updateQty(id, 1);
      renderCartPage();
    });
    row.querySelector('[data-action="decrease"]').addEventListener("click", () => {
      updateQty(id, -1);
      renderCartPage();
    });
    row.querySelector('[data-action="remove"]').addEventListener("click", () => {
      removeFromCart(id);
      renderCartPage();
    });
  });

  document.getElementById("clear-cart-btn").addEventListener("click", () => {
    clearCart();
    renderCartPage();
  });
}

/** Initialise le formulaire de livraison, restaure la sélection précédente et branche les événements */
function wireShippingForm(cart) {
  const countrySelect = document.getElementById("ship-country");
  const regionRow = document.getElementById("ship-region-row");
  const regionSelect = document.getElementById("ship-region");
  const regionLabel = document.getElementById("ship-region-label");
  const neighborhoodRow = document.getElementById("ship-neighborhood-row");
  const neighborhoodSelect = document.getElementById("ship-neighborhood");
  const neighborhoodLabel = document.getElementById("ship-neighborhood-label");
  const deliveryMethodRow = document.getElementById("ship-delivery-method-row");
  const deliveryMethodSelect = document.getElementById("ship-delivery-method");
  const deliveryMethodLabel = document.getElementById("ship-delivery-method-label");
  const addressInput = document.getElementById("ship-address");
  const nameInput = document.getElementById("ship-name");
  const phoneInput = document.getElementById("ship-phone");
  const commentInput = document.getElementById("ship-comment");
  const errorMsg = document.getElementById("ship-error");

  const saved = getShippingInfo();

  /** Remplit le sélecteur de ville selon le pays choisi */
  function populateRegions(countryCode, selectedRegion) {
    const config = SHIPPING_CONFIG[countryCode];
    if (!config) {
      regionRow.hidden = true;
      regionSelect.innerHTML = "";
      return;
    }
    regionLabel.textContent = config.regionFieldLabel;
    regionSelect.innerHTML = config.regions
      .map(r => `<option value="${r}"${r === selectedRegion ? " selected" : ""}>${r}</option>`)
      .join("");
    regionRow.hidden = false;
  }

  /** Affiche (ou masque) le sélecteur de quartier selon la ville choisie.
   *  Ne s'affiche que si la config du pays définit des quartiers pour
   *  cette ville précise (voir SHIPPING_CONFIG.MG.neighborhoods). */
  function populateNeighborhoods(countryCode, cityName, selectedNeighborhood) {
    const config = SHIPPING_CONFIG[countryCode];
    const list = config && config.neighborhoods ? config.neighborhoods[cityName] : null;

    if (!list || list.length === 0) {
      neighborhoodRow.hidden = true;
      neighborhoodSelect.innerHTML = "";
      return;
    }
    neighborhoodLabel.textContent = config.neighborhoodFieldLabel || "Quartier";
    neighborhoodSelect.innerHTML = list
      .map(n => `<option value="${n}"${n === selectedNeighborhood ? " selected" : ""}>${n}</option>`)
      .join("");
    neighborhoodRow.hidden = false;
  }

  /** Affiche (ou masque) le choix du mode de réception selon le pays.
   *  Ne s'affiche que si la config du pays définit "deliveryMethods"
   *  (voir SHIPPING_CONFIG.KM dans js/cart.js). */
  function populateDeliveryMethods(countryCode, selectedMethod) {
    const config = SHIPPING_CONFIG[countryCode];
    const list = config ? config.deliveryMethods : null;

    if (!list || list.length === 0) {
      deliveryMethodRow.hidden = true;
      deliveryMethodSelect.innerHTML = "";
      return;
    }
    deliveryMethodLabel.textContent = config.deliveryMethodFieldLabel || "Mode de réception";
    deliveryMethodSelect.innerHTML = list
      .map(m => `<option value="${m}"${m === selectedMethod ? " selected" : ""}>${m}</option>`)
      .join("");
    deliveryMethodRow.hidden = false;
  }

  /** Recalcule les totaux affichés + reconstruit le lien WhatsApp */
  function updateSummary() {
    const productsTotal = cart.reduce((sum, item) => sum + parsePriceToNumber(item.price) * item.qty, 0);
    const countryCode = countrySelect.value;
    const config = SHIPPING_CONFIG[countryCode];
    const fee = config ? config.baseFee : 0;
    const grandTotal = productsTotal + fee;

    document.getElementById("products-subtotal").textContent = formatAriary(productsTotal);

    const feeLine = document.getElementById("fee-line");
    if (config) {
      feeLine.hidden = false;
      document.getElementById("fee-country-label").textContent = config.label;
      document.getElementById("fee-amount").textContent = formatAriary(fee);
    } else {
      feeLine.hidden = true;
    }

    document.getElementById("grand-total").textContent = formatAriary(grandTotal);

    const shippingInfo = {
      country: countryCode,
      region: regionSelect.value || "",
      neighborhood: neighborhoodRow.hidden ? "" : (neighborhoodSelect.value || ""),
      deliveryMethod: deliveryMethodRow.hidden ? "" : (deliveryMethodSelect.value || ""),
      address: addressInput.value.trim(),
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      comment: commentInput.value.trim()
    };
    saveShippingInfo(shippingInfo);

    const message = buildCartWhatsAppMessage(cart, shippingInfo);
    document.getElementById("whatsapp-order-btn").href = buildWhatsAppUrl(WHATSAPP_NUMBER, message);
  }

  /* Restaure la sélection précédente si elle correspond à un pays connu */
  if (saved.country && SHIPPING_CONFIG[saved.country]) {
    countrySelect.value = saved.country;
    populateRegions(saved.country, saved.region);
    populateNeighborhoods(saved.country, saved.region, saved.neighborhood);
    populateDeliveryMethods(saved.country, saved.deliveryMethod);
  }
  if (saved.address) addressInput.value = saved.address;
  if (saved.name) nameInput.value = saved.name;
  if (saved.phone) phoneInput.value = saved.phone;
  if (saved.comment) commentInput.value = saved.comment;

  countrySelect.addEventListener("change", () => {
    errorMsg.hidden = true;
    populateRegions(countrySelect.value, "");
    populateNeighborhoods(countrySelect.value, "", "");
    populateDeliveryMethods(countrySelect.value, "");
    updateSummary();
  });
  regionSelect.addEventListener("change", () => {
    populateNeighborhoods(countrySelect.value, regionSelect.value, "");
    updateSummary();
  });
  neighborhoodSelect.addEventListener("change", updateSummary);
  deliveryMethodSelect.addEventListener("change", updateSummary);
  addressInput.addEventListener("input", updateSummary);
  nameInput.addEventListener("input", updateSummary);
  phoneInput.addEventListener("input", updateSummary);
  commentInput.addEventListener("input", updateSummary);

  updateSummary();

  /* Empêche l'envoi de la commande tant qu'aucun pays n'est sélectionné */
  document.getElementById("whatsapp-order-btn").addEventListener("click", (e) => {
    if (!countrySelect.value) {
      e.preventDefault();
      errorMsg.hidden = false;
      countrySelect.focus();
      return;
    }
    // Commande valide : on garde une trace locale (historique visible dans
    // "Mon compte", sur cet appareil uniquement — voir js/cart.js).
    const productsTotal = cart.reduce((sum, item) => sum + parsePriceToNumber(item.price) * item.qty, 0);
    const config = SHIPPING_CONFIG[countrySelect.value];
    const fee = config ? config.baseFee : 0;
    addOrderHistoryEntry({
      type: "panier",
      items: cart.map(item => `${item.name} x${item.qty}`),
      total: formatAriary(productsTotal + fee),
      country: config ? config.label : countrySelect.value
    });
  });
}

renderCartPage();
