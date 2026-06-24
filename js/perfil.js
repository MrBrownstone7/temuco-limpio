/* Logica de la pantalla de Perfil: notificaciones, direccion (anclada al mapa), sector y cierre de sesion (SECTORS en js/sectors.js) */
document.addEventListener('DOMContentLoaded', async () => {
    let session;
    try {
        session = await requireAuth();
    } catch (err) {
        return;
    }
    const { user, profile } = session;

    const nameDisplay = document.getElementById('profile-name');
    const emailDisplay = document.getElementById('profile-email');
    const sectorSelect = document.getElementById('sector-select');
    const addressInput = document.getElementById('address-input');
    const pushToggle = document.getElementById('toggle-push');
    const proximityToggle = document.getElementById('toggle-proximity');
    const radiusInput = document.getElementById('proximity-radius');
    const saveToast = document.getElementById('save-toast');
    const logoutBtn = document.getElementById('logout-btn');
    const adminLink = document.getElementById('admin-link');

    nameDisplay.innerText = profile.name;
    emailDisplay.innerText = profile.email;

    if (profile.role === 'admin') {
        adminLink.style.display = 'flex';
    }

    sectorSelect.innerHTML = SECTORS.map(sector =>
        `<option value="${sector}" ${sector === profile.sector ? 'selected' : ''}>${sector}</option>`
    ).join('');

    addressInput.value = profile.address;
    pushToggle.checked = profile.notifPush;
    proximityToggle.checked = profile.notifProximity;
    radiusInput.value = profile.proximityRadius;
    radiusInput.disabled = !profile.notifProximity;

    let currentLat = profile.lat;
    let currentLng = profile.lng;

    let toastTimeout;
    function flashSaved() {
        saveToast.classList.remove('opacity-0', 'translate-y-2');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => saveToast.classList.add('opacity-0', 'translate-y-2'), 1600);
    }

    function persist() {
        updateProfile(user.uid, {
            address: addressInput.value.trim(),
            sector: sectorSelect.value,
            notifPush: pushToggle.checked,
            notifProximity: proximityToggle.checked,
            proximityRadius: Number(radiusInput.value) || 500,
            lat: currentLat,
            lng: currentLng,
        }).then(flashSaved);
    }

    pushToggle.addEventListener('change', persist);
    proximityToggle.addEventListener('change', () => {
        radiusInput.disabled = !proximityToggle.checked;
        persist();
    });
    radiusInput.addEventListener('change', persist);
    addressInput.addEventListener('change', persist);
    sectorSelect.addEventListener('change', persist);

    const addressMap = L.map('address-map', {
        zoomControl: false,
        attributionControl: false,
        dragging: true,
    }).setView([currentLat, currentLng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
    }).addTo(addressMap);

    const homeIcon = L.divIcon({
        html: '<div class="custom-icon-wrapper"><i class="fa-solid fa-house text-brand-green text-lg"></i></div>',
        className: 'dummy-class',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
    });

    const homeMarker = L.marker([currentLat, currentLng], { icon: homeIcon, draggable: true }).addTo(addressMap);

    homeMarker.on('dragend', () => {
        const { lat, lng } = homeMarker.getLatLng();
        currentLat = lat;
        currentLng = lng;
        persist();
    });

    logoutBtn.addEventListener('click', () => {
        const confirmed = window.confirm('¿Seguro que deseas cerrar sesión?');
        if (!confirmed) return;
        logout();
    });
});
