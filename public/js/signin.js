// If already signed in, go straight to the watchlist
if (localStorage.getItem('token')) {
    window.location.href = 'movies.html';
}

const form = document.getElementById('signInForm');
const messageBox = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const passwordInput = document.getElementById('password');

// Show a success or error message to the user
function showMessage(text, type) {
    messageBox.textContent = text;
    messageBox.className = 'message ' + type;
    messageBox.hidden = false;
}

// Show a message passed from another page (ex. after Sign Up or Sign Out)
const savedMessage = sessionStorage.getItem('message');
if (savedMessage) {
    showMessage(savedMessage, 'success');
    sessionStorage.removeItem('message');
}

// Show / hide password
document.getElementById('showPassword').addEventListener('change', (e) => {
    passwordInput.type = e.target.checked ? 'text' : 'password';
});

form.addEventListener('submit', (e) => {
    e.preventDefault(); // Stop the page from reloading

    const email = document.getElementById('email').value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showMessage('Please enter your email and password.', 'error');
        return;
    }

    // Loading state so the user knows something is happening
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in...';

    fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
    })
        .then(res => res.json())
        .then(result => {
            if (result.access) {
                // Save the JSON Web Token in the browser
                localStorage.setItem('token', result.access);
                window.location.href = 'movies.html';
            } else {
                showMessage(result.message, 'error');
            }
        })
        .catch(() => showMessage('Cannot reach the server. Please try again.', 'error'))
        .finally(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign In';
        });
});
