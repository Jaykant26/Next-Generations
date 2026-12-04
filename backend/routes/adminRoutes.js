const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    getAllUsers,
    deleteUser
} = require("../controllers/adminController");

const { requireAdmin } = require("../middleware/auth");

// All routes require admin access
router.get("/dashboard", requireAdmin, getDashboardStats);

router.get("/users", requireAdmin, getAllUsers);

router.delete("/users/:id", requireAdmin, deleteUser);

module.exports = router;