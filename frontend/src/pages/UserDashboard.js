import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API, useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { Clock, MapPin, Car, Plus, Wallet, Star } from 'lucide-react';
import StarRating from '../components/StarRating';

const statusColor = { pending:'#D29922', confirmed:'#2EA043', active:'#388BFD', completed:'#8B949E', cancelled:'#F85149', extension_requested:'#A371F7' };

export default function UserDashboard() {
  const { user, updateUser, API:api } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');
  const [selected, setSelected] = useState(null);
  const [extForm, setExtForm] = useState({ newEndTime:'', reason:'' });
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating:5, comment:'' });
  const [topupAmt, setTopupAmt] = useState(500);
  const [showTopup, setShowTopup] = useState(false);

  const fetchBookings = () => axios.get(`${API}/bookings/my`).then(r => setBookings(r.data)).finally(() => setLoading(false));
  useEffect(() => { fetchBookings(); }, []);

  const filtered = bookings.filter(b => tab === 'active' ? ['confirmed','pending','active','extension_requested'].includes(b.status) : tab === 'past' ? ['completed','cancelled'].includes(b.status) : true);

  const requestExt = async (bid) => {
    if (!extForm.newEndTime) return toast.error('Select new end time');
    try { await axios.post(`${API}/bookings/${bid}/extend`, extForm); toast.success('Extension requested!'); setSelected(null); fetchBookings(); }
    catch { toast.error('Extension request failed'); }
  };

  const cancelBooking = async (bid) => {
    if (!window.confirm('Cancel this booking? Refunds as per policy.')) return;
    try { await axios.put(`${API}/bookings/${bid}/cancel`); toast.success('Booking cancelled'); fetchBookings(); }
    catch { toast.error('Cancel failed'); }
  };

  const handleTopup = async () => {
    if (!topupAmt || topupAmt < 200) return toast.error('Minimum top-up is ₹200');
    try {
      const orderRes = await axios.post(`${API}/payments/topup`, { amount: topupAmt });
      if (orderRes.data.demo) {
        await axios.post(`${API}/payments/topup-confirm`, { amount: topupAmt });
        const me = await axios.get(`${API}/auth/me`);
        updateUser(me.data.user);
        toast.success(`₹${topupAmt} added to wallet!`);
        setShowTopup(false);
        return;
      }
      const rzp = new window.Razorpay({
        key: orderRes.data.key, amount: orderRes.data.amount, currency:'INR',
        name:'ParkEase Wallet', description:'Wallet Top-up',
        order_id: orderRes.data.orderId,
        handler: async () => {
          await axios.post(`${API}/payments/topup-confirm`, { amount: topupAmt });
          const me = await axios.get(`${API}/auth/me`);
          updateUser(me.data.user);
          toast.success(`₹${topupAmt} added to wallet!`);
          setShowTopup(false);
        },
        theme: { color:'#2EA043' }
      });
      rzp.open();
    } catch { toast.error('Top-up failed'); }
  };

  const submitReview = async () => {
    if (!reviewTarget) return;
    try {
      await axios.post(`${API}/parking/${reviewTarget.parkingSpot._id}/review`, reviewForm);
      toast.success('Review submitted! Thank you.');
      setReviewTarget(null);
    } catch { toast.error('Review failed'); }
  };

  const card = { background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem', marginBottom:10 };
  const tabStyle = (t) => ({ flex:1, padding:'8px', borderRadius:7, border:'none', cursor:'pointer', background:tab===t?'#21262D':'transparent', color:tab===t?'#E6EDF3':'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.8rem', transition:'all 0.15s' });

  return (
    <div style={{ background:'#0D1117', minHeight:'100vh', paddingTop:76, paddingBottom:40 }}>
      <div style={{ maxWidth:760, margin:'0 auto', padding:'0 1.5rem' }}>
        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
          <div>
            <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.4rem', color:'#E6EDF3', marginBottom:3 }}>My Dashboard</h1>
            <p style={{ color:'#8B949E', fontSize:'0.85rem' }}>Welcome back, {user?.name?.split(' ')[0]}</p>
          </div>
          <button onClick={() => navigate('/home')} style={{ padding:'9px 16px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.85rem', cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
            <Plus size={14} />Book Parking
          </button>
        </div>

        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:'1.25rem' }}>
          {[
            { label:'Total', value:bookings.length, color:'#388BFD' },
            { label:'Active', value:bookings.filter(b=>['confirmed','active'].includes(b.status)).length, color:'#2EA043' },
            { label:'Completed', value:bookings.filter(b=>b.status==='completed').length, color:'#8B949E' },
            { label:'Spent', value:`₹${bookings.filter(b=>b.paymentStatus==='paid').reduce((a,b)=>a+b.amount,0)}`, color:'#D29922' },
          ].map(s => (
            <div key={s.label} style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'0.85rem', textAlign:'center' }}>
              <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.1rem', color:s.color }}>{s.value}</div>
              <div style={{ color:'#8B949E', fontSize:'0.72rem', marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Wallet */}
        <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem', marginBottom:'1.25rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:40, height:40, borderRadius:10, background:'rgba(210,153,34,0.12)', border:'1px solid rgba(210,153,34,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Wallet size={18} color="#D29922" />
              </div>
              <div>
                <div style={{ color:'#8B949E', fontSize:'0.75rem' }}>ParkEase Wallet</div>
                <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.2rem', color:'#E6EDF3' }}>₹{user?.wallet || 0}</div>
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6 }}>
              {(user?.wallet || 0) < 200 && <span style={{ background:'rgba(248,81,73,0.1)', color:'#F85149', padding:'2px 8px', borderRadius:5, fontSize:'0.72rem', fontWeight:600, border:'1px solid rgba(248,81,73,0.2)' }}>Min ₹200 required</span>}
              <button onClick={() => setShowTopup(true)} style={{ padding:'7px 14px', background:'rgba(210,153,34,0.12)', border:'1px solid rgba(210,153,34,0.25)', borderRadius:7, color:'#D29922', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.8rem', cursor:'pointer' }}>+ Top Up</button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:3, background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:3, marginBottom:'1rem' }}>
          {[['active','Active'],['past','Past'],['all','All']].map(([v,l]) =>
            <button key={v} style={tabStyle(v)} onClick={() => setTab(v)}>{l}</button>
          )}
        </div>

        {/* Bookings */}
        {loading ? <div style={{ textAlign:'center', color:'#484F58', padding:'3rem' }}>Loading bookings...</div> :
          filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:'3rem', color:'#484F58' }}>
              <MapPin size={36} style={{ marginBottom:12 }} />
              <div style={{ color:'#8B949E', fontSize:'0.95rem' }}>No bookings {tab === 'active' ? 'active' : tab === 'past' ? 'completed yet' : 'yet'}</div>
              <button onClick={() => navigate('/home')} style={{ marginTop:'1rem', padding:'9px 18px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.85rem', cursor:'pointer' }}>Find Parking</button>
            </div>
          ) : filtered.map(b => (
            <BookingCard key={b._id} booking={b}
              onExtend={() => setSelected(b)}
              onCancel={() => cancelBooking(b._id)}
              onReview={() => { setReviewTarget(b); setReviewForm({ rating:5, comment:'' }); }}
            />
          ))
        }
      </div>

      {/* Topup Modal */}
      {showTopup && (
        <Modal title="Top Up Wallet" onClose={() => setShowTopup(false)}>
          <p style={{ color:'#8B949E', fontSize:'0.83rem', marginBottom:'1rem' }}>Minimum wallet balance of ₹200 is required to book parking.</p>
          <label style={{ color:'#8B949E', fontSize:'0.78rem', display:'block', marginBottom:5 }}>Amount (₹)</label>
          <div style={{ display:'flex', gap:6, marginBottom:'1rem', flexWrap:'wrap' }}>
            {[200,500,1000,2000].map(a => <button key={a} onClick={() => setTopupAmt(a)} style={{ padding:'7px 14px', borderRadius:7, border:`1px solid ${topupAmt===a?'#2EA043':'#30363D'}`, background:topupAmt===a?'rgba(46,160,67,0.1)':'#1C2333', color:topupAmt===a?'#2EA043':'#8B949E', fontFamily:'Plus Jakarta Sans', fontSize:'0.83rem', cursor:'pointer' }}>₹{a}</button>)}
          </div>
          <input type="number" value={topupAmt} onChange={e=>setTopupAmt(Number(e.target.value))} style={{ width:'100%', background:'#0D1117', border:'1px solid #30363D', borderRadius:8, padding:'10px', color:'#E6EDF3', fontFamily:'Plus Jakarta Sans', outline:'none', boxSizing:'border-box', marginBottom:'1rem' }} />
          <button onClick={handleTopup} style={{ width:'100%', padding:'12px', background:'#2EA043', border:'none', borderRadius:9, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>Pay ₹{topupAmt}</button>
        </Modal>
      )}

      {/* Extension Modal */}
      {selected && (
        <Modal title="Request Time Extension" onClose={() => setSelected(null)}>
          <p style={{ color:'#8B949E', fontSize:'0.83rem', marginBottom:'0.75rem' }}>Current exit: <strong style={{color:'#E6EDF3'}}>{new Date(selected.endTime).toLocaleString('en-IN',{timeStyle:'short',dateStyle:'short'})}</strong></p>
          <p style={{ color:'#484F58', fontSize:'0.78rem', marginBottom:'1rem' }}>The owner will be notified. Response expected before your slot ends. A 1-hour buffer applies to the new end time.</p>
          <label style={{ color:'#8B949E', fontSize:'0.78rem', display:'block', marginBottom:5 }}>New Exit Time</label>
          <input type="datetime-local" value={extForm.newEndTime} onChange={e=>setExtForm(p=>({...p,newEndTime:e.target.value}))} style={{ width:'100%', background:'#0D1117', border:'1px solid #30363D', borderRadius:8, padding:'10px', color:'#E6EDF3', fontFamily:'Plus Jakarta Sans', outline:'none', boxSizing:'border-box', marginBottom:10 }}/>
          <label style={{ color:'#8B949E', fontSize:'0.78rem', display:'block', marginBottom:5 }}>Reason (optional)</label>
          <textarea value={extForm.reason} onChange={e=>setExtForm(p=>({...p,reason:e.target.value}))} placeholder="Meeting ran late, traffic..." rows={2} style={{ width:'100%', background:'#0D1117', border:'1px solid #30363D', borderRadius:8, padding:'10px', color:'#E6EDF3', fontFamily:'Plus Jakarta Sans', outline:'none', resize:'none', boxSizing:'border-box', marginBottom:'1rem' }}/>
          <div style={{ display:'flex', gap:8 }}>
            <button onClick={() => requestExt(selected._id)} style={{ flex:1, padding:'11px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>Send Request</button>
            <button onClick={() => setSelected(null)} style={{ padding:'11px 16px', background:'#1C2333', border:'1px solid #30363D', borderRadius:8, color:'#8B949E', fontFamily:'Plus Jakarta Sans', cursor:'pointer' }}>Cancel</button>
          </div>
        </Modal>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <Modal title="Rate Your Experience" onClose={() => setReviewTarget(null)}>
          <p style={{ color:'#8B949E', fontSize:'0.83rem', marginBottom:'1rem' }}>{reviewTarget.parkingSpot?.name}</p>
          <div style={{ display:'flex', gap:4, marginBottom:'1rem', justifyContent:'center' }}>
            <StarRating value={reviewForm.rating} onChange={(r) => setReviewForm(p=>({...p,rating:r}))} size={30}/>
          </div>
          <textarea value={reviewForm.comment} onChange={e=>setReviewForm(p=>({...p,comment:e.target.value}))} placeholder="How was your parking experience?" rows={3} style={{ width:'100%', background:'#0D1117', border:'1px solid #30363D', borderRadius:8, padding:'10px', color:'#E6EDF3', fontFamily:'Plus Jakarta Sans', outline:'none', resize:'none', boxSizing:'border-box', marginBottom:'1rem' }}/>
          <button onClick={submitReview} style={{ width:'100%', padding:'11px', background:'#2EA043', border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>Submit Review</button>
        </Modal>
      )}
    </div>
  );
}

function BookingCard({ booking, onExtend, onCancel, onReview }) {
  const [showQR, setShowQR] = useState(false);
  const sc = statusColor[booking.status] || '#8B949E';
  const isPaid = booking.paymentStatus === 'paid';
  const canExtend = ['confirmed','active'].includes(booking.status);
  const canCancel = ['confirmed','pending'].includes(booking.status);
  const canReview = booking.status === 'completed';

  return (
    <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, overflow:'hidden', marginBottom:10 }}>
      <div style={{ padding:'1rem' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
          <div>
            <div style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.92rem' }}>{booking.parkingSpot?.name}</div>
            <div style={{ color:'#484F58', fontSize:'0.75rem', marginTop:2 }}>#{booking.bookingId}</div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:4 }}>
            <span style={{ background:`${sc}15`, color:sc, padding:'2px 8px', borderRadius:5, fontSize:'0.7rem', fontWeight:700, border:`1px solid ${sc}25`, textTransform:'uppercase' }}>{booking.status.replace('_',' ')}</span>
            {!isPaid && booking.status !== 'cancelled' && <span style={{ background:'rgba(248,81,73,0.1)', color:'#F85149', padding:'2px 7px', borderRadius:5, fontSize:'0.68rem', fontWeight:600, border:'1px solid rgba(248,81,73,0.2)' }}>Unpaid</span>}
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:7, marginBottom:10 }}>
          {[
            [new Date(booking.startTime).toLocaleString('en-IN',{dateStyle:'short',timeStyle:'short'}), 'Entry'],
            [booking.vehiclePlate, 'Vehicle'],
            [`F${booking.floorNumber} S#${booking.slotNumber}`, 'Slot'],
          ].map(([v,k]) => (
            <div key={k} style={{ background:'#1C2333', padding:'6px 9px', borderRadius:7 }}>
              <div style={{ color:'#484F58', fontSize:'0.67rem', marginBottom:2 }}>{k}</div>
              <div style={{ color:'#E6EDF3', fontSize:'0.78rem', fontWeight:500 }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:6 }}>
          <span style={{ fontFamily:'Space Grotesk', fontWeight:700, color:'#E6EDF3', fontSize:'1rem' }}>₹{booking.amount}</span>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {isPaid && <button onClick={() => setShowQR(!showQR)} style={{ padding:'5px 11px', background:'#1C2333', border:'1px solid #30363D', borderRadius:7, color:'#8B949E', fontSize:'0.78rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontWeight:500 }}>{showQR?'Hide QR':'Show QR'}</button>}
            {canExtend && <button onClick={onExtend} style={{ padding:'5px 11px', background:'rgba(56,139,253,0.08)', border:'1px solid rgba(56,139,253,0.2)', borderRadius:7, color:'#388BFD', fontSize:'0.78rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontWeight:500 }}>Extend</button>}
            {canReview && <button onClick={onReview} style={{ padding:'5px 11px', background:'rgba(210,153,34,0.08)', border:'1px solid rgba(210,153,34,0.2)', borderRadius:7, color:'#D29922', fontSize:'0.78rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontWeight:500 }}>Review</button>}
            {canCancel && <button onClick={onCancel} style={{ padding:'5px 11px', background:'rgba(248,81,73,0.08)', border:'1px solid rgba(248,81,73,0.2)', borderRadius:7, color:'#F85149', fontSize:'0.78rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontWeight:500 }}>Cancel</button>}
          </div>
        </div>

        {booking.extensionRequests?.length > 0 && (
          <div style={{ marginTop:8, padding:'6px 10px', background:'rgba(163,113,247,0.06)', border:'1px solid rgba(163,113,247,0.15)', borderRadius:7 }}>
            <span style={{ color:'#A371F7', fontSize:'0.75rem' }}>Extension {booking.extensionRequests.at(-1).status} — {booking.extensionRequests.at(-1).reason || 'No reason given'}</span>
          </div>
        )}
      </div>

      {showQR && isPaid && (
        <div style={{ borderTop:'1px solid #21262D', padding:'0.85rem', background:'#0D1117', display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
          <QRMini label="Entry" value={booking.entryQR} color="#2EA043" />
          <QRMini label="Exit" value={booking.exitQR} color="#F85149" />
        </div>
      )}
    </div>
  );
}

function QRMini({ label, value, color }) {
  return (
    <div style={{ textAlign:'center' }}>
      <div style={{ color, fontSize:'0.75rem', fontWeight:600, marginBottom:6 }}>{label} QR</div>
      <div style={{ background:'#fff', padding:6, borderRadius:6, display:'inline-block' }}>
        <QRCodeSVG value={value || 'PARKEASE'} size={90} />
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:2000, padding:'1rem' }}>
      <div style={{ background:'#161B22', border:'1px solid #30363D', borderRadius:14, padding:'1.5rem', maxWidth:440, width:'100%', boxShadow:'0 24px 64px rgba(0,0,0,0.6)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
          <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.95rem', color:'#E6EDF3' }}>{title}</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'#8B949E', cursor:'pointer', fontSize:'1.1rem' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
