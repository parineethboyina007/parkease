import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API, useAuth } from '../context/AuthContext';
import { MapPin, Navigation, Search, SlidersHorizontal, ChevronRight, Star, X, ArrowRight, Locate } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { geocode } from '../hooks/useOlaMaps';
import AddressSearch from '../components/AddressSearch';

const CITIES = ['Hyderabad','Mumbai','Delhi','Bangalore','Chennai','Pune','Kolkata','Ahmedabad'];
const TYPE = { commercial:{label:'Commercial',color:'#388BFD',bg:'rgba(56,139,253,0.12)'}, residential:{label:'Apartment',color:'#3FB950',bg:'rgba(63,185,80,0.12)'}, public:{label:'Public',color:'#A371F7',bg:'rgba(163,113,247,0.12)'} };
const availColor = (a,t) => { const p=a/Math.max(t,1); return p>0.4?'#3FB950':p>0.1?'#D29922':'#F85149'; };
const fmtETA = m => !m&&m!==0?'—':m<60?`${m}m`:`${Math.floor(m/60)}h${m%60}m`;
const fmtDist = k => !k&&k!==0?'—':k<1?`${Math.round(k*1000)}m`:`${k.toFixed(1)}km`;

export default function HomePage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('idle');
  const [searchMode, setSearchMode] = useState('destination');
  const [destText, setDestText] = useState('');
  const [destCoords, setDestCoords] = useState(null);
  const [userLoc, setUserLoc] = useState(null);
  const [locStatus, setLocStatus] = useState('detecting');
  const [spots, setSpots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState({ type:'all', maxPrice:'', minRating:'' });
  const [browseSearch, setBrowseSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('Hyderabad');

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      p => { setUserLoc({ lat:p.coords.latitude, lng:p.coords.longitude }); setLocStatus('granted'); },
      () => { setUserLoc({ lat:17.3850, lng:78.4867 }); setLocStatus('denied'); },
      { timeout:6000 }
    );
  }, []);

  useEffect(() => {
    if (searchMode==='browse' && locStatus!=='detecting') fetchBrowse();
  }, [locStatus, searchMode, filter, browseSearch, selectedCity]);

  const fetchBrowse = useCallback(async () => {
    setLoading(true); setPhase('results');
    try {
      const res = await axios.get(`${API}/parking`, { params:{ lat:userLoc?.lat||17.44, lng:userLoc?.lng||78.48, search:browseSearch||selectedCity, ...filter } });
      setSpots(res.data);
    } catch(e){} finally { setLoading(false); }
  }, [userLoc, browseSearch, selectedCity, filter]);

  const searchNear = useCallback(async (dLat, dLng) => {
    setLoading(true); setPhase('results');
    try {
      const res = await axios.get(`${API}/parking`, { params:{ lat:userLoc?.lat||17.44, lng:userLoc?.lng||78.48, destLat:dLat, destLng:dLng, ...(filter.type!=='all'?{type:filter.type}:{}), ...(filter.maxPrice?{maxPrice:filter.maxPrice}:{}), ...(filter.minRating?{minRating:filter.minRating}:{}) } });
      setSpots(res.data);
    } catch(e){} finally { setLoading(false); }
  }, [userLoc, filter]);

  const handleDestSelect = useCallback(async (suggestion) => {
    let lat,lng;
    if (suggestion.geometry?.location) { lat=suggestion.geometry.location.lat; lng=suggestion.geometry.location.lng; }
    else { const g=await geocode(suggestion.description||suggestion.structured_formatting?.main_text||destText); lat=g.lat; lng=g.lng; }
    const label = suggestion.structured_formatting?.main_text || suggestion.description?.split(',')[0] || destText;
    setDestText(label); setDestCoords({lat,lng});
    await searchNear(lat,lng);
  }, [destText, searchNear]);

  const handleDestSearch = async () => {
    if (!destText.trim()) return;
    const g = await geocode(destText);
    setDestCoords({lat:g.lat,lng:g.lng});
    await searchNear(g.lat,g.lng);
  };

  const openDirections = (spot) => {
    // Pass destination so DirectionsPage skips step 1 entirely
    navigate(`/directions/${spot._id}`, { state:{ destText, destCoords, fromHome:true } });
  };

  const isWeekend = [0,6].includes(new Date().getDay());
  const sel = { background:'#0D1117', border:'1px solid #30363D', borderRadius:9, padding:'11px 12px', color:'#8B949E', fontSize:'0.83rem', fontFamily:'Plus Jakarta Sans', outline:'none', cursor:'pointer' };

  return (
    <div style={{ background:'#0D1117', minHeight:'100vh', paddingTop:60 }}>
      <div style={{ padding:'2rem 1.5rem 0' }}>
        <div style={{ maxWidth:700, margin:'0 auto' }}>
          {/* Heading */}
          <div style={{ textAlign:'center', marginBottom:'1.5rem' }}>
            <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'clamp(1.5rem,4vw,2.4rem)', color:'#E6EDF3', lineHeight:1.15, marginBottom:8 }}>
              Park Smarter,<br/><span style={{color:'#2EA043'}}>Not Harder</span>
            </h1>
            <p style={{ color:'#8B949E', fontSize:'0.88rem', maxWidth:360, margin:'0 auto' }}>
              Tell us where you're going — we find the best parking with live ETAs
            </p>
          </div>

          {/* SEARCH CARD */}
          <div style={{ background:'#161B22', border:'1px solid #30363D', borderRadius:16, padding:'1.25rem', marginBottom:'1.5rem', boxShadow:'0 8px 32px rgba(0,0,0,0.4)' }}>
            {/* Mode toggle */}
            <div style={{ display:'flex', gap:3, background:'#0D1117', border:'1px solid #21262D', borderRadius:9, padding:3, marginBottom:'1rem' }}>
              {[['destination','By Destination'],['browse','Browse All']].map(([v,l]) => (
                <button key={v} onClick={()=>{setSearchMode(v);if(v==='browse')setPhase('results');else if(!destCoords)setPhase('idle');}}
                  style={{ flex:1, padding:'9px', borderRadius:7, border:'none', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.82rem', background:searchMode===v?'#161B22':'transparent', color:searchMode===v?'#E6EDF3':'#8B949E', boxShadow:searchMode===v?'0 1px 4px rgba(0,0,0,0.4)':'none', transition:'all 0.15s' }}>{l}
                </button>
              ))}
            </div>

            {searchMode === 'destination' && (
              <>
                {/* Your location — read-only */}
                <div style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 12px', background:'#0D1117', border:'1px solid #21262D', borderRadius:9, marginBottom:6 }}>
                  <div style={{ width:9, height:9, borderRadius:'50%', background:locStatus==='granted'?'#2EA043':'#D29922', flexShrink:0 }}/>
                  <span style={{ color:locStatus==='granted'?'#8B949E':'#8B949E', fontSize:'0.82rem', flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {locStatus==='detecting'?'Detecting location...':locStatus==='denied'?'Hyderabad (allow location for accuracy)':'Your current location'}
                  </span>
                  {locStatus==='denied'&&<button onClick={()=>window.location.reload()} style={{ background:'none', border:'none', color:'#388BFD', fontSize:'0.72rem', cursor:'pointer', display:'flex', alignItems:'center', gap:2, flexShrink:0 }}><Locate size={10}/>Retry</button>}
                </div>

                {/* Connector line */}
                <div style={{ display:'flex', justifyContent:'center', height:14, alignItems:'center' }}>
                  <div style={{ width:1, height:14, background:'#30363D' }}/>
                </div>

                {/* Destination — single input, Ola-style autocomplete */}
                <AddressSearch
                  value={destText}
                  onChange={setDestText}
                  onSelect={handleDestSelect}
                  placeholder="Where are you going? (mall, stadium, office...)"
                  userLoc={userLoc}
                  autoFocus
                />

                <button onClick={handleDestSearch} disabled={!destText.trim()||loading}
                  style={{ width:'100%', marginTop:10, padding:'12px', background:!destText.trim()||loading?'#1C2333':'#2EA043', color:!destText.trim()||loading?'#484F58':'#fff', border:'none', borderRadius:9, fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.9rem', cursor:!destText.trim()||loading?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, transition:'background 0.15s' }}>
                  {loading?<><Spin/>Searching...</>:<><Navigation size={15}/>Find Parking Near Destination</>}
                </button>
              </>
            )}

            {searchMode === 'browse' && (
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                <div style={{ position:'relative', flex:'1 1 200px' }}>
                  <Search size={14} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'#484F58', pointerEvents:'none' }}/>
                  <input value={browseSearch} onChange={e=>setBrowseSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&fetchBrowse()} placeholder="Search parking or area..."
                    style={{ width:'100%', background:'#0D1117', border:'1px solid #30363D', borderRadius:9, padding:'11px 12px 11px 34px', color:'#E6EDF3', fontSize:'0.85rem', fontFamily:'Plus Jakarta Sans', outline:'none', boxSizing:'border-box' }}/>
                </div>
                <select value={selectedCity} onChange={e=>setSelectedCity(e.target.value)} style={sel}>
                  {CITIES.map(c=><option key={c}>{c}</option>)}
                </select>
              </div>
            )}

            {/* Filters toggle */}
            <div style={{ display:'flex', justifyContent:'flex-end', marginTop:8 }}>
              <button onClick={()=>setFilterOpen(!filterOpen)} style={{ display:'flex', alignItems:'center', gap:4, padding:'5px 10px', background:'none', border:`1px solid ${filterOpen?'#388BFD':'#30363D'}`, borderRadius:7, color:filterOpen?'#388BFD':'#8B949E', cursor:'pointer', fontSize:'0.78rem', fontFamily:'Plus Jakarta Sans' }}>
                <SlidersHorizontal size={12}/>Filters
              </button>
            </div>

            {filterOpen && (
              <div style={{ marginTop:8, paddingTop:8, borderTop:'1px solid #21262D', display:'flex', gap:6, flexWrap:'wrap' }}>
                <div style={{ display:'flex', gap:3 }}>
                  {[['all','All'],['commercial','Commercial'],['residential','Apartment'],['public','Public']].map(([v,l])=>(
                    <button key={v} onClick={()=>setFilter(p=>({...p,type:v}))} style={{ padding:'5px 10px', borderRadius:6, border:`1px solid ${filter.type===v?'#388BFD':'#30363D'}`, background:filter.type===v?'rgba(56,139,253,0.1)':'transparent', color:filter.type===v?'#388BFD':'#8B949E', fontSize:'0.76rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans' }}>{l}</button>
                  ))}
                </div>
                <select value={filter.maxPrice} onChange={e=>setFilter(p=>({...p,maxPrice:e.target.value}))} style={{ ...sel, padding:'5px 10px', fontSize:'0.76rem' }}>
                  <option value="">Any Price</option><option value="20">Under ₹20/hr</option><option value="40">Under ₹40/hr</option>
                </select>
                <select value={filter.minRating} onChange={e=>setFilter(p=>({...p,minRating:e.target.value}))} style={{ ...sel, padding:'5px 10px', fontSize:'0.76rem' }}>
                  <option value="">Any Rating</option><option value="4">4+ Stars</option>
                </select>
              </div>
            )}
          </div>

          {/* How it works — only shown on idle */}
          {phase==='idle' && <HowItWorks/>}
        </div>
      </div>

      {/* RESULTS */}
      {phase==='results' && (
        <div style={{ maxWidth:920, margin:'0 auto', padding:'0 1.5rem 3rem' }}>
          {/* Results header */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem', flexWrap:'wrap', gap:8 }}>
            <div>
              {destCoords&&destText ? (
                <>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <Navigation size={13} color="#2EA043"/>
                    <span style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.88rem' }}>Near "{destText}"</span>
                    <button onClick={()=>{setDestText('');setDestCoords(null);setPhase('idle');}} style={{ background:'none', border:'none', cursor:'pointer', color:'#484F58', display:'flex' }}><X size={12}/></button>
                  </div>
                  <p style={{ color:'#8B949E', fontSize:'0.73rem', marginTop:2, marginLeft:19 }}>{loading?'Searching...': `${spots.length} spots · sorted by distance to destination`}</p>
                </>
              ) : (
                <>
                  <span style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.88rem' }}>All Parking in {selectedCity}</span>
                  <p style={{ color:'#8B949E', fontSize:'0.73rem', marginTop:2 }}>{loading?'Loading...': `${spots.length} spots · nearest first`}</p>
                </>
              )}
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 10px', background:'#161B22', border:'1px solid #21262D', borderRadius:7 }}>
              <MapPin size={10} color="#8B949E"/>
              <span style={{ color:'#8B949E', fontSize:'0.71rem' }}>{destCoords?'Nearest to destination':'Nearest to you'}</span>
            </div>
          </div>

          {loading ? <SkeletonGrid/> : spots.length===0 ? <EmptyState onReset={()=>setPhase('idle')}/> : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(285px, 1fr))', gap:14 }}>
              {spots.map((spot,idx) => (
                <SpotCard key={spot._id} spot={spot} idx={idx} destCoords={destCoords} isWeekend={isWeekend}
                  onClick={()=>navigate(`/parking/${spot._id}`)}
                  onDirections={()=>openDirections(spot)}
                />
              ))}
            </div>
          )}
        </div>
      )}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes shimmer{0%{background-position:-400px 0}100%{background-position:400px 0}}`}</style>
    </div>
  );
}

function Spin(){return<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{animation:'spin 0.7s linear infinite',flexShrink:0}}><path d="M21 12a9 9 0 11-6.219-8.56" strokeLinecap="round"/></svg>;}

function SpotCard({ spot, idx, destCoords, isWeekend, onClick, onDirections }) {
  const price = isWeekend?(spot.weekendPrice||spot.pricePerHour):(spot.weekdayPrice||spot.pricePerHour);
  const tc = TYPE[spot.type]||TYPE.commercial;
  const isClosest = idx===0&&destCoords;
  const avColor = availColor(spot.availableSlots, spot.totalSlots);
  const occupancy = spot.totalSlots>0?Math.round(((spot.totalSlots-spot.availableSlots)/spot.totalSlots)*100):0;

  return (
    <div style={{ background:'#161B22', border:`1px solid ${isClosest?'rgba(46,160,67,0.35)':'#21262D'}`, borderRadius:13, overflow:'hidden', cursor:'pointer', transition:'all 0.15s' }}
      onMouseEnter={e=>{e.currentTarget.style.borderColor='#388BFD';e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,0.35)';}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor=isClosest?'rgba(46,160,67,0.35)':'#21262D';e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='none';}}>

      <div onClick={onClick}>
        {/* Image */}
        <div style={{ height:148, position:'relative', background:'#1C2333', overflow:'hidden' }}>
          {spot.images?.[0]&&<img src={spot.images[0]} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', opacity:0.55 }} onError={e=>e.target.style.display='none'}/>}
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(22,27,34,0.96) 0%, transparent 55%)' }}/>

          {/* Badges */}
          <div style={{ position:'absolute', top:10, left:10, display:'flex', gap:4, flexWrap:'wrap' }}>
            <span style={{ background:tc.bg, color:tc.color, border:`1px solid ${tc.color}30`, padding:'2px 8px', borderRadius:20, fontSize:'0.67rem', fontWeight:700 }}>{tc.label}</span>
            {spot.hasValet&&<span style={{ background:'rgba(240,136,62,0.15)', color:'#F0883E', border:'1px solid rgba(240,136,62,0.3)', padding:'2px 8px', borderRadius:20, fontSize:'0.67rem', fontWeight:700 }}>Valet</span>}
            {spot.features?.includes('CCTV')&&<span style={{ background:'rgba(46,160,67,0.12)', color:'#2EA043', border:'1px solid rgba(46,160,67,0.2)', padding:'2px 8px', borderRadius:20, fontSize:'0.67rem', fontWeight:700 }}>CCTV</span>}
            {isClosest&&<span style={{ background:'rgba(46,160,67,0.2)', color:'#2EA043', border:'1px solid rgba(46,160,67,0.35)', padding:'2px 8px', borderRadius:20, fontSize:'0.67rem', fontWeight:700 }}>Closest</span>}
          </div>

          {/* Occupancy bar */}
          <div style={{ position:'absolute', bottom:0, left:0, right:0, height:3 }}>
            <div style={{ height:3, background:avColor, width:`${occupancy}%`, transition:'width 0.4s' }}/>
          </div>

          {/* Distance to dest */}
          {destCoords&&spot.distToDestKm!=null&&(
            <div style={{ position:'absolute', bottom:10, right:10, background:'rgba(13,17,23,0.9)', border:'1px solid #30363D', padding:'3px 8px', borderRadius:6, display:'flex', alignItems:'center', gap:4 }}>
              <MapPin size={10} color="#388BFD"/>
              <span style={{ color:'#E6EDF3', fontSize:'0.7rem', fontWeight:600 }}>{fmtDist(spot.distToDestKm)} to dest</span>
            </div>
          )}
        </div>

        {/* Card body */}
        <div style={{ padding:'0.85rem 0.85rem 0.5rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:5 }}>
            <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.87rem', color:'#E6EDF3', flex:1, lineHeight:1.3, marginRight:8 }}>{spot.name}</h3>
            <div style={{ textAlign:'right', flexShrink:0 }}>
              <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'0.93rem', color:'#E6EDF3' }}>₹{price}</div>
              <div style={{ color:'#484F58', fontSize:'0.63rem' }}>/hr</div>
            </div>
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:3, marginBottom:8 }}>
            <MapPin size={10} color="#484F58" style={{ flexShrink:0 }}/>
            <span style={{ color:'#8B949E', fontSize:'0.73rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{spot.address}</span>
          </div>

          {/* Route mini */}
          {destCoords ? (
            <div style={{ background:'#1C2333', borderRadius:8, padding:'7px 9px', marginBottom:7 }}>
              <div style={{ display:'flex', alignItems:'center', gap:0 }}>
                <MiniStep dot="green" label="You" val={fmtDist(spot.distanceKm)} sub={fmtETA(spot.etaMinutes)}/>
                <Arrow/>
                <MiniStep dot="blue" label="Park" val="" sub="P" center/>
                <Arrow/>
                <MiniStep dot="red" label="Dest" val={fmtDist(spot.distToDestKm)} sub={fmtETA(spot.etaToDestMinutes)}/>
              </div>
              {spot.totalRouteKm!=null&&(
                <div style={{ borderTop:'1px solid #21262D', marginTop:5, paddingTop:5, display:'flex', justifyContent:'space-between' }}>
                  <span style={{ color:'#484F58', fontSize:'0.66rem' }}>Total journey</span>
                  <span style={{ color:'#E6EDF3', fontSize:'0.7rem', fontWeight:600 }}>{fmtDist(spot.totalRouteKm)} · {fmtETA(spot.totalEtaMinutes)}</span>
                </div>
              )}
            </div>
          ) : (
            spot.distanceKm!=null&&(
              <div style={{ display:'flex', alignItems:'center', gap:5, padding:'5px 9px', background:'#1C2333', borderRadius:7, marginBottom:7, display:'inline-flex' }}>
                <Navigation size={11} color="#2EA043"/>
                <span style={{ color:'#8B949E', fontSize:'0.73rem' }}>{fmtDist(spot.distanceKm)}</span>
                <span style={{ color:'#484F58', fontSize:'0.7rem' }}>· {fmtETA(spot.etaMinutes)}</span>
              </div>
            )
          )}

          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div style={{ display:'flex', gap:8 }}>
              <div style={{ display:'flex', alignItems:'center', gap:3 }}>
                <div style={{ width:6, height:6, borderRadius:'50%', background:avColor }}/>
                <span style={{ color:'#8B949E', fontSize:'0.71rem' }}>{spot.availableSlots}/{spot.totalSlots}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:2 }}>
                <Star size={10} color="#D29922" fill="#D29922"/>
                <span style={{ color:'#8B949E', fontSize:'0.71rem' }}>{spot.rating?.toFixed(1)||'—'}</span>
              </div>
            </div>
            <span style={{ color:'#388BFD', fontSize:'0.73rem', fontWeight:500, display:'flex', alignItems:'center', gap:2 }}>Details<ChevronRight size={11}/></span>
          </div>
        </div>
      </div>

      {/* Directions button — bottom of card */}
      <div style={{ padding:'0 0.85rem 0.85rem' }}>
        <button onClick={e=>{e.stopPropagation();onDirections();}} style={{ width:'100%', padding:'8px', background:'rgba(56,139,253,0.08)', border:'1px solid rgba(56,139,253,0.2)', borderRadius:8, color:'#388BFD', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.78rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:5 }}>
          <Navigation size={12}/>Get Directions & Route
        </button>
      </div>
    </div>
  );
}

const Arrow = () => <div style={{ padding:'0 3px', paddingBottom:6 }}><svg width="12" height="8" viewBox="0 0 12 8"><path d="M1 4h8M7 1l3 3-3 3" stroke="#30363D" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/></svg></div>;

function MiniStep({ dot, label, val, sub, center }) {
  const c = dot==='green'?'#2EA043':dot==='blue'?'#388BFD':'#F85149';
  return (
    <div style={{ flex:1, textAlign:'center' }}>
      <div style={{ display:'flex', justifyContent:'center', marginBottom:1 }}>
        <div style={{ width:7, height:7, borderRadius:dot==='blue'?2:'50%', background:c }}/>
      </div>
      <div style={{ color:'#484F58', fontSize:'0.61rem' }}>{label}</div>
      {center ? <div style={{ color:c, fontSize:'0.7rem', fontWeight:700 }}>P</div> : <>
        <div style={{ color:c, fontSize:'0.7rem', fontWeight:600 }}>{val}</div>
        <div style={{ color:'#484F58', fontSize:'0.63rem' }}>{sub}</div>
      </>}
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { stroke:'#2EA043', icon:<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>, fill:<circle cx="12" cy="10" r="3"/>, title:'Destination', desc:'Enter where you\'re going' },
    { stroke:'#388BFD', icon:<><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>, title:'Book Slot', desc:'Pick time with 1-hr buffer' },
    { stroke:'#A371F7', icon:<><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></>, title:'Pay', desc:'Razorpay UPI/Cards + Wallet' },
    { stroke:'#D29922', icon:<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></>, title:'QR Access', desc:'Entry & Exit QR at gate' },
    { stroke:'#F0883E', icon:<><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></>, title:'Auto Gate', desc:'Sensor-based entry & exit' },
  ];
  return (
    <div style={{ marginBottom:'2rem' }}>
      <div style={{ display:'flex', alignItems:'flex-start', gap:0, overflowX:'auto', paddingBottom:4 }}>
        {steps.map((s,i) => (
          <React.Fragment key={i}>
            <div style={{ flex:'1 1 110px', textAlign:'center', minWidth:95, padding:'0 2px' }}>
              <div style={{ width:42, height:42, borderRadius:11, background:'#161B22', border:'1px solid #30363D', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 7px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={s.stroke} strokeWidth="2" strokeLinecap="round">{s.icon}{s.fill}</svg>
              </div>
              <div style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.78rem', color:'#E6EDF3', marginBottom:2 }}>{s.title}</div>
              <div style={{ color:'#8B949E', fontSize:'0.68rem', lineHeight:1.4 }}>{s.desc}</div>
            </div>
            {i<steps.length-1&&<div style={{ paddingTop:19, flexShrink:0 }}><svg width="16" height="10" viewBox="0 0 16 10"><path d="M1 5h12M10 1l4 4-4 4" stroke="#30363D" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg></div>}
          </React.Fragment>
        ))}
      </div>
      <div style={{ display:'flex', gap:5, flexWrap:'wrap', justifyContent:'center', marginTop:'1rem' }}>
        {['Live Slot Availability','Security Score','3D Floor View','Idle Apartment Parking','Valet on Demand','Time Extension','Entry & Exit QR','Dynamic Pricing'].map(f=>(
          <span key={f} style={{ background:'#161B22', border:'1px solid #21262D', padding:'3px 9px', borderRadius:20, color:'#8B949E', fontSize:'0.7rem' }}>{f}</span>
        ))}
      </div>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(285px, 1fr))', gap:14 }}>
      {[1,2,3,4,5,6].map(i=>(
        <div key={i} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:13, overflow:'hidden' }}>
          <div style={{ height:148, background:'#1C2333', animation:'shimmer 1.4s infinite', backgroundSize:'400px 100%' }}/>
          <div style={{ padding:'0.85rem' }}>
            <div style={{ height:13, background:'#1C2333', borderRadius:4, marginBottom:8, width:'75%' }}/>
            <div style={{ height:10, background:'#1C2333', borderRadius:4, marginBottom:10, width:'50%' }}/>
            <div style={{ height:32, background:'#1C2333', borderRadius:7 }}/>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onReset }) {
  return (
    <div style={{ textAlign:'center', padding:'4rem 2rem', color:'#484F58' }}>
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#30363D" strokeWidth="1.3" style={{ marginBottom:10 }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35" strokeLinecap="round"/></svg>
      <div style={{ color:'#8B949E', fontSize:'0.9rem', marginBottom:4 }}>No parking spots found</div>
      <div style={{ fontSize:'0.78rem', marginBottom:'1rem' }}>Try a different location</div>
      <button onClick={onReset} style={{ padding:'8px 18px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.83rem', cursor:'pointer' }}>Try Again</button>
    </div>
  );
}
