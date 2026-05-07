'use client';
import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const customIcon = new L.DivIcon({
  html: `<div style="background:#1a2744;width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #D4AF37;display:flex;align-items:center;justify-content:center;">
    <span style="transform:rotate(45deg);font-size:14px;">🏯</span>
  </div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

interface Props {
  monasteries: any[];
  onSelect: (m: any) => void;
}

export default function MapView({ monasteries, onSelect }: Props) {
  return (
    <MapContainer center={[27.5, 88.5]} zoom={9} style={{ height: '100%', width: '100%' }} className="z-0">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {monasteries.map((m) => {
        // Support both raw Supabase fields and mapped fields
        const lat = m.latitude ?? m.coordinates?.lat;
        const lng = m.longitude ?? m.coordinates?.lng;
        const id = m.id ?? m._id;
        if (!lat || !lng) return null;
        return (
          <Marker
            key={id}
            position={[lat, lng]}
            icon={customIcon}
            eventHandlers={{ click: () => onSelect(m) }}
          >
            <Popup>
              <div className="text-sm font-bold">{m.name}</div>
              <div className="text-xs text-gray-500">{m.region || m.location?.region} Sikkim</div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
