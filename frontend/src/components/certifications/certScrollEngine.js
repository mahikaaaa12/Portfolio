/**
 * Pure scroll-progress and continuous Blackwhip geometry helpers for the
 * pinned horizontal Certifications track.
 */

export function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Maps vertical GSAP ScrollTrigger progress p in [0, 1] onto:
 * - horizontal move progress [0, 1] across p in [0.02, 0.90]
 * - final Card 06 settle plateau & Blackwhip retraction across p in [0.90, 1.00]
 */
export function computeTrackState(rawProgress, total = 6) {
  const p = clamp01(rawProgress);
  const safeTotal = Math.max(1, total);

  // Horizontal movement finishes by p = 0.90 so the final card settles cleanly
  const moveProgress = clamp01((p - 0.02) / 0.88);
  const activeCardIndex = Math.min(
    safeTotal - 1,
    Math.round(moveProgress * (safeTotal - 1))
  );

  // At the very end of the pinned range (p > 0.88), Blackwhip gently retracts/fades
  const endRetract = p > 0.88 ? clamp01((p - 0.88) / 0.12) : 0;
  const spineOpacity = 1 - endRetract * 0.78;

  return {
    progress: p,
    moveProgress,
    activeCardIndex,
    endRetract,
    spineOpacity,
  };
}

/**
 * Fallback deterministic badge coordinates when DOM layout measurements are
 * unavailable (e.g., SSR or jsdom tests).
 */
export function buildFallbackAnchors(total = 6, cardWidth = 360, gap = 64, leftPad = 60) {
  const pitch = cardWidth + gap;
  return Array.from({ length: total }, (_, idx) => {
    const staggerY = idx % 2 === 1 ? 16 : 0;
    const cardLeft = leftPad + idx * pitch;
    return {
      index: idx,
      x: cardLeft + 34,
      y: 74 + staggerY,
      cardLeft,
      cardRight: cardLeft + cardWidth,
      cardWidth,
    };
  });
}

/**
 * Generates deterministic multi-strand Deku Blackwhip SVG paths connecting every
 * certificate card's numbered badge anchor across the horizontal track.
 * Wave curvature & pulse phase respond directly to normalized `scrollProgress`.
 */
