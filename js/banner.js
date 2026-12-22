/* =====================================================================
   6) แถบจุดเติมน้ำที่ใกล้ที่สุด / โหมดนำทาง
   ===================================================================== */
const dispIc = `<svg width="26" height="34" viewBox="12 5 16 27">
  <rect x="15" y="7.5" width="10" height="7" rx="2.5" fill="#8fdcf8"/><rect x="18" y="5.8" width="4" height="2.4" rx="1" fill="#0b5fb0"/>
  <rect x="13.5" y="14.5" width="13" height="16" rx="2.6" fill="url(#pinGrad)"/><rect x="16" y="17.5" width="8" height="6" rx="1.3" fill="#fff"/>
  <rect x="19.1" y="17.5" width="1.8" height="2.8" rx=".6" fill="#25a8e0"/><rect x="16" y="25.6" width="8" height="1.8" rx=".9" fill="#d7ecf8"/></svg>`;
function renderNear() {
  const box = $('#nearBox');
  if (S.routeTarget) {
    const d = S.user ? dist(S.user, S.routeTarget.ll) : null;
    const walk = S.route?.dist && S.routeFrom ? Math.max(d, S.route.dist - dist(S.routeFrom, S.user)) : d;
    box.innerHTML = `<div class="near">
      <div class="ic">${dispIc}</div>
      <div class="txt"><div class="lbl">กำลังนำทางไป</div><div class="nm">${esc(S.routeTarget.b.name)}</div>
        <div class="sub">${esc(S.routeTarget.p.tab)}${S.route?.approx ? ' · เส้นตรงโดยประมาณ' : ''}</div></div>
      <div class="dist"><b>${walk == null ? '–' : fmtM(walk)}</b><span>${walk == null ? '' : '~' + fmtMin(walk)}</span></div>
      <button class="x" id="btnCancelRoute" aria-label="ยกเลิกเส้นทาง">✕</button></div>`;
    $('#btnCancelRoute').onclick = clearRoute;
    return;
  }
  if (S.gps !== 'ok' || !S.user) {
    const msg = { wait: ['กำลังค้นหาตำแหน่ง GPS…', 'กรุณาอนุญาตการเข้าถึงตำแหน่ง'],
      denied: ['ยังไม่ได้รับสิทธิ์ใช้ตำแหน่ง', 'เปิดสิทธิ์ตำแหน่งเพื่อหาจุดใกล้คุณ'],
      error: ['ยังหาตำแหน่งไม่ได้', 'ลองออกไปที่โล่งหรือกดปุ่มตำแหน่ง'],
      insecure: ['GPS ใช้ไม่ได้บนลิงก์ http://', 'ต้องเปิดผ่าน https:// หรือ localhost'],
      unsupported: ['อุปกรณ์ไม่รองรับ GPS', 'เลือกจุดเติมน้ำจากแผนที่ได้เลย'] }[S.gps] || ['', ''];
    box.innerHTML = `<button class="near" id="nearTap"><div class="ic">${dispIc}</div>
      <div class="txt"><div class="nm">${msg[0]}</div><div class="sub">${msg[1]}</div></div>
      <span class="go">ดูทั้งหมด</span></button>`;
    $('#nearTap').onclick = openList;
    return;
  }
  const n = nearest();
  const far = !inCampus(S.user);
  box.innerHTML = `<button class="near" id="nearTap">
      <div class="ic">${dispIc}</div>
      <div class="txt"><div class="lbl">${far ? 'คุณอยู่นอก ม.มหิดล ศาลายา · จุดที่ใกล้ที่สุด' : 'จุดเติมน้ำใกล้คุณที่สุด'}</div>
        <div class="nm">${esc(n.b.name)}</div>
        <div class="sub">${esc(n.b.points[n.i].tab)} · ${isOpen(n.b.points[n.i]) ? '<span style="color:var(--ok)">● เปิดอยู่</span>' : '<span style="color:var(--bad)">● นอกเวลาทำการ</span>'}</div></div>
      <div class="dist"><b>${far && n.d >= 10000 ? (n.d / 1000).toFixed(1) + ' กม.' : fmtM(n.d)}</b><span>${far ? '' : 'เดิน ~' + fmtMin(n.d)}</span></div></button>`;
  $('#nearTap').onclick = () => { map.jumpTo({ center: [n.b.lng, n.b.lat], zoom: Math.max(map.getZoom(), 17) }); openBuilding(n.b, n.i); };
}
