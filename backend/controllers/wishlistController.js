const db = require("../config/db");

// Get customer's wishlist
async function getWishlist(req, res) {
    try {
        const [items] = await db.query(
            `SELECT p.*, c.name AS category, w.created_at AS added_at
             FROM wishlist w
             JOIN products p ON w.product_id = p.id
             LEFT JOIN categories c ON p.category_id = c.id
             WHERE w.user_id = ?
             ORDER BY w.created_at DESC`,
            [req.session.userId]
        );

        res.json(items);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve wishlist."
        });
    }
}

// Add product to wishlist
async function addToWishlist(req, res) {
    try {
        const productId = Number(req.body.productId);

        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({
                message: "A valid product ID is required."
            });
        }

        const [products] = await db.query(
            "SELECT id FROM products WHERE id = ?",
            [productId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        await db.query(
            "INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)",
            [req.session.userId, productId]
        );

        res.status(201).json({
            message: "Product added to wishlist."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to add product to wishlist."
        });
    }
}

// Remove product from wishlist
async function removeFromWishlist(req, res) {
    try {
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({
                message: "Invalid product ID."
            });
        }

        const [result] = await db.query(
            "DELETE FROM wishlist WHERE user_id = ? AND product_id = ?",
            [req.session.userId, productId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Wishlist item not found."
            });
        }

        res.json({
            message: "Product removed from wishlist."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to remove product from wishlist."
        });
    }
}

module.exports = {
    getWishlist,
    addToWishlist,
    removeFromWishlist
};