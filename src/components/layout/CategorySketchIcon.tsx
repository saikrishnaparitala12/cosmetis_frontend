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

const FACE_ICON_SRC = "/mock/images/face-care-icon.svg";
const BODY_ICON_SRC = "/mock/images/body-care-icon.svg";
const BABY_ICON_SRC = "/mock/images/baby-care-icon.svg";
const BESTSELLER_ICON_SRC = "/mock/images/bestseller-icon.svg";
const PERFUME_ICON_SRC = "/mock/images/perfume-icon.svg";
const LIPSTICK_ICON_SRC = "/mock/images/lipstick-icon.svg";
const HAIR_ICON_SRC = "/mock/images/hair-care-icon.svg";

export function FaceCareIcon({ size = 28 }: { size?: number }) {
  return (
    <img
      src={FACE_ICON_SRC}
      alt=""
      aria-hidden="true"
      style={{ width: (size * 23) / 30, height: size }}
      className="shrink-0 object-contain"
    />
  );
}

export function BodyCareIcon({ size = 28 }: { size?: number }) {
  return (
    <img
      src={BODY_ICON_SRC}
      alt=""
      aria-hidden="true"
      style={{ width: (size * 28) / 30, height: size }}
      className="shrink-0 object-contain"
    />
  );
}

export function BabyCareIcon({ size = 28 }: { size?: number }) {
  return (
    <img
      src={BABY_ICON_SRC}
      alt=""
      aria-hidden="true"
      style={{ width: (size * 21) / 30, height: size }}
      className="shrink-0 object-contain"
    />
  );
}

export function BestsellerIcon({ size = 28 }: { size?: number }) {
  return (
    <img
      src={BESTSELLER_ICON_SRC}
      alt=""
      aria-hidden="true"
      style={{ width: (size * 34) / 30, height: size }}
      className="shrink-0 object-contain"
    />
  );
}

export function PerfumeIcon({ size = 28 }: { size?: number }) {
  return (
    <img
      src={PERFUME_ICON_SRC}
      alt=""
      aria-hidden="true"
      style={{ width: (size * 24) / 30, height: size }}
      className="shrink-0 object-contain"
    />
  );
}

export function LipstickIcon({ size = 28 }: { size?: number }) {
  return (
    <img
      src={LIPSTICK_ICON_SRC}
      alt=""
      aria-hidden="true"
      style={{ width: (size * 27) / 30, height: size }}
      className="shrink-0 object-contain"
    />
  );
}

export function HairCareIcon({ size = 28 }: { size?: number }) {
  return (
    <img
      src={HAIR_ICON_SRC}
      alt=""
      aria-hidden="true"
      style={{ width: (size * 19) / 30, height: size }}
      className="shrink-0 object-contain"
    />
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
  else if (value.includes("lipstick")) icon = <LipstickIcon size={size} />;
  else if (value.includes("face") || value.includes("skin")) icon = <FaceCareIcon size={size} />;
  else if (value.includes("hair")) icon = <HairCareIcon size={size} />;
  else if (value.includes("body") || value.includes("bath")) icon = <BodyCareIcon size={size} />;
  else if (value.includes("baby") || value.includes("mom")) icon = <BabyCareIcon size={size} />;
  else if (value.includes("makeup") || value.includes("lipstick") || value.includes("lip"))
    icon = <Makeup color={color} />;
  else if (value.includes("fragrance") || value.includes("perfume"))
    icon = <PerfumeIcon size={size} />;
  else if (value.includes("men")) icon = <Men color={color} />;
  else if (value.includes("monsoon") || value.includes("rain")) icon = <Monsoon color={color} />;
  else if (value.includes("sale") || value.includes("offer")) icon = <Sale color={color} />;
  else if (value.includes("serum") || value.includes("cream") || value.includes("lotion"))
    icon = <Skincare color={color} />;
  else icon = <Default color={color} />;

  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center [&>svg]:h-full [&>svg]:w-full"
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
