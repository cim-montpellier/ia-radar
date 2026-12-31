# Guide de déploiement — AI Creations Radar (GitHub Pages + Actions)

Ce guide explique pas à pas comment mettre en ligne **AI Creations Radar** gratuitement, sans serveur ni base de données payante, avec mise à jour automatique **toutes les 12 heures**.

---

## 0. Prérequis & aperçu du fonctionnement

Vous avez uniquement besoin de :
- Un **compte GitHub gratuit**
- Environ **10 minutes** pour la mise en ligne initiale
- Aucun serveur, aucune carte bancaire, aucune clé API côté navigateur

Architecture automatique :

```text
Sources publiques (9 flux gratuits)
        │
        ▼
GitHub Actions (toutes les 12 h · cron 17 4,16 * * *)
        ├── Collecte + dédoublonnage + validation Zod anti-régression
        ├── Enrichissement Gemini Free Tier (optionnel, côté CI uniquement)
        ├── Génération : projects.json, stats.json, meta.json, feed.xml, sitemap.xml, llms.txt
        ├── Archivage sur branche orpheline `data-store` (zéro spam sur `main`)
        ├── Build statique Vite (`dist/`) + alerte Discord/Telegram optionnelle
        ▼
GitHub Pages (site 100 % statique, gratuit, HTTPS automatique)
```

---

## 1. Exporter depuis Google AI Studio vers un dépôt public GitHub

1. Exportez le code vers un **nouveau dépôt GitHub public**.
   - **Pourquoi public ?** Avec un dépôt public, **GitHub Pages** et **GitHub Actions** sont entièrement gratuits et illimités pour ce type d'usage.
2. Vérifiez rapidement en local (si vous clonez le dépôt) :
   ```bash
   npm ci
   npx --yes tsx --test src/lib/filters.test.ts src/lib/cover.test.ts
   node --test scripts/lib/utils.test.mjs
   npm run build
   ```
   Vérifiez que la commande se termine sans erreur et que le dossier `dist/` contient `index.html`, `feed.xml`, `llms.txt`, `sitemap.xml`, `manifest.webmanifest`, `sw.js` et `data/projects.json`.

---

## 2. Activer GitHub Pages

1. Ouvrez votre dépôt sur GitHub.
2. Allez dans **Settings** → **Pages** (menu de gauche).
3. Sous **Build and deployment**, sélectionnez **Source : GitHub Actions**.
4. N'utilisez pas « Deploy from a branch » : le workflow s'occupe directement du déploiement.

---

## 3. Autoriser le workflow & la branche orpheline `data-store`

1. Allez dans **Settings** → **Actions** → **General**.
2. Faites défiler jusqu'à **Workflow permissions**.
3. Sélectionnez **Read and write permissions** et cliquez sur **Save**.
4. Le fichier `.github/workflows/sync-and-deploy.yml` utilise déjà le principe de moindre privilège :
   - permissions globales : `contents: read`
   - job `sync-and-build` : `contents: write`, `pages: read`
   - job `deploy` : `pages: write`, `id-token: write`
   Cela permet au robot `github-actions[bot]` d'écraser proprement la branche orpheline `data-store` en un seul commit propre à chaque cycle, sans polluer l'historique de `main`.

---

## 4. Ajouter (optionnel) les secrets gratuits

Le site fonctionne parfaitement **sans aucun secret**. Les secrets suivants sont facultatifs et restent **100 % côté serveur GitHub Actions** (jamais exposés dans `src/` ni `dist/`).

Pour les ajouter : **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.

- **`GEMINI_API_KEY`** *(optionnel)*
  - Créez une clé gratuite dans **Google AI Studio**.
  - Permet d'enrichir automatiquement par lots les nouveaux projets détectés (`gemini-4-hydrogen` → fallback `gemini-3.8-flash` → fallback `gemini-3.5-flash-lite`).
  - Sans cette clé, le script bascule automatiquement en mode déterministe gratuit.
