import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { toDateInputValue } from "../utils/formatters";

function TransactionModal({
  isOpen,
  onClose,
  categories,
  initialTransaction = null,
  onSave,
}) {
  const isEditing = Boolean(initialTransaction);

  const [type, setType] = useState("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(toDateInputValue());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableCategories = categories.filter((cat) => cat.type === type);

  useEffect(() => {
    if (!isOpen) return;

    if (initialTransaction) {
      const txType = initialTransaction.type || "expense";
      setType(txType);
      setTitle(initialTransaction.title || "");
      setAmount(String(initialTransaction.amount ?? ""));
      setCategoryId(
        initialTransaction.category?._id || initialTransaction.category || ""
      );
      setDate(toDateInputValue(initialTransaction.date));
      setNote(initialTransaction.note || "");
    } else {
      const defaultType = "expense";
      const firstExpense = categories.find((cat) => cat.type === defaultType);
      setType(defaultType);
      setTitle("");
      setAmount("");
      setCategoryId(firstExpense?._id || "");
      setDate(toDateInputValue());
      setNote("");
    }
    setError("");
    setIsSubmitting(false);
  }, [isOpen, initialTransaction, categories]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isSubmitting) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  function handleTypeChange(nextType) {
    setType(nextType);
    const firstMatch = categories.find((cat) => cat.type === nextType);
    setCategoryId(firstMatch?._id || "");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const numericAmount = Number(amount);
    if (!title.trim()) {
      setError("Please enter a transaction title.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Please enter a valid amount greater than 0.");
      return;
    }
    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave(
        {
          title: title.trim(),
          type,
          amount: Math.round(numericAmount * 100) / 100,
          category: categoryId,
          date,
          note: note.trim(),
        },
        initialTransaction?._id || null
      );
      onClose();
    } catch (err) {
      setError(err.message || "Could not save transaction. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[1px]"
      onClick={() => !isSubmitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-modal-title"
    >
      <div
        className="card w-full max-w-md overflow-hidden shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2
            id="transaction-modal-title"
            className="text-base font-semibold text-ink"
          >
            {isEditing ? "Edit Transaction" : "Add Transaction"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg p-1.5 text-muted hover:bg-slate-100 hover:text-ink disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            {["expense", "income"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => handleTypeChange(option)}
                className={`cursor-pointer rounded-md py-2 text-sm font-medium capitalize transition-colors ${
                  type === option
                    ? "bg-white text-ink shadow-xs"
                    : "text-muted hover:text-ink"
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="tx-title"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Title
            </label>
            <input
              id="tx-title"
              type="text"
              className="form-input"
              placeholder={
                type === "expense" ? "e.g. Grocery Store" : "e.g. Monthly Salary"
              }
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tx-amount"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Amount
              </label>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0"
                className="form-input"
                placeholder="0.00"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                className="form-input"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="tx-category"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Category
            </label>
            <select
              id="tx-category"
              className="form-input"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              {availableCategories.length === 0 ? (
                <option value="">No categories available</option>
              ) : (
                availableCategories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="tx-note"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Note <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="tx-note"
              type="text"
              className="form-input"
              placeholder="Short description"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn-secondary disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || availableCategories.length === 0}
              className="btn-primary disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? "Saving..."
                  : isEditing
                    ? "Save Changes"
                    : "Save Transaction"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TransactionModal;
