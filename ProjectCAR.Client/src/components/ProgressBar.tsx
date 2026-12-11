interface ProgressBarProps {
  value: number;
  color?: string;
}

export default function ProgressBar({
  value,
  color = "bg-primary",
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2.5 overflow-hidden rounded-full
                 bg-background"
    >
      <div
        className={`h-full rounded-full transition-all
                    duration-500 ${color}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}