const CELL = 11;
const GAP = 3;
const LEVELS = [1, 4, 8, 15];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Heatmap({ days }: { days: [string, number][] }) {
  const counts = new Map(days.map(([date, n]) => [date, n]));
  const start = new Date("2026-01-01T00:00:00Z");
  const offset = start.getUTCDay();
  const cells = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(start.getTime() + i * 86400000).toISOString().slice(0, 10);
    const n = counts.get(date) ?? 0;
    const slot = i + offset;
    return { date, n, x: Math.floor(slot / 7), y: slot % 7, level: LEVELS.filter((t) => n >= t).length };
  });
  const weeks = cells[cells.length - 1].x + 1;
  const step = CELL + GAP;
  const top = 16;

  return (
    <div className="heat">
      <svg viewBox={`0 0 ${weeks * step} ${top + 7 * step}`} role="img" aria-label="Public GitHub commits per day in 2026">
        {MONTHS.map((m, i) => {
          const first = cells.find((c) => c.date.slice(5, 7) === String(i + 1).padStart(2, "0"));
          return first ? <text key={m} x={first.x * step} y={10} fontSize={9} fill="var(--muted)">{m}</text> : null;
        })}
        {cells.map((c) => (
          <rect key={c.date} x={c.x * step} y={top + c.y * step} width={CELL} height={CELL} rx={2} fill={`var(--heat-${c.level})`}>
            <title>{`${c.date}: ${c.n} verified public commits`}</title>
          </rect>
        ))}
      </svg>
    </div>
  );
}
