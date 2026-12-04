
let products = [];

const searchParams = new URLSearchParams(window.location.search);
const initialQuery = searchParams.get("q") || "";

const searchInput = document.getElementById("search-input");
const searchForm = document.getElementById("search-form");
const searchMessage = document.getElementById("search-message");
const productContainer = document.getElementById("search-products");
const productCount = document.getElementById("product-count");
const sortSelect = document.getElementById("sort-products");
const noResults = document.getElementById("no-results");

let currentQuery = initialQuery;

searchInput.value = currentQuery;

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
            image: product.image
        }));

        displaySearchResults();

    } catch (error) {
        console.error("Search loading error:", error);

        productContainer.innerHTML =
            "<p>Unable to load products. Please try again later.</p>";

        productCount.textContent = "0 products found";
    }
}

// DISPLAY SEARCH RESULTS
function displaySearchResults() {
    let results = products.filter(product => {
        return (
            product.name.toLowerCase().includes(currentQuery.toLowerCase()) ||
            product.category.toLowerCase().includes(currentQuery.toLowerCase())
        );
    });

    // SORTING
    if (sortSelect.value === "low-high") {
        results.sort((a, b) => a.price - b.price);
    } else if (sortSelect.value === "high-low") {
        results.sort((a, b) => b.price - a.price);
    } else if (sortSelect.value === "name") {
        results.sort((a, b) => a.name.localeCompare(b.name));
    }

    productCount.textContent = `${results.length} products found`;

    searchMessage.textContent = currentQuery
        ? `Showing results for "${currentQuery}"`
        : "Showing all products";

    productContainer.innerHTML = "";

    if (results.length === 0) {
        noResults.hidden = false;
        return;
    }

    noResults.hidden = true;

    results.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <a href="product-details.html?id=${product.id}">
                <img src="${product.image}" alt="${product.name}">
            </a>

            <div class="product-info">
                <h3>${product.name}</h3>
                <p>Rs. ${product.price.toLocaleString("en-PK")}</p>
                <a href="product-details.html?id=${product.id}">
                    VIEW DETAILS
                </a>
            </div>
        `;

        productContainer.appendChild(card);
    });
}

// SEARCH FORM
searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    currentQuery = searchInput.value.trim();

    const newUrl = currentQuery
        ? `search.html?q=${encodeURIComponent(currentQuery)}`
        : "search.html";

    window.history.pushState({}, "", newUrl);

    displaySearchResults();
});

// SORTING
sortSelect.addEventListener("change", displaySearchResults);

// CART COUNT
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("nextgen-cart")) || [];

    const count = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    document.getElementById("cart-count").textContent = count;
}

// INITIAL
updateCartCount();
loadProducts();
