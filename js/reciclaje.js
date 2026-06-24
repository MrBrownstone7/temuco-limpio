/* Logica de filtros/orden/listado para reciclaje.html (datos en js/recycling-data.js) */
const CATEGORY_FILTERS = ['Todos', 'Plástico', 'Vidrio', 'Electrónicos', 'Cartón'];

let activeCategory = 'Todos';
let activeSort = null;

document.addEventListener('DOMContentLoaded', async () => {
    try {
        await requireAuth();
    } catch (err) {
        return;
    }

    renderCategoryFilters();
    renderSortChips();
    renderPoints();

    document.getElementById('close-detail-modal').addEventListener('click', closeDetailModal);
    document.getElementById('detail-modal-backdrop').addEventListener('click', closeDetailModal);
});

function renderCategoryFilters() {
    const container = document.getElementById('category-filters');
    container.innerHTML = CATEGORY_FILTERS.map(cat => {
        const isActive = cat === activeCategory;
        const classes = isActive
            ? 'bg-white text-brand-green'
            : 'bg-green-700/40 text-white';
        return `<button data-category="${cat}" class="category-chip shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition ${classes}">${cat}</button>`;
    }).join('');

    container.querySelectorAll('.category-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            activeCategory = btn.dataset.category;
            renderCategoryFilters();
            renderPoints();
        });
    });
}

function renderSortChips() {
    const sorts = [
        { key: 'distance', label: 'Cercanía', icon: 'fa-location-dot text-rose-500' },
        { key: 'rating', label: 'Valoración', icon: 'fa-star text-amber-400' },
    ];

    const container = document.getElementById('sort-chips');
    container.innerHTML = sorts.map(sort => {
        const isActive = sort.key === activeSort;
        const classes = isActive
            ? 'bg-green-50 border-brand-green text-brand-green'
            : 'bg-white border-gray-200 text-gray-600';
        return `<button data-sort="${sort.key}" class="sort-chip flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${classes} shadow-sm transition">
                    <i class="fa-solid ${sort.icon}"></i>${sort.label}
                </button>`;
    }).join('');

    container.querySelectorAll('.sort-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            activeSort = activeSort === btn.dataset.sort ? null : btn.dataset.sort;
            renderSortChips();
            renderPoints();
        });
    });
}

function getFilteredPoints() {
    let points = activeCategory === 'Todos'
        ? [...RECYCLING_POINTS]
        : RECYCLING_POINTS.filter(p => p.categories.includes(activeCategory));

    if (activeSort === 'distance') {
        points.sort((a, b) => a.distance - b.distance);
    } else if (activeSort === 'rating') {
        points.sort((a, b) => b.rating - a.rating);
    }

    return points;
}

function renderPoints() {
    const points = getFilteredPoints();
    document.getElementById('points-count').innerText = `${points.length} punto${points.length === 1 ? '' : 's'} encontrado${points.length === 1 ? '' : 's'}`;

    const list = document.getElementById('points-list');

    if (points.length === 0) {
        list.innerHTML = `<div class="text-center text-gray-400 py-10">
                <i class="fa-solid fa-box-open text-3xl mb-2"></i>
                <p class="text-sm">No hay puntos para este filtro.</p>
            </div>`;
        return;
    }

    list.innerHTML = points.map(point => {
        const statusClasses = point.open ? 'bg-green-100 text-brand-green' : 'bg-gray-200 text-gray-500';
        const statusLabel = point.open ? 'Abierto' : 'Cerrado';
        const tags = point.categories.map(cat => {
            const tagClasses = CATEGORY_TAG_STYLES[cat] || 'bg-gray-100 text-gray-600';
            return `<span class="text-xs font-medium px-2 py-0.5 rounded-full ${tagClasses}">${cat}</span>`;
        }).join('');

        return `
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <div class="flex items-start gap-3">
                    <div class="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-brand-green shrink-0">
                        <i class="fa-solid fa-recycle text-xl"></i>
                    </div>
                    <div class="flex-grow min-w-0">
                        <div class="flex items-start justify-between gap-2">
                            <h3 class="font-bold text-gray-800 leading-tight text-sm min-w-0 truncate">${point.name}</h3>
                            <span class="text-xs font-semibold px-2 py-0.5 rounded-full ${statusClasses} shrink-0">${statusLabel}</span>
                        </div>
                        <p class="text-xs text-gray-500 mt-0.5"><i class="fa-solid fa-location-dot mr-1"></i>${point.address}</p>
                    </div>
                </div>

                <div class="flex flex-wrap gap-1.5 mt-3">${tags}</div>

                <div class="flex items-center justify-between mt-3">
                    <div class="flex items-center gap-1 text-sm text-gray-600">
                        <i class="fa-solid fa-star text-amber-400"></i>
                        <span class="font-semibold">${point.rating}</span>
                        <span class="text-gray-400 mx-1">·</span>
                        <span>${point.distance} m</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <a href="${googleMapsDirectionsUrl(point.lat, point.lng)}" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg text-sm font-semibold border border-blue-200 text-blue-600 hover:bg-blue-50 transition">
                            <i class="fa-solid fa-diamond-turn-right mr-1"></i>Ir
                        </a>
                        <button data-point-id="${point.id}" class="detail-btn px-3 py-1.5 rounded-lg text-sm font-semibold bg-brand-green text-white hover:bg-green-700 transition">
                            Detalles
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    list.querySelectorAll('.detail-btn').forEach(btn => {
        btn.addEventListener('click', () => openDetailModal(Number(btn.dataset.pointId)));
    });
}

function openDetailModal(pointId) {
    const point = RECYCLING_POINTS.find(p => p.id === pointId);
    if (!point) return;

    document.getElementById('detail-modal-title').innerText = point.name;
    document.getElementById('detail-modal-address').innerText = point.address;
    document.getElementById('detail-modal-status').innerText = point.open ? 'Abierto ahora' : 'Cerrado';
    document.getElementById('detail-modal-status').className = point.open
        ? 'text-sm font-semibold text-brand-green'
        : 'text-sm font-semibold text-gray-500';
    document.getElementById('detail-modal-rating').innerText = point.rating;
    document.getElementById('detail-modal-tags').innerHTML = point.categories
        .map(cat => `<span class="text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_TAG_STYLES[cat] || 'bg-gray-100 text-gray-600'}">${cat}</span>`)
        .join('');

    document.getElementById('detail-modal').classList.remove('hidden');
}

function closeDetailModal() {
    document.getElementById('detail-modal').classList.add('hidden');
}
