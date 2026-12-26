/**
 * Stylized 3D Game-Character Canvas Renderer for Megumi's Divine Dogs
 * Computes true 3D yaw-rotated skeletal points, perspective depth projection,
 * volumetric directional-light shaded capsules, procedural layered fur tufts,
 * anti-slide paw ground placement, golden eyes, red forehead crests, and ground shadows.
 */

import { AI_STATES } from './divineDogsAI';

const THEMES = {
  black: {
    bodyTop: '#242C3D',
    bodyMid: '#161B26',
    bodyShadow: '#0C0F16',
    rimLight: 'rgba(176, 194, 224, 0.42)',
    silverFur: '#DCE4EE',
    silverShade: '#9AA8BC',
    furHighlight: '#2D374D',
    furDark: '#10141C',
    eyeGlow: '#FFD166',
    eyeCore: '#F59E0B',
    crest: '#EF4444',
    crestDark: '#991B1B',
    nose: '#090B10',
    shadowRgba: 'rgba(4, 6, 10, 0.65)',
    spiky: true,
    tuftCount: 16,
  },
  white: {
    bodyTop: '#FFFFFF',
    bodyMid: '#E6ECF5',
    bodyShadow: '#B2C0D2',
    rimLight: 'rgba(255, 255, 255, 0.85)',
    silverFur: '#F8FAFC',
    silverShade: '#CBD5E1',
    furHighlight: '#FFFFFF',
    furDark: '#CBD5E1',
    eyeGlow: '#FFD166',
    eyeCore: '#F59E0B',
    crest: '#EF4444',
    crestDark: '#B91C1C',
    nose: '#1E2430',
    shadowRgba: 'rgba(4, 6, 10, 0.56)',
    spiky: false,
    tuftCount: 14,
  },
};

function projectPoint(originX, groundY, lx, ly, lz, cosYaw, sinYaw, scale) {
  // Rotate around local Y axis (yaw) into 3D arena coords
  const rx = lx * cosYaw - lz * sinYaw;
  const rz = lx * sinYaw + lz * cosYaw;

  // Perspective depth factor along camera Z axis
  const depthFactor = 1 + rz * 0.0022;
  const sx = originX + rx * scale * depthFactor;
  const sy = groundY - ly * scale * depthFactor + rz * 0.34 * scale;

  return { x: sx, y: sy, z: rz, scale: scale * depthFactor };
}

function drawCapsule(ctx, ax, ay, bx, by, rA, rB, gradStart, gradEnd, strokeColor = null) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;

  const nx = -dy / len;
  const ny = dx / len;
  const angle = Math.atan2(dy, dx);

  const grad = ctx.createLinearGradient(
    ax + nx * rA,
    ay + ny * rA,
    ax - nx * rA,
    ay - ny * rA
  );
  grad.addColorStop(0, gradStart);
  grad.addColorStop(1, gradEnd);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(ax, ay, rA, angle + Math.PI * 0.5, angle - Math.PI * 0.5);
  ctx.arc(bx, by, rB, angle - Math.PI * 0.5, angle + Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();

  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawFurTuft(ctx, x, y, angle, length, width, fillColor, rimColor) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const nx = -sin;
  const ny = cos;

  const tipX = x + cos * length;
  const tipY = y + sin * length;

  ctx.fillStyle = fillColor;
  ctx.beginPath();
  ctx.moveTo(x - nx * width * 0.5, y - ny * width * 0.5);
  ctx.quadraticCurveTo(
    x + cos * length * 0.52 + nx * width * 0.35,
    y + sin * length * 0.52 + ny * width * 0.35,
    tipX,
    tipY
  );
  ctx.quadraticCurveTo(
    x + cos * length * 0.45 - nx * width * 0.3,
    y + sin * length * 0.45 - ny * width * 0.3,
    x + nx * width * 0.5,
    y + ny * width * 0.5
  );
  ctx.closePath();
  ctx.fill();

  if (rimColor) {
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }
}

