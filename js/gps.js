/* =====================================================================
   5) GPS แบบเรียลไทม์
   ===================================================================== */
const inCampus = p => p[1] >= W && p[1] <= E && p[0] >= Sth && p[0] <= N;
function circlePoly(c, r) {
  const pts = [], k = r / 111320;
  for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * Math.PI; pts.push([c[1] + k * Math.cos(a) / Math.cos(c[0] * Math.PI / 180), c[0] + k * Math.sin(a)]); }
  return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [pts] } };
}
const setAcc = () => ready && map.getSource('acc').setData(S.acc > 5 ? circlePoly(S.user, S.acc) : EMPTY);

function onPos(lat, lng, acc) {
  S.user = [lat, lng]; S.acc = acc || 0; S.gps = 'ok';
  if (!meMarker) meMarker = new maplibregl.Marker({ element: Object.assign(document.createElement('div'), { className: 'me' }) }).setLngLat(ll(S.user)).addTo(map);
  else meMarker.setLngLat(ll(S.user));
  setAcc();
  if (S.firstFix) { S.firstFix = false; if (inCampus(S.user) && !S.selB) map[ready ? 'easeTo' : 'jumpTo']({ center: ll(S.user), zoom: 17 }); }
  $('#btnLocate').classList.add('active');
  updateLive();
}
function startGPS() {
  const demo = new URLSearchParams(location.search).get('demo');   // ทดสอบบนคอม: ?demo=13.7938,100.3215
  if (demo) { const [a, b] = demo.split(',').map(Number); onPos(a, b, 10); return; }
  if (!('geolocation' in navigator)) { S.gps = 'unsupported'; renderNear(); return; }
  if (!window.isSecureContext) { S.gps = 'insecure'; renderNear(); return; }
  navigator.geolocation.watchPosition(
    p => onPos(p.coords.latitude, p.coords.longitude, p.coords.accuracy),
    e => { if (e.code === 1) S.gps = 'denied'; else if (!S.user) S.gps = 'error'; renderNear(); },
    { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }
  );
}
$('#btnLocate').onclick = () => {
  if (S.user) {
    if (!inCampus(S.user)) { toast('คุณอยู่นอกพื้นที่ ม.มหิดล ศาลายา'); return; }
    map.easeTo({ center: ll(S.user), zoom: Math.max(map.getZoom(), 17) }); return;
  }
  if (S.gps === 'denied') toast('กรุณาอนุญาตการเข้าถึงตำแหน่งในการตั้งค่าของเบราว์เซอร์ / LINE');
  else if (S.gps === 'insecure') toast('GPS ใช้ได้เฉพาะเว็บที่เป็น https:// หรือ localhost');
  else { toast('กำลังค้นหาตำแหน่งของคุณ…'); startGPS(); }
};

/* ---------- คำนวณระยะ ---------- */
function nearestPoint(b, onlyOk = true) {
  let best = null, bd = Infinity;
  b.points.forEach((p, i) => {
    if (onlyOk && p.status !== 'ok') return;
    const d = dist(S.user, [p.lat, p.lng]); if (d < bd) { bd = d; best = i; }
  });
  return { i: best, d: bd };
}
const bDist = b => S.user ? nearestPoint(b, b.working).d : null;
function nearest() {
  let best = null, bd = Infinity, bi = 0;
  BUILDINGS.forEach(b => { if (!b.working) return; const n = nearestPoint(b); if (n.d < bd) { bd = n.d; best = b; bi = n.i; } });
  return best && { b: best, d: bd, i: bi };
}
function updateLive() {
  renderNear();
  if (S.selB) { const el = $('#shDist'); if (el) el.textContent = distText(S.selB); }
  if ($('#listSheet').classList.contains('open')) renderList();
  if (S.routeTarget && S.user) {
    const d = dist(S.user, S.routeTarget.ll);
    if (d < 20 && !S.arrived) { S.arrived = true; toast('💧 ถึงจุดเติมน้ำแล้ว! เติมน้ำให้สดชื่นได้เลย', 3500); }
    if (S.routeFrom && dist(S.user, S.routeFrom) > 40 && !S.arrived) drawRoute(false);   // เดินออกนอกเส้น → คำนวณใหม่
  }
}
const distText = b => { const d = bDist(b); return d == null ? 'ไม่ทราบระยะ' : `ห่าง ${fmtM(d)}`; };
