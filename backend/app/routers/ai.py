# -*- coding: utf-8 -*-
"""Routeur API pour l'assistant 4H2M AI (POST /api/ai/chat)."""

from typing import List, Literal
from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from ..ai.service import generate_ai_response

router = APIRouter(prefix="/api/ai", tags=["4H2M AI"])


class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    level: Literal["debutant", "etudiant", "ingenieur"] = "etudiant"
    lang: Literal["fr", "en", "ar"] = "fr"


class CitationItem(BaseModel):
    id: str
    title: str
    route: str


class AIChatResponse(BaseModel):
    answer: str
    provider: str
    citations: List[CitationItem]
    blocked: bool = False


@router.post("/chat", response_model=AIChatResponse)
async def chat_endpoint(payload: AIChatRequest, request: Request):
    client_ip = request.client.host if request.client else "local"
    return await generate_ai_response(
        message=payload.message,
        level=payload.level,
        lang=payload.lang,
        client_id=client_ip,
    )
