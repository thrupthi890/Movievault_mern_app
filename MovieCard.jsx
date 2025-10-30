import React from 'react';
import { toast } from 'react-toastify';

const MovieCard = ({ movie }) => {

  console.log("Movie Overview:", movie.overview);

  const handleAddFavorite = () => {
    const favKey = "favorites"; 

    const existing = JSON.parse(localStorage.getItem(favKey)) || [];

    const payload = {
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      overview: movie.overview,
      vote_average: movie.vote_average || 0,
    };

    const alreadyExists = existing.some(fav => fav.id === payload.id);
    if (alreadyExists) {
      toast.info("Already in favorites ❤️");
      return;
    }

    const updated = [...existing, payload];
    localStorage.setItem(favKey, JSON.stringify(updated));

    window.dispatchEvent(new Event("storage"));

    toast.success("✅ Added to favorites");
  };

  return (
    <div className="col-md-3 mb-4">
      <div className="card h-100">
        <img
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          className="card-img-top"
          alt={movie.title}
        />
        <div className="card-body">
          <h5 className="card-title">{movie.title}</h5>
          <p className="card-text">{movie.overview?.slice(0, 100)}...</p>
          <div className="mb-2">
            <AISummaryWithVoice overview={movie.overview} />
          </div>

          <button className="btn btn-primary" onClick={handleAddFavorite}>
            ❤️ Add to Favorites
          </button>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
