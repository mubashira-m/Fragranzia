import React from "react";
import { Link, NavLink } from "react-router-dom";
import { Search, ShoppingCart, Heart, User } from "lucide-react";
import "./Header.css";
import { useNavigate } from "react-router-dom";

function Header({ cartCount = 0 }) {

const navigate = useNavigate();
  return (
    <header className="home-header">
      <Link to="/" className="home-logo">
        Fragranzia
      </Link>

      <nav className="home-nav">
        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/allproducts">
          Products
        </NavLink>

        <NavLink to="/gifting">
          Gifting
        </NavLink>

        <NavLink to="/about">
          About
        </NavLink>
      </nav>

      <div className="home-actions">
        <div className="home-search">
          <Search size={18} />
          <input type="text" placeholder="Search Here" />
        </div>

        <button onClick={() => navigate("/cart")} className="home-icon" aria-label="Shopping bag">
          <ShoppingCart size={21} />
          {cartCount > 0 && <small>{cartCount}</small>}
        </button>

        <button onClick={() => navigate("/wishlist")} className="home-icon" aria-label="Wishlist">
          <Heart size={21} />
        </button>

        <button onClick={() => navigate("/profile")} className="home-icon" aria-label="Account"  >
          <User size={21} />
        </button>
      </div>
    </header>
  );
}

export default Header;