import VineCorner from './components/VineCorner'
import GuideCard from './components/GuideCard'

const GUIDES = [
  {
    id: 'friend',
    variant: 'warm',
    name: 'Alex',
    tagline: 'Kind, encouraging, and here for every small step.',
  },
  {
    id: 'strict',
    variant: 'cool',
    name: 'Sam',
    tagline: 'No excuses. Just progress.',
  },
]

export default function Landing({ onSelectGuide }) {
  return (
    <div className="landing">
      <section className="hero">
        <VineCorner className="hero__vine hero__vine--tl" />
        <VineCorner className="hero__vine hero__vine--tr" flip />
        <VineCorner className="hero__vine hero__vine--bl" />
        <VineCorner className="hero__vine hero__vine--br" flip />

        <div className="hero__content">
          <p className="hero__eyebrow">a gentle companion for ADHD minds</p>
          <h1 className="hero__title">Hocus Focus</h1>
          <p className="hero__tagline">Your focus. Its little magic.</p>
          <p className="hero__summary">
            Tell it what you're stuck on. It breaks the task into small,
            walkable steps. You cross them off one by one, at your own pace.
          </p>
          <div className="hero__scroll-cue">
            <span>choose your guide</span>
            <span className="hero__chevron">⌄</span>
          </div>
        </div>
      </section>

      <section className="guide-picker">
        <p className="guide-picker__eyebrow">pick your guide</p>
        <h2 className="guide-picker__title">Two ways to stay on track</h2>

        <div className="guide-picker__cards">
          {GUIDES.map((g) => (
            <GuideCard
              key={g.id}
              variant={g.variant}
              name={g.name}
              tagline={g.tagline}
              onSelect={() => onSelectGuide(g.id)}
            />
          ))}
        </div>

        <p className="guide-picker__footnote">
          different guides, same goal — a task that stops feeling so heavy.
        </p>
      </section>
    </div>
  )
}
