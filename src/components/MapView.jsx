import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // <-- Importación CRÍTICA del CSS

// ─── Fix del bug clásico de iconos de Leaflet en Vite/Webpack ────────────────
const createDefaultIcon = () =>
  L.divIcon({
    className: '',
    html: `
      <div style="
        width: 28px; height: 28px;
        background: #1e3a8a;
        border: 3px solid #fff;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 8px; height: 8px;
          background: #fff;
          border-radius: 50%;
          transform: rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  });

const DEFAULT_ICON = createDefaultIcon();

// ─── Sub-componente: re-centra el mapa cuando cambian las coordenadas ─────────
const RecenterMap = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView([center.lat, center.lng], zoom, { animate: true, duration: 0.6 });
    }
  }, [center, zoom, map]);
  return null;
};

const MapView = ({
  center = { lat: 40.4168, lng: -3.7038 },
  zoom = 11,
  markers = [],
  className = 'w-full h-full',
  onMarkerClick,
}) => {
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={zoom}
      scrollWheelZoom={true}
      className={className}
      style={{ minHeight: '200px' }}
      zoomControl={true}
    >
      {/* ── Tiles de OpenStreetMap (100% gratuitos) ──────────────────────── */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <RecenterMap center={center} zoom={zoom} />

      {/* ── Marcadores ───────────────────────────────────────────────────── */}
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={[marker.position.lat, marker.position.lng]}
          icon={DEFAULT_ICON}
          eventHandlers={{
            click: () => onMarkerClick?.(marker),
          }}
        >
          <Popup>
            <div className="min-w-[120px]">
              <p className="font-bold text-blue-900 text-sm leading-tight">
                {marker.title}
              </p>
              {marker.subtitle && (
                <p className="text-xs text-gray-600 mt-0.5">{marker.subtitle}</p>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapView;
