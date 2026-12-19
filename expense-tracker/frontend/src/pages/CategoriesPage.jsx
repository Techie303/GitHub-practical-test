import { useState } from "react";
import {
  Home,
  Utensils,
  Car,
  HeartPulse,
  Film,
  ShoppingBag,
  Briefcase,
  Laptop,
  Tag,
  Plus,
} from "lucide-react";
import AddCategoryModal from "../components/AddCategoryModal";
import { formatCurrency } from "../utils/formatters";
import { roundCurrency } from "../utils/calculations";

const CATEGORY_ICONS = {
  Housing: Home,
  "Food & Dining": Utensils,
  Transportation: Car,
  Healthcare: HeartPulse,
  Entertainment: Film,
  Shopping: ShoppingBag,
  Salary: Briefcase,
  Freelance: Laptop,
};

function CategoriesPage({
  transactions,
  categories,
  currency,
  onCreateCategory,
}) {
  const [isAddOpen, setIsAddOpen] = useState(false);

  const expenseCategories = categories.filter((cat) => cat.type === "expense");
  const incomeCategories = categories.filter((cat) => cat.type === "income");

  function getCategoryStats(categoryId, type) {
    const matching = transactions.filter((tx) => {
      const txCategoryId = tx.category?._id || tx.category;
      return txCategoryId === categoryId && tx.type === type;
    });
    const total = roundCurrency(
      matching.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0)
    );
    return { count: matching.length, total };
  }

  return (
    <div className="space-y-8">
      {/* Expense Categories */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">
              Expense Categories
            </h2>
            <p className="text-xs text-muted">
              Track default and custom categories against monthly limits
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="btn-secondary"
          >
            <Plus className="h-4 w-4" />
            <span>New Category</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {expenseCategories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.name] || Tag;
            const color = cat.color || "#059669";
            const { count, total } = getCategoryStats(cat._id, "expense");
            const percentUsed = cat.budget
              ? Math.min(Math.round((total / cat.budget) * 100), 100)
              : 0;
            const isOverBudget = cat.budget && total > cat.budget;

            return (
              <div key={cat._id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `${color}18`,
                        color,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-ink">
                          {cat.name}
                        </h3>
                        {cat.isDefault === false && (
                          <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
                            Custom
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted">
                        {count} {count === 1 ? "transaction" : "transactions"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                    {formatCurrency(total, currency)}
                  </span>
                </div>

                {cat.description && (
                  <p className="mt-3 text-xs text-muted">{cat.description}</p>
                )}

                {cat.budget !== null && cat.budget !== undefined && (
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted">
                        Budget: {formatCurrency(cat.budget, currency)}
                      </span>
                      <span
                        className={`font-medium ${
                          isOverBudget ? "text-red-600" : "text-emerald-700"
                        }`}
                      >
                        {cat.budget > 0
                          ? `${Math.round((total / cat.budget) * 100)}% used`
                          : "No limit"}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${percentUsed}%`,
                          backgroundColor: isOverBudget ? "#dc2626" : color,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Income Categories */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-ink">
            Income Categories
          </h2>
          <p className="text-xs text-muted">
            Active sources contributing to your balance
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {incomeCategories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.name] || Briefcase;
            const { count, total } = getCategoryStats(cat._id, "income");

            return (
              <div key={cat._id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-ink">
                          {cat.name}
                        </h3>
                        {cat.isDefault === false && (
                          <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
                            Custom
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted">
                        {count} {count === 1 ? "deposit" : "deposits"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-emerald-700">
                    +{formatCurrency(total, currency)}
                  </span>
                </div>
                {cat.description && (
                  <p className="mt-3 text-xs text-muted">{cat.description}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <AddCategoryModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCreate={onCreateCategory}
      />
    </div>
  );
}

export default CategoriesPage;
