
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Share2,
  Trash2
} from "lucide-react";
import Swal from "sweetalert2";
import "./Cart.css";

const API_URL = import.meta.env.VITE_API_URL;

const Cart = () => {
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyItems, setBusyItems] = useState([]);

  // ---------------- GET CART ----------------

  const getCart = async () => {
    if (!userId) {
      setCart([]);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        `${API_URL}/cart/${userId}`
      );

      setCart(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log("Get Cart Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCart();
  }, []);

  // ---------------- PRODUCT IMAGE ----------------

  const getImage = (image) => {
    if (!image) return "/placeholder.png";

    if (image.startsWith("http")) {
      return image;
    }

    return `${API_URL}${image}`;
  };

  // ---------------- SELLING PRICE ----------------

  const getSellingPrice = (product) => {
    const salePrice = Number(product?.salePrice);

    if (salePrice > 0) {
      return salePrice;
    }

    return Number(product?.price) || 0;
  };

  // ---------------- LOADING CONTROL ----------------

  const setItemBusy = (id, busy) => {
    setBusyItems((previous) => {
      if (busy) {
        return [...previous, id];
      }

      return previous.filter((itemId) => itemId !== id);
    });
  };

  // ---------------- DELETE PRODUCT ----------------

 const removeFromCart = async (productId) => {
  const result = await Swal.fire({
    title: "Remove Product?",
    text: "Are you sure you want to remove this product from your cart?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Remove",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#00465a",
    cancelButtonColor: "#777",
  });

  if (!result.isConfirmed) return;

  try {
    await axios.delete(`${API_URL}/cart/${userId}/${productId}`);

    await getCart();

    Swal.fire({
      title: "Removed!",
      text: "Product removed from your cart.",
      icon: "success",
      confirmButtonColor: "#00465a",
    });
  } catch (error) {
    console.log("Delete Cart Error:", error);

    Swal.fire({
      title: "Error!",
      text: "Unable to remove product.",
      icon: "error",
      confirmButtonColor: "#00465a",
    });
  }
};

  // ---------------- UPDATE QUANTITY ----------------

 const updateQuantity = async (item, newQuantity) => {
  if (newQuantity < 1) return;

  if (busyItems.includes(item._id)) return;

  try {
    setItemBusy(item._id, true);

    const productId = item.productId._id;

    const response = await axios.put(
      `${API_URL}/cart/${userId}/${productId}`,
      {
        quantity: newQuantity,
      }
    );

    setCart((previous) =>
      previous.map((cartItem) =>
        cartItem._id === item._id
          ? { ...cartItem, quantity: newQuantity }
          : cartItem
      )
    );

  } catch (error) {
    console.log("Quantity Update Error:", error.response?.data || error);

    Swal.fire({
      title: "Update Failed!",
      text: "Unable to update product quantity.",
      icon: "error",
      confirmButtonColor: "#00465a",
    });

  } finally {
    setItemBusy(item._id, false);
  }
};

  // ---------------- SHARE PRODUCT ----------------

  const shareProduct = async (product) => {
  const productUrl = `${window.location.origin}/products/${product._id}`;

  try {
    if (navigator.share) {
      await navigator.share({
        title: product.name,
        text: `Discover ${product.name} at Fragranzia!`,
        url: productUrl,
      });
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(productUrl);

      Swal.fire({
        title: "Link Copied!",
        text: "Product link copied successfully.",
        icon: "success",
        timer: 1800,
        showConfirmButton: false,
      });
    } else {
      await Swal.fire({
        title: "Share Product",
        text: productUrl,
        icon: "info",
        confirmButtonText: "OK",
        confirmButtonColor: "#00465a",
      });
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      console.log("Share Error:", error);

      Swal.fire({
        title: "Sharing Failed!",
        text: "Unable to share this product.",
        icon: "error",
        confirmButtonColor: "#00465a",
      });
    }
  }
};

  // ---------------- PRICE CALCULATIONS ----------------

  const originalTotal = cart.reduce((total, item) => {
    const product = item.productId;

    if (!product) return total;

    return (
      total +
      (Number(product.price) || 0) *
        (Number(item.quantity) || 0)
    );
  }, 0);

  const totalPrice = cart.reduce((total, item) => {
    const product = item.productId;

    if (!product) return total;

    return (
      total +
      getSellingPrice(product) *
        (Number(item.quantity) || 0)
    );
  }, 0);

  const totalDiscount = Math.max(0, originalTotal - totalPrice);

  const totalItems = cart.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  const formatPrice = (price) =>
    `Rs ${Number(price).toLocaleString("en-IN")}`;

  // ---------------- BUY PRODUCT / CHECKOUT ----------------
const handleBuy = () => {
  if (cart.length === 0) {
    Swal.fire({
      title: "Your Cart is Empty!",
      text: "Please add some products before proceeding.",
      icon: "warning",
      confirmButtonText: "Continue Shopping",
      confirmButtonColor: "#00465a",
    }).then((result) => {
      if (result.isConfirmed) {
        navigate("/products");
      }
    });

    return;
  }

  navigate("/payment");
};
// INCREASE QUANTITY
const increaseQuantity = (item) => {
  const currentQuantity = Number(item.quantity) || 1;
  updateQuantity(item, currentQuantity + 1);
};

// DECREASE QUANTITY
const decreaseQuantity = (item) => {
  const currentQuantity = Number(item.quantity) || 1;

  if (currentQuantity > 1) {
    updateQuantity(item, currentQuantity - 1);
  }
};
  // ---------------- RENDER ----------------

  return (
     <div className="cart-page-wrapper">

      

      <main className="cart-main">

        {/* PAGE TITLE */}

        <div className="cart-page-title">
          <h1>Cart</h1>

          <p>
            <span onClick={() => navigate("/")}>Home</span>
            {" / Cart"}
          </p>
        </div>

        {loading ? (
          <div className="cart-loading">
            Loading your cart...
          </div>
        ) : cart.length === 0 ? (

          /* EMPTY CART */

          <div className="empty-cart">
            <ShoppingCart size={55} strokeWidth={1.3} />

            <h2>Your Cart is Empty</h2>

            <p>
              Discover your favourite fragrances and add them
              to your shopping cart.
            </p>

            <button
              onClick={() => navigate("/products")}
            >
              Continue Shopping
            </button>
          </div>

        ) : (

          /* CART CONTENT */

          <div className="cart-layout">

            {/* LEFT SIDE - PRODUCTS */}

            <section className="cart-products-list">

              {cart.map((item) => {
                const product = item.productId;

                if (!product) return null;

                const sellingPrice = getSellingPrice(product);
                const originalPrice = Number(product.price) || 0;

                const discount =
                  originalPrice > sellingPrice
                    ? Math.round(
                        ((originalPrice - sellingPrice) /
                          originalPrice) *
                          100
                      )
                    : 0;

                const isBusy = busyItems.includes(item._id);

                return (
                  <div
                    className="cart-product-card"
                    key={item._id}
                  >

                    {/* IMAGE */}

                    <div className="cart-image-box">
                      <img
                        src={getImage(product.image)}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.png";
                        }}
                      />
                    </div>

                    {/* DETAILS */}

                    <div className="cart-product-info">

                      <h3>{product.name}</h3>

                      {/* QUANTITY */}

                      <div className="cart-quantity">

                        <button
                          onClick={() => decreaseQuantity(item)}
                          disabled={isBusy || item.quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() => increaseQuantity(item)}
                          disabled={isBusy}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>

                      </div>

                      {/* PRICE */}

                      <div className="cart-price-details">

                        <strong>
                          Rs {sellingPrice.toLocaleString("en-IN")}
                        </strong>

                        {originalPrice > sellingPrice && (
                          <>
                            <del>
                              Rs {originalPrice.toLocaleString("en-IN")}
                            </del>

                            <span className="cart-discount">
                              {discount}% off
                            </span>
                          </>
                        )}

                      </div>

                      {/* BUTTONS */}

                      <div className="cart-product-actions">

                        <button
                          className="cart-delete-btn"
                          onClick={() => removeFromCart(product._id)}
                          disabled={isBusy}
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>

                        <button
                          className="cart-share-btn"
                          onClick={() => shareProduct(product)}
                        >
                          <Share2 size={13} />
                          Share
                        </button>

                        <button
                          className="cart-buy-btn"
                          onClick={handleBuy}
                        >
                          Buy
                        </button>

                      </div>

                    </div>

                  </div>
                );
              })}

            </section>

            {/* RIGHT SIDE - CHECKOUT */}

            <aside className="cart-checkout-box">

              <h3>Check Out</h3>

              <div className="checkout-summary-row">
                <span>Price ({totalItems} item)</span>
                <strong>{formatPrice(originalTotal)}</strong>
              </div>

              <div className="checkout-summary-row">
                <span>Discount</span>

                <strong className="discount-text">
                  {formatPrice(totalDiscount)}
                </strong>
              </div>

              <div className="checkout-summary-row">
                <span>Delivery Charge</span>
                <strong className="free-text">Free</strong>
              </div>

              <div className="checkout-divider"></div>

              <div className="checkout-total-row">
                <span>Total Amount</span>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>

              <button
                className="cart-checkout-btn"
                onClick={handleBuy}
              >
                Proceed to Buy
              </button>

              <p className="checkout-security">
                Safe and Secure Payments by Fragranzia.
                <br />
                100% Authentic Products.
              </p>

            </aside>

          </div>
        )}

      </main>


    </div>
  );
};

export default Cart;
