import { memo } from 'react';

const PETAL_ANGLES = [0, 90, 180, 270];

/**
 * Toshiro Daiguren Hyorinmaru-inspired Ice Flower SVG:
 * - Exactly four elongated crystalline petals with slightly irregular notched edges
 * - Translucent icy-blue body (#8EDFFF), white specular highlights (#E8EDF5),
 *   and subtle violet crystalline reflections (#A78BFA)
 * - Dark obsidian central core (#090B10)
 * - Per-petal fracture crack overlay and crumbling state support
 */
function IceFlowerGlyph({
  size = 56,
  petalStates = ['intact', 'intact', 'intact', 'intact'],
  allCrumbled = false,
  className = '',
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={`ice-flower-glyph ${
        allCrumbled ? 'is-disintegrated' : ''
      } ${className}`.trim()}
      aria-hidden="true"
    >
      {/* Four elongated crystalline petals arranged around the dark core */}
      {PETAL_ANGLES.map((angle, petalIndex) => {
        const state = petalStates[petalIndex] || 'intact';
        return (
          <g
            key={angle}
            transform={`rotate(${angle} 50 50)`}
            className={`ice-flower-petal ice-flower-petal--${petalIndex}`}
            data-petal-index={petalIndex}
            data-petal-state={state}
          >
            {/* Irregular elongated crystalline blade silhouette */}
            <polygon
              className="ice-petal-body"
              points="50,3 54.5,14 56.8,24 54.2,30 56,36 52.8,43 47.2,43 44.5,35 46.2,28 43.4,21 46,12"
              fill="rgba(142, 223, 255, 0.22)"
              stroke="#8EDFFF"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />

            {/* Left crystal facet with subtle violet reflection */}
            <polygon
              className="ice-petal-violet-facet"
              points="50,5 46,12 43.8,21 46.2,28 45,35 48,42 50,42"
              fill="rgba(167, 139, 250, 0.22)"
            />

            {/* Right pale white specular facet */}
            <polygon
              className="ice-petal-highlight-facet"
              points="50,4 54,14 55.6,24 53.5,30 52,42 50,42"
              fill="rgba(232, 237, 245, 0.16)"
            />

            {/* Internal crystalline ribs & refraction veins */}
            <line
              x1="50"
              y1="6"
              x2="50"
              y2="41"
              stroke="#E8EDF5"
              strokeWidth="0.9"
              opacity="0.82"
            />
            <polyline
              points="46,17 50,22 55,19"
              stroke="#8EDFFF"
              strokeWidth="0.7"
              opacity="0.65"
            />
            <polyline
              points="45.5,29 50,33 54.5,31"
              stroke="#E8EDF5"
              strokeWidth="0.65"
              opacity="0.55"
            />

            {/* Fracture crack lines (visible during cracking phase before shattering) */}
            <g className="ice-petal-cracks">
              <polyline
                points="46.5,14 51,18.5 47.5,24 53,28.5 48.2,36"
                stroke="#FFFFFF"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line
                x1="51"
                y1="18.5"
                x2="55.5"
                y2="21"
                stroke="#8EDFFF"
                strokeWidth="1"
              />
              <line
                x1="47.5"
                y1="24"
                x2="44.2"
                y2="26.5"
                stroke="#A78BFA"
                strokeWidth="0.9"
              />
            </g>
          </g>
        );
      })}

      {/* Dark central obsidian crystalline core */}
      <g className="ice-flower-core">
        <polygon
          points="50,41 56,44 59,50 56,56 50,59 44,56 41,50 44,44"
          fill="#090B10"
          stroke="#8EDFFF"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <polygon
          points="50,44 54.5,46.5 56,50 54.5,53.5 50,56 45.5,53.5 44,50 45.5,46.5"
          fill="#121826"
          stroke="rgba(167, 139, 250, 0.45)"
          strokeWidth="0.8"
        />
        <circle cx="50" cy="50" r="1.8" fill="rgba(142, 223, 255, 0.72)" />
      </g>
    </svg>
  );
}

export default memo(IceFlowerGlyph);
