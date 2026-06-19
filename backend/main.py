import sys
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

load_dotenv(ROOT.parent / ".env")

from routes import analysis, decision, insights, kpis, layers, reports  # noqa: E402

app = FastAPI(
    title="AgriInsight Togo API",
    description="Plateforme d'intelligence géospatiale agricole pour le Togo",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(kpis.router)
app.include_router(layers.router)
app.include_router(analysis.router)
app.include_router(reports.router)
app.include_router(decision.router)
app.include_router(insights.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "AgriInsight Togo"}
