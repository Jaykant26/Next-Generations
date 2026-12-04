
let cart = JSON.parse(localStorage.getItem("nextgen-cart")) || [];

let discountPercent = 0;

const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const itemCount = document.getElementById("item-count");

const subtotalElement = document.getElementById("cart-subtotal");
const shippingElement = document.getElementById("cart-shipping");
const discountElement = document.getElementById("cart-discount");
const totalElement = document.getElementById("cart-total");

const couponInput = document.getElementById("coupon-code");
const couponMessage = document.getElementById("coupon-message");

// SAVE CART
function saveCart() {
    localStorage.setItem("nextgen-cart", JSON.stringify(cart));
}

// FORMAT PRICE
function formatPrice(price) {
    return `Rs. ${Number(price).toLocaleString("en-PK")}`;
}

// DISPLAY CART
function renderCart() {
    cartItemsContainer.innerHTML = "";

    let subtotal = 0;
    let totalQuantity = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <h2>YOUR CART IS EMPTY</h2>
                <p>You haven't added any products to your cart yet.</p>
                <a href="../shop.html">START SHOPPING</a>
            </div>
        `;

        discountPercent = 0;
    } else {
        cart.forEach(item => {
            const quantity = Number(item.quantity) || 1;
            const price = Number(item.price) || 0;

            subtotal += price * quantity;
            totalQuantity += quantity;

            const cartItem = document.createElement("div");
            cartItem.className = "cart-item";

            const details = [];

            if (item.size) details.push(`Size: ${item.size}`);
            if (item.color) details.push(`Colour: ${item.color}`);

            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}">

                <div class="cart-item-info">
                    <h3>${item.name}</h3>
                    <p>${formatPrice(price)}</p>

                    ${details.length
                        ? `<small>${details.join(" | ")}</small>`
                        : ""}

                    <div class="quantity-control">
                        <button data-action="decrease"
                            data-id="${item.id}"
                            data-size="${item.size || ""}"
                            data-color="${item.color || ""}">-</button>

                        <span>${quantity}</span>

                        <button data-action="increase"
                            data-id="${item.id}"
                            data-size="${item.size || ""}"
                            data-color="${item.color || ""}">+</button>

                        <button class="remove-item"
                            data-action="remove"
                            data-id="${item.id}"
                            data-size="${item.size || ""}"
                            data-color="${item.color || ""}">
                            Remove
                        </button>
                    </div>
                </div>

                <div class="item-total">
                    ${formatPrice(price * quantity)}
                </div>
            `;

            cartItemsContainer.appendChild(cartItem);
        });
    }

    const shipping =
        subtotal === 0 || subtotal >= 5000 ? 0 : 250;

    const discount =
        Math.round(subtotal * discountPercent / 100);

    const total = subtotal + shipping - discount;

    cartCount.textContent = totalQuantity;
    itemCount.textContent = `${totalQuantity} ITEMS`;

    subtotalElement.textContent = formatPrice(subtotal);
    shippingElement.textContent = formatPrice(shipping);
    discountElement.textContent = formatPrice(discount);
    totalElement.textContent = formatPrice(total);
}

// CART ITEM ACTIONS
cartItemsContainer.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const productId = Number(button.dataset.id);
    const size = button.dataset.size || "";
    const color = button.dataset.color || "";
    const action = button.dataset.action;

    const item = cart.find(product =>
        Number(product.id) === productId &&
        (product.size || "") === size &&
        (product.color || "") === color
    );

    if (!item) return;

    if (action === "increase") {
        item.quantity++;
    }

    if (action === "decrease") {
        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(product => product !== item);
        }
    }

    if (action === "remove") {
        cart = cart.filter(product => product !== item);
    }

    saveCart();
    renderCart();
});

// APPLY COUPON
document.getElementById("apply-coupon").addEventListener("click", function() {
    const code = couponInput.value.trim().toUpperCase();

    if (code === "NEXT10") {
        discountPercent = 10;
        couponMessage.textContent = "10% discount applied!";
    } else {
        discountPercent = 0;
        couponMessage.textContent = "Invalid coupon code.";
    }

    renderCart();
});

// PROCEED TO CHECKOUT
document.getElementById("checkout-btn").addEventListener("click", function() {
    if (cart.length === 0) {
        alert("Your cart is empty. Please add products first.");
        return;
    }

    window.location.href = "checkout.html";
});

// INITIAL
renderCart();
