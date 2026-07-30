export default function MentalModelPicker({ models, selectedId, onSelect }) {
  if (!models.length) return null

  return (
    <div className="lens-picker">
      <p className="lens-picker__label">Lens</p>
      <div className="lens-picker__options">
        <button
          className={'lens-chip' + (!selectedId ? ' lens-chip--active' : '')}
          onClick={() => onSelect(null)}
          type="button"
        >
          None
        </button>
        {models.map((m) => (
          <button
            key={m.id}
            className={'lens-chip' + (selectedId === m.id ? ' lens-chip--active' : '')}
            onClick={() => onSelect(m.id)}
            title={m.description}
            type="button"
          >
            {m.name}
          </button>
        ))}
      </div>
    </div>
  )
}