- **`DISCORD_WEBHOOK_URL`** *(optionnel)*
  - Dans Discord : paramètres du salon → Intégrations → Webhooks → Copier l'URL.
  - Envoie un résumé sobre uniquement pour les **nouveaux projets Tier S** (max 5 par run, anti-spam via `data/notified-tier-s.json`).
- **`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`** *(optionnel)*
  - Créez un bot via `@BotFather` et récupérez votre identifiant de chat.

---

## 5. Lancer et vérifier le premier run dynamique

1. Allez dans l'onglet **Actions** du dépôt.
2. Cliquez sur **Sync Data & Deploy GitHub Pages** à gauche.
3. Cliquez sur **Run workflow** → branche `main` → **Run workflow**.
4. Attendez 1 à 2 minutes que les deux jobs (`sync-and-build` et `deploy`) passent au vert ✅.
5. Ouvrez votre site public :
   `https://<votre-utilisateur>.github.io/<nom-du-depot>/`
6. Vérifiez les fichiers générés :
   - `https://<votre-utilisateur>.github.io/<nom-du-depot>/data/sources-health.json` (santé des 9 flux)
   - `https://<votre-utilisateur>.github.io/<nom-du-depot>/feed.xml` (flux RSS 2.0)
   - `https://<votre-utilisateur>.github.io/<nom-du-depot>/llms.txt` (index lisible par les IA)
   - `https://<votre-utilisateur>.github.io/<nom-du-depot>/sitemap.xml` (plan du site)

---

## 6. Personnaliser l'automatisation

### Passer d'une mise à jour toutes les 12 h à toutes les 6 h
Dans `.github/workflows/sync-and-deploy.yml`, remplacez la ligne `cron` :
```yaml
    - cron: '17 1,7,13,19 * * *' # toutes les 6h (Europe/Paris)
```

### Ajouter une chaîne YouTube, une liste Awesome ou un compte Bluesky
Modifiez simplement `scripts/config/sources.json` :
- **YouTube** : ajoutez l'identifiant `channel_id` (ex. `UC...`, ou playlist d'uploads `UULF...`) dans `youtubeChannels`.
- **GitHub Awesome** : ajoutez `proprietaire/depot` dans `awesomeLists`.
- **Bluesky** : ajoutez le handle (ex. `auteur.bsky.social`) dans `blueskyAuthors`.
- **Flux RSS** : ajoutez l'URL complète dans `rssFeeds`.

### Épingler un projet manuellement
Ajoutez une fiche respectant le schéma Zod (`scripts/lib/schema.mjs`) dans le tableau `items` de `scripts/config/manual-seeds.json`. Elle sera automatiquement fusionnée au prochain cycle.

---

## 7. Dépannage & maintenance long terme

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| **404 sur GitHub Pages** | Source Pages non configurée sur GitHub Actions | `Settings → Pages → Source : GitHub Actions`, puis relancez `Run workflow`. |
| **403 permission denied (`data-store`)** | Droits en écriture désactivés | `Settings → Actions → General → Workflow permissions → Read and write permissions`. |
| **429 Gemini Free Tier** | Quota temporaire atteint | Aucune action urgente : `enrich.mjs` bascule automatiquement sur le modèle de secours ou le mode déterministe sans casser le déploiement. |
| **Cron suspendu après 60 jours** | Règle GitHub d'inactivité sur les dépôts sans commit | Si vous n'avez pas poussé sur `main` depuis 60 jours, cliquez sur **Enable workflow** dans l'onglet **Actions** (un simple run manuel ou un petit commit relance la minuterie). |
| **Réinitialiser le snapshot `data-store`** | Archive corrompue ou test raté | Supprimez la branche `data-store` (`Settings`/`Branches`) puis relancez `Run workflow` : elle sera recréée proprement depuis `public/data/projects.json`. |
| **Sécurité long terme (2026)** | Mises à jour d'actions tierces | Pensez à épingler `actions/checkout`, `actions/setup-node`, `actions/upload-pages-artifact` et `actions/deploy-pages` sur leur **SHA de commit complet (40 caractères)** dans `.github/workflows/sync-and-deploy.yml`. |
