const db = require("../config/db");

// Create a new order
async function createOrder(req, res) {
    const connection = await db.getConnection();

    try {
        const {
            customer,
            items,
            paymentMethod
        } = req.body;

        if (
            !customer ||
            !customer.name ||
            !customer.email ||
            !customer.address ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Please provide customer details and order items."
            });
        }

        if (!["Cash on Delivery", "Online Payment"].includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method."
            });
        }

        await connection.beginTransaction();

        let subtotal = 0;
        const orderItems = [];

        // Validate products and calculate prices from the database
        for (const item of items) {
            const productId = Number(item.id);
            const quantity = Number(item.quantity);

            if (
                !Number.isInteger(productId) ||
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {
                throw new Error("Invalid product or quantity.");
            }

            const [products] = await connection.query(
                "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
                [productId]
            );

            if (products.length === 0) {
                throw new Error(`Product ${productId} was not found.`);
            }

            const product = products[0];

            if (product.stock < quantity) {
                throw new Error(`${product.name} does not have enough stock.`);
            }

            const price = Number(product.price);

            subtotal += price * quantity;

            orderItems.push({
                productId,
                productName: product.name,
                price,
                quantity,
                size: item.size || null,
                color: item.color || null
            });
        }

        // Shipping calculation
        const shippingCost = subtotal >= 5000 ? 0 : 250;
        const total = subtotal + shippingCost;

        const orderNumber = "NG" + Date.now();

        // Save order
        const [orderResult] = await connection.query(
            `INSERT INTO orders (
                user_id,
                order_number,
                customer_name,
                customer_email,
                customer_phone,
                delivery_address,
                city,
                postal_code,
                notes,
                subtotal,
                shipping_cost,
                total,
                payment_method
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.session.userId || null,
                orderNumber,
                customer.name,
                customer.email,
                customer.phone || null,
                customer.address,
                customer.city || null,
                customer.postalCode || null,
                customer.notes || null,
                subtotal,
                shippingCost,
                total,
                paymentMethod
            ]
        );

        const orderId = orderResult.insertId;

        // Save order items and update stock
        for (const item of orderItems) {
            await connection.query(
                `INSERT INTO order_items (
                    order_id,
                    product_id,
                    product_name,
                    price,
                    quantity,
                    size,
                    color
                ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.productId,
                    item.productName,
                    item.price,
                    item.quantity,
                    item.size,
                    item.color
                ]
            );

            await connection.query(
                "UPDATE products SET stock = stock - ? WHERE id = ?",
                [item.quantity, item.productId]
            );
        }

        await connection.commit();

        res.status(201).json({
            message: "Order placed successfully.",
            order: {
                id: orderId,
                orderNumber,
                subtotal,
                shippingCost,
                total,
                status: "Pending"
            }
        });

    } catch (error) {
        await connection.rollback();

        console.error(error);

        res.status(400).json({
            message: error.message || "Failed to place order."
        });

    } finally {
        connection.release();
    }
}

// Get orders
async function getOrders(req, res) {
    try {
        let sql = `
            SELECT id, order_number, customer_name,
                   customer_email, total, status, created_at
            FROM orders
        `;

        let values = [];

        // Customers can only see their own orders
        if (req.session.role !== "admin") {
            sql += " WHERE user_id = ?";
            values.push(req.session.userId);
        }

        sql += " ORDER BY created_at DESC";

        const [orders] = await db.query(sql, values);

        res.json(orders);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve orders."
        });
    }
}

// Get single order with its items
async function getOrderById(req, res) {
    try {
        let sql = "SELECT * FROM orders WHERE id = ?";
        let values = [req.params.id];

        if (req.session.role !== "admin") {
            sql += " AND user_id = ?";
            values.push(req.session.userId);
        }

        const [orders] = await db.query(sql, values);

        if (orders.length === 0) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        const [items] = await db.query(
            "SELECT * FROM order_items WHERE order_id = ?",
            [req.params.id]
        );

        res.json({
            order: orders[0],
            items
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve order."
        });
    }
}

// Admin: Update order status
async function updateOrderStatus(req, res) {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status."
            });
        }

        const [result] = await db.query(
            "UPDATE orders SET status = ? WHERE id = ?",
            [status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.json({
            message: "Order status updated successfully."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update order status."
        });
    }
}

module.exports = {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus
};