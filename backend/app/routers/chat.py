import uuid
from fastapi import APIRouter, HTTPException
from app import storage
from app.openai_client import generate_chat_reply, LLMError
from app.schemas import (
    ChatStartRequest,
    ChatMessageRequest,
    ChatResponse,
    ChatMessage,
)

router = APIRouter(prefix="/chat", tags=["chat"])

OPENERS = {
    "friend": "Hey, I'm glad you're here. What's on your mind today, and what tasks are you finding hard to get going on?",
    "strict": "Alright, let's get into it. What's on your mind, and what's actually getting in your way right now?",
}


@router.post("/start", response_model=ChatResponse)
def start_chat(payload: ChatStartRequest):
    if payload.guide not in ("friend", "strict"):
        raise HTTPException(status_code=400, detail="guide must be 'friend' or 'strict'")

    session_id = uuid.uuid4().hex[:10]
    storage.create_chat(session_id, payload.guide)
    opener = OPENERS[payload.guide]
    storage.append_chat_message(session_id, ChatMessage(role="guide", content=opener))

    chat = storage.get_chat(session_id)
    return ChatResponse(
        session_id=session_id,
        reply=opener,
        ready_to_plan=False,
        history=chat["history"],
    )


@router.post("/message", response_model=ChatResponse)
async def send_message(payload: ChatMessageRequest):
    chat = storage.get_chat(payload.session_id)
    if not chat:
        raise HTTPException(status_code=404, detail="Chat session not found")

    storage.append_chat_message(
        payload.session_id, ChatMessage(role="user", content=payload.message)
    )
    chat = storage.get_chat(payload.session_id)

    try:
        history_dicts = [m.model_dump() for m in chat["history"]]
        result = await generate_chat_reply(chat["guide"], history_dicts)
    except LLMError as e:
        raise HTTPException(status_code=502, detail=str(e))

    storage.append_chat_message(
        payload.session_id, ChatMessage(role="guide", content=result["reply"])
    )
    chat = storage.get_chat(payload.session_id)

    return ChatResponse(
        session_id=payload.session_id,
        reply=result["reply"],
        ready_to_plan=bool(result.get("ready_to_plan", False)),
        history=chat["history"],
    )
