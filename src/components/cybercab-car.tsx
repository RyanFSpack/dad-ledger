type CybercabCarProps = {
  doorsOpen?: boolean;
  className?: string;
  title?: string;
};

export function CybercabCar({
  doorsOpen = false,
  className = "",
  title = "Illustrated gold two-door Cybercab",
}: CybercabCarProps) {
  return (
    <svg
      className={`cf-car ${doorsOpen ? "is-doors-open" : ""} ${className}`.trim()}
      viewBox="0 0 240 96"
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <ellipse cx="120" cy="88" rx="86" ry="5" fill="rgba(11,19,43,0.2)" />
      <path
        d="M22 62c6-8 14-14 24-18 8-18 28-30 58-34 28-4 62-2 86 10 16 8 28 20 34 32 2 4 3 8 2 12H20c0-1 1-2 2-2z"
        fill="#D4AF37"
      />
      <path
        d="M58 28c18-12 46-16 78-12 20 3 38 10 50 20-22-6-50-8-76-6-20 2-38 6-52 12z"
        fill="#E8C85A"
      />
      <path
        d="M70 32c16-9 40-13 68-10 16 2 30 7 42 15-20-4-44-6-66-4-16 1-32 4-44 9z"
        fill="#15203a"
      />
      <path
        d="M78 36c14-7 34-10 56-8 14 1 26 5 36 11"
        fill="none"
        stroke="#8A6D1F"
        strokeWidth="1.1"
      />
      <g className="cf-door cf-door-front">
        <path
          d="M86 38c10 3 18 10 22 20 2 6 2 12 0 16H86c-3-10-3-22 0-36z"
          fill="#C4A02F"
          stroke="#8A6D1F"
          strokeWidth="1"
        />
        <circle cx="96" cy="52" r="1.6" fill="#FAF8F5" />
      </g>
      <g className="cf-door cf-door-rear">
        <path
          d="M114 38c12 2 24 8 30 18 3 6 4 12 2 18h-32c2-10 2-22 0-36z"
          fill="#C9A633"
          stroke="#8A6D1F"
          strokeWidth="1"
        />
        <circle cx="128" cy="52" r="1.6" fill="#FAF8F5" />
      </g>
      <circle cx="68" cy="74" r="13" fill="#111827" />
      <circle cx="68" cy="74" r="6.5" fill="#D4AF37" />
      <circle cx="172" cy="74" r="13" fill="#111827" />
      <circle cx="172" cy="74" r="6.5" fill="#D4AF37" />
      <path d="M30 58h18" stroke="#FAF8F5" strokeWidth="2.2" />
      <path d="M196 56h16" stroke="#0B132B" strokeWidth="2.2" />
    </svg>
  );
}
