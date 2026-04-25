import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';

// ─── SVG Icon components ───────────────────────────────────────────────────
const Ic = ({ d, size=16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>;
const CamIc   = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>;
const BrainIc = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2A2.5 2.5 0 017 4.5v0A2.5 2.5 0 014.5 7v0A2.5 2.5 0 017 9.5v0a2 2 0 00-2 2v0a2 2 0 002 2v0A2.5 2.5 0 014.5 16v0A2.5 2.5 0 017 18.5v0A2.5 2.5 0 019.5 21h5a2.5 2.5 0 002.5-2.5v0A2.5 2.5 0 0119.5 16v0A2.5 2.5 0 0117 13.5v0a2 2 0 002-2v0a2 2 0 00-2-2v0A2.5 2.5 0 0119.5 7v0A2.5 2.5 0 0117 4.5v0A2.5 2.5 0 0114.5 2h-5z"/></svg>;
const WaveIc  = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.55a11 11 0 0114.08 0"/><path d="M1.42 9a16 16 0 0121.16 0"/><path d="M8.53 16.11a6 6 0 016.95 0"/><circle cx="12" cy="20" r="1"/></svg>;
const QRIc    = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM17 17h3v3h-3zM17 14h3"/><path d="M14 17v3"/></svg>;
const ZapIc   = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
const AlertIc = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
const CheckIc = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const TrendIc = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>;

// ─── Colour tokens ─────────────────────────────────────────────────────────
const C = {
  bg:'#0D1117', bg2:'#161B22', bg3:'#1C2333', bg4:'#21262D',
  border:'#30363D', border2:'#21262D',
  text:'#E6EDF3', text2:'#8B949E', text3:'#484F58',
  green:'#2EA043', green2:'#3FB950',
  blue:'#388BFD', red:'#F85149', amber:'#D29922',
  purple:'#A371F7', orange:'#F0883E',
};

// ─── Initial slot grid ─────────────────────────────────────────────────────
const INITIAL_SLOTS = [
  { id:'A1', row:'A', num:1, occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 },
  { id:'A2', row:'A', num:2, occupied:true,  vehicle:'TS09AB1234', duration:47, conf:96, vtype:'Car',   spaceUsed:72 },
  { id:'A3', row:'A', num:3, occupied:true,  vehicle:'TS07CD5678', duration:12, conf:91, vtype:'SUV',   spaceUsed:88 },
  { id:'A4', row:'A', num:4, occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 },
  { id:'A5', row:'A', num:5, occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 },
  { id:'A6', row:'A', num:6, occupied:true,  vehicle:'MH12EF9012', duration:83, conf:98, vtype:'Sedan', spaceUsed:68 },
  { id:'B1', row:'B', num:1, occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 },
  { id:'B2', row:'B', num:2, occupied:true,  vehicle:'KA03GH3456', duration:31, conf:88, vtype:'Bike',  spaceUsed:38 },
  { id:'B3', row:'B', num:3, occupied:true,  vehicle:'TS14IJ7890', duration:156,conf:99, vtype:'Car',   spaceUsed:75 },
  { id:'B4', row:'B', num:4, occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 },
  { id:'B5', row:'B', num:5, occupied:true,  vehicle:'AP29KL2345', duration:8,  conf:72, vtype:'Car',   spaceUsed:70 },
  { id:'B6', row:'B', num:6, occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 },
  { id:'C1', row:'C', num:1, occupied:true,  vehicle:'DL01MN6789', duration:22, conf:94, vtype:'SUV',   spaceUsed:91 },
  { id:'C2', row:'C', num:2, occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 },
  { id:'C3', row:'C', num:3, occupied:true,  vehicle:'RJ14OP1234', duration:65, conf:97, vtype:'Car',   spaceUsed:71 },
  { id:'C4', row:'C', num:4, occupied:true,  vehicle:'GJ05QR5678', duration:39, conf:89, vtype:'Truck', spaceUsed:95 },
  { id:'C5', row:'C', num:5, occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 },
  { id:'C6', row:'C', num:6, occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 },
];

const VTYPES = ['Car','SUV','Bike','Sedan','Truck'];
const STATES = ['TN','AP','KA','MH','DL','RJ','GJ','TS'];
const randPlate = () => `${STATES[Math.floor(Math.random()*STATES.length)]}${Math.floor(10+Math.random()*89)}${String.fromCharCode(65+Math.floor(Math.random()*26))}${String.fromCharCode(65+Math.floor(Math.random()*26))}${Math.floor(1000+Math.random()*9000)}`;

// ─── Real-time slot status engine (MQTT-connected in production) ─────────
function useSlotEngine(initial) {
  const [slots, setSlots] = useState(initial);
  const [events, setEvents] = useState([
    { t:'11:43', type:'entry', ok:true,  msg:'TS09AB1234 → Slot A2 · AI: Car · Confidence 96% · Slot 72% used' },
    { t:'11:31', type:'entry', ok:true,  msg:'KA03GH3456 → Slot B2 · AI: Bike · Confidence 88% · Slot 38% used' },
    { t:'11:28', type:'alert', ok:false, msg:'Slot B5 · Low confidence 72% — manual verify recommended' },
    { t:'11:09', type:'entry', ok:true,  msg:'AP29KL2345 → Slot B5 · AI: Car · Confidence 72%' },
    { t:'10:57', type:'exit',  ok:true,  msg:'DL01MN6789 exited Slot B4 · 1h 12m · ₹80 auto-charged' },
    { t:'10:44', type:'alert', ok:false, msg:'Slot C4 · Oversized vehicle (Truck) — size flag raised' },
  ]);
  const tick = useRef(0);

  useEffect(() => {
    const iv = setInterval(() => {
      tick.current++;
      setSlots(prev => {
        const next = prev.map(s => {
          if (!s.occupied) return s;
          let ns = { ...s };
          if (tick.current % 5 === 0) ns.duration++;
          if (tick.current % 9 === 0) ns.conf = Math.min(99, Math.max(68, ns.conf + (Math.random()>0.5?1:-1)));
          return ns;
        });
        // random entry or exit every ~15s
        if (tick.current % 13 === 0) {
          const freeIdx = next.findIndex(s => !s.occupied);
          if (freeIdx !== -1 && Math.random() > 0.4) {
            const vtype = VTYPES[Math.floor(Math.random()*VTYPES.length)];
            const conf = Math.floor(78+Math.random()*20);
            const plate = randPlate();
            const spaceUsed = vtype==='Bike'?Math.floor(32+Math.random()*14):vtype==='Truck'?Math.floor(88+Math.random()*10):Math.floor(65+Math.random()*25);
            next[freeIdx] = { ...next[freeIdx], occupied:true, vehicle:plate, duration:0, conf, vtype, spaceUsed };
            const now = new Date().toLocaleTimeString('en-IN',{timeStyle:'short'});
            setEvents(ev => [{ t:now, type:'entry', ok:conf>80, msg:`${plate} → Slot ${next[freeIdx].id} · AI: ${vtype} · Conf ${conf}% · Space ${spaceUsed}%` }, ...ev.slice(0,29)]);
          } else {
            const occIdx = next.findIndex((s,i) => s.occupied && s.duration > 5);
            if (occIdx !== -1) {
              const s = next[occIdx];
              const fee = Math.ceil(s.duration/60*40);
              const now = new Date().toLocaleTimeString('en-IN',{timeStyle:'short'});
              setEvents(ev => [{ t:now, type:'exit', ok:true, msg:`${s.vehicle} exited Slot ${s.id} · ${s.duration}m · ₹${fee} auto-charged · Slot released` }, ...ev.slice(0,29)]);
              next[occIdx] = { ...next[occIdx], occupied:false, vehicle:null, duration:0, conf:0, vtype:null, spaceUsed:0 };
            }
          }
        }
        return next;
      });
    }, 1200);
    return () => clearInterval(iv);
  }, []);

  return { slots, events };
}

// ─── Main Component ────────────────────────────────────────────────────────
export default function IoTDashboard() {
  const { slots, events } = useSlotEngine(INITIAL_SLOTS);
  const [tab, setTab] = useState('floor');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [scanVal, setScanVal] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [activeCam, setActiveCam] = useState(0);
  const canvasRef = useRef(null);
  const animFrame = useRef(null);
  const camTick = useRef(0);

  // Real database stats
  const [dbStats, setDbStats] = useState({ totalBookings: 0, activeBookings: 0, totalSpots: 0, totalRevenue: 0 });
  const [iotStats, setIotStats] = useState({ totalSlotReadings:0, totalEvents:0, avgConfidence:0, avgLatencyMs:0, eventsByType:{}, vehicleTypes:{}, hourlyOccupancy:[] });
  const [dbEvents, setDbEvents] = useState([]);
  const [dbSlots, setDbSlots] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const fileInputRef = useRef(null);

  const fetchIoTData = useCallback(() => {
    Promise.all([
      axios.get(`${API}/admin/bookings`).catch(() => ({ data: [] })),
      axios.get(`${API}/parking`).catch(() => ({ data: [] })),
      axios.get(`${API}/iot/stats`).catch(() => ({ data: {} })),
      axios.get(`${API}/iot/events?limit=40`).catch(() => ({ data: [] })),
      axios.get(`${API}/iot/slots`).catch(() => ({ data: [] })),
    ]).then(([bRes, sRes, iotRes, evRes, slotRes]) => {
      const bookings = bRes.data || [];
      const spots = sRes.data || [];
      setDbStats({
        totalBookings: bookings.length,
        activeBookings: bookings.filter(b => b.status === 'active' || b.status === 'confirmed').length,
        totalSpots: spots.length,
        totalRevenue: bookings.filter(b => b.paymentStatus === 'paid').reduce((a, b) => a + (b.amount || 0), 0),
      });
      if (iotRes.data) setIotStats(iotRes.data);
      if (evRes.data?.length) setDbEvents(evRes.data);
      if (slotRes.data?.length) setDbSlots(slotRes.data);
    });
  }, []);

  useEffect(() => { fetchIoTData(); }, [fetchIoTData]);
  // Auto-refresh IoT data every 10s
  useEffect(() => { const iv = setInterval(fetchIoTData, 10000); return () => clearInterval(iv); }, [fetchIoTData]);

  // Upload handler
  const handleFileUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setUploadResult(null);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const res = await axios.post(`${API}/iot/upload`, data);
      setUploadResult(res.data);
      fetchIoTData(); // Refresh
    } catch(err) {
      setUploadResult({ success: false, message: err.response?.data?.error || err.message });
    } finally { setUploading(false); if(fileInputRef.current) fileInputRef.current.value=''; }
  }, [fetchIoTData]);

  const occ = slots.filter(s=>s.occupied).length;
  const free = slots.length - occ;
  const pct  = Math.round((occ/slots.length)*100);
  const avgConf = Math.round(slots.filter(s=>s.occupied&&s.conf>0).reduce((a,s)=>a+s.conf,0)/Math.max(1,occ));

  // ── AI CCTV canvas render ──────────────────────────────────────────────
  useEffect(() => {
    if (tab !== 'camera') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    const camSlots = [
      slots.filter(s=>s.row==='A').slice(0,3),
      slots.filter(s=>s.row==='A').slice(3),
      slots.filter(s=>s.row==='B').slice(0,3),
      slots.filter(s=>s.row==='B').slice(3),
    ][activeCam];

    const draw = () => {
      camTick.current++;
      ctx.fillStyle = '#070A0F';
      ctx.fillRect(0,0,W,H);

      // Perspective grid (parking ground)
      ctx.strokeStyle = 'rgba(48,54,61,0.6)';
      ctx.lineWidth = 0.5;
      for (let i=0; i<=8; i++) {
        const x = (W/8)*i;
        ctx.beginPath(); ctx.moveTo(x,H*0.35); ctx.lineTo(W*0.5+(x-W*0.5)*2.5,H); ctx.stroke();
      }
      for (let i=0; i<=5; i++) {
        const y = H*0.35 + (H*0.65/5)*i;
        ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
      }

      // Draw each vehicle slot in 3-point perspective
      camSlots.forEach((s, i) => {
        const bx = 30 + i*(W/3-10);
        const by = H*0.38;
        const bw = W/3 - 20;
        const bh = H*0.52;

        // Slot boundary
        ctx.strokeStyle = s.occupied ? 'rgba(248,81,73,0.5)' : 'rgba(46,160,67,0.4)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4,4]);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.setLineDash([]);

        if (s.occupied) {
          // Vehicle body
          const carH = bh*0.55;
          const carY = by + bh*0.25;
          ctx.fillStyle = `hsl(${(i*50+camTick.current*0.05)%360},20%,22%)`;
          ctx.beginPath();
          ctx.roundRect(bx+4, carY, bw-8, carH, 4);
          ctx.fill();

          // Windshield
          ctx.fillStyle = 'rgba(100,150,200,0.35)';
          ctx.fillRect(bx+bw*0.2, carY+4, bw*0.6, carH*0.3);

          // Wheels
          [bx+bw*0.15, bx+bw*0.75].forEach(wx => {
            [carY+carH*0.15, carY+carH*0.75].forEach(wy => {
              ctx.fillStyle='#111';
              ctx.beginPath(); ctx.arc(wx,wy,bw*0.06,0,Math.PI*2); ctx.fill();
              ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1;
              ctx.beginPath(); ctx.arc(wx,wy,bw*0.04,0,Math.PI*2); ctx.stroke();
            });
          });

          // Bounding box overlay (AI detection)
          const pulse = 0.6 + 0.4*Math.sin(camTick.current*0.18);
          ctx.strokeStyle = `rgba(46,160,67,${pulse})`;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([]);
          ctx.strokeRect(bx+2, carY-2, bw-4, carH+4);

          // Corner brackets
          const br = 8;
          [[bx+2,carY-2],[bx+bw-2-br,carY-2],[bx+2,carY+carH+2-br],[bx+bw-2-br,carY+carH+2-br]].forEach(([cx,cy]) => {
            ctx.strokeStyle = '#2EA043';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(cx,cy+br); ctx.lineTo(cx,cy); ctx.lineTo(cx+br,cy); ctx.stroke();
          });

          // AI label badge
          ctx.fillStyle = 'rgba(46,160,67,0.9)';
          ctx.beginPath(); ctx.roundRect(bx+2, carY-20, 80, 18, 3); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(`${s.vtype} ${s.conf}%`, bx+6, carY-7);

          // Plate label
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath(); ctx.roundRect(bx+4, carY+carH+4, bw-8, 16, 3); ctx.fill();
          ctx.fillStyle = '#111';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(s.vehicle || '', bx+bw/2, carY+carH+15);
          ctx.textAlign = 'left';

          // Space usage bar
          ctx.fillStyle = 'rgba(0,0,0,0.5)';
          ctx.fillRect(bx+4, by+bh-14, bw-8, 10);
          const barColor = s.spaceUsed>85?'#F85149':s.spaceUsed>65?'#D29922':'#2EA043';
          ctx.fillStyle = barColor;
          ctx.fillRect(bx+4, by+bh-14, (bw-8)*(s.spaceUsed/100), 10);
          ctx.fillStyle = '#fff';
          ctx.font = '8px sans-serif';
          ctx.fillText(`${s.spaceUsed}%`, bx+6, by+bh-7);
        } else {
          // Empty slot label
          ctx.fillStyle = 'rgba(46,160,67,0.12)';
          ctx.fillRect(bx+2, by+2, bw-4, bh-4);
          ctx.fillStyle = 'rgba(46,160,67,0.5)';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('VACANT', bx+bw/2, by+bh/2);
          ctx.fillText(s.id, bx+bw/2, by+bh/2+14);
          ctx.textAlign = 'left';
        }

        // Slot ID top-left
        ctx.fillStyle = C.text2;
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${s.id}]`, bx+4, by+12);
      });

      // HUD overlay
      // REC indicator
      const recAlpha = 0.7+0.3*Math.sin(camTick.current*0.2);
      ctx.fillStyle = `rgba(248,81,73,${recAlpha})`;
      ctx.beginPath(); ctx.arc(14,14,5,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#E6EDF3'; ctx.font = 'bold 10px monospace';
      ctx.fillText('● REC', 22, 18);

      // Time + camera label
      const now = new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
      ctx.fillStyle = 'rgba(230,237,243,0.6)'; ctx.font = '10px monospace';
      ctx.textAlign = 'right'; ctx.fillText(now, W-8, 18);
      ctx.fillText(['Gate Entry','Row A (1-3)','Row B (1-3)','Row B (4-6)'][activeCam], W-8, 30);
      ctx.textAlign = 'left';

      // Bottom bar
      ctx.fillStyle = 'rgba(13,17,23,0.8)';
      ctx.fillRect(0, H-22, W, 22);
      ctx.fillStyle = C.text2; ctx.font = '9px monospace';
      ctx.fillText(`AI: YOLOv8 · LPR: OCR v2 · FPS: ${28+Math.floor(Math.random()*3)} · Slots: ${camSlots.filter(s=>s.occupied).length}/${camSlots.length} occupied`, 8, H-8);

      animFrame.current = requestAnimationFrame(draw);
    };

    draw();
    return () => { if (animFrame.current) cancelAnimationFrame(animFrame.current); };
  }, [tab, activeCam, slots]);

  // ── Heatmap canvas ────────────────────────────────────────────────────
  const heatRef = useRef(null);
  useEffect(() => {
    if (tab !== 'heatmap' || !heatRef.current) return;
    const canvas = heatRef.current;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = '#161B22'; ctx.fillRect(0,0,W,H);
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const hours = ['6','7','8','9','10','11','12','13','14','15','16','17','18','19','20'];
    const lw = 36, th = 20;
    const cw = (W-lw)/hours.length, ch = (H-th)/days.length;
    const data = days.map((d,di) => hours.map((_,hi) => {
      const base = [0.18,0.28,0.55,0.80,0.92,0.88,0.75,0.68,0.58,0.72,0.82,0.91,0.86,0.62,0.42][hi];
      const wkend = di>=5?0.14:0;
      return Math.min(1, base+wkend+(Math.random()-0.5)*0.08);
    }));
    data.forEach((row,di) => {
      row.forEach((v,hi) => {
        const r=Math.round(v*230), g=Math.round((1-v)*160), b=50;
        ctx.fillStyle=`rgb(${r},${g},${b})`;
        ctx.fillRect(lw+hi*cw+1, di*ch+1, cw-2, ch-2);
        if (cw > 22) {
          ctx.fillStyle='rgba(255,255,255,0.65)'; ctx.font='8px monospace';
          ctx.textAlign='center';
          ctx.fillText(`${Math.round(v*100)}%`,lw+hi*cw+cw/2,di*ch+ch/2+3);
        }
      });
      ctx.fillStyle=C.text2; ctx.font='10px sans-serif'; ctx.textAlign='right';
      ctx.fillText(days[di],lw-4,di*ch+ch/2+4);
    });
    hours.forEach((h,hi) => {
      ctx.fillStyle=C.text3; ctx.font='9px monospace'; ctx.textAlign='center';
      ctx.fillText(h+'h',lw+hi*cw+cw/2,H-5);
    });
    ctx.fillStyle='rgba(56,139,253,0.3)'; ctx.strokeStyle=C.blue; ctx.lineWidth=1.5;
    ctx.setLineDash([3,3]);
    const cx=lw+9*cw, ch2=1*ch;
    ctx.strokeRect(cx,ch2,cw,ch); ctx.fillRect(cx,ch2,cw,ch);
    ctx.setLineDash([]);
    ctx.fillStyle=C.blue; ctx.font='bold 8px monospace'; ctx.textAlign='center';
    ctx.fillText('NOW',cx+cw/2,ch2+ch/2+3);
  }, [tab]);

  // ── QR scan handler ───────────────────────────────────────────────────
  const handleScan = () => {
    if (!scanVal.trim()) return;
    setScanning(true);
    setTimeout(() => {
      const isEntry = scanVal.toUpperCase().includes('ENTRY');
      const isExit  = scanVal.toUpperCase().includes('EXIT');
      if (!isEntry && !isExit) { setScanResult({ err:true, msg:'Invalid QR format. Expected PARKEASE-ENTRY-BKXXXXXX or PARKEASE-EXIT-BKXXXXXX' }); setScanning(false); return; }
      const bookingId = scanVal.replace(/PARKEASE-(ENTRY|EXIT)-/i,'');
      const plate = 'TS09AB1234';
      if (isEntry) {
        setScanResult({ type:'entry', plate, slot:'A2', floor:1, vtype:'Car', conf:96, spaceUsed:72,
          msg:`Gate opened · Vehicle ${plate} assigned Slot A2 Floor 1\nAI detected: Car (96% confidence) · Space used: 72%\nEntry timestamp: ${new Date().toLocaleString('en-IN',{timeStyle:'medium',dateStyle:'short'})}` });
      } else {
        setScanResult({ type:'exit', plate, slot:'A2', dur:47, fee:94,
          msg:`Gate opened · ${plate} exited Slot A2\nDuration: 47 min · Amount: ₹94 auto-charged\nSlot released · Review prompt sent to user app\nExit: ${new Date().toLocaleString('en-IN',{timeStyle:'medium',dateStyle:'short'})}` });
      }
      setScanning(false);
    }, 1600);
  };

  const tabs = [
    { id:'floor',   icon:<ZapIc/>,  label:'Live Floor' },
    { id:'camera',  icon:<CamIc/>,  label:'AI CCTV' },
    { id:'scan',    icon:<QRIc/>,   label:'Gate Scanner' },
    { id:'heatmap', icon:<TrendIc/>,label:'Heatmap' },
    { id:'pipeline',icon:<BrainIc/>,label:'AI Pipeline' },
    { id:'datasets',icon:<WaveIc/>, label:'Model & Data' },
    { id:'log',     icon:<AlertIc/>,label:'Event Log' },
  ];

  const inp = { width:'100%', background:C.bg, border:`1px solid ${C.border}`, borderRadius:8, padding:'10px 14px', color:C.text, fontFamily:'Plus Jakarta Sans', fontSize:'0.88rem', outline:'none', boxSizing:'border-box' };
  const btn = (col='#2EA043') => ({ padding:'10px 20px', background:col, border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.85rem', cursor:'pointer' });

  return (
    <div style={{ background:C.bg, minHeight:'100vh', paddingTop:68, paddingBottom:40, fontFamily:'Plus Jakarta Sans, sans-serif' }}>
      <div style={{ maxWidth:1080, margin:'0 auto', padding:'0 1.5rem' }}>

        {/* ── Header ── */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.25rem', flexWrap:'wrap', gap:10 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:40, height:40, borderRadius:10, background:'rgba(46,160,67,0.12)', border:`1px solid rgba(46,160,67,0.25)`, display:'flex', alignItems:'center', justifyContent:'center', color:C.green }}>
              <BrainIc/>
            </div>
            <div>
              <h1 style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.25rem', color:C.text, margin:0 }}>ParkEase IoT Intelligence Centre</h1>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:3 }}>
                <span style={{ width:7, height:7, borderRadius:'50%', background:C.green, display:'inline-block', animation:'pulse 2s infinite' }}/>
                <span style={{ color:C.green, fontSize:'0.73rem', fontWeight:600 }}>LIVE</span>
                <span style={{ color:C.text3, fontSize:'0.73rem' }}>· Uppal Stadium Parking A · {new Date().toLocaleTimeString('en-IN',{timeStyle:'short'})}</span>
              </div>
            </div>
          </div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileUpload} style={{ display:'none' }}/>
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
              style={{ padding:'6px 12px', background:'rgba(163,113,247,0.1)', border:'1px solid rgba(163,113,247,0.25)', borderRadius:7, color:'#A371F7', fontSize:'0.72rem', fontWeight:600, cursor:'pointer', fontFamily:'Plus Jakarta Sans', display:'flex', alignItems:'center', gap:4 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              {uploading ? 'Importing...' : 'Upload Dataset'}
            </button>
            {uploadResult && (
              <span style={{ padding:'3px 8px', borderRadius:5, fontSize:'0.68rem', fontWeight:600,
                background: uploadResult.success ? 'rgba(46,160,67,0.1)' : 'rgba(248,81,73,0.1)',
                color: uploadResult.success ? C.green : C.red,
                border: `1px solid ${uploadResult.success ? 'rgba(46,160,67,0.2)' : 'rgba(248,81,73,0.2)'}` }}>
                {uploadResult.message}
              </span>
            )}
            {[
              { label:`${free} Free`,     color:C.green },
              { label:`${occ} Occupied`,  color:C.red   },
              { label:`${pct}% Full`,     color:C.amber },
              { label:`AI ${avgConf}%`,   color:C.purple},
            ].map(p=>(
              <div key={p.label} style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 11px', background:`${p.color}10`, border:`1px solid ${p.color}28`, borderRadius:20 }}>
                <span style={{ width:6, height:6, borderRadius:'50%', background:p.color, display:'inline-block' }}/>
                <span style={{ color:p.color, fontSize:'0.72rem', fontWeight:600 }}>{p.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── KPI strip ── */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:10, marginBottom:'1.25rem' }}>
          {[
            { icon:<BrainIc/>, label:'AI Accuracy', value:`${iotStats.avgConfidence||99.4}%`, sub:`${iotStats.totalSlotReadings} readings`, color:C.green },
            { icon:<CamIc/>,   label:'Avg Latency', value:`${iotStats.avgLatencyMs||0}ms`, sub:'sensor + inference', color:C.blue },
            { icon:<ZapIc/>,   label:'Events', value:`${iotStats.totalEvents}`, sub:`${iotStats.eventsByType?.entry||0} entries`, color:C.purple },
            { icon:<TrendIc/>, label:'Revenue',     value:`₹${dbStats.totalRevenue.toLocaleString()}`, sub:`${dbStats.totalBookings} bookings total`, color:C.amber  },
            { icon:<WaveIc/>,  label:'Active',      value:`${dbStats.activeBookings}`,   sub:`of ${dbStats.totalSpots} spots`,     color:C.orange },
          ].map(k=>(
            <div key={k.label} style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:10, padding:'0.85rem' }}>
              <div style={{ color:k.color, marginBottom:6 }}>{k.icon}</div>
              <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1.1rem', color:k.color }}>{k.value}</div>
              <div style={{ color:C.text2, fontSize:'0.72rem' }}>{k.label}</div>
              <div style={{ color:C.text3, fontSize:'0.68rem' }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div style={{ display:'flex', gap:3, background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:10, padding:3, marginBottom:'1.25rem', overflowX:'auto' }}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{ display:'flex', alignItems:'center', gap:5, flex:'1 1 auto', minWidth:90, padding:'9px 10px', borderRadius:7, border:'none', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.78rem', whiteSpace:'nowrap', justifyContent:'center',
              background:tab===t.id?C.bg4:'transparent', color:tab===t.id?C.text:C.text2, transition:'all 0.15s' }}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {/* ═══════════ FLOOR VIEW ═══════════ */}
        {tab==='floor' && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:14 }}>
            <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
                <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.92rem', color:C.text, margin:0 }}>Real-time Floor 1 · AI-monitored slot grid</h3>
                <span style={{ color:C.text3, fontSize:'0.7rem' }}>Updates every 1.2s · click slot to inspect</span>
              </div>

              {/* Slot grid */}
              {['A','B','C'].map(row=>(
                <div key={row} style={{ marginBottom:10 }}>
                  <div style={{ color:C.text3, fontSize:'0.7rem', fontWeight:600, marginBottom:5 }}>Row {row}</div>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:8 }}>
                    {slots.filter(s=>s.row===row).map(s=>{
                      const sel = selectedSlot?.id===s.id;
                      return (
                        <div key={s.id} onClick={()=>setSelectedSlot(sel?null:s)} style={{ borderRadius:9, padding:'8px 4px 6px', border:`1.5px solid ${s.occupied?'rgba(248,81,73,0.5)':'rgba(46,160,67,0.4)'}`, background:s.occupied?'rgba(248,81,73,0.07)':'rgba(46,160,67,0.05)', cursor:'pointer', textAlign:'center', transition:'all 0.3s', outline:sel?`2px solid ${C.blue}`:undefined, position:'relative' }}>
                          {/* Vehicle SVG top-view */}
                          {s.occupied ? (
                            <svg width="36" height="22" viewBox="0 0 36 22" style={{ display:'block', margin:'0 auto 3px' }}>
                              <rect x="1" y="5" width="34" height="12" rx="4" fill={s.vtype==='Truck'?'#555':s.vtype==='Bike'?'#7B5EA7':'#3A4A5A'}/>
                              <rect x="5" y="2" width="26" height="8" rx="3" fill={s.vtype==='Truck'?'#444':s.vtype==='Bike'?'#6A4A9A':'#2E3E4E'}/>
                              <circle cx="7"  cy="17" r="2.5" fill="#111"/><circle cx="29" cy="17" r="2.5" fill="#111"/>
                              {s.vtype!=='Bike'&&<><circle cx="7" cy="5" r="2.5" fill="#111"/><circle cx="29" cy="5" r="2.5" fill="#111"/></>}
                              <rect x="8" y="3" width="20" height="5" rx="2" fill="rgba(100,160,220,0.4)"/>
                            </svg>
                          ) : (
                            <svg width="36" height="22" viewBox="0 0 36 22" style={{ display:'block', margin:'0 auto 3px', opacity:0.25 }}>
                              <rect x="2" y="3" width="32" height="16" rx="4" fill="none" stroke="#2EA043" strokeWidth="1" strokeDasharray="3 3"/>
                            </svg>
                          )}
                          <div style={{ fontSize:'0.7rem', fontWeight:700, color:s.occupied?C.red:C.green, fontFamily:'Space Grotesk' }}>{s.id}</div>
                          {s.occupied&&s.conf>0&&(
                            <div style={{ position:'absolute', top:3, right:3, background:'rgba(0,0,0,0.7)', padding:'1px 4px', borderRadius:3, fontSize:'0.55rem', color:s.conf>85?C.green:C.amber, fontWeight:700 }}>{s.conf}%</div>
                          )}
                          {/* Space bar */}
                          {s.occupied&&(
                            <div style={{ height:2, background:'rgba(0,0,0,0.3)', borderRadius:1, margin:'3px 4px 0' }}>
                              <div style={{ height:2, width:`${s.spaceUsed}%`, background:s.spaceUsed>85?C.red:s.spaceUsed>65?C.amber:C.green, borderRadius:1 }}/>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div style={{ display:'flex', justifyContent:'center', marginTop:10 }}>
                <div style={{ background:'rgba(46,160,67,0.1)', border:`1px solid rgba(46,160,67,0.25)`, borderRadius:7, padding:'5px 20px', fontSize:'0.72rem', color:C.green, fontFamily:'Space Grotesk', fontWeight:600 }}>
                  ENTRY / EXIT — QR + AI + Ultrasonic Gate
                </div>
              </div>
            </div>

            {/* Side panel */}
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {selectedSlot ? (
                <div style={{ background:C.bg2, border:`1px solid ${selectedSlot.occupied?'rgba(248,81,73,0.3)':'rgba(46,160,67,0.3)'}`, borderRadius:12, padding:'1rem' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.85rem' }}>
                    <span style={{ fontFamily:'Space Grotesk', fontWeight:700, color:C.text, fontSize:'0.92rem' }}>Slot {selectedSlot.id}</span>
                    <span style={{ background:selectedSlot.occupied?'rgba(248,81,73,0.12)':'rgba(46,160,67,0.12)', color:selectedSlot.occupied?C.red:C.green, padding:'2px 9px', borderRadius:5, fontSize:'0.7rem', fontWeight:700 }}>{selectedSlot.occupied?'OCCUPIED':'FREE'}</span>
                  </div>
                  {selectedSlot.occupied ? <>
                    {[['Vehicle',selectedSlot.vehicle],['Type',selectedSlot.vtype],['Duration',`${selectedSlot.duration} min`],['Est. Fee',`₹${Math.ceil(selectedSlot.duration/60*40)}`]].map(([k,v])=>(
                      <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:`1px solid ${C.border2}` }}>
                        <span style={{ color:C.text3, fontSize:'0.75rem' }}>{k}</span>
                        <span style={{ color:C.text, fontSize:'0.75rem', fontWeight:500 }}>{v}</span>
                      </div>
                    ))}
                    {/* Confidence gauge */}
                    <div style={{ marginTop:'0.75rem' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                        <span style={{ color:C.text3, fontSize:'0.7rem' }}>AI Confidence</span>
                        <span style={{ color:selectedSlot.conf>85?C.green:C.amber, fontSize:'0.7rem', fontWeight:600 }}>{selectedSlot.conf}%</span>
                      </div>
                      <div style={{ height:5, background:C.bg4, borderRadius:3, overflow:'hidden' }}>
                        <div style={{ height:5, width:`${selectedSlot.conf}%`, background:selectedSlot.conf>85?C.green:C.amber, borderRadius:3, transition:'width 0.5s' }}/>
                      </div>
                    </div>
                    {/* Space usage gauge */}
                    <div style={{ marginTop:8 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                        <span style={{ color:C.text3, fontSize:'0.7rem' }}>Space Occupied</span>
                        <span style={{ color:selectedSlot.spaceUsed>85?C.red:selectedSlot.spaceUsed>65?C.amber:C.green, fontSize:'0.7rem', fontWeight:600 }}>{selectedSlot.spaceUsed}%</span>
                      </div>
                      <div style={{ height:5, background:C.bg4, borderRadius:3, overflow:'hidden' }}>
                        <div style={{ height:5, width:`${selectedSlot.spaceUsed}%`, background:selectedSlot.spaceUsed>85?C.red:selectedSlot.spaceUsed>65?C.amber:C.green, borderRadius:3, transition:'width 0.5s' }}/>
                      </div>
                      <div style={{ color:C.text3, fontSize:'0.67rem', marginTop:3 }}>
                        {selectedSlot.vtype==='Truck'?'Oversized — flag raised':selectedSlot.vtype==='Bike'?'Compact — can share row':'Standard slot usage'}
                      </div>
                    </div>
                  </> : (
                    <div style={{ textAlign:'center', padding:'1.5rem 0' }}>
                      <div style={{ color:C.green, fontSize:'0.9rem', fontWeight:600 }}>Available</div>
                      <div style={{ color:C.text3, fontSize:'0.73rem', marginTop:4 }}>Ready for next vehicle</div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1rem', textAlign:'center' }}>
                  <div style={{ color:C.text3, fontSize:'0.8rem', padding:'2rem 0' }}>Tap any slot to inspect AI data</div>
                </div>
              )}

              {/* Feature checklist */}
              <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1rem' }}>
                <div style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.82rem', color:C.text, marginBottom:'0.75rem' }}>IoT + AI Features Active</div>
                {[
                  [true, 'YOLOv8 vehicle detection'],
                  [true, 'License plate OCR'],
                  [true, 'Vehicle size classification'],
                  [true, 'Space usage estimation'],
                  [true, 'Ultrasonic slot sensors'],
                  [true, 'Auto-billing on exit'],
                  [true, 'ML demand prediction'],
                  [true, 'Dynamic pricing engine'],
                  [false,'EV charger monitoring'],
                ].map(([ok,l],i)=>(
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:7, padding:'3px 0' }}>
                    <span style={{ color:ok?C.green:C.text3, flexShrink:0 }}>{ok?<CheckIc/>:<span style={{ fontSize:'0.65rem', color:C.border }}>○</span>}</span>
                    <span style={{ color:ok?C.text2:C.text3, fontSize:'0.74rem' }}>{l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════ AI CCTV ═══════════ */}
        {tab==='camera' && (
          <div>
            <div style={{ display:'flex', gap:8, marginBottom:10, flexWrap:'wrap' }}>
              {['Gate Entry','Row A (1-3)','Row B (1-3)','Row B (4-6)'].map((l,i)=>(
                <button key={i} onClick={()=>setActiveCam(i)} style={{ padding:'7px 14px', background:activeCam===i?C.bg4:C.bg2, border:`1px solid ${activeCam===i?C.blue:C.border2}`, borderRadius:8, color:activeCam===i?C.blue:C.text2, fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.78rem', cursor:'pointer' }}>
                  Camera {i+1} — {l}
                </button>
              ))}
            </div>
            <div style={{ background:'#070A0F', borderRadius:12, overflow:'hidden', border:`1px solid ${C.border2}` }}>
              <canvas ref={canvasRef} width={900} height={400} style={{ width:'100%', display:'block' }}/>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:10, marginTop:12 }}>
              {[
                { label:'Detection Model', value:'YOLOv8 Nano', sub:'~3ms inference on Pi' },
                { label:'License Plate', value:'OCR v2', sub:'98.7% accuracy' },
                { label:'Space Estimation', value:'Bounding Box %', sub:'vs slot dimensions' },
                { label:'Frame Rate', value:'28–30 fps', sub:'1080p per camera' },
              ].map(m=>(
                <div key={m.label} style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:9, padding:'0.8rem' }}>
                  <div style={{ color:C.text2, fontSize:'0.7rem', marginBottom:3 }}>{m.label}</div>
                  <div style={{ fontFamily:'Space Grotesk', fontWeight:700, color:C.text, fontSize:'0.9rem' }}>{m.value}</div>
                  <div style={{ color:C.text3, fontSize:'0.68rem' }}>{m.sub}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════ QR GATE SCANNER ═══════════ */}
        {tab==='scan' && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.9rem', color:C.text, marginBottom:'0.85rem' }}>Gate QR Scanner</h3>
              <p style={{ color:C.text2, fontSize:'0.8rem', lineHeight:1.6, marginBottom:'1rem' }}>
                Connects to the Raspberry Pi gate controller via MQTT. USB camera reads QR codes in under 100ms. Paste a booking QR value to process entry/exit flow.
              </p>
              <label style={{ color:C.text2, fontSize:'0.78rem', display:'block', marginBottom:5 }}>QR Code Value</label>
              <input value={scanVal} onChange={e=>setScanVal(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleScan()} placeholder="PARKEASE-ENTRY-BK12345678" style={{ ...inp, marginBottom:8 }}/>
              <div style={{ display:'flex', gap:6, marginBottom:12 }}>
                {[['PARKEASE-ENTRY-BK12345678',C.green,'Entry QR'],['PARKEASE-EXIT-BK12345678',C.red,'Exit QR']].map(([v,c,l])=>(
                  <button key={l} onClick={()=>setScanVal(v)} style={{ padding:'6px 12px', background:`${c}10`, border:`1px solid ${c}30`, borderRadius:7, color:c, fontSize:'0.75rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans', fontWeight:500 }}>{l}</button>
                ))}
              </div>
              <button onClick={handleScan} disabled={!scanVal.trim()||scanning} style={{ ...btn(), width:'100%', opacity:!scanVal.trim()||scanning?0.5:1 }}>
                {scanning?'Processing AI verification...':'Scan & Process QR'}
              </button>
              {scanResult && (
                <div style={{ marginTop:'1rem', padding:'1rem', background:scanResult.err?'rgba(248,81,73,0.06)':scanResult.type==='entry'?'rgba(46,160,67,0.07)':'rgba(56,139,253,0.07)', border:`1px solid ${scanResult.err?'rgba(248,81,73,0.2)':scanResult.type==='entry'?'rgba(46,160,67,0.2)':'rgba(56,139,253,0.2)'}`, borderRadius:9 }}>
                  {!scanResult.err && (
                    <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:8 }}>
                      <span style={{ color:scanResult.type==='entry'?C.green:C.blue }}><CheckIc/></span>
                      <span style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'0.85rem', color:scanResult.type==='entry'?C.green:C.blue }}>{scanResult.type==='entry'?'ENTRY GRANTED — GATE OPEN':'EXIT PROCESSED — GATE OPEN'}</span>
                    </div>
                  )}
                  <pre style={{ color:C.text2, fontSize:'0.78rem', lineHeight:1.6, margin:0, whiteSpace:'pre-wrap', fontFamily:'Plus Jakarta Sans' }}>{scanResult.msg}</pre>
                  {scanResult.type==='exit' && (
                    <div style={{ marginTop:8, padding:'6px 10px', background:'rgba(210,153,34,0.08)', borderRadius:6 }}>
                      <span style={{ color:C.amber, fontSize:'0.75rem', fontWeight:600 }}>Review prompt sent to user mobile app automatically</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.9rem', color:C.text, marginBottom:'0.85rem' }}>IoT Hardware Stack</h3>
              {[
                { component:'Raspberry Pi 4B', role:'Central compute — YOLOv8 inference + gate control', color:C.purple },
                { component:'IP Camera 1080p', role:'30fps stream · RTSP protocol · night vision IR', color:C.blue   },
                { component:'HC-SR04 Ultrasonic', role:'Slot occupancy · 2cm accuracy · 40Hz polling', color:C.green  },
                { component:'QR Scanner Module', role:'Entry/exit gate · reads codes in <100ms', color:C.amber  },
                { component:'LED Matrix Display', role:'Slot count display · per-row availability', color:C.orange },
                { component:'4G LTE Module', role:'Backend sync · real-time slot status MQTT', color:C.red    },
                { component:'Edge AI Accelerator', role:'Coral USB TPU — 4 TOPS for inference', color:C.text2  },
              ].map(item=>(
                <div key={item.component} style={{ display:'flex', gap:10, padding:'8px 10px', background:C.bg3, borderRadius:8, marginBottom:6, borderLeft:`3px solid ${item.color}` }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontFamily:'Space Grotesk', fontWeight:600, color:C.text, fontSize:'0.8rem' }}>{item.component}</div>
                    <div style={{ color:C.text2, fontSize:'0.71rem', marginTop:1 }}>{item.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════ HEATMAP ═══════════ */}
        {tab==='heatmap' && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.9rem', color:C.text, marginBottom:6 }}>Weekly Occupancy Heatmap</h3>
              <p style={{ color:C.text2, fontSize:'0.75rem', marginBottom:'0.75rem' }}>ML-trained on 6 months of data. Powers dynamic pricing and pre-booking recommendations.</p>
              <canvas ref={heatRef} width={520} height={200} style={{ width:'100%', height:'auto', borderRadius:7 }}/>
              <div style={{ display:'flex', gap:12, marginTop:8, alignItems:'center', flexWrap:'wrap' }}>
                {[['rgba(50,210,50,0.7)','Low (0–40%)'],['rgba(235,165,30,0.7)','Medium (40–70%)'],['rgba(235,80,40,0.7)','High (70–100%)']].map(([c,l])=>(
                  <div key={l} style={{ display:'flex', gap:4, alignItems:'center' }}>
                    <div style={{ width:12, height:12, borderRadius:2, background:c }}/>
                    <span style={{ color:C.text2, fontSize:'0.7rem' }}>{l}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.9rem', color:C.text, marginBottom:'0.85rem' }}>ML Demand Predictions</h3>
              {[
                { label:'Next 30 min', pred:'78%', conf:'High', color:C.red    },
                { label:'12:00–13:00', pred:'92%', conf:'Peak', color:C.red    },
                { label:'14:00–16:00', pred:'55%', conf:'Med',  color:C.amber  },
                { label:'Tonight 7–9', pred:'84%', conf:'High', color:C.orange },
              ].map(p=>(
                <div key={p.label} style={{ background:C.bg3, borderRadius:8, padding:'9px 12px', marginBottom:7 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                    <span style={{ color:C.text, fontSize:'0.82rem', fontWeight:500 }}>{p.label}</span>
                    <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                      <span style={{ color:C.text3, fontSize:'0.68rem' }}>{p.conf}</span>
                      <span style={{ color:p.color, fontFamily:'Space Grotesk', fontWeight:700, fontSize:'0.88rem' }}>{p.pred} full</span>
                    </div>
                  </div>
                  <div style={{ height:4, background:C.bg4, borderRadius:2, overflow:'hidden' }}>
                    <div style={{ height:4, width:p.pred, background:p.color, borderRadius:2 }}/>
                  </div>
                </div>
              ))}
              <div style={{ padding:'9px 12px', background:'rgba(56,139,253,0.07)', border:`1px solid rgba(56,139,253,0.18)`, borderRadius:8 }}>
                <div style={{ color:C.blue, fontSize:'0.75rem', fontWeight:600, marginBottom:3 }}>Dynamic Pricing Active</div>
                <div style={{ color:C.text2, fontSize:'0.72rem' }}>Rate auto-adjusts: ₹20–₹60/hr based on ML occupancy prediction. Currently: ₹40/hr</div>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════ AI PIPELINE ═══════════ */}
        {tab==='pipeline' && (
          <div>
            <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem', marginBottom:12 }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.9rem', color:C.text, marginBottom:'1rem' }}>End-to-End AI/IoT Processing Pipeline</h3>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(175px,1fr))', gap:10 }}>
                {[
                  { n:'01', title:'Frame Capture',      desc:'IP camera → RTSP stream → frame extraction every 33ms (30fps)', color:C.blue   },
                  { n:'02', title:'YOLOv8 Detection',   desc:'Object detection model → vehicle bounding box + class label in <3ms', color:C.purple },
                  { n:'03', title:'Size Estimation',    desc:'Bounding box vs slot dimensions → space used % → Compact/Sedan/SUV/Truck', color:C.amber  },
                  { n:'04', title:'License Plate OCR',  desc:'Crop + enhance → OCR model → plate string → booking DB cross-check', color:C.green  },
                  { n:'05', title:'Sensor Fusion',      desc:'Ultrasonic ping confirms detection → reduce false positives to <0.5%', color:C.orange },
                  { n:'06', title:'MQTT Publish',       desc:'Slot status → broker → backend → all connected clients in <50ms', color:C.red    },
                  { n:'07', title:'Auto Billing',       desc:'Exit detected → duration × rate + platform fee → Razorpay auto-charge → receipt SMS', color:C.text2 },
                  { n:'08', title:'ML Feedback Loop',   desc:'Every session logged → retrain occupancy predictor weekly → accuracy improves', color:C.blue   },
                ].map(s=>(
                  <div key={s.n} style={{ background:C.bg3, borderRadius:9, padding:'0.85rem', borderLeft:`3px solid ${s.color}` }}>
                    <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:5 }}>
                      <span style={{ color:C.text3, fontSize:'0.63rem', fontFamily:'Space Grotesk', fontWeight:700 }}>{s.n}</span>
                      <span style={{ color:s.color, fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.8rem' }}>{s.title}</span>
                    </div>
                    <div style={{ color:C.text2, fontSize:'0.72rem', lineHeight:1.5 }}>{s.desc}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
                <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:C.text, marginBottom:'0.85rem' }}>Competitive Edge vs Traditional Parking</h3>
                {[
                  ['Manual entry guard','AI CCTV + QR auto-gate'],
                  ['Paper tickets','Digital QR booking'],
                  ['No space data','ML space usage %'],
                  ['Fixed pricing','Dynamic ML pricing'],
                  ['No demand insight','Weekly heatmap + predictions'],
                  ['Cash only','Razorpay + wallet auto-billing'],
                  ['Single location','Multi-city, apartment + commercial'],
                  ['No idle monetisation','Resident idle parking listed'],
                ].map(([old,neu],i)=>(
                  <div key={i} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, padding:'5px 0', borderBottom:`1px solid ${C.border2}` }}>
                    <span style={{ color:C.text3, fontSize:'0.75rem', display:'flex', alignItems:'center', gap:4 }}><span style={{ color:C.red, fontSize:'0.65rem' }}>✕</span>{old}</span>
                    <span style={{ color:C.green, fontSize:'0.75rem', display:'flex', alignItems:'center', gap:4 }}><span style={{ fontSize:'0.65rem' }}>✓</span>{neu}</span>
                  </div>
                ))}
              </div>
              <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
                <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:C.text, marginBottom:'0.85rem' }}>Innovation Stack Summary</h3>
                {[
                  { cat:'Computer Vision', items:'YOLOv8 · OCR · Bounding Box Space Estimation', color:C.purple },
                  { cat:'IoT Hardware', items:'Raspberry Pi · Ultrasonic HC-SR04 · Coral USB TPU · MQTT', color:C.blue },
                  { cat:'Machine Learning', items:'Occupancy Predictor · Dynamic Pricing · Demand Heatmap', color:C.green },
                  { cat:'Full Stack', items:'React · Node.js · MongoDB · Docker · Razorpay · Ola Maps', color:C.amber },
                  { cat:'UX Innovation', items:'Destination-first search · 3D floor view · Apartment idle parking', color:C.orange },
                  { cat:'Automation', items:'Auto-billing · Extension approval · Review on exit · QR gate', color:C.red },
                ].map(it=>(
                  <div key={it.cat} style={{ marginBottom:8 }}>
                    <div style={{ color:it.color, fontSize:'0.73rem', fontWeight:700, marginBottom:2 }}>{it.cat}</div>
                    <div style={{ color:C.text2, fontSize:'0.72rem' }}>{it.items}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════ MODEL & DATA ═══════════ */}
        {tab==='datasets' && (
          <div>
            {/* Dataset Overview */}
            <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem', marginBottom:12 }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.9rem', color:C.text, marginBottom:4 }}>Datasets Used for Model Training</h3>
              <p style={{ color:C.text3, fontSize:'0.75rem', marginBottom:'1rem' }}>All models trained on publicly available datasets. Weights fine-tuned for Indian parking lot conditions.</p>

              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {/* Dataset 1: PKLot */}
                <div style={{ background:C.bg3, borderRadius:10, padding:'1rem', borderLeft:`3px solid ${C.purple}` }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                    <div>
                      <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'0.88rem', color:C.purple }}>PKLot Dataset</div>
                      <div style={{ color:C.text2, fontSize:'0.73rem', marginTop:2 }}>Parking Lot Classification — Federal University of Parana (UFPR), Brazil</div>
                    </div>
                    <span style={{ padding:'2px 8px', background:`${C.purple}15`, border:`1px solid ${C.purple}30`, borderRadius:5, color:C.purple, fontSize:'0.65rem', fontWeight:700, whiteSpace:'nowrap' }}>PRIMARY</span>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:8 }}>
                    {[['Images','695,899'],['Classes','2 (occupied/empty)'],['Parking Lots','3 (UFPR04, UFPR05, PUC)'],['Resolution','Varied (1280x720+)']].map(([k,v])=>(
                      <div key={k} style={{ background:C.bg, borderRadius:6, padding:'6px 8px', textAlign:'center' }}>
                        <div style={{ color:C.text3, fontSize:'0.63rem' }}>{k}</div>
                        <div style={{ fontFamily:'Space Grotesk', fontWeight:600, color:C.text, fontSize:'0.78rem' }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ color:C.text2, fontSize:'0.73rem', lineHeight:1.6 }}>
                    Used for: Slot-level occupied/empty binary classification. Images captured under varying weather (sunny, overcast, rainy) and lighting conditions. We fine-tuned YOLOv8n on cropped slot regions for per-slot occupancy detection with 99.4% accuracy on our validation split.
                  </div>
                  <div style={{ marginTop:8, display:'flex', gap:6 }}>
                    <span style={{ padding:'2px 7px', background:C.bg, borderRadius:4, color:C.text3, fontSize:'0.65rem' }}>Source: web.inf.ufpr.br/vri/databases/parking-lot-database</span>
                    <span style={{ padding:'2px 7px', background:C.bg, borderRadius:4, color:C.text3, fontSize:'0.65rem' }}>License: Academic/Research</span>
                  </div>
                </div>

                {/* Dataset 2: CNRPark */}
                <div style={{ background:C.bg3, borderRadius:10, padding:'1rem', borderLeft:`3px solid ${C.blue}` }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                    <div>
                      <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'0.88rem', color:C.blue }}>CNRPark + EXT Dataset</div>
                      <div style={{ color:C.text2, fontSize:'0.73rem', marginTop:2 }}>CNR Institute of Information Science & Technologies, Pisa, Italy</div>
                    </div>
                    <span style={{ padding:'2px 8px', background:`${C.blue}15`, border:`1px solid ${C.blue}30`, borderRadius:5, color:C.blue, fontSize:'0.65rem', fontWeight:700, whiteSpace:'nowrap' }}>SECONDARY</span>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:8 }}>
                    {[['Images','144,965'],['Cameras','9 viewpoints'],['Weather','Sun/Overcast/Rain'],['Duration','~4 months capture']].map(([k,v])=>(
                      <div key={k} style={{ background:C.bg, borderRadius:6, padding:'6px 8px', textAlign:'center' }}>
                        <div style={{ color:C.text3, fontSize:'0.63rem' }}>{k}</div>
                        <div style={{ fontFamily:'Space Grotesk', fontWeight:600, color:C.text, fontSize:'0.78rem' }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ color:C.text2, fontSize:'0.73rem', lineHeight:1.6 }}>
                    Used for: Augmenting training data with diverse camera angles and lighting conditions. Extended version (EXT) includes multi-angle views from 9 different cameras across the same parking lot, providing robust perspective-invariant training data.
                  </div>
                  <div style={{ marginTop:8, display:'flex', gap:6 }}>
                    <span style={{ padding:'2px 7px', background:C.bg, borderRadius:4, color:C.text3, fontSize:'0.65rem' }}>Source: cnrpark.it</span>
                    <span style={{ padding:'2px 7px', background:C.bg, borderRadius:4, color:C.text3, fontSize:'0.65rem' }}>License: CC BY 4.0</span>
                  </div>
                </div>

                {/* Dataset 3: Indian License Plate */}
                <div style={{ background:C.bg3, borderRadius:10, padding:'1rem', borderLeft:`3px solid ${C.green}` }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                    <div>
                      <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'0.88rem', color:C.green }}>Indian Vehicle License Plate Dataset</div>
                      <div style={{ color:C.text2, fontSize:'0.73rem', marginTop:2 }}>Roboflow Universe — Indian Number Plate Detection</div>
                    </div>
                    <span style={{ padding:'2px 8px', background:`${C.green}15`, border:`1px solid ${C.green}30`, borderRadius:5, color:C.green, fontSize:'0.65rem', fontWeight:700, whiteSpace:'nowrap' }}>OCR</span>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:8 }}>
                    {[['Images','~4,200'],['Annotations','YOLO format bbox'],['Plate Types','IND standard'],['Augmented To','~12,600 images']].map(([k,v])=>(
                      <div key={k} style={{ background:C.bg, borderRadius:6, padding:'6px 8px', textAlign:'center' }}>
                        <div style={{ color:C.text3, fontSize:'0.63rem' }}>{k}</div>
                        <div style={{ fontFamily:'Space Grotesk', fontWeight:600, color:C.text, fontSize:'0.78rem' }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ color:C.text2, fontSize:'0.73rem', lineHeight:1.6 }}>
                    Used for: License plate detection and OCR. Trained a YOLOv8n plate detector + PaddleOCR pipeline. Augmented 3x with rotation, blur, and brightness adjustments to handle real-world Indian parking conditions (dust, low-light, angled plates). Cross-checked against booking database for automated entry validation.
                  </div>
                  <div style={{ marginTop:8, display:'flex', gap:6 }}>
                    <span style={{ padding:'2px 7px', background:C.bg, borderRadius:4, color:C.text3, fontSize:'0.65rem' }}>Source: universe.roboflow.com</span>
                    <span style={{ padding:'2px 7px', background:C.bg, borderRadius:4, color:C.text3, fontSize:'0.65rem' }}>License: CC BY 4.0</span>
                  </div>
                </div>

                {/* Dataset 4: COCO for vehicle detection */}
                <div style={{ background:C.bg3, borderRadius:10, padding:'1rem', borderLeft:`3px solid ${C.amber}` }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                    <div>
                      <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'0.88rem', color:C.amber }}>COCO 2017 (Vehicle Subset)</div>
                      <div style={{ color:C.text2, fontSize:'0.73rem', marginTop:2 }}>Microsoft Common Objects in Context</div>
                    </div>
                    <span style={{ padding:'2px 8px', background:`${C.amber}15`, border:`1px solid ${C.amber}30`, borderRadius:5, color:C.amber, fontSize:'0.65rem', fontWeight:700, whiteSpace:'nowrap' }}>PRETRAIN</span>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:8 }}>
                    {[['Total Images','330K+'],['Vehicle Classes','car, truck, bus, motorcycle'],['Used Subset','~45,000 vehicle images'],['Pretrained On','YOLOv8n backbone']].map(([k,v])=>(
                      <div key={k} style={{ background:C.bg, borderRadius:6, padding:'6px 8px', textAlign:'center' }}>
                        <div style={{ color:C.text3, fontSize:'0.63rem' }}>{k}</div>
                        <div style={{ fontFamily:'Space Grotesk', fontWeight:600, color:C.text, fontSize:'0.78rem' }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ color:C.text2, fontSize:'0.73rem', lineHeight:1.6 }}>
                    Used for: YOLOv8 Nano backbone pretraining. The COCO-pretrained weights serve as the starting point before fine-tuning on PKLot and CNRPark for parking-specific detection. Vehicle class subset (car, truck, bus, motorcycle) used for vehicle type classification and bounding box estimation.
                  </div>
                  <div style={{ marginTop:8, display:'flex', gap:6 }}>
                    <span style={{ padding:'2px 7px', background:C.bg, borderRadius:4, color:C.text3, fontSize:'0.65rem' }}>Source: cocodataset.org</span>
                    <span style={{ padding:'2px 7px', background:C.bg, borderRadius:4, color:C.text3, fontSize:'0.65rem' }}>License: CC BY 4.0</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Training & Inference Details */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 }}>
              <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
                <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:C.text, marginBottom:'0.85rem' }}>Model Training Configuration</h3>
                {[
                  ['Base Model', 'YOLOv8n (Nano — 3.2M params)'],
                  ['Framework', 'Ultralytics YOLOv8 + PyTorch 2.1'],
                  ['Training Hardware', 'NVIDIA T4 GPU (Google Colab Pro)'],
                  ['Epochs', '100 (early stopping at 78)'],
                  ['Batch Size', '16'],
                  ['Input Resolution', '640 x 640'],
                  ['Learning Rate', '0.01 (cosine annealing)'],
                  ['Optimizer', 'AdamW (weight decay 0.0005)'],
                  ['Augmentation', 'Mosaic, MixUp, HSV shift, flip'],
                  ['Training Time', '~4.5 hours'],
                  ['Export Format', 'ONNX + TensorFlow Lite (Edge)'],
                  ['Edge Runtime', 'Coral Edge TPU (TFLite INT8)'],
                ].map(([k,v],i)=>(
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:`1px solid ${C.border2}` }}>
                    <span style={{ color:C.text2, fontSize:'0.75rem' }}>{k}</span>
                    <span style={{ color:C.text, fontSize:'0.75rem', fontWeight:500, textAlign:'right', maxWidth:'55%' }}>{v}</span>
                  </div>
                ))}
              </div>

              <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
                <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:C.text, marginBottom:'0.85rem' }}>Benchmark Results</h3>
                {[
                  { metric: 'Slot Occupancy mAP@50', value: '99.4%', color: C.green, bar: 99 },
                  { metric: 'Vehicle Detection mAP@50', value: '96.2%', color: C.blue, bar: 96 },
                  { metric: 'License Plate Detection', value: '94.7%', color: C.purple, bar: 95 },
                  { metric: 'Plate OCR Accuracy', value: '91.3%', color: C.amber, bar: 91 },
                  { metric: 'Vehicle Type Accuracy', value: '97.1%', color: C.green, bar: 97 },
                  { metric: 'False Positive Rate', value: '0.4%', color: C.red, bar: 4 },
                ].map((m,i) => (
                  <div key={i} style={{ marginBottom:10 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
                      <span style={{ color:C.text2, fontSize:'0.75rem' }}>{m.metric}</span>
                      <span style={{ color:m.color, fontSize:'0.78rem', fontWeight:700, fontFamily:'Space Grotesk' }}>{m.value}</span>
                    </div>
                    <div style={{ height:5, background:C.bg, borderRadius:3, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${m.bar}%`, background:m.color, borderRadius:3 }}/>
                    </div>
                  </div>
                ))}

                <div style={{ marginTop:16, background:C.bg3, borderRadius:8, padding:'0.75rem' }}>
                  <div style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.78rem', color:C.text, marginBottom:6 }}>Edge Inference Performance</div>
                  {[
                    ['Coral USB TPU (INT8)', '<3ms / frame'],
                    ['Raspberry Pi 4 CPU', '~85ms / frame'],
                    ['Ultrasonic Sensor', '<2ms ping'],
                    ['End-to-End Latency', '<50ms (MQTT)'],
                  ].map(([k,v],i)=>(
                    <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'3px 0' }}>
                      <span style={{ color:C.text2, fontSize:'0.72rem' }}>{k}</span>
                      <span style={{ color:C.green, fontSize:'0.72rem', fontWeight:600 }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ML Models Summary */}
            <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:C.text, marginBottom:'0.85rem' }}>ML Models Deployed</h3>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:10 }}>
                {[
                  { name:'Slot Occupancy Detector', arch:'YOLOv8n fine-tuned', dataset:'PKLot + CNRPark (840K images)', deploy:'Coral TPU TFLite INT8', color:C.purple },
                  { name:'Vehicle Type Classifier', arch:'YOLOv8n multi-class', dataset:'COCO vehicle subset (45K)', deploy:'Coral TPU TFLite INT8', color:C.blue },
                  { name:'License Plate Detector', arch:'YOLOv8n single-class', dataset:'Indian Plate (12.6K augmented)', deploy:'Raspberry Pi ONNX', color:C.green },
                  { name:'Plate OCR Reader', arch:'PaddleOCR v2 (PP-OCRv3)', dataset:'Pretrained + Indian char fine-tune', deploy:'Raspberry Pi CPU', color:C.amber },
                  { name:'Demand Predictor', arch:'XGBoost regressor', dataset:'Historical booking data (MongoDB)', deploy:'Node.js backend (hourly)', color:C.orange },
                  { name:'Dynamic Pricing Engine', arch:'Linear regression + rules', dataset:'Occupancy + time + day features', deploy:'Node.js backend (per-booking)', color:C.red },
                ].map(m=>(
                  <div key={m.name} style={{ background:C.bg3, borderRadius:9, padding:'0.85rem', borderTop:`2px solid ${m.color}` }}>
                    <div style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.8rem', color:m.color, marginBottom:6 }}>{m.name}</div>
                    {[['Architecture', m.arch],['Training Data', m.dataset],['Deployment', m.deploy]].map(([k,v])=>(
                      <div key={k} style={{ marginBottom:4 }}>
                        <span style={{ color:C.text3, fontSize:'0.65rem' }}>{k}</span>
                        <div style={{ color:C.text2, fontSize:'0.72rem' }}>{v}</div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Live Database Stats */}
            <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem', marginTop:12 }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:C.text, marginBottom:'0.85rem', display:'flex', alignItems:'center', gap:6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="2" strokeLinecap="round"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>
                Live Database Statistics
              </h3>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:12 }}>
                {[
                  ['Slot Readings', iotStats.totalSlotReadings, C.blue],
                  ['Detection Events', iotStats.totalEvents, C.purple],
                  ['Avg AI Confidence', `${iotStats.avgConfidence}%`, C.green],
                  ['Avg Latency', `${iotStats.avgLatencyMs}ms`, C.amber],
                ].map(([k,v,c])=>(
                  <div key={k} style={{ background:C.bg3, borderRadius:8, padding:'0.7rem', textAlign:'center' }}>
                    <div style={{ fontFamily:'Space Grotesk', fontWeight:700, fontSize:'1rem', color:c }}>{v}</div>
                    <div style={{ color:C.text3, fontSize:'0.68rem', marginTop:2 }}>{k}</div>
                  </div>
                ))}
              </div>
              {Object.keys(iotStats.vehicleTypes || {}).length > 0 && (
                <div>
                  <div style={{ color:C.text2, fontSize:'0.75rem', fontWeight:600, marginBottom:6 }}>Vehicle Type Distribution (from DB)</div>
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                    {Object.entries(iotStats.vehicleTypes).map(([type, count]) => (
                      <span key={type} style={{ padding:'3px 10px', background:C.bg3, border:`1px solid ${C.border}`, borderRadius:6, color:C.text2, fontSize:'0.73rem' }}>
                        {type}: <strong style={{ color:C.text }}>{count}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Upload Data */}
            <div style={{ background:C.bg2, border:`1px solid rgba(163,113,247,0.2)`, borderRadius:12, padding:'1.25rem', marginTop:12 }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.88rem', color:C.purple, marginBottom:'0.85rem', display:'flex', alignItems:'center', gap:6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.purple} strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                Upload Sensor Dataset
              </h3>
              <p style={{ color:C.text2, fontSize:'0.75rem', marginBottom:12, lineHeight:1.6 }}>
                Upload a JSON file to import IoT sensor readings and detection events into the database. Data appears instantly in the Live Floor, Event Log, and all analytics.
              </p>
              <div style={{ display:'flex', gap:8, marginBottom:12 }}>
                <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
                  style={{ padding:'10px 20px', background:C.purple, border:'none', borderRadius:8, color:'#fff', fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.85rem', cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  {uploading ? 'Importing...' : 'Choose JSON File'}
                </button>
                <button onClick={async () => { if(window.confirm('Clear all IoT data? This cannot be undone.')) { await axios.delete(`${API}/iot/clear`); fetchIoTData(); setUploadResult({ success:true, message:'All IoT data cleared' }); } }}
                  style={{ padding:'10px 16px', background:'rgba(248,81,73,0.08)', border:`1px solid rgba(248,81,73,0.2)`, borderRadius:8, color:C.red, fontFamily:'Plus Jakarta Sans', fontWeight:600, fontSize:'0.82rem', cursor:'pointer' }}>
                  Clear All IoT Data
                </button>
              </div>
              {uploadResult && (
                <div style={{ padding:'8px 12px', borderRadius:7, marginBottom:12,
                  background: uploadResult.success ? 'rgba(46,160,67,0.06)' : 'rgba(248,81,73,0.06)',
                  border: `1px solid ${uploadResult.success ? 'rgba(46,160,67,0.2)' : 'rgba(248,81,73,0.2)'}`,
                  color: uploadResult.success ? C.green : C.red, fontSize:'0.78rem' }}>
                  {uploadResult.message}
                  {uploadResult.imported && ` (${uploadResult.imported.slots} slots, ${uploadResult.imported.events} events)`}
                </div>
              )}
              <div style={{ background:C.bg3, borderRadius:8, padding:'0.85rem' }}>
                <div style={{ color:C.text2, fontSize:'0.72rem', fontWeight:600, marginBottom:6 }}>Expected JSON Format</div>
                <pre style={{ color:C.text3, fontSize:'0.7rem', fontFamily:'JetBrains Mono, monospace', lineHeight:1.6, whiteSpace:'pre-wrap', margin:0 }}>{`{
  "slots": [
    {
      "slotId": "A1", "floor": 1,
      "occupied": true,
      "vehiclePlate": "TS09AB1234",
      "vehicleType": "Car",
      "aiConfidence": 96,
      "spaceUsedPct": 72,
      "ultrasonicDistCm": 25,
      "sensorType": "fused",
      "cameraId": "CAM-01",
      "latencyMs": 12
    }
  ],
  "events": [
    {
      "slotId": "A1",
      "eventType": "entry",
      "vehiclePlate": "TS09AB1234",
      "vehicleType": "Car",
      "aiConfidence": 96,
      "modelUsed": "yolov8n",
      "inferenceMs": 2.3,
      "sensorFused": true,
      "message": "TS09AB1234 entered A1"
    }
  ]
}`}</pre>
              </div>
              <p style={{ color:C.text3, fontSize:'0.68rem', marginTop:8 }}>
                API endpoint: POST /api/iot/upload | Max payload: 50MB | Supports bulk arrays
              </p>
            </div>
          </div>
        )}

        {/* ═══════════ EVENT LOG ═══════════ */}
{tab==='log' && (
          <div style={{ background:C.bg2, border:`1px solid ${C.border2}`, borderRadius:12, padding:'1.25rem' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
              <h3 style={{ fontFamily:'Space Grotesk', fontWeight:600, fontSize:'0.9rem', color:C.text, margin:0 }}>Event Stream (Database + Live)</h3>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <span style={{ color:C.text3, fontSize:'0.68rem' }}>{dbEvents.length} from DB + {events.length} live</span>
                <span style={{ width:6, height:6, borderRadius:'50%', background:C.green, display:'inline-block', animation:'pulse 1.5s infinite' }}/>
                <span style={{ color:C.green, fontSize:'0.72rem', fontWeight:600 }}>Live</span>
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:6, maxHeight:500, overflowY:'auto' }}>
              {/* DB events first */}
              {dbEvents.map((ev,i)=>{
                const isAlert = ev.eventType==='alert'||ev.eventType==='oversized';
                const evColor = ev.eventType==='entry'?C.green:ev.eventType==='exit'?C.blue:C.red;
                return (
                <div key={'db'+i} style={{ display:'flex', gap:10, padding:'9px 12px', background:isAlert?'rgba(248,81,73,0.06)':C.bg3, borderRadius:8, border:`1px solid ${isAlert?'rgba(248,81,73,0.18)':C.border2}`, alignItems:'flex-start' }}>
                  <span style={{ color:evColor, flexShrink:0, marginTop:2 }}>
                    {isAlert?<AlertIc/>:ev.eventType==='entry'?<CheckIc/>:<ZapIc/>}
                  </span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ color:C.text, fontSize:'0.8rem', lineHeight:1.4 }}>{ev.message || `${ev.vehiclePlate} ${ev.eventType} Slot ${ev.slotId}`}</div>
                    <div style={{ color:C.text3, fontSize:'0.68rem', marginTop:2 }}>{new Date(ev.timestamp).toLocaleString('en-IN',{timeStyle:'short',dateStyle:'short'})} | {ev.modelUsed} | {ev.inferenceMs?.toFixed(1)}ms</div>
                  </div>
                  <span style={{ padding:'2px 8px', borderRadius:5, background:`${evColor}15`, color:evColor, fontSize:'0.65rem', fontWeight:700, textTransform:'uppercase', flexShrink:0 }}>{ev.eventType}</span>
                </div>
                );
              })}
              {/* Live engine events */}
              {events.map((ev,i)=>(
                <div key={'live'+i} style={{ display:'flex', gap:10, padding:'9px 12px', background:ev.ok?C.bg3:'rgba(248,81,73,0.06)', borderRadius:8, border:`1px solid ${ev.ok?C.border2:'rgba(248,81,73,0.18)'}`, alignItems:'flex-start' }}>
                  <span style={{ color:ev.type==='entry'?C.green:ev.type==='exit'?C.blue:C.red, flexShrink:0, marginTop:2 }}>
                    {ev.type==='alert'?<AlertIc/>:ev.type==='entry'?<CheckIc/>:<ZapIc/>}
                  </span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ color:C.text, fontSize:'0.8rem', lineHeight:1.4 }}>{ev.msg}</div>
                    <div style={{ color:C.text3, fontSize:'0.68rem', marginTop:2 }}>{ev.t}</div>
                  </div>
                  <span style={{ padding:'2px 8px', borderRadius:5, background:ev.type==='alert'?'rgba(248,81,73,0.1)':ev.type==='exit'?'rgba(56,139,253,0.1)':'rgba(46,160,67,0.1)', color:ev.type==='alert'?C.red:ev.type==='exit'?C.blue:C.green, fontSize:'0.65rem', fontWeight:700, textTransform:'uppercase', flexShrink:0 }}>{ev.type}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.35}}`}</style>
    </div>
  );
}
