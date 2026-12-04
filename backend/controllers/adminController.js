const db = require("../config/db");

// Get dashboard statistics
async function getDashboardStats(req, res) {
    try {
        const [userCount] = await db.query(
            "SELECT COUNT(*) AS totalUsers FROM users WHERE role = 'customer'"
        );

        const [productCount] = await db.query(
            "SELECT COUNT(*) AS totalProducts FROM products"
        );

        const [orderCount] = await db.query(
            "SELECT COUNT(*) AS totalOrders FROM orders"
        );

        const [revenue] = await db.query(
            `SELECT COALESCE(SUM(total), 0) AS totalRevenue
             FROM orders
             WHERE status != 'Cancelled'`
        );

        const [recentOrders] = await db.query(
            `SELECT id, order_number, customer_name, total, status, created_at
             FROM orders
             ORDER BY created_at DESC
             LIMIT 5`
        );

        res.json({
            totalUsers: userCount[0].totalUsers,
            totalProducts: productCount[0].totalProducts,
            totalOrders: orderCount[0].totalOrders,
            totalRevenue: Number(revenue[0].totalRevenue),
            recentOrders
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to load dashboard statistics."
        });
    }
}

// Get all customers
async function getAllUsers(req, res) {
    try {
        const [users] = await db.query(
            `SELECT id, name, email, phone, role, created_at
             FROM users
             ORDER BY created_at DESC`
        );

        res.json(users);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve users."
        });
    }
}

// Delete a customer
async function deleteUser(req, res) {
    try {
        const userId = Number(req.params.id);

        if (!Number.isInteger(userId) || userId < 1) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        const [result] = await db.query(
            "DELETE FROM users WHERE id = ? AND role = 'customer'",
            [userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        res.json({
            message: "Customer deleted successfully."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete customer."
        });
    }
}

module.exports = {
    getDashboardStats,
    getAllUsers,
    deleteUser
};