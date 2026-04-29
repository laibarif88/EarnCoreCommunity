import React, { useState } from "react";
import "./Login.css";
import logo from "../../assets/bpblogo.png";
import { useNavigate } from "react-router-dom";
// import { Helmet } from 'react-helmet';
import { Helmet } from "react-helmet-async";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); // Prevents page refresh when submitting form

    // Email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/accounts/login/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        const { role, id, full_name, email,username,userpic,status } = data;
        localStorage.setItem("userRole", role);
        localStorage.setItem("userID", id);
        localStorage.setItem("full_name", full_name);
        localStorage.setItem("email", email);
        localStorage.setItem("userpic", userpic);
        localStorage.setItem("username", username);
        localStorage.setItem('userStatus', status); 

        // Redirect based on role
        window.location.href = "/";
      } else {
        setError(data.error || "Something went wrong. Please try again.");
      }
    } catch (error) {
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1); // Goes back to the previous page
  };

  return (
    <>
      <Helmet>
        <title>EARN CORE COMMUNITY | Log In</title>
        <meta
          name="description"
          content="Log back into your account - Your go-to community forum for entrepreneurship, startups, and small business. Connect and grow with founderss."
        />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://earncorecommunity.com/login" />
      </Helmet>
      <div className="login-container">
        <button className="back-btn" onClick={handleBack}>
          {" "}
          ← Back
        </button>
        <div className="login-form">
          <img src={logo} alt="AIVILLE Logo" className="login-logo" />
          <h2>Log in to your account</h2>
          {error && <p className="error-message">{error}</p>}

          {/* Form to handle Enter key submission */}
          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Sign in"}
            </button>
          </form>

          <p className="signup-link">
            Don’t have an account? <a href="/signup">Sign up</a>
          </p>
          <p className="forgot-password">
            <a href="/forgot-password">Forgot your password?</a>
          </p>
        </div>
      </div>
    </>
  );
};

export default Login;
