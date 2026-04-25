import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';

export function useLocation() {
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);   // human-readable like Ola
  const [status, setStatus] = useState('detecting'); // detecting | granted | denied
  const [accuracy, setAccuracy] = useState(null);
  const watchRef = useRef(null);

  const reverseGeocode = useCallback(async (lat, lng) => {
    try {
      // Try Ola Maps reverse geocode via our proxy
      const res = await axios.get(`${API}/maps/reversegeocode`, { params: { lat, lng } });
      if (res.data?.address) return res.data.address;
    } catch {}
    // Fallback: Nominatim
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16`,
        { headers: { 'User-Agent': 'ParkEase/1.0' } }
      );
      const d = await res.json();
      const addr = d.address;
      // Build short readable address like Ola shows
      const parts = [
        addr.road || addr.pedestrian || addr.footway,
        addr.suburb || addr.neighbourhood || addr.quarter,
        addr.city_district || addr.county || addr.city
      ].filter(Boolean);
      return parts.slice(0, 2).join(', ');
    } catch {}
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }, []);

  const startWatching = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus('denied');
      setLocation({ lat: 17.3850, lng: 78.4867 });
      setAddress('Hyderabad (default)');
      return;
    }

    // Get immediate coarse position first (fast, like Ola)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLocation({ lat, lng });
        setAccuracy(Math.round(pos.coords.accuracy));
        setStatus('granted');
        const addr = await reverseGeocode(lat, lng);
        setAddress(addr);
      },
      (err) => {
        setStatus('denied');
        setLocation({ lat: 17.3850, lng: 78.4867 });
        setAddress('Hyderabad (location access denied)');
      },
      { timeout: 8000, enableHighAccuracy: false, maximumAge: 30000 }
    );

    // Then refine with high accuracy (like Ola does the two-step)
    setTimeout(() => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setLocation({ lat, lng });
          setAccuracy(Math.round(pos.coords.accuracy));
          const addr = await reverseGeocode(lat, lng);
          setAddress(addr);
        },
        () => {},
        { timeout: 15000, enableHighAccuracy: true, maximumAge: 0 }
      );
    }, 1000);

    // Watch for movement
    watchRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLocation(prev => {
          if (!prev || Math.abs(prev.lat - lat) > 0.0001 || Math.abs(prev.lng - lng) > 0.0001) {
            reverseGeocode(lat, lng).then(setAddress);
            return { lat, lng };
          }
          return prev;
        });
        setAccuracy(Math.round(pos.coords.accuracy));
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  }, [reverseGeocode]);

  useEffect(() => {
    startWatching();
    return () => {
      if (watchRef.current != null) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, []);

  const retry = useCallback(() => {
    setStatus('detecting');
    setLocation(null);
    setAddress(null);
    startWatching();
  }, [startWatching]);

  return { location, address, status, accuracy, retry };
}
