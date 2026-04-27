"use client";

interface GaugeMeterProps {
  value: number; // 0-100
  label?: string;
}

export function GaugeMeter({ value, label }: GaugeMeterProps) {
  // Clamp value between 0 and 100
  const clampedValue = Math.max(0, Math.min(100, value));
  
  // Convert value to angle (-135 to 135 degrees, total 270 degrees)
  const angle = -135 + (clampedValue / 100) * 270;
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[120px] h-[70px] overflow-hidden">
        {/* Background arc */}
        <svg viewBox="0 0 120 70" className="w-full h-full">
          {/* Colored sections */}
          <path
            d="M 15 60 A 45 45 0 0 1 60 15"
            fill="none"
            stroke="#ff4444"
            strokeWidth="12"
            strokeLinecap="butt"
          />
          <path
            d="M 60 15 A 45 45 0 0 1 85 25"
            fill="none"
            stroke="#ffaa00"
            strokeWidth="12"
            strokeLinecap="butt"
          />
          <path
            d="M 85 25 A 45 45 0 0 1 105 60"
            fill="none"
            stroke="#44aa44"
            strokeWidth="12"
            strokeLinecap="butt"
          />
          
          {/* Scale marks */}
          <text x="8" y="58" fontSize="8" fill="#666">100</text>
          <text x="28" y="28" fontSize="8" fill="#666">80</text>
          <text x="55" y="14" fontSize="8" fill="#666">60</text>
          <text x="82" y="20" fontSize="8" fill="#666">40</text>
          <text x="100" y="45" fontSize="8" fill="#666">20</text>
          <text x="108" y="66" fontSize="8" fill="#666">0</text>
          
          {/* Needle */}
          <g transform={`rotate(${angle}, 60, 60)`}>
            <line
              x1="60"
              y1="60"
              x2="60"
              y2="22"
              stroke="#333"
              strokeWidth="2"
            />
            <circle cx="60" cy="60" r="4" fill="#333" />
          </g>
        </svg>
      </div>
      {label && <div className="text-xs text-[#666] mt-1">{label}</div>}
    </div>
  );
}
