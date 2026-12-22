/* =====================================================================
   3) ตัวช่วย
   ===================================================================== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtM = m => Math.round(m).toLocaleString('th-TH') + ' ม.';
const fmtMin = m => { const t = Math.max(1, Math.round(m / CONFIG.walkSpeed)); return t >= 60 ? `${Math.floor(t/60)} ชม. ${t%60} นาที` : `${t} นาที`; };
function dist(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b[0]-a[0])*r, dLng = (b[1]-a[1])*r;
  const h = Math.sin(dLat/2)**2 + Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const STATUS = { ok:['ใช้งานได้','st-ok'], repair:['ปิดปรับปรุง','st-repair'], broken:['ชำรุด / เสีย','st-broken'] };
const floorName = f => f === 0 ? 'ชั้น G' : (f == null ? 'จุดบริการ' : `ชั้น ${f}`);
const toMin = t => { const [h, m] = t.split(':').map(Number); return h*60 + m; };
function inRange(range, now) {
  const [a, b] = range.split('-'); const n = now.getHours()*60 + now.getMinutes();
  return n >= toMin(a) && n < toMin(b);
}
function isOpen(p, now = new Date()) {
  if (p.hours === '24h') return true;
  const wkend = now.getDay() === 0 || now.getDay() === 6;
  if (p.days === 'weekdays' && wkend) return p.weekend ? inRange(p.weekend, now) : false;
  return inRange(p.hours, now);
}
function fmtHours(p) {
  if (p.hours === '24h') return 'เปิดตลอด 24 ชั่วโมง';
  const h = p.hours.replace('-', '–') + ' น.';
  if (p.days === 'weekdays') return `จันทร์–ศุกร์ ${h}` + (p.weekend ? `<br>เสาร์–อาทิตย์ ${p.weekend.replace('-', '–')} น.` : '<br><span style="color:var(--muted)">ปิดเสาร์–อาทิตย์</span>');
  if (p.days === 'daily') return `ทุกวัน ${h}`;
  return h;
}
const fmtDate = d => { const [dd, mm, yy] = d.split('/'); return `${dd}/${mm}/${yy.length === 2 ? '25' + yy : yy}`; };
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
const ICON = {
  pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  num:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  filter:'<path d="M12 3s-6 6.8-6 11a6 6 0 0 0 12 0c0-4.2-6-11-6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

/* ---------- เตรียมข้อมูล ---------- */
const fSort = f => f == null ? 99 : f;
BUILDINGS.forEach(b => {
  b.points.forEach(p => { p.count ??= 1; p.status ??= 'ok'; p.days ??= 'all'; p.photos ??= []; });
  b.points.sort((x, y) => fSort(x.floor) - fSort(y.floor) || (x.status !== 'ok') - (y.status !== 'ok'));
  // ตั้งชื่อปุ่ม: ชั้นซ้ำกันให้ต่อท้าย "จุดที่ n"
  const seen = {};
  b.points.forEach(p => { const k = floorName(p.floor); seen[k] = (seen[k] || 0) + 1; });
  const run = {};
  b.points.forEach(p => {
    if (p.tab) return;
    const k = floorName(p.floor);
    p.tab = seen[k] > 1 ? `${k} · จุดที่ ${run[k] = (run[k] || 0) + 1}` : k;
  });
  if (b.lat == null) {
    b.lat = b.points.reduce((s, p) => s + p.lat, 0) / b.points.length;
    b.lng = b.points.reduce((s, p) => s + p.lng, 0) / b.points.length;
  }
  b.working = b.points.some(p => p.status === 'ok');
  b.machines = b.points.reduce((s, p) => s + p.count, 0);
});

/* ---------- สถานะของแอป (ใช้ร่วมกันทุกไฟล์) ----------
   user: [lat,lng] ของผู้ใช้, acc: ความแม่นยำ GPS (เมตร), gps: สถานะ GPS,
   selB/selP: อาคาร/จุดย่อยที่เลือกอยู่, route*: ข้อมูลการนำทาง */
const S = { user: null, acc: 0, gps: 'wait', selB: null, selP: 0, route: null, routeTarget: null, routeFrom: null, arrived: false, firstFix: true };
var meMarker;   // var: ให้ placeLabels() อ้างถึงได้ก่อนบรรทัดนี้
