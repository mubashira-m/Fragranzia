import { useState } from "react";
import "./Login.css";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
const API_URL = import.meta.env.VITE_API_URL;
function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    // Check empty fields
    if (!email || !password) {
      Swal.fire({
        title: "Missing Details!",
        text: "Please enter your email and password.",
        icon: "warning",
        confirmButtonColor: "#00465a",
      });
      return;
    }

    try {
      // Send login details to backend
      const res = await axios.post(`${API_URL}/auth/login`, {
        email: email,
        password: password,
      });

      // Save login details
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userId", res.data.user._id);
      localStorage.setItem("role", res.data.user.role);

      // Success alert
      await Swal.fire({
        title: "Login Successful!",
        text: "Welcome back to Fragranzia.",
        icon: "success",
        confirmButtonColor: "#00465a",
        timer: 1500,
        showConfirmButton: false,
      });

      // Navigate based on role
      if (res.data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Login error:", error);

      Swal.fire({
        title: "Login Failed!",
        text:
          error.response?.data?.message ||
          "Invalid email or password. Please try again.",
        icon: "error",
        confirmButtonColor: "#00465a",
        confirmButtonText: "Try Again",
      });
    }
  };

  return (
    <div className="login-page">
      {/* LEFT SECTION */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h1>Welcome Back</h1>
          <p>
            Glad to see you again! Access your
            <br />
            account to explore more
          </p>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="login-section">
        <div className="login-container">
          {/* SOCIAL BUTTONS */}
          <div className="social-buttons">
            <button type="button" className="social-btn">
              <span className="google-icon">G</span>
              Google
            </button>

            <button type="button" className="social-btn">
              <span className="facebook-icon">f</span>
              Facebook
            </button>
          </div>

          {/* DIVIDER */}
          <div className="divider">
            <span></span>
            <p>Or sign in with email</p>
            <span></span>
          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin}>
            <div className="input-box">
              <span className="input-icon">◉</span>

              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-box">
              <span className="input-icon">♙</span>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <span
                className="eye-icon"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "◉" : "◌"}
              </span>
            </div>

            <div className="forgot">
              <a href="#">Forgot Password?</a>
            </div>

            <button className="login-btn" type="submit">
              Log In
            </button>
          </form>

          {/* SIGN UP */}
          <p className="signup-text">
            Don't have an account? <Link to="/register">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
