import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import {
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

import Header from "../../Header";
import "./SingleProduct.css";

const API_URL = import.meta.env.VITE_API_URL;

const getImageUrl = (image) => {
  if (!image) return "/placeholder.png";

  if (image.startsWith("http")) return image;

  return `${API_URL}/${image.replace(/^\/+/, "")}`;
};

const SingleProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState(false);

  useEffect(() => {
    getProduct();
    getSuggestedProducts();
    setQuantity(1);
  }, [id]);

  const getProduct = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API_URL}/products/${id}`);

      const data = response.data;
      setProduct(data);

      const firstImage = data.image || (data.images && data.images[0]) || "";

      setSelectedImage(getImageUrl(firstImage));
    } catch (error) {
      console.log("Product loading error:", error);
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  const getSuggestedProducts = async () => {
    try {
      const response = await axios.get(`${API_URL}/products`);

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.products || [];

      setSuggestedProducts(data.filter((item) => item._id !== id).slice(0, 8));
    } catch (error) {
      console.log("Suggested products error:", error);
    }
  };

  const addToCart = async (productId) => {
    try {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        const result = await Swal.fire({
          title: "Login Required!",
          text: "Please login first to add products to your cart.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#00465a",
          cancelButtonColor: "#999",
          confirmButtonText: "Go to Login",
          cancelButtonText: "Cancel",
        });

        if (result.isConfirmed) {
          navigate("/login");
        }

        return;
      }

      await axios.post(`${API_URL}/cart`, {
        userId,
        productId,
        quantity,
      });

      Swal.fire({
        title: "Added to Cart!",
        text: "Your perfume has been added to your cart.",
        icon: "success",
        confirmButtonColor: "#00465a",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.log(error.response?.data || error.message);

      Swal.fire({
        title: "Failed!",
        text: error.response?.data?.message || "Failed to add product to cart.",
        icon: "error",
        confirmButtonColor: "#00465a",
      });
    }
  };

  const buyNow = async () => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      const result = await Swal.fire({
        title: "Login Required!",
        text: "Please login to continue with your purchase.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#00465a",
        cancelButtonColor: "#999",
        confirmButtonText: "Go to Login",
        cancelButtonText: "Cancel",
      });

      if (result.isConfirmed) {
        navigate("/login");
      }

      return;
    }

    navigate(`/payment/${product._id}`);
  };

  const images = product
    ? [
        ...(Array.isArray(product.images) ? product.images : []),
        product.image,
      ].filter((image, index, arr) => image && arr.indexOf(image) === index)
    : [];

  if (loading) {
    return <div className="single-loading">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="single-not-found">
        <h2>Product not found</h2>
        <button onClick={() => navigate("/products")}>Back to Products</button>
      </div>
    );
  }

  return (
    
    <div className="single-page">
      

      <div className="single-breadcrumb">
        <span onClick={() => navigate("/")}>Home</span>
        <span>/</span>
        <span onClick={() => navigate("/products")}>Products</span>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      {/* MAIN PRODUCT SECTION */}

      <section className="single-product-container">
        {/* LEFT PRODUCT GALLERY */}

        <div className="single-gallery">
          <div className="single-thumbnails">
            {images.map((image, index) => (
              <div
                className={`thumbnail ${
                  selectedImage === getImageUrl(image) ? "active-thumbnail" : ""
                }`}
                key={index}
                onClick={() => setSelectedImage(getImageUrl(image))}
              >
                <img
                  src={getImageUrl(image)}
                  alt={`${product.name} ${index + 1}`}
                />
              </div>
            ))}
          </div>

          <div className="single-main-image">
            <button
              className="single-wishlist"
              onClick={() => setWishlist(!wishlist)}
            >
              <Heart size={20} fill={wishlist ? "#003e52" : "none"} />
            </button>

            <button className="single-share">
              <Share2 size={19} />
            </button>

            <img
              src={selectedImage || getImageUrl(product.image)}
              alt={product.name}
            />
          </div>

          <div className="single-purchase-buttons">
            <button
              className="single-buy-btn"
              onClick={buyNow}
              disabled={product.stock <= 0}
            >
              Buy Now
            </button>

            <button
              className="single-cart-btn"
              onClick={() => addToCart(product._id)}
              disabled={product.stock <= 0}
            >
              Add To Cart
            </button>
          </div>
        </div>

        {/* RIGHT PRODUCT DETAILS */}

        <div className="single-product-info">
          <p className="single-category">
            {product.category?.name || "Perfume"}
          </p>

          <h1>{product.name}</h1>

          <p className="single-brand">{product.brand || "Fragranzia"}</p>

          {product.rating && (
            <div className="single-rating">
              <span>★</span>
              {product.rating}
              <span className="rating-text">Customer Rating</span>
            </div>
          )}

          <div className="single-price">
            <span className="current-price">
              ₹{product.salePrice || product.price}
            </span>

            {product.salePrice > 0 && (
              <>
                <span className="old-price">₹{product.price}</span>

                <span className="discount-label">Offer Price</span>
              </>
            )}
          </div>

          <div className="single-quantity">
            <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
              -
            </button>

            <span>{quantity}</span>

            <button
              onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
              disabled={quantity >= product.stock}
            >
              +
            </button>
          </div>

          <div className="single-stock">
            {product.stock > 0
              ? `✓ In Stock (${product.stock} available)`
              : "Out of Stock"}
          </div>

          <div className="single-divider"></div>

          <h3>Product Details</h3>

          <p className="single-description">
            {product.description ||
              "Discover this beautiful fragrance from Fragranzia."}
          </p>

          <div className="single-benefits">
            <h3>Available Offers</h3>

            <p>✓ Premium quality fragrance</p>
            <p>✓ Long lasting fragrance</p>
            <p>✓ Secure packaging</p>
            <p>✓ Fast delivery</p>
          </div>

          <div className="single-services">
            <div>
              <Truck size={21} />
              <span>Fast Delivery</span>
            </div>

            <div>
              <ShieldCheck size={21} />
              <span>Secure Payment</span>
            </div>

            <div>
              <RotateCcw size={21} />
              <span>Easy Returns</span>
            </div>
          </div>
        </div>
      </section>

      {/* SUGGESTED PRODUCTS */}

      {suggestedProducts.length > 0 && (
        <section className="suggested-section">
          <div className="suggested-heading">
            <h2>Suggested for You</h2>

            <div className="suggested-arrows">
              <button
                onClick={() => {
                  document
                    .querySelector(".suggested-products")
                    ?.scrollBy({ left: -300, behavior: "smooth" });
                }}
              >
                <ChevronLeft />
              </button>

              <button
                onClick={() => {
                  document
                    .querySelector(".suggested-products")
                    ?.scrollBy({ left: 300, behavior: "smooth" });
                }}
              >
                <ChevronRight />
              </button>
            </div>
          </div>

          <div className="suggested-products">
            {suggestedProducts.map((item) => (
              <div className="suggested-card" key={item._id}>
                <div
                  className="suggested-image"
                  onClick={() => navigate(`/products/${item._id}`)}
                >
                  <img src={getImageUrl(item.image)} alt={item.name} />
                </div>

                <h4 onClick={() => navigate(`/products/${item._id}`)}>
                  {item.name}
                </h4>

                <div className="suggested-price">
                  <strong>₹{item.salePrice || item.price}</strong>

                  {item.salePrice > 0 && <del>₹{item.price}</del>}
                </div>

                <button
                  className="suggested-cart"
                  onClick={async () => {
                    const userId = localStorage.getItem("userId");

                    if (!userId) {
                      const result = await Swal.fire({
                        title: "Login Required!",
                        text: "Please login first to add products to your cart.",
                        icon: "warning",
                        showCancelButton: true,
                        confirmButtonColor: "#00465a",
                        cancelButtonColor: "#999",
                        confirmButtonText: "Go to Login",
                        cancelButtonText: "Cancel",
                      });

                      if (result.isConfirmed) {
                        navigate("/login");
                      }

                      return;
                    }

                    try {
                      await axios.post(`${API_URL}/cart`, {
                        userId,
                        productId: item._id,
                        quantity: 1,
                      });

                      Swal.fire({
                        title: "Added to Cart!",
                        text: `${item.name} has been added to your cart.`,
                        icon: "success",
                        confirmButtonColor: "#00465a",
                        timer: 1500,
                        showConfirmButton: false,
                      });
                    } catch (error) {
                      console.log(error.response?.data || error.message);

                      Swal.fire({
                        title: "Failed!",
                        text:
                          error.response?.data?.message ||
                          "Failed to add to cart.",
                        icon: "error",
                        confirmButtonColor: "#00465a",
                      });
                    }
                  }}
                  disabled={item.stock <= 0}
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
    
  );
};

export default SingleProduct;
