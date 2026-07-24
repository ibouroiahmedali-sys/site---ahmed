/* ==========================================================================
   AINA / TNTNANNAS BOUTIQUE — admin.js
   ==========================================================================
   Logique du Tableau de bord (dashboard.html uniquement) :
   1. Une barrière nom d'utilisateur + mot de passe (protection basique,
      voir avertissement affiché sur la page et dans le README).
   2. Un formulaire pour préparer un nouveau produit, ou modifier/supprimer
      un produit déjà publié (acheté par la boutique ou fournisseur).
   3. Une gestion simple des icônes de catégories.
   4. Un panneau de paramètres du site (numéro WhatsApp, email, frais de
      livraison).
   5. Une zone qui génère automatiquement le code à copier-coller dans les
      bons fichiers pour appliquer réellement tous ces changements.

   IMPORTANT — à bien comprendre (voir aussi le README, section 9) :
   Ce site est 100% statique (pas de serveur, pas de base de données). Rien
   de ce qui est fait ici n'est "publié en direct" pour vos clients : tout
   est stocké uniquement dans VOTRE navigateur (localStorage), et il faut
   copier le code généré dans les fichiers du site, puis republier, pour
   que les changements soient réellement visibles. Ce panneau ne peut donc
   pas afficher de vraies commandes clients (il n'en existe aucune : elles
   partent directement sur WhatsApp, jamais stockées par le site) ni faire
   baisser un stock automatiquement à chaque vente.
   ========================================================================== */

/* ---- 1. Identifiants administrateur ------------------------------------
   Changez ces valeurs pour les vôtres. Rappel important : cette protection
   est uniquement côté navigateur, donc visible par quiconque regarde le
   code source du site — ce n'est pas une vraie sécurité serveur, juste un
   frein pour les visiteurs non avertis. */
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "TntnAnnas2026";

const ADMIN_SESSION_KEY = "tntnannas_admin_session";
const ADMIN_DRAFTS_KEY = "tntnannas_admin_drafts";       // nouveaux produits à ajouter
const ADMIN_EDITS_KEY = "tntnannas_admin_edits";         // modifications de produits existants
const ADMIN_DELETES_KEY = "tntnannas_admin_deletes";     // suppressions demandées
const ADMIN_CATEGORY_ICONS_KEY = "tntnannas_admin_category_icons"; // icônes modifiées

/* ==========================================================================
   BARRIÈRE NOM D'UTILISATEUR + MOT DE PASSE
   ========================================================================== */
function initAdminGate() {
  const gate = document.getElementById("admin-gate");
  const panel = document.getElementById("admin-panel");
  if (!gate || !panel) return; // pas sur dashboard.html

  // Session déjà validée dans cet onglet -> on saute directement au panneau
  if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
    showAdminPanel();
  }

  document.getElementById("admin-gate-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const enteredUser = document.getElementById("admin-username").value.trim();
    const enteredPass = document.getElementById("admin-password").value;
    const errorMsg = document.getElementById("admin-gate-error");

    if (enteredUser === ADMIN_USERNAME && enteredPass === ADMIN_PASSWORD) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      errorMsg.hidden = true;
      showAdminPanel();
    } else {
      errorMsg.hidden = false;
    }
  });

  const logoutBtn = document.getElementById("admin-logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      document.getElementById("admin-panel").hidden = true;
      document.getElementById("admin-gate").hidden = false;
      document.getElementById("admin-username").value = "";
      document.getElementById("admin-password").value = "";
    });
  }
}

function showAdminPanel() {
  document.getElementById("admin-gate").hidden = true;
  document.getElementById("admin-panel").hidden = false;
  refreshAdminPanel();
}

/* ==========================================================================
   STOCKAGE LOCAL : brouillons, modifications, suppressions, icônes
   ========================================================================== */
function readLocalList(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error(`Erreur de lecture (${key}) :`, err);
    return [];
  }
}
function writeLocalList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (err) {
    console.error(`Erreur d'enregistrement (${key}) :`, err);
  }
}

