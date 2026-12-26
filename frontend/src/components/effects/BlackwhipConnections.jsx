import { forwardRef, memo, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import {
  buildContinuousBlackwhipPaths,
  buildFallbackAnchors,
  clamp01,
} from '../certifications/certScrollEngine';

/**
 * BlackwhipConnections
 * Renders the continuous horizontal Deku Blackwhip energy spine & branching
 * tendrils inside the certificate track, dynamically synchronized to scroll
 * progress with deep charcoal cores (#05070B), electric cyan/teal outlines
 * (#22D3EE / #06B6D4 / #14B8A6), wrapping badge coils, and traveling pulses.
 */
const BlackwhipConnections = forwardRef(function BlackwhipConnections(
  {
    totalCards = 6,
    reducedMotion = false,
    className = '',
  },
  ref
) {
  const svgRef = useRef(null);
  const groupRef = useRef(null);

  const initialGeometry = useMemo(
    () => buildContinuousBlackwhipPaths(buildFallbackAnchors(totalCards), 0),
    [totalCards]
  );

  const updateTrack = useCallback(
    ({
      anchors,
      trackWidth = 2600,
      trackHeight = 460,
      progress = 0,
      introExtent = 1,
      spineOpacity = 1,
    }) => {
      const svg = svgRef.current;
      const group = groupRef.current;
      if (!svg || !group) return;

      const resolvedAnchors = anchors?.length
        ? anchors
        : buildFallbackAnchors(totalCards);
      const geom = buildContinuousBlackwhipPaths(resolvedAnchors, progress);

      svg.setAttribute('viewBox', `0 0 ${Math.max(400, Math.round(trackWidth))} ${Math.max(240, Math.round(trackHeight))}`);

      // Update continuous spine layers (aura + cyan rim + charcoal core + pulse)
      group.querySelectorAll('[data-bw-role="spine"]').forEach((node) => {
        node.setAttribute('d', geom.spineD);
        if (introExtent < 0.999) {
          node.style.strokeDasharray = '1 1';
          node.style.strokeDashoffset = `${(1 - clamp01(introExtent)).toFixed(4)}`;
        } else if (node.dataset.bwPulse === 'true') {
          node.style.strokeDasharray = '42 260';
          node.style.strokeDashoffset = `${geom.pulseOffset}`;
        } else {
          node.style.strokeDasharray = '';
          node.style.strokeDashoffset = '';
        }
      });

      // Update twisting companion strand
      group.querySelectorAll('[data-bw-role="companion"]').forEach((node) => {
        node.setAttribute('d', geom.companionD);
        if (introExtent < 0.999) {
          node.style.strokeDasharray = '1 1';
          node.style.strokeDashoffset = `${(1 - clamp01(introExtent * 0.96)).toFixed(4)}`;
        } else {
          node.style.strokeDasharray = '';
          node.style.strokeDashoffset = '';
        }
      });

      // Update per-card branching attachments wrapping each card's numbered badge
      geom.branches.forEach((b, idx) => {
        const cardAnchorThreshold = (idx + 0.3) / Math.max(1, resolvedAnchors.length + 0.5);
        const branchVisible =
          introExtent >= 0.999 ? 1 : clamp01((introExtent - cardAnchorThreshold * 0.45) / 0.25);

        const branchGroup = group.querySelector(`[data-bw-branch-index="${idx}"]`);
        if (branchGroup) {
          branchGroup.style.opacity = `${branchVisible.toFixed(3)}`;
        }

        group.querySelectorAll(`[data-bw-attach="${idx}"]`).forEach((node) => {
          node.setAttribute('d', b.attachD);
        });
        group.querySelectorAll(`[data-bw-corner="${idx}"]`).forEach((node) => {
          node.setAttribute('d', b.cornerExtendD);
        });
        group.querySelectorAll(`[data-bw-ring="${idx}"]`).forEach((node) => {
          node.setAttribute('d', b.wrapRingD);
        });

        const contactDot = group.querySelector(`[data-bw-dot="${idx}"]`);
        if (contactDot) {
          contactDot.setAttribute('cx', b.ax.toFixed(1));
          contactDot.setAttribute('cy', b.ay.toFixed(1));
        }
      });

      // Update scroll-synced luminous cyan energy motes
      geom.particles.forEach((m, idx) => {
        const mote = group.querySelector(`[data-bw-mote="${idx}"]`);
        if (!mote) return;
        mote.setAttribute('cx', `${m.cx}`);
        mote.setAttribute('cy', `${m.cy}`);
        mote.setAttribute('r', `${m.r}`);
        mote.setAttribute('opacity', `${(m.opacity * (introExtent >= 0.3 ? 1 : 0)).toFixed(2)}`);
      });

      group.style.opacity = `${(reducedMotion ? 0.45 : spineOpacity).toFixed(3)}`;
    },
    [reducedMotion, totalCards]
  );

  useImperativeHandle(
    ref,
    () => ({
      updateTrack,
    }),
    [updateTrack]
  );

  return (
    <svg
      ref={svgRef}
      className={`cert-h-blackwhip-svg ${className}`.trim()}
      viewBox="0 0 2600 460"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <filter id="blackwhipTrackGlow" x="-10%" y="-25%" width="120%" height="150%">
          <feGaussianBlur stdDeviation="2.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g ref={groupRef} className="blackwhip-track-group" filter="url(#blackwhipTrackGlow)">
        {/* Continuous horizontal primary spine (aura + electric cyan rim + charcoal core + scroll pulse) */}
        <path
          data-bw-role="spine"
          d={initialGeometry.spineD}
          pathLength="1"
          fill="none"
          stroke="#06B6D4"
          strokeOpacity="0.4"
          strokeWidth="11.5"
          strokeLinecap="round"
        />
        <path
          data-bw-role="spine"
          d={initialGeometry.spineD}
          pathLength="1"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="6.2"
          strokeLinecap="round"
        />
        <path
          data-bw-role="spine"
          d={initialGeometry.spineD}
          pathLength="1"
          fill="none"
          stroke="#05070B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          data-bw-role="spine"
          data-bw-pulse="true"
          d={initialGeometry.spineD}
          fill="none"
          stroke="#A5F3FC"
          strokeWidth="1.5"
          strokeOpacity="0.78"
          strokeLinecap="round"
        />

        {/* Intertwining companion teal-outlined charcoal tendril */}
        <path
          data-bw-role="companion"
          d={initialGeometry.companionD}
          pathLength="1"
          fill="none"
          stroke="#14B8A6"
          strokeWidth="3.8"
          strokeOpacity="0.82"
          strokeLinecap="round"
        />
        <path
          data-bw-role="companion"
          d={initialGeometry.companionD}
          pathLength="1"
          fill="none"
          stroke="#05070B"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Individual branching strands wrapping every certificate's numbered badge */}
        {initialGeometry.branches.map((branch, idx) => (
          <g key={`bw-branch-${idx}`} data-bw-branch-index={idx}>
            <path
              data-bw-attach={idx}
              d={branch.attachD}
              fill="none"
              stroke="#22D3EE"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            <path
              data-bw-attach={idx}
              d={branch.attachD}
              fill="none"
              stroke="#05070B"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            <path
              data-bw-corner={idx}
              d={branch.cornerExtendD}
              fill="none"
              stroke="#14B8A6"
              strokeWidth="3.0"
              strokeOpacity="0.85"
              strokeLinecap="round"
            />
            <path
              data-bw-corner={idx}
              d={branch.cornerExtendD}
              fill="none"
              stroke="#05070B"
              strokeWidth="1.4"
              strokeLinecap="round"
            />

            <path
              data-bw-ring={idx}
              d={branch.wrapRingD}
              fill="none"
              stroke="#67E8F9"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            <circle
              data-bw-dot={idx}
              className="blackwhip-badge-spark"
              cx={branch.ax}
              cy={branch.ay}
              r="3.5"
              fill="#ECFEFF"
              stroke="#22D3EE"
              strokeWidth="1.6"
            />
          </g>
        ))}

        {/* Deterministic luminous cyan motes along whip crests */}
        {initialGeometry.particles.map((m, idx) => (
          <circle
            key={m.id}
            data-bw-mote={idx}
            cx={m.cx}
            cy={m.cy}
            r={m.r}
            fill="#67E8F9"
            opacity={m.opacity}
          />
        ))}
      </g>
    </svg>
  );
});

export default memo(BlackwhipConnections);
