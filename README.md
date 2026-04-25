# 🅿️ ParkEase — Smart Urban Parking Platform

> **Team KR0467 · VNRVJIET Hackathon · Logistics & Urban Mobility**

India's most intelligent parking platform — AI-powered discovery, IoT-automated gates, and the country's first apartment idle-parking marketplace.

---

## 🚀 Quick Start (One Command)

```bash
# 1. Clone or extract the project
unzip parkease_v8.zip && cd parkease

# 2. Launch everything (MongoDB + Backend + Frontend)
docker compose up --build -d

# 3. Open in browser
# Frontend: http://localhost:3000
# Backend:  http://localhost:5001/api/health
```

**That's it!** The platform auto-seeds 10 parking spots across 4 Indian cities and 3 demo accounts.

---

## 🔐 Demo Accounts

| Role  | Email              | Password | Features                                  |
|-------|--------------------|----------|-------------------------------------------|
| User  | user@demo.com      | demo123  | Search, Book, Pay, Wallet, QR, Directions |
| Owner | owner@demo.com     | demo123  | List spots, Manage bookings, Extensions   |
| Admin | admin@demo.com     | demo123  | All bookings, Analytics, Spot management  |

---

## 🏗️ Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Backend    │────▶│   MongoDB    │
│  React 18    │     │  Express.js  │     │   Mongo 7    │
│  Port 3000   │     │  Port 5001   │     │  Port 27017  │
└──────────────┘     └──────┬───────┘     └──────────────┘
                           │
                    ┌──────┴───────┐
                    │  Ola Maps    │
                    │  Razorpay    │
                    │  Google OAuth│
                    └──────────────┘
```

**Docker Compose** runs 3 containers. Zero manual dependency installation.

---

## ✨ Key Features

### 1. 🎯 Destination-First Search
Unlike every parking app, ParkEase sorts results by **parking→destination walking distance**, not user→parking. If you're going to Hitech City, we show parking closest to your office.

### 2. 🏠 Apartment Idle Parking (India-First Innovation)
Residents monetise unused parking bays while at work. The platform creates a marketplace for India's 100M+ empty apartment parking slots.

### 3. 🤖 IoT + AI Intelligence Centre (`/iot` route)
- **Live Floor View**: Real-time slot grid updating every 1.2s with vehicle silhouettes
- **AI CCTV Feed**: Canvas-rendered YOLOv8 detection with bounding boxes at 28fps
- **Gate Scanner**: QR scan simulation — entry grants slot, exit triggers billing
- **Demand Heatmap**: Canvas heatmap (Mon–Sun × 6am–8pm) with ML predictions
- **AI Pipeline**: 8-stage processing visualization
- **Event Log**: Live-streaming entry/exit/alert events

### 4. 📊 ML Dynamic Pricing
Demand heatmap predicts occupancy; prices auto-adjust ₹20–₹60/hr based on time, day, and historical patterns.

### 5. 🔒 Complete QR Automation
Book → Pay → QR Entry → Auto-Exit Billing → Review Prompt. Zero manual steps.

### 6. ⏱️ 1-Hour Buffer System
Owner lists 10am–10pm? Users book 11am–9pm. Prevents overstay conflicts.

### 7. 📈 Admin Analytics Dashboard
SVG charts, donut graphs, sparklines, revenue trends, occupancy metrics, and environmental impact tracking — all rendered client-side with zero dependencies.

### 8. 🌱 Carbon Footprint Tracker
Calculates CO₂ saved by reducing average parking search time from 15 to 3 minutes.

### 9. 🗺️ Multi-Modal Directions
3-step flow: Your Location → Parking → Destination with Car/Bike/Auto/Walk modes and Google Maps integration.

### 10. 💰 Wallet + Razorpay Payments
₹200 minimum balance system. Supports UPI, cards, and wallets via Razorpay (demo mode works without keys).

---

## 🔧 Configuration (Optional)

Edit `.env` to add real API keys. Everything works in demo mode without them.

```env
# Ola Maps (already provided)
OLA_MAPS_KEY=Q3UReGkvUKfTAy5cTyce4KPyjHL3e04f5X34TPEu

# Razorpay (optional — demo payment works without keys)
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx

