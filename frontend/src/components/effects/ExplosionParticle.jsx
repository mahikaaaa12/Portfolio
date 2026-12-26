/**
 * ExplosionParticle
 * Lightweight declarative particle marker used for static / reduced-motion cluster rendering.
 */
export default function ExplosionParticle({
  x,
  y,
  size = 4,
  tone = 'gold',
  className = '',
}) {
  return (
    <span
      className={`explosion-static-particle explosion-static-particle--${tone} ${className}`.trim()}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${size}px`,
        height: `${size}px`,
      }}
      aria-hidden="true"
    />
  );
}
