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
// ลิงก์ตรงไปยังอาคาร เช่น index.html?b=library (ใช้ทำ QR Code ติดหน้าตู้น้ำได้)
const deep = BUILDINGS.find(b => b.id === new URLSearchParams(location.search).get('b'));
if (deep) { map.jumpTo({ center: [deep.lng, deep.lat], zoom: 17 }); setTimeout(() => openBuilding(deep), 50); }
