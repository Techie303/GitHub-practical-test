import { useEffect, useState } from "react";
import { Loader2, Check } from "lucide-react";

function SettingsPage({ user, onSaveProfile }) {
  const [name, setName] = useState(user.name || "");
  const [currency, setCurrency] = useState(user.currency || "USD");
  const [monthlyBudget, setMonthlyBudget] = useState(
    String(user.monthlyBudget ?? 3000)
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setName(user.name || "");
    setCurrency(user.currency || "USD");
    setMonthlyBudget(String(user.monthlyBudget ?? 3000));
  }, [user]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaved(false);

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters long.");
      return;
    }

    const numericBudget = Number(monthlyBudget);
    if (!Number.isFinite(numericBudget) || numericBudget < 0) {
      setError("Monthly budget must be a valid non-negative number.");
      return;
    }

    setIsSaving(true);
    try {
      await onSaveProfile({
        name: name.trim(),
        currency,
        monthlyBudget: numericBudget,
      });
      setSaved(true);
    } catch (err) {
      setError(err.message || "Could not save settings.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {/* Profile Settings */}
      <section className="card space-y-4 p-5">
        <div>
          <h2 className="text-base font-semibold text-ink">Profile</h2>
          <p className="text-xs text-muted">
            Your account details stored securely in the database
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-name"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="settings-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setSaved(false);
              }}
            />
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Email Address
            </label>
            <input
              id="settings-email"
              type="email"
              className="form-input bg-slate-50 text-muted"
              value={user.email || ""}
              disabled
            />
          </div>
        </div>
      </section>

      {/* Preferences */}
      <section className="card space-y-4 p-5">
        <div>
          <h2 className="text-base font-semibold text-ink">Preferences</h2>
          <p className="text-xs text-muted">
            Choose your display currency and monthly spending target
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-currency"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Currency
            </label>
            <select
              id="settings-currency"
              className="form-input"
              value={currency}
              onChange={(event) => {
                setCurrency(event.target.value);
                setSaved(false);
              }}
            >
              <option value="USD">USD ($) — US Dollar</option>
              <option value="EUR">EUR (€) — Euro</option>
              <option value="GBP">GBP (£) — British Pound</option>
              <option value="INR">INR (₹) — Indian Rupee</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-budget"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Monthly Budget Goal
            </label>
            <input
              id="settings-budget"
              type="number"
              min="0"
              step="50"
              className="form-input"
              value={monthlyBudget}
              onChange={(event) => {
                setMonthlyBudget(event.target.value);
                setSaved(false);
              }}
            />
          </div>
        </div>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </p>
      )}

      {/* Save bar */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <Check className="h-4 w-4" />
            Settings saved
          </span>
        )}
        <button
          type="submit"
          disabled={isSaving}
          className="btn-primary disabled:opacity-60"
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{isSaving ? "Saving..." : "Save Changes"}</span>
        </button>
      </div>
    </form>
  );
}

export default SettingsPage;
