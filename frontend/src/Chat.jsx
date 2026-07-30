import { useEffect, useRef, useState } from 'react'
import GuideAvatar from './components/GuideAvatar'
import { startChat, sendChatMessage } from './api'

const GUIDE_META = {
  friend: { variant: 'warm', name: 'Alex' },
  strict: { variant: 'cool', name: 'Sam' },
}

export default function Chat({ guide, onBack, onRequestPlan }) {
  const meta = GUIDE_META[guide] ?? GUIDE_META.friend
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [readyToPlan, setReadyToPlan] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    startChat({ guide })
      .then((data) => {
        if (cancelled) return
        setSessionId(data.session_id)
        setMessages(data.history)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
    return () => {
      cancelled = true
    }
  }, [guide])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  async function handleSend(e) {
    e.preventDefault()
    const text = draft.trim()
    if (!text || !sessionId || sending) return

    setMessages((prev) => [...prev, { role: 'user', content: text }])
    setDraft('')
    setSending(true)
    setError(null)

    try {
      const data = await sendChatMessage({ sessionId, message: text })
      setMessages(data.history)
      setReadyToPlan(data.ready_to_plan)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="chat-screen">
      <header className="chat-header">
        <button className="chat-header__back" onClick={onBack} aria-label="Back to guides">
          ←
        </button>
        <div className="chat-header__avatar">
          <GuideAvatar variant={meta.variant} />
        </div>
        <p className="chat-header__name">{meta.name}</p>
      </header>

      <div className="chat-log" ref={scrollRef}>
        {loading && <p className="chat-log__hint">{meta.name} is settling in…</p>}

        {messages.map((m, i) => (
          <div
            key={i}
            className={'bubble-row' + (m.role === 'user' ? ' bubble-row--user' : '')}
          >
            {m.role !== 'user' && (
              <div className="bubble-row__avatar">
                <GuideAvatar variant={meta.variant} />
              </div>
            )}
            <p className={'bubble' + (m.role === 'user' ? ' bubble--user' : ' bubble--guide')}>
              {m.content}
            </p>
          </div>
        ))}

        {sending && (
          <div className="bubble-row">
            <div className="bubble-row__avatar">
              <GuideAvatar variant={meta.variant} />
            </div>
            <p className="bubble bubble--guide bubble--typing">
              <span></span>
              <span></span>
              <span></span>
            </p>
          </div>
        )}

        {readyToPlan && (
          <div className="plan-offer">
            <p>Ready when you are.</p>
            <button
              className="submit-btn"
              onClick={() => onRequestPlan(sessionId)}
            >
              Make my plan
            </button>
          </div>
        )}
      </div>

      {error && <p className="error-banner error-banner--chat">Couldn't reach {meta.name}: {error}</p>}

      <form className="chat-input" onSubmit={handleSend}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type here…"
          disabled={loading || sending}
        />
        <button type="submit" disabled={loading || sending || !draft.trim()}>
          Send
        </button>
      </form>
    </div>
  )
}
