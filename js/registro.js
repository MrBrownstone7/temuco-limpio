/* Logica de registro.html: crea el usuario en Firebase Auth + su perfil en Firestore */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('register-form');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const passwordConfirmInput = document.getElementById('password-confirm');
    const errorBanner = document.getElementById('error-banner');
    const registerBtn = document.getElementById('register-btn');

    const AUTH_ERROR_MESSAGES = {
        'auth/email-already-in-use': 'Ya existe una cuenta con ese correo.',
        'auth/invalid-email': 'El correo no es válido.',
        'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    };

    function showError(message) {
        errorBanner.textContent = message;
        errorBanner.classList.remove('hidden');
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorBanner.classList.add('hidden');

        if (passwordInput.value !== passwordConfirmInput.value) {
            showError('Las contraseñas no coinciden.');
            return;
        }

        registerBtn.disabled = true;
        registerBtn.classList.add('opacity-60');

        try {
            const credential = await auth.createUserWithEmailAndPassword(emailInput.value.trim(), passwordInput.value);
            await credential.user.updateProfile({ displayName: nameInput.value.trim() });
            await ensureUserProfile(credential.user);
            window.location.href = 'prueba.html';
        } catch (err) {
            showError(AUTH_ERROR_MESSAGES[err.code] || 'No se pudo crear la cuenta. Intenta nuevamente.');
        } finally {
            registerBtn.disabled = false;
            registerBtn.classList.remove('opacity-60');
        }
    });
});
