
const orderDetails = document.getElementById("order-details");

const lastOrder = JSON.parse(
    localStorage.getItem("nextgen-last-order")
);

if (!lastOrder) {
    orderDetails.innerHTML = `
        <div class="no-order">
            <h2>No Recent Order Found</h2>
            <p>You have not placed an order recently.</p>
        </div>
    `;
} else {
    const customer = lastOrder.customer;

    const itemsHTML = lastOrder.items.map(item => `
        <div class="order-item">
            <div>
                <strong>${item.name}</strong>
                <p>Quantity: ${item.quantity}</p>
                ${item.size ? `<p>Size: ${item.size}</p>` : ""}
                ${item.color ? `<p>Colour: ${item.color}</p>` : ""}
            </div>

            <strong>
                Rs. ${(item.price * item.quantity).toLocaleString("en-PK")}
            </strong>
        </div>
    `).join("");

    orderDetails.innerHTML = `
        <div class="order-summary">

            <h2>Order Details</h2>

            <div class="order-info">
                <p><strong>Order ID:</strong><br>${lastOrder.orderId}</p>
                <p><strong>Order Date:</strong><br>
                    ${new Date(lastOrder.date).toLocaleDateString()}
                </p>
                <p><strong>Customer:</strong><br>${customer.name}</p>
                <p><strong>Email:</strong><br>${customer.email}</p>
                <p><strong>Phone:</strong><br>${customer.phone}</p>
                <p><strong>Payment:</strong><br>${lastOrder.payment}</p>
                <p><strong>Delivery Address:</strong><br>
                    ${customer.address}, ${customer.city}
                </p>
                <p><strong>Order Status:</strong><br>${lastOrder.status}</p>
            </div>

            <div class="order-items">
                <h2>Ordered Products</h2>
                ${itemsHTML}
            </div>

            <div class="order-total">
                <span>Subtotal</span>
                <span>Rs. ${lastOrder.subtotal.toLocaleString("en-PK")}</span>
            </div>

            <div class="order-total">
                <span>Shipping</span>
                <span>Rs. ${lastOrder.shippingCost.toLocaleString("en-PK")}</span>
            </div>

            <div class="order-total">
                <span>Total</span>
                <span>Rs. ${lastOrder.total.toLocaleString("en-PK")}</span>
            </div>

        </div>
    `;
}
