'use client'

import React from 'react'

/**
 * Clean, centered textbook-style vector icons for the Aufgabentyp selection cards
 * (starting with Klasse 1 · Thema 1: Zahlzerlegung & Verliebte Zahlen zur 10).
 * Replaces awkward cropped task miniatures with an instant, clear visual cue.
 */
export function renderTaskTypeCardIcon(key: string): React.ReactNode | null {
  switch (key) {
    case 'schuettelboxen':
      return (
        <svg viewBox="0 0 132 84" className="w-[108px] h-[70px] block" aria-hidden="true">
          {/* Roof badge 10 */}
          <rect x="46" y="4" width="40" height="17" rx="8.5" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.6" />
          <text x="66" y="16" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1d4ed8">10</text>
          {/* Two-chamber Schüttelbox */}
          <rect x="14" y="25" width="104" height="36" rx="6" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <line x1="66" y1="25" x2="66" y2="61" stroke="#1e293b" strokeWidth="1.6" />
          {/* Right chamber shaded lid */}
          <rect x="67" y="26" width="50" height="34" rx="4" fill="#f1f5f9" />
          {/* 6 crisp dots in left chamber */}
          <circle cx="29" cy="36" r="3.4" fill="#1e293b" />
          <circle cx="40" cy="36" r="3.4" fill="#1e293b" />
          <circle cx="51" cy="36" r="3.4" fill="#1e293b" />
          <circle cx="29" cy="49" r="3.4" fill="#1e293b" />
          <circle cx="40" cy="49" r="3.4" fill="#1e293b" />
          <circle cx="51" cy="49" r="3.4" fill="#1e293b" />
          {/* Question mark in covered right chamber */}
          <text x="92" y="49" textAnchor="middle" fontSize="17" fontWeight="800" fill="#475569">?</text>
          {/* Clean equation underneath */}
          <text x="36" y="77" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">6 +</text>
          <rect x="52" y="66" width="18" height="14" rx="2.5" fill="#ffffff" stroke="#64748b" strokeWidth="1.2" strokeDasharray="2.5 2" />
          <text x="92" y="77" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">= 10</text>
        </svg>
      )

    case 'rechenhaeuser':
      return (
        <svg viewBox="0 0 132 84" className="w-[108px] h-[70px] block" aria-hidden="true">
          {/* Roof */}
          <polygon points="66,4 28,28 104,28" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" strokeLinejoin="round" />
          <text x="66" y="23" textAnchor="middle" fontSize="12" fontWeight="800" fill="#92400e">10</text>
          {/* House body */}
          <rect x="34" y="28" width="64" height="51" rx="2" fill="#ffffff" stroke="#1e293b" strokeWidth="1.7" />
          <line x1="66" y1="28" x2="66" y2="79" stroke="#1e293b" strokeWidth="1.4" />
          <line x1="34" y1="45" x2="98" y2="45" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="34" y1="62" x2="98" y2="62" stroke="#94a3b8" strokeWidth="1.2" />
          {/* Floor 1: 6 | 4 */}
          <text x="50" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">6</text>
          <text x="82" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563eb">4</text>
          {/* Floor 2: 3 | □ */}
          <text x="50" y="57" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">3</text>
          <rect x="74" y="48" width="16" height="11" rx="2" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 1.5" />
          {/* Floor 3: 8 | □ */}
          <text x="50" y="74" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">8</text>
          <rect x="74" y="65" width="16" height="11" rx="2" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 1.5" />
        </svg>
      )

    case 'rechendreiecke':
      return (
        <svg viewBox="0 0 132 84" className="w-[108px] h-[70px] block" aria-hidden="true">
          {/* Outer sum boxes */}
          <rect x="20" y="24" width="20" height="16" rx="3" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
          <text x="30" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">7</text>
          <rect x="92" y="24" width="20" height="16" rx="3" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
          <text x="102" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">5</text>
          <rect x="56" y="65" width="20" height="15" rx="3" fill="#ffffff" stroke="#64748b" strokeWidth="1.2" strokeDasharray="2.5 1.8" />
          {/* Main triangle */}
          <polygon points="66,8 34,60 98,60" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Internal 3-way partition */}
          <line x1="66" y1="8" x2="66" y2="41" stroke="#64748b" strokeWidth="1.2" />
          <line x1="66" y1="41" x2="34" y2="60" stroke="#64748b" strokeWidth="1.2" />
          <line x1="66" y1="41" x2="98" y2="60" stroke="#64748b" strokeWidth="1.2" />
          {/* Inner numbers */}
          <text x="56" y="37" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">4</text>
          <text x="76" y="37" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">2</text>
          <text x="66" y="55" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">3</text>
        </svg>
      )

    case 'zahlenmauern':
      return (
        <svg viewBox="0 0 132 84" className="w-[108px] h-[70px] block" aria-hidden="true">
          {/* Top brick */}
          <rect x="48" y="10" width="36" height="20" rx="2.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Middle row */}
          <rect x="30" y="32" width="36" height="20" rx="2.5" fill="#eff6ff" stroke="#1e293b" strokeWidth="1.5" />
          <text x="48" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">5</text>
          <rect x="66" y="32" width="36" height="20" rx="2.5" fill="#ffffff" stroke="#64748b" strokeWidth="1.4" strokeDasharray="3 2" />
          {/* Bottom row */}
          <rect x="12" y="54" width="36" height="20" rx="2.5" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.6" />
          <text x="30" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">2</text>
          <rect x="48" y="54" width="36" height="20" rx="2.5" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.6" />
          <text x="66" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">3</text>
          <rect x="84" y="54" width="36" height="20" rx="2.5" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.6" />
          <text x="102" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">4</text>
        </svg>
      )

    case 'zwanzigerfeld':
      return (
        <svg viewBox="0 0 132 84" className="w-[108px] h-[70px] block" aria-hidden="true">
          {/* 10er-Streifen frame with 5-gap */}
          <rect x="8" y="20" width="116" height="26" rx="5" fill="#ffffff" stroke="#1e293b" strokeWidth="1.6" />
          <line x1="66" y1="20" x2="66" y2="46" stroke="#94a3b8" strokeWidth="1.4" />
          {[0, 1, 2, 3, 4].map(i => (
            <circle key={`l-${i}`} cx={18 + i * 10.5} cy={33} r={3.8} fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />
          ))}
          {[0, 1, 2, 3, 4].map(i => (
            <circle
              key={`r-${i}`}
              cx={75 + i * 10.5}
              cy={33}
              r={3.8}
              fill={i === 0 ? '#ef4444' : '#ffffff'}
              stroke={i === 0 ? '#b91c1c' : '#64748b'}
              strokeWidth="1.1"
            />
          ))}
          {/* Clean equation */}
          <text x="36" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">6 +</text>
          <rect x="52" y="56" width="18" height="15" rx="2.5" fill="#ffffff" stroke="#64748b" strokeWidth="1.2" strokeDasharray="2.5 2" />
          <text x="92" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">= 10</text>
        </svg>
      )

    case 'kopfrechnen':
      return (
        <svg viewBox="0 0 132 84" className="w-[108px] h-[70px] block" aria-hidden="true">
          <rect x="14" y="8" width="104" height="68" rx="7" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
          {/* Line 1 */}
          <text x="50" y="29" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">6 + 4 =</text>
          <rect x="78" y="18" width="24" height="15" rx="3" fill="#ffffff" stroke="#2563eb" strokeWidth="1.2" strokeDasharray="2.5 1.8" />
          {/* Line 2 */}
          <text x="50" y="49" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">7 + 3 =</text>
          <rect x="78" y="38" width="24" height="15" rx="3" fill="#ffffff" stroke="#64748b" strokeWidth="1.2" strokeDasharray="2.5 1.8" />
          {/* Line 3 */}
          <text x="50" y="68" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">10 − 2 =</text>
          <rect x="78" y="57" width="24" height="15" rx="3" fill="#ffffff" stroke="#64748b" strokeWidth="1.2" strokeDasharray="2.5 1.8" />
        </svg>
      )

    default:
      return null
  }
}
