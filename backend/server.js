
  require("dotenv").config({
      path: require("path").join(__dirname, ".env")
  });

  const express = require("express");
  const session = require("express-session");
  const cors = require("cors");
  const path = require("path");

  const app = express();

  const authRoutes = require("./routes/authRoutes");
  const productRoutes = require("./routes/productRoutes");
  const categoryRoutes = require("./routes/categoryRoutes");
  const orderRoutes = require("./routes/orderRoutes");
  const contactRoutes = require("./routes/contactRoutes");
  const wishlistRoutes = require("./routes/wishlistRoutes");
  const adminRoutes = require("./routes/adminRoutes");
  const setupAdmin = require("./config/adminSetup");

  app.use(cors({
      origin: true,
      credentials: true
  }));

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
          httpOnly: true,
          secure: false,
          sameSite: "lax",
          maxAge: 24 * 60 * 60 * 1000
      }
  }));

  // API routes
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/contact", contactRoutes);
  app.use("/api/wishlist", wishlistRoutes);
  app.use("/api/admin", adminRoutes);

  // Frontend files
  app.use(express.static(path.join(__dirname, "../frontend")));

  app.get("/", (req, res) => {
      res.sendFile(path.join(__dirname, "../frontend/index.html"));
  });

  // Start server
const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await setupAdmin();

        app.listen(PORT, () => {
            console.log(`Next Generations server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
