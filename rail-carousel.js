// MAN MODE ON THE RAIL — one renderer, live products, touch carousel and garment detail view.
document.addEventListener("DOMContentLoaded", () => {
  const root = document.querySelector("[data-theme-rail]");
  if (!root || root.dataset.railCarouselReady === "1") return;
  root.dataset.railCarouselReady = "1";

  const track = root.querySelector("[data-rail-products]");
  const prev = root.querySelector("[data-rail-prev]");
  const next = root.querySelector("[data-rail-next]");
  const count = root.querySelector("[data-rail-count]");
  if (!track) return;

  let products = [];
  let active = 0;
  let timer = null;
  let scrollTimer = null;
  let selectedSize = "";
  let showingModel = false;

  const formatPrice = value => {
    if (value === undefined || value === null || value === "") return "";
    const raw = String(value).replace(/[৳,\s]/g, "");
    const number = Number(raw);
    return "৳ " + (Number.isFinite(number) ? new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(number) : String(value));
  };

  const getGalleryImage = value => {
    if (typeof value === "string") return value;
    if (value && typeof value === "object") return value.url || value.image_url || value.src || "";
    return "";
  };

  const normalizeProduct = p => {
    const gallery = Array.isArray(p.images) ? p.images.map(getGalleryImage).filter(Boolean) :
      Array.isArray(p.gallery_images) ? p.gallery_images.map(getGalleryImage).filter(Boolean) : [];
    const front = p.image_url || p.front_image_url || gallery[0] || "";
    const model = p.model_image_url || p.model_image || p.secondary_image_url || p.worn_image_url || gallery.find(url => url !== front) || "";
    const rawSizes = Array.isArray(p.sizes) ? p.sizes : [];
    const sizes = rawSizes.map(s => typeof s === "string" ? s : (s && (s.size || s.name)) || "").filter(Boolean);
    return {
      id: p.id,
      name: p.name || "MAN MODE",
      price: p.price,
      front,
      model,
      sizes: sizes.length ? sizes : ["S", "M", "L", "XL"],
      url: "product-detail.html?id=" + encodeURIComponent(p.id)
    };
  };

  const hangerSvg = index => {
    const gid = "rail-metal-" + index;
    return '<svg class="rail-hanger" viewBox="0 0 150 48" role="img" aria-label="Metal clothes hanger">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8f8f8"/><stop offset=".35" stop-color="#777"/><stop offset=".58" stop-color="#d9d9d9"/><stop offset="1" stop-color="#777"/></linearGradient></defs>' +
      '<path d="M75 2c-7 0-9 7-5 10 2 2 5 1 6-1 1-2 0-4-2-5M75 12v5L10 43q-3 1 0 1h130q3 0 0-1L75 17" fill="none" stroke="url(#' + gid + ')" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  };

  function stopAuto() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function startAuto() {
    stopAuto();
    if (products.length > 1 && !root.querySelector(".rail-focus-panel:not([hidden])")) {
      timer = setInterval(() => {
        if (!document.hidden) select(active + 1, true);
      }, 4200);
    }
  }

  function select(index, shouldScroll) {
    if (!products.length) return;
    active = (index + products.length) % products.length;
    const cards = Array.from(track.querySelectorAll(".rail-product"));
    cards.forEach((card, i) => {
      const current = i === active;
      card.classList.toggle("is-active", current);
      card.setAttribute("aria-current", current ? "true" : "false");
    });
    if (count) count.textContent = String(active + 1).padStart(2, "0") + " / " + String(products.length).padStart(2, "0");
    if (shouldScroll && cards[active]) {
      const card = cards[active];
      track.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2, behavior: "smooth" });
    }
  }

  function openProduct(index) {
    if (!products.length) return;
    select(index, true);
    stopAuto();
    const product = products[active];
    const panel = root.querySelector(".rail-focus-panel");
    const image = panel.querySelector(".rail-focus-image");
    const name = panel.querySelector(".rail-focus-name");
    const price = panel.querySelector(".rail-focus-price");
    const number = panel.querySelector(".rail-focus-count");
    const sizes = panel.querySelector(".rail-focus-sizes");
    const modelButton = panel.querySelector('[data-rail-view="model"]');
    selectedSize = "";
    showingModel = false;
    image.src = product.front;
    image.alt = product.name;
    name.textContent = product.name;
    price.textContent = formatPrice(product.price);
    number.textContent = String(active + 1).padStart(2, "0") + " / " + String(products.length).padStart(2, "0");
    modelButton.disabled = !product.model;
    modelButton.setAttribute("aria-pressed", "false");
    panel.querySelector('[data-rail-view="front"]').setAttribute("aria-pressed", "true");
    sizes.replaceChildren();
    product.sizes.forEach(size => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "rail-focus-size";
      button.textContent = size;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        selectedSize = size;
        sizes.querySelectorAll("button").forEach(el => el.setAttribute("aria-pressed", String(el === button)));
      });
      sizes.append(button);
    });
    panel.querySelector(".rail-focus-availability").href = product.url;
    panel.hidden = false;
    panel.querySelector(".rail-focus-close").focus();
    root.dataset.railDetailOpen = "1";
  }

  function closeProduct() {
    const panel = root.querySelector(".rail-focus-panel");
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    delete root.dataset.railDetailOpen;
    startAuto();
  }

  function buildFocusPanel() {
    const panel = document.createElement("section");
    panel.className = "rail-focus-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "Garment details");
    panel.innerHTML =
      '<button class="rail-focus-close" type="button" aria-label="Close garment details">CLOSE ×</button>' +
      '<div class="rail-focus-image-wrap"><img class="rail-focus-image" alt=""></div>' +
      '<div class="rail-focus-info">' +
        '<p class="rail-focus-count"></p><h3 class="rail-focus-name"></h3><p class="rail-focus-price"></p>' +
        '<div class="rail-focus-views"><button type="button" data-rail-view="front" aria-pressed="true">FRONT</button><button type="button" data-rail-view="model" aria-pressed="false">MODEL</button></div>' +
        '<div class="rail-focus-sizes" aria-label="Available sizes"></div>' +
        '<a class="rail-focus-availability" href="products.html">SEE AVAILABILITY <span>→</span></a>' +
        '<button class="rail-focus-back" type="button">← BACK TO RACK</button>' +
      '</div>';
    root.append(panel);
    panel.querySelector(".rail-focus-close").addEventListener("click", closeProduct);
    panel.querySelector(".rail-focus-back").addEventListener("click", closeProduct);
    panel.addEventListener("click", event => { if (event.target === panel) closeProduct(); });
    panel.querySelector('[data-rail-view="front"]').addEventListener("click", () => {
      if (!products[active]) return;
      showingModel = false;
      panel.querySelector(".rail-focus-image").src = products[active].front;
      panel.querySelector('[data-rail-view="front"]').setAttribute("aria-pressed", "true");
      panel.querySelector('[data-rail-view="model"]').setAttribute("aria-pressed", "false");
    });
    panel.querySelector('[data-rail-view="model"]').addEventListener("click", () => {
      if (!products[active] || !products[active].model) return;
      showingModel = true;
      panel.querySelector(".rail-focus-image").src = products[active].model;
      panel.querySelector('[data-rail-view="front"]').setAttribute("aria-pressed", "false");
      panel.querySelector('[data-rail-view="model"]').setAttribute("aria-pressed", "true");
    });
    return panel;
  }

  function draw() {
    track.replaceChildren();
    products.forEach((product, index) => {
      const card = document.createElement("article");
      card.className = "rail-product";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "View " + product.name);
      const hanger = document.createElement("div");
      hanger.className = "rail-hanger-wrap";
      hanger.innerHTML = hangerSvg(index);
      const imageWrap = document.createElement("div");
      imageWrap.className = "rail-product-image";
      const image = document.createElement("img");
      image.src = product.front;
      image.alt = product.name;
      image.loading = index < 4 ? "eager" : "lazy";
      image.decoding = "async";
      image.onerror = () => { card.hidden = true; };
      imageWrap.append(image);
      const title = document.createElement("h3");
      title.textContent = product.name;
      card.append(hanger, imageWrap, title);
      card.addEventListener("click", () => openProduct(index));
      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openProduct(index);
        }
      });
      track.append(card);
    });
    select(0, false);
    if (products.length) {
      root.hidden = false;
      startAuto();
    } else {
      track.innerHTML = '<p class="rail-empty-state">ON THE RAIL products will appear here when active products with images are added.</p>';
      if (count) count.textContent = "— / —";
    }
  }

  buildFocusPanel();
  if (prev) prev.addEventListener("click", () => { select(active - 1, true); startAuto(); });
  if (next) next.addEventListener("click", () => { select(active + 1, true); startAuto(); });

  track.addEventListener("scroll", () => {
    if (scrollTimer) clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const cards = Array.from(track.querySelectorAll(".rail-product"));
      if (!cards.length) return;
      const center = track.scrollLeft + track.clientWidth / 2;
      let nearest = 0, distance = Infinity;
      cards.forEach((card, i) => {
        const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
        if (d < distance) { distance = d; nearest = i; }
      });
      select(nearest, false);
    }, 90);
  }, { passive: true });

  root.addEventListener("mouseenter", stopAuto);
  root.addEventListener("mouseleave", startAuto);
  root.addEventListener("touchstart", stopAuto, { passive: true });
  root.addEventListener("touchend", startAuto, { passive: true });
  document.addEventListener("visibilitychange", () => document.hidden ? stopAuto() : startAuto());
  document.addEventListener("keydown", event => {
    if (!root.dataset.railDetailOpen) return;
    if (event.key === "Escape") closeProduct();
    if (event.key === "ArrowRight") { event.preventDefault(); openProduct(active + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); openProduct(active - 1); }
  });

  // Fetch active garments once; site-theme.js deliberately does not render this section.
  (async () => {
    try {
      if (typeof supabaseClient === "undefined") throw new Error("Store catalogue is not connected.");
      const result = await Promise.race([
        supabaseClient.from("products").select("*").eq("active", true).order("featured", { ascending: false }).order("created_at", { ascending: false }).limit(40),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Catalogue request timed out.")), 7000))
      ]);
      if (result.error) throw result.error;
      products = (result.data || []).filter(p => { const type = String(p.category_name || p.category || p.product_type || p.type || "").toLowerCase(); const name = String(p.name || "").toLowerCase(); return !/(bottom|trouser|pant|jean|short|footwear|shoe|boot|loafer|mule|accessor|belt|bag)/.test(type + " " + name); }).map(normalizeProduct).filter(p => p.id && p.front);
      draw();
    } catch (error) {
      console.warn("MAN MODE ON THE RAIL could not load products:", error);
      track.innerHTML = '<p class="rail-empty-state">Products are temporarily unavailable. Please refresh the page.</p>';
    }
  })();
});