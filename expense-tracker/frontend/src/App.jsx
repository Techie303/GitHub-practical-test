import { useCallback, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import TransactionModal from "./components/TransactionModal";
import Toast from "./components/Toast";
import LoadingSpinner from "./components/LoadingSpinner";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import TransactionsPage from "./pages/TransactionsPage";
import CategoriesPage from "./pages/CategoriesPage";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import {
  getCurrentUser,
  logoutUser,
  updateUserProfile,
  getCategories,
  createCategory,
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "./services/api";

function App() {
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [dataError, setDataError] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  // Auto-dismiss notifications after 4 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadUserData = useCallback(async () => {
    setIsLoadingData(true);
    setDataError("");
    try {
      const [categoriesRes, transactionsRes] = await Promise.all([
        getCategories(),
        getTransactions(),
      ]);
      setCategories(categoriesRes.categories || []);
      setTransactions(transactionsRes.transactions || []);
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        setCategories([]);
        setTransactions([]);
        showToast("Your session expired. Please sign in again.", "error");
        return;
      }
      setDataError(err.message || "Failed to load your financial data.");
    } finally {
      setIsLoadingData(false);
    }
  }, [showToast]);

  // Check if the user already has a valid HTTP-only session cookie
  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const res = await getCurrentUser();
        if (active) setUser(res.user);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setIsCheckingSession(false);
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, []);

  // Fetch real categories and transactions whenever a user logs in
  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user, loadUserData]);

  function handleAuthSuccess(authenticatedUser, welcomeMessage) {
    setUser(authenticatedUser);
    setActivePage("dashboard");
    showToast(welcomeMessage, "success");
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } catch {
      // Clear local state even if the request encounters a network issue
    } finally {
      setUser(null);
      setCategories([]);
      setTransactions([]);
      setActivePage("dashboard");
      setIsLoggingOut(false);
      showToast("You have been logged out.", "success");
    }
  }

  function handleOpenAddModal() {
    setEditingTransaction(null);
    setIsModalOpen(true);
  }

  function handleOpenEditModal(transaction) {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  }

  async function handleSaveTransaction(payload, existingId) {
    try {
      if (existingId) {
        const res = await updateTransaction(existingId, payload);
        setTransactions((prev) =>
          prev.map((tx) => (tx._id === existingId ? res.transaction : tx))
        );
        showToast("Transaction updated.", "success");
      } else {
        const res = await createTransaction(payload);
        setTransactions((prev) => [res.transaction, ...prev]);
        showToast("Transaction added.", "success");
      }
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        showToast("Your session expired. Please sign in again.", "error");
      }
      throw err;
    }
  }

  async function handleDeleteTransaction(transactionId) {
    setDeletingId(transactionId);
    try {
      await deleteTransaction(transactionId);
      setTransactions((prev) => prev.filter((tx) => tx._id !== transactionId));
      showToast("Transaction deleted.", "success");
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        showToast("Your session expired. Please sign in again.", "error");
        return;
      }
      showToast(err.message || "Could not delete transaction.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSaveProfile(payload) {
    const res = await updateUserProfile(payload);
    setUser(res.user);
    showToast("Settings saved.", "success");
  }

  async function handleCreateCategory(payload) {
    try {
      const res = await createCategory(payload);
      setCategories((prev) =>
        [...prev, res.category].sort((a, b) => a.name.localeCompare(b.name))
      );
      showToast(`Category "${res.category.name}" created.`, "success");
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        showToast("Your session expired. Please sign in again.", "error");
      }
      throw err;
    }
  }

  if (isCheckingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner label="Checking your session..." />
      </main>
    );
  }

  if (!user) {
    return (
      <>
        <AuthPage onAuthSuccess={handleAuthSuccess} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  function renderActivePage() {
    if (isLoadingData) {
      return <LoadingSpinner label="Loading your financial data..." />;
    }

    if (dataError) {
      return (
        <div className="card mx-auto max-w-md p-6 text-center">
          <p className="text-sm font-medium text-ink">Unable to load data</p>
          <p className="mt-1 text-xs text-muted">{dataError}</p>
          <button
            type="button"
            onClick={loadUserData}
            className="btn-primary mt-4"
          >
            Try Again
          </button>
        </div>
      );
    }

    switch (activePage) {
      case "transactions":
        return (
          <TransactionsPage
            transactions={transactions}
            categories={categories}
            currency={user.currency}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteTransaction}
            deletingId={deletingId}
          />
        );
      case "categories":
        return (
          <CategoriesPage
            transactions={transactions}
            categories={categories}
            currency={user.currency}
            onCreateCategory={handleCreateCategory}
          />
        );
      case "reports":
        return (
          <ReportsPage
            transactions={transactions}
            categories={categories}
            currency={user.currency}
            monthlyBudget={user.monthlyBudget}
          />
        );
      case "settings":
        return (
          <SettingsPage user={user} onSaveProfile={handleSaveProfile} />
        );
      case "dashboard":
      default:
        return (
          <DashboardPage
            transactions={transactions}
            categories={categories}
            currency={user.currency}
            onNavigate={setActivePage}
          />
        );
    }
  }

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userName={user.name}
        userEmail={user.email}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activePage={activePage}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddModal={handleOpenAddModal}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {renderActivePage()}
        </main>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        categories={categories}
        initialTransaction={editingTransaction}
        onSave={handleSaveTransaction}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default App;
