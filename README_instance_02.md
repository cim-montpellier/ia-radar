# AI Creations Radar

Annuaire **100 % statique** (React + TypeScript + Vite) des meilleures créations et business IA vérifiés (jeux vidéo jouables, mondes 3D, sciences, prototypes CAD, vidéo/audio et SaaS rentables), actualisé toutes les **12 heures** via GitHub Actions et hébergé gratuitement sur **GitHub Pages**.

- **50 créations vérifiées** avec validation **Zod** anti-régression
- **9 modèles IA suivis** : Claude Opus 5.6, Claude Fable 5.2, GPT-6.3 Astra, Gemini 4 Neon, Gemini 4 Carbon, Kimi K3.2 Flash, Kimi K3.1 Pro, DeepSeek-V4.1-Flash, Multi-modèles
- **9 collecteurs gratuits** dans `scripts/collectors/` + branche orpheline `data-store`
- **PWA installable**, flux **RSS 2.0** (`./feed.xml`), `llms.txt`, `sitemap.xml`
- **Exports** CSV, Markdown et Import/Export JSON des favoris locaux
- **Zéro clé API côté client** (enrichissement Gemini Free Tier et alertes Discord/Telegram 100 % optionnels côté CI)

## Déploiement sur GitHub Pages

Suivez le tutoriel complet pas-à-pas en français dans **[GUIDE_DEPLOIEMENT.md](./GUIDE_DEPLOIEMENT.md)**.

## Commandes utiles

```bash
npm ci
node scripts/build-artifacts.mjs   # régénère stats.json, meta.json, feed.xml, sitemap.xml, llms.txt
npm run build                      # build statique compatible base: './'
npx tsc --noEmit                   # vérification TypeScript
```
