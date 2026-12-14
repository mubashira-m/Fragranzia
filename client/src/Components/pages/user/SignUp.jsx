
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "./SignUp.css";
const API_URL = import.meta.env.VITE_API_URL;
function SignUp() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });

  const [errors, setErrors] = useState({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });

    setErrors({
      ...errors,
      [name]: "",
    });
  };

  // Validation
  const validate = () => {

    let newErrors = {};

    if (formData.username.trim() === "") {
      newErrors.username = "Username is required";
    } else if (formData.username.trim().length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    if (formData.email.trim() === "") {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email";
    }

    if (formData.password === "") {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (formData.confirmPassword === "") {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!formData.agree) {
      newErrors.agree = "Please accept Terms & Conditions";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit form
  const handleSubmit = async (e) => {

    e.preventDefault();

    // Validate form
    if (!validate()) {

      Swal.fire({
        title: "Invalid Details!",
        text: "Please check all fields and correct the errors.",
        icon: "warning",
        confirmButtonColor: "#00465a",
        confirmButtonText: "OK",
      });

      return;
    }

    try {

      const res = await axios.post(
        `${API_URL}/auth/register`,
        {
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }
      );

      localStorage.setItem("token", res.data.token);

      // Success alert
      await Swal.fire({
        title: "Account Created!",
        text: "Welcome to Fragranzia. Your account has been created successfully.",
        icon: "success",
        confirmButtonColor: "#00465a",
        timer: 2000,
        showConfirmButton: false,
      });

      navigate("/");

    } catch (error) {

      console.log("Signup Error:", error);

      Swal.fire({
        title: "Registration Failed!",
        text:
          error.response?.data?.message ||
          "Something went wrong. Please try again.",
        icon: "error",
        confirmButtonColor: "#00465a",
        confirmButtonText: "Try Again",
      });

    }
  };

  return (
    <div className="signUp-page">

      {/* LEFT SIDE */}
      <div className="left-section">

        <div className="overlay"></div>

        <div className="left-content">

          <h1>Let's Get Started!</h1>

          <p>
            Create your account and unlock the
            <br />
            full potential of Fragranzia.
          </p>

        </div>

      </div>

      {/* RIGHT SIDE */}
      <div className="right-section">

        <form onSubmit={handleSubmit}>

          {/* Social buttons */}
          <div className="social-buttons">

            <button type="button" className="social-btn">
              <span className="google">G</span>
              Google
            </button>

            <button type="button" className="social-btn">
              <span className="facebook">f</span>
              Facebook
            </button>

          </div>

          {/* Divider */}
          <div className="divider">
            <span></span>
            <p>Or sign up with email</p>
            <span></span>
          </div>

          {/* Username */}
          <div className="input-group">

            <div className={`input-box ${errors.username ? "input-error" : ""}`}>

              <span className="icon">◉</span>

              <input
                type="text"
                name="username"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleChange}
              />

            </div>

            {errors.username && (
              <p className="error">{errors.username}</p>
            )}

          </div>

          {/* Email */}
          <div className="input-group">

            <div className={`input-box ${errors.email ? "input-error" : ""}`}>

              <span className="icon">✉</span>

              <input
                type="email"
                name="email"
                placeholder="Enter your E - Mail"
                value={formData.email}
                onChange={handleChange}
              />

            </div>

            {errors.email && (
              <p className="error">{errors.email}</p>
            )}

          </div>

          {/* Password */}
          <div className="input-group">

            <div className={`input-box ${errors.password ? "input-error" : ""}`}>

              <span className="icon">🔒</span>

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />

              <button
                type="button"
                className="eye"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "◉" : "◌"}
              </button>

            </div>

            {errors.password && (
              <p className="error">{errors.password}</p>
            )}

          </div>

          {/* Confirm Password */}
          <div className="input-group">

            <div className={`input-box ${errors.confirmPassword ? "input-error" : ""}`}>

              <span className="icon">🔒</span>

              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />

              <button
                type="button"
                className="eye"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? "◉" : "◌"}
              </button>

            </div>

            {errors.confirmPassword && (
              <p className="error">{errors.confirmPassword}</p>
            )}

          </div>

          {/* Terms */}
          <div className="terms">

            <label>

              <input
                type="checkbox"
                name="agree"
                checked={formData.agree}
                onChange={handleChange}
              />

              <span>
                Agree with{" "}
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                >
                  Terms & Conditions
                </a>
              </span>

            </label>

            {errors.agree && (
              <p className="error">{errors.agree}</p>
            )}

          </div>

          {/* Submit */}
          <button type="submit" className="signup-btn">
            Sign up
          </button>

          {/* Login */}
          <p className="login-text">
            Already have an account?{" "}

            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                navigate("/login");
              }}
            >
              Sign In
            </a>

          </p>

        </form>

      </div>

    </div>
  );
}

export default SignUp;
