let products = [];


const shopGrid = document.getElementById("shop-grid");
const productCount = document.getElementById("product-count");
const noProducts = document.getElementById("no-products");

const priceFilter = document.getElementById("price-filter");
const priceValue = document.getElementById("price-value");
const sortSelect = document.getElementById("sort-products");
const resetButton = document.getElementById("reset-filters");

let selectedCategory = "All";
let maximumPrice = 10000;

// CART DATA
let cart = JSON.parse(localStorage.getItem("nextgen-cart")) || [];

function saveCart() {
    localStorage.setItem("nextgen-cart", JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);

    document.getElementById("cart-count").textContent = count;
}

// ADD PRODUCT TO CART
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
    updateCartCount();

    alert(`${product.name} added to cart!`);
}

/// ADD PRODUCT TO WISHLIST
async function addToWishlist(productId) {
    try {
        const result = await API.post("/wishlist", {
            productId: productId
        });

        alert(result.message);

    } catch (error) {
        alert(error.message || "Please log in to use your wishlist.");
    }
}

// DISPLAY PRODUCTS
function displayProducts(productList) {
    shopGrid.innerHTML = "";

    productCount.textContent = productList.length;
    noProducts.hidden = productList.length !== 0;

    productList.forEach(product => {
        shopGrid.innerHTML += `
            <div class="shop-product-card">

                <div class="shop-product-image">
                    <span class="product-tag">${product.tag}</span>

                    <img src="${product.image}" alt="${product.name}">

                    <button class="wishlist-btn"
                        data-id="${product.id}"
                        title="Add to Wishlist">
                        <i class="fa-regular fa-heart"></i>
                    </button>
                </div>

                <div class="shop-product-info">
                    <small>${product.category}</small>
                    <h3>${product.name}</h3>
                    <p>Rs. ${product.price.toLocaleString("en-PK")}</p>
                </div>

                <button class="shop-add-btn" data-id="${product.id}">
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

        filterProducts();

    } catch (error) {
        console.error("Unable to load products:", error);

        shopGrid.innerHTML = `
            <p>Unable to load products. Please try again later.</p>
        `;

        productCount.textContent = "0";
    }
}

// FILTER AND SORT
function filterProducts() {
    let filteredProducts = products.filter(product => {

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        const matchesPrice = product.price <= maximumPrice;

        return matchesCategory && matchesPrice;
    });

    const sortValue = sortSelect.value;

    if (sortValue === "low-high") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (sortValue === "high-low") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    if (sortValue === "name") {
        filteredProducts.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }

    displayProducts(filteredProducts);
}

// CATEGORY FILTER
document.querySelectorAll('input[name="category"]').forEach(input => {
    input.addEventListener("change", () => {
        selectedCategory = input.value;
        filterProducts();
    });
});

// PRICE FILTER
priceFilter.addEventListener("input", () => {
    maximumPrice = Number(priceFilter.value);

    priceValue.textContent =
        maximumPrice.toLocaleString("en-PK");

    filterProducts();
});

// SORTING
sortSelect.addEventListener("change", filterProducts);

// RESET FILTERS
resetButton.addEventListener("click", () => {
    selectedCategory = "All";
    maximumPrice = 10000;

    document.querySelector(
        'input[name="category"][value="All"]'
    ).checked = true;

    priceFilter.value = 10000;
    priceValue.textContent = "10,000";
    sortSelect.value = "default";

    filterProducts();
});

// PRODUCT BUTTONS
shopGrid.addEventListener("click", event => {

    const wishlistButton = event.target.closest(".wishlist-btn");

    if (wishlistButton) {
        addToWishlist(Number(wishlistButton.dataset.id));
        return;
    }

    const cartButton = event.target.closest(".shop-add-btn");

    if (cartButton) {
        addToCart(Number(cartButton.dataset.id));
    }
});

// MOBILE MENU
const menuBtn = document.getElementById("menu-btn");
const navLinks = document.querySelector(".nav-links");

menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("active");
});

// READ CATEGORY FROM URL
const urlParams = new URLSearchParams(window.location.search);
const categoryFromURL = urlParams.get("category");

if (["Clothing", "Shoes", "Watches", "Accessories"].includes(categoryFromURL)) {
    selectedCategory = categoryFromURL;

    document.querySelector(
        `input[name="category"][value="${categoryFromURL}"]`
    ).checked = true;
}

// INITIAL DISPLAY
updateCartCount();
loadProducts();
