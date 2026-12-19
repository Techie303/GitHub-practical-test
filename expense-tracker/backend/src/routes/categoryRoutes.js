import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { getCategories, createCategory } from "../controllers/categoryController.js";

const router = Router();

// Categories require an authenticated session
router.use(requireAuth);

router.get("/", getCategories);
router.post("/", createCategory);

export default router;
