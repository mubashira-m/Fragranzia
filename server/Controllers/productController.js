const Product = require("../Models/ProductModel");

// ================= GET ALL PRODUCTS =================

const getProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("category", "name");

    res.status(200).json(products);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ================= GET SINGLE PRODUCT =================

const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category");

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json(product);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ================= ADD PRODUCT =================

const addProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      salePrice,
      stock,
      description,
    } = req.body;

    const product = new Product({
      name,
      category,
      price,
      salePrice,
      stock,
      description,

      // Save Cloudinary image URL
      image: req.file ? req.file.path : "",
    });

    const savedProduct = await product.save();

    res.status(201).json(savedProduct);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ================= EDIT PRODUCT =================

const editProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Update product details
    const {
      name,
      category,
      price,
      salePrice,
      stock,
      description,
    } = req.body;

    if (name !== undefined) product.name = name;
    if (category !== undefined) product.category = category;
    if (price !== undefined) product.price = price;
    if (salePrice !== undefined) product.salePrice = salePrice;
    if (stock !== undefined) product.stock = stock;
    if (description !== undefined) product.description = description;

    // Update image only if a new image is uploaded
    if (req.file) {
      product.image = req.file.path;
    }

    const updatedProduct = await product.save();

    res.status(200).json(updatedProduct);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ================= BLOCK / UNBLOCK =================

const toggleBlock = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    product.blocked = !product.blocked;

    await product.save();

    res.status(200).json(product);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ================= DELETE PRODUCT =================

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ================= EXPORT =================

module.exports = {
  getProducts,
  addProduct,
  deleteProduct,
  getProduct,
  toggleBlock,
  editProduct,
};