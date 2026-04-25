// ParkEase Design System — No emojis, all SVG-based
export const C = {
  bg: '#0D1117', bg2: '#161B22', bg3: '#1C2333', bg4: '#21262D',
  border: '#30363D', border2: '#21262D',
  text: '#E6EDF3', text2: '#8B949E', text3: '#484F58',
  green: '#2EA043', green2: '#3FB950',
  blue: '#388BFD', red: '#F85149', amber: '#D29922',
  purple: '#A371F7', orange: '#F0883E', cyan: '#56D4DD',
};

export const ANIM_CSS = `
@keyframes fadeInUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
@keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
@keyframes slideIn { from { transform:translateX(-8px); opacity:0; } to { transform:translateX(0); opacity:1; } }
@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
@keyframes spin { to { transform:rotate(360deg); } }
@keyframes scaleIn { from { transform:scale(0.92); opacity:0; } to { transform:scale(1); opacity:1; } }
@keyframes breathe { 0%,100% { box-shadow:0 0 0 0 rgba(46,160,67,0.3); } 50% { box-shadow:0 0 0 8px rgba(46,160,67,0); } }
`;

export const cardStyle = {
  background: C.bg2, border: `1px solid ${C.border2}`,
  borderRadius: 12, padding: '1rem',
};

export const badge = (color, bg) => ({
  background: bg || `${color}15`, color,
  border: `1px solid ${color}30`, padding: '3px 10px',
  borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
  fontFamily: 'Plus Jakarta Sans',
});

export const STATUS_COLORS = {
  pending: C.amber, confirmed: C.green, active: C.blue,
  completed: C.text2, cancelled: C.red, extension_requested: C.purple,
};

export const TYPE_CONFIG = {
  commercial: { label: 'Commercial', color: C.blue, bg: 'rgba(56,139,253,0.12)' },
  residential: { label: 'Apartment', color: C.green2, bg: 'rgba(63,185,80,0.12)' },
  public: { label: 'Public', color: C.purple, bg: 'rgba(163,113,247,0.12)' },
};
