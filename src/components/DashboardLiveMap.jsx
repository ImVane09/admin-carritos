import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CARRITO_MARKER_BASE64 } from './carritoMarkerBase64';

const DEFAULT_CENTER = [-0.9525, -80.7450];

// Icono personalizado con la imagen real del carrito (golf cart)
const driverIcon = L.icon({
  iconUrl: CARRITO_MARKER_BASE64,
  iconSize: [38, 38], // Tamaño adecuado para visibilidad premium
  iconAnchor: [19, 19], // Anclar al centro del carrito
  popupAnchor: [0, -19],
});

const destinationIcon = L.divIcon({
  html: '<div style="width:14px;height:14px;border-radius:50%;background:#f57c00;border:2px solid #fff;box-shadow:0 0 0 2px rgba(245,124,0,.16);"></div>',
  className: '',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const DEFAULT_ZOOM = 16;
const FIT_BOUNDS_PADDING = [35, 35];
const FIT_BOUNDS_MAX_ZOOM = 17;
const MAINTENANCE_STATUS = 'maintenance';

function toNumber(value) {
  const parsed = typeof value === 'number' ? value : Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

// Names come from user input: building text nodes (never HTML strings) prevents script injection in popups.
function buildPopupContent(title, subtitle) {
  const container = document.createElement('div');
  const titleElement = document.createElement('strong');
  titleElement.textContent = title;
  container.appendChild(titleElement);
  if (subtitle) {
    container.appendChild(document.createElement('br'));
    container.appendChild(document.createTextNode(subtitle));
  }
  return container;
}

function getDriverStatusText(driver) {
  return driver.is_online ? 'En línea' : 'Sin ubicación';
}

function getDriverPosition(driver) {
  const latitude = toNumber(driver.latitude ?? driver.lat);
  const longitude = toNumber(driver.longitude ?? driver.lng);
  return latitude === null || longitude === null ? null : [latitude, longitude];
}

function upsertDriverMarker(driverMarkers, layer, driver, position) {
  const popupContent = buildPopupContent(driver.name || 'Conductor', getDriverStatusText(driver));
  const existingMarker = driverMarkers.get(driver.id);

  if (existingMarker) {
    existingMarker.setLatLng(position);
    existingMarker.getPopup()?.setContent(popupContent);
    return;
  }

  const newMarker = L.marker(position, { icon: driverIcon }).addTo(layer).bindPopup(popupContent);
  driverMarkers.set(driver.id, newMarker);
}

function syncDriverMarkers(driverMarkers, layer, drivers) {
  const positionedDriverIds = new Set();
  const positions = [];

  drivers.forEach((driver) => {
    // A driver on maintenance is not providing service: it stays in the side panel but is taken off the map,
    // and the marker sweep below removes the one it already had.
    if (driver.vehicle?.status === MAINTENANCE_STATUS) return;

    const position = getDriverPosition(driver);
    if (!position) return;
    positionedDriverIds.add(driver.id);
    positions.push(position);
    upsertDriverMarker(driverMarkers, layer, driver, position);
  });

  driverMarkers.forEach((marker, driverId) => {
    if (positionedDriverIds.has(driverId)) return;
    layer.removeLayer(marker);
    driverMarkers.delete(driverId);
  });

  return positions;
}

function drawDestinations(layer, destinations) {
  layer.clearLayers();
  const positions = [];

  destinations.forEach((destination) => {
    const position = getDriverPosition(destination);
    if (!position) return;
    L.marker(position, { icon: destinationIcon })
      .addTo(layer)
      .bindPopup(buildPopupContent(destination.name || destination.nombre || 'Destino'));
    positions.push(position);
  });

  return positions;
}

export default function DashboardLiveMap({ drivers = [], destinations = [], center = DEFAULT_CENTER }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const destinationLayerRef = useRef(null);
  const driverLayerRef = useRef(null);
  const driverMarkersRef = useRef(new Map());
  const hasCenteredRef = useRef(false);

  const centerOnFirstContent = (positions) => {
    if (positions.length === 0 || hasCenteredRef.current || !mapRef.current) return;
    mapRef.current.fitBounds(positions, { padding: FIT_BOUNDS_PADDING, maxZoom: FIT_BOUNDS_MAX_ZOOM });
    hasCenteredRef.current = true;
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return undefined;
    }

    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
      doubleClickZoom: false,
    }).setView(center, DEFAULT_ZOOM);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    destinationLayerRef.current = L.layerGroup().addTo(map);
    driverLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    const driverMarkers = driverMarkersRef.current;
    return () => {
      window.clearTimeout(timer);
      map.off();
      map.remove();
      mapRef.current = null;
      destinationLayerRef.current = null;
      driverLayerRef.current = null;
      driverMarkers.clear();
    };
  }, [center]);

  useEffect(() => {
    if (!destinationLayerRef.current) return;
    centerOnFirstContent(drawDestinations(destinationLayerRef.current, destinations));
  }, [destinations]);

  // Markers are moved in place (not recreated) so open popups survive each live location update.
  useEffect(() => {
    if (!driverLayerRef.current) return;
    centerOnFirstContent(syncDriverMarkers(driverMarkersRef.current, driverLayerRef.current, drivers));
  }, [drivers]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        minHeight: '440px',
        height: '100%',
        borderRadius: '1rem',
        overflow: 'hidden',
        border: '1px solid var(--border-color)',
      }}
    />
  );
}
