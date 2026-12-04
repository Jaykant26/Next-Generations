
require("dotenv").config({
    path: require("path").join(__dirname, "../.env")
});

const db = require("../config/db");

const products = [
    // CLOTHING
    {
        name: "Classic Black T-Shirt",
        category: "Clothing",
        price: 2200,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
        tag: "NEW",
        description: "A comfortable black T-shirt with a clean, timeless design.",
        stock: 30
    },
    {
        name: "Casual Denim Jacket",
        category: "Clothing",
        price: 5500,
        image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600",
        tag: "POPULAR",
        description: "A versatile denim jacket for everyday styling.",
        stock: 20
    },
    {
        name: "White Casual Shirt",
        category: "Clothing",
        price: 2800,
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600",
        tag: "TRENDING",
        description: "A simple white shirt suitable for casual occasions.",
        stock: 25
    },
    {
        name: "Classic Blue Jeans",
        category: "Clothing",
        price: 4200,
        image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600",
        tag: "BEST SELLER",
        description: "Classic blue denim jeans designed for everyday comfort.",
        stock: 25
    },
    {
        name: "Grey Casual Hoodie",
        category: "Clothing",
        price: 3900,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
        tag: "POPULAR",
        description: "A comfortable grey hoodie for relaxed everyday wear.",
        stock: 18
    },
    {
        name: "Slim Fit Black Trousers",
        category: "Clothing",
        price: 3500,
        image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600",
        tag: "NEW",
        description: "Modern slim-fit black trousers with a clean finish.",
        stock: 20
    },

    // SHOES
    {
        name: "Minimal White Sneakers",
        category: "Shoes",
        price: 4500,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
        tag: "BEST SELLER",
        description: "Minimal everyday sneakers with a clean modern look.",
        stock: 20
    },
    {
        name: "Classic Running Shoes",
        category: "Shoes",
        price: 4900,
        image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600",
        tag: "POPULAR",
        description: "Lightweight shoes designed for everyday movement.",
        stock: 22
    },
    {
        name: "Leather Formal Shoes",
        category: "Shoes",
        price: 6200,
        image: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=600",
        tag: "PREMIUM",
        description: "Smart formal shoes for professional and special occasions.",
        stock: 15
    },
    {
        name: "Classic High-Top Sneakers",
        category: "Shoes",
        price: 5200,
        image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600",
        tag: "TRENDING",
        description: "High-top sneakers with a timeless casual design.",
        stock: 18
    },
    {
        name: "Casual Everyday Loafers",
        category: "Shoes",
        price: 4800,
        image: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600",
        tag: "NEW",
        description: "Comfortable loafers for smart casual outfits.",
        stock: 16
    },
    {
        name: "Classic Leather Boots",
        category: "Shoes",
        price: 7500,
        image: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600",
        tag: "PREMIUM",
        description: "Durable leather boots with a classic silhouette.",
        stock: 12
    },

    // WATCHES
    {
        name: "Classic Wrist Watch",
        category: "Watches",
        price: 6500,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
        tag: "POPULAR",
        description: "A classic wristwatch with a versatile everyday design.",
        stock: 15
    },
    {
        name: "Modern Silver Watch",
        category: "Watches",
        price: 7200,
        image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600",
        tag: "TRENDING",
        description: "A modern silver watch with a refined appearance.",
        stock: 12
    },
    {
        name: "Minimalist Black Watch",
        category: "Watches",
        price: 5800,
        image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600",
        tag: "BEST SELLER",
        description: "A minimalist black watch for simple everyday styling.",
        stock: 14
    },
    {
        name: "Luxury Gold Watch",
        category: "Watches",
        price: 9500,
        image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600",
        tag: "PREMIUM",
        description: "A gold-tone watch with an elegant statement design.",
        stock: 8
    },
    {
        name: "Sport Digital Watch",
        category: "Watches",
        price: 4200,
        image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600",
        tag: "NEW",
        description: "A sporty digital-style watch for active everyday use.",
        stock: 18
    },
    {
        name: "Elegant Brown Leather Watch",
        category: "Watches",
        price: 6800,
        image: "https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=600",
        tag: "POPULAR",
        description: "An elegant watch featuring a brown leather-style strap.",
        stock: 10
    },

    // ACCESSORIES
    {
        name: "Everyday Leather Bag",
        category: "Accessories",
        price: 3800,
        image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600",
        tag: "POPULAR",
        description: "A practical everyday bag with a timeless design.",
        stock: 15
    },
    {
        name: "Classic Sunglasses",
        category: "Accessories",
        price: 1800,
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600",
        tag: "TRENDING",
        description: "Classic sunglasses to complete your everyday look.",
        stock: 25
    },
    {
        name: "Minimalist Leather Wallet",
        category: "Accessories",
        price: 1500,
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600",
        tag: "NEW",
        description: "A compact wallet with a minimalist design.",
        stock: 30
    },
    {
        name: "Modern Travel Backpack",
        category: "Accessories",
        price: 4200,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
        tag: "BEST SELLER",
        description: "A versatile backpack for travel and daily use.",
        stock: 18
    },
    {
        name: "Classic Leather Belt",
        category: "Accessories",
        price: 1600,
        image: "https://images.unsplash.com/photo-1624222247344-550fb8a0d2f7?w=600",
        tag: "POPULAR",
        description: "A classic belt designed to complement everyday outfits.",
        stock: 25
    },
    {
        name: "Stylish Everyday Handbag",
        category: "Accessories",
        price: 5200,
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
        tag: "PREMIUM",
        description: "A stylish handbag for everyday and casual occasions.",
        stock: 12
    }
];

async function seedProducts() {
    try {
        const [categories] = await db.query(
            "SELECT id, name FROM categories"
        );

        const categoryMap = {};

        categories.forEach(category => {
            categoryMap[category.name] = category.id;
        });

        for (const product of products) {
            const categoryId = categoryMap[product.category];

            if (!categoryId) {
                throw new Error(`Category not found: ${product.category}`);
            }

            const [existing] = await db.query(
                "SELECT id FROM products WHERE name = ?",
                [product.name]
            );

            if (existing.length > 0) {
                await db.query(
                    `UPDATE products
                     SET category_id = ?, price = ?, image = ?,
                         tag = ?, description = ?, stock = ?
                     WHERE id = ?`,
                    [
                        categoryId,
                        product.price,
                        product.image,
                        product.tag,
                        product.description,
                        product.stock,
                        existing[0].id
                    ]
                );
            } else {
                await db.query(
                    `INSERT INTO products
                     (name, category_id, price, image, tag, description, stock)
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        product.name,
                        categoryId,
                        product.price,
                        product.image,
                        product.tag,
                        product.description,
                        product.stock
                    ]
                );
            }
        }

        console.log(`${products.length} products seeded successfully!`);
    } catch (error) {
        console.error("Product seeding failed:", error.message);
    } finally {
        await db.end();
    }
}

seedProducts();
