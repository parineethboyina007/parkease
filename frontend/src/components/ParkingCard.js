import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Clock, Shield, Zap, Car, Navigation } from 'lucide-react';

const typeConfig = {
  commercial: { color:'#388BFD', label:'Commercial', bg:'rgba(56,139,253,0.12)' },
  residential: { color:'#3FB950', label:'Apartment', bg:'rgba(63,185,80,0.12)' },
  public: { color:'#A371F7', label:'Public', bg:'rgba(163,113,247,0.12)' }
};

const featureIcons = { 'CCTV': Shield, 'EV Charging': Zap, 'Security Guard': Shield };

export default function ParkingCard({ spot }) {
  const navigate = useNavigate();
  const tc = typeConfig[spot.type] || typeConfig.commercial;
  const isWeekend = [0,6].includes(new Date().getDay());
  const price = isWeekend ? (spot.weekendPrice || spot.pricePerHour) : (spot.weekdayPrice || spot.pricePerHour);
  const availPct = spot.totalSlots > 0 ? (spot.availableSlots / spot.totalSlots) : 0;
  const availColor = availPct > 0.5 ? '#3FB950' : availPct > 0.2 ? '#D29922' : '#F85149';

  return (
    <div onClick={() => navigate(`/parking/${spot._id}`)} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:12, overflow:'hidden', cursor:'pointer', transition:'all 0.2s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor='#388BFD'; e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,0.4)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor='#21262D'; e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}>

      {/* Image */}
      <div style={{ height:150, background:'#1C2333', position:'relative', overflow:'hidden' }}>
        {spot.images?.[0] && <img src={spot.images[0]} alt={spot.name} style={{ width:'100%', height:'100%', objectFit:'cover', opacity:0.6 }} onError={e => e.target.style.display='none'} />}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(22,27,34,0.95) 0%, transparent 60%)' }} />
        {/* Type badge */}
        <div style={{ position:'absolute', top:10, left:10, display:'flex', gap:5 }}>
          <span style={{ ...tc, padding:'3px 10px', borderRadius:20, fontSize:'0.7rem', fontWeight:700, letterSpacing:'0.3px' }}>{tc.label}</span>
          {spot.hasValet && <span style={{ background:'rgba(240,136,62,0.15)', color:'#F0883E', border:'1px solid rgba(240,136,62,0.3)', padding:'3px 10px', borderRadius:20, fontSize:'0.7rem', fontWeight:700 }}>Valet</span>}
          {spot.availableSlots === 0 && <span style={{ background:'rgba(248,81,73,0.15)', color:'#F85149', border:'1px solid rgba(248,81,73,0.3)', padding:'3px 10px', borderRadius:20, fontSize:'0.7rem', fontWeight:700 }}>Full</span>}
        </div>
        {/* ETA */}
        {spot.etaMinutes != null && (
          <div style={{ position:'absolute', bottom:10, right:10, display:'flex', alignItems:'center', gap:4, background:'rgba(13,17,23,0.9)', padding:'3px 9px', borderRadius:6 }}>
            <Navigation size={11} color="#3FB950" />
            <span style={{ color:'#3FB950', fontSize:'0.75rem', fontWeight:600 }}>{spot.etaMinutes} min away</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding:'0.9rem' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:5 }}>
          <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.92rem', color:'#E6EDF3', flex:1, lineHeight:1.3 }}>{spot.name}</h3>
          <div style={{ textAlign:'right', marginLeft:10, flexShrink:0 }}>
            <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1rem', color:'#E6EDF3' }}>₹{price}</div>
            <div style={{ color:'#484F58', fontSize:'0.68rem' }}>/hour</div>
          </div>
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:8 }}>
          <MapPin size={11} color="#484F58" style={{ flexShrink:0 }} />
          <span style={{ color:'#8B949E', fontSize:'0.78rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{spot.address}</span>
        </div>

        {/* Stats row */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ display:'flex', gap:10 }}>
            <div style={{ display:'flex', alignItems:'center', gap:3 }}>
              <div style={{ width:7, height:7, borderRadius:'50%', background:availColor, flexShrink:0 }} />
              <span style={{ color:'#8B949E', fontSize:'0.75rem' }}>{spot.availableSlots}/{spot.totalSlots} slots</span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:3 }}>
              <Star size={11} color="#D29922" fill="#D29922" />
              <span style={{ color:'#8B949E', fontSize:'0.75rem' }}>{spot.rating?.toFixed(1) || '—'} ({spot.reviewCount || 0})</span>
            </div>
          </div>
          {spot.distanceKm != null && (
            <span style={{ color:'#484F58', fontSize:'0.72rem' }}>{spot.distanceKm} km</span>
          )}
        </div>

        {/* Features */}
        {spot.features?.length > 0 && (
          <div style={{ display:'flex', gap:4, marginTop:8, flexWrap:'wrap' }}>
            {spot.features.slice(0,3).map(f => (
              <span key={f} style={{ background:'#1C2333', border:'1px solid #21262D', padding:'2px 7px', borderRadius:5, color:'#8B949E', fontSize:'0.7rem' }}>{f}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
