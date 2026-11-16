const express = require("express");

const router = express.Router();

const {
  getProfile,
  updateProfile,
} = require("../Controllers/profileController");


// GET PROFILE
router.get("/:userId", getProfile);


// UPDATE PROFILE
router.put("/:userId", updateProfile);


module.exports = router;