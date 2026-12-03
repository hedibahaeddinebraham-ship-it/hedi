# -*- coding: utf-8 -*-
"""Point d'entrée FastAPI 4H2M — IA Explicative & Plateforme Industrielle."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .db.database import init_db
from .routers import ai, industrial

app = FastAPI(
    title="4H2M — Maintenance Industrielle 4.0 & IA API",
    version="1.0.0",
    description="Backend RAG 4H2M AI, GMAO persistante, ingestion IIoT simulée/OT et moteur PHM.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "4h2m-backend", "ai_provider": settings.ai_provider}


app.include_router(ai.router)
app.include_router(industrial.router)
