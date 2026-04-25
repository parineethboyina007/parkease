import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle, CreditCard, Smartphone, Wallet } from 'lucide-react';

export default function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [paid, setPaid] = useState(false);
  const [payMethod, setPayMethod] = useState('razorpay');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API}/bookings/${bookingId}`).then(r => {
      setBooking(r.data);
      if (r.data.paymentStatus === 'paid') setPaid(true);
    });
  }, [bookingId]);

  const handlePay = async () => {
    setLoading(true);
    try {
      const orderRes = await axios.post(`${API}/payments/create-order`, { bookingId, amount: booking.amount });
      const { orderId, amount, currency, key, demo } = orderRes.data;

      if (demo || !window.Razorpay || key === 'demo') {
        await handleDemoPay();
        return;
      }

      const rzp = new window.Razorpay({
        key, amount, currency,
        name: 'ParkEase', description: `Parking Booking #${booking.bookingId}`,
        order_id: orderId,
        prefill: { name: booking.user?.name || '', email: booking.user?.email || '' },
        theme: { color: '#2EA043' },
        handler: async (response) => {
          await axios.post(`${API}/payments/verify`, { bookingId, paymentId: response.razorpay_payment_id, orderId: response.razorpay_order_id });
          setPaid(true);
          setBooking(p => ({ ...p, paymentStatus: 'paid' }));
          toast.success('Payment successful!');
        }
      });
      rzp.open();
    } catch (e) {
      toast.error('Payment failed — ' + (e.response?.data?.error || e.message));
    } finally { setLoading(false); }
  };

  const handleDemoPay = async () => {
    try {
      await axios.post(`${API}/payments/mock-success`, { bookingId });
      setPaid(true);
      setBooking(p => ({ ...p, paymentStatus: 'paid' }));
      toast.success('Demo payment successful!');
    } catch { toast.error('Demo payment failed'); }
    finally { setLoading(false); }
  };

  if (!booking) return <div style={{ height:'100vh', background:'#0D1117', display:'flex', alignItems:'center', justifyContent:'center', color:'#8B949E' }}>Loading payment...</div>;

  const card = { background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem', marginBottom:10 };
  const lbl = { color:'#484F58', fontSize:'0.75rem', marginBottom:3 };
  const val = { color:'#E6EDF3', fontSize:'0.85rem', fontWeight:500 };

  return (
    <div style={{ background:'#0D1117', minHeight:'100vh', paddingTop:76, paddingBottom:40 }}>
      <div style={{ maxWidth:500, margin:'0 auto', padding:'0 1.5rem' }}>
        {!paid ? (
          <>
            <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.4rem', color:'#E6EDF3', marginBottom:3 }}>Complete Payment</h1>
            <p style={{ color:'#8B949E', fontSize:'0.85rem', marginBottom:'1.5rem' }}>Booking #{booking.bookingId}</p>

            {/* Booking summary */}
            <div style={card}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.75rem' }}>
                <span style={{ fontFamily:'Space Grotesk', fontWeight:600, color:'#E6EDF3', fontSize:'0.88rem' }}>Booking Summary</span>
                <span style={{ background:'rgba(46,160,67,0.12)', color:'#2EA043', padding:'2px 9px', borderRadius:5, fontSize:'0.7rem', fontWeight:700 }}>CONFIRMED</span>
              </div>
              {[
                ['Location', booking.parkingSpot?.name],
                ['Entry', new Date(booking.startTime).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})],
                ['Exit', new Date(booking.endTime).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})],
                ['Vehicle', booking.vehiclePlate],
                ['Slot', `Floor ${booking.floorNumber}, Slot #${booking.slotNumber}`],
                booking.valetRequested && ['Valet', 'Requested (+₹100)'],
              ].filter(Boolean).map(([k,v]) => (
                <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:'1px solid #1C2333' }}>
                  <span style={lbl}>{k}</span><span style={val}>{v}</span>
                </div>
              ))}
              <div style={{ display:'flex', justifyContent:'space-between', paddingTop:10 }}>
                <span style={{ fontFamily:'Space Grotesk', fontWeight:700, color:'#E6EDF3' }}>Total</span>
                <span style={{ fontFamily:'Space Grotesk', fontWeight:700, color:'#2EA043', fontSize:'1.2rem' }}>₹{booking.amount}</span>
              </div>
            </div>

            {/* Payment methods */}
            <div style={card}>
              <p style={{ color:'#8B949E', fontSize:'0.8rem', fontWeight:500, marginBottom:10 }}>Choose Payment Method</p>
              {[
                { id:'razorpay', icon:CreditCard, label:'Razorpay', sub:'UPI · Cards · Net Banking · Wallets' },
                { id:'demo', icon:Smartphone, label:'Demo Payment', sub:'Test mode — no real charge' },
              ].map(m => (
                <div key={m.id} onClick={() => setPayMethod(m.id)} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', background:payMethod===m.id?'rgba(46,160,67,0.08)':'#1C2333', border:`1px solid ${payMethod===m.id?'rgba(46,160,67,0.3)':'#30363D'}`, borderRadius:8, marginBottom:8, cursor:'pointer' }}>
                  <div style={{ width:20, height:20, borderRadius:'50%', border:`2px solid ${payMethod===m.id?'#2EA043':'#30363D'}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    {payMethod===m.id && <div style={{ width:8, height:8, borderRadius:'50%', background:'#2EA043' }}/>}
                  </div>
                  <m.icon size={16} color={payMethod===m.id?'#2EA043':'#8B949E'} />
                  <div>
                    <div style={{ color:'#E6EDF3', fontSize:'0.85rem', fontWeight:500 }}>{m.label}</div>
                    <div style={{ color:'#8B949E', fontSize:'0.75rem' }}>{m.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={payMethod==='demo' ? handleDemoPay : handlePay} disabled={loading}
              style={{ width:'100%', padding:'13px', background:loading?'#1C2333':'#2EA043', color:loading?'#484F58':'#fff', border:'none', borderRadius:10, fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.93rem', cursor:loading?'wait':'pointer' }}>
              {loading ? 'Processing...' : `Pay ₹${booking.amount}`}
            </button>
            <p style={{ textAlign:'center', color:'#484F58', fontSize:'0.72rem', marginTop:10 }}>Secured by Razorpay · PCI DSS Compliant</p>
          </>
        ) : (
          <SuccessView booking={booking} navigate={navigate} />
        )}
      </div>
    </div>
  );
}

function SuccessView({ booking, navigate }) {
  return (
    <div>
      <div style={{ textAlign:'center', marginBottom:'1.5rem' }}>
        <div style={{ width:64, height:64, borderRadius:'50%', background:'rgba(46,160,67,0.12)', border:'2px solid #2EA043', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem' }}>
          <CheckCircle size={32} color="#2EA043" />
        </div>
        <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.5rem', color:'#E6EDF3', marginBottom:4 }}>Payment Confirmed!</h1>
        <p style={{ color:'#8B949E', fontSize:'0.85rem' }}>Your parking slot is reserved. Use QR codes at entry & exit.</p>
      </div>

      {/* QR Codes */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:'1rem' }}>
        <QRCard label="Entry QR" value={booking.entryQR} color="#2EA043" desc="Scan at parking gate to enter" />
        <QRCard label="Exit QR" value={booking.exitQR} color="#F85149" desc="Scan when leaving — triggers review" />
      </div>

      {/* QR Explanation */}
      <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem', marginBottom:'1rem' }}>
        <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.85rem', color:'#E6EDF3', marginBottom:'0.75rem' }}>How QR Codes Work</h3>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {[
            { icon:'QR', title:'Entry QR', desc:'Show to security / scan at automated gate. Validates your booking & records entry time.' },
            { icon:'EXIT', title:'Exit QR', desc:'Scan when leaving. Releases your slot, calculates actual time, and prompts a review.' },
            { icon:'EXT', title:'Overstay', desc:'Staying past booked time triggers an extension request to the owner automatically.' },
          ].map(s => (
            <div key={s.title} style={{ display:'flex', gap:10, padding:'8px', background:'#1C2333', borderRadius:7 }}>
              <span style={{ fontSize:'1rem', flexShrink:0 }}>{s.icon}</span>
              <div><div style={{ color:'#E6EDF3', fontSize:'0.8rem', fontWeight:600 }}>{s.title}</div><div style={{ color:'#8B949E', fontSize:'0.75rem', marginTop:2 }}>{s.desc}</div></div>
            </div>
          ))}
        </div>
      </div>

      {/* Booking details */}
      <div style={{ background:'#161B22', border:'1px solid #21262D', borderRadius:10, padding:'1rem', marginBottom:'1rem' }}>
        <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.85rem', color:'#E6EDF3', marginBottom:'0.75rem' }}>Booking Details</h3>
        {[['Booking ID',booking.bookingId],['Location',booking.parkingSpot?.name],['Floor',`Floor ${booking.floorNumber}`],['Slot',`#${booking.slotNumber}`],['Entry',new Date(booking.startTime).toLocaleString('en-IN',{dateStyle:'short',timeStyle:'short'})],['Exit',new Date(booking.endTime).toLocaleString('en-IN',{dateStyle:'short',timeStyle:'short'})],['Vehicle',booking.vehiclePlate],['Amount Paid',`₹${booking.amount}`]].map(([k,v]) => (
          <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:'1px solid #1C2333' }}>
            <span style={{ color:'#8B949E', fontSize:'0.8rem' }}>{k}</span>
            <span style={{ color:'#E6EDF3', fontSize:'0.8rem', fontWeight:500 }}>{v}</span>
          </div>
        ))}
      </div>

      <div style={{ display:'flex', gap:8 }}>
        <button onClick={() => navigate('/dashboard')} style={{ flex:1, padding:'12px', background:'#2EA043', border:'none', borderRadius:9, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>My Bookings</button>
        <button onClick={() => navigate('/home')} style={{ padding:'12px 18px', background:'#161B22', border:'1px solid #30363D', borderRadius:9, color:'#8B949E', fontFamily:'Plus Jakarta Sans', fontWeight:600, cursor:'pointer' }}>Home</button>
      </div>
    </div>
  );
}

function QRCard({ label, value, color, desc }) {
  return (
    <div style={{ background:'#161B22', border:`1px solid ${color}25`, borderRadius:10, padding:'0.9rem', textAlign:'center' }}>
      <div style={{ color, fontFamily:'Space Grotesk', fontWeight:700, fontSize:'0.8rem', marginBottom:'0.6rem' }}>{label}</div>
      <div style={{ background:'#fff', padding:8, borderRadius:7, display:'inline-block', marginBottom:'0.5rem' }}>
        <QRCodeSVG value={value || 'PARKEASE-QR'} size={100} />
      </div>
      <p style={{ color:'#8B949E', fontSize:'0.7rem', lineHeight:1.4 }}>{desc}</p>
    </div>
  );
}
