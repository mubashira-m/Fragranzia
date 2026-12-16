
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDb = require("./Config/db");

const cartRoutes = require("./Routes/cartRoutes");
const categoryRoutes = require("./Routes/CategoryRoutes");
const productRoutes = require("./Routes/productRoutes");
const authRoutes = require("./Routes/authRoutes");
const profileRoutes = require("./Routes/profileRoutes");
const addressRoutes = require("./Routes/addressRoutes");
const orderRoutes = require("./Routes/orderRoutes");
const wishlistRoutes = require("./Routes/wishListRoutes");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://fragranzia-frontend-six.vercel.app"
];

// CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Database connection
app.use(async (req, res, next) => {
  try {
    await connectDb();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);

    res.status(500).json({
      message: "Database connection failed"
    });
  }
});

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Fragranzia API is running"
  });
});

// API routes
app.use("/auth", authRoutes);
app.use("/categories", categoryRoutes);
app.use("/wishlist", wishlistRoutes);
app.use("/cart", cartRoutes);
app.use("/products", productRoutes);
app.use("/profile", profileRoutes);
app.use("/address", addressRoutes);
app.use("/orders", orderRoutes);

// Local development
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
  });
}

module.exports = app;