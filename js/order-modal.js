/* ==========================================================================
   AINA / TNTNANNAS BOUTIQUE — order-modal.js
   ==========================================================================
   Fenêtre ("modale") qui s'ouvre quand un client clique sur le bouton
   "Commander sur WhatsApp" d'UN produit (sur la page d'accueil).

   Elle demande :
   - la quantité (obligatoire, 1 par défaut)
   - la taille et/ou la couleur, UNIQUEMENT si le produit en propose
     (voir les tableaux "sizes" / "colors" dans js/script.js)
   - le pays de livraison + la ville (obligatoire), et le quartier si la
     ville choisie en propose (Antananarivo pour l'instant)
   - l'adresse, le nom, le téléphone et un commentaire (facultatifs mais
     recommandés : ils sont ajoutés au message WhatsApp s'ils sont remplis)

   Une fois validée, elle construit le message WhatsApp (voir
   buildSingleProductMessage dans js/cart.js) et ouvre la conversation.

   Ce fichier dépend de js/cart.js (SHIPPING_CONFIG, getShippingInfo,
   saveShippingInfo, buildSingleProductMessage, buildWhatsAppUrl et la
   constante WHATSAPP_NUMBER). Il doit donc être chargé après cart.js
   dans index.html.
   ========================================================================== */

let currentModalProduct = null; // produit actuellement affiché dans la modale
let currentModalQty = 1;        // quantité choisie par le client

/** Construit une seule fois le HTML de la modale et l'ajoute à la page.
 *  Appelé automatiquement au premier clic sur "Commander sur WhatsApp". */
