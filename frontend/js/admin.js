
// ==========================================
// SHARED HELPERS
// ==========================================

function formatPrice(price) {
    return Number(price || 0).toLocaleString("en-PK");
}


// Get products from MySQL
async function getAdminProducts() {
    const response = await API.get("/products");

    return Array.isArray(response)
        ? response
        : response.products || [];
}


// Get categories from MySQL
async function getAdminCategories() {
    const response = await API.get("/categories");

    return Array.isArray(response)
        ? response
        : response.categories || [];
}


// Get orders from MySQL
async function getAdminOrders() {
    const response = await API.get("/orders");

    return Array.isArray(response)
        ? response
        : response.orders || [];
}


// Users are still stored in localStorage
function getAdminUsers() {
    return JSON.parse(localStorage.getItem("nextgen-users")) || [];
}


// ==========================================
// DASHBOARD
// ==========================================

async function loadDashboard() {
    const totalProducts = document.getElementById("total-products");

    if (!totalProducts) return;

    try {
        const [products, orders, users] = await Promise.all([
            getAdminProducts(),
            getAdminOrders(),
            getAdminUsers()
        ]);

        const revenue = orders.reduce(
            (total, order) => total + Number(order.total || 0),
            0
        );

        totalProducts.textContent = products.length;

        document.getElementById("total-orders").textContent =
            orders.length;

        document.getElementById("total-users").textContent =
            users.length;

        document.getElementById("total-revenue").textContent =
            "Rs. " + formatPrice(revenue);

        const recentOrders = document.getElementById("recent-orders");

        if (!recentOrders) return;

        if (orders.length === 0) {
            recentOrders.innerHTML =
                `<tr><td colspan="4">No orders available.</td></tr>`;
            return;
        }

        recentOrders.innerHTML = orders.slice(0, 5).map(order => `
            <tr>
                <td>${order.order_number}</td>
                <td>${order.customer_name}</td>
                <td>Rs. ${formatPrice(order.total)}</td>
                <td>${order.status}</td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Dashboard error:", error);

        const recentOrders = document.getElementById("recent-orders");

        if (recentOrders) {
            recentOrders.innerHTML =
                `<tr><td colspan="4">Unable to load dashboard data. Please log in as admin.</td></tr>`;
        }
    }
}

loadDashboard();


// ==========================================
// PRODUCT MANAGEMENT
// ==========================================

const productForm = document.getElementById("product-form");

let adminProductsCache = [];
let adminCategoriesCache = [];


// Populate product category dropdown using MySQL categories
async function populateProductCategories() {
    const categorySelect = document.getElementById("product-category");

    if (!categorySelect) return;

    try {
        adminCategoriesCache = await getAdminCategories();

        categorySelect.innerHTML = `
            <option value="">Select Category</option>
            ${adminCategoriesCache.map(category => `
                <option value="${category.id}">
                    ${category.name}
                </option>
            `).join("")}
        `;

    } catch (error) {
        console.error("Category dropdown error:", error);

        categorySelect.innerHTML =
            `<option value="">Unable to load categories</option>`;
    }
}


// Display products from MySQL
async function renderAdminProducts() {
    const table = document.getElementById("products-table");

    if (!table) return;

    try {
        table.innerHTML =
            `<tr><td colspan="5">Loading products...</td></tr>`;

        adminProductsCache = await getAdminProducts();

        if (adminProductsCache.length === 0) {
            table.innerHTML =
                `<tr><td colspan="5">No products found.</td></tr>`;
            return;
        }

        table.innerHTML = adminProductsCache.map(product => `
            <tr>
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td>${product.category || "-"}</td>
                <td>Rs. ${formatPrice(product.price)}</td>
                <td>
                    <button class="action-button"
                        onclick="editProduct(${product.id})">
                        EDIT
                    </button>

                    <button class="action-button delete-button"
                        onclick="deleteProduct(${product.id})">
                        DELETE
                    </button>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Product loading error:", error);

        table.innerHTML =
            `<tr><td colspan="5">Unable to load products. Please log in as admin.</td></tr>`;
    }
}


// Initialize product management
if (productForm) {

    populateProductCategories();
    renderAdminProducts();

    productForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const message = document.getElementById("product-message");

        const editingId = Number(productForm.dataset.editingId);

        const existingProduct = adminProductsCache.find(
            product => Number(product.id) === editingId
        );

        const productData = {
            name: document.getElementById("product-name").value.trim(),

            category_id: Number(
                document.getElementById("product-category").value
            ),

            price: Number(
                document.getElementById("product-price").value
            ),

            image: document.getElementById("product-image").value.trim(),

            tag: document.getElementById("product-tag").value.trim(),

            stock: existingProduct
                ? Number(existingProduct.stock || 0)
                : 0
        };

        if (
            !productData.name ||
            !productData.category_id ||
            !productData.price ||
            !productData.image
        ) {
            message.textContent = "Please complete all required fields.";
            return;
        }

        try {
            if (editingId) {

                await API.put(
                    `/products/${editingId}`,
                    productData
                );

                message.textContent =
                    "Product updated successfully.";

            } else {

                await API.post(
                    "/products",
                    productData
                );

                message.textContent =
                    "Product added successfully.";
            }

            productForm.reset();

            delete productForm.dataset.editingId;

            document.getElementById("cancel-edit").hidden = true;

            await renderAdminProducts();

            await loadDashboard();

        } catch (error) {
            console.error("Product save error:", error);

            message.textContent =
                error.message || "Unable to save product.";
        }
    });


    // Cancel product editing
    const cancelEditButton = document.getElementById("cancel-edit");

    if (cancelEditButton) {
        cancelEditButton.addEventListener("click", function() {
            productForm.reset();

            delete productForm.dataset.editingId;

            this.hidden = true;

            document.getElementById("product-message").textContent = "";
        });
    }
}


