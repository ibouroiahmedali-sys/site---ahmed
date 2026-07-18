/* ==========================================================================
   AINA / TNTNANNAS BOUTIQUE — menu.js
   ==========================================================================
   Logique commune à toutes les pages : menu mobile (hamburger), année du
   pied de page, génération des liens WhatsApp "statiques" (bouton contact,
   bouton flottant) à partir du numéro unique défini dans js/cart.js
   (WHATSAPP_NUMBER + buildWhatsAppUrl), ET animations douces au défilement.

   Pourquoi générer les liens WhatsApp en JS plutôt que de les écrire en dur
   dans le HTML ? Pour qu'il n'existe qu'UN SEUL endroit à modifier
   (js/cart.js) si le numéro change un jour — tous les boutons du site
   (produits, panier, contact, bouton flottant) se mettent à jour
   automatiquement.

   Inclus par index.html, panier.html, paiement.html et dashboard.html —
   toujours APRÈS js/cart.js.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.classList.toggle("open", isOpen);
      menuToggle.setAttribute("aria-expanded", isOpen);
    });

    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Génère le href="https://api.whatsapp.com/send?..." de tous les liens
  // WhatsApp "statiques" (ceux qui ne dépendent pas du panier ou d'un
  // produit précis), à partir du texte prévu dans l'attribut
  // data-whatsapp-text de chaque lien.
  document.querySelectorAll("[data-whatsapp-text]").forEach(link => {
    link.href = buildWhatsAppUrl(WHATSAPP_NUMBER, link.dataset.whatsappText);
  });

  // Génère les liens mailto: et le texte affiché pour l'adresse email de
  // contact, à partir de la source unique CONTACT_EMAIL (js/cart.js).
  document.querySelectorAll("[data-contact-email-link]").forEach(link => {
    link.href = `mailto:${CONTACT_EMAIL}`;
  });
  document.querySelectorAll("[data-contact-email-text]").forEach(el => {
    el.textContent = CONTACT_EMAIL;
  });

  initScrollReveal();
});

/** Anime en douceur l'apparition des sections/cartes au défilement.
 *  Utilise IntersectionObserver (natif du navigateur, très performant :
 *  pas d'écoute continue du scroll, pas de librairie). Chaque élément
 *  portant la classe "reveal" apparaît une seule fois quand il entre dans
 *  l'écran, puis n'est plus observé (évite tout travail inutile ensuite).
 *
 *  Sécurité anti-contenu-caché : la classe "reveal-ready" n'est ajoutée au
 *  <body> qu'une fois l'observateur prêt (ou pas du tout si le navigateur
 *  ne supporte pas IntersectionObserver) ; tant qu'elle est absente, le CSS
 *  affiche tout normalement (voir css/style.css, section "reveal"). */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (items.length === 0) return;

  if (!("IntersectionObserver" in window)) return; // repli : contenu déjà visible

  document.body.classList.add("reveal-ready");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  items.forEach((item) => observer.observe(item));
}
