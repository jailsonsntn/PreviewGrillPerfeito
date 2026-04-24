const HERO_VARIANTS = [
  {
    headline: "Tradição desde 2014 para valorizar sua área gourmet e seu estoque",
    subheadline: "Cliente final ganha presença e praticidade. Empresas ganham linha com giro e instalação descomplicada.",
  },
  {
    headline: "Pronto para instalar, pronto para vender e pronto para impressionar",
    subheadline: "Modelos em 3 tamanhos com acabamento forte para casas, lojas e construtoras de SP e Sul do Brasil.",
  },
];

const CTA_VARIANTS = ["Falar com representante", "Solicitar contato"];

function applyABTests() {
  const hero = HERO_VARIANTS[Math.floor(Math.random() * HERO_VARIANTS.length)];
  const ctaLabel = CTA_VARIANTS[Math.floor(Math.random() * CTA_VARIANTS.length)];

  const headlineEl = document.getElementById("hero-headline");
  const subheadlineEl = document.getElementById("hero-subheadline");
  const heroCtaEl = document.getElementById("hero-cta");

  if (headlineEl) headlineEl.textContent = hero.headline;
  if (subheadlineEl) subheadlineEl.textContent = hero.subheadline;
  if (heroCtaEl) heroCtaEl.textContent = ctaLabel;

  trackEvent("ab_test_view", {
    hero_variant: hero.headline,
    cta_variant: ctaLabel,
  });
}

function setupProductFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".product-card");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      buttons.forEach((btn) => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
      });

      button.classList.add("active");
      button.setAttribute("aria-selected", "true");

      cards.forEach((card) => {
        const category = card.dataset.category;
        const visible = filter === "all" || category === filter;
        card.style.display = visible ? "block" : "none";
      });

      trackEvent("product_filter", { category: filter });
    });
  });
}

function setupCountUp() {
  const metrics = document.querySelectorAll(".metric[data-target]");

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const target = Number(el.dataset.target || 0);
        const prefix = el.dataset.prefix || "";
        const suffix = el.dataset.suffix || "";
        const duration = 1200;
        const startTime = performance.now();

        function animate(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const value = target * progress;
          const display = Number.isInteger(target) ? Math.round(value) : value.toFixed(1);
          el.textContent = `${prefix}${display}${suffix}`;

          if (progress < 1) requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
        obs.unobserve(el);
      });
    },
    { threshold: 0.35 }
  );

  metrics.forEach((metric) => observer.observe(metric));
}

function setupRevealOnScroll() {
  const revealEls = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.15 }
  );

  revealEls.forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index * 60, 420)}ms`;
    observer.observe(el);
  });
}

function setupTracking() {
  document.querySelectorAll(".track-whatsapp").forEach((el) => {
    el.addEventListener("click", () => trackEvent("click_whatsapp", { location: el.className }));
  });

  document.querySelectorAll(".track-audience").forEach((el) => {
    el.addEventListener("click", () => {
      trackEvent("audience_selection", { audience: el.dataset.audience || "unknown" });
    });
  });

  document.querySelectorAll(".track-marketplace").forEach((el) => {
    el.addEventListener("click", () => trackEvent("click_marketplace", { destination: "facebook_marketplace" }));
  });
}

function trackEvent(name, params = {}) {
  if (typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }

  if (typeof window.fbq === "function") {
    window.fbq("trackCustom", name, params);
  }
}

function setupScrollDepth() {
  let fired25 = false;
  let fired50 = false;
  let fired75 = false;

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;

    const depth = (scrollTop / docHeight) * 100;

    if (depth >= 25 && !fired25) {
      fired25 = true;
      trackEvent("scroll_depth", { depth: 25 });
    }
    if (depth >= 50 && !fired50) {
      fired50 = true;
      trackEvent("scroll_depth", { depth: 50 });
    }
    if (depth >= 75 && !fired75) {
      fired75 = true;
      trackEvent("scroll_depth", { depth: 75 });
    }
  });
}

function setCurrentYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function setupNavbarBehavior() {
  const navbar = document.querySelector(".navbar");
  if (!navbar) return;

  const toggleScrolledState = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 16);
  };

  toggleScrolledState();
  window.addEventListener("scroll", toggleScrolledState, { passive: true });
}

applyABTests();
setupProductFilters();
setupCountUp();
setupRevealOnScroll();
setupTracking();
setupScrollDepth();
setCurrentYear();
setupNavbarBehavior();
