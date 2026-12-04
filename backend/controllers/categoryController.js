const db = require("../config/db");

// Get all categories
async function getAllCategories(req, res) {
    try {
        const [categories] = await db.query(
            "SELECT * FROM categories ORDER BY name ASC"
        );

        res.json(categories);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve categories."
        });
    }
}

// Add category
async function createCategory(req, res) {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Category name is required."
            });
        }

        const [result] = await db.query(
            "INSERT INTO categories (name) VALUES (?)",
            [name.trim()]
        );

        res.status(201).json({
            message: "Category created successfully.",
            categoryId: result.insertId
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "This category already exists."
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Failed to create category."
        });
    }
}

// Delete category
async function deleteCategory(req, res) {
    try {
        const [result] = await db.query(
            "DELETE FROM categories WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Category not found."
            });
        }

        res.json({
            message: "Category deleted successfully."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete category."
        });
    }
}

module.exports = {
    getAllCategories,
    createCategory,
    deleteCategory
};