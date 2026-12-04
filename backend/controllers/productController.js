const db = require("../config/db");

// Get all products
async function getAllProducts(req, res) {
    try {
        let sql = `
            SELECT p.*, c.name AS category
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
        `;

        const values = [];

        if (req.query.category) {
            sql += " WHERE c.name = ?";
            values.push(req.query.category);
        }

        if (req.query.search) {
            const search = req.query.search;

            if (values.length > 0) {
                sql += " AND p.name LIKE ?";
            } else {
                sql += " WHERE p.name LIKE ?";
            }

            values.push(`%${search}%`);
        }

        sql += " ORDER BY p.created_at DESC";

        const [products] = await db.query(sql, values);

        res.json(products);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve products."
        });
    }
}

// Get single product
async function getProductById(req, res) {
    try {
        const [products] = await db.query(
            `SELECT p.*, c.name AS category
             FROM products p
             LEFT JOIN categories c ON p.category_id = c.id
             WHERE p.id = ?`,
            [req.params.id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json(products[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve product."
        });
    }
}

// Add product
async function createProduct(req, res) {
    try {
        const {
            name,
            category_id,
            price,
            image,
            tag,
            description,
            stock
        } = req.body;

        if (!name || price === undefined || price === null || price === "") {
            return res.status(400).json({
                message: "Product name and price are required."
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: "Price must be a valid non-negative number."
            });
        }

        if (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) {
            return res.status(400).json({
                message: "Stock must be a non-negative whole number."
            });
        }

        const [result] = await db.query(
            `INSERT INTO products
             (name, category_id, price, image, tag, description, stock)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                category_id || null,
                Number(price),
                image || null,
                tag || null,
                description || null,
                stock === undefined ? 0 : Number(stock)
            ]
        );

        res.status(201).json({
            message: "Product created successfully.",
            productId: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create product."
        });
    }
}

// Update product
async function updateProduct(req, res) {
    try {
        const {
            name,
            category_id,
            price,
            image,
            tag,
            description,
            stock
        } = req.body;

        if (!name || price === undefined || price === null || price === "") {
            return res.status(400).json({
                message: "Product name and price are required."
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: "Price must be a valid non-negative number."
            });
        }

        if (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) {
            return res.status(400).json({
                message: "Stock must be a non-negative whole number."
            });
        }

        const [result] = await db.query(
            `UPDATE products
             SET name = ?, category_id = ?, price = ?, image = ?,
                 tag = ?, description = ?, stock = ?
             WHERE id = ?`,
            [
                name,
                category_id || null,
                Number(price),
                image || null,
                tag || null,
                description || null,
                stock === undefined ? 0 : Number(stock),
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json({
            message: "Product updated successfully."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update product."
        });
    }
}

// Delete product
async function deleteProduct(req, res) {
    try {
        const [result] = await db.query(
            "DELETE FROM products WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json({
            message: "Product deleted successfully."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete product."
        });
    }
}

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};