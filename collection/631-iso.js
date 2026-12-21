window.pixelBatch("631-iso",[
function(){
const hatmaker_iso = (() => {
  // 帽子仕立て職人　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", s: "#f39964",
    t: "#ffdab3", T: "#ea9647", F: "#fff2ce", J: "#aa5128"
  };
  const maker = { x: -5, y: -3, rows: [
    "....................KKKKKKK......................",
    "...................KHHHHHHHK.....................",
    "..........KKKKKKK.KHOTTOOOOHK....................",
    ".........KHHHHHHHKHTTTTTTOOOHKKKKKK..............",
    "........KHOTTOOOOHTTTTTTTOOOHHHHHHHK.............",
    ".......KHTTTTTTOHTTTTTTTTOOHOTTOOOOHK............",
    "......KHTTTTTTTHOTTTTTTTOOHTTTTTTOOOHK...........",
    ".....KHTTTTTTTTHOOTTTTTOOHTTTTTTTOOOOHK..........",
    "....KHOTTTTTTTOHOOOOOHHHHHTTTTTTTOOOOJHK.........",
    "....KHOOTTTTTOOHOOOHHTTTOOHHTTTTOHHHHHHHK........",
    "....KHOOOOOOOOJHOOHOTTTTTOOJHTTHHTTTOOHHK........",
    "...KHHOOOOOOOOOJHOHTTTTTOOOOHOHOTTTTTOOJHK.......",
    "..KHTHOOOOJJOHHHHHOTTTTTOOOOJHHTTTTTOOOOHK.......",
    ".KHTTTHOOOOHHTTTOOHHOOOOJOOJHHOTTTTTOOOOJHK......",
    ".KHTTTTHJOHOTTTTTOOJHOOOOJJJHHOOOOOOJOOJHHK......",
    "KHOTTTTTHJHTTTTTOOOOHJOOJJJHHHOOOOOOOJJJHHK......",
    "KHOOOOOHHHHHTTTTOOOOJHJJJJHHHJHOJJOOJJJHHK.......",
    "KHOOOHHTTTOOHHOOJOOJHHHHHHHHHHHJJOJJJDHHHK.......",
    ".KHOHOTTTTTOOJHOOJJJHHHHHHttHHHHHHDDDDDDDK.......",
    ".KHJHTTTTTOOOOHOJJJHHtttDttttttttDDtttttDDK......",
    "..KHOTTTTTOOOOJHJJHHHDDDDDDDttttDDttWttttDDK.....",
    "..KHOOOOOOJOOJHHHHHDDtttttttDDtDDttWttttttDDK....",
    "..KHOOOOOOOJJJHHHHtDtttWtttttDtDttWttKKttttDK....",
    "...KHOJJOOJJJDDtttDtttWtttttttDDtWttKKWKtttDK....",
    "...KHJJOJJJJHHHDDDDttWttKKttttDDttttKKKKtttDK....",
    "....KHHHHHHHHHFtsDDtWttKKWKtttDDttttKHHKtttDK....",
    ".....KJHHHHHFsttsDtttttKKKKttttDtttttKKttttDK....",
    ".....KJJJtFFststsDDttttKHHKtttDDDtttttttttDDK....",
    "......KJJttttttssHDtttttKKttttDtDDsstttttDDK.....",
    ".......KJJsttsssHtDtttttttttttDttDDtssstDDK......",
    "........KJJsssHHtttDtssttttttDttssDDDDDDDK.......",
    ".........KHJJHJstttDDttsssttDDsssssHPDPHK........",
    "..........KKHHJJssstPDDDDDDDsHsssHHHHHHK.........",
    "............KKHHHsssssssDsssssHHHHHHHHK..........",
    "............KHKKHHHHssssssssHHHHHHHHKK...........",
    "...........KHHGGKKKKKHHHHHHHHHHHHHKKK............",
    "...........KHHGGGGGGGKKKKKHHHKKKKKOOK............",
    "...........KHGGGGGGGGGMMCCKKKOOOOOOOHK...........",
    "...........KHGGGGGGGGGGGCCCCOOOOOOOOHK...........",
    "...........KHGGGGGGGGGGGGCCOOOOOOOOOOK...........",
    "...........KHGGGGGGGGGGGGGCOOOOOOOOOOHKKKKKK.....",
    "...........KHGGGGGGGGGGGGGGOOOOOOOOOOOKFFFttKK...",
    "...........KHGGGGGGGGGGGGHGHHOOOOOOOOFFFFFFtttK..",
    "...........KHGGGGGGGGGGGGHGYGOOOOOOOFFFFFFFttttK.",
    "..........KHGGGGGGGGGGGGGHGOOOOOOOOtFFFFFFtttttsK",
    "..........KHGGGGGGGGGGGGGHOHHOOOOOOtFFFFFttttttsK",
    "..........KHGYYYGGGGGGGGGHOYGOOOOOOtttttttttttssK",
    "..........KHGGGGYYYYGGGGGHOOOOOOOHHttttttttttssHK",
    "..........KHHHHHGGGGYYYGGHOOOOHHHHHtttttttttssHHK",
    "...........KKHHHHHHHHHGGGHOOHHHHHHTTttttttsssHHK.",
    "...........KKBBBBHHHHHHHHHHHHHHOOOOOOssssssHHHK..",
    "...........KKBBBBBBBHHHHHHHHHOOOOOOOOOOHHHHHKK...",
    "...........KKBBBJJOOOJJKHHHOOOOOOOOOOOOOqKKK.....",
    "...........KKBJOOOTTTTTOJKDOOOOOOOOOOOODqKK......",
    "...........KKJOOOOOOOOOOOJKHOOOOOOOOOHDqqKK......",
    "..........KKOOOOOOOOOOOOOOOKHHOOOOOOHDqqKK.......",
    "..........KKHOOOOOOOOOOOOOqKHHHHHHHHDDqKK........",
    "..........KKDOOOOOOOOOOOODqKKKHHHHHHDKKK.........",
    "..........KKDHOOOOOOOOOHDqqKKKKKKKKKKKK..........",
    "...........KKHHHOOOOOOHDqqKK..KKKKKKK............",
    "............KKHHHHHHHHDDqKK......................",
    ".............KKKHHHHHHDKKK.......................",
    "..............KKKKKKKKKKK........................",
    "................KKKKKKK.........................."
  ] };
  const hat = { x: 27, y: 20, rows: [
    "............KKKKKKKKK............",
    ".........KKKSSSSSSSSSKKK.........",
    ".......KKSSBBSSSSSSSBBSSKK.......",
    "......KSSBBSSBBBBBBBBBBBSSK......",
    ".....KSSBSSBBBBBBBBBBBBBBSSK.....",
    ".....KSBBBBBBBBBBBBBBBBBBBSK.....",
    ".....KBBBBBBBBBBBBBBBBBBBBBK.....",
    ".....KBBBBBBBBBBBBBBBBBBBBBK.....",
    ".....KBBBBBBBBBBBBBBBBBBBBBK.....",
    ".....KDBBBBBBBBBBBBBBBBBBBKK.....",
    ".....KDBBBBBBBBBBBBBBBBBqqKK.....",
    ".....KDBBBBBBBBBBBBBBDDqqqKK.....",
    "....KMMMBBBBBBBBBBBBDDDqqqKK.....",
    "...KMRRRMMBBBBBBBBBBDDDqqMMMK....",
    "...KMRRPPRMMBBBBBBBBDDDMMRRRMK...",
    "...KMRRRRPPRMMMBBBBBMMMRRRRRMK...",
    "...KKMRRRRRPPRRMMMMMRRRRRRRRMK...",
    "..KSSSMMRRRRRRRRRRRRRRRRRRRMSSK..",
    ".KSSBBDBMMRRRRRRRRRRRRRRRMMBBSSK.",
    "KSSBBBDBBBMMMRRRRRRRRRMMMqKBBBSSK",
    "KSSBBBqBBBBBBMMMMMMMMMDqqqKBBBSSK",
    "KBBSBBqqDBBBBBBBBBBBDDDqKKKBBBBBK",
    "KBBBSBBqDDDDBBBBBBBBDqqKKKBBBBBBK",
    "KBBBBSSBBDDDDDDDDDDDqqqKBBBBBBBBK",
    "KDBBBBBSSBBBDDDDDDDDqBBBBBBBBBBKK",
    "KqDBBBBBBSSSSBBBBBBBBBBBBBBBBBKKK",
    "KqqBBBBBBBBBBSSSBBBBBBBBBBBBqqKKK",
    ".KqDDBBBBBBBBBBBBBBBBBBBBBqqKKKK.",
    "..KDDDDBBBBBBBBBBBBBBBDDDDKKKKK..",
    "...KKDDDDDDBBBBBBBBBBDqqqqKKKK...",
    ".....KKDDDDDDDDDDDDDDqqqqqKK.....",
    ".......KKKKDDDDDDDDDDqKKKK.......",
    "...........KKKKKKKKKKK..........."
  ] };
  const plume = { x: 30, y: 7, rows: [
    "...............KK.",
    ".............KKMMK",
    "............KMMRMK",
    "...........KMMRRMK",
    ".........KKMRRRRMK",
    "........KMMRRRRMMK",
    ".......KMMRRRRRMMK",
    "......KMRRRPRFRMMK",
    ".....KMRRRPRFRRMMK",
    ".....KMRRRPRFRMMK.",
    "....KMRRRPRFRRMMK.",
    "....KMRRPRRFRRMMK.",
    "...KMRRPRRFRRRMMK.",
    "...KMRRPRRFRRMMMK.",
    "..KMRRPRRFRRRMMMK.",
    "..KMRPRRFRRRMMMMK.",
    ".KMRRPRRFRRMMMMK..",
    ".KMRRPRFRRRMMMK...",
    ".KMRRPRFRRMMMK....",
    ".KMRRPFRRMMMMMK...",
    "..KRPRFRMMMMMK....",
    "..KRPRFRMMMMK.....",
    "..KRPFRMMMMK......",
    "..KRPFMMMMK.......",
    "..KRPFMMMMK.......",
    "..KRRFMMMK........",
    "..KRFMMMK.........",
    "..KMFMMK..........",
    "..KYYGK...........",
    ".KYYYYGK..........",
    "KYYYYGGOK.........",
    "KGYYGGOOK.........",
    "KGGGGGOHK.........",
    ".KOOOOHK..........",
    "..KHHHK...........",
    "...KKK............"
  ] };
  const finger = { x: 18, y: 35, rows: [
    ".....KKK..............",
    "...KKtttKK...KKKKKKK..",
    "..KFFFFttsKKKtttttssK.",
    ".KFFFFFFttsttttttttsHK",
    "KtFFFFFtttssttttttssHK",
    "KtFFFFtttssstssHHHHHHK",
    "KtttttttsssHHHHHHHHHK.",
    "KstttttssssHHHHKKKKK..",
    "KssttsssssHHKKK.......",
    ".KsssssssHHK..........",
    "..KssssHHHK...........",
    "...KKHHHKK............",
    ".....KKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k=(t+27)%60;
    const insert=pulse(k,3,19,50,58),trim=pulse(k,24,32,36,45);
    const x=-Math.round(9*(1-insert)+trim*3),y=-Math.round(8*(1-insert))+Math.round(trim*5);
    paint(maker);
    paint(hat);
    if(insert>0) paint(plume,3-Math.round(9*(1-insert)),-Math.round(8*(1-insert)));
    stroke(9,34,24+x,41+y,10,"K");
    stroke(9,34,24+x,41+y,8,"A");
    stroke(9,33,24+x,40+y,5,"W");
    paint(finger,x,y);
    return canvas;
  };
})();
return hatmaker_iso;
},
function(){
const puddleghost_iso = (() => {
  // 水たまりのぞき　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#85e6ffab", W: "#fffefd", a: "#202e63",
    c: "#258ee8", p: "#ff90b5", d: "#64ceff", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const pool = { x: -2, y: 37, rows: [
    "......................KKKKKKKKKKKKKKKKKKKKKKKK...............",
    ".................KKKKKQQQQQQQQQQQQQQQQQQQQQQQQKKKK...........",
    ".............KKKKQQQQQcccccdddddddddddddddddddQQQQKKK........",
    ".........KKKKQQQQccccccdddddddddddddddddddddddddddQQQKK......",
    "......KKKQQQQnnnnnnnnndddddddddddddddddddddddddddddddQQK.....",
    ".....KQQQnnnnnnnnnnnnnnnnndddddddddddddddddddddddddddddQKK...",
    "....KQnnnnnnnnnnnnnnncccccccccccccddddddddddddddddddddddQQK..",
    "...KQnnnnnnWWWWWWcccccccccccccccccccccddddddddddddddddddddQK.",
    "..KQnnnnnWWnnnncccccccdddddddddddddcccccddddddddddddddddddQK.",
    ".KQdnnnWWnnnnnccccdddddddddddddddddddddccddddddddddWWWdddddQK",
    "KQddnWWnnnnnncccdddddddddddddddddddddddddcdddddddddddddddddQK",
    "KQdddnnnnnnncccdddddddddddddddddddddddddddcddddWdddddddddddQK",
    "KQddddnnnnnnccddddddddddddddddddddddddddddddddWdddddddddddQK.",
    ".KQddddddnnnccdddddddddddddddddddddddddddddddWddddddddddddQK.",
    "..KQdddddddddnnddddddddddddddddddddddddddddWWnndddddddddccQK.",
    "...KQdddddddddcnnddddddddddddddddddddddddWWnnddddddddddccQK..",
    "....KQQddddddddcdnnddddddddddddddddddddWWnnddddddddddcccQK...",
    ".....KKQcddddddddcdnndddddddddddddddddnnddddddddddcccccQK....",
    ".......KQQccccdddddddnnnnnnnnnnnnnnnnnddddddddcccccccQQK.....",
    "........KKQcccccccccccccccccccccccccccccccccccccccccQKK......",
    "..........KQQQcccccccccccccccccccccccccccccccccccQQQK........",
    "...........KKKQQQcccccccccccccccccccccccccccccQQQKKK.........",
    "..............KKKQQQQQcccccccccccccccccccQQQQQKKK............",
    ".................KKKKKQQQQQQQQQQQQQQQQQQQKKKKK...............",
    "......................KKKKKKKKKKKKKKKKKKK...................."
  ] };
  const neck = { x: 9, y: 14, rows: [
    "...................Q...........",
    "..................QQQ..........",
    "..............QQQQQQQQ.........",
    ".............QccccQQQQQQQQ.....",
    ".............QccccccccccccQQQQ.",
    ".............QccccccccccccccccQ",
    ".............QcccAAAccccccccccQ",
    ".............QcccAAAAAAAccccccQ",
    ".............QcccAAAAAAAAAAcccQ",
    ".............QcccAAAAAAAAAAcccQ",
    ".............QcccAAAAAAAAAAccQ.",
    ".............QcccAAAAAAAAAAccQ.",
    "............QcccAnAAAAAAAAAccQ.",
    "............QcccAnAAAAAAAAAccQ.",
    "............QcccAnAAAAAAAAAccQ.",
    "............QcccAnAAAAAAAAcccQ.",
    "............QcccAnAAAAAAAAcccQ.",
    "............QcccWAAAAAAAAAcccQ.",
    "............QccAWAAAAAAAAAccQ..",
    "............QccWnAAAAAAAAAccQ..",
    "............QcAWnAAAAAAAAAccQ..",
    "...........QccAWnAAAAAAdAAccQ..",
    "...........QccAWnAAAAAAdAAccQ..",
    "..........QccAWnAAAAAAdAAcccQ..",
    "..........QccAWnAAAAAAdAAccQ...",
    ".........QcccAnAAAAAAAdAcccQ...",
    ".........QccAAnAAAAAAdAAccQ....",
    "........QcccAnAAAAAAAdAAccQ....",
    "........QccAAnAAAAAAdAAccQ.....",
    ".......QcccAnAAAAAAAdAAccQ.....",
    "......QcccAnAAAAAAAdAAcccQ.....",
    ".....QcccAnAAAAAAAdAAAccQ......",
    "....QccAAnAAAAAAAAdAAcccQ......",
    "...QccAAnAAAAAAAAdAAAccQ.......",
    "..QccAAnAAAAAAAAdAAccccQ.......",
    ".QccAAAAAAAAAAAAAcccccQ........",
    "QcccccAAAAAAAAAcccccccQ........"
  ] };
  const head = { x: 13, y: 1, rows: [
    "..............KKKKKKKKKKK..............",
    "...........KKKddddddddddcKKK...........",
    ".........KKdnnnnnnnndddddddcKK.........",
    "........KdnnnnnnnnnnnnddddddccK........",
    "......KKnnnnnnnnnnnnnnnddddddccKK......",
    ".....KdnnnnnnnnnnnnnnnnnnddddccccK.....",
    "....KdnnWWWWWWWnnnnnnnnnnnddddccccK....",
    "...KdnnWWWWWWWWWnnnnnnnnnnndddcccccK...",
    "..KdnnnWWWWWWWWWnnnnnnnnnnnnddccccccK..",
    "..KdnnnWWWWWWWWWnnnnnnnnnnnnddccccccK..",
    ".KddnnnnWWWWWWWnnnnnnnnnnnnnddcccccccK.",
    ".KddnnnnnnnnnnnnnnnnnnnnnnnnddcccccccK.",
    "KdddnWWWnnnnnnnnnnnnnnnnnnnndccccccccQK",
    "KdddnWWWnnnnnnnnnnnnnnnnnnnddccccccccQK",
    "KddddWWWnnnnnnnnnnnnnnnnnnddcccKKccccQK",
    "KdddddnnnnnnnnnnnnnnnnnnnddcccKKWKcccQK",
    "KdddddddddnnnnnnnKKKnnndddccccKKKKccQQK",
    "KddddddddddddnnnKKWWKddddcccccKaaKccQQK",
    "KcddddddddddddddKKWWKdddcccccccKKcccQQK",
    "KccdddddddddddddKKKKKdcccccccccccccQQQK",
    "KcccddddddddddddKaaaKccccccccccppppQQQK",
    ".KcccddddddddddddKKKcccccccccccppppQQK.",
    ".KcccccccdddpppppcccccccaaacccccQQQQQK.",
    "..KcccccccccpppppccccccccccccccQQQQQK..",
    "..KcccccccccccccccccccccccccccQQQQQQK..",
    "...KccccnccccccccccccccccccccQQQQQQK...",
    "....KccccnnccccccccccccccccQQQQQQQK....",
    ".....KcccccnnccccccccccccQQQQQQQQK.....",
    "......KKcccccnnnnncccccQQQQQQQQKK......",
    "........KQQcccccccnnnnQQQQQQQQK........",
    ".........KKQQQQQQQQQQQQQQQQQKK.........",
    "...........KKKQQQQQQQQQQQKKK...........",
    "..............KKKKKKKKKKK.............."
  ] };
  const fin = { x: 3, y: 7, rows: [
    ".......K............",
    "......KQKK..........",
    ".K....KQQQKK........",
    "KQKK..KQdQQQKK......",
    "KQQQKKKQdndQQQK.....",
    "KQQQQQKQddndQQQK....",
    ".KQQQQQQQddnddQQK...",
    ".KQdnQQQQdddnndQQK..",
    ".KQQdnndQdddddnQQQK.",
    ".KQQQddnnddddddnQQQK",
    "..KQQQdddnndddddQQQK",
    "...KQQQQdddnnddddQQK",
    "....KKQQQddddndddQQK",
    "......KQQQdddddddQQK",
    ".......KQQQQddddddQK",
    "........KKQQQQQQddQK",
    "..........KKKKQQQQQK",
    "..............KKKKK."
  ] };
  const rings = { x: -2, y: 38, rows: [
    ".....................QQQQQQQQQQQQQQQQQQQ.....................",
    "...............QQQQQQnnnnnnnnnnnnnnnnnnnQQQQQQ...............",
    "...........QQQQnnnnn.....................nnnnnQQQQ...........",
    "........QQQQnnn...............................nnnQQQQ........",
    "......QQQnn.......................................nnQQQ......",
    "....QQQnn.............WWWWWWWWWWWWWWWWW.............nnQQQ....",
    "...QQnn..........WWWWWW...............WWWWWW..........nnQQ...",
    "..Qnn..........WWWW.......................WWWW..........nnQ..",
    ".QQn.........WWW.............................WWW.........nQQ.",
    ".Qn.........WW.................................WW.........nQ.",
    "Qnn........WW...................................WW........nnQ",
    "Qnn........WW...................................WW........nnQ",
    "Qnn........WW...................................WW........nnQ",
    ".Qn.........WW.................................WW.........nQ.",
    ".QQn.........WWW.............................WWW.........nQQ.",
    "..Qnn..........WWWW.......................WWWW..........nnQ..",
    "...QQnn..........WWWWWW...............WWWWWW..........nnQQ...",
    "....QQQnn.............WWWWW.......WWWWW.............nnQQQ....",
    "......QQQnn.......................................nnQQQ......",
    "........QQQQnnn...............................nnnQQQQ........",
    "...........QQQQnnnnn.....................nnnnnQQQQ...........",
    "...............QQQQQQnnnnnn.......nnnnnnQQQQQQ...............",
    ".....................QQQQQQ.......QQQQQQ....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k=(t+25)%64,peek=pulse(k,7,22,39,46);
    const y=Math.round(37*(1-peek)),sway=Math.round(3*Math.sin(k*Math.PI/16));
    paint(pool);
    if(peek>0){
      if(peek>.38) stretch(neck,26,49,1,Math.max(.15,peek*1.5-.5),sway);
      const h=Math.min(1,peek*1.45);
      stretch(head,31,17,h,h,sway,y-Math.round(6*(1-peek)));
      if(peek>.37) turn(fin,19,20,Math.sin(k*.63)*.41*180/Math.PI,sway,Math.round(y*.74),true);
    }
    if(k>=43&&k<59){
      const s=Math.min(1,(k-42)/10);
      stretch(rings,28,49,s,s);
      const age=k-43;
      for(const side of [-1,1]){
        const x=28+side*(age+5),v=46-Math.round(.22*age*(15-age));
        disc("c",x,v,2);
        disc("n",x,v-1,1);
      }
    }
    return canvas;
  };
})();
return puddleghost_iso;
},
function(){
const flapjack_iso = (() => {
  // 海のメンダコ　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", m: "#981859",
    p: "#ff90b5", u: "#ffcedc", r: "#de4180", f: "#49266a"
  };
  const arms = { x: -3, y: 21, rows: [
    ".........................KKKKK.................................",
    ".......................KKrrrrrKKKKKKKKKK.......................",
    "...................KKKKrrrrrrrrrppppppppKKKK...................",
    "................KKKpppprrrrrrrrrppppppppppprKKKK...............",
    "..............KKpppppprrrrrrrrrrrpppppppppprrrrrKK.............",
    "..........KKKKpppppppprrrrrrrrrrrpppppppprrrrrrrrrK............",
    "........KKrrrrrppppppprrrrrrrrrrrpppppppprrrrrrrrrKK...........",
    ".......KrrrrrrrrrpppppprrrrrrrrrpppppppprrrrrrrrrrrrK..........",
    ".......KrrrrrrrrrpppppprrrrrrrrrrrrrrrrrrrrrrrrrrrrrrK.........",
    "......KrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrK........",
    "......KrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrmK.......",
    "......KrrrrrrrrrrrrrrrrrrrrrrrpppppprrrrrrrrrrrrrrrrrrmKKKK....",
    "......KprrrrrrrrrrrrrrrrrrpppppppprrpppppppppppppppprrpppppKK..",
    "......KprrrrrrrrrrrrrrrppppppppppppppppppppppppppppppppppppppK.",
    "......KprrrrrrrrrppppppppppppppppppppppppppppppppppppppppppuppK",
    "....KKprrrrrrrrpppppppppppppppppppppppppppppppppppppppppppupppK",
    "..KKppppprrrppppppppppppppppppppppppppppppppppppppppppppppppppK",
    ".KpppppppppppppppppppppppppppppppppppppppppppppppppppppppppppK.",
    "KppppppppppppppppppppppppppppppppppppppppppppppppppppppppppmmK.",
    "KpppuuuuppppppppppppppppppppppppppppppppppppppppppppppppmmmmmK.",
    "KpppppppuuuppppppppppppppppppppppppppppppppppppppppppppmmmmKK..",
    ".KpppppppppuuuppppppppppppppppppppppppppppppppppppppprrrKKK....",
    ".KmmppppppppppuuuuuuuupppppppppppppppppppppppppppppppppK.......",
    ".KmmmmmmmmpppppppppppppppppppppppppppppppppppppppppppuppK......",
    "..KKmmmmmpppppppppppppppppppppppppppppppppppppppuuppupppK......",
    "....KKKKppppppppppppppppppppppppppppppuupppprpppppuuppppK......",
    ".......KpppuuppuppppppppppuuppppppppuuppprrrrrppppppppprK......",
    ".......KpppppuupppprrrrpppppuuupppuupprrrrrrrrmmpppppmmrK......",
    "........KppppppppprrrrrrrrrrpppuuuppprrrrrrrKKmmmmmmmmmK.......",
    "........KmmpppppmmrrrrrrrrrppppppppupprrrrKK.KrrmmmmmrrK.......",
    "........KmmmmmmmmmmmmmrrrrrpppuuppuppprmmK....KKrrrrrKK........",
    ".........KKmmmmmmmmmmmKKKKKpppppuuppppmmmK......KKKKK..........",
    "...........KKKKmmmmmKK.....KpppppppppmmmmK.....................",
    "...............KKKKK.......KmmpppppmmmmmK......................",
    "...........................KmmmmmmmmmmmmK......................",
    "............................KKmmmmmmmmKK.......................",
    "..............................KKKKKKKK........................."
  ] };
  const mantle = { x: 5, y: 8, rows: [
    "...................KKKKKKKKK...................",
    "...............KKKKpppppppppKKKK...............",
    "............KKKpppppppppppppppppKKK............",
    "..........KKpppuuuuuuupppppppppppprKK..........",
    ".........KppuuuuuuuuuppppppppppppppprK.........",
    ".......KKpuuuuuuuuuuuuupppppppppppppprKK.......",
    "......KpuuWWWWWWWuuuuuuuuppppppppppppprrK......",
    ".....KppuWWWWWWWWWuuuuuuupppppppppppppprrK.....",
    "....KppuuWWWWWWWWWuuuuuuuupppppppppppppprrK....",
    "...KppuuuWWWWWWWWWuuuuuuuuppppppppppppppprrK...",
    "...KppuuuuWWWWWWWuuuuuuuuupppppppppppppppprK...",
    "..KppuuuuuuuuuuuuuuuuuuuupppppppppppppppppprK..",
    ".KpppuWWWuuuuuuuuuuuuuuuupppppppppppppppppprrK.",
    ".KpppuWWWpuuuuuuuuuuuuuppppppppppppppppppppprK.",
    ".KppppWWWpppuuuuuuuuuppppppppppppppppppppppprK.",
    "KpppppuppppppppppppppppppppppppppppppppppppprmK",
    "KppppppppppppppppppppppppppppppppppppppppppprmK",
    "KpppppppppppppppppppppppppppppppppppppKKpppprmK",
    "KppppppppppppppppppppppppppppppppppppKKWKppprmK",
    "KppppppppppppppppppppppppppppppppppppKKKKppprmK",
    "KppppppppppppppppppppppKKKpppppppppppKffKpprmmK",
    "KpppppppppppppppppppppKKWWKpppppppppppKKppprmmK",
    "KpppppppppppppppppppppKKWWKppppppppppppppprmmmK",
    "KrppppppppppppppppppppKKKKKppppppppppppuuurmmmK",
    ".KppppppppppppppppppppKfffKpppppppmppppprrmmmK.",
    ".KrppppppppppppppuuuuppKKKppppmppmppppprrmmmmK.",
    ".KrrpppppppppppppuuuuppppppppppmmpppprrrmmmmmK.",
    "..KrrrppppppppppppppppppppppppppppprrrrmmmmmK..",
    "...KrrrrpppppppppppppppppppppppprrrrrrmmmmmK...",
    "...KrrrrrpprrrrrrrrrrrrrrrrrrrrrrrrrrmmmmmmK...",
    "....KrrrrrrpprrrrrrrrrrrrrrrrrrrrrrmmmmmmmK....",
    ".....KrrrrrrrpprrrrrrrrrrrrrrrrrrrmmmmmmmK.....",
    "......KrrrrrrrrppprrrrrrrrrrrrrrmmmmmmmmK......",
    ".......KKrrrrrrrrrrrrrrrrrrrrmmmmmmmmmKK.......",
    ".........KmrrrrrrrrrrrrrrrmmmmmmmmmmmK.........",
    "..........KKmmmmrrrrrmmmmmmmmmmmmmmKK..........",
    "............KKKmmmmmmmmmmmmmmmmmKKK............",
    "...............KKKKmmmmmmmmmKKKK...............",
    "...................KKKKKKKKK..................."
  ] };
  const leftFin = { x: 2, y: 2, rows: [
    ".....KKK.............",
    "...KKMMMKK...........",
    "..KMMuuuMMKK.........",
    ".KMuuuuuuuMMK........",
    "KMpuuuuuuuuuMK.......",
    "KMpppuuuuuuuuMK......",
    "KMpppppuuuuuuuMK.....",
    "KMpppppppuuuuuuMK....",
    "KMpppppppppuuuuuMK...",
    "KMppppppppppupuuuMK..",
    ".KMpppppppppppppuMK..",
    ".KMpppppppppppppppMK.",
    "..KMppppppppppppppMK.",
    "..KMrrpppppppppppppMK",
    "...KMrrrpppppppppppMK",
    "....KMrrrrpppppppppMK",
    ".....KMrrrrrpppppppMK",
    "......KMrrrrrppppppMK",
    ".......KMrrrrrprrppMK",
    "........KMMrrrrrrrMK.",
    ".........KKMMrrrMMK..",
    "...........KKMMMKK...",
    ".............KKK....."
  ] };
  const rightFin = { x: 33, y: 1, rows: [
    "..........KKKKKK.....",
    "........KKMMMMMMK....",
    ".......KMMuuuuppMK...",
    "......KMuuuuWWWppMK..",
    ".....KMuuuuWppppprMK.",
    "....KMuuuWWupppprrMK.",
    "...KMuuuWuuppppprrMK.",
    "..KMuuuuuuppppprrrrMK",
    "..KMuuuuuppppprrrrMK.",
    ".KMuuuuuppppprrrrrMK.",
    ".KMuuuuupppprrrrrmMK.",
    ".KMuuuuppppprrrrmmMK.",
    ".KMuuuppppprrrrrmMK..",
    "KMuuuppppprrrrrmmMK..",
    ".KMuupppprrrrrmmMK...",
    ".KMupppprrrrrmmMK....",
    ".KMppppprrrrmmMK.....",
    "..KMppprrrrrmMK......",
    "...KMprrrrrMMK.......",
    "....KMMMMMMKK........",
    ".....KKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const phase=t*Math.PI/21,flap=Math.sin(phase*3);
    const spread=.5+.5*Math.cos(phase*2),y=Math.round(3*Math.sin(phase*2));
    stretch(arms,28,27,.71+.29*spread,1.1-.32*spread,0,y);
    turn(rightFin,39,15,-.51*flap*180/Math.PI,0,y,true);
    paint(mantle,0,y);
    turn(leftFin,17,18,.57*flap*180/Math.PI,0,y,true);
    return canvas;
  };
})();
return flapjack_iso;
},
function(){
const spearflag_iso = (() => {
  // 騎兵の旗槍　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    I: "#ffdf9e", n: "#bcf4ff", Q: "#0b5263"
  };
  const spear = { x: 0, y: -1, rows: [
    "..........................................................K..",
    "........................................................KKKK.",
    "......................................................KKKKHKK",
    "....................................................KKKKHYHKK",
    "..................................................KKKKHYYTKK.",
    "................................................KKKKHYYYTHKK.",
    "..............................................KKKKHYYYFOTHKK.",
    "............................................KKKKHGYYFFOTHKK..",
    "..........................................KKKKHGYYYFFOTIHKK..",
    ".........................................KKKHGYYYYFFOTITHKK..",
    "........................................KKHHYYYYFFFOTTIHKK...",
    ".......................................KKHHYYYYFFFOTTITHKK...",
    "......................................KKHHYYYFFFFOTTITHKK....",
    ".....................................KKHGYYYFFFFTOTTITHKK....",
    "....................................KKHYYYYFFFFTOTTITHHKK....",
    "...................................KKHYYYFFFFFTOTTITTHKK.....",
    "..................................KKHYYYFFFFFTOTTTITHHKK.....",
    "................................KKKKHYYYYGFFTOTTTITTHKK......",
    "...............................KHHHYYYnndGGOOTTIITTHHKK......",
    "..............................KHOOOYYnnnndGOTIITTTHHKK.......",
    ".............................KHHGOYYnnWnddcOOTTTTHHKK........",
    ".............................KHHOGYYdnnddcQOOTTTTHKK.........",
    ".............................KHHHOGYddddccQOHTTTHHKK.........",
    "..........................KKK.KHHHGGGccccQOOHTTHHKK..........",
    ".........................KHHHK.KHHGGGGQQQOOHHHHHKK...........",
    "........................KHOOOHK.KHHOGGOOOOHHKKKKK............",
    ".......................KHHGOOOHKASHHOOOOOHHHKKKK.............",
    ".......................KHHOGOOOHSBBHHHHHHHHK.................",
    ".......................KHHHOGOOOHBBDHHHHHHHK.................",
    "........................KHHHOGOOOHDDKHHHHHK..................",
    ".........................KHHHOGOOOHKKKHHHK...................",
    "..........................KHHHOGOOOHK.KKK....................",
    ".........................KASHHHOGOOHHK.......................",
    "........................KASBBHHHOOOHHK.......................",
    "......................KKASBBBBHHHHHHHK.......................",
    ".....................KDASBBBBDKHHHHHK........................",
    "....................KBASBBBBDKKKHHHK.........................",
    "...................KBABBBBBDKKK.KKK..........................",
    "..................KBABBBBBDKKK...............................",
    ".................KBABBBDBDKKK................................",
    "................KBABBBDBKKKK.................................",
    "...............KBABBBDBKKKK..................................",
    "..............KBABBBDBKKK....................................",
    ".............KBABBBDBKKK.....................................",
    "............KBABBBDBKKK......................................",
    "...........KBABBBDBKKK.......................................",
    "...KKK....KBABBBDBKKK........................................",
    "..KHHHK..KBABBBDBKKK.........................................",
    ".KHOOOHKKBABBBDBKKK..........................................",
    "KHHGOOOHBABBBDBKKK...........................................",
    "KHHOGOOOHBBBDBKKK............................................",
    "KHHHOGOOOHBDBKKK.............................................",
    ".KHHHOGOOOHBKKK..............................................",
    "..KHHHOGOOOHKK...............................................",
    "..KBHHHOGOOOHK...............................................",
    ".KBABHHHOGOOHHK..............................................",
    ".KABBBHHHOOOHHK..............................................",
    "KKBBBDDHHHHHHHK..............................................",
    ".KKDDDKKHHHHHK...............................................",
    ".KKKKKKKKHHHK................................................",
    "..KKKKK..KKK.................................................",
    "....K........................................................"
  ] };
  const fork = { x: 21, y: 19, rows: [
    "...............KK.......",
    "............KKKaaK......",
    "..........KKaaaaaK......",
    ".......KKKaaaaaaaaK.....",
    "....KKKaaaaaaaaaaaK.....",
    "..KKaaaaaaaabbbbaaaK....",
    ".KaaaaabbbbbbbbbaaaK....",
    ".KaaaaabbbbbbbbcbaaaK...",
    ".KaaaabbbbbbbbdcbaaaK...",
    ".KaaaabbbbbbbcdbbbaaaK..",
    ".KaaaabbbbbbcdcbbbaaaK..",
    "KaaaaabbbbcccdcbbbbaaaK.",
    "KaaaabbbbcccdccbbbbaaaK.",
    "KaaaabbbccccdcbbbbbbaaaK",
    "KaaaabbccccdccbbbbbbaaaK",
    "KaaabbbccccdccbbbbbbbaaK",
    "KaaabbbcccdcccbbbbbbbaaK",
    "KaaabbbcccdccbbbbbbbbaaK",
    "KaaabbcccccccbbbbbbbbaaK",
    "KaaabbccccccbbbbbbbbbaaK",
    "KaaabbcccccbbabbbbbbbaaK",
    "KaaabbcccccbaGaabbbbbaaK",
    "KaaabbccccbbGaGaabbbbaK.",
    "KaaabbcccbbGaaaGaabbbaK.",
    "KaaabcccbbGaaKaaGGaabaK.",
    ".KaabcccbGaaK.KaaaGaaaK.",
    ".KaabccbaGaK...KKaaGaaK.",
    ".KaabcbaGaK......KaaGaK.",
    ".KaabbbGaK........KaaaK.",
    ".KaabbGaaK.........KKaK.",
    ".KaabGaaK............K..",
    ".KaaGaaK................",
    ".KaaaaK.................",
    ".KaaaK..................",
    ".KaaK...................",
    ".KaK....................",
    "..K....................."
  ] };
  const flag = { x: -1, y: 8, rows: [
    "..KKKKKK................................",
    ".KaaaaaaKKKKKKKK........................",
    "..KaaaaaaaaaaaaaKK......................",
    "..KaaGbbbaaaaaaaaaKK....................",
    "...KaaGbbbbbbbaaaaaaKK..................",
    "....KaaGbbbbbbbbaaaaaaKK.......KKKKK....",
    ".....KabGbbbbbbddbaaaaaaKKKKKKKaaaaaK...",
    ".....KaabGbbbbbbbddbaaaHaaaaaaaaaaaaaK..",
    "......KaaGbbbbbbbbbddbaGaaaaabbbbbaaaK..",
    ".......KaaGbccccbbbbbdHGHbbbddddbccaaaK.",
    "........KabGcccccccccbHYGdddbbbcccbbbaK.",
    "........KaabGccccccccHGYGHbbccccccbbbbaK",
    ".........KaabGcHHHHHHHYYYGHHHHHHcbbbbaaK",
    "........KaabGbccHGGYYYYYYYYYGGHcbbbbaaK.",
    ".......KaabGbbcccHGGYYYYYYYGGHcbbbbbaaK.",
    ".......KabGbbbccccHHGGYYYGGGHccbbbbaaK..",
    "......KaaGbbbbbccccHGGGGGGGHccbbbbaaaK..",
    ".....KaaGbbbbbbccccHGGGGGGGHcbbbbaaaK...",
    "....KaaGbbbbbbbbbccGGGGHGGGGbbbbbaaaK...",
    "...KaaGbbbbaaabbbbHGGHHcHHGGHbbbaaaK....",
    "..KaaGbaaaaaaaaabbHHHbccccHHHbbaaaaK....",
    "..KaaaaaaaaaaaaaaaHbbbbbccbbHbaaaaK.....",
    ".KaaaaaaaaaKKKKaaaaaabbbbbbbbbaaaaK.....",
    "KaaaaKKKKKK....KKaaaaaaabbbbbaaaaK......",
    ".KKKK............KKaaaaaaabbaaaaaK......",
    "...................KKaaaaaaaaaaaK.......",
    ".....................KKaaaaaKKKK........",
    ".......................KKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase=t*Math.PI/24;
    bend(fork,(j,y)=>(y-20)*.13*Math.sin(phase*2+j*.18));
    each(flag,(x,y,c)=>{
      const dy=Math.round((36-x)*.13*Math.sin(phase*2+x*.2));
      dot(x,y+dy,c);
    });
    paint(spear);
    if(t>=12&&t<23) star(22,21,Math.round(3*Math.sin((t-12)*.3)),"W");
    return canvas;
  };
})();
return spearflag_iso;
},
function(){
const bakedpotato_iso = (() => {
  // じゃがバター　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const jacket = { x: -2, y: 13, rows: [
    "............................KKKKKKKKKKKKK.....................",
    ".......................KKKKKHHHHHHHHHHHHHKKKK.................",
    "....................KKKHHHHHTTTTTTTTTTTTTHHHHKKK..............",
    ".................KKKHHHTTTTTTTTTTTTTTTTTTTTTTHHHKK............",
    "...............KKHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHK...........",
    ".............KKHHTTTTTTTTTOOTTTTTTTTTTTTTTTTTTTTTTHKK.........",
    "............KHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHK........",
    "..........KKHTTTTTTTIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHK.......",
    ".........KHHTTTTTIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOHK......",
    "........KHTTTTTIITTTTTTTTTTTTTTTTTTTTTTJJJTTTTTTTTOOOOOHK.....",
    ".......KHTTTTIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOHK.....",
    ".KK...KHTTTIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOHK....",
    "KSSKKKHTTTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOHSK...",
    "KSSSSHTTTTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOHK...",
    "KSSSSHTTTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJHSK..",
    "KSSSHTTTTITTTTOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJHDK..",
    "KSSSHTTTITTTTOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJDCK..",
    "KSDHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJDCCK..",
    "KSCDTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJDCCSSK.",
    ".KSCDDTTTTTTTTTTTJJTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJDCCCSSK.",
    ".KBCCCDTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJDWSSSSSK.",
    ".KBSCCCDDDDDDTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOJJJDWWBCSBSK.",
    ".KBSCCCWWWWWCDTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOHHHJJJJDWWWBCSSSSK",
    ".KBBSCCAWWWWCCDTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOODDJJDWWWABCSSSSK",
    ".KBBSCCBAWWWBCCDTTTTTTTTTTTTTTOOOOOOOOOOOOOOJDCCDDWWACABCSSSSK",
    ".KCBBSCBAAAWBCCDTTTTTTTTTOOOOOOOOOOOOOOOOOJDDWSCCWAAACACBSSSK.",
    ".KBCCSSBBAAABSCCDOOOODDDDOOOOOOOODOOOOOOJJDWWWBCCBBACAACBBSK..",
    ".KBBBCSBBACABBCCCDDDDWWWCDOOOOODDCDDOJJJJDWWWWBSCBBBCAACBBK...",
    "..KBBBSBCCAABBSCCWWWWWWWSCDDODDWWSCCDDJDDWWWAABSCBBCBBBBBDK...",
    "...KBBSCBBAABBSCCBAWWWWWBCCCDWWWWBCCCCDWWWAACABSSBBCBBBBDK....",
    "...KBBBBBBAABBSSCBAAAAWWBSCCWWWWWBSCCCWWAAACAABCSBCBBBSDDK....",
    "....KBBBBBBABBBSCBBAAAAABSCCBAAAABBSCCBAAAACAABCSBCBBSDDK.....",
    ".....KBSBBBACCBSSBBBAACABSSCBAACABBSCCBBBACAAABCSCBBSDDK......",
    "......KBBBBBBBCCSBBBCCAABBSCBBACABBSSCBBBCBAAACBBBBDDDK.......",
    ".......KBBBBBBBBSBCCBAAABBSSBBCAABBBSSBBCBBBBACBBBDDDK........",
    "........KBBBBBBBSCBBBBAABBCSBBCAABBBCSBBCBBBBBBBDDDDK.........",
    ".........KKBBBBBBBBBBBAABCSSBCBAABBCBSBCBBBBBBBDDDKK..........",
    "...........KKDBBBBBBBBBACBBSBCBBABCBBSCBBBBBDDDDKK............",
    ".............KKDDDDBBBBBBBBSCBBBACBBBBBBBBDDDDKK..............",
    "...............KKKDDDDBBBBBBBBBBBBBBBBBBDDDKKK................",
    "..................KKKKDDDDBBBBBBBBBBDDDKKKK...................",
    "......................KKKKKKKKKKKKKKKKK......................."
  ] };
  const split = { x: 7, y: 17, rows: [
    "..............................HH..........",
    "...........................HHHIIH.........",
    ".........................HHIIIIIH.........",
    "........................HIIIIFIH..........",
    ".......................HIIIIFFIH..........",
    "......................HIIIIFFIIH..........",
    ".....................HIIIIFFFIH...........",
    ".....................HIIIFFFIIH...........",
    ".HHHHHHHHHHHHHHHH...HIIFFFFFIH............",
    "HIIIIIIIIIIIIIIIIHHHIIFFFFFIIH............",
    ".HIFFFFIIIIIIIIIIIIIIFFFFFFIIH............",
    ".HIIIFFFFFFFFFFIIIIIFFFFFFIIIIHHHH........",
    "..HIIIIIIFFFFFFFFFFFFFFFFFIIIIIIIIHHHH....",
    "...HHIIIIIIIFFFFFFFFFFFFFFFIIIIIIIIIIIHHH.",
    ".....HHHHIIIIIIIFFFFFFFFFFFFFFFIIIIIIIIIIH",
    ".........HHHHIIIIFFFFFFFFFFFFFFFFFFFIIIIIH",
    ".............HHIFFFFFFFIIIIIIIIFFFFFFFFIIH",
    ".............HIIFFFFFFIIIIIIIIIIIIIIIIIIIH",
    ".............HIIFFFFIIIIIHHHHHHHHHHHHHHHH.",
    ".............HIFFFFIIIIIH.................",
    "............HIIFFFIIIIHH..................",
    "............HIFFIIIIIH....................",
    "...........HIIFIIIIIH.....................",
    "...........HIIIIIIHH......................",
    "............HHHHHH........................"
  ] };
  const butter = { x: 17, y: 20, rows: [
    ".........HH.........",
    ".......HHYYHH.......",
    ".....HHYYWWWYHH.....",
    "...HHYYWWYYYWWYHH...",
    ".HHYYWWYYYYYYYYYYHH.",
    "HFYWWYYYYYYYYYYYYFFH",
    "HGFFYYYYYYYYYYYFFTTH",
    "HGGGFFYYYYYYYFFTTTTH",
    "HGGGGGFFYYYFFTTTTTTH",
    "HOGGGGGGFFFTTTTTTOOH",
    "HOOOGGGGGYTTTTTOOOOH",
    ".HOOOOGGGYTTTOOOOHH.",
    "..HHOOOOGYTOOOOHH...",
    "....HHOOOOOOOHH.....",
    "......HHOOOHH.......",
    "........HHH........."
  ] };
  const steam = { x: 14, y: 3, rows: [
    "...WSS.",
    "..WWWS.",
    "..WWWS.",
    ".WWWSS.",
    ".WWWS..",
    "WWWSS..",
    ".WWWS..",
    ".WWWSS.",
    "..WWWS.",
    "..WWWSS",
    "...WWWS",
    "..WWWSS",
    "..WWWS.",
    ".WWWSS.",
    ".WWWS..",
    "WWWSS..",
    ".WSS..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k=(t+23)%64,open=pulse(k,5,17,50,60),slide=pulse(k,18,30,49,57);
    paint(jacket);
    stretch(split,27,29,1,.18+.82*open);
    if(open>.38) stretch(butter,27,29,1,1-.32*slide,Math.round(4*(1-slide)),Math.round(5*slide-4*(1-slide)));
    for(let i=0;i<2;i++){
      const rising=pulse(k,20+i*5,32+i*5,40+i*5,52+i*5);
      if(rising>0) stretch(steam,17,18,1,rising,17*i+Math.round(Math.sin(k*.45+i)),-Math.round(rising*4));
    }
    return canvas;
  };
})();
return bakedpotato_iso;
},
function(){
const cinema_iso = (() => {
  // 町の映画館　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", c: "#258ee8", d: "#64ceff", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const cinema = { x: -2, y: -4, rows: [
    "....................................K..........................",
    "..................................KKKKK.K...K..................",
    "................................KKKKJKKKKKKKKKK................",
    "...............................KKKJJJJHKJKKKJKKK...............",
    "..............................KKJJJJHHHJJJHJJJHKK..............",
    "..............................KKJJHHGGHJHHHJHHHKK..............",
    "..............................KKJJHWGGHHGGHHGGHKK..............",
    "............................KKKKJJHWGGHYGGHYGGHKKKK............",
    "...........................KKKJJJJHWGGHYGGHYGGHKPKKKK..........",
    "..........................KKJJJJHHHWGGHYGGHYGGOKPPPKKKK........",
    "..........................KKJJHHGGHWGGHYGGHYOOKPPPPPPKKKK......",
    "........................KKKKJJHYGGHWGGHYGGOOKKPPPPPPPPPKKKK....",
    "......................KKKKJJJJHYGGHWGGHYOOKKPPPPPPPPPPPPPKKKK..",
    "....................KKKKJJJJHHHYGGHWGGOOKKPPPPPPPPPPPPPPPPPKKK.",
    "..................KKKKPKJJHHGGHYGGHWOOKKPPPPPPPPPPPPPPPPPPPPPKK",
    "................KKKKPPPKJJHYGGHYGGOOKKPPPPPPPPPPPPPPPPPPPPPYYKK",
    "..............KKKKPPPPPKJJHYGGHYOOKKPPPPPPPPPPPPPPPPPPPPPYYRRKK",
    "............KKKKPPPPPPPKJJHYGGOOKKPPPPPPPPPPPPPPPPPPPPPYYRRRRKK",
    "..........KKKKPPPPPPPPPKJJHYOOKKPPPPPPPPPPPPPPPPPPPPPYYRRRRRRKK",
    "........KKKKPPPPPPPPPPPPKJOOKKPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRKK",
    "......KKKKPPPPPPPPPPPPPPPKKKPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMKK",
    "....KKKKPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMMMKK",
    "..KKKKPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMMMMMKK",
    ".KKKPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMMMMMKKK.",
    "KKPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMMMMMKKKK..",
    "KKYYPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMMMMMKKKK....",
    "KKEEYYPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMMMMMKKKK......",
    "KKEEEEYYPPPPPPPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMMMMMKKHIK.......",
    "KKEEEEEEYYPPPPPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMMMMMKKGGHIK.......",
    "KKEEEEEEEEYYPPPPPPPPPPPPPPPPPPPYYRRRRRRRRMMMMMMKKYGGGHIK.......",
    "KKMMEEEEEEEEYYPPPPPPPPPPPPPPPYYRRRRRRRRMMMMMMKKKRYGGGHIK.......",
    "KKMMMMEEEEEEEEYYPPPPPPPPPPPYYRRRRRRRRMMMMMMKKDKKRYGGGHIK.......",
    "KKMMMMMMEEEEEEEEYYPPPPPPPYYRRRRRRRRMMMMMMKKKDDKKRYGGGHIK.......",
    ".KKKMMMMMMEEEEEEEEYYPPPYYRRRRRRRRMMMMMMKKKKKDDKKRYGGGHIK.......",
    "..KHKKMMMMMMEEEEEEEEYYYRRRRRRRRMMMMMMKKKKKKKDDKKRYGGGHIK.......",
    "..KHJJKKMMMMMMEEEEEEEPRRRRRRRMMMMMMKKKKKKKKKDDKKRYGGGHIK.......",
    "..KHJJJJKKMMMMMMEEEEEPRRRRRMMMMMMKKKKKKKKKKKDDKKRYGGGHIK.......",
    "..KHJJJJJJKKMMMMMMEEEPRRRMMMMMMKKKKKKKKKKKKKDDKKRYGGGHIKK......",
    "..KHJJJJJOJJKKMMMMMMEPRMMMMMMKKKKKKKKKKKKKKKDDKKRYGGOHIDDKK....",
    "..KHJJJJJOJJJJKKMMMMMMMMMMMKKKKKKKKKKKKKKKKKDDKKRYOOOHIAADDK...",
    "..KHJJJJJOJJJJJJKKMMMMMMMKKKKKKKKKKKKKKKKKKKDDKKROOOOHIAACCDK..",
    "..KHJJJJJOJJJJJJIGKKMMMKKDDKKKKKKKKKKKKKKKKKDDKKROOOGHICCDDDK..",
    "..KHJJJJJOJJJJJJIYGGKKKKKDDKKKKKKKKKKKKKKKKKDDKKROGGGHIDDDDDK..",
    "..KHJJJJJOJJJJJJIYGGGHRKKDDKKKKKKKKKKKKKKKKKDDKKRYGGHHDDDDDK...",
    "..KHJJJJJOJJJJJJIYGGGHRKKDDKKKKKKKKKKKKKKKKKDDKKRGHHDDDDDKK....",
    "..KHJJJJJOJJJJJJIYGGGHRKKDDKKKKKKKKKKKKKKKKKDDKKIHDDDDDKK......",
    "..KHJJJJJOJJJJJJIYGGGHRKKDDKKKKKKKKKKKKKKKKKDDKKDDDDDKK........",
    "..KHJJJJJOJJJJJJIYGGGHRKKDDKKKKKKKKKKKKKKKDDKKDDDDDKK..........",
    "..KHJJJJJOJJJJJJIYGGGHRKKDDKKKKKKKKKKKKKDDKKDDDDDKK............",
    "..KHJJJJJOJJJJJJIYGGGHRKKDDKKKKKKKKKKKDDKKDDDDDKK..............",
    ".KDHJJJJJOJJJJJJIYGGGHRKKDDKKKKKKKKKDDKKDDDDDKK................",
    "KDCHJJJJJOJJJJJJIYGGGHRKKDDKKKKKKKDDKKDDDDDKK..................",
    "KDDHJJJJJOJJJJJJIYGGGHRKKDDKKKKKDDKKDDDDDKK....................",
    "KDDHJJJJJOJJJJJJIYGGGHRKKDDKKKDDKKDDDDDKK......................",
    ".KDHHHJJJOJJJJJJIYGGOHRKKDDKDDKKDDDDDKK........................",
    "..KHHHHHJOJJJJJJIYOOOHRKKDDDKKDDDDDKK..........................",
    "...KKHHHHHJJJJJJIOOOOHRKKDKKDDDDDKK............................",
    ".....KKHHHHHJJJJIOOOGHRKKKDDDDDKK..............................",
    ".......KKHHHHHJJIOGGGHIKDDDDDKK................................",
    ".........KKHHHHHIYGGHHDDDDDKK..................................",
    "...........KKHHHIGHHDDDDDKK....................................",
    ".............KKHIHDDDDDKK......................................",
    "...............KKKDDDKK........................................",
    "..................KKK.........................................."
  ] };
  const left = { x: 21, y: 28, rows: [
    "...........H.",
    ".........HHOH",
    ".......HHGGOH",
    ".....HHGGnGOH",
    "...HHGGcddGOH",
    ".HHGGccdndGOH",
    ".GGccccnddGOH",
    "HGQccdddddGOH",
    "HGQccdnddcGOH",
    "HGQcdndddYYOH",
    "HGQdddddcYYOH",
    "HGQdnddccYYOH",
    "HGQndddccYYOH",
    "HGQddccccYYOH",
    "HGQddcccccGOH",
    "HGQdccccccGOH",
    "HGQccccccQGOH",
    "HGQccccQQQGOH",
    "HGQccQQQQGGOH",
    "HGQQQQQGGGGOH",
    "HGQQQGGGGOOH.",
    "HGQGGGGOOHH..",
    "HGGGGOOHH....",
    "HGGOOHH......",
    "HOOHH........",
    "HHH.........."
  ] };
  const right = { x: 33, y: 22, rows: [
    "...........H.",
    ".........HHOH",
    ".......HHGGOH",
    ".....HHGGnGOH",
    "...HHGGcddGOH",
    ".HHGGccdndGOH",
    ".GGccccnddGOH",
    "HGQccdddddGOH",
    "HGQccdnddcGOH",
    "HGQcdndddcGOH",
    "HGQdddddccGOH",
    "HGQdnddcccGOH",
    "HGQYdddcccGOH",
    "HGYYdcccccGOH",
    "HGYYdcccccGOH",
    "HGYYccccccGOH",
    "HGYYcccccQGOH",
    "HGYccccQQQGOH",
    "HGQccQQQQGGOH",
    "HGQQQQQGGGGOH",
    "HGQQQGGGGOOH.",
    "HGQGGGGOOHH..",
    "HGGGGOOHH....",
    "HGGOOHH......",
    "HOOHH........",
    "HHH.........."
  ] };
  const bulb = { x: -3, y: -3, rows: [
    "...H...",
    "..HGH..",
    ".HGGOH.",
    "HGGGOHH",
    ".HOOHH.",
    "..HHH..",
    "...H..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const open=pulse(t,15,26,46,57);
    paint(cinema);
    for(const [panel,hinge] of [[left,22],[right,44]]){
      each(panel,(x,y,c)=>{
        const u=hinge+Math.round((x-hinge)*(1-.79*open));
        dot(u,y+Math.floor((x-u)/2),c);
      });
    }
    for(let i=0;i<8;i++){
      const x=22+i*5,y=31-Math.round(i*2.5);
      paint(bulb,x,y);
      if((Math.floor(t/2)+8-i)%4<2){
        disc("Y",x,y,2);
        disc("W",x,y-1,1);
      }
    }
    return canvas;
  };
})();
return cinema_iso;
},
function(){
const bottlegourd_iso = (() => {
  // ひょうたん棚　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#fff28a", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };
  const tendril = { x: -3, y: -2, rows: [
    "....................................KK.......................",
    "................................KKKKNNK......................",
    ".............................KKKNNNUUNK......................",
    "...........................KKNNUUUUUNNK......................",
    ".........................KKNNUUUUUUUNNK......................",
    "......KK................KNNNUULUUUUNNNKKKKK.....VVVVVVV......",
    ".....KNNKKKK............KNNUUNLLUUUUUUNNNNNK.VVVHHHHHHNVVVVV.",
    ".....KNUUNNNKKK.........KNUULNLLLLLLLLLUUUKVVHHHHHHHNNNNHHHHV",
    ".....KNNUUUUUNNKK....VVVKNULLNLLLLLLVVUUUNKHHHHHHHNNNNNNNHHHV",
    ".....KNNUUUUUUUNNKKVVNNNKNLLLLNLLLVVUUUUNKHHHHHHNNNNNNHNNNHHV",
    ".KKKKKNNNUUUULUUNNNKNNKKNNNUULLUVVUUUUUNNKNNNNNLLNNNVVVVNNNV.",
    "KNNNNNUUUUUULLNUUNNKNKNNNUULLUNVUUUUUUUNNKNNLLLNNNVV.V.VNNNV.",
    ".KUUULLLLLLLLLNLUUNKKNNUULLUUUVUUUUUUUNNKLLLNNNNVV..VNVVNNNV.",
    ".KNUUUVVLLLLLLNLLUNKNNUUUUUUUUVUUUUUUNNNKVVVVVVV...VNNNVNNNV.",
    "..KNUUUUVVLLLNLLLLNKKKKNUUUUUUVUUUUNNNNNK.........VNNNVVNNNV.",
    "..KNNUUUUUVVULLUUNNNKK.KKKNNUVUUNNNNNNNNK........VNNNV.VNNNV.",
    "..KNNUUUUUUUVNULLUUNNNK...KNNVNNNNNNNNNK..........VNNNVNNNNV.",
    "..VKNNUUUUUUUVUUULLUUNNK..KNNVNNNNNNNNNK..........VNNNNNNNV..",
    "..VKNNNUUUUUUVUUUUUUUUNNK..KNVNNNKKKKKK............VNNNNNV...",
    "...KNNNNNUUUUVUUUUUUNKKK...KNNNNK...................VNNVV....",
    "...KNNNNNNNNUUVUNNKKK.......KNKK.....................VV......",
    "....KNNNNNNNNNVNNK...........K...............................",
    "....KNNNNNNNNNVNNK...........................................",
    ".....KKKKKKNNNVNK............................................",
    "...........KNNNNK............................................",
    "............KKNK.............................................",
    "..............K.............................................."
  ] };
  const big = { x: 0, y: 5, rows: [
    ".............KKK.............",
    "............KHNHK............",
    "............KHNHK............",
    "............KHNHK............",
    "............KHNHK............",
    "............KHNHK............",
    "............KHNHK............",
    "............KHNHK............",
    "...........KKHNHKK...........",
    "..........KLLLLLLLK..........",
    "........KKYYYYYLLLLKK........",
    ".......KLYYYYYYYLLLLLK.......",
    "......KLYYYYYYYYLLLLLUK......",
    "......KYYYYYYYYYLLLLLLK......",
    ".....KLYYYWWWYYYLLLLLLUK.....",
    ".....KLYYWYYYYYYLLLLLLUK.....",
    ".....KLYWYYYYYYLLLLLLLUK.....",
    "....KLLYYYYYYYLLLLLLLLUNK....",
    "....KLLYYYYYYLLLLLLLLUUNK....",
    "....KLLLLLLLLLLLLLLLLUUNK....",
    "....KLLLLLLLLLLLLLLLLUUNK....",
    "....KLLLLLLLLLLLLLUUUUNNK....",
    ".....KLLULLLLLLLLLUUUUNK.....",
    ".....KLLULLLLLLLLLLUUNNK.....",
    ".....KUULYYYYYYLLLLLLNNK.....",
    "......KYYYYYYYYYLLLLLLK......",
    ".....KYYYYYYYYYYYLLLLLLK.....",
    "....KYYYYYYYYYYYYLLLLLLLK....",
    "...KYYYYYYYYYYYYYLLLLLLLLK...",
    "..KLYYYYYYYYYYYYYLLLLLLLLUK..",
    "..KYYYYWWWYYYYYYYLLLLLLLLUK..",
    ".KLYYYWWWWWYYYYYYLLLLLLLLUUK.",
    ".KLYYYWWWWWYYYYYLLLLLLLLLUUK.",
    ".KLYYYWWWWWYYYYLLLLLLLLLLUUK.",
    "KLLYYYYWWWYYYYLLLLLLLLLLLUUNK",
    "KLLLYYYYYYYYYLLLLLLLLLLLLUUNK",
    "KLLLLYYYYYYYLLLLLLLLLLLLUUUNK",
    "KLLLLLLLYYYLLLLLLLLLLLLLUUUNK",
    "KLLLLLLLLLLLLLLLLLLLLLLUUUNNK",
    "KLLLLLLLLLLLLLLLLLLLLLLUUUNNK",
    "KLLLLLLLLLLLLLLLLLLLLLUUUUNNK",
    ".KLLLLLLLLLLLLLLLLLLLUUUUNNK.",
    ".KLLLLLLLLLLLLLLLLUUUUUUNNNK.",
    ".KLLLLLLLLLLLLLLLLLUUUUUNNNK.",
    "..KLLLLLLLLLLLLLLLUUUUUNNNK..",
    "..KULLLLLLLLLLLLUUUUUUNNNNK..",
    "...KUULLLLLLLLUUUUUUUNNNNK...",
    "....KUUUUUUUUUUUUUUNNNNNK....",
    ".....KUUUUUUUUUUUNNNNNNK.....",
    "......KNUUUUUUUNNNNNNNK......",
    ".......KNNNNNNNNNNNNNK.......",
    "........KKNNNNNNNNNKK........",
    "..........KKKKKKKKK.........."
  ] };
  const small = { x: 28, y: 5, rows: [
    "..........KKK..........",
    ".........KHNHK.........",
    ".........KHNHK.........",
    ".........KHNHK.........",
    ".........KHNHK.........",
    ".........KHNHK.........",
    ".........KHNHK.........",
    "........KLLLLLK........",
    "......KKYYYYLLLKK......",
    ".....KLYYYYYYLLLUK.....",
    ".....KYWWWYYYLLLLK.....",
    "....KLWYYYYYYLLLLUK....",
    "....KWYYYYYYLLLLLUK....",
    "....KYYYYYYYLLLLLUK....",
    "...KLLYYYYYLLLLLLUNK...",
    "...KLLLLLLLLLLLLLUNK...",
    "...KLLLLLLLLLLLLUUNK...",
    "....KLLLLLLLLLUUUNK....",
    "....KLULLLLLLLUUUNK....",
    "....KLULLLLLLLLUUNK....",
    ".....KYYYYYYLLLLLK.....",
    "....KYYYYYYYYLLLLLK....",
    "...KYYYYYYYYYYLLLLLK...",
    "..KLYWWWYYYYYYLLLLLUK..",
    "..KYWWWWWYYYYLLLLLLLK..",
    ".KLYWWWWWYYYYLLLLLLLUK.",
    ".KLYWWWWWYYYYLLLLLLLUK.",
    "KLLYYWWWYYYYLLLLLLLLUNK",
    "KLLYYYYYYYYLLLLLLLLLUNK",
    "KLLLYYYYYYLLLLLLLLLUUNK",
    "KLLLLLYYYLLLLLLLLLLUUNK",
    "KLLLLLLLLLLLLLLLLLUUUNK",
    "KLLLLLLLLLLLLLLLLLUUNNK",
    "KLLLLLLLLLLLLLLLLUUUNNK",
    ".KLLLLLLLLLLLLLLUUUNNK.",
    ".KLLLLLLLLLLLLLUUUNNNK.",
    "..KLLLLLLLLLLUUUUNNNK..",
    "..KULLLLLLLLUUUUNNNNK..",
    "...KUUUUUUUUUUUNNNNK...",
    "....KUUUUUUUUNNNNNK....",
    ".....KNNNNNNNNNNNK.....",
    "......KKNNNNNNNKK......",
    "........KKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const lean=.16*pulse(t,5,13,14,22);
    const rebound=.21*Math.sin((t-14)*.24)*pulse(t,13,16,23,57);
    turn(small,39,8,-rebound*180/Math.PI,0,0,true);
    turn(big,14,8,(-lean+.47*rebound)*180/Math.PI,0,0,true);
    paint(tendril);
    return canvas;
  };
})();
return bottlegourd_iso;
},
function(){
const xylophone_iso = (() => {
  // 虹の木琴　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", t: "#ffdab3",
    i: "#cbb7ff", h: "#9c6cfa", o: "#ff6b22", g: "#7241b1",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", z: "#9cffe7",
    f: "#49266a", Q: "#0b5263"
  };
  const rack = { x: -1, y: 18, rows: [
    ".......................................KK..................",
    ".....................................KKTTKK................",
    "...................................KKTTTTTTKK..............",
    ".................................KKTTTTTTTTIIK.............",
    "...............................KKTTTTTTTTIIOOK.............",
    ".............................KKTTTTTTTTIIOOOOK.............",
    "...........................KKTTTTTTTTIIOOOOOOK.............",
    ".........................KKTTTTTTTTIIOOOOOOOOK......KK.....",
    ".......................KKTTTTTTTTIIOOOOOOOOHHK....KKTTKK...",
    ".....................KKTTTTTTTTIIOOOOOOOOHHHHK..KKTTTTTTKK.",
    "...................KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIK",
    ".................KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOK",
    "...............KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOK",
    ".............KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOK",
    "...........KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOK",
    ".........KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHK",
    ".......KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHK",
    ".....KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK.",
    "...KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK...",
    ".KKTTTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK.....",
    "KITTTTTTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK.......",
    "KJIITTTIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK.........",
    "KJJJIIIOOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK...........",
    "KJJJJTOOOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK.............",
    "KJJJJTOOOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK...............",
    "KHJJJTOOOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK.................",
    "KHHHJTOHHHHKK.KKTTTTTTTTIIOOOOOOOOHHHHKK...................",
    ".KHHHHHHHKK..KITTTTTTTIIOOOOOOOOHHHHKK.....................",
    "..KKHHHKK....KJIITTTIIOOOOOOOOHHHHKK.......................",
    "....KKK......KJJJIIIOOOOOOOOHHHHKK.........................",
    ".............KJJJJTOOOOOOOHHHHKK...........................",
    ".............KJJJJTOOOOOHHHHKK.............................",
    ".............KHJJJTOOOHHHHKK...............................",
    ".............KHHHJTOHHHHKK.................................",
    "..............KHHHHHHHKK...................................",
    "...............KKHHHKK.....................................",
    ".................KKK......................................."
  ] };
  const key0 = { x: -4, y: 34, rows: [
    ".....KK.......................",
    "...KKPPKK.....................",
    ".KKPPPRPPKK...................",
    "KRRPPPPRRPPKK.................",
    "KERRRDDPPRRPPKK...............",
    "KEEERCDPPPPRRPPKK.............",
    "KMEEEERRRPPPPRRPPKK...........",
    "KMMMEEEERRRPPPPRRPPKK.........",
    ".KMMMMEEEERRRPPPPRRPPKK.......",
    "..KKMMMMEEEERRRPPPPRRPPKK.....",
    "....KKMMMMEEEERRRPPPPRRPPKK...",
    "......KKMMMMEEEERRRPPPPRRPPKK.",
    "........KKMMMMEEEERRRDDPPRPRRK",
    "..........KKMMMMEEEERCDPPRRRRK",
    "............KKMMMMEEEERRRRRRRK",
    "..............KKMMMMEEEPRRRMMK",
    "................KKMMMMEPRMMMMK",
    "..................KKMMMMMMMKK.",
    "....................KKMMMKK...",
    "......................KKK....."
  ] };
  const key1 = { x: 3, y: 32, rows: [
    ".....KK.....................",
    "...KKJJKK...................",
    ".KKJJJooJKK.................",
    "KtttJJJJooJKK...............",
    "KJtttDDJJJooJKK.............",
    "KJJJtCDtJJJJooJKK...........",
    "KHJJJJttttJJJJooJKK.........",
    "KHHHJJJJttttJJJJooJKK.......",
    ".KHHHHJJJJttttJJJJooJKK.....",
    "..KKHHHHJJJJttttJJJJooJKK...",
    "....KKHHHHJJJJttttJJJJooJKK.",
    "......KKHHHHJJJJtttDDJJJJttK",
    "........KKHHHHJJJJtCDtJttooK",
    "..........KKHHHHJJJJtttooooK",
    "............KKHHHHJJJJoooHHK",
    "..............KKHHHHJJoHHHHK",
    "................KKHHHHHHHKK.",
    "..................KKHHHKK...",
    "....................KKK....."
  ] };
  const key2 = { x: 10, y: 29, rows: [
    ".....KK...................",
    "...KKYYKK.................",
    ".KKYYYYYYKK...............",
    "KFFYYYYYYYYKK.............",
    "KGFFFDDYYYYYYKK...........",
    "KGGGFCDYYYYYYYYKK.........",
    "KOGGGGFFFYYYYYYYYKK.......",
    "KOOOGGGGFFFYYYYYYYYKK.....",
    ".KOOOOGGGGFFFYYYYYYYYKK...",
    "..KKOOOOGGGGFFFYYYYYYYYKK.",
    "....KKOOOOGGGGFFFDDYYYYFFK",
    "......KKOOOOGGGGFCDYYFFYYK",
    "........KKOOOOGGGGFFFYYYYK",
    "..........KKOOOOGGGYYYYOOK",
    "............KKOOOOGYYOOOOK",
    "..............KKOOOOOOOKK.",
    "................KKOOOKK...",
    "..................KKK....."
  ] };
  const key3 = { x: 17, y: 27, rows: [
    ".....KK.................",
    "...KKUUKK...............",
    ".KKUUUUUUKK.............",
    "KLLLUUUUUUUKK...........",
    "KNLLLDDUUUUUUKK.........",
    "KNNNLCDLUUUUUUUKK.......",
    "KVNNNNLLLLUUUUUUUKK.....",
    "KVVVNNNNLLLLUUUUUUUKK...",
    ".KVVVVNNNNLLLLUUUUUUUKK.",
    "..KKVVVVNNNNLLLDDUUUULLK",
    "....KKVVVVNNNNLCDLULLUUK",
    "......KKVVVVNNNNLLLUUUUK",
    "........KKVVVVNNNUUUUVVK",
    "..........KKVVVVNUUVVVVK",
    "............KKVVVVVVVKK.",
    "..............KKVVVKK...",
    "................KKK....."
  ] };
  const key4 = { x: 24, y: 24, rows: [
    ".....KK...............",
    "...KKXXKK.............",
    ".KKXXXXXXKK...........",
    "KzzXXXXXXXXKK.........",
    "KZzzzDDXXXXXXKK.......",
    "KZZZzCDXXXXXXXXKK.....",
    "KQZZZZzzzXXXXXXXXKK...",
    "KQQQZZZZzzzXXXXXXXXKK.",
    ".KQQQQZZZZzzzDDXXXXzzK",
    "..KKQQQQZZZZzCDXXzzXXK",
    "....KKQQQQZZZZzzzXXXXK",
    "......KKQQQQZZZXXXXQQK",
    "........KKQQQQZXXQQQQK",
    "..........KKQQQQQQQKK.",
    "............KKQQQKK...",
    "..............KKK....."
  ] };
  const key5 = { x: 31, y: 22, rows: [
    ".....KK.............",
    "...KKccKK...........",
    ".KKccccccKK.........",
    "KdddcccccccKK.......",
    "KbdddDDccccccKK.....",
    "KbbbdCDdcccccccKK...",
    "KabbbbddddcccccccKK.",
    "KaaabbbbdddDDccccddK",
    ".KaaaabbbbdCDdcddccK",
    "..KKaaaabbbbdddccccK",
    "....KKaaaabbbccccaaK",
    "......KKaaaabccaaaaK",
    "........KKaaaaaaaKK.",
    "..........KKaaaKK...",
    "............KKK....."
  ] };
  const key6 = { x: 38, y: 19, rows: [
    ".....KK...........",
    "...KKhhKK.........",
    ".KKhhhhhhKK.......",
    "KiihhhhhhhhKK.....",
    "KgiiiDDhhhhhhKK...",
    "KgggiCDhhhhhhhhKK.",
    "KfggggiiiDDhhhhiiK",
    "KfffggggiCDhhiihhK",
    ".KffffggggiiihhhhK",
    "..KKffffggghhhhffK",
    "....KKffffghhffffK",
    "......KKfffffffKK.",
    "........KKfffKK...",
    "..........KKK....."
  ] };
  const ball = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "...KIIIIIK...",
    "..KIIIIIIOK..",
    ".KIWWWIIIIOK.",
    "KIIWWWIIIIOJK",
    "KIIIIIIIIOOJK",
    "KIIIIIIIIOJJK",
    "KIIIIIIOOOJHK",
    "KOOIIOOOOJHHK",
    ".KOOOOOJJJHK.",
    "..KJJJJJHHK..",
    "...KHHHHHK...",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const keys=[key0,key1,key2,key3,key4,key5,key6],tune=[0,4,1,5,2,6,3,5];
    const beat=Math.floor(t/7),age=t%7,tap=pulse(age,1,4,5,7);
    paint(rack);
    for(let i=6;i>=0;i--) paint(keys[i],0,tune[beat]===i?Math.round(tap*2):0);
    for(let side=0;side<2;side++){
      const active=beat%2===side;
      const target=active?tune[beat]:tune[(beat+1)%tune.length];
      const previous=tune[(beat+tune.length-1)%tune.length];
      const key=active?target:previous+(target-previous)*age/6;
      const x=10+Math.round(6*key);
      const y=19-Math.round(key*2)+(active?Math.round(tap*(21-key)):0);
      const grip=side?57:0,top=side?0:8;
      stroke(grip,top,x,y,5,"K");
      stroke(grip,top,x,y,3,"O");
      stroke(grip,top,x,y,1,"I");
      paint(ball,x,y);
    }
    return canvas;
  };
})();
return xylophone_iso;
},
function(){
const restcamp_iso = (() => {
  // 野営して回復　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", o: "#ff6b22", T: "#ea9647", d: "#64ceff",
    I: "#ffdf9e", J: "#aa5128"
  };
  const blanket = { x: 0, y: 17, rows: [
    ".........................KKKKKKKK..........................",
    "........................KbccccbbbKK........................",
    ".......................KddddddccbbbKK......................",
    "......................KdddddddddccbbbKKKK..................",
    ".....................KddddddddddddccbbHHHK.................",
    "....................KbddddddddddddddcHGGGHK................",
    "....................KcdddddddddddddHHGYGGGHKK..............",
    "...................KacddddddddddddHGGYGGGGHbbKK............",
    "...................KacdddddddddddHGGYGGGGGHcbbbKK..........",
    "...................KabcdddddddddHGGYGGGGGHddccbbbKK........",
    "...................KabccddddddddHGYGGGGGHdddddccbbbKK......",
    "...................KabbcccdddddHGGYGGGGHdddddddaaaaabK.....",
    "....................KabbccccdddHGYGGGGHddddddaaacccaaaK....",
    "....................KaabbbccccHGGYGGGHddddddaacaaaaccaaK...",
    "................KKKKKKaabbbbccHGYGGGGHdddddaaaacdddaaccaK..",
    "...............KJTTJJHKaabbbbHGGYGGGHdddddaacdddcccddccaaK.",
    "..............KHTITTTHJKaaabbHGGGGGGHdddddacccccaccccaccaK.",
    "..........KKKKKOOTIITHHHKKaaaHGGGGGHccdddaacccaacaaccaccaaK",
    ".........KJTTJJHOOOTIIHHHHKKaHGGGGGHccccdacccacccccaccaccaK",
    "........KHTITTTHJOOOOTIIHHHHKHGGGGGHbbcccacccacccccaccaccaK",
    "....KKKKKOOTIITHHHJOOOOTIIHHKHGGGGGHbbbbcacccaccaaacccaccaK",
    "...KJTTJJHOOOTIIHHHHJOOOOTTTKHGGGGGHabbbbaaccacccccccaccaaK",
    "..KHTITTTHJOOOOTIIHHHHJOOOOTKHGGGGGHaaabbbaccacccccccaccaKK",
    "..KOOTIITHHHJOOOOTIIHHHHJOOOOKHGGGHKKKaaabaaccaacccaaccaaKK",
    ".KKHOOOTIIHHHHJOOOOTTTHHHHJOOOKHHHKHHHKKaaaaccccaaaccccaKOK",
    "KITHJOOOOTIIHHHHJOOOOTTTHHHHJOOKKKTTHHHHKKaaaacccccccaaKOOK",
    "KJJHHHJOOOOTIIHHHHJOOOOTTTHHHHJOOOOTTOHHHHKKaaaacccaaaKOHHK",
    "KJJJHHHHJOOOOTTTHHHHJOOOOTTTHHHHJOOOOOJJHHHHKKaaaaaaKKHHHHK",
    "KJJJJJHHHHJOOOOTTTHHHHJOOOOTTTHHHHJOOJJJHTOOOOKKKKKKHHHHKK.",
    "KJJJJJJJHHHHJOOOOTTTHHHHJOOOOTTOHHHHHHHHHOOOGGOOOOHHHHKK...",
    "KJJJJJJJJJHHHHJOOOOTTTHHHHJOOOOOJJHHHHHHOOGGOOOOHHHHKK.....",
    "KHHJJJJJJJJJHHHHJOOOOTTTHHHHJOOJJJHTOOOOGGOOOOHHHHKK.......",
    "KHHHHJJJJJJJJJHHHHJOOOOTTOHHHHHHHHHOOOGGOOOOHHHHKK.........",
    ".KKHHHHJJJJJJJJJHHHHJOOOOOJJHHHHHHOOGGOYOOHHHHKK...........",
    "...KKHHHHJJJJJJJJJHHHHJOOJJJHTOOOOGGOYYOHHHHKK.............",
    ".....KKHHHHJJJJJJJJJHHHHHHHHHOOOYGOYYOHHHHKK...............",
    ".......KKHHHHJJJJJJJJJHHHHHHOOGGOYYOHHHHKK.................",
    ".........KKHHHHJJJJJJJJJIOOOGGOOOOHHHHKK...................",
    "...........KKHHHHJJJJJJJIOOGOOOOHHHHKK.....................",
    ".............KKHHHHJJJJJIOOOOOHHHHKK.......................",
    "...............KKHHHHJJJIOOOHHHHKK.........................",
    ".................KKHHHHJIOHHHHKK...........................",
    "...................KKHHHHHHHKK.............................",
    ".....................KKHHHKK...............................",
    ".......................KKK................................."
  ] };
  const moon = { x: 3, y: 0, rows: [
    ".........K..............",
    ".......KKYK.............",
    "......KYYK..............",
    ".....KYYYK..............",
    "....KYYYK...............",
    "...KYYYYK...............",
    "..KYYYYK................",
    "..KYYYYWK...............",
    ".KYYYYWK................",
    ".KYYYWYK................",
    ".KYYYWYK................",
    "KYYYWYYYK...............",
    "KYYYWYYYK...............",
    "KYYYYYYYYK..............",
    "KYYYYYYYYK..............",
    "KYYYYYYYYYK.............",
    ".KYYYYYYYYYK............",
    ".KYYYYYYYYYYKKK.....KKK.",
    ".KYYYYYYYYYYYYYKKKKKOOOK",
    "..KYYYYYYYYYYYYGGGGOOOK.",
    "..KGYYYYYYYYYYGGGGOOOOK.",
    "...KGGYYYYYGGGGGGOOOOK..",
    "....KGGGGGGGGGGGOOOOK...",
    ".....KGGGGGGGOOOOOOK....",
    "......KOOOOOOOOOOOK.....",
    ".......KKOOOOOOOKK......",
    ".........KKKKKKK........"
  ] };
  const sun = { x: 18, y: -1, rows: [
    "............KKK.......KKK............",
    "...........KGGGK.....KGGGK...........",
    "...........KGGGK.....KGGGK...........",
    "...........KGGGGK...KGGGGK...........",
    "...........KGGGGK...KGGGGK...........",
    "............KGGGKKKKKGGGK............",
    "....KKK.....KGGGGGGGGGGGK.....KKK....",
    "...KGGGKK..KGYYYYYYYGGGGGK..KKGGGK...",
    "...KGGGGGKKYYYYYYYYYGGGGGGKKGGGGGK...",
    "...KGGGGGKYYYYYYYYYYYGGGGGGKGGGGGK...",
    "....KGGGGGYYYYYYYYYYYGGGGGGoGGGGK....",
    ".....KKKGYYYYYYYYYYYYGGGGGGGoKKK.....",
    ".......KGYYYYYYYYYYYGGGGGGGGoK.......",
    ".......KGYYYYYYYYYYYGGGGGGGGoK.......",
    "......KGGYYYYYYYYYYGGGGGGGGGoOK......",
    ".KKKKKKGGYYYYYYYYYGGGGGGGGGGoOKKKKKK.",
    "KGGGGGGGGGYYYYYYYGGGGGGGGGGooOGGGGGGK",
    "KGGGGGGGGGGGGGGGGGGGGGGGGGGooOGGGGGGK",
    "KGGGGGGGGGGGGGGGGGGGGGGGGGoooOGGGGGGK",
    ".KKKKKKGGGGGGGGGGGGGGGGGGoooOOKKKKKK.",
    "......KGGGGGGGGGGGGGGGGGGoooOOK......",
    ".......KGGGGGGGGGGGGGGGGoooOOK.......",
    ".......KGGGGGGGGGGGGGGooooOOOK.......",
    ".......KoGGGGGGGGGGGGooooOOOOK.......",
    "........KooGGGGGGGooooooOOOOK........",
    ".........KooooooooooooOOOOOK.........",
    "..........KoooooooooOOOOOOK..........",
    "...........KOOOOOOOOOOOOOK...........",
    "............KKKOOOOOOOKKK............",
    "...............KKKKKKK..............."
  ] };
  const love = { x: 9, y: 7, rows: [
    "...KKKKKKK...KKKKKKK...",
    "..KPPPPPREK.KPPPPPREK..",
    ".KPPPPPPRREKPPPPPPRREK.",
    ".KPPWWWPRRRMPPPPPPRREK.",
    "KPPPWWWPRREPPPPPPPRREEK",
    "KPPPPPPRRREPPPPPPRRREEK",
    "KRPPPPRRRRERPPPPRRRREMK",
    "KRRRRRRRRRRRRRRRRRREEMK",
    "KRRRRRRRRRRRRRRRRREEMMK",
    ".KERRRRRRRRRRRRRRREMMK.",
    ".KEEERRRRRRRRRRRREMMMK.",
    ".KMMMMRRRRRRRRRRMMMMK..",
    "..KMMMMRRRRRRRRRMMMMK..",
    "..KMMMMMRRRRRRRMMMMK...",
    "...KMMMMMRRRRRMMMMK....",
    "....KMMMMMRRRMMMMK.....",
    ".....KKMMMMRMMMMK......",
    ".......KMMMMMMKK.......",
    "........KMMMMK.........",
    ".........KKMK..........",
    "...........K..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const sunrise=pulse(t,23,36,58,68),down=pulse(t,10,26,58,71);
    if(down<.97) paint(moon,6,Math.round(23*down));
    if(sunrise>0) paint(sun,0,Math.round(25*(1-sunrise)));
    if(down<.3) star(37,8,t%8<4?3:1,"Y");
    paint(blanket);
    const heart=pulse(t,34,43,51,60);
    if(heart>0) stretch(love,20,21,heart,heart,-4,5-Math.round((t-34)*.54));
    return canvas;
  };
})();
return restcamp_iso;
},
function(){
const autosave_iso = (() => {
  // 自動保存中　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    q: "#363047", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    V: "#154336", N: "#206248", U: "#4db349", L: "#adec55",
    l: "#cef58a"
  };
  const diskette = { x: -6, y: -4, rows: [
    ".....................................K..............",
    "..................................KKKBKK............",
    "...............................KKKBBBBBBKK..........",
    ".............................KKBBBBBBBBBBBKK........",
    "..........................KKKBBBBBBBBBBBBBaBK.......",
    "........................KKBBBBBBBBBBBBBASKbaaKK.....",
    ".....................KKKBBBBBBBBBBBBCCCASKbbbaBK....",
    "..................KKKBBBBBBBBBBBBBCCCCCASKbbbbaaKK..",
    "................KKBBBBBBBBBBBBBCCCCCBBAASKbbbbbbaBK.",
    ".............KKKBBBBBBBBBBBBBCCCCCBBaBAASKbbbbbbbaaK",
    "..........KKKBBBBBBBBBBBBBCCCCCBBBaaaBAASKbbbbbbbbaK",
    "........KKBBBBBBBBBBBBBCCCCCCAABaaaaaBAASKbbbbbbbbaK",
    ".....KKKBBBBBBBBBBBBBCCCCCAAACCBaaaaaBAASKbbbbbbbbaK",
    "...KKqqqqBBBBBBBBBWWCCCAAAAACCABaaaaaBAASKbbbbbbbbaK",
    "..KqqqqqqqqBBBBSWWWWCAAAAAACAAABaaaaaBAASKbbbbbbbbaK",
    ".KqqqqqqqqqqqaKSWWWWAAAAAACACAABaaaaaBAASKbbbbbbbbaK",
    ".KqqqqqqqqaaabKSWWWWAAAAAAACAAABaaaaaBAASKbbbbbbbbaK",
    "KqqqqqqqaabbbcKSWWWWAAAAACCAAAABaaaaaBAASKbbbbbbbbaK",
    "KqqqqqqabbccccKSWWWWAAAACAAAAAABaaaaaBAASKbbbbbbbbaK",
    "KqqqqqqaccccccKSWWWWAAACACAAAAABaaaaBBAASKbbbbbbbbaK",
    "KqqqqqabccccccKSWWWWAAAACAAAAAABaaBBBBASSKbbbbbbbbaK",
    "KqqqqqabccccccKSWWWWAACCAAAAAAABBBBBSSSKKKbbbbbbbbaK",
    "KqqqqqabccccccKSWWWWACAAAAAAAAABBBSSKKKbbbbbbbbbbbaK",
    "KqqqqqabccccccKSWWWWAACAAAAAAAASSSKKbbbbbbbbbbbbbbaK",
    "KqqqqqabccccccKSWWWWACAAAAAAASSKKKbbbbbbbbaabbbbbbaK",
    "KqqqqqabccccccKSWWWWAAAAAASSSKKbbbbbbbbaaaSabbbbbbaK",
    "KqqqqqabccccccKSWWWWAAASSSKKKbbbbbbbaaaREESabbbbbbaK",
    "KqqqqqabccccccKSWWAAASSKKKbbbbbbbbaaRRRREESabbbbbbaK",
    "KqqqqqabccccccKSAASSSKKbbbbbbbbaaaRRRRREEESabbbbbbaK",
    "KqqqqqabccccccKSSSKKKbbbbbbbbaaRRRRREEEEEESabbbbbbaK",
    "KqqqqqabccccccKKKKbbbbbbbbaaaRRRRREEEEEWWWSabbbbbbaK",
    "KqqqqqabccccccKbbbbbbbbaaaRRRRREEEEEWWWWWWSabbbbbbaK",
    "KqqqqqabcccccccbbbbbbaaRRRRRREEEEEWWWWWWWWSabbbbbbaK",
    "KqqqqqabcccccccbbbaaaRRRRREEEEEWWWWWWWWWWWSabbbbbbaK",
    "KqqqqqabcccccccaaaRRRRREEEEEEWWWWWWWWWWWWWSabbbbbbaK",
    "KqqqqqabcccccaaRRRRRREEEEEWWWWWWWWWWWWWWWWSabbbbbbaK",
    "KqqqqqabcccccaSRRREEEEEWWWWWWWWWWWWWWWWWWWSabbbbbbaK",
    "KqqqqqabcccccaSEEEEEEWWWWWWWWWWWWWWWWWWWWWSabbbbbbaK",
    "KqqqqqabcccccaSEEEWWWWWWWWWWWWWWWWWWWWWWWWSabbbbbbaK",
    "KqqqqqabcccccaSWWWWWWWWWWWWWWWWWWWWWWWWWWWSabbbbbbaK",
    "KqqqqqabcccccaSWWWWWWWWWWWWWWWWWWWWWWWWWWWSabbbaaaK.",
    "KqqqqqabcccccaSWWWWWWWWWWWWWWWWWWWWWWWWWWWSaccaaaaK.",
    "KqqqqqabcccccaSWWWWWWWWWWWWWWWWWWWWWWWWSSSccaaaaaK..",
    "KqqqqqabcccccaSWWWWWWWWWWWWWWWWWWWWWSSScccaaaaaKK...",
    "KqqqqqabcccccaSWWWWWWWWWWWWWWWWWWWSScccaaaaaKKK.....",
    "KqqqqqabcccccaSWWWWWWWWWWWWWWWWSSSccaaaaaaKK........",
    "KqqqqqabcccccaSWWWWWWWWWWWWWWSScccaaaaaKKK..........",
    "KqqqqqabccKKKaSWWWWWWWWWWWSSSccaaaaaKKK.............",
    "KqqqqqabcKSSSaSWWWWWWWWSSScccaaaaaKK................",
    "KqqqqqabcKSSSaSWWWWWWSScccaaaaaKKK..................",
    "KqqqqqabcKSSSaSWWWSSSccaaaaaaKK.....................",
    "KqqqqqabcKcccaSSSScccaaaaaKKK.......................",
    "KqqqqqabcccccaScccaaaaaKKK..........................",
    "KqqqqqabccbbbccaaaaaaKK.............................",
    ".KqqqqabbbcccaaaaaKKK...............................",
    "..KKqqaaacaaaaaKKK..................................",
    "....KKaaaaaaaKK.....................................",
    "......KKaaKKK.......................................",
    "........KK.........................................."
  ] };
  const button = { x: 24, y: 25, rows: [
    ".............KKKKKKKKK.............",
    "..........KKKBBaaaaaaaKKK..........",
    ".........KBBaaaaabbaaaaaaKK........",
    ".......KKBaaabbbbaaaaaaaaaaK.......",
    "......KBBaabbaaaaaaaaaaaaaaaKK.....",
    ".....KBaaabaaaaaaaaaaaaaaaaaaaK....",
    "....KBaabbaaaaaaaaaaaaaaaaaaaaaK...",
    "...KBBabaaaaaaaaaaaaaaaaaaaaaaaK...",
    "...KBabaaaaaaaaaaaaaaaaaaaaaaaaaK..",
    "..KBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.",
    ".KBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.",
    ".KBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    ".KBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KDBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KDBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KDBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KDBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KDBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    ".KDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.",
    ".KDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.",
    ".KDDDaaaaaaaaaaaaaaaaaaaaaaaaaaaqK.",
    "..KDDDaaaaaaaaaaaaaaaaaaaaaaaaaqK..",
    "...KDDaaaaaaaaaaaaaaaaaaaaaaaaaK...",
    "...KqDDaaaaaaaaaaaaaaaaaaaaaaaqK...",
    "....KqqDDaaaaaaaaaaaaaaaaaaaqqK....",
    ".....KqqqqaaaaaaaaaaaaaaaaaqqK.....",
    "......KqqqqqaaaaaaaaaaaaaqqqK......",
    ".......KKqqqqqqaaaaaaaqqqqKK.......",
    ".........KqqqqqqqqqqqqqqqK.........",
    "..........KKKqqqqqqqqqKKK..........",
    ".............KKKKKKKKK............."
  ] };
  const tick = { x: 29, y: 30, rows: [
    ".....................KKKKK..",
    "....................KLLLNNK.",
    "...................KLLLLNNVK",
    "..................KLLLLLUNVK",
    ".................KLLLlLUNNVK",
    "................KVLLlLUNNNVK",
    "................KLLlLUNNNVVK",
    "..KKKKK........KLLlLLUNNVVK.",
    ".KLLLNNK......KLLLlLUNNVVK..",
    "KVLLLLNNK....KLLLlLUNNNVK...",
    "KUlLLLLNNK..KLLLlLUNNNVVK...",
    "KVUlLLLLNNKKLLLlLUNNNVVK....",
    "KVNUlLLLLNNVLLlLUNNNVVK.....",
    "KVVNUlLLLLNLLlLUNNNVVK......",
    ".KVVNUllLLLLLlLUNNVVK.......",
    "..KVVNULlLLLlLUNNVVK........",
    "...KVVNULlLlLUNNNVK.........",
    "....KVVNULlLUNNNVVK.........",
    ".....KVVNUUUNNNVVK..........",
    "......KVVNUNNNVVK...........",
    ".......KVVVVVVVK............",
    "........KVVVVVK.............",
    ".........KKKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 13, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(diskette);
    paint(button);
    if(t<36){
      for(let j=0;j<47;j++){
        const a=t*Math.PI/18-Math.PI/2-j*.093;
        const x=42+Math.round(10*Math.cos(a)),y=41+Math.round(10*Math.sin(a));
        disc(j<8?"Y":j<30?"G":"O",x,y,j<32?2:1);
      }
    }else{
      const s=Math.min(1,(t-35)/4)+.1*pulse(t,38,40,41,44);
      stretch(tick,42,41,s,s);
      if(t<44) star(50,35,2,"W");
    }
    return canvas;
  };
})();
return autosave_iso;
}
]);
