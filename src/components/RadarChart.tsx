import type { RadarScores } from "../../shared/types";

interface Props {
  data: RadarScores;
  compare?: RadarScores;
  size?: number;
  color?: string;
  labels?: Array<keyof RadarScores>;
}

export default function RadarChart({
  data,
  compare,
  size = 320,
  color = "#2563eb",
  labels,
}: Props) {
  const keys = (labels ?? (Object.keys(data) as Array<keyof RadarScores>)) as Array<keyof RadarScores>;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 44;
  const angle = (i: number) => (Math.PI * 2 * i) / keys.length - Math.PI / 2;
  const point = (i: number, v: number) => {
    const rr = (r * v) / 100;
    return [cx + rr * Math.cos(angle(i)), cy + rr * Math.sin(angle(i))] as const;
  };

  const polygon = (src: RadarScores) =>
    keys
      .map((k, i) => {
        const [x, y] = point(i, src[k] ?? 0);
        return `${x},${y}`;
      })
      .join(" ");

  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <div className="flex items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <radialGradient id="radar-fill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0.05" />
          </radialGradient>
          <linearGradient id="radar-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>

        {rings.map((p, idx) => (
          <polygon
            key={idx}
            points={keys
              .map((_, i) => {
                const [x, y] = point(i, p * 100);
                return `${x},${y}`;
              })
              .join(" ")}
            fill="none"
            stroke="#e9edf5"
            strokeWidth="1"
          />
        ))}

        {keys.map((_, i) => {
          const [x, y] = point(i, 100);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="#e9edf5"
              strokeWidth="1"
            />
          );
        })}

        {compare && (
          <polygon
            points={polygon(compare)}
            fill={color}
            fillOpacity="0.08"
            stroke={color}
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        )}

        <polygon
          points={polygon(data)}
          fill="url(#radar-fill)"
          stroke="url(#radar-stroke)"
          strokeWidth="2"
        />

        {keys.map((k, i) => {
          const [x, y] = point(i, data[k] ?? 0);
          return (
            <circle
              key={k}
              cx={x}
              cy={y}
              r="4"
              fill="white"
              stroke="url(#radar-stroke)"
              strokeWidth="2"
            />
          );
        })}

        {keys.map((k, i) => {
          const [lx, ly] = point(i, 118);
          return (
            <g key={k}>
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-ink-600"
                style={{ fontSize: 11, fontWeight: 600 }}
              >
                {k}
              </text>
              <text
                x={lx}
                y={ly + 14}
                textAnchor="middle"
                className="fill-ink-400"
                style={{ fontSize: 10 }}
              >
                {data[k]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
