import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API, useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Edit2, ToggleLeft, ToggleRight, Clock, CheckCircle, XCircle } from 'lucide-react';

const statusColor = { pending:'#D29922', confirmed:'#2EA043', active:'#388BFD', completed:'#8B949E', cancelled:'#F85149', extension_requested:'#A371F7' };

export default function OwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [spots, setSpots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('spots');
  const [loading, setLoading] = useState(true);

  const fetchData = () => Promise.all([
    axios.get(`${API}/parking/owner/my-spots`),
    axios.get(`${API}/bookings/owner`)
  ]).then(([s, b]) => { setSpots(s.data); setBookings(b.data); }).finally(() => setLoading(false));

  useEffect(() => { fetchData(); }, []);

  const toggleSpot = async (spotId, isActive) => {
    try { await axios.put(`${API}/parking/${spotId}`, { isActive: !isActive }); setSpots(p => p.map(s => s._id === spotId ? { ...s, isActive: !isActive } : s)); toast.success(isActive ? 'Spot deactivated' : 'Spot activated'); }
    catch { toast.error('Failed to update'); }
  };

  const handleExt = async (bookingId, extIdx, action) => {
    try { await axios.put(`${API}/bookings/${bookingId}/extend/${extIdx}`, { action }); toast.success(`Extension ${action}d`); fetchData(); }
    catch { toast.error('Action failed'); }
  };

  const pendingExt = bookings.filter(b => b.extensionRequests?.some(e => e.status === 'pending'));
  const totalRevenue = bookings.filter(b => b.paymentStatus === 'paid').reduce((a, b) => a + b.amount, 0);

  const tabStyle = (t) => ({ flex:1, padding:'8px', borderRadius:7, border:'none', cursor:'pointer', background:tab===t?'#21262D':'transparent', color:tab===t?'#E6EDF3':'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.8rem', transition:'all 0.15s' });

  return (
    <div style={{ background:'#0D1117', minHeight:'100vh', paddingTop:76, paddingBottom:40 }}>
      <div style={{ maxWidth:860, margin:'0 auto', padding:'0 1.5rem' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
          <div>
            <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.4rem', color:'#E6EDF3', marginBottom:3 }}>Owner Hub</h1>
            <p style={{ color:'#8B949E', fontSize:'0.85rem' }}>{user?.name}</p>
          </div>
          <button onClick={() => navigate('/list-parking')} style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.85rem', cursor:'pointer' }}>
            <Plus size={14} />Add Spot
          </button>
        </div>

        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:'1.25rem' }}>
          {[
            { label:'My Spots', value:spots.length, color:'#388BFD' },
            { label:'Total Bookings', value:bookings.length, color:'#2EA043' },
            { label:'Active Now', value:bookings.filter(b=>['confirmed','active'].includes(b.status)).length, color:'#A371F7' },
            { label:'Revenue', value:`₹${totalRevenue}`, color:'#D29922' },
          ].map(s => (
            <div key={s.label} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'0.85rem', textAlign:'center' }}>
              <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.1rem', color:s.color }}>{s.value}</div>
              <div style={{ color:'#8B949E', fontSize:'0.72rem', marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Pending extensions alert */}
        {pendingExt.length > 0 && (
          <div style={{ background:'rgba(163,113,247,0.08)', border:'1px solid rgba(163,113,247,0.25)', borderRadius:10, padding:'0.85rem', marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <Clock size={15} color="#A371F7" />
              <span style={{ color:'#A371F7', fontSize:'0.83rem', fontWeight:600 }}>{pendingExt.length} extension request{pendingExt.length>1?'s':''} awaiting response</span>
            </div>
            <button onClick={() => setTab('extensions')} style={{ padding:'5px 12px', background:'#A371F7', border:'none', borderRadius:7, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.78rem', cursor:'pointer' }}>Review</button>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display:'flex', gap:3, background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:3, marginBottom:'1rem' }}>
          {[['spots','My Spots'],['bookings','Bookings'],['extensions',`Extensions${pendingExt.length>0?` (${pendingExt.length})`:''}` ]].map(([v,l]) =>
            <button key={v} style={tabStyle(v)} onClick={() => setTab(v)}>{l}</button>
          )}
        </div>

        {/* Spots tab */}
        {tab === 'spots' && (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {spots.length === 0 ? (
              <div style={{ textAlign:'center', padding:'3rem', color:'#484F58' }}>
                <div style={{ marginBottom:8 }}><svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='#388BFD' strokeWidth='1.8' strokeLinecap='round'><rect x='4' y='2' width='16' height='20' rx='2'/><line x1='9' y1='6' x2='9' y2='6.01'/><line x1='15' y1='6' x2='15' y2='6.01'/><line x1='9' y1='10' x2='9' y2='10.01'/><line x1='15' y1='10' x2='15' y2='10.01'/><line x1='9' y1='14' x2='9' y2='14.01'/><line x1='15' y1='14' x2='15' y2='14.01'/><line x1='9' y1='18' x2='15' y2='18'/></svg></div>
                <div style={{ color:'#8B949E', fontSize:'0.95rem', marginBottom:'1rem' }}>No parking spots listed yet</div>
                <button onClick={() => navigate('/list-parking')} style={{ padding:'9px 18px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>List Your First Spot</button>
              </div>
            ) : spots.map(spot => (
              <div key={spot._id} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                  <div>
                    <div style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.92rem' }}>{spot.name}</div>
                    <div style={{ color:'#8B949E', fontSize:'0.78rem', marginTop:2 }}>{spot.address}</div>
                  </div>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <button onClick={() => navigate(`/list-parking/${spot._id}/edit`)} style={{ display:'flex', alignItems:'center', gap:4, padding:'5px 10px', background:'#1C2333', border:'1px solid #30363D', borderRadius:7, color:'#8B949E', fontSize:'0.75rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans' }}>
                      <Edit2 size={12} />Edit
                    </button>
                    <button onClick={() => toggleSpot(spot._id, spot.isActive)} style={{ display:'flex', alignItems:'center', gap:4, padding:'5px 10px', background:spot.isActive?'rgba(46,160,67,0.08)':'rgba(248,81,73,0.08)', border:`1px solid ${spot.isActive?'rgba(46,160,67,0.25)':'rgba(248,81,73,0.25)'}`, borderRadius:7, color:spot.isActive?'#2EA043':'#F85149', fontSize:'0.75rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontWeight:600 }}>
                      {spot.isActive ? <ToggleRight size={13}/> : <ToggleLeft size={13}/>}{spot.isActive?'Active':'Inactive'}
                    </button>
                  </div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:7 }}>
                  {[['Slots',`${spot.availableSlots}/${spot.totalSlots}`],['Weekday',`₹${spot.weekdayPrice||spot.pricePerHour}/hr`],['Weekend',`₹${spot.weekendPrice||spot.pricePerHour}/hr`],['Rating',spot.rating?.toFixed(1)||'—']].map(([k,v]) => (
                    <div key={k} style={{ background:'#1C2333', padding:'7px 10px', borderRadius:7, textAlign:'center' }}>
                      <div style={{ color:'#484F58', fontSize:'0.67rem', marginBottom:2 }}>{k}</div>
                      <div style={{ color:'#E6EDF3', fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.85rem' }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bookings tab */}
        {tab === 'bookings' && (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {bookings.length === 0 ? <div style={{ textAlign:'center', color:'#484F58', padding:'3rem' }}>No bookings yet</div> :
              bookings.map(b => {
                const sc = statusColor[b.status] || '#8B949E';
                return (
                  <div key={b._id} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                      <div>
                        <span style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.88rem' }}>{b.user?.name}</span>
                        <span style={{ color:'#484F58', fontSize:'0.75rem', marginLeft:8 }}>#{b.bookingId}</span>
                      </div>
                      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                        <span style={{ fontFamily:'Space Grotesk', fontWeight:700, color:'#E6EDF3' }}>₹{b.amount}</span>
                        <span style={{ background:`${sc}12`, color:sc, padding:'2px 8px', borderRadius:5, fontSize:'0.7rem', fontWeight:700, border:`1px solid ${sc}20`, textTransform:'uppercase' }}>{b.status.replace('_',' ')}</span>
                      </div>
                    </div>
                    <div style={{ color:'#8B949E', fontSize:'0.78rem' }}>
                      {b.parkingSpot?.name} · {b.vehiclePlate} · {new Date(b.startTime).toLocaleDateString('en-IN')} {new Date(b.startTime).toLocaleTimeString('en-IN',{timeStyle:'short'})} → {new Date(b.endTime).toLocaleTimeString('en-IN',{timeStyle:'short'})}
                    </div>
                    {b.user?.phone && <div style={{ color:'#484F58', fontSize:'0.75rem', marginTop:3 }}>📞 {b.user.phone}</div>}
                  </div>
                );
              })
            }
          </div>
        )}

        {/* Extensions tab */}
        {tab === 'extensions' && (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {bookings.filter(b => b.extensionRequests?.length > 0).length === 0 ?
              <div style={{ textAlign:'center', color:'#484F58', padding:'3rem' }}>No extension requests</div> :
              bookings.filter(b => b.extensionRequests?.length > 0).flatMap(b =>
                b.extensionRequests.map((ext, idx) => (
                  <div key={`${b._id}-${idx}`} style={{ background:'#161B22', border:`1px solid ${ext.status==='pending'?'rgba(163,113,247,0.3)':'#21262D'}`, borderRadius:10, padding:'1rem' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                      <div>
                        <div style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.9rem' }}>{b.user?.name}</div>
                        <div style={{ color:'#8B949E', fontSize:'0.78rem', marginTop:2 }}>{b.parkingSpot?.name} · #{b.bookingId}</div>
                      </div>
                      <span style={{ background:ext.status==='pending'?'rgba(163,113,247,0.1)':ext.status==='approved'?'rgba(46,160,67,0.1)':'rgba(248,81,73,0.1)', color:ext.status==='pending'?'#A371F7':ext.status==='approved'?'#2EA043':'#F85149', padding:'3px 10px', borderRadius:5, fontSize:'0.72rem', fontWeight:700, textTransform:'uppercase', border:'none' }}>{ext.status}</span>
                    </div>
                    <div style={{ background:'#1C2333', borderRadius:7, padding:'8px 10px', marginBottom:10, fontSize:'0.8rem' }}>
                      <div style={{ color:'#8B949E' }}>Current exit: <strong style={{color:'#E6EDF3'}}>{new Date(b.endTime).toLocaleString('en-IN',{timeStyle:'short',dateStyle:'short'})}</strong></div>
                      <div style={{ color:'#8B949E', marginTop:3 }}>Requested: <strong style={{color:'#A371F7'}}>{new Date(ext.requestedEndTime).toLocaleString('en-IN',{timeStyle:'short',dateStyle:'short'})}</strong></div>
                      {ext.reason && <div style={{ color:'#8B949E', marginTop:3 }}>Reason: <em style={{color:'#E6EDF3'}}>{ext.reason}</em></div>}
                      <div style={{ color:'#D29922', marginTop:3, fontWeight:600 }}>Additional: ₹{ext.additionalAmount}</div>
                    </div>
                    {ext.status === 'pending' && (
                      <div style={{ display:'flex', gap:8 }}>
                        <button onClick={() => handleExt(b._id, idx, 'approve')} style={{ flex:1, padding:'9px', background:'rgba(46,160,67,0.12)', border:'1px solid rgba(46,160,67,0.3)', borderRadius:8, color:'#2EA043', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.83rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:5 }}>
                          <CheckCircle size={14}/>Approve
                        </button>
                        <button onClick={() => handleExt(b._id, idx, 'reject')} style={{ flex:1, padding:'9px', background:'rgba(248,81,73,0.08)', border:'1px solid rgba(248,81,73,0.25)', borderRadius:8, color:'#F85149', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.83rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:5 }}>
                          <XCircle size={14}/>Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )
            }
          </div>
        )}
      </div>
    </div>
  );
}
