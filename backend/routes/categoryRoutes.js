const express = require("express");
const router = express.Router();

const {
    getAllCategories,
    createCategory,
    deleteCategory
} = require("../controllers/categoryController");

const { requireAdmin } = require("../middleware/auth");

// Public route
router.get("/", getAllCategories);

// Admin routes
router.post("/", requireAdmin, createCategory);
router.delete("/:id", requireAdmin, deleteCategory);

module.exports = router;