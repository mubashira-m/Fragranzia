const express = require("express");

const router = express.Router();

const {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  selectAddress,
  getUserOrders,
} = require("../Controllers/addressController");

router.put("/select", selectAddress);
// GET ADDRESSES
router.get("/:userId", getAddresses);

// ADD ADDRESS
router.post("/:userId", addAddress);

// UPDATE ADDRESS
router.put("/:userId/:addressId", updateAddress);

// DELETE ADDRESS
router.delete("/:userId/:addressId", deleteAddress);
router.put("/:userId/select/:addressId", selectAddress);

module.exports = router;
