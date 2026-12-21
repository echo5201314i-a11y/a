export function TitleLockupSvg({ isAurora }: { isAurora: boolean }) {
  const accent = isAurora ? '#10B981' : '#F97316';
  const accentSoft = isAurora ? '#38BDF8' : '#FBBF24';
  return (
    <svg
      viewBox="0 0 380 112"
      className="h-auto w-[min(340px,82vw)] drop-shadow-[0_4px_14px_rgba(2,6,23,0.55)]"
      role="img"
      aria-label="雪岭疾驰 Alpine Rush 3D"
    >
      {/* Alpine peak emblem mark */}
      <g transform="translate(8, 12)">
        <polygon
          points="0,78 36,10 62,56 76,34 102,78"
          fill="#0F172A"
          stroke={accent}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <polygon points="36,10 21,37 33,31 44,40 50,31" fill="#F8FAFC" />
        <polygon points="76,34 68,48 76,44 85,50" fill="#F8FAFC" />
        {/* Carving ski track swoop */}
        <path
          d="M 4 82 Q 46 62 98 84"
          fill="none"
          stroke={accentSoft}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </g>

      {/* Main Chinese title */}
      <text
        x="126"
        y="62"
        fill="#FFFFFF"
        stroke="rgba(2,6,23,0.72)"
        strokeWidth="5"
        paintOrder="stroke fill"
        fontSize="50"
        fontWeight="800"
        letterSpacing="4"
        fontFamily="'Plus Jakarta Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif"
      >
        雪岭疾驰
      </text>

      {/* Subtle English subtitle */}
      <text
        x="129"
        y="89"
        fill={isAurora ? '#BAE6FD' : '#FEF3C7'}
        stroke="rgba(2,6,23,0.68)"
        strokeWidth="3"
        paintOrder="stroke fill"
        fontSize="16"
        fontWeight="700"
        letterSpacing="3.4"
        fontFamily="'JetBrains Mono', monospace"
      >
        ALPINE RUSH 3D
      </text>
    </svg>
  );
}

export function CoinIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#B45309" stroke="#0F172A" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="7.5" fill="#FBBF24" />
      <path d="M12 7.2L15.2 12L12 16.8L8.8 12Z" fill="#FEF3C7" />
    </svg>
  );
}

export function BoneIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M6.5 8.2a2.7 2.7 0 0 1 2.2-2.6 2.6 2.6 0 0 1 2.8 1.5l1.1 0a2.6 2.6 0 0 1 4.9 1.1c0 .9-.4 1.6-1 2.1l.1.2c.7.5 1.1 1.3 1.1 2.2a2.6 2.6 0 0 1-4.8 1.3l-1.1 0a2.6 2.6 0 0 1-4.8-1.3c0-.9.4-1.7 1.1-2.2l-.1-.2c-.9-.4-1.5-1.2-1.5-2.1Z"
        fill="#FEF3C7"
        stroke="#78350F"
        strokeWidth="1.6"
        strokeLinejoin="round"
        transform="rotate(-35 12 12)"
      />
    </svg>
  );
}

export function JumpIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 4L5 12h4.2v6h5.6v-6H19L12 4Z"
        fill="currentColor"
        stroke="rgba(2,6,23,0.45)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="6" y="19.5" width="12" height="2" rx="1" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

export function BoostIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M13.5 2L5 13h6l-1.5 9L19 10.5h-6L13.5 2Z"
        fill="currentColor"
        stroke="rgba(2,6,23,0.45)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
