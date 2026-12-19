import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "../controllers/transactionController.js";

const router = Router();

// Every transaction route requires a valid logged-in user session
router.use(requireAuth);

router.get("/", getTransactions);
router.get("/:id", getTransactionById);
router.post("/", createTransaction);
router.put("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);

export default router;
