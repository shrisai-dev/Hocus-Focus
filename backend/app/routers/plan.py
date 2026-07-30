import uuid
from fastapi import APIRouter, HTTPException
from app import storage
from app.openai_client import generate_plan, LLMError
from app.schemas import PlanRequest, PlanResponse, PlanItem, PlanItemUpdate

router = APIRouter(prefix="/plan", tags=["plan"])


@router.post("/generate", response_model=PlanResponse)
async def create_plan(payload: PlanRequest):
    chat = storage.get_chat(payload.session_id)
    if not chat:
        raise HTTPException(status_code=404, detail="Chat session not found")

    history_dicts = [m.model_dump() for m in chat["history"]]

    try:
        raw = await generate_plan(
            history_dicts, payload.available_start, payload.available_end, payload.available_days
        )
    except LLMError as e:
        raise HTTPException(status_code=502, detail=str(e))

    items = [PlanItem(**item) for item in raw["items"]]
    plan_id = uuid.uuid4().hex[:10]
    plan = PlanResponse(
        plan_id=plan_id,
        type=raw["type"],
        title=raw["title"],
        items=items,
    )
    storage.save_plan(plan_id, plan)
    return plan


@router.patch("/{plan_id}/item/{item_id}", response_model=PlanResponse)
def update_plan_item(plan_id: str, item_id: str, update: PlanItemUpdate):
    plan = storage.get_plan(plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    found = False
    for item in plan.items:
        if item.id == item_id:
            item.done = update.done
            found = True
            break
    if not found:
        raise HTTPException(status_code=404, detail="Item not found")

    storage.save_plan(plan_id, plan)
    return plan
