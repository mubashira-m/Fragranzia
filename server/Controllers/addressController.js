const { User } = require("../Models/User");


// GET ALL ADDRESSES
const getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("addresses");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user.addresses);

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Failed to get addresses",
    });
  }
};


// ADD ADDRESS
const addAddress = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const {
      fullName,
      phone,
      houseName,
      street,
      city,
      state,
      pincode,
      landmark,
    } = req.body;

    const newAddress = {
      fullName,
      phone,
      houseName,
      street,
      city,
      state,
      pincode,
      landmark,
    };

    user.addresses.push(newAddress);

    await user.save();

    res.status(201).json({
      message: "Address added successfully",
      addresses: user.addresses,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Failed to add address",
    });
  }
};


// UPDATE ADDRESS
const updateAddress = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const address = user.addresses.id(req.params.addressId);

    if (!address) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    address.fullName = req.body.fullName;
    address.phone = req.body.phone;
    address.houseName = req.body.houseName;
    address.street = req.body.street;
    address.city = req.body.city;
    address.state = req.body.state;
    address.pincode = req.body.pincode;
    address.landmark = req.body.landmark;

    await user.save();

    res.status(200).json({
      message: "Address updated successfully",
      addresses: user.addresses,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Failed to update address",
    });
  }
};


// DELETE ADDRESS
const deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const address = user.addresses.id(req.params.addressId);

    if (!address) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    address.deleteOne();

    await user.save();

    res.status(200).json({
      message: "Address removed successfully",
      addresses: user.addresses,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Failed to delete address",
    });
  }
};
// SELECT ADDRESS
const selectAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const address = user.addresses.id(addressId);

    if (!address) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    // Make all addresses unselected
    user.addresses.forEach((item) => {
      item.isSelected = false;
    });

    // Select clicked address
    address.isSelected = true;

    await user.save();

    res.status(200).json({
      message: "Address selected successfully",
      addresses: user.addresses,
      selectedAddress: address,
    });

  } catch (error) {
    console.log("Selection error:", error);

    res.status(500).json({
      message: "Error selecting address",
    });
  }
};

module.exports = {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
   selectAddress,
};