import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Truck, ShieldCheck, Headset } from "lucide-react";

import "./Home.css";

import hero1 from "../../../assets/hero1.png";
import hero2 from "../../../assets/hero2.png";
import card1 from "../../../assets/card1.png";
import card2 from "../../../assets/card2.png";
import card3 from "../../../assets/card3.png";
import promo2 from "../../../assets/perfumeimage1.png";
import promo3 from "../../../assets/pefumeimage2.png";
import promoimage1 from "../../../assets/promocard1.png";
import promoimage2 from "../../../assets/promocard2.jpg";
const API_URL = import.meta.env.VITE_API_URL;

function Home() {
  const navigate = useNavigate();

  const productSliderRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(true);

  const [currentSlide, setCurrentSlide] = useState(0);

  // HERO SLIDES
  const heroSlides = [
    {
      image: hero1,
      eyebrow: "THE ART OF FRAGRANCE",
      title: "Discover perfumes that celebrate individuality",
      description:
        "Every moment deserves an unforgettable essence. Find the fragrance that tells your story.",
    },
    {
      image: hero2,
      eyebrow: "EXPERIENCE TRUE LUXURY",
      title: "A fragrance that defines your elegance",
      description:
        "Discover extraordinary scents crafted to make every moment unforgettable.",
    },
  ];

  // IMAGE URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `${API_URL}/${image.replace(/^\/+/, "")}`;
  };

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API_URL}/products`);

      const productData = Array.isArray(response.data)
        ? response.data
        : response.data.products || [];

      setProducts(productData);
    } catch (error) {
      console.log("Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // FETCH CATEGORIES
  const fetchCategories = async () => {
    try {
      setCategoryLoading(true);

      const response = await axios.get(`${API_URL}/categories`);

      const categoryData = Array.isArray(response.data)
        ? response.data
        : response.data.categories || [];

      setCategories(categoryData);
    } catch (error) {
      console.log("Error fetching categories:", error);
      setCategories([]);
    } finally {
      setCategoryLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // AUTOMATIC HERO SLIDER
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1));
  };

  // SCROLL PRODUCT SLIDER
  const scrollProducts = (direction) => {
    if (productSliderRef.current) {
      productSliderRef.current.scrollBy({
        left: direction === "next" ? 280 : -280,
        behavior: "smooth",
      });
    }
  };

  // GO TO PRODUCTS
  const goToProducts = () => {
    navigate("/allproducts");
  };

  // OPEN SINGLE PRODUCT
  const openProduct = (productId) => {
    navigate(`/products/${productId}`);
  };

  // OPEN SELECTED CATEGORY
  const openCategory = (category) => {
    navigate(`/products?category=${category._id}`);
  };

  // CATEGORY IMAGE
  const getCategoryImage = (category) => {
    if (category.image || category.categoryImage) {
      return getImageUrl(category.image || category.categoryImage);
    }

    const relatedProduct = products.find((product) => {
      const productCategory = product.category?._id || product.category;

      return String(productCategory) === String(category._id);
    });

    return relatedProduct ? getImageUrl(relatedProduct.image) : "";
  };

  // CATEGORY NAME
  const getCategoryName = (category) => {
    return category.name || category.categoryName || "Category";
  };

  // PRODUCT CARD
  const renderProductCard = (product) => (
    <div className="home-product-card" key={product._id}>
      <div
        className="home-product-image"
        onClick={() => openProduct(product._id)}
        style={{ cursor: "pointer" }}
      >
        <span className="home-new-badge">New</span>

        <img src={getImageUrl(product.image)} alt={product.name} />
      </div>

      <div className="home-product-info">
        <h3>{product.name}</h3>

        <div className="home-price">
          <strong>₹{product.salePrice || product.price}</strong>

          {product.salePrice > 0 && product.price > product.salePrice && (
            <del>₹{product.price}</del>
          )}
        </div>

        <button
          className="home-cart-btn"
          onClick={() => openProduct(product._id)}
        >
          View Product
        </button>
      </div>
    </div>
  );

  return (
    <div className="home">
      {/* OFFER BAR */}
      <div className="home-offer">
        ENJOY FESTIVE DISCOUNTS! FREE SHIPPING ABOVE ₹999!
      </div>

      <main id="home">
        {/* HERO CAROUSEL */}
        <section className="home-hero-section">
          <div className="home-hero">
            {heroSlides.map((slide, index) => (
              <div
                key={index}
                className={`home-hero-slide ${
                  currentSlide === index ? "active" : ""
                }`}
                style={{
                  backgroundImage: `url(${slide.image})`,
                }}
              >
                <div className="home-hero-overlay"></div>

                <div className="home-hero-content">
                  <span className="home-eyebrow">{slide.eyebrow}</span>

                  <h1>{slide.title}</h1>

                  <p>{slide.description}</p>

                  <button className="home-shop-btn" onClick={goToProducts}>
                    Shop Now <span>→</span>
                  </button>
                </div>
              </div>
            ))}

            <button
              className="home-carousel-arrow home-carousel-prev"
              onClick={prevSlide}
              aria-label="Previous slide"
            >
              &#10094;
            </button>

            <button
              className="home-carousel-arrow home-carousel-next"
              onClick={nextSlide}
              aria-label="Next slide"
            >
              &#10095;
            </button>

            <div className="home-dots">
              {heroSlides.map((_, index) => (
                <button
                  key={index}
                  className={currentSlide === index ? "dot active" : "dot"}
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* PROMOTIONAL CARDS */}
        <section className="home-promo" id="gifting">
          <div className="home-promo-card">
            <img src={card1} alt="Exclusive perfume offers" />
          </div>

          <div className="home-promo-card">
            <img src={card2} alt="Gift a scent to your loved one" />
          </div>

          <div className="home-promo-card">
            <img src={card3} alt="Luxury fragrance collection" />
          </div>
        </section>

        {/* BENEFITS */}
        <section className="home-benefits">
          <div className="home-benefit">
            <span className="benefit-icon">
              <Truck size={35} />
            </span>

            <div>
              <h3>Fast & Reliable Delivery</h3>
              <p>Your favourite fragrance, delivered safely.</p>
            </div>
          </div>

          <div className="home-benefit">
            <span className="benefit-icon">
              <ShieldCheck size={35} />
            </span>

            <div>
              <h3>Secure Payments</h3>
              <p>Safe and trusted payment experience.</p>
            </div>
          </div>

          <div className="home-benefit">
            <span className="benefit-icon">
              <Headset size={35} />
            </span>

            <div>
              <h3>24/7 Customer Support</h3>
              <p>We're always here to help you.</p>
            </div>
          </div>
        </section>

        {/* FEATURED COLLECTIONS */}
        <section className="home-products" id="products">
          <div className="home-section-title">
            <div>
              <span className="home-eyebrow">OUR SELECTION</span>

              <h2>Featured Collections</h2>

              <p>Discover fragrances made to leave a lasting impression.</p>
            </div>

            <div className="home-slider-buttons">
              <button
                onClick={() => scrollProducts("previous")}
                aria-label="Previous products"
              >
                ‹
              </button>

              <button
                onClick={() => scrollProducts("next")}
                aria-label="Next products"
              >
                ›
              </button>
            </div>
          </div>

          <div className="home-product-grid" ref={productSliderRef}>
            {loading ? (
              <p>Loading products...</p>
            ) : products.length === 0 ? (
              <p>No products available.</p>
            ) : (
              products.map((product) => renderProductCard(product))
            )}
          </div>
        </section>
        {/* QUOTE SECTION */}
        <section className="quotes-section">
          <div className="quotes-content">
            <h2>
              "It's an art. A craft. A science. At Fragranzia, we're in
              <br />
              the business of creating memories that last forever
              <br />
              through our fragrances."
            </h2>
          </div>
        </section>
        {/* EDITORIAL PROMOTIONS */}
        <section className="home-editorial">
          <div className="home-editorial-card">
            <img src={promoimage2} alt="New arrivals" />

            <div className="home-editorial-content">
              <h4>New Arrivals</h4>
              <button onClick={goToProducts}>Explore Now →</button>
            </div>
          </div>

          <div className="home-editorial-card">
            <img src={promo2} alt="Limited edition fragrances" />

            <div className="home-editorial-content">
              <h4>Limited Edition</h4>
              <button onClick={goToProducts}>Explore Now →</button>
            </div>
          </div>

          <div className="home-editorial-card">
            <img src={promoimage1} alt="Best selling perfumes" />

            <div className="home-editorial-content">
              <h4>Best Sellers</h4>
              <button onClick={goToProducts}>Explore Now →</button>
            </div>
          </div>
          <div className="home-editorial-card">
            <img src={promo3} alt="Best selling perfumes" />

            <div className="home-editorial-content">
              <h4>Best Sellers</h4>
              <button onClick={goToProducts}>Explore Now →</button>
            </div>
          </div>
        </section>

        {/* EXPLORE CATEGORIES */}
        <section className="home-categories">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">FIND YOUR SIGNATURE SCENT</span>
              <h4>Explore Categories</h4>
            </div>

            <button onClick={goToProducts}>See All →</button>
          </div>

          <div className="home-category-list">
            {categoryLoading ? (
              <p>Loading categories...</p>
            ) : categories.length === 0 ? (
              <p>No categories available.</p>
            ) : (
              categories.map((category) => (
                <button
                  className="home-category-card"
                  key={category._id}
                  onClick={() => openCategory(category)}
                >
                  <span className="home-category-image">
                    {getCategoryImage(category) ? (
                      <img
                        src={getCategoryImage(category)}
                        alt={getCategoryName(category)}
                      />
                    ) : (
                      <span className="category-no-image">
                        {getCategoryName(category)}
                      </span>
                    )}
                  </span>

                  <span>{getCategoryName(category)}</span>
                </button>
              ))
            )}
          </div>
        </section>

        {/* OFFER zone */}
        <section className="home-products home-best-products">
          <div className="home-section-title">
            <div>
              <h2>Offer Zone</h2>
            </div>

            <div className="home-slider-buttons">
              <button
                onClick={() => scrollProducts("previous")}
                aria-label="Previous products"
              >
                ‹
              </button>

              <button
                onClick={() => scrollProducts("next")}
                aria-label="Next products"
              >
                ›
              </button>
            </div>
          </div>

          <div className="home-product-grid" ref={productSliderRef}>
            {loading ? (
              <p>Loading products...</p>
            ) : products.length === 0 ? (
              <p>No products available.</p>
            ) : (
              products.map((product) => renderProductCard(product))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
