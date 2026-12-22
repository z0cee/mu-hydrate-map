/* 4) แผนที่ — ใช้ข้อมูลจาก config.js และ data.js */

/* =====================================================================
   4) แผนที่ (MapLibre — ทิศตามแผนที่มหาลัย / ล็อกขอบเขตเฉพาะในมหาวิทยาลัย)
   ===================================================================== */
const ll = a => [a[1], a[0]];   // [lat,lng] → [lng,lat] (MapLibre ใช้ลำดับ lng,lat)
const [[W, Sth], [E, N]] = CONFIG.campus;

/* แผนที่แบบคลีน: Vector tiles ฟรีจาก OpenFreeMap (ไม่ต้องใช้ API key)
   ไม่มีตัวอักษร โทนสีแบบแผนที่เดินเท้า ม.มหิดล (ตึกสีครีม สนามหญ้าเขียว น้ำฟ้า)
   พื้นที่นอกมหาวิทยาลัยจะถูกทำให้จางลง */
const C = { bg:'#eef1ea', grass:'#c4e2ae', wood:'#b8dba3', pitch:'#bfe2a6', water:'#a9d6f2', bld:'#f6d889', bldLine:'#c9a14a', road:'#ffffff', casing:'#d6dde2', path:'#fbfdff' };
const zw = (a, b) => ['interpolate', ['exponential', 1.6], ['zoom'], 14, a, 19, b];
const cls = (...v) => ['match', ['get', 'class'], v, true, false];
const EMPTY = { type: 'FeatureCollection', features: [] };
const MASK = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [
  [[99.9, 13.5], [100.8, 13.5], [100.8, 14.1], [99.9, 14.1], [99.9, 13.5]],
  [[W, Sth], [W, N], [E, N], [E, Sth], [W, Sth]],
] } };
const STYLE = {
  version: 8,
  sources: {
    omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenStreetMap · OpenFreeMap · แผนที่ ม.มหิดล © กองกายภาพและสิ่งแวดล้อม' },
    sat: { type: 'raster', tileSize: 256, maxzoom: 19, attribution: '© Esri World Imagery',
           tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'] },
    mask: { type: 'geojson', data: MASK },
    acc: { type: 'geojson', data: EMPTY },
    route: { type: 'geojson', data: EMPTY },
  },
  layers: [
    { id:'bg', type:'background', paint:{ 'background-color': C.bg } },
    { id:'park', type:'fill', source:'omt', 'source-layer':'park', paint:{ 'fill-color': C.grass } },
    { id:'grass', type:'fill', source:'omt', 'source-layer':'landcover', filter: cls('grass','farmland','wetland'), paint:{ 'fill-color': C.grass } },
    { id:'wood', type:'fill', source:'omt', 'source-layer':'landcover', filter: cls('wood'), paint:{ 'fill-color': C.wood } },
    { id:'pitch', type:'fill', source:'omt', 'source-layer':'landuse', filter: cls('pitch','track','stadium'), paint:{ 'fill-color': C.pitch, 'fill-outline-color':'#a6d18b' } },
    { id:'water', type:'fill', source:'omt', 'source-layer':'water', paint:{ 'fill-color': C.water } },
    { id:'waterway', type:'line', source:'omt', 'source-layer':'waterway', paint:{ 'line-color': C.water, 'line-width': zw(1, 6) } },
    { id:'minor-case', type:'line', source:'omt', 'source-layer':'transportation', filter: cls('minor','service','track'), layout:{ 'line-cap':'round','line-join':'round' }, paint:{ 'line-color': C.casing, 'line-width': zw(2, 14) } },
    { id:'major-case', type:'line', source:'omt', 'source-layer':'transportation', filter: cls('motorway','trunk','primary','secondary','tertiary'), layout:{ 'line-cap':'round','line-join':'round' }, paint:{ 'line-color': C.casing, 'line-width': zw(4, 24) } },
    { id:'path', type:'line', source:'omt', 'source-layer':'transportation', filter: cls('path'), layout:{ 'line-cap':'round','line-join':'round' }, paint:{ 'line-color': C.path, 'line-width': zw(1, 5) } },
    { id:'minor', type:'line', source:'omt', 'source-layer':'transportation', filter: cls('minor','service','track'), layout:{ 'line-cap':'round','line-join':'round' }, paint:{ 'line-color': C.road, 'line-width': zw(1.2, 11) } },
    { id:'major', type:'line', source:'omt', 'source-layer':'transportation', filter: cls('motorway','trunk','primary','secondary','tertiary'), layout:{ 'line-cap':'round','line-join':'round' }, paint:{ 'line-color': C.road, 'line-width': zw(2.5, 20) } },
    { id:'building', type:'fill', source:'omt', 'source-layer':'building', minzoom: 14, paint:{ 'fill-color': C.bld, 'fill-outline-color': C.bldLine } },
    { id:'sat', type:'raster', source:'sat', layout:{ visibility:'none' } },
    { id:'mask', type:'fill', source:'mask', paint:{ 'fill-color':'#f4f7f8', 'fill-opacity':.45 } },
    { id:'mask-line', type:'line', source:'mask', paint:{ 'line-color':'#8fb3c9', 'line-width':1.5, 'line-dasharray':[3, 2] } },
    { id:'acc', type:'fill', source:'acc', paint:{ 'fill-color':'#1a73e8', 'fill-opacity':.1, 'fill-outline-color':'#1a73e8' } },
    { id:'route-case', type:'line', source:'route', layout:{ 'line-cap':'round','line-join':'round' }, paint:{ 'line-color':'#fff', 'line-width':10 } },
    { id:'route', type:'line', source:'route', layout:{ 'line-cap':'round','line-join':'round' }, paint:{ 'line-color':'#0b5fb0', 'line-width':6 } },
  ],
};

// ทิศเริ่มต้นแบบแผนที่มหาวิทยาลัย (ทิศเหนืออยู่ทางขวา) — หมุนได้ยกเว้นโหมดแผนที่ ม.มหิดล
const bearing = CONFIG.bearing, MG = CONFIG.margin;
let map, ready = false;
try {
  map = new maplibregl.Map({
    container: 'map', style: STYLE,
    bounds: CONFIG.campus, fitBoundsOptions: { padding: 10, bearing },
    bearing, maxZoom: 19.5,
    minZoom: 13, maxBounds: [[W - MG, Sth - MG], [E + MG, N + MG]],
    pitchWithRotate: false, touchPitch: false,   // หมุนได้ แต่ไม่ให้เอียง 3D
    attributionControl: { compact: true },
  });
} catch (e) {
  document.getElementById('map').innerHTML = '<div class="nogl">อุปกรณ์/เบราว์เซอร์นี้ไม่รองรับการแสดงแผนที่ (WebGL)<br>ลองเปิดด้วย Chrome หรือ Safari เวอร์ชันล่าสุด</div>';
  throw e;
}

// ห้ามซูมออกกว้างเกินรอบมหาวิทยาลัย: ใช้ maxBounds (กรอบมหาลัย + CONFIG.margin) เป็นตัวจำกัด
// หมายเหตุ: อย่าตั้ง minZoom ≥ 14 เพราะ vector tile มีถึงซูม 14 แผนที่จะไม่แสดงผล
map.on('load', () => { ready = true; if (S.user) setAcc(); });

/* ---------- ชื่ออาคาร ---------- */
// เพิ่มป้ายชื่อเข้าแผนที่เฉพาะตอนที่ต้องแสดง (ไม่ใส่ค้างไว้ทั้งหมด เพื่อให้แผนที่ลื่น)
const labelMarkers = LABELS.map(([lat, lng, name, r]) => ({ r,
  m: new maplibregl.Marker({ element: Object.assign(document.createElement('div'), { className: `bl r${r}`, textContent: name }), anchor: 'center' }).setLngLat([lng, lat]) }));
let labelsOn = false;
function syncLabels() {
  const z = map.getZoom();
  const lvl = !labelsOn ? 0 : z >= 17.1 ? 2 : z >= 16 ? 1 : 0;   // ซูมออก = ไม่มีชื่อ, ใกล้ขึ้นค่อยแสดง
  labelMarkers.forEach(l => {
    const show = l.r <= lvl;
    if (show && !l.on) { l.m.addTo(map); l.on = true; }
    else if (!show && l.on) { l.m.remove(); l.on = false; }
  });
  placeLabels();
}
/* จัดตำแหน่งชื่อไม่ให้ทับไอคอนตู้น้ำหรือชื่ออื่น:
   ลองวางรอบจุดกึ่งกลางอาคารทีละตำแหน่ง (ล่าง → ขวา → ซ้าย → บน → เหนือไอคอน)
   ตำแหน่งไหนว่างก็ใช้ ถ้าไม่ว่างเลยจะซ่อนไว้ก่อน ซูมเข้าแล้วจะโผล่ */
const rectHit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
function placeLabels() {
  if (!labelsOn) return;
  const W = innerWidth, H = innerHeight;
  // พื้นที่ที่ชื่อห้ามไปทับ: แถบบน ปุ่มลอย เครดิตแผนที่ และขอบจอ
  const uiBox = sel => [...document.querySelectorAll(sel)].filter(e => e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return { l: r.left - 4, r: r.right + 4, t: r.top - 4, b: r.bottom + 4 }; });
  const blocked = uiBox('#top, .fab, .maplibregl-ctrl-attrib').concat(BUILDINGS.filter(b => b.el?.isConnected).map(b => {
    const r = b.el.getBoundingClientRect(); return { l: r.left - 3, r: r.right + 3, t: r.top - 3, b: r.bottom + 3 };
  }));
  if (typeof meMarker !== 'undefined' && meMarker) {
    const r = meMarker.getElement().getBoundingClientRect(); blocked.push({ l: r.left - 6, r: r.right + 6, t: r.top - 6, b: r.bottom + 6 });
  }
  labelMarkers.filter(l => l.on).sort((a, b) => a.r - b.r).forEach(l => {
    const el = l.m.getElement(), w = el.offsetWidth, h = el.offsetHeight;
    const p = map.project(l.m.getLngLat());
    const gap = 5;
    const cands = [[0, h / 2 + gap], [w / 2 + 10, 0], [-(w / 2 + 10), 0], [0, -(h / 2 + gap)],
                   [0, -(52 + h / 2)], [0, h / 2 + 18], [w / 2 + 24, 8], [-(w / 2 + 24), 8]];
    let best = null;
    if (p.x > -w && p.x < W + w && p.y > -h && p.y < H + h) {   // อยู่นอกจอไม่ต้องคำนวณ
      for (const [dx, dy] of cands) {
        const cx = p.x + dx, cy = p.y + dy;
        const r = { l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2 };
        if (r.l < 2 || r.r > W - 2 || r.t < 2 || r.b > H - 2) continue;   // ห้ามล้นขอบจอ
        if (blocked.some(q => rectHit(r, q))) continue;
        best = [dx, dy, r]; break;
      }
    }
    if (best) { l.m.setOffset([best[0], best[1]]); el.style.visibility = ''; blocked.push(best[2]); }
    else el.style.visibility = 'hidden';
  });
}
map.on('moveend', syncLabels);
map.once('idle', syncLabels);
window.addEventListener('resize', () => setTimeout(syncLabels, 100));

