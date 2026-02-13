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
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = score !== null ? (score / 100) * circumference : 0;
  const offset = circumference - progress;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className="stroke-muted"
          strokeWidth={8}
        />
        {score !== null && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            className={getStrokeColor(score)}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        )}
      </svg>
      <div className="absolute flex flex-col items-center">
        {score !== null ? (
          <span className={`text-3xl font-bold ${getScoreColor(score)}`}>
            {score}
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">N/A</span>
        )}
      </div>
    </div>
  );
}
