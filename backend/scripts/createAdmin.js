
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const db = require("../config/db");
const bcrypt = require("bcrypt");

async function createAdmin() {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Please set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env");
        }

        if (password.length < 8) {
            throw new Error("Admin password must be at least 8 characters.");
        }

        const [existing] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            console.log("An account with this email already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await db.query(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
            [name, email, hashedPassword]
        );

        console.log("Admin account created successfully!");
    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        await db.end();
    }
}

createAdmin();
