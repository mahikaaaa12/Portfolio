import { memo, useId } from 'react';
import { motion } from 'framer-motion';

/**
 * Shared SVG coordinate geometry (base right-to-left draw):
 * - viewBox: 0 0 820 220
 * - Sheath mouth (koiguchi): x = 480, sheath body: x = 480..796
 * - Sheathed sword: pommel x = 356..370, handle x = 370..466, guard x = 466..480, blade x = 483..776
 * - Clip rect exposes x <= 481 so the blade is 100% concealed inside the sheath until drawn.
 * - Unsheathing translates the sword -316px along the blade axis (tip lands at ~460, pommel at ~40)
 *   with a gentle -1.6deg poise rotation while the sheath settles +10px back.
 */
const SWORD_DRAW_DISTANCE = -316;
const SHEATH_RECOIL_DISTANCE = 10;

function ErflowArtwork({ uid }) {
  return {
    sheath: (
      <g>
        <defs>
          <linearGradient id={`${uid}-saya`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="52%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
          <linearGradient id={`${uid}-ribbon`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#BAE6FD" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#8EDFFF" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        {/* Flowing ribbon coiled along the sheath */}
        <path
          d="M 504 122 C 538 148, 578 142, 608 118 C 638 94, 678 146, 728 134 C 756 128, 774 114, 788 106"
          fill="none"
          stroke={`url(#${uid}-ribbon)`}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        {/* Slender curved pearl-white sheath */}
        <path
          d="M 480 98 C 585 97, 695 94, 792 86 C 797 92, 797 104, 790 108 C 695 114, 585 117, 480 118 Z"
          fill={`url(#${uid}-saya)`}
          stroke="#94A3B8"
          strokeWidth="1.4"
        />
        {/* Pale icy-blue ribbon inlay bands & frost filigree */}
        <path
          d="M 526 98 L 538 98 L 532 117 L 520 117 Z"
          fill="#8EDFFF"
          fillOpacity="0.75"
        />
        <path
          d="M 642 95 L 656 94 L 649 114 L 635 114 Z"
          fill="#8EDFFF"
          fillOpacity="0.6"
        />
        <path
          d="M 560 107 Q 625 103 705 100"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
        {/* Silver mouth collar (koiguchi) and chape (kojiri) */}
        <rect
          x="479"
          y="96"
          width="14"
          height="24"
          rx="2.5"
          fill="#E2E8F0"
          stroke="#64748B"
          strokeWidth="1.2"
        />
        <path
          d="M 768 88 L 792 86 C 797 92, 797 104, 790 108 L 768 109 Z"
          fill="#CBD5E1"
          stroke="#64748B"
          strokeWidth="1.2"
        />
      </g>
    ),
    sword: (
      <g>
        <defs>
          <linearGradient id={`${uid}-blade`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="45%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
          <linearGradient id={`${uid}-edge`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="50%" stopColor="#8EDFFF" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
        </defs>
        {/* Flowing elongated white & icy-blue ribbon trailing smoothly below hilt */}
        <path
          d="M 362 114 C 348 158, 404 186, 442 156 C 458 144, 470 158, 476 146"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth="5"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />
        <path
          d="M 362 114 C 352 150, 398 174, 438 148"
          fill="none"
          stroke="#8EDFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Elongated slender blade */}
        <path
          d="M 483 102 C 585 101, 685 98, 774 88 C 768 100, 756 108, 738 110 C 655 113, 570 114, 483 114 Z"
          fill={`url(#${uid}-blade)`}
          stroke="#94A3B8"
          strokeWidth="1.1"
        />
        {/* Pale icy-blue cutting edge */}
        <path
          d="M 483 111 C 570 111, 655 110, 738 108 C 753 106, 764 100, 772 90"
          fill="none"
          stroke={`url(#${uid}-edge)`}
          strokeWidth="2.1"
        />
        {/* Delicate silver frost fuller line */}
        <path
          d="M 505 106 Q 620 105 732 97"
          fill="none"
          stroke="#93C5FD"
          strokeWidth="1"
          strokeOpacity="0.75"
        />
        {/* Silver petal/frost guard (tsuba) */}
        <ellipse
          cx="473"
          cy="108"
          rx="6.5"
          ry="21"
          fill="#F1F5F9"
          stroke="#64748B"
          strokeWidth="1.3"
        />
        <ellipse
          cx="473"
          cy="108"
          rx="3"
          ry="13"
          fill="none"
          stroke="#8EDFFF"
          strokeWidth="1.3"
        />
        {/* White braided handle (tsuka) */}
        <rect
          x="366"
          y="101"
          width="101"
          height="14"
          rx="3"
          fill="#F8FAFC"
          stroke="#94A3B8"
          strokeWidth="1.2"
        />
        {/* Delicate silver & pale blue diamond wrap */}
        {[378, 394, 410, 426, 442, 456].map((x) => (
          <polygon
            key={x}
            points={`${x},108 ${x + 6},103 ${x + 12},108 ${x + 6},113`}
            fill="#BAE6FD"
            stroke="#64748B"
            strokeWidth="0.7"
          />
        ))}
        {/* Silver pommel ring */}
        <circle cx="362" cy="108" r="7" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
        <circle cx="362" cy="108" r="3" fill="#8EDFFF" />
      </g>
    ),
  };
}

function TrustGraphStage({
  isUnsheathed = false,
  isSettled = false,
  reducedMotion = false,
  unsheatheDurationSec = 0.95,
}) {
  const reactId = useId();
  const uid = `zpk-trustgraph-${reactId.replace(/[:]/g, '')}`;

  const swordTransition = reducedMotion
    ? { duration: 0 }
    : { duration: unsheatheDurationSec, ease: [0.22, 1, 0.36, 1] };

  return (
    <div className="zanpakuto-trustgraph-stage" aria-hidden="true">
      {/* Stationary horizontal (0deg) armored segmented sheath on the RIGHT */}
      <svg
        className="zanpakuto-trustgraph-sheath"
        viewBox="0 0 1280 340"
      >
        <defs>
          <linearGradient id={`${uid}-saya`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="50%" stopColor="#0B0F17" />
            <stop offset="100%" stopColor="#111827" />
          </linearGradient>
        </defs>
        {/* Horizontal sheath housing on the right covering blade body & hooked tip fang */}
        <path
          d="M 696 209 L 1068 209 L 1086 127 L 1148 125 L 1200 271 L 696 271 Z"
          fill={`url(#${uid}-saya)`}
          stroke="#64748B"
          strokeWidth="2.4"
        />
        {/* Segmented metallic rib plates matching Zabimaru's 6 blade sections */}
        {[738, 798, 858, 918, 978, 1038].map((rx) => (
          <g key={rx}>
            <rect
              x={rx}
              y="214"
              width="38"
              height="52"
              rx="2"
              fill="#334155"
              fillOpacity="0.64"
              stroke="#94A3B8"
              strokeWidth="1.6"
            />
            <circle cx={rx + 19} cy="225" r="2.8" fill="#E2E8F0" />
            <circle cx={rx + 19} cy="255" r="2.8" fill="#CBD5E1" />
          </g>
        ))}
        {/* Bolted steel mouth collar (koiguchi) facing left toward the sword tip */}
        <rect
          x="680"
          y="206"
          width="26"
          height="68"
          rx="3"
          fill="#475569"
          stroke="#CBD5E1"
          strokeWidth="2.2"
        />
        <line x1="693" y1="209" x2="693" y2="271" stroke="#090B10" strokeWidth="2.4" />
      </svg>

      {/* Clipped at sheath mouth x = 693 so the horizontal SVG blade emerges smoothly left */}
      <div className="zanpakuto-trustgraph-emerge-mask">
        <motion.div
          className="zanpakuto-trustgraph-sword-mover"
          initial={false}
          animate={{
            x: isUnsheathed ? '0%' : '35.94%',
            y: '0%',
          }}
          transition={swordTransition}
        >
          <div className="zanpakuto-trustgraph-sword-rotator">
            <img
              src="/assets/trustgraph-zabimaru.svg"
              alt=""
              className={`zanpakuto-repaired-sword-img ${isSettled ? 'is-settled' : ''}`}
              draggable={false}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function VogueVistaStage({
  isUnsheathed = false,
  isSettled = false,
  reducedMotion = false,
  unsheatheDurationSec = 0.95,
}) {
  const reactId = useId();
  const uid = `zpk-vogue-${reactId.replace(/[:]/g, '')}`;

  const swordTransition = reducedMotion
    ? { duration: 0 }
    : { duration: unsheatheDurationSec, ease: [0.22, 1, 0.36, 1] };

  return (
    <div className="zanpakuto-vogue-stage" aria-hidden="true">
      {/* Stationary horizontal (0deg) complementary blue & cyan sheath on the LEFT */}
      <svg
        className="zanpakuto-vogue-sheath"
        viewBox="0 0 1280 300"
      >
        <defs>
          <linearGradient id={`${uid}-saya`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0F2557" />
            <stop offset="55%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0B132B" />
          </linearGradient>
        </defs>
        {/* Horizontal katana sheath housing parallel to the sword curvature */}
        <path
          d="M 42 134 Q 278 148 514 132 L 514 160 Q 278 176 42 162 Z"
          fill={`url(#${uid}-saya)`}
          stroke="#38BDF8"
          strokeWidth="2.2"
        />
        {/* Icy-blue & cyan pinstripe inlays */}
        <path
          d="M 52 146 Q 278 160 506 144"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="2"
        />
        <path
          d="M 52 155 Q 278 169 506 153"
          fill="none"
          stroke="#93C5FD"
          strokeWidth="1.2"
          strokeOpacity="0.75"
        />
        {/* Faceted cyan & gold-trimmed mouth collar (koiguchi) facing right toward sword tip */}
        <rect
          x="502"
          y="128"
          width="22"
          height="36"
          rx="2.5"
          fill="#0F172A"
          stroke="#FBBF24"
          strokeWidth="2"
        />
        <line x1="513" y1="130" x2="513" y2="162" stroke="#38BDF8" strokeWidth="1.6" />
        {/* Faceted tip cap (kojiri) */}
        <rect
          x="30"
          y="132"
          width="28"
          height="32"
          rx="2.5"
          fill="#172554"
          stroke="#67E8F9"
          strokeWidth="1.8"
        />
      </svg>

      {/* Clipped at sheath mouth x = 513 so the horizontal blade emerges smoothly right */}
      <div className="zanpakuto-vogue-emerge-mask">
        <motion.div
          className="zanpakuto-vogue-sword-mover"
          initial={false}
          animate={{
            x: isUnsheathed ? '0%' : '-43.75%',
            y: '0%',
          }}
          transition={swordTransition}
        >
          <div className="zanpakuto-vogue-sword-rotator">
            <img
              src="/assets/vogue-vista-sword.svg"
              alt=""
              className={`zanpakuto-repaired-sword-img ${isSettled ? 'is-settled' : ''}`}
              draggable={false}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function DataPulseArtwork({ uid }) {
  return {
    sheath: (
      <g>
        <defs>
          <linearGradient id={`${uid}-saya`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B0764" />
            <stop offset="48%" stopColor="#2E1065" />
            <stop offset="100%" stopColor="#16072E" />
          </linearGradient>
          <linearGradient id={`${uid}-saya-trim`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
          <radialGradient id={`${uid}-saya-diamond`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#5B21B6" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#2E1065" />
          </radialGradient>
        </defs>
        {/* Long, wide rectangular purple sheath complementing the rectangular sword */}
        <rect
          x="480"
          y="78"
          width="316"
          height="60"
          rx="3"
          fill={`url(#${uid}-saya)`}
          stroke={`url(#${uid}-saya-trim)`}
          strokeWidth="1.8"
        />
        {/* Recessed ornamental frame & dual lavender rails */}
        <rect
          x="494"
          y="85"
          width="290"
          height="46"
          rx="2"
          fill="none"
          stroke="#7C3AED"
          strokeWidth="1.15"
          strokeOpacity="0.85"
        />
        <line x1="496" y1="108" x2="782" y2="108" stroke="#A78BFA" strokeWidth="1" strokeOpacity="0.45" />
        {/* Four-diamond motif integrated along the rectangular sheath */}
        {[540, 606, 672, 738].map((cx) => (
          <g key={cx}>
            <polygon
              points={`${cx},87 ${cx + 21},108 ${cx},129 ${cx - 21},108`}
              fill={`url(#${uid}-saya-diamond)`}
              stroke="#C4B5FD"
              strokeWidth="1.35"
            />
            <polygon
              points={`${cx},95 ${cx + 12},108 ${cx},121 ${cx - 12},108`}
              fill="none"
              stroke="#EDE9FE"
              strokeWidth="0.95"
              strokeOpacity="0.75"
            />
          </g>
        ))}
        {/* Ornamental collar at mouth & squared end-cap */}
        <rect
          x="478"
          y="75"
          width="17"
          height="66"
          rx="2"
          fill="#4C1D95"
          stroke="#DDD6FE"
          strokeWidth="1.5"
        />
        <line x1="486" y1="79" x2="486" y2="137" stroke="#A78BFA" strokeWidth="1" />
        <rect
          x="782"
          y="78"
          width="14"
          height="60"
          rx="2"
          fill="#3B0764"
          stroke="#C4B5FD"
          strokeWidth="1.4"
        />
      </g>
    ),
    sword: (
      <g>
        <defs>
          <linearGradient id={`${uid}-blade`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4C1D95" />
            <stop offset="45%" stopColor="#6D28D9" />
            <stop offset="100%" stopColor="#3B0764" />
          </linearGradient>
          <linearGradient id={`${uid}-blade-edge`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="50%" stopColor="#EDE9FE" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
          <radialGradient id={`${uid}-diamond-glow`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#F5F3FF" />
            <stop offset="45%" stopColor="#DDD6FE" />
            <stop offset="82%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#7C3AED" />
          </radialGradient>
        </defs>
        {/* Long, wide rectangular purple blade body (not a tapered katana) */}
        <rect
          x="483"
          y="83"
          width="292"
          height="50"
          rx="2"
          fill={`url(#${uid}-blade)`}
          stroke={`url(#${uid}-blade-edge)`}
          strokeWidth="1.6"
        />
        {/* Upper and lower metallic purple highlight bevels */}
        <line x1="486" y1="87" x2="771" y2="87" stroke="#DDD6FE" strokeWidth="1.2" strokeOpacity="0.85" />
        <line x1="486" y1="129" x2="771" y2="129" stroke="#C4B5FD" strokeWidth="1.4" strokeOpacity="0.9" />
        <line x1="494" y1="108" x2="768" y2="108" stroke="#A78BFA" strokeWidth="0.9" strokeOpacity="0.55" />
        {/* Intricate ornamental scroll/collar detailing near the guard & base */}
        <path
          d="M 484 89 L 504 89 L 512 96 L 512 120 L 504 127 L 484 127 Z"
          fill="#2E1065"
          stroke="#C4B5FD"
          strokeWidth="1.15"
        />
        <polygon points="496,100 503,108 496,116 489,108" fill="#C4B5FD" fillOpacity="0.85" />
        {/* Squared ornamental end bracket */}
        <path
          d="M 762 84 L 775 84 L 775 132 L 762 132 L 767 123 L 767 93 Z"
          fill="#5B21B6"
          stroke="#EDE9FE"
          strokeWidth="1.1"
        />
        {/* Four prominent horizontal diamond-shaped openings with luminous lavender inner surfaces */}
        {[542, 604, 666, 728].map((cx) => (
          <g key={cx}>
            {/* Dark recessed bevel frame */}
            <polygon
              points={`${cx},90 ${cx + 21},108 ${cx},126 ${cx - 21},108`}
              fill="#1E0B3B"
              stroke="#EDE9FE"
              strokeWidth="1.5"
            />
            {/* Luminous lavender & pale-purple inner diamond surface */}
            <polygon
              points={`${cx},94 ${cx + 16},108 ${cx},122 ${cx - 16},108`}
              fill={`url(#${uid}-diamond-glow)`}
              stroke="#C4B5FD"
              strokeWidth="1"
            />
            {/* Subtle inner specular facet lines */}
            <line x1={cx} y1="95" x2={cx} y2="121" stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.55" />
            <line x1={cx - 14} y1="108" x2={cx + 14} y2="108" stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.55" />
          </g>
        ))}
        {/* Intricate ornamental guard (tsuba) flanking the wide rectangular blade */}
        <path
          d="M 460 72 L 478 77 L 481 94 L 481 122 L 478 139 L 460 144 L 454 125 L 454 91 Z"
          fill="#1E0B3B"
          stroke="#DDD6FE"
          strokeWidth="1.6"
        />
        <polygon
          points="467,85 475,108 467,131 459,108"
          fill="#7C3AED"
          stroke="#EDE9FE"
          strokeWidth="1.1"
        />
        <circle cx="467" cy="108" r="4" fill="#EDE9FE" />
        {/* Distinctive dark handle extending from the hilt end with metallic purple accents */}
        <rect
          x="344"
          y="100"
          width="111"
          height="16"
          rx="2.5"
          fill="#090710"
          stroke="#8B5CF6"
          strokeWidth="1.3"
        />
        {[360, 382, 404, 426, 446].map((x) => (
          <rect
            key={x}
            x={x}
            y="99"
            width="4.5"
            height="18"
            rx="1"
            fill="#A78BFA"
            fillOpacity="0.82"
          />
        ))}
        {/* Ornamental dark-purple pommel cap */}
        <polygon
          points="330,108 338,98 346,98 346,118 338,118"
          fill="#2E1065"
          stroke="#DDD6FE"
          strokeWidth="1.3"
        />
      </g>
    ),
  };
}

function AgroVisionArtwork({ uid }) {
  return {
    sheath: (
      <g>
        <defs>
          <linearGradient id={`${uid}-saya`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="55%" stopColor="#F3E8FF" />
            <stop offset="100%" stopColor="#E9D5FF" />
          </linearGradient>
        </defs>
        {/* Straight sleek pale-pearl/lavender cylindrical sheath */}
        <rect
          x="480"
          y="97"
          width="316"
          height="22"
          rx="3"
          fill={`url(#${uid}-saya)`}
          stroke="#64748B"
          strokeWidth="1.4"
        />
        {/* Subtle longitudinal sheen & blush highlight */}
        <line x1="494" y1="103" x2="782" y2="103" stroke="#FFFFFF" strokeWidth="1.3" strokeOpacity="0.85" />
        <line x1="494" y1="114" x2="782" y2="114" stroke="#D8B4FE" strokeWidth="1.2" strokeOpacity="0.65" />
        {/* Rose-pink mouth collar (koiguchi) & tip cap (kojiri) */}
        <rect
          x="478"
          y="95"
          width="14"
          height="26"
          rx="2.5"
          fill="#EC4899"
          stroke="#831843"
          strokeWidth="1.2"
        />
        <rect
          x="782"
          y="96"
          width="14"
          height="24"
          rx="2.5"
          fill="#F472B6"
          stroke="#831843"
          strokeWidth="1.2"
        />
      </g>
    ),
    sword: (
      <g>
        <defs>
          <linearGradient id={`${uid}-whip-edge`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="45%" stopColor="#FBCFE8" />
            <stop offset="75%" stopColor="#F9A8D4" />
            <stop offset="100%" stopColor="#FDF2F8" />
          </linearGradient>
          <linearGradient id={`${uid}-clover-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id={`${uid}-clover-pink`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9A8D4" />
            <stop offset="55%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#BE185D" />
          </linearGradient>
          <clipPath id={`${uid}-handle-clip`}>
            <rect x="342" y="100" width="112" height="16" rx="3.5" />
          </clipPath>
        </defs>
        {/* Subtle rose-pink swirling wind & petal accents behind whip blade */}
        <path
          d="M 526 78 C 605 48, 725 60, 770 108 C 786 126, 754 152, 694 148"
          fill="none"
          stroke="#F472B6"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.34"
        />
        <path
          d="M 538 152 C 578 194, 698 202, 768 182"
          fill="none"
          stroke="#FBCFE8"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.38"
        />
        {/* Flexible whip-like ribbon blade: rose-pink cutting edge & dark obsidian spine */}
        {/* Outer rose-pink ribbon edge */}
        <path
          d="M 483 103
             C 518 118, 558 118, 606 86
             C 662 48, 756 60, 770 104
             C 780 134, 726 146, 650 130
             C 582 116, 520 128, 540 160
             C 562 194, 692 204, 780 174
             C 766 192, 698 204, 622 196
             C 554 188, 514 166, 524 136
             C 534 108, 602 108, 666 121
             C 726 133, 764 122, 756 104
             C 744 74, 662 64, 610 98
             C 562 130, 516 128, 483 114 Z"
          fill={`url(#${uid}-whip-edge)`}
          stroke="#18181B"
          strokeWidth="1.35"
        />
        {/* Dark charcoal-black spine along the inner curve of the whip blade */}
        <path
          d="M 483 103
             C 518 118, 558 118, 606 86
             C 662 48, 756 60, 770 104
             C 780 134, 726 146, 650 130
             C 582 116, 520 128, 540 160
             C 562 194, 692 204, 780 174
             C 694 196, 574 186, 550 156
             C 530 130, 588 122, 654 135
             C 728 150, 772 136, 763 104
             C 750 66, 664 55, 608 92
             C 560 124, 517 122, 483 108 Z"
          fill="#18181B"
        />
        {/* Subtle engraved white characters near the gold collar */}
        <g stroke="#F8FAFC" strokeWidth="1" strokeLinecap="round" opacity="0.82">
          <line x1="494" y1="108" x2="500" y2="111" />
          <line x1="504" y1="110" x2="510" y2="113" />
          <line x1="515" y1="112" x2="521" y2="114" />
        </g>
        {/* Tiny falling cherry-blossom petals */}
        <ellipse cx="642" cy="64" rx="4" ry="2" transform="rotate(-24 642 64)" fill="#F9A8D4" fillOpacity="0.85" />
        <ellipse cx="708" cy="158" rx="3.5" ry="1.8" transform="rotate(18 708 158)" fill="#FBCFE8" fillOpacity="0.85" />
        {/* Gold habaki collar */}
        <rect x="474" y="100" width="9" height="16" rx="1.5" fill={`url(#${uid}-clover-gold)`} stroke="#18181B" strokeWidth="1.1" />
        {/* Iconic four-heart pink clover guard outlined in warm gold */}
        <g>
          {/* Upper, lower, left, right heart-clover lobes */}
          <path
            d="M 465 108
               C 454 90, 458 76, 467 82
               C 476 76, 480 90, 468 108
               C 480 126, 476 140, 467 134
               C 458 140, 454 126, 465 108 Z"
            fill={`url(#${uid}-clover-gold)`}
            stroke="#18181B"
            strokeWidth="1.4"
          />
          <path
            d="M 465 108
               C 457 93, 460 82, 467 86
               C 474 82, 477 93, 468 108
               C 477 123, 474 134, 467 130
               C 460 134, 457 123, 465 108 Z"
            fill={`url(#${uid}-clover-pink)`}
            stroke="#FDE68A"
            strokeWidth="1"
          />
          <ellipse cx="458" cy="108" rx="7" ry="6" fill={`url(#${uid}-clover-pink)`} stroke="#FBBF24" strokeWidth="1.5" />
          <ellipse cx="475" cy="108" rx="7" ry="6" fill={`url(#${uid}-clover-pink)`} stroke="#FBBF24" strokeWidth="1.5" />
          <circle cx="466.5" cy="108" r="4" fill="#FDE68A" stroke="#831843" strokeWidth="1" />
        </g>
        {/* Mint-teal wrapped handle with rose-pink heart/diamond under-lacquer */}
        <rect
          x="342"
          y="100"
          width="112"
          height="16"
          rx="3.5"
          fill="#FB7185"
          stroke="#18181B"
          strokeWidth="1.25"
        />
        <g clipPath={`url(#${uid}-handle-clip)`}>
          {[344, 360, 376, 392, 408, 424, 440].map((x) => (
            <g key={x}>
              {/* Teal criss-cross cord wrap leaving pink heart/diamond centers */}
              <polygon
                points={`${x},99 ${x + 8},99 ${x + 15},117 ${x + 7},117`}
                fill="#4D8B86"
                stroke="#18181B"
                strokeWidth="0.7"
              />
              <polygon
                points={`${x + 7},99 ${x + 15},99 ${x + 8},117 ${x},117`}
                fill="#5EEAD4"
                fillOpacity="0.88"
                stroke="#18181B"
                strokeWidth="0.7"
              />
            </g>
          ))}
        </g>
        {/* Rose-pink pommel end cap (kashira) */}
        <path
          d="M 331 108 L 337 100 L 343 100 L 343 116 L 337 116 Z"
          fill="#EC4899"
          stroke="#18181B"
          strokeWidth="1.2"
        />
      </g>
    ),
  };
}

const ARTWORK_BUILDERS = {
  'erflow-ice': ErflowArtwork,
  'datapulse-amethyst': DataPulseArtwork,
  'agrovision-gold': AgroVisionArtwork,
};

const THEME_MOTION = {
  'datapulse-amethyst': {
    drawDistance: -318,
    recoilDistance: 14,
    settleRotateDeg: 0,
    gleamY: 80,
    gleamHeight: 56,
  },
  'agrovision-gold': {
    drawDistance: -318,
    recoilDistance: 14,
    settleRotateDeg: 0,
    serpentineWave: true,
    gleamY: 60,
    gleamHeight: 142,
  },
};

function ZanpakutoArtwork({
  swordTheme,
  direction = 'rtl',
  isUnsheathed = false,
  isSettled = false,
  reducedMotion = false,
  unsheatheDurationSec = 0.95,
}) {
  const reactId = useId();

  if (swordTheme === 'trustgraph-obsidian') {
    return (
      <TrustGraphStage
        isUnsheathed={isUnsheathed}
        isSettled={isSettled}
        reducedMotion={reducedMotion}
        unsheatheDurationSec={unsheatheDurationSec}
      />
    );
  }

  if (swordTheme === 'vogue-azure') {
    return (
      <VogueVistaStage
        isUnsheathed={isUnsheathed}
        isSettled={isSettled}
        reducedMotion={reducedMotion}
        unsheatheDurationSec={unsheatheDurationSec}
      />
    );
  }

  const uid = `zpk-${swordTheme}-${reactId.replace(/[:]/g, '')}`;
  const builder = ARTWORK_BUILDERS[swordTheme] || ErflowArtwork;
  const { sheath, sword } = builder({ uid });
  const isMirrored = direction === 'ltr';
  const motionCfg = THEME_MOTION[swordTheme] || {
    drawDistance: SWORD_DRAW_DISTANCE,
    recoilDistance: SHEATH_RECOIL_DISTANCE,
    settleRotateDeg: -1.6,
    serpentineWave: false,
    gleamY: 84,
    gleamHeight: 48,
  };

  const swordTransition = reducedMotion
    ? { duration: 0 }
    : motionCfg.serpentineWave
      ? {
          x: { duration: unsheatheDurationSec, ease: [0.22, 1, 0.36, 1] },
          y: { duration: unsheatheDurationSec, ease: 'easeInOut' },
          rotate: { duration: unsheatheDurationSec, ease: 'easeInOut' },
        }
      : {
          x: { duration: unsheatheDurationSec, ease: [0.22, 1, 0.36, 1] },
          rotate: {
            duration: unsheatheDurationSec * 0.65,
            delay: unsheatheDurationSec * 0.4,
            ease: [0.22, 1, 0.36, 1],
          },
        };

  const swordAnimate =
    !reducedMotion && motionCfg.serpentineWave && isUnsheathed
      ? {
          x: motionCfg.drawDistance,
          y: [0, 9, -9, 7, -5, 0],
          rotate: [0, -2.2, 2.2, -1.6, 1.0, motionCfg.settleRotateDeg],
        }
      : {
          x: isUnsheathed ? motionCfg.drawDistance : 0,
          y: 0,
          rotate: isUnsheathed ? motionCfg.settleRotateDeg : 0,
        };

  const sheathTransition = reducedMotion
    ? { duration: 0 }
    : { duration: unsheatheDurationSec * 0.85, ease: [0.22, 1, 0.36, 1] };

  return (
    <svg
      className="zanpakuto-svg"
      viewBox="0 0 820 220"
      role="img"
      aria-hidden="true"
    >
      <defs>
        {/* Clips everything right of the sheath mouth (x > 481) so blade visibly slides out of the sheath */}
        <clipPath id={`${uid}-emerge-clip`}>
          <rect x="-30" y="-30" width="511" height="280" />
        </clipPath>
        <linearGradient id={`${uid}-gleam`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g transform={isMirrored ? 'translate(820, 0) scale(-1, 1)' : undefined}>
        {/* Sheath (always visible once smokescreen dissipates) */}
        <motion.g
          className="zanpakuto-sheath-group"
          initial={false}
          animate={{ x: isUnsheathed ? motionCfg.recoilDistance : 0 }}
          transition={sheathTransition}
        >
          {sheath}
        </motion.g>

        {/* Sword assembly clipped at sheath mouth so blade emerges progressively */}
        <g clipPath={`url(#${uid}-emerge-clip)`}>
          <motion.g
            className="zanpakuto-sword-group"
            style={{ transformOrigin: '260px 108px' }}
            initial={false}
            animate={swordAnimate}
            transition={swordTransition}
          >
            {sword}

            {/* Controlled specular gleam sweep upon blade emergence */}
            {!reducedMotion && isSettled && (
              <motion.rect
                x="485"
                y={motionCfg.gleamY}
                width="90"
                height={motionCfg.gleamHeight}
                fill={`url(#${uid}-gleam)`}
                initial={{ x: 0, opacity: 0 }}
                animate={{ x: 280, opacity: [0, 0.72, 0] }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
              />
            )}
          </motion.g>
        </g>
      </g>
    </svg>
  );
}

export default memo(ZanpakutoArtwork);
