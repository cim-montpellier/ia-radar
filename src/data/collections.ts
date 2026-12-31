import type { CuratedCollection, MegaHubItem, SpotlightNote } from '../types/project';

export const COLLECTIONS: CuratedCollection[] = [
  {
    id: 'playable-browser-games',
    titleFr: 'Top Jeux jouables dans le navigateur',
    titleEn: 'Top playable browser games',
    descriptionFr:
      'Jeux WebGL2, Three.js et multijoueur conçus en quelques heures ou quelques jours avec Claude Opus 5.6, Fable 5.2 et GPT-6.3 Astra.',
    descriptionEn:
      'WebGL2, Three.js, and multiplayer games built in hours or days using Claude Opus 5.6, Fable 5.2, and GPT-6.3 Astra.',
    filterPatch: { tag: 'playable' },
    featuredIds: [
      '01-world-of-oldcraft',
      '05-driving-game-7-7mb',
      '09-slopwater',
      '18-flight-sim-1mb',
    ],
  },
  {
    id: 'verified-saas-business',
    titleFr: 'Business & SaaS vérifiés',
    titleEn: 'Verified business & SaaS',
    descriptionFr:
      'Applications monétisées, tableaux de revenus publics et produits lancés rapidement avec vérification Stripe / MRR.',
    descriptionEn:
      'Monetized apps, public revenue dashboards, and fast-shipped products backed by Stripe / MRR verification.',
    filterPatch: { category: 'business-saas' },
    featuredIds: ['03-trustmrr', '22-pixellab-mcp', '23-testing-apps-real-phones'],
  },
  {
    id: 'open-weight-under-2',
    titleFr: 'Prouesses Open-Weight / Local < 2 $',
    titleEn: 'Open-Weight & local builds under $2',
    descriptionFr:
      'Modèles ouverts MIT, exécution locale rapide et jeux complets générés pour moins d’un dollar d’API grâce au cache de contexte.',
    descriptionEn:
      'MIT open-weight models, fast local inference, and full games generated for under a dollar via context caching.',
    filterPatch: { tag: 'local-model' },
    featuredIds: [
      '13-deepseek-v4-1-flash-1214',
      '14-vramladder',
      '31-paris-3d-nyc-skyline',
      '32-tiki-bay-theme-park',
    ],
  },
  {
    id: 'cad-hardware-3d-print',
    titleFr: 'CAD, Hardware & Impression 3D',
    titleEn: 'CAD, hardware & 3D printing',
    descriptionFr:
      'Conceptions mécaniques CFD, PCB imprimables et objets fonctionnels testés en simulation avant fabrication réelle.',
    descriptionEn:
      'CFD mechanical designs, DIY PCBs, and printable functional parts validated in simulation before real fabrication.',
    filterPatch: { category: 'cad-hardware' },
    featuredIds: [
      '20-switch-flight-stick',
      '25-cargo-plane-3000-parts',
      '27-marble-scooter-3d',
      '21-interactive-3d-car-engine',
    ],
  },
  {
    id: 'worlds-3d-and-cinema',
    titleFr: 'Mondes 3D, Blender & Audio natif',
    titleEn: '3D worlds, Blender & native audio',
    descriptionFr:
      'Villes entières reconstruites par essaims d’agents, scènes Blender photoréalistes et transcriptions musicales note à note.',
    descriptionEn:
      'Full cities rebuilt by agent swarms, photorealistic Blender scenes, and note-for-note musical transcriptions.',
    filterPatch: { category: 'worlds-3d' },
    featuredIds: [
      '02-exploring-manhattan-3d',
      '04-ruhrside-3d',
      '06-little-wing-hendrix',
      '26-72-blender-scenes-kimi',
    ],
  },
];

