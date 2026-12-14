
import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

import "./Payment.css";

const API_URL = import.meta.env.VITE_API_URL;

// ======================================
// LOAD RAZORPAY
// ======================================

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src =
      "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

// ======================================
// SWEETALERT LOADING
// ======================================

const showLoadingAlert = (title, text) => {
  Swal.fire({
    title,
    text,
    allowOutsideClick: false,
    allowEscapeKey: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
};

const Payment = () => {
  // ======================================
  // STATES
  // ======================================

  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);

  const [selectedPayment, setSelectedPayment] =
    useState("razorpay");

  const [paymentSuccess, setPaymentSuccess] =
    useState(false);

  const [paymentFailed, setPaymentFailed] =
    useState(false);

  const [orderId, setOrderId] = useState(null);
  const [loading, setLoading] = useState(false);

  const userId = localStorage.getItem("userId");

  // ======================================
  // GET CART
  // ======================================

  const getCart = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/cart/${userId}`
      );

      setCart(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.log("Error fetching cart:", error);
    }
  };

  // ======================================
  // GET ADDRESSES
  // ======================================

  const getAddress = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/address/${userId}`
      );

      setAddresses(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.log("Error fetching address:", error);
    }
  };

  // ======================================
  // SELECTED ADDRESS
  // ======================================

  const selectedAddress = addresses.find(
    (address) => address.isSelected === true
  );

  // ======================================
  // USE EFFECT
  // ======================================

  useEffect(() => {
    if (userId) {
      getCart();
      getAddress();
    }
  }, []);

  // ======================================
  // PRODUCT IMAGE
  // ======================================

  const getImage = (image) => {
    if (!image) {
      return "/placeholder.png";
    }

    if (image.startsWith("http")) {
      return image;
    }

    return `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  // ======================================
  // PRODUCT PRICE
  // ======================================

  const getSellingPrice = (product) => {
    const salePrice = Number(product?.salePrice) || 0;
    const price = Number(product?.price) || 0;

    return salePrice > 0 ? salePrice : price;
  };

  // ======================================
  // TOTAL PRICE
  // ======================================

  const totalAmount = cart.reduce((total, item) => {
    if (!item.productId) return total;

    return (
      total +
      getSellingPrice(item.productId) *
        (Number(item.quantity) || 0)
    );
  }, 0);

  // ======================================
  // ORIGINAL PRICE
  // ======================================

  const originalAmount = cart.reduce((total, item) => {
    if (!item.productId) return total;

    const originalPrice =
      Number(item.productId.price) || 0;

    return (
      total +
      originalPrice * (Number(item.quantity) || 0)
    );
  }, 0);

  // ======================================
  // DISCOUNT
  // ======================================

  const discount = Math.max(
    0,
    originalAmount - totalAmount
  );

  // ======================================
  // HANDLE PAYMENT
  // ======================================

  const handlePayment = async () => {
    // LOGIN VALIDATION

    if (!userId) {
      const result = await Swal.fire({
        icon: "warning",
        title: "Login Required",
        text: "Please login before making payment.",
        showCancelButton: true,
        confirmButtonText: "Go to Login",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#00465a",
      });

      if (result.isConfirmed) {
        window.location.href = "/login";
      }

      return;
    }

    // ADDRESS VALIDATION

    if (!selectedAddress) {
      Swal.fire({
        icon: "warning",
        title: "Delivery Address Required",
        text: "Please select a delivery address before placing your order.",
        confirmButtonColor: "#00465a",
      });

      return;
    }

    // EMPTY CART VALIDATION

    if (cart.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Your Cart Is Empty",
        text: "Please add products before placing an order.",
        confirmButtonColor: "#00465a",
      });

      return;
    }

    // PRODUCT VALIDATION

    if (cart.some((item) => !item.productId)) {
      Swal.fire({
        icon: "error",
        title: "Product Details Missing",
        text: "Some product details are missing. Please refresh your cart.",
        confirmButtonColor: "#00465a",
      });

      return;
    }

    try {
      setLoading(true);
      setPaymentFailed(false);

      // ==================================
      // 1. CASH ON DELIVERY
      // ==================================

      if (selectedPayment === "cod") {
        showLoadingAlert(
          "Placing Your Order",
          "Please wait while we confirm your order..."
        );

        const orderData = {
          userId,

          items: cart.map((item) => ({
            product: item.productId._id,
            image: item.productId.image,
            quantity: item.quantity,
            price: getSellingPrice(item.productId),
          })),

          shippingAddress: {
            name: selectedAddress.fullName,
            phone: selectedAddress.phone,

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
          },

          paymentMethod: "COD",
          paymentStatus: "Pending",
          totalAmount,
        };

        const response = await axios.post(
          `${API_URL}/orders`,
          orderData
        );

        Swal.close();

        setOrderId(response.data.order._id);
        setPaymentSuccess(true);

        await getCart();

        setLoading(false);
        return;
      }

      // ==================================
      // 2. LOAD RAZORPAY CHECKOUT
      // ==================================

      showLoadingAlert(
        "Preparing Payment",
        "Please wait while we connect to the payment gateway..."
      );

      const loaded = await loadRazorpay();

      if (!loaded) {
        throw new Error(
          "Razorpay SDK failed to load. Please try again."
        );
      }

      // ==================================
      // 3. CREATE RAZORPAY ORDER
      // ==================================

      const orderResponse = await axios.post(
        `${API_URL}/orders/razorpay/create-order`,
        {
          userId,
        }
      );

      const { order, key } = orderResponse.data;

      if (!order || !key) {
        throw new Error(
          "Unable to create Razorpay order."
        );
      }

      // ==================================
      // 4. RAZORPAY CHECKOUT OPTIONS
      // ==================================

      const options = {
        key,

        amount: order.amount,
        currency: order.currency,

        name: "Fragranzia",
        description: "Perfume Order Payment",

        order_id: order.id,

        prefill: {
          name: selectedAddress.fullName,
          email: "",
          contact: selectedAddress.phone,
        },

        theme: {
          color: "#00465a",
        },

        // ==================================
        // 5. VERIFY PAYMENT
        // ==================================

        handler: async function (paymentResponse) {
          try {
            setLoading(true);

            showLoadingAlert(
              "Verifying Payment",
              "Please wait. Do not close this window..."
            );

            const verifyResponse = await axios.post(
              `${API_URL}/orders/razorpay/verify`,
              {
                userId,

                razorpay_order_id:
                  paymentResponse.razorpay_order_id,

                razorpay_payment_id:
                  paymentResponse.razorpay_payment_id,

                razorpay_signature:
                  paymentResponse.razorpay_signature,
              }
            );

            Swal.close();

            if (verifyResponse.data.success) {
              setOrderId(
                verifyResponse.data.order._id
              );

              setPaymentSuccess(true);

              await getCart();
            } else {
              setPaymentFailed(true);
            }
          } catch (error) {
            Swal.close();

            console.error(
              "Payment verification error:",
              error
            );

            setPaymentFailed(true);
          } finally {
            Swal.close();
            setLoading(false);
          }
        },

        // ==================================
        // CLOSE RAZORPAY WINDOW
        // ==================================

        modal: {
          ondismiss: () => {
            Swal.close();
            setLoading(false);
          },
        },
      };

      // ==================================
      // 6. OPEN RAZORPAY CHECKOUT
      // ==================================

      const razorpayInstance =
        new window.Razorpay(options);

      // ==================================
      // 7. PAYMENT FAILED EVENT
      // ==================================

      razorpayInstance.on(
        "payment.failed",
        function (response) {
          Swal.close();

          console.log(
            "Razorpay payment failed:",
            response.error
          );

          setPaymentFailed(true);
          setLoading(false);
        }
      );

      Swal.close();

      razorpayInstance.open();

      setLoading(false);
    } catch (error) {
      Swal.close();

      console.error("Payment error:", error);

      setLoading(false);

      Swal.fire({
        icon: "error",
        title: "Payment Failed",
        text:
          error.response?.data?.message ||
          error.message ||
          "Payment failed. Please try again.",
        confirmButtonText: "Try Again",
        confirmButtonColor: "#00465a",
      });
    }
  };

  // ======================================
  // RETURN
  // ======================================

  return (
      

    
      <div className="payment-page">

        {/* ==================================
            SUCCESS MODAL
        ================================== */}

        {paymentSuccess && (
          <div className="payment-modal-overlay">

            <div className="payment-result-modal success-modal">

              <div className="success-icon">
                ✓
              </div>

              <h2>
                Thank You For Ordering!
              </h2>

              <p>
                Your order has been placed successfully.
              </p>

              <p className="order-number">
                Order ID: #
                {orderId?.slice(-8).toUpperCase()}
              </p>

              <div className="result-buttons">

                <button
                  className="home-btn"
                  onClick={() => {
                    window.location.href = "/";
                  }}
                >
                  Back to Home
                </button>

                <button
                  className="track-btn"
                  onClick={() => {
                    window.location.href = "/my-orders";
                  }}
                >
                  Track Order Status
                </button>

              </div>

            </div>
          </div>
        )}

        {/* ==================================
            FAILED MODAL
        ================================== */}

        {paymentFailed && (
          <div className="payment-modal-overlay">

            <div className="payment-result-modal failed-modal">

              <div className="failed-icon">
                ×
              </div>

              <h2>
                Your Order Has Failed
              </h2>

              <p>
                We couldn't process your order.
                Please try again.
              </p>

              <div className="result-buttons">

                <button
                  className="home-btn"
                  onClick={() => {
                    window.location.href = "/";
                  }}
                >
                  Back to Home
                </button>

                <button
                  className="try-again-btn"
                  onClick={() => {
                    setPaymentFailed(false);
                  }}
                >
                  Try Again
                </button>

              </div>

            </div>
          </div>
        )}

        {/* ==================================
            LEFT SIDE
        ================================== */}

        <div className="payment-left">

          {/* CART PRODUCTS */}

          <div className="product-card">

            {cart.length === 0 ? (
              <p>
                No products in cart
              </p>
            ) : (
              cart.map((item) => {
                const product = item.productId;

                if (!product) return null;

                const sellingPrice =
                  getSellingPrice(product);

                const originalPrice =
                  Number(product.price) || 0;

                const discountPercentage =
                  originalPrice > sellingPrice
                    ? Math.round(
                        ((originalPrice - sellingPrice) /
                          originalPrice) *
                          100
                      )
                    : 0;

                return (
                  <div
                    className="checkout-product"
                    key={item._id}
                  >

                    <img
                      src={getImage(product.image)}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.src =
                          "/placeholder.png";
                      }}
                    />

                    <div className="checkout-product-info">

                      <h3>
                        {product.name}
                      </h3>

                      <p className="rating">
                        ★ {product.rating || "4.5"}
                      </p>

                      <div className="quantity">

                        <button
                          type="button"
                          disabled
                        >
                          
                        </button>

                        <span>
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          disabled
                        >
                          
                        </button>

                      </div>

                      <div className="price-row">

                        <strong>
                          Rs {sellingPrice.toLocaleString("en-IN")}
                        </strong>

                        {originalPrice > sellingPrice && (
                          <>
                            <del>
                              Rs {originalPrice.toLocaleString("en-IN")}
                            </del>

                            <span className="discount">
                              {discountPercentage}% off
                            </span>
                          </>
                        )}

                      </div>

                      <p className="delivery-text">
                        Free delivery 🚚
                      </p>

                      <p className="return-text">
                        7 day return policy
                      </p>

                    </div>
                  </div>
                );
              })
            )}

          </div>

          {/* ==================================
              SHIPPING ADDRESS
          ================================== */}

          <div className="personal-section">

            <h2>
              Personal Details
            </h2>

            <div className="address-buttons">

              <button
                className="add-address"
                onClick={() => {
                  window.location.href = "/profile";
                }}
              >
                Add address +
              </button>

              <button className="address-tab active">
                🏠 Home
              </button>

              <button className="address-tab">
                🏢 Office
              </button>

              <button className="address-tab">
                ▣ Other
              </button>

            </div>

            <h3>
              Shipping Address
            </h3>

            {/* SELECTED ADDRESS */}

            {selectedAddress ? (
              <div className="address-card">

                <p>
                  <strong>
                    {selectedAddress.fullName}
                  </strong>
                </p>

                <p>
                  {selectedAddress.houseName}
                </p>

                <p>
                  {selectedAddress.street}
                </p>

                <p>
                  {selectedAddress.landmark}
                </p>

                <p>
                  {selectedAddress.city},{" "}
                  {selectedAddress.state} -{" "}
                  {selectedAddress.pincode}
                </p>

                <p>
                  Phone: {selectedAddress.phone}
                </p>

              </div>
            ) : (
              <p>
                No selected address.
                Please select an address.
              </p>
            )}

          </div>

        </div>

        {/* ==================================
            RIGHT SIDE
        ================================== */}

        <div className="payment-right">

          {/* PRICE DETAILS */}

          <div className="price-card">

            <h2>
              Price Details
            </h2>

            <div className="price-detail-row">

              <span>
                Price ({cart.length} item)
              </span>

              <span>
                Rs {originalAmount.toLocaleString("en-IN")}
              </span>

            </div>

            <div className="price-detail-row">

              <span>
                Discount
              </span>

              <span className="green">
                Rs {discount.toLocaleString("en-IN")}
              </span>

            </div>

            <div className="price-detail-row">

              <span>
                Delivery Charge
              </span>

              <span className="green">
                Free Delivery
              </span>

            </div>

            <hr />

            <div className="total-row">

              <span>
                Total Amount
              </span>

              <strong>
                Rs {totalAmount.toLocaleString("en-IN")}
              </strong>

            </div>

          </div>

          {/* ==================================
              PAYMENT METHODS
          ================================== */}

          <div className="payment-card">

            <h2>
              Payment Methods
            </h2>

            {/* RAZORPAY ONLINE PAYMENT */}

            <label className="payment-option">

              <span>
                💳 UPI / Google Pay / PhonePe / Paytm
                / Cards / Net Banking
              </span>

              <input
                type="radio"
                name="payment"
                value="razorpay"
                checked={selectedPayment === "razorpay"}
                onChange={(e) =>
                  setSelectedPayment(e.target.value)
                }
              />

            </label>

            {/* CASH ON DELIVERY */}

            <label className="payment-option">

              <span>
                💵 Cash on Delivery
              </span>

              <input
                type="radio"
                name="payment"
                value="cod"
                checked={selectedPayment === "cod"}
                onChange={(e) =>
                  setSelectedPayment(e.target.value)
                }
              />

            </label>

            {/* PAY BUTTON */}

            <button
              className="pay-now"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading
                ? "Processing..."
                : selectedPayment === "cod"
                  ? "Place Order"
                  : "Pay Now"}
            </button>

          </div>

        </div>

      </div>
    
  );
};

export default Payment;
