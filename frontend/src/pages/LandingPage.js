import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ANIM = `
@keyframes fadeInUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
@keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
`;

// SVG icon components
const TargetIc = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#388BFD" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>;
const HomeIc = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3FB950" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const CpuIc = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#A371F7" strokeWidth="1.8" strokeLinecap="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>;
const ChartIc = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#D29922" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
const LockIc = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#F0883E" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>;
const ClockIc = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#F85149" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const ServerIc = ({color='#8B949E'}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>;
const CameraIc = ({color='#8B949E'}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>;
const WifiIc = ({color='#8B949E'}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M5 12.55a11 11 0 0114.08 0"/><path d="M1.42 9a16 16 0 0121.16 0"/><path d="M8.53 16.11a6 6 0 016.95 0"/><circle cx="12" cy="20" r="1"/></svg>;
const BrainIc = ({color='#8B949E'}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M9.5 2A2.5 2.5 0 017 4.5v0A2.5 2.5 0 014.5 7v0A2.5 2.5 0 017 9.5v0a2 2 0 00-2 2v0a2 2 0 002 2v0A2.5 2.5 0 014.5 16v0A2.5 2.5 0 017 18.5v0A2.5 2.5 0 019.5 21h5a2.5 2.5 0 002.5-2.5v0A2.5 2.5 0 0119.5 16v0A2.5 2.5 0 0117 13.5v0a2 2 0 002-2v0a2 2 0 00-2-2v0A2.5 2.5 0 0119.5 7v0A2.5 2.5 0 0117 4.5v0A2.5 2.5 0 0014.5 2h-5z"/></svg>;
const QrIc = ({color='#8B949E'}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM17 17h3v3h-3z"/></svg>;
const BoardIc = ({color='#8B949E'}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>;
const SignalIc = ({color='#8B949E'}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;

function AnimCounter({ end, duration = 1800, prefix = '', suffix = '' }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const start = Date.now();
        const tick = () => {
          const p = Math.min((Date.now() - start) / duration, 1);
          setVal(Math.floor(p * end));
          if (p < 1) requestAnimationFrame(tick);
        };
        tick(); obs.disconnect();
      }
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [end, duration]);
  return <span ref={ref}>{prefix}{val.toLocaleString()}{suffix}</span>;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  if (user) { navigate('/home'); return null; }

  const features = [
    { Icon: TargetIc, title: 'Destination-First Search', desc: 'Find parking near your destination, not near you. Results sorted by walking distance to where you\'re going.', color: '#388BFD' },
    { Icon: HomeIc, title: 'Apartment Idle Parking', desc: 'Monetise unused residential bays while owners are at work. India\'s first idle-parking marketplace.', color: '#3FB950' },
    { Icon: CpuIc, title: 'AI + IoT Intelligence', desc: 'YOLOv8 vehicle detection, ultrasonic sensors, plate OCR, and MQTT — fully automated gate management.', color: '#A371F7' },
    { Icon: ChartIc, title: 'ML Dynamic Pricing', desc: 'Demand heatmap predicts occupancy. Prices auto-adjust ₹20–₹60/hr. Owners earn more, users save.', color: '#D29922' },
    { Icon: LockIc, title: 'QR Entry + Auto Billing', desc: 'Book, Pay, QR Entry, Auto-Exit Billing, Review. Zero manual steps, zero human dependency.', color: '#F0883E' },
    { Icon: ClockIc, title: '1-Hour Buffer System', desc: 'Prevents scheduling conflicts with a smart buffer between consecutive bookings. No overstay disputes.', color: '#F85149' },
  ];

  const stats = [
    { value: 1200, suffix: '+', label: 'Parking Slots', color: '#2EA043' },
    { value: 10, suffix: '', label: 'Cities Covered', color: '#388BFD' },
    { value: 50, suffix: 'ms', label: 'IoT Response', color: '#A371F7' },
    { value: 98, suffix: '%', label: 'Uptime SLA', color: '#D29922' },
  ];

  const techStack = [
    { name: 'React 18', color: '#61DAFB' }, { name: 'Node.js', color: '#3FB950' },
    { name: 'MongoDB', color: '#2EA043' }, { name: 'Docker', color: '#388BFD' },
    { name: 'YOLOv8', color: '#A371F7' }, { name: 'Razorpay', color: '#388BFD' },
    { name: 'Ola Maps', color: '#D29922' }, { name: 'MQTT', color: '#F0883E' },
    { name: 'Raspberry Pi', color: '#F85149' }, { name: 'Coral TPU', color: '#56D4DD' },
  ];

  const flow = [
    { step: '01', title: 'Enter Destination', desc: 'Tell us where you\'re going' },
    { step: '02', title: 'Pick Best Parking', desc: 'Sorted by walk to destination' },
    { step: '03', title: 'Book & Pay', desc: 'Razorpay UPI, cards, wallets' },
    { step: '04', title: 'QR Entry', desc: 'Scan at gate, slot assigned' },
    { step: '05', title: 'Auto Exit', desc: 'Billing + review, automated' },
  ];

  const hardware = [
    { name: 'Raspberry Pi 4B', spec: 'Central compute node', Icon: ServerIc },
    { name: 'Coral USB TPU', spec: '4 TOPS, <3ms inference', Icon: BrainIc },
    { name: 'IP Camera 1080p', spec: '30fps RTSP stream', Icon: CameraIc },
    { name: 'HC-SR04 Ultrasonic', spec: '2cm accuracy fusion', Icon: WifiIc },
    { name: 'QR Scanner', spec: '<100ms ZBar read', Icon: QrIc },
    { name: 'LED Matrix', spec: 'Real-time slot count', Icon: BoardIc },
    { name: '4G LTE Module', spec: 'MQTT sync <50ms', Icon: SignalIc },
    { name: 'YOLOv8 Nano', spec: 'Edge AI detection', Icon: BrainIc },
  ];

  return (
    <div style={{ background: '#0D1117', minHeight: '100vh', overflowX: 'hidden' }}>
      <style>{ANIM}</style>

      {/* HERO */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1.5rem', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(46,160,67,0.12) 0%, transparent 70%)', top: '10%', left: '-5%', animation: 'float 6s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(56,139,253,0.08) 0%, transparent 70%)', bottom: '5%', right: '-8%', animation: 'float 8s ease-in-out infinite 1s' }} />

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: 720 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 16px', background: 'rgba(46,160,67,0.08)', border: '1px solid rgba(46,160,67,0.2)', borderRadius: 50, marginBottom: 24, animation: 'fadeInUp 0.5s ease-out' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="7" fill="#2EA043"/><path d="M7 6h5.5a3.5 3.5 0 010 7H7V6z" fill="white"/><path d="M7 13v5" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg>
            <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '0.9rem', color: '#E6EDF3' }}>Park<span style={{ color: '#2EA043' }}>Ease</span></span>
            <span style={{ padding: '2px 8px', background: '#2EA043', borderRadius: 12, fontSize: '0.65rem', fontWeight: 700, color: '#fff' }}>v2.0</span>
          </div>

          <h1 style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: '#E6EDF3', lineHeight: 1.1, marginBottom: 16, animation: 'fadeInUp 0.6s ease-out 0.1s both' }}>
            India's Smartest<br /><span style={{ background: 'linear-gradient(135deg, #2EA043, #388BFD)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Urban Parking Platform</span>
          </h1>

          <p style={{ fontFamily: 'Plus Jakarta Sans', color: '#8B949E', fontSize: 'clamp(0.9rem, 2vw, 1.1rem)', lineHeight: 1.7, maxWidth: 560, margin: '0 auto 32px', animation: 'fadeInUp 0.6s ease-out 0.2s both' }}>
            AI-powered parking discovery, IoT-automated gates, and India's first apartment idle-parking marketplace. Built for VNRVJIET Hackathon.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeInUp 0.6s ease-out 0.3s both' }}>
            <button onClick={() => navigate('/login')} style={{ padding: '14px 32px', background: '#2EA043', border: 'none', borderRadius: 10, color: '#fff', fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'transform 0.15s' }} onMouseEnter={e=>e.target.style.transform='translateY(-2px)'} onMouseLeave={e=>e.target.style.transform='none'}>
              Get Started <span style={{ fontSize: '1.1rem' }}>&rarr;</span>
            </button>
          </div>

          <div style={{ marginTop: 24, display: 'inline-flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', animation: 'fadeInUp 0.6s ease-out 0.4s both' }}>
            {[['user@demo.com','User'],['owner@demo.com','Owner'],['admin@demo.com','Admin']].map(([e,r]) => (
              <span key={r} style={{ padding: '4px 12px', background: '#161B22', border: '1px solid #30363D', borderRadius: 6, color: '#8B949E', fontSize: '0.72rem', fontFamily: 'Space Grotesk' }}>
                {r}: <span style={{ color: '#E6EDF3' }}>{e}</span> / demo123
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ padding: '4rem 1.5rem', borderTop: '1px solid #21262D' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {stats.map((s, i) => (
            <div key={s.label} style={{ textAlign: 'center', padding: '1.5rem 1rem', background: '#161B22', border: '1px solid #21262D', borderRadius: 12 }}>
              <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: '2rem', color: s.color }}><AnimCounter end={s.value} suffix={s.suffix} /></div>
              <div style={{ color: '#8B949E', fontSize: '0.8rem', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding: '4rem 1.5rem', borderTop: '1px solid #21262D' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.8rem', color: '#E6EDF3', textAlign: 'center', marginBottom: 8 }}>Why ParkEase Wins</h2>
          <p style={{ color: '#8B949E', textAlign: 'center', marginBottom: '2.5rem', fontSize: '0.92rem' }}>Six innovations that set us apart from every parking app in India</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {features.map((f, i) => (
              <div key={f.title} style={{ background: '#161B22', border: '1px solid #21262D', borderRadius: 12, padding: '1.5rem', transition: 'border-color 0.2s, transform 0.2s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = f.color + '40'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#21262D'; e.currentTarget.style.transform = 'none'; }}>
                <div style={{ marginBottom: 10 }}><f.Icon/></div>
                <h3 style={{ fontFamily: 'Space Grotesk', fontWeight: 600, color: '#E6EDF3', fontSize: '0.95rem', marginBottom: 6 }}>{f.title}</h3>
                <p style={{ color: '#8B949E', fontSize: '0.82rem', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: '4rem 1.5rem', borderTop: '1px solid #21262D' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.8rem', color: '#E6EDF3', textAlign: 'center', marginBottom: '2.5rem' }}>Book in 60 Seconds</h2>
          <div style={{ display: 'flex', gap: 0, justifyContent: 'space-between', position: 'relative' }}>
            <div style={{ position: 'absolute', top: 24, left: '10%', right: '10%', height: 2, background: 'linear-gradient(90deg, #2EA043, #388BFD, #A371F7, #D29922, #F0883E)', opacity: 0.3, zIndex: 0 }} />
            {flow.map((f) => (
              <div key={f.step} style={{ flex: 1, textAlign: 'center', position: 'relative', zIndex: 1 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#161B22', border: '2px solid #2EA043', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: '0.85rem', color: '#2EA043' }}>{f.step}</div>
                <div style={{ fontFamily: 'Space Grotesk', fontWeight: 600, color: '#E6EDF3', fontSize: '0.82rem', marginBottom: 3 }}>{f.title}</div>
                <div style={{ color: '#8B949E', fontSize: '0.72rem' }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TECH STACK */}
      <section style={{ padding: '4rem 1.5rem', borderTop: '1px solid #21262D' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.5rem', color: '#E6EDF3', marginBottom: '1.5rem' }}>Built With</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {techStack.map(t => (
              <span key={t.name} style={{ padding: '6px 14px', background: `${t.color}10`, border: `1px solid ${t.color}25`, borderRadius: 8, color: t.color, fontSize: '0.78rem', fontWeight: 600, fontFamily: 'Space Grotesk' }}>{t.name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* HARDWARE ARCHITECTURE */}
      <section style={{ padding: '4rem 1.5rem', borderTop: '1px solid #21262D' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.5rem', color: '#E6EDF3', textAlign: 'center', marginBottom: '2rem' }}>IoT Hardware Architecture</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            {hardware.map(h => (
              <div key={h.name} style={{ background: '#161B22', border: '1px solid #21262D', borderRadius: 10, padding: '1rem', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}><h.Icon color="#8B949E"/></div>
                <div style={{ fontFamily: 'Space Grotesk', fontWeight: 600, color: '#E6EDF3', fontSize: '0.83rem' }}>{h.name}</div>
                <div style={{ color: '#8B949E', fontSize: '0.72rem', marginTop: 2 }}>{h.spec}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FOOTER */}
      <section style={{ padding: '4rem 1.5rem', borderTop: '1px solid #21262D', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.6rem', color: '#E6EDF3', marginBottom: 8 }}>Ready to Park Smarter?</h2>
        <p style={{ color: '#8B949E', marginBottom: 24, fontSize: '0.9rem' }}>One command: <code style={{ background: '#1C2333', padding: '3px 10px', borderRadius: 5, color: '#2EA043', fontFamily: 'monospace', border: '1px solid #30363D' }}>docker compose up --build -d</code></p>
        <button onClick={() => navigate('/login')} style={{ padding: '14px 36px', background: '#2EA043', border: 'none', borderRadius: 10, color: '#fff', fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: '1rem', cursor: 'pointer' }}>
          Launch ParkEase &rarr;
        </button>
        <div style={{ marginTop: 24, color: '#484F58', fontSize: '0.75rem' }}>
          Team KR0467 · VNRVJIET Hackathon · Logistics & Urban Mobility
        </div>
      </section>
    </div>
  );
}
