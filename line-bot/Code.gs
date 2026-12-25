/**
 * =====================================================================
 *  MU Hydrate Bot — LINE OA นับแก้วน้ำ (Google Apps Script + Google Sheets)
 * =====================================================================
 *  Rich Menu 3 ช่อง: [ข้อมูล] [แผนที่ (LIFF)] [ดื่มแล้ว +1]
 *  - กด "ดื่มแล้ว" → บวก 1 แก้วในชีต → บอทตอบ "วันนี้ 3/8 แก้ว"
 *    และเปลี่ยน Rich Menu ของคนนั้นเป็นรูป 3/8 (เตรียมไว้ 9 รูป 0–8)
 *  - ทุกเที่ยงคืน Rich Menu ทุกคนกลับเป็น 0/8
 *
 *  เรื่องโควตา: ทุกข้อความในไฟล์นี้เป็น "Reply" (ตอบกลับสิ่งที่ผู้ใช้กด/พิมพ์)
 *  ซึ่งไม่นับโควตา 300 ข้อความ/เดือน และการเปลี่ยน Rich Menu ก็ไม่นับเป็นข้อความ
 *  ไฟล์นี้ไม่มีการส่ง Push / Broadcast เลย
 *
 *  คำสั่งที่พิมพ์ได้: ดื่มน้ำ / +1 · ยกเลิก / -1 · สถิติ · ข้อมูล · แผนที่ · ลบข้อมูล
 *
 *  ชีตที่ใช้ (สร้างให้อัตโนมัติตอนรัน setup):
 *    users : userId | date | cups | best | total | menu | history
 *            history = จำนวนแก้วย้อนหลัง 60 วัน เช่น {"2026-12-23":3}
 *    daily : date | cups | users   (ยอดรวมทั้งมหาลัยต่อวัน ไว้ทำรายงาน SDG)
 *
 *  วิธีติดตั้ง: ดูขั้นตอนในแชทที่ได้รับไฟล์นี้ (สรุปสั้นๆ)
 *    1) สร้าง Google Sheet → ส่วนขยาย → Apps Script → วางโค้ดนี้
 *    2) ตั้งค่าโปรเจกต์ → เขตเวลา (GMT+07:00) Bangkok
 *       และเพิ่ม Script Property 2 ตัว: CHANNEL_ID, CHANNEL_SECRET
 *       (คัดลอกจาก OA Manager → ตั้งค่า → Messaging API)
 *    3) เลือกฟังก์ชัน setup → เรียกใช้ (ครั้งเดียว)
 *    4) ทำให้ใช้งานได้ → เว็บแอป (เรียกใช้ในฐานะ: ฉัน, ผู้มีสิทธิ์เข้าถึง: ทุกคน)
 *    5) เอา URL เว็บแอปไปใส่ "ลิงก์ Webhook" ใน OA Manager → ตั้งค่า → Messaging API แล้วกดบันทึก
 * =====================================================================
 */

const CFG = {
  GOAL: 8,                      // เป้าหมายต่อวัน (ถ้าเปลี่ยน ต้องทำรูป Rich Menu ใหม่ให้ครบ 0..GOAL)
  MAX_PER_DAY: 20,              // กันกดรัวๆ จนสถิติเพี้ยน
  TZ: 'Asia/Bangkok',
  LIFF_URL: 'https://liff.line.me/2013157863-DrttPXlR',
  IMAGE_BASE: 'https://z0cee.github.io/mu-hydrate-map/line-bot/richmenu/',   // รูป 0.jpg … 8.jpg
  HISTORY_DAYS: 60,
};

/* ---------- ตัวช่วยทั่วไป ---------- */
const props = () => PropertiesService.getScriptProperties();
const dateStr = (offsetDays) => Utilities.formatDate(new Date(Date.now() + (offsetDays || 0) * 864e5), CFG.TZ, 'yyyy-MM-dd');
const fmtN = (n) => Number(n).toLocaleString('en-US');

function withLock(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);   // กันคนกดพร้อมกันแล้วตัวเลขในชีตทับกัน
  try { return fn(); } finally { lock.releaseLock(); }
}

