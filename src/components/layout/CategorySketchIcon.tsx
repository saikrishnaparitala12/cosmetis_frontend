import type { ReactNode } from "react";

function SketchSvg({
  color,
  children,
  size = 32,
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
      <path
        d="M7.5 12.5 C7 7.2 10 4.2 14 4.2 C18.5 4.2 21 7.4 20.5 12.5 L19.5 18 C18.2 21 16.4 23 14 23 C11.6 23 9.8 21 8.5 18 Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M7.7 11 C8.5 8.6 9.3 7.8 10.4 7.2 C11.1 9.1 12.2 9.8 13.4 9.9 C15.6 10 17.2 8.7 18.3 7.3 C19.3 8.1 20 9.2 20.4 11 M7.8 13 C6.5 11.5 5.2 12.4 5.7 14.2 C6 15.3 6.8 15.7 8 15.4 M20.2 13 C21.5 11.5 22.8 12.4 22.3 14.2 C22 15.3 21.2 15.7 20 15.4"
        stroke={color}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="13.5" r="0.9" fill={color} />
      <circle cx="17" cy="13.5" r="0.9" fill={color} />
      <path
        d="M11.2 17.5 Q14 19.6 16.8 17.5"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Hair({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M11 3.5 C8.7 7.1 9.5 10.5 7.4 14 C5.6 17 5.1 20.7 6.1 24.5 M15.5 3 C12.8 6.2 14.1 9.7 12.2 13.1 C10.1 16.7 10.4 20.9 11.8 24.8 M19.1 4 C17.4 7.4 18.7 10.8 18 13.9 C17.3 17.1 20 20.2 20.2 23.5"
        stroke={color}
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.1 8.2 C10.1 9.3 10.2 10.4 9.7 11.7 M16.8 17.7 C16.2 19 16.4 20.1 17.2 21.1"
        stroke={color}
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Body({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M10 8 C10 5.6 11.7 4 14 4 C16.3 4 18 5.6 18 8 C18 10.3 16.3 12 14 12 C11.7 12 10 10.3 10 8Z"
        stroke={color}
        strokeWidth="1.5"
      />
      <path
        d="M8 15 C9.2 13.2 11 12.5 14 12.5 C17 12.5 18.8 13.2 20 15 L21 22 C18.8 24 16.5 25 14 25 C11.5 25 9.2 24 7 22 Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <line
        x1="8.5"
        y1="15"
        x2="4.8"
        y2="20"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="19.5"
        y1="15"
        x2="23.2"
        y2="20"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M10 17.5 Q14 19.5 18 17.5 M11 21 H17"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Baby({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M8 12 C7.2 7.4 9.6 4.5 14 4.5 C18.4 4.5 20.8 7.4 20 12 L19 15.5 C17.8 18 16.1 19 14 19 C11.9 19 10.2 18 9 15.5 Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M11 10.5 C11.8 9.6 12.5 9.5 13 10.5 M15 10.5 C15.8 9.6 16.5 9.5 17 10.5"
        stroke={color}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle cx="11.8" cy="12.5" r="0.7" fill={color} />
      <circle cx="16.2" cy="12.5" r="0.7" fill={color} />
      <path
        d="M12 15 Q14 16.5 16 15 M12 4.7 C12.4 2.8 15.6 2.8 16 4.7"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M8.5 18 C6.7 19 6 21 6.5 23.5 L8 25 H20 L21.5 23.5 C22 21 21.3 19 19.5 18 C17.6 19.2 10.4 19.2 8.5 18Z M10 21.5 L9 24 M18 21.5 L19 24"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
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
        d="M7 8 H12 V24 H7 Z M8 8 V4 H11 V8 M8 4 H11"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M16 11 H21 V24 H16 Z M17 11 V7 C17 5.4 20 5.4 20 7 V11"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M7 13 H12 M16 16 H21 M8.5 18 H10.5 M17.5 20 H19.5"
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
        d="M5 13 L14 17 L23 13 V22 L14 26 L5 22 Z M14 17 V26 M5 13 L10 9 L14 13 L18 9 L23 13 M10 9 V5 H18 V9"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M23 4 V8 M21 6 H25 M4 7 V9 M3 8 H5"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </SketchSvg>
  );
}

function Fragrance({ color }: { color: string }) {
  return (
    <SketchSvg color={color}>
      <path
        d="M8 14 C8 12.9 8.9 12 10 12 H18 C19.1 12 20 12.9 20 14 V23 C20 24.1 19.1 25 18 25 H10 C8.9 25 8 24.1 8 23 Z M11 12 V9 H17 V12 M12 9 V6 H16 V9 M16 6 H20 V4"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M10.5 16 H17.5 M10.5 19 H17.5"
        stroke={color}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M22 5 H24 M22 8 H25 M20 2 H22"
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
  size = 28,
}: {
  slug: string;
  name: string;
  color?: string;
  size?: number;
}) {
  const value = `${slug} ${name}`.toLowerCase();
  let icon: ReactNode;
  if (value.includes("lip balm")) icon = <LipBalm color={color} />;
  else if (value.includes("new launch")) icon = <NewLaunch color={color} />;
  else if (value.includes("rice")) icon = <Rice color={color} />;
  else if (value.includes("lipstick")) icon = <Lipstick color={color} />;
  else if (value.includes("face") || value.includes("skin")) icon = <Face color={color} />;
  else if (value.includes("hair")) icon = <Hair color={color} />;
  else if (value.includes("body") || value.includes("bath")) icon = <Body color={color} />;
  else if (value.includes("baby") || value.includes("mom")) icon = <Baby color={color} />;
  else if (value.includes("makeup") || value.includes("lipstick") || value.includes("lip"))
    icon = <Makeup color={color} />;
  else if (value.includes("fragrance") || value.includes("perfume"))
    icon = <Fragrance color={color} />;
  else if (value.includes("men")) icon = <Men color={color} />;
  else if (value.includes("monsoon") || value.includes("rain")) icon = <Monsoon color={color} />;
  else if (value.includes("sale") || value.includes("offer")) icon = <Sale color={color} />;
  else if (value.includes("serum") || value.includes("cream") || value.includes("lotion"))
    icon = <Skincare color={color} />;
  else icon = <Default color={color} />;

  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-full"
      style={{ width: size, height: size }}
    >
      {icon}
    </span>
  );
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
