import React from 'react';

export const ArchitecturalLouversBackground: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}>
      {/* Deep atmospheric base gradients */}
      <div className="absolute inset-0 bg-[#F6F0E9]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#04080A] via-[#081519]/70 to-[#0C1F24]/50" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(103,198,201,0.12),transparent_65%)]" />

      {/* SVG Parametric Architectural Louvers */}
      <svg
        className="absolute inset-0 w-full h-full object-cover opacity-90 mix-blend-screen"
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Subtle teal gradients for ribs */}
          <linearGradient id="finGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1B3A42" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#0B1B20" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#040A0C" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id="finGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#25505A" stopOpacity="0.85" />
            <stop offset="40%" stopColor="#122A30" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#050E11" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id="rimLight1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#611609" stopOpacity="0.7" />
            <stop offset="40%" stopColor="#611609" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ECE2D2" stopOpacity="0.05" />
          </linearGradient>

          <linearGradient id="rimLight2" x1="100%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8BE4E6" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#559194" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#122A30" stopOpacity="0.05" />
          </linearGradient>

          <linearGradient id="centralGlow" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#F6F0E9" stopOpacity="1" />
            <stop offset="60%" stopColor="#10252B" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#611609" stopOpacity="0.1" />
          </linearGradient>

          <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
            <stop offset="40%" stopColor="transparent" />
            <stop offset="100%" stopColor="#04080A" stopOpacity="0.85" />
          </radialGradient>
        </defs>

        {/* Central Architectural Structure (Oculus / Spine) */}
        <g opacity="0.65">
          <path d="M720 0 L720 900" stroke="#611609" strokeWidth="1" strokeOpacity="0.15" />
          <path d="M700 0 L705 900" stroke="#611609" strokeWidth="1" strokeOpacity="0.08" />
          <path d="M740 0 L735 900" stroke="#611609" strokeWidth="1" strokeOpacity="0.08" />
          <path d="M680 0 L690 900" stroke="#611609" strokeWidth="1" strokeOpacity="0.05" />
          <path d="M760 0 L750 900" stroke="#611609" strokeWidth="1" strokeOpacity="0.05" />
        </g>

        {/* Left Curved Louvers (Fins) */}
        {/* Fin L1 */}
        <path
          d="M 640 0 C 640 280, 520 480, 240 760 L 220 780 C 500 500, 620 280, 620 0 Z"
          fill="url(#finGrad1)"
        />
        <path
          d="M 640 0 C 640 280, 520 480, 240 760"
          stroke="url(#rimLight1)"
          strokeWidth="2.5"
        />

        {/* Fin L2 */}
        <path
          d="M 560 0 C 560 290, 430 490, 140 790 L 120 810 C 410 510, 540 290, 540 0 Z"
          fill="url(#finGrad1)"
        />
        <path
          d="M 560 0 C 560 290, 430 490, 140 790"
          stroke="url(#rimLight1)"
          strokeWidth="2.5"
        />

        {/* Fin L3 */}
        <path
          d="M 480 0 C 480 300, 340 510, 40 820 L 20 840 C 320 530, 460 300, 460 0 Z"
          fill="url(#finGrad1)"
        />
        <path
          d="M 480 0 C 480 300, 340 510, 40 820"
          stroke="url(#rimLight1)"
          strokeWidth="3"
        />

        {/* Fin L4 */}
        <path
          d="M 390 0 C 390 310, 250 530, -60 850 L -80 870 C 230 550, 370 310, 370 0 Z"
          fill="url(#finGrad1)"
        />
        <path
          d="M 390 0 C 390 310, 250 530, -60 850"
          stroke="url(#rimLight1)"
          strokeWidth="3"
        />

        {/* Fin L5 (Outer Left) */}
        <path
          d="M 280 0 C 280 320, 140 560, -180 890 L -200 900 C 120 570, 260 320, 260 0 Z"
          fill="url(#finGrad1)"
        />
        <path
          d="M 280 0 C 280 320, 140 560, -180 890"
          stroke="url(#rimLight1)"
          strokeWidth="3.5"
        />

        {/* Fin L6 (Far Outer Left) */}
        <path
          d="M 160 0 C 160 340, 20 590, -300 900 L -320 900 C -20 600, 140 340, 140 0 Z"
          fill="url(#finGrad1)"
        />
        <path
          d="M 160 0 C 160 340, 20 590, -300 900"
          stroke="url(#rimLight1)"
          strokeWidth="4"
        />

        {/* Right Curved Louvers (Fins) */}
        {/* Fin R1 */}
        <path
          d="M 800 0 C 800 280, 920 480, 1200 760 L 1220 780 C 940 500, 820 280, 820 0 Z"
          fill="url(#finGrad2)"
        />
        <path
          d="M 800 0 C 800 280, 920 480, 1200 760"
          stroke="url(#rimLight2)"
          strokeWidth="2.5"
        />

        {/* Fin R2 */}
        <path
          d="M 880 0 C 880 290, 1010 490, 1300 790 L 1320 810 C 1030 510, 900 290, 900 0 Z"
          fill="url(#finGrad2)"
        />
        <path
          d="M 880 0 C 880 290, 1010 490, 1300 790"
          stroke="url(#rimLight2)"
          strokeWidth="2.5"
        />

        {/* Fin R3 */}
        <path
          d="M 960 0 C 960 300, 1100 510, 1400 820 L 1420 840 C 1120 530, 980 300, 980 0 Z"
          fill="url(#finGrad2)"
        />
        <path
          d="M 960 0 C 960 300, 1100 510, 1400 820"
          stroke="url(#rimLight2)"
          strokeWidth="3"
        />

        {/* Fin R4 */}
        <path
          d="M 1050 0 C 1050 310, 1190 530, 1500 850 L 1520 870 C 1210 550, 1070 310, 1070 0 Z"
          fill="url(#finGrad2)"
        />
        <path
          d="M 1050 0 C 1050 310, 1190 530, 1500 850"
          stroke="url(#rimLight2)"
          strokeWidth="3"
        />

        {/* Fin R5 (Outer Right) */}
        <path
          d="M 1160 0 C 1160 320, 1300 560, 1620 890 L 1640 900 C 1320 570, 1180 320, 1180 0 Z"
          fill="url(#finGrad2)"
        />
        <path
          d="M 1160 0 C 1160 320, 1300 560, 1620 890"
          stroke="url(#rimLight2)"
          strokeWidth="3.5"
        />

        {/* Fin R6 (Far Outer Right) */}
        <path
          d="M 1280 0 C 1280 340, 1420 590, 1740 900 L 1760 900 C 1440 600, 1300 340, 1300 0 Z"
          fill="url(#finGrad2)"
        />
        <path
          d="M 1280 0 C 1280 340, 1420 590, 1740 900"
          stroke="url(#rimLight2)"
          strokeWidth="4"
        />

        {/* Translucent horizontal rib depth lines */}
        <ellipse cx="720" cy="950" rx="600" ry="240" stroke="#611609" strokeWidth="1" strokeOpacity="0.2" fill="none" />
        <ellipse cx="720" cy="980" rx="750" ry="290" stroke="#611609" strokeWidth="1.5" strokeOpacity="0.15" fill="none" />
        <ellipse cx="720" cy="1020" rx="900" ry="340" stroke="#ECE2D2" strokeWidth="2" strokeOpacity="0.2" fill="none" />

        {/* Vignette Overlay to darken the outer edges */}
        <rect width="1440" height="900" fill="url(#vignette)" />
      </svg>

      {/* Atmospheric lighting gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#F6F0E9] via-transparent to-transparent opacity-90" />
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-[#F6F0E9]/90 via-[#F6F0E9]/40 to-transparent pointer-events-none" />
    </div>
  );
};
