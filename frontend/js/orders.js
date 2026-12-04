
const ordersList = document.getElementById("orders-list");
const trackingForm = document.getElementById("tracking-form");
const trackingResult = document.getElementById("tracking-result");

// My Orders
async function loadMyOrders() {
    if (!ordersList) return;

    try {
        const orders = await API.get("/orders");

        if (orders.length === 0) {
            ordersList.innerHTML = `
                <div class="empty-orders">
                    <h2>No Orders Yet</h2>
                    <p>Your purchases will appear here.</p>
                    <a href="../shop.html">START SHOPPING</a>
                </div>
            `;
            return;
        }

        ordersList.innerHTML = orders.map(order => `
            <div class="order-card">
                <h2>Order ${order.order_number}</h2>

                <p><strong>Date:</strong>
                    ${new Date(order.created_at).toLocaleDateString()}
                </p>

                <p><strong>Status:</strong> ${order.status}</p>

                <p><strong>Total:</strong>
                    Rs. ${Number(order.total).toLocaleString("en-PK")}
                </p>

                <a href="order-tracking.html?id=${order.id}">
                    TRACK THIS ORDER
                </a>
            </div>
        `).join("");

    } catch (error) {
        ordersList.innerHTML = `
            <div class="empty-orders">
                <h2>Please Login</h2>
                <p>${error.message}</p>
                <a href="login.html">LOGIN</a>
            </div>
        `;
    }
}

// Order Tracking
async function trackOrder() {
    if (!trackingForm) return;

    const params = new URLSearchParams(window.location.search);
    const orderIdInput = document.getElementById("tracking-id");

    if (params.get("id")) {
        orderIdInput.value = params.get("id");
    }

    trackingForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const orderId = orderIdInput.value.trim();

        try {
            const data = await API.get(`/orders/${encodeURIComponent(orderId)}`);
            const order = data.order;

            trackingResult.innerHTML = `
                <div class="tracking-card">
                    <h2>Order Tracking Details</h2>
                    <p><strong>Order Number:</strong> ${order.order_number}</p>
                    <p><strong>Customer:</strong> ${order.customer_name}</p>
                    <p><strong>Order Date:</strong>
                        ${new Date(order.created_at).toLocaleDateString()}
                    </p>
                    <p><strong>Order Status:</strong> ${order.status}</p>
                    <p><strong>Total Amount:</strong>
                        Rs. ${Number(order.total).toLocaleString("en-PK")}
                    </p>
                    <h3>Items</h3>
                    ${data.items.map(item => `
                        <p>${item.product_name} × ${item.quantity}</p>
                    `).join("")}
                </div>
            `;

        } catch (error) {
            trackingResult.innerHTML = `
                <div class="empty-orders">
                    <p>${error.message || "Order not found."}</p>
                </div>
            `;
        }
    });
}

loadMyOrders();
trackOrder();
