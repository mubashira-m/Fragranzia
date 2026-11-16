import React, { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../../Sidebar";
import "./Order.css";

const API_URL = "http://localhost:5000";

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [ordersPerPage, setOrdersPerPage] = useState(5);
  // Get orders
  const getOrders = async () => {
    try {
      const response = await axios.get(`${API_URL}/orders`);

      setOrders(response.data.orders);
    } catch (error) {
      console.log("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOrders();
  }, []);

  // Show order details
  const handleShowDetails = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedOrder(null);
  };

  // Update status
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`${API_URL}/orders/${orderId}/status`, {
        status: newStatus,
      });

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? { ...order, status: newStatus } : order,
        ),
      );

      // Also update modal if it is open
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder({
          ...selectedOrder,
          status: newStatus,
        });
      }
    } catch (error) {
      console.log("Error updating status:", error);
    }
  };
  // Pagination calculations
  const totalPages = Math.ceil(orders.length / ordersPerPage);

  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;

  const currentOrders = orders.slice(indexOfFirstOrder, indexOfLastOrder);

  // Change page
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Previous page
  const previousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Next page
  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };
  return (
    <div className="admin-layout">
      {/* Sidebar */}

      {/* Main Content */}
      <div className="order-page">
        <div className="order-header">
          <div>
            <h1>Order Management</h1>
            <p>Monitor, track and update customer orders dynamically</p>
          </div>

          <div className="last-sync">
            <span>◷</span>
            Last sync: Just now
          </div>
        </div>

        {/* Order Card */}
        <div className="order-card">
          <div className="table-container">
            <table className="order-table">
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>PRODUCT DETAILS</th>
                  <th>ACTIONS</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="loading">
                      Loading orders...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty">
                      No orders found
                    </td>
                  </tr>
                ) : (
                  currentOrders.map((order) => (
                    <tr key={order._id}>
                      {/* Order ID */}
                      <td>
                        <div className="order-id">
                          #{order._id.slice(-7).toUpperCase()}
                          <span>▢</span>
                        </div>
                      </td>

                      {/* Customer */}
                      <td>
                        <div className="customer-info">
                          <div className="customer-avatar">
                            {order.customer?.name
                              ? order.customer.name.charAt(0).toUpperCase()
                              : "U"}
                          </div>

                          <div>
                            <strong>{order.customer?.name || "User"}</strong>

                            <small>{order.customer?.phone || "No phone"}</small>
                          </div>
                        </div>
                      </td>

                      {/* Date */}
                      <td>
                        <div className="date">
                          📅
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-GB",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </div>
                      </td>

                      {/* Product */}
                      <td>
                        {order.items?.length > 0 && (
                          <div className="product-info">
                            <img
                              src={
                                order.items[0].product?.image
                                  ? order.items[0].product.image
                                  : "/placeholder.png"
                              }
                              alt={order.items[0].product?.name || "Product"}
                              onError={(e) => {
                                e.target.src = "/placeholder.png";
                              }}
                            />

                            <div>
                              <strong>
                                {order.items[0].product?.name || "Product"}
                              </strong>

                              <small>
                                Qty: {order.items[0].quantity} | Price: ₹
                                {order.items[0].price}
                              </small>

                              <b>
                                Total: ₹
                                {order.items.reduce(
                                  (total, item) =>
                                    total + item.quantity * item.price,
                                  0,
                                )}
                              </b>
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td>
                        <button
                          className="details-btn"
                          onClick={() => handleShowDetails(order)}
                        >
                          👁 Show Details
                        </button>
                      </td>

                      {/* Status */}
                      <td>
                        <select
                          className={`status-select ${order.status}`}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                        >
                          <option value="pending">Pending</option>

                          <option value="processing">Processing</option>

                          <option value="shipping">Shipping</option>

                          <option value="delivered">Delivered</option>

                          <option value="returned">Returned</option>

                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* PAGINATION */}

          <div className="pagination-container">
            <div className="pagination-info">
              Showing {orders.length === 0 ? 0 : indexOfFirstOrder + 1}
              {" - "}
              {Math.min(indexOfLastOrder, orders.length)}
              {" of "}
              {orders.length} orders
            </div>

            <div className="pagination-controls">
              <select
                className="pagination-limit"
                value={ordersPerPage}
                onChange={(e) => {
                  setOrdersPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={15}>15 / page</option>
                <option value={20}>20 / page</option>
              </select>

              <button
                className="page-btn"
                onClick={previousPage}
                disabled={currentPage === 1}
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    className={`page-number ${
                      currentPage === number ? "active" : ""
                    }`}
                    onClick={() => paginate(number)}
                  >
                    {number}
                  </button>
                ),
              )}

              <button
                className="page-btn"
                onClick={nextPage}
                disabled={currentPage === totalPages || totalPages === 0}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ORDER DETAILS MODAL */}
      {showModal && selectedOrder && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="order-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Order Details</h2>

                <p>Order #{selectedOrder._id.slice(-7).toUpperCase()}</p>
              </div>

              <button className="close-btn" onClick={closeModal}>
                ×
              </button>
            </div>

            {/* Customer */}
            <div className="modal-section">
              <h3>Customer Details</h3>

              <div className="details-grid">
                <div>
                  <label>Name</label>
                  <p>{selectedOrder.customer?.name || "User"}</p>
                </div>

                <div>
                  <label>Email</label>
                  <p>{selectedOrder.customer?.email || "-"}</p>
                </div>

                <div>
                  <label>Phone</label>
                  <p>{selectedOrder.customer?.phone || "-"}</p>
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div className="modal-section">
              <h3>Shipping Address</h3>

              <div className="address-box">
                <p>{selectedOrder.shippingAddress?.name}</p>

                <p>{selectedOrder.shippingAddress?.address}</p>

                <p>
                  {selectedOrder.shippingAddress?.city},{" "}
                  {selectedOrder.shippingAddress?.state}
                </p>

                <p>PIN: {selectedOrder.shippingAddress?.pincode}</p>

                <p>Phone: {selectedOrder.shippingAddress?.phone}</p>
              </div>
            </div>

            {/* Payment */}
            <div className="modal-section">
              <h3>Payment Details</h3>

              <div className="details-grid">
                <div>
                  <label>Payment Method</label>
                  <p>{selectedOrder.paymentMethod || "COD"}</p>
                </div>

                <div>
                  <label>Payment Status</label>

                  <p className="payment-success">
                    {selectedOrder.paymentStatus || "Paid"}
                  </p>
                </div>

                <div>
                  <label>Order Status</label>

                  <p>{selectedOrder.status}</p>
                </div>
              </div>
            </div>

            {/* Ordered Items */}
            <div className="modal-section">
              <h3>Ordered Items</h3>

              <div className="modal-items">
                {selectedOrder.items?.map((item, index) => (
                  <div className="modal-item" key={index}>
                    <img
                      src={
                        item.product?.image
                          ? item.product.image
                          : "/placeholder.png"
                      }
                      alt={item.product?.name || "Product"}
                      onError={(e) => {
                        e.target.src = "/placeholder.png";
                      }}
                    />

                    <div className="item-info">
                      <strong>{item.product?.name || "Product"}</strong>

                      <span>Quantity: {item.quantity}</span>
                    </div>

                    <strong>₹{item.price * item.quantity}</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="order-total">
              <span>Total Amount</span>

              <strong>
                ₹
                {selectedOrder.items?.reduce(
                  (total, item) => total + item.price * item.quantity,
                  0,
                )}
              </strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;
