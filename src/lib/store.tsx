import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { seedState } from './seed';
import { AppState, AvailabilityRule, Booking, LessonType, Teacher } from './types';

// Prototype data layer: everything lives on the device (localStorage on web).
// The interface is shaped so a Supabase-backed version can replace it later.
const KEY = 'ovila-prototype-v2';

interface Store {
  ready: boolean;
  state: AppState;
  updateTeacher: (patch: Partial<Teacher>) => void;
  saveLesson: (lesson: LessonType) => void;
  deleteLesson: (id: string) => void;
  setAvailability: (rules: AvailabilityRule[]) => void;
  addBooking: (b: Booking) => void;
  cancelBooking: (id: string) => void;
  markPaid: (id: string, via: 'cash' | 'transfer') => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => seedState());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw) as AppState;
          if (saved?.teacher?.payMethods) setState(saved);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const updateTeacher = useCallback((patch: Partial<Teacher>) => setState((s) => ({ ...s, teacher: { ...s.teacher, ...patch } })), []);
  const saveLesson = useCallback(
    (lesson: LessonType) =>
      setState((s) => ({
        ...s,
        lessons: s.lessons.some((l) => l.id === lesson.id) ? s.lessons.map((l) => (l.id === lesson.id ? lesson : l)) : [...s.lessons, lesson],
      })),
    [],
  );
  const deleteLesson = useCallback((id: string) => setState((s) => ({ ...s, lessons: s.lessons.filter((l) => l.id !== id) })), []);
  const setAvailability = useCallback((availability: AvailabilityRule[]) => setState((s) => ({ ...s, availability })), []);
  const addBooking = useCallback((b: Booking) => setState((s) => ({ ...s, bookings: [...s.bookings, b] })), []);
  const cancelBooking = useCallback(
    (id: string) => setState((s) => ({ ...s, bookings: s.bookings.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)) })),
    [],
  );
  const markPaid = useCallback(
    (id: string, via: 'cash' | 'transfer') =>
      setState((s) => ({
        ...s,
        bookings: s.bookings.map((b) => (b.id === id ? { ...b, payment: 'paid', amountPaid: b.total, settledVia: via } : b)),
      })),
    [],
  );
  const reset = useCallback(() => setState(seedState()), []);

  const value = useMemo(
    () => ({ ready, state, updateTeacher, saveLesson, deleteLesson, setAvailability, addBooking, cancelBooking, markPaid, reset }),
    [ready, state, updateTeacher, saveLesson, deleteLesson, setAvailability, addBooking, cancelBooking, markPaid, reset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
