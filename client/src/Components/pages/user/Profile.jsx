import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../../Header";
import "./Profile.css";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import Swal from "sweetalert2";
const API_URL = "http://localhost:5000";

const Profile = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    Swal.fire({
      title: "Logout?",
      text: "Are you sure you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#00465a",
      cancelButtonColor: "#999",
      width: "320px",
      padding: "1rem",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("role");

        navigate("/login");
      }
    });
  };
  const userId = localStorage.getItem("userId");

  // your states...

  const getProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/profile/${userId}`);

      console.log("Profile response:", response.data);

      setProfile(response.data.user);
    } catch (error) {
      console.log("Profile error:", error.response?.data || error.message);
    }
  };

  useEffect(() => {
    if (userId) {
      getProfile();
    } else {
      console.log("No userId found in localStorage");
    }
  }, [userId]);

  // rest of your component
  // ---------------- PROFILE ----------------

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
  });

  const [editData, setEditData] = useState({
    name: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
  });

  const [showProfileModal, setShowProfileModal] = useState(false);

  // ---------------- ADDRESS ----------------

  const [addresses, setAddresses] = useState([]);

  const [addressData, setAddressData] = useState({
    fullName: "",
    phone: "",
    houseName: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    landmark: "",
  });

  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedShippingAddress, setSelectedShippingAddress] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  // ---------------- TAB ----------------

  const [activeTab, setActiveTab] = useState("profile");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  //fetch user order details
  const getOrders = async () => {
    try {
      setOrdersLoading(true);

      const response = await axios.get(`${API_URL}/orders/user/${userId}`);

      console.log("User Orders:", response.data);

      setOrders(response.data.orders || []);
    } catch (error) {
      console.log("Order Error:", error.response?.data || error.message);
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };
  // ---------------- GET ADDRESS ----------------
  const getAddresses = async () => {
    try {
      const response = await axios.get(`${API_URL}/address/${userId}`);

      const addressList = Array.isArray(response.data)
        ? response.data
        : response.data.addresses || [];

      setAddresses(addressList);

      const selected = addressList.find(
        (address) => address.isSelected === true,
      );

      setSelectedShippingAddress(selected || null);
    } catch (error) {
      console.log("Address error:", error.response?.data || error.message);
    }
  };
  // ---------------- OPEN PROFILE EDIT ----------------

  const openProfileEdit = () => {
    setEditData({
      name: profile.name || "",
      email: profile.email || "",
      phone: profile.phone || "",
      dateOfBirth: profile.dateOfBirth
        ? profile.dateOfBirth.substring(0, 10)
        : "",
      gender: profile.gender || "",
    });

    setShowProfileModal(true);
  };

  // ---------------- PROFILE INPUT ----------------

  const handleProfileChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value,
    });
  };

  // ---------------- UPDATE PROFILE ----------------

  const updateProfile = async () => {
    try {
      const response = await axios.put(
        `${API_URL}/profile/${userId}`,
        editData,
      );

      setProfile(response.data.user);

      setShowProfileModal(false);

      Swal.fire({
        icon: "success",
        title: "Profile Updated!",
        text: "Your profile has been updated successfully.",
        confirmButtonColor: "#00465a",
        width: "320px",
        padding: "1rem",
      });
    } catch (error) {
      console.log("Update profile error:", error);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error.response?.data?.message || "Profile update failed",
        confirmButtonColor: "#00465a",
        width: "320px",
        padding: "1rem",
      });
    }
  };

  // ---------------- ADDRESS INPUT ----------------

  const handleAddressChange = (e) => {
    setAddressData({
      ...addressData,
      [e.target.name]: e.target.value,
    });
  };

  // ---------------- OPEN ADD ADDRESS ----------------

  const openAddAddress = () => {
    setSelectedAddress(null);

    setAddressData({
      fullName: "",
      phone: "",
      houseName: "",
      street: "",
      city: "",
      state: "",
      pincode: "",
      landmark: "",
    });

    setShowAddressModal(true);
  };

  // ---------------- OPEN EDIT ADDRESS ----------------

  const openEditAddress = (address) => {
    setSelectedAddress(address);

    setAddressData({
      fullName: address.fullName || "",
      phone: address.phone || "",
      houseName: address.houseName || "",
      street: address.street || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      landmark: address.landmark || "",
    });

    setShowAddressModal(true);
  };

  // ---------------- SAVE ADDRESS ----------------

  const saveAddress = async () => {
    try {
      let response;

      if (selectedAddress) {
        // UPDATE
        response = await axios.put(
          `${API_URL}/address/${userId}/${selectedAddress._id}`,
          addressData,
        );
      } else {
        // ADD
        response = await axios.post(
          `${API_URL}/address/${userId}`,
          addressData,
        );
      }

      const updatedAddresses = response.data.addresses || [];

      setAddresses(updatedAddresses);

      const selected = updatedAddresses.find(
        (address) => address.isSelected === true,
      );

      setSelectedShippingAddress(selected || null);

      setShowAddressModal(false);

      Swal.fire({
        icon: "success",
        title: selectedAddress ? "Address Updated!" : "Address Added!",
        text: selectedAddress
          ? "Address updated successfully."
          : "Address added successfully.",
        confirmButtonColor: "#00465a",
        width: "320px",
        padding: "1rem",
      });
    } catch (error) {
      console.log("Address save error:", error);

      Swal.fire({
        icon: "error",
        title: "Failed!",
        text: error.response?.data?.message || "Address save failed",
        confirmButtonColor: "#00465a",
        width: "320px",
        padding: "1rem",
      });
    }
  };

  // ---------------- DELETE ADDRESS ----------------

  const deleteAddress = async (addressId) => {
    const result = await Swal.fire({
      title: "Remove Address?",
      text: "Are you sure you want to remove this address?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Remove",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#999",
      width: "320px",
      padding: "1rem",
    });

    if (!result.isConfirmed) return;

    try {
      const response = await axios.delete(
        `${API_URL}/address/${userId}/${addressId}`,
      );

      const updatedAddresses = response.data.addresses || [];

      setAddresses(updatedAddresses);

      const selected = updatedAddresses.find(
        (address) => address.isSelected === true,
      );

      setSelectedShippingAddress(selected || null);

      Swal.fire({
        icon: "success",
        title: "Removed!",
        text: "Address removed successfully.",
        confirmButtonColor: "#00465a",
        width: "320px",
        padding: "1rem",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: error.response?.data?.message || "Unable to remove address.",
        confirmButtonColor: "#00465a",
        width: "320px",
        padding: "1rem",
      });
    }
  };
  //select address
  const selectShippingAddress = async (addressId) => {
    try {
      const response = await axios.put(`${API_URL}/address/select`, {
        userId: userId,
        addressId: addressId,
      });

      setAddresses(response.data.addresses);

      setSelectedShippingAddress(response.data.selectedAddress);

      Swal.fire({
        icon: "success",
        title: "Address Selected!",
        text: "Your shipping address has been selected.",
        confirmButtonColor: "#00465a",
        width: "320px",
        padding: "1rem",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      console.log("Select address error:", error);
    }
  };

  return (
     
      <div className="profile-page">
        {/* TOP TABS */}
        <div className="profile-heading">
          <div>
            <h1>Profile</h1>
            <p>Home / Profile</p>
          </div>

          <button className="profile-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
        <div className="profile-tabs">
          <button
            className={activeTab === "profile" ? "active" : ""}
            onClick={() => setActiveTab("profile")}
          >
            Profile
          </button>

          <button
            className={activeTab === "address" ? "active" : ""}
            onClick={() => {
              setActiveTab("address");
              getAddresses();
            }}
          >
            Address
          </button>

          <button
            className={activeTab === "orders" ? "active" : ""}
            onClick={() => {
              setActiveTab("orders");
              getOrders();
            }}
          >
            My Orders
          </button>
        </div>

        {/* ================= PROFILE TAB ================= */}

        {activeTab === "profile" && (
          <div className="profile-content">
            <div className="section-header">
              <div>
                <h2>Personal Information</h2>
                <p>Manage your personal information</p>
              </div>

              <button className="edit-btn" onClick={openProfileEdit}>
                Edit
              </button>
            </div>

            <div className="profile-grid">
              <div className="info-box">
                <label>Name</label>
                <p>{profile.name || "-"}</p>
              </div>

              <div className="info-box">
                <label>Email</label>
                <p>{profile.email || "-"}</p>
              </div>

              <div className="info-box">
                <label>Phone</label>
                <p>{profile.phone || "-"}</p>
              </div>

              <div className="info-box">
                <label>Date of Birth</label>
                <p>
                  {profile.dateOfBirth
                    ? profile.dateOfBirth.substring(0, 10)
                    : "-"}
                </p>
              </div>

              <div className="info-box">
                <label>Gender</label>
                <p>{profile.gender || "-"}</p>
              </div>
            </div>
          </div>
        )}

        {/* ================= ADDRESS TAB ================= */}

        {activeTab === "address" && (
          <div className="address-content">
            <div className="section-header">
              <div>
                <h2>My Addresses</h2>
                <p>Manage your saved addresses</p>
              </div>

              <button className="add-address-btn" onClick={openAddAddress}>
                + Add Address
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="empty-address">
                <p>No address saved yet.</p>

                <button onClick={openAddAddress}>Add Address</button>
              </div>
            ) : (
              <div className="address-list">
                {addresses.map((address) => (
                  <div className="address-card" key={address._id}>
                    <h3>{address.fullName}</h3>

                    <p>{address.houseName}</p>

                    {address.street && <p>{address.street}</p>}

                    <p>
                      {address.city}, {address.state} - {address.pincode}
                    </p>

                    {address.landmark && <p>Landmark: {address.landmark}</p>}

                    <p>Phone: {address.phone}</p>

                    <div className="address-actions">
                      <button
                        onClick={() => selectShippingAddress(address._id)}
                        className={
                          address.isSelected
                            ? "selected-address-btn"
                            : "select-address-btn"
                        }
                      >
                        {address.isSelected ? "✓ Selected" : "Select"}
                      </button>
                      <button onClick={() => openEditAddress(address)}>
                        Edit
                      </button>

                      <button onClick={() => deleteAddress(address._id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= ORDERS TAB ================= */}

        {activeTab === "orders" && (
          <div className="orders-content">
            <h2>My Orders</h2>

            {ordersLoading ? (
              <p className="orders-message">Loading orders...</p>
            ) : orders.length === 0 ? (
              <p className="orders-message">No orders found.</p>
            ) : (
              <div className="orders-grid">
                {orders.map((order) => (
                  <div className="order-card" key={order._id}>
                    {/* ORDER HEADER */}

                    <div className="order-header">
                      <p>
                        <strong>Order ID: </strong>
                        {order._id}
                      </p>

                      <span
                        className={`order-status ${(order.status || order.orderStatus || "processing").toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {order.status || order.orderStatus || "Processing"}
                      </span>
                    </div>

                    {/* PRODUCTS */}

                    <div className="order-items">
                      {order.items?.map((item, index) => {
                        const product = item.product;

                        const image = product?.image
                          ? product.image.startsWith("http")
                            ? product.image
                            : `${API_URL}${product.image.startsWith("/") ? "" : "/"}${product.image}`
                          : null;

                        return (
                          <div className="order-item" key={item._id || index}>
                            <div className="order-image">
                              {image && <img src={image} alt={product?.name} />}
                            </div>

                            <div className="order-item-info">
                              <h4>{product?.name || "Product"}</h4>

                              <p>Qty: {item.quantity}</p>

                              <strong>
                                ₹
                                {Number(
                                  item.price || product?.price || 0,
                                ).toLocaleString("en-IN")}
                              </strong>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* ORDER INFORMATION */}

                    <div className="order-extra-details">
                      <p>
                        <strong>Order Date:</strong>{" "}
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                            )
                          : "-"}
                      </p>

                      <p>
                        <strong>Payment:</strong> {order.paymentMethod || "-"}
                      </p>

                      <p>
                        <strong>Payment Status:</strong>{" "}
                        {order.paymentStatus || "-"}
                      </p>

                      {order.shippingAddress && (
                        <div>
                          <strong>Shipping Address:</strong>

                          <p>
                            {typeof order.shippingAddress === "object"
                              ? [
                                  order.shippingAddress.fullName,
                                  order.shippingAddress.houseName,
                                  order.shippingAddress.street,
                                  order.shippingAddress.city,
                                  order.shippingAddress.state,
                                  order.shippingAddress.pincode,
                                ]
                                  .filter(Boolean)
                                  .join(", ")
                              : order.shippingAddress}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* TOTAL */}

                    <div className="order-total">
                      <span>Total Amount</span>

                      <strong>
                        ₹
                        {Number(
                          order.totalAmount ??
                            order.totalPrice ??
                            order.items?.reduce(
                              (total, item) =>
                                total +
                                Number(item.price || item.product?.price || 0) *
                                  Number(item.quantity || 0),
                              0,
                            ) ??
                            0,
                        ).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= PROFILE MODAL ================= */}

        {showProfileModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>Edit Profile</h2>

                <button onClick={() => setShowProfileModal(false)}>×</button>
              </div>

              <div className="modal-form">
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  value={editData.name}
                  onChange={handleProfileChange}
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={editData.email}
                  onChange={handleProfileChange}
                />

                <input
                  type="text"
                  name="phone"
                  placeholder="Phone"
                  value={editData.phone}
                  onChange={handleProfileChange}
                />

                <input
                  type="date"
                  name="dateOfBirth"
                  value={editData.dateOfBirth}
                  onChange={handleProfileChange}
                />

                <select
                  name="gender"
                  value={editData.gender}
                  onChange={handleProfileChange}
                >
                  <option value="">Select Gender</option>

                  <option value="Male">Male</option>

                  <option value="Female">Female</option>

                  <option value="Other">Other</option>
                </select>

                <div className="modal-actions">
                  <button
                    className="cancel-btn"
                    onClick={() => setShowProfileModal(false)}
                  >
                    Cancel
                  </button>

                  <button className="save-btn" onClick={updateProfile}>
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= ADDRESS MODAL ================= */}

        {showAddressModal && (
          <div className="modal-overlay">
            <div className="modal address-modal">
              <div className="modal-header">
                <h2>{selectedAddress ? "Edit Address" : "Add Address"}</h2>

                <button onClick={() => setShowAddressModal(false)}>×</button>
              </div>

              <div className="modal-form">
                <input
                  type="text"
                  name="fullName"
                  placeholder="Full Name"
                  value={addressData.fullName}
                  onChange={handleAddressChange}
                />

                <input
                  type="text"
                  name="phone"
                  placeholder="Phone"
                  value={addressData.phone}
                  onChange={handleAddressChange}
                />

                <input
                  type="text"
                  name="houseName"
                  placeholder="House Name"
                  value={addressData.houseName}
                  onChange={handleAddressChange}
                />

                <input
                  type="text"
                  name="street"
                  placeholder="Street"
                  value={addressData.street}
                  onChange={handleAddressChange}
                />

                <input
                  type="text"
                  name="city"
                  placeholder="City"
                  value={addressData.city}
                  onChange={handleAddressChange}
                />

                <input
                  type="text"
                  name="state"
                  placeholder="State"
                  value={addressData.state}
                  onChange={handleAddressChange}
                />

                <input
                  type="text"
                  name="pincode"
                  placeholder="Pincode"
                  value={addressData.pincode}
                  onChange={handleAddressChange}
                />

                <input
                  type="text"
                  name="landmark"
                  placeholder="Landmark"
                  value={addressData.landmark}
                  onChange={handleAddressChange}
                />

                <div className="modal-actions">
                  <button
                    className="cancel-btn"
                    onClick={() => setShowAddressModal(false)}
                  >
                    Cancel
                  </button>

                  <button className="save-btn" onClick={saveAddress}>
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    
  );
};

export default Profile;
