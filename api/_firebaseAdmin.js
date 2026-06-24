/*
 * Inicializacion compartida del Admin SDK para las funciones serverless.
 * En produccion usa una cuenta de servicio (variables de entorno en Vercel).
 * Si FIRESTORE_EMULATOR_HOST esta definido, se conecta al emulador local sin credenciales.
 */
const admin = require('firebase-admin');

if (!admin.apps.length) {
    if (process.env.FIRESTORE_EMULATOR_HOST) {
        admin.initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || 'demo-temuco-limpio' });
    } else {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
            }),
        });
    }
}

const db = admin.firestore();
const auth = admin.auth();

async function verifyRequest(req) {
    const authHeader = req.headers.authorization || '';
    const match = authHeader.match(/^Bearer (.+)$/);
    if (!match) {
        const err = new Error('Falta el token de autenticación');
        err.status = 401;
        throw err;
    }
    return auth.verifyIdToken(match[1]);
}

async function requireAdmin(req) {
    const decoded = await verifyRequest(req);
    const userDoc = await db.collection('users').doc(decoded.uid).get();
    const profile = userDoc.exists ? userDoc.data() : null;
    if (!profile || profile.role !== 'admin') {
        const err = new Error('Se requieren permisos de administrador');
        err.status = 403;
        throw err;
    }
    return { uid: decoded.uid, profile };
}

module.exports = { admin, db, auth, verifyRequest, requireAdmin };
