import { useState } from "react";
import MonthlySpendingChart from "../components/MonthlySpendingChart";
import ExpenseOverviewChart from "../components/ExpenseOverviewChart";
import {
  calculateTotals,
  buildExpenseByCategory,
  buildMonthlyOverview,
  formatMonthRangeLabel,
  roundCurrency,
} from "../utils/calculations";
import { formatCurrency } from "../utils/formatters";

function ReportsPage({ transactions, categories, currency, monthlyBudget }) {
  const [period, setPeriod] = useState(6);

  const displayedMonths = buildMonthlyOverview(transactions, period);
  const { totalIncome, totalExpenses, balance } = calculateTotals(transactions);

  const totalPeriodIncome = roundCurrency(
    displayedMonths.reduce((sum, m) => sum + m.income, 0)
  );
  const totalPeriodExpenses = roundCurrency(
    displayedMonths.reduce((sum, m) => sum + m.expenses, 0)
  );

  const savingsRate =
    totalPeriodIncome > 0
      ? Math.round(
          ((totalPeriodIncome - totalPeriodExpenses) / totalPeriodIncome) * 100
        )
      : 0;
  const averageMonthlySpend =
    displayedMonths.length > 0
      ? roundCurrency(totalPeriodExpenses / displayedMonths.length)
      : 0;

  const categoryBreakdown = buildExpenseByCategory(transactions, categories).map(
    (item) => ({
      ...item,
      share: totalExpenses > 0 ? (item.amount / totalExpenses) * 100 : 0,
    })
  );

  const topCategory = categoryBreakdown[0];
  const currentMonthExpenses =
    displayedMonths[displayedMonths.length - 1]?.expenses || 0;
  const budgetRemaining = roundCurrency(monthlyBudget - currentMonthExpenses);

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">
            Financial Reports &amp; Monthly Summaries
          </h2>
          <p className="text-xs text-muted">
            Calculated live from your recorded transactions
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-line bg-white p-1">
          {[3, 6, 12].map((months) => (
            <button
              key={months}
              type="button"
              onClick={() => setPeriod(months)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                period === months
                  ? "bg-accent-soft text-accent"
                  : "text-muted hover:text-ink"
              }`}
            >
              {months}M
            </button>
          ))}
        </div>
      </div>

      {/* Insight Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs font-medium text-muted">Total Income</p>
          <p className="mt-1.5 truncate text-lg font-semibold text-emerald-700 tabular-nums">
            {formatCurrency(totalIncome, currency)}
          </p>
        </div>

        <div className="card p-4">
          <p className="text-xs font-medium text-muted">Total Expenses</p>
          <p className="mt-1.5 truncate text-lg font-semibold text-ink tabular-nums">
            {formatCurrency(totalExpenses, currency)}
          </p>
        </div>

        <div className="card p-4">
          <p className="text-xs font-medium text-muted">Net Balance</p>
          <p
            className={`mt-1.5 truncate text-lg font-semibold tabular-nums ${
              balance >= 0 ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {formatCurrency(balance, currency)}
          </p>
        </div>

        <div className="card p-4">
          <p className="text-xs font-medium text-muted">Savings Rate ({period}M)</p>
          <p className="mt-1.5 text-lg font-semibold text-emerald-700 tabular-nums">
            {savingsRate}%
          </p>
        </div>

        <div className="card p-4">
          <p className="text-xs font-medium text-muted">Avg. Monthly Spend</p>
          <p className="mt-1.5 truncate text-lg font-semibold text-ink tabular-nums">
            {formatCurrency(averageMonthlySpend, currency)}
          </p>
        </div>

        <div className="card p-4">
          <p className="text-xs font-medium text-muted">Budget Left (This Mo)</p>
          <p
            className={`mt-1.5 truncate text-lg font-semibold tabular-nums ${
              budgetRemaining >= 0 ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {formatCurrency(budgetRemaining, currency)}
          </p>
        </div>
      </section>

      {/* Income vs Expenses Chart */}
      <MonthlySpendingChart
        data={displayedMonths}
        currency={currency}
        showIncome
        subtitle={formatMonthRangeLabel(period)}
      />

      {/* Category-wise Breakdown (Donut + Bars) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ExpenseOverviewChart
          data={categoryBreakdown}
          totalExpenses={totalExpenses}
          currency={currency}
        />

        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Category Breakdown
              </h2>
              <p className="text-xs text-muted">
                {topCategory
                  ? `Top category: ${topCategory.name} (${formatCurrency(topCategory.amount, currency)})`
                  : "Share of total recorded expenses"}
              </p>
            </div>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">
              No expense records available yet.
            </p>
          ) : (
            <ul className="space-y-4">
              {categoryBreakdown.map((item) => (
                <li key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-ink">
                      {item.name}{" "}
                      <span className="text-xs font-normal text-muted">
                        ({item.count} {item.count === 1 ? "entry" : "entries"})
                      </span>
                    </span>
                    <span className="tabular-nums text-muted">
                      <strong className="text-ink">
                        {formatCurrency(item.amount, currency)}
                      </strong>{" "}
                      ({Math.round(item.share)}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.round(item.share)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Monthly Expense Summary Table */}
      <section className="card overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold text-ink">
            Monthly Expense Summary
          </h2>
          <p className="text-xs text-muted">{formatMonthRangeLabel(period)}</p>
        </div>

        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-slate-50/70 text-xs font-medium text-muted">
                <th className="px-5 py-3">Month</th>
                <th className="px-5 py-3 text-right">Entries</th>
                <th className="px-5 py-3 text-right">Income</th>
                <th className="px-5 py-3 text-right">Expenses</th>
                <th className="px-5 py-3 text-right">Net Savings</th>
                <th className="px-5 py-3 text-right">Savings Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[...displayedMonths].reverse().map((row) => (
                <tr key={row.key} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-medium text-ink">
                    {row.fullLabel}
                  </td>
                  <td className="px-5 py-3 text-right text-muted tabular-nums">
                    {row.count}
                  </td>
                  <td className="px-5 py-3 text-right text-emerald-700 tabular-nums">
                    {formatCurrency(row.income, currency)}
                  </td>
                  <td className="px-5 py-3 text-right text-ink tabular-nums">
                    {formatCurrency(row.expenses, currency)}
                  </td>
                  <td
                    className={`px-5 py-3 text-right font-medium tabular-nums ${
                      row.net >= 0 ? "text-emerald-700" : "text-red-600"
                    }`}
                  >
                    {formatCurrency(row.net, currency)}
                  </td>
                  <td className="px-5 py-3 text-right text-muted tabular-nums">
                    {row.income > 0 ? `${row.savingsRate}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile summary cards */}
        <ul className="divide-y divide-line sm:hidden">
          {[...displayedMonths].reverse().map((row) => (
            <li key={row.key} className="space-y-1.5 px-4 py-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">
                  {row.fullLabel}
                </span>
                <span className="text-muted">
                  {row.count} {row.count === 1 ? "entry" : "entries"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 tabular-nums">
                <div>
                  <p className="text-muted">Income</p>
                  <p className="font-medium text-emerald-700">
                    {formatCurrency(row.income, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-muted">Expenses</p>
                  <p className="font-medium text-ink">
                    {formatCurrency(row.expenses, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-muted">Net</p>
                  <p
                    className={`font-medium ${
                      row.net >= 0 ? "text-emerald-700" : "text-red-600"
                    }`}
                  >
                    {formatCurrency(row.net, currency)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default ReportsPage;
