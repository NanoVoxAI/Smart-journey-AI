"""Local Qwen 2.5 client for Ollama."""
from __future__ import annotations

import json
import os
from typing import Any

import requests


class QwenService:
    def __init__(self) -> None:
        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
        self.model = os.getenv("QWEN_MODEL", "qwen2.5:1.5b")
        self.timeout = float(os.getenv("OLLAMA_TIMEOUT", "120"))
        self.enabled = os.getenv("AI_ENABLED", "true").lower() in {"1", "true", "yes", "on"}

    def status(self) -> dict[str, Any]:
        if not self.enabled:
            return {"enabled": False, "available": False, "model": self.model, "reason": "AI disabled"}
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=4)
            response.raise_for_status()
            models = [item.get("name", "") for item in response.json().get("models", [])]
            installed = self.model in models
            return {
                "enabled": True,
                "available": installed,
                "ollama_running": True,
                "model": self.model,
                "installed": installed,
                "models": models,
                "reason": None if installed else f"Run: ollama pull {self.model}",
            }
        except requests.RequestException as exc:
            return {
                "enabled": True,
                "available": False,
                "ollama_running": False,
                "model": self.model,
                "installed": False,
                "reason": f"Ollama is not reachable: {exc.__class__.__name__}",
            }

    def chat(self, messages: list[dict[str, str]], json_mode: bool = False) -> str:
        if not self.enabled:
            raise RuntimeError("AI is disabled")
        payload: dict[str, Any] = {
            "model": self.model,
            "messages": messages,
            "stream": False,
            "options": {"temperature": 0.15, "num_predict": 650},
        }
        if json_mode:
            payload["format"] = "json"
        try:
            response = requests.post(f"{self.base_url}/api/chat", json=payload, timeout=self.timeout)
            response.raise_for_status()
            content = response.json().get("message", {}).get("content", "").strip()
            if not content:
                raise RuntimeError("Qwen returned an empty response")
            return content
        except requests.RequestException as exc:
            raise RuntimeError(
                f"Unable to contact local Ollama. Start Ollama and run: ollama pull {self.model}"
            ) from exc

    def generate(self, prompt: str, system: str | None = None, json_mode: bool = False) -> str:
        messages: list[dict[str, str]] = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})
        return self.chat(messages, json_mode=json_mode)

    def generate_json(self, prompt: str, system: str | None = None) -> dict[str, Any]:
        content = self.generate(prompt=prompt, system=system, json_mode=True)
        try:
            value = json.loads(content)
        except json.JSONDecodeError as exc:
            raise RuntimeError("Qwen did not return valid JSON") from exc
        if not isinstance(value, dict):
            raise RuntimeError("Qwen returned an unexpected JSON value")
        return value
