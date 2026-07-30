import { useState } from 'react'

export default function Availability({ guideName, onSubmit, loading, error }) {
  const [start, setStart] = useState('18:00')
  const [end, setEnd] = useState('22:00')
  const [days, setDays] = useState(1)

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({ availableStart: start, availableEnd: end, availableDays: Number(days) })
  }

  return (
    <div className="availability-screen">
      <div className="availability-card">
        <p className="availability-card__eyebrow">before {guideName} builds your plan</p>
        <h2 className="availability-card__title">When can you actually work on this?</h2>

        <form onSubmit={handleSubmit} className="availability-form">
          <div className="availability-form__row">
            <label>
              <span>Free from</span>
              <input type="time" value={start} onChange={(e) => setStart(e.target.value)} required />
            </label>
            <label>
              <span>until</span>
              <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} required />
            </label>
          </div>

          <label className="availability-form__days">
            <span>How many days can you spread this across?</span>
            <input
              type="number"
              min="1"
              max="14"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              required
            />
          </label>

          <button className="submit-btn" type="submit" disabled={loading}>
            {loading ? 'Building your plan…' : 'Build my plan'}
          </button>

          {error && <p className="error-banner">Couldn't build the plan: {error}</p>}
        </form>
      </div>
    </div>
  )
}
