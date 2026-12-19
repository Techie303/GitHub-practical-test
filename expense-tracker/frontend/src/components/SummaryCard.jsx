import { formatCurrency } from "../utils/formatters";

function SummaryCard({
  title,
  amount,
  currency,
  subtitle,
  icon: Icon,
  tone = "neutral",
}) {
  const iconStyles = {
    accent: "bg-accent-soft text-accent",
    positive: "bg-emerald-50 text-emerald-700",
    neutral: "bg-slate-100 text-slate-600",
  };

  const amountStyles = {
    accent: "text-ink",
    positive: "text-emerald-700",
    neutral: "text-ink",
  };

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">{title}</p>
          <p
            className={`mt-2 truncate text-2xl font-semibold tracking-tight sm:text-[26px] ${
              amountStyles[tone] || amountStyles.neutral
            }`}
          >
            {formatCurrency(amount, currency)}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            iconStyles[tone] || iconStyles.neutral
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {subtitle && <p className="mt-3 text-xs text-muted">{subtitle}</p>}
    </div>
  );
}

export default SummaryCard;
