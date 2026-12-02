interface AccentProps {
  className?: string
}

export function LoopyArrowRight({ className = '' }: AccentProps) {
  return (
    <svg
      viewBox="0 0 116 56"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 14C24 4 46 6 44 22C42 36 27 36 29 24C31 12 56 10 74 24C86 33 96 34 106 31"
        stroke="#F7EDB8"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M94 21L108 31L96 42"
        stroke="#F7EDB8"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DoodleSpiral({ className = '' }: AccentProps) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M22 22C22 19 25 18 27 20C30 23 28 29 23 30C16 32 11 26 12 18C13 9 23 5 31 9C39 13 41 25 36 33"
        stroke="#F7EDB8"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function FlightTrail({ className = '' }: AccentProps) {
  return (
    <svg
      viewBox="0 0 160 80"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M6 70C36 66 56 42 74 44C92 46 84 68 68 62C52 56 64 26 98 20C122 16 140 12 154 8"
        stroke="#F7EDB8"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="7 7"
      />
    </svg>
  )
}