/* ---------- LINE API ---------- */
// token: ใช้ CHANNEL_ACCESS_TOKEN ถ้าใส่ไว้ ไม่งั้นขอ token อายุ 15 นาทีเองจาก CHANNEL_ID + CHANNEL_SECRET
// (สองค่านี้ดูได้ใน OA Manager → ตั้งค่า → Messaging API ไม่ต้องเข้า LINE Developers)
function accessToken() {
  const fixed = props().getProperty('CHANNEL_ACCESS_TOKEN');
  if (fixed) return fixed;
  const cache = CacheService.getScriptCache();
  const hit = cache.get('LINE_TOKEN');
  if (hit) return hit;
  const id = props().getProperty('CHANNEL_ID'), secret = props().getProperty('CHANNEL_SECRET');
  if (!id || !secret) throw new Error('ยังไม่ได้ใส่ Script Property CHANNEL_ID และ CHANNEL_SECRET');
  const res = UrlFetchApp.fetch('https://api.line.me/oauth2/v3/token', {
    method: 'post', muteHttpExceptions: true,
    payload: { grant_type: 'client_credentials', client_id: id, client_secret: secret },
  });
  if (res.getResponseCode() !== 200) throw new Error('ขอ token ไม่ได้ (เช็ก CHANNEL_ID / CHANNEL_SECRET) → ' + res.getResponseCode() + ' ' + res.getContentText());
  const tok = JSON.parse(res.getContentText());
  cache.put('LINE_TOKEN', tok.access_token, Math.max(60, Math.min(tok.expires_in - 120, 21600)));
  return tok.access_token;
}

function lineApi(method, path, body, host) {
  const opt = {
    method: method,
    muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + accessToken() },
  };
  if (body !== undefined) {
    if (body && body.getBytes) { opt.contentType = body.getContentType(); opt.payload = body.getBytes(); }   // รูปภาพ
    else { opt.contentType = 'application/json'; opt.payload = JSON.stringify(body); }
  }
  const res = UrlFetchApp.fetch((host || 'https://api.line.me') + path, opt);
  const code = res.getResponseCode(), text = res.getContentText();
  if (code >= 300) throw new Error('LINE API ' + method + ' ' + path + ' → ' + code + ' ' + text);
  return text ? JSON.parse(text) : {};
}
function reply(token, messages) {
  if (!token) return;
  lineApi('post', '/v2/bot/message/reply', { replyToken: token, messages: messages.slice(0, 5) });
}

/* =====================================================================
   1) รับ Webhook จาก LINE
   ===================================================================== */
function doPost(e) {
  const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  (body.events || []).forEach(function (ev) {
    try { handleEvent(ev); } catch (err) { console.error(err && err.stack || err); }
  });
  return ContentService.createTextOutput('OK');
}
function doGet() { return ContentService.createTextOutput('MU Hydrate Bot is running'); }

function handleEvent(ev) {
  const userId = ev.source && ev.source.userId;
  if (!userId || (ev.source.type && ev.source.type !== 'user')) return;   // ตอบเฉพาะแชท 1:1

  if (ev.type === 'follow') return reply(ev.replyToken, [welcomeMsg()]);

  let cmd = null;
  if (ev.type === 'postback') cmd = ev.postback.data;
  else if (ev.type === 'message' && ev.message.type === 'text') cmd = parseText(ev.message.text);
  if (!cmd) return;

  if (cmd === 'drink') return onChange(ev.replyToken, userId, 1);
  if (cmd === 'undo') return onChange(ev.replyToken, userId, -1);
  if (cmd === 'stats') return reply(ev.replyToken, [statsMsg(userId)]);
  if (cmd === 'info') return reply(ev.replyToken, [infoMsg()]);
  if (cmd === 'map') return reply(ev.replyToken, [mapMsg()]);
  if (cmd === 'forget') return reply(ev.replyToken, [textMsg('ต้องการลบข้อมูลการดื่มน้ำทั้งหมดของคุณใช่ไหม?\n(ลบแล้วกู้คืนไม่ได้)', [qrPostback('ยืนยันลบข้อมูล', 'forget-yes', 'ยืนยันลบข้อมูล'), qrPostback('ไม่ลบ', 'stats', 'ไม่ลบ')])]);
  if (cmd === 'forget-yes') { forgetUser(userId); return reply(ev.replyToken, [textMsg('ลบข้อมูลของคุณเรียบร้อยแล้ว 🗑️\nกด "ดื่มแล้ว" เมื่อไหร่ก็เริ่มนับใหม่ได้เลย')]); }
  if (cmd === 'help') return reply(ev.replyToken, [helpMsg()]);
}

