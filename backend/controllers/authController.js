const db = require("../config/db");
const crypto = require("crypto");
const bcrypt = require("bcrypt");

async function register(req, res) {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        const [existingUser] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            `INSERT INTO users (name, email, phone, password)
             VALUES (?, ?, ?, ?)`,
            [name, email, phone || null, hashedPassword]
        );

        res.status(201).json({
            message: "Account created successfully.",
            userId: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Registration failed."
        });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        req.session.userId = user.id;
        req.session.role = user.role;

        res.json({
            message: "Login successful.",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Login failed."
        });
    }
}

function logout(req, res) {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logged out successfully."
        });
    });
}

async function getCurrentUser(req, res) {
    try {
        const [users] = await db.query(
            `SELECT id, name, email, phone, role
             FROM users WHERE id = ?`,
            [req.session.userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.json(users[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to retrieve user."
        });
    }
}


async function updateProfile(req, res) {
    try {
        const { name, phone } = req.body;

        if (!name || !phone) {
            return res.status(400).json({
                message: "Name and phone number are required."
            });
        }

        await db.query(
            "UPDATE users SET name = ?, phone = ? WHERE id = ?",
            [name.trim(), phone.trim(), req.session.userId]
        );

        res.json({
            message: "Profile updated successfully.",
            name: name.trim(),
            phone: phone.trim()
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update profile."
        });
    }
}


async function requestPasswordReset(req, res) {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email address is required."
            });
        }

        const [users] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "No account found with this email address."
            });
        }

        const userId = users[0].id;

        const resetToken = crypto.randomBytes(32).toString("hex");

        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

        await db.query(
            "DELETE FROM password_resets WHERE user_id = ?",
            [userId]
        );

        await db.query(
            `INSERT INTO password_resets
             (user_id, reset_token, expires_at)
             VALUES (?, ?, ?)`,
            [userId, resetToken, expiresAt]
        );

        res.json({
            message: "Password reset request created successfully.",
            resetToken
        });

    } catch (error) {
        console.error("Password reset request error:", error);

        res.status(500).json({
            message: "Unable to process password reset request."
        });
    }
}

async function resetPassword(req, res) {
    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                message: "Reset token and new password are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        const [resets] = await db.query(
            `SELECT user_id
             FROM password_resets
             WHERE reset_token = ?
             AND expires_at > NOW()`,
            [token]
        );

        if (resets.length === 0) {
            return res.status(400).json({
                message: "Invalid or expired reset token."
            });
        }

        const userId = resets[0].user_id;

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            "UPDATE users SET password = ? WHERE id = ?",
            [hashedPassword, userId]
        );

        await db.query(
            "DELETE FROM password_resets WHERE reset_token = ?",
            [token]
        );

        res.json({
            message: "Password reset successfully. You can now log in."
        });

    } catch (error) {
        console.error("Password reset error:", error);

        res.status(500).json({
            message: "Unable to reset password."
        });
    }
}

module.exports = {
    register,
    login,
    logout,
    getCurrentUser,
    updateProfile,
    requestPasswordReset,
    resetPassword
};