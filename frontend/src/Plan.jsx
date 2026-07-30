import { useMemo, useState } from 'react'
import { setPlanItemDone } from './api'

function groupByDay(items) {
  const groups = new Map()
  for (const item of items) {
    const key = item.day_label || 'Today'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(item)
  }
  return Array.from(groups.entries())
}

export default function Plan({ plan, onBack, onBreakDown }) {
  const [items, setItems] = useState(plan.items)

  const doneCount = items.filter((i) => i.done).length
  const grouped = useMemo(() => groupByDay(items), [items])
  const isTimetable = plan.type === 'timetable'

  async function toggleItem(itemId, done) {
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, done } : i)))
    try {
      await setPlanItemDone({ planId: plan.plan_id, itemId, done })
    } catch {
      // optimistic update stands even if the sync call fails
    }
  }

  return (
    <div className="plan-screen">
      <header className="plan-header">
        <button className="chat-header__back" onClick={onBack} aria-label="Back to chat">
          ←
        </button>
        <div>
          <p className="plan-header__kicker">{isTimetable ? 'your timetable' : 'your to-do list'}</p>
          <h1 className="plan-header__title">{plan.title}</h1>
        </div>
      </header>

      <p className="plan-progress">
        {doneCount}/{items.length} done
      </p>

      <div className="plan-body">
        {grouped.map(([dayLabel, dayItems]) => (
          <section key={dayLabel} className="plan-day">
            {isTimetable && <h2 className="plan-day__label">{dayLabel}</h2>}
            <ul className="plan-list">
              {dayItems.map((item) => (
                <li key={item.id} className="plan-item">
                  <label className="plan-item__row">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={(e) => toggleItem(item.id, e.target.checked)}
                    />
                    <span className="plan-item__checkmark" aria-hidden="true" />
                    <div className="plan-item__text">
                      <div className="plan-item__title-row">
                        {isTimetable && (item.start_time || item.end_time) && (
                          <span className="plan-item__time">
                            {item.start_time}
                            {item.end_time ? `–${item.end_time}` : ''}
                          </span>
                        )}
                        <span className={'plan-item__title' + (item.done ? ' plan-item__title--done' : '')}>
                          {item.title}
                        </span>
                      </div>
                      {item.detail && <p className="plan-item__detail">{item.detail}</p>}
                      {!isTimetable && item.estimated_minutes && (
                        <span className="plan-item__minutes">{item.estimated_minutes} min</span>
                      )}
                    </div>
                  </label>
                  <button
                    className="plan-item__breakdown-btn"
                    onClick={() => onBreakDown(item)}
                    type="button"
                  >
                    ✳ Break it down
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {doneCount === items.length && items.length > 0 && (
        <p className="completion-banner">Everything's crossed off. Nicely done.</p>
      )}
    </div>
  )
}
