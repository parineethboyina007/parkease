import { useState, useCallback, useRef } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';

export function useAutocomplete() {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  const search = useCallback((input, userLoc) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!input || input.length < 2) { setSuggestions([]); return; }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const params = { input };
        if (userLoc) params.location = `${userLoc.lat},${userLoc.lng}`;
        const res = await axios.get(`${API}/maps/autocomplete`, { params });
        setSuggestions(res.data?.predictions || []);
      } catch { setSuggestions([]); }
      finally { setLoading(false); }
    }, 280);
  }, []);

  const clear = useCallback(() => setSuggestions([]), []);
  return { suggestions, loading, search, clear };
}

export async function geocode(address) {
  try {
    const res = await axios.get(`${API}/maps/geocode`, { params: { address } });
    return res.data;
  } catch { return { lat: 17.385, lng: 78.4867 }; }
}

export async function getDirections(originLat, originLng, destLat, destLng, mode = 'driving') {
  try {
    const res = await axios.get(`${API}/maps/directions`, {
      params: { origin: `${originLat},${originLng}`, destination: `${destLat},${destLng}`, mode }
    });
    return res.data;
  } catch { return null; }
}

export async function getDistanceMatrix(origins, destination) {
  try {
    const res = await axios.post(`${API}/maps/distancematrix`, { origins, destination });
    return res.data?.rows || [];
  } catch { return []; }
}