/* ---------- ปุ่มสลับรูปแบบแผนที่: มีชื่ออาคาร → ดาวเทียม → แผนที่ ม.มหิดล (สีสัน) ---------- */
const MODES = [
  { id: 'named', name: 'แผนที่มีชื่ออาคาร (หมุนได้)', labels: true, sat: false, img: false },
  { id: 'sat', name: 'ภาพดาวเทียม + ชื่ออาคาร (หมุนได้)', labels: true, sat: true, img: false },
  { id: 'campus', name: 'แผนที่ ม.มหิดล (ทิศตามแผนที่ หมุนไม่ได้)', labels: false, sat: false, img: true },
];
let modeIdx = Math.max(0, MODES.findIndex(m => m.id === localStorage.getItem('muh-mode')));
function setRotate(on) {
  map.dragRotate[on ? 'enable' : 'disable']();
  map.touchZoomRotate[on ? 'enableRotation' : 'disableRotation']();
  map.keyboard[on ? 'enableRotation' : 'disableRotation']();
  $('#btnCompass').hidden = !on;
}
function setImgLayer(on) {
  if (on && !map.getSource('cmap')) {   // โหลดรูปแผนที่เฉพาะตอนเลือกโหมดนี้ (ประหยัดเน็ต)
    map.addSource('cmap', { type: 'image', url: CONFIG.campusMap.url, coordinates: CONFIG.campusMap.corners });
    map.addLayer({ id: 'cmap', type: 'raster', source: 'cmap', paint: { 'raster-fade-duration': 0 } }, 'mask');
  }
  if (map.getLayer('cmap')) map.setLayoutProperty('cmap', 'visibility', on ? 'visible' : 'none');
}
function applyMode(show) {
  const m = MODES[modeIdx];
  labelsOn = m.labels; syncLabels();
  document.body.classList.toggle('sat', m.sat);
  document.body.classList.toggle('cmap', m.img);
  const apply = () => { map.setLayoutProperty('sat', 'visibility', m.sat ? 'visible' : 'none'); setImgLayer(m.img); };
  map.isStyleLoaded() ? apply() : map.once('load', apply);
  setRotate(!m.img);
  if (m.img && Math.abs(map.getBearing() - norm(bearing)) > .5) map.easeTo({ bearing, duration: 400 });
  localStorage.setItem('muh-mode', m.id);
  if (show) toast(m.name, 1600);
}
const norm = b => ((b + 180) % 360 + 360) % 360 - 180;   // MapLibre เก็บ bearing ในช่วง -180..180
/* ปุ่มเข็มทิศ: ชี้ทิศเหนือตามการหมุน กดแล้วกลับเป็นทิศแบบแผนที่มหาลัย */
const compassNeedle = () => $('#btnCompass svg').style.transform = `rotate(${-map.getBearing()}deg)`;
map.on('rotate', compassNeedle);
$('#btnCompass').onclick = () => map.easeTo({ bearing, duration: 500 });
applyMode(false); compassNeedle();
$('#btnLayer').onclick = () => { modeIdx = (modeIdx + 1) % MODES.length; applyMode(true); };

