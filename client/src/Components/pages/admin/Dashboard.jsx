
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  Activity,
} from "lucide-react";

import Sidebar from "../../Sidebar";
import "./Dashboard.css";

const API_URL = "http://localhost:5000";

const COLORS = ["#4385ee", "#2db78b", "#f4b740", "#a66bf0", "#ed7185"];

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.orders)) return data.orders;
  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.categories)) return data.categories;
  return [];
};

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const results = await Promise.allSettled([
        axios.get(`${API_URL}/products`),
        axios.get(`${API_URL}/orders`),
        axios.get(`${API_URL}/auth/users`),
        axios.get(`${API_URL}/categories`),
      ]);

      if (results[0].status === "fulfilled") {
        setProducts(getArray(results[0].value.data));
      }

      if (results[1].status === "fulfilled") {
        setOrders(getArray(results[1].value.data));
      }

      if (results[2].status === "fulfilled") {
        setCustomers(getArray(results[2].value.data));
      }

      if (results[3].status === "fulfilled") {
        setCategories(getArray(results[3].value.data));
      }
    } catch (error) {
      console.log("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate total sales
  const totalSales = orders
    .filter(
      (order) =>
        !["cancelled", "returned"].includes(
          String(order.status || "").toLowerCase()
        )
    )
    .reduce((total, order) => {
      if (order.totalAmount != null) {
        return total + Number(order.totalAmount || 0);
      }

      if (order.totalPrice != null) {
        return total + Number(order.totalPrice || 0);
      }

      const orderTotal = (order.items || []).reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
      );

      return total + orderTotal;
    }, 0);

  // Weekly orders
  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const count = orders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      return orderDate.toDateString() === date.toDateString();
    }).length;

    return {
      day: date.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      }),
      orders: count,
    };
  });

  // Category-wise product count
  const categoryData = categories
    .map((category) => {
      const count = products.filter((product) => {
        const productCategory =
          product.category?._id || product.category;

        return (
          String(productCategory) === String(category._id) ||
          String(product.category?.name || "").toLowerCase() ===
            String(category.name || "").toLowerCase()
        );
      }).length;

      return {
        name: category.name,
        value: count,
      };
    })
    .filter((item) => item.value > 0);

  const stats = [
    {
      title: "TOTAL SALES",
      value: `₹${totalSales.toLocaleString("en-IN")}`,
      icon: <IndianRupee />,
      color: "green",
      subtitle: "Total store revenue",
    },
    {
      title: "TOTAL ORDERS",
      value: orders.length,
      icon: <ShoppingBag />,
      color: "blue",
      subtitle: "All received orders",
    },
    {
      title: "PRODUCTS",
      value: products.length,
      icon: <Package />,
      color: "purple",
      subtitle: "Products in catalog",
    },
    {
      title: "CUSTOMERS",
      value: customers.length,
      icon: <Users />,
      color: "orange",
      subtitle: "Registered accounts",
    },
  ];

  return (
    <div className="admin-layout">
      

      <main className="dashboard-page">
        <div className="dashboard-header">
          <div>
            <h2>Dashboard</h2>
            <p>
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          <div className="system-status">
            <span></span>
            <Activity size={15} />
            System Status: Online
          </div>
        </div>

        {/* STAT CARDS */}
        <div className="dashboard-stats">
          {stats.map((item, index) => (
            <div className="dashboard-stat-card" key={index}>
              <div>
                <h5>{item.title}</h5>
                <h2>
                  {loading ? "..." : item.value}
                </h2>
                <p>{item.subtitle}</p>
              </div>

              <div className={`stat-icon ${item.color}`}>
                {item.icon}
              </div>
            </div>
          ))}
        </div>

        {/* CHARTS */}
        <div className="dashboard-charts">
          <section className="chart-card weekly-chart">
            <div className="chart-heading">
              <h3>Weekly Orders Overview</h3>
              <span>Realtime Sync</span>
            </div>

            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={weeklyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eeeeee"
                />

                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="#6254ed"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#6254ed" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </section>

          <section className="chart-card category-chart">
            <div className="chart-heading">
              <h3>Sales by Category</h3>
            </div>

            {categoryData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={100}
                      paddingAngle={2}
                    >
                      {categoryData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="category-legend">
                  {categoryData.map((item, index) => (
                    <div key={item.name}>
                      <span
                        style={{
                          background: COLORS[index % COLORS.length],
                        }}
                      ></span>
                      {item.name}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-chart">
                No category data available
              </div>
            )}
          </section>
        </div>

        {/* RECENT ORDERS */}
        <section className="recent-orders-card">
          <div className="recent-orders-heading">
            <h3>Recent Orders</h3>
            <span>{orders.length} Total Orders</span>
          </div>

          <div className="table-responsive">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Order Date</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.length > 0 ? (
                  [...orders].reverse().slice(0, 5).map((order) => {
                    const amount =
                      order.totalAmount ??
                      order.totalPrice ??
                      (order.items || []).reduce(
                        (sum, item) =>
                          sum +
                          Number(item.price || 0) *
                            Number(item.quantity || 1),
                        0
                      );

                    return (
                      <tr key={order._id}>
                        <td>
                          {order.customer?.name || "Customer"}
                        </td>

                        <td>
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "-"}
                        </td>

                        <td>
                          ₹{Number(amount).toLocaleString("en-IN")}
                        </td>

                        <td>
                          {order.paymentMethod || "-"}
                        </td>

                        <td>
                          <span
                            className={`order-status ${String(
                              order.status || "pending"
                            ).toLowerCase()}`}
                          >
                            {order.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="no-orders">
                      {loading ? "Loading orders..." : "No orders found"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
