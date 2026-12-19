// Simple exact calculation helpers built from real MongoDB transaction records

export function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function calculateTotals(transactions) {
  let income = 0;
  let expenses = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const tx of transactions) {
    if (tx.type === "income") {
      income += Number(tx.amount) || 0;
      incomeCount += 1;
    } else {
      expenses += Number(tx.amount) || 0;
      expenseCount += 1;
    }
  }

  const totalIncome = roundCurrency(income);
  const totalExpenses = roundCurrency(expenses);
  const balance = roundCurrency(totalIncome - totalExpenses);

  return {
    totalIncome,
    totalExpenses,
    balance,
    incomeCount,
    expenseCount,
  };
}

export function getMonthKey(dateValue) {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "";
  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function getRecentMonths(count = 6) {
  const now = new Date();
  const months = [];

  for (let offset = count - 1; offset >= 0; offset--) {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1)
    );
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const label = date.toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC",
    });
    const fullLabel = date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
    months.push({ key, month: label, fullLabel, year: date.getUTCFullYear() });
  }

  return months;
}

export function buildMonthlyOverview(transactions, count = 6) {
  const months = getRecentMonths(count);
  const totalsByMonth = Object.fromEntries(
    months.map((m) => [m.key, { income: 0, expenses: 0, count: 0 }])
  );

  for (const tx of transactions) {
    const key = getMonthKey(tx.date);
    if (!totalsByMonth[key]) continue;
    totalsByMonth[key].count += 1;
    if (tx.type === "income") {
      totalsByMonth[key].income += Number(tx.amount) || 0;
    } else {
      totalsByMonth[key].expenses += Number(tx.amount) || 0;
    }
  }

  return months.map((m) => {
    const income = roundCurrency(totalsByMonth[m.key].income);
    const expenses = roundCurrency(totalsByMonth[m.key].expenses);
    const net = roundCurrency(income - expenses);
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;

    return {
      key: m.key,
      month: m.month,
      fullLabel: m.fullLabel,
      income,
      expenses,
      net,
      savingsRate,
      count: totalsByMonth[m.key].count,
    };
  });
}

export function formatMonthRangeLabel(count = 6) {
  const months = getRecentMonths(count);
  if (months.length === 0) return "";
  const first = months[0];
  const last = months[months.length - 1];
  const firstLabel =
    first.year === last.year ? first.month : `${first.month} ${first.year}`;
  return `Last ${count} months (${firstLabel} – ${last.month} ${last.year})`;
}

export function buildExpenseByCategory(transactions, categories) {
  const totals = new Map();

  for (const cat of categories) {
    if (cat.type === "expense") {
      totals.set(cat._id, {
        id: cat._id,
        name: cat.name,
        color: cat.color || "#059669",
        amount: 0,
        count: 0,
      });
    }
  }

  for (const tx of transactions) {
    if (tx.type !== "expense") continue;
    const catId = tx.category?._id || tx.category;
    const existing = totals.get(catId);
    if (existing) {
      existing.amount += Number(tx.amount) || 0;
      existing.count += 1;
    } else if (tx.category?.name) {
      totals.set(catId, {
        id: catId,
        name: tx.category.name,
        color: tx.category.color || "#64748b",
        amount: Number(tx.amount) || 0,
        count: 1,
      });
    }
  }

  return [...totals.values()]
    .filter((item) => item.amount > 0)
    .map((item) => ({
      ...item,
      amount: roundCurrency(item.amount),
    }))
    .sort((a, b) => b.amount - a.amount);
}
