import { Menu, Plus } from "lucide-react";

const PAGE_TITLES = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Overview of your balances, spending, and recent activity",
  },
  transactions: {
    title: "Transactions",
    subtitle: "Search, filter, and review your complete transaction history",
  },
  categories: {
    title: "Categories",
    subtitle: "Monthly spending limits grouped by category",
  },
  reports: {
    title: "Reports",
    subtitle: "Trends and breakdowns across your finances",
  },
  settings: {
    title: "Settings",
    subtitle: "Manage your profile, currency, and alert preferences",
  },
};

function Header({ activePage, onOpenSidebar, onOpenAddModal }) {
  const pageInfo = PAGE_TITLES[activePage] || PAGE_TITLES.dashboard;

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg border border-line p-2 text-slate-600 hover:bg-slate-50 hover:text-ink lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold text-ink sm:text-xl">
            {pageInfo.title}
          </h1>
          <p className="hidden truncate text-xs text-muted sm:block">
            {pageInfo.subtitle}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenAddModal}
        className="btn-primary shrink-0"
      >
        <Plus className="h-4 w-4" />
        <span className="hidden sm:inline">Add Transaction</span>
        <span className="sm:hidden">Add</span>
      </button>
    </header>
  );
}

export default Header;
