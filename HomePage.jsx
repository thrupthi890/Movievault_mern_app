import React, { useState, useEffect } from "react";
import axios from "axios";
import "../index.css";
import { toast, Bounce, ToastContainer } from "react-toastify";
import MovieCard from './MovieCard';

const genreMap = {
  Action: 28,
  Thriller: 53,
  "Sci-Fi": 878,
  Horror: 27,
};

const genreColors = {
  Action: "btn-danger",
  Thriller: "btn-warning",
  "Sci-Fi": "btn-info",
  Horror: "btn-success",
};

// Keywords related to adult content (romantic, sexual, explicit, 18+)
const inappropriateKeywords = [
  "vulgar", "nude", "adult", "18+", "erotic", "explicit", "fetish", "romance", "seduction", "love", "adult content"
];

const inappropriateTitles = [
  "Jokōsei torio: seikan shiken",  // Add other specific titles you want to explicitly exclude
];

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [movies, setMovies] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [openTrailerId, setOpenTrailerId] = useState(null);
  const [visibleCount, setVisibleCount] = useState(50);
  const [favorites, setFavorites] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [trendingMovies, setTrendingMovies] = useState([]); // Trending movies state

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const pages = Array.from({ length: 5 }, (_, i) => i + 1);
        const resps = await Promise.all(
          pages.map((p) =>
            axios.get(`${import.meta.env.VITE_TMDB_API}/movie/popular`, {
              params: { language: "en-US", page: p, include_adult: false },
              headers: {
                Authorization: `Bearer ${import.meta.env.VITE_TMDB_KEY}`,
              },
            })
          )
        );

        let all = [];
        for (const r of resps) {
          const enriched = await Promise.all(
            r.data.results.map(async (m) => {
              // Exclude movies with inappropriate titles or overviews
              if (isInappropriate(m.title) || isInappropriate(m.overview) || inappropriateTitles.includes(m.title)) {
                return null; // Exclude the movie
              }

              try {
                const vr = await axios.get(
                  `${import.meta.env.VITE_TMDB_API}/movie/${m.id}/videos`,
                  {
                    params: { language: "en-US" },
                    headers: {
                      Authorization: `Bearer ${import.meta.env.VITE_TMDB_KEY}`,
                    },
                  }
                );
                const tr = vr.data.results.find(
                  (x) => x.type === "Trailer" && x.site === "YouTube"
                );
                return { ...m, trailerKey: tr?.key || null };
              } catch {
                return m;
              }
            })
          );
          all = all.concat(enriched.filter(Boolean)); // Remove null values (inappropriate movies)
        }

        const map = new Map();
        all.forEach((m) => map.set(m.id, m));
        const uniq = Array.from(map.values());

        const clean = uniq.filter(
          (m) => !m.adult && m.poster_path && m.overview
        );
        setMovies(clean);
        setFiltered(clean);
      } catch (e) {
        console.error("TMDB fetch error:", e);
      }
    };

    fetchAll();

    const stored = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(stored);
  }, []);

  useEffect(() => {
    const gid = genreMap[genre];
    const filteredData = movies.filter(
      (m) =>
        m.title.toLowerCase().includes(search.toLowerCase()) &&
        (genre ? m.genre_ids?.includes(gid) : true)
    );
    setFiltered(filteredData);
  }, [search, genre, movies]);

  // Function to check if a title or overview contains inappropriate content
  const isInappropriate = (text) => {
    if (!text) return false;
    return inappropriateKeywords.some((keyword) => text.toLowerCase().includes(keyword));
  };

  // Fetch trending movies and trigger notifications
  useEffect(() => {
    const fetchTrendingMovies = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_TMDB_API}/trending/movie/day`, {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_TMDB_KEY}`,
          },
        });

        const trendingFiltered = response.data.results.filter(
          (m) => !m.adult && !isInappropriate(m.title) && !isInappropriate(m.overview) && !inappropriateTitles.includes(m.title)
        );

        setTrendingMovies(trendingFiltered);

        // Trigger notifications for each trending movie
        trendingFiltered.forEach(triggerNotification);
      } catch (error) {
        console.error("Error fetching trending movies:", error);
      }
    };

    fetchTrendingMovies();
  }, []);

  // Function to trigger notifications for trending movies
  const triggerNotification = (movie) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(`Trending Now: ${movie.title}`, {
        body: `${movie.title} is trending! Check it out now.`,
        icon: `https://image.tmdb.org/t/p/w500/${movie.poster_path}`,
        tag: `movie-${movie.id}`,
      });
    }
  };

  const handleShowMore = () => setVisibleCount((prev) => prev + 50);

  const handleAdd = (m) => {
    const exists = favorites.find((fav) => fav.id === m.id);
    if (exists) {
      toast.info("Already in favorites!!", {
        position: "top-right",
        autoClose: 2000,
        transition: Bounce,
        theme: "dark",
        type: "success",
      });
      return;
    }

    const newFav = {
      id: m.id,
      title: m.title,
      poster_path: m.poster_path,
      overview: m.overview,
      vote_average: m.vote_average,
    };

    const updated = [...favorites, newFav];
    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));

    toast.success("Added to favorites ❤️", {
      position: "top-right",
      autoClose: 2000,
      transition: Bounce,
      theme: "dark",
      type: "success",
    });
  };

  return (
    <div className="homepage-container">
      {/* Trending Movies Section */}
      <div className="trending-now-container mb-4">
        <h3 className="text-center mb-4">Trending Now 🎬</h3>
        <div className="row justify-content-center">
          {trendingMovies.slice(0, 5).map((movie) => (
            <div key={movie.id} className="col-md-2 mb-4">
              <div className="card shadow-sm h-100 bg-dark text-light border border-secondary">
                <img
                  src={`https://image.tmdb.org/t/p/w500/${movie.poster_path}`}
                  alt={movie.title}
                  className="card-img-top"
                  style={{ height: "300px", objectFit: "cover" }}
                />
                <div className="card-body">
                  <h5 className="card-title">{movie.title}</h5>
                  <p>⭐ {movie.vote_average}/10</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Movies Section */}
      <h2 className="text-center mb-5">🎬 Popular Movies 🎬</h2>

      {/* Search Bar and Genre Buttons under Popular Movies Heading */}
      <div className="d-flex justify-content-between align-items-center flex-wrap mb-4 px-3">
        {/* Search bar moved to the left */}
        <div style={{ maxWidth: "80%", textAlign: "left" }}>
          <input
            type="text"
            className="form-control"
            style={{
              backgroundColor: "#ffadd5",
              border: "2px solid #ff1493",
              color: "#8b0054",
            }}
            placeholder="Search by movie title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Genre Buttons on the right */}
        <div className="d-flex flex-wrap justify-content-end mt-2 mt-md-0" style={{ gap: "8px" }}>
          {Object.keys(genreMap).map((g) => (
            <button
              key={g}
              className={`btn btn-sm rounded shadow-sm fw-semibold ${genreColors[g]} ${genre === g ? "active" : ""}`}
              onClick={() => setGenre((prev) => (prev === g ? "" : g))}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Movie Cards */}
      <div className={`row mt-4 ${selectedMovie ? "blur-background" : ""}`}>
        {filtered.slice(0, visibleCount).map((m) => (
          <div
            key={m.id}
            className="col-md-4 mb-4 movie-card"
            onClick={() => setSelectedMovie(m)}
          >
            <div className="card shadow-sm h-100 bg-dark text-light border border-secondary">
              <img
                src={`https://image.tmdb.org/t/p/w500/${m.poster_path}`}
                alt={m.title}
                className="card-img-top"
                style={{ height: "400px", objectFit: "cover" }}
              />
              <div className="card-body">
                <h5 className="card-title">{m.title}</h5>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span>⭐ {m.vote_average}/10</span>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAdd(m);
                    }}
                  >
                    ❤️ Add to Favorites
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Trailer Popup */}
      {selectedMovie && (
        <div className="popup-overlay" onClick={() => setSelectedMovie(null)}>
          <div className="popup-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-btn"
              onClick={() => {
                setSelectedMovie(null);
                setOpenTrailerId(null);
              }}
            >
              ❌
            </button>
            <img
              src={`https://image.tmdb.org/t/p/w500/${selectedMovie.poster_path}`}
              alt={selectedMovie.title}
              className="popup-img"
            />
            <div className="popup-content">
              <h3>{selectedMovie.title}</h3>
              <p className="popup-description">{selectedMovie.overview}</p>
              <p>⭐ Rating: {selectedMovie.vote_average}/10</p>

              {selectedMovie.trailerKey ? (
                <>
                  <button
                    className="btn btn-primary mt-3"
                    onClick={() =>
                      setOpenTrailerId((prev) =>
                        prev === selectedMovie.id ? null : selectedMovie.id
                      )
                    }
                  >
                    {openTrailerId === selectedMovie.id
                      ? "Hide Trailer"
                      : "Watch Trailer 🎬"}
                  </button>
                  {openTrailerId === selectedMovie.id && (
                    <div className="ratio ratio-16x9 mt-3">
                      <iframe
                        src={`https://www.youtube.com/embed/${selectedMovie.trailerKey}`}
                        title="Movie Trailer"
                        allowFullScreen
                      />
                    </div>
                  )}
                </>
              ) : (
                <p className="text-muted mt-3">No trailer available</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Show More Button */}
      {filtered.length > visibleCount && (
        <div className="text-center mt-4 mb-5">
          <button className="btn btn-info" onClick={handleShowMore}>
            Show More 🎮
          </button>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
}
