/* ==========================================================================
   AINA / TNTNANNAS BOUTIQUE — compte.js
   ==========================================================================
   Logique de compte.html : profil (nom/téléphone), adresses enregistrées,
   historique local des commandes.

   Rappel important (voir aussi le README) : rien ici n'est un "compte"
   protégé par mot de passe. Tout est stocké uniquement dans le navigateur
   du client (localStorage), pour lui éviter de tout retaper à chaque
   commande. Voir js/cart.js pour les fonctions de stockage
   (getSavedAddresses, addSavedAddress, getOrderHistory, etc.).
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initProfileForm();
  initAddressForm();
  renderAddressList();
  renderOrderHistory();
});

/* ==========================================================================
   PROFIL (nom, téléphone) — réutilise le même stockage que le panier/la
   commande rapide (getShippingInfo/saveShippingInfo), pour que les
   informations soient cohérentes partout sur le site.
   ========================================================================== */
function initProfileForm() {
  const nameInput = document.getElementById("profile-name");
  const phoneInput = document.getElementById("profile-phone");
  if (!nameInput) return;

  const saved = getShippingInfo();
  nameInput.value = saved.name || "";
  phoneInput.value = saved.phone || "";

  document.getElementById("save-profile-btn").addEventListener("click", () => {
    saveShippingInfo({
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim()
    });
    const confirmMsg = document.getElementById("profile-saved-confirm");
    confirmMsg.hidden = false;
    setTimeout(() => { confirmMsg.hidden = true; }, 2000);
  });
}

/* ==========================================================================
   ADRESSES ENREGISTRÉES
   ========================================================================== */
function initAddressForm() {
  const countrySelect = document.getElementById("addr-country");
  if (!countrySelect) return;

  countrySelect.innerHTML = '<option value="">Sélectionnez un pays</option>' +
    Object.keys(SHIPPING_CONFIG).map(code => `<option value="${code}">${SHIPPING_CONFIG[code].label}</option>`).join("");

  const regionRow = document.getElementById("addr-region-row");
  const regionSelect = document.getElementById("addr-region");
  const regionLabel = document.getElementById("addr-region-label");

  countrySelect.addEventListener("change", () => {
    const config = SHIPPING_CONFIG[countrySelect.value];
    if (!config) {
      regionRow.hidden = true;
      regionSelect.innerHTML = "";
      return;
    }
    regionLabel.textContent = config.regionFieldLabel;
    regionSelect.innerHTML = config.regions.map(r => `<option value="${r}">${r}</option>`).join("");
    regionRow.hidden = false;
  });

  document.getElementById("add-address-btn").addEventListener("click", () => {
    const label = document.getElementById("addr-label").value.trim();
    const country = countrySelect.value;
    const region = regionSelect.value;
    const details = document.getElementById("addr-details").value.trim();

    if (!label || !country) {
      alert("Merci d'indiquer au moins un libellé et un pays pour cette adresse.");
      return;
    }

    addSavedAddress({
      label,
      country,
      countryLabel: SHIPPING_CONFIG[country] ? SHIPPING_CONFIG[country].label : country,
      region,
      details
    });

    document.getElementById("addr-label").value = "";
    document.getElementById("addr-details").value = "";
    regionRow.hidden = true;
    countrySelect.value = "";

    renderAddressList();
  });
}

function renderAddressList() {
  const container = document.getElementById("address-list");
  if (!container) return;
  const addresses = getSavedAddresses();

  if (addresses.length === 0) {
    container.innerHTML = `<p class="admin-empty">Aucune adresse enregistrée pour le moment.</p>`;
    return;
  }

  container.innerHTML = addresses.map(addr => `
    <div class="admin-category-row" data-id="${addr.id}">
      <div>
        <strong>${addr.label}</strong> — ${addr.countryLabel || addr.country}${addr.region ? ", " + addr.region : ""}
        ${addr.details ? `<br><span style="color:var(--color-text-light); font-size:0.85rem;">${addr.details}</span>` : ""}
      </div>
      <button type="button" class="btn btn-outline draft-remove-btn address-remove-btn" data-id="${addr.id}" style="flex-shrink:0">Retirer</button>
    </div>
  `).join("");

  container.querySelectorAll(".address-remove-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      removeSavedAddress(Number(btn.dataset.id));
      renderAddressList();
    });
  });
}

/* ==========================================================================
   HISTORIQUE LOCAL DES COMMANDES
   ========================================================================== */
function renderOrderHistory() {
  const container = document.getElementById("order-history-list");
  if (!container) return;
  const history = getOrderHistory();

  if (history.length === 0) {
    container.innerHTML = `<p class="admin-empty">Aucune commande envoyée depuis cet appareil pour le moment.</p>`;
    return;
  }

  container.innerHTML = history.map(entry => {
    const date = new Date(entry.date);
    const dateLabel = date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
    return `
      <div class="admin-category-row" style="align-items:flex-start; flex-direction:column; gap:6px;">
        <strong>${dateLabel}</strong>
        <span>${entry.items.join(", ")}</span>
        <span style="color:var(--color-text-light); font-size:0.85rem;">
          ${entry.country ? entry.country + " · " : ""}Total : ${entry.total}
        </span>
      </div>
    `;
  }).join("");
}