export function buildContinuousBlackwhipPaths(anchors = [], scrollProgress = 0) {
  if (!anchors.length) {
    return {
      spineD: 'M 0 40 L 100 40',
      companionD: 'M 0 44 L 100 44',
      branches: [],
      particles: [],
      pulseOffset: 0,
    };
  }

  const p = clamp01(scrollProgress);
  const phase = p * Math.PI * 5;
  const first = anchors[0];
  const last = anchors[anchors.length - 1];

  // Start tendril gracefully from the left side of the section before Card 01
  const entryX = Math.max(-140, first.x - 190);
  const entryY = Math.max(18, first.y - 44 + Math.sin(phase) * 6);

  // Subtle spine crest points hovering cleanly above each card's numbered badge
  const crestPts = anchors.map((a, idx) => {
    const flex = Math.sin(phase + idx * 1.15) * 7;
    const crestOffsetY = idx % 2 === 0 ? -38 : -34;
    return {
      x: a.x + 12,
      y: Math.max(14, a.y + crestOffsetY + flex),
    };
  });

  // Main continuous horizontal spine weaving organically from entry -> crests -> exit
  let spineD = `M ${entryX.toFixed(1)} ${entryY.toFixed(1)}`;
  const firstCrest = crestPts[0];
  spineD += ` C ${(entryX + 70).toFixed(1)} ${(entryY - 18).toFixed(1)}, ${(firstCrest.x - 75).toFixed(1)} ${(firstCrest.y + 18).toFixed(1)}, ${firstCrest.x.toFixed(1)} ${firstCrest.y.toFixed(1)}`;

  for (let i = 0; i < crestPts.length - 1; i += 1) {
    const curr = crestPts[i];
    const next = crestPts[i + 1];
    const dx = next.x - curr.x;
    const archDip = (i % 2 === 0 ? -20 : 22) + Math.cos(phase + i * 0.9) * 8;
    const c1x = curr.x + dx * 0.36;
    const c1y = curr.y + archDip;
    const c2x = curr.x + dx * 0.66;
    const c2y = next.y - archDip * 0.75;
    spineD += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }

  const exitX = (last.cardRight ?? last.x + 320) + 120;
  const exitY = crestPts[crestPts.length - 1].y - 12 + Math.cos(phase) * 6;
  const lastCrest = crestPts[crestPts.length - 1];
  spineD += ` C ${(lastCrest.x + 110).toFixed(1)} ${(lastCrest.y + 18).toFixed(1)}, ${(exitX - 80).toFixed(1)} ${(exitY - 16).toFixed(1)}, ${exitX.toFixed(1)} ${exitY.toFixed(1)}`;

  // Companion twisting tendril interwoven across the primary spine
  let companionD = `M ${(entryX - 20).toFixed(1)} ${(entryY + 18).toFixed(1)}`;
  for (let i = 0; i < crestPts.length; i += 1) {
    const c = crestPts[i];
    const prevX = i === 0 ? entryX : crestPts[i - 1].x;
    const prevY = i === 0 ? entryY + 14 : crestPts[i - 1].y;
    const dx = c.x - prevX;
    const weave = (i % 2 === 0 ? 18 : -16) - Math.sin(phase + i) * 6;
    const tx = c.x + (i % 2 === 0 ? 14 : -10);
    const ty = c.y + weave * 0.45;
    companionD += ` C ${(prevX + dx * 0.35).toFixed(1)} ${(prevY + weave).toFixed(1)}, ${(prevX + dx * 0.7).toFixed(1)} ${(ty - weave * 0.6).toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
  }
  companionD += ` Q ${((lastCrest.x + exitX) * 0.5).toFixed(1)} ${(exitY + 26).toFixed(1)}, ${(exitX - 18).toFixed(1)} ${(exitY + 14).toFixed(1)}`;

  // Individual attachment tendrils branching from spine directly onto each card's badge & upper border
  const branches = anchors.map((a, idx) => {
    const crest = crestPts[idx];
    const sway = Math.sin(phase + idx * 1.3) * 4;
    const attachTopY = a.y - 11;
    const attachD = `M ${(crest.x - 18).toFixed(1)} ${(crest.y + 2).toFixed(1)} C ${(crest.x + 4).toFixed(1)} ${(crest.y + 18 + sway).toFixed(1)}, ${(a.x - 16).toFixed(1)} ${(attachTopY - 12).toFixed(1)}, ${(a.x - 4).toFixed(1)} ${attachTopY.toFixed(1)}`;
    // Secondary branch extending along upper border right beside the badge
    const cornerExtendD = `M ${(a.x + 14).toFixed(1)} ${(a.y - 2).toFixed(1)} Q ${(a.x + 46).toFixed(1)} ${(a.y - 14 + sway * 0.4).toFixed(1)}, ${(a.x + 86).toFixed(1)} ${(a.y - 3).toFixed(1)}`;
    // Organic wrap arch hugging the outer top rim of the badge without obscuring digits
    const wrapRingD = `M ${(a.x - 16).toFixed(1)} ${(a.y + 2).toFixed(1)} C ${(a.x - 18).toFixed(1)} ${(a.y - 17).toFixed(1)}, ${(a.x + 19).toFixed(1)} ${(a.y - 17).toFixed(1)}, ${(a.x + 17).toFixed(1)} ${(a.y + 2).toFixed(1)}`;

    return {
      index: idx,
      ax: a.x - 4,
      ay: attachTopY,
      attachD,
      cornerExtendD,
      wrapRingD,
    };
  });

  // Small deterministic luminous cyan energy particles along the tendril
  const particles = crestPts.map((c, idx) => ({
    id: `mote-${idx}`,
    cx: Number((c.x + (idx % 2 === 0 ? 44 : -38) + Math.sin(phase + idx) * 10).toFixed(1)),
    cy: Number((c.y + (idx % 2 === 0 ? -10 : 12) + Math.cos(phase + idx) * 6).toFixed(1)),
    r: idx % 2 === 0 ? 2.4 : 1.9,
    opacity: Number((0.45 + 0.45 * Math.abs(Math.sin(phase * 0.8 + idx))).toFixed(2)),
  }));

  return {
    spineD,
    companionD,
    branches,
    particles,
    pulseOffset: Number((-p * 1600).toFixed(1)),
  };
}
