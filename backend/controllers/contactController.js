const db = require("../config/db");

// Save contact message
async function createContactMessage(req, res) {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                message: "Name, email and message are required."
            });
        }

        const [result] = await db.query(
            `INSERT INTO contact_messages
             (name, email, subject, message)
             VALUES (?, ?, ?, ?)`,
            [
                name.trim(),
                email.trim(),
                subject ? subject.trim() : null,
                message.trim()
            ]
        );

        res.status(201).json({
            message: "Your message has been submitted successfully.",
            messageId: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to submit your message."
        });
    }
}

// Admin: Get all contact messages
async function getContactMessages(req, res) {
    try {
        const [messages] = await db.query(
            "SELECT * FROM contact_messages ORDER BY created_at DESC"
        );

        res.json(messages);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve contact messages."
        });
    }
}


// Admin: Delete contact message
async function deleteContactMessage(req, res) {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM contact_messages WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Contact message not found."
            });
        }

        res.json({
            message: "Contact message deleted successfully."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete contact message."
        });
    }
}


module.exports = {
    createContactMessage,
    getContactMessages,
    deleteContactMessage
};