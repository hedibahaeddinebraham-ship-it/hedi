# -*- coding: utf-8 -*-
"""Configuration centralisée du backend FastAPI 4H2M."""

import os
from dataclasses import dataclass, field
from typing import List


@dataclass
class Settings:
    app_env: str = os.getenv("APP_ENV", "development")
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./artifacts/4h2m_local.db")
    ai_provider: str = os.getenv("AI_PROVIDER", "deterministic")
    ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    ollama_model: str = os.getenv("OLLAMA_MODEL", "llama3.2")
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    openai_model: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    jwt_secret: str = os.getenv("JWT_SECRET", "dev-4h2m-secret-only")
    ai_rate_limit_per_min: int = int(os.getenv("AI_RATE_LIMIT_PER_MIN", "30"))
    cors_origins: List[str] = field(
        default_factory=lambda: [
            o.strip()
            for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:4173").split(",")
            if o.strip()
        ]
    )


settings = Settings()
