// AuthContext.jsx

import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Create the AuthContext to provide state and methods globally
const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    user: null,
    token: localStorage.getItem('token') || '', // Check for token in localStorage
  });

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  // Set token in axios headers on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`; // Set the Authorization header globally
    }
  }, []);  // Only run this once when the component mounts

  // Persist theme in localStorage when the theme changes
  useEffect(() => {
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Login function - Handles user authentication
 const login = async (email, password) => {
  try {
    const res = await axios.post("http://localhost:5000/api/users/login", {
      email,
      password,
    });

    // Log the full response to check its structure
    console.log("Login response:", res);

    const { token, _id, name, email: userEmail, favorites } = res.data;

    // Check if the response contains the necessary fields
    if (token && _id && name && userEmail) {
      const user = { _id, name, email: userEmail, favorites };

      setAuth({ user, token });
      localStorage.setItem("token", token);
      localStorage.setItem("userEmail", userEmail);  // Store email in localStorage

      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      return { success: true, user, token };
    } else {
      console.error("Invalid token or user data");
      throw new Error("Invalid token or user data");
    }
  } catch (err) {
    console.error("Login error:", err);  // Log the error for debugging

    const message = err.response?.data?.message || "Login failed, please try again.";
    return { success: false, message };
  }
};


  // Register function - Handles user registration
  const register = async (name, email, password) => {
    try {
      const res = await axios.post('http://localhost:5000/api/users/register', {
        name,
        email,
        password,
      });

      return res.data;  // Return the registration response
    } catch (err) {
      console.error('Registration error:', err); // Log the error for debugging

      return {
        data: {
          message: err.response?.data?.message || 'Registration failed, please try again.',
        },
      };
    }
  };

  // Logout function - Clears the user data and token
  const logout = () => {
    setAuth({ user: null, token: '' });
    localStorage.removeItem('token');  // Remove the token from localStorage
    delete axios.defaults.headers.common['Authorization'];  // Delete token from axios headers
  };

  // Theme toggle function (light/dark mode)
  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <AuthContext.Provider
      value={{
        auth,
        login,
        register,
        logout,
        setAuth,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
