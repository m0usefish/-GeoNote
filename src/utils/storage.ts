import type { Reminder } from '../types';

const KEY = 'geonote_reminders';

export function loadReminders(): Reminder[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveReminders(reminders: Reminder[]): void {
  localStorage.setItem(KEY, JSON.stringify(reminders));
}
