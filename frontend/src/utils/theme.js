export const T = {
  bg: '#0D1117', bg2: '#161B22', bg3: '#1C2333', bg4: '#21262D',
  border: '#30363D', border2: '#21262D',
  text: '#E6EDF3', text2: '#8B949E', text3: '#484F58',
  accent: '#2EA043', accent2: '#3FB950',
  blue: '#388BFD', orange: '#F0883E', red: '#F85149',
  yellow: '#D29922', purple: '#A371F7', teal: '#39D353',
  card: { background: '#161B22', border: '1px solid #30363D', borderRadius: 12 },
  input: { width: '100%', background: '#0D1117', border: '1px solid #30363D', borderRadius: 8, padding: '10px 14px', color: '#E6EDF3', fontSize: '0.9rem', fontFamily: 'Plus Jakarta Sans, sans-serif', outline: 'none', boxSizing: 'border-box' },
  btn: { primary: { background: '#2EA043', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' },
    secondary: { background: 'transparent', color: '#8B949E', border: '1px solid #30363D', borderRadius: 8, padding: '10px 20px', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' },
    danger: { background: 'rgba(248,81,73,0.1)', color: '#F85149', border: '1px solid rgba(248,81,73,0.3)', borderRadius: 8, padding: '10px 20px', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' }
  },
  badge: (color) => ({ background: `${color}18`, color, padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600, border: `1px solid ${color}30` }),
  section: { background: '#161B22', border: '1px solid #30363D', borderRadius: 12, padding: '1.25rem', marginBottom: '1rem' },
  label: { color: '#8B949E', fontSize: '0.8rem', fontWeight: 500, display: 'block', marginBottom: 6 }
};

export const statusColor = { pending: '#D29922', confirmed: '#2EA043', active: '#388BFD', completed: '#8B949E', cancelled: '#F85149', extension_requested: '#A371F7' };
