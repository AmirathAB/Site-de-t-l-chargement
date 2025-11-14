const API_KEY = '3fa873d357ab8948a2c70e4dd91284cd';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

async function fetchData(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Impossible de récupérer les données :", error);
        return null;
    }
}
async function fetchTrendingMovies(timeWindow) {
    const data = await fetchData(`${BASE_URL}/trending/movie/${timeWindow}?api_key=${API_KEY}&language=fr-FR`);
    return data ? data.results : [];
}

function generateTrendingCards(movies) {
    const container = document.getElementById('trending-movies-carousel');
    if (!container) return;

    container.innerHTML = '';

    movies.forEach(movie => {
        const imageUrl = movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : 'https://via.placeholder.com/185x278?text=Image+non+disponible';
        const userScore = movie.vote_average ? Math.round(movie.vote_average * 10) : 'N/A';
        const releaseDate = movie.release_date ? new Date(movie.release_date).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }) : 'Date inconnue';

        const card = document.createElement('div');
        card.classList.add('movie-card');
        card.innerHTML = `
            <div class="movie-image-container">
                <img src="${imageUrl}" alt="${movie.title}" class="movie-poster">
                <div class="user-score">${userScore}%</div>
            </div>
            <div class="movie-info">
                <h5>${movie.title}</h5>
                <p>${releaseDate}</p>
            </div>
        `;
        container.appendChild(card);
    });
}
async function fetchPopularMovies() {
    const data = await fetchData(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=fr-FR`);
    return data ? data.results : [];
}

function generatePopularCards(movies) {
    const container = document.getElementById('popular-movies-section');
    if (!container) return;

    container.innerHTML = '';

    movies.forEach(movie => {
        const imageUrl = movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : 'https://via.placeholder.com/185x278?text=Image+non+disponible';
        const userScore = movie.vote_average ? Math.round(movie.vote_average * 10) : 'N/A';
        const releaseDate = movie.release_date ? new Date(movie.release_date).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }) : 'Date inconnue';

        const card = document.createElement('div');
        card.classList.add('movie-card');
        card.innerHTML = `
            <div class="movie-image-container">
                <img src="${imageUrl}" alt="${movie.title}" class="movie-poster">
                <div class="user-score">${userScore}%</div>
            </div>
            <div class="movie-info">
                <h5>${movie.title}</h5>
                <p>${releaseDate}</p>
            </div>
        `;
        container.appendChild(card);
    });
}

async function fetchTrailerMovies(type) {
    let url;
    if (type === 'popular') {
        url = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=fr-FR`;
    } else {
        url = `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=fr-FR`;
    }
    const data = await fetchData(url);
    if (!data) return [];

    const trailers = [];
    for (const movie of data.results) {
        const imageUrl = movie.backdrop_path ? `${IMAGE_BASE_URL}${movie.backdrop_path}` : 'https://via.placeholder.com/500x281?text=Video+non+disponible';

        const videosData = await fetchData(`${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}&language=fr-FR`);
        if (videosData && videosData.results) {
            const trailer = videosData.results.find(video => video.type === 'Trailer' && video.iso_639_1 === 'fr');
            if (trailer) {
                trailers.push({
                    title: movie.title,
                    backdrop_path: imageUrl,
                    key: trailer.key
                });
            }
        }
    }
    return trailers;
}

function generateTrailerCards(trailers) {
    const container = document.getElementById('trailers-carousel');
    if (!container) return;

    container.innerHTML = '';

    trailers.forEach(trailer => {
        const card = document.createElement('div');
        card.classList.add('video-card');
        card.innerHTML = `
            <div class="video-container">
                <img src="${trailer.backdrop_path}" alt="${trailer.title}" class="video-poster">
                <div class="play-button">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <div class="video-info">
                <h3>${trailer.title}</h3>
                <p>Bande-annonce</p>
            </div>
        `;
        card.addEventListener('click', () => {
            window.open(`https://www.youtube.com/watch?v=${trailer.key}`, '_blank');
        });
        container.appendChild(card);
    });
}

