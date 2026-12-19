import Category from "../models/Category.js";

const DEFAULT_CATEGORIES = [
  {
    name: "Housing",
    type: "expense",
    budget: 1400,
    color: "#047857",
    description: "Rent, utilities, and home maintenance",
  },
  {
    name: "Food & Dining",
    type: "expense",
    budget: 600,
    color: "#059669",
    description: "Groceries, coffee shops, and restaurants",
  },
  {
    name: "Transportation",
    type: "expense",
    budget: 300,
    color: "#10b981",
    description: "Fuel, transit passes, and ride-shares",
  },
  {
    name: "Healthcare",
    type: "expense",
    budget: 250,
    color: "#34d399",
    description: "Pharmacy, checkups, and wellness",
  },
  {
    name: "Entertainment",
    type: "expense",
    budget: 200,
    color: "#64748b",
    description: "Streaming, movies, and weekend outings",
  },
  {
    name: "Shopping",
    type: "expense",
    budget: 300,
    color: "#94a3b8",
    description: "Clothing, electronics, and household items",
  },
  {
    name: "Salary",
    type: "income",
    budget: null,
    color: "#059669",
    description: "Monthly paycheck from full-time job",
  },
  {
    name: "Freelance",
    type: "income",
    budget: null,
    color: "#10b981",
    description: "Side projects and consulting work",
  },
];

// Inserts default categories safely without creating duplicates on restarts
export async function seedDefaultCategories() {
  for (const category of DEFAULT_CATEGORIES) {
    await Category.findOneAndUpdate(
      { user: null, name: category.name, type: category.type },
      { $setOnInsert: { ...category, user: null, isDefault: true } },
      { upsert: true, returnDocument: "after" }
    );
  }
}
