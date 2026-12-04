
const db = require("./db");
const bcrypt = require("bcrypt");

async function setupAdmin() {
    try {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            console.log("Admin credentials not found in .env");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [users] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (users.length > 0) {
            await db.query(
                `UPDATE users
                 SET password = ?, role = 'admin'
                 WHERE email = ?`,
                [hashedPassword, email]
            );

            console.log("Admin account updated successfully.");
        } else {
            await db.query(
                `INSERT INTO users (name, email, password, role)
                 VALUES (?, ?, ?, 'admin')`,
                ["Administrator", email, hashedPassword]
            );

            console.log("Admin account created successfully.");
        }

    } catch (error) {
        console.error("Admin setup failed:", error);
        throw error;
    }
}

module.exports = setupAdmin;
