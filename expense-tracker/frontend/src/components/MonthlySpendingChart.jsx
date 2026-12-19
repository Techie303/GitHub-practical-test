import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatCurrency, formatShortCurrency } from "../utils/formatters";

function MonthlySpendingChart({
  data,
  currency,
  showIncome = false,
  subtitle = "Last 6 months (Jul – Dec 2026)",
}) {
  return (
    <section className="card flex min-w-0 flex-col p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-ink">
            {showIncome
              ? "Income vs. Expenses"
              : "Monthly Spending Overview"}
          </h2>
          <p className="text-xs text-muted">{subtitle}</p>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted">
          {showIncome && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
              Income
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <span
              className={`h-2.5 w-2.5 rounded-sm ${
                showIncome ? "bg-slate-400" : "bg-emerald-600"
              }`}
            />
            Expenses
          </span>
        </div>
      </div>

      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
            barGap={6}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#eef2f6"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 12 }}
              tickFormatter={(val) => formatShortCurrency(val, currency)}
            />
            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              formatter={(value, name) => [
                formatCurrency(value, currency),
                name === "income" ? "Income" : "Expenses",
              ]}
              contentStyle={{
                borderRadius: "8px",
                border: "1px solid #e5e7eb",
                fontSize: "12px",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.06)",
              }}
            />
            {showIncome && (
              <Bar
                dataKey="income"
                fill="#059669"
                radius={[5, 5, 0, 0]}
                maxBarSize={28}
              />
            )}
            <Bar
              dataKey="expenses"
              fill={showIncome ? "#94a3b8" : "#059669"}
              radius={[5, 5, 0, 0]}
              maxBarSize={showIncome ? 28 : 38}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default MonthlySpendingChart;
