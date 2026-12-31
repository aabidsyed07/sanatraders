interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export function Logo({ variant = 'light', size = 'md' }: LogoProps) {
  const isLight = variant === 'light';
  const iconSize = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="8"
          fill={isLight ? '#1D252F' : '#0F1419'}
          stroke={isLight ? 'rgba(245,158,11,0.35)' : 'rgba(245,158,11,0.4)'}
          strokeWidth="2"
        />
        {/* Stylized corrugated roofing ribs */}
        <path d="M11 39L22 20H30L19 39H11Z" fill="#F59E0B" />
        <path d="M24 39L35 20H43L32 39H24Z" fill="#F1F5F9" />
        <path d="M37 39L48 20H54L43 39H37Z" fill="#94A3B8" />
        <rect x="11" y="43" width="43" height="4" rx="1" fill="#F59E0B" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display ${titleSize} font-extrabold tracking-wide uppercase ${
            isLight ? 'text-white' : 'text-[#0F1419]'
          }`}
        >
          Sana Steel
        </span>
        <span
          className={`text-[10px] font-semibold tracking-[0.26em] uppercase mt-0.5 ${
            isLight ? 'text-amber-400' : 'text-amber-600'
          }`}
        >
          Traders
        </span>
      </span>
    </span>
  );
}
