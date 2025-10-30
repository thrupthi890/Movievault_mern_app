// src/App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';  
import HomePage from './components/HomePage'; 
import FavoritesPage from './pages/Favorites';  
import ProfilePage from './pages/Profile'; 
import Login from './pages/Login';  
import ErrorBoundary from './components/ErrorBoundary';  
import Register from './pages/Register';  
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function App() {
  return (
    <>
      <Navbar /> 
      <ToastContainer position="top-right" autoClose={2000} /> 
      
      <Routes>
     
        <Route path="/" element={<HomePage />} />  
        <Route path="/home" element={<HomePage />} />  
        <Route path="/favorites" element={<FavoritesPage />} /> 
        <Route path="/profile" element={<ProfilePage />} />  
        
       
        <Route
          path="/login"
          element={
            <ErrorBoundary>  
              <Login />
            </ErrorBoundary>
          }
        />
        <Route path="/register" element={<Register />} />  
        
       
      </Routes>
    </>
  );
}
