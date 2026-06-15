import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Reminder, UserLocation } from '../types';

interface Props {
  reminders: Reminder[];
  userLocation: UserLocation | null;
  onSelect: (id: string) => void;
}

export default function MapView({ reminders, userLocation, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const reminderLayerRef = useRef<L.LayerGroup | null>(null);
  const userDotRef = useRef<L.CircleMarker | null>(null);
  const userAccRef = useRef<L.Circle | null>(null);
  const centeredRef = useRef(false);

  // Init map once
  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [50.4501, 30.5234],
      zoom: 13,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    reminderLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      reminderLayerRef.current = null;
      userDotRef.current = null;
      userAccRef.current = null;
      centeredRef.current = false;
    };
  }, []);

  // Redraw reminder markers when list changes
  useEffect(() => {
    const layer = reminderLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    reminders.forEach(r => {
      const color = r.enabled ? '#007aff' : '#8e8e93';

      L.circle([r.lat, r.lng], {
        radius: r.radius,
        color,
        fillColor: color,
        fillOpacity: 0.12,
        weight: 2,
        interactive: false,
      }).addTo(layer);

      const icon = L.divIcon({
        className: '',
        html: `<div style="width:26px;height:26px;background:${color};border:2.5px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.25);cursor:pointer;display:flex;align-items:center;justify-content:center">
          <svg width="12" height="12" fill="white" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
        </div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });

      L.marker([r.lat, r.lng], { icon }).addTo(layer).on('click', () => onSelect(r.id));
    });
  }, [reminders]);

  // Draw / update user location using CircleMarker (no divIcon, always visible)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userLocation) return;

    const latlng: L.LatLngExpression = [userLocation.lat, userLocation.lng];

    if (userDotRef.current) {
      userDotRef.current.setLatLng(latlng);
      userAccRef.current?.setLatLng(latlng).setRadius(Math.min(userLocation.accuracy, 300));
    } else {
      userAccRef.current = L.circle(latlng, {
        radius: Math.min(userLocation.accuracy, 300),
        color: '#007aff',
        fillColor: '#007aff',
        fillOpacity: 0.1,
        weight: 1,
        interactive: false,
      }).addTo(map);

      userDotRef.current = L.circleMarker(latlng, {
        radius: 8,
        color: 'white',
        weight: 3,
        fillColor: '#007aff',
        fillOpacity: 1,
        interactive: false,
      }).addTo(map);
    }

    if (!centeredRef.current) {
      map.setView(latlng, 15);
      centeredRef.current = true;
    }
  }, [userLocation]);

  const recenter = () => {
    if (mapRef.current && userLocation) {
      mapRef.current.setView([userLocation.lat, userLocation.lng], 15);
    }
  };

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      {userLocation && (
        <button
          onClick={recenter}
          className="absolute bottom-14 right-3 z-[1000] w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform border border-[#e5e5ea]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#007aff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" fill="#007aff" stroke="none"/>
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
            <circle cx="12" cy="12" r="7"/>
          </svg>
        </button>
      )}
    </div>
  );
}
