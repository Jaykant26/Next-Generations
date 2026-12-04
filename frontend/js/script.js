let products = [];

// PRODUCT DISPLAY
const productGrid = document.getElementById("product-grid");

function displayProducts(productList) {
    productGrid.innerHTML = "";

    if (productList.length === 0) {
        productGrid.innerHTML = "<p>No products found.</p>";
        return;
    }

    productList.forEach(product => {
        productGrid.innerHTML += `
            <div class="product-card">
                <div class="product-image">
                    <span class="product-tag">${product.tag}</span>
                    <img src="${product.image}" alt="${product.name}">
                </div>

                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p>Rs. ${product.price.toLocaleString("en-PK")}</p>
                </div>

                <button class="add-cart-btn" data-id="${product.id}">
                    ADD TO CART
                </button>
            </div>
        `;
    });
}

// LOAD PRODUCTS FROM DATABASE
async function loadProducts() {
    try {
        const response = await API.get("/products");

        const productData = Array.isArray(response)
            ? response
            : response.products || response.data || [];

        products = productData.map(product => ({
            id: Number(product.id),
            name: product.name,
            price: Number(product.price),
            category:
                product.category_name ||
                product.category ||
                product.categoryName ||
                "",
            image: product.image,
            tag: product.tag || ""
        }));

        displayProducts(products);

    } catch (error) {
        console.error("Unable to load products:", error);

        productGrid.innerHTML = `
            <p>Unable to load products. Please try again later.</p>
        `;
    }
}

loadProducts();

// MOBILE MENU
const menuBtn = document.getElementById("menu-btn");
const navLinks = document.querySelector(".nav-links");

menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("active");
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("active");
    });
});

// SEARCH
const searchBtn = document.getElementById("search-btn");
const searchBox = document.getElementById("search-box");
const searchInput = document.getElementById("search-input");
const searchSubmit = document.getElementById("search-submit");

searchBtn.addEventListener("click", () => {
    searchBox.classList.toggle("active");

    if (searchBox.classList.contains("active")) {
        searchInput.focus();
    }
});

function searchProducts() {
    const searchTerm = searchInput.value.trim().toLowerCase();

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );

    displayProducts(filteredProducts);

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
}

searchSubmit.addEventListener("click", searchProducts);

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchProducts();
    }
});

// NEWSLETTER
const newsletterForm = document.getElementById("newsletter-form");

newsletterForm.addEventListener("submit", event => {
    event.preventDefault();

    alert("Thank you for subscribing!");

    newsletterForm.reset();
});

// SHOPPING CART
let cart = JSON.parse(localStorage.getItem("nextgen-cart")) || [];

const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartSubtotal = document.getElementById("cart-subtotal");
const cartShipping = document.getElementById("cart-shipping");
const cartTotal = document.getElementById("cart-total");
const cartSummary = document.getElementById("cart-summary");

function saveCart() {
    localStorage.setItem("nextgen-cart", JSON.stringify(cart));
}

function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) {
        alert("Product is not available. Please try again.");
        return;
    }

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    renderCart();
}

function renderCart() {
    cartItemsContainer.innerHTML = "";

    let totalQuantity = 0;
    let subtotal = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="cart-empty">
                <p>Your cart is currently empty.</p>
                <a href="#products" class="btn-primary">CONTINUE SHOPPING</a>
            </div>
        `;

        cartSummary.style.display = "none";
    } else {
        cartSummary.style.display = "block";

        cart.forEach(item => {
            totalQuantity += item.quantity;
            subtotal += item.price * item.quantity;

            cartItemsContainer.innerHTML += `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}">

                    <div class="cart-item-info">
                        <h3>${item.name}</h3>
                        <p>Rs. ${item.price.toLocaleString("en-PK")}</p>

                        <div class="cart-controls">
                            <button data-action="decrease" data-id="${item.id}">-</button>
                            <span>${item.quantity}</span>
                            <button data-action="increase" data-id="${item.id}">+</button>

                            <button class="remove-cart-item"
                                data-action="remove"
                                data-id="${item.id}">
                                Remove
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    const shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 250;

    cartCount.textContent = totalQuantity;
    cartSubtotal.textContent = `Rs. ${subtotal.toLocaleString("en-PK")}`;
    cartShipping.textContent = `Rs. ${shipping.toLocaleString("en-PK")}`;
    cartTotal.textContent = `Rs. ${(subtotal + shipping).toLocaleString("en-PK")}`;
}

// ADD TO CART BUTTONS
productGrid.addEventListener("click", event => {
    const button = event.target.closest(".add-cart-btn");

    if (!button) return;

    const productId = Number(button.dataset.id);

    addToCart(productId);
});

// CART CONTROLS
cartItemsContainer.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const productId = Number(button.dataset.id);
    const action = button.dataset.action;

    const item = cart.find(product => product.id === productId);

    if (!item) return;

    if (action === "increase") {
        item.quantity++;
    }

    if (action === "decrease") {
        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(product => product.id !== productId);
        }
    }

    if (action === "remove") {
        cart = cart.filter(product => product.id !== productId);
    }

    saveCart();
    renderCart();
});

// CHECKOUT BUTTON
document.getElementById("checkout-btn").addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Your cart is empty. Please add products first.");
        return;
    }

    window.location.href = "/pages/checkout.html";
});

// INITIAL CART DISPLAY
renderCart();
