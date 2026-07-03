/**
 * Couche de données. Essaie d'abord le backend Render + Supabase
 * (CONFIG.API_BASE_URL, voir js/config.js) et retombe automatiquement
 * sur le JSON de démo local si l'URL n'est pas configurée ou injoignable.
 */
const StockAPI = (() => {
  const MOCK_URL = "data/products.mock.json";
  let cache = null;
  let source = "mock";

  async function fetchProducts() {
    if (cache) return cache;

    if (CONFIG.API_BASE_URL) {
      try {
        const res = await fetch(`${CONFIG.API_BASE_URL}/api/products`);
        if (res.ok) {
          cache = await res.json();
          source = "live";
          return cache;
        }
      } catch {
        // backend injoignable : on retombe sur la démo locale ci-dessous
      }
    }

    const res = await fetch(MOCK_URL);
    if (!res.ok) throw new Error(`Impossible de charger les données (${res.status})`);
    cache = await res.json();
    source = "mock";
    return cache;
  }

  function getSource() {
    return source;
  }

  function search(products, query) {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(p =>
      p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }

  function filterByCountries(products, countries) {
    if (!countries || countries.length === 0) return products;
    return products
      .map(p => ({ ...p, offers: p.offers.filter(o => countries.includes(o.country)) }))
      .filter(p => p.offers.length > 0);
  }

  return { fetchProducts, search, filterByCountries, getSource };
})();
