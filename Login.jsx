import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../context/AuthContext.jsx";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, setAuth } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const result = await login(email, password);
      console.log("Login result:", result); // Debugging line to inspect result

      if (!result.success) {
        toast.error(result.message || "❌ Login failed");
      } else {
        const { user, token } = result;

        // Store necessary data in localStorage
        localStorage.setItem("token", token);
        localStorage.setItem("userEmail", user.email);

        const profile = {
          name: user.name || "User",
          email: user.email,
          joined: new Date().toISOString(),
        };

        // Store profile in localStorage
        localStorage.setItem(`user_${user.email}`, JSON.stringify(profile));

        // Update auth context with the user and token
        setAuth({ user, token });

        // Show success toast and redirect
        toast.success("Login successful!!", {
          autoClose: 1000,
          onClose: () => navigate("/home"), // Redirect to home after success
        });
      }
    } catch (err) {
      // Show error toast if something went wrong
      toast.error("Something went wrong. Please try again.");
      console.error("Login error:", err);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{ backgroundColor: "#121212" }}
    >
      <ToastContainer position="top-right" theme="dark" limit={1} />

      <div
        className="card shadow p-4 text-light"
        style={{
          backgroundColor: "#1e1e1e",
          width: "100%",
          maxWidth: "400px",
        }}
      >
        <h2 className="mb-4 text-center">Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="Email*"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Password*"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary px-4 mx-auto d-block">
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
