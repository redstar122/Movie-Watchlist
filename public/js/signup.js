const form = document.getElementById('signUpForm');
const messageBox = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirmPassword');

function showMessage(text, type) {
    messageBox.textContent = text;
    messageBox.className = 'message ' + type;
    messageBox.hidden = false;
}

// Show / hide both password fields
document.getElementById('showPassword').addEventListener('change', (e) => {
    const type = e.target.checked ? 'text' : 'password';
    passwordInput.type = type;
    confirmInput.type = type;
});

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const user = {
        firstName: document.getElementById('firstName').value.trim(),
        lastName: document.getElementById('lastName').value.trim(),
        email: document.getElementById('email').value.trim(),
        password: passwordInput.value
    };

    // Check the form before sending it to the server (error prevention)
    confirmInput.classList.remove('invalid');
    passwordInput.classList.remove('invalid');

    if (!user.firstName || !user.lastName || !user.email || !user.password) {
        showMessage('Please fill in all fields.', 'error');
        return;
    }
    if (user.password.length < 8) {
        passwordInput.classList.add('invalid');
        showMessage('Password must be at least 8 characters.', 'error');
        return;
    }
    if (user.password !== confirmInput.value) {
        confirmInput.classList.add('invalid');
        showMessage('Passwords do not match.', 'error');
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating account...';

    fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
    })
        .then(res => res.json())
        .then(result => {
            if (result.code === 201) {
                // Go to Sign In and show a success message there
                sessionStorage.setItem('message', 'Account created! You can now sign in.');
                window.location.href = 'index.html';
            } else {
                showMessage(result.message, 'error');
            }
        })
        .catch(() => showMessage('Cannot reach the server. Please try again.', 'error'))
        .finally(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign Up';
        });
});
