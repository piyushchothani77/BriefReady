/**
 * Approved BriefReady brand logo extracted from the CodePulse48 presentation:
 * - Rounded square icon with blue -> indigo-violet gradient
 * - Bold white "B" letterform
 * - 4-point white AI sparkle in upper-right
 * - Circular cyan/teal check badge in lower-right
 * - Wordmark: "Brief" (deep navy) + "Ready" (royal blue)
 */
export function BriefReadyIcon({ size = 36, className = '' }) {
  const gradId = `br-grad-${size}`;
  const checkGradId = `br-check-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D63ED" />
          <stop offset="55%" stopColor="#3B5BF5" />
          <stop offset="100%" stopColor="#6342F5" />
        </linearGradient>
        <linearGradient id={checkGradId} x1="36" y1="36" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>

      {/* Main rounded app badge */}
      <rect x="2" y="2" width="58" height="58" rx="15" fill={`url(#${gradId})`} />

      {/* Subtle inner highlight */}
      <rect
        x="3"
        y="3"
        width="56"
        height="56"
        rx="14"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1"
      />

      {/* Crisp white "B" glyph */}
      <text
        x="27"
        y="43"
        fill="#FFFFFF"
        fontFamily="Plus Jakarta Sans, Inter, Arial, sans-serif"
        fontSize="36"
        fontWeight="800"
        textAnchor="middle"
      >
        B
      </text>

      {/* 4-point sparkle star (upper right) */}
      <path
        d="M46.5 10.5L48 15.2L52.7 16.7L48 18.2L46.5 22.9L45 18.2L40.3 16.7L45 15.2L46.5 10.5Z"
        fill="#E0F2FE"
      />

      {/* Lower-right circular check badge */}
      <circle
        cx="49"
        cy="49"
        r="12"
        fill={`url(#${checkGradId})`}
        stroke="#FFFFFF"
        strokeWidth="3"
      />
      <path
        d="M44 49.2L47.3 52.5L54.2 45.6"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function BrandLogo({ size = 36, showSubtitle = false, uppercase = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <BriefReadyIcon size={size} className="shrink-0 drop-shadow-sm" />
      <div className="leading-none">
        <span
          className={`font-display font-extrabold tracking-tight block ${
            uppercase ? 'uppercase tracking-[-0.02em]' : ''
          }`}
          style={{ fontSize: size >= 44 ? '22px' : size >= 34 ? '18px' : '16px' }}
        >
          <span className="text-[#0F1D40]">Brief</span>
          <span className="text-[#2563EB]">Ready</span>
        </span>
        {showSubtitle && (
          <span className="text-[11px] font-medium text-slate-500 block mt-0.5">
            Clarity before code
          </span>
        )}
      </div>
    </div>
  );
}
