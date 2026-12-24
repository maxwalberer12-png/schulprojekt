import React from 'react';

export interface GrundschulLineaturProps {
  width?: number | string;
  height?: number;
  vorlageText?: string;
  solutionText?: string;
  isSolution?: boolean;
  showHouse?: boolean;
  className?: string;
  isBwMode?: boolean;
  dotted?: boolean;
  jahrgangsstufe?: 1 | 2 | 3 | 4;
  fontFamily?: string;
}

/**
 * GrundschulLineatur:
 * Gestochen scharfe, didaktische Grundschul-Lineatur für Klasse 1 bis 4:
 * - Klasse 1 & 2 (Lineatur 1 & 2): 4 Linien mit annähernd gleichen Bändern (Dach – Wohnzimmer – Keller) und Orientierungshäuschen.
 * - Klasse 3 (Lineatur 3): Zwei Linien (obere Begrenzung + Grundlinie) und freier Unterlängenraum, ohne Haus.
 * - Klasse 4 (Lineatur 4): Klassische einzeilige Schreiblinie mit freiem Raum darüber ohne Haus.
 */
export const GrundschulLineatur: React.FC<GrundschulLineaturProps> = ({
  height,
  vorlageText,
  solutionText,
  isSolution = false,
  showHouse = true,
  className = '',
  isBwMode = false,
  dotted = false,
  jahrgangsstufe = 1,
  fontFamily,
}) => {
  // Standardhöhen je nach Jahrgangsstufe
  const defaultHeight =
    jahrgangsstufe === 4 ? 24 :
    jahrgangsstufe === 3 ? 22 :
    jahrgangsstufe === 2 ? 30 :
    48; // Klasse 1: 48px Zeilenhöhe, etwa 16px pro Schreibband.
  // Jede Lineatur behält ausreichend Schreibraum, auch bei ungültigen Höhen.
  const actualHeight =
    typeof height === 'number' && Number.isFinite(height)
      ? Math.max(defaultHeight, height)
      : defaultHeight;

  // Farben
  const lineColor = isBwMode ? '#555555' : '#6b7280';
  const baselineColor = isBwMode ? '#111111' : '#1f2937';
  const isKlasse3 = jahrgangsstufe === 3;
  const isKlasse4 = jahrgangsstufe === 4;
  const showHouseEffective = showHouse && !isKlasse3 && !isKlasse4;

  const bandHeight = Math.floor(actualHeight / 3);
  const yDachTop = 1;
  const yWohnzimmerTop = bandHeight;
  // Auch die reduzierte Lineatur braucht Platz für g, j, p, q und y.
  const yBaseline = isKlasse4 || isKlasse3 ? actualHeight - Math.ceil(actualHeight * 0.22) - 1 : 2 * bandHeight;
  const yKellerBottom = actualHeight - 1;

  const houseWidth = jahrgangsstufe === 2 ? 20 : 26;
  const houseTotalWidth = houseWidth + 4;

  const fontSize = isKlasse4 || isKlasse3
    ? Math.max(13, Math.round(actualHeight * 0.72))
    : Math.max(18, Math.round(bandHeight * 1.95));
  const displayText = isSolution && solutionText ? solutionText : vorlageText;
  const isGreenSolution = isSolution && (Boolean(solutionText) || Boolean(vorlageText));
  const resolvedFontFamily =
    fontFamily ||
    "'WorksheetAndika', 'WorksheetNunito', 'Century Gothic', 'Tw Cen MT', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif";

  return (
    <div
      className={`relative w-full flex items-center select-none ${className}`.trim()}
      style={{ height: `${actualHeight}px`, minHeight: `${actualHeight}px` }}
      role="img"
      aria-label={`Grundschullineatur ${jahrgangsstufe}. Klasse${vorlageText ? `: ${vorlageText}` : ''}`}
    >
      {/* 1. Filigranes, dezentes Orientierungshäuschen am linken Rand (NUR Klasse 1 & 2) */}
      {showHouseEffective && (
        <svg
          width={houseTotalWidth}
          height={actualHeight}
          viewBox={`0 0 ${houseTotalWidth} ${actualHeight}`}
          className="flex-shrink-0 mr-1"
          aria-hidden="true"
        >
          {/* Dach (y=1 bis y=bandHeight) */}
          <polygon
            points={`1.5,${yWohnzimmerTop} ${houseWidth / 2},${yDachTop + 0.5} ${houseWidth - 1.5},${yWohnzimmerTop}`}
            fill={isBwMode ? '#ebebeb' : '#f5d0c8'}
            stroke={isBwMode ? '#444444' : '#b83724'}
            strokeWidth="1"
            strokeLinejoin="round"
          />

          {/* Wohnzimmer (y=bandHeight bis y=2*bandHeight) */}
          <rect
            x="3"
            y={yWohnzimmerTop}
            width={houseWidth - 6}
            height={bandHeight}
            fill={isBwMode ? '#ffffff' : '#faf6ee'}
            stroke={isBwMode ? '#444444' : '#52525b'}
            strokeWidth="1"
          />
          {/* Wohnzimmer-Fenster */}
          <rect
            x={houseWidth / 2 - 3.5}
            y={yWohnzimmerTop + bandHeight * 0.22}
            width={7}
            height={bandHeight * 0.56}
            fill={isBwMode ? '#f2f2f2' : '#e0eefb'}
            stroke={isBwMode ? '#555555' : '#64748b'}
            strokeWidth="0.7"
          />

          {/* Keller endet wie die Lineatur innerhalb der SVG-Kontur. */}
          <rect
            x="3"
            y={yBaseline}
            width={houseWidth - 6}
            height={yKellerBottom - yBaseline}
            fill={isBwMode ? '#e5e5e5' : '#e2e8f0'}
            stroke={isBwMode ? '#444444' : '#64748b'}
            strokeWidth="1"
          />
        </svg>
      )}

      {/* 2. Volle Breite Lineatur-Spalte */}
      <div className="relative flex-1 h-full overflow-hidden">
        {/* Lineatur-Linien je nach Jahrgangsstufe */}
        <svg
          className="grundschul-lineatur absolute inset-0 w-full h-full block pointer-events-none"
          viewBox={`0 0 100 ${actualHeight}`}
          preserveAspectRatio="none"
        >
          {isKlasse4 ? (
            /* Lineatur 4: Einzeilige Schreiblinie */
            <line
              x1="0"
              y1={yBaseline}
              x2="100"
              y2={yBaseline}
              stroke={baselineColor}
              strokeWidth={1.8}
              vectorEffect="non-scaling-stroke"
            />
          ) : isKlasse3 ? (
            /* Lineatur 3: Zweizeilig (obere Begrenzungslinie + Grundlinie mit zartem Mittelband) */
            <>
              <rect
                x="0"
                y="2"
                width="100"
                height={actualHeight - 4}
                fill={isBwMode ? '#f9f9f9' : '#f0f9ff'}
              />
              <line
                x1="0"
                y1="2"
                x2="100"
                y2="2"
                stroke={lineColor}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                strokeDasharray={dotted ? '4 4' : undefined}
              />
              <line
                x1="0"
                y1={yBaseline}
                x2="100"
                y2={yBaseline}
                stroke={baselineColor}
                strokeWidth={1.8}
                vectorEffect="non-scaling-stroke"
              />
            </>
          ) : (
            /* Lineatur 1 & 2: 4-Linien-System mit Dach, Wohnzimmer, Keller */
            <>
              {/* Wohnzimmer-Mittelband */}
              <rect
                x="0"
                y={yWohnzimmerTop}
                width="100"
                height={bandHeight}
                fill={isBwMode ? '#f3f3f3' : '#eff6ff'}
              />

              {/* Dach-Oberkante */}
              <line
                x1="0"
                y1={yDachTop}
                x2="100"
                y2={yDachTop}
                stroke={lineColor}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                strokeDasharray={dotted ? '4 4' : undefined}
              />

              {/* Wohnzimmer-Oberkante */}
              <line
                x1="0"
                y1={yWohnzimmerTop}
                x2="100"
                y2={yWohnzimmerTop}
                stroke={lineColor}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                strokeDasharray={dotted ? '4 4' : undefined}
              />

              {/* Grundlinie (Wohnzimmer-Unterkante) */}
              <line
                x1="0"
                y1={yBaseline}
                x2="100"
                y2={yBaseline}
                stroke={baselineColor}
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
              />

              {/* Keller-Unterkante */}
              <line
                x1="0"
                y1={yKellerBottom}
                x2="100"
                y2={yKellerBottom}
                stroke={lineColor}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                strokeDasharray={dotted ? '4 4' : undefined}
              />
            </>
          )}
        </svg>

        {/* 3. Schriftzug exakt auf der Grundlinie */}
        {displayText && (
          <svg
            className="absolute inset-0 w-full h-full block pointer-events-none"
            style={{ overflow: 'visible' }}
          >
            {isGreenSolution ? (
              <text
                x="8"
                y={yBaseline}
                fontFamily={resolvedFontFamily}
                fontSize={fontSize}
                fontWeight="700"
                letterSpacing="0.04em"
                fill={isBwMode ? '#111111' : '#16a34a'}
                dominantBaseline="alphabetic"
              >
                {displayText}
              </text>
            ) : (
              <text
                x="8"
                y={yBaseline}
                fontFamily={resolvedFontFamily}
                fontSize={fontSize}
                fontWeight="600"
                letterSpacing="0.06em"
                fill={isBwMode ? '#999999' : '#cbd5e1'}
                stroke={isBwMode ? '#333333' : '#64748b'}
                strokeWidth={isBwMode ? 0.6 : 0.8}
                dominantBaseline="alphabetic"
              >
                {displayText}
              </text>
            )}
          </svg>
        )}
      </div>
    </div>
  );
};

export default GrundschulLineatur;
