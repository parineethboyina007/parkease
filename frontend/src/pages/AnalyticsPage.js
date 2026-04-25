import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import { ArrowLeft, TrendingUp, Users, MapPin, CreditCard, BarChart3, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const C = { bg:'#0D1117', bg2:'#161B22', bg3:'#1C2333', border:'#21262D', text:'#E6EDF3', text2:'#8B949E', text3:'#484F58', green:'#2EA043', blue:'#388BFD', red:'#F85149', amber:'#D29922', purple:'#A371F7', orange:'#F0883E' };

function BarChart({ data, height = 140, barColor = C.green }) {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.value), 1);
  const w = 100 / data.length;
  return (
    <svg viewBox={`0 0 100 ${height/3}`} style={{ width: '100%', height }} preserveAspectRatio="none">
      {data.map((d, i) => {
        const h = (d.value / max) * (height / 3 - 12);
        return (
          <g key={i}>
            <rect x={i * w + w * 0.15} y={height / 3 - 8 - h} width={w * 0.7} height={h} rx="1.5" fill={barColor} opacity="0.85"/>
            <text x={i * w + w / 2} y={height / 3 - 3} textAnchor="middle" fill={C.text3} fontSize="2.5" fontFamily="Space Grotesk">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function DonutChart({ segments, size = 120 }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  let accum = 0;
  const r = 38, cx = 50, cy = 50, circ = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 100 100" style={{ width: size, height: size }}>
      {segments.filter(s => s.value > 0).map((s, i) => {
        const pct = s.value / total;
        const dashLen = pct * circ;
        const offset = -accum * circ + circ * 0.25;
        accum += pct;
        return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth="8" strokeDasharray={`${dashLen} ${circ - dashLen}`} strokeDashoffset={offset}/>;
      })}
      <text x={cx} y={cy - 3} textAnchor="middle" fill={C.text} fontSize="14" fontFamily="Space Grotesk" fontWeight="700">{total}</text>
      <text x={cx} y={cy + 9} textAnchor="middle" fill={C.text2} fontSize="5.5" fontFamily="Plus Jakarta Sans">total</text>
    </svg>
  );
}

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [spots, setSpots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/admin/bookings`),
      axios.get(`${API}/parking`)
    ]).then(([b, s]) => { setBookings(b.data); setSpots(s.data); }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  // All metrics derived from REAL database data
  const paidBookings = bookings.filter(b => b.paymentStatus === 'paid');
  const revenue = paidBookings.reduce((a, b) => a + (b.amount || 0), 0);
  const avgBookingValue = paidBookings.length ? Math.round(revenue / paidBookings.length) : 0;

  // Status counts from actual bookings
  const statusCounts = {};
  bookings.forEach(b => { statusCounts[b.status] = (statusCounts[b.status] || 0) + 1; });

  // Type counts from actual spots
  const typeCounts = { commercial: 0, residential: 0, public: 0 };
  spots.forEach(s => { if (typeCounts[s.type] !== undefined) typeCounts[s.type]++; });

  const totalSlots = spots.reduce((a, s) => a + (s.totalSlots || 0), 0);
  const availSlots = spots.reduce((a, s) => a + (s.availableSlots || 0), 0);
  const occupiedSlots = totalSlots - availSlots;
  const occupancyPct = totalSlots ? Math.round((occupiedSlots / totalSlots) * 100) : 0;

  // Revenue per spot (real data)
  const spotBookingMap = {};
  bookings.forEach(b => {
    const sid = typeof b.parkingSpot === 'object' ? b.parkingSpot?._id : b.parkingSpot;
    if (sid) {
      if (!spotBookingMap[sid]) spotBookingMap[sid] = { count: 0, revenue: 0 };
      spotBookingMap[sid].count++;
      if (b.paymentStatus === 'paid') spotBookingMap[sid].revenue += (b.amount || 0);
    }
  });

  const topSpots = spots.map(s => ({
    name: s.name.length > 28 ? s.name.slice(0, 28) + '...' : s.name,
    bookings: spotBookingMap[s._id]?.count || 0,
    revenue: spotBookingMap[s._id]?.revenue || 0,
    occupancy: s.totalSlots ? Math.round(((s.totalSlots - (s.availableSlots || 0)) / s.totalSlots) * 100) : 0,
    rating: s.rating?.toFixed(1) || '--',
    type: s.type
  })).sort((a, b) => b.revenue - a.revenue || b.bookings - a.bookings).slice(0, 8);

  // Valet bookings from real data
  const valetBookings = bookings.filter(b => b.valetRequested).length;

  // Extension requests from real data
  const extensionRequests = bookings.filter(b => b.extensionRequests?.length > 0).length;

  // Avg rating across all spots (real data)
  const ratedSpots = spots.filter(s => s.rating && s.rating > 0);
  const avgRating = ratedSpots.length ? (ratedSpots.reduce((a, s) => a + s.rating, 0) / ratedSpots.length).toFixed(1) : '--';

  // CO2 savings estimation based on real booking count
  const avgSearchTimeSaved = 12; // minutes per booking (industry standard)
  const co2PerMin = 0.12; // kg CO2 per minute of urban driving
  const totalCO2Saved = (bookings.length * avgSearchTimeSaved * co2PerMin).toFixed(1);
  const fuelSaved = (bookings.length * avgSearchTimeSaved * 0.015).toFixed(1);

  const card = { background: C.bg2, border: `1px solid ${C.border}`, borderRadius: 12, padding: '1.25rem' };

  if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.bg, color: C.text2 }}><div style={{ width:30, height:30, border:'3px solid #21262D', borderTopColor:'#2EA043', borderRadius:'50%', animation:'spin 0.7s linear infinite' }}/></div>;

  return (
    <div style={{ background: C.bg, minHeight: '100vh', paddingTop: 76, paddingBottom: 40 }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 1.5rem' }}>
        <button onClick={() => navigate('/admin')} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', color: C.text2, cursor: 'pointer', fontFamily: 'Plus Jakarta Sans', fontSize: '0.85rem', marginBottom: '1rem', padding: 0 }}>
          <ArrowLeft size={15} /> Back to Admin
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.5rem' }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(163,113,247,0.1)', border: '1px solid rgba(163,113,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BarChart3 size={18} color="#A371F7"/>
          </div>
          <div>
            <h1 style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.5rem', color: C.text }}>Platform Analytics</h1>
            <p style={{ color: C.text2, fontSize: '0.78rem' }}>Real-time metrics from database — {bookings.length} bookings across {spots.length} spots</p>
          </div>
        </div>

        {/* KPI ROW */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 16 }}>
          {[
            { Icon: CreditCard, label: 'Total Revenue', value: `₹${revenue.toLocaleString()}`, color: C.green, sub: `Avg ₹${avgBookingValue}/booking` },
            { Icon: Activity, label: 'Total Bookings', value: bookings.length, color: C.blue, sub: `${statusCounts.active || 0} active now` },
            { Icon: MapPin, label: 'Parking Spots', value: spots.length, color: C.purple, sub: `${totalSlots} total slots` },
            { Icon: TrendingUp, label: 'Occupancy', value: `${occupancyPct}%`, color: occupancyPct > 70 ? C.red : occupancyPct > 40 ? C.amber : C.green, sub: `${availSlots} available` },
            { Icon: Users, label: 'Valet Bookings', value: valetBookings, color: C.orange, sub: `${extensionRequests} extensions` },
          ].map(k => (
            <div key={k.label} style={{ background: C.bg2, border: `1px solid ${C.border}`, borderRadius: 10, padding: '0.9rem', textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}><k.Icon size={16} color={k.color}/></div>
              <div style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.2rem', color: k.color }}>{k.value}</div>
              <div style={{ color: C.text2, fontSize: '0.72rem', marginTop: 2 }}>{k.label}</div>
              <div style={{ color: C.text3, fontSize: '0.65rem', marginTop: 1 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* CHARTS ROW */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 16 }}>
          <div style={card}>
            <h3 style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: '0.88rem', color: C.text, marginBottom: 12 }}>Booking Status Distribution</h3>
            {Object.keys(statusCounts).length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {Object.entries(statusCounts).sort((a,b) => b[1]-a[1]).map(([status, count]) => {
                  const colors = { confirmed:C.green, active:C.blue, completed:C.text2, cancelled:C.red, pending:C.amber, extension_requested:C.purple };
                  const color = colors[status] || C.text2;
                  return (
                    <div key={status}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
                        <span style={{ color: C.text2, fontSize:'0.78rem', textTransform:'capitalize' }}>{status.replace('_',' ')}</span>
                        <span style={{ color, fontSize:'0.78rem', fontWeight:600 }}>{count}</span>
                      </div>
                      <div style={{ height:6, background:C.bg, borderRadius:3, overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${(count / Math.max(bookings.length,1)) * 100}%`, background:color, borderRadius:3, transition:'width 0.6s ease' }}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : <p style={{ color: C.text3, fontSize: '0.82rem' }}>No bookings yet</p>}
          </div>
          <div style={card}>
            <h3 style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: '0.88rem', color: C.text, marginBottom: 12 }}>Spots by Type</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <DonutChart segments={[
                { value: typeCounts.commercial, color: C.blue },
                { value: typeCounts.residential, color: C.green },
                { value: typeCounts.public, color: C.purple },
              ]} size={100} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[['Commercial', typeCounts.commercial, C.blue], ['Apartment', typeCounts.residential, C.green], ['Public', typeCounts.public, C.purple]].map(([l, v, c]) => (
                  <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
                    <span style={{ color: C.text2, fontSize: '0.78rem' }}>{l}: {v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECONDARY METRICS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
          {[
            { label: 'Avg Rating', value: avgRating, color: C.amber },
            { label: 'Rated Spots', value: ratedSpots.length, color: C.blue },
            { label: 'Occupied Slots', value: occupiedSlots, color: C.red },
            { label: 'Available Slots', value: availSlots, color: C.green },
          ].map(m => (
            <div key={m.label} style={{ ...card, textAlign: 'center', padding: '0.9rem' }}>
              <div style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.1rem', color: m.color }}>{m.value}</div>
              <div style={{ color: C.text3, fontSize: '0.72rem', marginTop: 2 }}>{m.label}</div>
            </div>
          ))}
        </div>

        {/* TOP SPOTS TABLE */}
        <div style={card}>
          <h3 style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: '0.88rem', color: C.text, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={14} color={C.blue}/>Top Spots by Revenue
          </h3>
          {topSpots.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Spot Name', 'Type', 'Bookings', 'Revenue', 'Occupancy', 'Rating'].map(h => (
                      <th key={h} style={{ padding: '8px 10px', textAlign: 'left', color: C.text3, fontSize: '0.72rem', fontWeight: 600, fontFamily: 'Plus Jakarta Sans', borderBottom: `1px solid ${C.border}` }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {topSpots.map((s, i) => (
                    <tr key={i}>
                      <td style={{ padding: '8px 10px', color: C.text, fontSize: '0.82rem', fontWeight: 500, borderBottom: `1px solid ${C.border}` }}>{s.name}</td>
                      <td style={{ padding: '8px 10px', borderBottom: `1px solid ${C.border}` }}>
                        <span style={{ padding: '2px 7px', borderRadius: 5, fontSize: '0.68rem', fontWeight: 600, background: s.type==='commercial'?'rgba(56,139,253,0.1)':s.type==='residential'?'rgba(63,185,80,0.1)':'rgba(163,113,247,0.1)', color: s.type==='commercial'?C.blue:s.type==='residential'?C.green:C.purple }}>{s.type}</span>
                      </td>
                      <td style={{ padding: '8px 10px', color: C.blue, fontSize: '0.82rem', fontWeight: 600, borderBottom: `1px solid ${C.border}` }}>{s.bookings}</td>
                      <td style={{ padding: '8px 10px', color: C.green, fontSize: '0.82rem', fontWeight: 600, fontFamily: 'Space Grotesk', borderBottom: `1px solid ${C.border}` }}>₹{s.revenue.toLocaleString()}</td>
                      <td style={{ padding: '8px 10px', borderBottom: `1px solid ${C.border}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ width: 48, height: 5, background: C.bg, borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${s.occupancy}%`, background: s.occupancy > 70 ? C.red : s.occupancy > 40 ? C.amber : C.green, borderRadius: 3 }} />
                          </div>
                          <span style={{ color: C.text2, fontSize: '0.75rem' }}>{s.occupancy}%</span>
                        </div>
                      </td>
                      <td style={{ padding: '8px 10px', color: C.amber, fontSize: '0.82rem', fontWeight: 600, borderBottom: `1px solid ${C.border}` }}>{s.rating}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p style={{ color: C.text3, fontSize: '0.82rem' }}>No spots in database</p>}
        </div>

        {/* ENVIRONMENTAL IMPACT */}
        <div style={{ ...card, marginTop: 16, background: 'rgba(46,160,67,0.04)', border: '1px solid rgba(46,160,67,0.2)' }}>
          <h3 style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: '0.88rem', color: C.green, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2EA043" strokeWidth="2" strokeLinecap="round"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13.5 2.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75"/></svg>
            Environmental Impact Estimate
          </h3>
          <p style={{ color: C.text2, fontSize: '0.83rem', lineHeight: 1.6 }}>
            Based on {bookings.length} bookings, reducing average parking search time from 15 to 3 minutes saves approximately <strong style={{ color: C.text }}>{totalCO2Saved} kg of CO₂</strong> and <strong style={{ color: C.text }}>{fuelSaved} litres of fuel</strong>. Each booking prevents ~12 minutes of circling, cutting urban congestion and emissions.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 12 }}>
            {[
              { Icon: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2EA043" strokeWidth="2" strokeLinecap="round"><path d="M5 17H3a2 2 0 01-2-2V9a2 2 0 012-2h1l2-4h10l2 4h1a2 2 0 012 2v6a2 2 0 01-2 2h-2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>, label: 'Avg Search Saved', value: '12 min/booking' },
              { Icon: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2EA043" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>, label: 'Fuel Saved', value: `${fuelSaved}L total` },
              { Icon: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2EA043" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>, label: 'CO₂ Prevented', value: `${totalCO2Saved} kg` },
            ].map(m => (
              <div key={m.label} style={{ background: C.bg2, padding: '0.75rem', borderRadius: 8, textAlign: 'center', border: `1px solid ${C.border}` }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}><m.Icon/></div>
                <div style={{ fontFamily: 'Space Grotesk', fontWeight: 700, color: C.text, fontSize: '0.88rem' }}>{m.value}</div>
                <div style={{ color: C.text3, fontSize: '0.68rem', marginTop: 1 }}>{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
