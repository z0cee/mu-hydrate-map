/* จุดเริ่มต้น — ไฟล์นี้ต้องโหลดเป็นไฟล์สุดท้าย */

/* ---------- LINE LIFF (ไม่บังคับ) ---------- */
if (CONFIG.liffId) {
  const s = document.createElement('script');
  s.src = 'https://static.line-scdn.net/liff/edge/2/sdk.js';
  s.onload = () => window.liff && liff.init({ liffId: CONFIG.liffId }).catch(e => console.warn('LIFF init', e));
  document.head.appendChild(s);
}

/* ---------- เริ่มทำงาน ---------- */
renderNear();
startGPS();
setInterval(() => { if (!S.routeTarget) renderNear(); }, 60000);   // อัปเดตสถานะ เปิด/ปิด ทุกนาที
// ลิงก์ตรงไปยังอาคาร (ใช้ทำ QR Code ติดหน้าตู้น้ำได้) เช่น
//   https://liff.line.me/2013157863-DrttPXlR?b=library   (เปิดใน LINE)
//   https://z0cee.github.io/mu-hydrate-map/?b=library    (เปิดในเบราว์เซอร์)
// ผ่าน LINE ค่า ?b= จะถูกห่อมาใน ?liff.state=%3Fb%3Dlibrary เลยต้องแกะออกมาอ่านด้วย
function urlParam(key) {
  const q = new URLSearchParams(location.search);
  if (q.has(key)) return q.get(key);
  const st = q.get('liff.state');
  return st ? new URLSearchParams(st.slice(st.indexOf('?') + 1)).get(key) : null;
}
const deep = BUILDINGS.find(b => b.id === urlParam('b'));
if (deep) { map.jumpTo({ center: [deep.lng, deep.lat], zoom: 17 }); setTimeout(() => openBuilding(deep), 50); }
