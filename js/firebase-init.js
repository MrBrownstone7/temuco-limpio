/*
 * Inicializacion compartida de Firebase (Auth + Firestore) para todas las paginas.
 * window.__USE_FIREBASE_EMULATOR__ es un flag de solo-desarrollo (lo activan los
 * scripts de prueba locales); en produccion nunca se define y se usa el proyecto real.
 */
firebase.initializeApp(FIREBASE_CONFIG);

const auth = firebase.auth();
const db = firebase.firestore();

if (window.__USE_FIREBASE_EMULATOR__) {
    auth.useEmulator('http://127.0.0.1:9099');
    db.useEmulator('127.0.0.1', 8080);
}