/* ---------- หมุดตู้กดน้ำ ---------- */
const DISPENSER = `
  <rect x="15" y="7.5" width="10" height="7" rx="2.5" fill="#c4ecfd"/>
  <rect x="18" y="5.8" width="4" height="2.4" rx="1" fill="#fff"/>
  <rect x="13.5" y="14.5" width="13" height="16" rx="2.6" fill="#fff"/>
  <rect x="16" y="17.5" width="8" height="6" rx="1.3" fill="#0b5fb0"/>
  <rect x="19.1" y="17.5" width="1.8" height="2.8" rx=".6" fill="#7fd6f7"/>
  <rect x="16" y="25.6" width="8" height="1.8" rx=".9" fill="#a9c9df"/>`;
const pinHTML = b => `<div class="pin ${b.working ? '' : 'off'}">
  <svg viewBox="0 0 40 50"><path d="M20 48S5 32.5 5 20a15 15 0 0 1 30 0c0 12.5-15 28-15 28z" fill="url(#pinGrad)" stroke="#fff" stroke-width="2.5"/>${DISPENSER}</svg></div>`;
BUILDINGS.forEach(b => {
  b.el = document.createElement('div');
  b.el.className = 'pin-wrap'; b.el.title = b.name; b.el.innerHTML = pinHTML(b);
  b.el.addEventListener('click', e => { e.stopPropagation(); openBuilding(b); });
  b.marker = new maplibregl.Marker({ element: b.el, anchor: 'bottom' }).setLngLat([b.lng, b.lat]).addTo(map);
});
const setSel = (b, on) => { b.el.firstElementChild.classList.toggle('sel', on); b.el.style.zIndex = on ? 5 : ''; };
const subEl = Object.assign(document.createElement('div'), { className: 'subdot' });
const subDot = new maplibregl.Marker({ element: subEl });
