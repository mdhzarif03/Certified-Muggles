// The academy's original crest: a snail beneath three stars. Motto: "Festina Nihil" (hurry at nothing).
export function EmblemMark({ color = "currentColor" }: { color?: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="50" cy="50" r="46" />
      <circle cx="50" cy="50" r="41" strokeWidth="1" />
      <path d="M57 62a15 15 0 1 1 8-13c0 6-5 10-10 10s-9-4-9-8.500 3-7 6.500-7 6 2.500 6 5.500-2 4-4 4" />
      <path d="M22 67h38c8 0 12-4 13-11l1-8c1-4 7-4 7 1 0 12-6 24-20 24H30c-4 0-7-2-8-6z" />
      <path d="M75 45l-3-9M80 45l4-9" />
      <g fill={color} stroke="none">
        <path d="M50 14l2 5 5 .4-4 3.4 1.300 5-4.300-2.800-4.300 2.800 1.300-5-4-3.400 5-.4z" />
        <path d="M31 22l1.300 3.200 3.400.3-2.600 2.200.8 3.400-2.900-1.900-2.900 1.900.8-3.400-2.600-2.200 3.400-.3z" />
        <path d="M69 22l1.300 3.200 3.400.3-2.600 2.200.8 3.400-2.900-1.900-2.900 1.900.8-3.400-2.600-2.200 3.400-.3z" />
      </g>
      <path d="M33 80q17 6 34 0" strokeWidth="1.500" />
    </g>
  );
}

export function Emblem({ size = 40, className, title }: { size?: number | string; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <EmblemMark />
    </svg>
  );
}
