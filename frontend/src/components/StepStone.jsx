export default function StepStone({ step, index, isCurrent, onToggle }) {
  return (
    <li
      className={
        'stone' +
        (step.done ? ' stone--done' : '') +
        (isCurrent ? ' stone--current' : '')
      }
    >
      <button
        className="stone__marker"
        onClick={() => onToggle(step.id, !step.done)}
        aria-pressed={step.done}
        aria-label={step.done ? 'Mark step not done' : 'Mark step done'}
      >
        {step.done ? '✓' : index + 1}
      </button>
      <div className="stone__body">
        <p className="stone__title">{step.title}</p>
        <p className="stone__detail">{step.detail}</p>
        <span className="stone__minutes">{step.estimated_minutes} min</span>
      </div>
    </li>
  )
}
