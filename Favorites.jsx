import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);

  const loadFavorites = () => {
    const data = localStorage.getItem("favorites"); 
    setFavorites(data ? JSON.parse(data) : []);
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const handleRemove = (id) => {
    const updated = favorites.filter((m) => m.id !== id);
    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated)); 
    toast.success("Removed from favorites 💔");
  };

  return (
    <div
      style={{
        backgroundColor: "#121212",
        minHeight: "100vh",
        paddingTop: "30px",
      }}
    >
      <div className="container">
        <ToastContainer position="top-right" autoClose={1500} theme="dark" />
        <h2 className="text-white mb-4 text-start">❤️ Your Favorites</h2>

        {favorites.length === 0 ? (
          <p className="text-light">No favorites yet.</p>
        ) : (
          <div className="row">
            {favorites.map((movie) => (
              <div key={movie.id} className="col-md-3 mb-4">
                <div className="card bg-dark text-light border border-secondary">
                  {/* Ensure the image URL is correctly built */}
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    className="card-img-top"
                    style={{ height: "auto", objectFit: "cover" }}
                  />
                  <div className="card-body">
                    <h5 className="card-title">{movie.title}</h5>
                    <p className="card-text">
                      {movie.overview?.slice(0, 80)}...
                    </p>
                    <button
                      className="btn btn-danger btn-sm mt-2"
                      onClick={() => handleRemove(movie.id)}
                    >
                      Remove from Favorites
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
