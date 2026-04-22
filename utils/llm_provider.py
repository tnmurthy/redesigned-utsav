import os
import requests
import json
from typing import Optional, Dict, Any

class LLMProvider:
    def __init__(self):
        self.ollama_url = os.getenv('OLLAMA_URL', 'http://localhost:11434')

    def generate(self, prompt: str, model: str = "qwen2.5-coder:7b-instruct-q4_K_M", temperature: float = 0.7, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """Generate using local Ollama instance."""
        payload = {
            "model": model,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": temperature}
        }
        if system_prompt:
            payload["system"] = system_prompt
            
        try:
            response = requests.post(f"{self.ollama_url}/api/generate", json=payload, timeout=60)
            response.raise_for_status()
            data = response.json()
            return {
                "text": data.get("response"),
                "tokens": data.get("prompt_eval_count", 0) + data.get("eval_count", 0)
            }
        except Exception as e:
            return {"text": None, "error": str(e)}

llm = LLMProvider()
