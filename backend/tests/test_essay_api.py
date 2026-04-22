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


def test_originscan_large_json():
    """OriginScan uses max_tokens=2200 with a large JSON schema prompt."""
    text = ("The quick brown fox jumps over the lazy dog repeatedly while "
            "scientists in distant labs analyze patterns in language. Through "
            "careful observation, they hope to distinguish authentic human "
            "expression from machine-generated text. The challenge grows as "
            "models improve, blurring lines between voice and algorithm. "
            "Yet certain quirks remain: rhythm shifts, unexpected word choices, "
            "small inconsistencies that hint at a human mind at work behind the keys.")
    prompt = (
        'Return ONLY valid JSON, no markdown: '
        '{"ai_probability":<0-100>,"verdict":"HUMAN|MIXED|AI",'
        '"confidence":<0-100>,"executive_summary":"<short>",'
        '"signals":{"perplexity_score":<0-100>,"burstiness_score":<0-100>},'
        '"red_flags":["a","b"],"human_signals":["c"],'
        '"sentences":[{"text":"x","ai_probability":50,"reason":"y"}]}\n'
        f'Text:"""{text}"""'
    )
    r = requests.post(f"{BASE_URL}/api/llm/claude",
                      json={"prompt": prompt, "max_tokens": 2200}, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    body = r.json()
    assert "text" in body and len(body["text"]) > 50
    parsed = json.loads(body["text"])
    assert "ai_probability" in parsed
    assert "verdict" in parsed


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