export const MEGA_HUBS: MegaHubItem[] = [
  {
    id: 'hub-opus-games',
    title: 'awesome-claude-opus-5.6-games',
    url: 'https://github.com/JackChen-me/awesome-claude-opus-5.6-games',
    countLabel: 'Jeux jouables',
    descriptionFr: 'Collection dédiée aux jeux jouables et prototypes WebGL générés avec Opus 5.6.',
    descriptionEn: 'Curated list focused on playable browser games and WebGL builds made with Opus 5.6.',
  },
  {
    id: 'hub-opus-all',
    title: 'awesome-opus-5.6',
    url: 'https://github.com/fengyiqicoder/awesome-opus-5.6',
    countLabel: '504+ démos live',
    descriptionFr: 'Catalogue actualisé toutes les 12h regroupant démos, simulations et outils interactifs.',
    descriptionEn: 'Catalog refreshed every 12h covering live demos, simulations, and interactive tools.',
  },
  {
    id: 'hub-gpt-astra',
    title: 'awesome-gpt-6.3-astra',
    url: 'https://github.com/flowith-ai/awesome-gpt-6.3-astra',
    countLabel: '2 908+ créations',
    descriptionFr: 'Base communautaire massive documentant les cas d’usage vidéo, audio et jeux GPT-6.3 Astra.',
    descriptionEn: 'Large community archive documenting GPT-6.3 Astra video, audio, and game creations.',
  },
  {
    id: 'hub-kimi-videos',
    title: 'awesome-kimi-k3-1-videos',
    url: 'https://github.com/yihui-dev/awesome-kimi-k3-1-videos',
    countLabel: '187+ vidéos & 3D',
    descriptionFr: 'Animations, scènes Blender et démonstrations visuelles produites avec Kimi K3.1 / K3.2.',
    descriptionEn: 'Animations, Blender renders, and visual showcases built with Kimi K3.1 / K3.2.',
  },
  {
    id: 'hub-threejseval',
    title: 'threejseval.com',
    url: 'https://threejseval.com',
    countLabel: 'Benchmarks 3D',
    descriptionFr: 'Comparatif visuel de scènes Three.js identiques rendues par chaque modèle majeur.',
    descriptionEn: 'Side-by-side visual benchmark comparing identical Three.js scenes across frontier models.',
  },
  {
    id: 'hub-revenue',
    title: 'Shipped & Paid / TrustMRR',
    url: 'https://shippedandpaid.com/',
    countLabel: 'Revenus vérifiés',
    descriptionFr: 'Répertoire de produits IA et micro-SaaS affichant des revenus vérifiés Stripe / RevenueCat.',
    descriptionEn: 'Directory of AI products and micro-SaaS featuring verified Stripe / RevenueCat revenue.',
  },
];

export const SPOTLIGHT_NOTES: SpotlightNote[] = [
  {
    id: 'spot-lean-blackholes',
    model: 'Claude Fable 5.2',
    titleFr: 'Deux problèmes de trous noirs formalisés en Lean',
    titleEn: 'Two black-hole problems formalized in Lean',
    detailFr: 'Vérification formelle assistée par preuves mathématiques compilées sans erreur.',
    detailEn: 'Formal verification backed by machine-checked Lean mathematical proofs.',
  },
  {
    id: 'spot-fermat',
    model: 'Claude Fable 5.2',
    titleFr: 'Démonstration assistée type Fermat en 30 h',
    titleEn: '30-hour Fermat-style assisted proof session',
    detailFr: 'Chaîne de lemmes structurés et audités étape par étape sur session longue.',
    detailEn: 'Structured lemma pipeline audited step by step over a long-horizon session.',
  },
  {
    id: 'spot-hardware-3',
    model: 'Gemini 4 Carbon',
    titleFr: '3 appareils électroniques fabriqués sans retouche',
    titleEn: '3 electronic devices fabricated on first revision',
    detailFr: 'Schémas PCB, boîtiers CAD et firmware générés et validés dès le premier tirage.',
    detailEn: 'PCB schematics, CAD enclosures, and firmware validated on first fabrication pass.',
  },
  {
    id: 'spot-secbench',
    model: 'Gemini 4 Carbon',
    titleFr: 'SEC-bench Pro : 88,2 % de résolution',
    titleEn: 'SEC-bench Pro: 88.2% resolution score',
    detailFr: 'Évaluation d’audit défensif et de patchs sur vulnérabilités complexes multi-fichiers.',
    detailEn: 'Defensive auditing and patching benchmark across complex multi-file repositories.',
  },
];

export const BONUS_GAMES = [
  {
    title: 'Caldera Run',
    url: 'https://playcalderarun.com',
    descFr: 'Course arcade 3D jouable instantanément dans le navigateur.',
    descEn: 'Instant-play 3D arcade runner directly in your browser.',
  },
  {
    title: 'World Night Ride',
    url: 'https://world-night-ride.pages.dev/',
    descFr: 'Balade nocturne procédurale hébergée en statique sur Pages.',
    descEn: 'Procedural night driving experience hosted statically on Pages.',
  },
];
