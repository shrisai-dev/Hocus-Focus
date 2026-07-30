export default function GuideAvatar({ variant }) {
  if (variant === 'warm') {
    return (
      <svg viewBox="0 0 200 200" className="guide-avatar" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="100" cy="100" r="100" fill="var(--card-cream)" />
        <circle cx="100" cy="100" r="100" fill="url(#warmGradient)" opacity="0.5" />
        <defs>
          <radialGradient id="warmGradient" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#fbe9d0" />
            <stop offset="100%" stopColor="#e8c98a" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* hair back */}
        <path d="M45 95 C 40 55, 65 25, 100 25 C 135 25, 160 55, 155 95 L 158 150 C 150 140, 145 150, 140 145 C 133 155, 128 145, 120 152 L 118 100 L 82 100 L 80 152 C 72 145, 67 155, 60 145 C 55 150, 50 140, 42 150 Z" fill="#8a5a3a" />
        {/* face */}
        <ellipse cx="100" cy="98" rx="38" ry="42" fill="#f3d3ab" />
        {/* flower crown */}
        <circle cx="68" cy="62" r="7" fill="#e8a0a8" />
        <circle cx="80" cy="55" r="6" fill="#f0c9d0" />
        <circle cx="93" cy="52" r="6.5" fill="#e8a0a8" />
        <circle cx="107" cy="53" r="6" fill="#f0c9d0" />
        <circle cx="119" cy="58" r="6.5" fill="#e8a0a8" />
        <circle cx="74" cy="58" r="2.5" fill="#c9a227" />
        <circle cx="99" cy="52" r="2.5" fill="#c9a227" />
        <circle cx="113" cy="55" r="2.5" fill="#c9a227" />
        {/* eyes + blush + smile */}
        <ellipse cx="85" cy="102" rx="3.2" ry="4.2" fill="#4a3324" />
        <ellipse cx="115" cy="102" rx="3.2" ry="4.2" fill="#4a3324" />
        <circle cx="80" cy="114" r="6" fill="#eda98f" opacity="0.55" />
        <circle cx="120" cy="114" r="6" fill="#eda98f" opacity="0.55" />
        <path d="M90 118 Q100 125 110 118" stroke="#6b4326" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* collar */}
        <path d="M70 140 L100 155 L130 140 L130 175 L70 175 Z" fill="#4f6b47" />
        <path d="M85 140 L100 152 L115 140" stroke="#f3ede0" strokeWidth="6" fill="none" strokeLinecap="round" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 200 200" className="guide-avatar" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="100" cy="100" r="100" fill="var(--card-cream)" />
      <circle cx="100" cy="100" r="100" fill="url(#coolGradient)" opacity="0.5" />
      <defs>
        <radialGradient id="coolGradient" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#dbe3d4" />
          <stop offset="100%" stopColor="#a9bfa0" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* hair */}
      <path d="M52 90 C 48 50, 70 22, 100 22 C 130 22, 152 50, 148 90 C 150 100, 145 105, 140 100 L 138 80 L 62 80 L 60 100 C 55 105, 50 100, 52 90 Z" fill="#2e2a24" />
      {/* face */}
      <ellipse cx="100" cy="100" rx="36" ry="40" fill="#e8c6a0" />
      {/* glasses */}
      <circle cx="83" cy="102" r="13" fill="none" stroke="#2e2a24" strokeWidth="3" />
      <circle cx="117" cy="102" r="13" fill="none" stroke="#2e2a24" strokeWidth="3" />
      <line x1="96" y1="100" x2="104" y2="100" stroke="#2e2a24" strokeWidth="3" />
      <ellipse cx="83" cy="103" rx="2.6" ry="3.4" fill="#332417" />
      <ellipse cx="117" cy="103" rx="2.6" ry="3.4" fill="#332417" />
      <path d="M90 122 L110 122" stroke="#5c3e28" strokeWidth="2.5" strokeLinecap="round" />
      {/* collar + coat */}
      <path d="M64 140 L100 158 L136 140 L136 178 L64 178 Z" fill="#3f4a3a" />
      <path d="M80 140 L100 154 L120 140" stroke="#e9e4d6" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="96" y="150" width="8" height="26" fill="#26241f" />
    </svg>
  )
}
