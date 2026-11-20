
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import "./AddProduct.css";
import Sidebar from "../../Sidebar";

const API_URL = "http://localhost:5000/products";

function AddProduct() {
  const navigate = useNavigate();

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    salePrice: "",
    stock: "",
    description: "",
  });

  // GET CATEGORIES
  useEffect(() => {
    const getCategories = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/categories"
        );

        setCategories(response.data);
      } catch (error) {
        console.log(
          "GET CATEGORIES ERROR:",
          error.response?.data || error.message
        );

        Swal.fire({
          icon: "error",
          title: "Oops!",
          text: "Failed to load categories.",
          confirmButtonColor: "#00465a",
        });
      }
    };

    getCategories();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // HANDLE IMAGE
  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedImage.type)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Image!",
        text: "Only JPG, PNG and WEBP images are allowed.",
        confirmButtonColor: "#00465a",
      });

      e.target.value = "";
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      Swal.fire({
        icon: "warning",
        title: "Image Too Large!",
        text: "Image size must be below 5 MB.",
        confirmButtonColor: "#00465a",
      });

      e.target.value = "";
      return;
    }

    setImage(selectedImage);
    setPreview(URL.createObjectURL(selectedImage));
  };

  // ADD PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      Swal.fire({
        icon: "warning",
        title: "Image Required!",
        text: "Please select a product image.",
        confirmButtonColor: "#00465a",
      });
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      data.append("name", formData.name);
      data.append("category", formData.category);
      data.append("price", formData.price);
      data.append("salePrice", formData.salePrice);
      data.append("stock", formData.stock);
      data.append("description", formData.description);
      data.append("image", image);

      await axios.post(API_URL, data);

      const result = await Swal.fire({
        icon: "success",
        title: "Product Added!",
        text: "Your product has been added successfully.",
        confirmButtonText: "OK",
        confirmButtonColor: "#00465a",
      });

      if (result.isConfirmed) {
        navigate("/admin/products");
      }

    } catch (error) {
      console.log(
        "ADD PRODUCT ERROR:",
        error.response?.data || error.message
      );

      Swal.fire({
        icon: "error",
        title: "Failed!",
        text:
          error.response?.data?.message ||
          "Failed to add product. Please try again.",
        confirmButtonColor: "#00465a",
      });

    } finally {
      setLoading(false);
    }
  };

  // CLEAN PREVIEW URL
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  return (
    <div className="admin-layout">
      

      <div className="add-product-page">

        {/* FORM CARD */}
        <div className="add-product-card">

          <form onSubmit={handleSubmit}>

            <div className="add-product-header">
              <div>
                <h2>Add Product</h2>
                <p>
                  Add your product and necessery information from here
                </p>
              </div>

              <button
                type="button"
                className="back-btn"
                onClick={() => navigate("/admin/products")}
              >
                ← Back to Products
              </button>
            </div>

            <div className="form-grid">

              {/* NAME */}
              <div className="form-group">
                <label>Product Name</label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </div>

              {/* CATEGORY */}
              <div className="form-group">
                <label>Category</label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>

                  {categories.map((category) => (
                    <option
                      key={category._id}
                      value={category._id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* PRICE */}
              <div className="form-group">
                <label>Price</label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="₹ Enter price"
                  min="0"
                  required
                />
              </div>

              {/* SALE PRICE */}
              <div className="form-group">
                <label>Sale Price</label>

                <input
                  type="number"
                  name="salePrice"
                  value={formData.salePrice}
                  onChange={handleChange}
                  placeholder="₹ Enter sale price"
                  min="0"
                  required
                />
              </div>

              {/* STOCK */}
              <div className="form-group">
                <label>Stock</label>

                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="Enter stock quantity"
                  min="0"
                  required
                />
              </div>

              {/* IMAGE */}
              <div className="form-group">
                <label>Product Image</label>

                <input
                  type="file"
                  name="image"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  required
                />

                {/* IMAGE PREVIEW */}
                {preview && (
                  <div className="image-preview">
                    <img
                      src={preview}
                      alt="Product preview"
                      style={{
                        width: "150px",
                        height: "150px",
                        objectFit: "contain",
                        marginTop: "10px",
                      }}
                    />
                  </div>
                )}
              </div>

            </div>

            {/* DESCRIPTION */}
            <div className="form-group full-width">
              <label>Product Description</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter product description"
              />
            </div>

            {/* BUTTONS */}
            <div className="form-buttons">

              <button
                type="button"
                className="cancel-btn"
                onClick={() => navigate("/admin/products")}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="submit-product-btn"
                disabled={loading}
              >
                {loading ? "Uploading..." : "Add Product"}
              </button>

            </div>

          </form>

        </div>
      </div>
    </div>
  );
}

export default AddProduct;
