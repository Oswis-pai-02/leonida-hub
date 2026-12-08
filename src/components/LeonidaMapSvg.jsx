export default function LeonidaMapSvg({ compact = false }) {
  return (
    <svg
      viewBox="0 0 1000 720"
      className="h-full w-full select-none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mapa satelital estilizado del Estado de Leonida"
    >
      <defs>
        {/* Deep ocean backdrop */}
        <radialGradient id="oceanGlow" cx="55%" cy="48%" r="65%">
          <stop offset="0%" stopColor="#13102b" />
          <stop offset="55%" stopColor="#0b0a18" />
          <stop offset="100%" stopColor="#06050e" />
        </radialGradient>

        {/* Mainland dark satellite terrain */}
        <linearGradient id="landFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1b1636" />
          <stop offset="48%" stopColor="#15122b" />
          <stop offset="100%" stopColor="#1f1433" />
        </linearGradient>

        {/* Vice City neon glow */}
        <radialGradient id="viceGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff2a85" stopOpacity="0.4" />
          <stop offset="65%" stopColor="#ff7b00" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ff2a85" stopOpacity="0" />
        </radialGradient>

        {/* Grassrivers swamp glow */}
        <radialGradient id="swampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
        </radialGradient>

        {/* Mount Kalaga ridge glow */}
        <radialGradient id="kalagaGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
        </radialGradient>

        {/* Subtle topo grid pattern */}
        <pattern id="radarGrid" width="50" height="50" patternUnits="userSpaceOnUse">
          <path
            d="M 50 0 L 0 0 0 50"
            fill="none"
            stroke="#00f0ff"
            strokeOpacity="0.065"
            strokeWidth="1"
          />
        </pattern>

        {/* Glow filter for neon coast */}
        <filter id="neonCoast" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ocean Background */}
      <rect width="1000" height="720" fill="url(#oceanGlow)" />
      <rect width="1000" height="720" fill="url(#radarGrid)" />

      {/* Sonar rings */}
      <g fill="none" stroke="#00f0ff" strokeOpacity="0.08" strokeDasharray="4 6">
        <circle cx="520" cy="360" r="190" />
        <circle cx="520" cy="360" r="340" />
      </g>

      {/* Regional ambient glows */}
      <circle cx="785" cy="390" r="145" fill="url(#viceGlow)" />
      <circle cx="485" cy="435" r="150" fill="url(#swampGlow)" />
      <circle cx="340" cy="115" r="135" fill="url(#kalagaGlow)" />

      {/* Leonida Mainland Peninsula */}
      <path
        d="M 185 88
           C 255 48, 410 42, 540 62
           C 625 76, 675 135, 718 205
           C 758 270, 795 322, 818 378
           C 835 420, 822 478, 796 518
           C 775 550, 740 572, 705 568
           C 668 564, 632 544, 590 546
           C 535 549, 482 565, 428 548
           C 385 534, 345 500, 315 462
           C 285 425, 228 418, 198 386
           C 168 354, 174 302, 206 276
           C 230 256, 208 212, 182 175
           C 162 146, 155 106, 185 88 Z"
        fill="url(#landFill)"
        stroke="#00f0ff"
        strokeOpacity="0.52"
        strokeWidth="2.2"
        filter="url(#neonCoast)"
      />

      {/* Vice Beach Barrier Island (East Coast) */}
      <path
        d="M 836 332
           C 852 346, 862 396, 855 446
           C 849 485, 834 504, 822 496
           C 813 489, 828 442, 830 398
           C 832 365, 824 342, 836 332 Z"
        fill="#24163f"
        stroke="#ff2a85"
        strokeOpacity="0.85"
        strokeWidth="2"
        filter="url(#neonCoast)"
      />

      {/* Central Lake Leonida (near Ambrosia) */}
      <path
        d="M 488 212
           C 526 196, 566 214, 574 252
           C 581 286, 548 314, 508 308
           C 468 302, 456 266, 466 238
           C 471 224, 478 216, 488 212 Z"
        fill="#0a0c1d"
        stroke="#00f0ff"
        strokeOpacity="0.38"
        strokeWidth="1.5"
      />

      {/* Mount Kalaga Topographic Contours (North) */}
      <g fill="none" stroke="#a855f7" strokeOpacity="0.32" strokeWidth="1.2">
        <ellipse cx="340" cy="112" rx="92" ry="34" />
        <ellipse cx="340" cy="110" rx="60" ry="22" />
        <ellipse cx="340" cy="108" rx="28" ry="10" />
      </g>

      {/* Grassrivers Marsh Channels */}
      <g fill="none" stroke="#00f0ff" strokeOpacity="0.22" strokeWidth="1.5" strokeLinecap="round">
        <path d="M 420 432 Q 465 415 510 438 T 602 448" />
        <path d="M 442 465 Q 495 452 548 476 T 630 472" />
        <path d="M 465 398 Q 515 390 562 410" />
      </g>

      {/* Leonida Keys Archipelago (South) */}
      <g
        fill="#1e1538"
        stroke="#ff7b00"
        strokeOpacity="0.78"
        strokeWidth="1.8"
        filter="url(#neonCoast)"
      >
        <path d="M 730 582 Q 748 580 755 592 Q 740 603 724 596 Z" />
        <path d="M 678 602 Q 704 596 716 610 Q 696 623 674 615 Z" />
        <path d="M 612 612 Q 644 606 660 620 Q 635 634 608 625 Z" />
        <path d="M 548 618 Q 576 612 590 626 Q 566 639 544 630 Z" />
        <path d="M 492 628 Q 514 624 525 636 Q 505 646 488 638 Z" />
      </g>

      {/* Overseas Highway & Major Interstates */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Keys Bridge Highway */}
        <path
          d="M 776 492 C 765 545, 745 588, 695 612 C 635 628, 565 626, 506 635"
          stroke="#ff7b00"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        {/* East-West Cross-Leonida Expressway */}
        <path
          d="M 235 330 C 340 318, 445 352, 570 355 C 665 357, 738 380, 822 396"
          stroke="#ff2a85"
          strokeOpacity="0.45"
          strokeWidth="2"
        />
        {/* North-South Spine */}
        <path
          d="M 342 115 C 395 168, 475 198, 565 225 C 655 252, 745 310, 790 392"
          stroke="#00f0ff"
          strokeOpacity="0.42"
          strokeWidth="2"
        />
        {/* West Coast Port Highway */}
        <path
          d="M 342 115 C 290 190, 245 255, 235 330 C 245 395, 335 462, 485 450"
          stroke="#00f0ff"
          strokeOpacity="0.32"
          strokeWidth="1.6"
        />
      </g>

      {/* Region Labels */}
      {!compact ? (
        <g
          fontFamily="Chakra Petch, sans-serif"
          fontWeight="700"
          letterSpacing="3"
          textAnchor="middle"
        >
          {/* Mount Kalaga */}
          <text x="340" y="96" fill="#d8b4fe" fontSize="13" opacity="0.92">
            MOUNT KALAGA
          </text>
          <text x="340" y="112" fill="#94a3b8" fontSize="9" letterSpacing="1.5">
            MK-06 · CUMBRES NORTE
          </text>

          {/* Ambrosia */}
          <text x="582" y="218" fill="#fdba74" fontSize="13" opacity="0.92">
            AMBROSIA
          </text>
          <text x="582" y="234" fill="#94a3b8" fontSize="9" letterSpacing="1.5">
            AM-05 · ZONA FABRIL
          </text>

          {/* Port Gellhorn */}
          <text x="236" y="346" fill="#7dd3fc" fontSize="13" opacity="0.92">
            PORT GELLHORN
          </text>
          <text x="236" y="362" fill="#94a3b8" fontSize="9" letterSpacing="1.5">
            PG-04 · COSTA OESTE
          </text>

          {/* Grassrivers */}
          <text x="488" y="438" fill="#5eead4" fontSize="13" opacity="0.92">
            GRASSRIVERS
          </text>
          <text x="488" y="454" fill="#94a3b8" fontSize="9" letterSpacing="1.5">
            GR-03 · PANTANOS
          </text>

          {/* Vice City */}
          <text x="772" y="378" fill="#ff75b2" fontSize="15" opacity="0.98">
            VICE CITY
          </text>
          <text x="772" y="394" fill="#e2e8f0" fontSize="9" letterSpacing="1.5">
            VC-01 · METRÓPOLI NEÓN
          </text>

          {/* Leonida Keys */}
          <text x="630" y="662" fill="#ffb066" fontSize="13" opacity="0.95">
            LEONIDA KEYS
          </text>
          <text x="630" y="678" fill="#94a3b8" fontSize="9" letterSpacing="1.5">
            LK-02 · ARCHIPIÉLAGO SUR
          </text>
        </g>
      ) : (
        <g
          fontFamily="Chakra Petch, sans-serif"
          fontWeight="700"
          letterSpacing="2"
          textAnchor="middle"
          fontSize="14"
        >
          <text x="340" y="102" fill="#d8b4fe" opacity="0.88">
            MOUNT KALAGA
          </text>
          <text x="582" y="224" fill="#fdba74" opacity="0.88">
            AMBROSIA
          </text>
          <text x="236" y="348" fill="#7dd3fc" opacity="0.88">
            PORT GELLHORN
          </text>
          <text x="488" y="440" fill="#5eead4" opacity="0.88">
            GRASSRIVERS
          </text>
          <text x="772" y="384" fill="#ff75b2" opacity="0.96">
            VICE CITY
          </text>
          <text x="630" y="665" fill="#ffb066" opacity="0.92">
            LEONIDA KEYS
          </text>
        </g>
      )}
    </svg>
  );
}
