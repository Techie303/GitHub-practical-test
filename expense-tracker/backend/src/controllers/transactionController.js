import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";
import {
  sanitizeString,
  isValidTransactionType,
  parsePositiveAmount,
  parseValidDate,
  escapeRegex,
} from "../utils/validators.js";

// GET /api/transactions
export async function getTransactions(req, res) {
  const filter = { user: req.user._id };
  const { type, category, search, startDate, endDate } = req.query;

  if (type !== undefined && type !== "all") {
    if (!isValidTransactionType(type)) {
      return res
        .status(400)
        .json({ message: "Filter 'type' must be 'income' or 'expense'." });
    }
    filter.type = type;
  }

  if (category !== undefined && category !== "all") {
    if (!mongoose.isValidObjectId(category)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }
    filter.category = category;
  }

  const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

  if (startDate !== undefined || endDate !== undefined) {
    filter.date = {};
    if (startDate !== undefined && startDate !== "") {
      if (typeof startDate !== "string" || !DATE_ONLY_PATTERN.test(startDate)) {
        return res
          .status(400)
          .json({ message: "startDate must use YYYY-MM-DD format." });
      }
      const parsedStart = parseValidDate(`${startDate}T00:00:00.000Z`);
      if (!parsedStart) {
        return res.status(400).json({ message: "Invalid startDate value." });
      }
      filter.date.$gte = parsedStart;
    }
    if (endDate !== undefined && endDate !== "") {
      if (typeof endDate !== "string" || !DATE_ONLY_PATTERN.test(endDate)) {
        return res
          .status(400)
          .json({ message: "endDate must use YYYY-MM-DD format." });
      }
      const parsedEnd = parseValidDate(`${endDate}T23:59:59.999Z`);
      if (!parsedEnd) {
        return res.status(400).json({ message: "Invalid endDate value." });
      }
      filter.date.$lte = parsedEnd;
    }
    if (Object.keys(filter.date).length === 0) {
      delete filter.date;
    }
  }

  if (typeof search === "string" && search.trim()) {
    const safePattern = new RegExp(escapeRegex(sanitizeString(search, 80)), "i");
    filter.$or = [{ title: safePattern }, { note: safePattern }];
  }

  const transactions = await Transaction.find(filter)
    .populate("category", "name type color budget isDefault")
    .sort({ date: -1, createdAt: -1 });

  res.json({
    count: transactions.length,
    transactions,
  });
}

// GET /api/transactions/:id
export async function getTransactionById(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid transaction ID." });
  }

  // Always scope by req.user._id so users cannot read another user's record
  const transaction = await Transaction.findOne({
    _id: id,
    user: req.user._id,
  }).populate("category", "name type color budget");

  if (!transaction) {
    return res.status(404).json({ message: "Transaction not found." });
  }

  res.json({ transaction });
}

// POST /api/transactions
export async function createTransaction(req, res) {
  const title = sanitizeString(req.body?.title, 100);
  const type = req.body?.type;
  const amount = parsePositiveAmount(req.body?.amount);
  const categoryId = req.body?.category;
  const date = req.body?.date ? parseValidDate(req.body.date) : new Date();
  const note = sanitizeString(req.body?.note, 250);

  if (!title) {
    return res.status(400).json({ message: "Transaction title is required." });
  }

  if (!isValidTransactionType(type)) {
    return res
      .status(400)
      .json({ message: "Type must be either 'income' or 'expense'." });
  }

  if (amount === null) {
    return res
      .status(400)
      .json({ message: "Amount must be a valid number greater than 0." });
  }

  if (!mongoose.isValidObjectId(categoryId)) {
    return res.status(400).json({ message: "A valid category ID is required." });
  }

  if (!date) {
    return res.status(400).json({ message: "Please provide a valid date." });
  }

  const category = await Category.findOne({
    _id: categoryId,
    $or: [{ user: null }, { user: req.user._id }],
  });
  if (!category) {
    return res.status(404).json({ message: "Selected category was not found." });
  }

  if (category.type !== type) {
    return res.status(400).json({
      message: `Category '${category.name}' belongs to '${category.type}', not '${type}'.`,
    });
  }

  const transaction = await Transaction.create({
    user: req.user._id,
    title,
    amount,
    type,
    category: category._id,
    date,
    note,
  });

  await transaction.populate("category", "name type color budget");

  res.status(201).json({
    message: "Transaction created successfully.",
    transaction,
  });
}

// PUT /api/transactions/:id
export async function updateTransaction(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid transaction ID." });
  }

  const transaction = await Transaction.findOne({
    _id: id,
    user: req.user._id,
  });

  if (!transaction) {
    return res.status(404).json({ message: "Transaction not found." });
  }

  if (req.body?.title !== undefined) {
    const title = sanitizeString(req.body.title, 100);
    if (!title) {
      return res.status(400).json({ message: "Title cannot be empty." });
    }
    transaction.title = title;
  }

  if (req.body?.amount !== undefined) {
    const amount = parsePositiveAmount(req.body.amount);
    if (amount === null) {
      return res
        .status(400)
        .json({ message: "Amount must be a valid number greater than 0." });
    }
    transaction.amount = amount;
  }

  if (req.body?.type !== undefined) {
    if (!isValidTransactionType(req.body.type)) {
      return res
        .status(400)
        .json({ message: "Type must be either 'income' or 'expense'." });
    }
    transaction.type = req.body.type;
  }

  if (req.body?.date !== undefined) {
    const date = parseValidDate(req.body.date);
    if (!date) {
      return res.status(400).json({ message: "Please provide a valid date." });
    }
    transaction.date = date;
  }

  if (req.body?.note !== undefined) {
    transaction.note = sanitizeString(req.body.note, 250);
  }

  // Validate final category matches final type
  const nextCategoryId = req.body?.category ?? transaction.category;
  if (!mongoose.isValidObjectId(nextCategoryId)) {
    return res.status(400).json({ message: "Invalid category ID." });
  }

  const category = await Category.findOne({
    _id: nextCategoryId,
    $or: [{ user: null }, { user: req.user._id }],
  });
  if (!category) {
    return res.status(404).json({ message: "Selected category was not found." });
  }

  if (category.type !== transaction.type) {
    return res.status(400).json({
      message: `Category '${category.name}' belongs to '${category.type}', not '${transaction.type}'.`,
    });
  }

  transaction.category = category._id;

  await transaction.save();
  await transaction.populate("category", "name type color budget");

  res.json({
    message: "Transaction updated successfully.",
    transaction,
  });
}

// DELETE /api/transactions/:id
export async function deleteTransaction(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid transaction ID." });
  }

  const deleted = await Transaction.findOneAndDelete({
    _id: id,
    user: req.user._id,
  });

  if (!deleted) {
    return res.status(404).json({ message: "Transaction not found." });
  }

  res.json({
    message: "Transaction deleted successfully.",
    deletedId: deleted._id,
  });
}
