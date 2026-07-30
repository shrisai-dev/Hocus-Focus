const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `Request failed (${res.status})`)
  }
  return res.json()
}

export async function fetchMentalModels() {
  return handle(await fetch(`${BASE_URL}/mental-models`))
}

export async function requestBreakdown({ task, energyLevel, mentalModelId }) {
  return handle(
    await fetch(`${BASE_URL}/breakdown`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        task,
        energy_level: energyLevel,
        mental_model_id: mentalModelId || null,
      }),
    }),
  )
}

export async function startChat({ guide }) {
  return handle(
    await fetch(`${BASE_URL}/chat/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guide }),
    }),
  )
}

export async function sendChatMessage({ sessionId, message }) {
  return handle(
    await fetch(`${BASE_URL}/chat/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, message }),
    }),
  )
}

export async function generatePlan({ sessionId, availableStart, availableEnd, availableDays }) {
  return handle(
    await fetch(`${BASE_URL}/plan/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: sessionId,
        available_start: availableStart,
        available_end: availableEnd,
        available_days: availableDays,
      }),
    }),
  )
}

export async function setPlanItemDone({ planId, itemId, done }) {
  return handle(
    await fetch(`${BASE_URL}/plan/${planId}/item/${itemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done }),
    }),
  )
}

export async function setStepDone({ sessionId, stepId, done }) {
  return handle(
    await fetch(`${BASE_URL}/breakdown/${sessionId}/step/${stepId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done }),
    }),
  )
}