function parseText(t) {
  t = String(t || '').trim().toLowerCase();
  if (/^(\+1|ดื่ม|ดื่มน้ำ|ดื่มแล้ว|ดื่มน้ำแล้ว|กินน้ำ|กินน้ำแล้ว|drink|water)/.test(t)) return 'drink';
  if (/^(-1|−1|ยกเลิก|ลบแก้ว|undo)/.test(t)) return 'undo';
  if (/^ลบข้อมูล/.test(t)) return 'forget';
  if (/^(สถิติ|stat)/.test(t)) return 'stats';
  if (/^(ข้อมูล|info|เกี่ยวกับ)/.test(t)) return 'info';
  if (/^(แผนที่|map|จุดเติมน้ำ|เติมน้ำ)/.test(t)) return 'map';
  if (/^(help|ช่วย|วิธีใช้|เมนู)/.test(t)) return 'help';
  return null;   // ข้อความอื่น บอทไม่ตอบ (แอดมินตอบเองได้ในแชท)
}

/* =====================================================================
   2) นับแก้ว + เก็บลงชีต
   ===================================================================== */
const USER_COLS = ['userId', 'date', 'cups', 'best', 'total', 'menu', 'history'];

function sheet(name) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name); }

// วันที่ในชีต: เขียนเป็นตัวเลข 20261225 (ชีตแปลงเป็นวันที่เองไม่ได้)
// ตอนอ่านรับได้ทุกแบบ: ตัวเลข, ข้อความ "2026-12-25" หรือ Date ที่ชีตแปลงไปแล้ว → "2026-12-25"
function cellDate(v) {
  if (v instanceof Date) return Utilities.formatDate(v, CFG.TZ, 'yyyy-MM-dd');
  const s = String(v).trim();
  return /^\d{8}$/.test(s) ? s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6) : s;
}
const dateNum = (d) => d ? Number(String(d).replace(/-/g, '')) : '';

function findRow(sh, key, norm) {
  const last = sh.getLastRow();
  if (last < 2) return 0;
  const col = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < col.length; i++) if ((norm || String)(col[i][0]) === key) return i + 2;
  return 0;
}
function readUser(userId) {
  const sh = sheet('users'), row = findRow(sh, userId);
  if (!row) return { row: 0, userId: userId, date: '', cups: 0, best: 0, total: 0, menu: 0, history: {} };
  const v = sh.getRange(row, 1, 1, USER_COLS.length).getValues()[0];
  let history = {};
  try { history = JSON.parse(v[6] || '{}'); } catch (e) { /* ข้อมูลเสีย เริ่มใหม่ */ }
  return { row: row, userId: userId, date: cellDate(v[1]), cups: +v[2] || 0, best: +v[3] || 0, total: +v[4] || 0, menu: +v[5] || 0, history: history };
}
function writeUser(u) {
  const sh = sheet('users');
  const keys = Object.keys(u.history).sort().slice(-CFG.HISTORY_DAYS), h = {};
  keys.forEach(function (k) { h[k] = u.history[k]; });
  u.history = h;
  const vals = [[u.userId, dateNum(u.date), u.cups, u.best, u.total, u.menu, JSON.stringify(h)]];
  if (u.row) sh.getRange(u.row, 1, 1, USER_COLS.length).setValues(vals);
  else { sh.appendRow(vals[0]); u.row = sh.getLastRow(); }
}

// วันต่อเนื่องที่ดื่มครบเป้า (นับย้อนจากวันนี้ ถ้าวันนี้ยังไม่ครบก็นับจากเมื่อวาน)
function streakOf(history) {
  let s = 0, d = (history[dateStr(0)] || 0) >= CFG.GOAL ? 0 : -1;
  while ((history[dateStr(d)] || 0) >= CFG.GOAL) { s++; d--; }
  return s;
}

function changeCups(userId, delta) {
  return withLock(function () {
    const today = dateStr(0), u = readUser(userId);
    if (u.date !== today) { u.date = today; u.cups = 0; }
    const before = u.cups;
    u.cups = Math.min(CFG.MAX_PER_DAY, Math.max(0, u.cups + delta));
    const diff = u.cups - before;
    u.total = Math.max(0, u.total + diff);
    u.history[today] = u.cups;
    const streak = streakOf(u.history);
    u.best = Math.max(u.best, streak);
    writeUser(u);
    const campus = addDaily(today, diff, before === 0 && u.cups > 0 ? 1 : (before > 0 && u.cups === 0 ? -1 : 0));
    return { u: u, before: before, diff: diff, streak: streak, campus: campus };
  });
}

