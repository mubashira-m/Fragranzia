const express = require("express");
const checkAuth = require("../middleware/authMiddleware");
const { register, home, login ,getUsers,updateUserStatus} = require("../Controllers/authController");

const router = express.Router();

router.post("/register",register);

router.post("/login", login);

router.get("/", checkAuth, home);
router.get("/users", getUsers);
router.put("/users/:id/status", updateUserStatus);


module.exports = router;