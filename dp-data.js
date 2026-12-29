// AutoPays shared by DemoPay and Tarana (kept in this browser only).
const dpRead = () => { try { const v = JSON.parse(localStorage.getItem('dp-autopays')); if (Array.isArray(v)) return v; } catch { /* first visit */ }
  return [{ name: 'Netflix', amount: 649, active: true }, { name: 'Spotify', amount: 119, active: true }]; };
const dpSave = v => { try { localStorage.setItem('dp-autopays', JSON.stringify(v)); } catch { /* blocked */ } };
