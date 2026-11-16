import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "./Category.css";
import Sidebar from "../../Sidebar";

function Category() {
  const API_URL = "http://localhost:5000/categories";

  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // GET CATEGORIES
  const getCategories = async () => {
    try {
      const response = await axios.get(API_URL);
      setCategories(response.data);
    } catch (error) {
      console.log("GET CATEGORIES ERROR:", error);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  // OPEN ADD CATEGORY
  const handleOpenAdd = () => {
    setEditMode(false);
    setEditId(null);
    setName("");
    setDescription("");
    setShowAddCategory(true);
  };

  // OPEN EDIT CATEGORY
  const handleEdit = (category) => {
    setEditMode(true);
    setEditId(category._id);
    setName(category.name);
    setDescription(category.description);
    setShowAddCategory(true);
  };

  // ADD OR UPDATE CATEGORY
  const handleSubmit = async () => {
    if (name.trim() === "" || description.trim() === "") {
      Swal.fire({
        title: "Required Fields!",
        text: "Please fill all fields.",
        icon: "warning",
        confirmButtonColor: "#00465a",
      });
      return;
    }

    try {
      setLoading(true);

      // EDIT CATEGORY
      if (editMode) {
        const response = await axios.put(`${API_URL}/${editId}`, {
          name: name.trim(),
          description: description.trim(),
        });

        setCategories((prev) =>
          prev.map((category) =>
            category._id === editId ? response.data : category,
          ),
        );

        Swal.fire({
          title: "Updated!",
          text: "Category updated successfully!",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#00465a",
        });
      }

      // ADD CATEGORY
      else {
        const response = await axios.post(API_URL, {
          name: name.trim(),
          description: description.trim(),
        });

        setCategories((prev) => [...prev, response.data]);

        Swal.fire({
          title: "Success!",
          text: "Category added successfully!",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#00465a",
        });
      }

      // CLEAR FORM
      setName("");
      setDescription("");
      setEditId(null);
      setEditMode(false);
      setShowAddCategory(false);
    } catch (error) {
      console.log("CATEGORY ERROR:", error.response?.data || error.message);

      Swal.fire({
        title: "Error!",
        text:
          error.response?.data?.message ||
          "Something went wrong. Please try again.",
        icon: "error",
        confirmButtonColor: "#00465a",
      });
    } finally {
      setLoading(false);
    }
  };

  // BLOCK / UNBLOCK
  const handleStatus = async (id) => {
    try {
      const response = await axios.put(`${API_URL}/${id}/status`);

      setCategories((prev) =>
        prev.map((category) =>
          category._id === id ? response.data : category,
        ),
      );

      Swal.fire({
        title: "Status Updated!",
        text: "Category status changed successfully!",
        icon: "success",
        confirmButtonColor: "#00465a",
      });
    } catch (error) {
      console.log("STATUS ERROR:", error);

      Swal.fire({
        title: "Error!",
        text:
          error.response?.data?.message || "Unable to update category status.",
        icon: "error",
        confirmButtonColor: "#00465a",
      });
    }
  };

  // CLOSE PANEL
  const handleClose = () => {
    setShowAddCategory(false);
    setName("");
    setDescription("");
    setEditMode(false);
    setEditId(null);
  };

  return (
    <div className="admin-layout">
    

      <div className="category-page">
        {/* HEADER */}
        <div className="page-header">
          <div>
            <h2>Categories</h2>
          </div>

          <button className="add-category-btn" onClick={handleOpenAdd}>
            + Add Category
          </button>
        </div>

        {/* MAIN AREA */}
        <div className="content-area">
          {/* CATEGORY TABLE */}
          <div className="category-table">
            <div className="table-head">
              <div>Name</div>
              <div>Description</div>
              <div>Actions</div>
              <div>Status</div>
            </div>

            {/* Scrollable area */}
            <div className="category-scroll">
              {categories.map((category) => (
                <div className="table-row" key={category._id}>
                  <div>{category.name}</div>

                  <div>{category.description}</div>

                  <div>
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(category)}
                    >
                      ✏️ Edit
                    </button>
                  </div>

                  <div>
                    <button
                      className={
                        category.status === "Block"
                          ? "status-block"
                          : "status-unblock"
                      }
                      onClick={() => handleStatus(category._id)}
                    >
                      {category.status}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ADD / EDIT SIDE PANEL */}
          {showAddCategory && (
            <div className="add-category-panel">
              <div className="panel-header">
                <h3>{editMode ? "Edit Category" : "Add Category"}</h3>

                <button className="close-btn" onClick={handleClose}>
                  ×
                </button>
              </div>

              {/* CATEGORY NAME */}
              <div className="form-group">
                <label>Category Name</label>

                <input
                  type="text"
                  placeholder="Enter category name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              {/* DESCRIPTION */}
              <div className="form-group">
                <label>Description</label>

                <textarea
                  placeholder="Enter category description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* BUTTONS */}
              <div className="panel-buttons">
                <button
                  className="add-cancel-btn"
                  onClick={handleClose}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  className="add-save-btn"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading
                    ? "Please wait..."
                    : editMode
                      ? "Update Category"
                      : "Add Category"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Category;
