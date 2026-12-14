import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AllProducts.css";
import { ShoppingBag, Heart } from "lucide-react";

import Swal from "sweetalert2";

const API_URL = import.meta.env.VITE_API_URL;
const PRODUCT_API = `${API_URL}/products`;
const WISHLIST_API = `${API_URL}/wishlist`;
const userId = localStorage.getItem("userId");

const Products = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const navigate = useNavigate();

  // Get all products
  const getProducts = async () => {
    try {
      const response = await axios.get(PRODUCT_API);

      console.log("Products:", response.data);

      setProducts(response.data);
      setLoading(false);
    } catch (error) {
      console.log("Error getting products:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();

    const fetchWishlist = async () => {
      try {
        if (!userId) return;

        const response = await axios.get(`${WISHLIST_API}/${userId}`);

        setWishlist(response.data.wishlist || []);
      } catch (error) {
        console.log("Wishlist fetch error:", error);
      }
    };

    fetchWishlist();
  }, []);
  // Get unique categories
  const categories = [
    "All",
    ...new Set(
      products
        .map((product) => product.category?.name)
        .filter((category) => category),
    ),
  ];

  // Search + category filter
  let filteredProducts = products.filter((product) => {
    const productName = product.name?.toLowerCase() || "";

    const matchesSearch = productName.includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category?.name === category;

    return matchesSearch && matchesCategory;
  });

  // Sort products
  if (sort === "low") {
    filteredProducts.sort((a, b) => a.price - b.price);
  }

  if (sort === "high") {
    filteredProducts.sort((a, b) => b.price - a.price);
  }

  if (sort === "name") {
    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
  }
  //add to whishlist
  const addToWishlist = async (product) => {
    try {
      if (!userId) {
        Swal.fire({
          title: "Login Required!",
          text: "Please login first to add products to your wishlist.",
          icon: "warning",
          confirmButtonColor: "#00465a",
          confirmButtonText: "Go to Login",
          showCancelButton: true,
          cancelButtonText: "Cancel",
        }).then((result) => {
          if (result.isConfirmed) {
            navigate("/login");
          }
        });

        return;
      }

      const alreadyExists = wishlist.some((item) => item._id === product._id);

      if (alreadyExists) {
        await axios.delete(`${WISHLIST_API}/${userId}/${product._id}`);

        setWishlist((prev) => prev.filter((item) => item._id !== product._id));

        Swal.fire({
          title: "Removed!",
          text: "Product removed from your wishlist.",
          icon: "success",
          confirmButtonColor: "#00465a",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        await axios.post(`${WISHLIST_API}/add`, {
          userId,
          productId: product._id,
        });

        setWishlist((prev) => [...prev, product]);

        Swal.fire({
          title: "Added to Wishlist!",
          text: "Your favourite perfume has been added.",
          icon: "success",
          confirmButtonColor: "#00465a",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.log("Wishlist error:", error.response?.data || error);

      Swal.fire({
        title: "Wishlist Error!",
        text: error.response?.data?.message || "Something went wrong.",
        icon: "error",
        confirmButtonColor: "#00465a",
      });
    }
  };
  //==add to cart===
  const addToCart = async (productId) => {
    try {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        Swal.fire({
          title: "Login Required!",
          text: "Please login to add products to your cart.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#00465a",
          cancelButtonColor: "#999",
          confirmButtonText: "Go to Login",
          cancelButtonText: "Cancel",
        }).then((result) => {
          if (result.isConfirmed) {
            navigate("/login");
          }
        });

        return;
      }

      await axios.post(`${API_URL}/cart`, {
        userId,
        productId,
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
  return (
    <div className="products-page">
      <div className="home-offer">
        ENJOY FESTIVE DISCOUNTS! FREE SHIPPING ABOVE 999 !
      </div>

      <div className="products-page">
        {/* PAGE HEADER */}

        {/* PRODUCTS HEADER */}

        <section className="products-container">
          <div className="products-top">
            <div>
              <h2>All Products</h2>

              <p>{filteredProducts.length} products</p>
            </div>

            {/* SEARCH */}

            <div className="product-search">
              <input
                type="text"
                placeholder="Search perfumes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* SORT */}

            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="default">Sort By</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="name">Name</option>
            </select>
          </div>

          {/* CATEGORY FILTER */}

          <div className="category-buttons">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {/* LOADING */}

          {loading && <div className="loading">Loading products...</div>}

          {/* NO PRODUCTS */}

          {!loading && filteredProducts.length === 0 && (
            <div className="no-products">
              <h3>No products found</h3>

              <p>Try another search or category.</p>
            </div>
          )}

          {/* PRODUCT GRID */}

          <div className="products-grid">
            {filteredProducts.map((product) => (
              <div
                className="allproduct-card"
                key={product._id}
                onClick={() => navigate(`/product/${product._id}`)}
              >
                {/* IMAGE */}

                <div className="allproduct-image">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(e) => {
                        console.log("Image failed:", e.target.src);
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>

                {/* DETAILS */}

                <div className="product-info">
                  <p className="product-category">
                    {product.category?.name || "Perfume"}
                  </p>

                  <h3>{product.name}</h3>

                  {/* <p className="product-description">{product.description}</p> */}

                  {/* PRICE */}

                  <div className="product-price">
                    {product.salePrice ? (
                      <>
                        <span className="sale-price">₹{product.salePrice}</span>

                        <span className="old-price">₹{product.price}</span>
                      </>
                    ) : (
                      <span className="normal-price">₹{product.price}</span>
                    )}
                  </div>

                  {/* STOCK */}

                  <div className="product-stock">
                    {product.stock > 0 ? (
                      <span className="in-stock">In Stock</span>
                    ) : (
                      <span className="out-stock">Out of Stock</span>
                    )}
                  </div>
                </div>
                <div className="product-buttons">
                  <button
                    className="allpr-add-cart-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product._id);
                    }}
                    disabled={product.stock <= 0}
                  >
                    <ShoppingBag size={17} />
                    {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                  </button>
                  <button
                    className="wishlist-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToWishlist(product);
                    }}
                  >
                    <Heart
                      size={20}
                      fill={
                        wishlist.some((item) => item._id === product._id)
                          ? "#073b5c"
                          : "none"
                      }
                      color="#073b5c"
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Products;
