require("dotenv").config();
const express = require("express");
const cors = require("cors");

const path = require("path");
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

const PORT = 5000;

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

app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://fragranzia-frontend-six.vercel.app"
    ],
    credentials: true
}));
app.use(express.json());
app.use("/auth", authRoutes);
// app.use(
//   "/uploads",
//   express.static(path.join(__dirname, "uploads"))
// );
app.use("/categories", categoryRoutes);
app.use("/wishlist", wishlistRoutes);
app.use("/cart", cartRoutes);
app.use("/products", productRoutes);
app.use("/profile", profileRoutes);
app.use("/address", addressRoutes);
app.use("/orders", orderRoutes);
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});