const getDrafts = () => readLocalList(ADMIN_DRAFTS_KEY);
const saveDrafts = (list) => writeLocalList(ADMIN_DRAFTS_KEY, list);
const getEdits = () => readLocalList(ADMIN_EDITS_KEY);
const saveEdits = (list) => writeLocalList(ADMIN_EDITS_KEY, list);
const getDeletes = () => readLocalList(ADMIN_DELETES_KEY);
const saveDeletes = (list) => writeLocalList(ADMIN_DELETES_KEY, list);

function getCategoryIconOverrides() {
  try {
    const raw = localStorage.getItem(ADMIN_CATEGORY_ICONS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    return {};
  }
}
function saveCategoryIconOverrides(map) {
  localStorage.setItem(ADMIN_CATEGORY_ICONS_KEY, JSON.stringify(map));
}

/* ==========================================================================
   RAFRAÎCHIT TOUT LE PANNEAU
   ========================================================================== */
function refreshAdminPanel() {
  renderDashboardStats();
  populateCategoryDatalist();
  renderDraftList();
  renderPublishedList();
  renderCategoryManager();
  prefillSettingsForm();
  renderGeneratedCode();
}

/** Statistiques rapides du catalogue actuel + des changements en attente */
function renderDashboardStats() {
  const statsContainer = document.getElementById("dashboard-stats");
  if (!statsContainer) return;

  const categoryCount = new Set(products.map(p => p.category)).size;
  const countryCount = Object.keys(SHIPPING_CONFIG).length;
  const pendingCount = getDrafts().length + getEdits().length + getDeletes().length;

  statsContainer.innerHTML = `
    <div class="dashboard-stat">
      <p class="dashboard-stat-value">${products.length}</p>
      <p class="dashboard-stat-label">Produits publiés</p>
    </div>
    <div class="dashboard-stat">
      <p class="dashboard-stat-value">${categoryCount}</p>
      <p class="dashboard-stat-label">Catégories</p>
    </div>
    <div class="dashboard-stat">
      <p class="dashboard-stat-value">${countryCount}</p>
      <p class="dashboard-stat-label">Destinations de livraison</p>
    </div>
    <div class="dashboard-stat">
      <p class="dashboard-stat-value">${pendingCount}</p>
      <p class="dashboard-stat-label">Changements en attente</p>
    </div>
  `;
}

/** Suggestions de catégories existantes dans le champ "Catégorie" du formulaire */
function populateCategoryDatalist() {
  const list = document.getElementById("pf-category-list");
  if (!list) return;
  const categories = [...new Set(products.map(p => p.category))];
  list.innerHTML = categories.map(c => `<option value="${c}"></option>`).join("");
}

/* ==========================================================================
   FORMULAIRE PRODUIT (ajout ET modification, selon pf-edit-id)
   ========================================================================== */
function initProductForm() {
  const form = document.getElementById("product-form");
  if (!form) return;

  form.querySelectorAll('input[name="pf-source"]').forEach(radio => {
    radio.addEventListener("change", () => {
      const supplierRow = document.getElementById("pf-supplier-row");
      supplierRow.hidden = document.querySelector('input[name="pf-source"]:checked').value !== "fournisseur";
    });
  });

  document.getElementById("pf-cancel-edit-btn").addEventListener("click", () => {
    exitEditMode();
  });

  initImagePicker();

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const source = document.querySelector('input[name="pf-source"]:checked').value;
    const colors = document.getElementById("pf-colors").value
      .split(",").map(s => s.trim()).filter(Boolean);
    const sizes = document.getElementById("pf-sizes").value
      .split(",").map(s => s.trim()).filter(Boolean);
    const stockValue = document.getElementById("pf-stock").value.trim();
    const editId = document.getElementById("pf-edit-id").value;

    const productData = {
      id: editId ? Number(editId) : Date.now(),
      name: document.getElementById("pf-name").value.trim(),
      category: document.getElementById("pf-category").value.trim(),
      price: document.getElementById("pf-price").value.trim(),
      description: document.getElementById("pf-description").value.trim(),
      image: document.getElementById("pf-image").value.trim() || "images/mon-produit.jpg",
      stock: stockValue === "" ? undefined : Number(stockValue),
      colors: colors.length ? colors : undefined,
      sizes: sizes.length ? sizes : undefined,
      badge: document.getElementById("pf-badge").value || undefined,
      source: source,
      supplierName: source === "fournisseur"
        ? document.getElementById("pf-supplier").value.trim()
        : undefined
    };

    if (editId) {
      // Modification d'un produit déjà publié : on stocke la nouvelle
      // version, remplaçant toute modification précédente du même produit.
      const edits = getEdits().filter(p => p.id !== productData.id);
      edits.push(productData);
      saveEdits(edits);
    } else {
      const drafts = getDrafts();
      drafts.push(productData);
      saveDrafts(drafts);
    }

    exitEditMode();
    form.reset();
    document.getElementById("pf-supplier-row").hidden = true;
    document.getElementById("image-picker-preview").hidden = true;
    refreshAdminPanel();
  });
}

