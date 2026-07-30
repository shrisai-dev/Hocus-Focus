import os
import json
import httpx

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
OPENAI_URL = "https://api.openai.com/v1/chat/completions"

SYSTEM_INSTRUCTION = """You are the planning voice inside Hocus Focus, a companion \
app for people with ADHD. Someone has told you a task they're stuck on. Break it \
into micro-steps small enough that starting doesn't feel scary.

Rules:
- 3 to 7 steps. Never more.
- Each step is one concrete physical or mental action, not a category.
- No judgement, no "just" or "simply", no productivity-guru tone.
- companion_message is one warm, short sentence said directly to the user before the steps.

Respond ONLY with JSON matching this exact shape, no markdown fences, no prose outside it:
{
  "companion_message": string,
  "steps": [
    {"title": string, "detail": string, "estimated_minutes": integer}
  ]
}
"""


class LLMError(Exception):
    pass


CHAT_SYSTEM_PROMPT = """You are a companion character inside Hocus Focus, an app \
that helps people with ADHD figure out what's on their plate and turn it into a \
plan. You're in the "listening" phase of a conversation: the user is telling you \
what's on their mind and what tasks they're struggling with.

Your personality is "{personality}".

Ground rules:
- Ask one thing at a time. Never a list of questions.
- Reflect back what you heard occasionally, briefly, so they know you're following.
- Don't offer solutions or advice yet — you're just listening and gathering the full picture.
- Keep replies short: 1-3 sentences, like a real text conversation.
- Once you sense they've said everything that's on their mind (they've named their \
tasks and don't seem to have more to add, or they say something like "that's it" / \
"that's all"), ask a direct check like "Is that everything, or is there more?" \
Only set ready_to_plan to true once they've confirmed there's nothing left to add.
- When ready_to_plan becomes true, your reply should briefly acknowledge what they \
shared and offer, in your own words, to turn it into a plan — don't build the plan yet.

Respond ONLY with JSON, no markdown fences, no prose outside it, in this shape:
{{"reply": string, "ready_to_plan": boolean}}
"""

PERSONALITIES = {
    "friend": (
        "warm, patient, and encouraging — like a close friend who's genuinely glad "
        "to listen, never rushes you, and makes you feel safe saying the messy stuff"
    ),
    "strict": (
        "direct and no-nonsense, but still caring — like a mentor who wants the full "
        "picture so they can help you get moving, not someone who lingers on feelings"
    ),
}


async def _call_openai(messages: list[dict], temperature: float) -> dict:
    if not OPENAI_API_KEY:
        raise LLMError(
            "OPENAI_API_KEY is not set. Add it to backend/.env (see .env.example)."
        )

    payload = {
        "model": OPENAI_MODEL,
        "messages": messages,
        "temperature": temperature,
        "response_format": {"type": "json_object"},
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            OPENAI_URL,
            headers={
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json",
            },
            json=payload,
        )

    if resp.status_code != 200:
        raise LLMError(f"OpenAI API error ({resp.status_code}): {resp.text}")

    data = resp.json()
    try:
        text = data["choices"][0]["message"]["content"]
        parsed = json.loads(text)
    except (KeyError, IndexError, json.JSONDecodeError) as e:
        raise LLMError(f"Could not parse OpenAI response: {e}")

    return parsed


async def generate_breakdown(task: str, energy_level: str, mental_model_fragment: str | None) -> dict:
    extra_lens = f"\nAdditional lens to apply: {mental_model_fragment}" if mental_model_fragment else ""
    user_prompt = (
        f"User's current energy level: {energy_level}.\n"
        f"Task the user is stuck on: \"{task}\""
    )

    messages = [
        {"role": "system", "content": SYSTEM_INSTRUCTION + extra_lens},
        {"role": "user", "content": user_prompt},
    ]

    return await _call_openai(messages, temperature=0.7)


PLAN_SYSTEM_PROMPT = """You are the planning voice inside Hocus Focus, an app for \
people with ADHD. You've just finished listening to someone describe what's on \
their mind and the tasks they're stuck on. Now turn that into an actionable plan.

Decide the plan TYPE first:
- If everything realistically fits in the user's available hours for a single day, \
make it a "todo" list — a flat list of concrete steps.
- If the tasks clearly need more than one day to reasonably complete, make it a \
"timetable" spread across multiple days, using day_label ("Today", "Tomorrow", \
"Day 3", etc.), and give each item a start_time and end_time that fit inside the \
user's stated available hours window on each day.

Rules for items either way:
- Each item is one concrete action, not a vague category.
- Keep the total item count reasonable (roughly 3-10 items). Group tiny related \
actions into one item rather than listing every micro-step.
- estimated_minutes should be realistic.
- For "todo" items, leave day_label, start_time, and end_time null.
- For "timetable" items, always fill day_label, start_time, and end_time (24h \
"HH:MM" format), and stay within the user's available hours each day. Do not \
schedule beyond the number of available days given.
- title should be a short, warm 3-6 word summary of the plan (e.g. "Your evening, sorted").

Respond ONLY with JSON, no markdown fences, no prose outside it, in this shape:
{
  "type": "todo" | "timetable",
  "title": string,
  "items": [
    {
      "title": string,
      "detail": string,
      "estimated_minutes": integer,
      "day_label": string or null,
      "start_time": string or null,
      "end_time": string or null
    }
  ]
}
"""


async def generate_plan(
    chat_history: list[dict], available_start: str, available_end: str, available_days: int
) -> dict:
    transcript_lines = []
    for turn in chat_history:
        speaker = "User" if turn["role"] == "user" else "Guide"
        transcript_lines.append(f"{speaker}: {turn['content']}")
    transcript = "\n".join(transcript_lines)

    user_prompt = (
        f"Conversation so far:\n{transcript}\n\n"
        f"User's available hours per day: {available_start} to {available_end}.\n"
        f"Number of days the user is available to work on this: {available_days}."
    )

    messages = [
        {"role": "system", "content": PLAN_SYSTEM_PROMPT},
        {"role": "user", "content": user_prompt},
    ]

    return await _call_openai(messages, temperature=0.6)


async def generate_chat_reply(guide: str, history: list[dict]) -> dict:
    personality = PERSONALITIES.get(guide, PERSONALITIES["friend"])
    system_prompt = CHAT_SYSTEM_PROMPT.format(personality=personality)

    messages = [{"role": "system", "content": system_prompt}]
    for turn in history:
        role = "user" if turn["role"] == "user" else "assistant"
        content = turn["content"] if role == "user" else json.dumps(
            {"reply": turn["content"], "ready_to_plan": False}
        )
        messages.append({"role": role, "content": content})

    return await _call_openai(messages, temperature=0.8)
