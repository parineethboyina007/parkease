import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { ArrowLeft, Check } from 'lucide-react';

const FEATURES = ['CCTV','Security Guard','Covered','EV Charging','24/7 Access','Gated Community','Well-lit','Bike Parking','Elevator','Wheelchair Accessible'];
const CITIES = ['Hyderabad','Mumbai','Delhi','Bangalore','Chennai','Pune','Kolkata','Ahmedabad','Jaipur','Lucknow'];

export default function ListParkingPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name:'', type:'residential', address:'', city:'Hyderabad',
    totalSlots:4, weekdayPrice:20, weekendPrice:30,
    weekdayOpen:'08:00', weekdayClose:'22:00', weekendOpen:'07:00', weekendClose:'23:00',
    features:[], hasValet:false, has3DView:false,
    floors:1, spotsPerRow:4, rows:2,
    // LiDAR-measured slot dimensions (in metres)
    slotLength:'5.0', slotBreadth:'2.5', slotHeight:'2.4',
  });

  useEffect(() => {
    if (isEdit) {
      axios.get(`${API}/parking/${id}`).then(r => {
        const s = r.data;
        setForm({
          name:s.name, type:s.type, address:s.address, city:'Hyderabad',
          totalSlots:s.totalSlots,
          weekdayPrice:s.weekdayPrice||s.pricePerHour, weekendPrice:s.weekendPrice||s.pricePerHour,
          weekdayOpen:s.weekdayHours?.open||'08:00', weekdayClose:s.weekdayHours?.close||'22:00',
          weekendOpen:s.weekendHours?.open||'07:00', weekendClose:s.weekendHours?.close||'23:00',
          features:s.features||[], hasValet:s.hasValet, has3DView:s.has3DView,
          floors:s.floorPlan?.floors||1, spotsPerRow:s.floorPlan?.spotsPerRow||4, rows:s.floorPlan?.rows||2,
          slotLength: s.floorPlan?.slotLength || '5.0',
          slotBreadth: s.floorPlan?.slotBreadth || '2.5',
          slotHeight: s.floorPlan?.slotHeight || '2.4',
        });
      });
    }
  }, [id, isEdit]);

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value }));
  const toggle = k => setForm(p => ({ ...p, [k]: !p[k] }));
  const toggleFeat = f => setForm(p => ({ ...p, features: p.features.includes(f) ? p.features.filter(x=>x!==f) : [...p.features,f] }));

  const handleSubmit = async () => {
    if (!form.name || !form.address) return toast.error('Name and address required');
    setLoading(true);
    try {
      // Geocode from city+address — backend handles coordinate resolution
      const payload = {
        name:form.name, type:form.type,
        address:`${form.address}, ${form.city}`,
        location:{ type:'Point', coordinates:[78.4867, 17.3850] }, // Default coords, backend can geocode
        totalSlots:form.totalSlots, availableSlots:form.totalSlots,
        pricePerHour:form.weekdayPrice, weekdayPrice:form.weekdayPrice, weekendPrice:form.weekendPrice,
        features:form.features, hasValet:form.hasValet, has3DView:form.has3DView,
        floorPlan:{
          floors:form.floors, spotsPerRow:form.spotsPerRow, rows:form.rows,
          slotLength:parseFloat(form.slotLength) || 5.0,
          slotBreadth:parseFloat(form.slotBreadth) || 2.5,
          slotHeight:parseFloat(form.slotHeight) || 2.4,
        },
        weekdayHours:{ open:form.weekdayOpen, close:form.weekdayClose },
        weekendHours:{ open:form.weekendOpen, close:form.weekendClose },
        isActive:true,
      };
      if (isEdit) await axios.put(`${API}/parking/${id}`, payload);
      else await axios.post(`${API}/parking`, payload);
      toast.success(isEdit ? 'Parking spot updated!' : 'Spot listed successfully!');
      navigate('/owner');
    } catch(e) { toast.error(e.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  const inp = { width:'100%', background:'#0D1117', border:'1px solid #30363D', borderRadius:8, padding:'10px 14px', color:'#E6EDF3', fontSize:'0.88rem', fontFamily:'Plus Jakarta Sans', outline:'none', boxSizing:'border-box' };
  const lbl = { color:'#8B949E', fontSize:'0.78rem', fontWeight:500, display:'block', marginBottom:5 };

  return (
    <div style={{ background:'#0D1117', minHeight:'100vh', paddingTop:76, paddingBottom:60 }}>
      <div style={{ maxWidth:600, margin:'0 auto', padding:'0 1.5rem' }}>
        <button onClick={() => navigate('/owner')} style={{ display:'flex', alignItems:'center', gap:5, background:'none', border:'none', color:'#8B949E', cursor:'pointer', fontSize:'0.85rem', marginBottom:'1rem', padding:0 }}>
          <ArrowLeft size={15}/>Back to Owner Hub
        </button>
        <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.4rem', color:'#E6EDF3', marginBottom:3 }}>{isEdit ? 'Edit Parking Spot' : 'List Your Parking Space'}</h1>
        <p style={{ color:'#8B949E', fontSize:'0.85rem', marginBottom:'1.5rem' }}>{isEdit ? 'Update your listing details' : 'Turn idle parking into income'}</p>

        {/* Progress */}
        <div style={{ display:'flex', gap:4, marginBottom:'1.5rem' }}>
          {[1,2,3].map(s => <div key={s} style={{ flex:1, height:3, borderRadius:2, background:s<=step?'#2EA043':'#21262D', transition:'background 0.3s' }}/>)}
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {step === 1 && (
            <>
              <Section title="Basic Information">
                <label style={lbl}>Parking Name *</label>
                <input value={form.name} onChange={set('name')} placeholder="e.g. Block B Covered Parking, Kondapur" style={{ ...inp, marginBottom:10 }}/>
                <label style={lbl}>Type *</label>
                <div style={{ display:'flex', gap:6, marginBottom:10 }}>
                  {[['residential','Apartment'],['commercial','Commercial'],['public','Public']].map(([v,l]) => (
                    <button key={v} onClick={() => setForm(p=>({...p,type:v}))} style={{ flex:1, padding:'9px', borderRadius:7, border:`1px solid ${form.type===v?'#2EA043':'#30363D'}`, background:form.type===v?'rgba(46,160,67,0.1)':'#1C2333', color:form.type===v?'#2EA043':'#8B949E', fontFamily:'Plus Jakarta Sans', fontSize:'0.83rem', cursor:'pointer', fontWeight:form.type===v?600:400 }}>{l}</button>
                  ))}
                </div>
                <label style={lbl}>City *</label>
                <select value={form.city} onChange={set('city')} style={{ ...inp, cursor:'pointer', marginBottom:10 }}>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <label style={lbl}>Street Address *</label>
                <input value={form.address} onChange={set('address')} placeholder="Building name, Street, Area" style={inp}/>
                <p style={{ color:'#484F58', fontSize:'0.72rem', marginTop:6 }}>Location coordinates are auto-resolved from address via Ola Maps geocoding.</p>
              </Section>
              <button onClick={() => form.name && form.address ? setStep(2) : toast.error('Fill required fields')} style={{ padding:'12px', background:'#2EA043', border:'none', borderRadius:9, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>Continue</button>
            </>
          )}

          {step === 2 && (
            <>
              <Section title="Pricing & Capacity">
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:10 }}>
                  <div><label style={lbl}>Total Slots</label><input type="number" min="1" value={form.totalSlots} onChange={set('totalSlots')} style={inp}/></div>
                  <div><label style={lbl}>Weekday ₹/hr</label><input type="number" value={form.weekdayPrice} onChange={set('weekdayPrice')} style={inp}/></div>
                  <div><label style={lbl}>Weekend ₹/hr</label><input type="number" value={form.weekendPrice} onChange={set('weekendPrice')} style={inp}/></div>
                </div>
              </Section>
              <Section title="Operating Hours (1-hr buffer applied for users)">
                <div style={{ background:'rgba(56,139,253,0.06)', border:'1px solid rgba(56,139,253,0.15)', borderRadius:7, padding:'8px 10px', marginBottom:10 }}>
                  <p style={{ color:'#388BFD', fontSize:'0.75rem' }}>Users see a 1-hour reduced window (e.g. 10:00–22:00 becomes 11:00–21:00 for bookings)</p>
                </div>
                <label style={{ ...lbl, color:'#2EA043' }}>Weekday Hours</label>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
                  <div><label style={lbl}>Opens</label><input type="time" value={form.weekdayOpen} onChange={set('weekdayOpen')} style={inp}/></div>
                  <div><label style={lbl}>Closes</label><input type="time" value={form.weekdayClose} onChange={set('weekdayClose')} style={inp}/></div>
                </div>
                <label style={{ ...lbl, color:'#388BFD' }}>Weekend Hours</label>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  <div><label style={lbl}>Opens</label><input type="time" value={form.weekendOpen} onChange={set('weekendOpen')} style={inp}/></div>
                  <div><label style={lbl}>Closes</label><input type="time" value={form.weekendClose} onChange={set('weekendClose')} style={inp}/></div>
                </div>
              </Section>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => setStep(1)} style={{ padding:'12px 20px', background:'#1C2333', border:'1px solid #30363D', borderRadius:9, color:'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>Back</button>
                <button onClick={() => setStep(3)} style={{ flex:1, padding:'12px', background:'#2EA043', border:'none', borderRadius:9, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>Continue</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <Section title="Features & Amenities">
                <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:10 }}>
                  {FEATURES.map(f => (
                    <button key={f} onClick={() => toggleFeat(f)} style={{ padding:'6px 12px', borderRadius:20, border:`1px solid ${form.features.includes(f)?'#2EA043':'#30363D'}`, background:form.features.includes(f)?'rgba(46,160,67,0.1)':'#1C2333', color:form.features.includes(f)?'#2EA043':'#8B949E', fontFamily:'Plus Jakarta Sans', fontSize:'0.8rem', cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
                      {form.features.includes(f) && <Check size={12}/>}{f}
                    </button>
                  ))}
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <ToggleButton active={form.hasValet} onClick={() => toggle('hasValet')} label="Offer Valet (+₹100)"/>
                  <ToggleButton active={form.has3DView} onClick={() => toggle('has3DView')} label="Enable 3D Floor View"/>
                </div>
              </Section>

              <Section title="Floor Plan & Layout">
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:12 }}>
                  {[['floors','Floors'],['spotsPerRow','Spots/Row'],['rows','Rows']].map(([k,l]) => (
                    <div key={k}><label style={lbl}>{l}</label><input type="number" min="1" value={form[k]} onChange={set(k)} style={inp}/></div>
                  ))}
                </div>
              </Section>

              {/* LiDAR Slot Dimensions */}
              <Section title="Slot Dimensions (LiDAR Measured)">
                <div style={{ background:'rgba(163,113,247,0.06)', border:'1px solid rgba(163,113,247,0.15)', borderRadius:7, padding:'8px 10px', marginBottom:12, display:'flex', alignItems:'center', gap:8 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A371F7" strokeWidth="2" strokeLinecap="round"><path d="M5 12.55a11 11 0 0114.08 0"/><path d="M1.42 9a16 16 0 0121.16 0"/><path d="M8.53 16.11a6 6 0 016.95 0"/><circle cx="12" cy="20" r="1"/></svg>
                  <p style={{ color:'#A371F7', fontSize:'0.75rem' }}>Dimensions captured via LiDAR sensor scan. These are used for the 3D floor view and vehicle-size compatibility checks.</p>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:10 }}>
                  <div>
                    <label style={lbl}>Length (m)</label>
                    <input value={form.slotLength} onChange={set('slotLength')} placeholder="5.0" style={inp}/>
                  </div>
                  <div>
                    <label style={lbl}>Breadth (m)</label>
                    <input value={form.slotBreadth} onChange={set('slotBreadth')} placeholder="2.5" style={inp}/>
                  </div>
                  <div>
                    <label style={lbl}>Height (m)</label>
                    <input value={form.slotHeight} onChange={set('slotHeight')} placeholder="2.4" style={inp}/>
                  </div>
                </div>

                {/* 3D Preview */}
                <div style={{ background:'#0D1117', border:'1px solid #21262D', borderRadius:8, padding:'1rem', textAlign:'center' }}>
                  <p style={{ color:'#484F58', fontSize:'0.72rem', marginBottom:8 }}>Slot Dimension Preview</p>
                  <svg viewBox="0 0 200 120" style={{ width:'100%', maxWidth:280, height:'auto' }}>
                    {/* Isometric slot box */}
                    <defs>
                      <linearGradient id="topFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2EA043" stopOpacity="0.3"/><stop offset="100%" stopColor="#2EA043" stopOpacity="0.1"/></linearGradient>
                      <linearGradient id="rightFace" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#388BFD" stopOpacity="0.2"/><stop offset="100%" stopColor="#388BFD" stopOpacity="0.1"/></linearGradient>
                      <linearGradient id="frontFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#A371F7" stopOpacity="0.2"/><stop offset="100%" stopColor="#A371F7" stopOpacity="0.1"/></linearGradient>
                    </defs>
                    {/* Top face */}
                    <polygon points="100,15 160,40 100,65 40,40" fill="url(#topFace)" stroke="#2EA043" strokeWidth="0.8"/>
                    {/* Right face */}
                    <polygon points="160,40 160,85 100,110 100,65" fill="url(#rightFace)" stroke="#388BFD" strokeWidth="0.8"/>
                    {/* Front face */}
                    <polygon points="40,40 100,65 100,110 40,85" fill="url(#frontFace)" stroke="#A371F7" strokeWidth="0.8"/>
                    {/* Dimension labels */}
                    <text x="70" y="28" fill="#2EA043" fontSize="8" fontFamily="Space Grotesk" fontWeight="600">{form.slotLength}m</text>
                    <text x="136" y="68" fill="#388BFD" fontSize="8" fontFamily="Space Grotesk" fontWeight="600">{form.slotBreadth}m</text>
                    <text x="28" y="68" fill="#A371F7" fontSize="8" fontFamily="Space Grotesk" fontWeight="600">{form.slotHeight}m</text>
                    {/* Labels */}
                    <text x="70" y="36" fill="#484F58" fontSize="6" fontFamily="Plus Jakarta Sans">length</text>
                    <text x="136" y="76" fill="#484F58" fontSize="6" fontFamily="Plus Jakarta Sans">breadth</text>
                    <text x="28" y="76" fill="#484F58" fontSize="6" fontFamily="Plus Jakarta Sans">height</text>
                  </svg>
                </div>
              </Section>

              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => setStep(2)} style={{ padding:'12px 20px', background:'#1C2333', border:'1px solid #30363D', borderRadius:9, color:'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>Back</button>
                <button onClick={handleSubmit} disabled={loading} style={{ flex:1, padding:'12px', background:loading?'#1C2333':'#2EA043', color:loading?'#484F58':'#fff', border:'none', borderRadius:9, fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:loading?'wait':'pointer' }}>
                  {loading ? 'Saving...' : isEdit ? 'Update Spot' : 'List My Parking Spot'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ToggleButton({ active, onClick, label }) {
  return (
    <button onClick={onClick} style={{ flex:1, padding:'9px', borderRadius:8, border:`1px solid ${active?'#2EA043':'#30363D'}`, background:active?'rgba(46,160,67,0.1)':'#1C2333', color:active?'#2EA043':'#8B949E', fontFamily:'Plus Jakarta Sans', fontSize:'0.8rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:4 }}>
      {active && <Check size={12}/>}{label}
    </button>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem' }}>
      <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.85rem', color:'#E6EDF3', marginBottom:'0.75rem' }}>{title}</h3>
      {children}
    </div>
  );
}
