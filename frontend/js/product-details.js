
// GET PRODUCT ID FROM URL
const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("id"));

// PAGE ELEMENTS
const detailImage = document.getElementById("detail-image");
const detailName = document.getElementById("detail-name");
const detailPrice = document.getElementById("detail-price");
const detailCategory = document.getElementById("detail-category");
const detailTag = document.getElementById("detail-tag");
const quantityInput = document.getElementById("product-quantity");

let product = null;

// LOAD PRODUCT FROM DATABASE
async function loadProduct() {
    try {
        if (!productId || !Number.isInteger(productId)) {
            throw new Error("Invalid product ID.");
        }

        const response = await API.get(`/products/${productId}`);

        product = response.product || response.data || response;

        if (!product || !product.id) {
            throw new Error("Product not found.");
        }

        // Display product information
        detailImage.src = product.image;
        detailImage.alt = product.name;

        detailName.textContent = product.name;

        detailPrice.textContent =
            `Rs. ${Number(product.price).toLocaleString("en-PK")}`;

        detailCategory.textContent =
            product.category_name || product.category || "";

        detailTag.textContent = product.tag || "";

        document.getElementById("breadcrumb-product").textContent =
            product.name;

        document.title = `${product.name} | Next Generations`;

    } catch (error) {
        console.error("Product loading error:", error);

        document.querySelector(".product-details-container").innerHTML =
            "<h2>Product not found.</h2>";
    }
}

// QUANTITY CONTROLS
document.getElementById("quantity-minus").addEventListener("click", () => {
    let quantity = Number(quantityInput.value);

    if (quantity > 1) {
        quantityInput.value = quantity - 1;
    }
});

document.getElementById("quantity-plus").addEventListener("click", () => {
    let quantity = Number(quantityInput.value);

    if (quantity < 99) {
        quantityInput.value = quantity + 1;
    }
});

quantityInput.addEventListener("change", () => {
    let quantity = Number(quantityInput.value);

    if (!Number.isFinite(quantity) || quantity < 1) {
        quantityInput.value = 1;
    } else if (quantity > 99) {
        quantityInput.value = 99;
    }
});

// CART DATA
let cart = JSON.parse(localStorage.getItem("nextgen-cart")) || [];

function saveCart() {
    localStorage.setItem("nextgen-cart", JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    document.getElementById("cart-count").textContent = count;
}

// ADD PRODUCT TO CART
document.getElementById("detail-add-cart").addEventListener("click", () => {
    if (!product) return;

    const size = document.getElementById("product-size").value;
    const color = document.getElementById("product-color").value;
    const quantity = Number(quantityInput.value);

    if (!size) {
        alert("Please select a size.");
        return;
    }

    if (!color) {
        alert("Please select a colour.");
        return;
    }

    const existingItem = cart.find(item =>
        item.id === product.id &&
        item.size === size &&
        item.color === color
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: Number(product.id),
            name: product.name,
            price: Number(product.price),
            category: product.category_name || product.category || "",
            image: product.image,
            tag: product.tag || "",
            size: size,
            color: color,
            quantity: quantity
        });
    }

    saveCart();
    updateCartCount();

    alert(`${product.name} added to cart!`);
});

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

// INITIAL
updateCartCount();
loadProduct();
