export default function VineCorner({ className = '', flip = false }) {
  return (
    <svg
      className={`vine-corner ${className}`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      viewBox="0 0 200 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M10 10 C 40 60, 20 100, 55 130 C 90 160, 70 190, 100 215"
        stroke="var(--moss)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M18 40 C 40 45, 48 30, 60 35"
        stroke="var(--moss)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <ellipse cx="62" cy="33" rx="10" ry="6" fill="var(--sage)" transform="rotate(-25 62 33)" />
      <path
        d="M35 85 C 55 88, 62 72, 75 76"
        stroke="var(--moss)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <ellipse cx="77" cy="74" rx="9" ry="5.5" fill="var(--sage)" transform="rotate(-15 77 74)" />
      <ellipse cx="30" cy="90" rx="8" ry="5" fill="var(--sage)" transform="rotate(60 30 90)" />
      <path
        d="M58 140 C 80 138, 82 122, 100 122"
        stroke="var(--moss)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="103" cy="121" r="5" fill="var(--dusty-rose)" />
      <circle cx="112" cy="126" r="4" fill="var(--dusty-rose)" />
      <circle cx="106" cy="130" r="3.5" fill="var(--antique-gold)" />
      <ellipse cx="90" cy="175" rx="9" ry="5.5" fill="var(--sage)" transform="rotate(20 90 175)" />
    </svg>
  )
}
