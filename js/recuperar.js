/* Logica de recuperar.html: envia el correo de recuperacion de contraseña (RF03) */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('recover-form');
    const emailInput = document.getElementById('email');
    const errorBanner = document.getElementById('error-banner');
    const successBanner = document.getElementById('success-banner');
    const recoverBtn = document.getElementById('recover-btn');

    const AUTH_ERROR_MESSAGES = {
        'auth/invalid-email': 'El correo no es válido.',
        'auth/user-not-found': 'No existe una cuenta con ese correo.',
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorBanner.classList.add('hidden');
        successBanner.classList.add('hidden');
        recoverBtn.disabled = true;
        recoverBtn.classList.add('opacity-60');

        try {
            await auth.sendPasswordResetEmail(emailInput.value.trim());
            successBanner.textContent = 'Listo, revisa tu correo para continuar con la recuperación.';
            successBanner.classList.remove('hidden');
            form.reset();
        } catch (err) {
            errorBanner.textContent = AUTH_ERROR_MESSAGES[err.code] || 'No se pudo enviar el correo. Intenta nuevamente.';
            errorBanner.classList.remove('hidden');
        } finally {
            recoverBtn.disabled = false;
            recoverBtn.classList.remove('opacity-60');
        }
    });
});
