import React, { useState, useRef, useEffect } from 'react';
import { useAutocomplete } from '../hooks/useOlaMaps';
import { MapPin, Search, X, Loader } from 'lucide-react';

export default function AddressSearch({ value, onChange, onSelect, placeholder, userLoc, autoFocus, style = {} }) {
  const [focused, setFocused] = useState(false);
  const { suggestions, loading, search, clear } = useAutocomplete();
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus();
  }, [autoFocus]);

  useEffect(() => {
    const handleClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setFocused(false); clear();
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [clear]);

  const handleChange = (e) => {
    const v = e.target.value;
    onChange(v);
    search(v, userLoc);
  };

  const handleSelect = (suggestion) => {
    const text = suggestion.structured_formatting?.main_text || suggestion.description || '';
    onChange(text);
    onSelect && onSelect(suggestion);
    clear();
    setFocused(false);
  };

  const showDropdown = focused && (suggestions.length > 0 || loading);

  return (
    <div ref={containerRef} style={{ position: 'relative', ...style }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {loading
          ? <Loader size={15} style={{ position:'absolute', left:12, color:'#2EA043', animation:'spin 1s linear infinite', flexShrink:0 }} />
          : <Search size={15} style={{ position:'absolute', left:12, color:'#484F58', flexShrink:0 }} />
        }
        <input
          ref={inputRef}
          value={value}
          onChange={handleChange}
          onFocus={() => { setFocused(true); if (value.length >= 2) search(value, userLoc); }}
          placeholder={placeholder || 'Search location...'}
          style={{ width:'100%', background:'#0D1117', border:`1px solid ${focused?'#388BFD':'#30363D'}`, borderRadius:9, padding:'11px 36px 11px 36px', color:'#E6EDF3', fontSize:'0.88rem', fontFamily:'Plus Jakarta Sans', outline:'none', boxSizing:'border-box', transition:'border-color 0.15s' }}
          autoComplete="off"
        />
        {value && (
          <button onClick={() => { onChange(''); clear(); inputRef.current?.focus(); }} style={{ position:'absolute', right:10, background:'none', border:'none', cursor:'pointer', color:'#484F58', display:'flex', alignItems:'center', padding:2 }}>
            <X size={14}/>
          </button>
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div style={{ position:'absolute', top:'calc(100% + 6px)', left:0, right:0, background:'#161B22', border:'1px solid #30363D', borderRadius:10, boxShadow:'0 12px 40px rgba(0,0,0,0.5)', zIndex:1000, overflow:'hidden', maxHeight:320, overflowY:'auto' }}>
          {loading && suggestions.length === 0 && (
            <div style={{ padding:'12px 14px', color:'#484F58', fontSize:'0.83rem', display:'flex', alignItems:'center', gap:8 }}>
              <Loader size={13} style={{ animation:'spin 1s linear infinite' }}/> Searching...
            </div>
          )}
          {suggestions.map((s, i) => (
            <button key={s.place_id || i} onClick={() => handleSelect(s)}
              style={{ width:'100%', padding:'11px 14px', background:'none', border:'none', cursor:'pointer', textAlign:'left', display:'flex', alignItems:'flex-start', gap:10, borderBottom:i<suggestions.length-1?'1px solid #21262D':'none', transition:'background 0.1s' }}
              onMouseEnter={e => e.currentTarget.style.background='#1C2333'}
              onMouseLeave={e => e.currentTarget.style.background='none'}
            >
              <MapPin size={14} color="#484F58" style={{ marginTop:2, flexShrink:0 }}/>
              <div>
                <div style={{ color:'#E6EDF3', fontSize:'0.85rem', fontWeight:500, lineHeight:1.3 }}>
                  {s.structured_formatting?.main_text || s.description?.split(',')[0] || s.description}
                </div>
                {(s.structured_formatting?.secondary_text || s.description?.split(',').slice(1).join(',').trim()) && (
                  <div style={{ color:'#8B949E', fontSize:'0.75rem', marginTop:2 }}>
                    {s.structured_formatting?.secondary_text || s.description?.split(',').slice(1, 3).join(',').trim()}
                  </div>
                )}
              </div>
            </button>
          ))}
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      )}
    </div>
  );
}