# Google OAuth (optional — demo Google login works without)
REACT_APP_GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
```

---

## 📁 Project Structure

```
parkease/
├── docker-compose.yml        # One-command deployment
├── .env                      # API keys (pre-configured)
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LandingPage.js      # NEW: Animated hero splash
│   │   │   ├── HomePage.js          # Destination-first search
│   │   │   ├── ParkingDetailPage.js # Detail + 3D floor view
│   │   │   ├── BookingPage.js       # Slot booking with valet
│   │   │   ├── PaymentPage.js       # Razorpay integration
│   │   │   ├── UserDashboard.js     # Bookings + QR + Wallet
│   │   │   ├── OwnerDashboard.js    # Spot management
│   │   │   ├── AdminDashboard.js    # Operations centre
│   │   │   ├── AnalyticsPage.js     # NEW: SVG charts & KPIs
│   │   │   ├── IoTDashboard.js      # AI + IoT live demo
│   │   │   ├── DirectionsPage.js    # Multi-modal directions
│   │   │   ├── ListParkingPage.js   # Add/edit parking spots
│   │   │   └── LoginPage.js         # Email/OTP/Google auth
│   │   ├── components/
│   │   │   ├── Navbar.js            # Enhanced navigation
│   │   │   ├── AddressSearch.js     # Ola Maps autocomplete
│   │   │   ├── ParkingCard.js       # Spot result card
│   │   │   └── StarRating.js        # Rating component
│   │   ├── context/AuthContext.js   # JWT auth state
│   │   ├── hooks/                   # Ola Maps & geolocation
│   │   └── utils/                   # Theme & styles
│   └── Dockerfile
├── backend/
│   ├── server.js                    # Express + MongoDB + seeding
│   ├── routes/
│   │   ├── auth.js                  # Login/Register/OAuth/OTP
│   │   ├── parking.js               # CRUD + Haversine distance
│   │   ├── bookings.js              # Book/Extend/Cancel/QR
│   │   ├── payments.js              # Razorpay + Wallet
│   │   ├── admin.js                 # Admin operations
│   │   ├── maps.js                  # Ola Maps proxy
│   │   └── users.js                 # User profile
│   ├── models/                      # Mongoose schemas
│   ├── middleware/auth.js           # JWT verification
│   └── Dockerfile
└── start.sh                         # Alternative start script
```

---

## 🎮 Demo Walkthrough (For Judges)

1. **Landing Page** (`/`) — Animated hero with feature showcase, tech stack, architecture
2. **Login** (`/login`) — Use `user@demo.com` / `demo123`
3. **Search** (`/home`) — Type "Hitech City" → see parking sorted by destination proximity
4. **Detail Page** — Click any spot → 3D floor view, security score, reviews
5. **Booking** — Select time, vehicle, optional valet → see ₹10 platform fee
6. **Payment** — Demo payment → Entry/Exit QR codes generated
7. **IoT Dashboard** (`/iot`) — Live floor view, CCTV AI feed, demand heatmap, gate scanner
8. **Owner Hub** — Login as `owner@demo.com` → manage spots, review extensions
9. **Admin** — Login as `admin@demo.com` → analytics, all bookings, spot management
10. **Directions** — Multi-modal routing with Google Maps integration

---

## 🏆 What Makes It Win

| Innovation                      | Why It Matters                                    |
|--------------------------------|---------------------------------------------------|
| Apartment idle parking          | India-specific, untapped ₹50K Cr market          |
| Destination-first search        | No other app does this                            |
| IoT + AI gate automation        | YOLOv8 + Plate OCR + Sensor Fusion               |
| ML dynamic pricing              | Heatmap-driven, fully automatic                   |
| Carbon footprint tracking       | ESG-aligned, shows environmental impact           |
| One-command Docker deployment   | Runs on any machine in 60 seconds                 |
| Full zero-manual automation     | Book → QR → Auto-bill → Auto-review               |

---

## 🛠️ Tech Stack

**Frontend**: React 18, React Router 6, Axios, QRCode.react, Lucide Icons, React Hot Toast  
**Backend**: Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Razorpay SDK  
**Infrastructure**: Docker Compose (3 containers), nginx-ready  
**Maps**: Ola Maps API (autocomplete, geocode, directions, distance matrix)  
**Payments**: Razorpay (UPI, cards, wallets) + ₹10 platform fee  
**Auth**: JWT + bcrypt + Google OAuth (GSI) + OTP (demo: 123456)  
**IoT (Production)**: Raspberry Pi 4B, Coral USB TPU, YOLOv8, HC-SR04, MQTT  

---

**Built with ❤️ for VNRVJIET Hackathon**
