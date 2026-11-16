
const express = require("express");
const router = express.Router();

const {
  addToCart,
  getCart,
  removeFromCart,
  updateQuantity,
} = require("../Controllers/cartController");

router.post("/", addToCart);
router.get("/:userId", getCart);
router.delete("/:userId/:productId", removeFromCart);
router.put("/:userId/:productId", updateQuantity);

module.exports = router;
