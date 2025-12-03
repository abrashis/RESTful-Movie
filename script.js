const API_URL = 'http://localhost:3000/movies';

const movieList = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

// Form input references
const titleInput = document.getElementById('title');
const genreInput = document.getElementById('genre');
const yearInput = document.getElementById('year');

let allMovies = [];

// Fetch all movies from the server
function fetchMovies() {
    fetch(API_URL)
        .then(response => response.json())
        .then(data => {
            allMovies = data;
            renderMovies(allMovies);
        });
}

// Display movies on the page
function renderMovies(movies) {
    movieList.innerHTML = '';

    if (movies.length === 0) {
        movieList.innerHTML = '<p>No movies found.</p>';
        return;
    }

    // Helper to safely escape text for insertion into HTML
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/'/g, '&#39;')
            .replace(/"/g, '&quot;');
    }

    movies.forEach(movie => {
        const div = document.createElement('div');
        div.className = 'movie-item';

        const p = document.createElement('p');
        p.innerHTML = `<strong>${escapeHtml(movie.title)}</strong> (${escapeHtml(movie.year)}) - ${escapeHtml(movie.genre)}`;
        div.appendChild(p);

        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => editMovie(movie.id, movie.title, movie.year, movie.genre));
        div.appendChild(editBtn);

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => deleteMovie(movie.id));
        div.appendChild(deleteBtn);

        movieList.appendChild(div);
    });
}

// Search movies by title or genre
searchInput.addEventListener('input', () => {
    const value = searchInput.value.toLowerCase();

    const filtered = allMovies.filter(movie =>
        movie.title.toLowerCase().includes(value) ||
        movie.genre.toLowerCase().includes(value)
    );

    renderMovies(filtered);
});

// Add a new movie
form.addEventListener('submit', event => {
    event.preventDefault();

    const newMovie = {
        title: titleInput.value,
        genre: genreInput.value,
        year: parseInt(yearInput.value)
    };

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie)
    })
        .then(() => {
            form.reset();
            fetchMovies();
        });
});

// Update a movie
function editMovie(id, title, year, genre) {
    const newTitle = prompt('Enter new title:', title);
    const newYear = prompt('Enter new year:', year);
    const newGenre = prompt('Enter new genre:', genre);

    if (!newTitle || !newYear || !newGenre) return;

    const updatedMovie = {
        id: id,
        title: newTitle,
        genre: newGenre,
        year: parseInt(newYear)
    };

    fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovie)
    })
        .then(() => fetchMovies());
}

// Delete a movie
function deleteMovie(id) {
    fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
    })
        .then(() => fetchMovies());
}

// Load movies when the page opens
fetchMovies();
