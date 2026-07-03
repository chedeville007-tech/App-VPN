/**
 * Couche de données. Aujourd'hui : lit un fichier JSON statique de démo.
 * Demain : ce fichier peut être remplacé par data/products.json généré
 * périodiquement à partir des flux Amazon PA-API / Awin / Effiliation
 * (voir docs/API_SETUP.md) — le reste de l'app ne change pas, elle
 * consomme toujours la même forme de données via StockAPI.fetchProducts().
 */
const StockAPI = (() => {
  const DATA_URL = "data/products.mock.json";
  let cache = null;

  async function fetchProducts() {
    if (cache) return cache;
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error(`Impossible de charger les données (${res.status})`);
    cache = await res.json();
    return cache;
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

  return { fetchProducts, search, filterByCountries };
})();
