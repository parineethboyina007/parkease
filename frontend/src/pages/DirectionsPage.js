import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation as useRouterLocation } from 'react-router-dom';
import axios from 'axios';
import { API } from '../context/AuthContext';
import { geocode, getDistanceMatrix, getDirections } from '../hooks/useOlaMaps';
import AddressSearch from '../components/AddressSearch';
import { MapPin, Navigation, Clock, ChevronRight, ExternalLink, Locate, AlertCircle, Star, Zap, CheckCircle } from 'lucide-react';

// SVG Transport Icons
const CarIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 17H3a2 2 0 01-2-2V9a2 2 0 012-2h1l2-4h10l2 4h1a2 2 0 012 2v6a2 2 0 01-2 2h-2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 17h6"/></svg>;
const BikeIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h-5L8 17"/><path d="M12 6l2 5h4"/></svg>;
const WalkIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="3" r="1"/><path d="M6 8l3 1 2 4-3 3v5"/><path d="M15 8l-1 5 3 2v5"/><path d="M9 9l6-1"/></svg>;
const AutoIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17l2-8h14l2 8H3z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/><path d="M5 9V7a2 2 0 014 0v2"/><path d="M12 3v6"/></svg>;

const PMarker = () => <svg width="20" height="20" viewBox="0 0 20 20"><rect width="20" height="20" rx="5" fill="#388BFD" opacity="0.15"/><rect x="1" y="1" width="18" height="18" rx="4" stroke="#388BFD" strokeWidth="1.2" fill="none"/><path d="M7 5h4a3 3 0 010 6H7V5z" fill="#388BFD"/><path d="M7 11v4" stroke="#388BFD" strokeWidth="1.8" strokeLinecap="round"/></svg>;

const MODES = [
  { id:'driving', label:'Car', Icon:CarIcon, color:'#2EA043', olaMode:'driving' },
  { id:'two-wheeler', label:'Bike', Icon:BikeIcon, color:'#388BFD', olaMode:'driving' },
  { id:'auto', label:'Auto', Icon:AutoIcon, color:'#D29922', olaMode:'driving' },
  { id:'walking', label:'Walk', Icon:WalkIcon, color:'#8B949E', olaMode:'walking' },
];

