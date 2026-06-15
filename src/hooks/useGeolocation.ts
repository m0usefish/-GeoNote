import { useState, useEffect, useRef } from 'react';
import type { UserLocation } from '../types';

export function useGeolocation() {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const watchId = useRef<number | null>(null);

  const start = () => {
    if (!navigator.geolocation) {
      setError('Геолокація не підтримується цим браузером');
      return;
    }
    watchId.current = navigator.geolocation.watchPosition(
      pos => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
        setPermission('granted');
        setError(null);
      },
      err => {
        if (err.code === err.PERMISSION_DENIED) {
          setPermission('denied');
          setError('Доступ до геолокації відхилено');
        } else {
          setError('Не вдалося отримати місцезнаходження');
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
  };

  useEffect(() => {
    start();
    return () => {
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    };
  }, []);

  const requestOnce = (): Promise<UserLocation> =>
    new Promise((res, rej) =>
      navigator.geolocation.getCurrentPosition(
        p => res({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
        rej,
        { enableHighAccuracy: true, timeout: 10000 }
      )
    );

  return { location, error, permission, requestOnce };
}
