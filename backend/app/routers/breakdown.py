import uuid
from fastapi import APIRouter, HTTPException
from app import storage
from app.openai_client import generate_breakdown, LLMError
from app.schemas import BreakdownRequest, BreakdownResponse, MicroStep, StepUpdate

router = APIRouter(prefix="/breakdown", tags=["breakdown"])


@router.post("", response_model=BreakdownResponse)
async def create_breakdown(payload: BreakdownRequest):
    fragment = None
    if payload.mental_model_id:
        model = storage.get_mental_model(payload.mental_model_id)
        if not model:
            raise HTTPException(status_code=404, detail="Mental model not found")
        fragment = model.prompt_fragment

    try:
        raw = await generate_breakdown(payload.task, payload.energy_level, fragment)
    except LLMError as e:
        raise HTTPException(status_code=502, detail=str(e))

    steps = [MicroStep(**s) for s in raw["steps"]]
    session_id = uuid.uuid4().hex[:10]
    response = BreakdownResponse(
        session_id=session_id,
        task=payload.task,
        companion_message=raw["companion_message"],
        steps=steps,
    )
    storage.save_session(session_id, response)
    return response


@router.patch("/{session_id}/step/{step_id}", response_model=BreakdownResponse)
def update_step(session_id: str, step_id: str, update: StepUpdate):
    session = storage.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    found = False
    for step in session.steps:
        if step.id == step_id:
            step.done = update.done
            found = True
            break
    if not found:
        raise HTTPException(status_code=404, detail="Step not found")

    storage.save_session(session_id, session)
    return session
