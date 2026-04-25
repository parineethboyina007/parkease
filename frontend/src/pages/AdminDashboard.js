import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import { Shield, MapPin, CreditCard, AlertTriangle, CheckCircle, Search, Trash2, ToggleLeft, ToggleRight, ChevronDown, ChevronUp, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const SC = { pending:'#D29922', confirmed:'#2EA043', active:'#388BFD', completed:'#484F58', cancelled:'#F85149', extension_requested:'#A371F7' };
const SBG = { pending:'rgba(210,153,34,0.1)', confirmed:'rgba(46,160,67,0.1)', active:'rgba(56,139,253,0.1)', completed:'rgba(72,79,88,0.1)', cancelled:'rgba(248,81,73,0.1)', extension_requested:'rgba(163,113,247,0.1)' };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [spots, setSpots]       = useState([]);
  const [tab, setTab]           = useState('bookings');
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState(null); // spotId to delete

  const load = () => Promise.all([
    axios.get(`${API}/admin/bookings`),
    axios.get(`${API}/parking`)
  ]).then(([b,s]) => { setBookings(b.data); setSpots(s.data); }).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const deleteSpot = async (spotId, spotName) => {
    try {
      const res = await axios.delete(`${API}/admin/parking/${spotId}`);
      toast.success(res.data.message || 'Parking spot deleted');
      setSpots(prev => prev.filter(s => s._id !== spotId));
      setConfirmDelete(null);
    } catch(e) { toast.error(e.response?.data?.error || 'Delete failed'); setConfirmDelete(null); }
  };

  const toggleSpot = async (spotId, isActive) => {
    try {
      await axios.put(`${API}/admin/parking/${spotId}/toggle`);
      setSpots(prev => prev.map(s => s._id === spotId ? {...s, isActive: !isActive} : s));
      toast.success(isActive ? 'Spot deactivated' : 'Spot activated');
    } catch { toast.error('Toggle failed'); }
  };

  const revenue = bookings.filter(b=>b.paymentStatus==='paid').reduce((a,b)=>a+b.amount,0);
  const active  = bookings.filter(b=>['confirmed','active'].includes(b.status)).length;
  const issues  = bookings.filter(b=>b.status==='extension_requested').length;

  const filtered = bookings.filter(b => {
    const ok = statusFilter==='all' || b.status===statusFilter;
    const q  = search.toLowerCase();
    return ok && (!search || [b.bookingId, b.user?.name, b.user?.email, b.user?.phone, b.parkingSpot?.name, b.vehiclePlate].some(v => v?.toLowerCase().includes(q)));
  });

  const ts = t => ({ flex:1, padding:'9px', borderRadius:7, border:'none', cursor:'pointer', background:tab===t?'#21262D':'transparent', color:tab===t?'#E6EDF3':'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.8rem' });

  return (
    <div style={{ background:'#0D1117', minHeight:'100vh', paddingTop:76, paddingBottom:40 }}>
      <div style={{ maxWidth:1050, margin:'0 auto', padding:'0 1.5rem' }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:'1.5rem' }}>
          <div style={{ width:40, height:40, borderRadius:10, background:'rgba(163,113,247,0.1)', border:'1px solid rgba(163,113,247,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Shield size={18} color="#A371F7"/>
          </div>
          <div style={{ flex:1 }}>
            <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.3rem', color:'#E6EDF3' }}>Admin Dashboard</h1>
            <p style={{ color:'#8B949E', fontSize:'0.75rem' }}>Customer Support & Operations Centre</p>
          </div>
          <button onClick={() => navigate('/analytics')} style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', background:'rgba(163,113,247,0.08)', border:'1px solid rgba(163,113,247,0.25)', borderRadius:8, color:'#A371F7', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.82rem', cursor:'pointer' }}>
            <BarChart3 size={14}/>Analytics
          </button>
        </div>

        {/* KPIs */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:10, marginBottom:'1.25rem' }}>
          {[
            { Icon:CreditCard,    label:'Total Bookings',  value:bookings.length, color:'#388BFD', bg:'rgba(56,139,253,0.08)' },
            { Icon:CheckCircle,   label:'Active Now',      value:active,          color:'#2EA043', bg:'rgba(46,160,67,0.08)' },
            { Icon:AlertTriangle, label:'Needs Attention', value:issues,          color:'#D29922', bg:'rgba(210,153,34,0.08)' },
            { Icon:MapPin,        label:'Parking Spots',   value:spots.length,    color:'#A371F7', bg:'rgba(163,113,247,0.08)' },
            { Icon:CreditCard,    label:'Revenue',         value:`₹${revenue.toLocaleString('en-IN')}`, color:'#F0883E', bg:'rgba(240,136,62,0.08)' },
          ].map(({ Icon,label,value,color,bg }) => (
            <div key={label} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'0.9rem' }}>
              <div style={{ width:32, height:32, borderRadius:8, background:bg, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:8 }}>
                <Icon size={15} color={color}/>
              </div>
              <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.05rem', color }}>{value}</div>
              <div style={{ color:'#8B949E', fontSize:'0.7rem', marginTop:2 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Alert */}
        {issues > 0 && (
          <div style={{ background:'rgba(210,153,34,0.06)', border:'1px solid rgba(210,153,34,0.2)', borderRadius:10, padding:'0.85rem', marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <AlertTriangle size={15} color="#D29922"/>
              <span style={{ color:'#D29922', fontSize:'0.83rem', fontWeight:600 }}>{issues} extension request{issues>1?'s':''} awaiting owner response</span>
            </div>
            <button onClick={()=>{setStatusFilter('extension_requested');setTab('bookings');}} style={{ padding:'5px 12px', background:'rgba(210,153,34,0.15)', border:'1px solid rgba(210,153,34,0.3)', borderRadius:7, color:'#D29922', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.75rem', cursor:'pointer' }}>Review</button>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display:'flex', gap:3, background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:3, marginBottom:'1rem' }}>
          {[['bookings','Bookings'],['spots','Parking Spots']].map(([v,l]) =>
            <button key={v} style={ts(v)} onClick={()=>setTab(v)}>{l}</button>
          )}
        </div>

        {/* Bookings panel */}
        {tab === 'bookings' && (
          <>
            <div style={{ display:'flex', gap:8, marginBottom:'1rem', flexWrap:'wrap' }}>
              <div style={{ position:'relative', flex:'1 1 240px' }}>
                <Search size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#484F58', pointerEvents:'none' }}/>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search ID, name, phone, vehicle plate..."
                  style={{ width:'100%', background:'#161B22', border:'1px solid #30363D', borderRadius:8, padding:'9px 12px 9px 30px', color:'#E6EDF3', fontSize:'0.83rem', fontFamily:'Plus Jakarta Sans', outline:'none', boxSizing:'border-box' }}/>
              </div>
              <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} style={{ background:'#161B22', border:'1px solid #30363D', borderRadius:8, padding:'9px 12px', color:'#8B949E', fontSize:'0.83rem', fontFamily:'Plus Jakarta Sans', outline:'none', cursor:'pointer' }}>
                <option value="all">All Status</option>
                {['pending','confirmed','active','completed','cancelled','extension_requested'].map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}
              </select>
            </div>
            <div style={{ color:'#484F58', fontSize:'0.72rem', marginBottom:8 }}>{filtered.length} result{filtered.length!==1?'s':''}</div>
            {loading ? <div style={{ textAlign:'center', color:'#484F58', padding:'3rem' }}>Loading...</div> :
              filtered.length===0 ? <div style={{ textAlign:'center', color:'#484F58', padding:'2rem' }}>No bookings match search</div> :
              filtered.map(b => <AdminBookingRow key={b._id} booking={b}/>)
            }
          </>
        )}

        {/* Parking spots panel */}
        {tab === 'spots' && (
          <>
            <div style={{ color:'#8B949E', fontSize:'0.75rem', marginBottom:'0.75rem' }}>
              {spots.filter(s=>s.isActive).length} active · {spots.filter(s=>!s.isActive).length} inactive — click a row to manage
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {spots.map(s => (
                <div key={s._id} style={{ background:'#161B22', border:`1px solid ${!s.isActive?'rgba(248,81,73,0.2)':'#21262D'}`, borderRadius:10, padding:'1rem' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:10 }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4, flexWrap:'wrap' }}>
                        <span style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.88rem' }}>{s.name}</span>
                        <span style={{ background:s.isActive?'rgba(46,160,67,0.1)':'rgba(248,81,73,0.1)', color:s.isActive?'#2EA043':'#F85149', padding:'2px 8px', borderRadius:5, fontSize:'0.68rem', fontWeight:700 }}>{s.isActive?'Active':'Inactive'}</span>
                        <span style={{ background:'#1C2333', color:'#8B949E', padding:'2px 8px', borderRadius:5, fontSize:'0.68rem', textTransform:'capitalize' }}>{s.type}</span>
                      </div>
                      <div style={{ color:'#8B949E', fontSize:'0.75rem', marginBottom:6 }}>{s.address}</div>
                      <div style={{ display:'flex', gap:12, fontSize:'0.75rem', flexWrap:'wrap' }}>
                        <span style={{color:'#8B949E'}}>Slots: <strong style={{color:'#E6EDF3'}}>{s.availableSlots}/{s.totalSlots}</strong></span>
                        <span style={{color:'#8B949E'}}>₹<strong style={{color:'#E6EDF3'}}>{s.pricePerHour}</strong>/hr</span>
                        <span style={{color:'#8B949E'}}>Weekday: <strong style={{color:'#E6EDF3'}}>₹{s.weekdayPrice||s.pricePerHour}</strong></span>
                        <span style={{color:'#8B949E'}}>Weekend: <strong style={{color:'#E6EDF3'}}>₹{s.weekendPrice||s.pricePerHour}</strong></span>
                        <span style={{color:'#8B949E'}}>★ <strong style={{color:'#D29922'}}>{s.rating?.toFixed(1)||'—'}</strong> ({s.reviewCount||0})</span>
                      </div>
                    </div>
                    {/* Actions */}
                    <div style={{ display:'flex', gap:8, flexShrink:0 }}>
                      <button onClick={() => toggleSpot(s._id, s.isActive)} style={{ display:'flex', alignItems:'center', gap:5, padding:'7px 12px', background:s.isActive?'rgba(46,160,67,0.08)':'rgba(248,81,73,0.08)', border:`1px solid ${s.isActive?'rgba(46,160,67,0.25)':'rgba(248,81,73,0.25)'}`, borderRadius:7, color:s.isActive?'#2EA043':'#F85149', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.75rem', cursor:'pointer' }}>
                        {s.isActive ? <ToggleRight size={13}/> : <ToggleLeft size={13}/>}
                        {s.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => setConfirmDelete(s)} style={{ display:'flex', alignItems:'center', gap:5, padding:'7px 12px', background:'rgba(248,81,73,0.08)', border:'1px solid rgba(248,81,73,0.25)', borderRadius:7, color:'#F85149', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.75rem', cursor:'pointer' }}>
                        <Trash2 size={13}/>Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:2000, padding:'1rem' }}>
          <div style={{ background:'#161B22', border:'1px solid #30363D', borderRadius:14, padding:'1.75rem', maxWidth:420, width:'100%' }}>
            <div style={{ width:48, height:48, borderRadius:12, background:'rgba(248,81,73,0.1)', border:'1px solid rgba(248,81,73,0.2)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'1.1rem' }}>
              <Trash2 size={22} color="#F85149"/>
            </div>
            <h3 style={{ fontFamily:'Space Grotesk', fontWeight:700, color:'#E6EDF3', fontSize:'1.05rem', marginBottom:8 }}>Delete Parking Spot?</h3>
            <p style={{ color:'#8B949E', fontSize:'0.85rem', marginBottom:6, lineHeight:1.5 }}>
              <strong style={{color:'#E6EDF3'}}>{confirmDelete.name}</strong> will be permanently removed.
            </p>
            <div style={{ background:'rgba(248,81,73,0.06)', border:'1px solid rgba(248,81,73,0.15)', borderRadius:8, padding:'10px 12px', marginBottom:'1.25rem' }}>
              <p style={{ color:'#F85149', fontSize:'0.8rem', fontWeight:600, marginBottom:3 }}>This will also:</p>
              <p style={{ color:'#8B949E', fontSize:'0.78rem' }}>• Cancel all active bookings for this spot</p>
              <p style={{ color:'#8B949E', fontSize:'0.78rem' }}>• Permanently delete the listing</p>
              <p style={{ color:'#8B949E', fontSize:'0.78rem' }}>• This action cannot be undone</p>
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={() => deleteSpot(confirmDelete._id, confirmDelete.name)} style={{ flex:1, padding:'11px', background:'#F85149', border:'none', borderRadius:9, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:700, fontSize:'0.88rem', cursor:'pointer' }}>
                Yes, Delete Permanently
              </button>
              <button onClick={() => setConfirmDelete(null)} style={{ padding:'11px 18px', background:'#1C2333', border:'1px solid #30363D', borderRadius:9, color:'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminBookingRow({ booking: b }) {
  const [open, setOpen] = useState(false);
  const sc = SC[b.status]||'#484F58', bg = SBG[b.status]||'rgba(72,79,88,0.1)';
  return (
    <div style={{ background:'#161B22', border:`1px solid ${b.status==='extension_requested'?'rgba(163,113,247,0.25)':'#21262D'}`, borderRadius:10, marginBottom:8, overflow:'hidden' }}>
      <div onClick={() => setOpen(!open)} style={{ padding:'0.9rem', cursor:'pointer' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:10 }}>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:5, flexWrap:'wrap' }}>
              <span style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.85rem' }}>#{b.bookingId}</span>
              <span style={{ background:bg, color:sc, padding:'1px 7px', borderRadius:5, fontSize:'0.67rem', fontWeight:700, textTransform:'uppercase' }}>{b.status.replace('_',' ')}</span>
              {b.paymentStatus==='paid' && <span style={{ background:'rgba(46,160,67,0.08)', color:'#2EA043', padding:'1px 7px', borderRadius:5, fontSize:'0.67rem', fontWeight:700 }}>PAID</span>}
              {b.valetRequested && <span style={{ background:'rgba(240,136,62,0.08)', color:'#F0883E', padding:'1px 7px', borderRadius:5, fontSize:'0.67rem', fontWeight:700 }}>VALET</span>}
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:'3px 12px' }}>
              <BI label="Customer" value={b.user?.name||'—'}/>
              <BI label="Contact"  value={b.user?.phone||b.user?.email||'—'}/>
              <BI label="Location" value={b.parkingSpot?.name||'—'}/>
              <BI label="Vehicle"  value={b.vehiclePlate||'—'}/>
              <BI label="Slot"     value={`F${b.floorNumber} S#${b.slotNumber}`}/>
              <BI label="Amount"   value={`₹${b.amount}`}/>
            </div>
            {b.extensionRequests?.some(e=>e.status==='pending') && (
              <div style={{ marginTop:6, display:'flex', alignItems:'center', gap:5, padding:'4px 8px', background:'rgba(163,113,247,0.06)', borderRadius:6 }}>
                <AlertTriangle size={11} color="#A371F7"/>
                <span style={{ color:'#A371F7', fontSize:'0.72rem', fontWeight:600 }}>Extension pending — owner must respond</span>
              </div>
            )}
          </div>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:4, flexShrink:0 }}>
            <div style={{ color:'#484F58', fontSize:'0.68rem' }}>{new Date(b.createdAt).toLocaleDateString('en-IN')}</div>
            <div style={{ color:'#388BFD', fontSize:'0.72rem', display:'flex', alignItems:'center', gap:3 }}>
              {open ? <ChevronUp size={12}/> : <ChevronDown size={12}/>} Details
            </div>
          </div>
        </div>
      </div>
      {open && (
        <div style={{ borderTop:'1px solid #21262D', padding:'0.85rem', background:'#0D1117' }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))', gap:8, marginBottom:b.extensionRequests?.length>0?10:0 }}>
            <BI2 label="Entry Time"  value={new Date(b.startTime).toLocaleString('en-IN',{dateStyle:'short',timeStyle:'short'})}/>
            <BI2 label="Exit Time"   value={new Date(b.endTime).toLocaleString('en-IN',{dateStyle:'short',timeStyle:'short'})}/>
            {b.actualEntryTime && <BI2 label="Actual Entry" value={new Date(b.actualEntryTime).toLocaleString('en-IN',{timeStyle:'short',dateStyle:'short'})} color="#2EA043"/>}
            {b.actualExitTime  && <BI2 label="Actual Exit"  value={new Date(b.actualExitTime).toLocaleString('en-IN',{timeStyle:'short',dateStyle:'short'})} color="#F85149"/>}
            <BI2 label="Payment ID"  value={b.paymentId||'—'}/>
            <BI2 label="Duration"    value={`${b.duration?.toFixed(1)||'—'} hrs`}/>
          </div>
          {b.extensionRequests?.length > 0 && (
            <div>
              <p style={{ color:'#8B949E', fontSize:'0.7rem', fontWeight:700, textTransform:'uppercase', marginBottom:6 }}>Extension History</p>
              {b.extensionRequests.map((e,i)=>(
                <div key={i} style={{ padding:'6px 10px', background:'#161B22', borderRadius:7, marginBottom:5, fontSize:'0.75rem', display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
                  <span style={{ color:e.status==='pending'?'#A371F7':e.status==='approved'?'#2EA043':'#F85149', fontWeight:700, textTransform:'uppercase' }}>{e.status}</span>
                  <span style={{ color:'#8B949E' }}>→ {new Date(e.requestedEndTime).toLocaleString('en-IN',{timeStyle:'short',dateStyle:'short'})}</span>
                  {e.reason && <span style={{ color:'#484F58' }}>"{e.reason}"</span>}
                  <span style={{ color:'#D29922', fontWeight:600 }}>+₹{e.additionalAmount}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const BI  = ({label,value}) => <div><span style={{color:'#484F58',fontSize:'0.7rem'}}>{label}: </span><span style={{color:'#8B949E',fontSize:'0.73rem',fontWeight:500}}>{value}</span></div>;
const BI2 = ({label,value,color}) => <div style={{background:'#161B22',padding:'7px 10px',borderRadius:7}}><div style={{color:'#484F58',fontSize:'0.67rem',marginBottom:2}}>{label}</div><div style={{color:color||'#E6EDF3',fontSize:'0.8rem',fontWeight:500}}>{value}</div></div>;
