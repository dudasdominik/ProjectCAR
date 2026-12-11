import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color?: string;
  description?: string;
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  color = "text-primary",
  description,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border
                    bg-surface p-5">

      <div className={`flex h-11 w-11 items-center
                       justify-center rounded-xl
                       bg-background ${color}`}>
        <Icon size={23} />
      </div>

      <p className="mt-4 text-3xl font-bold">
        {value}
      </p>

      <p className="mt-2 text-sm text-text-secondary">
        {label}
      </p>

      {description && (
        <p className="mt-2 text-xs text-text-secondary">
          {description}
        </p>
      )}

    </div>
  );
}