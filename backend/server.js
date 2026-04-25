const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '50mb' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/parking', require('./routes/parking'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/users', require('./routes/users'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/maps', require('./routes/maps'));
app.use('/api/iot', require('./routes/iot'));
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date(), olaKey: !!process.env.OLA_MAPS_KEY }));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://parkease:parkease123@mongodb:27017/parkease?authSource=admin')
  .then(() => { console.log('MongoDB connected'); seedData(); })
  .catch(e => console.error('MongoDB:', e));

async function seedData() {
  const ParkingSpot = require('./models/ParkingSpot');
  const User = require('./models/User');
  const IoTRecord = require('./models/IoTRecord');
  const DetectionLog = require('./models/DetectionLog');
  const Booking = require('./models/Booking');
  const bcrypt = require('bcryptjs');

  if (await ParkingSpot.countDocuments() > 0) {
    // Still seed IoT data if missing
    if (await IoTRecord.countDocuments() === 0) await seedIoTData(IoTRecord, DetectionLog, Booking);
    return;
  }
  console.log('Seeding...');
  const hp = await bcrypt.hash('demo123', 10);
  const users = await User.insertMany([
    { name:'Priya Patel', email:'user@demo.com', phone:'9876543210', password:hp, role:'user', wallet:500 },
    { name:'Rahul Owner', email:'owner@demo.com', phone:'9876543211', password:hp, role:'owner', wallet:200 },
    { name:'Admin User', email:'admin@demo.com', phone:'9876543212', password:hp, role:'admin', wallet:1000 },
  ]).catch(()=>[]);

  const spots = await ParkingSpot.insertMany([
    { name:'Uppal Stadium Parking A', type:'commercial', address:'Rajiv Gandhi Int. Cricket Stadium, Uppal, Hyderabad', location:{ type:'Point', coordinates:[78.5600,17.4062] }, totalSlots:120, availableSlots:45, pricePerHour:40, weekdayPrice:40, weekendPrice:60, features:['CCTV','Security Guard','Covered','24/7 Access','EV Charging'], rating:4.5, reviewCount:128, images:['https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=600'], hasValet:true, has3DView:true, floorPlan:{ floors:2, spotsPerRow:10, rows:6 }, weekdayHours:{ open:'06:00', close:'23:00' }, weekendHours:{ open:'05:00', close:'23:59' }, isActive:true, ownerName:'GHMC Parking', reviews:[{ user:'Amit K', rating:5, comment:'Excellent security, well organised during events!' },{ user:'Neha S', rating:4, comment:'Clean and well lit.' }] },
    { name:'Uppal Metro Station Parking', type:'public', address:'Uppal Metro Station, Hyderabad', location:{ type:'Point', coordinates:[78.5580,17.4045] }, totalSlots:80, availableSlots:12, pricePerHour:20, weekdayPrice:20, weekendPrice:30, features:['CCTV','Open Air','24/7 Access','Well-lit'], rating:3.8, reviewCount:64, hasValet:false, has3DView:false, floorPlan:{ floors:1, spotsPerRow:8, rows:10 }, weekdayHours:{ open:'05:30', close:'23:30' }, weekendHours:{ open:'06:00', close:'23:00' }, isActive:true, ownerName:'HMRL' },
    { name:'Ramaiah Colony Idle Parking', type:'residential', address:'Ramaiah Colony, Uppal, Hyderabad', location:{ type:'Point', coordinates:[78.5620,17.4080] }, totalSlots:8, availableSlots:5, pricePerHour:15, weekdayPrice:15, weekendPrice:20, features:['Covered','CCTV','Gated Community','EV Charging'], rating:4.7, reviewCount:23, hasValet:false, has3DView:true, floorPlan:{ floors:1, spotsPerRow:4, rows:2 }, weekdayHours:{ open:'07:00', close:'22:00' }, weekendHours:{ open:'06:00', close:'23:00' }, isActive:true, ownerName:'Ramaiah Apts Society' },
    { name:'VNRVJIET Campus Parking', type:'commercial', address:'VNRVJIET College, Bachupally, Hyderabad', location:{ type:'Point', coordinates:[78.3772,17.5400] }, totalSlots:200, availableSlots:78, pricePerHour:10, weekdayPrice:10, weekendPrice:15, features:['CCTV','Security Guard','Covered','EV Charging','Bike Parking'], rating:4.2, reviewCount:89, hasValet:false, has3DView:true, floorPlan:{ floors:1, spotsPerRow:20, rows:10 }, weekdayHours:{ open:'07:00', close:'20:00' }, weekendHours:{ open:'08:00', close:'18:00' }, isActive:true, ownerName:'VNRVJIET Admin' },
    { name:'Hitech City Cyber Towers Parking', type:'commercial', address:'Cyber Towers, Hitech City, Hyderabad', location:{ type:'Point', coordinates:[78.3800,17.4500] }, totalSlots:300, availableSlots:120, pricePerHour:50, weekdayPrice:50, weekendPrice:70, features:['CCTV','Security Guard','Covered','Multi-level','Elevator','EV Charging'], rating:4.4, reviewCount:231, hasValet:true, has3DView:true, floorPlan:{ floors:4, spotsPerRow:12, rows:6 }, weekdayHours:{ open:'06:00', close:'22:00' }, weekendHours:{ open:'08:00', close:'22:00' }, isActive:true, ownerName:'Cyber Towers Management' },
    { name:'Kondapur Green Valley Apartments', type:'residential', address:'Green Valley Apts, Kondapur, Hyderabad', location:{ type:'Point', coordinates:[78.3600,17.4600] }, totalSlots:12, availableSlots:7, pricePerHour:12, weekdayPrice:12, weekendPrice:18, features:['Covered','Gated Community','CCTV'], rating:4.6, reviewCount:41, hasValet:false, has3DView:false, floorPlan:{ floors:1, spotsPerRow:6, rows:2 }, weekdayHours:{ open:'08:00', close:'21:00' }, weekendHours:{ open:'07:00', close:'22:00' }, isActive:true, ownerName:'Green Valley RWA' },
    { name:'Banjara Hills Road 12 Parking', type:'public', address:'Road No.12, Banjara Hills, Hyderabad', location:{ type:'Point', coordinates:[78.4400,17.4200] }, totalSlots:50, availableSlots:18, pricePerHour:25, weekdayPrice:25, weekendPrice:35, features:['CCTV','Well-lit','Open Air'], rating:3.9, reviewCount:55, hasValet:false, has3DView:false, floorPlan:{ floors:1, spotsPerRow:10, rows:5 }, weekdayHours:{ open:'07:00', close:'23:00' }, weekendHours:{ open:'07:00', close:'23:59' }, isActive:true, ownerName:'GHMC' },
    { name:'Andheri East Parking Plaza', type:'commercial', address:'MIDC, Andheri East, Mumbai', location:{ type:'Point', coordinates:[72.8526,19.1176] }, totalSlots:200, availableSlots:65, pricePerHour:60, weekdayPrice:60, weekendPrice:80, features:['CCTV','Security Guard','Multi-level','Elevator','24/7 Access'], rating:4.3, reviewCount:187, hasValet:true, has3DView:true, floorPlan:{ floors:5, spotsPerRow:10, rows:4 }, weekdayHours:{ open:'00:00', close:'23:59' }, weekendHours:{ open:'00:00', close:'23:59' }, isActive:true, ownerName:'Andheri Parking Corp' },
    { name:'Connaught Place Underground', type:'public', address:'Connaught Place, New Delhi', location:{ type:'Point', coordinates:[77.2167,28.6315] }, totalSlots:400, availableSlots:95, pricePerHour:30, weekdayPrice:30, weekendPrice:40, features:['CCTV','Security Guard','Covered','24/7 Access'], rating:4.1, reviewCount:341, hasValet:false, has3DView:true, floorPlan:{ floors:2, spotsPerRow:20, rows:10 }, weekdayHours:{ open:'06:00', close:'22:00' }, weekendHours:{ open:'06:00', close:'22:00' }, isActive:true, ownerName:'NDMC' },
    { name:'Indiranagar Apartment Parking', type:'residential', address:'100 Feet Road, Indiranagar, Bangalore', location:{ type:'Point', coordinates:[77.6408,12.9784] }, totalSlots:10, availableSlots:4, pricePerHour:20, weekdayPrice:20, weekendPrice:28, features:['Covered','Gated Community','CCTV','EV Charging'], rating:4.8, reviewCount:29, hasValet:false, has3DView:true, floorPlan:{ floors:1, spotsPerRow:5, rows:2 }, weekdayHours:{ open:'07:00', close:'22:00' }, weekendHours:{ open:'06:00', close:'23:00' }, isActive:true, ownerName:'Indiranagar Heights RWA' },
  ]);
  console.log('Seeded 10 parking spots');

  // Seed bookings for demo data
  const demoUser = users.find(u => u.email === 'user@demo.com');
  if (demoUser && spots.length > 0) {
    const { v4: uuidv4 } = require('uuid');
    const now = new Date();
    const bookings = [];
    for (let i = 0; i < 15; i++) {
      const spot = spots[i % spots.length];
      const startOffset = -(i * 3 + 2) * 3600000; // staggered past bookings
      const dur = (1 + Math.floor(Math.random() * 4)) * 3600000;
      const startTime = new Date(now.getTime() + startOffset);
      const endTime = new Date(startTime.getTime() + dur);
      const statuses = ['completed','completed','completed','confirmed','active','cancelled'];
      const status = statuses[i % statuses.length];
      const bkId = 'BK' + uuidv4().slice(0,8).toUpperCase();
      bookings.push({
        bookingId: bkId, user: demoUser._id, parkingSpot: spot._id,
        vehiclePlate: `TS${10+i}AB${1000+i}`, vehicleType: ['car','bike','suv'][i%3],
        startTime, endTime, duration: dur/3600000,
        amount: Math.ceil(dur/3600000 * spot.pricePerHour) + 10,
        parkingFee: Math.ceil(dur/3600000 * spot.pricePerHour),
        platformFee: 10, status,
        paymentStatus: status === 'cancelled' ? 'refunded' : 'paid',
        slotNumber: i+1, floorNumber: 1,
        entryQR: `PARKEASE-ENTRY-${bkId}`, exitQR: `PARKEASE-EXIT-${bkId}`,
        valetRequested: i % 5 === 0,
      });
    }
    await Booking.insertMany(bookings).catch(()=>{});
    console.log('Seeded 15 demo bookings');
  }

  await seedIoTData(IoTRecord, DetectionLog, spots);
}

