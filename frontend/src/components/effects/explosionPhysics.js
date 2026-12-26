/**
 * Golden Starburst Cluster Physics & Canvas Renderers
 * Concentrated star-shaped golden energy ignitions (#FFF8DC, #FFE7A3, #FFD166,
 * #FFBE55, #E89B32) distributed organically across the landing hero viewport.
 * Independently animated (zero cursor tracking or hover displacement).
 */

export const CLUSTER_ANCHORS = [
  // Left peripheral & negative-space accents (refined so hero copy stays crisp)
  { id: 'left-top', rx: 0.08, ry: 0.14, size: 22, intensity: 0.56, speed: 0.021, phase: 0.4 },
  { id: 'left-edge', rx: 0.04, ry: 0.52, size: 17, intensity: 0.48, speed: 0.029, phase: 4.3 },
  { id: 'left-lower', rx: 0.17, ry: 0.85, size: 28, intensity: 0.68, speed: 0.024, phase: 2.0 },
  // Center composition & depth bridges
  { id: 'center-top', rx: 0.45, ry: 0.15, size: 25, intensity: 0.72, speed: 0.023, phase: 1.2 },
  { id: 'center-mid', rx: 0.52, ry: 0.46, size: 32, intensity: 0.82, speed: 0.027, phase: 3.3 },
  { id: 'center-bottom', rx: 0.47, ry: 0.86, size: 21, intensity: 0.62, speed: 0.019, phase: 5.1 },
  // Right focal & varied starburst field
  { id: 'right-focal-main', rx: 0.74, ry: 0.39, size: 54, intensity: 1.0, speed: 0.02, phase: 0.9 },
  { id: 'right-upper-inner', rx: 0.63, ry: 0.24, size: 24, intensity: 0.74, speed: 0.031, phase: 3.9 },
  { id: 'right-upper-outer', rx: 0.87, ry: 0.18, size: 37, intensity: 0.88, speed: 0.025, phase: 2.7 },
  { id: 'right-lower-focal', rx: 0.78, ry: 0.71, size: 44, intensity: 0.94, speed: 0.022, phase: 1.7 },
  { id: 'right-lower-inner', rx: 0.62, ry: 0.79, size: 22, intensity: 0.68, speed: 0.028, phase: 4.8 },
  { id: 'right-outer-mid', rx: 0.93, ry: 0.52, size: 29, intensity: 0.78, speed: 0.024, phase: 5.6 },
  { id: 'right-bottom-edge', rx: 0.91, ry: 0.86, size: 19, intensity: 0.6, speed: 0.033, phase: 0.2 },
];

// Deterministic isolated micro-sparkles connecting the composition
export const ISOLATED_SPARKLES = [
  { rx: 0.13, ry: 0.29, size: 2.1, phase: 0.6, cross: false },
  { rx: 0.26, ry: 0.13, size: 2.4, phase: 2.2, cross: true },
  { rx: 0.34, ry: 0.88, size: 2.2, phase: 4.1, cross: false },
  { rx: 0.42, ry: 0.31, size: 2.0, phase: 1.5, cross: false },
  { rx: 0.55, ry: 0.23, size: 2.6, phase: 3.6, cross: true },
  { rx: 0.57, ry: 0.66, size: 2.3, phase: 0.8, cross: true },
  { rx: 0.68, ry: 0.13, size: 2.1, phase: 2.9, cross: false },
  { rx: 0.68, ry: 0.54, size: 2.7, phase: 4.7, cross: true },
  { rx: 0.81, ry: 0.29, size: 2.3, phase: 1.9, cross: false },
  { rx: 0.84, ry: 0.55, size: 2.5, phase: 5.3, cross: true },
  { rx: 0.95, ry: 0.34, size: 2.2, phase: 3.1, cross: false },
  { rx: 0.72, ry: 0.89, size: 2.4, phase: 0.3, cross: true },
];

const GOLD_PALETTE = {
  highlight: '255, 248, 220', // #FFF8DC
  champagne: '255, 231, 163', // #FFE7A3
  primary: '255, 209, 102',   // #FFD166
  warmAmber: '255, 190, 85',  // #FFBE55
  deepGold: '232, 155, 50',   // #E89B32
};

