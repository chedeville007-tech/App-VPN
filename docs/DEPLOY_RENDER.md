# Déployer sur Render + Supabase (0 carte bancaire)

Vérifié le 03/07/2026 : ni Render ni Supabase ne demandent de carte
bancaire sur leur offre gratuite. Deux services vont être créés sur
Render : le site statique (`web/`) et l'API Python (`backend/`), qui
lit la base Postgres Supabase.

## Étape 1 — Créer les tables dans Supabase

1. Ouvrir le projet Supabase (celui dont l'URL contient
   `dnmdxjgpiwhvsebthqip`).
2. Menu de gauche → **SQL Editor** → **New query**.
3. Coller le contenu de [`backend/schema.sql`](../backend/schema.sql)
   et cliquer **Run**. Ça crée les tables `products` / `offers` et les
   remplit avec les 5 produits de démo — l'app aura tout de suite du
   contenu une fois branchée.
4. Menu **Project Settings → Database** : c'est là que se trouvent
   `DATABASE_URL` (pooler, port 6543, pour l'usage courant) et
   `DIRECT_URL` (port 5432, pour les migrations) — les mêmes que celles
   déjà partagées, avec le vrai mot de passe à la place de
   `[YOUR-PASSWORD]`.

**Important** : ne jamais coller ces URL avec le vrai mot de passe dans
un fichier du repo (le repo est public). Elles ne doivent exister que
dans le dashboard Render (étape 3) ou dans un `.env` local non commité
(`backend/.env`, déjà ignoré par `.gitignore`).

## Étape 2 — Créer un compte Render

1. Aller sur **https://dashboard.render.com/register** et s'inscrire
   avec le compte GitHub `chedeville007-tech` (pas de carte demandée).
2. Autoriser Render à accéder au repo `App-VPN` quand c'est proposé.

## Étape 3 — Déployer avec le Blueprint (`render.yaml`)

Le repo contient déjà un `render.yaml` à la racine qui décrit les deux
services. Render sait le lire automatiquement :

1. Dashboard Render → **New +** → **Blueprint**.
2. Choisir le repo `chedeville007-tech/App-VPN`.
3. Render détecte `render.yaml` et propose de créer `stockeurope-api`
   (le backend Python) et `stockeurope-web` (le site statique).
4. Au moment de valider, Render demande les 3 variables marquées
   `sync: false` pour `stockeurope-api` :
   - `DATABASE_URL` → coller l'URL pooler (port 6543) avec le vrai mot
     de passe.
   - `DIRECT_URL` → coller l'URL directe (port 5432) avec le vrai mot
     de passe.
   - `ALLOWED_ORIGIN` → laisser vide pour l'instant, on la complète à
     l'étape 5 une fois l'URL du site connue (mettre temporairement `*`
     si Render exige une valeur non vide).
5. Cliquer **Apply** / **Create**. Les deux services se déploient
   (quelques minutes pour le backend Python).

Si le Blueprint n'est pas proposé automatiquement (interface Render qui
évolue), le faire à la main donne le même résultat :

- **New + → Web Service** → repo `App-VPN` → Root Directory `backend`
  → Runtime `Python 3` → Build Command `pip install -r requirements.txt`
  → Start Command `uvicorn main:app --host 0.0.0.0 --port $PORT` →
  Instance Type `Free` → ajouter les env vars `DATABASE_URL`,
  `DIRECT_URL`, `ALLOWED_ORIGIN` dans l'onglet **Environment**.
- **New + → Static Site** → repo `App-VPN` → Root Directory `web` →
  Build Command vide ou `echo ok` → Publish Directory `.`.

## Étape 4 — Vérifier le backend

Une fois `stockeurope-api` déployé, Render donne une URL du type
`https://stockeurope-api.onrender.com`. Tester :

- `https://stockeurope-api.onrender.com/health` → doit répondre
  `{"status":"ok"}`.
- `https://stockeurope-api.onrender.com/api/products` → doit renvoyer
  la liste des 5 produits de démo.

Sur le plan gratuit, le service s'endort après 15 minutes sans trafic
et met 30 à 60 secondes à se réveiller au premier appel suivant — normal,
pas un bug.

## Étape 5 — Brancher le site sur le backend

1. Éditer `web/js/config.js` et remplacer :
   ```js
   API_BASE_URL: "",
   ```
   par :
   ```js
   API_BASE_URL: "https://stockeurope-api.onrender.com",
   ```
   (avec la vraie URL donnée par Render à l'étape précédente).
2. Committer et pousser ce seul changement — Render redéploie le site
   statique automatiquement à chaque push sur `main`.
3. Retourner dans le service `stockeurope-api` sur Render → Environment
   → mettre à jour `ALLOWED_ORIGIN` avec l'URL du site
   (`https://stockeurope-web.onrender.com`) pour que le navigateur soit
   autorisé à appeler l'API (CORS).

## Étape 6 — Vérifier dans l'app

Ouvrir le site déployé (`https://stockeurope-web.onrender.com`) : le
badge en haut doit passer de "Bêta — données de démo" à "Connecté —
données live". Si le badge reste sur "démo", vérifier dans la console
du navigateur (F12) l'erreur réseau — le cas le plus fréquent est
`ALLOWED_ORIGIN` pas encore mis à jour côté backend.
