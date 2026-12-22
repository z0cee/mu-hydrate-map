/* =====================================================================
   1) ข้อมูลจุดเติมน้ำ (แก้ไข/เพิ่มได้ที่นี่)
   ---------------------------------------------------------------------
   1 อาคาร = 1 หมุด, แต่ละอาคารมี points[] = จุดย่อย/ชั้น
   ฟิลด์ของอาคาร:
     id, name (ไทย), en (อังกฤษ)
     access : 'open'    = บุคคลทั่วไปเข้าได้
              'hours'   = บุคคลทั่วไป · เฉพาะเวลาทำการอาคาร
              'limited' = เฉพาะกลุ่ม (ใส่ accessText อธิบายเพิ่ม)
     lat,lng (ไม่ใส่ก็ได้ ระบบจะใช้ค่าเฉลี่ยพิกัดของ points)
   ฟิลด์ของจุดย่อย:
     floor  : เลขชั้น (0 = ชั้น G, null = ไม่ระบุชั้น)
     tab    : ชื่อปุ่ม (ไม่ใส่ = "ชั้น X")
     where  : จุดสังเกต
     count  : จำนวนเครื่อง (ค่าเริ่มต้น 1)
     type   : ประเภทเครื่อง/ระบบกรอง
     status : 'ok' ใช้งานได้ | 'repair' ปิดปรับปรุง | 'broken' ชำรุด/เสีย
     hours  : '08:00-17:00' หรือ '24h'
     days   : 'all' (ตามที่สำรวจ) | 'daily' (ระบุว่าทุกวัน) | 'weekdays' (จ.–ศ.)
     weekend: เวลาเปิดเสาร์–อาทิตย์ (ถ้ามี) เช่น '06:00-18:00'
     lat,lng: พิกัด (ทศนิยม)
     date   : วันที่สำรวจ (วว/ดด/ปป พ.ศ.)
     photos : ['images/xxx.jpg', 'https://...'] ใส่ได้หลายรูป
     note   : หมายเหตุ (ถ้ามี)
   ---------------------------------------------------------------------
   สถานที่ที่สำรวจแล้ว "ไม่พบ/เข้าไม่ได้" (ไม่ได้ปักหมุด):
     เรือนไทย, พิพิธภัณฑ์ดนตรี วิทยาลัยดุริยางคศิลป์ (เฉพาะ นศ.ดุริยางค์),
     พิพิธภัณฑ์ดนตรีอุษาคเนย์, โรงพยาบาลสัตว์ประศุอาทร,
     ศูนย์สัตว์ทดลองแห่งชาติ (สถานที่ราชการ), อาคารกายวิทยาทาน,
     อาคารอเนกประสงค์, สถาบันสิทธิมนุษยชนและสันติศึกษา, โรงเรียนพยาบาลรามาธิบดี
   ===================================================================== */
const IMG = 'images/';

