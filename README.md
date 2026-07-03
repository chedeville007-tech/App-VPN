# StockEurope

App mobile (PWA) en HTML/CSS/JS pur — aucune dépendance, aucun serveur
Node.js — qui aide à trouver un produit en rupture de stock dans un
pays, disponible chez un autre marchand ailleurs en Europe (France,
Allemagne, Belgique, Pays-Bas, Espagne, Italie pour commencer).

Le principe : pas de VPN ni de scraping. Les disponibilités par pays
viennent (à terme) de flux d'affiliation officiels — voir
[`docs/API_SETUP.md`](docs/API_SETUP.md) pour le détail et le
raisonnement.

## Lancer l'app en local

Comme c'est un site statique, n'importe quel serveur de fichiers
suffit, par exemple :

```powershell
cd App-VPN
python -m http.server 8080
# puis ouvrir http://localhost:8080 sur un navigateur mobile ou en mode responsive
```

Ou directement via l'extension "Live Server" de VS Code.

## Structure

```
index.html              page unique (recherche + alertes, deux onglets)
css/styles.css          styles mobile-first
js/api.js               couche de données (aujourd'hui : JSON de démo)
js/app.js               logique de l'app (recherche, filtres, alertes)
data/products.mock.json données de démonstration
manifest.json + sw.js   rendent l'app installable sur mobile (PWA)
docs/API_SETUP.md       process d'inscription aux flux API par pays
```

## État actuel

- ✅ Recherche produit, filtre par pays, mise en avant des offres
  disponibles à l'étranger quand le produit est en rupture localement.
- ✅ Liste d'alertes en local (localStorage), vérifiée à l'ouverture.
- ✅ Installable comme app mobile (PWA) via "Ajouter à l'écran d'accueil".
- ⏳ Données réelles : nécessite l'inscription aux programmes
  d'affiliation décrits dans `docs/API_SETUP.md`.
- ⏳ Notifications push en tâche de fond : pas encore branchées.

## Pourquoi pas de VPN / scraping

Contourner les protections anti-bot des sites marchands via VPN viole
leurs conditions d'utilisation et expose, en France/UE, au droit des
producteurs de bases de données en cas d'extraction systématique d'un
catalogue. Les flux d'affiliation donnent la même donnée (prix, stock)
légalement — voir `docs/API_SETUP.md`.