async function seedIoTData(IoTRecord, DetectionLog, spotsOrBooking) {
  const spots = Array.isArray(spotsOrBooking) ? spotsOrBooking : [];
  const STATES = ['TS','AP','KA','MH','DL','RJ','GJ','TN'];
  const VTYPES = ['Car','SUV','Bike','Sedan','Truck'];
  const randPlate = () => `${STATES[Math.floor(Math.random()*8)]}${Math.floor(10+Math.random()*89)}${String.fromCharCode(65+Math.floor(Math.random()*26))}${String.fromCharCode(65+Math.random()*26)}${Math.floor(1000+Math.random()*9000)}`;

  // Generate 18 slots (A1-A6, B1-B6, C1-C6) × 24 hours of readings
  const slotRecords = [];
  const detectionEvents = [];
  const rows = ['A','B','C'];
  const spotName = spots[0]?.name || 'Uppal Stadium Parking A';
  const spotId = spots[0]?._id || null;
  const now = Date.now();

  for (let h = 0; h < 24; h++) {
    const ts = new Date(now - (24 - h) * 3600000);
    for (const row of rows) {
      for (let num = 1; num <= 6; num++) {
        const slotId = `${row}${num}`;
        // Occupancy pattern: higher during 8am-7pm (hours 8-19)
        const isPeak = h >= 8 && h <= 19;
        const occupancyChance = isPeak ? 0.7 : 0.25;
        const occupied = Math.random() < occupancyChance;

        const vtype = VTYPES[Math.floor(Math.random() * 5)];
        const conf = occupied ? Math.floor(78 + Math.random() * 22) : 0;
        const plate = occupied ? randPlate() : null;
        const spaceUsed = !occupied ? 0 : vtype === 'Bike' ? Math.floor(30+Math.random()*15) : vtype === 'Truck' ? Math.floor(85+Math.random()*14) : Math.floor(60+Math.random()*28);

        slotRecords.push({
          spotId, spotName, slotId, floor: row === 'C' ? 2 : 1,
          occupied, sensorType: 'fused',
          ultrasonicDistCm: occupied ? Math.floor(5+Math.random()*40) : Math.floor(180+Math.random()*70),
          vehiclePlate: plate, vehicleType: occupied ? vtype : 'Unknown',
          aiConfidence: conf, spaceUsedPct: spaceUsed,
          bbox: occupied ? { x: 0.1+Math.random()*0.2, y: 0.15+Math.random()*0.15, w: 0.3+Math.random()*0.3, h: 0.25+Math.random()*0.25 } : undefined,
          cameraId: row === 'C' ? 'CAM-02' : 'CAM-01',
          mqttTopic: `parkease/${spotName.replace(/\s/g,'_').toLowerCase()}/slot/${slotId}`,
          latencyMs: Math.floor(8+Math.random()*35),
          timestamp: ts,
        });

        // Generate entry/exit events randomly
        if (occupied && Math.random() > 0.6) {
          detectionEvents.push({
            spotId, spotName, slotId,
            eventType: 'entry',
            vehiclePlate: plate, vehicleType: vtype,
            aiConfidence: conf, spaceUsedPct: spaceUsed,
            modelUsed: 'yolov8n', inferenceMs: Math.floor(1.5+Math.random()*2.5),
            sensorFused: true,
            message: `${plate} entered Slot ${slotId} | AI: ${vtype} (${conf}%) | Space: ${spaceUsed}%`,
            timestamp: ts,
          });
        }
        if (!occupied && Math.random() > 0.7) {
          const exitPlate = randPlate();
          const dur = Math.floor(15 + Math.random() * 180);
          const fee = Math.ceil(dur / 60 * 40);
          detectionEvents.push({
            spotId, spotName, slotId,
            eventType: 'exit',
            vehiclePlate: exitPlate, vehicleType: VTYPES[Math.floor(Math.random()*5)],
            aiConfidence: Math.floor(88+Math.random()*12),
            modelUsed: 'yolov8n', inferenceMs: Math.floor(1.5+Math.random()*2.5),
            sensorFused: true, durationMin: dur, amountCharged: fee,
            message: `${exitPlate} exited Slot ${slotId} | ${dur}min | ₹${fee} auto-charged`,
            timestamp: ts,
          });
        }
      }
    }
  }

  // Also add some alert events
  for (let i = 0; i < 8; i++) {
    const ts = new Date(now - Math.floor(Math.random() * 86400000));
    detectionEvents.push({
      spotId, spotName, slotId: `${rows[Math.floor(Math.random()*3)]}${Math.floor(Math.random()*6)+1}`,
      eventType: Math.random() > 0.5 ? 'alert' : 'oversized',
      vehiclePlate: randPlate(), vehicleType: 'Truck',
      aiConfidence: Math.floor(65 + Math.random()*15),
      modelUsed: 'yolov8n', inferenceMs: Math.floor(2+Math.random()*3),
      sensorFused: false, resolved: Math.random() > 0.3,
      message: Math.random() > 0.5
        ? `Low confidence detection (${Math.floor(65+Math.random()*10)}%) — manual verification recommended`
        : `Oversized vehicle detected — exceeds slot dimensions`,
      timestamp: ts,
    });
  }

  await IoTRecord.insertMany(slotRecords).catch(e => console.error('IoT seed err:', e.message));
  await DetectionLog.insertMany(detectionEvents).catch(e => console.error('Detection seed err:', e.message));
  console.log(`Seeded ${slotRecords.length} IoT slot readings + ${detectionEvents.length} detection events`);
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`ParkEase on :${PORT}`));
