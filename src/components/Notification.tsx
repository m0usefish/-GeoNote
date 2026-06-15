import { useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import type { Reminder } from '../types';

interface Props {
  reminders: Reminder[];
  onDismiss: (id: string) => void;
}

export default function GeoNotification({ reminders, onDismiss }: Props) {
  if (reminders.length === 0) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] flex flex-col gap-2 p-4 pt-12 pointer-events-none">
      {reminders.map(r => (
        <NotifBanner key={r.id} reminder={r} onDismiss={() => onDismiss(r.id)} />
      ))}
    </div>
  );
}

function NotifBanner({ reminder, onDismiss }: { reminder: Reminder; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 6000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  useEffect(() => {
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        const n = new Notification(reminder.title, {
          body: reminder.text || 'Ви знаходитесь біля вибраного місця!',
        });
        return () => n.close();
      }
    } catch {}
  }, [reminder.title, reminder.text]);

  return (
    <div className="notification-enter pointer-events-auto">
      <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg px-4 py-3 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#007aff] flex items-center justify-center flex-shrink-0">
          <MapPin size={20} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-[#8e8e93]">GeoNote · Нагадування</p>
          <p className="text-[15px] font-semibold text-black truncate">{reminder.title}</p>
          {reminder.text && <p className="text-[13px] text-[#8e8e93] line-clamp-2">{reminder.text}</p>}
        </div>
        <button onClick={onDismiss} className="text-[#8e8e93] mt-0.5 flex-shrink-0">
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
