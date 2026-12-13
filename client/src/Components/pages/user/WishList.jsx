import React, { useEffect, useState } from "react";
import axios from "axios";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Header from "../../Header";
import "./WishList.css";

const API_URL = "http://localhost:5000";

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  // FETCH WISHLIST
  const fetchWishlist = async () => {
    try {
      if (!userId) {
        setWishlist([]);
        return;
      }

      const response = await axios.get(
        `${API_URL}/wishlist/${userId}`
      );

      setWishlist(response.data.wishlist || []);
    } catch (error) {
      console.log("Wishlist error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  // REMOVE PRODUCT
  const removeWishlist = async (productId) => {
    try {
      await axios.delete(
        `${API_URL}/wishlist/${userId}/${productId}`
      );

      setWishlist((prev) =>
        prev.filter((item) => item._id !== productId)
      );
    } catch (error) {
      console.log(error);
      alert("Unable to remove product");
    }
  };

  // IMAGE URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  return (


      <div className="wishlist-page">

        <div className="wishlist-heading">
          <h1>My Wishlist</h1>
          <p>Home / Wishlist</p>
        </div>

        <div className="wishlist-container">

          <div className="wishlist-title">
            <div>
              <h2>My Favourite Products</h2>
              <p>
                {wishlist.length} items in your wishlist
              </p>
            </div>

            <Heart size={26} color="#073b5c" />
          </div>

          {loading ? (
            <p className="wishlist-message">Loading wishlist...</p>
          ) : wishlist.length === 0 ? (

            <div className="empty-wishlist">
              <Heart size={55} strokeWidth={1.3} />

              <h2>Your Wishlist is Empty</h2>

              <p>
                Save your favourite fragrances here.
              </p>

              <button onClick={() => navigate("/products")}>
                Explore Products
              </button>
            </div>

          ) : (

            <div className="wishlist-grid">

              {wishlist.map((product) => (

                <div className="wishlist-card" key={product._id}>

                  <div className="wishlist-image">

                    <img
                      src={getImageUrl(product.image)}
                      alt={product.name}
                    />

                    <button
                      className="remove-wishlist"
                      onClick={() => removeWishlist(product._id)}
                      title="Remove from wishlist"
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                  <div className="wishlist-info">

                    <h3>{product.name}</h3>

                    <p className="wishlist-price">
                      ₹{product.salePrice || product.price}
                    </p>

                    <p className="wishlist-stock">
                      {product.stock > 0
                        ? "In Stock"
                        : "Out of Stock"}
                    </p>

                    <button
                      className="wishlist-view-btn"
                      onClick={() =>
                        navigate(`/product/${product._id}`)
                      }
                    >
                      <ShoppingBag size={17} />
                      View Product
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>
      </div>
    
  );
};

export default Wishlist;