function addDaily(date, dCups, dUsers) {
  const sh = sheet('daily'), row = findRow(sh, date, cellDate);
  if (!row) { sh.appendRow([dateNum(date), Math.max(0, dCups), Math.max(0, dUsers)]); return { cups: Math.max(0, dCups), users: Math.max(0, dUsers) }; }
  const v = sh.getRange(row, 2, 1, 2).getValues()[0];
  const out = { cups: Math.max(0, (+v[0] || 0) + dCups), users: Math.max(0, (+v[1] || 0) + dUsers) };
  if (dCups || dUsers) sh.getRange(row, 2, 1, 2).setValues([[out.cups, out.users]]);
  return out;
}
function campusToday() {
  const sh = sheet('daily'), row = findRow(sh, dateStr(0), cellDate);
  if (!row) return { cups: 0, users: 0 };
  const v = sh.getRange(row, 2, 1, 2).getValues()[0];
  return { cups: +v[0] || 0, users: +v[1] || 0 };
}

function onChange(token, userId, delta) {
  const r = changeCups(userId, delta);
  reply(token, [drinkMsg(r, delta)]);   // ตอบก่อน ผู้ใช้จะได้ไม่ต้องรอ
  try { setUserMenu(r.u, Math.min(r.u.cups, CFG.GOAL)); } catch (e) { console.error(e && e.stack || e); }
}

function forgetUser(userId) {
  withLock(function () {
    const u = readUser(userId);
    if (u.row) {
      const today = dateStr(0);
      if (u.date === today && u.cups > 0) addDaily(today, -u.cups, -1);
      sheet('users').deleteRow(u.row);
    }
  });
  try { unlinkUser(userId); } catch (e) { console.error(e && e.stack || e); }
}

/* =====================================================================
   3) Rich Menu รายคน (ไม่นับโควตาข้อความ)
   ===================================================================== */
// ยกเลิกเมนูรายคน (กลับไปใช้เมนูเริ่มต้น) — ถ้าไม่มีเมนูรายคนอยู่แล้วก็ไม่ถือว่าผิดพลาด
function unlinkUser(userId) {
  try { lineApi('delete', '/v2/bot/user/' + userId + '/richmenu'); }
  catch (e) { if (!/→ 404/.test(String(e.message))) throw e; }
}
function menuIds() { return JSON.parse(props().getProperty('RICHMENU_IDS') || '[]'); }

function setUserMenu(u, level) {
  if (u.menu === level) return;
  const ids = menuIds();
  if (!ids.length) return;   // ยังไม่ได้รัน setup
  if (level === 0) unlinkUser(u.userId);   // กลับไปใช้เมนูเริ่มต้น (0/8)
  else lineApi('post', '/v2/bot/user/' + u.userId + '/richmenu/' + ids[level]);
  withLock(function () {
    const fresh = readUser(u.userId);
    if (fresh.row) { fresh.menu = level; writeUser(fresh); }
  });
}

/** รันอัตโนมัติทุกเที่ยงคืน (ตั้ง trigger ให้ใน setup): คนที่เมนูยังค้างเป็นของเมื่อวาน → กลับเป็น 0/8 */
function resetDaily() {
  const today = dateStr(0), sh = sheet('users'), last = sh.getLastRow();
  if (last < 2) return;
  const rows = sh.getRange(2, 1, last - 1, USER_COLS.length).getValues();
  const reset = [];
  rows.forEach(function (v, i) { if (+v[5] > 0 && cellDate(v[1]) !== today) reset.push({ id: String(v[0]), row: i + 2 }); });
  for (let i = 0; i < reset.length; i += 500) {   // LINE ให้ยกเลิกได้ครั้งละ 500 คน
    lineApi('post', '/v2/bot/richmenu/bulk/unlink', { userIds: reset.slice(i, i + 500).map(function (r) { return r.id; }) });
  }
  reset.forEach(function (r) { sh.getRange(r.row, 6).setValue(0); });
  console.log('resetDaily: ' + reset.length + ' users');
}

/* =====================================================================
   4) ข้อความตอบกลับ (Reply ทั้งหมด = ไม่เสียโควตา)
   ===================================================================== */
