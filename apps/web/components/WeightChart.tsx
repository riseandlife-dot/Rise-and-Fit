type Point = { measured_at: string; weight_kg: number | null };

/** Minimal inline SVG line chart — no charting library needed for a single series. */
export function WeightChart({ points }: { points: Point[] }) {
  const values = points.filter((p): p is { measured_at: string; weight_kg: number } => p.weight_kg != null);
  if (values.length < 2) {
    return <p className="text-sm opacity-70">Registre ao menos duas medições para ver o gráfico de evolução.</p>;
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
    return `${x},${y}`;
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Evolução de peso">
      <polyline
        points={coords.join(" ")}
        fill="none"
        stroke="rgb(var(--primary))"
        strokeWidth={2}
      />
      {values.map((v, i) => {
        const [x, y] = coords[i]!.split(",");
        return <circle key={v.measured_at} cx={x} cy={y} r={3} fill="rgb(var(--primary))" />;
      })}
      <text x={padding} y={height - 4} fontSize="10" fill="currentColor" opacity={0.7}>
        {values[0]!.measured_at}
      </text>
      <text x={width - padding} y={height - 4} fontSize="10" textAnchor="end" fill="currentColor" opacity={0.7}>
        {values[values.length - 1]!.measured_at}
      </text>
    </svg>
  );
}
