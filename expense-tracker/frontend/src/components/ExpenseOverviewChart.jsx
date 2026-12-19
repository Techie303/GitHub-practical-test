import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { formatCurrency } from "../utils/formatters";

function ExpenseOverviewChart({ data, totalExpenses, currency }) {
  return (
    <section className="card flex min-w-0 flex-col p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-ink">Expense Overview</h2>
        <p className="text-xs text-muted">Breakdown by spending category</p>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-12 text-sm text-muted">
          No expense data to display yet.
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center gap-5">
          <div className="relative h-44 w-full max-w-[180px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value, currency)}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    fontSize: "12px",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.06)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] font-medium text-muted">Total</span>
              <span className="text-sm font-semibold text-ink">
                {formatCurrency(totalExpenses, currency)}
              </span>
            </div>
          </div>

          <ul className="grid w-full grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {data.map((item) => {
              const percent =
                totalExpenses > 0
                  ? Math.round((item.amount / totalExpenses) * 100)
                  : 0;
              return (
                <li
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-slate-700">{item.name}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                    <span className="text-muted">{percent}%</span>
                    <span className="font-medium text-ink">
                      {formatCurrency(item.amount, currency)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

export default ExpenseOverviewChart;
