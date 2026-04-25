import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Plus, Wallet, ChevronDown, LayoutDashboard, Settings, Shield, BarChart3 } from 'lucide-react';

const ParkLogo = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
    <rect width="24" height="24" rx="7" fill="#2EA043"/>
    <path d="M7 6h5.5a3.5 3.5 0 010 7H7V6z" fill="white"/>
    <path d="M7 13v5" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
);

const SensorIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M5 12.55a11 11 0 0114.08 0"/><path d="M1.42 9a16 16 0 0121.16 0"/>
    <path d="M8.53 16.11a6 6 0 016.95 0"/><circle cx="12" cy="20" r="1"/>
  </svg>
);

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const active = p => location.pathname === p;

  // Hide navbar on landing page
  if (location.pathname === '/' && !user) return null;

  const isAdmin = user?.role === 'admin';
  const isOwner = user?.role === 'owner';

  return (
    <nav style={{ position:'fixed', top:0, left:0, right:0, zIndex:1000, background:'rgba(13,17,23,0.95)', backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)', borderBottom:'1px solid #21262D', height:60, display:'flex', alignItems:'center', padding:'0 1.5rem', gap:16 }}>
      <Link to={user ? "/home" : "/"} style={{ display:'flex', alignItems:'center', gap:8, textDecoration:'none', flexShrink:0 }}>
        <ParkLogo/>
        <span style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.1rem', color:'#E6EDF3', letterSpacing:'-0.3px' }}>Park<span style={{color:'#2EA043'}}>Ease</span></span>
      </Link>

      <div style={{ flex:1, display:'flex', gap:2, alignItems:'center' }}>
        {user && <>
          <NavLink to="/home" label="Explore" active={active('/home')}/>
          <NavLink to="/dashboard" label="My Bookings" active={active('/dashboard')}/>

          {/* Owner Hub: only for owner role (not admin) */}
          {isOwner && <NavLink to="/owner" label="Owner Hub" active={active('/owner')}/>}

          {/* IoT: only for admin */}
          {isAdmin && (
            <Link to="/iot" style={{ display:'flex', alignItems:'center', gap:4, padding:'6px 11px', borderRadius:7, textDecoration:'none', fontSize:'0.82rem', fontWeight:600, color:active('/iot')?'#2EA043':'#8B949E', background:active('/iot')?'rgba(46,160,67,0.1)':'transparent', border:active('/iot')?'1px solid rgba(46,160,67,0.2)':'1px solid transparent', transition:'all 0.15s' }}>
              <SensorIcon/>
              <span>IoT Centre</span>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'#2EA043', animation:'pulse 2s infinite', flexShrink:0 }}/>
            </Link>
          )}

          {isAdmin && <>
            <NavLink to="/admin" label="Admin" active={active('/admin')}/>
            <NavLink to="/analytics" label="Analytics" active={active('/analytics')} icon={<BarChart3 size={12}/>}/>
          </>}
        </>}
      </div>

      {user ? (
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, padding:'5px 11px', background:'#1C2333', border:'1px solid #30363D', borderRadius:8, cursor:'pointer' }} onClick={() => navigate('/dashboard')}>
            <Wallet size={12} color="#D29922"/>
            <span style={{ color:'#D29922', fontSize:'0.78rem', fontWeight:600, fontFamily:'Space Grotesk' }}>₹{user.wallet||0}</span>
          </div>

          {/* List Space: only for owner */}
          {isOwner && (
            <Link to="/list-parking" style={{ display:'flex', alignItems:'center', gap:4, padding:'6px 12px', background:'#1C2333', border:'1px solid #30363D', borderRadius:8, textDecoration:'none', color:'#E6EDF3', fontSize:'0.8rem', fontWeight:500 }}>
              <Plus size={12}/>List Space
            </Link>
          )}

          <div style={{ position:'relative' }}>
            <div style={{ display:'flex', alignItems:'center', gap:7, padding:'5px 11px', background:'#161B22', border:'1px solid #30363D', borderRadius:8, cursor:'pointer' }} onClick={()=>setMenuOpen(!menuOpen)}>
              <div style={{ width:24, height:24, borderRadius:'50%', background:'linear-gradient(135deg, #2EA043, #388BFD)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.72rem', fontWeight:700, color:'#fff' }}>{user.name?.[0]?.toUpperCase()}</div>
              <span style={{ color:'#8B949E', fontSize:'0.8rem', maxWidth:70, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.name?.split(' ')[0]}</span>
              <ChevronDown size={11} color="#484F58" style={{ transform: menuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}/>
            </div>
            {menuOpen && (
              <>
                <div style={{ position:'fixed', inset:0, zIndex:150 }} onClick={() => setMenuOpen(false)}/>
                <div style={{ position:'absolute', top:'calc(100% + 8px)', right:0, background:'#161B22', border:'1px solid #30363D', borderRadius:10, padding:5, minWidth:190, zIndex:200, boxShadow:'0 12px 40px rgba(0,0,0,0.5)', animation:'scaleIn 0.15s ease-out' }} onClick={()=>setMenuOpen(false)}>
                  <div style={{ padding:'8px 10px', borderBottom:'1px solid #21262D', marginBottom:4 }}>
                    <div style={{ color:'#E6EDF3', fontSize:'0.82rem', fontWeight:600 }}>{user.name}</div>
                    <div style={{ color:'#484F58', fontSize:'0.72rem' }}>{user.email}</div>
                    <div style={{ display:'inline-flex', marginTop:3, padding:'1px 7px', borderRadius:4, fontSize:'0.65rem', fontWeight:700, textTransform:'uppercase', background:isAdmin?'rgba(248,81,73,0.1)':isOwner?'rgba(56,139,253,0.1)':'rgba(46,160,67,0.1)', color:isAdmin?'#F85149':isOwner?'#388BFD':'#2EA043', border:`1px solid ${isAdmin?'rgba(248,81,73,0.2)':isOwner?'rgba(56,139,253,0.2)':'rgba(46,160,67,0.2)'}` }}>{user.role}</div>
                  </div>
                  {[
                    { icon:LayoutDashboard, label:'My Bookings', to:'/dashboard', show: true },
                    { icon:Settings, label:'Owner Hub', to:'/owner', show: isOwner },
                    { icon:Shield, label:'Admin Panel', to:'/admin', show: isAdmin },
                    { icon:BarChart3, label:'Analytics', to:'/analytics', show: isAdmin },
                  ].filter(i => i.show).map(item => (
                    <Link key={item.label} to={item.to} style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 10px', borderRadius:7, textDecoration:'none', color:'#8B949E', fontSize:'0.82rem' }}
                      onMouseEnter={e=>e.currentTarget.style.background='#1C2333'} onMouseLeave={e=>e.currentTarget.style.background='none'}>
                      <item.icon size={13}/>{item.label}
                    </Link>
                  ))}
                  <div style={{ borderTop:'1px solid #21262D', margin:'3px 0' }}/>
                  <button onClick={()=>{logout();navigate('/');}} style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 10px', borderRadius:7, background:'none', border:'none', cursor:'pointer', color:'#F85149', fontSize:'0.82rem', width:'100%', fontFamily:'Plus Jakarta Sans' }}
                    onMouseEnter={e=>e.currentTarget.style.background='rgba(248,81,73,0.06)'} onMouseLeave={e=>e.currentTarget.style.background='none'}>
                    <LogOut size={13}/>Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <Link to="/login" style={{ padding:'7px 16px', background:'#2EA043', color:'#fff', borderRadius:8, textDecoration:'none', fontSize:'0.85rem', fontWeight:600 }}>Sign In</Link>
        </div>
      )}
    </nav>
  );
}

function NavLink({ to, label, active, icon }) {
  return (
    <Link to={to} style={{ display:'flex', alignItems:'center', gap:4, padding:'6px 11px', borderRadius:7, textDecoration:'none', fontSize:'0.82rem', fontWeight:500, color:active?'#E6EDF3':'#8B949E', background:active?'#1C2333':'transparent', transition:'all 0.15s' }}>
      {icon}{label}
    </Link>
  );
}
