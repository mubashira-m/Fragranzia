import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./ProductList.css";
import Sidebar from "../../Sidebar";
import Swal from "sweetalert2";
const API_URL = `${import.meta.env.VITE_API_URL}/products`;
function Product() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const navigate = useNavigate();

  // GET PRODUCTS
  const getProducts = async () => {
    try {
      const response = await axios.get(API_URL);
      setProducts(response.data);
    } catch (error) {
      console.log("GET PRODUCTS ERROR:", error);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);
  //delete product

  const deleteProduct = async (id) => {
    const result = await Swal.fire({
      title: "Delete Product?",
      text: "Are you sure you want to delete this product?",
      icon: "warning",

      showCancelButton: true,

      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",

      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",

      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await axios.delete(`${API_URL}/${id}`);

      await getProducts();

      Swal.fire({
        title: "Deleted!",
        text: "Product deleted successfully.",
        icon: "success",
        confirmButtonColor: "#003c50",
      });
    } catch (error) {
      console.log("DELETE ERROR:", error);

      Swal.fire({
        title: "Error!",
        text: error.response?.data?.message || "Failed to delete product.",
        icon: "error",
        confirmButtonColor: "#003c50",
      });
    }
  };

  //block unblock

  const toggleBlock = async (id) => {
    const product = products.find((item) => item._id === id);

    if (!product) return;

    const action = product.blocked ? "Unblock" : "Block";

    const result = await Swal.fire({
      title: `${action} Product?`,

      text: `Are you sure you want to ${action.toLowerCase()} this product?`,

      icon: "warning",

      showCancelButton: true,

      confirmButtonText: `Yes, ${action}`,
      cancelButtonText: "Cancel",

      confirmButtonColor: "#003c50",
      cancelButtonColor: "#6c757d",
    });

    if (!result.isConfirmed) return;

    try {
      await axios.put(`${API_URL}/${id}/block`);

      await getProducts();

      Swal.fire({
        title: "Success!",
        text: `Product ${action.toLowerCase()}ed successfully.`,
        icon: "success",
        confirmButtonColor: "#003c50",
      });
    } catch (error) {
      console.log("BLOCK ERROR:", error);

      Swal.fire({
        title: "Error!",
        text:
          error.response?.data?.message ||
          `Failed to ${action.toLowerCase()} product.`,
        icon: "error",
        confirmButtonColor: "#003c50",
      });
    }
  };
  // OPEN EDIT MODAL
  const handleEdit = (product) => {
    setEditingProduct({
      ...product,
      category: product.category?._id || product.category || "",
    });
  };
  //cancel edit message

  const cancelEdit = async () => {
    const result = await Swal.fire({
      title: "Discard Changes?",
      text: "Your edited product details will not be saved.",
      icon: "warning",

      showCancelButton: true,

      confirmButtonText: "Discard",
      cancelButtonText: "Continue Editing",

      confirmButtonColor: "#d33",
      cancelButtonColor: "#003c50",
    });

    if (result.isConfirmed) {
      setEditingProduct(null);
    }
  };

  //update product
  const updateProduct = async (e) => {
    e.preventDefault();

    try {
      await axios.put(`${API_URL}/${editingProduct._id}`, {
        name: editingProduct.name,
        category: editingProduct.category,
        price: editingProduct.price,
        salePrice: editingProduct.salePrice,
        stock: editingProduct.stock,
        description: editingProduct.description,
        image: editingProduct.image,
      });

      setEditingProduct(null);

      await getProducts();

      Swal.fire({
        title: "Updated!",
        text: "Product updated successfully.",
        icon: "success",
        confirmButtonColor: "#34a054",
      });
    } catch (error) {
      console.log("UPDATE PRODUCT ERROR:", error);

      Swal.fire({
        title: "Update Failed!",
        text:
          error.response?.data?.message ||
          "Something went wrong while updating product.",
        icon: "error",
        confirmButtonColor: "#003c50",
      });
    }
  };
  return (
    <div className="admin-layout">
      <Sidebar />

      <div className="product-page">
        {/* HEADER */}
        <div className="product-header">
          <div>
            <h1>Products</h1>
            <p>Manage your products</p>
          </div>

          <button
            className="add-btn"
            onClick={() => navigate("/admin/addproduct")}
          >
            + Add Product
          </button>
        </div>

        {/* EXPORT / IMPORT */}
       

        {/* TABLE */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Sale Price</th>
                <th>Stock</th>
                <th>Actions</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>{product.name || "No Name"}</td>

                  <td>
                    {product.category?.name ||
                      product.category ||
                      "No Category"}
                  </td>

                  <td>₹{product.price ?? 0}</td>

                  <td>₹{product.salePrice ?? 0}</td>

                  <td>{product.stock ?? 0}</td>

                  <td className="actions">
                    {/* SHOW */}
                    <button
                      className="show-btn"
                      onClick={() => setSelectedProduct(product)}
                    >
                      👁 Show
                    </button>

                    {/* EDIT */}
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(product)}
                    >
                      ✎ Edit
                    </button>

                    {/* DELETE */}
                    <button
                      className="delete-btn"
                      onClick={() => deleteProduct(product._id)}
                    >
                      Delete
                    </button>
                  </td>

                  {/* STATUS */}
                  <td>
                    <button
                      className={product.blocked ? "unblock-btn" : "block-btn"}
                      onClick={() => toggleBlock(product._id)}
                    >
                      {product.blocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        <div
          className="product-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            {/* MODAL HEADER */}
            <div className="product-modal-header">
              <h2>Product Details</h2>

              <button
                className="modal-close"
                onClick={() => setSelectedProduct(null)}
              >
                ×
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="product-modal-body">
              {/* PRODUCT IMAGE */}
              <div className="modal-product-image">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              </div>

              {/* PRODUCT INFORMATION */}
              <div className="modal-product-info">
                <h3>{selectedProduct.name}</h3>

                <p>
                  <strong>Category:</strong>{" "}
                  {selectedProduct.category?.name ||
                    selectedProduct.category ||
                    "No Category"}
                </p>

                <p>
                  <strong>Price:</strong> ₹{selectedProduct.price ?? 0}
                </p>

                <p>
                  <strong>Sale Price:</strong> ₹{selectedProduct.salePrice ?? 0}
                </p>

                <p>
                  <strong>Stock:</strong> {selectedProduct.stock ?? 0}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  <span
                    className={
                      selectedProduct.blocked ? "modal-blocked" : "modal-active"
                    }
                  >
                    {selectedProduct.blocked ? "Blocked" : "Active"}
                  </span>
                </p>

                <div className="modal-description">
                  <strong>Description:</strong>
                  <p>
                    {selectedProduct.description || "No description available"}
                  </p>
                </div>
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="product-modal-footer">
              <button onClick={() => setSelectedProduct(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}

      {editingProduct && (
        <div
          className="product-modal-overlay"
          onClick={() => setEditingProduct(null)}
        >
          <div
            className="product-modal edit-product-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER */}
            <div className="product-modal-header">
              <h2>Edit Product</h2>

              <button
                className="modal-close"
                type="button"
                onClick={() => setEditingProduct(null)}
              >
                ×
              </button>
            </div>

            {/* EDIT FORM */}
            <form onSubmit={updateProduct}>
              <div className="edit-product-body">
                {/* IMAGE PREVIEW */}
                <div className="edit-image-section">
                  <div className="modal-product-image">
                    <img src={editingProduct.image} alt={editingProduct.name} />
                  </div>

                  <label>Product Image URL</label>

                  <input
                    type="text"
                    value={editingProduct.image || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        image: e.target.value,
                      })
                    }
                  />
                </div>

                {/* PRODUCT FIELDS */}
                <div className="edit-product-fields">
                  <div className="edit-form-group">
                    <label>Product Name</label>
                    <input
                      type="text"
                      value={editingProduct.name || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>Category ID</label>
                    <input
                      type="text"
                      value={editingProduct.category || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          category: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="edit-form-row">
                    <div className="edit-form-group">
                      <label>Price</label>
                      <input
                        type="number"
                        min="0"
                        value={editingProduct.price ?? ""}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            price: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="edit-form-group">
                      <label>Sale Price</label>
                      <input
                        type="number"
                        min="0"
                        value={editingProduct.salePrice ?? ""}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            salePrice: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="edit-form-group">
                    <label>Stock Quantity</label>
                    <input
                      type="number"
                      min="0"
                      value={editingProduct.stock ?? ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          stock: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>Description</label>
                    <textarea
                      rows="4"
                      value={editingProduct.description || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* FOOTER BUTTONS */}
              <div className="edit-modal-footer">
                <button
                  type="button"
                  className="cancel-edit-btn"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>

                <button type="submit" className="save-edit-btn">
                  Update Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Product;
