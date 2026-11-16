import { BrowserRouter, Routes, Route } from "react-router-dom";

import AdminProtectedRoute from "./Components/Protected Routes/AdminProtectedRoute";
import UserprotectedRoute from "./Components/Protected Routes/UserprotectedRoute";

import UserLayout from "./Components/Layout/Userlayout";

import Dashboard from "./Components/pages/admin/Dashboard";
import Login from "./Components/pages/user/Login";
import Home from "./Components/pages/user/Home";
import About from "./Components/pages/user/About";
import SignUp from "./Components/pages/user/SignUp";
import Category from "./Components/pages/admin/Category";
import AddProduct from "./Components/pages/admin/AddProduct";

import AllProducts from "./Components/pages/user/AllProducts";
import ProductList from "./Components/pages/admin/ProductList";
import SingleProduct from "./Components/pages/user/SingleProduct";
import Cart from "./Components/pages/user/Cart";
import Profile from "./Components/pages/user/Profile";
import Customer from "./Components/pages/admin/Customer";
import Order from "./Components/pages/admin/Order";
import Payment from "./Components/pages/user/Payment";
import WishList from "./Components/pages/user/WishList";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN AND REGISTER */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<SignUp />} />

        {/* USER LAYOUT */}
        <Route element={<UserLayout />}>

          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/allproducts" element={<AllProducts />} />
          <Route path="/product/:id" element={<SingleProduct />} />
          <Route path="/about" element={<About />} />

          {/* USER PROTECTED ROUTES */}
          <Route element={<UserprotectedRoute />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/wishlist" element={<WishList />} />
            <Route path="/payment/:id" element={<Payment />} />
            <Route path="/payment" element={<Payment />} />
          </Route>

        </Route>

        {/* ADMIN PROTECTED ROUTES */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/categories" element={<Category />} />
          <Route path="/admin/customers" element={<Customer />} />
          <Route path="/admin/orders" element={<Order />} />
          <Route path="/admin/products" element={<ProductList />} />
          <Route path="/admin/addproduct" element={<AddProduct />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;