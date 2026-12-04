const express = require("express");
const router = express.Router();

const {
    register,
    login,
    logout,
    getCurrentUser,
    updateProfile,
    requestPasswordReset,
    resetPassword
} = require("../controllers/authController");

const { requireAuth } = require("../middleware/auth");

router.post("/register", register);
router.post("/login", login);
router.post("/logout", requireAuth, logout);
router.get("/me", requireAuth, getCurrentUser);
router.put("/profile", requireAuth, updateProfile);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

module.exports = router;