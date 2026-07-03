(() => {
  const COUNTRIES = [
    { code: "FR", flag: "🇫🇷", label: "France" },
    { code: "DE", flag: "🇩🇪", label: "Allemagne" },
    { code: "BE", flag: "🇧🇪", label: "Belgique" },
    { code: "NL", flag: "🇳🇱", label: "Pays-Bas" },
    { code: "ES", flag: "🇪🇸", label: "Espagne" },
    { code: "IT", flag: "🇮🇹", label: "Italie" },
  ];

  const STOCK_LABEL = { in: "En stock", low: "Stock limité", out: "Rupture" };
  const WATCHLIST_KEY = "stockeurope.watchlist";

  const el = {
    searchInput: document.getElementById("search-input"),
    countryChips: document.getElementById("country-chips"),
    results: document.getElementById("results"),
    watchlistResults: document.getElementById("watchlist-results"),
    watchCount: document.getElementById("watch-count"),
    toast: document.getElementById("toast"),
    sourceBadge: document.getElementById("source-badge"),
    navBtns: Array.from(document.querySelectorAll(".nav-btn")),
    views: {
      search: document.getElementById("view-search"),
      watchlist: document.getElementById("view-watchlist"),
    },
  };

  let allProducts = [];
  let selectedCountries = [];
  let watchlist = loadWatchlist();
  let toastTimer = null;

  function loadWatchlist() {
    try {
      return JSON.parse(localStorage.getItem(WATCHLIST_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveWatchlist() {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
    updateWatchCount();
  }

  function updateWatchCount() {
    el.watchCount.hidden = watchlist.length === 0;
    el.watchCount.textContent = String(watchlist.length);
  }

  function toggleWatch(productId) {
    const idx = watchlist.indexOf(productId);
    if (idx === -1) {
      watchlist.push(productId);
      showToast("Alerte activée pour ce produit");
    } else {
      watchlist.splice(idx, 1);
      showToast("Alerte désactivée");
    }
    saveWatchlist();
    renderCurrentView();
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("is-visible"), 2200);
  }

  function stockRank(stock) {
    return { in: 0, low: 1, out: 2 }[stock] ?? 3;
  }

  function renderChips() {
    el.countryChips.innerHTML = "";
    COUNTRIES.forEach(c => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.dataset.code = c.code;
      btn.textContent = `${c.flag} ${c.label}`;
      btn.addEventListener("click", () => {
        const i = selectedCountries.indexOf(c.code);
        if (i === -1) selectedCountries.push(c.code);
        else selectedCountries.splice(i, 1);
        btn.classList.toggle("is-selected");
        renderSearchResults();
      });
      el.countryChips.appendChild(btn);
    });
  }

  function buildProductCard(product, { showWatchButton = true } = {}) {
    const card = document.createElement("article");
    const offers = [...product.offers].sort((a, b) => stockRank(a.stock) - stockRank(b.stock) || a.price - b.price);
    const hasOut = offers.some(o => o.stock === "out");
    const hasAvailableElsewhere = offers.some(o => o.stock !== "out");
    card.className = "product-card" + (hasOut && hasAvailableElsewhere ? " has-abroad-stock" : "");

    const head = document.createElement("div");
    head.className = "product-head";
    head.innerHTML = `
      <span class="emoji" aria-hidden="true">${product.emoji}</span>
      <span class="p-head-main">
        <span class="p-name">${product.name}</span>
        <span class="p-cat">${product.category}</span>
      </span>
    `;
    if (showWatchButton) {
      const isWatched = watchlist.includes(product.id);
      const watchBtn = document.createElement("button");
      watchBtn.type = "button";
      watchBtn.className = "watch-btn" + (isWatched ? " is-active" : "");
      watchBtn.textContent = isWatched ? "🔔 Suivi" : "🔕 Suivre";
      watchBtn.addEventListener("click", () => toggleWatch(product.id));
      head.appendChild(watchBtn);
    }
    card.appendChild(head);

    const list = document.createElement("div");
    list.className = "offer-list";
    offers.forEach(o => {
      const row = document.createElement("div");
      row.className = "offer-row";
      const canBuy = o.stock !== "out";
      row.innerHTML = `
        <span class="flag" aria-hidden="true">${o.flag}</span>
        <span class="offer-main">
          <span class="store">${o.store}</span>
          <span class="country-code">${o.country}</span>
        </span>
        <span class="price">${o.price.toFixed(2)} €</span>
        <span class="stock-pill ${o.stock}">${STOCK_LABEL[o.stock]}</span>
        <a class="go-btn" href="${o.url}" target="_blank" rel="noopener noreferrer" aria-disabled="${!canBuy}">Voir</a>
      `;
      list.appendChild(row);
    });
    card.appendChild(list);
    return card;
  }

  function renderSearchResults() {
    const query = el.searchInput.value;
    let products = StockAPI.search(allProducts, query);
    products = StockAPI.filterByCountries(products, selectedCountries);
    el.results.innerHTML = "";
    if (products.length === 0) {
      el.results.innerHTML = `<p class="empty-state">Aucun produit trouvé pour ces critères.</p>`;
      return;
    }
    products.forEach(p => el.results.appendChild(buildProductCard(p)));
  }

  function renderWatchlist() {
    const products = allProducts.filter(p => watchlist.includes(p.id));
    el.watchlistResults.innerHTML = "";
    if (products.length === 0) {
      el.watchlistResults.innerHTML = `<p class="empty-state">Aucune alerte pour l'instant. Suivez un produit depuis l'onglet Recherche.</p>`;
      return;
    }
    products.forEach(p => el.watchlistResults.appendChild(buildProductCard(p)));
  }

  function renderCurrentView() {
    if (!el.views.watchlist.hidden) renderWatchlist();
    else renderSearchResults();
  }

  function switchView(name) {
    Object.entries(el.views).forEach(([key, node]) => (node.hidden = key !== name));
    el.navBtns.forEach(btn => btn.classList.toggle("is-active", btn.dataset.view === name));
    renderCurrentView();
  }

  el.navBtns.forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.view)));
  el.searchInput.addEventListener("input", renderSearchResults);

  async function init() {
    renderChips();
    updateWatchCount();
    try {
      allProducts = await StockAPI.fetchProducts();
      renderSearchResults();
      const isLive = StockAPI.getSource() === "live";
      el.sourceBadge.textContent = isLive ? "Connecté — données live" : "Bêta — données de démo";
      el.sourceBadge.classList.toggle("badge-live", isLive);
    } catch (err) {
      el.results.innerHTML = `<p class="empty-state">${err.message}</p>`;
    }
  }

  init();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
