import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify'; 
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from "../context/AuthContext"; 

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const result = await register(name, email, password);

      if (
        result?.data?.message === "User already exists" ||
        result?.data?.message === "Registration failed"
      ) {
        toast.error(`❌ ${result.data.message}`);
      } else {
        toast.success(" Registration successful!!", {
          autoClose: 1500,
          onClose: () => navigate("/login"),
        });

        const joined = new Date().toISOString();
        const userProfile = { name, email, joined };
        localStorage.setItem(`user_${email}`, JSON.stringify(userProfile));

        // ❌ Removed: Don't set currentUserEmail on register
        // localStorage.setItem("currentUserEmail", email);
      }
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{ backgroundColor: "#121212" }}
    >
      <ToastContainer position="top-right" theme="dark" limit={1} /> {/* ✅ ToastContainer added */}

      <div
        className="card shadow p-4 text-light"
        style={{
          backgroundColor: "#1e1e1e",
          width: "100%",
          maxWidth: "400px",
        }}
      >
        <h2 className="mb-4 text-center">Register</h2>
        <form onSubmit={handleRegister}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Name*"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Email*"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Password*"
            />
          </div>

          <button type="submit" className="btn btn-primary px-4 mx-auto d-block">
            Register
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
