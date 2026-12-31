import './leaflet-globals';
import React from 'react';
import { MapContainer, TileLayer, CircleMarker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const ClickHandler = ({ enabled, onPick }) => {
  useMapEvents({
    click(e) {
      if (enabled && onPick) {
        onPick({ latitude: e.latlng.lat, longitude: e.latlng.lng });
      }
    },
  });
  return null;
};

const LocationPickerMap = ({ coords, interactive = false, onPick }) => {
  const center = coords ? [coords.latitude, coords.longitude] : [12.9141, 74.856];

  return (
    <div
      style={{
        height: '220px',
        width: '100%',
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid var(--border-color)',
      }}
    >
      <MapContainer center={center} zoom={15} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler enabled={interactive} onPick={onPick} />
        {coords && (
          <CircleMarker
            center={[coords.latitude, coords.longitude]}
            radius={10}
            fillColor="#0f766e"
            color="#ffffff"
            weight={3}
            fillOpacity={1}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default LocationPickerMap;
