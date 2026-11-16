
import React, { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../../Sidebar";
import "./Customer.css";
import Swal from "sweetalert2";
const API_URL = "http://localhost:5000/auth";

const UserList = () => {
  const [users, setUsers] = useState([]);

  // GET USERS
  const getUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/users`);
      setUsers(response.data);
    } catch (error) {
      console.log("Error fetching users:", error);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  // BLOCK / UNBLOCK USER

const toggleStatus = async (id, currentStatus) => {
  const action = currentStatus ? "Unblock" : "Block";

  const result = await Swal.fire({
    title: `${action} Customer?`,
    text: `Are you sure you want to ${action.toLowerCase()} this customer?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: `Yes, ${action}`,
    confirmButtonColor: "#003c50",
    cancelButtonColor: "#777",
  });

  if (!result.isConfirmed) return;

  try {
    const response = await axios.put(
      `${API_URL}/users/${id}/status`,
      { blocked: !currentStatus }
    );

    console.log("Updated customer:", response.data);

    await getUsers();

    Swal.fire({
      title: "Success!",
      text: `Customer ${action.toLowerCase()}ed successfully.`,
      icon: "success",
      confirmButtonColor: "#003c50",
    });

  } catch (error) {
    console.log("Status update error:", error.response?.data || error);

    Swal.fire({
      title: "Error!",
      text: error.response?.data?.message || "Status update failed.",
      icon: "error",
      confirmButtonColor: "#003c50",
    });
  }
};

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
     

      {/* MAIN CONTENT */}
      <div className="user-list-page">

        <div className="user-header">
          <div>
            <h1>User List</h1>
            <p>Manage registered users</p>
          </div>
        </div>

        <div className="user-card">

          <div className="table-wrapper">
            <table className="user-table">

              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {users.length > 0 ? (
                  users.map((user, index) => (
                    <tr key={user._id}>

                      <td>{index + 1}</td>

                      <td>
                        <div className="user-name">
                          <div className="user-avatar">
                            {user.name?.charAt(0).toUpperCase()}
                          </div>

                          <span>{user.name}</span>
                        </div>
                      </td>

                      <td>
                        {user.phone || "Not added"}
                      </td>

                      <td>
                        {user.email}
                      </td>

                      <td>
                        <span
                          className={
                            user.blocked
                              ? "status blocked"
                              : "status active"
                          }
                        >
                          {user.blocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td>
                        <button
                          className={
                            user.blocked
                              ? "action-btn unblock"
                              : "action-btn block"
                          }
                          onClick={() =>
                            toggleStatus(user._id, user.blocked)
                          }
                        >
                          {user.blocked ? "Unblock" : "Block"}
                        </button>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="no-users">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

        </div>

      </div>
    </div>
  );
};

export default UserList;



