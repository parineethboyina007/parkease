import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation as useRouterLocation } from 'react-router-dom';
import axios from 'axios';
import { API, useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { MapPin, Star, Clock, Shield, ChevronRight, ArrowLeft, Navigation, Car, Zap, Layers } from 'lucide-react';
import StarRating from '../components/StarRating';

const typeConfig = { commercial:{ color:'#388BFD', label:'Commercial' }, residential:{ color:'#3FB950', label:'Apartment' }, public:{ color:'#A371F7', label:'Public' } };

export default function ParkingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const routerLocation = useRouterLocation();
  const { user } = useAuth();
  const [spot, setSpot] = useState(null);
  const [tab, setTab] = useState('overview');
  const [reviewForm, setReviewForm] = useState({ rating:5, comment:'' });
  // Destination passed from homepage search
  const destText = routerLocation.state?.destText || '';
  const destCoords = routerLocation.state?.destCoords || null;
  const [loading, setLoading] = useState(true);

  useEffect(() => { axios.get(`${API}/parking/${id}`).then(r => setSpot(r.data)).finally(() => setLoading(false)); }, [id]);

  const submitReview = async () => {
    if (!user) return toast.error('Login to review');
    try { const r = await axios.post(`${API}/parking/${id}/review`, reviewForm, { headers:{ Authorization:`Bearer ${localStorage.getItem('pe_token')}` } }); setSpot(r.data); setReviewForm({ rating:5, comment:'' }); toast.success('Review submitted!'); }
    catch { toast.error('Review failed'); }
  };

  if (loading) return <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0D1117', color:'#8B949E' }}>Loading...</div>;
  if (!spot) return <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0D1117', color:'#F85149' }}>Parking spot not found</div>;

  const isWeekend = [0,6].includes(new Date().getDay());
  const price = isWeekend ? (spot.weekendPrice || spot.pricePerHour) : (spot.weekdayPrice || spot.pricePerHour);
  const tc = typeConfig[spot.type] || typeConfig.commercial;
  const secScore = Math.round((['CCTV','Security Guard','Covered','Gated Community','24/7 Access'].filter(f => spot.features?.includes(f)).length / 5) * 100);
  const secColor = secScore >= 80 ? '#3FB950' : secScore >= 60 ? '#D29922' : '#F85149';

  // 1-hour buffer applied for user booking window
  const userOpenHour = spot.weekdayHours?.open ? (() => { const [h,m] = (isWeekend ? spot.weekendHours?.open : spot.weekdayHours?.open)?.split(':').map(Number) || [6,0]; return `${String(h+1).padStart(2,'0')}:${String(m).padStart(2,'0')}`; })() : '07:00';
  const userCloseHour = spot.weekdayHours?.close ? (() => { const [h,m] = (isWeekend ? spot.weekendHours?.close : spot.weekdayHours?.close)?.split(':').map(Number) || [23,0]; return `${String(h-1).padStart(2,'0')}:${String(m).padStart(2,'0')}`; })() : '22:00';

  const tabStyle = (t) => ({ flex:1, padding:'9px 4px', borderRadius:7, border:'none', cursor:'pointer', background:tab===t?'#21262D':'transparent', color:tab===t?'#E6EDF3':'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.8rem', transition:'all 0.15s' });

  return (
    <div style={{ background:'#0D1117', minHeight:'100vh', paddingTop:60, paddingBottom:100 }}>
      <div style={{ maxWidth:860, margin:'0 auto', padding:'1.5rem 1.5rem 0' }}>
        {/* Back */}
        <button onClick={() => navigate(-1)} style={{ display:'flex', alignItems:'center', gap:5, background:'none', border:'none', color:'#8B949E', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontSize:'0.85rem', marginBottom:'1rem', padding:0 }}>
          <ArrowLeft size={15} /> Back
        </button>

        {/* Header image */}
        <div style={{ position:'relative', height:240, borderRadius:12, overflow:'hidden', background:'#1C2333', marginBottom:'1.25rem' }}>
          {spot.images?.[0] && <img src={spot.images[0]} alt={spot.name} style={{ width:'100%', height:'100%', objectFit:'cover', opacity:0.55 }} onError={e => e.target.style.display='none'} />}
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(13,17,23,0.97) 0%, rgba(13,17,23,0.3) 60%, transparent 100%)' }} />
          <div style={{ position:'absolute', bottom:20, left:20, right:20 }}>
            <div style={{ display:'flex', gap:6, marginBottom:8, flexWrap:'wrap' }}>
              <span style={{ background:tc.bg||'rgba(56,139,253,0.12)', color:tc.color, border:`1px solid ${tc.color}30`, padding:'3px 10px', borderRadius:20, fontSize:'0.7rem', fontWeight:700 }}>{tc.label}</span>
              {spot.hasValet && <span style={{ background:'rgba(240,136,62,0.12)', color:'#F0883E', border:'1px solid rgba(240,136,62,0.3)', padding:'3px 10px', borderRadius:20, fontSize:'0.7rem', fontWeight:700 }}>Valet Available</span>}
              {spot.has3DView && <span style={{ background:'rgba(163,113,247,0.12)', color:'#A371F7', border:'1px solid rgba(163,113,247,0.3)', padding:'3px 10px', borderRadius:20, fontSize:'0.7rem', fontWeight:700 }}>3D View</span>}
            </div>
            <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.5rem', color:'#E6EDF3', marginBottom:4 }}>{spot.name}</h1>
            <div style={{ display:'flex', alignItems:'center', gap:4, color:'#8B949E', fontSize:'0.83rem' }}><MapPin size={13} />{spot.address}</div>
          </div>
        </div>

        {/* Quick stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:10, marginBottom:'1.25rem' }}>
          {[
            { label:'Price/hr', value:`₹${price}`, sub:isWeekend?'weekend':'weekday', color:'#E6EDF3' },
            { label:'Available', value:`${spot.availableSlots}`, sub:`of ${spot.totalSlots} slots`, color: spot.availableSlots > 5 ? '#3FB950' : spot.availableSlots > 0 ? '#D29922' : '#F85149' },
            { label:'Rating', value:spot.rating?.toFixed(1)||'—', sub:`${spot.reviewCount} reviews`, color:'#D29922' },
            { label:'Security', value:`${secScore}%`, sub:'security score', color:secColor },
          ].map(s => (
            <div key={s.label} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'0.85rem', textAlign:'center' }}>
              <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.1rem', color:s.color }}>{s.value}</div>
              <div style={{ color:'#8B949E', fontSize:'0.72rem', marginTop:2 }}>{s.label}</div>
              <div style={{ color:'#484F58', fontSize:'0.67rem' }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:3, background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:4, marginBottom:'1.25rem' }}>
          {[['overview','Overview'],['3d','3D View'],['reviews',`Reviews (${spot.reviewCount||0})`],['hours','Hours & Pricing']].map(([v,l]) =>
            <button key={v} style={tabStyle(v)} onClick={() => setTab(v)}>{l}</button>
          )}
        </div>

        {/* Overview */}
        {tab === 'overview' && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#E6EDF3', marginBottom:'0.75rem', display:'flex', alignItems:'center', gap:6 }}><Shield size={14} color="#388BFD" />Features & Amenities</h3>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {spot.features?.map(f => <span key={f} style={{ background:'#1C2333', border:'1px solid #21262D', padding:'4px 10px', borderRadius:6, color:'#8B949E', fontSize:'0.78rem' }}>{f}</span>)}
              </div>
            </div>
            <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#E6EDF3', marginBottom:'0.75rem', display:'flex', alignItems:'center', gap:6 }}><Car size={14} color="#3FB950" />Parking Info</h3>
              {[['Owner',spot.ownerName||'Private'],['Floors',spot.floorPlan?.floors||1],['Total Spots',spot.totalSlots],['Valet',spot.hasValet?'Yes':'No'],['Entry/Exit QR','Required']].map(([k,v]) => (
                <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:'1px solid #21262D' }}>
                  <span style={{ color:'#8B949E', fontSize:'0.8rem' }}>{k}</span>
                  <span style={{ color:'#E6EDF3', fontSize:'0.8rem', fontWeight:500 }}>{v}</span>
                </div>
              ))}
            </div>
            {/* Security Score */}
            <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem', gridColumn:'span 2' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#E6EDF3', marginBottom:'0.75rem', display:'flex', alignItems:'center', gap:6 }}><Shield size={14} color={secColor} />Security Score — {secScore}%</h3>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
                {[['CCTV Surveillance','CCTV'],['Security Guard','Security Guard'],['Covered/Gated','Covered'],['24/7 Access','24/7 Access'],['User Rating ≥ 4.0',null]].map(([label, feat]) => {
                  const ok = feat ? spot.features?.includes(feat) : spot.rating >= 4;
                  return <div key={label} style={{ display:'flex', alignItems:'center', gap:6, padding:'5px 8px', background:'#1C2333', borderRadius:6 }}>
                    <div style={{ width:6, height:6, borderRadius:'50%', background:ok?'#3FB950':'#30363D', flexShrink:0 }} />
                    <span style={{ color:ok?'#8B949E':'#484F58', fontSize:'0.78rem' }}>{label}</span>
                  </div>;
                })}
              </div>
            </div>
            {/* Buffer notice */}
            <div style={{ background:'rgba(56,139,253,0.06)', border:'1px solid rgba(56,139,253,0.2)', borderRadius:10, padding:'1rem', gridColumn:'span 2' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#388BFD', marginBottom:6, display:'flex', alignItems:'center', gap:6 }}><Clock size={14} />Booking Hours (1-Hour Buffer Applied)</h3>
              <p style={{ color:'#8B949E', fontSize:'0.8rem', lineHeight:1.6 }}>
                To ensure smooth transitions, a 1-hour buffer is applied before and after owner hours. Today's available booking window: <strong style={{color:'#E6EDF3'}}>{userOpenHour} – {userCloseHour}</strong> ({isWeekend?'Weekend':'Weekday'})
              </p>
            </div>
            {/* Directions CTA */}
            <div style={{ background:'rgba(46,160,67,0.06)', border:'1px solid rgba(46,160,67,0.2)', borderRadius:10, padding:'1rem', gridColumn:'span 2' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#2EA043', marginBottom:4 }}>Get Directions</h3>
                  <p style={{ color:'#8B949E', fontSize:'0.78rem' }}>Route from your location → Parking → Destination with live ETA</p>
                </div>
                <button onClick={() => navigate(`/directions/${spot._id}`, { state: { destText, destCoords } })} style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.83rem', cursor:'pointer', flexShrink:0 }}>
                  <Navigation size={14} />Get Directions
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3D View */}
        {tab === '3d' && <FloorView3D spot={spot} />}

        {/* Reviews */}
        {tab === 'reviews' && (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {user && (
              <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
                <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#E6EDF3', marginBottom:'0.75rem' }}>Write a Review</h3>
                <div style={{ display:'flex', gap:3, marginBottom:10 }}>
                  <StarRating value={reviewForm.rating} onChange={(r) => setReviewForm(p=>({...p,rating:r}))} size={26}/>
                </div>
                <textarea value={reviewForm.comment} onChange={e => setReviewForm(p=>({...p,comment:e.target.value}))} placeholder="Share your experience..."
                  style={{ width:'100%', background:'#0D1117', border:'1px solid #30363D', borderRadius:8, padding:'10px', color:'#E6EDF3', fontFamily:'Plus Jakarta Sans', fontSize:'0.88rem', resize:'none', outline:'none', boxSizing:'border-box', minHeight:70, marginBottom:8 }} />
                <button onClick={submitReview} style={{ padding:'8px 18px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.85rem', cursor:'pointer' }}>Submit Review</button>
              </div>
            )}
            {(spot.reviews||[]).map((r,i) => (
              <div key={i} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:28, height:28, borderRadius:'50%', background:'#1C2333', border:'1px solid #30363D', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.8rem', fontWeight:700, color:'#E6EDF3' }}>{r.user?.[0]}</div>
                    <span style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.85rem', color:'#E6EDF3' }}>{r.user}</span>
                  </div>
                  <div style={{ display:'flex', gap:1 }}>{Array.from({length:r.rating},(_,j)=><span key={j} style={{ color:'#D29922', fontSize:'0.85rem' }}>★</span>)}</div>
                </div>
                <p style={{ color:'#8B949E', fontSize:'0.83rem', lineHeight:1.5 }}>{r.comment}</p>
              </div>
            ))}
          </div>
        )}

        {/* Hours */}
        {tab === 'hours' && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            {[['Weekday', spot.weekdayHours, spot.weekdayPrice||spot.pricePerHour, !isWeekend],['Weekend', spot.weekendHours, spot.weekendPrice||spot.pricePerHour, isWeekend]].map(([label, hours, p, today]) => (
              <div key={label} style={{ background:'#161B22', border:`1px solid ${today?'rgba(46,160,67,0.4)':'#21262D'}`, borderRadius:10, padding:'1rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.75rem' }}>
                  <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#E6EDF3' }}>{label}</h3>
                  {today && <span style={{ background:'rgba(46,160,67,0.15)', color:'#2EA043', padding:'2px 8px', borderRadius:5, fontSize:'0.7rem', fontWeight:700 }}>TODAY</span>}
                </div>
                <div style={{ marginBottom:8 }}>
                  <div style={{ color:'#484F58', fontSize:'0.72rem', marginBottom:3 }}>Owner hours</div>
                  <div style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'1rem', color:'#E6EDF3' }}>{hours?.open||'06:00'} – {hours?.close||'23:00'}</div>
                </div>
                <div style={{ marginBottom:8, padding:'6px 8px', background:'rgba(56,139,253,0.08)', borderRadius:6 }}>
                  <div style={{ color:'#484F58', fontSize:'0.72rem', marginBottom:2 }}>Bookable window (1-hr buffer)</div>
                  <div style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#388BFD' }}>{userOpenHour} – {userCloseHour}</div>
                </div>
                <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.3rem', color:'#E6EDF3' }}>₹{p}<span style={{ color:'#484F58', fontWeight:400, fontSize:'0.8rem' }}>/hr</span></div>
              </div>
            ))}
            {/* Price calc */}
            <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem', gridColumn:'span 2' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#E6EDF3', marginBottom:'0.75rem' }}>Price Calculator</h3>
              <PriceCalc price={price} />
            </div>
          </div>
        )}
      </div>

      {/* Sticky CTA */}
      <div style={{ position:'fixed', bottom:0, left:0, right:0, background:'rgba(13,17,23,0.97)', backdropFilter:'blur(12px)', borderTop:'1px solid #21262D', padding:'0.85rem 1.5rem', display:'flex', justifyContent:'space-between', alignItems:'center', zIndex:100 }}>
        <div>
          <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.2rem', color:'#E6EDF3' }}>₹{price}<span style={{ color:'#484F58', fontSize:'0.85rem', fontWeight:400 }}>/hr</span></div>
          <div style={{ color:'#8B949E', fontSize:'0.75rem' }}>{spot.availableSlots} of {spot.totalSlots} slots available</div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button onClick={() => navigate(`/directions/${spot._id}`, { state: { destText, destCoords } })} style={{ display:'flex', alignItems:'center', gap:5, padding:'10px 14px', background:'#1C2333', border:'1px solid #30363D', borderRadius:8, color:'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.83rem', cursor:'pointer' }}>
            <Navigation size={14} />Directions
          </button>
          {spot.hasValet && (
            <button onClick={() => navigate(`/book/${id}?valet=true`)} style={{ padding:'10px 14px', background:'rgba(240,136,62,0.12)', border:'1px solid rgba(240,136,62,0.3)', borderRadius:8, color:'#F0883E', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.83rem', cursor:'pointer' }}>
              Valet
            </button>
          )}
          <button onClick={() => user ? navigate(`/book/${id}`) : navigate('/login')} disabled={spot.availableSlots===0}
            style={{ padding:'10px 20px', background:spot.availableSlots===0?'#1C2333':'#2EA043', color:spot.availableSlots===0?'#484F58':'#fff', border:'none', borderRadius:8, fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.88rem', cursor:spot.availableSlots===0?'not-allowed':'pointer', display:'flex', alignItems:'center', gap:6 }}>
            {spot.availableSlots===0?'No Slots':'Book Now'}<ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

function FloorView3D({ spot }) {
  const floors = spot.floorPlan?.floors || 1;
  const rows = Math.min(spot.floorPlan?.rows || 5, 7);
  const cols = Math.min(spot.floorPlan?.spotsPerRow || 6, 8);
  const [floor, setFloor] = useState(1);
  const statuses = React.useMemo(() => Array.from({ length:rows*cols }, () => { const r = Math.random(); return r<0.4?'occupied':r<0.55?'reserved':'available'; }), [rows,cols,floor]);
  const colors = { available:'#2EA043', occupied:'#F85149', reserved:'#D29922' };
  return (
    <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
        <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#E6EDF3', display:'flex', alignItems:'center', gap:6 }}><Layers size={14} color="#A371F7" />Interactive Floor View</h3>
        {floors > 1 && <div style={{ display:'flex', gap:4 }}>
          {Array.from({length:floors},(_,i) => <button key={i} onClick={() => setFloor(i+1)} style={{ padding:'5px 11px', borderRadius:6, border:`1px solid ${floor===i+1?'#A371F7':'#30363D'}`, background:floor===i+1?'rgba(163,113,247,0.12)':'transparent', color:floor===i+1?'#A371F7':'#8B949E', fontSize:'0.78rem', fontWeight:600, cursor:'pointer' }}>F{i+1}</button>)}
        </div>}
      </div>
      <div style={{ overflowX:'auto' }}>
        <svg viewBox="0 0 640 340" style={{ width:'100%', minWidth:480 }}>
          <rect x="10" y="10" width="620" height="320" rx="8" fill="#1C2333" stroke="#30363D" strokeWidth="1"/>
          {/* Lane */}
          <rect x="295" y="10" width="50" height="320" fill="#161B22" opacity="0.8"/>
          <text x="320" y="178" textAnchor="middle" fill="#30363D" fontSize="9" fontFamily="Space Grotesk" transform="rotate(-90 320 178)">DRIVING LANE</text>
          {/* Spots left */}
          {Array.from({length:rows},(_,row) => Array.from({length:Math.floor(cols/2)},(_,col) => {
            const idx = row*Math.floor(cols/2)+col;
            const st = statuses[idx]||'available';
            const x = 30+col*52; const y = 25+row*42;
            return <g key={`L${idx}`}>
              <rect x={x} y={y} width="44" height="32" rx="4" fill={colors[st]} opacity="0.25" stroke={colors[st]} strokeWidth="1"/>
              {st==='occupied'&&<rect x={x+6} y={y+5} width="32" height="22" rx="4" fill={colors[st]} opacity="0.6"/>}
              <text x={x+22} y={y+20} textAnchor="middle" fill={st==='occupied'?'#fff':'#E6EDF3'} fontSize="9" fontFamily="Space Grotesk" fontWeight="600">{idx+1}</text>
            </g>;
          }))}
          {/* Spots right */}
          {Array.from({length:rows},(_,row) => Array.from({length:Math.floor(cols/2)},(_,col) => {
            const idx2 = rows*Math.floor(cols/2)+row*Math.floor(cols/2)+col;
            const st = statuses[idx2%statuses.length]||'available';
            const x = 360+col*52; const y = 25+row*42;
            return <g key={`R${idx2}`}>
              <rect x={x} y={y} width="44" height="32" rx="4" fill={colors[st]} opacity="0.25" stroke={colors[st]} strokeWidth="1"/>
              {st==='occupied'&&<rect x={x+6} y={y+5} width="32" height="22" rx="4" fill={colors[st]} opacity="0.6"/>}
              <text x={x+22} y={y+20} textAnchor="middle" fill={st==='occupied'?'#fff':'#E6EDF3'} fontSize="9" fontFamily="Space Grotesk" fontWeight="600">{idx2+1}</text>
            </g>;
          }))}
          {/* Entry arrow */}
          <rect x="270" y="295" width="80" height="20" rx="4" fill="#2EA043" opacity="0.8"/>
          <text x="310" y="308" textAnchor="middle" fill="white" fontSize="8" fontFamily="Space Grotesk" fontWeight="700">ENTRY / EXIT</text>
        </svg>
      </div>
      <div style={{ display:'flex', gap:14, marginTop:'0.75rem', flexWrap:'wrap' }}>
        {[['available','#2EA043','Available'],['occupied','#F85149','Occupied'],['reserved','#D29922','Reserved']].map(([k,c,l]) => (
          <div key={k} style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:10, height:10, borderRadius:2, background:c }}/>
            <span style={{ color:'#8B949E', fontSize:'0.75rem' }}>{l}: {statuses.filter(s=>s===k).length}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PriceCalc({ price }) {
  const [hrs, setHrs] = useState(2);
  return (
    <div style={{ display:'flex', gap:16, alignItems:'center', flexWrap:'wrap' }}>
      <div style={{ flex:1, minWidth:180 }}>
        <label style={{ color:'#8B949E', fontSize:'0.78rem', display:'block', marginBottom:6 }}>Duration: {hrs} hour{hrs>1?'s':''}</label>
        <input type="range" min="1" max="12" value={hrs} onChange={e=>setHrs(Number(e.target.value))} style={{ width:'100%', accentColor:'#2EA043' }}/>
      </div>
      <div style={{ background:'#1C2333', padding:'10px 18px', borderRadius:9, border:'1px solid #21262D', textAlign:'center' }}>
        <div style={{ color:'#484F58', fontSize:'0.72rem' }}>Estimated cost</div>
        <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.5rem', color:'#E6EDF3' }}>₹{hrs*price}</div>
        <div style={{ color:'#8B949E', fontSize:'0.72rem' }}>{hrs}hr × ₹{price}</div>
      </div>
    </div>
  );
}
