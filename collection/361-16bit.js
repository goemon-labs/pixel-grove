window.pixelBatch("361-16bit",[
function(){
const magician_16bit = (() => {
  // 手品師　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", G: "#ffbf2f",
    Y: "#fff28a", Z: "#10959a", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", s: "#f39964", t: "#ffdab3"
  };

  const magus = { x: -2, y: -1, rows: [
    "..........................KK..............",
    "............KKKKKKKK...KKKKKK.............",
    "..........KKKKKKKDDDKKKKKKKKKK............",
    "........KKKKKKKKKKKKKKKKKKKKKKK...........",
    "......KKKKKKKKDDDDDKKKKKKKKDDDKK..........",
    ".....KKKKKKKDDDDDDDDDDDDDDDDDKKK..........",
    "....KKKKKKDDDDDDDDDDDDDDDDDDKKKKK.........",
    "....KKKKDDDDDBBDDDDDDDDDDDDDKKKKKK........",
    "...KKKKKDDDBBBBDDDDDDDDDDDDKKKKKKK........",
    "...KKKKDDBBBBBDDDDDDDKKDDDKKKKKKK.........",
    "..KKKKKDDBBBDDDKDDDDKKKKKKKKKKKKK.........",
    "..KKKKDDDDDDDKKKDDDKKKKKKKKKKKKKK.........",
    ".KKKKKDDDDDKKKKDDKKKKKKttKKKKKKK..........",
    ".KKKKDDDDKKKKKKDKKKKKKKttttttKKK..........",
    ".KKKKDDKKKKKKKKKKttKKKtttttttttK..........",
    ".KKKKKKKKKKKKKKKtttKKttttttttttK..........",
    ".KKKKKKKKKKKKKKttttKKttttttKKtttK.........",
    ".KKKKKKKtKKKKttttKKKttttttKWWKttK.........",
    ".KKKKKKttKKKKtttKKWWKtttttKWWKttK.........",
    "..KDKKttttKKKtttKKWWKtttttKKKKttK.........",
    "..KKKtttttKKHtttKKKKKtttttKZZKttK.........",
    "..KKHHtttttKHtttKZZZKttttttKKttK..........",
    "...KKHHtttHKtttttKKKtttttttttttK..........",
    "...KKKHHHHHtttPPPPttttttttttttK...........",
    "....KKDHGGGtttPPPPttttttttttttK...........",
    "....KKKYYYGGttttttttttHHHHtttK............",
    ".....KYYYYYGGstttttttttttttsKK............",
    "....KHGYYYGGGHstttttttttttsDDDK...........",
    "....KHGgggggGHsssstttttssDDDDDDK..........",
    "....KihhhiiigHKKKsssssWWWWRMDDDDK.........",
    "...KihhhhhiiigKKKKKRWWWMMRRRDDDDDK........",
    "...KhhhhhhhiiggBRRRRRMMMRRRRRDDDDDK.......",
    "..KiihhhhhiiiigBMRRRMMMMMRRRDDDDDDDK......",
    "..KiiihhhiiiiigfMMRMMMMMMMRMDDDDDDDDK.....",
    "..KiiiiiiiiiiigfMMMMMWWWMMMMDDDDDDDDDK....",
    "..KfiiiiiiiiiggfMMBBWWWWWWMMDDDDDDDDDDK...",
    "...KiiiiiiiiigfDDDBBBWWWWDDDDDDDDDDDDDDK..",
    "...KfiiiiiiigffDDBBBBWWWWDDDDDDDDDDDDDK...",
    "...KfffgggggffDDDDBBBBWWWDDDDDDDDDDDDDK...",
    "..KffffffffffDDDDDDBBBWWDDDDDDDDDDDDDK....",
    ".KfffghhfffgDDDDDDDDDBBWDDDDDDDDDDSSSKK...",
    ".KfffghhggggDDDDDDDDDDBDDDDDDDDAAAAAAASK..",
    "KfffgggggggDBDDDDDDDDDWDDDDDDDDACWWCCASSK.",
    ".KfgggggggKBBDDDDDDDDDDDDDDDDDAACWWCCAASK.",
    ".KfffgggggKBBDDDDDDDDDDDDDDDDDAACCCCCAASBK",
    "..KffffffgKBBDDDDDDDDDDDBBBBBBAAAAAAAAASBK",
    "..KfffffffKBBBBBBBBDKKKKBBBBBBBAAAAAAASSBK",
    "...KffffffKBBBBBBBBDKKKKBBBBBBBAAAAAAASBK.",
    "...KffffffKBBBBBBBBDKKKKBBBBBBBBBBSSSBBBK.",
    "....KffKKKKBBBBBBBBDKKKKBBBBBBBBBBBBBBBK..",
    ".....KK..KKDBBBBBBDDKKKKDBBBBBBBDDBBBKK...",
    "..........KKDDDDDDDKK..KKDDDDDDDDKKKK.....",
    "...........KKKKKKKKK....KKKKKKKKKK........",
    "............KKKKKKK......KKKKKKKK........."
  ] };

  const baton = { x: 7, y: 18, rows: [
    "..............................KKK.",
    ".............................KWWWK",
    "...........................KKWWWWK",
    "..........................KWWWWWWK",
    ".........................KWWWWWWK.",
    "........................KKWWWWWK..",
    ".......................KKBWWWKK...",
    "......................KBBKKKKK....",
    ".....................KBKKKKKK.....",
    "....................KBKKKKK.......",
    "...................KBKKKKK........",
    ".................KKBKKKKK.........",
    "................KKBKKKKK..........",
    "........KKKKK..KKBKKKKK...........",
    ".KKKKKKKAAASSKKBBKKKKK............",
    "KDDDDDACCCCCASBKKKKKK.............",
    "KDDDDAACWWCCAASKKKK...............",
    "KDDDDAACCCCCAASBKK................",
    "KDDDDAAAAAAAAASBK.................",
    "KDDDDBAAAAAAASBBK.................",
    ".KKDDDBBAAASSBBK..................",
    "...KKDDBBBBBBBDK..................",
    ".....KKKKBBBDDDK..................",
    "......KKKKDDDDDK..................",
    ".......KKKKKKKK..................."
  ] };

  const hat = { x: 28, y: 26, rows: [
    "..........KKKKKKKKK..........",
    ".....KKKKKBBBBBBBBBKKKKK.....",
    "...KKBBBBBKKKKKKKKKBBBBBKK...",
    "..KBBBKKKKKKKKKKKKKKKKKBBBK..",
    ".KBBKKKKKKKKKKKKKKKKKKKKKBBK.",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKBBK",
    ".KBBKKKKKKKKKKKKKKKKKKKKKBBK.",
    "..KBBBKKKKKKKKKKKKKKKKKBBBK..",
    "...KKBBBBBKKKKKKKKKBBBBBKK...",
    "...KKMRRPPBBBBBBBBBRRRRMKK...",
    "....KMRRPPPPPRRRRRRRRRRMK....",
    "....KMMMMMMMMMMMMMMMMMMMK....",
    "....KMMMMMMMMMMMMMMMMMMMK....",
    "....KKKDBBBBDDDDDDDDDDKKK....",
    "....KKKDBBBBDDDDDDDDDDKKK....",
    "....KKKDBBBBDDDDDDDDDDKKK....",
    "....KKKKBBBBDDDDDDDDDDKKK....",
    "....KKKKBBBBDDDDDDDDDKKKK....",
    ".....KKKBBBBDDDDDDDDDKKK.....",
    ".....KKKDDDDDDDDDDDDDKKK.....",
    ".....KKKKKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKK......"
  ] };

  const dove = { x: 32, y: 16, rows: [
    "...............KKK.......",
    "..............KWWWK......",
    ".............KWWWWWK.....",
    "............KWWWWKWWK....",
    "...........KCWWWKKKWCK...",
    "...........KCWWWWKWGGKKK.",
    ".KK........KCCWWWWWGGGGGK",
    "KSSKKKKKKKKSSCCWWWCGGGKK.",
    ".KSWWWWWWWWWWWCCCCCKKK...",
    "..KSWWWWWWWWWWWCCCK......",
    "...KSWWWWWWWWWWWSK.......",
    "....KSSWWWWWWWWSSK.......",
    ".....KSSWWWWWWSSK........",
    "......KSSSSSSSSSK........",
    ".......KKSSSSKKK.........",
    ".........KKKK............"
  ] };

  const wing = { x: 31, y: 9, rows: [
    "...K............",
    "..KAKK..........",
    "..KAAAKK........",
    "..KAWAAAKK......",
    "...KAWWAAAK.....",
    ".KKKAWWWWAAK....",
    "KAAKAAWWWWWAK...",
    ".KAWAAWWWWWWAK..",
    ".KAAWWAWWWWWAK..",
    "..KAAWWWWWWWWAK.",
    "...KAWWWWWWWWAAK",
    "...KAAWWWWWWWAAK",
    "....KAAWWWWWWWAK",
    "....KAAAAAWWWWAK",
    ".....KAAAAAAAAK.",
    "......KKAAAAAAK.",
    "........KKKKAAK.",
    "............KK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 30) % 60;
    paint(magus);
    const lift = Math.min(1, Math.max(0, (k - 17) / 11), Math.max(0, (52 - k) / 9));
    paint(hat);
    if (lift > 0) {
      const dy = Math.round(15 - 21 * lift);
      for (const part of [dove, wing]) {
        part.rows.forEach((row, j) => {
          const y = part.y + j + dy;
          if (y > 31) return;
          const shift = part === wing ? Math.round(Math.sin(t * Math.PI / 3) * (24 - part.y - j) * .33) : 0;
          for (let i = 0; i < row.length; i++) dot(part.x + i + shift, y, row[i]);
        });
      }
    }
    const flick = Math.max(0, 1 - Math.abs(k - 16) / 9);
    tilt(baton, 16, 36, .4 * flick - .06);
    if (k >= 16 && k <= 24) shine(40, 27 - (k - 16), 2, "Y");
    return canvas;
  };
})();
return magician_16bit;
},
function(){
const starspider_16bit = (() => {
  // 星糸のクモ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", P: "#ff8980", J: "#aa5128", G: "#ffbf2f",
    Y: "#fff28a", Z: "#10959a", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff"
  };

  const star = { x: 4, y: 7, rows: [
    "............KKKKKKKKK.....................",
    ".........KKKKKKKKKKKKKKK..................",
    ".......KKKKKKgggggggKKKKKK................",
    "......KKKKggiiiiiiiggggKKKK...............",
    ".....KKKgiiihhJhhiiiiigggKKK..............",
    "....KKKghhhhhhGhhhhhiiigggKKK.............",
    "...KKKghhhhhhJYJhhhhhhiigggKKK............",
    "..KKKghhhhhhhGYGhhhhhhhgigggKKK...........",
    "..KKfhhhhhhhJYYGJhhhhhhhgiggfKK...........",
    ".KKKhhhhhhhhJYYGGhhhhhhhhgiggKKK..........",
    ".KKfhhhhhhhJJYYGGJhhhhhhhggggfKK..........",
    ".KKhJJJJJJJJWWWGGGJJJJJJJJggggKK..........",
    "KKKhhGYYYYYYWWWGGGGGGGGGGhggggKKKKK.......",
    "KKfhhhGYYYYYWWWGGGGGGGGGhhDDDDDKKKKKK.....",
    "KKfihhhGGYYYYYYGGGGGGGJfffffffffDDKKKK....",
    "KKfghhhhJGYYYYYGGGGGGfffffffffffffDDKKK...",
    "KKfgghhhhJGGYYYGGGGJfffffffffffffffDDKKK..",
    "KKfggghhhJGGGGYGGGGfffffffffffffffffDDKK..",
    "KKKfggghhGGGGGGGGGGffffffKKKKfffffKKKDKKK.",
    ".KKfggggJGGGGGGGGGffffffKKKWWKfffKKWWKDKK.",
    ".KKffgggJGGGGGJGGGffffffKKKWWKfffKKWWKDKKK",
    ".KKKfgggGGGGJJgJJKffffffKKKKKKfffKKKKKDKKK",
    "..KKffggGGJJgggggKffffffKKKKKKfffKKKKKDKKK",
    "..KKKffJJJgggggggKffffffKKKKKKfffKZZZKDKKK",
    "...KKKfJgggggggggKDfffffKZZZZKffffKKKDDKKK",
    "....KKKffggggggggKDffffffKKKKfffffffDDDKKK",
    ".....KKKKffgggggggKffffPPPPffffffffDDDKKKK",
    "......KKKKKfffggggKDfffPPPPfffffffDWWDKKK.",
    "........KKKKKKfffffKDfffffffWWWWDWWWWKKKK.",
    "..........KKKKKKKKKKKDDDfffDDWWWDWWWKKKK..",
    ".............KKKKKKKKKKDDDDDDWWDDDWWKKKK..",
    "..................KKKKKKKKDDDDWKKKWKKKK...",
    "...................KKKKKKKKKKKKKKKKKKK....",
    ".....................KKKKKKKKKKKKKKK......",
    "......................KKKKKKKKKKKKK.......",
    ".........................KKKKKKK.........."
  ] };

  const leg = { x: -15, y: -8, rows: [
    "......KKK..........",
    ".....KDBDK.........",
    ".....KggDDKK.......",
    "....KDgggDDDK......",
    "....KDBggggDDK.....",
    "...KDBDDggggDDKK...",
    "...KDBDDKKgggDDDK..",
    "..KDBDDK..KggggDDK.",
    "..KDBDDK...KggggDDK",
    ".KDBDDK.....KKggDDK",
    ".KDBDDK.......KDDDK",
    "KDDDDK.........KKK.",
    "KDDDDK.............",
    "KDDDK..............",
    ".KDDDK.............",
    "..KDDK.............",
    "..KDDK.............",
    "...KK.............."
  ] };

  const other = { x: -3, y: -8, rows: [
    "..........KKK......",
    ".........KDBDK.....",
    ".......KKDDDggK....",
    "......KDDDDgggK....",
    ".....KDDDggggBDK...",
    "...KKDDDggggDBDK...",
    "..KDDDDgggKKDDBDK..",
    ".KDDDggggK.KDDBDK..",
    "KDDDggggK...KDDBDK.",
    "KDDDggKK....KDDBDK.",
    "KDDDKK.......KDDBDK",
    ".KKK.........KDDDDK",
    "..............KDDDK",
    "..............KDDDK",
    "..............KDDK.",
    ".............KDDDK.",
    ".............KDDK..",
    "..............KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round((1 - Math.cos(a)) * 5);
    for (let j = -2; j <= 10 + y; j++) {
      span(18, j, 3, "B");
      dot(19, j, j % 4 === 0 ? "A" : "W");
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const angle = .60 - i * .41 + .19 * Math.sin(2 * a + i * 1.9);
        tilt(side === -1 ? leg : other, 0, 0, side === -1 ? angle : -angle, side === -1 ? 13 + i : 33 + i, 18 + 5 * i + y);
      }
    }
    paint(star, 0, y);
    if (t >= 17 && t <= 27) shine(15, 18 + y, 2);
    return canvas;
  };
})();
return starspider_16bit;
},
function(){
const stagbeetle_16bit = (() => {
  // 森のクワガタ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    R: "#f43c49", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", Y: "#fff28a", I: "#ffdf9e",
    V: "#154336", U: "#4db349"
  };

  const beetle = { x: -1, y: 5, rows: [
    "...........KK......................KK......",
    "..........KDDK...................KKDDK.....",
    "..........KDDDK................KKDDDDK.....",
    "...KK......KDDDK..............KDDDDDK......",
    "..KDDK......KDDDKK...........KDDDDKK.......",
    "..KDDK.......KDDDDK..........KDDDK....K....",
    "..KDDDK.......KDDDDK.........KDDDK...KDK...",
    "...KDDK.......KDDDDK....KKKKKKDDDK..KDDDK..",
    "...KDDK......KKKDDDDK..KjjjjjKDDDK..KHDK...",
    "...KDDK..KKKKjjjjjjjDKKDDDDDjjDDDKKKHKK....",
    "...KDDDKKHHHDDDDDHHHjDDDDDDDDDjDDDDjHK.....",
    "....KDDHDDDDDDDDDDDDDDDDBBBBBBDDDDDHDjK....",
    "....KHDDDDDDDSSSSDDDDDDDBBBBBDDDDDHRDDjK...",
    "...KHDDDDDDBBBBDDDDDDDDDDDDDDDDDDDRRYDDjK..",
    "..KHDDDDDBBBBBDDDDDDDDDDDDDDDDDDDRRRYRDjKK.",
    ".KHHDDDBBBBBDDDDDDDDDDDDDDDDDDDDDDRRRDDjjK.",
    ".KHDDDDBBBDDDDDDDDDDDDDDDDDDDDDDDDDRDDDDjK.",
    ".KHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjKK",
    ".KHDDDDDDDDDDDDDDDKDDDDDDDDDDDDDDDDDDDDDjKK",
    "KKHHJJJJJJJJJJJJJJKDDDDDDDDKDDDDDDDDDDDjjKK",
    "KKKKKKKKKKKKKKKKKKKDDDDDDDDKDDDDDDDDDDDjjKK",
    "KKKKKKKKKKKKKKKKKKKDDDDDDDDKDDDDDDDDDDDjjKK",
    ".KjHHHDDDDDDDDDDDDDjDDDDDDDDKDDDDDDRDDjjKK.",
    ".KKjHHHHDDDDDDDDDDDKDDDDDDDDKjDDDDRRYjjjKK.",
    ".KKKjHHHHHHHDDDDDHHKjDDDDDDDKKjjDRRRYRjKKK.",
    "..KKKjjHHHHHHHHHHHHHKjjDDDDDjKKjjjRRRjKKK..",
    "...KKKjjjHHHHHHHHHHHKKjjjjjjjjKKKjjRHKKK...",
    "....KKKjjjjjjjjjjjjjjKKjjjjjjjKKKKKKKHK....",
    ".....KKKKjjjjjjjjjjjjjKKjjjjjKKHDKKKKKHK...",
    ".....KKKKKKKKjjjjjjjKKKKKKKKKKHHHDKK.KHKK..",
    "....KDHHHDKKKKKKKKKKKKKDDKKKKKKHHDK...KHDK.",
    "...KDHHHDDKKKKKKKKKKHHHDKKKK..KHHDK...KDDDK",
    "...KHHHDDK...KKKKKKKHHDDK.....KHHHDK...KDK.",
    "..KDHHDKK.........KHHHDK......KDHHDK....K..",
    "..KDDKK..........KKHHDDK.......KHHDKK......",
    "..KDDK........KKKDHHHDK........KDDDDDKK....",
    "..KDDK......KKDDDDHHDDK........KDDDDDDDK...",
    ".KDDDK.....KDDDDDDDDDK..........KKKKDDDK...",
    ".KDDK......KDDDKKKKKK...............KKK....",
    ".KDDK.......KKK............................",
    "..KK......................................."
  ] };

  const twig = { x: 43, y: 5, rows: [
    ".........KKKKK...",
    "........KUUUUUK..",
    ".......KUUUUUUUK.",
    "......KVUUUUUUUVK",
    "......KVUUUUUUUVK",
    ".KKKKKKVVUUUUUVVK",
    "KHIIIHKKVVVVVVVK.",
    "KIIIIIK.KKVVVKK..",
    "KHIIIHK.KHTHHK...",
    "KHOOHHHKHTHHHK...",
    "KHOOOHHTTHHHK....",
    "KHHOOHTHHHHK.....",
    "KHHOOTHHHHK......",
    ".KHOTHHHHK.......",
    ".KHHHHHHK........",
    ".KHHHHHHK........",
    ".KHHHHHHK........",
    ".KHHOOHHK........",
    "..KHOOHHK........",
    "..KHOOHHHK.......",
    "..KHOOOHHK.......",
    "..KHHOOHHK.......",
    "..KHHOOHHK.......",
    "...KHOOHHK.......",
    "...KHOOHHK.......",
    "...KHOOOHHK......",
    "...KHHJJJHK......",
    "...KHHJJJHK......",
    "...KHHOOHHK......",
    "....KHOOHHK......",
    "....KHOOOHHK.....",
    "....KHHOOHHK.....",
    "....KHHOOHHK.....",
    "....KHHOOHHK.....",
    ".....KHHHHHK.....",
    ".....KHHHHHK.....",
    ".....KHHHHHK.....",
    "......KKKKK......"
  ] };

  const jaw = { x: 36, y: 12, rows: [
    "...........KKK.........",
    "........KKKKKKKK.......",
    "......KKKKKDDDKKKK.....",
    "...KKKKKKDBBDDDDKKK....",
    ".KKKKKDDBBDDDDDDDDKK...",
    "KKKKDDBBDDKKKKKKKKKKK..",
    ".KDDDDDDKKKKKKKKKKKKK..",
    ".KKDDDKKKKKKKKK.KKKKKK.",
    "..KDKKKKKKKKKK.....KK..",
    "..KKKKK...KKK..........",
    "...KK......K...........",
    ".....................K.",
    "....................KKK",
    "..........K........KKKK",
    ".........KKK.......KKK.",
    "........KKKKK....KKKKK.",
    ".KKKKKKKKKKKKK.KKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKHBBBKKKKKKKHHHKKKK..",
    "KKKKHHHBBBBHHHHHKKKKK..",
    "KKKKHHHHHHHHHHKKKKKK...",
    "KKKKKKKKKKKKKKKKKK.....",
    ".KKKKKKKKKKKKKKK.......",
    ".......KKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 22) % 60;
    const lift = Math.min(1, Math.max(0, (k - 14) / 12), Math.max(0, (46 - k) / 11));
    const angle = -.55 * lift;
    const gap = Math.round(4 * Math.max(0, Math.min(1, (11 - k) / 6) + Math.min(1, (k - 49) / 6)));
    tilt(twig, 34, 24, angle);
    if (!gap) tilt(jaw, 34, 24, angle);
    else jaw.rows.forEach((row, j) => {
      const y = jaw.y + j;
      const shift = y < 24 ? -gap : gap;
      for (let i = 0; i < row.length; i++) dot(jaw.x + i, y + shift, row[i]);
    });
    paint(beetle);
    return canvas;
  };
})();
return stagbeetle_16bit;
},
function(){
const pendulum_16bit = (() => {
  // 探鉱の振り子　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", d: "#64ceff", n: "#bcf4ff", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const chain = { x: 10, y: -2, rows: [
    ".............KKKKK.............",
    "...........KKGGGGGKK...........",
    "..........KGGGGYGGGGK..........",
    ".........KGGGYYHHGGGGK.........",
    ".........KGYYHHHHHHGGK.........",
    "........KGGHHHKKKHHHGGK........",
    "........KGGHHK...KHHGGK........",
    "........KGGHK.....KHGGK........",
    "........KHGGHKKKKKHGGHK........",
    ".........KGGGGTTTGGGGK.........",
    ".........KHGGTTTTTGGHK.........",
    "..........KHHTTGTTHHK..........",
    "...........KHTTHTTHK...........",
    "..........KHTYKKKTTHK..........",
    "..........KHTYK.KTTHK..........",
    "..........KHTYK.KTTHK..........",
    "..........KHTYKKKTTHK..........",
    "..........KHTYGGGTTHK..........",
    "...........KGGGGGGGK...........",
    "..........KGGYJJJGGGK..........",
    "..........KGYJJJJJGGK..........",
    ".........KGYJJTTTJJGGK.........",
    ".........KGGJKKKKKJGGK.........",
    ".........KGGJKKKKKJGGK.........",
    "........KHHHHHHHHHHHHHK........",
    ".......KHHGGGGGGGGGGGHHK.......",
    "......KHHYYYYYYYGGGGGGHHK......",
    ".....KHGGYYYYYYYYGGGGGGGHK.....",
    "..KKKHGGGGGGOYYYYYOGGGGGGHKKK..",
    ".KDYYYYYYYYOYYYYYYYOYYYYYYYYYK.",
    ".KDYYYYYYYYOOYYYYYOOYYYYYYYYYK.",
    ".KDiiWWWWiiOOOYYYOOOhggggfffDK.",
    ".KfiiWWWiiihOOOOOOOhhgggggggfDK",
    "KDfgiiWWiihhhhOOOhhhhhggggggfDK",
    "KDfgiiWiiihhhhhhhhhhhgggggfffDK",
    "KDDfiiiiihiiiiiiiiiiigggffffDDK",
    ".KDDiiiiiiiiiiiiiiiiiifffffDDK.",
    "..KDfiiiiihhhhhhhhhhhffffffDK..",
    "..KDDfiiiiihhhhhhhhhhfffffDDK..",
    "...KDDfiiiihhhhhhhhhfffffDDK...",
    "....KDDgiiiihhhhhhhhffffDDK....",
    ".....KDfgiiihhhhhhhhffffDK.....",
    ".....KDDfiiiihhhhhhffffDDK.....",
    "......KDDgiiihhhhhhfffDDK......",
    ".......KDDgiiihhhhfffDDK.......",
    "........KDfgiihhhhfffDK........",
    ".........KDggiihhhffDK.........",
    ".........KDDggihhffDDK.........",
    "..........KDDghhhfDDK..........",
    "...........KDfghgfDK...........",
    "............KDghfDK............",
    "............KDDgDDK............",
    ".............KDDDK.............",
    "..............KDK..............",
    "...............K..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const swing = -.48 * Math.cos(a);
    tilt(chain, 25, 4, swing);
    const k = (t + 6) % 48;
    if (k <= 11) {
      const y = 30 + Math.round(1.55 * k);
      const w = Math.floor(11 * (50 - y) / 20);
      for (let x = -w; x <= w; x++) {
        const u = 25 + Math.round(x * Math.cos(swing) - (y - 4) * Math.sin(swing));
        const v = 4 + Math.round(x * Math.sin(swing) + (y - 4) * Math.cos(swing));
        span(u, v, 2, "d");
        if (Math.abs(x) < w / 2) dot(u, v - 1, "n");
      }
    }
    return canvas;
  };
})();
return pendulum_16bit;
},
function(){
const curry_16bit = (() => {
  // カレーライス　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", Y: "#fff28a", I: "#ffdf9e",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", n: "#bcf4ff",
    o: "#ff6b22"
  };

  const plate = { x: -2, y: 6, rows: [
    ".................KKKKK.................................",
    "...............KKKKKKKKKK..............................",
    "............KKKKKKWWWKKKKKKKK..........................",
    "..........KKKKKKWWWWWWWWKKKKKKK........................",
    "........KKKKKCCWWWWWWWWWWWWWKKKKK......................",
    ".......KKKKCCWWWWWWWWWWWWWWWWWKKKK.....................",
    "......KKKCWWWWWCCCWWWWWWWWWWWWWWKKKKKKK................",
    ".....KKKCCWWWWWCCCWWWWWWCCCWWWWWWKKKKKKKKKK............",
    "....KKKCCWWWWWWWWWWWWWWCCCCCWWWWWnnnnnKKKKKKKK.........",
    "....KKCCCWWWWWWWWWWWWWWWCCCWWWWWWWnnnnnnnnKKKKKK.......",
    "...KKKCWWWWWWWWWWCCCWWWWWWWWWWHJJJJJHHHHHnnncKKKK......",
    "...KKAWWWWWWWWWWCCCCCWWWWWHHJJJJJHHJJJJJTTTHnncKKK.....",
    "...KKWWWCCCWWWWWWCCCWWWWHJJJJJJJHJJJJJJIIITTHnncKKKK...",
    "..KKKWWWCCCWWWWWWWWWWWWHJJJJJJJHJJJJJJHIIITTHHnncKKKK..",
    "..KKAWWWWWWWWWWWWWWWWWHJJJJJJJHJJJJJJJHIIITTHHHnnccKK..",
    ".KKKAAWWWWCCCWWWWWWWWJJJJJHJJJJJJJJJJJHHTTTHHHHcnncKKK.",
    ".KKcAACWWCCCCCWWWWWJJJJJJJJJJJJJJJJJJJJHHHHHJHHcnnccKK.",
    "KKKcnACCCCRRRRRWWWJJJJJJJJTTTJHJJJJJJJJJHHHJJHJJcnncKKK",
    "KKccnAACCRPPPRRRWJJJJJJJHooooJHHJJJJJJJJJJJJHJJJcnnccKK",
    "KKccnAAAMPPPPPRRMOOOJJJJHooooJHHJJJJJJJJJJJHJJJJcnnccKK",
    "KKcccnAAMRPPPRRRMOOOOJJJHJooJJHHHJJJJHJJJHJJJJJHnncccKK",
    "KKbccnnAMMRRRREEEOOOOHJJJHJJJHJHHJJJHTTTTTHJJJJcnnccbKK",
    "KKacccnnAMMMMRRRRROOOHJJJJHHHJHHHJJJHooooJHJJJHnncccaKK",
    "KKabcccnnnAMMRRRRRMOHHJJJJJJJHHHJJJJHJooJJHJJHnncccbaKK",
    "KKKbccccnnncARRRRRHHHJJJJJJJHHHHYYYJHHJJJHHJHnnccccbKKK",
    ".KKabbcccCCnncMMMHHHHJJJJJHHHHHJJJJJJHHHHHHHnncccbbaKK.",
    ".KKaabbccCCCCnnnnCCCHHHHHHHHHHHJJJJJJJHHHHHnccccbbaaKK.",
    ".KKKaabbccCCCCCnnnnnnnHHHHHHHHHHHHHHHHHHHncccccbbaaKKK.",
    "..KKKaabbbccCCCccnnnnnnnnnnnnnHHHHHHHncccccccbbbaaKKK..",
    "...KKKaaabbbbcccccWWWWWWnnnnnnnnncccccccccbbbbaaaKKK...",
    "....KKKaaaabbbbbbcWWWWWWccccccccccccccbbbbbbaaaaKKK....",
    ".....KKKKaaaaabbbbbbbbbcccccccccbbbbbbbbbaaaaaKKKK.....",
    "......KKKKKaaaaaabbbbbbbbbbbbbbbbbbbbbaaaaaaKKKKK......",
    "........KKKKKKaaaaaaaaabbbbbbbbbaaaaaaaaaKKKKKK........",
    "..........KKKKKKKaaaaaaaaaaaaaaaaaaaaaKKKKKKK..........",
    ".............KKKKKKKKKKaaaaaaaaaKKKKKKKKKK.............",
    "................KKKKKKKKKKKKKKKKKKKKKKK................",
    "......................KKKKKKKKKKK......................"
  ] };

  const spoon = { x: 18, y: -1, rows: [
    ".............................KKK...",
    "............................KAAAK..",
    "...........................KCCCAAK.",
    "..........................KBCCCAABK",
    "..........................KBCCCAABK",
    "..........................KBBAAABBK",
    ".........................KWBBBBBBK.",
    "........................KWBAABBBK..",
    ".......................KWBAAABBK...",
    "......................KWBAAABBK....",
    ".....................KWBAAABBK.....",
    "....................KBWAAABBK......",
    "...................KBWAAABBK.......",
    "...................KWAAABBK........",
    "..................KWAAABBK.........",
    ".................KWAAABBK..........",
    "................KWAAABBBK..........",
    ".......KKKKK...KWAAABBBK...........",
    "....KKKCCCCCKKKBAAABBBK............",
    "...KCCCCCCCCCCCAAABBBK.............",
    "..KCCCCAAAAACCCCABBBK..............",
    ".KCCCAAAAAAAAACCCBBK...............",
    "KSCCAAAAAAAAAAACCSK................",
    "KSCAAAAAAAAAAAAACSK................",
    "KSSCAAAAAAAAAAACSSK................",
    "KBSSCAAAAAAAAACSSBK................",
    ".KBSSSSAAAAASSSSBK.................",
    "..KBSSSSSSSSSSSBK..................",
    "...KBBBSSSSSBBBK...................",
    "....KKKBBBBBKKK....................",
    ".......KKKKK......................."
  ] };

  const bite = { x: 19, y: 15, rows: [
    "......HHH........",
    "...HHHWWWHHH.....",
    "..HWWWWHJJHWH....",
    ".HWWWWHTTTTHWHH..",
    "HWWCCWHoooJHJJJH.",
    "HWWCCWHJoJJHJJJH.",
    "HWWWWJHHJJHHJJJJH",
    ".HWWWWJHHHHJJJJH.",
    "..HWWWJJJJJJJJJH.",
    "...HHHWWWJJJHHH..",
    "......HHHHHH....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 25) % 60;
    const u = Math.max(0, Math.min(1, (k - 15) / 14, (50 - k) / 12));
    const dx = Math.round(-4 * (1 - u) + 2 * Math.sin((k - 15) * Math.PI / 30));
    const dy = Math.round(5 - 11 * u);
    paint(plate);
    paint(spoon, dx, dy);
    if (k >= 13 && k <= 50) paint(bite, dx, dy);
    return canvas;
  };
})();
return curry_16bit;
},
function(){
const ferry_16bit = (() => {
  // 港のフェリー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", G: "#ffbf2f", Q: "#0b5263", Z: "#10959a",
    a: "#202e63", b: "#2a56ae", d: "#64ceff", n: "#bcf4ff"
  };

  const ship = { x: 0, y: -2, rows: [
    ".........................KKKKKK.........................",
    "........KKKKKKKKKKKK....KKKKKKKK........................",
    ".......KKKKKKKKKKKKKKKKKKKKGGGKKK.......................",
    ".......KKDDDDDDDDDDKKKKKKKKGGGKKKK......................",
    ".......KKDDDDDDDDDDKKKKKKKKKKKKKKK......................",
    ".......KKDDDDDDDDDDKKKKKKKKKKKKKKK......................",
    ".......KKDDDDDDDDDDKKKKKKKKKKKKKKK......................",
    ".......KKKMRRRRRREMKKKKKKKKKKKKKKKKKKK..................",
    "........KKMRRRRRREMKKKKKKKKKKKKKKKKKKKK.................",
    "........KKMRRRRRREMAAAAAAAKKAAAAAAAAAKKK................",
    "........KKMCCCCCCEMWWWWWWWWWWWWWWWWWWAKKK...............",
    "........KKMCCCCCCEMCCCCCCCCCCCCCCCCCCASKK...............",
    "........KKMCCCCCCEMCCCQdddQQdddQQnnnCASKK...............",
    "........KKMRRRRRREMCCCQdddQQdddQQnnnCASKK...............",
    "........KKMRRRRRREMCCCQdddQQdddQQnnnCASKK...............",
    "........KKMERRRREEMCCCQdddQQdddQQnnnCASKKKK.............",
    ".......KKKMMEEEEEMMCCCQQQQQQQQQQQQQQCASKKKKK............",
    "......KKKAAMMMMMMMCCCCCCCCCCCCCCCCCCAASAAAKKK...........",
    ".....KKKAWWWWWWWSAAAAAAAAAAAAAAAAAAAASWWWWAKKK..........",
    ".....KKSCCCCCCCCCSSSSSSSSSSSSSSSSSSSSCCCCCASKK..........",
    ".....KKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKK....KKKKK.",
    ".....KKSCCQddddQQddddQQddddQQddddQQddddQQCASKKKKKKKKKKKK",
    ".....KKSCCQddddQQddddQQddddQQddddQQddddQQCASKKKKKKKCCCKK",
    ".....KKSCCQddddQQddddQQddddQQddddQQddddQQCASKKKCCCCCCCKK",
    ".KKKKKKSCCQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQCASCCCCCCCCCMKK",
    "KKKKKKKSACQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQAASCDCCCCaaCMKK",
    "KKCCCCCCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASCCCDaaaaaCKKK",
    "KKMCCCCCCSSSSWWWSSSSSSSSSSSSSSSSSSSSSSSSSSaDCCDDaaaCCKK.",
    "KKMCCCCCCCCMMWWWMMCCCCCCCCCCCCCCCCCCCCaaaaaaDDDaaaaCMKK.",
    "KKMaaaaaaaaMMaaaMMaaaaaaaaaaaaaaaaaaaaaaaaaaaDaaaaCCMKK.",
    "KKKMaabbbbMMbbbbbMMbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaCCMKK.",
    ".KKMMabbbbMMbbbbbMMbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaCCMKKK.",
    ".KKMMaaaaaMMaaaaaMMaaaaaaaaaaaaaaaaaaaaaaaaaaaaCCCCMKK..",
    ".KKMMMaaaaaMMaaaMMaaaaaaaaaaaaaaaaaaaaaaaaaaaCCCCCMMKK..",
    ".KKKMMMCCCCMMWWWMMCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCMMKKK..",
    "..KKMMMCCCCCCWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCMMMKKK...",
    "..KKMMMMCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCMMMKKK....",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.....",
    "...KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.....",
    "....KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK......",
    ".....KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const foam = { x: 0, y: 31, rows: [
    "..............................................QQQ.....",
    "...........................................QQQWWWQQQ..",
    ".......QQQQQ..............................QWWWWWWWWWQ.",
    "....QQQWWWWWQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQWWWWWWWWWQ.",
    "...QWWWWWWWWWWWnnnnndddddddddddddZZnnnnnnnWWWWWWWWWWWQ",
    "..QWWWWWWWWWWWWWnnnnnnnnndddddnnnnnnnnnnnnnWWWWWWWWWQ.",
    ".QnnWWWWWWWWWWWnnnnnnnnnnnnddnnnnnnnnnnnnnnWWWWWWWWWQ.",
    ".QQQnnnWWWWWnnnnnnnnnnnnnWWWWWWWnnnnnnnnnnnnnnWWWZZZZQ",
    "QQQQQZZZZnnnnnnnnnnnddWWWWWWWWWWWWWnnnnnnnnnZZZZZZZZQ.",
    ".QQQQQQQQQZZZZZZZZZZZZZZZWWWWWWWZZZZZZZZZZZZZZZQQQQQ..",
    "...QQQQQQQQQQQQQQQQQZZZZZZZZZZZZZZZZZQQQQQQQQQQQQQ....",
    ".......QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ........",
    ".................QQQQQQQQQQQQQQQQQQQ.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    tilt(ship, 26, 30, -.09 * Math.sin(a), 0, Math.round(Math.cos(a)));
    bend(foam, j => Math.sin(j / 2 + 2 * a), Math.round(Math.cos(a * 2)));
    for (let j = 0; j < 4; j++) {
      const k = (t + j * 12) % 48;
      const x = 48 - k;
      const y = 38 + Math.round(2 * Math.sin(k / 4));
      span(x, y, 4, "W");
      if (k < 11) disk(x, Math.round(35 - 4 * Math.sin(k / 3)), 1, "W");
    }
    return canvas;
  };
})();
return ferry_16bit;
},
function(){
const bamboofountain_16bit = (() => {
  // 鹿おどし　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", Y: "#fff28a",
    I: "#ffdf9e", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", d: "#64ceff", n: "#bcf4ff"
  };

  const spout = { x: -3, y: -1, rows: [
    ".....KKKKKKKKK...............................",
    "....KKKKKKKKKKKKKKKKKKKK.....................",
    "...KKKVVVVVVVKKKKKKKKKKKKKKKKKKKKKK...KKK....",
    "...KKVVNNNNNVVVVVVVVVVVKKKKKKKKKKKKKKKKKKKK..",
    "...KKVVULLLLLUNNNNNNNNVVVVVVVVVVVVKKKKKTKKKK.",
    "...KKVVUUUUUULLLLLLLLLUULVVNNNNNVVVVVTTVTTKK.",
    "...KKVVUUUUUUUUUUUUUUULLLVVLLLLLUUNNNTVVVTKK.",
    "...KKVVNNNNNUUUUUUUUUUUULVVUUUUULLLLLTVVVTKKK",
    "...KKVVNNNNNNNNNNNNNNNUULVVUUUUUUUUUTVVVVVTKK",
    "...KKVVNNNNNNNNNNNNNNNNNLVVNNNNNUUUUTVVVVVTKK",
    "...KKVVVVVVVVVVNNNNNNNNNLVVNNNNNNNNNTVVVVVTKK",
    "...KKVULLUUUVVVVVVVVVVVVVVVVVVNNNNNNNTVVVTKKK",
    "...KKVULLUUUNVKKKKKKKKKVVVVVVVVVVVVVVTVVVTKK.",
    "...KKVULLUUUNVKKKKKKKKKKKKKKKKKKKKVVVTTVTTKK.",
    "...KKVULLUUUNVKK......KKKKKKKKKKKKKKKKKTKKKK.",
    "...KKVULLUUUNVKK.................KKKKKKKKKK..",
    "..KKKVNNNNNNNVKKK.....................KKK....",
    "..KKVNUUUUUUNNVKK............................",
    "..KKVVNNNNNNNVVKK............................",
    "..KKKVVVVVVVVVKKK............................",
    "...KKVULLUUUNVKK.............................",
    "...KKVULLUUUNVKK.............................",
    "...KKVULLUUUNVKK.............................",
    "...KKVULLUUUNVKK.............................",
    "...KKVULLUUUNVKK.............................",
    "...KKVULLUUUNVKK.............................",
    "...KKVULLUUUNVKK.............................",
    "...KKVULLUUUNVKK........KKKKK................",
    "...KKVULLUUUNVKK.......KKKKKKK...............",
    "...KKVULLUUUNVKK......KKKHJHKKK..............",
    "..KKKVNNNNNNNVKKK.....KKHJJJHKK..............",
    "..KKVNUUUUUUNNVKK.....KKHOOJHKK..............",
    "..KKVVNNNNNNNVVKK.....KKHOOJHKK..............",
    "..KKKVVVVVVVVVKKK.....KKHOOJHKK..............",
    "...KKVULLUUUNVKK......KKHOOJHKK..............",
    "...KKVULLUUUNVKK......KKHOOJHKK..............",
    "...KKVNUUUUNNVKK......KKHOOJHKK..............",
    "...KKVVNNNNNVVKK......KKHOOJHKK..............",
    "...KKKVVVVVVVKKK......KKHOOJHKK..............",
    "....KKKKKKKKKKK.......KKHOOJHKK..............",
    ".....KKKKKKKKKKK......KKHOOJHKK..............",
    "...KKKKKKKKKKKKKKK....KKHOOJHKK..............",
    "..KKKKKKBBBBBBBKKKK...KKHOOJHKK..............",
    ".KKKNNNNNSSSSSSBBKKK..KKHOOJHKK..............",
    "KKKUUUUUUUAAASSSSBKKK.KKHOOJHKK..............",
    "KKVUUUUUUUVAAASSSBBKKKKKHOOJHKK..............",
    "KKKUUUUUUUAAASSSSSBDKKKKHOOJHKK..............",
    ".KKDSVVVSSSSSSSSSBBDKKKKHOOJHKK..............",
    ".KKDSSSSSSSSSSSSSBDDKKKKHJJJHKK..............",
    ".KKKDDSSSSSSSSSBBDDKKKKKHHJHHKK..............",
    "..KKKDDDBBBBBBBDDDKKK.KKKHHHKKK..............",
    "...KKKDDDDDDDDDDDKKK...KKKKKKK...............",
    "....KKKKKDDDDDKKKKK.....KKKKK................",
    ".....KKKKKKKKKKKKK...........................",
    "........KKKKKKK.............................."
  ] };

  const tube = { x: 4, y: 10, rows: [
    "..........................................KKK.....",
    "........................................KKIIIKK...",
    ".......................................KIIHHHIIK..",
    "......................................KIIHHHVHIIK.",
    "....................................KKVIIHHVVVIIK.",
    "..................................KKVVIIHHVVVVVIIK",
    ".................................KVVVNIIHHVVVVVIIK",
    "...............................KKVVNUUIIHHVVVVVIIK",
    ".............................KKVVNUULLLIIHHVVVIIK.",
    "...........................KKVVNLVVLLLLIIHHHVHIIK.",
    ".........................KKVVNUUVLVVLUUUIIHHHIIVK.",
    "........................KVVVUULLVLVVUUUNNNIIIVVK..",
    "......................KKVVNUULLLLVLVVNNNNNNVVKK...",
    "....................KKVVNUULLLLUUVVLVVNNNVVKK.....",
    "..................KKVVNUULLLLLUUUNVLVVNVVKK.......",
    ".................KVVNUULLLLLUUUNNNNVLVVKK.........",
    "...............KKVNUULLLLLUUUUNNNNNVVVVK..........",
    ".............KKVNUULLLLLUUUUNNNNNNVVVVVK..........",
    "...........KKVVNULLLLLUUUUNNNNNNVVKKKKK...........",
    ".........KKVVNUULLLLUUUUNNNNNNVVKK................",
    "........KVVNUULLLLUUUUNNNNNNVVVK..................",
    "......KKVNVUVLLLLUUUNNNNNNNVVKK...................",
    "....KKVNUUVVUVLUUUUNNNNNNVVKK.....................",
    "..KKVNUULLVVUVUUUNNNNNNVVKK.......................",
    ".KVNUULLLLLVVUVNNNNNNVVKK.........................",
    "KVNUULLLLUUVVVUVNNNVVVK...........................",
    ".KVUULLUUUUNVVUVVVVVKK............................",
    ".KVUUUUUUNNNNVVUVVKK..............................",
    "..KUUUUNNNNNNNVVVVK...............................",
    "...KVNNNNNNNVVVVVVK...............................",
    "...KVVNNNNVVVKKVVVK...............................",
    "....KVVNVVVKK..KKK................................",
    "....KVVVVKK.......................................",
    ".....KVKK.........................................",
    "......K..........................................."
  ] };

  const post = { x: 23, y: 23, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCCCHCAAK.",
    "KDACHHHAADK",
    "KDAHHHHHADK",
    "KDDAHHHADDK",
    ".KDDAHADDK.",
    ".KHDDDDDHK.",
    ".KHIDDDJHK.",
    ".KHIITTJHK.",
    ".KHIITTJHK.",
    ".KHIITTJHK.",
    ".KHIITTJHK.",
    ".KHIITTJHK.",
    ".KHIITTJHK.",
    ".KHIITTJHK.",
    ".KHIITTJHK.",
    ".KHIITTJHK.",
    ".KHIITTJHK.",
    ".KHTTTTJHK.",
    ".KHHHHHHHK.",
    ".KHHHHHHHK.",
    ".KHTTTTJHK.",
    ".KHTTTTJHK.",
    ".KHJTTJJHK.",
    "..KHJJJHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 9) % 72;
    const tip = Math.min(1, Math.max(0, (k - 34) / 10), Math.max(0, (58 - k) / 6));
    const angle = tip * 1.06 + (k > 58 && k < 64 ? .035 * Math.sin((k - 58) * Math.PI / 3) : 0);
    paint(spout);
    const bottom = 22 + Math.round(10 * tip);
    for (let y = 9; y < bottom; y++) {
      span(36, y, 3, "d");
      if ((t + 45 - y) % 7 < 4) dot(36, y, "W");
    }
    tilt(tube, 28, 28, angle);
    if (k > 40 && k < 56) {
      const x = 28 + Math.round(19 * Math.cos(angle) + 12 * Math.sin(angle));
      const y = 28 + Math.round(19 * Math.sin(angle) - 12 * Math.cos(angle));
      for (let j = y; j < 48; j++) {
        const u = Math.min(56, x + Math.round(Math.sqrt(j - y) * 1.4));
        span(u, j, 3, "d");
        if ((j + t) % 6 < 4) dot(u, j, "n");
      }
    }
    paint(post);
    if (k > 56 && k < 62) shine(5, 36, 2, "Y");
    return canvas;
  };
})();
return bamboofountain_16bit;
},
function(){
const spinningtop_16bit = (() => {
  // ひも独楽　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", a: "#202e63",
    c: "#258ee8", d: "#64ceff"
  };

  const top = { x: 0, y: -2, rows: [
    ".......................KKKKK.......................",
    ".....................KKKKKKKKK.....................",
    "....................KKKKIIIKKKK....................",
    "...................KKKIIIIIIIKKK...................",
    "...................KKIIIIIIIIIKK...................",
    "...................KKHIIIIIIIHKK...................",
    "...................KKHOOIIIOJHKK...................",
    "...................KKHOOOOOOJHKK...................",
    "...................KKHOOOOOOJHKK...................",
    "............KKKKKKKKKHOOOOOOJHKKKKKKKKK............",
    ".........KKKKKKKKKKKYHOOOOOOJHYKKKKKKKKKKK.........",
    "......KKKKKKKTYYYYYYYHOOOOOOJHYYYYYYYTKKKKKKK......",
    "....KKKKKKYYYYFFYYYYEHOOOOOOJHEYYYYYYYYYYKKKKKK....",
    "...KKKKTYYYYFFFFEEEEEHOOOOOOJHEEEEEEEYYYYYYTKKKK...",
    "..KKKTYYYYFFFFFEEGGGGHOOOOOOJHGGGGEEEEEEYYYYYTKKK..",
    ".KKKTYYYFFFFFYYOGGGGGHOOOOOOJHGGGGGOYYEEEEYYYYTKKK.",
    "KKKTYYYYFFFYYYOGGGGGGHJOOOOJJHGGGGGGOYYYEEYYYYYTKKK",
    "KKTTYYYYEEYYYOOOGGGGGGHJJJJJHGGGGGGOOOYYYEEYYYYTTKK",
    "KKTTYYYYYEEYYYOOOGGGGGGHHHHHGGGGGGOOOYYYEEYYYYYTTKK",
    "KKTTTYYYYEEEEYYOOOOOOOGGGGGGGOOOOOOOYYEEEEYYYYTTTKK",
    "KKJTTTYYYYYEEEEEEOOOOOOOOOOOOOOOOOEEEEEEYYYYYTTTJKK",
    "KKHJTTTTYYYYYYEEEEEEEEOOOOOOOEEEEEEEEYYYYYYTTTTJHKK",
    "KKHMJTTTTTYYYYYYYYYYEEEEEEEEEEEYYYYYYYYYYTTTTTJMHKK",
    "KKKHMJJTTTTTTTYYYYYYYYYYYYYYYYYYYYYYYTTTTTTTJJMMKKK",
    ".KKHMRJJJJTTTTTTTTTTYYYYYYYYYYYTTTTTTTTTTJJJJMMHKK.",
    ".KKKMMRRJJJJJTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJRRMMKKK.",
    "..KKHMRRRRJJJJJJJJJJTTTTTTTTTTTJJJJJJJJJJRRRMMHKK..",
    "..KKKMMMRRRPPPPPPPJJJJJJJJJJJJJJJJJJJRRRRRMMMMKKK..",
    "...KKHaMMMMPPPPPPPRRJJJJJJJJJJJRRRRRRRRMMMMMaHKK...",
    "...KKHHacMMMMRRRRRRRRRRRRRRRRRRRRRRRRMMMMMcaHKKK...",
    "...KKKHaaccMMMMMRRRRRRRRRRRRRRRRRRMMMMMMccaaHKK....",
    "....KKHHaccccMMMMMMMMMMMMMMMMMMMMMMMMcccccaHKKK....",
    "....KKKHaacccccdddddMMMMMMMMMMMMMMMccccccaaHKK.....",
    ".....KKHHacccccdddddcccccccccccccccccccaaaHKKK.....",
    ".....KKKHaaacccdddddcccccccccccccccccaaaaaKKK......",
    "......KKHHJaaacccccccccccccccccccccaaaaaHKKK.......",
    "......KKKHHHJaaaaccccccccccccccccaaaaGGHKKK........",
    ".......KKKKHHHGaaaaaaaaaaaaaaaaaaaaGGGKKKK.........",
    "........KKKKHHHJGaaaaaaaaaaaaaaaGGGGHKKKK..........",
    "..........KKKKHHHJGGGGGGGGGGGGGGGGGHKKK............",
    "...........KKKKHHHJGGGGGGGGGGGGGGHHKKK.............",
    ".............KKKHHHHJGGGGGGGGHHHHKKKK..............",
    "..............KKKKHHHHJJJJJHHHHKKKKK...............",
    "...............KKKKHHHHHHHHHHDKKKK.................",
    ".................KKKDHHHHHHDDKKK...................",
    "..................KKDDAAAAADDKK....................",
    "..................KKKDDAAAADDKK....................",
    "...................KKDDAAADDKKK....................",
    "...................KKDDAAADDKK.....................",
    "...................KKKDAAADDKK.....................",
    "....................KKDDADDKKK.....................",
    "....................KKDDADDKK......................",
    "....................KKKDDDKKK......................",
    ".....................KKDKKKK.......................",
    ".....................KKKKKK........................",
    "......................KKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const tiltAngle = .17 * Math.sin(a * 3) * (1 - Math.cos(a)) / 2;
    tilt(top, 24, 49, tiltAngle);
    for (let j = 0; j < 3; j++) {
      const phi = 4 * a + j * 2 * Math.PI / 3;
      const x = Math.round(25 + 19 * Math.cos(phi)), y = Math.round(16 + 7 * Math.sin(phi));
      disk(x + Math.round((49 - y) * tiltAngle), y + Math.round((x - 24) * tiltAngle), 1, "F");
      if (Math.sin(phi) > .18) {
        const u = 25 + Math.round(18 * Math.cos(phi) + 24 * tiltAngle);
        span(u - 1, y + 5 + Math.round((x - 24) * tiltAngle), 3, "P");
      }
    }
    return canvas;
  };
})();
return spinningtop_16bit;
},
function(){
const jukebox_16bit = (() => {
  // 曲を選ぶジュークボックス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", n: "#bcf4ff"
  };

  const jukebox = { x: -2, y: -2, rows: [
    "....................KKKKKKKKK....................",
    "................KKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKMMMMMMMKKKKKKK..............",
    "............KKKKKMMMMMMMMMMMMMMMKKKKK............",
    "...........KKKKMMMMMPPPRRRRMMMMMMMKKKK...........",
    "..........KKKMMMMMPPPPPRRRRRRRRMMMMMKKK..........",
    "........KKKKMMMMPPPPPRRRRRRRRRRRRMMMMKKKK........",
    ".......KKKKMMMPPPPPRRRQQQQQRRRRRRRRMMMKKKK.......",
    ".......KKMMMPPPPPRQQQQZZZZZQQQQRRRRRRMMMKK.......",
    "......KKKMMPPPRRQQQZZZZZZZZZZZQQQRRRRRMMKKK......",
    ".....KKKMMPPPRRQQZZZZZZZZZZZZZZZQQRRRRRMMKKK.....",
    "....KKKMMRPPRRQZZZZZZZDDDDDZZZZZZZQRRRRRMMKKK....",
    "....KKMMMPPPRQZZZZZDDDDDDDDDDDZZZZZQRRRRMMMKK....",
    "...KKKMMPPPRQZZZZDDDDDDDDDDDDDDDZZZZQRRRRMMKKK...",
    "...KKMMPPPRQZZZZDDDDDDDDDDDDDDDDDZZZZQRRRRMMKK...",
    "..KKKMMPPRQQZZZDDDDDDDKKKKKDDDDDDDZZZQQRRRMMKKK..",
    "..KKMMMRRRQZZZDDDDDKKKKKKKKKKKDDDDDZZZQRRRMMMKK..",
    "..KKMMRRRQZZZZDDDDKKKKBBBBBKKKKDDDDZZZZQRRRMMKK..",
    "..KKMMRRRQZZZDDDDKKKBBKKKKKBBKKKDDDDZZZQRRRMMKK..",
    ".KKKMMRRRQZZZDDDKKBBKKBBBBBKKBBKKDDDZZZQRRRMMKKK.",
    ".KKMMRRRRQZZZDDKKBBKBBBKKKBBBKBBKKDDZZZQRRRRMMKK.",
    ".KKMMRRRQZZZDDKKKBKBBKKRRRKKBBKBKKKDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDKKBKBBKRRRRRRRKBBKBKKDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDKKBKBKRRRRRRRRRKBKBKKDDZZZQRRRMMKK.",
    ".KKMMJJJJJZZDKKBKBBKRRRRYRRRRKBBKBKKDZZJJJJJMMKK.",
    ".KKMJTTTTTJZDKKBKBKRRRRYYYRRRRKBKBKKDZJTTTTTJMKK.",
    ".KKHOOOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOHOOOOOOJHKK.",
    ".KKHOOOOOOJHYYYYYYYYYYYYYYYYYYYYYYYYYHOOOOOOJHKK.",
    ".KKHOOOOOOJHGGGGGGGGGGGGGGGGGGGGGGGGGHOOOOOOJHKK.",
    ".KKHOOOOOOJHGGGGGGGGGGGGGGGGGGGGGGGGGHOOOOOOJHKK.",
    ".KKHJOOOOJJHOOOOOOOOOOOOOOOOOOOOOOOOOHJOOOOJJHKK.",
    ".KKMHJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJHMKK.",
    ".KKMMHHHHHZZDDDDDDDDDDDDDDDDDDDDDDDDDZZHHHHHMMKK.",
    ".KKMMRRRQZZZDDDDDDDDDDJDDDJDDDDDDDDDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDTDDDDDDDDOOODDDDDDDDTDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDDTDDDDGGGGGGGODDDDDTDDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDJJDTDDDGYYMMMGOODDDTDDJJZZZQRRRMMKK.",
    ".KKMMRRRQZZZDJJJDTDGGYPPPMMGODDTDDJJJZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDJJJDTGGMPPPMMMOHTDDJJJDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDDJJJDGGMMMMMMMOHDDJJJDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDDDJJJHGMMMMMMMOHDJJJDDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDDDDJJJGGMMMMMOHDJJJDDDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDDDDJJJHHHMMMHHHJJJDDDDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDDDJDDJJHHHHHHHJJJDJDDDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDDJDDDDJJJHHHDJJJDDDJDDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDDJDDDDDDJJTDTJJJDDDDDJDDZZZQRRRMMKK.",
    ".KKMMRRRQZZZDJDDDDDDDDTJJJJJDDDDDDDJDZZZQRRRMMKK.",
    ".KKMOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOMKK.",
    "KKKOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOKKK",
    "KKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKK",
    "KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const note = { x: 33, y: 2, rows: [
    ".........KKKK.........",
    "........KJJJJKK.......",
    "........KJGGJJJKK.....",
    "........KJYYYGJJJKK...",
    "........KJYYGYYGJJJKK.",
    "........KJYYGGGYYGJJJK",
    "........KJYYGGGGGYYGJK",
    "........KJYYGJGGGGGGJK",
    "........KJYYGJJJGGGGJK",
    "........KJYYGJKJJJGGJK",
    "........KJYYGJKKKJJJJK",
    "........KJYYGJK..KKJJK",
    "........KJYYGJK....KK.",
    "....KKKKKJYYGJK.......",
    "..KKGGGGGOGGGJK.......",
    ".KGYYYYYGGGOGJK.......",
    "KGYYFFFYYGGGOJK.......",
    "KGGYYYYYGGGGOHK.......",
    "KGGGGGGGGGGGOHK.......",
    "KHGGGGGGGGGOHHK.......",
    ".KHHGGGGGOHHHK........",
    "..KHHHHHHHHHK.........",
    "...KKKHHHKKK..........",
    "......KKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    paint(jukebox);
    for (let j = 0; j < 13; j++) {
      const u = (j - 6) * Math.PI / 12;
      const light = (t + 48 - 2 * j) % 48;
      const x = 22 + Math.round(14.5 * Math.sin(u)), y = 21 - Math.round(14.5 * Math.cos(u));
      disk(x, y, 1, light < 25 ? "X" : "Q");
      if (light < 12) dot(x, y, "W");
    }
    for (let j = 0; j < 12; j++) {
      const c = (t + j) % 16 < 9 ? "n" : "X";
      span(7, 32 + j, 2, c);
      span(36, 32 + j, 2, c);
    }
    tilt(note, 43, 19, Math.sin(2 * a) * .15, 0, -Math.round(5 * Math.abs(Math.sin(a))));
    return canvas;
  };
})();
return jukebox_16bit;
},
function(){
const dashboard_16bit = (() => {
  // アクセス分析　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", V: "#154336", U: "#4db349",
    L: "#adec55", a: "#202e63", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const panel = { x: -2, y: 1, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK....",
    "...KKKSWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCSKKK...",
    "..KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSKKK..",
    ".KKKSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSKKK.",
    "KKKSAAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAASSKKK",
    "KKBAAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAASBKK",
    "KKBAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAASBKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASBKK",
    "KKBACWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWWWCASBKK",
    "KKBACCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWWCCASBKK",
    "KKBAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAASBKK",
    "KKBAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAASBKK",
    "KKBSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSBKK",
    "KKKBSAAACCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAACCCCCCAAASSBKKK",
    ".KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK.",
    "..KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK..",
    "...KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const arrow = { x: 32, y: 4, rows: [
    "...........KKKK.",
    ".....KKKKKKVVVVK",
    ".KKKKVVVVVVUUUVK",
    "KVVVVVVUUULLUUVK",
    ".KVVUUULLLUUUUVK",
    "..KVVUUUUUUUUUVK",
    "...KVVVUUUUUUUVK",
    "....KVVVUUUUUVVK",
    ".....KVVVVUUUVK.",
    "......KKKVVUUVK.",
    "........KVVUUVK.",
    "........KVVVUVK.",
    ".........KVVVVK.",
    "..........KKVVK.",
    "............KK.."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 48) % 72;
    paint(panel);
    for (let i = 0; i < 3; i++) {
      const x = 11 + 11 * i;
      const h = Math.round((9 + 5 * i) * Math.min(1, Math.max(0, (k - i * 7) / 12), (72 - k) / 9));
      for (let j = 0; j < h; j++) {
        const y = 36 - j;
        span(x, y, 8, "a");
        if (j < h - 1) span(x + 1, y, 6, j === h - 2 ? "n" : "c");
        if (j < h - 2) dot(x + 2, y, "d");
      }
    }
    const reach = Math.round(34 * Math.max(0, Math.min(1, (k - 22) / 22, (69 - k) / 6)));
    for (const radius of [2, 1]) {
      for (let j = 0; j < reach; j++) {
        const y = j < 10 ? 22 - j : j < 17 ? 12 + (j - 10) * .7 : 17 - (j - 17) * .55;
        disk(10 + j, Math.round(y), radius, radius === 2 ? "V" : "U");
      }
    }
    if (reach >= 32) paint(arrow);
    if (k >= 44 && k < 53) shine(44, 7, 2);
    return canvas;
  };
})();
return dashboard_16bit;
}
]);
