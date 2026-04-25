import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const PIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
    <rect width="24" height="24" rx="7" fill="#2EA043"/>
    <path d="M7 6h5.5a3.5 3.5 0 010 7H7V6z" fill="white"/>
    <path d="M7 13v5" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
);

const GIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-4z"/>
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c3.1 0 5.8 1.1 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.4-5l-6.2-5.2C29.5 35.5 26.9 36 24 36c-5.3 0-9.7-3.3-11.4-8L6.3 33.3C9.7 39.7 16.3 44 24 44z"/>
    <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.3-4.2 5.8l6.2 5.2C40.7 35.7 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
  </svg>
);

export default function LoginPage() {
  const { login, register, loginGoogle, sendOTP, verifyOTP } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', otp:'', role:'user' });
  const googleBtnRef = useRef(null);
  const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  // Google One Tap / Sign-In Button
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'your_google_client_id') return;
    const init = () => {
      if (!window.google) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (res) => {
          try {
            // Decode JWT from Google
            const payload = JSON.parse(atob(res.credential.split('.')[1]));
            setLoading(true);
            await loginGoogle({ googleId: payload.sub, name: payload.name, email: payload.email, avatar: payload.picture });
            toast.success('Signed in with Google!');
            navigate('/home');
          } catch (e) { toast.error('Google sign-in failed'); } finally { setLoading(false); }
        }
      });
      if (googleBtnRef.current) {
        window.google.accounts.id.renderButton(googleBtnRef.current, { theme:'filled_black', size:'large', width:320, text:'continue_with', shape:'rectangular' });
      }
    };
    if (window.google) init();
    else { const t = setInterval(() => { if (window.google) { init(); clearInterval(t); } }, 300); return () => clearInterval(t); }
  }, [GOOGLE_CLIENT_ID, tab]);

  const handleDemoGoogle = async () => {
    setLoading(true);
    try {
      await loginGoogle({ googleId: 'demo_' + Date.now(), name: 'Demo Google User', email: 'demo.google.' + Date.now() + '@gmail.com' });
      toast.success('Demo Google sign-in!');
      navigate('/home');
    } catch { toast.error('Sign-in failed'); } finally { setLoading(false); }
  };

  const go = async (fn, ...args) => {
    setLoading(true);
    try { await fn(...args); navigate('/home'); }
    catch (e) { toast.error(e.response?.data?.error || 'Something went wrong'); }
    finally { setLoading(false); }
  };

  const s = {
    page: { minHeight:'100vh', background:'#0D1117', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', paddingTop:80 },
    card: { width:'100%', maxWidth:420, background:'#161B22', border:'1px solid #30363D', borderRadius:16, padding:'2rem', boxShadow:'0 24px 64px rgba(0,0,0,0.6)' },
    inp: (mb=12) => ({ width:'100%', background:'#0D1117', border:'1px solid #30363D', borderRadius:8, padding:'10px 14px', color:'#E6EDF3', fontSize:'0.88rem', fontFamily:'Plus Jakarta Sans', outline:'none', boxSizing:'border-box', marginBottom:mb }),
    lbl: { color:'#8B949E', fontSize:'0.78rem', fontWeight:500, display:'block', marginBottom:5 },
    btn: { width:'100%', padding:'11px', background:'#2EA043', color:'#fff', border:'none', borderRadius:8, fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.9rem', cursor:'pointer', marginTop:4 },
    tab: (a) => ({ flex:1, padding:'8px', border:'none', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.8rem', background:a?'#21262D':'transparent', color:a?'#E6EDF3':'#8B949E', borderRadius:7 }),
    div: { display:'flex', alignItems:'center', gap:10, marginBottom:14 },
    line: { flex:1, height:1, background:'#21262D' }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={{ display:'flex', alignItems:'center', gap:10, justifyContent:'center', marginBottom:'1.25rem' }}>
          <PIcon />
          <span style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.4rem', color:'#E6EDF3' }}>Park<span style={{color:'#2EA043'}}>Ease</span></span>
        </div>
        <h2 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.1rem', color:'#E6EDF3', textAlign:'center', marginBottom:4 }}>Smart Urban Parking</h2>
        <p style={{ color:'#8B949E', fontSize:'0.8rem', textAlign:'center', marginBottom:'1.25rem' }}>India's most reliable parking platform</p>

        {/* Tabs */}
        <div style={{ display:'flex', gap:3, background:'#0D1117', borderRadius:9, padding:3, marginBottom:'1.25rem' }}>
          {[['login','Sign In'],['register','Register'],['otp','OTP']].map(([v,l]) =>
            <button key={v} style={s.tab(tab===v)} onClick={() => { setTab(v); setOtpSent(false); }}>{l}</button>
          )}
        </div>

        {/* Google Button */}
        {GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== 'your_google_client_id' ? (
          <div ref={googleBtnRef} style={{ marginBottom:12, display:'flex', justifyContent:'center' }} />
        ) : (
          <button onClick={handleDemoGoogle} disabled={loading} style={{ ...s.btn, background:'#21262D', color:'#E6EDF3', border:'1px solid #30363D', display:'flex', alignItems:'center', justifyContent:'center', gap:8, marginBottom:12, marginTop:0 }}>
            <GIcon /> Continue with Google
          </button>
        )}

        <div style={s.div}><div style={s.line}/><span style={{ color:'#484F58', fontSize:'0.75rem' }}>or</span><div style={s.line}/></div>

        {tab === 'login' && (
          <form onSubmit={e => { e.preventDefault(); go(login, { email:form.email, password:form.password }); }}>
            <label style={s.lbl}>Email address</label>
            <input style={s.inp()} type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required />
            <label style={s.lbl}>Password</label>
            <input style={s.inp()} type="password" value={form.password} onChange={set('password')} placeholder="Your password" required />
            <button type="submit" style={s.btn} disabled={loading}>{loading?'Signing in...':'Sign In'}</button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={e => { e.preventDefault(); go(register, form); }}>
            <label style={s.lbl}>Full Name</label>
            <input style={s.inp()} value={form.name} onChange={set('name')} placeholder="Your full name" required />
            <label style={s.lbl}>Email</label>
            <input style={s.inp()} type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />
            <label style={s.lbl}>Mobile</label>
            <input style={s.inp()} value={form.phone} onChange={set('phone')} placeholder="9876543210" />
            <label style={s.lbl}>Password</label>
            <input style={s.inp()} type="password" value={form.password} onChange={set('password')} placeholder="Min 6 characters" required />
            <label style={s.lbl}>Account type</label>
            <select style={{ ...s.inp(), cursor:'pointer' }} value={form.role} onChange={set('role')}>
              <option value="user">Find & Book Parking</option>
              <option value="owner">List My Parking Space</option>
            </select>
            <button type="submit" style={s.btn} disabled={loading}>{loading?'Creating...':'Create Account'}</button>
          </form>
        )}

        {tab === 'otp' && (
          <>
            <label style={s.lbl}>Your Name</label>
            <input style={s.inp()} value={form.name} onChange={set('name')} placeholder="Your name" />
            <div style={{ display:'flex', gap:8, marginBottom:10 }}>
              <input style={{ ...s.inp(0), flex:1 }} value={form.phone} onChange={set('phone')} placeholder="Mobile number" />
              <button type="button" onClick={async () => {
                if (!form.phone) return toast.error('Enter phone number');
                setLoading(true);
                try { await sendOTP(form.phone); setOtpSent(true); toast.success('OTP sent! (Demo: 123456)'); }
                catch { toast.error('Failed to send OTP'); } finally { setLoading(false); }
              }} disabled={loading||otpSent} style={{ padding:'10px 12px', background:'#1C2333', border:'1px solid #30363D', borderRadius:8, color:'#E6EDF3', fontSize:'0.8rem', fontWeight:600, cursor:'pointer', whiteSpace:'nowrap', opacity:otpSent?0.5:1 }}>
                {otpSent?'Sent':'Send OTP'}
              </button>
            </div>
            {otpSent && <>
              <label style={s.lbl}>Enter OTP</label>
              <input style={s.inp()} value={form.otp} onChange={set('otp')} placeholder="123456 (demo)" />
              <button onClick={() => go(verifyOTP, form.phone, form.otp, form.name)} style={s.btn} disabled={loading}>{loading?'Verifying...':'Verify & Login'}</button>
            </>}
          </>
        )}

        <div style={{ marginTop:'1.1rem', padding:'10px 12px', background:'rgba(46,160,67,0.06)', border:'1px solid rgba(46,160,67,0.18)', borderRadius:8 }}>
          <p style={{ color:'#2EA043', fontSize:'0.72rem', fontWeight:700, marginBottom:4 }}>DEMO ACCOUNTS</p>
          <p style={{ color:'#8B949E', fontSize:'0.73rem' }}>User: user@demo.com / demo123</p>
          <p style={{ color:'#8B949E', fontSize:'0.73rem' }}>Owner: owner@demo.com / demo123</p>
          <p style={{ color:'#8B949E', fontSize:'0.73rem' }}>Admin: admin@demo.com / demo123</p>
        </div>
      </div>
    </div>
  );
}
