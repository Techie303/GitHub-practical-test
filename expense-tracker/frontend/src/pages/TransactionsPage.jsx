import { useState } from "react";
import {
  Search,
  Pencil,
  Trash2,
  Loader2,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import {
  formatCurrency,
  formatDate,
  toDateInputValue,
} from "../utils/formatters";
import { calculateTotals } from "../utils/calculations";

function TransactionsPage({
  transactions,
  categories,
  currency,
  onEdit,
  onDelete,
  deletingId,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filteredTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      const txCategoryId = tx.category?._id || tx.category;
      if (categoryFilter !== "all" && txCategoryId !== categoryFilter) {
        return false;
      }

      const txDay = toDateInputValue(tx.date);
      if (startDate && txDay < startDate) return false;
      if (endDate && txDay > endDate) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const categoryName = tx.category?.name?.toLowerCase() || "";
        return (
          tx.title.toLowerCase().includes(query) ||
          categoryName.includes(query) ||
          (tx.note && tx.note.toLowerCase().includes(query))
        );
      }
      return true;
    });

  const { totalIncome, totalExpenses, balance } =
    calculateTotals(filteredTransactions);

  function resetFilters() {
    setSearchQuery("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setStartDate("");
    setEndDate("");
  }

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <section className="card space-y-3 p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="form-input pl-9"
              placeholder="Search title, category, or note..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search transactions"
            />
          </div>

          <div className="md:col-span-3">
            <select
              className="form-input"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              aria-label="Filter by transaction type"
            >
              <option value="all">All types</option>
              <option value="income">Income only</option>
              <option value="expense">Expenses only</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              className="form-input"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date range filters */}
        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 md:grid-cols-12">
          <div className="md:col-span-4">
            <label
              htmlFor="filter-start-date"
              className="mb-1 block text-xs font-medium text-muted"
            >
              From date
            </label>
            <input
              id="filter-start-date"
              type="date"
              className="form-input"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="filter-end-date"
              className="mb-1 block text-xs font-medium text-muted"
            >
              To date
            </label>
            <input
              id="filter-end-date"
              type="date"
              className="form-input"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>

          <div className="flex justify-end md:col-span-4">
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary w-full sm:w-auto"
            >
              Reset filters
            </button>
          </div>
        </div>

        {/* Filtered totals summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-xs text-muted">
          <span>
            Showing{" "}
            <strong className="text-ink">{filteredTransactions.length}</strong>{" "}
            of {transactions.length} transactions
          </span>
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span>
              Income:{" "}
              <strong className="text-emerald-700">
                +{formatCurrency(totalIncome, currency)}
              </strong>
            </span>
            <span>
              Expenses:{" "}
              <strong className="text-ink">
                -{formatCurrency(totalExpenses, currency)}
              </strong>
            </span>
            <span>
              Net:{" "}
              <strong
                className={balance >= 0 ? "text-emerald-700" : "text-red-600"}
              >
                {formatCurrency(balance, currency)}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Transactions table / list */}
      <section className="card overflow-hidden">
        {transactions.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm font-medium text-ink">
              No transactions recorded yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Click &ldquo;Add Transaction&rdquo; to create your first entry.
            </p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm font-medium text-ink">
              No matching transactions
            </p>
            <p className="mt-1 text-xs text-muted">
              Try adjusting your search, date range, or active filters.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-slate-50/70 text-xs font-medium text-muted">
                    <th className="px-5 py-3">Transaction</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredTransactions.map((tx) => {
                    const isIncome = tx.type === "income";
                    const isDeleting = deletingId === tx._id;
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
                            <div>
                              <p className="font-medium text-ink">{tx.title}</p>
                              {tx.note && (
                                <p className="text-xs text-muted">{tx.note}</p>
                              )}
                            </div>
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
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit(tx)}
                              disabled={isDeleting}
                              className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                              aria-label={`Edit ${tx.title}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(tx._id)}
                              disabled={isDeleting}
                              className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                              aria-label={`Delete ${tx.title}`}
                            >
                              {isDeleting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <ul className="divide-y divide-line sm:hidden">
              {filteredTransactions.map((tx) => {
                const isIncome = tx.type === "income";
                const isDeleting = deletingId === tx._id;
                const categoryName = tx.category?.name || "Uncategorized";
                return (
                  <li key={tx._id} className="px-4 py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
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
                          <p className="text-xs text-muted">
                            {categoryName} · {formatDate(tx.date)}
                          </p>
                          {tx.note && (
                            <p className="mt-0.5 truncate text-xs text-slate-400">
                              {tx.note}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span
                          className={`text-sm font-semibold tabular-nums ${
                            isIncome ? "text-emerald-700" : "text-ink"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {formatCurrency(tx.amount, currency)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(tx)}
                            disabled={isDeleting}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                            aria-label={`Edit ${tx.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(tx._id)}
                            disabled={isDeleting}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            aria-label={`Delete ${tx.title}`}
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

export default TransactionsPage;
