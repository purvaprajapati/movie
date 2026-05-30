import { useState, useEffect, useRef } from 'react';
import { MOCK_GENRES, MOCK_MOVIES } from './mockData';
import './App.css';

function App() {
  // TMDB Connection states
  const [apiToken, setApiToken] = useState(() => localStorage.getItem('tmdb_api_token') || '');
  const [liveMode, setLiveMode] = useState(false);
  const [showApiPanel, setShowApiPanel] = useState(false);
  const [apiInput, setApiInput] = useState(apiToken);

  // Movie collections states
  const [movies, setMovies] = useState([]);
  const [carouselMovies, setCarouselMovies] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filtering states
  const [currentGenre, setCurrentGenre] = useState(0); // 0 means "All"
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Movie / Reviews States
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedMovieCast, setSelectedMovieCast] = useState([]);
  const [selectedMovieReviews, setSelectedMovieReviews] = useState([]);
  
  // Custom reviews stored in localStorage
  const [localReviews, setLocalReviews] = useState(() => {
    const saved = localStorage.getItem('local_movie_reviews');
    return saved ? JSON.parse(saved) : {};
  });

  // Review Form state
  const [reviewerName, setReviewerName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [userRating, setUserRating] = useState(10);

  // Carousel Index state
  const [carouselIndex, setCarouselIndex] = useState(0);
  const carouselTimerRef = useRef(null);

  // Prepend URL helper for TMDB Images
  const getImageUrl = (path, size = 'w500') => {
    if (!path) return 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&q=80&w=500';
    if (path.startsWith('http')) return path;
    return `https://image.tmdb.org/t/p/${size}${path}`;
  };

  // Helper to fetch from TMDB
  const fetchFromTmdb = async (endpoint, params = {}) => {
    if (!apiToken) return null;
    let url = `https://api.themoviedb.org/3${endpoint}`;
    let headers = {
      'Content-Type': 'application/json',
    };

    const isBearer = apiToken.length > 50; // standard bearer token
    if (isBearer) {
      headers['Authorization'] = `Bearer ${apiToken}`;
    } else {
      params['api_key'] = apiToken;
    }

    const queryParams = new URLSearchParams(params).toString();
    if (queryParams) {
      url += (url.includes('?') ? '&' : '?') + queryParams;
    }

    const response = await fetch(url, { headers });
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return await response.json();
  };

  // Initialize and validate TMDB token or fallback to Demo Mode
  useEffect(() => {
    const initApp = async () => {
      if (!apiToken) {
        setLiveMode(false);
        setMovies(MOCK_MOVIES);
        setCarouselMovies(MOCK_MOVIES.slice(0, 3));
        return;
      }

      setLoading(true);
      try {
        // Test connectivity with TMDB using the /trending endpoint
        const trendingData = await fetchFromTmdb('/trending/movie/week');
        if (trendingData && trendingData.results) {
          setLiveMode(true);
          setCarouselMovies(trendingData.results.slice(0, 5));
          
          // Load popular as initial category
          const popularData = await fetchFromTmdb('/movie/popular');
          setMovies(popularData ? popularData.results : []);
        } else {
          throw new Error("Invalid response format");
        }
      } catch (err) {
        console.error("TMDB API validation failed. Falling back to Demo Mode:", err);
        setLiveMode(false);
        // Clean up token if it was invalid to prevent looping failures
        setMovies(MOCK_MOVIES);
        setCarouselMovies(MOCK_MOVIES.slice(0, 3));
      } finally {
        setLoading(false);
      }
    };

    initApp();
  }, [apiToken]);

  // Handle live query/genre filtering & searches
  useEffect(() => {
    const filterAndSearch = async () => {
      // Offline/Demo Mode implementation
      if (!liveMode) {
        let filtered = MOCK_MOVIES;

        if (currentGenre !== 0) {
          filtered = filtered.filter(m => m.genre_ids.includes(currentGenre));
        }

        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(m => 
            m.title.toLowerCase().includes(query) || 
            (m.tagline && m.tagline.toLowerCase().includes(query)) ||
            m.overview.toLowerCase().includes(query)
          );
        }

        setMovies(filtered);
        return;
      }

      // Live TMDB Mode implementation
      setLoading(true);
      try {
        if (searchQuery.trim()) {
          // If searching, execute query
          const searchData = await fetchFromTmdb('/search/movie', { query: searchQuery });
          setMovies(searchData ? searchData.results : []);
        } else if (currentGenre !== 0) {
          // Discover by genre
          const discoverData = await fetchFromTmdb('/discover/movie', { with_genres: currentGenre });
          setMovies(discoverData ? discoverData.results : []);
        } else {
          // Default popular movies
          const popularData = await fetchFromTmdb('/movie/popular');
          setMovies(popularData ? popularData.results : []);
        }
      } catch (err) {
        console.error("Failed to load live TMDB filtered data:", err);
      } finally {
        setLoading(false);
      }
    };

    // Debounce live searching to minimize network flooding
    const delayTimer = setTimeout(() => {
      filterAndSearch();
    }, 400);

    return () => clearTimeout(delayTimer);
  }, [currentGenre, searchQuery, liveMode, apiToken]);

  // Carousel Auto-playing Effect
  useEffect(() => {
    if (carouselMovies.length === 0) return;

    const startTimer = () => {
      carouselTimerRef.current = setInterval(() => {
        setCarouselIndex((prevIndex) => (prevIndex + 1) % carouselMovies.length);
      }, 6000);
    };

    startTimer();

    return () => {
      if (carouselTimerRef.current) clearInterval(carouselTimerRef.current);
    };
  }, [carouselMovies]);

  // Reset Carousel timer on manual selection
  const handleCarouselManual = (newIndex) => {
    if (carouselTimerRef.current) clearInterval(carouselTimerRef.current);
    
    // Set index with bounds protection
    const length = carouselMovies.length;
    const boundedIndex = (newIndex + length) % length;
    setCarouselIndex(boundedIndex);

    // Restart automatic cycling
    carouselTimerRef.current = setInterval(() => {
      setCarouselIndex((prevIndex) => (prevIndex + 1) % length);
    }, 6000);
  };

  // Click on a movie card -> load reviews and details
  const handleMovieClick = async (movie) => {
    setLoading(true);
    
    // Local / Offline mode loading
    if (!liveMode) {
      // Find matching mock details
      const mockFull = MOCK_MOVIES.find(m => m.id === movie.id) || movie;
      setSelectedMovie(mockFull);
      setSelectedMovieCast(mockFull.cast || []);
      
      // Merge pre-populated reviews + user custom reviews from localStorage
      const baseReviews = mockFull.reviews || [];
      const userAdded = localReviews[movie.id] || [];
      setSelectedMovieReviews([...userAdded, ...baseReviews]);
      setLoading(false);
      return;
    }

    // Live TMDB API mode details loading
    try {
      const details = await fetchFromTmdb(`/movie/${movie.id}`);
      const credits = await fetchFromTmdb(`/movie/${movie.id}/credits`);
      const tmdbReviewsResponse = await fetchFromTmdb(`/movie/${movie.id}/reviews`);

      setSelectedMovie(details || movie);
      setSelectedMovieCast(credits ? credits.cast.slice(0, 5) : []);

      // Format live TMDB reviews to fit our uniform layout
      const liveReviews = tmdbReviewsResponse ? tmdbReviewsResponse.results.map(r => ({
        id: r.id,
        author: r.author,
        rating: r.author_details?.rating || 8, // fallback rating
        content: r.content,
        created_at: r.created_at
      })) : [];

      const userAdded = localReviews[movie.id] || [];
      setSelectedMovieReviews([...userAdded, ...liveReviews]);
    } catch (err) {
      console.error("Failed to load details from live TMDB:", err);
      // Fallback
      setSelectedMovie(movie);
      setSelectedMovieCast([]);
      setSelectedMovieReviews(localReviews[movie.id] || []);
    } finally {
      setLoading(false);
    }
  };

  // Submit custom review
  const handleAddReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewText.trim()) return;

    const newReview = {
      id: `user-${Date.now()}`,
      author: reviewerName.trim(),
      rating: userRating,
      content: reviewText.trim(),
      created_at: new Date().toISOString()
    };

    // Update local storage object
    const movieReviews = localReviews[selectedMovie.id] || [];
    const updatedMovieReviews = [newReview, ...movieReviews];
    const newLocalReviews = {
      ...localReviews,
      [selectedMovie.id]: updatedMovieReviews
    };

    setLocalReviews(newLocalReviews);
    localStorage.setItem('local_movie_reviews', JSON.stringify(newLocalReviews));

    // Update active modal display list immediately
    setSelectedMovieReviews(prev => [newReview, ...prev]);

    // Reset fields
    setReviewerName('');
    setReviewText('');
    setUserRating(10);
  };

  // Save live API key
  const handleSaveApiToken = (e) => {
    e.preventDefault();
    const token = apiInput.trim();
    localStorage.setItem('tmdb_api_token', token);
    setApiToken(token);
    setShowApiPanel(false);
  };

  // Disconnect / Clear live API key
  const handleResetApiToken = () => {
    localStorage.removeItem('tmdb_api_token');
    setApiToken('');
    setApiInput('');
    setLiveMode(false);
    setShowApiPanel(false);
  };

  return (
    <div className="app-container">
      {/* Navigation Header */}
      <header className="app-header">
        <div className="logo-section">
          {/* Movie Reel SVG icon */}
          <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M7 3v18M17 3v18M3 7.5h4M3 12h18M3 16.5h4M17 7.5h4M17 16.5h4" />
          </svg>
          <span className="logo-title">CineCritique</span>
        </div>

        <div className="search-section">
          <div className="search-bar-container">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input 
              type="text" 
              placeholder="Search movie titles, genres, overviews..." 
              className="search-input" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-button" onClick={() => setSearchQuery('')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <button 
          className={`api-settings-button ${liveMode ? 'active' : ''}`}
          onClick={() => setShowApiPanel(!showApiPanel)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          {liveMode ? 'Live API Connected' : 'TMDB Settings'}
        </button>
      </header>

      {/* TMDB API Settings Drawer Panel */}
      {showApiPanel && (
        <div className="api-config-panel">
          <div className="api-config-info">
            <strong>TMDB Integration:</strong> Paste your TMDB API Read Access Token (recommended JWT format) or your API Key (v3 auth). You can obtain one by registering at <a href="https://www.themoviedb.org/documentation/api" target="_blank" rel="noreferrer">themoviedb.org</a>. Leave empty to use offline Demo Mode.
          </div>
          <form className="api-input-group" onSubmit={handleSaveApiToken}>
            <input 
              type="password" 
              placeholder="Paste Token / Key here..." 
              className="api-input"
              value={apiInput}
              onChange={(e) => setApiInput(e.target.value)}
            />
            <button type="submit" className="api-submit-btn">Connect</button>
            {apiToken && (
              <button type="button" className="api-reset-btn" onClick={handleResetApiToken}>Disconnect</button>
            )}
          </form>
        </div>
      )}

      {/* Main Workspace Contents */}
      <main className="main-content">
        
        {/* Banner Carousel Section */}
        {carouselMovies.length > 0 && (
          <section className="hero-carousel">
            {carouselMovies.map((movie, idx) => (
              <div 
                key={`car-${movie.id}`} 
                className={`carousel-slide ${idx === carouselIndex ? 'active' : ''}`}
              >
                <div 
                  className="carousel-backdrop-container"
                  style={{ backgroundImage: `url(${getImageUrl(movie.backdrop_path, 'w1280')})` }}
                />
                <div className="carousel-overlay" />
                <div className="carousel-info">
                  <span className="trending-badge">Trending Showcase</span>
                  <h1 className="carousel-title">{movie.title}</h1>
                  
                  <div className="carousel-meta">
                    <span>{movie.release_date ? movie.release_date.substring(0, 4) : 'N/A'}</span>
                    <span>•</span>
                    <div className="rating-container">
                      <svg className="star-icon" viewBox="0 0 24 24">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                      <span>{(movie.vote_average || 0).toFixed(1)}</span>
                    </div>
                  </div>

                  <p className="carousel-overview">{movie.overview}</p>
                  
                  <button className="carousel-cta" onClick={() => handleMovieClick(movie)}>
                    <span>View Movie & Reviews</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}

            {/* Carousel navigation controls */}
            <button className="carousel-arrow prev" onClick={() => handleCarouselManual(carouselIndex - 1)}>
              <svg className="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button className="carousel-arrow next" onClick={() => handleCarouselManual(carouselIndex + 1)}>
              <svg className="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>

            {/* Dots navigation indicators */}
            <div className="carousel-dots">
              {carouselMovies.map((_, idx) => (
                <button 
                  key={`dot-${idx}`}
                  className={`carousel-dot ${idx === carouselIndex ? 'active' : ''}`}
                  onClick={() => handleCarouselManual(idx)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Categories Bar */}
        <section className="categories-container">
          <h2 className="section-title">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'Browse Catalog'}
          </h2>
          
          {!searchQuery && (
            <div className="genre-pills">
              <button 
                className={`genre-pill ${currentGenre === 0 ? 'active' : ''}`}
                onClick={() => setCurrentGenre(0)}
              >
                All Genres
              </button>
              {MOCK_GENRES.map((genre) => (
                <button 
                  key={genre.id}
                  className={`genre-pill ${currentGenre === genre.id ? 'active' : ''}`}
                  onClick={() => setCurrentGenre(genre.id)}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Movies Grid & States */}
        <section className="movies-grid-container">
          {loading && movies.length === 0 ? (
            <div className="loading-wrapper">
              <div className="spinner" />
              <p>Fetching movies from database...</p>
            </div>
          ) : movies.length > 0 ? (
            <div className="movies-grid">
              {movies.map((movie) => (
                <div 
                  key={`mov-${movie.id}`} 
                  className="movie-card"
                  onClick={() => handleMovieClick(movie)}
                >
                  <div className="card-poster-wrapper">
                    <img 
                      src={getImageUrl(movie.poster_path, 'w500')} 
                      alt={movie.title} 
                      className="card-poster"
                      loading="lazy"
                    />
                    <div className="card-rating-badge">
                      <svg className="star-icon" viewBox="0 0 24 24">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                      <span>{(movie.vote_average || 0).toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="card-details">
                    <h3 className="card-title">{movie.title}</h3>
                    <div className="card-info-row">
                      <span>{movie.release_date ? movie.release_date.substring(0, 4) : 'N/A'}</span>
                      {movie.original_language && (
                        <span style={{ textTransform: 'uppercase' }}>{movie.original_language}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-wrapper">
              <svg className="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 16.318A4.486 4.486 0 0 0 12.016 15a4.486 4.486 0 0 0-3.198 1.302m0 0A9 9 0 1 1 20.325 15m-1.383 1.302a9 9 0 0 1-13.882 0m13.882 0v-.001" />
              </svg>
              <h3>No movies found</h3>
              <p>Try searching another movie title, keying in genres, or adjusting active TMDB parameters.</p>
            </div>
          )}
        </section>

      </main>

      {/* Review & Details Modal Overlay */}
      {selectedMovie && (
        <div className="modal-overlay" onClick={() => setSelectedMovie(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setSelectedMovie(null)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            <div className="modal-body">
              {/* Cinematic Modal Banner */}
              <div 
                className="modal-header-banner"
                style={{ backgroundImage: `url(${getImageUrl(selectedMovie.backdrop_path, 'w1280')})` }}
              >
                <div className="modal-banner-overlay" />
                <div className="modal-header-content">
                  <div className="modal-poster-container">
                    <img 
                      src={getImageUrl(selectedMovie.poster_path, 'w500')} 
                      alt={selectedMovie.title} 
                      className="modal-poster"
                    />
                  </div>
                  <div className="modal-title-area">
                    <h2 className="modal-title">{selectedMovie.title}</h2>
                    {selectedMovie.tagline && <p className="modal-tagline">"{selectedMovie.tagline}"</p>}
                  </div>
                </div>
              </div>

              {/* Dual Columns Content Grid */}
              <div className="modal-content-grid">
                
                {/* Left details panel */}
                <div className="modal-left-column">
                  <div className="meta-stats-card">
                    <div className="stat-item">
                      <span className="stat-label">Rating</span>
                      <span className="stat-value rating">
                        <svg className="star-icon" viewBox="0 0 24 24">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        <strong>{(selectedMovie.vote_average || 0).toFixed(1)}</strong> / 10
                      </span>
                    </div>

                    {selectedMovie.release_date && (
                      <div className="stat-item">
                        <span className="stat-label">Release Date</span>
                        <span className="stat-value">{selectedMovie.release_date}</span>
                      </div>
                    )}

                    {selectedMovie.runtime > 0 && (
                      <div className="stat-item">
                        <span className="stat-label">Duration</span>
                        <span className="stat-value">{selectedMovie.runtime} mins</span>
                      </div>
                    )}
                  </div>

                  {/* Casting Panel */}
                  {selectedMovieCast.length > 0 && (
                    <div className="cast-section">
                      <h4 className="sub-section-title">Principal Cast</h4>
                      <div className="cast-list">
                        {selectedMovieCast.map((c, i) => (
                          <div className="cast-member" key={`cast-${i}`}>
                            <img 
                              className="cast-avatar"
                              src={getImageUrl(c.profile_path, 'w185')} 
                              alt={c.name}
                              onError={(e) => {
                                e.target.onerror = null; 
                                e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=80';
                              }}
                            />
                            <div className="cast-info">
                              <span className="cast-name">{c.name}</span>
                              <span className="cast-character">{c.character}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right reviews panel */}
                <div className="modal-right-column">
                  <div className="overview-block">
                    <h4 className="sub-section-title" style={{ marginBottom: '0.8rem' }}>Synopsis</h4>
                    <p className="overview-text">{selectedMovie.overview || "No synopsis available for this title."}</p>
                  </div>

                  {selectedMovie.genres && (
                    <div className="genre-chips">
                      {selectedMovie.genres.map((g, i) => (
                        <span className="genre-chip" key={`g-${i}`}>
                          {typeof g === 'object' ? g.name : g}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Reviews Segment */}
                  <div className="reviews-block">
                    <div className="reviews-header">
                      <h4 className="sub-section-title" style={{ border: 'none', padding: 0 }}>
                        User Reviews ({selectedMovieReviews.length})
                      </h4>
                    </div>

                    {/* Write Review Form */}
                    <form className="review-form-card" onSubmit={handleAddReviewSubmit}>
                      <h5 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Write a Review</h5>
                      
                      <div className="rating-select">
                        <span className="rating-select-label">Your Rating:</span>
                        <div className="stars-interactive">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                            <button
                              key={`star-${star}`}
                              type="button"
                              className={`star-btn ${star <= userRating ? 'filled' : ''}`}
                              onClick={() => setUserRating(star)}
                            >
                              <svg width="16" height="16" fill={star <= userRating ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                              </svg>
                            </button>
                          ))}
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-gold)' }}>{userRating}/10</span>
                      </div>

                      <div className="form-inputs">
                        <input 
                          type="text" 
                          placeholder="Your Display Name" 
                          className="form-input-name"
                          value={reviewerName}
                          onChange={(e) => setReviewerName(e.target.value)}
                          required
                        />
                        <textarea 
                          placeholder="Write your detailed review here. Be descriptive..." 
                          className="form-textarea"
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          required
                        />
                      </div>

                      <button 
                        type="submit" 
                        className="form-submit-btn"
                        disabled={!reviewerName.trim() || !reviewText.trim()}
                      >
                        Submit Review
                      </button>
                    </form>

                    {/* Review Lists */}
                    <div className="reviews-list">
                      {selectedMovieReviews.length > 0 ? (
                        selectedMovieReviews.map((r) => (
                          <div className="review-item" key={r.id}>
                            <div className="review-meta">
                              <span className="reviewer-name">{r.author}</span>
                              <span className="review-rating-badge">{r.rating}/10</span>
                            </div>
                            <p className="review-content">{r.content}</p>
                            {r.created_at && (
                              <span className="review-date">
                                Posted on {new Date(r.created_at).toLocaleDateString(undefined, {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </span>
                            )}
                          </div>
                        ))
                      ) : (
                        <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.9rem' }}>
                          Be the first to review this movie. Write your thoughts above.
                        </p>
                      )}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="app-footer">
        <div className="footer-links">
          <a href="https://www.themoviedb.org" className="footer-link" target="_blank" rel="noreferrer">TMDB Website</a>
          <span>•</span>
          <a href="#" className="footer-link" onClick={(e) => { e.preventDefault(); setSelectedMovie(null); }}>Back To Top</a>
        </div>
        <p>© 2026 CineCritique. Built with React & Vite using TMDB API.</p>
        
        <div className="tmdb-branding-label">
          <img 
            src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d53e50d5d4ef68e1118f6232b1562c47150063c1a29901ec03c6480f02b7634b.svg" 
            alt="TMDB Logo" 
            className="tmdb-logo"
          />
          <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