// Edit product
async function editProduct(id) {
    try {
        const product = adminProductsCache.find(
            item => Number(item.id) === Number(id)
        );

        if (!product) return;

        await populateProductCategories();

        document.getElementById("product-name").value =
            product.name || "";

        document.getElementById("product-category").value =
            String(product.category_id || "");

        document.getElementById("product-price").value =
            product.price || "";

        document.getElementById("product-image").value =
            product.image || "";

        document.getElementById("product-tag").value =
            product.tag || "";

        productForm.dataset.editingId = id;

        document.getElementById("cancel-edit").hidden = false;

        document.getElementById("product-message").textContent =
            "Editing product.";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {
        console.error("Edit product error:", error);

        alert("Unable to load product details.");
    }
}


// Delete product
async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    try {
        await API.delete(`/products/${id}`);

        alert("Product deleted successfully.");

        await renderAdminProducts();

        await loadDashboard();

    } catch (error) {
        console.error("Delete product error:", error);

        alert(error.message || "Unable to delete product.");
    }
}


// ==========================================
// ORDER MANAGEMENT
// ==========================================

const ordersTable = document.getElementById("orders-table");


async function renderAdminOrders() {
    if (!ordersTable) return;

    try {
        ordersTable.innerHTML =
            `<tr><td colspan="6">Loading orders...</td></tr>`;

        const orders = await getAdminOrders();

        if (orders.length === 0) {
            ordersTable.innerHTML =
                `<tr><td colspan="6">No orders found.</td></tr>`;
            return;
        }

        ordersTable.innerHTML = orders.map(order => `
            <tr>
                <td>${order.order_number}</td>

                <td>${order.customer_name}</td>

                <td>${new Date(order.created_at).toLocaleDateString()}</td>

                <td>Rs. ${formatPrice(order.total)}</td>

                <td>${order.status}</td>

                <td>
                    <select onchange="updateOrderStatus(${order.id}, this.value)">
                        ${[
                            "Pending",
                            "Processing",
                            "Shipped",
                            "Delivered",
                            "Cancelled"
                        ].map(status => `
                            <option value="${status}"
                                ${order.status === status ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}
                    </select>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Orders loading error:", error);

        ordersTable.innerHTML =
            `<tr><td colspan="6">Unable to load orders. Please log in as admin.</td></tr>`;
    }
}


if (ordersTable) {
    renderAdminOrders();
}


// Update order status in MySQL
async function updateOrderStatus(orderId, status) {
    try {
        await API.put(
            `/orders/${orderId}/status`,
            { status }
        );

        alert("Order status updated successfully.");

        await renderAdminOrders();

        await loadDashboard();

    } catch (error) {
        console.error("Order status error:", error);

        alert(error.message || "Unable to update order status.");

        await renderAdminOrders();
    }
}



 // ==========================================
 // USER MANAGEMENT
 // ==========================================

const usersTable = document.getElementById("users-table");


// Get users from MySQL
async function getAdminUsers() {
    const response = await API.get("/admin/users");

    return Array.isArray(response)
        ? response
        : response.users || [];
}


    // Display users
    async function renderAdminUsers() {
        if (!usersTable) return;

        try {
            usersTable.innerHTML =
                `<tr><td colspan="5">Loading users...</td></tr>`;

            const allUsers = await getAdminUsers();

            const users = allUsers.filter(user => user.role === "customer");

            if (users.length === 0) {
                usersTable.innerHTML =
                    `<tr><td colspan="5">No registered users found.</td></tr>`;
                return;
            }

            usersTable.innerHTML = users.map(user => `
                <tr>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.phone || "-"}</td>
                    <td>${user.role}</td>
                    <td>
                        <button class="action-button delete-button"
                            onclick="deleteUser(${user.id})">
                            DELETE
                        </button>
                    </td>
                </tr>
            `).join("");

        } catch (error) {
            console.error("Users loading error:", error);

            usersTable.innerHTML =
                `<tr><td colspan="5">Unable to load users. Please log in as admin.</td></tr>`;
        }
    }


    // Load users
    if (usersTable) {
        renderAdminUsers();
    }


    // Delete user from MySQL
    async function deleteUser(userId) {
        if (!confirm("Are you sure you want to delete this customer?")) {
            return;
        }

        try {
            await API.delete(`/admin/users/${userId}`);

            alert("Customer deleted successfully.");

            await renderAdminUsers();

            await loadDashboard();

        } catch (error) {
            console.error("Delete user error:", error);

            alert(error.message || "Unable to delete customer.");
        }
    }



// ==========================================
// CATEGORY MANAGEMENT
// ==========================================

const categoryForm = document.getElementById("category-form");


// Display categories from MySQL
async function renderAdminCategories() {
    const table = document.getElementById("categories-table");

    if (!table) return;

    try {
        table.innerHTML =
            `<tr><td colspan="2">Loading categories...</td></tr>`;

        const categories = await getAdminCategories();

        if (categories.length === 0) {
            table.innerHTML =
                `<tr><td colspan="2">No categories found.</td></tr>`;
            return;
        }

        table.innerHTML = categories.map(category => `
            <tr>
                <td>${category.name}</td>

                <td>
                    <button class="action-button delete-button"
                        onclick="deleteCategory(${category.id})">
                        DELETE
                    </button>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Category loading error:", error);

        table.innerHTML =
            `<tr><td colspan="2">Unable to load categories.</td></tr>`;
    }
}


// Initialize category management
if (categoryForm) {

    renderAdminCategories();

    categoryForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const input = document.getElementById("category-name");

        const category = input.value.trim();

        if (!category) {
            alert("Please enter a category name.");
            return;
        }

        try {
            await API.post("/categories", {
                name: category
            });

            alert("Category added successfully.");

            input.value = "";

            await renderAdminCategories();

            await populateProductCategories();

        } catch (error) {
            console.error("Add category error:", error);

            alert(error.message || "Unable to add category.");
        }
    });
}


// Delete category from MySQL
async function deleteCategory(id) {
    if (!confirm("Are you sure you want to delete this category?")) {
        return;
    }

    try {
        await API.delete(`/categories/${id}`);

        alert("Category deleted successfully.");

        await renderAdminCategories();

        await populateProductCategories();

    } catch (error) {
        console.error("Delete category error:", error);

        alert(
            error.message ||
            "Unable to delete category. It may be assigned to existing products."
        );
    }
}



async function loadContactMessages() {
    const table = document.getElementById("contact-messages-table");

    if (!table) return;

    try {
        const messages = await API.get("/contact");

        if (messages.length === 0) {
            table.innerHTML = `
                <tr><td colspan="7">No messages found.</td></tr>
            `;
            return;
        }

        table.innerHTML = messages.map(message => `
            <tr>
                <td>${message.id}</td>
                <td>${message.name}</td>
                <td>${message.email}</td>
                <td>${message.subject || "-"}</td>
                <td>${message.message}</td>
                <td>${new Date(message.created_at).toLocaleDateString()}</td>
                <td>
                    <button onclick="deleteContactMessage(${message.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        table.innerHTML = `
            <tr><td colspan="7">Failed to load messages.</td></tr>
        `;
    }
}

async function deleteContactMessage(id) {
    if (!confirm("Are you sure you want to delete this message?")) {
        return;
    }

    try {
        await API.delete(`/contact/${id}`);

        alert("Message deleted successfully.");

        loadContactMessages();

    } catch (error) {
        alert(error.message || "Failed to delete message.");
    }
}


if (document.getElementById("contact-messages-table")) {
    loadContactMessages();
}
