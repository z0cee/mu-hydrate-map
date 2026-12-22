/* =====================================================================
   8) นำทางภายในแอป (Polyline)
   ===================================================================== */
function startRoute(b, p) {
  if (!S.user) {
    toast(S.gps === 'insecure' ? 'GPS ใช้ได้เฉพาะเว็บที่เป็น https://' : 'ต้องเปิดตำแหน่ง GPS ก่อน จึงจะแสดงเส้นทางได้');
    if (S.gps === 'wait' || S.gps === 'error') startGPS(); return;
  }
  S.routeTarget = { b, p, ll: [p.lat, p.lng] }; S.arrived = false;
  closeSheet();
  drawRoute(true);
}
async function drawRoute(fit) {
  const from = S.user.slice(), to = S.routeTarget.ll;
  S.routeFrom = from;
  let coords = null, rDist = null, approx = false;
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 7000);
    const r = await fetch(`${CONFIG.routeApi}${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`, { signal: ctl.signal });
    clearTimeout(tm);
    const j = await r.json();
    if (j.code === 'Ok' && j.routes?.[0]) {
      coords = j.routes[0].geometry.coordinates;          // [lng,lat]
      coords.unshift(ll(from)); coords.push(ll(to));
      rDist = j.routes[0].distance;
    }
  } catch (e) { /* ใช้เส้นตรงแทน */ }
  if (!S.routeTarget) return;   // ผู้ใช้ยกเลิกระหว่างโหลด
  if (!coords) { coords = [ll(from), ll(to)]; rDist = dist(from, to); approx = true; }
  S.route = { dist: rDist, approx };
  map.getSource('route').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords } });
  map.setPaintProperty('route', 'line-dasharray', approx ? [1.5, 1.5] : [1, 0]);
  if (fit) {
    const bb = coords.reduce((acc, c) => acc.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]));
    map.fitBounds(bb, { bearing: map.getBearing(), maxZoom: 18, duration: 700,
      padding: { top: $('#top').getBoundingClientRect().bottom + 40, bottom: 70, left: isWide() ? 460 : 40, right: 90 } });
    if (approx) toast('ไม่สามารถโหลดเส้นทางเดินได้ แสดงเป็นเส้นตรงแทน');
  }
  renderNear();
}
function clearRoute() {
  S.routeTarget = null; S.route = null; S.routeFrom = null;
  map.getSource('route').setData(EMPTY);
  renderNear();
}
