/* =====================================================================
   9) รายการทั้งหมด (เรียงตามระยะทาง)
   ===================================================================== */
const listSheet = $('#listSheet');
function openList() {
  closeSheet(); renderList();
  listSheet.classList.add('open'); scrim.classList.add('on');
}
function closeList(keepScrim) { listSheet.classList.remove('open'); if (!keepScrim) scrim.classList.remove('on'); }
function renderList() {
  const arr = BUILDINGS.map(b => ({ b, d: bDist(b) }))
    .sort((x, y) => (y.b.working - x.b.working) || (x.d ?? 0) - (y.d ?? 0) || x.b.name.localeCompare(y.b.name, 'th'));
  const total = BUILDINGS.reduce((s, b) => s + b.machines, 0);
  const scroll = listSheet.querySelector('.sh-body')?.scrollTop || 0;
  listSheet.innerHTML = `
    <div class="grab" id="lgrab"><div class="handle"></div>
      <div class="sh-head"><div><h2>จุดเติมน้ำทั้งหมด</h2><div class="en">${BUILDINGS.length} อาคาร · ${total} เครื่อง${S.user ? ' · เรียงจากใกล้ไปไกล' : ''}</div></div>
      <button class="sh-close" id="lClose">✕</button></div></div>
    <div class="sh-body" style="padding-top:4px">${arr.map(({ b, d }) => `
      <button class="list-item ${b.working ? '' : 'off'}" data-id="${b.id}">
        <div class="li-ic">${dispIc}</div>
        <div class="li-t"><b>${esc(b.name)}</b><span>${b.points.length} จุด · ${b.machines} เครื่อง · ${b.working ? (b.points.some(p => p.status === 'ok' && isOpen(p)) ? '<span style="color:var(--ok)">เปิดอยู่</span>' : 'นอกเวลาทำการ') : '<span style="color:var(--bad)">ยังใช้งานไม่ได้</span>'}</span></div>
        <div class="li-d">${d == null ? '' : fmtM(d)}</div></button>`).join('')}</div>`;
  listSheet.querySelector('.sh-body').scrollTop = scroll;
  $('#lClose').onclick = () => closeList();
  listSheet.querySelectorAll('.list-item').forEach(el => el.onclick = () => {
    const b = BUILDINGS.find(x => x.id === el.dataset.id);
    map.jumpTo({ center: [b.lng, b.lat], zoom: 17 });
    openBuilding(b);
  });
  enableDrag($('#lgrab'), listSheet, () => closeList());
}
$('#btnList').onclick = openList;

/* ---------- ดูรูปเต็มจอ ---------- */
function openLightbox(src) { const lb = $('#lightbox'); lb.querySelector('img').src = src; lb.classList.add('on'); }
$('#lightbox').onclick = () => $('#lightbox').classList.remove('on');
