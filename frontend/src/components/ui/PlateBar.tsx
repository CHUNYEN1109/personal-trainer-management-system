type PlateBarProps = {
  total: number;
  remaining: number;
  /** "lg" for heroes, "sm" for table rows. */
  size?: "sm" | "lg";
  /** Slide the plates on once (landing page only). */
  animate?: boolean;
  className?: string;
};

type Plate = { big: boolean };

const GROUP = 5;
const GROUP_THRESHOLD = 12;

function buildPlates(count: number, grouped: boolean): Plate[] {
  if (!grouped) {
    return Array.from({ length: count }, () => ({ big: false }));
  }

  const big = Math.floor(count / GROUP);
  const small = count % GROUP;

  return [
    ...Array.from({ length: big }, () => ({ big: true })),
    ...Array.from({ length: small }, () => ({ big: false })),
  ];
}

/**
 * A barbell sleeve loaded with one plate per remaining session.
 * Empty slots show used sessions. Above 12 sessions, a big plate stands
 * for five. The last remaining plate turns yellow: time to renew.
 */
export function PlateBar({
  total,
  remaining,
  size = "lg",
  animate = false,
  className = "",
}: PlateBarProps) {
  const safeTotal = Math.max(0, total);
  const safeRemaining = Math.min(Math.max(0, remaining), safeTotal);
  const grouped = safeTotal > GROUP_THRESHOLD;

  const loaded = buildPlates(safeRemaining, grouped);
  const capacity = buildPlates(safeTotal, grouped);
  const emptySlots = capacity.slice(loaded.length);

  const plateGap = 3;
  const smallWidth = grouped ? 9 : 12;
  const bigWidth = 15;
  const widthOf = (plate: Plate) => (plate.big ? bigWidth : smallWidth);

  const shaftEnd = 46;
  const collarWidth = 10;
  const sleeveStart = shaftEnd + collarWidth;

  const capacityWidth = capacity.reduce(
    (sum, plate) => sum + widthOf(plate) + plateGap,
    0,
  );
  const sleeveLength = Math.max(capacityWidth + 12, 60);
  const viewWidth = sleeveStart + sleeveLength + 4;

  const label = `${safeRemaining} of ${safeTotal} sessions left`;
  const isLastPlate = safeRemaining === 1;

  const heightOf = (plate: Plate) => (plate.big || !grouped ? 88 : 64);

  // Lay plates out along the sleeve, collar outwards: loaded first, then empty slots.
  const layout = [...loaded, ...emptySlots].reduce<{ x: number; plate: Plate }[]>(
    (positions, plate) => {
      const previous = positions.at(-1);
      const x = previous ? previous.x + widthOf(previous.plate) + plateGap : sleeveStart + 4;
      return [...positions, { x, plate }];
    },
    [],
  );

  const plates = layout.slice(0, loaded.length).map(({ x, plate }, index) => {
    const width = widthOf(plate);
    const height = heightOf(plate);

    return (
      <g
        key={`plate-${index}`}
        className={animate ? "plate-load" : undefined}
        style={animate ? { animationDelay: `${300 + index * 90}ms` } : undefined}
      >
        <rect
          x={x}
          y={50 - height / 2}
          width={width}
          height={height}
          rx={3}
          fill={isLastPlate ? "var(--plate-yellow)" : "var(--ink)"}
        />
        <rect
          x={x + width / 2 - 1}
          y={50 - height / 2 + 6}
          width={2}
          height={height - 12}
          rx={1}
          fill={isLastPlate ? "var(--ink)" : "var(--steel)"}
          opacity={0.35}
        />
      </g>
    );
  });

  const ghosts = layout.slice(loaded.length).map(({ x, plate }, index) => {
    const width = widthOf(plate);
    const height = heightOf(plate);

    return (
      <rect
        key={`slot-${index}`}
        x={x + 0.75}
        y={50 - height / 2 + 0.75}
        width={width - 1.5}
        height={height - 1.5}
        rx={3}
        fill="none"
        stroke="var(--steel)"
        strokeWidth={1.5}
        strokeDasharray="3 3"
      />
    );
  });

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${viewWidth} 100`}
      preserveAspectRatio="xMinYMid meet"
      className={`block w-full ${size === "lg" ? "h-24" : "h-8"} ${className}`}
    >
      <title>{label}</title>
      {/* shaft */}
      <rect x={0} y={46} width={shaftEnd} height={8} rx={2} fill="var(--ink-soft)" />
      {/* collar */}
      <rect x={shaftEnd} y={32} width={collarWidth} height={36} rx={2} fill="var(--ink)" />
      {/* sleeve */}
      <rect
        x={sleeveStart}
        y={43}
        width={sleeveLength}
        height={14}
        rx={3}
        fill="var(--steel)"
      />
      {ghosts}
      {plates}
    </svg>
  );
}
