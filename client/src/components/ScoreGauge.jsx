export default function ScoreGauge({ score = 0, size = 160 }) {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (s) => {
    if (s >= 80) return '#22c55e';
    if (s >= 60) return '#f59e0b';
    if (s >= 40) return '#f97316';
    return '#ef4444';
  };

  const getLabel = (s) => {
    if (s >= 80) return 'Excellent';
    if (s >= 60) return 'Good';
    if (s >= 40) return 'Average';
    return 'Needs Work';
  };

  return (
    <div className="score-gauge" style={{ width: size, height: size }}>
      <svg className="score-gauge__svg" width={size} height={size}>
        <circle
          className="score-gauge__bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
        />
        <circle
          className="score-gauge__fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getColor(score)}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="score-gauge__text">
        <span className="score-gauge__number" style={{ color: getColor(score) }}>
          {score}
        </span>
        <span className="score-gauge__label">{getLabel(score)}</span>
      </div>
    </div>
  );
}
