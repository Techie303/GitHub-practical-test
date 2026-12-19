import { ArrowDownLeft, ArrowUpRight, ChevronRight } from "lucide-react";
import { formatCurrency, formatDate } from "../utils/formatters";

function RecentTransactions({ transactions, currency, onViewAll }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-ink">
            Recent Transactions
          </h2>
          <p className="text-xs text-muted">Your latest recorded activity</p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-accent transition-colors hover:bg-accent-soft"
        >
          <span>View all</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-medium text-ink">No transactions yet</p>
          <p className="mt-1 text-xs text-muted">
            Click &ldquo;Add Transaction&rdquo; above to record your first income or expense.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet table */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-slate-50/70 text-xs font-medium text-muted">
                  <th className="px-5 py-3">Transaction</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {transactions.map((tx) => {
                  const isIncome = tx.type === "income";
                  const categoryName = tx.category?.name || "Uncategorized";
                  const categoryColor = tx.category?.color || "#64748b";
                  return (
                    <tr
                      key={tx._id}
                      className="transition-colors hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              isIncome
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {isIncome ? (
                              <ArrowDownLeft className="h-4 w-4" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4" />
                            )}
                          </span>
                          <span className="font-medium text-ink">
                            {tx.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: categoryColor }}
                          />
                          {categoryName}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-muted">
                        {formatDate(tx.date)}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-medium tabular-nums ${
                          isIncome ? "text-emerald-700" : "text-ink"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(tx.amount, currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <ul className="divide-y divide-line sm:hidden">
            {transactions.map((tx) => {
              const isIncome = tx.type === "income";
              const categoryName = tx.category?.name || "Uncategorized";
              return (
                <li
                  key={tx._id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isIncome
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {tx.title}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {categoryName} · {formatDate(tx.date)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-semibold tabular-nums ${
                      isIncome ? "text-emerald-700" : "text-ink"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(tx.amount, currency)}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

export default RecentTransactions;