/** Transforme un nom de fichier en nom "propre" pour le web : minuscules,
 *  espaces/accents remplacés par des tirets. Ex : "Sac Été 2.JPG" -> "sac-ete-2.jpg" */
function slugifyFilename(filename) {
  const dotIndex = filename.lastIndexOf(".");
  const base = dotIndex > -1 ? filename.slice(0, dotIndex) : filename;
  const ext = dotIndex > -1 ? filename.slice(dotIndex + 1).toLowerCase() : "jpg";
  const slug = base
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // retire les accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "image"}.${ext}`;
}

/** Sélecteur de fichier "Choisir une photo depuis mon ordinateur" du
 *  formulaire produit : affiche un aperçu et pré-remplit le champ "Chemin
 *  de l'image" avec le nom du fichier, nettoyé pour le web.
 *
 *  Important (voir aussi le README) : le navigateur ne peut pas copier ce
 *  fichier tout seul dans le dossier images/ du projet, pour des raisons de
 *  sécurité — aucun site ne peut écrire directement sur le disque de son
 *  visiteur. Il faut donc copier vous-même le fichier choisi dans images/,
 *  avec exactement le nom indiqué dans l'aide affichée après sélection. */
function initImagePicker() {
  const fileInput = document.getElementById("pf-image-file");
  const pathInput = document.getElementById("pf-image");
  const preview = document.getElementById("image-picker-preview");
  const previewImg = document.getElementById("image-picker-preview-img");
  const helpText = document.getElementById("image-picker-help");
  if (!fileInput) return;

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    const cleanName = slugifyFilename(file.name);
    pathInput.value = `images/${cleanName}`;

    const reader = new FileReader();
    reader.onload = (e) => {
      previewImg.src = e.target.result;
      preview.hidden = false;
      helpText.innerHTML =
        `Copiez <strong>${file.name}</strong> dans le dossier <code>images/</code> de votre projet, ` +
        `en le renommant <strong>${cleanName}</strong>.`;
    };
    reader.readAsDataURL(file);
  });
}

