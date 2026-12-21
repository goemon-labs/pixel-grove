window.pixelBatch("731-16bit",[
function(){
const doughspinner_16bit = (() => {
  // ピザ回しの職人　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", I: "#ffdf9e",
    F: "#fff2ce", s: "#f39964", t: "#ffdab3"
  };

  const cook = { x: -3, y: 4, rows: [
    "....................KKKKK............",
    "..............KKKKKKHHHHHKK..........",
    "............KKHHHHHHHHHHHHHK.........",
    "..........KKjHHHHHHHHHHHHHHHKK.......",
    "........KKjjHHHHHHHHJJHHHHHHHHKKK....",
    ".......KjjHHHHHHHHOOOOOJJHHHHHHHHKKK.",
    ".....KKjHHHHHHHHJJOOOOOJJJJHHHHHHHHHK",
    "...KKHHHHHHHHHHJJJJJJJJJHHHHHHHHHHHHK",
    "..KHHHHHHHHHHJJJJJJJHHHHHHHHHHHHHHHHK",
    "..KHHHHHHHHJJJHJJJHHHHHHHHHHHHHHHHHHK",
    "...KHHHHHJJJHHJJHHHHHHHHHHjjHHHHHHHHK",
    "..KjHHHJJHHHHHHHHHHHHHHHjjjjjjHHHHjK.",
    "..KHHHHHHHHHHHHHHjHHHHjjjjjjjjjjHHHK.",
    ".KHHHHHHHHHHHHHjjjHHjjjjjjjjjjjjjjHK.",
    "KHHHHHHHHHHHHHjjjjjjjjtjjjjttjjjjHHK.",
    "KHHHHjHHHHHHHjjjjjjjjtttjjjtttjjjtHK.",
    ".KHHHjjjHHHjjjjjjjKKKttttjttttKKttHK.",
    ".KHHHHjjjHtttjjtjKKWWKtttttttKWWKtsK.",
    ".KjHHHjjjtttttjtjKKWWKtttttttKWWKttK.",
    "..KHHHjjjttttttttKKKKKtttttttKKKKttK.",
    "..KjHHHjHtttttHttKKKKKtttttttKKKKttK.",
    "..KjjHHjHtttttHttKHHHKtttttttKHHKtsK.",
    "...KjjHHHtttttHtttKKKtttttttttKKttK..",
    "...KjjHHHHtttHtPPPPPttttMMMMtttPPPK..",
    "....KjjHHHHHHHtPPPPPtttMMMMMMttPPPK..",
    ".....KjjHHHHHssttttttttMPPPPMtttKK...",
    ".....KKjjHHHHHsstttttttMPPPPMttK.....",
    "....KMMRjjjHHHHsssttttttMMMMtsK......",
    "..KKMRRAAAjjjjjHHsssstttttssEMK......",
    ".KMRRCWWWCCCjjjjjjjHsssssRRREMK......",
    "KMMMCWWWWWCCCARRjjjjjREEEEEEEMK......",
    ".KKKWWWWWWWCCAAEEEEEEEEEEEEEEK.......",
    "..KCCWWWWWCCCCAMMMMMMMMMEEEEEK.......",
    "..KCCCWWWCCCCCASWWWWWWWWWEEEEHK......",
    "..KCCCCCCCCCCCASWWWWWWWWWEEEHHK......",
    "..KSCCCtttssCAASCCCCCCCCCCEECHK......",
    "...KCtFFFFFtsASCCCCCCCCCCCCECHHK.....",
    "...KttFFFFFttsSWWWWWWWWWWWWWAHHK.....",
    "...KttFFFFFttsHWWWWWWWWWWWWWWAHK.....",
    "...KtttttttttsHWWWWWWWWWWWWWWAHHK....",
    "...KHtttttttsHHWWWWWWWWWWWWWWWAHK....",
    "....KHHtttssHHAWWWWWWWWWWWWWWWAHK....",
    ".....KHHHHHHHAAAAAAAAAAAAAAAAAAAHK...",
    "......KKHHHHHAAAAAAAAAAAAAAAAAAAHK...",
    ".......KHOOOOOOJHKKKKKHOOOOOJHKKKK...",
    "......KjHHHHHHHHHjK..KjHHHHHHHHHHjK..",
    ".....KjHJTTTTTJJHHjKKjHJTTTTTJJJHHjK.",
    ".....KjJJTTTTTJJJHjKKjJJTTTTTJJJJHjK.",
    ".....KjHJJJJJJJJHHjKKjHJJJJJJJJJHHjK.",
    ".....KjjHHHHHHHHHjjKKjjHHHHHHHHHHjjK.",
    "......KjjjjjjjjjjjK..KjjjjjjjjjjjjK..",
    ".......KKKKKKKKKKK....KKKKKKKKKKKK..."
  ] };

  const arm = { x: 21, y: 17, rows: [
    ".................KKK......",
    "................KHsHK.....",
    "...............KHFFFHK....",
    "...............KHttsHK....",
    "...............KHttsHK....",
    "...............KHttsHsK...",
    "..............KtHsssHtsK..",
    ".............KttHHsHHttsK.",
    ".............KttFHHHFttsHK",
    ".............KtttttttttsHK",
    ".............KHtttttttsHHK",
    "..............KHHtttssHHK.",
    ".....KKKKK....KKHHHHHHHK..",
    "...KKSSSSSK.KKHHHtHHHsHK..",
    "..KCWWWCCCSKHHHttttttsHK..",
    ".KCWWWWWCCHHHtttttttssHK..",
    ".KWWWWWWWHHttttttttssHK...",
    "KCCWWWWWCHtttttttsssHK....",
    "KCCCWWWCCHttttttsssHK.....",
    "KCCCCCCCCHtttttsssHK......",
    "KBCCCCCCCHtttsssHKK.......",
    ".KCCCCCCCHsssssHK.........",
    ".KBCCCCCCHssssHK..........",
    "..KBBSSSSHHHHHK...........",
    "...KBBBBBBBKKK............",
    "....KKBBBKK...............",
    "......KKK................."
  ] };

  const dough = { x: 23, y: 5, rows: [
    "............KKKKKKKKK............",
    ".......KKKKKIFFFFFFFIKKKKK.......",
    ".....KKIFFFFFFFFFFFFFFFFFIKK.....",
    "...KKIFFFFFFFIIIIIIIIIFFFFFIKK...",
    "..KIIFWWWWWWIIIIIIIIIIIIIIFFIIK..",
    ".KTIFFWWWWWWIIIIIIIIIIIIIIIFFITK.",
    "KTIIIFFFFIIIIIIIIIIIIIIIIIFFIIITK",
    "KTTIIIFFFTTFFIIIIIIIIIFFFFFFIITTK",
    "KTTIIIIIFTTFFFFFFFFFFFFFFFFFIITTK",
    "KJTTTIIIIIIIIFFFFFFFIFFFFIIITTTJK",
    ".KJTTTTIIIIIIIIIIIIIIIIIIITTTTJK.",
    "..KJJTTTTTTTIIIIIIIIITTTTTTTJJK..",
    "...KKJJTTTTTTTTTTTTTTTTTTTJJKK...",
    ".....KKJJJJJTTTTTTTTTJJJJJKK.....",
    ".......KKKKKJJJJJJJJJKKKKK.......",
    "............KKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const a = t * Math.PI / 26;
    const k = pulse(t, 6, 12, 14, 17) + pulse(t, 33, 36, 37, 44);
    const toss = Math.max(0, Math.min(1, (t - 15) / 19));
    const rise = Math.round(12 * toss * (1 - toss) * 4);
    const hand = Math.round(3 * k);
    paint(cook);
    paint(arm, 0, hand);
    const y = hand - rise;
    tilt(dough, 39, 12, .15 * Math.sin(4 * a), 0, y);
    const spot = 39 + Math.round(9 * Math.cos(4 * a));
    span(spot, 11 + y + Math.round(2 * Math.sin(4 * a)), 3, "T");
    if (rise > 6) {
      stroke(24, y + 13, 23, y + 16, 1, "I");
      stroke(52, y + 7, 55, y + 9, 1, "I");
    }
    return canvas;
  };
})();
return doughspinner_16bit;
},
function(){
const accordionworm_16bit = (() => {
  // 蛇腹のイモムシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7", b: "#2a56ae", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff", p: "#ff90b5"
  };

  const pleat = { x: -7, y: -11, rows: [
    "......KKK......",
    "....KKZZZK.....",
    "...KXXXXXZK....",
    "..KXXXXXXXZK...",
    ".KXXXXXzzXXZK..",
    ".KXXXXXzzzXXQK.",
    ".KXXXXXXzzXXZK.",
    "KXXXXZZXzzzXXK.",
    "KXXXQZZXzzzXXK.",
    "KXXXQZZZzzXXXQK",
    "KXXXQQZZXXXXXQK",
    "KXXXXQZZXXXXXQK",
    "KQZXXQZZXXXXZQK",
    "KQZXXQZZZXXXZQK",
    ".KZZXQQZZXXZZK.",
    ".KQZZXQZZXZZQK.",
    ".KQZZZQZZZZZQK.",
    ".KQZZZQQZZZZQK.",
    "..KQZZZZZZZQK..",
    "...KQZZZZZQK...",
    "....KQZZZQK....",
    ".....KQQQK.....",
    "......KKK......"
  ] };

  const boot = { x: -5, y: -4, rows: [
    "...KKKKK...",
    "..KGGGGGK..",
    ".KGYYYGGGK.",
    "KHYYYYYGGHK",
    "KHGYYYGGGHK",
    "KHHGGGGGHHK",
    ".KHHHHHHHK.",
    "..KKHHHKK..",
    "....KKK...."
  ] };

  const head = { x: 25, y: 10, rows: [
    "...........KKKKKKK...........",
    "........KKKKKKKKKKKKK........",
    "......KKKKKKgggggKKKKKK......",
    ".....KKKKghhhhhhhgggKKKK.....",
    "....KKKghhhhhhhhhhhgggKKK....",
    "...KKKhhiiiiiihhhhhhhggKKK...",
    "..KKKhhiiiiiiihhhhhhhhggKKK..",
    "..KKfhhhhhhhhhhhhhhhhhhgfKK..",
    ".KKKhhhhhhhhhhhhhhhhhhhggKKK.",
    ".KKfhiihhhhhhhiiiihhhhhggfKK.",
    ".KKhhhiiihhhKKKiihhhhhKKggKK.",
    "KKKhhhiiiiiKKWWKihhhhKWWKgKKK",
    "KKfhhhhiiiiKKWWKhhhhhKWWKgfKK",
    "KKfhhhhhiiiKKKKKhhhhhKKKKgfKK",
    "KKfhhhhhhhhKKKKKhhhhhKKKKgfKK",
    "KKfghhhhhhhKbbbKhhhhhKbbKgfKK",
    "KKfghhhhhhhhKKKhhhhhhhKKggfKK",
    "KKKfghhhppphhhhhhhhhhhgpppKKK",
    ".KKfghppppppphhhhKKKKhgpppKK.",
    ".KKffghhppphhhhhKKKKKKggffKK.",
    ".KKKfggghhhhhhhhKPPPPKggfKKK.",
    "..KKffgggghhhhhhKPPPPKgffKK..",
    "..KKKffggggggggggKKKKgffKKK..",
    "...KKKfffgggggggggggfffKKK...",
    "....KKKfffffgggggfffffKKK....",
    ".....KKKKfffffffffffKKKK.....",
    "......KKKKKKfffffKKKKKK......",
    "........KKKKKKKKKKKKK........",
    "...........KKKKKKK..........."
  ] };

  const star = { x: -7, y: -7, rows: [
    ".......K.......",
    "......KHK......",
    "......KGHK.....",
    ".....KHGHK.....",
    "....KKHGGHK....",
    ".KKKHHGGGHHKKK.",
    "KHGGGYWWGGGGGHK",
    ".KHGGYWWGGGGHK.",
    "..KHHYYYGGHHK..",
    "...KHGGGGGHK...",
    "...KHGGGGGGK...",
    "...KGGGHGGGHK..",
    "..KHGHHKHHGHK..",
    "..KHHKK.KKHHK..",
    "...KK.....KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 23, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const bunch = pulse(t, 3, 18, 22, 29);
    const spring = pulse(t, 22, 29, 32, 46);
    const front = Math.round(4 * spring - 4 * bunch);
    const back = Math.round(13 * bunch + 3 * spring);
    const up = Math.round(-3 * spring + 2 * bunch);
    paint(boot, 4 + back, 36);
    paint(boot, 29 + front, 36);
    for (let j = 0; j < 5; j++) {
      const s = j / 4;
      const x = Math.round(3 + (1 - s) * back + s * (26 + front));
      const y = 27 - Math.round(Math.sin(Math.PI * s) * (3 + bunch * 15)) + Math.round(up * s);
      tilt(pleat, 0, 0, -.52 * bunch * Math.cos(s * Math.PI), x, y);
    }
    for (const dir of [-1, 1]) {
      const x = 40 + front + dir * (8 + Math.round(2 * Math.sin(t * Math.PI / 8)));
      const y = 5 + up + dir * 2;
      stroke(40 + dir * 3 + front, 16 + up, x, y, 3, "K");
      stroke(40 + dir * 3 + front, 16 + up, x, y, 1, "h");
      paint(star, x, y);
    }
    paint(head, front, up);
    return canvas;
  };
})();
return accordionworm_16bit;
},
function(){
const okapi_16bit = (() => {
  // 縞脚のオカピ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", F: "#fff2ce", V: "#154336", U: "#4db349",
    L: "#adec55", f: "#49266a", h: "#9c6cfa", i: "#cbb7ff",
    k: "#63515a", y: "#9b7d71"
  };

  const okapi = { x: -4, y: -1, rows: [
    "...........................................KK.......",
    "................KK.......................KKDDK......",
    "...............KDDKKKK.................KKDDDDK......",
    "...............KDDDDDDKK.............KKDDDDPDK......",
    "...............KDDPDDDDDK...........KDDDDPPPDK......",
    "...............KDDPPPDDDDK..........KDDPPPPPDDK.....",
    "................KDPPPPPDDDK........KDDDPPPPPDDK.....",
    "................KDDPPPPPDDDK...KKKKKDDPPPPPPDDK.....",
    "................KDDPPPPPPDDKKKKjHHHHHDPPPPPPDDK.....",
    "................KDDPPPPPPPDDjjHHHHHHHHHPPPPDDK......",
    "................KDDDPPPPPPPjHHHHHHHHHHHHHPDDDK......",
    ".................KDDDPPPPPjHHHHHHOOOOOHHHHDDK.......",
    "..................KDDDPPPjHHHOOOOOOOOOHHHHHK........",
    "...................KKDDDjjHHHOOOOOJJJJHHHHHK........",
    ".....................KDDjjHHHHHHHHKKKKJJHHHK........",
    "......................KDjHHHHHHHHKKKWWKJJHHHK.......",
    "......................KjjHHHHHHHHKKKWWKJJJHHK.......",
    "......................KjjHHHHHHHFKKKKKKJJJJHK.......",
    ".................KKKKKKjjjHHHHHHFKKKKKKJJJJJFKK.....",
    ".............KKKKHHHHHHHjjHHHHHFFKJJJJKJJJkkkkkKK...",
    "...........KKHHJJJJJHHHHjjHHHHHFFFKKKKJJyyyyyyykkK..",
    "..........KJJJJJJJJJJJJJjjjHHHHFFFFFFFJyyyyyyyyKkkK.",
    ".........KJJJJJJJJJJJJJJjjjjHHHFFFFFFFyyyyyyyyKKKkK.",
    "........KJJJJJJJjjjJJJJJjHjjjjFFFFFFFFyyyyyyyyyKykDK",
    ".......KJHHHjjjjjjjJJJJjjJJjjjFFFFFFFFyyyyyyyyyyykDK",
    "......KJjHHHHHHHjjjjJJJjHJJJjjjjFFFFFFDyyyyyyyyykkDK",
    "......KFFFFHHHHHHHHjJJjjHHJJJJHjjjFFFFFDyyyyyyykkDK.",
    ".....KHFFFFFFFFFFHHjjJjjjHHHJJHHHHHHHFFDDDkKKKKKKKK.",
    ".....KHjjHFFFFFFFFFFjJJjjHHHHHHHHHHHjjKKDDDDDDDDDK..",
    ".....KjjjHHHHHHHFFFFjJJjjjHHHHHHHHHHjjK.KKKDDDKKK...",
    ".....KjWWWWHHHHHHHHjjjJJjjHHHHHHHHHHjjK....KKK......",
    ".....KjWWWWWWWWWWHHjjjJJHjjHHHHHHHHHjjK.............",
    "....KKHjjHWWWWWWWWWWjjHHHHjjHHHHHHHjjK..............",
    "...KKHHjjHHHHHHHWWWWjHHHHHjjHHHHHHHjjK..............",
    "...KKKHKjFFFHHHHHHjjjHHHHHHjjHHHHHHjjK..............",
    "..KKKKKKjFFFFFFFHHjjHHHHHHHHjHHHHHjjjK..............",
    "..KKKKKKKjjFFFFFFFjjHHHHHHHHjjHHHHjjK...............",
    "..KKKKKK.KKjjHHFFFjHHHHHjjjjjjHHHHjjK...............",
    "..KKKKKK...KjHHHjCCjjjjjjjjjjjHHHHjjK...............",
    ".KKKKKK...KjCCCHjCCjjjjjjKDDDjHHHHjjK...............",
    ".KKKKKK...KjCCCCCCCKKKKKKKDDDDjWWWWjK...............",
    ".KKKKK....KjHHCCCDDK.....KDDDDjWWWWjK...............",
    "KKKKKK...KjjHHHjjDK......KDDDDjHHHjjK...............",
    "KKKKK....KjWWWjjCCCK.....KDDDDjHHHHjK...............",
    ".KKK....KjjWWWWWCCCK.....KDDDDjHHHHjjK..............",
    "........KjjHHWWWDDDK.....KDDDDDHWWWjjK..............",
    "........KjjHHHjDDDDK.....KDDDDDjWWWjjK..............",
    "........KjFFFjjDDDDK.....KDDDDDjHHHjjK..............",
    "........KjFFFFFDDDDDK....KDDDDDjHHHjjK..............",
    "........KjjjFFFDDDDDK....KDDDDDjHHHjjKKK............",
    "........KjKKKKKKKKDDKK...KDKKKKjjKKKKKKKK...........",
    "........KKKKKKKKKKKKKKK..KKKKKKKKKKKKKKKKK..........",
    "........KKKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKKK..........",
    "........KjKKKKKKKKKKKKK..KDKKKKDjKKKKKKKK...........",
    ".........KKKKKKKKKKKKK....KKKKKKKKKKKKKK............"
  ] };

  const twig = { x: 43, y: 8, rows: [
    "............K...",
    ".KKKKKKKK..KHKK.",
    "KVVVVVVVVK.KHHHK",
    ".KVUUUUUUVKKHHHK",
    ".KVVUUUUUUVKJHHK",
    "..KVVUUUUUUVJHHK",
    "..KVVVVUUUUVVHHK",
    "...KVVVVVVUUVHK.",
    "....KKVVVVVVJHK.",
    "......KKKKVVJHK.",
    "..........KJHHK.",
    "..........KJHHK.",
    "..........KJHHK.",
    "..........KJHHK.",
    "..........KJHHK.",
    ".........KHJHK..",
    ".........KHJHK..",
    ".........KHJHK..",
    ".........KHJHK..",
    ".........KHJHK..",
    ".........KHJHK..",
    ".........KJHHK..",
    ".........KJHHK..",
    ".........KJHK...",
    "........KHJHK...",
    "........KHJHK...",
    "........KHJHK...",
    "........KHHK....",
    "........KHK.....",
    ".........K......"
  ] };

  const bite = { x: -11, y: -1, rows: [
    "........KKKK.",
    "....KKKKVVVVK",
    "...KVVVVUUUVK",
    "..KVVUUUULUVK",
    "..KVUUULLUVVK",
    ".KVUULLUUUVVK",
    ".KUULUUUUVVK.",
    "KVVVVUUUUVK..",
    ".KKKVVVVKK...",
    "....KKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const reach = pulse(t, 6, 20, 31, 49);
    const curl = pulse(t, 19, 25, 37, 46);
    paint(twig);
    paint(okapi);
    const x = 43 + Math.round(10 * reach);
    const y = 26 + Math.round(5 * reach - 10 * curl);
    if (reach) {
      stroke(42, 26, x, 26 + Math.round(5 * reach), 5, "f");
      stroke(42, 26, x, 26 + Math.round(5 * reach), 3, "h");
      stroke(x, 26 + Math.round(5 * reach), x, y, 4, "f");
      stroke(x, 26 + Math.round(5 * reach), x, y, 2, "i");
    }
    if (t < 32) paint(bite, 54, 21);
    else if (t < 48) stretch(bite, 0, 0, reach, reach, x, y);
    else if (t > 53) stretch(bite, 0, 0, (t - 53) / 11, (t - 53) / 11, 54, 21);
    return canvas;
  };
})();
return okapi_16bit;
},
function(){
const lionbangle_16bit = (() => {
  // 獅子の腕輪　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", N: "#237942"
  };

  const leftBand = { x: 0, y: -1, rows: [
    "....................KKKK..",
    "...................KHOOHK.",
    "................KKKHYYYYHK",
    ".............KKKRRRHGGGOHK",
    "...........KKRRRPPPHGGGOHK",
    ".........KKRRRPPPPPHGGGOHK",
    "........KRRRPPPPPRRHGGGOHK",
    ".......KRRPPPPRRRRRHOGOOHK",
    "......KRRPPPRRRRRRRHHOOHHK",
    ".....KRRPPPRRRRRREEEHHHHEK",
    "....KRRPPPRRRREEEEEEEMMMMK",
    ".K.KRRPPPRRRREEEEMMMMKKKK.",
    "KHKKRRPPRRREEEEMMMKKK.....",
    "KGHHRPPPRREEEMMKKK........",
    "KGWWWPPRREEEMMK...........",
    "KGWWWGHRREEMMK............",
    "KGWWWGGGHEMMK.............",
    "KGGGGGGGGGMK..............",
    "KGGGGGGGGGMK..............",
    "KHHGGGGGGHK...............",
    "KERHHHHGGMK...............",
    "KEERRHHHHMK...............",
    "KEERRPPHHMK...............",
    "KMERRPPPRRK.KK............",
    "KMEERRPPRRRKHHKK..........",
    ".KEERRPPPRRHOHHHKK........",
    ".KEEERRPPPHOOGOHHHKK......",
    ".KMEEERRHHOGYYGGOHHHKK....",
    "..KMEEEHOOGYYYGGGGOHHHKKK.",
    "..KMEEHOGYGGGGGGGGGGOHRRRK",
    "...KMHOGYYWWGGGGGGGGOHHRRK",
    "....KMHOHYWWGGHGGGGGOOHRRK",
    "....KMMHHYYYGGHGGGGGGOHPPK",
    ".....KMMHHGGGHHGGGGGGOHPPK",
    "......KMMHHHHHGGGGGGGOOHRK",
    ".......KMMHHHGGGGGGGGOOHEK",
    "........KKMHOOOOOOOOOOOHEK",
    "..........KMHOOOOOOOOOOOEK",
    "...........KKHHHHHOOOOOOHK",
    ".............KKKMMMHHHHHHK",
    "................KKKKMMMMMK",
    "....................KKKKK."
  ] };

  const rightBand = { x: 23, y: -1, rows: [
    "..KKKK....................",
    ".KHOOHK...................",
    "KHYYYYHKKK................",
    "KHOGGGHRRRKKK.............",
    "KHOGGGHPPPRRRKK...........",
    "KHOGGGHPPPPPRRRKK.........",
    "KHOGGGHRRPPPPPRRRK........",
    "KHOOGOHRRRRRPPPPRRK.......",
    "KHHOOHHRRRRRRRPPPRRK......",
    "KEHHHHEEERRRRRRPPPRRK.....",
    "KMMMMEEEEEEERRRRPPPRRK....",
    ".KKKKMMMMEEEERRRRPPPRRK.K.",
    ".....KKKMMMEEEERRRPPRRKKHK",
    "........KKKMMEEERRPPPRHHGK",
    "...........KMMEEERRPPWWWGK",
    "............KMMEERRHGWWWGK",
    ".............KMMEHGGGWWWGK",
    "..............KMGGGGGGGGGK",
    "..............KMGGGGGGGGGK",
    "...............KHGGGGGGHHK",
    "...............KMGGHHHHREK",
    "...............KMHHHHRREEK",
    "...............KMHHPPRREEK",
    "............KK.KRRPPPRREMK",
    "..........KKHHKRRRPPRREEMK",
    "........KKHHHOHRRPPPRREEK.",
    "......KKHHHOGOOHPPPRREEEK.",
    "....KKHHHOGGYYGOHHRREEEMK.",
    ".KKKHHHOGGGGYYYGOOHEEEMK..",
    "KRRRHOGGGGGGGGGGYGOHEEMK..",
    "KRRHHOGGGGGGGGWWYYGOHMK...",
    "KRRHOOGGGGGHGGWWYHOHMK....",
    "KPPHOGGGGGGHGGYYYHHMMK....",
    "KPPHOGGGGGGHHGGGHHMMK.....",
    "KRHOOGGGGGGGHHHHHMMK......",
    "KEHOOGGGGGGGGHHHMMK.......",
    "KEHOOOOOOOOOOOHMKK........",
    "KEOOOOOOOOOOOHMK..........",
    "KHOOOOOOHHHHHKK...........",
    "KHHHHHHMMMKKK.............",
    "KMMMMMKKKK................",
    ".KKKKK...................."
  ] };

  const jaw = { x: 13, y: 30, rows: [
    ".........KKKKK.........",
    "......KKKMMMMMKKK......",
    ".....KMMMMMMMMMMMK.....",
    ".KKKKMMMMMMMMMMMMMKKKK.",
    "KHHHMFMMMMMMMMMMMFMHHHK",
    ".KHMMFFMMMMMMMMMMFMMHHK",
    ".KHMMFFMMRRRRRMMFFMMHK.",
    "..KMMFFFRRRRRRRRFFFMHK.",
    "..KHFFFFRRRRRRRFFFFHHK.",
    "...KFFFFFRRRRRRFFFFHK..",
    "...KFFFFFRRRRRFFFFFHK..",
    "....KHOOGMMMMMGOOOHK...",
    "....KHHOOGGGGGOOOOHK...",
    ".....KHOOOOOOOOOOHK....",
    ".....KHHHOOOOOOHHK.....",
    "......KHHHHOOHHHK......",
    ".......KKHHHHHKK.......",
    ".........KKHHK.........",
    "...........KK.........."
  ] };

  const lion = { x: 8, y: 11, rows: [
    "................K.................",
    "...............KHK................",
    "....KK........KHHHK........KK.....",
    "...KHHKKKK...KHHOHHK...KKKKHHK....",
    "...KHHHHHHKKKHHOGOHHKKKHHHHHHK....",
    "...KHHOOOHHHHOOGGGOOHHHHOOOHHK....",
    "....KHHOGGGOOGGGGGOOOOOGGGOHK.....",
    "...KKHOOOGGGGGGGGGGGOOGGOOOHK.....",
    ".KKGGGGGGGGYYYYYGGGGGGOGGGGGOKK...",
    "KHHGYYYYGYYYYYYYYYGGGGGOYYYGOOHKK.",
    ".KGGYYYYHHHYYYYYYYGGGGHHHYYGGOOHHK",
    ".KGGYYYYHHHHHYYYYYYGHHHHHYHGGOHHK.",
    ".KGGGGGHHYHHHHHYYYHHHHHYYHHGGOHK..",
    ".KHGGGGHHHKKHHHYYYHHHKKHHHHGOOHK..",
    "..KGGGHGGKKWWKYYHGYKKWWKHHHGOHK...",
    "..KHHHHGGKKWWKHHHGHKKWWKOOHHHHK...",
    "..KHHHHOGKNNNKOHHGGKNNNKOOHHHHK...",
    "..KHHOHOGYKKKYGOGYYYKKKOOOHOOHHK..",
    ".KHHOOOGGYYYYDHHHHDDYYGGOHOOOOHK..",
    ".KHOOOOGGYYYYYDDDDDYYYGGOHOOOOOHK.",
    "KHHHHHHGGGGGGGGDDDGGGGGGOHHHHHHHHK",
    ".KKKHHHHGGGGGGGHDGGGGGGOHHHHHHKKK.",
    "....KKHOHHGGGOOHHHGGGOOHHOHKKK....",
    "....KHHOOHHHHHHHHHHHHHHHOOHHK.....",
    "....KHOOOBWHHHHHHHHHHHWBOOOHK.....",
    "....KHOOOBWWWBHHHHHBWWWBOOOHK.....",
    "...KHHHHHBBWBBHHHHHBBWBBHHHHHK....",
    "...KHHKKKKBWBKKKHKKKBWBKKKKHHK....",
    "....KK...KBBBK..K..KBBBK...KK.....",
    "..........KKK.......KKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const roar = pulse(t, 5, 14, 39, 49);
    const open = pulse(t, 14, 25, 32, 39);
    tilt(leftBand, 24, 4, .15 * open);
    tilt(rightBand, 24, 4, -.15 * open);
    paint(jaw, 0, Math.round(5 * roar));
    paint(lion, 0, -Math.round(3 * roar));
    if (t >= 45 && t < 54) {
      const r = 5 - Math.abs(49 - t);
      shine(11, 31, r);
      shine(37, 31, r);
    }
    return canvas;
  };
})();
return lionbangle_16bit;
},
function(){
const chawanmushi_16bit = (() => {
  // 銀杏の茶わん蒸し　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", E: "#bf1c39", P: "#ff8980",
    H: "#733828", J: "#aa5128", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", V: "#154336", L: "#adec55",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const cup = { x: 1, y: 11, rows: [
    "...................KKKKKKKKK...................",
    ".............KKKKKKCCCCCCCCCKKKKKK.............",
    "..........KKKCCCCCCWWWWWWWWWCCCCCCKKK..........",
    ".......KKKCCCWWWWWWSSSSSSSSSWWWWWWCCCKKK.......",
    ".....KKCCCWWWSSSSSSSSSSSSSSSSSSSSSWWWCCCKK.....",
    "....KCCWWWSSSSSSSSSJJJJJJJJJSSSSSSSSSWWWCCK....",
    "...KCCWWSSSSSJJJJJJJJJJJJJJJJJJJJJSSSSSWWCCK...",
    "..KCWWWSSSJJJJJJJJJJJJJJJJJJJJJJJJJJJSSSWWWCK..",
    ".KCWWWSSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJSSWWWCK.",
    ".KCWWSSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJSSWWCK.",
    "KCWWSSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJSSWWCK",
    "KCWWSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJSWWCK",
    "KCWWSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJSWWCK",
    "KBCWWJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJWWCBK",
    "KBCWWWJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJWWWCBK",
    ".KBCWWWJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJWWWCBK.",
    ".KBBCCWWJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJWWCCBBK.",
    ".KBbBCCWWWJJJJJJJJJJJJJJJJJJJJJJJJJJJWWWCCBABK.",
    ".KBbCBBCCCWWWJJJJJJJJJJJJJJJJJJJJJWWWCCCBBAABK.",
    ".KBbCWWBBBCCCWWWWWWJJJJJJJJJWWWWWWCCCBBBAAACBK.",
    "..KBCCWWWWBBBCCCCCCWWWWWWWWWCCCCCCBBBaaaAAABK..",
    "..KBbbcccWcccBBBBBBCCCCCCCCCBBBBBBccaaAAaaaBK..",
    "..KBbbccccWWWWWcWWWBBBBBBBBBWWWWccWAAAAAaaaBK..",
    "..KBbbccccWWWWWWccccccWWWWWWccccccWAAAAAaabBK..",
    "..KBBbbcccWWWWWWccccccWWWWWWccccccWAAAAAaaBBK..",
    "...KBbbcccWWWWWWccccccWWWWWWccccccWAAAAAaaBK...",
    "...KBCCWWcWWWWWWccccccWWWWWWccccccWAAAaaACBK...",
    "...KBCCWWWcccccWccccccWWWWWWccccWWaaaaaaACBK...",
    "...KBCCWWWccccccWWWWWWccccccWWWWWWaaaaaaACBK...",
    "...KBBCCWWccccccWWWWWWccccccWWWWWWaaaaaaABBK...",
    "....KBCCWWccccccWWWWWWccccccWWWWWWaaaaaaCBK....",
    "....KBbbcWccccccWWWWWWccccccWWWWWWaaaaAAbBK....",
    "....KBBCCcWWWWWcWWWWWWccccccWWWWccAAAAACBBK....",
    ".....KBBCCCWWWWWccccccWWWWWWccccWAAAACCBBK.....",
    "......KBBCCCCWWWWWWWWWWWWWWWWCCCCAAACCBBK......",
    ".......KBBBCCCCWWWWWWCCCCCCCCCCCCACCBBBK.......",
    "........KKBBCCCCCCCCCCCCCCCCCCCCCCCBBBK........",
    "........KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK........",
    ".........KBBAAAAAAAAAAAAAAAAAAAAAAABBK.........",
    "..........KBBBAAAAAAAAAAAAAAAAAAABBBK..........",
    "...........KKBBBBBBAAAAAAAAABBBBBBKK...........",
    ".............KKKKKKBBBBBBBBBKKKKKK.............",
    "...................KKKKKKKKK..................."
  ] };

  const custard = { x: 6, y: 16, rows: [
    "..............YYYYYYYYY...EE.........",
    "........YYYYFFLLLLLYYYYYEEPFFEE......",
    ".....YYFFFFFFLLLLLLLFFEEPPPFFPPEE....",
    "...YYFFFFFFFVLLLLLLLVEPPPEEFFPPPPE...",
    "..YWWWWWFFFFVLLLLLLLLLEEEEEFFPPPPEY..",
    ".YYFFFGGGGGFVVLLLLLLLLLEEEFFYYEFFFFY.",
    "TYYYFGYYYGGGFLLLLLLLLLLVFFFYYEEFFFFYT",
    "TYYYHYYYYYGGVLLLLLVLLLLVFFYYYEPPPEYYT",
    "TTYYHGYYYGGGVLLLLLVLLLVVEEEEEPPPEEYTT",
    ".TTYHHGGGGGHVVLLLVVVVVVYEEPPPPPEEYTT.",
    "..TTTHHHHHHHYVVVVVYVVVYYYEEPPEEETTT..",
    "...TTTTHHHYYYYVVVYYYYYYYYYEEETTTTT...",
    ".....TTTTTTTTTYYYYYYYYYTTTTTTTTT.....",
    "........TTTTTTTTTTTTTTTTTTTTT........",
    "..............TTTTTTTTT.............."
  ] };

  const lid = { x: -1, y: 4, rows: [
    "....................KKKKKKKKKK.....................",
    "..................KKKKKKKKKKKKKKK..................",
    ".................KKKKdddddddcKKKKK.................",
    "................KKKdnnnnnnndddccKKK................",
    "...............KKKdnnWWWWWnndddccKKK...............",
    "..............KKKdddnWWWWWndddddcbKKK..............",
    "...........KKKKKKbdddddddddddddccbKKKKKK...........",
    "........KKKKKKKWWbbdddddddddddccbbWWKKKKKKK........",
    "......KKKKKKWWdWWWbbbdddddddcbbbbWCddWWKKKKKK......",
    ".....KKKKWWdWWWWWWbdbbbbbbbbbbbcbWWWCdddWWKKKK.....",
    "....KKKWdddWWWWWWWbddddbbbbbdddcbWWWWWCbdddWKKK....",
    "...KKKWddWWWWWWWWSbddddddddddddcbSWWWWWCbbddWKKK...",
    "..KKKWdbWWWWWWWWWSbcddddddddddccbSWWWWWWCWbbdWKKK..",
    "..KKWdbWWWWWWWWWSSSbcccccccccccbSSSWWWWWCCWbbdWKK..",
    ".KKKdbbWWWWWWWWWWSSSbbbbbbbbbbbSSSWWWWWWCCWWbbdKKK.",
    ".KKWdbWWWCWWWWWWWSSSSSSSSSSSSSSSSSWWWWWCCCWWWbdWKK.",
    "KKKWdbWWWWCWWWWWWWWSSSSSSSSSSSSSWWWWWWCCCWWWWbdWKKK",
    "KKAWbdWWWWWCCWWWWWWWWWWSSSSSWWWWWWWWCCCCWWWWWdbWAKK",
    "KKAAWbdWWWWWCCCWWWWWWWWWWWWWWWWWWWCCCCCWWWWWdbWAAKK",
    "KKAAWbbddWWWWWCCCCCCWWWWWWWWWCCCCCCCCWWWWWddbbWAAKK",
    "KKBAAWbbdddWWWWWCCCCCCCCCCCCCCCCCCCWWWWWdddbbWAABKK",
    "KKKAAAWWbbbdddWWWWWWWWCCCCCCCWWWWWWWWdddbbbWWAAAKKK",
    ".KKBAAAWWbbbbbddddddWWWWWWWWWWWddddddbbbbbWWAAABKK.",
    ".KKKBAAAAWWbbbbbbbbbdddddddddddbbbbbbbbbWWAAAABKKK.",
    "..KKKBBAAAAAWWWbbbbbbbbbbbbbbbbbbbbbWWWAAAAABBKKK..",
    "...KKKKBBAAAAAAWWWWWbbbbbbbbbbbWWWWWAAAAAABBKKKK...",
    "....KKKKKBBAAAAAAAAAAWWWWWWWWWAAAAAAAAAABBKKKKK....",
    "......KKKKKBBBAAAAAAAAAAAAAAAAAAAAAAABBBKKKKK......",
    "........KKKKKKBBBBBBBAAAAAAAAABBBBBBBKKKKKK........",
    "..........KKKKKKKKKKKBBBBBBBBBKKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "....................KKKKKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 19, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const phase = (t + 26) % 72;
    const rise = pulse(phase, 5, 21, 45, 63);
    const wobble = Math.sin(phase * Math.PI / 4) * pulse(phase, 11, 20, 27, 49);
    paint(cup);
    stretch(custard, 24, 28, 1 - wobble * .025, 1 + .12 * wobble);
    tilt(lid, 24, 21, -.26 * rise, Math.round(8 * rise), -Math.round(15 * rise));
    return canvas;
  };
})();
return chawanmushi_16bit;
},
function(){
const seadome_16bit = (() => {
  // 海底のドーム基地　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    Z: "#10959a", X: "#3bd7bf", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const tube = { x: -1, y: 26, rows: [
    "...KKK..................KKKKKKK..................KKK...",
    "..KBSBK...........KKKKKKWWWWWWWKKKKKK...........KBSBK..",
    ".KBCCCBKKKKKKKKKKKWWWWWWWWWWWWWWWWWWWKKKKKKKKKKKBCCCBK.",
    ".KBAASBSSSSSSSSSWWWWWWWbbbbbbbbbWWWWWWWSSSSSSSSSBAASBK.",
    ".KBAASBWWWWWWWWWWWbbbbbbbbbbbbbbbbbbbWWWWCCCCCCCBAASBK.",
    ".KBAASBAAAAAWWWWbbbbbbbbbbbbbbbbbbbbbbbWWWWAAAAABAASBK.",
    "KCBAASBCCCCWWWbbbbbbbbbWWWWWWWWWbbbbbbbbbWWWCCCCBAASBCK",
    "KCBAASBCCCCWWbbbbbWWWWWWWWWWWWWWWWWWWbbbbbWWCCCCBAASBCK",
    "KSBAASBSSSWWbbbbWWWWWWWWWWWWWWWWWWWWWWWbbbbWWSSSBAASBSK",
    "KSBAASBSSSWbbbbWWWWWWWWWWWWWWWWWWWWWWWWWbbbbWSSSBAASBSK",
    "KBBAASBSSSWbbbWWWWWWWWWWWWWWWWWWWWWWWWWWWbbbWSSSBAASBBK",
    "KBBAASBAASSbbbbWWWWWWWWWWWWWWWWWWWWWWWWWbbbbSSAABAASBBK",
    "KBBAASBAABSWbbbbWWWWWWWWWWWWWWWWWWWWWWWbbbbWSBAABAASBBK",
    ".KBAASBAAABSWbbbbbWWWWWWWWWWWWWWWWWWWbbbbbWSBAAABAASBK.",
    ".KBSSSBSSSBBSSbbbbbbbbbWWWWWWWWWbbbbbbbbbSSBBSSSBSSSBK.",
    ".KBBSBBBBBBBBSSSbbbbbbbbbbbbbbbbbbbbbbbSSSBBBBBBBBSBBK.",
    "..KBBBKKKKKKBBBSSSbbbbbbbbbbbbbbbbbbbSSSBBBKKKKKKBBBK..",
    "...KKK......KKBBBBSSSSSbbbbbbbbbSSSSSBBBBKK......KKK...",
    "..............KKBBBBBBBSSSSSSSSSBBBBBBBKK..............",
    "................KKBBBBBBBBBBBBBBBBBBBKK................",
    "..................KKKKKKBBBBBBBKKKKKK..................",
    "........................KKKKKKK........................"
  ] };

  const glass = { x: 7, y: 2, rows: [
    ".................KKKKK.................",
    ".............KKKKaaaaaKKKK.............",
    "...........KKaaaadddddaaaaKK...........",
    "..........KaacddnnnnnddddcaaK..........",
    "........KKacdnnnnnnnnnnndddcaKK........",
    ".......KaadnnnnnnnnnnnnnnndddaaK.......",
    "......KaadnnnnnnnnnnnnnnnnndddaaK......",
    ".....KaadnnnnnnnnnnnnnnnnnnndddaaK.....",
    ".....KadnnnWWWnnnnnnnnnnnnnnndddaK.....",
    "....KacnnnWWWWnnnnHHHnnnnnnnnnddcaK....",
    "...KacnnnWWWWWnnnHHOHHnnnnnnnnnddcaK...",
    "...KadnnnWWWWnddHHOROHHddnnnnnndddaK...",
    "..KacnnnWWWWdddHHOPPROHHdddnnnnnddcaK..",
    "..KacnnWWWWWddHHOPPPRROHHddddnnnddcaK..",
    ".KacnnWWWWWddHHOPPPRRRROHHddddnnnddcaK.",
    ".KacnnWWWWdddHOPPPRRRRRRROHddddnnddcaK.",
    ".KacnnWWWdddHOPPPRRRRRRRRROHdddnnddcaK.",
    ".KannnnddddHOPPPRRRRRRRRRRROHdddnnddaK.",
    "KacnnnndddHORPPRRRRRRRRRRRRROHddnnddcaK",
    "KacnnWWddHORRRRRRRRRRRRRRRRRROHddnddcaK",
    "KacnnWWdHOOOOOOOOOOOOOOOOOOOOOOHdnddcaK",
    "KacnnWWHHHHHHHHHHHHHHHHHHHHHHHHHHnddcaK",
    "KacnndddddHGGGGGGGGGGGGGGGGOHdddddddcaK",
    "KacnndddddHGbccbGGGGJJJJGGGOHdddnnddcaK",
    "KaccndddddHbWWccbGGYYYYJJGGOHddnnndccaK",
    ".KacnddddXHbWWdcbGDOOOOOJDGOHXdnnddcaK.",
    ".KacnddXXXHbcdccbGDOOOOOJDGOHXnnnddcaK.",
    ".KaccnXXXXHbbccbbGDOOOOOJDGOHnnnXdccaK.",
    ".KaccXXXXXHGbbbbGGDOOOOIJDGOHnnXXXccaK.",
    "..KaZXXXXXHGGGGGGGDOOOOIJDGOnnnXXXZaK..",
    "..KAAXXXXXHOGGGGGGDJOOOJJDOOnnXXXXZAK..",
    "...KAAAXXXHHOOOOOOODJJJJDOOHHXXXXAAAK..",
    "...KAAAAAXXHHHHHHHHHDDDDHHHHXXXXAAAK...",
    "....KAAWWWWXXXXXXXXXXXXXXXXXXXAAAAAK...",
    "....KAAWWWWWWWWWAAAAAAAAAAAAAAAAAAK....",
    ".....KAAAAWWWWWWWWWAAAAAAAAAAAAAAAK....",
    ".....KAAAAAAAAAWWWWAAAAAAAAAAAAAAK.....",
    "......KKAAAAAAAAAAAAAAAAAAAAAAAKK......",
    "........KKAAAAAAAAAAAAAAAAAAAKK........",
    "..........KaAAAAAAAAAAAAAAAaK..........",
    "...........KKaaaacccccaaaaKK...........",
    ".............KKKKaaaaaKKKK.............",
    ".................KKKKK................."
  ] };

  const bubble = { x: -3, y: -3, rows: [
    "..bbb..",
    ".bWW.b.",
    "bnWWd.b",
    "bnnnddb",
    "b.ddd.b",
    ".b.d.b.",
    "..bbb.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(tube);
    paint(glass);
    for (let j = 0; j < 4; j++) {
      const x = [12, 40, 6, 46][j];
      const on = pulse(t, j * 6, 5 + j * 6, 32 + j * 6, 39 + j * 6);
      disk(x, 35, 3, "a");
      disk(x, 35, 2, on > .5 ? "G" : "c");
      dot(x - 1, 34, on > .5 ? "F" : "n");
    }
    for (let i = 0; i < 3; i++) {
      const f = ((t + i * 20) % 60) / 60;
      const x = Math.round((i === 1 ? 10 : 42) + Math.sin(12 * f) * 3);
      const y = 15 - Math.round(f * 22);
      const size = (i === 0 ? 1 : .7) * Math.min(1, f * 7, (1 - f) * 9);
      if (size >= .85) paint(bubble, x, y);
      else if (size > .16) {
        const r = size > .46 ? 2 : 1;
        disk(x, y, r, "b");
        disk(x, y, r - 1, "n");
        dot(x, y - r, "W");
      }
    }
    return canvas;
  };
})();
return seadome_16bit;
},
function(){
const cattleyas_16bit = (() => {
  // 温室のカトレア　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", m: "#981859", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc"
  };

  const green = { x: -1, y: 17, rows: [
    "..............................................KKK....",
    ".............................................KVVVK...",
    ".............................................KVUVK...",
    ".............................................KVUVK...",
    ".............................................KVUVK...",
    ".............................................KVUVK...",
    "............................................KVUVVK...",
    "............................................KVUVVK...",
    "..........................................KKUVUVVK...",
    ".KK......................................KVUVVVVK....",
    "KVVKKKK.................................KVUVVVVVK....",
    "KVNVVVVKK..............................KUUVVVVVVK....",
    ".KNUNVVVVKK...........KKKKK...........KUVVVVKKKK.KKK.",
    ".KVNUUNVVVVKK........KVVVVVK.........KUVVVVKKKKKKVVVK",
    ".KVNNUUUNVVVVKK......KVNNVVK.......KKUVVVVKVVVVVNNNVK",
    "..KVNUUUUUNVVVVKK....KVNNVVK......KVUVVVVVVNNNUUNNVK.",
    "..KVNNULLUUUNVVVVKK..KVNNVVK.....KVUVVVVNNNNUUUNNNVK.",
    "...KNNNLLLLUUUVVVVVK.KVNNVVK....KVUVVVVNNUUUUUNNNVK..",
    "...KVNNNLLLLUUUNVVVVKKVNNVVK...KVUVVVNNUUULLLNNNNVK..",
    "...KVNNNUULLLLUNNVVVVKVNNVVK..KVUVVVNUUULLLLLNNNVK...",
    "....KVNNNUULLLLLNNNVVVVNNVVKKKUUVVVUULLLLLLNNNNVVK...",
    "....KVNNNNUUULLLLNNNNVVNNVVKVUVVVVULLLLLLUNNNNNVK....",
    ".....KVNNNNNUUULLNNNNNVNNVVVUVVVVLLLLLUUUNNNNNVVK....",
    "......KVNNNNNNUUUUNNNNVNNVVUVVVVULLLUUUUNNNNNVVK.....",
    ".......KVNNNNNNUUUUNNNVNNVUVVVUUUUUUUUNNNNNVVVK......",
    "........KVNNNNNNNUUNNNVVNVVVVUUUUUUUNNNNNNVVKK.......",
    ".........KVNNNNNNNNUNNVVNVVVUUUUUUNNNNNNNVVK.........",
    "..........KVNNNNNNNNNNVVNNVVUUUNNNNNNNNVVVK..........",
    "...........KVNNNNNNNNNVVNNVVUNNNNNNNNNVVKK...........",
    "............KVVNNNNNNVVVNNVVNNNNNNNNVVVK.............",
    ".............KKVVNNNNVNVNNVVNNNNNNVVVKK..............",
    "...............KKVVVVVVVNNVVNNNNVVVKK................",
    ".................KKKVVVVNNVVNVVVKKK..................",
    "....................KKKVNNVVVKKK.....................",
    "......................KVNNVVK........................",
    "......................KVNNVVK........................",
    "......................KVVVVVK........................",
    "......................KVVVVVK........................",
    "......................KVVVVVK........................",
    ".......................KKKKK........................."
  ] };

  const petals = { x: -1, y: -1, rows: [
    ".......................KKK..................",
    "....................KKKgggK.................",
    "...................KgggiiggK................",
    "..................KggiiiiigK................",
    "..................KggiuuiiigK...............",
    "..........KKK....KggiiuuiiiggK.....KKK......",
    "......KKKKgggK...KggiiuuiiiigK..KKKgggK.....",
    ".....KgggghhhgK.KggiiiuuiiiiigKKgggghhgKK...",
    "....KgghhiihhhgKKggiiiuuiiiiigKgghhhiihggK..",
    "...KgghiiiiihhhgggiiiiuuiiiigKgghhiiWWihggK.",
    "..KghiiiWWiiihhhggiiiiuuiiiiggghiiWWiiiihggK",
    ".KghhiiWWWiiiihhhggiiiuuiiiigghiiiiiiiiiihgK",
    "KghhhiWWWiuuiiihhhgiiiuuiiigghiiiiuuiiiiihgK",
    "KghhiWWWiiuuuuiiihhhiiuuiiiggiiiuuuuiiiihhgK",
    ".KghiWWiiiiuuuuiiihhhiuuiiggiiuuuuuiiiiihhgK",
    ".KghiiiiiiiiiuuuuiihhhuuigghuuuuuiiiiiihhgK.",
    ".KgghiiiiiiiiiuuuuuihhhugguuuuuiiiiiiiihhgK.",
    ".KgghhiiiiiiiiiiuuuuihhhguuuuiiiiiiiiihhhgK.",
    "..KgghhhiiiiiiiiiiuuiihhhuuiiiiiiiiihhhhggK.",
    "..KgghhhhiiiiiiiiiiiihhhiiiiiiiiiihhhhgggK..",
    "..KgggggghhhhhhhiiiiihhhhiiiiihhhhhhgggKK...",
    "...KKKKggggghhhiiiiihhhhhhiiiiihhhggggK.....",
    ".......KKggghhiiiiiihhhhhhiiiiiigggggK......",
    "........KgghhiiiiiihhhhhhhhiiiiiiggKK.......",
    ".......KgghhiiiiihhhhhhhhhhhhiiiiihggKK.....",
    ".......KgghiihhhhgggggggghhhhhhhhiihhggKK...",
    "......KgghhhhhhhggggggggggghhhhhhhhhhhhggK..",
    "......KghhhhhhhgggKKKKKKKgggghhhhhhhhhggK...",
    ".....KgghhhhhhgggK.......KKgggghhhhhhggK....",
    ".....KghhhhhhgggK..........KKgggghhgggK.....",
    "....KggghhhhggKK.............KKgggggKK......",
    ".....KKggghggK.................KKggK........",
    ".......KKKggK....................KK.........",
    "..........KK................................"
  ] };

  const lip = { x: 7, y: 15, rows: [
    ".............mmm............",
    "............mmmmmmm.........",
    "..........mmYYYGMmmm........",
    ".........mYFFFFYYGMmm.......",
    "........mYYFFFFYYYGMmm......",
    ".......mMYYYYYYYYYGGMm......",
    "......mMOYYYYYYYYYGGOMm.....",
    ".....mmMOGYYYYYYYGGGOMmmm...",
    "...mmmmMOOGGYYYGGGGOOMmmmmm.",
    "..mmmmrrMOOGGGGGGGOOMrrrmmmm",
    "..mmrrrrrMOOOGGGOOOMrrrrrrmm",
    ".mmmrpprrrMMMOOOMMMprrpprrmm",
    ".mmrrppprrppMMMMMrpprrpprrmm",
    "mmmrrrpprrppprrrrrpprppprrmm",
    "mmrrrrppprrpprrrrppprpprmmmm",
    ".mmrrrrpprrppprrrpprrppmmmm.",
    "..mmrrrpprrrpprrrpprrrmmm...",
    "...mmmrrrmmrpprrmpprrrmm....",
    "....mmmmmmmmrrrmmmmrrmmm....",
    ".....mmmmmmmmrmmmmmmmmm.....",
    "......mmm..mmmmm...mmm......",
    ".............mm............."
  ] };

  const bud = { x: 39, y: 9, rows: [
    "....KKKK.....",
    "...KiiihK....",
    "..KiuuuihK...",
    ".KiuuuuuihK..",
    ".KiuuuuuihgK.",
    "KiiuuuuuiihK.",
    "KiiuuuuuiihK.",
    "KiiuuuuuiihgK",
    "KiiiuuuiiihgK",
    "KiiiiiiiiihVK",
    "KgiiiiiiihVVK",
    "KViiiiiiiVVVK",
    ".KVViiiiVVUVK",
    ".KVUVViVVUVK.",
    ".KgVUUVVUUVK.",
    "..KVVUUUUVVK.",
    "...KVVVUVVK..",
    "....KgVVKK...",
    ".....KKK....."
  ] };

  const side = { x: -11, y: -11, rows: [
    "..........KKK..........",
    ".........KhhhK.........",
    "........KiiiiiK........",
    ".......KhiiiiihK.......",
    ".......KiiiiiiiK.......",
    ".....KKgiiiiiiigKK.....",
    "..KKKhhhiiiiiiihhhKK...",
    ".KiiiiiiihiiiiiiiiihK..",
    ".KiuuuuuihhiiuuuuuihhK.",
    "KiiuuuuuiiYYYuuuuuiihK.",
    "KiiuuuuuiYYYYYuuuuiihgK",
    "KiiiiiipOYYYYYOiiiiihgK",
    "KgiiiiipOYYYYYOriiihhgK",
    ".KiiiippOOYYYOOriiihgK.",
    ".KggghpppOOOOOprmhgggK.",
    "..KgggppppOOOpprmgggK..",
    "...KKgmppppppprrmgKK...",
    ".....KKppppppprmKK.....",
    "......KmmmrrrmmmK......",
    ".......KmmmmmmmK.......",
    "........KKmmmKK........",
    "..........KKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const f = pulse(t, 5, 24, 48, 67);
    const budOpen = pulse(t, 23, 41, 53, 65);
    paint(green);
    paint(petals);
    stretch(lip, 21, 17, .5 + f * .5, .53 + f * .47);
    paint(bud);
    if (budOpen) stretch(side, 0, 0, budOpen, .4 + .6 * budOpen, 46, 16);
    if (f > .6) {
      disk(21, 19, 2, "Y");
      span(19, 18, 3, "F");
    }
    return canvas;
  };
})();
return cattleyas_16bit;
},
function(){
const butterchurn_16bit = (() => {
  // バター作りの樽　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce"
  };

  const barrel = { x: 0, y: 13, rows: [
    "................KKKKKKKKKKK................",
    "..........KKKKKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKTTTTTTTTTKKKKKKKKKK.......",
    ".....KKKKKKTTTTTTIIIIIIIIITTTTTTKKKKKK.....",
    "....KKKKTTTIIIIIIIIIIIIIIIIIIIIITTTKKKK....",
    "...KKKTTIIIIIIIIIIIHHHHHIIIIIIIIIIITTKKK...",
    "..KKKTTIIOOOOOOHHHHDDDDDHHHHOOOOOIIITTKKK..",
    "..KKTTIIIIIIIIHHDDDDDDDDDDDHHIIIIIIIITTKK..",
    "..KKTTTIIIIIIHHDDDDDDDDDDDDDHHIIIIIITTTKK..",
    "..KKTTTTOOOOOOHHDDDDDDDDDDDHHOOOOOOTTTTKK..",
    "..KKHTTTTTTIIIIHHHHDDDDDHHHHIIIITTTTTTHKK..",
    "..KKKHTTTTTTTTTTTIIHHHHHIITTTTTTTTTTTHKKK..",
    "..KKHJHHTTTTTTTTTTTTTTTTTTTTTTTTTTTHHJHKK..",
    "..KKHJJJHHHTTTTTTTTTTTTTTTTTTTTTHHHJJJHKK..",
    "..KKHJJJOOTHHHHHHTTTTTTTTTHHHHHHJJHHJJHKK..",
    ".KKKDBBBBBBBBBBBBHHHHHHHHHBBBBBBBBBBBBDKKK.",
    ".KKDCCBBBCCCCCCCCCCCCCCCCCCCCCCBBBCCCCCDKK.",
    ".KKDSSAAAAAAAAAAAASSSSSSSSSSSSSAAASSSSBDKK.",
    ".KKDBDAAADAAAAAAAASSSSSSSSSSSSDAAADSSBBDKK.",
    ".KKDDBAAABBBBBBBBBBBBBBBBBBBBBBAAABBBBDDKK.",
    ".KKHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHKK.",
    ".KKHJJJOOTHHTIITTTTHHTOOOOOOOHHOJJJHHJJHKK.",
    ".KKHJJJOOTHHTIITTTTHHTOTTOOOOHHOOJJHHJJHKK.",
    ".KKHJJJOOTHHTIITTTTHHTOTTOOOOHHOOJJHHJJHKK.",
    ".KKHJJJOOTHHIIITTTTHHOOTTOOOOHHOOJJHHJJHKK.",
    ".KKHJJJOOTHHIITTTTTHHOOTTOOOOHHOOJJHHJJHKK.",
    ".KKHJJJOOTHHIITTTTTHHOOTTOOOOHHOOJJHHJJHKK.",
    "KKKHJJJOOTHHIITTTTHHHOOTTOOOOHHOOJJHHJJHKKK",
    "KKHJJJJOOTHHIITTTTHHTOOTTOOOOHHOOJJHHJJJHKK",
    "KKHJJJOOTTHHIITTTTHHTOOTTOOOOHHOOJJHHJJJHKK",
    "KKHDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDHKK",
    "KKDCCCBBBCCCCCCCCCCCCCCCCCCCCCCBBBCCCCCCDKK",
    "KKDSSSAAAAAAAAAAAASSSSSSSSSSSSSAAASSSSSBDKK",
    "KKDBSDAAADAAAAAAAASSSSSSSSSSSSDAAADSSSBBDKK",
    "KKDDBBAAABBBBBBBBBBBBBBBBBBBBBBAAABBBBBDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKHJJJHHTTTTTTTHHTOOOOOOOOOHHJJJJHHHKKK.",
    "..KKKHHJJJOOOOOOOTHHTOOOOOOOOOHHJJJJHHKKK..",
    "...KKKHHHJJJOOOOOOHHOOJJJJJJJJHHJJHHHKKK...",
    "....KKKKHHHJJJJJJJHHJJJJJJJJJJHHHHHKKKK....",
    ".....KKKKKHHHHHHHHHHHHHHHHHHHHHHHKKKKK.....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const stick = { x: 10, y: -1, rows: [
    "...KKKKKKKKKKKKKKKKK...",
    "..KJJJJJJJJJJJJJJJJJK..",
    ".KJIFFFFFFFFIIIIIIIIJK.",
    "KHOOOOOOOOOOOOOOOOOOJHK",
    "KHJOOOOOOOOOOOOOOOOJJHK",
    ".KHJJJJJJJJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHHK..",
    "...KKKKKHIITTOHKKKKK...",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITTOHK.......",
    ".......KHIITOOHK.......",
    ".......KHIIOOHHK.......",
    "........KHHHHHK........",
    ".........KKKKK........."
  ] };

  const butter = { x: 12, y: 18, rows: [
    "....HHHHHHHHHHH.....",
    "...HGGGGGGGGGGGH....",
    "..HGFFFFFFFYYYGGH...",
    ".HGWWWWWWYFFFFFYGH..",
    "HOYWWWWWWYFFFFFYYGH.",
    "HOYYYYYYYYFFFFFYYGOH",
    "HTYYYYYYYTYYYYYYYGOH",
    "HTYYYYYYYTYYYYYYGOOH",
    "HTTYYYYYTTOYYYGGOOH.",
    ".HTTYYYTTOOOOOOOOH..",
    "..HTTTTTHHHHOOOHH...",
    "...HTTTH....HHH.....",
    "....HHH............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k = t % 16;
    const deep = Math.round(10 * (1 - Math.cos(k * Math.PI / 8)) / 2);
    const lift = pulse(t, 40, 48, 51, 57);
    paint(barrel);
    stretch(stick, 21, 21, 1, 1 - deep / 22);
    if (lift) stretch(butter, 21, 21, .35 + .65 * lift, lift, 0, -Math.round(9 * lift));
    if (k >= 6) for (const dir of [-1, 1]) {
      const f = (k - 6) / 10;
      const x = 21 + dir * Math.round(5 + f * 16);
      const y = 21 - Math.round(Math.sin(f * 3.14) * (dir < 0 ? 9 : 6));
      disk(x, y, 2, "C");
      disk(x, y - 1, 1, "W");
      disk(x - 4 * dir, y + 3, 1, "F");
    }
    return canvas;
  };
})();
return butterchurn_16bit;
},
function(){
const turnskip_16bit = (() => {
  // 手番を休む　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", H: "#733828", J: "#aa5128", G: "#ffbf2f",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", a: "#202e63", b: "#2a56ae", d: "#64ceff",
    n: "#bcf4ff", o: "#ff6b22"
  };

  const rest = { x: 0, y: 12, rows: [
    ".........KKKKK.........",
    "......KKKNNNNNKKK......",
    ".....KUUUUUUUUUNNK.....",
    "....KUUUUUUUUUUUNNK....",
    "...KULLLLLLLUUUUUNNK...",
    "..KULLLLLLLLLUUUUUNNK..",
    ".KUULLLLLLLLLUUUUUUNK..",
    ".KULLLLLLLLLLLUUUUUNNK.",
    ".KUULLLLLLLLLUUUUUUNNK.",
    "KVUULLLLLLLLLUUUUUUNNVK",
    "KVUUULLLLLLLUUUUUUUNNVK",
    "KVUUUUUUUUUUUUUUUUUNNVK",
    "KVUUUUUUUUUUUUUUUUUNNVK",
    "KVNUUUUUUUUUUUUUUUNNNVK",
    ".KVPPPPUUUUUUUUUPPPPVK.",
    ".KVPPPPUUUUUUUUUPPPPVK.",
    "..KVNNUUUUUUUUUNNNNVK..",
    "..KVVNNNNNNNNNNNNNVVK..",
    "..KUVVNNNNNNNNNNNVVNK..",
    ".KVUUVVVVNNNNNVVVVNNVK.",
    ".KVUUUUVVVVVVVVVUUNNVK.",
    ".KVNUUUUUVVVVVUUUNNNVK.",
    "..KVUUUUUUUUUUUUUNNVK..",
    "..KVNNUUUUUUUUUNNNNVK..",
    "..KVNNNNNNNNNNNNNNNVK..",
    "..KNLLLLLLLLLLLLLLLNK..",
    ".KNUULLLLLLLLLUUUUUNNK.",
    "KVNUULLLLLLLLLUUUUUNNVK",
    ".KVNUUUUUUUUUUUUUUNNVK.",
    "..KVNNNNNNNNNNNNNNNVK..",
    "...KVVVVVVVVVVVVVVVK...",
    "....KKKKKKKKKKKKKKK...."
  ] };

  const awake = { x: 30, y: 12, rows: [
    ".........KKKKK.........",
    "......KKKJJJJJKKK......",
    ".....KoooooooooJJK.....",
    "....KoooooooooooJJK....",
    "...KoGGGYYGGoooooJJK...",
    "..KoGGYYYYGGGoooooJJK..",
    ".KooGYYYYGGGGooooooJK..",
    ".KoGGYYGGGGGGGoooooJJK.",
    ".KooGGKKGGGGGooKKooJJK.",
    "KHooGKWWKGGGGoKWWKoJJHK",
    "KHoooKWWKGGGooKWWKoJJHK",
    "KHoooKKKKoooooKKKKoJJHK",
    "KHoooKHHKoooooKHHKoJJHK",
    "KHJoooKKoooooooKKoJJJHK",
    ".KHPPPoooooooooooPPPHK.",
    ".KHPPPooooMMMoooJPPPHK.",
    "..KHJJoooooooooJJJJHK..",
    "..KHHJJJJJJJJJJJJJHHK..",
    "..KoHHJJJJJJJJJJJHHJK..",
    ".KHooHHHHJJJJJHHHHJJHK.",
    ".KHooooHHHHHHHHHooJJHK.",
    ".KHJoooooHHHHHoooJJJHK.",
    "..KHoooooooooooooJJHK..",
    "..KHJJoooooooooJJJJHK..",
    "..KHJJJJJJJJJJJJJJJHK..",
    "..KJYYYYYYYYYYYYYYYJK..",
    ".KJooooooooooooooooJJK.",
    "KHJooooooooooooooooJJHK",
    ".KHJooooooooooooooJJHK.",
    "..KHJJJJJJJJJJJJJJJHK..",
    "...KHHHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKKKK...."
  ] };

  const eyes = { x: 5, y: 20, rows: [
    ".KK.......KK.",
    "KWWK.....KWWK",
    "KWWK.....KWWK",
    "KKKK.....KKKK",
    "KNNK.....KNNK",
    ".KK.......KK.",
    ".............",
    ".....VVV....."
  ] };

  const moon = { x: 15, y: -1, rows: [
    ".....KKK..............",
    "....KnnnK.............",
    "...KnnnK..............",
    "..KnnnnK..............",
    ".KnnnnK...............",
    ".KnnnWWK..............",
    ".KnnWWWK..............",
    "KnnnWWK...............",
    "KnnWWWK...............",
    "KnnWWnnK..............",
    "KdnnnnnK..............",
    "KdnnnnnnK.............",
    "KbnnnnnnK.............",
    "KadnnnnnnKK.........K.",
    ".KbdnnnnnnnKK.....KKbK",
    ".KaddnnnnnnnnKKKKKbbaK",
    "..KbddddnnnddddddbbbK.",
    "..KabbdddddddddbbbbaK.",
    "...KabbbdddddbbbbbaK..",
    "....KaabbbbbbbbbaaK...",
    ".....KKaabbbbbaaKK....",
    ".......KKaaaaaKK......",
    ".........KKKKK........"
  ] };

  const halo = { x: -13, y: -7, rows: [
    ".........KKKKKKKKK.........",
    ".....KKKKWWWWWWWWWKKKK.....",
    "...KKWWWYYYYYYYYWWWWWWKK...",
    "..KWWWWWYYYYYYYYBBWWWWWWK..",
    ".KWWWBBBBBBBBBBBBBBBBBWWWK.",
    "KWWWBBBBBKKKKKKKKKBBBBBWWWK",
    "KWWBBKKKK.........KKKKBBWWK",
    "KWWWK.................KWWWK",
    "KBWWWKKKK.........KKKKWWWBK",
    ".KBWWWWWWKKKKKKKKKWWWWWWBK.",
    "..KBBWWWWWWWWWWWWWWWWWBBK..",
    "...KKBBBBWWWWWWWWWBBBBKK...",
    ".....KKKKBBBBBBBBBKKKK.....",
    ".........KKKKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const sleep = pulse(t, 12, 21, 54, 64);
    const change = pulse(t, 16, 34, 50, 68);
    const y = Math.round(5 * sleep);
    const x = Math.round(11 + change * 30);
    paint(rest, 0, y);
    paint(awake);
    if (sleep < .5) paint(eyes, 0, y);
    else {
      stroke(5, 24 + y, 9, 24 + y, 2, "K");
      stroke(14, 24 + y, 18, 24 + y, 2, "K");
      disk(12, 28 + y, 1, "V");
    }
    paint(moon, 0, -4 - Math.round(sleep * 4));
    const arc = Math.round(9 * Math.sin(change * Math.PI));
    paint(halo, x, 9 - arc);
    if (change === 1) shine(49, 8, 3 + Math.round(Math.sin(t * Math.PI / 4)), "Y");
    return canvas;
  };
})();
return turnskip_16bit;
},
function(){
const webhook_16bit = (() => {
  // 外部サービスを連携　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Q: "#0b5263", X: "#3bd7bf", z: "#9cffe7",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const socket = { x: -11, y: -11, rows: [
    ".........KKKKK.........",
    "......KKKbbbbbKKK......",
    ".....KcccccccccbbK.....",
    "....KcccccccccccbbK....",
    "...KcdddddaaaccccbbK...",
    "..KcddnaaaaaaaaaccbbK..",
    ".KccddaaaWWWCaaaaccbK..",
    ".KcddaaaWWWWWCCaaacbbK.",
    ".KccdaaWWWBBBWCCaacbbK.",
    "KaccdaWWWBBBBBWCSacbbaK",
    "KaccaaWWBBBaBBBCCaabbaK",
    "KaccaSWWBBaaaBBCCSabbaK",
    "KaccaSCWBaaaaaBCCSabbaK",
    "KabccSSCWBaaaBCCSSbbbaK",
    ".KabcaSCCWBaBCCCSabbaK.",
    ".KabbaSSCCCCCCCSSabbaK.",
    "..KabbaSSSCCCSSSabbaK..",
    "..KaabbaSSSSSSSabbaaK..",
    "...KaabbbbSSSbbbbaaK...",
    "....KaaaabbbbbaaaaK....",
    ".....KKaaaaaaaaaKK.....",
    ".......KKaaaaaKK.......",
    ".........KKKKK........."
  ] };

  const light = { x: -7, y: -7, rows: [
    ".....QQQQQ.....",
    "...QQNNNNNQ....",
    "..QULLLUUUNQ...",
    ".QULLLLLUUUNQ..",
    ".QLLLLzzzUUNNQ.",
    "QUULLzzWzzUUNQ.",
    "QUUUzzWWWzzUNVQ",
    "QUUUzWWWWWzUNVQ",
    "QVUUzzWWWzzNNVQ",
    ".QUUUzzWzzUNVQ.",
    ".QVUUUzzzUNVVQ.",
    "..QVVNNNNNVVQ..",
    "...QVVVVVVVQ...",
    "....QQVVVQQ....",
    "......QQQ......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const points = [[24, 10], [9, 38], [40, 38], [24, 10]];
    for (let j = 0; j < 3; j++) {
      const [x, y] = points[j], [u, v] = points[j + 1];
      const bendX = [-7, 0, 7][j], bendY = [-3, 6, -3][j];
      const point = f => [Math.round(x + (u - x) * f + 4 * f * (1 - f) * bendX),
        Math.round(y + (v - y) * f + 4 * f * (1 - f) * bendY)];
      for (const [c, w] of [["K", 9], [j === 1 ? "V" : "a", 7], [j === 1 ? "U" : "c", 5], [j === 1 ? "L" : "d", 2]]) {
        for (let i = 0; i < 16; i++) stroke(...point(i / 16), ...point((i + 1) / 16), w, c);
      }
      if (Math.floor(t / 18) === j) {
        const [px, py] = point((t % 18) / 18);
        disk(px, py, 4, "X");
        disk(px, py, 3, "W");
      }
    }
    for (let j = 0; j < 3; j++) {
      paint(socket, ...points[j]);
      if (Math.abs(t - j * 18) <= 4 || (j === 2 && t > 36)) paint(light, ...points[j]);
    }
    if (t > 33 && t < 44) shine(45, 32, 5 - Math.abs(t - 38));
    return canvas;
  };
})();
return webhook_16bit;
}
]);
