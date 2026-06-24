/* Datos simulados de puntos de reciclaje, compartidos entre reciclaje.html y la pestaña Mapa */
const RECYCLING_POINTS = [
    { id: 1, name: 'Eco Plaza Aníbal Pinto', address: 'Plaza de Armas, Temuco', categories: ['Electrónicos', 'Pilas', 'Metal'], distance: 850, rating: 4.6, open: true, lat: -38.7396, lng: -72.5901 },
    { id: 2, name: 'Eco Centro Lircay', address: 'Av. Lircay 890', categories: ['Electrónicos', 'Plástico'], distance: 980, rating: 4.4, open: true, lat: -38.7280, lng: -72.6005 },
    { id: 3, name: 'Punto Limpio Estadio', address: 'Estadio Municipal, Temuco', categories: ['Plástico', 'Cartón'], distance: 420, rating: 4.2, open: true, lat: -38.7310, lng: -72.5850 },
    { id: 4, name: 'Batea Centro', address: 'Calle Prat 550', categories: ['Vidrio', 'Plástico'], distance: 610, rating: 3.9, open: false, lat: -38.7400, lng: -72.5950 },
    { id: 5, name: 'Punto Reciclaje San Martín', address: 'Av. San Martín 1200', categories: ['Vidrio', 'Cartón'], distance: 1200, rating: 4.1, open: true, lat: -38.7380, lng: -72.5800 },
];

const CATEGORY_TAG_STYLES = {
    'Plástico': 'bg-blue-100 text-blue-700',
    'Vidrio': 'bg-teal-100 text-teal-700',
    'Electrónicos': 'bg-purple-100 text-purple-700',
    'Pilas': 'bg-rose-100 text-rose-700',
    'Metal': 'bg-gray-200 text-gray-700',
    'Cartón': 'bg-amber-100 text-amber-700',
};

function googleMapsDirectionsUrl(lat, lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
