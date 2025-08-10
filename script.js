// DOM Elements
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const searchInput = document.getElementById('searchInput');
const movieGrid = document.getElementById('movieGrid');
const loadingSpinner = document.getElementById('loading');
const recommendationsSection = document.getElementById('recommendations');
const moodTitle = document.getElementById('mood-title');

// OMDb API Configuration
const OMDB_API_KEY = 'c6c1f4ec'; // Your API key
const OMDB_BASE_URL = 'https://www.omdbapi.com/';

// Mood configurations with search queries for OMDb API
const moodConfigs = {
    happy: {
        title: 'Happy & Uplifted',
        searchQueries: ['comedy', 'family', 'feel good', 'uplifting'],
        description: 'Light-hearted comedies and feel-good stories to keep your spirits high!'
    },
    sad: {
        title: 'Sad & Melancholic',
        searchQueries: ['drama', 'romance', 'heartwarming', 'emotional'],
        description: 'Comforting dramas and heartwarming tales to soothe your heart.'
    },
    excited: {
        title: 'Excited & Energetic',
        searchQueries: ['action', 'adventure', 'thriller', 'adrenaline'],
        description: 'Action-packed adventures and thrillers to channel your excitement!'
    },
    relaxed: {
        title: 'Relaxed & Peaceful',
        searchQueries: ['drama', 'documentary', 'animation', 'calming'],
        description: 'Gentle stories and soothing narratives to maintain your peace.'
    },
    adventurous: {
        title: 'Adventurous & Bold',
        searchQueries: ['adventure', 'fantasy', 'sci-fi', 'epic'],
        description: 'Epic adventures and thrilling journeys to satisfy your wanderlust!'
    },
    romantic: {
        title: 'Romantic & Dreamy',
        searchQueries: ['romance', 'love story', 'romantic comedy', 'passion'],
        description: 'Beautiful love stories and romantic comedies to make your heart flutter!'
    }
};

// Cache for storing API responses
const movieCache = new Map();

// Pagination state
let currentPage = 1;
let currentMood = null;
let hasMoreMovies = true;

