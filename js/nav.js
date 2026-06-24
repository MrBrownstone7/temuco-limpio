/* Barra de navegacion inferior compartida entre pantallas (Mapa, Reciclar, Perfil) */
const NAV_ITEMS = [
    { key: 'mapa', label: 'Mapa', icon: 'fa-location-dot', href: 'prueba.html' },
    { key: 'reciclar', label: 'Reciclar', icon: 'fa-recycle', href: 'reciclaje.html' },
    { key: 'perfil', label: 'Perfil', icon: 'fa-user', href: 'perfil.html' },
];

function renderBottomNav(activeKey) {
    const nav = document.getElementById('bottom-nav');
    if (!nav) return;

    nav.innerHTML = NAV_ITEMS.map(item => {
        const isActive = item.key === activeKey;
        const colorClass = isActive ? 'text-brand-green' : 'text-gray-400';
        const pillClass = isActive ? 'bg-green-50' : '';
        return `
            <a href="${item.href}" class="flex flex-col items-center justify-center gap-1 flex-1 py-1.5 rounded-xl ${pillClass} ${colorClass} transition">
                <i class="fa-solid ${item.icon} text-lg"></i>
                <span class="text-xs font-medium">${item.label}</span>
            </a>
        `;
    }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    renderBottomNav(document.body.dataset.activeNav);
});