function seededUnit(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function seededRange(seed, min, max) {
  return min + seededUnit(seed) * (max - min);
}

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Draws a tapered sharp light needle from (cx, cy) along `angle` with length `length`.
 */
function drawTaperedRay(ctx, cx, cy, angle, length, halfWidth, innerColor, midColor, outerColor, alpha) {
  if (length <= 1 || alpha <= 0.01) return;

  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const nx = -sin;
  const ny = cos;

  const tipX = cx + cos * length;
  const tipY = cy + sin * length;
  const shoulderDist = length * 0.14;
  const sx = cx + cos * shoulderDist;
  const sy = cy + sin * shoulderDist;

  const startX = cx - nx * halfWidth * 0.55;
  const startY = cy - ny * halfWidth * 0.55;

  if (typeof ctx.createLinearGradient === 'function') {
    const grad = ctx.createLinearGradient(cx, cy, tipX, tipY);
    grad.addColorStop(0, `rgba(${innerColor}, ${alpha.toFixed(3)})`);
    grad.addColorStop(0.28, `rgba(${midColor}, ${(alpha * 0.78).toFixed(3)})`);
    grad.addColorStop(0.68, `rgba(${outerColor}, ${(alpha * 0.28).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${outerColor}, 0)`);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = `rgba(${midColor}, ${(alpha * 0.75).toFixed(3)})`;
  }

  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(sx + nx * halfWidth, sy + ny * halfWidth);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(sx - nx * halfWidth, sy - ny * halfWidth);
  if (typeof ctx.closePath === 'function') {
    ctx.closePath();
  } else {
    ctx.lineTo(startX, startY);
  }
  ctx.fill();
}

/**
 * Builds deterministic golden starburst cluster configurations and micro-sparkles.
 */
export function createClusterParticles(width, height) {
  const clusters = CLUSTER_ANCHORS.map((anchor, idx) => {
    const cx = width * anchor.rx;
    const cy = height * anchor.ry;
    const speckCount = Math.round(8 + (anchor.size / 54) * 14);

    // Organic slight variation on the 4 main H/V arms (right, down, left, up)
    const armFactors = [
      seededRange(idx * 7 + 1, 0.9, 1.18),
      seededRange(idx * 7 + 2, 0.85, 1.12),
      seededRange(idx * 7 + 3, 0.9, 1.16),
      seededRange(idx * 7 + 4, 0.86, 1.12),
    ];

    // Delicate diagonal sparkle rays
    const diagonalTilt = seededRange(idx * 11 + 5, -0.09, 0.09);
    const diagFactors = [
      seededRange(idx * 13 + 1, 0.36, 0.54),
      seededRange(idx * 13 + 2, 0.32, 0.5),
      seededRange(idx * 13 + 3, 0.36, 0.54),
      seededRange(idx * 13 + 4, 0.34, 0.5),
    ];

    const specks = Array.from({ length: speckCount }, (_, sIdx) => {
      const seed = idx * 100 + sIdx + 17;
      const angle = seededRange(seed + 1, 0, Math.PI * 2);
      const radialBias = Math.pow(seededUnit(seed + 2), 1.35);
      const dist = radialBias * anchor.size * 1.15;
      const tonePick = seededUnit(seed + 3);
      const color =
        tonePick > 0.72
          ? GOLD_PALETTE.highlight
          : tonePick > 0.38
            ? GOLD_PALETTE.champagne
            : tonePick > 0.14
              ? GOLD_PALETTE.primary
              : GOLD_PALETTE.warmAmber;

      return {
        angle,
        dist,
        size: seededRange(seed + 4, 0.85, 2.2) * (0.75 + anchor.intensity * 0.35),
        alpha: seededRange(seed + 5, 0.38, 0.92) * anchor.intensity,
        phase: seededRange(seed + 6, 0, Math.PI * 2),
        twinkleSpeed: seededRange(seed + 7, 0.032, 0.075),
        hasMiniCross: sIdx % 4 === 0,
        color,
      };
    });

    return {
      ...anchor,
      cx,
      cy,
      armFactors,
      diagonalTilt,
      diagFactors,
      specks,
    };
  });

  const ambientSparkles = ISOLATED_SPARKLES.map((item, idx) => ({
    cx: width * item.rx,
    cy: height * item.ry,
    size: item.size,
    phase: item.phase,
    speed: seededRange(idx + 301, 0.025, 0.055),
    cross: item.cross,
    color: idx % 2 === 0 ? GOLD_PALETTE.champagne : GOLD_PALETTE.primary,
  }));

  return { clusters, ambientSparkles };
}

/**
 * Renders one star-shaped golden explosion cluster with independent gentle sparkling.
 */
export function drawStarburstCluster(ctx, cluster, tick) {
  const { cx, cy, size, intensity, speed, phase } = cluster;

  // Independent gentle brightness modulation + occasional central glint swell
  const wave = Math.sin(tick * speed + phase);
  const swellWave = Math.sin(tick * speed * 0.42 + phase * 1.65);
  const glintSwell = swellWave > 0 ? Math.pow(swellWave, 6) * 0.28 : 0;

  const brightness = (0.82 + 0.18 * wave + glintSwell) * intensity;
  const rayBreath = 0.91 + 0.1 * wave + glintSwell * 0.35;

  // 1. Soft luminous golden halo
  if (typeof ctx.createRadialGradient === 'function') {
    const haloRadius = size * (1.28 + glintSwell * 0.35);
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloRadius);
    halo.addColorStop(0, `rgba(${GOLD_PALETTE.highlight}, ${Math.min(0.95, 0.62 * brightness).toFixed(3)})`);
    halo.addColorStop(0.16, `rgba(${GOLD_PALETTE.champagne}, ${Math.min(0.85, 0.44 * brightness).toFixed(3)})`);
    halo.addColorStop(0.38, `rgba(${GOLD_PALETTE.primary}, ${(0.24 * brightness).toFixed(3)})`);
    halo.addColorStop(0.68, `rgba(${GOLD_PALETTE.deepGold}, ${(0.09 * brightness).toFixed(3)})`);
    halo.addColorStop(1, `rgba(${GOLD_PALETTE.deepGold}, 0)`);

    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Delicate diagonal sparkle rays (drawn behind main axis rays)
  const diagAngles = [
    Math.PI * 0.25 + cluster.diagonalTilt,
    Math.PI * 0.75 + cluster.diagonalTilt,
    Math.PI * 1.25 + cluster.diagonalTilt,
    Math.PI * 1.75 + cluster.diagonalTilt,
  ];
  for (let d = 0; d < 4; d += 1) {
    const diagLen = size * cluster.diagFactors[d] * (0.94 + 0.08 * Math.cos(tick * speed * 1.15 + phase + d));
    drawTaperedRay(
      ctx,
      cx,
      cy,
      diagAngles[d],
      diagLen,
      Math.max(0.7, size * 0.026),
      GOLD_PALETTE.champagne,
      GOLD_PALETTE.primary,
      GOLD_PALETTE.deepGold,
      Math.min(0.85, 0.62 * brightness)
    );
  }

  // 3. Sharp horizontal & vertical primary golden light rays
  const primaryAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  for (let a = 0; a < 4; a += 1) {
    const armLen = size * cluster.armFactors[a] * rayBreath;
    drawTaperedRay(
      ctx,
      cx,
      cy,
      primaryAngles[a],
      armLen,
      Math.max(1.0, size * 0.044),
      GOLD_PALETTE.highlight,
      GOLD_PALETTE.champagne,
      GOLD_PALETTE.warmAmber,
      Math.min(1, 0.92 * brightness)
    );
  }

  // 4. Multiple tiny golden particles surrounding the central point (independent twinkle)
  for (let i = 0; i < cluster.specks.length; i += 1) {
    const s = cluster.specks[i];
    const twinkle = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(tick * s.twinkleSpeed + s.phase));
    const sx = cx + Math.cos(s.angle) * s.dist;
    const sy = cy + Math.sin(s.angle) * s.dist;
    const pAlpha = Math.min(1, s.alpha * twinkle * (0.9 + glintSwell * 0.3));

    ctx.fillStyle = `rgba(${s.color}, ${pAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s.size * (0.85 + twinkle * 0.25), 0, Math.PI * 2);
    ctx.fill();

    if (s.hasMiniCross && twinkle > 0.72) {
      const arm = s.size * 2.4 * twinkle;
      ctx.strokeStyle = `rgba(${GOLD_PALETTE.champagne}, ${(pAlpha * 0.8).toFixed(3)})`;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(sx - arm, sy);
      ctx.lineTo(sx + arm, sy);
      ctx.moveTo(sx, sy - arm);
      ctx.lineTo(sx, sy + arm);
      ctx.stroke();
    }
  }

  // 5. Crisp bright glowing central ignition pinpoint (#FFF8DC -> #FFE7A3)
  const coreRadius = Math.max(1.8, size * 0.072 * (0.95 + glintSwell * 0.35));
  ctx.fillStyle = `rgba(${GOLD_PALETTE.champagne}, ${Math.min(1, 0.88 * brightness).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(cx, cy, coreRadius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(${GOLD_PALETTE.highlight}, ${Math.min(1, 0.98 * brightness).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws tiny isolated golden sparkles connecting the starburst clusters.
 */
export function drawAmbientSparkle(ctx, sparkle, tick) {
  const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(tick * sparkle.speed + sparkle.phase));
  const alpha = 0.28 + 0.58 * twinkle;

  ctx.fillStyle = `rgba(${sparkle.color}, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(sparkle.cx, sparkle.cy, sparkle.size * (0.7 + twinkle * 0.35), 0, Math.PI * 2);
  ctx.fill();

  if (sparkle.cross) {
    const ray = sparkle.size * (2.6 + twinkle * 2.2);
    ctx.strokeStyle = `rgba(${GOLD_PALETTE.highlight}, ${(alpha * 0.75).toFixed(3)})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(sparkle.cx - ray, sparkle.cy);
    ctx.lineTo(sparkle.cx + ray, sparkle.cy);
    ctx.moveTo(sparkle.cx, sparkle.cy - ray);
    ctx.lineTo(sparkle.cx, sparkle.cy + ray);
    ctx.stroke();
  }
}

/**
 * Creates a click-triggered golden starburst flash at exact click coordinates (x, y).
 */
export function createBurstParticles(x, y) {
  const sparkCount = 16;
  const sparks = Array.from({ length: sparkCount }, (_, idx) => {
    const angle = (idx / sparkCount) * Math.PI * 2 + randomRange(-0.22, 0.22);
    const speed = randomRange(1.8, 4.6);
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: randomRange(0.025, 0.042),
      size: randomRange(1.1, 2.3),
      color:
        idx % 4 === 0
          ? GOLD_PALETTE.highlight
          : idx % 3 === 0
            ? GOLD_PALETTE.champagne
            : idx % 2 === 0
              ? GOLD_PALETTE.primary
              : GOLD_PALETTE.warmAmber,
    };
  });

  return {
    x,
    y,
    life: 1,
    rayRadius: 54,
    haloRadius: 48,
    sparks,
  };
}

/**
 * Renders and updates click-triggered golden starburst flashes and tiny particles.
 */
export function stepAndDrawBursts(ctx, bursts) {
  for (let b = bursts.length - 1; b >= 0; b -= 1) {
    const burst = bursts[b];
    burst.life = Math.max(0, burst.life - 0.036);

    if (burst.life > 0) {
      const progress = 1 - burst.life;
      const easeOut = 1 - Math.pow(1 - Math.min(1, progress * 2.2), 3);

      // Brief champagne-gold halo
      if (typeof ctx.createRadialGradient === 'function') {
        const haloR = burst.haloRadius * (0.45 + progress * 0.8);
        const halo = ctx.createRadialGradient(burst.x, burst.y, 0, burst.x, burst.y, haloR);
        halo.addColorStop(0, `rgba(${GOLD_PALETTE.highlight}, ${(burst.life * 0.78).toFixed(3)})`);
        halo.addColorStop(0.24, `rgba(${GOLD_PALETTE.champagne}, ${(burst.life * 0.54).toFixed(3)})`);
        halo.addColorStop(0.55, `rgba(${GOLD_PALETTE.primary}, ${(burst.life * 0.24).toFixed(3)})`);
        halo.addColorStop(1, `rgba(${GOLD_PALETTE.deepGold}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(burst.x, burst.y, haloR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sharp horizontal and vertical golden light rays + subtle diagonals
      const armLen = burst.rayRadius * (0.35 + easeOut * 0.85);
      const primaryAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
      for (let a = 0; a < 4; a += 1) {
        drawTaperedRay(
          ctx,
          burst.x,
          burst.y,
          primaryAngles[a],
          armLen,
          2.2 * burst.life + 0.6,
          GOLD_PALETTE.highlight,
          GOLD_PALETTE.champagne,
          GOLD_PALETTE.primary,
          burst.life * 0.96
        );
      }

      const diagAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
      for (let d = 0; d < 4; d += 1) {
        drawTaperedRay(
          ctx,
          burst.x,
          burst.y,
          diagAngles[d],
          armLen * 0.48,
          1.3 * burst.life + 0.4,
          GOLD_PALETTE.champagne,
          GOLD_PALETTE.primary,
          GOLD_PALETTE.deepGold,
          burst.life * 0.7
        );
      }

      // Concentrated golden flash pinpoint
      ctx.fillStyle = `rgba(${GOLD_PALETTE.highlight}, ${(burst.life * 0.95).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(burst.x, burst.y, 3.8 * burst.life + 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tiny golden particles dispersing smoothly
    let aliveSparks = 0;
    for (let i = 0; i < burst.sparks.length; i += 1) {
      const s = burst.sparks[i];
      if (s.life <= 0) continue;
      aliveSparks += 1;

      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.91;
      s.vy *= 0.91;
      s.life = Math.max(0, s.life - s.decay);

      ctx.fillStyle = `rgba(${s.color}, ${s.life.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.45 + s.life * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }

    if (burst.life <= 0 && aliveSparks === 0) {
      bursts.splice(b, 1);
    }
  }
}
