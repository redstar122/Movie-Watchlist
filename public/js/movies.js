// ===== 1. Protect this page: no token = go back to Sign In =====
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'index.html';
}

const messageBox = document.getElementById('message');
const movieList = document.getElementById('movieList');
const emptyText = document.getElementById('emptyText');
const countText = document.getElementById('count');
const addForm = document.getElementById('addMovieForm');
const addBtn = document.getElementById('addBtn');

function showMessage(text, type) {
    messageBox.textContent = text;
    messageBox.className = 'message ' + type;
    messageBox.hidden = false;
}

// Sign out: delete the token and go back to Sign In
function signOut(message) {
    localStorage.removeItem('token');
    sessionStorage.setItem('message', message);
    window.location.href = 'index.html';
}

// ===== 2. Helper: every request sends the token in the Authorization header =====
function api(url, method, body) {
    return fetch(url, {
        method: method || 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token
        },
        body: body ? JSON.stringify(body) : undefined
    })
        .then(res => res.json())
        .then(result => {
            // Token expired or invalid -> sign in again
            if (result.code === 401) {
                signOut('Your session has ended. Please sign in again.');
            }
            return result;
        });
}

// Stop HTML tags in movie titles from running on the page
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : text;
    return div.innerHTML;
}

// ===== 3. Show the signed-in user's name =====
api('/api/users/details').then(result => {
    if (result.data) {
        document.getElementById('greeting').textContent = 'Hello, ' + result.data.firstName + '!';
    }
});

// ===== 4. Load and display all movies =====
function loadMovies() {
    api('/api/movies').then(result => {
        const movies = result.data || [];

        countText.textContent = '(' + movies.length + ')';
        emptyText.hidden = movies.length > 0;

        movieList.innerHTML = movies.map(movie => {
            const isWatched = movie.watchStatus === 'Watched';
            const details = [movie.director, movie.releaseYear, (movie.genre || []).join(', ')]
                .filter(Boolean)
                .join(' • ');

            return `
                <li class="movie">
                    <div>
                        <span class="movie-title">${escapeHtml(movie.title)}</span>
                        <span class="badge ${isWatched ? 'watched' : 'towatch'}">${movie.watchStatus}</span>
                        <div class="movie-info">${escapeHtml(details)}</div>
                    </div>
                    <div class="movie-actions">
                        <button class="btn btn-small" onclick="toggleStatus('${movie._id}', '${movie.watchStatus}')">
                            ${isWatched ? 'Mark as To Watch' : 'Mark as Watched'}
                        </button>
                        <button class="btn btn-small btn-danger" onclick="deleteMovie('${movie._id}')">Delete</button>
                    </div>
                </li>`;
        }).join('');
    });
}

// ===== 5. Add a movie =====
addForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    if (!title) {
        showMessage('Please enter a movie title.', 'error');
        return;
    }

    const genreText = document.getElementById('genre').value;
    const movie = {
        title: title,
        director: document.getElementById('director').value.trim(),
        releaseYear: document.getElementById('releaseYear').value || undefined,
        // "Sci-Fi, Action" -> ["Sci-Fi", "Action"]
        genre: genreText.split(',').map(g => g.trim()).filter(Boolean)
    };

    addBtn.disabled = true;
    addBtn.textContent = 'Adding...';

    api('/api/movies', 'POST', movie)
        .then(result => {
            showMessage(result.message, result.code === 201 ? 'success' : 'error');
            if (result.code === 201) {
                addForm.reset();
                loadMovies();
            }
        })
        .catch(() => showMessage('Cannot reach the server. Please try again.', 'error'))
        .finally(() => {
            addBtn.disabled = false;
            addBtn.textContent = 'Add Movie';
        });
});

// ===== 6. Toggle watch status (To Watch <-> Watched) =====
function toggleStatus(id, currentStatus) {
    const newStatus = currentStatus === 'Watched' ? 'To Watch' : 'Watched';

    api('/api/movies/' + id, 'PATCH', { watchStatus: newStatus }).then(result => {
        showMessage(result.code === 200 ? 'Movie marked as ' + newStatus + '.' : result.message,
            result.code === 200 ? 'success' : 'error');
        loadMovies();
    });
}

// ===== 7. Delete (soft delete) with a confirmation first =====
function deleteMovie(id) {
    if (!confirm('Are you sure you want to delete this movie?')) return;

    api('/api/movies/' + id, 'DELETE').then(result => {
        showMessage(result.code === 200 ? 'Movie deleted.' : result.message,
            result.code === 200 ? 'success' : 'error');
        loadMovies();
    });
}

// ===== 8. Sign out button =====
document.getElementById('signOutBtn').addEventListener('click', () => {
    signOut('You have signed out.');
});

loadMovies();
