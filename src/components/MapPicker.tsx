import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface Props {
  lat: number;
  lng: number;
  radius: number;
  userLat?: number;
  userLng?: number;
  onChange: (lat: number, lng: number) => void;
}

export default function MapPicker({ lat, lng, radius, userLat, userLng, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const userDotRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const icon = L.divIcon({
      className: '',
      html: `<div style="width:28px;height:28px;background:#007aff;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const marker = L.marker([lat, lng], { icon, draggable: true }).addTo(map);
    const circle = L.circle([lat, lng], {
      radius,
      color: '#007aff',
      fillColor: '#007aff',
      fillOpacity: 0.12,
      weight: 2,
      interactive: false,
    }).addTo(map);

    marker.on('dragend', () => {
      const p = marker.getLatLng();
      circle.setLatLng(p);
      onChange(p.lat, p.lng);
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      circle.setLatLng(e.latlng);
      onChange(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;
    circleRef.current = circle;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
      userDotRef.current = null;
    };
  }, []);

  useEffect(() => {
    circleRef.current?.setRadius(radius);
  }, [radius]);

  useEffect(() => {
    if (!markerRef.current || !circleRef.current) return;
    const ll = L.latLng(lat, lng);
    markerRef.current.setLatLng(ll);
    circleRef.current.setLatLng(ll);
    // Don't call setView here — it fights with user dragging
  }, [lat, lng]);

  // User location dot via CircleMarker (reliable, no HTML injection)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || userLat === undefined || userLng === undefined) return;

    const latlng: L.LatLngExpression = [userLat, userLng];

    if (userDotRef.current) {
      userDotRef.current.setLatLng(latlng);
    } else {
      userDotRef.current = L.circleMarker(latlng, {
        radius: 7,
        color: 'white',
        weight: 2.5,
        fillColor: '#007aff',
        fillOpacity: 1,
        interactive: false,
        zIndexOffset: 1000,
      } as L.CircleMarkerOptions).addTo(map);
    }
  }, [userLat, userLng]);

  return <div ref={containerRef} className="w-full h-full" />;
}
