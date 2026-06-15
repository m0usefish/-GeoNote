import { useState, useEffect } from 'react';
import { Plus, MapPin, List, Map, Navigation } from 'lucide-react';

import { useReminders } from './hooks/useReminders';
import { useGeolocation } from './hooks/useGeolocation';
import { distanceTo } from './utils/geo';
import type { Reminder } from './types';
import ReminderCard from './components/ReminderCard';
import ReminderForm from './components/ReminderForm';
import MapView from './components/MapView';
import GeoNotification from './components/Notification';

type Tab = 'list' | 'map';
type Modal = null | 'add' | { edit: Reminder };

export default function App() {
  const { reminders, add, update, remove, toggle, markTriggered } = useReminders();
  const { location, error: geoError } = useGeolocation();
  const [tab, setTab] = useState<Tab>('list');
  const [modal, setModal] = useState<Modal>(null);
  const [fired, setFired] = useState<Reminder[]>([]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!location) return;
    reminders.forEach(r => {
      if (!r.enabled || r.triggered) return;
      const dist = distanceTo(location.lat, location.lng, r.lat, r.lng);
      if (dist <= r.radius) {
        markTriggered(r.id);
        setFired(prev => prev.some(x => x.id === r.id) ? prev : [...prev, r]);
      }
    });
  }, [location]);

  const distances: Record<string, number> = location
    ? Object.fromEntries(reminders.map(r => [r.id, distanceTo(location.lat, location.lng, r.lat, r.lng)]))
    : {};

  const handleSave = (data: Omit<Reminder, 'id' | 'createdAt'>) => {
    if (modal === 'add') add(data);
    else if (modal && 'edit' in modal) update(modal.edit.id, data);
    setModal(null);
  };

  const sorted = [...reminders].sort((a, b) => {
    if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
    return (distances[a.id] ?? Infinity) - (distances[b.id] ?? Infinity);
  });

  return (
    <div className="flex flex-col h-svh max-w-md mx-auto bg-[#f2f2f7] relative">
      <GeoNotification reminders={fired} onDismiss={id => setFired(p => p.filter(x => x.id !== id))} />

      {/* Header */}
      <div className="pt-14 pb-2 px-4 flex items-end justify-between">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight text-black leading-none">GeoNote</h1>
          <div className="mt-1">
            {location ? (
              <span className="flex items-center gap-1 text-[13px] text-[#34c759] font-medium">
                <Navigation size={11} className="fill-current" />
                Геолокація активна
              </span>
            ) : geoError ? (
              <span className="text-[13px] text-[#ff3b30]">{geoError}</span>
            ) : (
              <span className="text-[13px] text-[#8e8e93]">Визначення місця…</span>
            )}
          </div>
        </div>
        <button
          onClick={() => setModal('add')}
          className="w-10 h-10 bg-[#007aff] rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform"
        >
          <Plus size={22} className="text-white" strokeWidth={2.5} />
        </button>
      </div>

      {/* Segmented control */}
      <div className="flex mx-4 mb-3 bg-[#e5e5ea] rounded-xl p-1">
        {([['list', 'Список', List], ['map', 'Карта', Map]] as const).map(([t, label, Icon]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-[10px] text-[14px] font-medium transition-all ${
              tab === t ? 'bg-white shadow-sm text-black' : 'text-[#8e8e93]'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        {tab === 'list' ? (
          <div className="h-full overflow-y-auto px-4 pb-6">
            {sorted.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-center pb-16">
                <div className="w-20 h-20 rounded-3xl bg-[#007aff]/10 flex items-center justify-center">
                  <MapPin size={36} className="text-[#007aff]" />
                </div>
                <p className="text-[20px] font-semibold text-black">Немає нагадувань</p>
                <p className="text-[15px] text-[#8e8e93] -mt-3">Натисніть + щоб додати перше</p>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                {sorted.map(r => (
                  <ReminderCard
                    key={r.id}
                    reminder={r}
                    distance={distances[r.id]}
                    onToggle={() => toggle(r.id)}
                    onEdit={() => setModal({ edit: r })}
                    onDelete={() => remove(r.id)}
                  />
                ))}
                <p className="text-center text-[13px] text-[#8e8e93] pt-2 pb-4">{sorted.length} нагадувань</p>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full px-4 pb-4">
            <div className="h-full rounded-2xl overflow-hidden shadow-sm">
              <MapView
                reminders={reminders}
                userLocation={location}
                onSelect={id => {
                  const r = reminders.find(x => x.id === id);
                  if (r) setModal({ edit: r });
                }}
              />
            </div>
          </div>
        )}
      </div>


      {/* Modal overlay — form slides up over the app */}
      {modal !== null && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={() => setModal(null)}
          />
          {/* Sheet — takes exactly 92dvh, ReminderForm handles its own scroll */}
          <div className="fixed inset-x-0 bottom-0 z-50 max-w-md mx-auto slide-up"
               style={{ height: '92dvh' }}>
            <div className="bg-[#f2f2f7] rounded-t-3xl overflow-hidden h-full flex flex-col">
              {/* Drag handle */}
              <div className="flex justify-center pt-2.5 pb-0 flex-shrink-0">
                <div className="w-10 h-1 rounded-full bg-[#d1d1d6]" />
              </div>
              <div className="flex-1 min-h-0">
                <ReminderForm
                  initial={modal === 'add' ? undefined : modal.edit}
                  userLocation={location}
                  onSave={handleSave}
                  onCancel={() => setModal(null)}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
