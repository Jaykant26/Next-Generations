
const wishlistContainer = document.getElementById("wishlist-products");
const emptyWishlist = document.getElementById("empty-wishlist");

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("nextgen-cart")) || [];

    const count = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    document.getElementById("cart-count").textContent = count;
}

// LOAD WISHLIST FROM DATABASE
async function loadWishlist() {
    try {
        const response = await API.get("/wishlist");

        const wishlist = Array.isArray(response)
            ? response
            : response.wishlist || response.data || [];

        displayWishlist(wishlist);

    } catch (error) {
        console.error("Wishlist loading error:", error);

        if (error.message.includes("log in") ||
            error.message.includes("401")) {
            wishlistContainer.innerHTML =
                "<p>Please log in to view your wishlist.</p>";
            emptyWishlist.hidden = true;
            return;
        }

        wishlistContainer.innerHTML =
            "<p>Unable to load your wishlist. Please try again.</p>";
    }
}

// DISPLAY WISHLIST
function displayWishlist(wishlist) {
    wishlistContainer.innerHTML = "";

    if (wishlist.length === 0) {
        emptyWishlist.hidden = false;
        return;
    }

    emptyWishlist.hidden = true;

    wishlist.forEach(item => {
        const product = item.product || item;

        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <a href="product-details.html?id=${product.id}">
                <img src="${product.image}" alt="${product.name}">
            </a>

            <div class="product-info">
                <h3>${product.name}</h3>
                <p>Rs. ${Number(product.price).toLocaleString("en-PK")}</p>

                <a href="product-details.html?id=${product.id}">
                    VIEW DETAILS
                </a>

                <button class="remove-wishlist" data-id="${product.id}">
                    REMOVE
                </button>
            </div>
        `;

        wishlistContainer.appendChild(card);
    });
}

// REMOVE FROM WISHLIST
wishlistContainer.addEventListener("click", async event => {
    const button = event.target.closest(".remove-wishlist");

    if (!button) return;

    try {
        await API.delete(`/wishlist/${button.dataset.id}`);
        loadWishlist();
    } catch (error) {
        alert(error.message || "Unable to remove this product.");
    }
});

// MOBILE MENU
const menuBtn = document.getElementById("menu-btn");
const navLinks = document.querySelector(".nav-links");

if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
        navLinks.classList.toggle("active");
    });
}

// INITIAL
updateCartCount();
loadWishlist();
