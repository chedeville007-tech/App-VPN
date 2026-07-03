# StockEurope

App mobile (PWA) qui aide à trouver un produit en rupture de stock dans
un pays, disponible chez un autre marchand ailleurs en Europe (France,
Allemagne, Belgique, Pays-Bas, Espagne, Italie pour commencer).

Le principe : pas de VPN ni de scraping. Les disponibilités par pays
viennent (à terme) de flux d'affiliation officiels — voir
[`docs/API_SETUP.md`](docs/API_SETUP.md) pour le détail et le
raisonnement.

Front-end 100% statique (HTML/CSS/JS pur, aucune dépendance) + backend
Python (FastAPI, toujours pas de Node.js) qui lit une base Postgres
Supabase. Déployable gratuitement sur Render — voir
[`docs/DEPLOY_RENDER.md`](docs/DEPLOY_RENDER.md).

## Lancer le front-end en local

```powershell
cd App-VPN/web
python -m http.server 8080
# puis ouvrir http://localhost:8080 sur un navigateur mobile ou en mode responsive
```

Sans backend branché (`web/js/config.js` vide), l'app utilise
automatiquement les données de démo dans `web/data/products.mock.json`.

## Lancer le backend en local

```powershell
cd App-VPN/backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # puis renseigner DATABASE_URL / DIRECT_URL réelles
uvicorn main:app --reload
```

## Structure

```
web/                     front-end statique
  index.html             page unique (recherche + alertes, deux onglets)
  css/styles.css         styles mobile-first
  js/config.js           URL du backend (vide = mode démo)
  js/api.js              couche de données (backend live, avec repli sur le JSON de démo)
  js/app.js              logique de l'app (recherche, filtres, alertes)
  data/products.mock.json données de démonstration
  manifest.json + sw.js  rendent l'app installable sur mobile (PWA)
backend/                 API Python (FastAPI) branchée sur Supabase
  main.py                endpoint /api/products
  schema.sql             tables + données de démo à coller dans Supabase
  requirements.txt
render.yaml              déploiement Render en un clic (Blueprint)
docs/
  API_SETUP.md           process d'inscription aux flux API par pays
  DEPLOY_RENDER.md        déploiement pas à pas sur Render + Supabase
```

## État actuel

- ✅ Recherche produit, filtre par pays, mise en avant des offres
  disponibles à l'étranger quand le produit est en rupture localement.
- ✅ Liste d'alertes en local (localStorage), vérifiée à l'ouverture.
- ✅ Installable comme app mobile (PWA) via "Ajouter à l'écran d'accueil".
- ✅ Backend + base de données prêts à déployer (Render + Supabase,
  gratuits, sans carte bancaire) — voir `docs/DEPLOY_RENDER.md`.
- ⏳ Données réelles : nécessite l'inscription aux programmes
  d'affiliation décrits dans `docs/API_SETUP.md`.
- ⏳ Notifications push en tâche de fond : pas encore branchées.

## Pourquoi pas de VPN / scraping

Contourner les protections anti-bot des sites marchands via VPN viole
leurs conditions d'utilisation et expose, en France/UE, au droit des
producteurs de bases de données en cas d'extraction systématique d'un
catalogue. Les flux d'affiliation donnent la même donnée (prix, stock)
légalement — voir `docs/API_SETUP.md`.
