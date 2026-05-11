import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function icon(defaultSize: number, children: React.ReactNode) {
  return function Icon({ size = defaultSize, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      >
        {children}
      </svg>
    );
  };
}

export const SearchIcon = icon(
  18,
  <>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </>,
);

export const BackArrowIcon = icon(
  14,
  <>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </>,
);

export const DotsIcon = icon(
  20,
  <>
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </>,
);

export const TrashIcon = icon(
  16,
  <>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
  </>,
);

export const PlusIcon = icon(
  14,
  <>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </>,
);

export const LogoutIcon = icon(
  20,
  <>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </>,
);

export const ChartIcon = icon(
  12,
  <>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </>,
);

export const PlayIcon = ({ size = 14, ...props }: IconProps) => (
  <svg
    width={size}
    height={Math.round((size * 18) / 14)}
    viewBox="0 0 14 18"
    fill="currentColor"
    {...props}
  >
    <path d="M0 0l14 9-14 9V0z" />
  </svg>
);

export const CalendarIcon = icon(
  12,
  <>
    <rect
      x="3"
      y="4"
      width="18"
      height="18"
      rx="2"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
    />
    <path d="M3 9h18" stroke="currentColor" strokeWidth="2" />
    <path
      d="M8 2v4M16 2v4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </>,
);

export const GridIcon = icon(
  24,
  <>
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </>,
);

export const ClockIcon = icon(
  24,
  <>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </>,
);

export const BarsIcon = icon(
  24,
  <>
    <path d="M6.5 6.5h11M6.5 17.5h11M3 10h18M3 14h18" />
  </>,
);
