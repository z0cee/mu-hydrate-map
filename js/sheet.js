/* =====================================================================
   7) Bottom Sheet รายละเอียดอาคาร
   ===================================================================== */
const sheet = $('#sheet'), scrim = $('#scrim');
const isWide = () => innerWidth >= 720;
function accessBadge(b) {
  if (b.access === 'open') return '<span class="badge b-open">✓ บุคคลทั่วไปเข้าได้</span>';
  if (b.access === 'limited') return `<span class="badge b-limited">🔒 เฉพาะกลุ่ม${b.accessText ? ' · ' + esc(b.accessText) : ''}</span>`;
  return '<span class="badge b-hours">🕘 บุคคลทั่วไป · ตามเวลาทำการ</span>';
}
function openBuilding(b, pIndex) {
  closeList(true);
  if (S.selB && S.selB !== b) setSel(S.selB, false);
  S.selB = b; setSel(b, true);
  // ค่าเริ่มต้น: ชั้น 1 เสมอ (ถ้าไม่มีชั้น 1 ใช้จุดแรก)
  const f1 = b.points.findIndex(p => p.floor === 1);
  S.selP = pIndex ?? (f1 >= 0 ? f1 : 0);
  renderSheet();
  sheet.classList.add('open'); scrim.classList.add('on');
  requestAnimationFrame(() => panVisible([b.lat, b.lng]));
}
function closeSheet() {
  sheet.classList.remove('open'); scrim.classList.remove('on');
  if (S.selB) setSel(S.selB, false);
  S.selB = null; subDot.remove();
}
// เลื่อนแผนที่ให้หมุดอยู่ในส่วนที่ไม่ถูกการ์ดบัง
function panVisible(p) {
  const pt = map.project(ll(p));
  let cx = innerWidth / 2, cy;
  if (isWide()) { const pw = sheet.offsetWidth + 16; cx = pw + (innerWidth - pw) / 2; cy = innerHeight / 2; }
  else { const top = $('#top').offsetHeight + 20; cy = top + (innerHeight - sheet.offsetHeight - top) / 2; }
  map.panBy([pt.x - cx, pt.y - cy], { duration: 400 });
}
function renderSheet() {
  const b = S.selB;
  const nOk = b.points.filter(p => p.status === 'ok').length;
  sheet.innerHTML = `
    <div class="grab" id="grab"><div class="handle"></div>
      <div class="sh-head"><div><h2>${esc(b.name)}</h2><div class="en">${esc(b.en || '')}</div></div>
        <button class="sh-close" id="shClose" aria-label="ปิด">✕</button></div>
      <div class="meta">
        <span class="badge b-dist">📍 <span id="shDist">${distText(b)}</span></span>
        ${accessBadge(b)}
        <span class="badge b-sum">${b.points.length} จุด · ${b.machines} เครื่อง${nOk < b.points.length ? ` · ใช้ได้ ${nOk}` : ''}</span>
      </div></div>
    ${b.points.length > 1 ? `<div class="tabs" id="tabs">${b.points.map((p, i) =>
      `<button class="tab ${i === S.selP ? 'on' : ''}" data-i="${i}">${esc(p.tab)}${p.status !== 'ok' ? `<span class="dot ${p.status}"></span>` : ''}</button>`).join('')}</div>` : '<div style="border-bottom:1px solid var(--line)"></div>'}
    <div class="sh-body" id="shBody"></div>
    <div class="actions">
      <button class="btn btn-pri" id="btnRoute">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/></svg>
        แสดงเส้นทางเดินไปที่นี่</button>
      <button class="btn btn-sec" id="btnFocus" aria-label="ซูมไปที่จุดนี้">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/></svg></button>
    </div>`;
  $('#shClose').onclick = closeSheet;
  $('#btnRoute').onclick = () => startRoute(b, b.points[S.selP]);
  $('#btnFocus').onclick = () => { const p = b.points[S.selP]; map.jumpTo({ center: [p.lng, p.lat], zoom: 19 }); panVisible([p.lat, p.lng]); };
  sheet.querySelectorAll('.tab').forEach(t => t.onclick = () => {
    S.selP = +t.dataset.i;
    sheet.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === t));
    t.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    renderPoint();
  });
  enableDrag($('#grab'), sheet, closeSheet);
  renderPoint();
  const on = sheet.querySelector('.tab.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function renderPoint() {
  const b = S.selB, p = b.points[S.selP];
  const [stTxt, stCls] = STATUS[p.status];
  const open = isOpen(p);
  const photo = p.photos.length
    ? `<div class="photo" id="ph"><img src="${esc(p.photos[0])}" alt="${esc(b.name + ' ' + p.tab)}" loading="lazy" onerror="this.parentNode.innerHTML='<div class=none>โหลดรูปไม่สำเร็จ</div>'">${p.photos.length > 1 ? `<span class="more">1/${p.photos.length}</span>` : ''}</div>
       ${p.photos.length > 1 ? `<div class="thumbs">${p.photos.map((u, i) => `<img src="${esc(u)}" data-i="${i}" class="${i ? '' : 'on'}" alt="">`).join('')}</div>` : ''}`
    : `<div class="photo"><div class="none">📷<br>ยังไม่มีรูปภาพจุดนี้</div></div>`;
  $('#shBody').innerHTML = `${photo}
    <div class="status ${stCls}">● ${stTxt}
      <small>${p.status === 'ok' ? (open ? '<span style="color:var(--ok)">เปิดอยู่ตอนนี้</span>' : '<span style="color:var(--bad)">นอกเวลาทำการ</span>') : ''}</small></div>
    <div class="rows">
      <div class="row">${svg('pin')}<div><div class="k">จุดสังเกต · ${esc(floorName(p.floor))}</div><div class="v">${esc(p.where)}</div></div></div>
      <div class="row">${svg('num')}<div><div class="k">จำนวนเครื่อง</div><div class="v">${p.count} เครื่อง</div></div></div>
      <div class="row">${svg('filter')}<div><div class="k">ประเภท / ระบบกรอง</div><div class="v">${esc(p.type)}</div></div></div>
      <div class="row">${svg('clock')}<div><div class="k">เวลาทำการ</div><div class="v">${fmtHours(p)}</div></div></div>
      <div class="row">${svg('cal')}<div><div class="k">วันที่สำรวจล่าสุด</div><div class="v">${fmtDate(p.date)}</div></div></div>
    </div>
    ${p.note ? `<div class="note">หมายเหตุ: ${esc(p.note)}</div>` : ''}`;
  $('#shBody').scrollTop = 0;
  const ph = $('#ph');
  if (ph) {
    let cur = 0;
    ph.onclick = () => openLightbox(p.photos[cur]);
    $('#shBody').querySelectorAll('.thumbs img').forEach(t => t.onclick = () => {
      cur = +t.dataset.i; ph.querySelector('img').src = p.photos[cur];
      const m = ph.querySelector('.more'); if (m) m.textContent = `${cur + 1}/${p.photos.length}`;
      $('#shBody').querySelectorAll('.thumbs img').forEach(x => x.classList.toggle('on', x === t));
    });
  }
  // จุดย่อยบนแผนที่
  if (b.points.length > 1) subDot.setLngLat([p.lng, p.lat]).addTo(map); else subDot.remove();
}

/* ---------- ปัดลงเพื่อปิด (มือถือ) ---------- */
function enableDrag(handle, el, onClose) {
  let y0 = null, dy = 0;
  handle.addEventListener('touchstart', e => { if (isWide()) return; y0 = e.touches[0].clientY; dy = 0; el.style.transition = 'none'; }, { passive: true });
  handle.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); el.style.transform = `translateY(${dy}px)`; }, { passive: true });
  handle.addEventListener('touchend', () => {
    if (y0 == null) return;
    el.style.transition = ''; el.style.transform = '';
    if (dy > 90) onClose(); y0 = null;
  });
}
scrim.onclick = () => { closeSheet(); closeList(); };
map.on('click', e => {
  if (e.originalEvent?.target?.closest?.('.pin-wrap')) return;   // กดโดนหมุด ไม่ต้องปิด
  closeSheet(); closeList();
});