function drawSingleLeg(ctx, originX, groundY, cosYaw, sinYaw, scale, hipLocal, phase, isWalking, palette, isBlack) {
  // Stance vs swing kinematics: stance keeps paw planted at ground y = 0; swing arcs cleanly
  const swingSin = isWalking ? Math.sin(phase) : 0;
  const strideFwd = isWalking ? Math.cos(phase) * 16 : 0;
  const pawLift = swingSin > 0 ? swingSin * 13 : 0;
  const kneeBend = swingSin > 0 ? swingSin * 10 : 2;

  const hip = projectPoint(originX, groundY, hipLocal.x, hipLocal.y, hipLocal.z, cosYaw, sinYaw, scale);
  const knee = projectPoint(
    originX,
    groundY,
    hipLocal.x + strideFwd * 0.45 + hipLocal.kneeLead,
    hipLocal.y * 0.52 + kneeBend * 0.35,
    hipLocal.z,
    cosYaw,
    sinYaw,
    scale
  );
  const paw = projectPoint(
    originX,
    groundY,
    hipLocal.x + strideFwd,
    2.5 + pawLift,
    hipLocal.z,
    cosYaw,
    sinYaw,
    scale
  );

  // Paw contact shadow on ground when close to floor
  const shadowAlpha = Math.max(0.15, 0.55 - pawLift * 0.025);
  ctx.fillStyle = `rgba(4, 6, 10, ${shadowAlpha.toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(paw.x, groundY + hipLocal.z * 0.34 * scale + 2, 7.5 * scale, 3 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Upper thigh/shoulder capsule
  drawCapsule(
    ctx,
    hip.x,
    hip.y,
    knee.x,
    knee.y,
    6.4 * scale,
    4.6 * scale,
    palette.bodyTop,
    palette.bodyShadow,
    palette.rimLight
  );

  // Lower shin/forearm + silver/white paw sock on Black dog
  const lowerStartColor = isBlack ? palette.silverFur : palette.bodyMid;
  const lowerEndColor = isBlack ? palette.silverShade : palette.bodyShadow;
  drawCapsule(
    ctx,
    knee.x,
    knee.y,
    paw.x,
    paw.y,
    4.4 * scale,
    3.5 * scale,
    lowerStartColor,
    lowerEndColor,
    palette.rimLight
  );

  // Sculpted paw toes
  ctx.fillStyle = isBlack ? palette.silverFur : palette.bodyTop;
  ctx.beginPath();
  ctx.ellipse(paw.x, paw.y + 1, 5.2 * scale, 3.2 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.rimLight;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  return paw.z;
}

export function drawDivineDog3D(ctx, dog, stageHeight, isMobile) {
  if (
    !ctx ||
    typeof ctx.ellipse !== 'function' ||
    typeof ctx.quadraticCurveTo !== 'function'
  ) {
    return;
  }

  const palette = THEMES[dog.id] || THEMES.black;
  const isBlack = dog.id === 'black';
  const baseScale = isMobile ? 0.66 : 0.96;
  const depthScale = baseScale * (1 + dog.z * 0.0045);

  const groundY = stageHeight - (isMobile ? 16 : 22) + dog.z * 0.45;
  const originX = dog.x;

  const isWalking = dog.state === AI_STATES.WALKING || dog.state === AI_STATES.TURNING;
  const isInteracting = dog.state === AI_STATES.INTERACTING;

  const breathe = Math.sin(dog.idlePhase) * 1.4;
  const strideBob = isWalking ? Math.abs(Math.sin(dog.gaitPhase)) * 3.4 : 0;
  const bodyLift = breathe + strideBob;

  const cosYaw = Math.cos(dog.yaw);
  const sinYaw = Math.sin(dog.yaw);
  const facingDir = cosYaw >= 0 ? 1 : -1;

  // 1. Soft Ambient Ground Shadow directly beneath body center
  ctx.fillStyle = palette.shadowRgba;
  ctx.beginPath();
  ctx.ellipse(
    originX,
    groundY + 3,
    46 * depthScale * Math.max(0.55, Math.abs(cosYaw) * 0.88 + 0.25),
    10.5 * depthScale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Compute key 3D torso spine joints
  const pelvis = projectPoint(originX, groundY, -24, 34 + bodyLift * 0.65, 0, cosYaw, sinYaw, depthScale);
  const midSpine = projectPoint(originX, groundY, -2, 37 + bodyLift, 0, cosYaw, sinYaw, depthScale);
  const chest = projectPoint(originX, groundY, 22, 41 + bodyLift * 0.85, 0, cosYaw, sinYaw, depthScale);
  const neckBase = projectPoint(originX, groundY, 32, 52 + bodyLift * 0.9, 0, cosYaw, sinYaw, depthScale);

  // Far vs Near side determination based on sinYaw / perspective depth
  const sideZ = 10.5;
  const farSideSign = cosYaw >= 0 ? -1 : 1;

  const legs = [
    {
      name: 'hindA',
      hip: { x: -24, y: 31 + bodyLift * 0.4, z: -sideZ, kneeLead: -4 },
      phase: dog.gaitPhase + Math.PI,
    },
    {
      name: 'hindB',
      hip: { x: -24, y: 31 + bodyLift * 0.4, z: sideZ, kneeLead: -4 },
      phase: dog.gaitPhase,
    },
    {
      name: 'foreA',
      hip: { x: 21, y: 33 + bodyLift * 0.4, z: -sideZ * 0.9, kneeLead: 2 },
      phase: dog.gaitPhase,
    },
    {
      name: 'foreB',
      hip: { x: 21, y: 33 + bodyLift * 0.4, z: sideZ * 0.9, kneeLead: 2 },
      phase: dog.gaitPhase + Math.PI,
    },
  ];

  // Depth-sort legs + torso by rotated Z
  const sortedLegs = legs.map((leg) => {
    const worldZ = leg.hip.x * sinYaw + leg.hip.z * cosYaw;
    return { ...leg, worldZ };
  });

  // Tail spline (5 3D segments extending backward & flowing organically)
  const tailSway = Math.sin(dog.tailPhase) * (isInteracting ? 14 : isWalking ? 9 : 5.5);
  const tailPts = [];
  for (let t = 0; t < 5; t += 1) {
    const frac = t / 4;
    const tx = -26 - frac * (isBlack ? 38 : 34);
    const ty = 34 + bodyLift * 0.5 + (isBlack ? Math.sin(frac * 2.4) * 14 : Math.sin(frac * 2.8) * 12) + Math.cos(dog.tailPhase - frac * 1.4) * 3;
    const tz = Math.sin(frac * 1.8) * tailSway;
    tailPts.push(projectPoint(originX, groundY, tx, ty, tz, cosYaw, sinYaw, depthScale));
  }

  // Draw far tail if behind torso
  const tailCenterZ = tailPts[2].z;
  const drawTail = () => {
    for (let t = 0; t < tailPts.length - 1; t += 1) {
      const a = tailPts[t];
      const b = tailPts[t + 1];
      const radA = (isBlack ? 8.5 - t * 1.2 : 9.2 - t * 1.1) * depthScale;
      const radB = Math.max(2.2, radA * 0.72);
      drawCapsule(ctx, a.x, a.y, b.x, b.y, radA, radB, palette.bodyTop, palette.bodyShadow, palette.rimLight);
    }
    if (palette.spiky) {
      const tip = tailPts[4];
      const baseDir = Math.atan2(tip.y - tailPts[2].y, tip.x - tailPts[2].x);
      drawFurTuft(ctx, tailPts[2].x, tailPts[2].y, baseDir - 0.55, 16 * depthScale, 6 * depthScale, palette.furHighlight, palette.rimLight);
      drawFurTuft(ctx, tailPts[3].x, tailPts[3].y, baseDir + 0.45, 14 * depthScale, 5 * depthScale, palette.furHighlight, palette.rimLight);
      drawFurTuft(ctx, tip.x, tip.y, baseDir, 15 * depthScale, 5 * depthScale, palette.bodyMid, palette.rimLight);
    }
  };

  if (tailCenterZ <= 0) drawTail();

  // Draw far legs first (worldZ <= 0)
  sortedLegs
    .filter((l) => l.worldZ <= 0)
    .sort((a, b) => a.worldZ - b.worldZ)
    .forEach((l) =>
      drawSingleLeg(ctx, originX, groundY, cosYaw, sinYaw, depthScale, l.hip, l.phase, isWalking, palette, isBlack)
    );

  // Draw 3D Volumetric Torso (Pelvis -> Spine -> Broad Chest + White/Silver Underbelly on Black dog)
  drawCapsule(
    ctx,
    pelvis.x,
    pelvis.y,
    midSpine.x,
    midSpine.y,
    12.5 * depthScale,
    13.5 * depthScale,
    palette.bodyTop,
    palette.bodyShadow,
    palette.rimLight
  );
  drawCapsule(
    ctx,
    midSpine.x,
    midSpine.y,
    chest.x,
    chest.y,
    13.5 * depthScale,
    16.5 * depthScale,
    palette.bodyTop,
    palette.bodyShadow,
    palette.rimLight
  );

  // Underbelly silver fur accent on Black Divine Dog / layered belly shading on White
  const bellyStart = projectPoint(originX, groundY, -14, 24 + bodyLift * 0.7, farSideSign * 2, cosYaw, sinYaw, depthScale);
  const bellyEnd = projectPoint(originX, groundY, 20, 27 + bodyLift * 0.7, farSideSign * 2, cosYaw, sinYaw, depthScale);
  drawCapsule(
    ctx,
    bellyStart.x,
    bellyStart.y,
    bellyEnd.x,
    bellyEnd.y,
    6.2 * depthScale,
    8.5 * depthScale,
    palette.silverFur,
    palette.silverShade
  );

  // Neck musculature
  drawCapsule(
    ctx,
    chest.x,
    chest.y,
    neckBase.x,
    neckBase.y,
    13 * depthScale,
    10.5 * depthScale,
    palette.bodyTop,
    palette.bodyShadow,
    palette.rimLight
  );

  // Shoulder & Neck Layered Fur Tufts (spiky protective mane on Black, plush ruff on White)
  const tuftStep = isMobile ? 2 : 1;
  for (let f = 0; f < palette.tuftCount; f += tuftStep) {
    const frac = f / palette.tuftCount;
    const tuftX = chest.x + (neckBase.x - chest.x) * (frac * 0.85) - facingDir * (6 + (f % 3) * 4) * depthScale;
    const tuftY = chest.y + (neckBase.y - chest.y) * frac + ((f % 4) - 1.5) * 4.5 * depthScale;
    const tuftAngle = (facingDir > 0 ? Math.PI : 0) + ((f % 5) - 2) * 0.24;
    drawFurTuft(
      ctx,
      tuftX,
      tuftY,
      tuftAngle,
      (palette.spiky ? 14 : 11) * depthScale,
      (palette.spiky ? 5.8 : 7.2) * depthScale,
      f % 2 === 0 ? palette.furHighlight : palette.bodyMid,
      palette.rimLight
    );
  }

  // Draw near legs (worldZ > 0)
  sortedLegs
    .filter((l) => l.worldZ > 0)
    .sort((a, b) => a.worldZ - b.worldZ)
    .forEach((l) =>
      drawSingleLeg(ctx, originX, groundY, cosYaw, sinYaw, depthScale, l.hip, l.phase, isWalking, palette, isBlack)
    );

  // Draw near tail if swept in front
  if (tailCenterZ > 0) drawTail();

  // 3D Sculpted Wolf Head (with independent glance yaw!)
  const headCos = Math.cos(dog.yaw + dog.headYaw);
  const headSin = Math.sin(dog.yaw + dog.headYaw);
  const headFaceDir = headCos >= 0 ? 1 : -1;

  const skull = projectPoint(originX, groundY, 37 + headCos * 2, 58 + bodyLift * 0.9, 0, cosYaw, sinYaw, depthScale);
  const snoutTip = projectPoint(originX, groundY, 37, 52 + bodyLift * 0.9, 0, cosYaw, sinYaw, depthScale);
  const muzzleEnd = {
    x: snoutTip.x + headCos * 20 * depthScale,
    y: snoutTip.y + headSin * 5.2 * depthScale + 3 * depthScale,
  };

  // Back ear + Front ear (projected left & right cranial offsets)
  const earOffsetFar = {
    x: skull.x - headCos * 4 * depthScale + headSin * 5 * depthScale,
    y: skull.y - 6 * depthScale,
  };
  const earOffsetNear = {
    x: skull.x - headCos * 2 * depthScale - headSin * 5 * depthScale,
    y: skull.y - 5 * depthScale,
  };

  // Far ear
  drawFurTuft(
    ctx,
    earOffsetFar.x,
    earOffsetFar.y,
    -Math.PI * 0.5 - headFaceDir * 0.22 + dog.earTwitch,
    (isBlack ? 18 : 20) * depthScale,
    9.5 * depthScale,
    palette.bodyShadow,
    palette.rimLight
  );

  // Cranium 3D sphere-grad
  const headGrad = ctx.createRadialGradient(
    skull.x - headFaceDir * 2 * depthScale,
    skull.y - 4 * depthScale,
    2 * depthScale,
    skull.x,
    skull.y,
    14 * depthScale
  );
  headGrad.addColorStop(0, palette.bodyTop);
  headGrad.addColorStop(0.65, palette.bodyMid);
  headGrad.addColorStop(1, palette.bodyShadow);

  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(skull.x, skull.y, 12.5 * depthScale, 10.8 * depthScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.rimLight;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Sharp tapered lupine muzzle
  drawCapsule(
    ctx,
    skull.x + headCos * 5 * depthScale,
    skull.y + 2 * depthScale,
    muzzleEnd.x,
    muzzleEnd.y,
    7.6 * depthScale,
    3.8 * depthScale,
    palette.bodyTop,
    palette.bodyShadow,
    palette.rimLight
  );

  // White/Silver lower jaw & cheek fur on Black dog
  if (isBlack) {
    drawCapsule(
      ctx,
      skull.x + headCos * 2 * depthScale,
      skull.y + 6.5 * depthScale,
      muzzleEnd.x - headCos * 2 * depthScale,
      muzzleEnd.y + 2.5 * depthScale,
      4.5 * depthScale,
      2.3 * depthScale,
      palette.silverFur,
      palette.silverShade
    );
    drawFurTuft(
      ctx,
      skull.x - headFaceDir * 4 * depthScale,
      skull.y + 5 * depthScale,
      (headFaceDir > 0 ? Math.PI * 0.85 : 0.15),
      10 * depthScale,
      4.5 * depthScale,
      palette.silverFur
    );
  }

  // Wolf nose tip
  ctx.fillStyle = palette.nose;
  ctx.beginPath();
  ctx.arc(muzzleEnd.x, muzzleEnd.y - 1 * depthScale, 2.5 * depthScale, 0, Math.PI * 2);
  ctx.fill();

  // Near ear (with subtle inner ear shading on White dog)
  drawFurTuft(
    ctx,
    earOffsetNear.x,
    earOffsetNear.y,
    -Math.PI * 0.5 - headFaceDir * 0.14 - dog.earTwitch,
    (isBlack ? 19 : 21) * depthScale,
    10 * depthScale,
    palette.bodyTop,
    palette.rimLight
  );

  // Distinctive Red Forehead Marking (tracks 3D skull facing)
  const markX = skull.x + headCos * 7.2 * depthScale;
  const markY = skull.y - 5.2 * depthScale + headSin * 1.5 * depthScale;
  ctx.fillStyle = palette.crest;
  ctx.beginPath();
  ctx.moveTo(markX, markY - 4.2 * depthScale);
  ctx.lineTo(markX + 3.2 * depthScale, markY);
  ctx.lineTo(markX, markY + 4.2 * depthScale);
  ctx.lineTo(markX - 3.2 * depthScale, markY);
  ctx.closePath();
  ctx.fill();

  // Expressive Golden Eyes (render visible eyes depending on 3D head yaw)
  const eyeOffsets = [-3.8, 3.8];
  eyeOffsets.forEach((latOffset) => {
    const eyeVisible = headCos * headFaceDir > 0.15 ? latOffset >= 0 || Math.abs(headSin) > 0.35 : latOffset >= 0;
    if (!eyeVisible) return;

    const ex = skull.x + headCos * 8.6 * depthScale + headSin * latOffset * depthScale;
    const ey = skull.y - 0.8 * depthScale + latOffset * 0.18 * headSin * depthScale;

    ctx.fillStyle = palette.eyeGlow;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 2.9 * depthScale, 1.8 * depthScale, headFaceDir * -0.18, 0, Math.PI * 2);
    ctx.fill();

    // Pupil glint
    ctx.fillStyle = '#180A02';
    ctx.beginPath();
    ctx.ellipse(ex + headCos * 0.6 * depthScale, ey, 0.9 * depthScale, 1.4 * depthScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFF8DC';
    ctx.beginPath();
    ctx.arc(ex - 0.6 * depthScale, ey - 0.5 * depthScale, 0.65 * depthScale, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function renderDivineDogsScene(ctx, sim, width, height, isMobile) {
  if (!ctx || typeof ctx.clearRect !== 'function') return;
  ctx.clearRect(0, 0, width, height);

  // Depth-sort both dogs by 3D ground Z so closer companion passes naturally in front
  const ordered = sim.black.z <= sim.white.z ? [sim.black, sim.white] : [sim.white, sim.black];
  drawDivineDog3D(ctx, ordered[0], height, isMobile);
  drawDivineDog3D(ctx, ordered[1], height, isMobile);
}
