import GuideAvatar from './GuideAvatar'

export default function GuideCard({ variant, name, tagline, onSelect }) {
  return (
    <button className="guide-card" onClick={onSelect}>
      <div className="guide-card__portrait">
        <GuideAvatar variant={variant} />
      </div>
      <p className="guide-card__name">{name}</p>
      <p className="guide-card__tagline">{tagline}</p>
    </button>
  )
}
