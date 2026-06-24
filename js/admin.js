/* Panel admin de flota (RF04): listado en vivo + alta/edicion/eliminacion via /api/vehicles */
document.addEventListener('DOMContentLoaded', async () => {
    let session;
    try {
        session = await requireAuth();
    } catch (err) {
        return;
    }
    const { user } = session;

    const bootstrapPanel = document.getElementById('bootstrap-panel');
    const adminPanel = document.getElementById('admin-panel');
    const listEl = document.getElementById('vehicle-list');
    const bannerEl = document.getElementById('banner');
    const seedBtn = document.getElementById('seed-btn');
    const addBtn = document.getElementById('add-vehicle-btn');

    function showPanelFor(profile) {
        const isAdmin = profile.role === 'admin';
        bootstrapPanel.style.display = isAdmin ? 'none' : 'flex';
        adminPanel.style.display = isAdmin ? 'flex' : 'none';
    }

    showPanelFor(session.profile);
    subscribeProfile(user.uid, showPanelFor);
    const modal = document.getElementById('vehicle-modal');
    const modalBackdrop = document.getElementById('vehicle-modal-backdrop');
    const modalTitle = document.getElementById('vehicle-modal-title');
    const form = document.getElementById('vehicle-form');
    const formError = document.getElementById('vehicle-form-error');
    const cancelBtn = document.getElementById('cancel-vehicle-btn');

    const idInput = document.getElementById('vehicle-id');
    const plateInput = document.getElementById('vehicle-plate');
    const modelInput = document.getElementById('vehicle-model');
    const sectorSelect = document.getElementById('vehicle-sector');
    const gpsInput = document.getElementById('vehicle-gps');

    sectorSelect.innerHTML = SECTORS.map(sector => `<option value="${sector}">${sector}</option>`).join('');

    function showBanner(message, type) {
        bannerEl.textContent = message;
        bannerEl.className = `mx-4 mt-3 text-sm rounded-lg px-3 py-2 shrink-0 ${type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-brand-green border border-green-200'}`;
    }

    async function callApi(method, path, body) {
        const token = await user.getIdToken();
        const response = await fetch(path, {
            method,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: body ? JSON.stringify(body) : undefined,
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.error || 'Error en la solicitud');
        }
        return data;
    }

    function openModal({ id, plate, model, sector, gpsModuleId } = {}) {
        idInput.value = id || '';
        plateInput.value = plate || '';
        modelInput.value = model || '';
        sectorSelect.value = sector || SECTORS[0];
        gpsInput.value = gpsModuleId || '';
        modalTitle.textContent = id ? 'Editar camión' : 'Nuevo camión';
        formError.classList.add('hidden');
        modal.classList.remove('hidden');
    }

    function closeModal() {
        modal.classList.add('hidden');
        form.reset();
    }

    addBtn.addEventListener('click', () => openModal());
    cancelBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', closeModal);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        formError.classList.add('hidden');

        const payload = {
            plate: plateInput.value.trim(),
            model: modelInput.value.trim(),
            sector: sectorSelect.value,
            gpsModuleId: gpsInput.value.trim(),
        };

        try {
            if (idInput.value) {
                await callApi('PUT', `/api/vehicles?id=${idInput.value}`, payload);
            } else {
                await callApi('POST', '/api/vehicles', payload);
            }
            closeModal();
        } catch (err) {
            formError.textContent = err.message;
            formError.classList.remove('hidden');
        }
    });

    seedBtn.addEventListener('click', async () => {
        try {
            const result = await callApi('POST', '/api/seed-demo');
            showBanner(`Listo: ${result.vehiclesCreated} camión(es) de ejemplo creados.`, 'ok');
        } catch (err) {
            showBanner(err.message, 'error');
        }
        bannerEl.classList.remove('hidden');
    });

    function renderVehicles(vehicles) {
        if (vehicles.length === 0) {
            listEl.innerHTML = `<div class="text-center text-gray-400 py-10">
                    <i class="fa-solid fa-truck text-3xl mb-2"></i>
                    <p class="text-sm">Aún no hay camiones registrados.</p>
                    <p class="text-xs mt-1">Usa "Sembrar demo" o agrega uno manualmente.</p>
                </div>`;
            return;
        }

        listEl.innerHTML = vehicles.map(v => {
            const lastUpdate = v.lastUpdate && v.lastUpdate.toDate ? v.lastUpdate.toDate().toLocaleTimeString('es-CL') : '--';
            return `
                <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                    <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                            <h3 class="font-bold text-gray-800 truncate">${v.plate}</h3>
                            <p class="text-xs text-gray-500">${v.model || 'Camión Recolector'} · Sector ${v.sector}</p>
                        </div>
                        <span class="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${v.active ? 'bg-green-100 text-brand-green' : 'bg-gray-200 text-gray-500'}">${v.active ? 'Activo' : 'Inactivo'}</span>
                    </div>
                    <p class="text-xs text-gray-400 mt-2"><i class="fa-solid fa-satellite-dish mr-1"></i>${v.gpsModuleId || 'Sin módulo GPS'} · última posición ${lastUpdate}</p>
                    <div class="flex items-center gap-2 mt-3">
                        <button data-action="edit" data-id="${v.id}" class="flex-1 text-sm font-semibold py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">Editar</button>
                        <button data-action="toggle" data-id="${v.id}" data-active="${v.active}" class="flex-1 text-sm font-semibold py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">${v.active ? 'Desactivar' : 'Activar'}</button>
                        <button data-action="delete" data-id="${v.id}" class="text-sm font-semibold py-1.5 px-3 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">Eliminar</button>
                    </div>
                </div>
            `;
        }).join('');

        listEl.querySelectorAll('[data-action="edit"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const vehicle = vehicles.find(v => v.id === btn.dataset.id);
                if (vehicle) openModal(vehicle);
            });
        });

        listEl.querySelectorAll('[data-action="toggle"]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const active = btn.dataset.active === 'true';
                try {
                    await callApi('PUT', `/api/vehicles?id=${btn.dataset.id}`, { active: !active });
                } catch (err) {
                    showBanner(err.message, 'error');
                    bannerEl.classList.remove('hidden');
                }
            });
        });

        listEl.querySelectorAll('[data-action="delete"]').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (!window.confirm('¿Eliminar este camión de la flota?')) return;
                try {
                    await callApi('DELETE', `/api/vehicles?id=${btn.dataset.id}`);
                } catch (err) {
                    showBanner(err.message, 'error');
                    bannerEl.classList.remove('hidden');
                }
            });
        });
    }

    db.collection('vehicles').orderBy('plate').onSnapshot(snap => {
        const vehicles = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderVehicles(vehicles);
    });
});