export default function DirectionsPage() {
  const navigate = useNavigate();
  const routerLoc = useRouterLocation();
  // Pre-filled from homepage search — skip step 1 if provided
  const prefillDestText = routerLoc.state?.destText || "";
  const prefillDestCoords = routerLoc.state?.destCoords || null;

  const [destText, setDestText] = useState(prefillDestText);
  const [destCoords, setDestCoords] = useState(prefillDestCoords);
  const [userLoc, setUserLoc] = useState(null);
  const [locStatus, setLocStatus] = useState('detecting');
  // If destination already known from homepage, start at step 2 immediately
  const [step, setStep] = useState(prefillDestCoords ? 2 : 1);
  const [spots, setSpots] = useState([]);
  const [spotsWithETA, setSpotsWithETA] = useState([]);
  const [selectedSpot, setSelectedSpot] = useState(null);
  const [selectedMode, setSelectedMode] = useState('driving');
  const [routeData, setRouteData] = useState(null);
  const [searching, setSearching] = useState(false);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [trafficNote, setTrafficNote] = useState('');

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocStatus('denied');
      setUserLoc({ lat:17.3850, lng:78.4867, label:'Hyderabad (default)' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      p => { setUserLoc({ lat:p.coords.latitude, lng:p.coords.longitude, label:'Your current location' }); setLocStatus('granted'); },
      () => { setUserLoc({ lat:17.3850, lng:78.4867, label:'Hyderabad, Telangana (default)' }); setLocStatus('denied'); },
      { timeout:7000, enableHighAccuracy:true }
    );
  }, []);

  // Auto-search when destination is prefilled from homepage
  useEffect(() => {
    if (prefillDestCoords && spotsWithETA.length === 0 && !searching) {
      findNearbySpots(prefillDestCoords.lat, prefillDestCoords.lng);
    }
  }, [prefillDestCoords]);

  const handleDestSelect = useCallback(async (suggestion) => {
    setSearching(true);
    try {
      let lat, lng;
      if (suggestion.geometry?.location) {
        lat = suggestion.geometry.location.lat;
        lng = suggestion.geometry.location.lng;
      } else {
        const text = suggestion.structured_formatting?.main_text || suggestion.description || destText;
        const geo = await geocode(text);
        lat = geo.lat; lng = geo.lng;
      }
      setDestCoords({ lat, lng });
      const label = suggestion.structured_formatting?.main_text || suggestion.description?.split(',')[0] || destText;
      setDestText(label);
      await findNearbySpots(lat, lng);
    } catch(e) { console.error(e); } finally { setSearching(false); }
  }, [destText, userLoc]);

  const handleManualSearch = useCallback(async () => {
    if (!destText.trim()) return;
    setSearching(true);
    try {
      const geo = await geocode(destText);
      setDestCoords({ lat:geo.lat, lng:geo.lng });
      await findNearbySpots(geo.lat, geo.lng);
    } catch(e) { console.error(e); } finally { setSearching(false); }
  }, [destText]);

  const findNearbySpots = async (dLat, dLng) => {
    const res = await axios.get(`${API}/parking`, { params: { lat:dLat, lng:dLng } });
    const allSpots = res.data.filter(s => s.availableSlots > 0);

    // Get real ETAs from Ola Maps for top 8 spots
    const top8 = allSpots.slice(0, 8);
    const origins = top8.map(s => ({ lat:s.location?.coordinates?.[1]||dLat, lng:s.location?.coordinates?.[0]||dLng }));

    let rows = [];
    if (userLoc) {
      // Distance from user to each parking spot
      rows = await getDistanceMatrix(
        top8.map(s => ({ lat:s.location?.coordinates?.[1]||17.41, lng:s.location?.coordinates?.[0]||78.55 })),
        { lat:dLat, lng:dLng }
      );
    }

    const enriched = top8.map((s, i) => {
      const sLat = s.location?.coordinates?.[1]||17.41;
      const sLng = s.location?.coordinates?.[0]||78.55;
      // haversine fallback
      const hDist = haversine(dLat, dLng, sLat, sLng);
      const row = rows[i];
      return {
        ...s,
        distToDest: row ? row.distanceM/1000 : Math.round(hDist*10)/10,
        etaToDest: row ? row.durationInTrafficText : `${Math.round(hDist*2.8+2)} min`,
        distFromUser: userLoc ? Math.round(haversine(userLoc.lat,userLoc.lng,sLat,sLng)*10)/10 : null,
        trafficETA: row?.durationInTrafficText || null,
        isOlaETA: !!row,
      };
    }).sort((a,b) => a.distToDest - b.distToDest);

    setSpotsWithETA(enriched);
    setStep(2);
  };

  const selectSpot = useCallback(async (spot) => {
    setSelectedSpot(spot);
    setStep(3);
    setLoadingRoute(true);
    try {
      const sLat = spot.location?.coordinates?.[1]||17.41;
      const sLng = spot.location?.coordinates?.[0]||78.55;
      const olaMode = MODES.find(m=>m.id===selectedMode)?.olaMode || 'driving';

      if (userLoc && destCoords) {
        // Leg 1: user → parking
        const leg1 = await getDirections(userLoc.lat, userLoc.lng, sLat, sLng, olaMode);
        // Leg 2: parking → destination
        const leg2 = await getDirections(sLat, sLng, destCoords.lat, destCoords.lng, olaMode);

        if (leg1 && leg2) {
          const totalDistM = (leg1.distanceM||0) + (leg2.distanceM||0);
          const totalDurS = (leg1.durationInTrafficS||0) + (leg2.durationInTrafficS||0) + 300;
          setRouteData({ leg1, leg2, totalDistM, totalDurS,
            totalDist: `${(totalDistM/1000).toFixed(1)} km`,
            totalDur: formatDur(totalDurS),
            source: leg1.source
          });
          if (leg1.source === 'ola') setTrafficNote('Live traffic data from Ola Maps');
          else setTrafficNote('Estimated (add domain to Ola Maps dashboard for live traffic)');
        }
      }
    } catch(e) { console.error(e); } finally { setLoadingRoute(false); }
  }, [userLoc, destCoords, selectedMode]);

  const openInMaps = useCallback(() => {
    if (!selectedSpot || !userLoc) return;
    const [sLng,sLat] = selectedSpot.location?.coordinates||[78.55,17.41];
    const dStr = destCoords ? `${destCoords.lat},${destCoords.lng}` : encodeURIComponent(destText);
    const modeMap = { driving:'driving','two-wheeler':'driving', auto:'driving', walking:'walking' };
    window.open(`https://www.google.com/maps/dir/${userLoc.lat},${userLoc.lng}/${sLat},${sLng}/${dStr}/?travelmode=${modeMap[selectedMode]}`, '_blank');
  }, [selectedSpot, userLoc, destCoords, destText, selectedMode]);

  const card = { background:'#161B22', border:'1px solid #21262D', borderRadius:12, padding:'1rem', marginBottom:10 };

  return (
    <div style={{ background:'#0D1117', minHeight:'100vh', paddingTop:72 }}>
      <div style={{ maxWidth:680, margin:'0 auto', padding:'1.5rem 1.5rem 3rem' }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:'1.25rem' }}>
          <button onClick={() => step>1?setStep(s=>s-1):navigate(-1)} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:8, padding:'7px 10px', cursor:'pointer', color:'#8B949E', display:'flex', alignItems:'center', gap:5, fontFamily:'Plus Jakarta Sans', fontSize:'0.83rem' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            {step > 1 ? 'Back' : 'Explore'}
          </button>
          <div>
            <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.2rem', color:'#E6EDF3' }}>
              {step===1?'Where are you going?':step===2?'Choose Your Parking':'Your Route'}
            </h1>
            <p style={{ color:'#8B949E', fontSize:'0.75rem', marginTop:1 }}>
              {step===1?'Enter destination — we find the best nearby parking':step===2?`${spotsWithETA.length} spots near "${destText}" sorted by distance`:'Review route and ETAs before booking'}
            </p>
          </div>
        </div>

        {/* Step progress */}
        <div style={{ display:'flex', alignItems:'center', gap:0, marginBottom:'1.25rem', background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'8px 14px' }}>
          {['Destination','Pick Parking','Route'].map((label, i) => (
            <React.Fragment key={label}>
              <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                <div style={{ width:20, height:20, borderRadius:'50%', background:step>i+1?'#2EA043':step===i+1?'#388BFD':'#21262D', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.65rem', fontWeight:700, color:'#fff', flexShrink:0 }}>
                  {step>i+1 ? <CheckCircle size={12} color="#fff"/> : i+1}
                </div>
                <span style={{ color:step===i+1?'#E6EDF3':step>i+1?'#2EA043':'#484F58', fontSize:'0.75rem', fontWeight:step===i+1?600:400, whiteSpace:'nowrap' }}>{label}</span>
              </div>
              {i<2 && <div style={{ flex:1, height:1, background:step>i+1?'#2EA043':'#21262D', margin:'0 8px' }}/>}
            </React.Fragment>
          ))}
        </div>

        {/* ── STEP 1: Destination ── */}
        {step===1 && (
          <>
            {/* Your Location */}
            <div style={{ ...card, background:locStatus==='granted'?'rgba(46,160,67,0.04)':'#161B22', border:locStatus==='granted'?'1px solid rgba(46,160,67,0.2)':'1px solid #21262D' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:locStatus==='granted'?'#2EA043':locStatus==='denied'?'#F85149':'#D29922', flexShrink:0, animation:locStatus==='detecting'?'pulse 1.5s infinite':undefined }}/>
                <span style={{ color:'#8B949E', fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.4px' }}>Your Location</span>
                {locStatus==='denied' && <button onClick={()=>window.location.reload()} style={{ marginLeft:'auto', background:'none', border:'none', color:'#388BFD', fontSize:'0.72rem', cursor:'pointer', display:'flex', alignItems:'center', gap:3 }}><Locate size={11}/>Retry</button>}
              </div>
              <div style={{ color:locStatus==='granted'?'#E6EDF3':'#8B949E', fontSize:'0.85rem', fontWeight:locStatus==='granted'?500:400 }}>
                {locStatus==='detecting'?'Detecting your location...':userLoc?.label}
              </div>
              {locStatus==='denied' && (
                <div style={{ marginTop:8, padding:'6px 9px', background:'rgba(248,81,73,0.06)', borderRadius:6, display:'flex', gap:6, alignItems:'flex-start' }}>
                  <AlertCircle size={12} color="#F85149" style={{ marginTop:1, flexShrink:0 }}/>
                  <span style={{ color:'#F85149', fontSize:'0.72rem' }}>Allow location in browser settings for accurate ETAs</span>
                </div>
              )}
            </div>

            {/* Destination search — Ola-style */}
            <div style={card}>
              <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:8 }}>
                <div style={{ width:8, height:8, background:'#F85149', borderRadius:2, flexShrink:0 }}/>
                <span style={{ color:'#8B949E', fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.4px' }}>Destination</span>
              </div>
              <AddressSearch
                value={destText}
                onChange={setDestText}
                onSelect={handleDestSelect}
                placeholder="DLF Cyber City, Inorbit Mall, Hitech City..."
                userLoc={userLoc}
                autoFocus={true}
              />
              <p style={{ color:'#484F58', fontSize:'0.72rem', marginTop:8, lineHeight:1.5 }}>
                We'll find all available parking spots near your destination with live ETAs and route distance.
              </p>
            </div>

            <button onClick={handleManualSearch} disabled={!destText.trim()||searching}
              style={{ width:'100%', padding:'13px', background:!destText.trim()||searching?'#1C2333':'#2EA043', color:!destText.trim()||searching?'#484F58':'#fff', border:'none', borderRadius:10, fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.9rem', cursor:!destText.trim()||searching?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
              {searching
                ? <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation:'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeDasharray="14 56"/></svg>Finding parking...</>
                : <><Navigation size={16}/>Find Parking Near This Destination</>
              }
            </button>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
          </>
        )}

        {/* ── STEP 2: Choose Parking ── */}
        {step===2 && (
          <>
            {/* Route header */}
            <div style={{ ...card, background:'rgba(56,139,253,0.04)', border:'1px solid rgba(56,139,253,0.18)', padding:'0.85rem 1rem' }}>
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {[
                  { dot:'#2EA043', label:userLoc?.label||'Your location', sub:'Starting point' },
                  { dot:'#388BFD', label:'Parking spot', sub:'Choose below — sorted by walking distance to destination', parking:true },
                  { dot:'#F85149', label:destText, sub:'Your destination' },
                ].map((item,i,arr) => (
                  <div key={i} style={{ display:'flex', gap:10 }}>
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', paddingTop:2 }}>
                      <div style={{ width:8, height:8, borderRadius:item.dot==='#388BFD'?2:'50%', background:item.dot, flexShrink:0 }}/>
                      {i<arr.length-1 && <div style={{ width:1.5, height:22, background:'#30363D', margin:'3px 0' }}/>}
                    </div>
                    <div style={{ paddingBottom:i<arr.length-1?0:0 }}>
                      <div style={{ color:item.parking?'#388BFD':'#E6EDF3', fontSize:'0.83rem', fontWeight:500 }}>{item.label}</div>
                      <div style={{ color:'#484F58', fontSize:'0.72rem' }}>{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Spot cards */}
            {spotsWithETA.length === 0 ? (
              <div style={{ textAlign:'center', padding:'3rem', color:'#484F58' }}>
                <MapPin size={32} style={{ marginBottom:8 }}/>
                <div style={{ color:'#8B949E' }}>No available parking near this destination</div>
                <button onClick={()=>setStep(1)} style={{ marginTop:'1rem', padding:'9px 18px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.83rem', cursor:'pointer' }}>Try Different Destination</button>
              </div>
            ) : spotsWithETA.map((spot, idx) => {
              const isWeekend = [0,6].includes(new Date().getDay());
              const price = isWeekend ? (spot.weekendPrice||spot.pricePerHour) : (spot.weekdayPrice||spot.pricePerHour);
              const isClosest = idx === 0;
              return (
                <div key={spot._id} onClick={()=>selectSpot(spot)}
                  style={{ ...card, cursor:'pointer', border:`1px solid ${isClosest?'rgba(46,160,67,0.3)':'#21262D'}`, background:isClosest?'rgba(46,160,67,0.03)':'#161B22', transition:'all 0.15s' }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor='#388BFD';e.currentTarget.style.background='rgba(56,139,253,0.03)';}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=isClosest?'rgba(46,160,67,0.3)':'#21262D';e.currentTarget.style.background=isClosest?'rgba(46,160,67,0.03)':'#161B22';}}>

                  <div style={{ display:'flex', gap:10, marginBottom:8 }}>
                    <PMarker/>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' }}>
                        <span style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:'#E6EDF3' }}>{spot.name}</span>
                        {isClosest && <span style={{ background:'rgba(46,160,67,0.12)', color:'#2EA043', padding:'1px 7px', borderRadius:5, fontSize:'0.65rem', fontWeight:700, border:'1px solid rgba(46,160,67,0.2)', whiteSpace:'nowrap' }}>CLOSEST TO DEST</span>}
                        {spot.isOlaETA && <span style={{ background:'rgba(56,139,253,0.1)', color:'#388BFD', padding:'1px 6px', borderRadius:5, fontSize:'0.62rem', fontWeight:600, whiteSpace:'nowrap' }}>Live ETA</span>}
                      </div>
                      <div style={{ color:'#8B949E', fontSize:'0.73rem', marginTop:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{spot.address}</div>
                    </div>
                    <div style={{ textAlign:'right', flexShrink:0 }}>
                      <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'0.9rem', color:'#E6EDF3' }}>₹{price}/hr</div>
                      <div style={{ color:spot.availableSlots>5?'#2EA043':spot.availableSlots>0?'#D29922':'#F85149', fontSize:'0.7rem', marginTop:1 }}>{spot.availableSlots} slots</div>
                    </div>
                  </div>

                  {/* ETA breakdown */}
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
                    {userLoc && spot.distFromUser != null && (
                      <div style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 9px', background:'#1C2333', borderRadius:6, border:'1px solid #21262D' }}>
                        <CarIcon/>
                        <div>
                          <div style={{ color:'#484F58', fontSize:'0.65rem' }}>You to Parking</div>
                          <div style={{ color:'#E6EDF3', fontSize:'0.75rem', fontWeight:600 }}>{spot.distFromUser} km</div>
                        </div>
                      </div>
                    )}
                    <div style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 9px', background:'#1C2333', borderRadius:6, border:'1px solid #21262D' }}>
                      <MapPin size={13} color="#388BFD"/>
                      <div>
                        <div style={{ color:'#484F58', fontSize:'0.65rem' }}>Parking to Destination</div>
                        <div style={{ color:spot.isOlaETA?'#388BFD':'#E6EDF3', fontSize:'0.75rem', fontWeight:600 }}>{spot.distToDest?.toFixed(1)} km · {spot.trafficETA||spot.etaToDest}</div>
                      </div>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:4, padding:'4px 9px', background:'#1C2333', borderRadius:6, border:'1px solid #21262D' }}>
                      <Star size={11} color="#D29922" fill="#D29922"/>
                      <span style={{ color:'#8B949E', fontSize:'0.73rem' }}>{spot.rating?.toFixed(1)||'—'} ({spot.reviewCount||0})</span>
                    </div>
                  </div>

                  <div style={{ display:'flex', justifyContent:'flex-end', alignItems:'center', gap:4, color:'#388BFD', fontSize:'0.78rem', fontWeight:500 }}>
                    Select this parking <ChevronRight size={13}/>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* ── STEP 3: Full Route ── */}
        {step===3 && selectedSpot && (
          <>
            {/* Route summary */}
            <div style={{ ...card, background:'rgba(46,160,67,0.04)', border:'1px solid rgba(46,160,67,0.2)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:'0.9rem' }}>
                <Navigation size={14} color="#2EA043"/>
                <span style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.85rem', color:'#E6EDF3' }}>Full Route</span>
                {trafficNote && <span style={{ marginLeft:'auto', background:'rgba(56,139,253,0.08)', color:'#388BFD', padding:'2px 8px', borderRadius:5, fontSize:'0.65rem', fontWeight:600 }}>{routeData?.source==='ola'?'Live Traffic':'Estimated'}</span>}
              </div>

              {[
                { color:'#2EA043', dot:'circle', label:userLoc?.label||'Your location', sub: routeData?.leg1 ? `${routeData.leg1.distanceText} · ${routeData.leg1.durationInTrafficText}` : '—', isLeg:true },
                { color:'#388BFD', dot:'square', label:selectedSpot.name, sub:selectedSpot.address, parking:true },
                { color:'#F85149', dot:'square', label:destText, sub: routeData?.leg2 ? `${routeData.leg2.distanceText} · ${routeData.leg2.durationInTrafficText} from parking` : '—', isLeg:true },
              ].map((item,i,arr)=>(
                <div key={i} style={{ display:'flex', gap:10 }}>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center' }}>
                    <div style={{ width:10, height:10, borderRadius:item.dot==='circle'?'50%':2, background:item.color, flexShrink:0, marginTop:3 }}/>
                    {i<arr.length-1&&<div style={{ width:1.5, flex:1, background:'#30363D', margin:'3px 0' }}/>}
                  </div>
                  <div style={{ paddingBottom:i<arr.length-1?10:0 }}>
                    <div style={{ color:item.color, fontSize:'0.85rem', fontWeight:600 }}>{item.label}</div>
                    {item.parking && (
                      <div style={{ display:'flex', gap:5, marginTop:3, flexWrap:'wrap' }}>
                        {selectedSpot.features?.slice(0,3).map(f=><span key={f} style={{ background:'#1C2333', border:'1px solid #21262D', padding:'1px 6px', borderRadius:5, color:'#8B949E', fontSize:'0.67rem' }}>{f}</span>)}
                      </div>
                    )}
                    <div style={{ color:'#8B949E', fontSize:'0.73rem', marginTop:3 }}>{item.sub}</div>
                  </div>
                </div>
              ))}

              {/* Total summary */}
              {loadingRoute ? (
                <div style={{ marginTop:'0.85rem', padding:'10px', background:'#1C2333', borderRadius:8, display:'flex', alignItems:'center', gap:8, color:'#8B949E', fontSize:'0.8rem' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation:'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 11-18 0"/></svg>
                  Calculating route with live traffic...
                </div>
              ) : routeData ? (
                <div style={{ marginTop:'0.85rem', padding:'10px 14px', background:'#0D1117', borderRadius:8, display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, textAlign:'center' }}>
                  {[['Total Distance', routeData.totalDist],['Total Time', routeData.totalDur],['Traffic', routeData.source==='ola'?'Live':'Est.']].map(([k,v])=>(
                    <div key={k}><div style={{ color:'#484F58', fontSize:'0.67rem', marginBottom:2 }}>{k}</div><div style={{ fontFamily:'Space Grotesk', fontWeight:700, color:'#E6EDF3', fontSize:'0.9rem' }}>{v}</div></div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Mode selector */}
            <div style={card}>
              <p style={{ color:'#8B949E', fontSize:'0.7rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'0.75rem' }}>Travel Mode</p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
                {MODES.map(m => {
                  const distKm = routeData ? routeData.totalDistM/1000 : (selectedSpot.distFromUser||5)+(selectedSpot.distToDest||2);
                  const speeds = { driving:28,'two-wheeler':32,auto:22,walking:5 };
                  const mins = Math.round(distKm/speeds[m.id]*60)+5;
                  const eta = mins<60?`${mins}m`:`${Math.floor(mins/60)}h${mins%60}m`;
                  return (
                    <div key={m.id} onClick={()=>{setSelectedMode(m.id); if(selectedSpot&&destCoords&&userLoc) selectSpot(selectedSpot);}} style={{ padding:'10px 4px', borderRadius:9, border:`1px solid ${selectedMode===m.id?m.color:'#21262D'}`, background:selectedMode===m.id?`${m.color}10`:'#1C2333', cursor:'pointer', textAlign:'center', transition:'all 0.15s' }}>
                      <div style={{ color:selectedMode===m.id?m.color:'#8B949E', display:'flex', justifyContent:'center', marginBottom:4 }}><m.Icon/></div>
                      <div style={{ color:selectedMode===m.id?m.color:'#8B949E', fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.73rem' }}>{m.label}</div>
                      <div style={{ color:selectedMode===m.id?m.color:'#484F58', fontSize:'0.68rem', marginTop:2 }}>{eta}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Map */}
            <div style={{ ...card, overflow:'hidden', padding:0 }}>
              <div style={{ padding:'0.7rem 1rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.82rem', color:'#E6EDF3', display:'flex', alignItems:'center', gap:5 }}><MapPin size={13} color="#388BFD"/>Parking Location Map</span>
                <button onClick={()=>{const[sLng,sLat]=selectedSpot.location?.coordinates||[78.55,17.41];window.open(`https://www.google.com/maps/search/?api=1&query=${sLat},${sLng}`,'_blank');}} style={{ display:'flex', alignItems:'center', gap:4, padding:'4px 9px', background:'#1C2333', border:'1px solid #30363D', borderRadius:6, color:'#8B949E', fontSize:'0.72rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans' }}>
                  <ExternalLink size={10}/>Full Map
                </button>
              </div>
              <iframe title="map" src={`https://maps.google.com/maps?q=${selectedSpot.location?.coordinates?.[1]||17.41},${selectedSpot.location?.coordinates?.[0]||78.55}&z=15&output=embed`} width="100%" height="220" style={{ border:'none', display:'block', filter:'invert(0.88) hue-rotate(180deg) saturate(0.8)' }} loading="lazy"/>
            </div>

            {/* CTA */}
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={openInMaps} style={{ flex:1, padding:'12px', background:'#1C2333', border:'1px solid #30363D', borderRadius:10, color:'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.85rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
                <ExternalLink size={14}/>Open in Maps
              </button>
              <button onClick={()=>navigate(`/parking/${selectedSpot._id}`)} style={{ flex:2, padding:'12px', background:'#2EA043', border:'none', borderRadius:10, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.88rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
                Book This Spot<ChevronRight size={15}/>
              </button>
            </div>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </>
        )}
      </div>
    </div>
  );
}

function haversine(lat1,lon1,lat2,lon2){
  const R=6371,dLat=(lat2-lat1)*Math.PI/180,dLon=(lon2-lon1)*Math.PI/180;
  const a=Math.sin(dLat/2)**2+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
function formatDur(s){const m=Math.round(s/60);return m<60?`${m} min`:`${Math.floor(m/60)}h ${m%60}m`;}
