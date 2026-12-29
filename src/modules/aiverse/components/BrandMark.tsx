interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-7 h-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#0B1426" stroke="rgba(34,211,238,0.28)" strokeWidth="1" />
      <path
        d="M8.5 22.5L16 8.5L23.5 22.5"
        stroke="#3B82F6"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.2 19.5L16 12.5L19.8 19.5"
        stroke="#22D3EE"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="11.5" y1="22.5" x2="20.5" y2="22.5" stroke="#F8FAFC" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
