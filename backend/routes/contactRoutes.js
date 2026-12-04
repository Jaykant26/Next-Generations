const express = require("express");
const router = express.Router();

const {
    createContactMessage,
    getContactMessages,
    deleteContactMessage
} = require("../controllers/contactController");

const { requireAdmin } = require("../middleware/auth");

// Public: Submit contact message
router.post("/", createContactMessage);

// Admin: View messages
router.get("/", requireAdmin, getContactMessages);

// Admin: Delete message
router.delete("/:id", requireAdmin, deleteContactMessage);

module.exports = router;
