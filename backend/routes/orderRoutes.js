const express = require("express");
const router = express.Router();

const {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus
} = require("../controllers/orderController");

const {
    requireAuth,
    requireAdmin
} = require("../middleware/auth");

// Create order (guest or logged-in customer)
router.post("/", createOrder);

// Customer and admin order access
router.get("/", requireAuth, getOrders);
router.get("/:id", requireAuth, getOrderById);

// Admin only
router.put("/:id/status", requireAdmin, updateOrderStatus);

module.exports = router;