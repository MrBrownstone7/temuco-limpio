/* Logica de login.html: email/contraseña y Google (RF02) */
document.addEventListener('DOMContentLoaded', () => {
    auth.onAuthStateChanged(user => {
        if (user) window.location.href = 'prueba.html';
    });

    const form = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const errorBanner = document.getElementById('error-banner');
    const loginBtn = document.getElementById('login-btn');
    const googleBtn = document.getElementById('google-btn');

    function showError(message) {
        errorBanner.textContent = message;
        errorBanner.classList.remove('hidden');
    }

    function clearError() {
        errorBanner.classList.add('hidden');
    }

    const AUTH_ERROR_MESSAGES = {
        'auth/invalid-credential': 'Correo o contraseña incorrectos.',
        'auth/invalid-email': 'El correo no es válido.',
        'auth/user-not-found': 'No existe una cuenta con ese correo.',
        'auth/wrong-password': 'Correo o contraseña incorrectos.',
        'auth/too-many-requests': 'Demasiados intentos. Intenta más tarde.',
        'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de completar el inicio de sesión.',
    };

    function friendlyError(err) {
        return AUTH_ERROR_MESSAGES[err.code] || 'No se pudo iniciar sesión. Intenta nuevamente.';
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearError();
        loginBtn.disabled = true;
        loginBtn.classList.add('opacity-60');

        try {
            // El listener onAuthStateChanged de arriba detecta el login y redirige a prueba.html.
            await auth.signInWithEmailAndPassword(emailInput.value.trim(), passwordInput.value);
        } catch (err) {
            showError(friendlyError(err));
        } finally {
            loginBtn.disabled = false;
            loginBtn.classList.remove('opacity-60');
        }
    });

    googleBtn.addEventListener('click', async () => {
        clearError();
        try {
            const provider = new firebase.auth.GoogleAuthProvider();
            const result = await auth.signInWithPopup(provider);
            await ensureUserProfile(result.user);
            // El listener onAuthStateChanged de arriba detecta el login y redirige a prueba.html.
        } catch (err) {
            showError(friendlyError(err));
        }
    });
});
