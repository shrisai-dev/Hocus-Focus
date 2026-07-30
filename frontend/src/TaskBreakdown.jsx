import { useEffect, useState } from 'react'
import StepStone from './components/StepStone'
import { requestBreakdown, setStepDone } from './api'

export default function TaskBreakdown({ task, onBack }) {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    requestBreakdown({
      task: task.detail ? `${task.title} — ${task.detail}` : task.title,
      energyLevel: 'medium',
      mentalModelId: null,
    })
      .then((data) => !cancelled && setResult(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [task])

  async function handleToggleStep(stepId, done) {
    if (!result) return
    setResult({
      ...result,
      steps: result.steps.map((s) => (s.id === stepId ? { ...s, done } : s)),
    })
    try {
      await setStepDone({ sessionId: result.session_id, stepId, done })
    } catch {
      // optimistic update stands even if the sync call fails
    }
  }

  const currentIndex = result?.steps.findIndex((s) => !s.done) ?? -1
  const doneCount = result?.steps.filter((s) => s.done).length ?? 0
  const totalCount = result?.steps.length ?? 0

  return (
    <div className="breakdown-screen">
      <header className="plan-header">
        <button className="chat-header__back" onClick={onBack} aria-label="Back to plan">
          ←
        </button>
        <div>
          <p className="plan-header__kicker">breaking it down</p>
          <h1 className="plan-header__title">{task.title}</h1>
        </div>
      </header>

      <div className="breakdown-body">
        {loading && <p className="chat-log__hint">Splitting that into smaller stones…</p>}

        {error && (
          <p className="error-banner">Couldn't break this down: {error}</p>
        )}

        {result && (
          <>
            <p className="companion-bubble">{result.companion_message}</p>
            <p className="plan-progress">
              {doneCount}/{totalCount} stones crossed
            </p>
            <ol className="stone-path">
              {result.steps.map((step, i) => (
                <StepStone
                  key={step.id}
                  step={step}
                  index={i}
                  isCurrent={i === currentIndex}
                  onToggle={handleToggleStep}
                />
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  )
}
