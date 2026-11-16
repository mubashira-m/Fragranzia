
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import {
  LayoutDashboard,
  Package,
  Layers,
  Tag,
  Users,
  ShoppingCart,
  LogOut
} from "lucide-react";

import "./Sidebar.css";

function Sidebar() {

  const navigate = useNavigate();

  const handleLogout = () => {

    Swal.fire({
      title: "Are you sure?",
      text: "You want to logout from your account?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#0f831e",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      reverseButtons: true
    }).then((result) => {

      if (result.isConfirmed) {

        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("role");

        Swal.fire({
          title: "Logged Out!",
          text: "You have been logged out successfully.",
          icon: "success",
          confirmButtonColor: "#00465a",
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          navigate("/login");
        });

      }

    });

  };

  return (
    <div className="sidebar">

      {/* LOGO */}
      <div className="sidebar-logo">
        Dashboard
      </div>

      {/* MENU */}
      <div className="sidebar-menu">

        <div
          className="sidebar-item"
          onClick={() => navigate("/admin")}
        >
          <LayoutDashboard size={16} />
          <p>Dashboard</p>
        </div>

        <div
          className="sidebar-item"
          onClick={() => navigate("/admin/products")}
        >
          <Package size={16} />
          <p>Products</p>
        </div>

        <div
          className="sidebar-item"
          onClick={() => navigate("/admin/categories")}
        >
          <Layers size={16} />
          <p>Categories</p>
        </div>

       

        <div
          className="sidebar-item"
          onClick={() => navigate("/admin/customers")}
        >
          <Users size={16} />
          <p>Customers</p>
        </div>

        <div
          className="sidebar-item"
          onClick={() => navigate("/admin/orders")}
        >
          <ShoppingCart size={16} />
          <p>Orders</p>
        </div>

      </div>

      {/* LOGOUT */}
      <button
        className="logout-btn"
        onClick={handleLogout}
      >
        <LogOut size={16} />
        <span>Log Out</span>
      </button>

    </div>
  );
}

export default Sidebar;
