import { formatNumber } from "@/components/format";

type DailyPoint = {
  day: number;
  date: string;
  spend: number;
  views: number;
  clicks: number;
  orders: number;
};

const SERIES = [
  { key: "clicks", label: "Clicks" },
  { key: "orders", label: "Pre-orders" },
] as const;

const SLOT = 56;
const BAR = 24;
const PLOT = 96; // height of the tallest bar

function Bars({
  daily,
  series,
}: {
  daily: DailyPoint[];
  series: (typeof SERIES)[number];
}) {
  const peak = Math.max(1, ...daily.map((point) => point[series.key]));
  const width = Math.max(daily.length, 3) * SLOT;

  return (
    <figure>
      <figcaption className="text-sm text-muted-foreground">{series.label}</figcaption>
      <svg
        viewBox={`0 0 ${width} 136`}
        preserveAspectRatio="xMinYMid meet"
        role="img"
        aria-label={`${series.label} per day: ${daily
          .map((point) => `day ${point.day}, ${point[series.key]}`)
          .join("; ")}`}
        className="mt-2 h-40 w-full"
      >
        {daily.map((point, index) => {
          const value = point[series.key];
          const height = Math.round((value / peak) * PLOT);
          const centre = index * SLOT + SLOT / 2;
          const left = centre - BAR / 2;
          const right = centre + BAR / 2;
          const base = 116;
          const top = base - height;
          const corner = Math.min(4, height);

          return (
            <g key={point.day} className="group">
              <title>
                {`Day ${point.day} (${point.date}): ${formatNumber(value)} ${series.label.toLowerCase()}`}
              </title>
              <rect x={index * SLOT} y={0} width={SLOT} height={136} className="fill-transparent" />
              <path
                d={`M${left} ${base}V${top + corner}Q${left} ${top} ${left + corner} ${top}H${right - corner}Q${right} ${top} ${right} ${top + corner}V${base}Z`}
                className="fill-primary transition-opacity group-hover:opacity-70"
              />
              <text
                x={centre}
                y={top - 6}
                textAnchor="middle"
                fontSize={12}
                className="fill-foreground font-medium"
              >
                {formatNumber(value)}
              </text>
              <text
                x={centre}
                y={132}
                textAnchor="middle"
                fontSize={12}
                className="fill-muted-foreground"
              >
                Day {point.day}
              </text>
            </g>
          );
        })}
        <line x1={0} x2={width} y1={116} y2={116} className="stroke-border" />
      </svg>
    </figure>
  );
}

export function DailyChart({ daily }: { daily: DailyPoint[] }) {
  if (daily.length === 0) {
    return (
      <p className="text-base text-muted-foreground">
        No daily data yet. Run a simulation to see clicks and pre-orders here.
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {SERIES.map((series) => (
        <Bars key={series.key} daily={daily} series={series} />
      ))}
    </div>
  );
}
