# -*- coding: utf-8 -*-
"""Routeur API pour l'assistant 4H2M AI (POST /api/ai/chat)."""

from typing import List, Literal
from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from ..ai.service import generate_ai_response

router = APIRouter(prefix="/api/ai", tags=["4H2M AI"])


class ChatHistoryItem(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(..., max_length=2000)


class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    level: Literal["debutant", "technicien", "etudiant", "ingenieur"] = "technicien"
    lang: Literal["fr", "en", "ar"] = "fr"
    history: List[ChatHistoryItem] = Field(default_factory=list, max_length=10)


class CitationItem(BaseModel):
    id: str
    title: str
    route: str


class AIChatResponse(BaseModel):
    answer: str
    provider: str
    citations: List[CitationItem]
    follow_ups: List[str] = Field(default_factory=list)
    blocked: bool = False


@router.post("/chat", response_model=AIChatResponse)
async def chat_endpoint(payload: AIChatRequest, request: Request):
    client_ip = request.client.host if request.client else "local"
    return await generate_ai_response(
        message=payload.message,
        level=payload.level,
        lang=payload.lang,
        client_id=client_ip,
        history=[{"role": h.role, "text": h.text} for h in payload.history],
    )
