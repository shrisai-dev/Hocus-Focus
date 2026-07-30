from pydantic import BaseModel, Field
from typing import Optional
import uuid


class MentalModel(BaseModel):
    """A reusable 'lens' the companion uses when breaking a task down."""
    id: str = Field(default_factory=lambda: uuid.uuid4().hex[:8])
    name: str
    description: str
    prompt_fragment: str  # injected into the LLM system prompt when active


class MentalModelCreate(BaseModel):
    name: str
    description: str
    prompt_fragment: str


class BreakdownRequest(BaseModel):
    task: str
    mental_model_id: Optional[str] = None
    energy_level: Optional[str] = Field(
        default="medium", description="low | medium | high — nudges step size"
    )


class MicroStep(BaseModel):
    id: str = Field(default_factory=lambda: uuid.uuid4().hex[:8])
    title: str
    detail: str
    estimated_minutes: int
    done: bool = False


class BreakdownResponse(BaseModel):
    session_id: str
    task: str
    companion_message: str
    steps: list[MicroStep]


class StepUpdate(BaseModel):
    done: bool


class ChatMessage(BaseModel):
    role: str  # "user" | "guide"
    content: str


class ChatStartRequest(BaseModel):
    guide: str  # "friend" | "strict"


class ChatMessageRequest(BaseModel):
    session_id: str
    message: str


class ChatResponse(BaseModel):
    session_id: str
    reply: str
    ready_to_plan: bool
    history: list[ChatMessage]


class PlanItem(BaseModel):
    id: str = Field(default_factory=lambda: uuid.uuid4().hex[:8])
    title: str
    detail: str
    estimated_minutes: Optional[int] = None
    day_label: Optional[str] = None  # e.g. "Today", "Day 2" — used for timetable grouping
    start_time: Optional[str] = None  # e.g. "18:00" — timetable only
    end_time: Optional[str] = None
    done: bool = False


class PlanRequest(BaseModel):
    session_id: str  # the chat session to build a plan from
    available_start: str  # e.g. "18:00"
    available_end: str  # e.g. "22:00"
    available_days: int = Field(default=1, ge=1, le=14)


class PlanResponse(BaseModel):
    plan_id: str
    type: str  # "todo" | "timetable"
    title: str
    items: list[PlanItem]


class PlanItemUpdate(BaseModel):
    done: bool
