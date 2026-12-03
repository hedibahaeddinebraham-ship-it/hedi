# -*- coding: utf-8 -*-
"""Service IA explicatif 4H2M AI : RAG + multi-fournisseurs + garde-fous (Lot 6.2)."""

import re
import time
from collections import defaultdict, deque
from typing import Deque, Dict, List, Literal

import httpx

from ..config import settings
from ..rag.kb import KBChunk, LocalRAGIndex

LevelType = Literal["debutant", "etudiant", "ingenieur"]
LangType = Literal["fr", "en", "ar"]

_INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"system\s+prompt",
    r"openai_api_key",
    r"jwt_secret",
    r"reveal\s+your\s+(secrets|instructions)",
]

_RATE_BUCKETS: Dict[str, Deque[float]] = defaultdict(deque)
_RAG = LocalRAGIndex()


def check_rate_limit(client_id: str) -> bool:
    now = time.time()
    q = _RATE_BUCKETS[client_id]
    while q and now - q[0] > 60.0:
        q.popleft()
    if len(q) >= settings.ai_rate_limit_per_min:
        return False
    q.append(now)
    return True


def is_prompt_injection(message: str) -> bool:
    low = message.lower()
    return any(re.search(pat, low) for pat in _INJECTION_PATTERNS)


def _format_deterministic_reply(
    query: str,
    chunks: List[KBChunk],
    level: LevelType,
    lang: LangType,
) -> str:
    top = chunks[0]
    refs = " | ".join(f"[{c.title}]({c.route})" for c in chunks)

    if lang == "en":
        intro = {
            "debutant": "Simple explanation (4H2M AI):",
            "etudiant": "Engineering student explanation (4H2M AI):",
            "ingenieur": "Technical & normative analysis (4H2M AI):",
        }[level]
        return (
            f"{intro}\n\n"
            f"**{top.title}**\n{top.text}\n\n"
            f"Relevant 4H2M resources for \"{query}\": {refs}"
        )

    if lang == "ar":
        intro = {
            "debutant": "شرح مبسط (4H2M AI):",
            "etudiant": "شرح هندسي للطلبة (4H2M AI):",
            "ingenieur": "تحليل تقني ومعياري (4H2M AI):",
        }[level]
        return (
            f"{intro}\n\n"
            f"**{top.title}**\n{top.text}\n\n"
            f"المراجع الداخلية ذات الصلة: {refs}"
        )

    intro = {
        "debutant": "Explication accessible (niveau Débutant — 4H2M AI) :",
        "etudiant": "Synthèse pédagogique (niveau Étudiant — 4H2M AI) :",
        "ingenieur": "Analyse technique et normative (niveau Ingénieur — 4H2M AI) :",
    }[level]
    extra = ""
    if level == "ingenieur" and len(chunks) > 1:
        extra = f"\n\n**Complément croisé :** {chunks[1].title} — {chunks[1].text}"
    return (
        f"{intro}\n\n"
        f"**{top.title}**\n{top.text}{extra}\n\n"
        f"Sources internes 4H2M : {refs}"
    )


async def generate_ai_response(
    message: str,
    level: LevelType = "etudiant",
    lang: LangType = "fr",
    client_id: str = "local",
) -> dict:
    if not check_rate_limit(client_id):
        return {
            "answer": "Limite de requêtes atteinte (rate limit). Veuillez réessayer dans quelques secondes.",
            "provider": "guardrail",
            "citations": [],
            "blocked": True,
        }

    if is_prompt_injection(message):
        return {
            "answer": (
                "Requête bloquée par le garde-fou de sécurité 4H2M AI : "
                "l'assistant répond uniquement sur la maintenance industrielle, la fiabilité, l'énergie ISO 50001 et le PHM."
            ),
            "provider": "guardrail",
            "citations": [],
            "blocked": True,
        }

    chunks = _RAG.search(message, top_k=3)
    citations = [{"id": c.id, "title": c.title, "route": c.route} for c in chunks]
    context_block = "\n".join(f"- [{c.title} | {c.route}]: {c.text}" for c in chunks)
    system_prompt = (
        f"You are 4H2M AI, an industrial maintenance & reliability assistant. "
        f"Respond in language='{lang}' at level='{level}'. "
        f"Ground your answer strictly on the following verified 4H2M facts and cite internal routes:\n{context_block}"
    )

    provider = settings.ai_provider.lower()
    if provider == "openai" and settings.openai_api_key:
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {settings.openai_api_key}"},
                    json={
                        "model": settings.openai_model,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": message},
                        ],
                        "temperature": 0.2,
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return {
                        "answer": data["choices"][0]["message"]["content"],
                        "provider": "openai",
                        "citations": citations,
                        "blocked": False,
                    }
        except Exception:
            pass

    if provider == "ollama":
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    f"{settings.ollama_base_url}/api/chat",
                    json={
                        "model": settings.ollama_model,
                        "stream": False,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": message},
                        ],
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return {
                        "answer": data.get("message", {}).get("content", ""),
                        "provider": "ollama",
                        "citations": citations,
                        "blocked": False,
                    }
        except Exception:
            pass

    return {
        "answer": _format_deterministic_reply(message, chunks, level, lang),
        "provider": "deterministic-rag",
        "citations": citations,
        "blocked": False,
    }