const BUILDINGS = [
  { id:'mlc', name:'ศูนย์การเรียนรู้มหิดล (MLC)', en:'Mahidol Learning Center', access:'open', points:[
    { floor:1, tab:'ใกล้ 7-Eleven', where:'บันไดหลังดอกกันภัย ใกล้ 7-Eleven', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'24h', lat:13.79413, lng:100.32109, date:'16/11/69', photos:[IMG+'p06_1.jpg'] },
    { floor:1, tab:'จุดเก็บภาชนะ', where:'ใกล้จุดเก็บภาชนะ ชั้น 1', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'06:00-19:00', lat:13.79347, lng:100.32115, date:'16/11/69', photos:[IMG+'p06_2.jpg'] },
    { floor:1, tab:'ตรงข้ามร้านอาหาร 1', where:'ตรงบันไดชั้น 1 ตรงข้ามร้านอาหาร', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'06:00-19:00', lat:13.79351, lng:100.32124, date:'16/11/69', photos:[IMG+'p07_1.jpg'] },
    { floor:1, tab:'ตรงข้ามร้านอาหาร 2', where:'ตรงบันไดชั้น 1 ตรงข้ามร้านอาหาร (อีกฝั่ง)', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'06:00-19:00', lat:13.79353, lng:100.32123, date:'16/11/69', photos:[IMG+'p07_2.jpg'] },
  ]},
  { id:'dorm11', name:'หอพักนักศึกษา บ้านมหิดล หอ 11', en:'Bann Sri Trang (Dorm 11)', access:'limited', accessText:'พื้นที่หอพัก', points:[
    { floor:1, where:'บริเวณจุดซักผ้าใต้หอ 11', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'24h', lat:13.79489, lng:100.31946, date:'13/11/69', photos:[IMG+'p01_2.jpg'] },
  ]},
  { id:'dorm10', name:'หอพักนักศึกษา บ้านมหิดล หอ 10', en:'Bann Leelawadee (Dorm 10)', access:'limited', accessText:'พื้นที่หอพัก', points:[
    { floor:1, tab:'ใต้บันได', where:'บริเวณด้านข้างใต้บันไดหอ 10', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'24h', lat:13.79445, lng:100.32065, date:'13/11/69', photos:[IMG+'p02_1.jpg'] },
    { floor:1, tab:'ห้อง MU BLS', where:'บริเวณห้อง MU BLS Training Center ใต้หอ 10', type:'Oasis (ตู้เติมน้ำต่อท่อ)', status:'repair', hours:'24h', lat:13.79487, lng:100.31986, date:'13/11/69', photos:[IMG+'p01_3.jpg'] },
  ]},
  { id:'badminton', name:'อาคารแบดมินตัน', en:'Badminton Building', access:'open', points:[
    { floor:1, where:'เข้าอาคารมาแล้วจะอยู่ทางซ้ายมือ', type:'ตู้กดน้ำแบบต่อท่อประปา', hours:'07:00-20:00', days:'daily', lat:13.797500, lng:100.319375, date:'11/11/69', photos:[IMG+'p01_1.jpg'] },
  ]},
  { id:'soccer', name:'สนามฟุตบอล', en:'Soccer Field', access:'open', points:[
    { floor:null, tab:'ข้างสนาม', where:'บริเวณสนามฟุตบอล (ใกล้ห้องล็อกเกอร์)', type:'ระบบกรองแบบท่อประปา', hours:'08:00-18:00', lat:13.79343, lng:100.31773, date:'20/12/69', photos:[IMG+'p40_1.jpg'] },
  ]},
  { id:'sireeruk', name:'อุทยานธรรมชาติวิทยาสิรีรุกขชาติ', en:'Sireeruckhachati Nature Learning Park', access:'open', points:[
    { floor:null, tab:'หน้าห้องน้ำ', where:'บริเวณหน้าห้องน้ำ', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'08:00-18:00', lat:13.79132, lng:100.32022, date:'20/12/69', photos:[IMG+'p39_1.jpg'] },
  ]},
  { id:'sport', name:'วิทยาลัยวิทยาศาสตร์และเทคโนโลยีการกีฬา', en:'College of Sports Science and Technology', access:'hours', points:[
    { floor:1, tab:'ข้างตู้ 7-Eleven', where:'ทางเข้าคณะ ข้างตู้ 7-Eleven', type:'ระบบกรองน้ำประปา', hours:'08:30-20:00', lat:13.79552, lng:100.32091, date:'17/11/69', photos:[IMG+'p37_2.jpg'] },
    { floor:1, tab:'จุดที่ 2', where:'ภายในคณะ (หน้าห้องน้ำ)', type:'ระบบกรองน้ำประปา', hours:'08:30-20:00', lat:13.79551, lng:100.32132, date:'17/11/69', photos:[IMG+'p38_1.jpg'] },
  ]},
  { id:'badhanatala', name:'อาคารสิ่งแวดล้อมพัฒนดล', en:'Badhanatala Building', access:'hours', points:[
    { floor:1, where:'ใกล้ห้องน้ำ ลิฟต์ บันไดหนีไฟ', type:'ระบบกรองแบบท่อประปา', status:'broken', hours:'08:00-18:00', lat:13.79483, lng:100.32161, date:'17/11/69', photos:[IMG+'p30_1.jpg'] },
    { floor:2, where:'ใกล้ห้องน้ำ ลิฟต์ บันไดหนีไฟ', type:'ตู้กดแบบต่อท่อประปา', hours:'08:00-18:00', lat:13.79479, lng:100.32159, date:'17/11/69', photos:[IMG+'p31_1.jpg'] },
    { floor:3, where:'ใกล้ห้องน้ำ ลิฟต์ บันไดหนีไฟ', type:'ระบบกรองแบบท่อประปา', hours:'08:00-18:00', lat:13.79513, lng:100.32122, date:'17/11/69', photos:[IMG+'p32_1.jpg'] },
    { floor:4, where:'ใกล้ห้องน้ำ ลิฟต์ บันไดหนีไฟ', type:'ระบบกรองแบบท่อประปา', hours:'08:00-18:00', lat:13.79513, lng:100.32122, date:'17/11/69', photos:[IMG+'p33_1.jpg'] },
  ]},
  { id:'siriwit', name:'อาคารสิริวิทยา', en:'Siriwitthaya Building', access:'hours', points:[
    { floor:1, tab:'ชั้น 1 · จุดที่ 1', where:'ข้างหน้าห้องน้ำ ฝั่งห้องน้ำหญิง ชั้น 1', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'07:30-18:30', lat:13.79713, lng:100.32117, date:'16/11/69', photos:[IMG+'p14_1.jpg'] },
    { floor:1, tab:'ชั้น 1 · จุดที่ 2', where:'ข้างหน้าห้องน้ำ ฝั่งห้องน้ำหญิง ชั้น 1', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'07:30-18:30', lat:13.79725, lng:100.32107, date:'16/11/69', photos:[IMG+'p14_2.jpg'] },
  ]},
  { id:'pt', name:'คณะกายภาพบำบัด', en:'Faculty of Physical Therapy', access:'hours', points:[
    { floor:1, where:'เข้าประตู เดินผ่านจุดประชาสัมพันธ์ เมื่อเห็นลิฟต์แล้วเลี้ยวซ้าย', type:'ระบบกรองแบบท่อประปา', hours:'08:30-16:30', lat:13.79754, lng:100.32193, date:'12/11/69', photos:[IMG+'p03_1.jpg'] },
    { floor:2, where:'ขึ้นลิฟต์ จะอยู่ทางซ้ายมือ', type:'ระบบกรองแบบท่อประปา', hours:'08:30-16:30', lat:13.79764, lng:100.32223, date:'12/11/69', photos:[IMG+'p03_2.jpg'] },
    { floor:3, where:'ขึ้นลิฟต์ จะอยู่ทางซ้ายมือ', type:'ระบบกรองแบบท่อประปา', hours:'08:30-16:30', lat:13.79762, lng:100.32229, date:'12/11/69', photos:[IMG+'p04_1.jpg'] },
    { floor:4, where:'ขึ้นลิฟต์ จะอยู่ทางซ้ายมือ', type:'ระบบกรองแบบท่อประปา', hours:'08:30-16:30', lat:13.79761, lng:100.32229, date:'12/11/69', photos:[IMG+'p04_2.jpg'] },
    { floor:5, where:'ขึ้นลิฟต์ จะอยู่ทางซ้ายมือ', type:'ระบบกรองแบบท่อประปา', hours:'08:30-16:30', lat:13.79753, lng:100.32218, date:'12/11/69', photos:[IMG+'p05_1.jpg'] },
    { floor:6, where:'ขึ้นลิฟต์ จะอยู่ทางซ้ายมือ', type:'ระบบกรองแบบท่อประปา', hours:'08:30-16:30', lat:13.79757, lng:100.32218, date:'12/11/69', photos:[IMG+'p05_2.jpg'] },
  ]},
  { id:'mt', name:'คณะเทคนิคการแพทย์', en:'Faculty of Medical Technology', access:'hours', points:[
    { floor:1, where:'บริเวณโรงอาหาร ชั้น 1', type:'ตู้กดแบบต่อท่อประปา', hours:'08:30-16:30', lat:13.79877, lng:100.32265, date:'13/11/69', photos:[IMG+'p05_3.jpg'] },
  ]},
  { id:'ipsr', name:'สถาบันวิจัยประชากรและสังคม', en:'Institute for Population and Social Research', access:'hours', points:[
    { floor:1, tab:'ห้อง 111', where:'ห้อง 111 ห้องอาหารประชากาแฟ (ขวามือของอาคาร)', type:'ตู้กดแบบต่อท่อประปา', hours:'08:30-16:30', days:'weekdays', lat:13.79710, lng:100.32492, date:'13/11/69', photos:[IMG+'p19_2.jpg'] },
    { floor:1, tab:'ห้อง 102', where:'ห้อง 102 (ซ้ายมือของตัวอาคาร)', type:'ตู้กดแบบตั้งพื้น', hours:'08:30-16:30', lat:13.79728, lng:100.32455, date:'13/11/69', photos:[IMG+'p20_1.jpg'] },
  ]},
  { id:'mb', name:'สถาบันชีววิทยาศาสตร์โมเลกุล', en:'Institute of Molecular Biosciences', access:'hours', points:[
    { floor:1, where:'ห้อง B101 (บริเวณห้องอาหาร)', type:'ตู้กดแบบถังคว่ำ', hours:'05:00-23:00', lat:13.79736, lng:100.32607, date:'13/11/69', photos:[IMG+'p20_2.jpg'] },
  ]},
  { id:'eng1', name:'คณะวิศวกรรมศาสตร์ อาคาร 1', en:'Faculty of Engineering Building 1', access:'hours', points:[
    // TODO: พิกัดในข้อมูลสำรวจซ้ำกับสำนักงานอธิการบดี (13.79475, 100.32526)
    //       ตอนนี้ใช้จุดกึ่งกลางอาคารจาก OpenStreetMap แทน (เทียบกับแผนที่ ม.มหิดล แล้ว = อาคารหมายเลข 4 ถูกตึก)
    //       ถ้าอยากให้หมุดตรงตำแหน่งตู้เป๊ะ (สนามเปตอง) ให้ยืนที่ตู้แล้วจดพิกัดจาก Google Maps มาแก้
    { floor:1, where:'สนามเปตอง ทางเดินไปโรงอาหาร', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'08:00-18:00', lat:13.79602, lng:100.32485, date:'17/11/69', photos:[IMG+'p26_1.jpg'], note:'พิกัดโดยประมาณ (กึ่งกลางอาคาร)' },
  ]},
  { id:'eng2', name:'คณะวิศวกรรมศาสตร์ อาคาร 2', en:'Faculty of Engineering Building 2', access:'hours', points:[
    { floor:1, where:'หลังสนามวอลเลย์บอล', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-18:00', lat:13.79579, lng:100.32380, date:'17/11/69', photos:[IMG+'p27_1.jpg'] },
  ]},
  { id:'eng3', name:'คณะวิศวกรรมศาสตร์ อาคาร 3', en:'Faculty of Engineering Building 3', access:'hours', points:[
    { floor:1, where:'ข้าง 7-Eleven ใกล้ห้องน้ำ', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-18:00', lat:13.79616, lng:100.32619, date:'17/11/69', photos:[IMG+'p28_1.jpg'] },
    { floor:3, where:'หน้าห้องวิชาภาค BME', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-18:00', lat:13.79619, lng:100.32659, date:'17/11/69', photos:[IMG+'p29_1.jpg'] },
  ]},
  { id:'president', name:'สำนักงานอธิการบดี', en:'Office of the President', access:'hours', points:[
    { floor:1, tab:'ชั้น 1 · ฝั่งตะวันออก', where:'ชั้น 1 ฝั่งตะวันออก', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'08:00-18:00', lat:13.79475, lng:100.32526, date:'17/11/69', photos:[IMG+'p21_1.jpg'] },
    { floor:1, tab:'ชั้น 1 · ฝั่งตะวันตก', where:'ชั้น 1 ฝั่งตะวันตก', type:'Oasis (ตู้เติมน้ำต่อท่อ)', hours:'08:00-18:00', lat:13.79407, lng:100.32534, date:'17/11/69', photos:[IMG+'p22_1.jpg'] },
  ]},
  { id:'library', name:'หอสมุดและคลังความรู้ มหาวิทยาลัยมหิดล', en:'Library and Knowledge Center', access:'hours', points:[
    { floor:1, where:'โซน E-Lecture (โต๊ะคอมวงกลม)', type:'ระบบกรองแบบท่อประปา', hours:'08:00-18:00', lat:13.79421, lng:100.32425, date:'17/11/69', photos:[IMG+'p23_1.jpg'] },
    { floor:2, where:'ใกล้ห้องน้ำหญิง', type:'ระบบกรองแบบท่อประปา', hours:'08:00-18:00', lat:13.79407, lng:100.32414, date:'17/11/69', photos:[IMG+'p24_1.jpg'] },
    { floor:3, where:'ใกล้ห้องน้ำผู้พิการ', type:'ระบบกรองแบบท่อประปา', hours:'08:00-18:00', lat:13.79413, lng:100.32426, date:'17/11/69', photos:[IMG+'p25_1.jpg'] },
  ]},
  { id:'lt1', name:'อาคารบรรยายรวม 1', en:'Lecture Theater 1', access:'hours', points:[
    { floor:2, where:'ชั้น 2 ติดห้องน้ำฝั่งขวา', count:2, type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79367, lng:100.32488, date:'16/11/69', photos:[IMG+'p15_1.jpg'] },
  ]},
  { id:'lt2', name:'อาคารบรรยายรวม 2', en:'Lecture Theater 2', access:'hours', points:[
    { floor:2, where:'ชั้น 2 ติดห้องน้ำฝั่งขวา', count:2, type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79377, lng:100.32328, date:'16/11/69', photos:[IMG+'p15_2.jpg'] },
  ]},
  { id:'sci1', name:'คณะวิทยาศาสตร์ อาคาร 1', en:'Faculty of Science Building 1', access:'hours', points:[
    { floor:1, where:'หน้าห้องน้ำ ชั้น 1', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79311, lng:100.32370, date:'16/11/69', photos:[IMG+'p08_1.jpg'] },
    { floor:2, where:'หน้าห้องน้ำ ชั้น 2', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79304, lng:100.32371, date:'16/11/69', photos:[IMG+'p08_2.jpg'] },
  ]},
  { id:'sci2', name:'คณะวิทยาศาสตร์ อาคาร 2', en:'Faculty of Science Building 2', access:'hours', points:[
    { floor:1, where:'หน้าห้องน้ำ ชั้น 1', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79204, lng:100.32369, date:'16/11/69', photos:[IMG+'p09_1.jpg'] },
    { floor:2, where:'หน้าห้องน้ำ ชั้น 2', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79239, lng:100.32367, date:'16/11/69', photos:[IMG+'p09_2.jpg'] },
  ]},
  { id:'sci3', name:'คณะวิทยาศาสตร์ อาคาร 3', en:'Faculty of Science Building 3', access:'hours', points:[
    { floor:2, where:'ตรงข้ามห้อง SC3-204', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79280, lng:100.32273, date:'16/11/69', photos:[IMG+'p10_1.jpg'] },
    { floor:null, tab:'หน้า LAB-3', where:'ตรงข้ามห้อง LAB-3 (ไม่ระบุชั้น)', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79286, lng:100.32261, date:'16/11/69', photos:[IMG+'p10_2.jpg'] },
    { floor:4, where:'ตรงข้ามลิฟต์ ชั้น 4', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79282, lng:100.32270, date:'16/11/69', photos:[IMG+'p11_1.jpg'] },
  ]},
  { id:'sci4', name:'คณะวิทยาศาสตร์ อาคาร 4', en:'Faculty of Science Building 4', access:'hours', points:[
    { floor:2, where:'ชั้น 2', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79227, lng:100.32248, date:'16/11/69', photos:[IMG+'p11_2.jpg'] },
    { floor:3, where:'ตรงหน้าห้อง LAB', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79233, lng:100.32253, date:'16/11/69', photos:[IMG+'p12_1.jpg'] },
    { floor:4, tab:'ชั้น 4 · หน้า LAB', where:'ตรงหน้าห้อง LAB', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79220, lng:100.32250, date:'16/11/69', photos:[IMG+'p12_2.jpg'] },
    { floor:4, tab:'ชั้น 4 · ใกล้ห้องน้ำ', where:'ตรงข้ามห้อง LAB ก่อนถึงห้องน้ำ', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'08:00-17:00', lat:13.79252, lng:100.32214, date:'16/11/69', photos:[IMG+'p13_1.jpg'] },
  ]},
  { id:'socsci', name:'คณะสังคมศาสตร์และมนุษยศาสตร์', en:'Faculty of Social Sciences and Humanities', access:'hours', points:[
    { floor:1, where:'โรงอาหารคณะ ชั้น 1', count:2, type:'ตู้น้ำร้อน-น้ำเย็นตั้งพื้น ต่อตรงท่อประปา', hours:'06:00-15:00', days:'weekdays', lat:13.793074, lng:100.325126, date:'17/11/69', photos:[IMG+'p41_1.jpg'] },
  ]},
  { id:'muic', name:'วิทยาลัยนานาชาติ (อาคารเก่า)', en:'MUIC (Old Building)', access:'hours', points:[
    { floor:1, where:'ชั้น 1', count:2, type:'ตู้น้ำร้อน-น้ำเย็นตั้งพื้น ต่อตรงท่อประปา', hours:'08:00-18:00', days:'weekdays', lat:13.792610, lng:100.326070, date:'17/11/69', photos:[IMG+'p42_1.jpg'] },
    { floor:2, tab:'ชั้น 2 · Hall of Fame', where:'ฝั่ง HALL OF FAME', type:'ตู้น้ำเย็นตั้งพื้น แบบถังน้ำคว่ำด้านบน', hours:'08:00-18:00', days:'weekdays', lat:13.792671, lng:100.326102, date:'17/11/69', photos:[IMG+'p43_1.jpg'] },
    // TODO: 2 จุดด้านล่างยังไม่มีพิกัดในข้อมูล — ใช้พิกัดประมาณในอาคาร (เทียบแผนที่ ม.มหิดล แล้ว = อาคารหมายเลข 20 ถูกตึก)
    { floor:2, tab:'ชั้น 2 · Atrium 1', where:'ฝั่ง ATRIUM CANTEEN', type:'ตู้น้ำเย็นตั้งพื้น ต่อท่อประปาโดยตรง', hours:'08:00-18:00', days:'weekdays', lat:13.79265, lng:100.32608, date:'17/11/69', photos:[IMG+'p44_1.jpg'], note:'พิกัดโดยประมาณ' },
    { floor:2, tab:'ชั้น 2 · Atrium 2', where:'ฝั่ง ATRIUM CANTEEN (ตู้ Refill Don\'t Landfill)', type:'ตู้เติมน้ำดื่ม ต่อท่อประปาโดยตรง', hours:'08:00-18:00', days:'weekdays', lat:13.79265, lng:100.32608, date:'17/11/69', photos:[IMG+'p45_1.jpg'], note:'พิกัดโดยประมาณ' },
  ]},
  { id:'muic2', name:'วิทยาลัยนานาชาติ (อาคารใหม่)', en:'MUIC (New Building) – Food Court', access:'hours', points:[
    { floor:1, tab:'ฝั่ง 7-Eleven', where:'ชั้น 1 FOOD COURT ฝั่ง 7-Eleven', count:2, type:'ตู้น้ำร้อน-น้ำเย็นตั้งพื้น ต่อท่อประปาโดยตรง', hours:'08:00-18:00', days:'weekdays', lat:13.790864, lng:100.326378, date:'17/11/69', photos:[IMG+'p47_1.jpg', IMG+'p46_1.jpg'] },
    { floor:1, tab:'ฝั่ง Food Court', where:'ชั้น 1 FOOD COURT ฝั่ง FOOD COURT', type:'ตู้เติมน้ำดื่มแบบเซ็นเซอร์ (เติมขวด) ต่อท่อประปา', hours:'08:00-18:00', days:'weekdays', lat:13.790502, lng:100.326219, date:'17/11/69', photos:[IMG+'p48_1.jpg'] },
    { floor:1, tab:"ฝั่ง D'ORO", where:"ชั้น 1 FOOD COURT ฝั่งร้าน D'ORO EST 1999", type:'ตู้น้ำร้อน-น้ำเย็นตั้งพื้น ต่อท่อประปาโดยตรง', hours:'08:00-18:00', days:'weekdays', lat:13.790240, lng:100.326436, date:'17/11/69', photos:[IMG+'p50_1.jpg'] },
    { floor:1, tab:'ฝั่ง U-STORE', where:'ชั้น 1 FOOD COURT ฝั่ง U-STORE', type:'ตู้น้ำร้อน-น้ำเย็นตั้งพื้น ต่อท่อประปาโดยตรง', hours:'08:00-18:00', days:'weekdays', lat:13.790201, lng:100.326375, date:'17/11/69', photos:[IMG+'p51_1.jpg'] },
  ]},
  { id:'nursing', name:'คณะพยาบาลศาสตร์', en:'Faculty of Nursing', access:'hours', points:[
    { floor:1, tab:'โรงอาหาร', where:'โรงอาหารคณะพยาบาลศาสตร์', count:2, type:'ตู้กดน้ำตั้งพื้น ต่อท่อน้ำตรง 2 ก๊อก (ร้อน-เย็น)', hours:'08:00-18:00', days:'weekdays', lat:13.789107, lng:100.325611, date:'17/11/69', photos:[IMG+'p52_1.jpg'], note:'จำนวนเครื่องนับจากรูปถ่าย' },
  ]},
  { id:'rilca', name:'สถาบันวิจัยภาษาและวัฒนธรรมเอเชีย', en:'Research Institute for Languages and Cultures of Asia', access:'hours', points:[
    { floor:1, where:'ชั้น 1 ตรงไปผ่านห้องสมุด', type:'ตู้กดน้ำร้อน-เย็น แบบต่อท่อกรองในตัว', hours:'08:30-16:30', days:'weekdays', lat:13.7913677, lng:100.3229665, date:'13/11/69', photos:[IMG+'p16_1.jpg'] },
  ]},
  { id:'musicA', name:'วิทยาลัยดุริยางคศิลป์ อาคารภูมิพลสังคีต A', en:'College of Music – Building A', access:'hours', points:[
    { floor:0, where:'ชั้น G บริเวณโรงอาหาร', type:'ตู้ทำน้ำเย็นแบบต่อท่อกรอง', hours:'06:00-18:00', days:'weekdays', lat:13.7889341, lng:100.3246795, date:'9/11/69', photos:[IMG+'p19_1.jpg'] },
    { floor:1, where:'ชั้น 1', type:'ตู้กดน้ำแบบถังล่าง', hours:'06:00-18:00', days:'weekdays', lat:13.7890592, lng:100.3248860, date:'9/11/69', photos:[IMG+'p18_1.jpg'] },
  ]},
  { id:'musicC', name:'วิทยาลัยดุริยางคศิลป์ อาคารภูมิพลสังคีต C', en:'College of Music – Building C', access:'hours', points:[
    { floor:null, tab:'จุดเติมน้ำ', where:'อาคารภูมิพลสังคีต C', type:'ตู้กดน้ำแบบถังล่าง', hours:'06:00-18:00', days:'weekdays', lat:13.7886918, lng:100.3241729, date:'9/11/69', photos:[IMG+'p17_1.jpg'] },
  ]},
  { id:'vet', name:'คณะสัตวแพทยศาสตร์', en:'Faculty of Veterinary Science', access:'hours', points:[
    { floor:2, where:'โรงอาหาร ชั้น 2', count:2, type:'ตู้กดน้ำแบบต่อท่อประปา', hours:'07:00-14:00', days:'weekdays', lat:13.79844, lng:100.31711, date:'9/11/69', photos:[IMG+'p34_1.jpg'] },
  ]},
  { id:'religion', name:'วิทยาลัยศาสนศึกษา', en:'College of Religious Studies', access:'hours', points:[
    { floor:1, tab:'ชั้น 1 · ทางเข้า', where:'ชั้น 1 ตรงทางเข้า', type:'ตู้กดน้ำแบบถังคว่ำ', hours:'06:00-19:00', days:'weekdays', weekend:'06:00-18:00', lat:13.79839, lng:100.31841, date:'8/11/69', photos:[IMG+'p34_2.jpg'] },
    { floor:1, tab:'ชั้น 1 · หน้าลิฟต์', where:'ชั้น 1 หน้าลิฟต์', type:'ตู้กดน้ำแบบถังคว่ำ', hours:'06:00-18:00', days:'weekdays', lat:13.79873, lng:100.31867, date:'8/11/69', photos:[IMG+'p34_3.jpg'] },
    { floor:2, where:'หน้าลิฟต์', type:'ตู้กดน้ำแบบถังคว่ำ', hours:'06:00-18:00', days:'weekdays', lat:13.79873, lng:100.31867, date:'8/11/69', photos:[IMG+'p35_1.jpg'] },
    { floor:3, where:'หน้าลิฟต์', type:'ตู้กดน้ำแบบถังคว่ำ', hours:'06:00-18:00', days:'weekdays', lat:13.79841, lng:100.31870, date:'8/11/69', photos:[IMG+'p35_2.jpg'] },
    { floor:4, where:'หน้าลิฟต์', type:'ตู้กดน้ำแบบถังคว่ำ', hours:'06:00-18:00', days:'weekdays', lat:13.79841, lng:100.31870, date:'8/11/69', photos:[IMG+'p35_3.jpg'] },
  ]},
  { id:'nicfd', name:'สถาบันแห่งชาติเพื่อการพัฒนาเด็กและครอบครัว', en:'National Institute for Child and Family Development', access:'hours', points:[
    { floor:2, where:'หน้าห้องประชาสัมพันธ์', type:'ตู้กดน้ำตั้งพื้น ระบบ UV', hours:'06:00-19:00', days:'weekdays', lat:13.79851, lng:100.31947, date:'8/11/69', photos:[IMG+'p36_1.jpg'] },
    { floor:3, where:'หน้าบันได', type:'ตู้กดน้ำแบบถังคว่ำ', hours:'06:00-19:00', days:'weekdays', lat:13.79858, lng:100.31975, date:'8/11/69', photos:[IMG+'p36_2.jpg'] },
    { floor:4, where:'หน้าเคาน์เตอร์คลินิกวัยทีน', type:'ตู้กดน้ำตั้งพื้น ระบบ UV', hours:'06:00-19:00', days:'weekdays', lat:13.79832, lng:100.31978, date:'8/11/69', photos:[IMG+'p36_3.jpg'] },
    { floor:5, where:'หน้าห้องเตรียมอาหาร (ออกจากลิฟต์เลี้ยวซ้าย)', type:'ตู้กดน้ำตั้งพื้น ระบบ UV', hours:'06:00-19:00', days:'weekdays', lat:13.79826, lng:100.31963, date:'8/11/69', photos:[IMG+'p37_1.jpg'] },
  ]},
];
