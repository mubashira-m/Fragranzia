const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {User} = require("../Models/User");

let register = async (req, res) => {
  
  const { username, email, password } = req.body;

  const userExist = await User.findOne({ email });
  if (userExist) return res.status(400).json({ message: "User exists" });

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({ name:username, email, password: hashedPassword });

  res.status(201).json({ message: "Registered Successfully" });
}

let login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "Invalid Email" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: "Invalid Password" });

  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: "1y" });

  res.status(200).json({
    message: "Login successful",
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
       role: user.role,
    },
  });
}

let home = (req, res) => {
  
  User.findById(req.userId)
  res.json({ message: "Welcome to Home Page " });
}
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json(users);

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Failed to get users",
      error: error.message
    });
  }
};
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { blocked } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { blocked },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json(user);

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Failed to update status",
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  home,
  getUsers,
  updateUserStatus
};