// Tab switching functionality
function switchToTab(tabName) {
    // Hide all tab content
    tabContents.forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab content
    const targetTab = document.getElementById(`${tabName}-tab`);
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Add active class to selected tab button
    const targetButton = document.querySelector(`[data-tab="${tabName}"]`);
    if (targetButton) {
        targetButton.classList.add('active');
    }
    
    // Handle specific tab actions
    if (tabName === 'favourites') {
        displayFavourites();
    }
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Fetch movies from OMDb API
async function fetchMoviesFromAPI(searchQuery, mood, page = 1) {
    const cacheKey = `${mood}_${searchQuery}_${page}`;
    
    // Check cache first
    if (movieCache.has(cacheKey)) {
        return movieCache.get(cacheKey);
    }
    
    try {
        // Search for movies
        const searchResponse = await fetch(`${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(searchQuery)}&type=movie&page=${page}`);
        const searchData = await searchResponse.json();
        
        if (searchData.Response === 'False') {
            console.warn(`No movies found for query: ${searchQuery} on page ${page}`);
            return [];
        }
        
        // Get detailed information for each movie (limited to first 6 for performance)
        const moviePromises = searchData.Search.slice(0, 6).map(async (movie) => {
            try {
                const detailResponse = await fetch(`${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&i=${movie.imdbID}&plot=short`);
                const detailData = await detailResponse.json();
                
                if (detailData.Response === 'True') {
                    return {
                        title: detailData.Title,
                        year: detailData.Year,
                        rating: detailData.imdbRating !== 'N/A' ? detailData.imdbRating : 'N/A',
                        plot: detailData.Plot !== 'N/A' ? detailData.Plot : 'No plot available.',
                        poster: detailData.Poster !== 'N/A' ? detailData.Poster : null,
                        genre: detailData.Genre,
                        director: detailData.Director,
                        imdbID: detailData.imdbID
                    };
                }
                return null;
            } catch (error) {
                console.error(`Error fetching details for ${movie.Title}:`, error);
                return null;
            }
        });
        
        const movies = (await Promise.all(moviePromises)).filter(movie => movie !== null);
        
        // Cache the results
        movieCache.set(cacheKey, movies);
        
        return movies;
    } catch (error) {
        console.error(`Error fetching movies for query "${searchQuery}":`, error);
        return [];
    }
}

// Mood selection functionality
async function selectMood(mood) {
    const config = moodConfigs[mood];
    if (!config) return;
    
    // Reset pagination
    currentPage = 1;
    currentMood = mood;
    hasMoreMovies = true;
    
    // Update mood title
    moodTitle.textContent = config.title;
    
    // Show recommendations section
    recommendationsSection.classList.remove('hidden');
    
    // Show loading spinner
    loadingSpinner.classList.remove('hidden');
    movieGrid.innerHTML = '';
    
    try {
        // Fetch movies for the selected mood using multiple search queries
        const allMovies = [];
        
        for (const query of config.searchQueries) {
            const movies = await fetchMoviesFromAPI(query, mood, currentPage);
            allMovies.push(...movies);
        }
        
        // Remove duplicates based on IMDb ID and limit to 9 movies
        const uniqueMovies = allMovies
            .filter((movie, index, self) => 
                index === self.findIndex(m => m.imdbID === movie.imdbID)
            )
            .slice(0, 9);
        
        // Hide loading spinner
        loadingSpinner.classList.add('hidden');
        
        // Display movies
        displayMovies(uniqueMovies);
        
        // Add load more button if there are movies
        if (uniqueMovies.length > 0) {
            addLoadMoreButton();
        }
        
        // Smooth scroll to recommendations
        recommendationsSection.scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        console.error('Error selecting mood:', error);
        loadingSpinner.classList.add('hidden');
        displayMovies([]);
    }
}

// Display movies in the grid
function displayMovies(movies, append = false) {
    if (!movies || movies.length === 0) {
        if (!append) {
            movieGrid.innerHTML = `
                <div style="text-align: center; grid-column: 1 / -1; padding: 2rem;">
                    <p style="color: #cccccc; font-size: 1.1rem;">
                        No movies found for this mood. Try selecting a different mood!
                    </p>
                </div>
            `;
        }
        return;
    }
    
    const movieHTML = movies.map(movie => `
        <div class="movie-card">
            <div class="movie-poster">
                ${movie.poster ? 
                    `<img src="${movie.poster}" alt="${movie.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` : 
                    ''
                }
                <div class="movie-poster-fallback" style="background: linear-gradient(135deg, #60a5fa, #3b82f6); display: ${movie.poster ? 'none' : 'flex'}; align-items: center; justify-content: center; color: white; font-size: 3rem;">
                    🎬
                </div>
            </div>
            <div class="movie-title">${movie.title}</div>
            <div class="movie-year">${movie.year}</div>
            <div class="movie-rating">
                <span class="rating-stars">★★★★★</span>
                <span class="rating-text">${movie.rating}/10</span>
            </div>
            <div class="movie-plot">${movie.plot}</div>
            <div class="movie-genre">${movie.genre || 'Genre not available'}</div>
            <div class="action-buttons">
                <button class="btn btn-primary" onclick="viewMovieDetails('${movie.imdbID}')">
                    <span class="btn-icon">🎬</span>
                    View Details
                </button>
                <button class="btn btn-secondary" onclick="addToWatchlist('${movie.imdbID}')">
                    <span class="btn-icon">❤️</span>
                    Add to List
                </button>
            </div>
        </div>
    `).join('');
    
    if (append) {
        movieGrid.insertAdjacentHTML('beforeend', movieHTML);
    } else {
        movieGrid.innerHTML = movieHTML;
    }
}

// View movie details (opens in new tab to IMDb)
function viewMovieDetails(imdbID) {
    window.open(`https://www.imdb.com/title/${imdbID}/`, '_blank');
}

// Add movie to watchlist (local storage)
function addToWatchlist(imdbID) {
    // Get movie details from the current display
    const movieCard = event.target.closest('.movie-card');
    if (!movieCard) return;
    
    const movieData = {
        imdbID: imdbID,
        title: movieCard.querySelector('.movie-title').textContent,
        year: movieCard.querySelector('.movie-year').textContent,
        rating: movieCard.querySelector('.rating-text').textContent,
        plot: movieCard.querySelector('.movie-plot').textContent,
        genre: movieCard.querySelector('.movie-genre').textContent,
        poster: movieCard.querySelector('.movie-poster img')?.src || null,
        addedAt: new Date().toISOString()
    };
    
    let watchlist = JSON.parse(localStorage.getItem('movieWatchlist') || '[]');
    
    // Check if movie already exists
    const existingIndex = watchlist.findIndex(movie => movie.imdbID === imdbID);
    if (existingIndex === -1) {
        watchlist.push(movieData);
        localStorage.setItem('movieWatchlist', JSON.stringify(watchlist));
        
        // Show success message
        const button = event.target.closest('.btn-secondary');
        const originalText = button.innerHTML;
        button.innerHTML = '<span class="btn-icon">✅</span> Added!';
        button.style.background = '#10b981';
        
        setTimeout(() => {
            button.innerHTML = originalText;
            button.style.background = '';
        }, 2000);
        
        // Update favourites count if on favourites tab
        updateFavouritesCount();
    } else {
        // Show already added message
        const button = event.target.closest('.btn-secondary');
        const originalText = button.innerHTML;
        button.innerHTML = '<span class="btn-icon">⚠️</span> Already Added!';
        button.style.background = '#f59e0b';
        
        setTimeout(() => {
            button.innerHTML = originalText;
            button.style.background = '';
        }, 2000);
    }
}

// Display favourites list
function displayFavourites() {
    const favouritesGrid = document.getElementById('favouritesGrid');
    const favouritesCount = document.getElementById('favouritesCount');
    
    if (!favouritesGrid || !favouritesCount) return;
    
    const watchlist = JSON.parse(localStorage.getItem('movieWatchlist') || '[]');
    
    // Update count
    favouritesCount.textContent = watchlist.length;
    
    if (watchlist.length === 0) {
        favouritesGrid.innerHTML = `
            <div class="empty-favourites">
                <div class="empty-icon">❤️</div>
                <h3>No Favourites Yet</h3>
                <p>Start adding movies to your favourites list by browsing moods or searching for movies!</p>
                <button class="btn btn-primary"  onclick="switchToTab('moods')">
                    <span class="btn-icon">😊</span>
                    Explore Moods
                </button>
            </div>
        `;
        return;
    }
    
    // Display favourites
    const favouritesHTML = watchlist.map(movie => `
        <div class="movie-card">
            <div class="movie-poster">
                ${movie.poster ? 
                    `<img src="${movie.poster}" alt="${movie.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` : 
                    ''
                }
                <div class="movie-poster-fallback" style="background: linear-gradient(135deg, #60a5fa, #3b82f6); display: ${movie.poster ? 'none' : 'flex'}; align-items: center; justify-content: center; color: white; font-size: 3rem;">
                    🎬
                </div>
            </div>
            <div class="movie-title">${movie.title}</div>
            <div class="movie-year">${movie.year}</div>
            <div class="movie-rating">
                <span class="rating-stars">★★★★★</span>
                <span class="rating-text">${movie.rating}</span>
            </div>
            <div class="movie-plot">${movie.plot}</div>
            <div class="movie-genre">${movie.genre}</div>
            <div class="action-buttons">
                <button class="btn btn-primary" onclick="viewMovieDetails('${movie.imdbID}')">
                    <span class="btn-icon">🎬</span>
                    View Details
                </button>
                <button class="btn btn-secondary" onclick="removeFromFavourites('${movie.imdbID}')">
                    <span class="btn-icon">🗑️</span>
                    Remove
                </button>
            </div>
        </div>
    `).join('');
    
    favouritesGrid.innerHTML = favouritesHTML;
}

// Remove movie from favourites
function removeFromFavourites(imdbID) {
    let watchlist = JSON.parse(localStorage.getItem('movieWatchlist') || '[]');
    watchlist = watchlist.filter(movie => movie.imdbID !== imdbID);
    localStorage.setItem('movieWatchlist', JSON.stringify(watchlist));
    
    // Show removal message
    const button = event.target.closest('.btn-secondary');
    const originalText = button.innerHTML;
    button.innerHTML = '<span class="btn-icon">✅</span> Removed!';
    button.style.background = '#ef4444';
    
    setTimeout(() => {
        button.innerHTML = originalText;
        button.style.background = '';
    }, 2000);
    
    // Refresh favourites display
    displayFavourites();
}

// Update favourites count
function updateFavouritesCount() {
    const favouritesCount = document.getElementById('favouritesCount');
    if (favouritesCount) {
        const watchlist = JSON.parse(localStorage.getItem('movieWatchlist') || '[]');
        favouritesCount.textContent = watchlist.length;
    }
}

// Add load more button
function addLoadMoreButton() {
    // Remove existing load more button if any
    const existingButton = document.querySelector('.load-more-container');
    if (existingButton) {
        existingButton.remove();
    }
    
    const loadMoreContainer = document.createElement('div');
    loadMoreContainer.className = 'load-more-container';
    loadMoreContainer.innerHTML = `
        <button class="load-more-btn" onclick="loadMoreMovies()">
            <span>Load More Movies</span>
        </button>
    `;
    
    movieGrid.parentNode.insertBefore(loadMoreContainer, movieGrid.nextSibling);
}

// Load more movies functionality
async function loadMoreMovies() {
    if (!hasMoreMovies) return;
    
    const loadMoreBtn = document.querySelector('.load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.disabled = true;
        loadMoreBtn.innerHTML = '<div class="spinner"></div><span>Loading...</span>';
    }
    
    try {
        currentPage++;
        let newMovies = [];
        
        if (currentMood) {
            // Load more for mood-based recommendations
            const config = moodConfigs[currentMood];
            const allMovies = [];
            
            for (const query of config.searchQueries) {
                const movies = await fetchMoviesFromAPI(query, currentMood, currentPage);
                allMovies.push(...movies);
            }
            
            // Remove duplicates and limit to 6 more movies
            newMovies = allMovies
                .filter((movie, index, self) => 
                    index === self.findIndex(m => m.imdbID === movie.imdbID)
                )
                .slice(0, 6);
        } else {
            // Load more for search results
            const searchTerm = searchInput.value.trim();
            if (searchTerm) {
                const searchResponse = await fetch(`${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(searchTerm)}&type=movie&page=${currentPage}`);
                const searchData = await searchResponse.json();
                
                if (searchData.Response === 'True') {
                    const moviePromises = searchData.Search.slice(0, 6).map(async (movie) => {
                        try {
                            const detailResponse = await fetch(`${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&i=${movie.imdbID}&plot=short`);
                            const detailData = await detailResponse.json();
                            
                            if (detailData.Response === 'True') {
                                return {
                                    title: detailData.Title,
                                    year: detailData.Year,
                                    rating: detailData.imdbRating !== 'N/A' ? detailData.imdbRating : 'N/A',
                                    plot: detailData.Plot !== 'N/A' ? detailData.Plot : 'No plot available.',
                                    poster: detailData.Poster !== 'N/A' ? detailData.Poster : null,
                                    genre: detailData.Genre,
                                    director: detailData.Director,
                                    imdbID: detailData.imdbID
                                };
                            }
                            return null;
                        } catch (error) {
                            console.error(`Error fetching details for ${movie.Title}:`, error);
                            return null;
                        }
                    });
                    
                    newMovies = (await Promise.all(moviePromises)).filter(movie => movie !== null);
                }
            }
        }
        
        if (newMovies.length === 0) {
            hasMoreMovies = false;
            if (loadMoreBtn) {
                loadMoreBtn.innerHTML = '<span>No More Movies</span>';
                loadMoreBtn.disabled = true;
            }
            return;
        }
        
        // Append new movies to existing ones
        displayMovies(newMovies, true);
        
        // Update load more button
        if (loadMoreBtn) {
            loadMoreBtn.disabled = false;
            loadMoreBtn.innerHTML = '<span>Load More Movies</span>';
        }
        
    } catch (error) {
        console.error('Error loading more movies:', error);
        if (loadMoreBtn) {
            loadMoreBtn.disabled = false;
            loadMoreBtn.innerHTML = '<span>Load More Movies</span>';
        }
    }
}

// Search functionality using OMDb API
async function searchMovies() {
    const searchTerm = searchInput.value.trim();
    if (!searchTerm) return;
    
    // Reset pagination for search
    currentPage = 1;
    hasMoreMovies = true;
    
    // Show loading spinner
    loadingSpinner.classList.remove('hidden');
    movieGrid.innerHTML = '';
    
    try {
        // Search for movies using OMDb API
        const searchResponse = await fetch(`${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(searchTerm)}&type=movie&page=${currentPage}`);
        const searchData = await searchResponse.json();
        
        if (searchData.Response === 'False') {
            movieGrid.innerHTML = `
                <div style="text-align: center; grid-column: 1 / -1; padding: 2rem;">
                    <p style="color: #cccccc; font-size: 1.1rem;">
                        No movies found matching "${searchTerm}". Try a different search term!
                    </p>
                </div>
            `;
            loadingSpinner.classList.add('hidden');
            return;
        }
        
        // Get detailed information for search results
        const moviePromises = searchData.Search.slice(0, 9).map(async (movie) => {
            try {
                const detailResponse = await fetch(`${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&i=${movie.imdbID}&plot=short`);
                const detailData = await detailResponse.json();
                
                if (detailData.Response === 'True') {
                    return {
                        title: detailData.Title,
                        year: detailData.Year,
                        rating: detailData.imdbRating !== 'N/A' ? detailData.imdbRating : 'N/A',
                        plot: detailData.Plot !== 'N/A' ? detailData.Plot : 'No plot available.',
                        poster: detailData.Poster !== 'N/A' ? detailData.Poster : null,
                        genre: detailData.Genre,
                        director: detailData.Director,
                        imdbID: detailData.imdbID
                    };
                }
                return null;
            } catch (error) {
                console.error(`Error fetching details for ${movie.Title}:`, error);
                return null;
            }
        });
        
        const movies = (await Promise.all(moviePromises)).filter(movie => movie !== null);
        
        // Hide loading spinner
        loadingSpinner.classList.add('hidden');
        
        // Display search results
        displayMovies(movies);
        
        // Add load more button for search results
        if (movies.length > 0) {
            addLoadMoreButton();
        }
        
    } catch (error) {
        console.error('Error searching movies:', error);
        loadingSpinner.classList.add('hidden');
        movieGrid.innerHTML = `
            <div style="text-align: center; grid-column: 1 / -1; padding: 2rem;">
                <p style="color: #cccccc; font-size: 1.1rem;">
                    Error searching for movies. Please try again later.
                </p>
            </div>
        `;
    }
}

// Enhanced search with real-time filtering
function setupSearch() {
    if (searchInput) {
        let searchTimeout;
        
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.trim();
            
            // Clear previous timeout
            clearTimeout(searchTimeout);
            
            if (searchTerm.length === 0) {
                // Reset to original mood movies if no search term
                const currentMood = moodTitle.textContent.toLowerCase();
                let moodKey = null;
                
                for (const [key, config] of Object.entries(moodConfigs)) {
                    if (config.title.toLowerCase().includes(currentMood) || currentMood.includes(key)) {
                        moodKey = key;
                        break;
                    }
                }
                
                if (moodKey) {
                    // Clear load more button if it exists
                    const existingButton = document.querySelector('.load-more-container');
                    if (existingButton) {
                        existingButton.remove();
                    }
                    // Re-fetch movies for current mood
                    selectMood(moodKey);
                }
            } else if (searchTerm.length >= 3) {
                // Search after 3 characters with debouncing
                searchTimeout = setTimeout(() => {
                    searchMovies();
                }, 500);
            }
        });
        
        // Search on Enter key
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchMovies();
            }
        });
    }
}

// Add smooth animations and effects
function addAnimations() {
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all cards and sections
    document.querySelectorAll('.mood-card, .movie-card, .feature-card, .section-header').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Enhanced image loading with fallbacks
function setupImageLoading() {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.style.opacity = '1';
                img.style.transform = 'scale(1)';
            }
        });
    });
    
    document.querySelectorAll('img').forEach(img => {
        img.style.opacity = '0';
        img.style.transform = 'scale(0.9)';
        img.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        imageObserver.observe(img);
    });
}

// Initialize the application
function initializeApp() {
    // Set up event listeners
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.dataset.tab;
            switchToTab(targetTab);
        });
    });
    
    // Set up search functionality
    setupSearch();
    
    // Add animations
    addAnimations();
    
    // Set up image loading
    setupImageLoading();
    
    // Set default tab to home
    switchToTab('home');
    
    // Initialize favourites count
    updateFavouritesCount();
    
    // Add some interactive effects
    addInteractiveEffects();
}

// Add interactive effects and micro-animations
function addInteractiveEffects() {
    // Add hover effects to mood cards
    document.querySelectorAll('.mood-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-15px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add click effects to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
}

// Handle window resize for responsive design
function handleResize() {
    // Add any responsive adjustments here
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
        document.body.classList.add('mobile');
    } else {
        document.body.classList.remove('mobile');
    }
}

// Add window event listeners
window.addEventListener('resize', handleResize);
window.addEventListener('load', handleResize);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);

// Add smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
}); 