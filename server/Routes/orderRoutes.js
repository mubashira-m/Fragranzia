const express = require("express");

const router = express.Router();

const {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  createRazorpayOrder,
  verifyRazorpayPayment
} = require("../Controllers/orderController");

// Create order
router.post("/", createOrder);

// Get all orders - Admin
router.get("/", getAllOrders);

// Get user's orders
router.get("/user/:userId", getUserOrders);

// Update order status
router.put("/:id/status", updateOrderStatus);
router.post("/razorpay/create-order", createRazorpayOrder);
router.post("/razorpay/verify", verifyRazorpayPayment);
module.exports = router;