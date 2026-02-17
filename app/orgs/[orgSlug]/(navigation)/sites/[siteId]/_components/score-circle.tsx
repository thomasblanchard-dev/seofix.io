function getScoreColor(score: number) {
  if (score >= 80) return "text-green-600";
  if (score >= 50) return "text-yellow-600";
  return "text-red-600";
}

function getStrokeColor(score: number) {
  if (score >= 80) return "stroke-green-600";
  if (score >= 50) return "stroke-yellow-600";
  return "stroke-red-600";
}

type ScoreCircleProps = {
  score: number | null;
  size?: number;
};

export function ScoreCircle({ score, size = 120 }: ScoreCircleProps) {
  const strokeWidth = Math.max(3, size * 0.07);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = score !== null ? (score / 100) * circumference : 0;
  const offset = circumference - progress;
  const fontSize = size * 0.3;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className="stroke-muted"
          strokeWidth={strokeWidth}
        />
        {score !== null && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            className={getStrokeColor(score)}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        )}
      </svg>
      <div className="absolute flex flex-col items-center">
        {score !== null ? (
          <span
            className={`font-bold ${getScoreColor(score)}`}
            style={{ fontSize }}
          >
            {score}
          </span>
        ) : (
          <span
            className="text-muted-foreground"
            style={{ fontSize: fontSize * 0.6 }}
          >
            N/A
          </span>
        )}
      </div>
    </div>
  );
}
