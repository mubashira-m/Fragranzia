const mongoose = require("mongoose");                       //=========register+cart+wishlist ellethiteyum collection=========

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [3, "Name must be at least 3 characters long"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
     match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"],
    },
    phone: {
  type: String,
  default: "",
  validate: {
    validator: function (value) {
      return value === "" || /^\d{10}$/.test(value);
    },
    message: "Phone number must be exactly 10 digits",
  },
},
    // Date of Birth field
   dateOfBirth: {
   type: Date,
    default:null,
   },

   // Gender field
   gender: {
  type: String,
  enum: {
    values: ["Male", "Female", "Other", ""],
    message: "Invalid gender value",
  },
  default: "",
},
    googleId: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple users without a googleId
    },
    loginMethod: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    image: { type: String },
    status: {
      type: Boolean,
      required: [true, "Status is required"],
      default: true,
    },
    isActive: { type: Boolean, default: true },
    role: {
      type: String,
      enum: ["admin", "user"],
      default: "user",
    },
    cart: [                          //here product,quatity store inside the cart
      {                                                        //cartileek kerunna productid store
        productId: {                                          //imp:-Product collection-ലെ product ID store ചെയ്യുന്നു.
          type: mongoose.Schema.Types.ObjectId,               //aa idyilee iterationil name,price,saleprice etc... ind so access
          ref: "Products",                               //here we take reference product collection 
          required: true,                               //ref eduthal namukk repeated aayi data store aakenda, happen:-namukk front endil ninnu ayakunath specific productinte id aanu, aa id yilee content product collection enna tablilil und ath nammal edukkunnu
        },                                              //so it avoid repeted aayi data store aakunnath
        quantity: {                                       //എത്ര എണ്ണം വാങ്ങുന്നു എന്ന് store ചെയ്യുന്നു.
          type: Number,
          required: true,
          min: 1,
        },
      },
    ],
    cart_total: {
      type: Number,
      default: 0
    },
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Products",
      },
    ],
     blocked: {
  type: Boolean,
  default: false,
},
    addresses: [
  {
    fullName: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    houseName: {
      type: String,
      required: true,
    },

    street: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      required: true,
    },

    state: {
      type: String,
      required: true,
    },

    pincode: {
      type: String,
      required: true,
    },

    landmark: {
      type: String,
      default: "",
    },
     isSelected: {
  type: Boolean,
  default: false
}
  },
],
  },
 
  { timestamps: true }
);


module.exports = {
  User: mongoose.model("User", userSchema),
};
