import { useState, useCallback } from 'react';
import type { Reminder } from '../types';
import { loadReminders, saveReminders } from '../utils/storage';

export function useReminders() {
  const [reminders, setReminders] = useState<Reminder[]>(loadReminders);

  const persist = useCallback((next: Reminder[]) => {
    setReminders(next);
    saveReminders(next);
  }, []);

  const add = useCallback((r: Omit<Reminder, 'id' | 'createdAt'>) => {
    const next: Reminder = { ...r, id: crypto.randomUUID(), createdAt: Date.now() };
    persist([...loadReminders(), next]);
  }, [persist]);

  const update = useCallback((id: string, patch: Partial<Reminder>) => {
    persist(loadReminders().map(r => r.id === id ? { ...r, ...patch } : r));
  }, [persist]);

  const remove = useCallback((id: string) => {
    persist(loadReminders().filter(r => r.id !== id));
  }, [persist]);

  const toggle = useCallback((id: string) => {
    const current = loadReminders();
    const r = current.find(r => r.id === id);
    if (r) persist(current.map(x => x.id === id ? { ...x, enabled: !x.enabled, triggered: false } : x));
  }, [persist]);

  const markTriggered = useCallback((id: string) => {
    persist(loadReminders().map(r => r.id === id ? { ...r, triggered: true } : r));
  }, [persist]);

  return { reminders, add, update, remove, toggle, markTriggered, setReminders: persist };
}
