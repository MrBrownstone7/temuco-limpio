/*
 * Arranque del panel admin: si todavia no existe ningun administrador, promueve
 * a quien llama este endpoint (primer usuario autenticado que lo invoque desde
 * admin.html) y crea 3 camiones de ejemplo en distintos sectores para probar RF04-RF07.
 * Es idempotente: si ya hay un admin distinto, devuelve 403; si los vehiculos demo
 * ya existen (por patente), no los duplica.
 */
const { db, verifyRequest } = require('./_firebaseAdmin');

const DEMO_VEHICLES = [
    { id: 'camion-centro', plate: 'AB-CD-12', sector: 'Centro', lat: -38.7250, lng: -72.6050, gpsModuleId: 'GPS-MOD-001' },
    { id: 'camion-labranza', plate: 'EF-GH-34', sector: 'Labranza', lat: -38.7050, lng: -72.6400, gpsModuleId: 'GPS-MOD-002' },
    { id: 'camion-amanecer', plate: 'IJ-KL-56', sector: 'Amanecer', lat: -38.7500, lng: -72.5700, gpsModuleId: 'GPS-MOD-003' },
];

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Método no permitido' });
        return;
    }

    let decoded;
    try {
        decoded = await verifyRequest(req);
    } catch (err) {
        res.status(err.status || 401).json({ error: err.message });
        return;
    }

    try {
        const usersRef = db.collection('users');
        const adminSnap = await usersRef.where('role', '==', 'admin').limit(1).get();

        const callerRef = usersRef.doc(decoded.uid);
        const callerSnap = await callerRef.get();
        const callerProfile = callerSnap.exists ? callerSnap.data() : null;
        const callerIsAdmin = callerProfile && callerProfile.role === 'admin';

        let becameAdmin = false;
        if (adminSnap.empty) {
            await callerRef.set({ role: 'admin' }, { merge: true });
            becameAdmin = true;
        } else if (!callerIsAdmin) {
            res.status(403).json({ error: 'Ya existe un administrador en el sistema. Pide que te asignen el rol.' });
            return;
        }

        const vehiclesRef = db.collection('vehicles');
        const existing = await vehiclesRef.get();
        const existingPlates = new Set(existing.docs.map(d => d.data().plate));

        const batch = db.batch();
        let created = 0;
        DEMO_VEHICLES.forEach(v => {
            if (!existingPlates.has(v.plate)) {
                batch.set(vehiclesRef.doc(v.id), {
                    plate: v.plate,
                    model: 'Camión Recolector',
                    sector: v.sector,
                    gpsModuleId: v.gpsModuleId,
                    active: true,
                    lastLat: v.lat,
                    lastLng: v.lng,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                });
                created++;
            }
        });
        if (created > 0) await batch.commit();

        res.status(200).json({ becameAdmin, vehiclesCreated: created });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
