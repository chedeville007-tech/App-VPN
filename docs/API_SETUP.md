# Process à suivre pour brancher les vraies données

L'app est câblée sur `data/products.mock.json` (données de démo). Pour la
brancher sur de vraies disponibilités par pays, il n'y a pas de VPN ni de
scraping à mettre en place — il faut s'inscrire à des programmes
d'affiliation qui fournissent légalement un flux produit (prix + stock)
par pays. C'est gratuit à l'inscription, la rémunération se fait à la
commission sur les ventes redirigées.

Aucune de ces étapes n'est automatisable : ce sont des inscriptions
nominatives, validées manuellement par chaque plateforme.

## 1. Amazon (FR, DE, ES, IT — un compte par pays)

1. Aller sur [Amazon Associates](https://affiliate-program.amazon.fr/) (ou
   `.de`, `.es`, `.it` selon le pays visé).
2. Créer un compte avec l'URL du site (même en construction, un lien vers
   le repo GitHub Pages suffit pour démarrer).
3. Une fois approuvé, générer des clés **PA-API 5.0** (Product Advertising
   API) dans le tableau de bord Associates.
4. Contrainte à connaître : l'accès PA-API est coupé si aucune vente
   n'est générée dans les 180 premiers jours — prévoir de générer du
   trafic réel avant/pendant l'intégration.
5. La PA-API renvoie disponibilité, prix et lien produit par marketplace —
   exactement ce qu'il faut pour les offres Amazon de l'app.

## 2. Awin (couvre Fnac/Darty, MediaMarkt/Saturn, Vanden Borre, etc.)

1. S'inscrire comme éditeur sur [awin.com](https://www.awin.com/) (compte
   "Publisher").
2. Frais de dépôt de compte remboursés à la première commission — vérifier
   les conditions actuelles sur leur site.
3. Une fois le compte validé, demander l'affiliation à chaque enseigne
   ciblée depuis le catalogue Awin (chaque marchand valide sa propre
   demande séparément).
4. Pour les marchands acceptés : récupérer le **flux produit** (Awin
   fournit un export CSV/XML par marchand, avec colonnes prix,
   disponibilité, EAN, image, lien de tracking).
5. Ce flux n'est pas interrogeable directement depuis le navigateur —
   il faut un script qui le télécharge et le convertit en JSON
   consommable par l'app (voir section 4).

## 3. Effiliation / Rakuten Advertising / Bol.com (compléments)

- **Effiliation** (agence française, effiliation.com) : même logique
  qu'Awin, bonne couverture Cdiscount et Boulanger selon les périodes.
- **Rakuten Advertising** : utile pour compléter Espagne/Italie.
- **Bol.com Partner Program** ([partnerprogramma.bol.com](https://partnerprogramma.bol.com/)) :
  propose une **Open API officielle** (pas juste un flux statique),
  avec endpoint de recherche produit et statut de disponibilité en
  quasi temps réel — à privilégier pour les Pays-Bas.

## 4. Comment le flux atterrit dans l'app (sans Node.js)

L'app reste 100% statique (HTML/CSS/JS servi tel quel, par ex. via
GitHub Pages). Le flux affilié, lui, doit être retraité *avant*
publication, avec un petit script exécuté à intervalle régulier (pas
un serveur permanent) :

- Écrire ce script en **Python** (ou même juste un `curl`/`Invoke-WebRequest`
  suivi d'une conversion CSV→JSON) — un fichier, aucune dépendance
  Node.js.
- Le script télécharge les flux Awin/Effiliation/PA-API, les fusionne
  par EAN, et écrit le résultat dans `data/products.json`.
- Ce script tourne sur une tâche planifiée (Tâche planifiée Windows,
  ou une Action GitHub programmée en YAML — pas du Node.js non plus,
  juste une commande shell/Python déclenchée par un cron).
- Dans `js/api.js`, changer `DATA_URL` de `data/products.mock.json`
  vers `data/products.json`. Aucune autre ligne de l'app à toucher.

## 5. Ce qui reste hors-scope pour l'instant

- Les enseignes sans programme d'affiliation (souvent les petites
  chaînes locales) : pas de source légale simple → à exclure du
  périmètre v1, ou à couvrir plus tard par un signalement manuel des
  utilisateurs plutôt que par du scraping.
- Notifications push en tâche de fond : nécessitent un service de
  notification (ex. OneSignal, gratuit jusqu'à un certain volume) —
  à ajouter une fois le flux de données réel en place.
