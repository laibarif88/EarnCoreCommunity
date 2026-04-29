import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
// import { Helmet } from 'react-helmet';
import "./Signup.css";
import logo from "../../assets/bpblogo.png";
import { Helmet } from "react-helmet-async";
const Signup = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    username: "",
    password: "",
    terms: false,
    profilePicture: null, // State for storing the profile picture file
  });

  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState("");
  const [userID, setUserID] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === "file") {
      const file = files[0];

      // Validate file type (PNG, JPG, or JPEG) and size (no more than 5MB)
      if (file) {
        const validTypes = ["image/png", "image/jpeg", "image/jpg"];
        if (!validTypes.includes(file.type)) {
          setError(
            "Invalid file type. Please upload a PNG, JPG, or JPEG image."
          );
          return;
        }
        if (file.size > 3 * 1024 * 1024) {
          setError("Profile picture size exceeds 3MB.");
          return;
        }
        setFormData({
          ...formData,
          [name]: file, // Store the valid file
        });
        setError(""); // Clear error message if file is valid
      }
    } else {
      setFormData({
        ...formData,
        [name]: type === "checkbox" ? checked : value,
      });
      setError(""); // Clear any previous error messages
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.terms) {
      alert("Please agree to the terms of service.");
      return;
    }

    // Form data preparation
    const formDataToSend = new FormData();
    formDataToSend.append("full_name", formData.fullName);
    formDataToSend.append("email", formData.email);
    formDataToSend.append("username", formData.username);
    formDataToSend.append("password", formData.password);
    if (formData.profilePicture) {
      formDataToSend.append("profile_picture", formData.profilePicture); // Append profile picture if present
    }

    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/accounts/signup/`,
        {
          method: "POST",
          body: formDataToSend,
        }
      );

      const data = await response.json();
      if (response.ok) {
        setFormData({
          fullName: "",
          email: "",
          username: "",
          password: "",
          terms: false,
          profilePicture: null,
        });
        navigate("/");
      } else {
        alert(data.error || "Signup failed.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred. Please try again.");
    }
  };

  const handleBack = () => {
    navigate(-1); // Goes back to the previous page
  };

  return (
    <>
      <Helmet>
        <title>Join EARN CORE COMMUNITY | Sign Up</title>
        <meta
          name="description"
          content="Create your EARN CORE account to join community of entrepreneurs, startup founders, and innovators. Upload your profile and get started!"
        />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://earncorecommunity.com/signup" />
      </Helmet>
      <div className="signup-container">
        <button className="back-btn" onClick={handleBack}>
          {" "}
          ← Back
        </button>
        <div className="signup-form">
          <img src={logo} alt="AIVILLE Logo" className="signup-logo" />
          <h2>Join ECC</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              className="input-field"
              value={formData.fullName}
              onChange={handleChange}
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              className="input-field"
              value={formData.email}
              onChange={handleChange}
            />
            <input
              type="text"
              name="username"
              placeholder="Username"
              className="input-field"
              value={formData.username}
              onChange={handleChange}
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              className="input-field"
              value={formData.password}
              onChange={handleChange}
            />
            {/* Profile Picture Upload Field */}
            <input
              type="file"
              name="profilePicture"
              accept="image/png, image/jpeg, image/jpg" // Restrict to PNG, JPG, JPEG
              className="input-field"
              onChange={handleChange}
            />
            <p className="file-upload-guidelines">
              Upload your profile picture (Max: 3MB, PNG/JPG)
            </p>
            {error && <div className="error-message">{error}</div>}{" "}
            {/* Display error message if any */}
            <div className="terms">
              <input
                type="checkbox"
                id="terms"
                name="terms"
                checked={formData.terms}
                onChange={handleChange}
              />
              <label htmlFor="terms">
                I agree to the <a href="/terms">terms of service</a> and have
                read the <a href="/privacy">privacy policy</a>
              </label>
            </div>
            <button type="submit" className="signup-btn">
              Sign up
            </button>
          </form>
          <p className="signin-link">
            Already have an account? <a href="/login">Sign in</a>
          </p>
        </div>
      </div>
    </>
  );
};

export default Signup;
