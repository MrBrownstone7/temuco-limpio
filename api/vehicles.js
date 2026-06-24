/*
 * CRUD de flota (RF04), restringido a administradores.
 * GET    -> lista los vehiculos
 * POST   -> crea un vehiculo            body: { plate, model, sector, gpsModuleId, lat, lng }
 * PUT    -> edita un vehiculo           query: ?id=...  body: campos a actualizar
 * DELETE -> elimina un vehiculo         query: ?id=...
 */
const { db, requireAdmin } = require('./_firebaseAdmin');

module.exports = async (req, res) => {
    try {
        await requireAdmin(req);
    } catch (err) {
        res.status(err.status || 401).json({ error: err.message });
        return;
    }

    try {
        if (req.method === 'GET') {
            const snap = await db.collection('vehicles').orderBy('plate').get();
            const vehicles = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            res.status(200).json({ vehicles });
            return;
        }

        if (req.method === 'POST') {
            const { plate, model, sector, gpsModuleId, lat, lng } = req.body || {};
            if (!plate || !sector) {
                res.status(400).json({ error: 'plate y sector son obligatorios' });
                return;
            }
            const docRef = await db.collection('vehicles').add({
                plate,
                model: model || 'Camión Recolector',
                sector,
                gpsModuleId: gpsModuleId || null,
                active: true,
                lastLat: typeof lat === 'number' ? lat : -38.7359,
                lastLng: typeof lng === 'number' ? lng : -72.5904,
                createdAt: new Date(),
                updatedAt: new Date(),
            });
            res.status(201).json({ id: docRef.id });
            return;
        }

        if (req.method === 'PUT') {
            const id = req.query.id;
            if (!id) {
                res.status(400).json({ error: 'Falta el id del vehículo' });
                return;
            }
            const updates = { ...req.body };
            delete updates.id;
            updates.updatedAt = new Date();
            await db.collection('vehicles').doc(id).set(updates, { merge: true });
            res.status(200).json({ ok: true });
            return;
        }

        if (req.method === 'DELETE') {
            const id = req.query.id;
            if (!id) {
                res.status(400).json({ error: 'Falta el id del vehículo' });
                return;
            }
            await db.collection('vehicles').doc(id).delete();
            res.status(200).json({ ok: true });
            return;
        }

        res.status(405).json({ error: 'Método no permitido' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
