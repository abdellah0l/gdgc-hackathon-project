import { formatNumber } from "@/components/format";

type DailyPoint = {
  day: number;
  date: string;
  spend: number;
  views: number;
  clicks: number;
  orders: number;
};

type SeriesKey = "clicks" | "orders";

const SERIES: { key: SeriesKey; label: string; barClass: string }[] = [
  { key: "clicks", label: "Clicks", barClass: "fill-primary" },
  { key: "orders", label: "Orders", barClass: "fill-chart-2" },
];

function Bars({
  daily,
  series,
}: {
  daily: DailyPoint[];
  series: (typeof SERIES)[number];
}) {
  const peak = Math.max(1, ...daily.map((point) => point[series.key]));
  const width = Math.max(daily.length * 44, 176);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium">{series.label}</span>
        <span className="text-muted-foreground">peak {formatNumber(peak)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} 120`}
        role="img"
        aria-label={`${series.label} per day`}
        className="h-32 w-full"
      >
        {daily.map((point, index) => {
          const value = point[series.key];
          const height = Math.round((value / peak) * 84);
          const x = index * 44 + 10;

          return (
            <g key={point.day}>
              <title>
                {`Day ${point.day} (${point.date}): ${formatNumber(value)} ${series.label.toLowerCase()}`}
              </title>
              <rect
                x={x}
                y={92 - height}
                width={24}
                height={height}
                rx={2}
                className={series.barClass}
              />
              <text
                x={x + 12}
                y={110}
                textAnchor="middle"
                fontSize={10}
                className="fill-muted-foreground"
              >
                D{point.day}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function DailyChart({ daily }: { daily: DailyPoint[] }) {
  if (daily.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No daily data yet. Run a simulation to see clicks and orders here.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {SERIES.map((series) => (
        <Bars key={series.key} daily={daily} series={series} />
      ))}
    </div>
  );
}
