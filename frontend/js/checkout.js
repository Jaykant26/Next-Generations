
let cart = JSON.parse(localStorage.getItem("nextgen-cart")) || [];

const checkoutItems = document.getElementById("checkout-items");
const checkoutForm = document.getElementById("checkout-form");

function formatPrice(price) {
    return `Rs. ${Number(price).toLocaleString("en-PK")}`;
}

async function loadCustomerDetails() {
    try {
        const user = await API.get("/auth/me");

        document.getElementById("customer-name").value = user.name || "";
        document.getElementById("customer-email").value = user.email || "";
        document.getElementById("customer-phone").value = user.phone || "";

    } catch (error) {
        console.log("Guest checkout.");
    }
}

// Display order summary
function displayOrderSummary() {
    checkoutItems.innerHTML = "";

    let subtotal = 0;

    cart.forEach(item => {
        const quantity = Number(item.quantity) || 1;
        const price = Number(item.price) || 0;

        subtotal += price * quantity;

        const product = document.createElement("div");
        product.className = "checkout-product";

        product.innerHTML = `
            <span>${item.name} × ${quantity}</span>
            <span>${formatPrice(price * quantity)}</span>
        `;

        checkoutItems.appendChild(product);
    });

    const shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 250;

    document.getElementById("checkout-subtotal").textContent =
        formatPrice(subtotal);

    document.getElementById("checkout-shipping").textContent =
        formatPrice(shipping);

    document.getElementById("checkout-total").textContent =
        formatPrice(subtotal + shipping);
}

// Submit order to backend
checkoutForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Your cart is empty. Please add products before checkout.");
        window.location.href = "cart.html";
        return;
    }

    const customer = {
        name: document.getElementById("customer-name").value.trim(),
        email: document.getElementById("customer-email").value.trim(),
        phone: document.getElementById("customer-phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        city: document.getElementById("city").value.trim(),
        postalCode: document.getElementById("postal-code").value.trim(),
        notes: document.getElementById("order-notes").value.trim()
    };

    const paymentMethod =
        document.querySelector('input[name="payment"]:checked')?.value;

    if (!paymentMethod) {
        alert("Please select a payment method.");
        return;
    }

    // Prevent multiple submissions
    const submitButton = checkoutForm.querySelector('[type="submit"]');

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "PLACING ORDER...";
    }

    try {
        const response = await API.post("/orders", {
            customer,
            items: cart.map(item => ({
                id: Number(item.id),
                quantity: Number(item.quantity),
                size: item.size || null,
                color: item.color || null
            })),
            paymentMethod
        });

        // Save the actual backend order for confirmation page
        const order = {
            ...response.order,
            customer,
            items: cart,
            date: new Date().toISOString(),
            paymentMethod
        };

        localStorage.setItem("nextgen-last-order", JSON.stringify(order));

        // Clear cart only after successful order placement
        localStorage.removeItem("nextgen-cart");

        window.location.href = "order-confirmation.html";

    } catch (error) {
        alert(error.message || "Unable to place your order. Please try again.");

        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "PLACE ORDER";
        }
    }
});

displayOrderSummary();
loadCustomerDetails();
