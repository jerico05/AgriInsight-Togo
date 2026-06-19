# AgriInsight Togo

Plateforme d'intelligence géospatiale augmentée par l'IA pour l'aide à la décision agricole au Togo.

## Fonctionnalités

- **Vue d'ensemble** — KPIs et accès rapide aux analyses
- **Analyses détaillées** — Une fenêtre par jeu de données (exploitations, coopératives, ZAAP, marchés, pépinières, accessibilité) avec carte Togo compacte et pins colorés
- **Intelligence IA** — Insights automatiques + assistant conversationnel (Gemini Flash gratuit ou mode local)

## Sources de données

Données officielles collectées via [opendata.gouv.tg](https://opendata.gouv.tg) :

- Grandes et petites exploitations, plantations
- ZAAP (formes et champs individuels)
- Coopératives, marchés, pépinières
- Agriculture & développement rural

## Prérequis

- Python 3.11+
- Node.js 18+
- (Optionnel) Clé API Gemini gratuite : [Google AI Studio](https://aistudio.google.com/)

## Installation

```bash
# 1. Collecte des données
pip install -r scripts/requirements.txt
python scripts/download_data.py

# 2. Prétraitement
python scripts/preprocess.py

# 3. Backend (API Python — pas Node.js seul)
cd backend
pip install -r requirements.txt
cp ../.env.example ../.env   # Ajoutez votre GEMINI_API_KEY

# Une des commandes suivantes :
uvicorn main:app --reload --port 8000
# ou : npm run dev
# ou : .\run.ps1   (Windows)

# 4. Frontend (nouveau terminal — React)
cd frontend
npm install
npm run dev
```

Ouvrez **http://localhost:5173**

## Structure

```
agri-insight-togo/
├── data/raw/          # CSV téléchargés
├── data/processed/    # GeoJSON
├── data/exports/      # indicators.json
├── scripts/           # Collecte et preprocessing
├── backend/           # API FastAPI
└── frontend/          # React + Vite + Tailwind
```

## API

| Endpoint | Description |
|---|---|
| `GET /api/kpis` | Indicateurs clés |
| `GET /api/layers/{name}` | Couche GeoJSON |
| `GET /api/analysis/density` | Analyse densité |
| `GET /api/analysis/zaap` | Couverture ZAAP |
| `GET /api/analysis/accessibility` | Accessibilité services |
| `GET /api/analysis/layer/{name}` | Analyse détaillée par couche |
| `GET /api/insights` | Insights IA |
| `POST /api/chat` | Assistant conversationnel |

## Licence données

Données © Géoportail Open Data Togo — opendata.gouv.tg / geodata.gouv.tg
