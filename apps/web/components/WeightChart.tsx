import { TrendingUp } from "lucide-react";
import { EmptyState } from "./ui/EmptyState";

type Point = { measured_at: string; weight_kg: number | null };

/** Minimal inline SVG line chart — no charting library needed for a single series. */
export function WeightChart({ points }: { points: Point[] }) {
  const values = points.filter((p): p is { measured_at: string; weight_kg: number } => p.weight_kg != null);
  if (values.length < 2) {
    return (
      <EmptyState
        icon={<TrendingUp className="h-6 w-6" aria-hidden="true" />}
        title="Sua evolução vai aparecer aqui"
        description="Registre ao menos duas medições para ver o gráfico."
      />
    );
  }

  const width = 600;
  const height = 200;
  const padding = 24;
  const weights = values.map((v) => v.weight_kg);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const range = max - min || 1;

  const coords = values.map((v, i) => {
    const x = padding + (i / (values.length - 1)) * (width - padding * 2);
    const y = height - padding - ((v.weight_kg - min) / range) * (height - padding * 2);
    return { x, y };
  });
  const linePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const areaPoints = `${padding},${height - padding} ${linePoints} ${width - padding},${height - padding}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Evolução de peso">
      <defs>
        <linearGradient id="weight-area-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(var(--primary))" stopOpacity={0.16} />
          <stop offset="100%" stopColor="rgb(var(--primary))" stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill="url(#weight-area-fill)" />
      <polyline
        points={linePoints}
        fill="none"
        stroke="rgb(var(--primary))"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {coords.map((c, i) => (
        <circle key={values[i]!.measured_at} cx={c.x} cy={c.y} r={3.5} fill="rgb(var(--primary))" />
      ))}
      <text x={padding} y={height - 4} fontSize="11" fill="rgb(var(--muted-foreground))">
        {values[0]!.measured_at}
      </text>
      <text
        x={width - padding}
        y={height - 4}
        fontSize="11"
        textAnchor="end"
        fill="rgb(var(--muted-foreground))"
      >
        {values[values.length - 1]!.measured_at}
      </text>
    </svg>
  );
}
