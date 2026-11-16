const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    customer: {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      name: String,
      email: String,
      phone: String,
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Products",
        },
            image: {
          type: String,
        },
        quantity: {
          type: Number,
          required: true,
        },

        price: {
          type: Number,
          required: true,
        },
      },
    ],

    shippingAddress: {
      name: String,
      address: String,
      city: String,
      state: String,
      pincode: String,
      phone: String,
    },

    paymentMethod: {
      type: String,
      default: "COD",
    },

    paymentStatus: {
      type: String,
      default: "Pending",
    },
razorpayOrderId: {
  type: String,
  unique: true,
  sparse: true,
},

razorpayPaymentId: {
  type: String,
  unique: true,
  sparse: true,
},
totalAmount: {
  type: Number,
  default: 0,
},

    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "shipping",
        "delivered",
        "returned",
        "cancelled",
      ],
      default: "pending",
    },
  },

  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Order", orderSchema);