function initGlider(carouselId, prevArrow, nextArrow, responsiveSettings) {
    const carouselElement = document.getElementById(carouselId);
    if (!carouselElement) return;

    if (carouselElement.glider) {
        carouselElement.glider.destroy();
    }

    new Glider(carouselElement, {
        slidesToScroll: 1,
        draggable: true,
        arrows: { prev: prevArrow, next: nextArrow },
        responsive: responsiveSettings
    });
}

async function loadTrendingSection(timeWindow) {
    const movies = await fetchTrendingMovies(timeWindow);
    if (movies) {
        generateTrendingCards(movies);
        initGlider('trending-movies-carousel', '.movie-section .glider-prev', '.movie-section .glider-next', [
            { breakpoint: 1200, settings: { slidesToShow: 5.5, slidesToScroll: 1 } },
            { breakpoint: 992, settings: { slidesToShow: 4.5, slidesToScroll: 1 } },
            { breakpoint: 768, settings: { slidesToShow: 3.5, slidesToScroll: 1 } },
            { breakpoint: 576, settings: { slidesToShow: 2.5, slidesToScroll: 1 } }
        ]);
    }
}

async function loadPopularSection() {
    const movies = await fetchPopularMovies();
    if (movies) {
        generatePopularCards(movies);
        initGlider('popular-movies-section', '.movie-section .glider-prev', '.movie-section .glider-next', [
            { breakpoint: 1200, settings: { slidesToShow: 5.5, slidesToScroll: 1 } },
            { breakpoint: 992, settings: { slidesToShow: 4.5, slidesToScroll: 1 } },
            { breakpoint: 768, settings: { slidesToShow: 3.5, slidesToScroll: 1 } },
            { breakpoint: 576, settings: { slidesToShow: 2.5, slidesToScroll: 1 } }
        ]);
    }
}

async function loadTrailersSection(type) {
    const trailers = await fetchTrailerMovies(type);
    if (trailers) {
        generateTrailerCards(trailers);
        initGlider('trailers-carousel', '.trailer-section .glider-prev', '.trailer-section .glider-next', [
            { breakpoint: 1200, settings: { slidesToShow: 3.5, slidesToScroll: 1 } },
            { breakpoint: 992, settings: { slidesToShow: 2.5, slidesToScroll: 1 } },
            { breakpoint: 768, settings: { slidesToShow: 1.5, slidesToScroll: 1 } },
            { breakpoint: 576, settings: { slidesToShow: 1.2, slidesToScroll: 1 } }
        ]);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const todayBtn = document.getElementById('today-btn');
    const weekBtn = document.getElementById('week-btn');
    const popularTrailersBtn = document.querySelector('.trailer-buttons .btn:first-child');
    const nowPlayingTrailersBtn = document.querySelector('.trailer-buttons .btn:last-child');

    loadTrendingSection('day');
    loadPopularSection();
    loadTrailersSection('popular');

    if (todayBtn && weekBtn) {
        todayBtn.addEventListener('click', () => {
            todayBtn.classList.add('active');
            weekBtn.classList.remove('active');
            loadTrendingSection('day');
        });

        weekBtn.addEventListener('click', () => {
            weekBtn.classList.add('active');
            todayBtn.classList.remove('active');
            loadTrendingSection('week');
        });
    }

    if (popularTrailersBtn && nowPlayingTrailersBtn) {
        popularTrailersBtn.addEventListener('click', () => {
            popularTrailersBtn.classList.add('active');
            nowPlayingTrailersBtn.classList.remove('active');
            loadTrailersSection('popular');
        });

        nowPlayingTrailersBtn.addEventListener('click', () => {
            nowPlayingTrailersBtn.classList.add('active');
            popularTrailersBtn.classList.remove('active');
            loadTrailersSection('now_playing');
        });
    }
});