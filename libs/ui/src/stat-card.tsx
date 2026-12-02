import { compactNumber } from "@portfolio/utils";

export type StatCardProps = {
  label: string;
  value: number | string;
  hint?: string;
};

export function StatCard({ label, value, hint = "" }: StatCardProps) {
  const display = typeof value === "number" ? compactNumber(value) : value;
  return (
    <div className="stat-card">
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{display}</strong>
      {hint ? <span className="stat-card__hint">{hint}</span> : null}
    </div>
  );
}
