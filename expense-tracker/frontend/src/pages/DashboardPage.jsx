import { Wallet, TrendingUp, TrendingDown } from "lucide-react";
import SummaryCard from "../components/SummaryCard";
import ExpenseOverviewChart from "../components/ExpenseOverviewChart";
import MonthlySpendingChart from "../components/MonthlySpendingChart";
import RecentTransactions from "../components/RecentTransactions";
import {
  calculateTotals,
  buildExpenseByCategory,
  buildMonthlyOverview,
  formatMonthRangeLabel,
} from "../utils/calculations";

function DashboardPage({ transactions, categories, currency, onNavigate }) {
  const { totalIncome, totalExpenses, balance, incomeCount, expenseCount } =
    calculateTotals(transactions);

  const expenseByCategory = buildExpenseByCategory(transactions, categories);
  const monthlyOverview = buildMonthlyOverview(transactions, 6);

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <section
        aria-label="Financial summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <SummaryCard
          title="Total Balance"
          amount={balance}
          currency={currency}
          subtitle="Total income minus total expenses"
          icon={Wallet}
          tone="accent"
        />
        <SummaryCard
          title="Total Income"
          amount={totalIncome}
          currency={currency}
          subtitle={`${incomeCount} ${incomeCount === 1 ? "income entry" : "income entries"}`}
          icon={TrendingUp}
          tone="positive"
        />
        <SummaryCard
          title="Total Expenses"
          amount={totalExpenses}
          currency={currency}
          subtitle={`${expenseCount} ${expenseCount === 1 ? "expense entry" : "expense entries"}`}
          icon={TrendingDown}
          tone="neutral"
        />
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ExpenseOverviewChart
          data={expenseByCategory}
          totalExpenses={totalExpenses}
          currency={currency}
        />
        <MonthlySpendingChart
          data={monthlyOverview}
          currency={currency}
          subtitle={formatMonthRangeLabel(6)}
        />
      </div>

      {/* Recent Transactions */}
      <RecentTransactions
        transactions={recentTransactions}
        currency={currency}
        onViewAll={() => onNavigate("transactions")}
      />
    </div>
  );
}

export default DashboardPage;
