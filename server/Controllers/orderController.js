
const mongoose = require("mongoose");
const crypto = require("crypto");

const Order = require("../Models/OrderModel");
const { User } = require("../Models/User");
const Product = require("../Models/ProductModel");
const razorpay = require("../Utils/Razorpay");

// ======================================
// HELPER: GET CART AND ADDRESS DETAILS
// ======================================

const getOrderDetails = (user) => {
  if (!user.cart || user.cart.length === 0) {
    throw new Error("Your cart is empty");
  }

  const selectedAddress = user.addresses.find(
    (address) => address.isSelected === true
  );

  if (!selectedAddress) {
    throw new Error("Please select a shipping address");
  }

  let totalAmount = 0;
  const orderItems = [];

  for (const item of user.cart) {
    const product = item.productId;

    if (!product) {
      throw new Error("Product not found");
    }

    if (product.stock < item.quantity) {
      throw new Error(`${product.name} is out of stock`);
    }

    const price =
      product.salePrice > 0
        ? product.salePrice
        : product.price;

    totalAmount += price * item.quantity;

    orderItems.push({
      product: product._id,
      image: product.image,
      quantity: item.quantity,
      price: price,
    });
  }

  const shippingAddress = {
    name: selectedAddress.fullName,
    address: [
      selectedAddress.houseName,
      selectedAddress.street,
      selectedAddress.landmark,
    ]
      .filter(Boolean)
      .join(", "),
    city: selectedAddress.city,
    state: selectedAddress.state,
    pincode: selectedAddress.pincode,
    phone: selectedAddress.phone,
  };

  return {
    orderItems,
    totalAmount,
    shippingAddress,
  };
};


// ======================================
// HELPER: SAVE ORDER, REDUCE STOCK,
// AND CLEAR CART
// ======================================

const saveOrderFromCart = async ({
  userId,
  paymentMethod,
  paymentStatus,
  session,
  razorpayOrderId,
  razorpayPaymentId,
  expectedAmount,
}) => {

  const user = await User.findById(userId)
    .populate("cart.productId")
    .session(session);

  if (!user) {
    throw new Error("User not found");
  }

  const {
    orderItems,
    totalAmount,
    shippingAddress,
  } = getOrderDetails(user);

  // Verify the amount again before saving
  if (
    expectedAmount !== undefined &&
    Math.round(totalAmount * 100) !== expectedAmount
  ) {
    throw new Error("Payment amount mismatch");
  }

  // Reduce product stock
  for (const item of orderItems) {
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: item.product,
        stock: { $gte: item.quantity },
      },
      {
        $inc: {
          stock: -item.quantity,
        },
      },
      {
        new: true,
        session,
      }
    );

    if (!updatedProduct) {
      throw new Error(
        "Insufficient stock for one or more products"
      );
    }
  }

  // Create order
  const orders = await Order.create(
    [
      {
        customer: {
          userId: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        },

        items: orderItems,
        shippingAddress,

        paymentMethod,
        paymentStatus,
        totalAmount,

      status: paymentMethod === "COD" ? "pending" : "processing",

        razorpayOrderId,
        razorpayPaymentId,
      },
    ],
    { session }
  );

  // Clear cart after order creation
  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        cart: [],
        cart_total: 0,
      },
    },
    { session }
  );

  return orders[0];
};


// ======================================
// 1. CREATE COD ORDER
// ======================================

const createOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { userId } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    let newOrder;

    await session.withTransaction(async () => {
      newOrder = await saveOrderFromCart({
        userId,
        paymentMethod: "COD",
        paymentStatus: "Pending",
        session,
      });
    });

    return res.status(201).json({
      success: true,
      message: "COD order placed successfully",
      order: newOrder,
    });

  } catch (error) {
    console.log("Create COD order error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create order",
    });

  } finally {
    await session.endSession();
  }
};


// ======================================
// 2. CREATE RAZORPAY ORDER
// ======================================

const createRazorpayOrder = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(userId)
      .populate("cart.productId");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const {
      totalAmount,
    } = getOrderDetails(user);

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `FRAG_${Date.now()}`,
      notes: {
        userId: user._id.toString(),
      },
    });

    return res.status(200).json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      order: razorpayOrder,
      totalAmount,
    });

  } catch (error) {
    console.log("Razorpay order error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create Razorpay order",
    });
  }
};


// ======================================
// 3. VERIFY RAZORPAY PAYMENT
// ======================================

const verifyRazorpayPayment = async (req, res) => {
  let session;

  try {
    const {
      userId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    // Check required fields
    if (
      !mongoose.isValidObjectId(userId) ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are missing or invalid",
      });
    }

    // Verify Razorpay signature
    const generatedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(
        razorpay_order_id + "|" + razorpay_payment_id
      )
      .digest("hex");

    const signatureBuffer = Buffer.from(
      generatedSignature,
      "hex"
    );

    const receivedBuffer = Buffer.from(
      razorpay_signature,
      "hex"
    );

    if (
      signatureBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(
        signatureBuffer,
        receivedBuffer
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Check duplicate order
    const existingOrder = await Order.findOne({
      $or: [
        { razorpayOrderId: razorpay_order_id },
        { razorpayPaymentId: razorpay_payment_id },
      ],
    });

    if (existingOrder) {
      if (
        existingOrder.customer.userId.toString() !== userId
      ) {
        return res.status(403).json({
          success: false,
          message: "This payment belongs to another user",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Order already created",
        order: existingOrder,
      });
    }

    // Fetch payment from Razorpay
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured successfully",
      });
    }

    // Fetch Razorpay order
    const razorpayOrder = await razorpay.orders.fetch(
      razorpay_order_id
    );

    if (
      !razorpayOrder.notes ||
      razorpayOrder.notes.userId !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "Payment order does not belong to this user",
      });
    }

    // Verify payment amount
    if (
      payment.amount !== razorpayOrder.amount ||
      payment.amount !== Math.round(
        Number(razorpayOrder.amount) 
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount mismatch",
      });
    }

    // Save order using transaction
    session = await mongoose.startSession();

    let newOrder;

    await session.withTransaction(async () => {
      newOrder = await saveOrderFromCart({
        userId,
        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        session,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        expectedAmount: payment.amount,
      });
    });

    return res.status(200).json({
      success: true,
      message: "Payment successful. Order placed!",
      order: newOrder,
    });

  } catch (error) {
    console.log("Razorpay verification error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Payment verification failed",
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


// ======================================
// 4. GET USER ORDERS
// ======================================

const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const orders = await Order.find({
      "customer.userId": userId,
    })
      .populate("items.product")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "User orders fetched successfully",
      orders,
    });

  } catch (error) {
    console.log("Get user orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user orders",
      error: error.message,
    });
  }
};


// ======================================
// 5. GET ALL ORDERS - ADMIN
// ======================================

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customer.userId", "name email phone")
      .populate("items.product")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "All orders fetched successfully",
      orders,
    });

  } catch (error) {
    console.log("Get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};


// ======================================
// 6. UPDATE ORDER STATUS
// ======================================

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "processing",
      "shipping",
      "delivered",
      "returned",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        status,
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customer.userId", "name email phone")
      .populate("items.product");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });

  } catch (error) {
    console.log("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
      error: error.message,
    });
  }
};


// ======================================
// EXPORT CONTROLLER FUNCTIONS
// ======================================

module.exports = {
  createOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
};
