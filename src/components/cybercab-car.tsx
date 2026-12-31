type CybercabCarProps = {
  doorsOpen?: boolean;
  compact?: boolean;
  className?: string;
  title?: string;
};

export function CybercabCar({
  doorsOpen = false,
  compact = false,
  className = "",
  title = "Illustrated champagne-gold Cybercab",
}: CybercabCarProps) {
  return (
    <svg
      className={`cf-car ${doorsOpen ? "is-doors-open" : ""} ${
        compact ? "is-compact" : ""
      } ${className}`.trim()}
      viewBox="0 0 320 180"
      aria-hidden="true"
      focusable="false"
    >
      <title>{title}</title>
      <ellipse cx="168" cy="160" rx="120" ry="7" fill="rgba(11,19,43,0.32)" />

      <g className="cf-wheel cf-wheel-far">
        <ellipse cx="104" cy="140" rx="20" ry="21" fill="#C6A45C" />
        <ellipse
          cx="104"
          cy="140"
          rx="20"
          ry="21"
          fill="none"
          stroke="#64748B"
          strokeWidth="3"
        />
      </g>

      <g className="cf-door cf-door-far">
        <path
          d="M148 54c28-10 56-2 70 18 2 16-2 34-10 46-22 6-46 4-66-8-2-18 0-40 6-56z"
          fill="#C9A453"
          stroke="#8A6D1F"
          strokeWidth="1"
        />
        <path
          d="M154 60c20-6 40 0 52 14 1 12-2 26-8 34-16 3-34 2-50-6 0-14 2-30 6-42z"
          fill="#13203A"
        />
      </g>

      <path
        d="M34 126c12-34 42-60 84-72 38-10 86-8 122 10 26 13 46 34 58 56 3 8 0 18-10 23-12 6-32 8-52 8H66c-18 0-30-9-32-25z"
        fill="#D4B56A"
      />
      <path
        d="M78 92c34-24 82-34 128-26 24 5 46 18 62 36-30-12-68-16-104-12-34 4-64 14-86 28 0-8 0-18 0-26z"
        fill="#E8CF94"
      />
      <path
        d="M250 120c16 4 28 12 34 20-14 6-34 8-50 6 4-9 8-18 16-26z"
        fill="#1B2433"
      />

      {compact ? null : (
        <g className="cf-interior">
          <ellipse cx="148" cy="108" rx="15" ry="10" fill="#2C3B55" />
          <ellipse cx="182" cy="106" rx="15" ry="10" fill="#2C3B55" />
          <rect x="160" y="94" width="16" height="10" rx="2" fill="#E8D48A" />
        </g>
      )}

      <path
        d="M88 78c36-28 92-36 142-18 26 16 42 36 46 52-38-18-86-22-130-14-24 4-42-4-58-20z"
        fill="#0E1830"
      />
      <path
        d="M112 86c32-18 76-22 116-10"
        fill="none"
        stroke="#B7C7DE"
        strokeWidth="1.6"
        opacity="0.38"
      />

      <path
        d="M198 116c32 4 60 14 80 24"
        fill="none"
        stroke="#F7F3E8"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M204 116c26 3 52 11 70 20"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      <g className="cf-wheel cf-wheel-near-rear">
        <ellipse cx="128" cy="148" rx="22" ry="23" fill="#CDB066" />
        <ellipse
          cx="128"
          cy="148"
          rx="22"
          ry="23"
          fill="none"
          stroke="#64748B"
          strokeWidth="3.2"
        />
      </g>
      <g className="cf-wheel cf-wheel-near-front">
        <ellipse cx="224" cy="150" rx="22" ry="23" fill="#CDB066" />
        <ellipse
          cx="224"
          cy="150"
          rx="22"
          ry="23"
          fill="none"
          stroke="#64748B"
          strokeWidth="3.2"
        />
      </g>

      <g className="cf-door cf-door-near">
        <path
          d="M118 60c40-12 82 0 106 26 4 20 0 42-12 58-34 10-74 8-106-8-6-22 0-52 12-76z"
          fill="#C4A04C"
          stroke="#8A6D1F"
          strokeWidth="1.15"
        />
        <path
          d="M128 68c30-8 60 2 80 20 2 14-1 30-8 40-26 6-54 5-78-6-2-16 1-36 6-54z"
          fill="#13203A"
        />
      </g>
    </svg>
  );
}
