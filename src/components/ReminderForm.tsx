import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Check, Search, X, Loader } from 'lucide-react';
import type { Reminder, UserLocation } from '../types';
import MapPicker from './MapPicker';

interface Props {
  initial?: Reminder;
  userLocation: UserLocation | null;
  onSave: (data: Omit<Reminder, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

interface GeoResult {
  display_name: string;
  lat: string;
  lon: string;
}

const RADIUS_OPTIONS = [50, 100, 200, 500, 1000];

export default function ReminderForm({ initial, userLocation, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [text, setText] = useState(initial?.text ?? '');
  const [lat, setLat] = useState(initial?.lat ?? userLocation?.lat ?? 50.4501);
  const [lng, setLng] = useState(initial?.lng ?? userLocation?.lng ?? 30.5234);
  const [radius, setRadius] = useState(initial?.radius ?? 200);
  const [enabled, setEnabled] = useState(initial?.enabled ?? true);

  // Address search state
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Set initial position from geolocation only once
  const initializedRef = useRef(!!initial || !!userLocation);
  useEffect(() => {
    if (initializedRef.current || !userLocation || initial) return;
    initializedRef.current = true;
    setLat(userLocation.lat);
    setLng(userLocation.lng);
  }, [userLocation]);

  // Debounced Nominatim search
  const handleQueryChange = (val: string) => {
    setQuery(val);
    setShowResults(false);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (val.trim().length < 3) { setResults([]); return; }

    searchTimeout.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&limit=5&accept-language=uk`,
          { headers: { 'Accept-Language': 'uk' } }
        );
        const data: GeoResult[] = await res.json();
        setResults(data);
        setShowResults(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 600);
  };

  const pickResult = (r: GeoResult) => {
    setLat(parseFloat(r.lat));
    setLng(parseFloat(r.lon));
    setQuery(r.display_name.split(',').slice(0, 2).join(','));
    setShowResults(false);
    setResults([]);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setShowResults(false);
  };

  const useMyLocation = () => {
    if (userLocation) {
      setLat(userLocation.lat);
      setLng(userLocation.lng);
      setQuery('');
      setShowResults(false);
    }
  };

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title: title.trim(), text: text.trim(), lat, lng, radius, enabled, triggered: false });
  };

  return (
    <div className="flex flex-col bg-[#f2f2f7]" style={{ maxHeight: '92dvh', height: '92dvh' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2 flex-shrink-0">
        <button onClick={onCancel} className="text-[#007aff] text-[17px]">Скасувати</button>
        <span className="text-[17px] font-semibold text-black">
          {initial ? 'Редагувати' : 'Нове нагадування'}
        </span>
        <button
          onClick={handleSave}
          disabled={!title.trim()}
          className="text-[17px] font-semibold text-[#007aff] disabled:opacity-30"
        >
          Готово
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-4 pb-10 space-y-5">
        {/* Title & text */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Назва нагадування"
            className="w-full px-4 py-3.5 text-[17px] placeholder-[#c7c7cc] outline-none border-b border-[#f2f2f7]"
          />
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Текст нагадування (необов'язково)"
            rows={2}
            className="w-full px-4 py-3 text-[17px] placeholder-[#c7c7cc] outline-none resize-none"
          />
        </div>

        {/* Place section */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[13px] font-semibold text-[#6d6d72] uppercase tracking-wide">Місце</span>
            <button
              onClick={useMyLocation}
              disabled={!userLocation}
              className="flex items-center gap-1 text-[#007aff] text-[13px] disabled:opacity-40"
            >
              <Navigation size={13} />
              Моє місце
            </button>
          </div>

          {/* Address search */}
          <div className="relative mb-2">
            <div className="flex items-center bg-white rounded-2xl shadow-sm overflow-hidden px-3 gap-2">
              {searching
                ? <Loader size={16} className="text-[#8e8e93] animate-spin flex-shrink-0" />
                : <Search size={16} className="text-[#8e8e93] flex-shrink-0" />
              }
              <input
                value={query}
                onChange={e => handleQueryChange(e.target.value)}
                onFocus={() => results.length > 0 && setShowResults(true)}
                placeholder="Пошук адреси…"
                className="flex-1 py-3 text-[15px] placeholder-[#c7c7cc] outline-none bg-transparent"
              />
              {query.length > 0 && (
                <button onClick={clearSearch} className="text-[#8e8e93] flex-shrink-0">
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Results dropdown */}
            {showResults && results.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-white rounded-2xl shadow-lg overflow-hidden border border-[#f2f2f7]">
                {results.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => pickResult(r)}
                    className={`w-full text-left px-4 py-3 text-[14px] text-black hover:bg-[#f2f2f7] active:bg-[#e5e5ea] ${
                      i < results.length - 1 ? 'border-b border-[#f2f2f7]' : ''
                    }`}
                  >
                    <span className="line-clamp-2">{r.display_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Map */}
          <div className="h-52 rounded-2xl overflow-hidden shadow-sm">
            <MapPicker
              lat={lat}
              lng={lng}
              radius={radius}
              userLat={userLocation?.lat}
              userLng={userLocation?.lng}
              onChange={(la, ln) => { setLat(la); setLng(ln); }}
            />
          </div>
          <p className="text-[12px] text-[#8e8e93] mt-1.5 px-1">
            Натисніть на карту або перетягніть маркер
          </p>
        </div>

        {/* Radius */}
        <div>
          <span className="text-[13px] font-semibold text-[#6d6d72] uppercase tracking-wide px-1">
            Радіус спрацювання
          </span>
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm mt-2">
            {RADIUS_OPTIONS.map((r, i) => (
              <button
                key={r}
                onClick={() => setRadius(r)}
                className={`w-full flex items-center justify-between px-4 py-3.5 text-[17px] ${
                  i < RADIUS_OPTIONS.length - 1 ? 'border-b border-[#f2f2f7]' : ''
                }`}
              >
                <span>{r < 1000 ? `${r} м` : `${r / 1000} км`}</span>
                {radius === r && <Check size={20} className="text-[#007aff]" />}
              </button>
            ))}
          </div>
        </div>

        {/* Active toggle */}
        <div className="bg-white rounded-2xl shadow-sm">
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="text-[17px]">Активне</span>
            <input
              type="checkbox"
              checked={enabled}
              onChange={e => setEnabled(e.target.checked)}
              className="ios-toggle"
            />
          </div>
        </div>

        {/* Coords */}
        <div className="bg-white rounded-2xl shadow-sm px-4 py-3">
          <div className="flex items-center gap-2 text-[#8e8e93]">
            <MapPin size={14} />
            <span className="text-[13px]">{lat.toFixed(5)}, {lng.toFixed(5)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
