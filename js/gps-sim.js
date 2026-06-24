/*
 * Inicializacion del mapa (Leaflet) y simulacion de movimiento del camion (RF06).
 * No existe hardware GPS real todavia: este cliente interpola la posicion del
 * camion de tu sector y la persiste en Firestore cada 5 segundos (RF05), como
 * reemplazo temporal de la senal real mientras no haya un modulo GPS conectado.
 */
document.addEventListener('DOMContentLoaded', async () => {
    let session;
    try {
        session = await requireAuth();
    } catch (err) {
        return;
    }
    const { profile } = session;

    const homeCoords = [profile.lat, profile.lng];

    const map = L.map('map', {
        zoomControl: false
    }).setView(homeCoords, 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const createCustomIcon = (iconClass, colorClass) => {
        return L.divIcon({
            html: `<div class="custom-icon-wrapper"><i class="${iconClass} ${colorClass} text-lg"></i></div>`,
            className: 'dummy-class',
            iconSize: [36, 36],
            iconAnchor: [18, 18],
            popupAnchor: [0, -18]
        });
    };

    const homeIcon = createCustomIcon('fa-solid fa-house', 'text-slate-700');
    const recycleIcon = createCustomIcon('fa-solid fa-recycle', 'text-brand-green');
    const truckIcon = createCustomIcon('fa-solid fa-truck', 'text-orange-500');

    L.marker(homeCoords, { icon: homeIcon })
        .addTo(map)
        .bindPopup('<b class="text-slate-700">Mi Hogar</b><br>Punto de recoleccion.')
        .openPopup();

    RECYCLING_POINTS.forEach(point => {
        L.marker([point.lat, point.lng], { icon: recycleIcon })
            .addTo(map)
            .bindPopup(`
                <b class="text-brand-green">${point.name}</b><br>${point.address}
                <br><a href="${googleMapsDirectionsUrl(point.lat, point.lng)}" target="_blank" rel="noopener" class="text-brand-green font-semibold">Ver en Maps</a>
            `);
    });

    const distanceDisplay = document.getElementById('distance-display');
    const plateDisplay = document.getElementById('vehicle-plate-display');

    const vehicle = await findVehicleForSector(profile.sector);
    if (!vehicle) {
        plateDisplay.innerText = 'Aún no hay un camión asignado a tu sector.';
        distanceDisplay.innerText = '--';
        return;
    }

    plateDisplay.innerText = `Camión en ruta (Patente: ${vehicle.plate})`;

    const truckStartCoords = [vehicle.lastLat, vehicle.lastLng];
    let currentTruckCoords = [...truckStartCoords];
    const truckMarker = L.marker(currentTruckCoords, { icon: truckIcon }).addTo(map);

    const calculateHaversineDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371e3;
        const phi1 = lat1 * Math.PI / 180;
        const phi2 = lat2 * Math.PI / 180;
        const deltaPhi = (lat2 - lat1) * Math.PI / 180;
        const deltaLambda = (lon2 - lon1) * Math.PI / 180;

        const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
                  Math.cos(phi1) * Math.cos(phi2) *
                  Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return Math.floor(R * c);
    };

    const proximityRadius = profile.proximityRadius;
    let notificationSent = false;
    let step = 0;
    const totalSteps = 100;

    persistVehiclePosition(vehicle.id, currentTruckCoords);
    const persistInterval = setInterval(() => {
        persistVehiclePosition(vehicle.id, currentTruckCoords);
    }, 5000);

    const simulationInterval = setInterval(() => {
        if (step >= totalSteps) {
            clearInterval(simulationInterval);
            clearInterval(persistInterval);
            persistVehiclePosition(vehicle.id, currentTruckCoords);
            distanceDisplay.innerText = "0";
            return;
        }

        currentTruckCoords[0] += (homeCoords[0] - truckStartCoords[0]) / totalSteps;
        currentTruckCoords[1] += (homeCoords[1] - truckStartCoords[1]) / totalSteps;

        truckMarker.setLatLng(currentTruckCoords);

        const currentDistance = calculateHaversineDistance(
            currentTruckCoords[0], currentTruckCoords[1],
            homeCoords[0], homeCoords[1]
        );

        distanceDisplay.innerText = currentDistance;

        if (currentDistance <= proximityRadius && !notificationSent && profile.notifProximity) {
            showToast();
            notificationSent = true;

            const bounds = L.latLngBounds([homeCoords, currentTruckCoords]);
            map.fitBounds(bounds, { padding: [50, 50] });
        }

        step++;
    }, 300);
});

async function findVehicleForSector(sector) {
    const vehiclesRef = db.collection('vehicles');

    const bySector = await vehiclesRef.where('sector', '==', sector).where('active', '==', true).limit(1).get();
    if (!bySector.empty) {
        const doc = bySector.docs[0];
        return { id: doc.id, ...doc.data() };
    }

    const anyActive = await vehiclesRef.where('active', '==', true).limit(1).get();
    if (!anyActive.empty) {
        const doc = anyActive.docs[0];
        return { id: doc.id, ...doc.data() };
    }

    return null;
}

function persistVehiclePosition(vehicleId, [lat, lng]) {
    const vehicleRef = db.collection('vehicles').doc(vehicleId);
    vehicleRef.set({
        lastLat: lat,
        lastLng: lng,
        lastUpdate: firebase.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    vehicleRef.collection('positions').add({
        lat,
        lng,
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
    });
}

function showToast() {
    const toast = document.getElementById('toast-notification');
    toast.classList.remove('-translate-y-[150%]', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
}

function hideToast() {
    const toast = document.getElementById('toast-notification');
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('-translate-y-[150%]', 'opacity-0');
}
