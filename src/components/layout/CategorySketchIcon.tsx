import type { ReactNode } from "react";

function SketchSvg({
  color,
  children,
  size = 28,
}: {
  color: string;
  children: ReactNode;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      color={color}
      aria-hidden="true"
    >
      <g opacity="0.32" transform="translate(0.55 0.3) rotate(-1 14 14)">
        {children}
      </g>
      <g transform="translate(-0.15 0.1) rotate(0.35 14 14)">{children}</g>
    </svg>
  );
}

function Face({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <circle cx="14" cy="14" r="10" stroke={color} strokeWidth="1.6" />
      <circle cx="10.5" cy="12.5" r="1.2" fill={color} />
      <circle cx="17.5" cy="12.5" r="1.2" fill={color} />
      <path
        d="M10.5 17.5 Q14 20.5 17.5 17.5"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M9 10.5 Q11 8.5 14 8.5 Q17 8.5 19 10.5"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Hair({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M8 22 Q7 14 10 10 Q12 7 14 7 Q16 7 18 10 Q21 14 20 22"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M10 10 Q11 13 14 13 Q17 13 18 10"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M11 16 Q14 18 17 16" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <line
        x1="14"
        y1="13"
        x2="14"
        y2="22"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Body({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <circle cx="14" cy="7" r="3" stroke={color} strokeWidth="1.5" />
      <path
        d="M9 12 Q9 10 14 10 Q19 10 19 12 L18 20 H10 Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <line x1="10" y1="20" x2="9" y2="26" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <line
        x1="18"
        y1="20"
        x2="19"
        y2="26"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line x1="9" y1="12" x2="6" y2="17" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <line
        x1="19"
        y1="12"
        x2="22"
        y2="17"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Baby({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <circle cx="14" cy="13" r="7" stroke={color} strokeWidth="1.5" />
      <circle cx="11" cy="12" r="1" fill={color} />
      <circle cx="17" cy="12" r="1" fill={color} />
      <path d="M11 16 Q14 18.5 17 16" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M9 8 Q14 4 19 8" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="9" cy="8" r="1.2" fill={color} />
      <circle cx="19" cy="8" r="1.2" fill={color} />
    </SketchSvg>
  );
}

function Makeup({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <rect x="11" y="14" width="6" height="10" rx="2" stroke={color} strokeWidth="1.5" />
      <rect x="12" y="10" width="4" height="5" rx="1" stroke={color} strokeWidth="1.3" />
      <path
        d="M13 10 L13 7 Q14 5.5 15 7 L15 10"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M6 10 Q8 6 10 9 Q11 11 10 13"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M22 10 Q20 6 18 9 Q17 11 18 13"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Lipstick({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M10 15 L15 10 L20 15 V24 H10 Z"
        stroke={color}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M12 13 L17 8 L19 10 L14 15 M10 19 H20 M12 5 L18 11"
        stroke={color}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 23 Q8 24 9 23 M21 7 L23 5"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function LipBalm({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M7 5 H12 V23 H7 Z M8 5 V3 H11 V5"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M17 10 H22 V23 H17 Z M18 10 V7 Q19.5 5 21 7 V10"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 14 H10.5 M18.5 16 H20.5"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Rice({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path d="M14 25 C14 19 15 13 20 5" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14 22 C11 16 9 11 7 7" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <path
        d="M17 11 C20 9 22 10 23 12 C21 14 19 14 17 11Z M18 9 C20 6 22 6 24 7 C23 10 21 11 18 9Z M11 15 C8 14 6 15 5 17 C7 19 10 18 11 15Z M9 12 C6 10 4 11 3 13 C5 15 8 15 9 12Z"
        stroke={color}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M10 24 H18" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </SketchSvg>
  );
}

function NewLaunch({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M5 12 L14 7 L23 12 L14 17 Z M5 12 V21 L14 26 L23 21 V12 M14 17 V26"
        stroke={color}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M21 4 V8 M19 6 H23 M7 4 L8 6 M6 5 L9 6"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Fragrance({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <rect x="9" y="14" width="10" height="12" rx="3" stroke={color} strokeWidth="1.5" />
      <rect x="11" y="10" width="6" height="5" rx="1.5" stroke={color} strokeWidth="1.3" />
      <rect x="12.5" y="7" width="3" height="4" rx="1" stroke={color} strokeWidth="1.2" />
      <path
        d="M8 8 Q9 6 10 8 M18 6 Q19 4 20 6 M5 13 Q6 11 7 13"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Men({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <circle cx="14" cy="10" r="5" stroke={color} strokeWidth="1.5" />
      <path
        d="M7 26 Q7 20 14 20 Q21 20 21 26"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M10 13 Q11 15 14 15 Q17 15 18 13 M10 8 Q12 6 14 6 Q16 6 18 8"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Skincare({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <ellipse cx="14" cy="15" rx="7" ry="9" stroke={color} strokeWidth="1.5" />
      <path
        d="M11 10 Q14 7 17 10 M10 15 Q14 18 18 15"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="14" cy="6" r="1.5" stroke={color} strokeWidth="1.2" />
    </SketchSvg>
  );
}

function Monsoon({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M6 16 Q6 10 14 10 Q22 10 22 16"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <ellipse cx="14" cy="16" rx="8" ry="4" stroke={color} strokeWidth="1.5" />
      <line x1="9" y1="20" x2="7" y2="25" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <line
        x1="14"
        y1="21"
        x2="13"
        y2="26"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line
        x1="19"
        y1="20"
        x2="17"
        y2="25"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Sale({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M4 9 Q7 5 10 8 Q13 4 16 8 Q20 5 23 9 L22 18 Q14 22 5 18 Z"
        stroke={color}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <text
        x="6.4"
        y="15.5"
        fill={color}
        fontSize="6.4"
        fontWeight="800"
        fontFamily="Arial, sans-serif"
        letterSpacing="-.25"
      >
        B1G1
      </text>
      <path d="M8 20 L7 23 M20 19 L21 22" stroke={color} strokeWidth="1.25" strokeLinecap="round" />
    </SketchSvg>
  );
}

function Default({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <rect x="5" y="8" width="18" height="14" rx="3" stroke={color} strokeWidth="1.5" />
      <path
        d="M10 8 L10 6 Q14 4 18 6 L18 8"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <line x1="9" y1="14" x2="19" y2="14" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <line x1="9" y1="17" x2="15" y2="17" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </SketchSvg>
  );
}

export function CategorySketchIcon({
  slug,
  name,
  color = "#1D1D1D",
}: {
  slug: string;
  name: string;
  color?: string;
}) {
  const value = `${slug} ${name}`.toLowerCase();
  if (value.includes("lip balm")) return <LipBalm color={color} />;
  if (value.includes("new launch")) return <NewLaunch color={color} />;
  if (value.includes("rice")) return <Rice color={color} />;
  if (value.includes("lipstick")) return <Lipstick color={color} />;
  if (value.includes("face") || value.includes("skin")) return <Face color={color} />;
  if (value.includes("hair")) return <Hair color={color} />;
  if (value.includes("body") || value.includes("bath")) return <Body color={color} />;
  if (value.includes("baby") || value.includes("mom")) return <Baby color={color} />;
  if (value.includes("makeup") || value.includes("lipstick") || value.includes("lip"))
    return <Makeup color={color} />;
  if (value.includes("fragrance") || value.includes("perfume")) return <Fragrance color={color} />;
  if (value.includes("men")) return <Men color={color} />;
  if (value.includes("monsoon") || value.includes("rain")) return <Monsoon color={color} />;
  if (value.includes("sale") || value.includes("offer")) return <Sale color={color} />;
  if (value.includes("serum") || value.includes("cream") || value.includes("lotion"))
    return <Skincare color={color} />;
  return <Default color={color} />;
}

export type GoodnessIconKind =
  "natural" | "cruelty-free" | "toxin-free" | "sustainable" | "made-safe" | "made-in-india";

export function GoodnessSketchIcon({ kind }: { kind: GoodnessIconKind }) {
  const color = "#1D1D1D";
  const icons: Record<GoodnessIconKind, ReactNode> = {
    natural: (
      <>
        <path d="M14 24 C14 18 14 12 14 6" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M14 14 C8 14 5 11 5 6 C11 6 14 9 14 14Z"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M14 18 C20 18 23 15 23 10 C17 10 14 13 14 18Z"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M8 8 L12 12 M20 12 L16 16 M8 25 H20"
          stroke={color}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </>
    ),
    "cruelty-free": (
      <>
        <path
          d="M10 11 C7 7 7 3 9 3 C12 4 13 8 13 10 M18 11 C21 7 21 3 19 3 C16 4 15 8 15 10"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M7 14 C7 10 10 9 14 9 C18 9 21 11 21 15 C21 20 18 23 14 23 C10 23 7 20 7 14Z"
          stroke={color}
          strokeWidth="1.5"
        />
        <circle cx="11" cy="15" r="0.9" fill={color} />
        <circle cx="17" cy="15" r="0.9" fill={color} />
        <path
          d="M12 18 Q14 20 16 18 M14 17 V19"
          stroke={color}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </>
    ),
    "toxin-free": (
      <>
        <path
          d="M10 4 H18 M12 4 V11 L7 21 Q6 24 9 24 H19 Q22 24 21 21 L16 11 V4"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M9 18 H19 M11 15 L17 21 M17 15 L11 21"
          stroke={color}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </>
    ),
    sustainable: (
      <>
        <path
          d="M10 6 C13 4 17 4 20 7 L22 9"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M19 5 L22 9 L17 10"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 14 C22 18 19 21 15 22 L12 22"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M17 24 L12 22 L16 19"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 20 C6 18 5 14 7 10 L8 8"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M5 12 L8 8 L10 13"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
    "made-safe": (
      <>
        <path
          d="M14 3 L22 6 V13 C22 18 18.5 22 14 25 C9.5 22 6 18 6 13 V6 L14 3Z"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M10 14 L13 17 L19 10"
          stroke={color}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
    "made-in-india": (
      <>
        <path
          d="M7 24 V4 M7 5 H21 L18 9 L21 13 H7"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 6.5 H18.5 M9 11.5 H18.5"
          stroke={color}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="14" cy="9" r="1.4" stroke={color} strokeWidth="1.1" />
        <path d="M5 24 H11" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      </>
    ),
  };

  return (
    <SketchSvg color={color} size={28}>
      {icons[kind]}
    </SketchSvg>
  );
}
