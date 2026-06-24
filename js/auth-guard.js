/* Protege una pagina: exige sesion activa y, opcionalmente, rol admin. */
function requireAuth({ adminOnly = false } = {}) {
    return new Promise((resolve, reject) => {
        auth.onAuthStateChanged(async (user) => {
            if (!user) {
                window.location.href = 'login.html';
                reject(new Error('not-authenticated'));
                return;
            }
            try {
                const profile = await ensureUserProfile(user);
                if (adminOnly && profile.role !== 'admin') {
                    window.alert('Esta sección requiere permisos de administrador.');
                    window.location.href = 'prueba.html';
                    reject(new Error('not-admin'));
                    return;
                }
                resolve({ user, profile });
            } catch (err) {
                reject(err);
            }
        });
    });
}

function logout() {
    // El listener de requireAuth() de esta misma pagina detecta el cierre de
    // sesion y redirige a login.html; no hace falta repetir la redireccion aqui.
    return auth.signOut();
}
