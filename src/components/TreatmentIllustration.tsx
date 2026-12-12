interface TreatmentIllustrationProps {
  slug: string;
  title: string;
  category: string;
}

export function TreatmentIllustration({
  slug,
  title,
  category,
}: TreatmentIllustrationProps) {
  const strokePrimary = '#142B3B';
  const strokeAccent = '#438C83';

  const renderArchitecturalDiagram = () => {
    switch (slug) {
      case 'dental-braces':
        return (
          <g>
            <path
              d="M28 58 C42 36, 98 36, 112 58"
              fill="none"
              stroke={strokePrimary}
              strokeWidth="1.25"
            />
            {[42, 60, 78, 96].map((x) => (
              <rect
                key={x}
                x={x - 5}
                y={41}
                width={10}
                height={10}
                rx={1}
                fill="#FFFFFF"
                stroke={strokeAccent}
                strokeWidth="1.25"
              />
            ))}
            <line
              x1="28"
              y1="46"
              x2="112"
              y2="46"
              stroke={strokeAccent}
              strokeWidth="1"
            />
          </g>
        );
      case 'crowns-and-bridges':
        return (
          <g>
            <path
              d="M44 38 C44 26, 58 24, 70 28 C82 24, 96 26, 96 38 C96 52, 88 62, 84 72 C81 78, 75 76, 73 66 C71 58, 69 58, 67 66 C65 76, 59 78, 56 72 C52 62, 44 52, 44 38 Z"
              fill="#FFFFFF"
              stroke={strokePrimary}
              strokeWidth="1.25"
            />
            <path
              d="M52 38 L70 33 L88 38"
              fill="none"
              stroke={strokeAccent}
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
          </g>
        );
      case 'scaling-and-polishing':
        return (
          <g>
            <path
              d="M52 34 C52 24, 62 22, 70 26 C78 22, 88 24, 88 34 C88 48, 82 60, 78 70 C75 76, 72 72, 70 64 C68 72, 65 76, 62 70 C58 60, 52 48, 52 34 Z"
              fill="#FFFFFF"
              stroke={strokePrimary}
              strokeWidth="1.25"
            />
            <path
              d="M96 28 L102 22 M100 38 L108 38 M96 48 L102 54"
              stroke={strokeAccent}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </g>
        );
      case 'tooth-extraction':
        return (
          <g>
            <path
              d="M53 40 C53 30, 62 28, 70 32 C78 28, 87 30, 87 40 C87 52, 81 62, 78 72 C75 78, 72 74, 70 66 C68 74, 65 78, 62 72 C59 62, 53 52, 53 40 Z"
              fill="#FFFFFF"
              stroke={strokePrimary}
              strokeWidth="1.25"
            />
            <path
              d="M70 15 L70 25 M65 19 L70 14 L75 19"
              fill="none"
              stroke={strokeAccent}
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      case 'pediatric-dentistry':
        return (
          <g>
            <circle cx="70" cy="48" r="24" fill="#FFFFFF" stroke={strokePrimary} strokeWidth="1.25" />
            <path
              d="M58 50 C63 57, 77 57, 82 50"
              fill="none"
              stroke={strokeAccent}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="62" cy="42" r="1.5" fill={strokePrimary} />
            <circle cx="78" cy="42" r="1.5" fill={strokePrimary} />
          </g>
        );
      case 'smile-makeover':
        return (
          <g>
            <path
              d="M36 46 C50 66, 90 66, 104 46"
              fill="none"
              stroke={strokePrimary}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <path
              d="M44 46 C55 57, 85 57, 96 46"
              fill="#FFFFFF"
              stroke={strokeAccent}
              strokeWidth="1.25"
            />
            <line x1="70" y1="46" x2="70" y2="54" stroke={strokePrimary} strokeWidth="1" />
            <line x1="58" y1="46" x2="58" y2="53" stroke={strokePrimary} strokeWidth="1" />
            <line x1="82" y1="46" x2="82" y2="53" stroke={strokePrimary} strokeWidth="1" />
          </g>
        );
      case 'dentures':
        return (
          <g>
            <path
              d="M38 58 C38 35, 102 35, 102 58 Z"
              fill="#FFFFFF"
              stroke={strokePrimary}
              strokeWidth="1.25"
            />
            {[50, 60, 70, 80, 90].map((x) => (
              <line
                key={x}
                x1={x}
                y1="44"
                x2={x}
                y2="58"
                stroke={strokeAccent}
                strokeWidth="1"
              />
            ))}
          </g>
        );
      default:
        return (
          <g>
            <path
              d="M52 35 C52 25, 62 23, 70 27 C78 23, 88 25, 88 35 C88 49, 82 60, 78 70 C75 76, 72 72, 70 64 C68 72, 65 76, 62 70 C58 60, 52 49, 52 35 Z"
              fill="#FFFFFF"
              stroke={strokePrimary}
              strokeWidth="1.25"
            />
            <path
              d="M62 44 L68 50 L79 38"
              fill="none"
              stroke={strokeAccent}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
    }
  };

  return (
    <div
      className="relative w-full h-full bg-[#FAF9F6] flex flex-col items-center justify-center p-8 overflow-hidden"
      role="img"
      aria-label={`${title} clinical illustration`}
    >
      <svg viewBox="0 0 140 96" className="w-36 h-24" aria-hidden="true">
        <line x1="16" y1="84" x2="124" y2="84" stroke="#E8E7E2" strokeWidth="1" />
        <circle
          cx="70"
          cy="48"
          r="38"
          fill="none"
          stroke="#E8E7E2"
          strokeWidth="1"
        />
        {renderArchitecturalDiagram()}
      </svg>
      <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-[#68747B] font-medium">
        {category}
      </p>
    </div>
  );
}
