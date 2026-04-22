import os
import json
import requests
import pytest

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://app-builder-4577.preview.emergentagent.com").rstrip("/")
TIMEOUT = 90


def test_health():
    r = requests.get(f"{BASE_URL}/api/", timeout=30)
    assert r.status_code == 200
    assert "message" in r.json()


def test_claude_simple():
    r = requests.post(f"{BASE_URL}/api/llm/claude",
                      json={"prompt": "Reply with exactly: PONG", "max_tokens": 64},
                      timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "text" in data and isinstance(data["text"], str) and len(data["text"]) > 0


def test_claude_json_strip_fences():
    prompt = ('Return ONLY this JSON wrapped in triple-backtick json fences: '
              '{"ok": true, "n": 7}')
    r = requests.post(f"{BASE_URL}/api/llm/claude",
                      json={"prompt": prompt, "max_tokens": 128},
                      timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    text = r.json()["text"]
    assert "```" not in text
    parsed = json.loads(text)
    assert parsed.get("ok") is True


def test_claude_validation():
    r = requests.post(f"{BASE_URL}/api/llm/claude", json={"prompt": ""}, timeout=30)
    assert r.status_code == 422


def test_analyze_essay_json():
    essay = ("Climate change is one of the most pressing issues of our time. "
             "It affects ecosystems, economies, and human health across the globe. "
             "Although scientists have warned about its impacts for decades, "
             "meaningful action has been slow. Individuals, corporations, and "
             "governments must collaborate to reduce emissions, transition to renewable "
             "energy, and protect vulnerable communities from the consequences already underway.")
    prompt = (f'Return ONLY valid JSON: {{"overall_score":<0-100>,"grade":"A-F",'
              f'"categories":{{"grammar":{{"score":0}}}}}}\nEssay: """{essay}"""')
    r = requests.post(f"{BASE_URL}/api/llm/claude",
                      json={"prompt": prompt, "max_tokens": 800}, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    parsed = json.loads(r.json()["text"])
    assert "overall_score" in parsed
