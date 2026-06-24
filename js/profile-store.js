/* CRUD del perfil de usuario en Firestore (coleccion "users", doc id = uid) */
const DEFAULT_PROFILE_FIELDS = {
    address: 'Av. Alemania 1234, Temuco',
    lat: -38.7359,
    lng: -72.5904,
    sector: 'Centro',
    notifPush: true,
    notifProximity: true,
    proximityRadius: 500,
    role: 'user',
};

async function ensureUserProfile(user) {
    const ref = db.collection('users').doc(user.uid);
    const snap = await ref.get();
    if (snap.exists) {
        return { uid: user.uid, ...snap.data() };
    }

    const profile = {
        name: user.displayName || (user.email ? user.email.split('@')[0] : 'Usuario'),
        email: user.email,
        ...DEFAULT_PROFILE_FIELDS,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    };
    await ref.set(profile);
    return { uid: user.uid, ...profile };
}

function updateProfile(uid, partial) {
    return db.collection('users').doc(uid).set(partial, { merge: true });
}

function subscribeProfile(uid, callback) {
    return db.collection('users').doc(uid).onSnapshot(snap => {
        if (snap.exists) callback({ uid, ...snap.data() });
    });
}