function textMsg(text, quick) {
  const m = { type: 'text', text: text };
  if (quick && quick.length) m.quickReply = { items: quick };
  return m;
}
const qrPostback = (label, data, displayText) => ({ type: 'action', action: { type: 'postback', label: label, data: data, displayText: displayText } });
const qrUri = (label, uri) => ({ type: 'action', action: { type: 'uri', label: label, uri: uri } });
const QR_DRINK = () => qrPostback('💧 +1 อีกแก้ว', 'drink', 'ดื่มน้ำแล้ว 💧');
const QR_MAP = () => qrUri('🗺️ หาจุดเติมน้ำ', CFG.LIFF_URL);
const QR_STATS = () => qrPostback('📊 สถิติ', 'stats', 'ดูสถิติ');
const QR_UNDO = () => qrPostback('↩️ ยกเลิก 1 แก้ว', 'undo', 'ยกเลิก 1 แก้ว');

function bar(n) {
  const full = Math.min(n, CFG.GOAL);
  return '💧'.repeat(full) + '▫️'.repeat(CFG.GOAL - full);
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function drinkMsg(r, delta) {
  const n = r.u.cups, G = CFG.GOAL, lines = [];
  if (delta > 0 && r.diff === 0) {
    lines.push('วันนี้บันทึกครบ ' + CFG.MAX_PER_DAY + ' แก้วแล้ว 😅 พักก่อนนะ');
  } else if (delta < 0) {
    lines.push(r.diff ? '↩️ ยกเลิก 1 แก้วแล้ว' : 'วันนี้ยังไม่มีแก้วให้ยกเลิก');
  } else if (n === G) {
    lines.push('🎉 ครบ ' + G + ' แก้วแล้ววันนี้! Keep Your Day Fresh');
    if (r.streak >= 2) lines.push('🔥 ดื่มครบติดต่อกัน ' + r.streak + ' วัน');
  } else if (n > G) {
    lines.push('💪 เกินเป้าแล้ว วันนี้ ' + n + ' แก้ว เก่งมาก!');
  } else {
    lines.push(pick(['💧 เยี่ยม! ', '💧 สดชื่น! ', '💧 ดีมาก! ', '💧 เก่งมาก! ']) + 'วันนี้ ' + n + '/' + G + ' แก้ว');
    if (G - n <= 2) lines.push('อีกแค่ ' + (G - n) + ' แก้วก็ครบแล้ว');
  }
  lines.push(bar(n));
  if (r.campus.cups > 0) lines.push('\nวันนี้ชาวมหิดลดื่มน้ำไปแล้ว ' + fmtN(r.campus.cups) + ' แก้ว 🌏');
  const quick = [QR_DRINK(), QR_MAP(), QR_STATS()];
  if (n > 0) quick.push(QR_UNDO());
  return textMsg(lines.join('\n'), quick);
}

function statsMsg(userId) {
  const u = readUser(userId), G = CFG.GOAL, today = dateStr(0);
  const todayCups = u.date === today ? u.cups : 0;
  const campus = campusToday();
  const lines = [
    '📊 สถิติของฉัน',
    'วันนี้: ' + todayCups + '/' + G + ' แก้ว',
    bar(todayCups),
    '',
    '🔥 ต่อเนื่องตอนนี้: ' + streakOf(u.history) + ' วัน (สูงสุด ' + u.best + ' วัน)',
    '💧 รวมทั้งหมด: ' + fmtN(u.total) + ' แก้ว',
    '',
    '🌏 วันนี้ทั้งมหาลัย: ' + fmtN(campus.cups) + ' แก้ว จาก ' + fmtN(campus.users) + ' คน',
  ];
  return textMsg(lines.join('\n'), [QR_DRINK(), QR_MAP()]);
}

function infoMsg() {
  return textMsg([
    '💧 MU Hydrate — Keep Your Day Fresh',
    '',
    'วิธีใช้',
    '• ดื่มน้ำ 1 แก้ว → กด "ดื่มแล้ว +1" ที่เมนูด้านล่าง',
    '• เมนูจะแสดงความคืบหน้าของคุณ และเริ่มนับใหม่ทุกเที่ยงคืน',
    '• กด "แผนที่" เพื่อหาจุดเติมน้ำใกล้ตัว พกขวดมาเติมได้ฟรี',
    '• พิมพ์ "สถิติ" ดูสถิติ · "ยกเลิก" ลบ 1 แก้ว',
  ].join('\n'));
}

function mapMsg() { return textMsg('🗺️ เปิดแผนที่จุดเติมน้ำ ม.มหิดล ศาลายา\n' + CFG.LIFF_URL, [QR_DRINK(), QR_STATS()]); }
function helpMsg() { return textMsg('พิมพ์ได้: ดื่มน้ำ · ยกเลิก · สถิติ · แผนที่ · ข้อมูล · ลบข้อมูล\nหรือกดปุ่มที่เมนูด้านล่างได้เลย 👇', [QR_DRINK(), QR_MAP(), QR_STATS()]); }
function welcomeMsg() {
  return textMsg('สวัสดี! 💧 ยินดีต้อนรับสู่ MU Hydrate\nดื่มน้ำ 1 แก้ว กด "ดื่มแล้ว +1" ที่เมนูด้านล่าง แล้วมาดื่มให้ครบ ' + CFG.GOAL + ' แก้วด้วยกันนะ\n\nกด "แผนที่" เพื่อหาจุดเติมน้ำฟรีใกล้ตัว', [QR_DRINK(), QR_MAP()]);
}

/* =====================================================================
   5) ติดตั้ง — รันครั้งเดียว (หรือรันซ้ำเมื่อเปลี่ยนรูป Rich Menu)
   ===================================================================== */
function setup() {
  accessToken();   // เช็กก่อนว่าใส่ CHANNEL_ID / CHANNEL_SECRET ถูก (ไม่ถูกจะหยุดพร้อมบอกสาเหตุ)
  ensureSheets();

  // ลบ Rich Menu ชุดเก่าที่สคริปต์นี้เคยสร้าง (กันซ้ำเวลารัน setup ใหม่)
  menuIds().forEach(function (id) { try { lineApi('delete', '/v2/bot/richmenu/' + id); } catch (e) { /* ลบไปแล้ว */ } });

  const W = 2500, H = 843, third = Math.round(W / 3), ids = [];
  for (let i = 0; i <= CFG.GOAL; i++) {
    const menu = {
      size: { width: W, height: H },
      selected: true,   // เปิดเมนูไว้ตั้งแต่เข้าแชท
      name: 'mu-hydrate-' + i,
      chatBarText: i >= CFG.GOAL ? '💧 ครบ ' + CFG.GOAL + ' แก้ว!' : '💧 วันนี้ ' + i + '/' + CFG.GOAL,
      areas: [
        { bounds: { x: 0, y: 0, width: third, height: H }, action: { type: 'postback', data: 'info', displayText: 'ข้อมูล' } },
        { bounds: { x: third, y: 0, width: W - 2 * third, height: H }, action: { type: 'uri', uri: CFG.LIFF_URL } },
        { bounds: { x: W - third, y: 0, width: third, height: H }, action: { type: 'postback', data: 'drink', displayText: 'ดื่มน้ำแล้ว 💧' } },
      ],
    };
    const id = lineApi('post', '/v2/bot/richmenu', menu).richMenuId;
    const img = UrlFetchApp.fetch(CFG.IMAGE_BASE + i + '.jpg').getBlob().setContentType('image/jpeg');
    lineApi('post', '/v2/bot/richmenu/' + id + '/content', img, 'https://api-data.line.me');
    ids.push(id);
  }
  props().setProperty('RICHMENU_IDS', JSON.stringify(ids));
  lineApi('post', '/v2/bot/user/all/richmenu/' + ids[0]);   // เมนูเริ่มต้นของทุกคน = 0/8

  // รีเซ็ตทุกวันช่วง 00:00–01:00 (Apps Script เลือกเวลาในชั่วโมงนั้นเอง)
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'resetDaily') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('resetDaily').timeBased().atHour(0).everyDays(1).inTimezone(CFG.TZ).create();

  // เมนูรายคนเดิมชี้ไปที่เมนูชุดเก่าที่ลบแล้ว → ล้างค่า menu ให้ทุกคนเริ่มที่เมนูเริ่มต้น
  const sh = sheet('users'), last = sh.getLastRow();
  if (last >= 2) sh.getRange(2, 6, last - 1, 1).setValue(0);
  console.log('setup เสร็จ: สร้าง Rich Menu ' + ids.length + ' แบบ');
}

function ensureSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  // รหัสผู้ใช้เก็บเป็นข้อความ · วันที่เก็บเป็นตัวเลข 20261225 (ดู cellDate)
  [['users', USER_COLS, 'A:A', 'B:B'], ['daily', ['date', 'cups', 'users'], null, 'A:A']].forEach(function (s) {
    let sh = ss.getSheetByName(s[0]);
    if (!sh) {
      sh = ss.insertSheet(s[0]);
      sh.getRange(1, 1, 1, s[1].length).setValues([s[1]]);
      sh.setFrozenRows(1);
    }
    if (s[2]) sh.getRange(s[2]).setNumberFormat('@');
    sh.getRange(s[3]).setNumberFormat('0');
  });
}
