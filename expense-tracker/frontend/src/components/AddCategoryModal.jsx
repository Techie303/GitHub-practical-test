import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";

const COLOR_OPTIONS = [
  { label: "Deep Emerald", value: "#047857" },
  { label: "Emerald", value: "#059669" },
  { label: "Mint", value: "#10b981" },
  { label: "Teal", value: "#0d9488" },
  { label: "Slate", value: "#64748b" },
  { label: "Cool Grey", value: "#94a3b8" },
];

function AddCategoryModal({ isOpen, onClose, onCreate }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("expense");
  const [budget, setBudget] = useState("");
  const [color, setColor] = useState("#059669");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setName("");
    setType("expense");
    setBudget("");
    setColor("#059669");
    setDescription("");
    setError("");
    setIsSubmitting(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isSubmitting) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Category name must be at least 2 characters long.");
      return;
    }

    let parsedBudget = null;
    if (type === "expense" && budget.trim() !== "") {
      parsedBudget = Number(budget);
      if (!Number.isFinite(parsedBudget) || parsedBudget < 0) {
        setError("Monthly budget must be a valid non-negative number.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await onCreate({
        name: name.trim(),
        type,
        budget: type === "expense" ? parsedBudget : null,
        color,
        description: description.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || "Could not create category.");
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
      aria-labelledby="add-category-title"
    >
      <div
        className="card w-full max-w-md overflow-hidden shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2
            id="add-category-title"
            className="text-base font-semibold text-ink"
          >
            New Custom Category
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
                onClick={() => setType(option)}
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
              htmlFor="cat-name"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Category Name
            </label>
            <input
              id="cat-name"
              type="text"
              className="form-input"
              placeholder={type === "expense" ? "e.g. Pets, Education" : "e.g. Bonus"}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          {type === "expense" && (
            <div>
              <label
                htmlFor="cat-budget"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Monthly Budget{" "}
                <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="cat-budget"
                type="number"
                step="1"
                min="0"
                className="form-input"
                placeholder="e.g. 200"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
              />
            </div>
          )}

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              Color
            </span>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((swatch) => {
                const selected = color === swatch.value;
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    onClick={() => setColor(swatch.value)}
                    aria-label={swatch.label}
                    aria-pressed={selected}
                    className={`h-8 w-8 cursor-pointer rounded-full border-2 transition-transform ${
                      selected
                        ? "scale-110 border-ink ring-2 ring-slate-200"
                        : "border-white shadow-xs hover:scale-105"
                    }`}
                    style={{ backgroundColor: swatch.value }}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="cat-description"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Description{" "}
              <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="cat-description"
              type="text"
              className="form-input"
              placeholder="What belongs in this category?"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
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
              disabled={isSubmitting}
              className="btn-primary disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isSubmitting ? "Creating..." : "Create Category"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCategoryModal;
