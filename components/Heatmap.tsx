const CELL = 11;
const GAP = 3;
const LEVELS = [1, 4, 8, 15]; // contributions needed for heat-1..heat-4
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Heatmap({ days }: { days: [string, number][] }) {
  const offset = new Date(days[0][0] + "T00:00:00Z").getUTCDay(); // weekday of Jan 1, Sunday = 0
  const cells = days.map(([date, n], i) => {
    const slot = i + offset;
    const level = LEVELS.filter((t) => n >= t).length;
    return { date, n, x: Math.floor(slot / 7), y: slot % 7, level };
  });
  const weeks = cells.at(-1)!.x + 1;
  const step = CELL + GAP;
  const top = 16;

  return (
    <div className="heat">
      <svg viewBox={`0 0 ${weeks * step} ${top + 7 * step}`} role="img" aria-label="Contributions per day in 2026">
        {MONTHS.map((m, i) => {
          const first = cells.find((c) => c.date.slice(5, 7) === String(i + 1).padStart(2, "0"));
          return first ? (
            <text key={m} x={first.x * step} y={10} fontSize={9} fill="var(--muted)">{m}</text>
          ) : null;
        })}
        {cells.map((c) => (
          <rect key={c.date} x={c.x * step} y={top + c.y * step} width={CELL} height={CELL} rx={2} fill={`var(--heat-${c.level})`}>
            <title>{`${c.date}: ${c.n} contribution${c.n === 1 ? "" : "s"}`}</title>
          </rect>
        ))}
      </svg>
    </div>
  );
}