/** Charge un produit existant dans le formulaire pour le modifier */
function enterEditMode(product) {
  document.getElementById("pf-edit-id").value = product.id;
  document.getElementById("pf-mode-label").textContent = `Modification : ${product.name}`;
  document.getElementById("pf-name").value = product.name || "";
  document.getElementById("pf-category").value = product.category || "";
  document.getElementById("pf-price").value = product.price || "";
  document.getElementById("pf-stock").value = product.stock ?? "";
  document.getElementById("pf-description").value = product.description || "";
  document.getElementById("pf-image").value = product.image || "";
  document.getElementById("pf-colors").value = (product.colors || []).join(", ");
  document.getElementById("pf-sizes").value = (product.sizes || []).join(", ");
  document.getElementById("pf-badge").value = product.badge || "";

  const source = product.source === "fournisseur" ? "fournisseur" : "maison";
  document.querySelector(`input[name="pf-source"][value="${source}"]`).checked = true;
  document.getElementById("pf-supplier-row").hidden = source !== "fournisseur";
  document.getElementById("pf-supplier").value = product.supplierName || "";

  document.getElementById("pf-submit-btn").textContent = "Enregistrer la modification";
  document.getElementById("pf-cancel-edit-btn").hidden = false;

  document.getElementById("product-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Réinitialise le formulaire en mode "nouveau produit" */
function exitEditMode() {
  document.getElementById("pf-edit-id").value = "";
  document.getElementById("pf-mode-label").textContent = "Nouveau produit";
  document.getElementById("pf-submit-btn").textContent = "Ajouter à la liste de publication";
  document.getElementById("pf-cancel-edit-btn").hidden = true;
}

/* ==========================================================================
   PRODUITS EN ATTENTE (nouveaux brouillons)
   ========================================================================== */
function renderDraftList() {
  const container = document.getElementById("draft-list");
  if (!container) return;
  const drafts = getDrafts();

  if (drafts.length === 0) {
    container.innerHTML = `<p class="admin-empty">Aucun produit en attente pour le moment.</p>`;
    return;
  }

  container.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "product-grid";

  drafts.forEach(draft => {
    const card = createProductCard(draft); // même carte que la boutique, aperçu fidèle
    const wrapper = document.createElement("div");
    wrapper.className = "draft-item";
    wrapper.appendChild(card);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn btn-outline draft-remove-btn";
    removeBtn.textContent = "Retirer de la liste";
    removeBtn.addEventListener("click", () => {
      saveDrafts(getDrafts().filter(d => d.id !== draft.id));
      refreshAdminPanel();
    });
    wrapper.appendChild(removeBtn);

    grid.appendChild(wrapper);
  });

  container.appendChild(grid);
}

/* ==========================================================================
   PRODUITS DÉJÀ PUBLIÉS (modifier / supprimer)
   ========================================================================== */
function renderPublishedList() {
  const container = document.getElementById("published-list");
  if (!container) return;

  const edits = getEdits();
  const deletes = getDeletes().map(d => d.id);

  container.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "product-grid";

  products.forEach(original => {
    const isDeleted = deletes.includes(original.id);
    const edited = edits.find(e => e.id === original.id);
    const displayProduct = edited || original;

    const card = createProductCard(displayProduct);
    const wrapper = document.createElement("div");
    wrapper.className = "draft-item";
    if (isDeleted) wrapper.style.opacity = "0.45";
    wrapper.appendChild(card);

    if (edited) {
      const tag = document.createElement("p");
      tag.className = "admin-empty";
      tag.textContent = "✏️ Modification en attente de publication";
      wrapper.appendChild(tag);
    }
    if (isDeleted) {
      const tag = document.createElement("p");
      tag.className = "admin-empty";
      tag.textContent = "🗑️ Suppression en attente de publication";
      wrapper.appendChild(tag);
    }

    const actions = document.createElement("div");
    actions.className = "admin-form-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-outline draft-remove-btn";
    editBtn.textContent = "Modifier";
    editBtn.disabled = isDeleted;
    editBtn.addEventListener("click", () => enterEditMode(displayProduct));
    actions.appendChild(editBtn);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-outline draft-remove-btn";
    deleteBtn.textContent = isDeleted ? "Annuler la suppression" : "Supprimer";
    deleteBtn.addEventListener("click", () => {
      if (isDeleted) {
        saveDeletes(getDeletes().filter(d => d.id !== original.id));
      } else {
        const list = getDeletes();
        list.push({ id: original.id, name: original.name });
        saveDeletes(list);
      }
      refreshAdminPanel();
    });
    actions.appendChild(deleteBtn);

    wrapper.appendChild(actions);
    grid.appendChild(wrapper);
  });

  container.appendChild(grid);
}

/* ==========================================================================
   CATÉGORIES (icônes)
   ========================================================================== */
function renderCategoryManager() {
  const container = document.getElementById("category-manager");
  if (!container) return;

  const categories = [...new Set(products.map(p => p.category))];
  const overrides = getCategoryIconOverrides();

  container.innerHTML = categories.map(cat => {
    const currentIcon = overrides[cat] || (typeof categoryIcons !== "undefined" && categoryIcons[cat]) || "🛍️";
    const safeId = `cat-icon-${cat.replace(/[^a-zA-Z0-9]/g, "-")}`;
    return `
      <div class="admin-category-row">
        <label for="${safeId}">${cat}</label>
        <input type="text" id="${safeId}" class="form-input admin-category-input" data-category="${cat}" value="${currentIcon}" maxlength="4">
      </div>
    `;
  }).join("");
}

function initCategoryManager() {
  const btn = document.getElementById("save-categories-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const overrides = {};
    document.querySelectorAll(".admin-category-input").forEach(input => {
      overrides[input.dataset.category] = input.value.trim() || "🛍️";
    });
    saveCategoryIconOverrides(overrides);
    renderGeneratedCode();
    document.getElementById("admin-code-section").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/* ==========================================================================
   PARAMÈTRES DU SITE (WhatsApp, email, frais de livraison)
   ========================================================================== */
function prefillSettingsForm() {
  const whatsappInput = document.getElementById("settings-whatsapp");
  if (!whatsappInput) return;
  whatsappInput.value = WHATSAPP_NUMBER;
  document.getElementById("settings-email").value = CONTACT_EMAIL;
  document.getElementById("settings-fee-mg").value = SHIPPING_CONFIG.MG.baseFee;
  document.getElementById("settings-fee-km").value = SHIPPING_CONFIG.KM.baseFee;
  document.getElementById("settings-fee-yt").value = SHIPPING_CONFIG.YT.baseFee;
}

function initSettingsForm() {
  const btn = document.getElementById("generate-settings-code-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    renderGeneratedCode();
    document.getElementById("admin-code-section").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/* ==========================================================================
   GÉNÉRATION DU CODE À COPIER
   ========================================================================== */
function renderGeneratedCode() {
  const section = document.getElementById("admin-code-section");
  const textarea = document.getElementById("generated-code");
  const instructions = document.getElementById("admin-code-instructions");
  if (!section || !textarea) return;

  const drafts = getDrafts();
  const edits = getEdits();
  const deletes = getDeletes();
  const categoryOverrides = getCategoryIconOverrides();

  const settingsWhatsapp = document.getElementById("settings-whatsapp")?.value.trim();
  const settingsEmail = document.getElementById("settings-email")?.value.trim();
  const settingsFeeMg = document.getElementById("settings-fee-mg")?.value.trim();
  const settingsFeeKm = document.getElementById("settings-fee-km")?.value.trim();
  const settingsFeeYt = document.getElementById("settings-fee-yt")?.value.trim();

  const settingsChanged =
    settingsWhatsapp !== WHATSAPP_NUMBER ||
    settingsEmail !== CONTACT_EMAIL ||
    Number(settingsFeeMg) !== SHIPPING_CONFIG.MG.baseFee ||
    Number(settingsFeeKm) !== SHIPPING_CONFIG.KM.baseFee ||
    Number(settingsFeeYt) !== SHIPPING_CONFIG.YT.baseFee;

  const hasCategoryChanges = Object.keys(categoryOverrides).length > 0;

  if (!drafts.length && !edits.length && !deletes.length && !settingsChanged && !hasCategoryChanges) {
    section.hidden = true;
    return;
  }
  section.hidden = false;

  const parts = [];

  if (drafts.length) {
    parts.push("// ---- À AJOUTER dans js/script.js, dans le tableau \"products\" ----");
    parts.push(drafts.map(productToCodeBlock).join(",\n") + ",");
  }

  if (edits.length) {
    edits.forEach(p => {
      parts.push(`\n// ---- À REMPLACER dans js/script.js : le produit avec id: ${p.id} ----`);
      parts.push(productToCodeBlock(p) + ",");
    });
  }

  if (deletes.length) {
    deletes.forEach(d => {
      parts.push(`\n// ---- À SUPPRIMER dans js/script.js : le produit "${escapeForCode(d.name)}" (id: ${d.id}), avec tout son bloc { ... } ----`);
    });
  }

  if (hasCategoryChanges) {
    parts.push("\n// ---- À REMPLACER dans js/script.js : l'objet categoryIcons ----");
    const lines = Object.entries(categoryOverrides).map(([cat, icon]) =>
      `  "${escapeForCode(cat)}": "${escapeForCode(icon)}"`
    );
    parts.push("const categoryIcons = {\n" + lines.join(",\n") + "\n};");
  }

  if (settingsChanged) {
    parts.push("\n// ---- À REMPLACER dans js/cart.js ----");
    if (settingsWhatsapp !== WHATSAPP_NUMBER) {
      parts.push(`const WHATSAPP_NUMBER = "${escapeForCode(settingsWhatsapp)}";`);
    }
    if (settingsEmail !== CONTACT_EMAIL) {
      parts.push(`const CONTACT_EMAIL = "${escapeForCode(settingsEmail)}";`);
    }
    if (Number(settingsFeeMg) !== SHIPPING_CONFIG.MG.baseFee) {
      parts.push(`// Dans SHIPPING_CONFIG.MG : baseFee: ${Number(settingsFeeMg)}`);
    }
    if (Number(settingsFeeKm) !== SHIPPING_CONFIG.KM.baseFee) {
      parts.push(`// Dans SHIPPING_CONFIG.KM : baseFee: ${Number(settingsFeeKm)}`);
    }
    if (Number(settingsFeeYt) !== SHIPPING_CONFIG.YT.baseFee) {
      parts.push(`// Dans SHIPPING_CONFIG.YT : baseFee: ${Number(settingsFeeYt)}`);
    }
  }

  textarea.value = parts.join("\n");
  if (instructions) {
    instructions.textContent =
      "Ce code regroupe tous vos changements en attente. Chaque bloc précise, en commentaire, dans quel " +
      "fichier le coller (js/script.js ou js/cart.js). Copiez, collez au bon endroit, enregistrez, puis " +
      "republiez votre site pour que vos clients voient les changements.";
  }
}

function productToCodeBlock(p) {
  const lines = [
    "  {",
    `    id: ${p.id},`,
    `    name: "${escapeForCode(p.name)}",`,
    `    category: "${escapeForCode(p.category)}",`,
    `    price: "${escapeForCode(p.price)}",`,
    `    description: "${escapeForCode(p.description)}",`,
    `    image: "${escapeForCode(p.image)}"`
  ];
  if (p.stock !== undefined && p.stock !== null) lines.push(`    , stock: ${Number(p.stock)}`);
  if (p.colors) lines.push(`    , colors: [${p.colors.map(c => `"${escapeForCode(c)}"`).join(", ")}]`);
  if (p.sizes) lines.push(`    , sizes: [${p.sizes.map(s => `"${escapeForCode(s)}"`).join(", ")}]`);
  if (p.badge) lines.push(`    , badge: "${escapeForCode(p.badge)}"`);
  if (p.source) lines.push(`    , source: "${escapeForCode(p.source)}"`);
  if (p.supplierName) lines.push(`    , supplierName: "${escapeForCode(p.supplierName)}"`);
  lines.push("  }");
  return lines.join("\n");
}

/** Échappe les guillemets/retours à la ligne pour un code JS valide */
function escapeForCode(str) {
  return String(str || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n");
}

/** Copie le code généré dans le presse-papier */
function initCopyButton() {
  const btn = document.getElementById("copy-code-btn");
  if (!btn) return;

  btn.addEventListener("click", async () => {
    const textarea = document.getElementById("generated-code");
    const confirmMsg = document.getElementById("copy-confirm");
    try {
      await navigator.clipboard.writeText(textarea.value);
    } catch (err) {
      textarea.select();
      document.execCommand("copy");
    }
    confirmMsg.hidden = false;
    setTimeout(() => { confirmMsg.hidden = true; }, 2000);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initAdminGate();
  initProductForm();
  initCategoryManager();
  initSettingsForm();
  initCopyButton();
});
