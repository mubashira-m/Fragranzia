import React, { useRef, useState, useEffect } from "react";
import {  Link } from "react-router-dom";
import { Truck, ShieldCheck, Headset } from "lucide-react";

import "./Home.css";


import hero1 from "../../../assets/hero1.png";
import hero2 from "../../../assets/hero2.png";
import promo1 from "../../../assets/promo1.png";
import promo2 from "../../../assets/promo2.png";
import promo3 from "../../../assets/promo3.png";
import product1 from "../../../assets/product1.png";
import product2 from "../../../assets/product2.png";
import product3 from "../../../assets/product3.png";

const products = [
  {
    id: 1,
    name: "Autograph Eau De Parfum 100ml For Men",
    price: 650,
    oldPrice: 1400,
    image: product1,
  },
  {
    id: 2,
    name: "Kyros Eau De Parfum 100ml For Men",
    price: 899,
    oldPrice: 2000,
    image: product2,
  },
  {
    id: 3,
    name: "Autograph Eau De Parfum 100ml For Men",
    price: 999,
    oldPrice: 2241,
    image: product3,
  },
  {
    id: 4,
    name: "Royal Oud Eau De Parfum",
    price: 1199,
    oldPrice: 2499,
    image: product1,
  },
];

const categories = [
  { name: "For Men", image: product1 },
  { name: "For Women", image: product2 },
  { name: "Unisex", image: product3 },
  { name: "Luxury", image: product1 },
];

function Home() {
  const [cartCount, setCartCount] = useState(0);
  const productSliderRef = useRef(null);

  const addToCart = () => {
    setCartCount((count) => count + 1);
  };
  const [currentSlide, setCurrentSlide] = useState(0);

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

  // Automatic sliding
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
  const scrollProducts = (direction) => {
    if (productSliderRef.current) {
      productSliderRef.current.scrollBy({
        left: direction === "next" ? 280 : -280,
        behavior: "smooth",
      });
    }
  };

  const goToProducts = () => {
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
      
    <div className="home">
    

      <div className="home-offer">
        ENJOY FESTIVE DISCOUNTS! FREE SHIPPING ABOVE ₹999!
      </div>

      <main id="home">
        {/* HERO */}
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

            {/* Previous button */}

            <button
              className="home-carousel-arrow home-carousel-prev"
              onClick={prevSlide}
              aria-label="Previous slide"
            >
              &#10094;
            </button>

            {/* Next button */}

            <button
              className="home-carousel-arrow home-carousel-next"
              onClick={nextSlide}
              aria-label="Next slide"
            >
              &#10095;
            </button>

            {/* Carousel dots */}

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
            <img src={promo1} alt="Exclusive perfume offers" />
          </div>

          <div className="home-promo-card">
            <img src={promo2} alt="Gift a scent to your loved one" />
          </div>

          <div className="home-promo-card">
            <img src={promo3} alt="Luxury fragrance collection" />
          </div>
        </section>

        {/* BENEFITS */}
        <section className="home-benefits">
          <div className="home-benefit">
            <span className="benefit-icon"><Truck size={35} /></span>
            <div>
              <h3>Fast & Reliable Delivery</h3>
              <p>Your favourite fragrance, delivered safely.</p>
            </div>
          </div>

          <div className="home-benefit">
            <span className="benefit-icon"> <ShieldCheck size={35} /></span>
            <div>
              <h3>Secure Payments</h3>
              <p>Safe and trusted payment experience.</p>
            </div>
          </div>

          <div className="home-benefit">
            <span className="benefit-icon"> <Headset size={35} /></span>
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
            {products.map((product) => (
              <div className="home-product-card" key={product.id}>
                <div className="home-product-image">
                  <span className="home-new-badge">New</span>
                  <img src={product.image} alt={product.name} />
                </div>

                <div className="home-product-info">
                  <h3>{product.name}</h3>

                  <div className="home-price">
                    <strong>₹{product.price}</strong>
                    <del>₹{product.oldPrice}</del>
                  </div>

                  <button className="home-cart-btn" onClick={addToCart}>
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* EDITORIAL PROMOTIONS */}
        <section className="home-editorial">
          <div className="home-editorial-card">
            <img src={promo1} alt="New arrivals" />
            <div className="home-editorial-content">
              <span>JUST ARRIVED</span>
              <h2>New Arrivals</h2>
              <button onClick={goToProducts}>Explore Now →</button>
            </div>
          </div>

          <div className="home-editorial-card">
            <img src={promo2} alt="Limited edition fragrances" />
            <div className="home-editorial-content">
              <span>RARE & EXCLUSIVE</span>
              <h2>Limited Edition</h2>
              <button onClick={goToProducts}>Explore Now →</button>
            </div>
          </div>

          <div className="home-editorial-card">
            <img src={promo3} alt="Best selling perfumes" />
            <div className="home-editorial-content">
              <span>LOVED BY MANY</span>
              <h2>Best Sellers</h2>
              <button onClick={goToProducts}>Explore Now →</button>
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="home-categories">
          <div className="home-section-heading">
            <span className="home-eyebrow">FIND YOUR SIGNATURE</span>
            <h2>Shop by Category</h2>
            <p>Explore a fragrance for every mood and moment.</p>
          </div>

          <div className="home-category-list">
            {categories.map((category) => (
              <button
                className="home-category-card"
                key={category.name}
                onClick={goToProducts}
              >
                <span className="home-category-image">
                  <img src={category.image} alt={category.name} />
                </span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* SECOND PRODUCT SECTION */}
        <section className="home-products home-best-products">
          <div className="home-section-title">
            <div>
              <span className="home-eyebrow">HANDPICKED FOR YOU</span>
              <h2>Explore Our Fragrances</h2>
              <p>Find the scent that feels uniquely yours.</p>
            </div>
          </div>

          <div className="home-product-grid home-second-grid">
            {products
              .slice()
              .reverse()
              .map((product) => (
                <div className="home-product-card" key={`best-${product.id}`}>
                  <div className="home-product-image">
                    <img src={product.image} alt={product.name} />
                  </div>

                  <div className="home-product-info">
                    <h3>{product.name}</h3>

                    <div className="home-price">
                      <strong>₹{product.price}</strong>
                      <del>₹{product.oldPrice}</del>
                    </div>

                    <button className="home-cart-btn" onClick={addToCart}>
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* FINAL BANNER */}
        
        
      </main>
    </div>
    
  );
}

export default Home;
