const express = require("express");
const router = express.Router();

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} = require("../Controllers/wishlistController");

router.post("/add", addToWishlist);

router.get("/:userId", getWishlist);

router.delete("/:userId/:productId", removeFromWishlist);

module.exports = router;