import json
import os

import httpx
from dotenv import load_dotenv

load_dotenv()

DEFAULT_RESPONSE = {
    "score": 0,
    "summary": "Roaster could not analyze this resume.",
    "weaknesses": [],
}


def _normalize_response(raw: dict) -> dict:
    try:
        score = int(raw.get("score", 0))
    except Exception:
        score = 0
    score = max(0, min(100, score))

    summary = str(raw.get("summary", DEFAULT_RESPONSE["summary"])).strip()
    if not summary:
        summary = DEFAULT_RESPONSE["summary"]

    weaknesses = []
    raw_weaknesses = raw.get("weaknesses", [])
    if isinstance(raw_weaknesses, list):
        for item in raw_weaknesses:
            if not isinstance(item, dict):
                continue
            text_match = str(item.get("text_match", "")).strip()
            comment = str(item.get("comment", "")).strip()
            if text_match and comment:
                weaknesses.append({"text_match": text_match, "comment": comment})

    return {"score": score, "summary": summary, "weaknesses": weaknesses}


def _extract_http_error_detail(response: httpx.Response) -> str:
    try:
        payload = response.json()
        if isinstance(payload, dict) and payload.get("error"):
            return str(payload["error"])
    except Exception:
        pass
    return response.text.strip() or f"HTTP {response.status_code}"


def _is_memory_error(message: str) -> bool:
    text = message.lower()
    hints = (
        "more system memory",
        "model request too large",
        "insufficient memory",
        "out of memory",
    )
    return any(hint in text for hint in hints)


def _generate_roast(base_url: str, model: str, prompt: str) -> dict:
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False,
        "format": "json",
        "options": {"temperature": 0.3},
    }
    response = httpx.post(f"{base_url}/api/generate", json=payload, timeout=120.0)
    if response.is_error:
        detail = _extract_http_error_detail(response)
        raise RuntimeError(f"Ollama generate failed ({response.status_code}): {detail}")

    data = response.json()
    raw_json = data.get("response", "")
    if not raw_json:
        return DEFAULT_RESPONSE

    parsed = json.loads(raw_json)
    if not isinstance(parsed, dict):
        return DEFAULT_RESPONSE
    return _normalize_response(parsed)


def roast_resume(resume_text: str) -> dict:
    """Sends the resume text to a local Ollama model and returns structured JSON."""
    base_url = os.environ.get("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
    model = os.environ.get("OLLAMA_MODEL", "llama3.2:1b")
    fallback_model = os.environ.get("OLLAMA_FALLBACK_MODEL", "llama3.2:1b")

    prompt = f"""
You are a ruthless senior technical recruiter. Critique the resume below.
Be sarcastic but factual.
Return ONLY valid JSON with this exact schema:
{{
  "score": <int 0-100>,
  "summary": "<string sass_comment>",
  "weaknesses": [
    {{"text_match": "<exact substring from resume>", "comment": "<why it is bad>"}}
  ]
}}

Resume Text:
{resume_text}
"""

    try:
        return _generate_roast(base_url, model, prompt)
    except Exception as e:
        error_text = str(e)
        if fallback_model and fallback_model != model and _is_memory_error(error_text):
            try:
                return _generate_roast(base_url, fallback_model, prompt)
            except Exception as fallback_error:
                error_text = (
                    f"Primary model '{model}' failed, and fallback '{fallback_model}' failed: "
                    f"{fallback_error}"
                )

        print(f"Error calling local Ollama: {error_text}")
        fallback = DEFAULT_RESPONSE.copy()
        if _is_memory_error(error_text):
            fallback["summary"] = (
                f"Configured model '{model}' exceeds container memory. "
                "Set OLLAMA_MODEL to a smaller model like 'llama3.2:1b'."
            )
        else:
            fallback["summary"] = f"Local roaster failed: {error_text}"
        return fallback
