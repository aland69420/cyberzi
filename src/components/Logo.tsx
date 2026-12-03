export function CyberziLogo({
  size = 36,
  showWordmark = true,
  className = '',
}: {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="cyberziShieldGrad" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#35D6F2" />
            <stop offset="100%" stopColor="#8965FF" />
          </linearGradient>
        </defs>
        <path
          d="M32 6L54 15.5V31.5C54 44.3 44.5 54.6 32 58C19.5 54.6 10 44.3 10 31.5V15.5L32 6Z"
          className="fill-[#0B132B] dark:fill-[#111B35]"
          stroke="url(#cyberziShieldGrad)"
          strokeWidth="3.2"
        />
        <path
          d="M40.5 24C38.4 21.9 35.4 20.6 32 20.6C25.7 20.6 20.6 25.7 20.6 32C20.6 38.3 25.7 43.4 32 43.4C35.4 43.4 38.4 42.1 40.5 40"
          stroke="#35D6F2"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path d="M32 32H44" stroke="#8965FF" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="41.5" cy="24" r="2.6" fill="#8965FF" />
        <circle cx="41.5" cy="40" r="2.6" fill="#35D6F2" />
        <circle cx="32" cy="32" r="2.6" fill="#F4F6FC" />
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-[#0B132B] dark:text-[#F4F6FC]">
            CYBER<span className="text-[#0891B2] dark:text-[#35D6F2]">ZI</span>
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#475569] dark:text-[#A8B2C7]">
            DEFENSE LABS
          </span>
        </span>
      )}
    </span>
  );
}
