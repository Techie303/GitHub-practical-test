import Category from "../models/Category.js";
import {
  sanitizeString,
  isValidTransactionType,
  escapeRegex,
} from "../utils/validators.js";

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

// GET /api/categories (returns built-in defaults + current user's custom categories)
export async function getCategories(req, res) {
  const filter = {
    $or: [{ user: null }, { user: req.user._id }],
  };
  const { type } = req.query;

  if (type !== undefined) {
    if (!isValidTransactionType(type)) {
      return res
        .status(400)
        .json({ message: "Query parameter 'type' must be 'income' or 'expense'." });
    }
    filter.type = type;
  }

  const categories = await Category.find(filter).sort({
    type: 1,
    isDefault: -1,
    name: 1,
  });

  res.json({
    count: categories.length,
    categories,
  });
}

// POST /api/categories (creates a custom category owned by the logged-in user)
export async function createCategory(req, res) {
  const name = sanitizeString(req.body?.name, 40);
  const type = req.body?.type ?? "expense";
  const description = sanitizeString(req.body?.description, 120);
  const color =
    typeof req.body?.color === "string" && HEX_COLOR_PATTERN.test(req.body.color.trim())
      ? req.body.color.trim()
      : "#059669";

  if (name.length < 2) {
    return res
      .status(400)
      .json({ message: "Category name must be at least 2 characters long." });
  }

  if (!isValidTransactionType(type)) {
    return res
      .status(400)
      .json({ message: "Category type must be 'income' or 'expense'." });
  }

  let budget = null;
  if (
    req.body?.budget !== undefined &&
    req.body?.budget !== null &&
    req.body?.budget !== ""
  ) {
    const parsedBudget = Number(req.body.budget);
    if (!Number.isFinite(parsedBudget) || parsedBudget < 0 || parsedBudget > 100000000) {
      return res
        .status(400)
        .json({ message: "Budget must be a valid non-negative number." });
    }
    budget = Math.round(parsedBudget * 100) / 100;
  }

  // Block duplicates matching either a built-in default or this user's custom category (case-insensitive)
  const existing = await Category.findOne({
    $or: [{ user: null }, { user: req.user._id }],
    type,
    name: new RegExp(`^${escapeRegex(name)}$`, "i"),
  });

  if (existing) {
    return res
      .status(409)
      .json({ message: `A '${type}' category named '${name}' already exists.` });
  }

  const category = await Category.create({
    user: req.user._id,
    name,
    type,
    budget,
    color,
    description,
    isDefault: false,
  });

  res.status(201).json({
    message: "Category created successfully.",
    category,
  });
}
