import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API, useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { ChevronRight, Phone, AlertCircle, Clock, Info } from 'lucide-react';

const PLATFORM_FEE = 10;

export default function BookingPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [spot, setSpot] = useState(null);
  const [loading, setLoading] = useState(false);

  const now = new Date();
  const pad = n => String(n).padStart(2,'0');
  const defaultStart = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}T${pad(Math.min(now.getHours()+2,22))}:00`;
  const defaultEnd = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}T${pad(Math.min(now.getHours()+4,22))}:00`;

  const [form, setForm] = useState({ startTime:defaultStart, endTime:defaultEnd, vehiclePlate:'', vehicleType:'car', valetRequested:params.get('valet')==='true', notes:'' });

  useEffect(() => { axios.get(`${API}/parking/${id}`).then(r => setSpot(r.data)); }, [id]);

  const set = k => e => setForm(p => ({ ...p, [k]:e.target.value }));
  const isWeekend = [0,6].includes(new Date(form.startTime).getDay());
  const price = spot ? (isWeekend ? (spot.weekendPrice||spot.pricePerHour) : (spot.weekdayPrice||spot.pricePerHour)) : 0;
  const duration = Math.max(0, (new Date(form.endTime)-new Date(form.startTime))/3600000);
  const valetFee = form.valetRequested ? 100 : 0;
  const parkingFee = Math.ceil(duration * price);
  const total = parkingFee + valetFee + PLATFORM_FEE;

  const bufferOpen = spot?.weekdayHours?.open ? parseInt(spot.weekdayHours.open)+1 : 7;
  const bufferClose = spot?.weekdayHours?.close ? parseInt(spot.weekdayHours.close)-1 : 22;

  const handleBook = async () => {
    if (!form.vehiclePlate) return toast.error('Enter vehicle plate number');
    if (duration <= 0) return toast.error('End time must be after start time');
    if ((user?.wallet||0) < 200) return toast.error('Minimum ₹200 wallet balance required. Please top up.');
    setLoading(true);
    try {
      const res = await axios.post(`${API}/bookings`, { parkingSpotId:id, ...form, vehiclePlate:form.vehiclePlate.toUpperCase() });
      toast.success('Booking confirmed!');
      navigate(`/payment/${res.data._id}`);
    } catch(e) { toast.error(e.response?.data?.error||'Booking failed'); }
    finally { setLoading(false); }
  };

  if (!spot) return <div style={{ height:'100vh', background:'#0D1117', display:'flex', alignItems:'center', justifyContent:'center', color:'#8B949E' }}>Loading...</div>;

  const inp = { width:'100%', background:'#0D1117', border:'1px solid #30363D', borderRadius:8, padding:'10px 14px', color:'#E6EDF3', fontSize:'0.88rem', fontFamily:'Plus Jakarta Sans', outline:'none', boxSizing:'border-box' };
  const lbl = { color:'#8B949E', fontSize:'0.78rem', fontWeight:500, display:'block', marginBottom:5 };

  return (
    <div style={{ background:'#0D1117', minHeight:'100vh', paddingTop:76, paddingBottom:40 }}>
      <div style={{ maxWidth:580, margin:'0 auto', padding:'0 1.5rem' }}>
        <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.3rem', color:'#E6EDF3', marginBottom:3 }}>Book Parking</h1>
        <p style={{ color:'#8B949E', fontSize:'0.83rem', marginBottom:'1.25rem' }}>{spot.name}</p>

        {/* Wallet warning */}
        {(user?.wallet||0) < 200 && (
          <div style={{ background:'rgba(248,81,73,0.06)', border:'1px solid rgba(248,81,73,0.2)', borderRadius:9, padding:'0.85rem', marginBottom:'1rem', display:'flex', gap:8 }}>
            <AlertCircle size={15} color="#F85149" style={{ flexShrink:0, marginTop:1 }}/>
            <div>
              <p style={{ color:'#F85149', fontSize:'0.82rem', fontWeight:600 }}>Minimum ₹200 wallet balance required</p>
              <p style={{ color:'#8B949E', fontSize:'0.75rem', marginTop:2 }}>Current: ₹{user?.wallet||0} — Top up via My Bookings dashboard</p>
            </div>
          </div>
        )}

        {/* Buffer info */}
        <div style={{ background:'rgba(56,139,253,0.05)', border:'1px solid rgba(56,139,253,0.18)', borderRadius:9, padding:'0.8rem', marginBottom:'1rem', display:'flex', gap:7 }}>
          <Clock size={14} color="#388BFD" style={{ flexShrink:0, marginTop:1 }}/>
          <p style={{ color:'#388BFD', fontSize:'0.78rem' }}>
            Bookable window today: <strong>{pad(bufferOpen)}:00 – {pad(bufferClose)}:00</strong> (1-hour buffer from owner's listed hours)
          </p>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {/* Time */}
          <Section title="Booking Duration">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <div><label style={lbl}>Entry Time</label><input type="datetime-local" value={form.startTime} onChange={set('startTime')} style={inp}/></div>
              <div><label style={lbl}>Exit Time</label><input type="datetime-local" value={form.endTime} onChange={set('endTime')} style={inp}/></div>
            </div>
            {duration > 0 && (
              <div style={{ marginTop:8, padding:'6px 10px', background:'rgba(46,160,67,0.07)', borderRadius:7, display:'flex', gap:12, flexWrap:'wrap' }}>
                <span style={{ color:'#2EA043', fontSize:'0.78rem', fontWeight:500 }}>{duration.toFixed(1)} hours</span>
                <span style={{ color:'#8B949E', fontSize:'0.78rem' }}>{isWeekend?'Weekend':'Weekday'} rate: ₹{price}/hr</span>
              </div>
            )}
          </Section>

          {/* Vehicle */}
          <Section title="Vehicle Details">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <div>
                <label style={lbl}>License Plate *</label>
                <input value={form.vehiclePlate} onChange={set('vehiclePlate')} placeholder="TS09AB1234" style={{ ...inp, textTransform:'uppercase' }}/>
              </div>
              <div>
                <label style={lbl}>Vehicle Type</label>
                <select value={form.vehicleType} onChange={set('vehicleType')} style={{ ...inp, cursor:'pointer' }}>
                  <option value="car">Car</option><option value="bike">Motorcycle</option><option value="suv">SUV</option><option value="ev">Electric Vehicle</option>
                </select>
              </div>
            </div>
          </Section>

          {/* Valet */}
          {spot.hasValet && (
            <Section title="Valet Service (Optional)">
              <div onClick={() => setForm(p=>({...p,valetRequested:!p.valetRequested}))} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 12px', background:form.valetRequested?'rgba(240,136,62,0.06)':'#1C2333', border:`1px solid ${form.valetRequested?'rgba(240,136,62,0.25)':'#30363D'}`, borderRadius:8, cursor:'pointer', marginBottom:form.valetRequested?8:0 }}>
                <div>
                  <div style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.85rem' }}>Valet Parking — +₹100</div>
                  <div style={{ color:'#8B949E', fontSize:'0.75rem', marginTop:2 }}>Drop your vehicle at the entrance. Ideal for peak hours and events.</div>
                </div>
                <div style={{ width:20, height:20, borderRadius:'50%', border:`2px solid ${form.valetRequested?'#F0883E':'#30363D'}`, background:form.valetRequested?'#F0883E':'transparent', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  {form.valetRequested && <div style={{ width:6, height:6, borderRadius:'50%', background:'#fff' }}/>}
                </div>
              </div>
              {form.valetRequested && (
                <div style={{ padding:'9px 12px', background:'#1C2333', border:'1px solid #30363D', borderRadius:8 }}>
                  <p style={{ color:'#F0883E', fontSize:'0.75rem', fontWeight:600, marginBottom:4 }}>Valet Contact</p>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <Phone size={12} color="#8B949E"/>
                    <span style={{ color:'#8B949E', fontSize:'0.78rem' }}>Rajesh Kumar (Valet) — </span>
                    <a href="tel:+919876543299" style={{ color:'#388BFD', fontSize:'0.78rem', textDecoration:'none', fontWeight:600 }}>+91 98765 43299</a>
                  </div>
                  <p style={{ color:'#484F58', fontSize:'0.72rem', marginTop:4 }}>Contact 10 minutes before arrival to coordinate handover</p>
                </div>
              )}
            </Section>
          )}

          {/* Notes */}
          <Section title="Special Notes (Optional)">
            <textarea value={form.notes} onChange={set('notes')} placeholder="Accessibility needs, preferred spot type..." rows={2}
              style={{ ...inp, resize:'none' }}/>
          </Section>

          {/* Summary with platform fee */}
          <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
            <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.85rem', color:'#E6EDF3', marginBottom:'0.75rem' }}>Price Breakdown</h3>
            {[
              ['Parking Fee', `₹${price}/hr × ${duration.toFixed(1)}h`, `₹${parkingFee}`],
              form.valetRequested && ['Valet Service', 'Flat rate', '₹100'],
              ['Platform Fee', 'Service charge', `₹${PLATFORM_FEE}`],
            ].filter(Boolean).map(([k,sub,v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'6px 0', borderBottom:'1px solid #21262D' }}>
                <div><div style={{ color:'#E6EDF3', fontSize:'0.83rem' }}>{k}</div><div style={{ color:'#484F58', fontSize:'0.7rem' }}>{sub}</div></div>
                <span style={{ color:'#E6EDF3', fontSize:'0.85rem', fontWeight:500 }}>{v}</span>
              </div>
            ))}
            <div style={{ display:'flex', justifyContent:'space-between', paddingTop:10, marginTop:2 }}>
              <span style={{ fontFamily:'Space Grotesk', fontWeight:700, color:'#E6EDF3' }}>Total</span>
              <span style={{ fontFamily:'Space Grotesk', fontWeight:700, color:'#2EA043', fontSize:'1.1rem' }}>₹{total}</span>
            </div>
          </div>

          <button onClick={handleBook} disabled={loading||duration<=0||(user?.wallet||0)<200} style={{ padding:'13px', background:loading||duration<=0||(user?.wallet||0)<200?'#1C2333':'#2EA043', color:loading||duration<=0||(user?.wallet||0)<200?'#484F58':'#fff', border:'none', borderRadius:10, fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.9rem', cursor:loading||duration<=0||(user?.wallet||0)<200?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:7 }}>
            {loading ? 'Creating Booking...' : <><span>Continue to Payment</span><ChevronRight size={15}/></>}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
      <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.83rem', color:'#E6EDF3', marginBottom:'0.75rem' }}>{title}</h3>
      {children}
    </div>
  );
}
