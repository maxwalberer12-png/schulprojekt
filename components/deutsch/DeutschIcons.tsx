import React from 'react';
import {
  DEUTSCH_ICON_KEYS,
  normalizeIconKey,
  hasDeutschIcon,
} from '@/lib/generators/deutsch/deutschWortliste';

export { DEUTSCH_ICON_KEYS, normalizeIconKey, hasDeutschIcon };

export interface DeutschIconProps {
  name: string;
  colorMode?: 'color' | 'bw';
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Deterministische Inline-SVG-Icon-Bibliothek für Grundschulwörter.
 * Unterstützt 'color' (kinderfreundlich bunt) und 'bw' (hoher Kontrast für Schulkopierer).
 */
export const DeutschIcon: React.FC<DeutschIconProps> = ({
  name,
  colorMode = 'color',
  size = 40,
  className = '',
  title,
}) => {
  if (!name || !hasDeutschIcon(name)) {
    return null;
  }

  const isBw = colorMode === 'bw';
  const key = normalizeIconKey(name);
  const displayTitle = title || name || 'Grundschul-Icon';

  // Hilfsfarben für S/W und Farbe
  const strokeColor = isBw ? '#111827' : '#1e293b';

  const renderIconContent = (): React.ReactNode => {
    switch (key) {
      // 1. AUTO / CAR
      case 'car':
        return (
          <g>
            {/* Auto-Karosserie */}
            <path
              d="M10 38 L14 26 C15 23 18 20 22 20 L42 20 C46 20 49 23 50 26 L54 38 C56 38 58 40 58 43 L58 48 C58 50 56 51 54 51 L10 51 C8 51 6 50 6 48 L6 43 C6 40 8 38 10 38 Z"
              fill={isBw ? '#ffffff' : '#2563eb'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Fenster */}
            <path
              d="M17 26 L29 26 L29 36 L13 36 Z"
              fill={isBw ? '#f3f4f6' : '#93c5fd'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            <path
              d="M33 26 L47 26 L51 36 L33 36 Z"
              fill={isBw ? '#f3f4f6' : '#93c5fd'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Scheinwerfer */}
            <circle
              cx="54"
              cy="43"
              r="2.5"
              fill={isBw ? '#ffffff' : '#fbbf24'}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <circle
              cx="10"
              cy="43"
              r="2"
              fill={isBw ? '#e5e7eb' : '#ef4444'}
              stroke={strokeColor}
              strokeWidth="1"
            />
            {/* Räder */}
            <circle
              cx="18"
              cy="51"
              r="6.5"
              fill={isBw ? '#1f2937' : '#1e293b'}
              stroke={strokeColor}
              strokeWidth="2"
            />
            <circle cx="18" cy="51" r="2.5" fill="#ffffff" />
            <circle
              cx="46"
              cy="51"
              r="6.5"
              fill={isBw ? '#1f2937' : '#1e293b'}
              stroke={strokeColor}
              strokeWidth="2"
            />
            <circle cx="46" cy="51" r="2.5" fill="#ffffff" />
          </g>
        );

      // 2. KATZE / CAT
      case 'cat':
        return (
          <g>
            {/* Ohren */}
            <polygon
              points="14,28 10,12 26,18"
              fill={isBw ? '#ffffff' : '#f97316'}
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon
              points="15,24 12,14 23,19"
              fill={isBw ? '#e5e7eb' : '#f472b6'}
            />
            <polygon
              points="50,28 54,12 38,18"
              fill={isBw ? '#ffffff' : '#f97316'}
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon
              points="49,24 52,14 41,19"
              fill={isBw ? '#e5e7eb' : '#f472b6'}
            />
            {/* Kopf */}
            <circle
              cx="32"
              cy="34"
              r="19"
              fill={isBw ? '#ffffff' : '#f97316'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Augen */}
            <ellipse
              cx="24"
              cy="31"
              rx="3.5"
              ry="5"
              fill={isBw ? '#111827' : '#22c55e'}
              stroke={strokeColor}
              strokeWidth="1"
            />
            <ellipse cx="25" cy="30" rx="1.2" ry="2" fill="#ffffff" />
            <ellipse
              cx="40"
              cy="31"
              rx="3.5"
              ry="5"
              fill={isBw ? '#111827' : '#22c55e'}
              stroke={strokeColor}
              strokeWidth="1"
            />
            <ellipse cx="41" cy="30" rx="1.2" ry="2" fill="#ffffff" />
            {/* Nase und Schnauze */}
            <polygon
              points="30,37 34,37 32,40"
              fill={isBw ? '#111827' : '#ec4899'}
            />
            <path
              d="M32 40 L32 44 M32 44 Q28 47 26 44 M32 44 Q36 47 38 44"
              stroke={strokeColor}
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
            />
            {/* Schnurrhaare */}
            <line x1="12" y1="36" x2="22" y2="38" stroke={strokeColor} strokeWidth="1.6" />
            <line x1="11" y1="42" x2="21" y2="41" stroke={strokeColor} strokeWidth="1.6" />
            <line x1="52" y1="36" x2="42" y2="38" stroke={strokeColor} strokeWidth="1.6" />
            <line x1="53" y1="42" x2="43" y2="41" stroke={strokeColor} strokeWidth="1.6" />
          </g>
        );

      // 3. HUND / DOG
      case 'dog':
        return (
          <g>
            {/* Schlappohren */}
            <path
              d="M18 22 C12 24 8 34 11 44 C12 48 16 49 18 45 C20 40 21 30 20 23 Z"
              fill={isBw ? '#d1d5db' : '#92400e'}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            <path
              d="M46 22 C52 24 56 34 53 44 C52 48 48 49 46 45 C44 40 43 30 44 23 Z"
              fill={isBw ? '#d1d5db' : '#92400e'}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            {/* Kopf */}
            <circle
              cx="32"
              cy="32"
              r="17"
              fill={isBw ? '#ffffff' : '#d97706'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Augen */}
            <circle cx="26" cy="28" r="3" fill="#111827" />
            <circle cx="27" cy="27" r="1" fill="#ffffff" />
            <circle cx="38" cy="28" r="3" fill="#111827" />
            <circle cx="39" cy="27" r="1" fill="#ffffff" />
            {/* Schnauze */}
            <ellipse
              cx="32"
              cy="38"
              rx="9"
              ry="7"
              fill={isBw ? '#f3f4f6' : '#fef3c7'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Schwarze Nase */}
            <ellipse cx="32" cy="35" rx="3.5" ry="2.5" fill="#111827" />
            {/* Lächeln & Zunge */}
            <path
              d="M32 37.5 L32 41 M28 41 Q32 45 36 41"
              stroke={strokeColor}
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M31 42 Q32 47 34 44"
              fill={isBw ? '#9ca3af' : '#f43f5e'}
              stroke={strokeColor}
              strokeWidth="1"
            />
          </g>
        );

      // 4. SONNE / SUN
      case 'sun':
        return (
          <g>
            {/* Sonnenstrahlen */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
              <line
                key={i}
                x1="32"
                y1="8"
                x2="32"
                y2="13"
                stroke={isBw ? '#111827' : '#f59e0b'}
                strokeWidth="3.2"
                strokeLinecap="round"
                transform={`rotate(${angle} 32 32)`}
              />
            ))}
            {/* Sonnenscheibe */}
            <circle
              cx="32"
              cy="32"
              r="15"
              fill={isBw ? '#ffffff' : '#fbbf24'}
              stroke={isBw ? '#111827' : '#f59e0b'}
              strokeWidth="2.5"
            />
            {/* Freundliches Gesicht */}
            <circle cx="27" cy="29" r="2" fill="#111827" />
            <circle cx="37" cy="29" r="2" fill="#111827" />
            <path
              d="M26 35 Q32 41 38 35"
              stroke="#111827"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            {!isBw && (
              <>
                <circle cx="24" cy="34" r="2" fill="#fb7185" opacity="0.6" />
                <circle cx="40" cy="34" r="2" fill="#fb7185" opacity="0.6" />
              </>
            )}
          </g>
        );

      // 5. BAUM / TREE
      case 'tree':
        return (
          <g>
            {/* Stamm */}
            <path
              d="M28 36 L26 56 L38 56 L36 36 Z"
              fill={isBw ? '#d1d5db' : '#78350f'}
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Baumkrone (Wolkenförmig) */}
            <path
              d="M32 10 C24 10 18 16 18 22 C12 23 8 28 9 34 C10 39 15 42 20 42 L44 42 C49 42 54 38 55 33 C56 27 51 22 46 21 C45 15 39 10 32 10 Z"
              fill={isBw ? '#ffffff' : '#16a34a'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Rote Äpfel im Baum */}
            {!isBw ? (
              <>
                <circle cx="25" cy="25" r="2.5" fill="#dc2626" />
                <circle cx="37" cy="22" r="2.5" fill="#dc2626" />
                <circle cx="32" cy="32" r="2.5" fill="#dc2626" />
              </>
            ) : (
              <>
                <circle cx="25" cy="25" r="2" fill="#9ca3af" stroke={strokeColor} strokeWidth="1" />
                <circle cx="37" cy="22" r="2" fill="#9ca3af" stroke={strokeColor} strokeWidth="1" />
                <circle cx="32" cy="32" r="2" fill="#9ca3af" stroke={strokeColor} strokeWidth="1" />
              </>
            )}
          </g>
        );

      // 6. HAUS / HOUSE
      case 'house':
        return (
          <g>
            {/* Dach */}
            <polygon
              points="32,10 8,28 56,28"
              fill={isBw ? '#e5e7eb' : '#dc2626'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Schornstein */}
            <rect
              x="42"
              y="14"
              width="6"
              height="10"
              fill={isBw ? '#d1d5db' : '#991b1b'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Hauswand */}
            <rect
              x="14"
              y="28"
              width="36"
              height="26"
              fill={isBw ? '#ffffff' : '#fef08a'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Tür */}
            <rect
              x="26"
              y="38"
              width="12"
              height="16"
              fill={isBw ? '#d1d5db' : '#92400e'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            <circle cx="35" cy="46" r="1" fill="#facc15" />
            {/* Fenster */}
            <rect
              x="18"
              y="32"
              width="8"
              height="8"
              fill={isBw ? '#f3f4f6' : '#93c5fd'}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <rect
              x="38"
              y="32"
              width="8"
              height="8"
              fill={isBw ? '#f3f4f6' : '#93c5fd'}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
          </g>
        );

      // 7. FISCH / FISH
      case 'fish':
        return (
          <g>
            {/* Schwanzflosse */}
            <polygon
              points="12,32 4,20 4,44"
              fill={isBw ? '#ffffff' : '#f97316'}
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Fischkörper */}
            <path
              d="M10 32 C18 16 42 16 54 32 C42 48 18 48 10 32 Z"
              fill={isBw ? '#ffffff' : '#06b6d4'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Rücken- und Bauchflosse */}
            <path
              d="M26 21 Q34 14 40 21"
              fill={isBw ? '#ffffff' : '#f97316'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            <path
              d="M28 43 Q34 49 38 43"
              fill={isBw ? '#ffffff' : '#f97316'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Auge */}
            <circle cx="44" cy="30" r="3.5" fill="#ffffff" stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="45" cy="29.5" r="1.8" fill="#111827" />
            {/* Kiemenbogen */}
            <path
              d="M38 25 Q34 32 38 39"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Luftblase */}
            <circle cx="58" cy="24" r="2.5" fill="none" stroke={isBw ? '#9ca3af' : '#38bdf8'} strokeWidth="1.2" />
          </g>
        );

      // 8. APFEL / APPLE
      case 'apple':
        return (
          <g>
            {/* Stiel */}
            <path
              d="M32 20 Q34 10 38 8"
              fill="none"
              stroke={isBw ? '#111827' : '#78350f'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Blatt */}
            <path
              d="M34 15 Q44 12 44 18 Q38 21 34 15 Z"
              fill={isBw ? '#d1d5db' : '#16a34a'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Apfelkörper */}
            <path
              d="M32 22 C24 16 12 20 12 34 C12 46 22 54 32 54 C42 54 52 46 52 34 C52 20 40 16 32 22 Z"
              fill={isBw ? '#ffffff' : '#dc2626'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Lichtglanz */}
            <path
              d="M20 28 Q18 36 21 42"
              fill="none"
              stroke={isBw ? '#e5e7eb' : '#fca5a5'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        );

      // 9. BUCH / BOOK (Auch Fallback-Icon!)
      case 'book':
      case 'fallback':
        return (
          <g>
            {/* Buchrücken & Cover */}
            <path
              d="M8 46 L32 50 L56 46 L56 18 L32 22 L8 18 Z"
              fill={isBw ? '#e5e7eb' : '#2563eb'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Linke Seite */}
            <path
              d="M10 20 L30 24 L30 48 L10 44 Z"
              fill="#ffffff"
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Rechte Seite */}
            <path
              d="M34 24 L54 20 L54 44 L34 48 Z"
              fill="#ffffff"
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Buchmittellinie */}
            <line x1="32" y1="22" x2="32" y2="50" stroke={strokeColor} strokeWidth="2.2" />
            {/* Zeilen */}
            <line x1="14" y1="28" x2="26" y2="30" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="14" y1="34" x2="26" y2="36" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="14" y1="40" x2="22" y2="41" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="38" y1="30" x2="50" y2="28" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="38" y1="36" x2="50" y2="34" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="38" y1="41" x2="46" y2="40" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Lesezeichen */}
            <path
              d="M32 22 L32 38 L35 35 L38 38 L38 23"
              fill={isBw ? '#9ca3af' : '#dc2626'}
              stroke={strokeColor}
              strokeWidth="1"
            />
          </g>
        );

      // 10. BALL
      case 'ball':
        return (
          <g>
            <circle
              cx="32"
              cy="32"
              r="22"
              fill={isBw ? '#ffffff' : '#ef4444'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Ball-Muster */}
            <path
              d="M16 20 C24 24 28 38 24 52"
              fill="none"
              stroke={isBw ? '#111827' : '#3b82f6'}
              strokeWidth={isBw ? '2.2' : '7'}
            />
            <path
              d="M48 20 C40 24 36 38 40 52"
              fill="none"
              stroke={isBw ? '#111827' : '#facc15'}
              strokeWidth={isBw ? '2.2' : '7'}
            />
            <circle
              cx="32"
              cy="32"
              r="22"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
            />
          </g>
        );

      // 11. STERN / STAR
      case 'star':
        return (
          <g>
            <polygon
              points="32,8 39,23 56,25 43,37 47,54 32,45 17,54 21,37 8,25 25,23"
              fill={isBw ? '#ffffff' : '#eab308'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Innerer Glanz */}
            <polygon
              points="32,15 36,25 47,26 39,33 41,43 32,38"
              fill={isBw ? '#f3f4f6' : '#fef08a'}
              opacity="0.8"
            />
          </g>
        );

      // 12. BLUME / FLOWER
      case 'flower':
        return (
          <g>
            {/* Stängel & Blätter */}
            <path
              d="M32 32 L32 56"
              stroke={isBw ? '#111827' : '#16a34a'}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M32 44 Q22 40 22 48 Q32 48 32 44 Z"
              fill={isBw ? '#d1d5db' : '#22c55e'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            <path
              d="M32 40 Q42 36 42 44 Q32 44 32 40 Z"
              fill={isBw ? '#d1d5db' : '#22c55e'}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* 5 Blütenblätter */}
            {[0, 72, 144, 216, 288].map((angle, i) => (
              <circle
                key={i}
                cx="32"
                cy="18"
                r="7"
                fill={isBw ? '#ffffff' : '#ec4899'}
                stroke={strokeColor}
                strokeWidth="1.8"
                transform={`rotate(${angle} 32 28)`}
              />
            ))}
            {/* Blütenmitte */}
            <circle
              cx="32"
              cy="28"
              r="6.5"
              fill={isBw ? '#f3f4f6' : '#f59e0b'}
              stroke={strokeColor}
              strokeWidth="2"
            />
          </g>
        );

      // 13. LAMA (Grundschul-Klassiker 1. Klasse!)
      case 'lama':
        return (
          <g>
            {/* Ohren */}
            <ellipse
              cx="24"
              cy="11"
              rx="3"
              ry="7"
              fill={isBw ? '#ffffff' : '#fef3c7'}
              stroke={strokeColor}
              strokeWidth="2"
            />
            <ellipse cx="24" cy="11" rx="1.5" ry="4" fill={isBw ? '#e5e7eb' : '#f472b6'} />
            <ellipse
              cx="34"
              cy="11"
              rx="3"
              ry="7"
              fill={isBw ? '#ffffff' : '#fef3c7'}
              stroke={strokeColor}
              strokeWidth="2"
            />
            <ellipse cx="34" cy="11" rx="1.5" ry="4" fill={isBw ? '#e5e7eb' : '#f472b6'} />
            {/* Hals und Kopf */}
            <path
              d="M20 22 C20 16 24 14 30 14 C36 14 40 16 40 22 L40 48 L22 48 L22 28 Z"
              fill={isBw ? '#ffffff' : '#fef3c7'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Schnauze */}
            <path
              d="M14 22 C14 18 22 18 22 24 L22 28 C22 30 14 30 14 26 Z"
              fill={isBw ? '#f3f4f6' : '#ffedd5'}
              stroke={strokeColor}
              strokeWidth="2"
            />
            <circle cx="17" cy="24" r="1.5" fill="#111827" />
            <path d="M16 26 Q19 28 22 26" stroke={strokeColor} strokeWidth="1.2" fill="none" />
            {/* Auge */}
            <circle cx="28" cy="21" r="2.8" fill="#111827" />
            <circle cx="29" cy="20" r="1" fill="#ffffff" />
            {/* Wollquasten / Anden-Halsband */}
            <rect
              x="22"
              y="38"
              width="18"
              height="6"
              fill={isBw ? '#d1d5db' : '#ef4444'}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {!isBw && (
              <>
                <circle cx="25" cy="41" r="1.5" fill="#facc15" />
                <circle cx="31" cy="41" r="1.5" fill="#06b6d4" />
                <circle cx="37" cy="41" r="1.5" fill="#22c55e" />
              </>
            )}
            {/* Wolllocken */}
            <circle cx="24" cy="16" r="3" fill={isBw ? '#ffffff' : '#fef3c7'} stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="30" cy="15" r="3" fill={isBw ? '#ffffff' : '#fef3c7'} stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="36" cy="16" r="3" fill={isBw ? '#ffffff' : '#fef3c7'} stroke={strokeColor} strokeWidth="1.5" />
          </g>
        );

      // 14. EULE / OWL
      case 'owl':
        return (
          <g>
            {/* Federohren */}
            <polygon points="18,18 12,8 24,14" fill={isBw ? '#ffffff' : '#854d0e'} stroke={strokeColor} strokeWidth="2" />
            <polygon points="46,18 52,8 40,14" fill={isBw ? '#ffffff' : '#854d0e'} stroke={strokeColor} strokeWidth="2" />
            {/* Körper */}
            <ellipse cx="32" cy="34" rx="18" ry="20" fill={isBw ? '#ffffff' : '#854d0e'} stroke={strokeColor} strokeWidth="2.5" />
            {/* Bauchgefieder */}
            <ellipse cx="32" cy="38" rx="10" ry="13" fill={isBw ? '#f3f4f6' : '#fef3c7'} stroke={strokeColor} strokeWidth="1.5" />
            {/* Große Eulenaugen */}
            <circle cx="24" cy="26" r="7.5" fill={isBw ? '#ffffff' : '#facc15'} stroke={strokeColor} strokeWidth="2" />
            <circle cx="24" cy="26" r="3.5" fill="#111827" />
            <circle cx="25.5" cy="24.5" r="1.2" fill="#ffffff" />
            <circle cx="40" cy="26" r="7.5" fill={isBw ? '#ffffff' : '#facc15'} stroke={strokeColor} strokeWidth="2" />
            <circle cx="40" cy="26" r="3.5" fill="#111827" />
            <circle cx="41.5" cy="24.5" r="1.2" fill="#ffffff" />
            {/* Schnabel */}
            <polygon points="30,30 34,30 32,36" fill={isBw ? '#111827' : '#ea580c'} />
            {/* Krallen / Ast */}
            <line x1="18" y1="54" x2="46" y2="54" stroke={isBw ? '#111827' : '#78350f'} strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      // 15. KRONE / CROWN
      case 'crown':
        return (
          <g>
            {/* Krone */}
            <polygon
              points="10,48 12,24 22,34 32,16 42,34 52,24 54,48"
              fill={isBw ? '#ffffff' : '#eab308'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Kronenband */}
            <rect
              x="10"
              y="44"
              width="44"
              height="6"
              fill={isBw ? '#d1d5db' : '#dc2626'}
              stroke={strokeColor}
              strokeWidth="2"
            />
            {/* Edelsteine */}
            <circle cx="32" cy="25" r="2.8" fill={isBw ? '#111827' : '#ef4444'} />
            <circle cx="22" cy="40" r="2" fill={isBw ? '#111827' : '#2563eb'} />
            <circle cx="42" cy="40" r="2" fill={isBw ? '#111827' : '#16a34a'} />
            <circle cx="12" cy="24" r="2" fill={isBw ? '#ffffff' : '#fef08a'} stroke={strokeColor} strokeWidth="1" />
            <circle cx="32" cy="16" r="2.5" fill={isBw ? '#ffffff' : '#fef08a'} stroke={strokeColor} strokeWidth="1" />
            <circle cx="52" cy="24" r="2" fill={isBw ? '#ffffff' : '#fef08a'} stroke={strokeColor} strokeWidth="1" />
          </g>
        );

      // 16. STIFT / PENCIL
      case 'pencil':
        return (
          <g transform="rotate(45 32 32)">
            {/* Radiergummi */}
            <rect x="26" y="8" width="12" height="8" rx="2" fill={isBw ? '#e5e7eb' : '#f472b6'} stroke={strokeColor} strokeWidth="2" />
            {/* Metallband */}
            <rect x="26" y="16" width="12" height="4" fill={isBw ? '#d1d5db' : '#94a3b8'} stroke={strokeColor} strokeWidth="1.5" />
            {/* Stiftkörper */}
            <rect x="26" y="20" width="12" height="26" fill={isBw ? '#ffffff' : '#eab308'} stroke={strokeColor} strokeWidth="2" />
            <line x1="30" y1="20" x2="30" y2="46" stroke={isBw ? '#9ca3af' : '#ca8a04'} strokeWidth="1.5" />
            <line x1="34" y1="20" x2="34" y2="46" stroke={isBw ? '#9ca3af' : '#ca8a04'} strokeWidth="1.5" />
            {/* Holzspitze */}
            <polygon points="26,46 38,46 32,56" fill={isBw ? '#ffffff' : '#fed7aa'} stroke={strokeColor} strokeWidth="2" strokeLinejoin="round" />
            {/* Graphitmine */}
            <polygon points="30,52 34,52 32,56" fill="#111827" />
          </g>
        );

      // 17. FROSCH / FROG
      case 'frog':
        return (
          <g>
            {/* Glubschaugen oben */}
            <circle cx="22" cy="22" r="8" fill={isBw ? '#ffffff' : '#22c55e'} stroke={strokeColor} strokeWidth="2.2" />
            <circle cx="22" cy="22" r="5" fill={isBw ? '#ffffff' : '#facc15'} stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="23" cy="22" r="2.5" fill="#111827" />
            <circle cx="42" cy="22" r="8" fill={isBw ? '#ffffff' : '#22c55e'} stroke={strokeColor} strokeWidth="2.2" />
            <circle cx="42" cy="22" r="5" fill={isBw ? '#ffffff' : '#facc15'} stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="41" cy="22" r="2.5" fill="#111827" />
            {/* Kopf & Schnauze */}
            <ellipse cx="32" cy="36" rx="22" ry="16" fill={isBw ? '#ffffff' : '#22c55e'} stroke={strokeColor} strokeWidth="2.5" />
            {/* Breites Grinsen */}
            <path d="M16 36 Q32 48 48 36" stroke={strokeColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Nasenlöcher */}
            <circle cx="29" cy="30" r="1" fill="#111827" />
            <circle cx="35" cy="30" r="1" fill="#111827" />
            {/* Rote Bäckchen */}
            {!isBw && (
              <>
                <ellipse cx="18" cy="35" rx="3" ry="2" fill="#f472b6" opacity="0.6" />
                <ellipse cx="46" cy="35" rx="3" ry="2" fill="#f472b6" opacity="0.6" />
              </>
            )}
          </g>
        );

      // 18. BLATT / LEAF
      case 'leaf':
        return (
          <g>
            {/* Stiel */}
            <path d="M12 52 Q22 42 26 36" stroke={isBw ? '#111827' : '#15803d'} strokeWidth="3" strokeLinecap="round" />
            {/* Blattspreite */}
            <path
              d="M16 48 C10 32 20 12 50 12 C52 42 32 52 16 48 Z"
              fill={isBw ? '#ffffff' : '#16a34a'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Mittelader und Seitennerven */}
            <path d="M18 46 Q32 32 48 14" stroke={isBw ? '#111827' : '#15803d'} strokeWidth="2" fill="none" />
            <line x1="28" y1="36" x2="22" y2="28" stroke={isBw ? '#111827' : '#15803d'} strokeWidth="1.6" />
            <line x1="35" y1="29" x2="42" y2="34" stroke={isBw ? '#111827' : '#15803d'} strokeWidth="1.6" />
            <line x1="39" y1="24" x2="34" y2="18" stroke={isBw ? '#111827' : '#15803d'} strokeWidth="1.6" />
          </g>
        );

      // 19. UHR / CLOCK
      case 'clock':
        return (
          <g>
            {/* Gehäuse */}
            <circle cx="32" cy="32" r="22" fill={isBw ? '#ffffff' : '#ffffff'} stroke={isBw ? '#111827' : '#2563eb'} strokeWidth="4" />
            {/* Stundenteilstriche (12, 3, 6, 9) */}
            <line x1="32" y1="13" x2="32" y2="17" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="51" y1="32" x2="47" y2="32" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="32" y1="51" x2="32" y2="47" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="13" y1="32" x2="17" y2="32" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
            {/* Zeiger (3 Uhr: Stundenzeiger auf 3, Minutenzeiger auf 12) */}
            <line x1="32" y1="32" x2="43" y2="32" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
            <line x1="32" y1="32" x2="32" y2="18" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
            {/* Sekundenzeiger */}
            {!isBw && (
              <line x1="32" y1="32" x2="24" y2="42" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" />
            )}
            <circle cx="32" cy="32" r="2.5" fill={isBw ? '#111827' : '#dc2626'} />
          </g>
        );

      // 20. WOLKE / CLOUD
      case 'cloud':
        return (
          <g>
            <path
              d="M18 44 L46 44 C52 44 56 40 56 34 C56 29 52 25 47 25 C46 17 38 12 30 14 C25 15 20 19 19 24 C14 25 10 29 10 34 C10 40 14 44 18 44 Z"
              fill={isBw ? '#ffffff' : '#e0f2fe'}
              stroke={isBw ? '#111827' : '#0284c7'}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        );

      // 21. BANANE / BANANA
      case 'banana':
        return (
          <g>
            {/* Bananenkrümmung */}
            <path
              d="M12 18 C14 14 18 16 22 20 C34 32 44 34 52 26 C54 28 52 34 46 40 C34 50 18 44 12 18 Z"
              fill={isBw ? '#ffffff' : '#facc15'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Stiel und Spitze */}
            <path d="M12 18 L8 14" stroke={isBw ? '#111827' : '#78350f'} strokeWidth="3" strokeLinecap="round" />
            <path d="M52 26 L54 28" stroke={isBw ? '#111827' : '#65a30d'} strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      // 22. BOOT / SCHIFF / BOAT
      case 'boat':
        return (
          <g>
            {/* Rumpf */}
            <path
              d="M10 42 L16 52 L48 52 L54 42 Z"
              fill={isBw ? '#ffffff' : '#1d4ed8'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Mast */}
            <line x1="32" y1="12" x2="32" y2="42" stroke={strokeColor} strokeWidth="2.5" />
            {/* Großsegel */}
            <polygon points="34,14 48,38 34,38" fill={isBw ? '#f3f4f6' : '#ffffff'} stroke={strokeColor} strokeWidth="2" strokeLinejoin="round" />
            {/* Vorsegel */}
            <polygon points="30,18 18,38 30,38" fill={isBw ? '#e5e7eb' : '#93c5fd'} stroke={strokeColor} strokeWidth="2" strokeLinejoin="round" />
            {/* Flagge */}
            <polygon points="32,12 24,15 32,18" fill={isBw ? '#111827' : '#dc2626'} />
            {/* Wellenlinie */}
            <path d="M6 56 Q16 52 26 56 Q36 60 46 56 Q56 52 60 56" stroke={isBw ? '#9ca3af' : '#38bdf8'} strokeWidth="2" fill="none" />
          </g>
        );

      // 23. MOND / MOON
      case 'moon':
        return (
          <g>
            <path
              d="M38 10 C22 12 12 26 14 42 C16 52 26 58 38 58 C30 52 26 40 28 28 C30 18 36 12 38 10 Z"
              fill={isBw ? '#ffffff' : '#facc15'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Kleiner Begleitstern */}
            <polygon points="46,18 48,22 52,23 49,26 50,30 46,28 42,30 43,26 40,23 44,22" fill={isBw ? '#ffffff' : '#fbbf24'} stroke={strokeColor} strokeWidth="1" />
          </g>
        );

      // 24. HERZ / HEART
      case 'heart':
        return (
          <g>
            <path
              d="M32 54 C16 42 8 32 8 22 C8 14 14 8 22 8 C27 8 30 11 32 14 C34 11 37 8 42 8 C50 8 56 14 56 22 C56 32 48 42 32 54 Z"
              fill={isBw ? '#ffffff' : '#ef4444'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Glanzlicht */}
            <path d="M16 18 Q14 26 18 32" stroke={isBw ? '#e5e7eb' : '#fca5a5'} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        );

      // 25. MAUS / MOUSE
      case 'mouse':
        return (
          <g>
            {/* Schwanz */}
            <path d="M10 44 Q6 32 12 24" stroke={isBw ? '#111827' : '#94a3b8'} strokeWidth="2" fill="none" strokeLinecap="round" />
            {/* Körper */}
            <ellipse cx="28" cy="40" rx="18" ry="12" fill={isBw ? '#ffffff' : '#94a3b8'} stroke={strokeColor} strokeWidth="2.5" />
            {/* Großes Ohr */}
            <circle cx="32" cy="28" r="8" fill={isBw ? '#ffffff' : '#94a3b8'} stroke={strokeColor} strokeWidth="2" />
            <circle cx="32" cy="28" r="4.5" fill={isBw ? '#e5e7eb' : '#f472b6'} />
            {/* Auge und Schnauzenspitze */}
            <circle cx="40" cy="38" r="2" fill="#111827" />
            <circle cx="48" cy="42" r="2.5" fill={isBw ? '#111827' : '#ec4899'} />
            {/* Schnurrhaare */}
            <line x1="48" y1="40" x2="56" y2="36" stroke={strokeColor} strokeWidth="1.2" />
            <line x1="48" y1="44" x2="56" y2="48" stroke={strokeColor} strokeWidth="1.2" />
          </g>
        );

      // 26. PILZ / MUSHROOM
      case 'mushroom':
        return (
          <g>
            {/* Stiel */}
            <path d="M26 34 L24 54 L40 54 L38 34 Z" fill={isBw ? '#ffffff' : '#fef3c7'} stroke={strokeColor} strokeWidth="2.2" strokeLinejoin="round" />
            {/* Pilzhut */}
            <path
              d="M10 34 C10 18 20 12 32 12 C44 12 54 18 54 34 Z"
              fill={isBw ? '#ffffff' : '#dc2626'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Weiße Punkte */}
            <circle cx="32" cy="20" r="3.5" fill="#ffffff" stroke={isBw ? strokeColor : 'none'} strokeWidth="1" />
            <circle cx="20" cy="28" r="2.8" fill="#ffffff" stroke={isBw ? strokeColor : 'none'} strokeWidth="1" />
            <circle cx="44" cy="28" r="2.8" fill="#ffffff" stroke={isBw ? strokeColor : 'none'} strokeWidth="1" />
            {/* Gras am Boden */}
            <path d="M18 54 L20 49 L24 54 L28 48 L32 54" stroke={isBw ? '#111827' : '#16a34a'} strokeWidth="2" fill="none" />
          </g>
        );

      // 27. RAKETE / ROCKET
      case 'rocket':
        return (
          <g transform="rotate(30 32 32)">
            {/* Triebwerksflammen */}
            <polygon points="28,50 32,60 36,50" fill={isBw ? '#d1d5db' : '#f97316'} stroke={strokeColor} strokeWidth="1.5" />
            {/* Seitenflossen */}
            <polygon points="22,42 16,52 26,48" fill={isBw ? '#ffffff' : '#dc2626'} stroke={strokeColor} strokeWidth="2" />
            <polygon points="42,42 48,52 38,48" fill={isBw ? '#ffffff' : '#dc2626'} stroke={strokeColor} strokeWidth="2" />
            {/* Raketenkörper */}
            <path
              d="M26 48 L26 26 C26 16 32 8 32 8 C32 8 38 16 38 26 L38 48 Z"
              fill={isBw ? '#ffffff' : '#f1f5f9'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Raketenspitze */}
            <path d="M26 22 C26 14 32 8 32 8 C32 8 38 14 38 22 Z" fill={isBw ? '#d1d5db' : '#dc2626'} stroke={strokeColor} strokeWidth="2" />
            {/* Bullauge */}
            <circle cx="32" cy="30" r="4.5" fill={isBw ? '#f3f4f6' : '#38bdf8'} stroke={strokeColor} strokeWidth="1.8" />
          </g>
        );

      // 28. ELEFANT / ELEPHANT
      case 'elephant':
        return (
          <g>
            {/* Körper & Beine */}
            <path
              d="M18 48 L18 36 C18 24 30 20 44 20 C52 20 54 26 54 32 L54 48 L46 48 L46 38 L38 38 L38 48 Z"
              fill={isBw ? '#ffffff' : '#94a3b8'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Rüssel (nach oben geschwungen für Glück) */}
            <path
              d="M48 30 C56 30 62 26 60 18 C58 14 54 16 54 20 C54 24 50 26 46 26"
              fill={isBw ? '#ffffff' : '#94a3b8'}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            {/* Großes Ohr */}
            <ellipse cx="32" cy="28" rx="8" ry="11" fill={isBw ? '#f3f4f6' : '#cbd5e1'} stroke={strokeColor} strokeWidth="2" />
            {/* Auge */}
            <circle cx="44" cy="24" r="1.8" fill="#111827" />
            {/* Stoßzahn */}
            <path d="M48 34 Q52 35 52 30" stroke={strokeColor} strokeWidth="2" fill="none" />
          </g>
        );

      // 29. LÖWE / LION
      case 'lion':
        return (
          <g>
            {/* Mähne */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, i) => (
              <circle
                key={i}
                cx="32"
                cy="12"
                r="6"
                fill={isBw ? '#ffffff' : '#ea580c'}
                stroke={strokeColor}
                strokeWidth="1.5"
                transform={`rotate(${angle} 32 32)`}
              />
            ))}
            {/* Gesicht */}
            <circle cx="32" cy="32" r="15" fill={isBw ? '#ffffff' : '#f59e0b'} stroke={strokeColor} strokeWidth="2.5" />
            {/* Ohren */}
            <circle cx="21" cy="20" r="3.5" fill={isBw ? '#ffffff' : '#f59e0b'} stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="43" cy="20" r="3.5" fill={isBw ? '#ffffff' : '#f59e0b'} stroke={strokeColor} strokeWidth="1.5" />
            {/* Augen */}
            <circle cx="27" cy="29" r="2.2" fill="#111827" />
            <circle cx="37" cy="29" r="2.2" fill="#111827" />
            {/* Schnauze & Nase */}
            <ellipse cx="32" cy="36" rx="6" ry="4.5" fill={isBw ? '#f3f4f6' : '#fef3c7'} />
            <polygon points="30,34 34,34 32,37" fill="#78350f" />
            <path d="M32 37 L32 39 M29 39 Q32 42 35 39" stroke={strokeColor} strokeWidth="1.5" fill="none" />
          </g>
        );

      // 30. SCHERE / SCISSORS
      case 'scissors':
        return (
          <g transform="rotate(-30 32 32)">
            {/* Scherengriffe */}
            <circle cx="20" cy="46" r="7" fill={isBw ? '#ffffff' : '#2563eb'} stroke={strokeColor} strokeWidth="2.2" />
            <circle cx="20" cy="46" r="3.5" fill="#ffffff" stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="44" cy="46" r="7" fill={isBw ? '#ffffff' : '#2563eb'} stroke={strokeColor} strokeWidth="2.2" />
            <circle cx="44" cy="46" r="3.5" fill="#ffffff" stroke={strokeColor} strokeWidth="1.5" />
            {/* Klingen überkreuzt */}
            <path d="M24 40 L40 10 L34 8 L20 36 Z" fill={isBw ? '#f3f4f6' : '#cbd5e1'} stroke={strokeColor} strokeWidth="2" />
            <path d="M40 40 L24 10 L30 8 L44 36 Z" fill={isBw ? '#f3f4f6' : '#e2e8f0'} stroke={strokeColor} strokeWidth="2" />
            {/* Scharnierschraube */}
            <circle cx="32" cy="28" r="2.5" fill="#475569" stroke={strokeColor} strokeWidth="1" />
          </g>
        );

      // 31. TASSE / CUP
      case 'cup':
        return (
          <g>
            {/* Henkel */}
            <path
              d="M44 26 C52 26 52 42 44 42"
              fill="none"
              stroke={isBw ? '#111827' : '#0284c7'}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Becherkörper */}
            <path
              d="M16 22 L20 48 C20 50 24 52 30 52 L34 52 C40 52 44 50 44 48 L48 22 Z"
              fill={isBw ? '#ffffff' : '#0284c7'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Untertasse */}
            <ellipse cx="32" cy="54" rx="20" ry="3.5" fill={isBw ? '#e5e7eb' : '#38bdf8'} stroke={strokeColor} strokeWidth="2" />
            {/* Dampfwolken */}
            <path d="M24 16 Q26 12 24 8" stroke={isBw ? '#9ca3af' : '#64748b'} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M32 16 Q34 10 32 6" stroke={isBw ? '#9ca3af' : '#64748b'} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M40 16 Q42 12 40 8" stroke={isBw ? '#9ca3af' : '#64748b'} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>
        );

      // 32. REGENSCHIRM / UMBRELLA
      case 'umbrella':
        return (
          <g>
            {/* Schirmkappe */}
            <path
              d="M12 36 C12 20 20 12 32 12 C44 12 52 20 52 36 Q42 32 32 36 Q22 32 12 36 Z"
              fill={isBw ? '#ffffff' : '#ef4444'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Schirmspitze oben */}
            <line x1="32" y1="8" x2="32" y2="12" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
            {/* Schirmstock & Griff */}
            <path
              d="M32 36 L32 50 C32 54 28 56 26 53"
              stroke={isBw ? '#111827' : '#78350f'}
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
            {/* Regentropfen */}
            {!isBw && (
              <>
                <circle cx="16" cy="46" r="1.5" fill="#38bdf8" />
                <circle cx="48" cy="44" r="1.5" fill="#38bdf8" />
              </>
            )}
          </g>
        );

      // 33. SCHNECKE / SNAIL
      case 'snail':
        return (
          <g>
            {/* Schneckenkörper */}
            <path
              d="M10 50 C24 50 48 50 54 48 C56 46 54 40 48 38 L42 42"
              stroke={strokeColor}
              strokeWidth="2.5"
              fill={isBw ? '#ffffff' : '#84cc16'}
              strokeLinecap="round"
            />
            {/* Schneckenhaus mit Spirale */}
            <circle cx="28" cy="36" r="14" fill={isBw ? '#ffffff' : '#f97316'} stroke={strokeColor} strokeWidth="2.5" />
            <path
              d="M28 26 C33 26 37 30 37 36 C37 41 33 45 28 45 C23 45 20 41 20 36 C20 32 23 29 27 29 C30 29 32 31 32 34"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Fühler mit Augen */}
            <line x1="50" y1="38" x2="52" y2="28" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
            <circle cx="52" cy="27" r="2" fill={isBw ? '#111827' : '#facc15'} stroke={strokeColor} strokeWidth="1" />
            <line x1="46" y1="39" x2="45" y2="30" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
            <circle cx="45" cy="29" r="2" fill={isBw ? '#111827' : '#facc15'} stroke={strokeColor} strokeWidth="1" />
          </g>
        );

      // 34. BÄR / BEAR
      case 'bear':
        return (
          <g>
            {/* Runde Bärenohren */}
            <circle cx="18" cy="18" r="7" fill={isBw ? '#ffffff' : '#92400e'} stroke={strokeColor} strokeWidth="2.2" />
            <circle cx="18" cy="18" r="3.5" fill={isBw ? '#e5e7eb' : '#fef3c7'} />
            <circle cx="46" cy="18" r="7" fill={isBw ? '#ffffff' : '#92400e'} stroke={strokeColor} strokeWidth="2.2" />
            <circle cx="46" cy="18" r="3.5" fill={isBw ? '#e5e7eb' : '#fef3c7'} />
            {/* Bärenkopf */}
            <circle cx="32" cy="34" r="18" fill={isBw ? '#ffffff' : '#92400e'} stroke={strokeColor} strokeWidth="2.5" />
            {/* Schnauze */}
            <ellipse cx="32" cy="39" rx="8" ry="6" fill={isBw ? '#f3f4f6' : '#fef3c7'} stroke={strokeColor} strokeWidth="1.8" />
            <ellipse cx="32" cy="36" rx="3.5" ry="2.5" fill="#111827" />
            <path d="M32 38.5 L32 41 M29 41 Q32 44 35 41" stroke={strokeColor} strokeWidth="1.5" fill="none" strokeLinecap="round" />
            {/* Knopfaugen */}
            <circle cx="25" cy="30" r="2.5" fill="#111827" />
            <circle cx="26" cy="29" r="0.8" fill="#ffffff" />
            <circle cx="39" cy="30" r="2.5" fill="#111827" />
            <circle cx="40" cy="29" r="0.8" fill="#ffffff" />
          </g>
        );

      // 35. BROT / BREAD
      case 'bread':
        return (
          <g>
            {/* Brotlaib */}
            <path
              d="M10 44 C8 32 14 18 32 18 C50 18 56 32 54 44 C54 48 50 50 32 50 C14 50 10 48 10 44 Z"
              fill={isBw ? '#ffffff' : '#d97706'}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Schrägschnitte / Einkerbungen in der Kruste */}
            <path
              d="M20 25 C22 28 24 33 22 38"
              stroke={isBw ? '#6b7280' : '#fef3c7'}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M31 23 C33 27 34 33 32 39"
              stroke={isBw ? '#6b7280' : '#fef3c7'}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M42 25 C43 29 44 34 42 38"
              stroke={isBw ? '#6b7280' : '#fef3c7'}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Brotboden / Saum */}
            <path
              d="M12 43 C20 46 44 46 52 43"
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        );

      // 36. ROSE / BLÜTE
      case 'rose':
        return (
          <g>
            {/* Stängel */}
            <path
              d="M32 38 C32 46 30 54 28 58"
              fill="none"
              stroke={isBw ? strokeColor : '#16a34a'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Blatt */}
            <path
              d="M31 46 C38 43 46 44 48 48 C44 52 36 51 30 48 Z"
              fill={isBw ? '#ffffff' : '#22c55e'}
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Äußere Blütenblätter */}
            <path
              d="M20 24 C14 28 16 38 24 40 C32 42 40 42 44 38 C50 34 48 24 42 22 C38 14 26 14 20 24 Z"
              fill={isBw ? '#ffffff' : '#e11d48'}
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Mittlere Blütenblattschichten */}
            <path
              d="M23 26 C22 34 32 38 38 34 C42 30 40 22 34 22 C28 22 25 25 23 26 Z"
              fill={isBw ? '#f3f4f6' : '#f43f5e'}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Blütenknospe / Kern-Spirale */}
            <path
              d="M28 24 C28 20 34 20 35 24 C36 27 31 29 29 27"
              fill={isBw ? '#e5e7eb' : '#fb7185'}
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        );

      // 37. ENTE / DUCK
      case 'duck':
        return (
          <g>
            {/* Entenkörper */}
            <path
              d="M14 36 C14 46 26 50 40 50 C48 50 54 46 56 40 C58 34 54 32 46 34 C42 34 38 32 36 30 C30 32 20 32 14 36 Z"
              fill={isBw ? '#ffffff' : '#facc15'}
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Flügel */}
            <path
              d="M24 38 C26 44 36 44 42 38 C38 36 30 36 24 38 Z"
              fill={isBw ? '#f3f4f6' : '#eab308'}
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Kopf */}
            <circle
              cx="22"
              cy="24"
              r="10"
              fill={isBw ? '#ffffff' : '#facc15'}
              stroke={strokeColor}
              strokeWidth="2.4"
            />
            {/* Schnabel */}
            <path
              d="M13 24 L4 27 C4 29 8 30 13 28 Z"
              fill={isBw ? '#ffffff' : '#f97316'}
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Auge */}
            <circle cx="19" cy="22" r="2" fill="#1e293b" />
            <circle cx="18.5" cy="21.5" r="0.6" fill="#ffffff" />
            {/* Wasserwellen */}
            <path
              d="M8 54 C12 52 16 56 20 54 C24 52 28 56 32 54 C36 52 40 56 44 54 C48 52 52 56 56 54"
              fill="none"
              stroke={isBw ? '#6b7280' : '#38bdf8'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        );

      // 38. KOFFER / SUITCASE
      case 'suitcase':
        return (
          <g>
            {/* Griff oben */}
            <path
              d="M26 22 L26 14 C26 12 38 12 38 14 L38 22"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Koffer-Korpus */}
            <rect
              x="10"
              y="22"
              width="44"
              height="30"
              rx="5"
              fill={isBw ? '#ffffff' : '#0284c7'}
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            {/* Horizontale / Vertikale Lederbänder */}
            <line x1="22" y1="22" x2="22" y2="52" stroke={strokeColor} strokeWidth="2" strokeDasharray="3 2" />
            <line x1="42" y1="22" x2="42" y2="52" stroke={strokeColor} strokeWidth="2" strokeDasharray="3 2" />
            {/* Schnallen / Schlösser */}
            <rect
              x="20"
              y="34"
              width="4"
              height="6"
              rx="1"
              fill={isBw ? '#ffffff' : '#fbbf24'}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <rect
              x="40"
              y="34"
              width="4"
              height="6"
              rx="1"
              fill={isBw ? '#ffffff' : '#fbbf24'}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            {/* Mittlere Verschlusslinie */}
            <line x1="10" y1="37" x2="54" y2="37" stroke={isBw ? '#d1d5db' : '#38bdf8'} strokeWidth="1.8" />
          </g>
        );

      // 39. LAUFEN / RUN
      case 'run':
        return (
          <g>
            {/* Kopf */}
            <circle
              cx="36"
              cy="14"
              r="6.5"
              fill={isBw ? '#ffffff' : '#fde047'}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            {/* Oberkörper / Shirt */}
            <path
              d="M32 21 L38 21 L35 36 L29 36 Z"
              fill={isBw ? '#ffffff' : '#3b82f6'}
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Arme in Laufbewegung */}
            <path
              d="M34 24 L44 26 L48 20"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M30 24 L20 28 L14 24"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Beine in Schrittbewegung */}
            <path
              d="M34 36 L44 42 L42 54"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M29 36 L20 44 L14 42"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Schuhe */}
            <ellipse cx="43" cy="55" rx="3.5" ry="2" fill={isBw ? strokeColor : '#ef4444'} />
            <ellipse cx="13" cy="42" rx="3.5" ry="2" fill={isBw ? strokeColor : '#ef4444'} />
          </g>
        );

      // 40. SOFA / COUCH
      case 'sofa':
        return (
          <g>
            {/* Rückenlehne */}
            <rect
              x="12"
              y="18"
              width="40"
              height="20"
              rx="4"
              fill={isBw ? '#ffffff' : '#8b5cf6'}
              stroke={strokeColor}
              strokeWidth="2.4"
            />
            {/* Zierknöpfe / Falten */}
            <circle cx="22" cy="26" r="1.5" fill={isBw ? '#9ca3af' : '#c4b5fd'} />
            <circle cx="32" cy="26" r="1.5" fill={isBw ? '#9ca3af' : '#c4b5fd'} />
            <circle cx="42" cy="26" r="1.5" fill={isBw ? '#9ca3af' : '#c4b5fd'} />
            {/* Sitzkissen */}
            <rect
              x="12"
              y="34"
              width="40"
              height="12"
              rx="3"
              fill={isBw ? '#f3f4f6' : '#a78bfa'}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            <line x1="32" y1="34" x2="32" y2="46" stroke={strokeColor} strokeWidth="1.8" />
            {/* Armlehnen links & rechts */}
            <rect
              x="7"
              y="26"
              width="8"
              height="20"
              rx="4"
              fill={isBw ? '#ffffff' : '#7c3aed'}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            <rect
              x="49"
              y="26"
              width="8"
              height="20"
              rx="4"
              fill={isBw ? '#ffffff' : '#7c3aed'}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            {/* Sofafüße aus Holz */}
            <line x1="12" y1="46" x2="10" y2="52" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
            <line x1="52" y1="46" x2="54" y2="52" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      // 41. KÄSE / CHEESE
      case 'cheese':
        return (
          <g>
            {/* Käse-Keil (Wedge) */}
            <path
              d="M10 44 L48 48 C54 48 56 42 52 32 L36 16 C34 14 30 14 26 18 L10 44 Z"
              fill={isBw ? '#ffffff' : '#facc15'}
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Käserand / Seitenfläche */}
            <path
              d="M10 44 L48 48 L52 32 L20 32 Z"
              fill={isBw ? '#f3f4f6' : '#eab308'}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Käselöcher */}
            <circle cx="28" cy="24" r="3" fill={isBw ? '#e5e7eb' : '#ca8a04'} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="40" cy="28" r="2.2" fill={isBw ? '#e5e7eb' : '#ca8a04'} stroke={strokeColor} strokeWidth="1" />
            <circle cx="22" cy="40" r="3.2" fill={isBw ? '#d1d5db' : '#b45309'} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="36" cy="42" r="2.5" fill={isBw ? '#d1d5db' : '#b45309'} stroke={strokeColor} strokeWidth="1" />
            <ellipse cx="46" cy="38" rx="2" ry="1.5" fill={isBw ? '#d1d5db' : '#b45309'} />
          </g>
        );

      // 42. OMA / GRANDMA
      case 'grandma':
        return (
          <g>
            {/* Haarknoten / Dutt */}
            <circle
              cx="32"
              cy="11"
              r="6.5"
              fill={isBw ? '#e5e7eb' : '#cbd5e1'}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            {/* Haare Hintergrund */}
            <circle
              cx="32"
              cy="28"
              r="15"
              fill={isBw ? '#e5e7eb' : '#cbd5e1'}
              stroke={strokeColor}
              strokeWidth="2"
            />
            {/* Schultern / Kleid */}
            <path
              d="M17 54 C17 44 24 42 32 42 C40 42 47 44 47 54 Z"
              fill={isBw ? '#f3f4f6' : '#c084fc'}
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Weißer Kragen */}
            <polygon
              points="27,42 32,47 37,42 32,44"
              fill="#ffffff"
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            {/* Gesicht */}
            <circle
              cx="32"
              cy="29"
              r="11.5"
              fill={isBw ? '#ffffff' : '#fef3c7'}
              stroke={strokeColor}
              strokeWidth="2"
            />
            {/* Pony / Haare vorn */}
            <path
              d="M20.5 26 C23 21 28 21.5 32 23 C36 21.5 41 21 43.5 26 C43 19 21 19 20.5 26 Z"
              fill={isBw ? '#d1d5db' : '#94a3b8'}
              stroke={strokeColor}
              strokeWidth="1.6"
            />
            {/* Runde Oma-Brille */}
            <circle
              cx="27.5"
              cy="28.5"
              r="4"
              fill={isBw ? '#ffffff' : '#eff6ff'}
              stroke={strokeColor}
              strokeWidth="1.6"
            />
            <circle
              cx="36.5"
              cy="28.5"
              r="4"
              fill={isBw ? '#ffffff' : '#eff6ff'}
              stroke={strokeColor}
              strokeWidth="1.6"
            />
            {/* Brillensteg */}
            <line
              x1="31.5"
              y1="28.5"
              x2="32.5"
              y2="28.5"
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Freundliche Augen hinter der Brille */}
            <path
              d="M26 28.5 C26.8 27.2 28.2 27.2 29 28.5"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M35 28.5 C35.8 27.2 37.2 27.2 38 28.5"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Zarte Wangen */}
            <circle cx="23.5" cy="32" r="1.6" fill={isBw ? '#e5e7eb' : '#fca5a5'} />
            <circle cx="40.5" cy="32" r="1.6" fill={isBw ? '#e5e7eb' : '#fca5a5'} />
            {/* Liebevolles Lächeln */}
            <path
              d="M28.5 34.5 C30 36.5 34 36.5 35.5 34.5"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        );

      default:
        // Wenn kein Icon hinterlegt ist, wird strikt null zurückgegeben (kein falsches Fallback-Icon)
        return null;
    }
  };

  const iconContent = renderIconContent();
  if (!iconContent) {
    return null;
  }

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`inline-block flex-shrink-0 align-middle select-none ${className}`.trim()}
      role="img"
      aria-label={displayTitle}
    >
      <title>{displayTitle}</title>
      {iconContent}
    </svg>
  );
};

export default DeutschIcon;
