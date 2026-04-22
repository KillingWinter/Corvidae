from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import uuid
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# MongoDB connection
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# Emergent LLM key
EMERGENT_LLM_KEY = os.environ["EMERGENT_LLM_KEY"]

# App + router
app = FastAPI()
api_router = APIRouter(prefix="/api")


class ClaudeRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    max_tokens: int = Field(default=1400, ge=64, le=8000)


class ClaudeResponse(BaseModel):
    text: str


@api_router.get("/")
async def root():
    return {"message": "Essay Checker API"}


@api_router.post("/llm/claude", response_model=ClaudeResponse)
async def claude_chat(req: ClaudeRequest):
    """Call Claude Sonnet 4 via Emergent Universal LLM key.
    Returns stripped text with any markdown code fences removed.
    """
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"essay-{uuid.uuid4()}",
            system_message=(
                "You are an expert academic writing assistant. "
                "When asked for JSON, return ONLY valid JSON with no markdown "
                "code fences and no surrounding commentary."
            ),
        ).with_model("anthropic", "claude-4-sonnet-20250514").with_params(
            max_tokens=req.max_tokens
        )

        reply = await chat.send_message(UserMessage(text=req.prompt))
        text = (reply or "").strip()
        # Strip accidental code fences
        if text.startswith("```"):
            text = text.split("```", 2)
            # After split: ['', 'json\n{...}', '...'] or similar
            if len(text) >= 2:
                body = text[1]
                if body.startswith("json"):
                    body = body[4:]
                text = body.strip()
            else:
                text = ""
        return ClaudeResponse(text=text)
    except Exception as e:
        logging.exception("Claude call failed")
        raise HTTPException(status_code=500, detail=f"LLM call failed: {e}")


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
