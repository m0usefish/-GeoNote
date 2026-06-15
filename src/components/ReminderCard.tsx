import { MapPin, Trash2, Pencil } from 'lucide-react';
import type { Reminder } from '../types';

interface Props {
  reminder: Reminder;
  distance?: number;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function fmtRadius(r: number) {
  return r < 1000 ? `${r} м` : `${r / 1000} км`;
}

function fmtDist(d?: number) {
  if (d === undefined) return null;
  if (d < 1000) return `${Math.round(d)} м`;
  return `${(d / 1000).toFixed(1)} км`;
}

export default function ReminderCard({ reminder, distance, onToggle, onEdit, onDelete }: Props) {
  const isNear = distance !== undefined && distance <= reminder.radius;

  return (
    <div className={`bg-white rounded-2xl shadow-sm overflow-hidden fade-in ${!reminder.enabled ? 'opacity-50' : ''}`}>
      <div className="px-4 pt-3.5 pb-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {isNear && reminder.enabled && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#34c759]/15 text-[#34c759]">
                  ● Ви тут
                </span>
              )}
              <span className="text-[17px] font-semibold text-black truncate">{reminder.title}</span>
            </div>
            {reminder.text && (
              <p className="text-[14px] text-[#8e8e93] mt-0.5 line-clamp-2">{reminder.text}</p>
            )}
          </div>
          <input type="checkbox" checked={reminder.enabled} onChange={onToggle} className="ios-toggle mt-0.5" />
        </div>
      </div>

      <div className="flex items-center gap-3 px-4 py-2.5 border-t border-[#f2f2f7] mt-1">
        <div className="flex items-center gap-1 text-[#8e8e93] text-[13px] flex-1 min-w-0">
          <MapPin size={12} />
          <span className="truncate">р. {fmtRadius(reminder.radius)}</span>
          {distance !== undefined && (
            <span className="text-[#007aff] font-medium ml-1">· {fmtDist(distance)}</span>
          )}
        </div>
        <button onClick={onEdit} className="p-1.5 text-[#007aff] rounded-full active:bg-[#007aff]/10">
          <Pencil size={16} />
        </button>
        <button onClick={onDelete} className="p-1.5 text-[#ff3b30] rounded-full active:bg-[#ff3b30]/10">
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
