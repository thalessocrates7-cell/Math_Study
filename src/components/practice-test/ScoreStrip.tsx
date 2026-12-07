/**
 * The predictor's picture: the exam's 0–100 scale cut into grade bands (F under 60, then D, C, B,
 * A by tens), with the likely range shaded and the middle estimate marked. Plain HTML and CSS, so
 * it renders on the server and reads well in both looks.
 */
const BANDS = [
  { grade: "F", from: 0, to: 60 },
  { grade: "D", from: 60, to: 70 },
  { grade: "C", from: 70, to: 80 },
  { grade: "B", from: 80, to: 90 },
  { grade: "A", from: 90, to: 100 },
] as const;

/** `points`: the scale is a 100-point practice final (the label says points, not percent). */
export function ScoreStrip({
  low,
  high,
  median,
  compact = false,
  points = false,
}: {
  low: number;
  high: number;
  median: number;
  compact?: boolean;
  points?: boolean;
}) {
  const lo = Math.max(0, Math.min(100, low));
  const hi = Math.max(lo, Math.min(100, high));
  const mid = Math.max(0, Math.min(100, median));
  return (
    <div
      className={compact ? "score-strip score-strip-compact" : "score-strip"}
      role="img"
      aria-label={points ? `Predicted score about ${mid} of 100 points, likely between ${lo} and ${hi}.` : `Predicted score ${mid}%, likely between ${lo}% and ${hi}%.`}
    >
      <div className="score-track">
        {BANDS.map((b) => (
          <span
            key={b.grade}
            className={`score-band band-${b.grade}`}
            style={{ left: `${b.from}%`, width: `${b.to - b.from}%` }}
            aria-hidden="true"
          />
        ))}
        <span className="score-range" style={{ left: `${lo}%`, width: `${Math.max(1, hi - lo)}%` }} aria-hidden="true" />
        <span className="score-mark" style={{ left: `${mid}%` }} aria-hidden="true" />
      </div>
      {compact ? null : (
        <div className="score-scale" aria-hidden="true">
          {BANDS.map((b) => (
            <span key={b.grade} style={{ left: `${(b.from + b.to) / 2}%` }}>
              {b.grade}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