function ensureOrderModalExists() {
  if (document.getElementById("order-modal-overlay")) return; // déjà créée

  const countryOptions = Object.keys(SHIPPING_CONFIG)
    .map(code => `<option value="${code}">${SHIPPING_CONFIG[code].label}</option>`)
    .join("");

  const overlay = document.createElement("div");
  overlay.id = "order-modal-overlay";
  overlay.className = "modal-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="order-modal-title">
      <button type="button" class="modal-close" id="order-modal-close" aria-label="Fermer la fenêtre">✕</button>

      <h2 id="order-modal-title" class="modal-title">Commander ce produit</h2>
      <p class="modal-product-name" id="modal-product-name"></p>
      <p class="modal-product-price" id="modal-product-price"></p>

      <div class="form-row">
        <label>Quantité</label>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" id="modal-qty-decrease" aria-label="Diminuer la quantité">−</button>
          <span id="modal-qty-value">1</span>
          <button type="button" class="qty-btn" id="modal-qty-increase" aria-label="Augmenter la quantité">+</button>
        </div>
      </div>

      <div class="form-row" id="modal-size-row" hidden>
        <label for="modal-size">Taille</label>
        <select id="modal-size" class="form-select"></select>
      </div>

      <div class="form-row" id="modal-color-row" hidden>
        <label for="modal-color">Couleur</label>
        <select id="modal-color" class="form-select"></select>
      </div>

      <hr class="modal-divider">

      <div class="form-row">
        <label for="modal-country">Pays de livraison</label>
        <select id="modal-country" class="form-select">
          <option value="">Sélectionnez un pays</option>
          ${countryOptions}
        </select>
      </div>

      <div class="form-row" id="modal-region-row" hidden>
        <label for="modal-region" id="modal-region-label">Ville</label>
        <select id="modal-region" class="form-select"></select>
      </div>

      <!-- Le quartier n'apparaît que pour certaines villes (Antananarivo
           pour l'instant) : voir SHIPPING_CONFIG.MG.neighborhoods dans
           js/cart.js pour ajouter des quartiers à une autre ville. -->
      <div class="form-row" id="modal-neighborhood-row" hidden>
        <label for="modal-neighborhood" id="modal-neighborhood-label">Quartier</label>
        <select id="modal-neighborhood" class="form-select"></select>
      </div>

      <!-- Le mode de réception (livraison à domicile / retrait au port)
           n'apparaît que pour les pays qui définissent "deliveryMethods"
           dans SHIPPING_CONFIG (actuellement l'Union des Comores). -->
      <div class="form-row" id="modal-delivery-method-row" hidden>
        <label for="modal-delivery-method" id="modal-delivery-method-label">Mode de réception</label>
        <select id="modal-delivery-method" class="form-select"></select>
      </div>

      <div class="form-row">
        <label for="modal-address">Adresse de livraison</label>
        <input type="text" id="modal-address" class="form-input" placeholder="Repère, numéro de rue…">
      </div>

      <div class="form-row">
        <label for="modal-name">Nom complet</label>
        <input type="text" id="modal-name" class="form-input" placeholder="Votre nom">
      </div>

      <div class="form-row">
        <label for="modal-phone">Téléphone</label>
        <input type="tel" id="modal-phone" class="form-input" placeholder="Votre numéro">
      </div>

      <div class="form-row">
        <label for="modal-comment">Commentaire (facultatif)</label>
        <textarea id="modal-comment" class="form-input" rows="2" placeholder="Une précision utile pour votre commande"></textarea>
      </div>

      <p class="form-error" id="modal-error" hidden>
        ⚠️ Merci de sélectionner votre pays de livraison avant d'envoyer la commande.
      </p>

      <a href="#" target="_blank" rel="noopener" class="btn btn-whatsapp modal-submit" id="modal-whatsapp-link">
        Envoyer la commande sur WhatsApp
      </a>
    </div>
  `;
  document.body.appendChild(overlay);

  // Fermeture : bouton ✕, clic sur le fond sombre, ou touche Échap.
  document.getElementById("order-modal-close").addEventListener("click", closeOrderModal);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeOrderModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) closeOrderModal();
  });

  wireOrderModalEvents();
}

/** Branche tous les événements interactifs de la modale (une seule fois) */
function wireOrderModalEvents() {
  document.getElementById("modal-qty-decrease").addEventListener("click", () => {
    if (currentModalQty > 1) currentModalQty -= 1;
    document.getElementById("modal-qty-value").textContent = currentModalQty;
    refreshOrderModalLink();
  });
  document.getElementById("modal-qty-increase").addEventListener("click", () => {
    currentModalQty += 1;
    document.getElementById("modal-qty-value").textContent = currentModalQty;
    refreshOrderModalLink();
  });

  document.getElementById("modal-size").addEventListener("change", refreshOrderModalLink);
  document.getElementById("modal-color").addEventListener("change", refreshOrderModalLink);

  const countrySelect = document.getElementById("modal-country");
  countrySelect.addEventListener("change", () => {
    document.getElementById("modal-error").hidden = true;
    populateModalRegions(countrySelect.value, "");
    populateModalNeighborhoods(countrySelect.value, "", "");
    populateModalDeliveryMethods(countrySelect.value, "");
    refreshOrderModalLink();
  });
  document.getElementById("modal-region").addEventListener("change", () => {
    const countryCode = document.getElementById("modal-country").value;
    const cityName = document.getElementById("modal-region").value;
    populateModalNeighborhoods(countryCode, cityName, "");
    refreshOrderModalLink();
  });
  document.getElementById("modal-neighborhood").addEventListener("change", refreshOrderModalLink);
  document.getElementById("modal-delivery-method").addEventListener("change", refreshOrderModalLink);
  document.getElementById("modal-address").addEventListener("input", refreshOrderModalLink);
  document.getElementById("modal-name").addEventListener("input", refreshOrderModalLink);
  document.getElementById("modal-phone").addEventListener("input", refreshOrderModalLink);
  document.getElementById("modal-comment").addEventListener("input", refreshOrderModalLink);

  document.getElementById("modal-whatsapp-link").addEventListener("click", (e) => {
    if (!countrySelect.value) {
      e.preventDefault();
      document.getElementById("modal-error").hidden = false;
      countrySelect.focus();
      return;
    }
    // Commande valide : on mémorise les coordonnées du client pour la
    // prochaine fois (panier ou future commande rapide), puis on laisse
    // le lien WhatsApp s'ouvrir normalement (target="_blank").
    persistModalShippingInfo();
    const config = SHIPPING_CONFIG[countrySelect.value];
    addOrderHistoryEntry({
      type: "produit",
      items: [`${currentModalProduct.name} x${currentModalQty}`],
      total: currentModalProduct.price,
      country: config ? config.label : countrySelect.value
    });
    setTimeout(closeOrderModal, 300);
  });
}

/** Remplit le sélecteur région/île selon le pays choisi dans la modale */
function populateModalRegions(countryCode, selectedRegion) {
  const regionRow = document.getElementById("modal-region-row");
  const regionSelect = document.getElementById("modal-region");
  const regionLabel = document.getElementById("modal-region-label");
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

/** Affiche (ou masque) le sélecteur de quartier selon la ville choisie dans
 *  la modale. Ne s'affiche que si la config du pays définit des quartiers
 *  pour cette ville précise (voir SHIPPING_CONFIG.MG.neighborhoods). */
function populateModalNeighborhoods(countryCode, cityName, selectedNeighborhood) {
  const row = document.getElementById("modal-neighborhood-row");
  const select = document.getElementById("modal-neighborhood");
  const label = document.getElementById("modal-neighborhood-label");
  const config = SHIPPING_CONFIG[countryCode];
  const list = config && config.neighborhoods ? config.neighborhoods[cityName] : null;

  if (!list || list.length === 0) {
    row.hidden = true;
    select.innerHTML = "";
    return;
  }
  label.textContent = config.neighborhoodFieldLabel || "Quartier";
  select.innerHTML = list
    .map(n => `<option value="${n}"${n === selectedNeighborhood ? " selected" : ""}>${n}</option>`)
    .join("");
  row.hidden = false;
}

/** Affiche (ou masque) le choix du mode de réception dans la modale, selon
 *  le pays. Ne s'affiche que si la config du pays définit "deliveryMethods"
 *  (voir SHIPPING_CONFIG.KM dans js/cart.js). */
function populateModalDeliveryMethods(countryCode, selectedMethod) {
  const row = document.getElementById("modal-delivery-method-row");
  const select = document.getElementById("modal-delivery-method");
  const label = document.getElementById("modal-delivery-method-label");
  const config = SHIPPING_CONFIG[countryCode];
  const list = config ? config.deliveryMethods : null;

  if (!list || list.length === 0) {
    row.hidden = true;
    select.innerHTML = "";
    return;
  }
  label.textContent = config.deliveryMethodFieldLabel || "Mode de réception";
  select.innerHTML = list
    .map(m => `<option value="${m}"${m === selectedMethod ? " selected" : ""}>${m}</option>`)
    .join("");
  row.hidden = false;
}

/** Relit tous les champs du formulaire et reconstruit le lien WhatsApp */
function refreshOrderModalLink() {
  if (!currentModalProduct) return;

  const size = document.getElementById("modal-size-row").hidden
    ? ""
    : document.getElementById("modal-size").value;
  const color = document.getElementById("modal-color-row").hidden
    ? ""
    : document.getElementById("modal-color").value;

  const shipping = {
    country: document.getElementById("modal-country").value,
    region: document.getElementById("modal-region").value || "",
    neighborhood: document.getElementById("modal-neighborhood-row").hidden
      ? ""
      : (document.getElementById("modal-neighborhood").value || ""),
    deliveryMethod: document.getElementById("modal-delivery-method-row").hidden
      ? ""
      : (document.getElementById("modal-delivery-method").value || ""),
    address: document.getElementById("modal-address").value.trim(),
    name: document.getElementById("modal-name").value.trim(),
    phone: document.getElementById("modal-phone").value.trim(),
    comment: document.getElementById("modal-comment").value.trim()
  };

  const message = buildSingleProductMessage(currentModalProduct, {
    qty: currentModalQty,
    size,
    color,
    shipping
  });

  document.getElementById("modal-whatsapp-link").href = buildWhatsAppUrl(WHATSAPP_NUMBER, message);
}

/** Enregistre les coordonnées saisies dans la modale pour les réutiliser
 *  automatiquement (panier, prochaine commande rapide) */
function persistModalShippingInfo() {
  saveShippingInfo({
    country: document.getElementById("modal-country").value,
    region: document.getElementById("modal-region").value || "",
    neighborhood: document.getElementById("modal-neighborhood-row").hidden
      ? ""
      : (document.getElementById("modal-neighborhood").value || ""),
    deliveryMethod: document.getElementById("modal-delivery-method-row").hidden
      ? ""
      : (document.getElementById("modal-delivery-method").value || ""),
    address: document.getElementById("modal-address").value.trim(),
    name: document.getElementById("modal-name").value.trim(),
    phone: document.getElementById("modal-phone").value.trim(),
    comment: document.getElementById("modal-comment").value.trim()
  });
}

/** Ouvre la modale de commande pour un produit donné */
function openOrderModal(product) {
  ensureOrderModalExists();
  currentModalProduct = product;
  currentModalQty = 1;

  document.getElementById("modal-product-name").textContent = product.name;
  document.getElementById("modal-product-price").textContent = product.price;
  document.getElementById("modal-qty-value").textContent = "1";
  document.getElementById("modal-error").hidden = true;

  // Taille : uniquement si le produit définit un tableau "sizes" non vide
  const sizeRow = document.getElementById("modal-size-row");
  const sizeSelect = document.getElementById("modal-size");
  if (Array.isArray(product.sizes) && product.sizes.length > 0) {
    sizeSelect.innerHTML = product.sizes.map(s => `<option value="${s}">${s}</option>`).join("");
    sizeRow.hidden = false;
  } else {
    sizeSelect.innerHTML = "";
    sizeRow.hidden = true;
  }

  // Couleur : uniquement si le produit définit un tableau "colors" non vide
  const colorRow = document.getElementById("modal-color-row");
  const colorSelect = document.getElementById("modal-color");
  if (Array.isArray(product.colors) && product.colors.length > 0) {
    colorSelect.innerHTML = product.colors.map(c => `<option value="${c}">${c}</option>`).join("");
    colorRow.hidden = false;
  } else {
    colorSelect.innerHTML = "";
    colorRow.hidden = true;
  }

  // Pré-remplissage des champs de livraison/client avec ce que le client
  // avait déjà renseigné précédemment (panier ou commande rapide).
  const saved = getShippingInfo();
  const countrySelect = document.getElementById("modal-country");
  countrySelect.value = SHIPPING_CONFIG[saved.country] ? saved.country : "";
  populateModalRegions(countrySelect.value, saved.region);
  populateModalNeighborhoods(countrySelect.value, saved.region, saved.neighborhood);
  populateModalDeliveryMethods(countrySelect.value, saved.deliveryMethod);
  document.getElementById("modal-address").value = saved.address || "";
  document.getElementById("modal-name").value = saved.name || "";
  document.getElementById("modal-phone").value = saved.phone || "";
  document.getElementById("modal-comment").value = saved.comment || "";

  refreshOrderModalLink();

  const overlay = document.getElementById("order-modal-overlay");
  overlay.hidden = false;
  document.body.classList.add("modal-open");
  countrySelect.focus();
}

/** Ferme la modale de commande */
function closeOrderModal() {
  const overlay = document.getElementById("order-modal-overlay");
  if (!overlay) return;
  overlay.hidden = true;
  document.body.classList.remove("modal-open");
  currentModalProduct = null;
}
