"""
In-memory storage for the MVP. Swap this for Postgres/SQLAlchemy later —
the router layer only talks to the functions below, so the storage
implementation can change without touching the API surface.
"""
from app.schemas import MentalModel, BreakdownResponse, ChatMessage, PlanResponse

_mental_models: dict[str, MentalModel] = {}
_sessions: dict[str, BreakdownResponse] = {}  # task-breakdown "id" -> response
_chats: dict[str, dict] = {}  # chat session id -> {"guide": str, "history": [ChatMessage]}
_plans: dict[str, PlanResponse] = {}  # plan id -> PlanResponse


def _seed():
    defaults = [
        MentalModel(
            name="Body doubling",
            description="Steps are framed as if someone is quietly working alongside you.",
            prompt_fragment=(
                "Write steps as if a calm friend is sitting next to the user while they "
                "work. Keep each step short enough to say out loud in one breath."
            ),
        ),
        MentalModel(
            name="Lowest activation energy",
            description="Optimizes for the smallest possible first move, not the most efficient plan.",
            prompt_fragment=(
                "Make the very first step almost absurdly small — something that takes "
                "under 2 minutes and requires no decision-making. Momentum matters more than efficiency."
            ),
        ),
        MentalModel(
            name="Time-blind friendly",
            description="Adds concrete time anchors since 'later' and 'soon' don't work well.",
            prompt_fragment=(
                "Attach a realistic minute estimate to every step, and call out when a "
                "step is a good place to set a timer."
            ),
        ),
    ]
    for m in defaults:
        _mental_models[m.id] = m


_seed()


def list_mental_models() -> list[MentalModel]:
    return list(_mental_models.values())


def get_mental_model(model_id: str) -> MentalModel | None:
    return _mental_models.get(model_id)


def create_mental_model(model: MentalModel) -> MentalModel:
    _mental_models[model.id] = model
    return model


def delete_mental_model(model_id: str) -> bool:
    return _mental_models.pop(model_id, None) is not None


def save_session(session_id: str, response: BreakdownResponse):
    _sessions[session_id] = response


def get_session(session_id: str) -> BreakdownResponse | None:
    return _sessions.get(session_id)


def create_chat(session_id: str, guide: str):
    _chats[session_id] = {"guide": guide, "history": []}


def get_chat(session_id: str) -> dict | None:
    return _chats.get(session_id)


def append_chat_message(session_id: str, message: ChatMessage):
    _chats[session_id]["history"].append(message)


def save_plan(plan_id: str, plan: PlanResponse):
    _plans[plan_id] = plan


def get_plan(plan_id: str) -> PlanResponse | None:
    return _plans.get(plan_id)
