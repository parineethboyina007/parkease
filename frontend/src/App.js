import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ParkingDetailPage from './pages/ParkingDetailPage';
import BookingPage from './pages/BookingPage';
import UserDashboard from './pages/UserDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import ListParkingPage from './pages/ListParkingPage';
import PaymentPage from './pages/PaymentPage';
import AdminDashboard from './pages/AdminDashboard';
import DirectionsPage from './pages/DirectionsPage';
import IoTDashboard from './pages/IoTDashboard';
import AnalyticsPage from './pages/AnalyticsPage';

const ANIM_STYLES = `
@keyframes fadeInUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
@keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
@keyframes scaleIn { from { transform:scale(0.95); opacity:0; } to { transform:scale(1); opacity:1; } }
@keyframes spin { to { transform:rotate(360deg); } }
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
@keyframes breathe { 0%,100%{box-shadow:0 0 0 0 rgba(46,160,67,0.25)} 50%{box-shadow:0 0 0 6px rgba(46,160,67,0)} }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Plus Jakarta Sans', -apple-system, sans-serif; background: #0D1117; }
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: #0D1117; }
::-webkit-scrollbar-thumb { background: #30363D; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #484F58; }
::selection { background: rgba(46,160,67,0.25); color: #E6EDF3; }
input:focus, select:focus, textarea:focus { border-color: #2EA043 !important; box-shadow: 0 0 0 3px rgba(46,160,67,0.1); }
button { transition: all 0.15s ease; }
button:active { transform: scale(0.97); }
`;

const Guard = ({ children, role, roles, strict }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#0D1117', flexDirection:'column', gap:10 }}>
      <div style={{ width:40, height:40, border:'3px solid #21262D', borderTopColor:'#2EA043', borderRadius:'50%', animation:'spin 0.7s linear infinite' }}/>
      <span style={{ color:'#8B949E', fontSize:'0.85rem', fontFamily:'Space Grotesk' }}>Loading ParkEase...</span>
    </div>
  );
  if (!user) return <Navigate to="/login" replace/>;
  const allowed = roles || (role ? [role] : null);
  // strict mode: only the exact role can access (used for owner routes — admin should NOT access)
  if (allowed) {
    if (strict) {
      if (!allowed.includes(user.role)) return <Navigate to="/home" replace/>;
    } else {
      if (!allowed.includes(user.role) && user.role !== 'admin') return <Navigate to="/home" replace/>;
    }
  }
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <>
      <Navbar/>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/home"/> : <LandingPage/>}/>
        <Route path="/home" element={<HomePage/>}/>
        <Route path="/login" element={user ? <Navigate to="/home"/> : <LoginPage/>}/>
        <Route path="/parking/:id" element={<ParkingDetailPage/>}/>
        <Route path="/book/:id" element={<Guard><BookingPage/></Guard>}/>
        <Route path="/payment/:bookingId" element={<Guard><PaymentPage/></Guard>}/>
        <Route path="/dashboard" element={<Guard><UserDashboard/></Guard>}/>

        {/* Owner-only routes (strict — admin cannot access) */}
        <Route path="/owner" element={<Guard role="owner" strict><OwnerDashboard/></Guard>}/>
        <Route path="/list-parking" element={<Guard role="owner" strict><ListParkingPage/></Guard>}/>
        <Route path="/list-parking/:id/edit" element={<Guard role="owner" strict><ListParkingPage/></Guard>}/>

        {/* Admin-only routes */}
        <Route path="/admin" element={<Guard role="admin"><AdminDashboard/></Guard>}/>
        <Route path="/analytics" element={<Guard role="admin"><AnalyticsPage/></Guard>}/>
        <Route path="/iot" element={<Guard role="admin"><IoTDashboard/></Guard>}/>

        <Route path="/directions/:spotId" element={<Guard><DirectionsPage/></Guard>}/>
        <Route path="*" element={<Navigate to="/"/>}/>
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <style>{ANIM_STYLES}</style>
        <Toaster position="top-right" toastOptions={{
          style: { background:'#161B22', color:'#E6EDF3', border:'1px solid #30363D', borderRadius:10, fontSize:'0.85rem', fontFamily:'Plus Jakarta Sans', boxShadow:'0 8px 32px rgba(0,0,0,0.4)' },
          success: { iconTheme: { primary:'#2EA043', secondary:'#fff' } },
          error: { iconTheme: { primary:'#F85149', secondary:'#fff' } },
          duration: 3000,
        }}/>
        <AppRoutes/>
      </Router>
    </AuthProvider>
  );
}
