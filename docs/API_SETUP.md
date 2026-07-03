# Process à suivre pour brancher les vraies données

L'app est câblée sur `web/data/products.mock.json` (données de démo). Pour
la brancher sur de vraies disponibilités par pays, il n'y a pas de VPN ni
de scraping à mettre en place — il faut s'inscrire à des programmes
d'affiliation qui fournissent légalement un flux produit (prix + stock)
par pays.

Aucune de ces étapes n'est automatisable : ce sont des inscriptions
nominatives, validées manuellement par chaque plateforme. Les liens
ci-dessous ont été vérifiés le 03/07/2026.

**Contrainte "zéro carte bancaire"** — le tableau ci-dessous indique
clairement où une carte est demandée, pour que tu saches quoi éviter.

| Programme | Carte requise ? | Statut |
|---|---|---|
| Amazon Partenaires | Non, à l'inscription | ✅ à faire en premier |
| Effiliation | Non | ✅ bonne alternative à Awin |
| Awin | **Oui — dépôt de 5€ par CB** | ⚠️ à éviter si tu veux 0 carte |
| Bol.com Partner | Non, mais site avec contenu requis | ⏳ pas encore prêt (voir plus bas) |
| Render (hébergement) | Non | ✅ |
| Supabase (base de données) | Non | ✅ |

## 1. Amazon Partenaires (FR, DE, ES, IT — un compte par pays)

1. Aller sur **https://partenaires.amazon.fr/** (le lien `affiliate-program.amazon.fr`
   donné précédemment ne résout pas — c'est corrigé ici). Pour l'Allemagne,
   l'Espagne ou l'Italie, remplacer le `.fr` par `.de`, `.es`, `.it`.
2. Cliquer sur "Inscrivez-vous", se connecter avec un compte Amazon existant
   ou en créer un.
3. Renseigner l'URL du site (même en construction, le lien vers l'app
   déployée sur Render suffit pour démarrer).
4. Choisir un moyen de réception des gains (virement, carte cadeau Amazon,
   ou chèque) — **aucune carte bancaire à saisir pour s'inscrire**, cette
   étape ne sert qu'à définir comment Amazon te paie plus tard.
5. Une fois le compte approuvé, générer les clés **PA-API 5.0** (Product
   Advertising API) depuis Associates Central.
6. Contrainte à connaître, mise à jour par rapport à la version précédente
   de ce document : l'accès PA-API exige désormais **10 ventes qualifiées
   sur les 30 derniers jours glissants**, pas 180 jours sans condition.
   Concrètement, avant d'avoir du trafic réel, l'API risque d'être coupée
   rapidement — prévoir de démarrer avec les flux Effiliation en parallèle.

## 2. Effiliation (couvre Cdiscount, Boulanger selon les périodes)

1. S'inscrire sur **https://inter.effiliation.com/inscription-editeurs/**.
2. Inscription gratuite, sans carte bancaire. Certains programmes
   marchands s'activent en un clic, d'autres nécessitent une validation
   manuelle par l'enseigne.
3. Les coordonnées bancaires (IBAN/BIC) ne sont demandées que plus tard,
   pour recevoir les commissions — ce n'est pas une carte bancaire.

## 3. Awin — à éviter pour l'instant si tu veux "zéro carte"

Awin couvre bien MediaMarkt/Saturn, Fnac-Darty et Vanden Borre, mais
**demande un dépôt remboursable de 5€ par carte bancaire ou débit** dès
l'inscription (vérification d'identité). Le montant est recrédité au
premier seuil de paiement atteint, mais ça reste une carte à saisir.
À activer plus tard si cette contrainte n'est plus bloquante, sinon
rester sur Amazon + Effiliation pour le MVP.

Sources : [Awin — application process & joining fee](https://www.awin.com/gb/compliance-and-regulations/application-process-and-joining-fee), [Awin — pourquoi le sign-up fee](https://success.awin.com/s/article/Why-do-I-have-to-pay-the-sign-up-fee?language=en_US)

## 4. Bol.com Partner Program (Pays-Bas) — pas encore éligible

Pas de carte bancaire demandée, mais Bol.com exige un site avec **au
moins 10 pages de contenu original** en néerlandais (le contenu peut
être multilingue tant que le néerlandais est proposé). L'app actuelle
(une page unique) ne remplit pas ce critère — à revisiter une fois
qu'il y a du contenu éditorial (pages produits, guides d'achat, etc.).
Inscription : **https://partnerplatform.bol.com/**.

## 5. Comment le flux atterrit dans l'app

Depuis la mise en place du backend Render + Supabase (voir
[`DEPLOY_RENDER.md`](DEPLOY_RENDER.md)), le chemin est :

1. Un script (Python, pas de Node.js) télécharge les flux Amazon
   PA-API / Effiliation, les fusionne par EAN.
2. Il écrit le résultat dans les tables `products` / `offers` de
   Supabase (via `INSERT ... ON CONFLICT DO UPDATE`, sur le modèle de
   `backend/schema.sql`).
3. Le backend FastAPI (`backend/main.py`) lit ces tables et les sert
   en JSON sur `/api/products`.
4. Le front-end (`web/js/api.js`) les affiche automatiquement dès que
   `web/js/config.js` pointe vers l'URL du backend — aucune autre ligne
   à changer.

Ce script de synchronisation périodique n'existe pas encore : il est à
écrire une fois qu'un premier flux (Amazon ou Effiliation) est
réellement approuvé et accessible, pour éviter de coder contre une API
non confirmée.

## 6. Ce qui reste hors-scope pour l'instant

- Les enseignes sans programme d'affiliation (petites chaînes locales) :
  pas de source légale simple → à exclure du périmètre v1, ou à couvrir
  plus tard par un signalement manuel des utilisateurs plutôt que par du
  scraping.
- Notifications push en tâche de fond : nécessitent un service dédié
  (ex. OneSignal, gratuit jusqu'à un certain volume) — à ajouter une
  fois le flux de données réel en place.
