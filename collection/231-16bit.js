window.pixelBatch("231-16bit",[
function(){
const woodcutter_16bit = (() => {
  // 森のきこり　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", Y: "#fff28a", I: "#ffdf9e",
    a: "#202e63", b: "#2a56ae", s: "#f39964", t: "#ffdab3"
  };

  const woodsman = { x: -2, y: -6, rows: [
    "......KKKKK..........................",
    ".....KKKKKKK.........................",
    "....KKKRRRKKK........................",
    "...KKKRPRRRKKKKKKKKKKK...............",
    "..KKKRPPPRRRKKKKKKKKKKKKK............",
    "..KKRPPPPPRRRRRRRRREEKKKKKK..........",
    "..KKRRPPPRRRRRRRRRRRRREEKKKK.........",
    "..KKRRRPRRRRRRRRRRRRRRRREEKKKK.......",
    "..KKKRRRRRRRRRRRRRRRRRRRRREKKKK......",
    "..KKRRRRRRRRRRRRRRRRRRRRRRREEKK......",
    ".KKKRRRRRRRRRRRRRRRRRRRRRRREEKKK.....",
    ".KKRRRRRRRRRRRRRRRRRRRRRRRRREEKK.....",
    "KKKRRRRRRRRRRRRRRRRRRRRRRRRREEKKK....",
    "KKMRMPPPPPPPPPPPPPRRRRRRRRRRRRMKKK...",
    "KKMMRPPPPPPPPPPPPPRRRRRRRRRRRRRMKKK..",
    "KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRMMKK..",
    "KKMMMRRRRRRRRRRRRRRRRRRRRRRRRRMMMKK..",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMtKKK.",
    ".KKTMMMMMMMMMMMMMMMMMMMMMMMMMMMtttKK.",
    ".KKTTMMEEEEERRRRRRREEEEEEEMMtKKtttKKK",
    "KKKTTTMMMEEEEEEEEEEEEEEEMMMtKWWKtttKK",
    "KKHTTTTMMMMMEEEEEEEEEMMMMMttKWWKtttKK",
    "KKHTHHHHHMMMMMMMMMMMMMMMssstKKKKtttKK",
    "KKHTTHHHHHHHHMMMMMMMKtsssssssBBKtttKK",
    "KKHTTHHHHHHHHttttKKKtsssssssssKttttKK",
    "KKHJTTHHHHJJJPPPPttttsssssssssttttsKK",
    "KKKJJTTJJJJJJPPPPttttsssssssssttttsKK",
    ".KKHJTTTJJJJJJJHtttHHHsssssssHHHtsKKK",
    ".KKHJJTTHJJJJJJJtHHHHHHHsssHHHHHHHKKK",
    ".KKKHJJJTHJJJJJJHHHHHHHHHHHHHHHHHHHKK",
    "..KKHHJJJJHJJJJJJHHHHHHHHHHHHHHHHHHKK",
    "..KKKHHJJJHHJJJJJJHHHHHHHHHHHJJHHHHKK",
    "..KKKEHHJJJHHHJJJJJJJHHHHHJJJJJHHHKKK",
    "..KKMRRHHJJJHHHJJJJJJJJJJJJJJJHHHHKK.",
    "..KKMRRRHHHJJJHHHJJJJJJJJJJJJJHHHHKK.",
    "..KKMRRRRHHHHHJHHHHJJJJJJJJJJHHHHKKK.",
    "..KKMRRRRMMHHHHHHHHHHHHHHHHHHHHKKKK..",
    "..KKMRRRRMMMRRRHHHHHHHHHHHHHHKKKKK...",
    "..KKMMMMMMMMMMMMMMMMMMMMHHHMMKKK.....",
    "..KKMMMMMMMMMMMMMMMMMMMMMMMMMKK......",
    "..KKMMMMMMMMMMMMMMMMMMMMMMMMMKK......",
    "..KKMRRRRMMMRRRRRRRMMMRRRRREMKK......",
    "..KKMRRRRMMMRRRRRRRMMMRRRRREMKK......",
    "..KKMERRRMMMRRRRRRRMMMRRRREEMKK......",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMKKK......",
    "...KKKMMMMMMMMMMMMMMMMMMMMMMKK.......",
    "...KKaBMEMMMEEEEEEEMMMEEEMbaKK.......",
    "...KKaBHHHHHHHHHHYYYYHHHHHHHKK.......",
    "...KKaBHHHHHHHHHHYYYYHHHHHHHKKK......",
    "...KKaBHHHHHHHHHHYYYYHHHHHHHHKKK.....",
    "...KKabBBBBBBBBBBBBBBBBBBbbaHHKKK....",
    "..KKKHabBBBBBBBBBBBBBBBBbbaJJHHKKK...",
    "..KKjJJabbbbbbbbbbbbbbbbbaJJJJHjKK...",
    "..KKjJJJaaaaaaaaaaaaaaaaaJJJJJHjKK...",
    "..KKjJJJJJJJJJHjKKKjJJJJJJJJJJHjKK...",
    "..KKjHJJJJJJJHHjKKKjHJJJJJJJJHHjKK...",
    "..KKKjHJJJJJHHjKKKKKjHJJJJJJHHjKKK...",
    "...KKKjHHHHHHjKKK.KKKjHHHHHHHjKKK....",
    "....KKKjjjjjjKKK...KKKjjjjjjjKKK.....",
    ".....KKKKKKKKKK.....KKKKKKKKKKK......",
    "......KKKKKKKK.......KKKKKKKKK......."
  ] };

  const axe = { x: 16, y: 1, rows: [
    "..................KK................",
    ".................KDDKKKK............",
    ".................KDSSDDDKKKK........",
    "................KDSBBSSSDDDDKK......",
    "................KDBBBBBSSSSSDDK.....",
    "...............KDSBBBBBBBBSSSSDK....",
    "...............KSBBBBBBBBBBBSSSDK...",
    "..............KDSBBBBBBBBBBBSSSDDK..",
    "..............KSBBBBBBBBBBBBSSSSDK..",
    ".............KDDSBBBBBBBBBBBSSSSWWK.",
    "..............KDDSBBBBBBBBBBBSSSWWDK",
    "..............KTDDSBBBBBBBBBBSSWWWDK",
    ".............KTTTDDSBBBBBBBBBSSWWDK.",
    ".............KTTHHDDSBBBBBBBBSSWWDK.",
    "............KTTTHHHKDSBBBBBSSSWWWK..",
    "...........KTTTHHHK.KDSBBSSSSSWWDK..",
    "...........KTTHHHHK..KDSSSSSSWWWK...",
    "..........KTTTHHHK....KDDSSSSWWDK...",
    "..........KTTHHHK......KKDDDSWWK....",
    ".........KtttHHHK........KKKKDDK....",
    "........KtttttHK.............KK.....",
    ".......KtttttttK....................",
    "......KJtttttttJK...................",
    ".....KKJtttttttJK...................",
    "..KKKssJJtttttJJK...................",
    ".KttttttJJtttJJK....................",
    ".KtttttttJJJJJK.....................",
    "KtttttttttJJJK......................",
    "KtttttttttsJK.......................",
    "KtttttttttsJK.......................",
    "KJtttttttssJK.......................",
    ".KtttttttsJK........................",
    ".KJJJsssJJJK........................",
    ".KTJJJJJJJK.........................",
    "KTTTHJJJKK..........................",
    "KTTHHHKK............................",
    "KHHHHHK.............................",
    "KHHHHK..............................",
    ".KKKK..............................."
  ] };

  const stump = { x: 31, y: 36, rows: [
    "........KKKKKKK........",
    "....KKKKJJJJJJJKKKK....",
    "..KKJJJJIIIIIIIJJJJKK..",
    ".KJJIIIIITTTTTIIIIIJJK.",
    ".KJIIIITTTTTTTTTIIIIJK.",
    "KJIIIITTTTTTTTTTTIIIIJK",
    ".KJIIIITTTTTTTTTIIIIJK.",
    "KHJJIIIIITTTTTIIIIIJJHK",
    "KHOOJJJJIIIIIIIJJJJOJHK",
    "KHOOOHHOJJJJJJJOHHOOJHK",
    "KHOOOHHOOTTOOOOOHHOOJHK",
    "KHOOOHHOOTTOOOOOHHOOJHK",
    "KHOOOHHOOTTOOOOOHHOOJHK",
    "KHOOOHHOOTTOOOOOHHOOJHK",
    "KHJOOHHOOTTOOOOOHHOJJHK",
    ".KHJJHHJJTTJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKK..."
  ] };

  const block = { x: 35, y: 29, rows: [
    "...KKK...",
    ".KKIIIKK.",
    "KIIIIIIIK",
    "KHJIIIHK.",
    "KHTTTJHK.",
    "KHTTTJHK.",
    "KHTTTJHK.",
    "KHTTTJHK.",
    "KHTTTJHK.",
    "KHTTTJHK.",
    "KHTTTJHK.",
    "KHJTJJHK.",
    "KHHJJHHK.",
    ".KHHHHK..",
    "..KKKK..."
  ] };

  const chunk = { x: 41, y: 29, rows: [
    "...KKK...",
    ".KKIIIKK.",
    "KIIIIIIIK",
    "KHJIIIJHK",
    "KHOOOOJHK",
    "KHOOOOJHK",
    "KHOOOOJHK",
    "KHOOOOJHK",
    "KHOOOOJHK",
    "KHOOOOJHK",
    "KHOOOOJHK",
    "KHJOOJJHK",
    "KHHJJJHHK",
    ".KHHHHHK.",
    "..KKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const swing = Math.min(1, Math.max(0, Math.min((t - 6) / 5, (33 - t) / 12)));
    const split = Math.min(1, Math.max(0, Math.min(t - 10, 42 - t) / 4));
    paint(woodsman);
    paint(stump);
    tilt(block, 40, 42, -0.51 * split);
    tilt(chunk, 44, 42, 0.59 * split);
    tilt(axe, 24, 29, 1.14 * swing, 0, Math.round(2 * swing));
    if (t > 10 && t < 18) {
      const k = t - 10;
      disk(46 + k, 34 - k * 2 + Math.round(k * k / 4), 1, "I");
    }
    return canvas;
  };
})();
return woodcutter_16bit;
},
function(){
const bonefish_16bit = (() => {
  // 浮遊する骨魚　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", T: "#ea9647",
    I: "#ffdf9e", F: "#fff2ce", c: "#258ee8", n: "#bcf4ff"
  };

  const skull = { x: 26, y: 2, rows: [
    "............KKKK..............",
    "..........KKKKKKKK............",
    "........KKKKKHHKKKKK..........",
    "......KKKKKHHIIHHKKKKK........",
    "....KKKKKHHIFFFIIHHKKKKK......",
    "..KKKKKHHIFFFFFFFFIHHKKKK.....",
    ".KKKKHHIFFFFHHHFFFFFIHHKKK....",
    ".KKHHIFFFFHHKKKHHFFFFITHKK....",
    ".KKHTIFFFHKKKKKKKHFFFFTHKKK...",
    ".KKHTIFFHKKKKKKKKKHFFFITHKK...",
    ".KKHIIFFHKKKKKKKKKHIFFFTHKKK..",
    ".KKHIFFFHKKKKKKKKKHIIIIITHKK..",
    ".KKHIFFHKKKKKKKKKKKHIIIIIHKKK.",
    "KKKHIFFHKKKKKKKKKKKHIIIKIHHKK.",
    "KKHIIIIHKKKKKKKKKKKHIIKKKIHKKK",
    "KKHIIIIIHKKKKKKKKKHIIIKKKIHHKK",
    "KKHTIIIIHKKKKKKKKKHITTKKKIIHKK",
    "KKHTTTIIHKKKKKKKKKHTTTTKTTTHKK",
    "KKHTTTTIIHKKKKKKKHTTTTTTTTHHKK",
    "KKHHHTTTIIHHKKKHHTTTTTTTHHHHKK",
    "KKKKHHHHTTIIHHHITTTTTTTTHHHKKK",
    ".KKKKKHIHHHHTTTTTHHHTTTHHHHKK.",
    "...KKHHHIIHHHHHHHHHHTTTHKHHKK.",
    "..KKKHHHIIIKHHHHHHFHHTHHKKKKK.",
    "..KKHHHHHIIIHHHHHFFFHHHKKKKK..",
    "..KKKHHHHIIIIIHHFFFFHHHKK.....",
    "...KKKHHHHIIIIIFFFFFFKHKKKKK..",
    "....KKKHHHIIIIIIIIFFFIIHKKKKK.",
    ".....KKKHHHHHIIIIIIIIIIIIIHKK.",
    "......KKKHHHHHHHHIIIIIIHHHKKK.",
    ".......KKKKKHHHHHHHHHHHHKKKK..",
    "........KKKKKKKKKKHHHHKKKKK...",
    "...........KKKKKKKKKKKKKK.....",
    ".................KKKKKK......."
  ] };

  const rib = { x: -4, y: 11, rows: [
    ".KKK.....",
    "KIIJK....",
    "KIIJK....",
    "KIIIJK...",
    "KJIIJK...",
    ".KIIIJK..",
    ".KJIIIK..",
    ".KFFFIIK.",
    ".KFFFIIK.",
    "KJFFFIIJK",
    "KJIIIIIJK",
    "KJIIIIIJK",
    ".KJIIIJK.",
    ".KJJJJJK.",
    "..KJJJJK.",
    "..KIIJJK.",
    "..KIIJK..",
    "..KIIJK..",
    "..KIIJK..",
    "..KJJJK..",
    "...KKK..."
  ] };

  const tail = { x: -1, y: 10, rows: [
    "..K............",
    ".KHK...........",
    ".KHHK..........",
    ".KHIHK.........",
    ".KHIIHK........",
    ".KHIIIHK.......",
    ".KHIIIIHK......",
    ".KHIIIIIIK.....",
    ".KHHIIIIIIK....",
    "..KHHIIIIIIK...",
    "...KHHIIIIIIK..",
    "....KHHIIIIIIK.",
    "....KHIIIIIIHHK",
    "...KHHIIIIIHHK.",
    "...KHIIIIIHHK..",
    "..KHHIIIIHHK...",
    "..KHIIIIHHK....",
    ".KHHIIIHHK.....",
    ".KHIIHHHK......",
    "KHHHHKKK.......",
    ".KKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 16, 1, 1);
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
    const t = frame % 32;
    const phase = t * Math.PI / 16;
    const wave = i => Math.round((1.5 + i * 0.46) * Math.sin(phase - i * 0.63));
    paint(tail, 0, wave(5));
    for (let i = 4; i >= 0; i--) tilt(rib, 0, 21, Math.sin(phase - 0.63 * i) / 8, 30 - i * 5, wave(i));
    paint(skull, 0, wave(0));
    disk(40, 15 + wave(0), 3, "c");
    disk(40, 15 + wave(0), t % 16 < 8 ? 2 : 1, "n");
    return canvas;
  };
})();
return bonefish_16bit;
},
function(){
const hamster_16bit = (() => {
  // 頬袋のハムスター　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce",
    p: "#ff90b5", s: "#f39964", t: "#ffdab3"
  };

  const hamster = { x: -1, y: -2, rows: [
    "...................................KKKKKKKK.......",
    "......KKKKKKKK...................KKKKKKKKKKKK.....",
    "....KKKKKKKKKKKK................KKKKTTTTTJKKKK....",
    "...KKKKTTTTTJKKKK..............KKKTTTTTTTTTJKKK...",
    "..KKKTTTTTTTTTJKKK..KKKKKKKKKKKKKTTTTTTTTTTTJKKK..",
    ".KKKTTTTTTTTTTTJKKKKKKKKKKKKKKKKTTTTTTsssTTTTJKKK.",
    ".KKTTTTTTsssTTTTJKKKKJJJJJJJJJKKTTTTsssssssTTJJKK.",
    ".KKTTTTsssssssTTJJJOOOOOOOOOJJJJJJTsspppssssTJJKK.",
    "KKKTTTsssspppssOOOOOOOOOOOOOOOOOJJJJpppppsssTTJKKK",
    "KKTTTTsssppppOOOOOOOOOOOOOOOOOOOOOJJJJppppsssJJHKK",
    "KKHTTssspppOOOOOTTTTTTTTTTTOOOOOOOOOJJJJppsssJJHKK",
    "KKHTTsssppOOOOTTTTTTTTTTTTTTTOOOOOOOOJJJJpsssJJHKK",
    "KKHTTssspOOOTTTTTTTTTTTTTTTTTOOOOOOOOOJJJJssJJJKKK",
    "KKKJTTssOOOTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJJsJJHKK.",
    ".KKHJTsOOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJJJHHKK.",
    ".KKHHJJOOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJJHHKKK.",
    ".KKKHHOOOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJJKKK..",
    "..KKKHOOOOTTTTTTTTTKKKKTTTTTTTTOOOOOOKKKOJJJJKKK..",
    "...KKJOOOOTTTTTTTTKKKWWKTTTFFFFOOOOOKKWWKJJJJJKK..",
    "...KKOOOOOOTTTTTTTKKKWWKTTTFFFFFFOOOKKWWKOJJJJKK..",
    "..KKKOOOOOOOTTTTTTKKKKKKTTTFFFFFFFFFKKKKKOJJJJKKK.",
    "..KKHOOOOOOOOOTTTIKKKKKKTTTFFFFFFFFFKKKKKOJJJJHKK.",
    "..KKHJOOOOOOOOOIIIKKKKKKTTTFFFFFFFFFKHHHKJJJJJHKK.",
    "..KKHJOOOOOOIPPPFFKHHHHKTTFFFsssFFFFFKKKFPPPJJHKK.",
    "..KKHJOOOOOPPPPPPPFKKKKTTTFFsssssFFFFFFFPPPPPJHKK.",
    "..KKHJJOOOPPPPPPPPPFFFFFFFFHHsssHHFFFFFPPPPPPPHKK.",
    "..KKKJJOOIIPPPPPPPFFFFFFFFFFHHHHHFFFFFFFPPPPPJKKK.",
    "...KKHJJIIIIIPPPFFFFFFFFFFFFFHHHFFFFFFFFFPPPFHKK..",
    "...KKHJJIIIIIFFFFFFFFFFFFFFFHFFFHFFFFFFFFFFFFFKK..",
    "...KKKHIIIIIIFFFFFFFFFFFFFFHWWHWFHFFFFFFFFFFFFKK..",
    "....KKHIIIIIIFFFFFFFFFFFFFFFWWHWFFFFFFFFFFFFFFKK..",
    "...KKKTIIIIIIIFFFFFFFFFFFFFFWWHWFFFFFFFFFFFFFIKK..",
    "...KKHTHIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFKKK..",
    "...KKHTTIIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIKK...",
    "...KKHJTTIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFKKK...",
    "...KKHJTTTIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFHKK....",
    "...KKHJTTTTIIIIIIIFFFFFFFFFFFFFFFFFFFFFFFIJHKK....",
    "...KKKJJTTTIIIIIIIIFFFFFFFFFFFFFFFFFFFFFIIJKKK....",
    "....KKHJTTTIIIIIIIIIIIFFFFFFFFFFFFFFFIFFFIHKK.....",
    "....KKHJJTTTIIIIFIIIIIIIIIFFFFFFFIIIFFFFFJHKK.....",
    "....KKHHJJTTIIIIIFFFFFHIIIIIIIFFFFFFFFFFIHHKK.....",
    "....KKKHJJJJIIIIIFFFFFFFFFFFFFFFFFFFFFFFIHKKK.....",
    ".....KKHHJJJJIIIIFFFFFFFFFFFFFFFFFFFFFFFHHKK......",
    ".....KKKHHJJJIIIIIFFFFFFFFFFFFFFFFFFFFFIHKKK......",
    "......KKKHHJJJIIIIFFFFFFFFFFFFFFFFFFFFFHKKK.......",
    ".......KKKHHJJJIIIIFFFFFFFFFFFFFFFFFFFHKKK........",
    "........KKKHHJJJIIIIFFFFFFFFFFFFFFFFFHKKKKK.......",
    ".........KKKtttttttsIFFFFFFFFFFFtttttttsKKKK......",
    "........KKKtttttttttssIFFFFFFFFtttttttttssKK......",
    "........KKtttttttttttsIIIIFFFFtttttttttttsKKK.....",
    "........KKHtttttttttssHHIIIIIHHtttttttttssHKK.....",
    "........KKKHtttttttsHHHHHHHHKKKHtttttttsHHKKK.....",
    ".........KKKHHHHHHHHHKKKKKKKKKKKHHHHHHHHHKKK......",
    "..........KKKKHHHHHKKKKKKKKKK.KKKKHHHHHKKKK.......",
    "...........KKKKKKKKKKK.........KKKKKKKKKKK........",
    ".............KKKKKKK.............KKKKKKK.........."
  ] };

  const cheeks = { x: 2, y: 19, rows: [
    ".....................................HHHHH......",
    "........HHHHH......................HHIIIIIHH....",
    ".....HHHIIIIIHHH..................HIFFFFFIIIH...",
    "....HIFFFFFFFIIIH................HFFFFFFFFFIIH..",
    "...HFFFFFFFFFFFIIH..............HFFFFFFPPPFFITH.",
    "..HFFFFFFPPPFFFFIIH.............HFFFFFPPPPPFIIH.",
    ".HFFFFFPPPPPPPFFFIIH...........HFFFFFPPPPPPPFIH.",
    ".HFFFFPPPPPPPPPFFIIH...........HFFFFFFPPPPPFFITH",
    "HTFFFFFPPPPPPPFFFIITH..........HFFFFFFFPPPFFFITH",
    "HTFFFFFFFPPPFFFFFIITH..........HTFFFFFFFFFFFIITH",
    "HTFFFFFFFFFFFFFFFIITH...........HFFFFFFFFFFFITH.",
    ".HTFFFFFFFFFFFFFIITH............HTFFFFFFFFFIITH.",
    ".HTTFFFFFFFFFFFIITTH............HTTIFFFFFIIITTH.",
    "..HTTIFFFFFFFIIITTH..............HTTTIIIIITTTH..",
    "...HTTTTIIIIITTTTH................HTTTTTTTTTH...",
    "....HTTTTTTTTTTTH..................HHHTTTHHH....",
    ".....HHHTTTTTHHH......................HHH.......",
    "........HHHHH..................................."
  ] };

  const seed = { x: 23, y: 28, rows: [
    "......K......",
    ".....KDK.....",
    "....KDDDK....",
    "....KDDDK....",
    "...KDCCAAK...",
    "..KDDCCAADK..",
    ".KDDDCCAAADK.",
    ".KDDDCCDAADK.",
    "KDDDDCCDAADDK",
    "KDDDCCCDAADDK",
    "KDDDCCDDAAADK",
    "KDDDCCDDDAADK",
    "KDDDCCDDDAAK.",
    "KDDDCCDDDDDK.",
    ".KDDDDDDDDDK.",
    "..KDDDDDDKK..",
    "...KKDDKK....",
    ".....KK......"
  ] };

  const paws = { x: 15, y: 32, rows: [
    "...................KKKKK....",
    "....KKKKK........KKtttssK...",
    "..KKtttssK......KtttttttsK..",
    ".KtttttttsK....KtttttttttsK.",
    "KtttttttttsK...KtttttttttsHK",
    "KtttttttttsHK..KttttsstttsHK",
    "KtttttssttsHK..KHtttssttsHHK",
    "KHttttsstsHHK...KHHtssssHHK.",
    ".KHHttsssHHK.....KHHHHHHHK..",
    "..KHHHHHHHK.......KKHHHKK...",
    "...KKHHHKK..........KKK.....",
    ".....KKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const feed = Math.min(1, Math.max(0, Math.min(t - 4, 34 - t) / 8));
    const y = -Math.round(feed * 8);
    paint(hamster);
    const puff = Math.min(1, Math.max(0, Math.min(t - 12, 46 - t) / 5));
    if (puff) {
      cheeks.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const shift = i < 22 ? -1 : 1;
          dot(cheeks.x + i + shift * Math.round(puff * 2), cheeks.y + j, row[i]);
        }
      });
    }
    if (t < 16 || t > 46) paint(seed, 0, y);
    paint(paws, 0, y + (feed === 1 ? t % 2 : 0));
    return canvas;
  };
})();
return hamster_16bit;
},
function(){
const clawguard_16bit = (() => {
  // からくり鉤爪　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a"
  };

  const bracer = { x: -1, y: 7, rows: [
    "..............KKKKK..................",
    "...........KKKKKKKKKKK...............",
    ".........KKKKKKMMMKKKKKKKK...........",
    "...KKKKKKKKKMMMEEEMMMKKKKKKK.........",
    "..KKKKKKKKMMEEEOHHEEEMMMMKKKKKK......",
    ".KKKOOOMEEEEEEEOHHREEEEEMMMKKKKK.....",
    "KKKOYYYOEEEERRROHHPRRRREEHHHHHKKK....",
    "KKHGGGGOHRRRRPPOHHPPPPRRHOOYOHHKKK...",
    "KKHGGGGOHRPPPPPOHHPPPPPHOOYYYOHHKKK..",
    "KKHGYYGOHPPPPPPOHHPPPRGGGYYYYYOHjKK..",
    "KKHGYYGOHPPPPPPOHHRRGGGGGGYYYOOHjKK..",
    "KKHGYYGOHPPPPPPOHHRGGYYYYYGYGGOOjKK..",
    "KKHGYYGOHPPPPPROHHGGYYYYYYYGGGGOHKKK.",
    "KKHGYYGOHPPPPPROHGGYYYYYDDDYGGGGOMKK.",
    "KKHGYYGOHPPPPRROHGGYYBBBBBBBDGGGOOKK.",
    "KKHGYYGOHPPPPRROHGGYYBSSSSSBDDGGOOKKK",
    "KKHGYYGOHRPPRRROHGGGBBSSSSSBBDGGOOHKK",
    "KKHGYYGOHRPPRRROHGGGBBOOOOOOODKGOOHKK",
    "KKHGYYGOHRPRRRROHGGGBBOOOOOOODKGOOHKK",
    "KKHGYYGOHRRRRRHOHGGGKBBBBBBBDDKGOOHKK",
    "KKHGYYGOHRRRRRHOHOGGGBBBBBBBDKGOOOHKK",
    "KKHGYYGOHRRRRRHOHHOGGKKKDDDKKKOOOHKKK",
    "KKHGGGGOHRRRRRHOHHHOGGKKKKKKKOOOHHKK.",
    "KKHGGGGOHRRRRRHOHRHOOOGGKKKOOOOOHKKK.",
    "KKHGGGGOHRRRRRHOHRHHHOOOOOOOOOHHHKK..",
    "KKHGGGGOHRRRRRHOHRRHHHHOOOOYHHHHjKK..",
    "KKHGGGGOHRRRRRHOHRRRRHHHHHYYYHOHjKK..",
    "KKHGGGGOHRRRRRHOHRRRRRjHHYYYYYHHjKK..",
    "KKHGGGGOHEERRRHOHRRREEEjHOYYYHHjKKK..",
    "KKHGGGGOHEEEEEHOHEEEEEEEjHHYHHjMKK...",
    "KKHGGGGOHEEEEEHOHEEEEEEEMjjjjjMKKK...",
    "KKHOGGOOHEEEEEHOHEEEEEMMMMMMMKKKK....",
    "KKMHOOOHMMEEEEHHHEEEMMMMMMMKKKKK.....",
    "KKKKHHHMMMMMMMHHHEMMMMMMMKKKKK.......",
    ".KKKKKKKMMMMMMHHHMMMMMMKKKKK.........",
    "...KKKKKKKKKMMMMMMMMMKKKKK...........",
    ".......KKKKKKKKKMMMKKKKK.............",
    "...........KKKKKKKKKKK...............",
    "...............KKKKK................."
  ] };

  const top = { x: 21, y: 0, rows: [
    "...............................KKKK.",
    "...........................KKKKDAADK",
    ".........................KKDDDAAADK.",
    "........................KDDDAWAADK..",
    ".......................KDDAWWADDK...",
    ".....................KKDAAWAADDK....",
    "....................KDDAWWAADDK.....",
    "...................KDDWWAAADKK......",
    ".................KKDAWAAADDK........",
    "................KDDWWAAADDK.........",
    "..............KKDAWAAAADDK..........",
    ".............KDDWWAAAADDK...........",
    "............KDWWAAAAADDK............",
    "..........KKDWAAAAADDDK.............",
    ".........KDWWAAAAADDDK..............",
    "........KDWAAAAAADDDK...............",
    "......KKDAAAAAAADDKK................",
    ".....KDDAAAAAADDDK..................",
    "....KDAAAAAAADDDK...................",
    "..KKDAAAADDDDDDK....................",
    ".KDDDDDDDDDDDDK.....................",
    "KDDDDDDDKKKKKK......................",
    ".KKKKKKK............................"
  ] };

  const middle = { x: 23, y: 21, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKK............",
    "KDDDDDDDDDDDDDDDDDDDDDDKKKK........",
    "KDSSSSWWWWWWWWWWWWWWWWWWDDDKKKK....",
    "KDSSSSWWWWWWWWWWWWWWWWWWSSSSSSDKKK.",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDK",
    "KDSSSSSSSSSSSSSSSSDDDDDDDDDDDDDDKK.",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK...",
    "KDDDDDDDDDDDDDDDDDDDDDDDKKKK.......",
    ".KKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const bottom = { x: 21, y: 29, rows: [
    ".KKKKK.............................",
    "KDDDDDKKKKK........................",
    ".KDDDDSSSDDK.......................",
    "..KKDDDSSSCSKK.....................",
    "....KDDDSSSCCDK....................",
    ".....KDDDSSSSCSK...................",
    "......KKDDSSSSCSKK.................",
    "........KDDSSSSCCDK................",
    ".........KKDDSSSSCSK...............",
    "...........KDDDSSSCSK..............",
    "............KDDDDSSCCKK............",
    ".............KKDDDSSSCSK...........",
    "...............KDDDDSSCCK..........",
    "................KDDDDDSSCKK........",
    ".................KKDDDDDSCSK.......",
    "...................KDDDDDSCCK......",
    "....................KKDDDDDSCKK....",
    "......................KDDDDDDSSK...",
    ".......................KDDDDDDDSK..",
    "........................KKDDDDDDDK.",
    "..........................KKKKDDDDK",
    "..............................KKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const age = (t + 10) % 42;
    for (const [i, blade] of [middle, top, bottom].entries()) {
      const reach = Math.max(0, Math.min(1, (age - 2) / 4, (32 - age - 4 * i) / 5));
      const x = Math.round(23 * (reach - 1));
      const y = Math.round((1 - reach) * (i === 1 ? 18 : i === 2 ? -18 : 0));
      paint(blade, x, y);
    }
    paint(bracer);
    if (age >= 8 && age <= 15) shine(30 + (age - 8) * 3, 24, 2);
    return canvas;
  };
})();
return clawguard_16bit;
},
function(){
const pizza_16bit = (() => {
  // とろけるピザの一切れ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349"
  };

  const slice = { x: -1, y: 3, rows: [
    ".........KKKKK..........................................",
    ".....KKKKKKKKKK.........................................",
    "....KKKKKKHHHKKK........................................",
    "...KKKHHHHOOHHKK........................................",
    "..KKKHHOOTOOHHKKK.......................................",
    "..KKHHOOTTTOOHHKKK......................................",
    ".KKKHOOTTTTOOHHKKKKKK...................................",
    "KKKHHOTTTTTTOOHHOKKKKKKK................................",
    "KKHHOTTTTTTTOOHHOOOOKKKKKKK.............................",
    "KKHOTTIITTTTTOOHHOOOOOOKKKKKKK..........................",
    "KKHOTTIITTTTTOOHHRRREEOOOOKKKKKK........................",
    "KKHOTTIITTTTTOOHHPPPPREOOOOOOKKKKKK.....................",
    "KKKOTTIIITTTTOOHHPPPPRREGGOOOOOKKKKKKK..................",
    ".KKHOTTIITTTTOOOHPPPPRREMYYGGOOOOOKKKKKKK...............",
    ".KKHOTTIITTTTOOOHHRRRRREMYYYYYGGOOOOOKKKKKKK............",
    ".KKHOTTIITTTTOOOHHRRRREMMYYYYYYYYGGOOOOOKKKKKKK.........",
    ".KKHOTTIITTTTOOOHHRREEMMYYYYUUYYYRRREEOOOOOKKKKKKK......",
    ".KKHOTTTTTTTTOOOHHMMMMMYYYYUUUVRPPPPPNNYGOOOOOKKKKKKK...",
    ".KKHOTTTTTTTTOOOHHMMMYYYYYUUUVVRPPPPPNNNNYGGOOOOOKKKKKK.",
    ".KKKHOTTTTTTTTOOOHYYYYYYYUUUVVVRPPPPPRNNNNNGGGGOOOOOKKKK",
    "..KKHOTTTTGGTTOOOHYYYYYYUUUVVVRRRRRRRRRENNNGGGGGGGOOOOKK",
    "..KKHOTTTTGGTTOOOHYYYYYGUUUUVGMRRRRRRREMMGGGGGGGGGGGOOKK",
    "..KKHOTTTTGGTTOOOHHYGGGGVUUUUUGMMRRREEMMGFFFFFGOOOOOOOKK",
    "..KKHOTTTTGGTTOOOHHRREEGVVVUUUUUMMMMMMMGGFFFFFOOOGGOOOKK",
    "..KKHOTTTTGGTTOOOHHPPPREGGGGGUUUGGMMMGGGOOOOOOOOGTTJJJKK",
    "..KKHHTTTTGGTTOOOHHPPPRREGGGGGGGGGOOOOOOOOOGOOOTTJJJJJKK",
    "..KKHHOTTTGGTTOOHHHPPPRREMGGGGGOOOOOOOOOOGTTTOJJJJJJKKKK",
    "..KKKHOTTTTTTTOOHHHRRRRREMGGGOOOGGGOOOOTTTTJJJJJJKKKKKK.",
    "...KKHOTTTTTTTOOHHHRRRREMMOOOOGGGGGGTTTTTJJJJJKKKKKKK...",
    "...KKHOTTTTTTOOOHHRRREEMMOOOGGGGGTTTTTJJJJJJKKKKKK......",
    "...KKHOTTTTTTOOOHHMMMMMMGGGGGGTTTTTJJJJJJKKKKKK.........",
    "...KKHHOTTTTTOOOHHGMMMGGGGGTTTTTJJJJJJKKKKKKK...........",
    "...KKHHOTTTTOOOOHHGOGGGTTTTTTJJJJJJKKKKKKK..............",
    "...KKHHOOTTTOOOHHOGGTTTTTTJJJJJJKKKKKKK.................",
    "...KKKHOOTTTOOOHHTTTTTTJJJJJJKKKKKKK....................",
    "....KKHHOOTOOOOHHTTTTJJJJJKKKKKKK.......................",
    "....KKHHOOTOOOOHHTJJJJJJKKKKKK..........................",
    "....KKHHHOOOOOHHJJJJJKKKKKK.............................",
    "....KKKHHOOOOHHHJJKKKKKKK...............................",
    ".....KKKHHOHHHHKKKKKKK..................................",
    "......KKKHHHHKKKKKK.....................................",
    ".......KKKHKKKKK........................................",
    "........KKKKKK..........................................",
    ".........KKK............................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const t = frame % 40;
    const stretch = (1 - Math.cos(t * Math.PI / 20)) / 2;
    const angle = -0.28 * stretch;
    for (const [x, y, len] of [[39, 28, 7], [48, 25, 4]]) {
      const top = y - Math.round((x - 10) * 0.27 * stretch);
      const end = y + len + Math.round(stretch * 6);
      for (let j = top; j < end; j++) {
        span(x - 1, j, 4, "J");
        span(x, j, 2, "Y");
      }
      disk(x, end, 2, "O");
      disk(x, end - 1, 1, "Y");
    }
    tilt(slice, 10, 25, angle);
    return canvas;
  };
})();
return pizza_16bit;
},
function(){
const ferriswheel_16bit = (() => {
  // 夜の観覧車　12fps・96コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", V: "#154336", U: "#4db349",
    L: "#adec55", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const legs = { x: 6, y: 20, rows: [
    "..................KKKKKK.................",
    ".................KQQQQQQK................",
    "................KQQQQQQQQK...............",
    "................KQQQQQQQQK...............",
    "...............KQQXXQQQZZQK..............",
    "...............KQXXXQQQZZQK..............",
    "..............KQQXXQQQQZZZQK.............",
    "..............KQXXXQQQQQZZQK.............",
    ".............KQQXXQQQQQQZZZQK............",
    ".............KQXXXQQQQQQQZZQK............",
    "............KQQXXQQQQQQQQZZZQK...........",
    "............KQXXXQQQKQQQQQZZQK...........",
    "...........KQQXXQQQQKQQQQQZZZQK..........",
    "...........KQXXXQQQK.KQQQQQZZQK..........",
    "..........KQQXXQQQQK.KQQQQQZZZQK.........",
    "..........KQXXXQQQK...KQQQQQZZQK.........",
    ".........KQQXXQQQQK...KQQQQQZZZQK........",
    ".........KQXXXQQQK.....KQQQQQZZQK........",
    "........KQQXXQQQK.......KQQQQZZZQK.......",
    ".......KQQXXXQQQK.......KQQQQQZZQK.......",
    ".......KQQXXQQQK.........KQQQQZZZQK......",
    "......KQQXXXQQQK.........KQQQQQZZQK......",
    "......KQQXXQQQK...........KQQQQZZZQK.....",
    ".....KQQXXXQQQKKKKKKKKKKKKKQQQQQZZQK.....",
    ".....KQQXXQZZZZZZZZZZZZZZZZZZZZQZZZQK....",
    "....KQQXXXQZZZZZZZZZZZZZZZZZZZZQQZZQK....",
    "....KQQXXQQZZZZZZZZZZZZZZZZZZZZQQZZZQK...",
    "...KQQXXXQQKKKKKKKKKKKKKKKKKKKQQQQZZQK...",
    "...KQQXXQQQK.................KQQQQZZZQK..",
    "..KQQXXXQQK...................KQQQQZZQK..",
    "..KQQXXQQQK...................KQQQQZZZQK.",
    ".KQQQQQQQK.....................KQQQQZZQK.",
    ".KQQQQQQQK.....................KQQQQZZQQK",
    "KQQQQQQQK.......................KQQQQQQQK",
    ".KKKKKKK.........................KKKKKKK."
  ] };

  const rim = { x: 6, y: 3, rows: [
    ".................HHHHHHH.................",
    ".............HHHHGGGGGGGHHHH.............",
    "...........HHHGGGGGGGGGGGGGHHH...........",
    ".........HHGGGGGGIIIIIIIGGGGGGHH.........",
    "........HHGGGGIII.......IIIGGGGHH........",
    ".......HGGGGII.............IIGGGGH.......",
    "......HGGGII.................IIGGGH......",
    ".....HGGGII...................IIGGGH.....",
    "....HGGGI.......................IGGGH....",
    "...HHGGI.........................IGGHH...",
    "...HGGII.........................IIGGH...",
    "..HGGGI...........................IGGGH..",
    "..HGGI.............................IGGH..",
    ".HHGGI.............................IGGHH.",
    ".HGGI...............................IGGH.",
    ".HGGI...............................IGGH.",
    ".HGGI...............................IGGH.",
    "HGGI.................................IGGH",
    "HGGI.................................IGGH",
    "HGGI.................................IGGH",
    "HGGI.................................IGGH",
    "HGGI.................................IGGH",
    "HGGI.................................IGGH",
    "HGGI.................................IGGH",
    ".HGGI...............................IGGH.",
    ".HGGI...............................IGGH.",
    ".HGGI...............................IGGH.",
    ".HHGGI.............................IGGHH.",
    "..HGGI.............................IGGH..",
    "..HGGGI...........................IGGGH..",
    "...HGGII.........................IIGGH...",
    "...HHGGI.........................IGGHH...",
    "....HGGGI.......................IGGGH....",
    ".....HGGGII...................IIGGGH.....",
    "......HGGGII.................IIGGGH......",
    ".......HGGGGII.............IIGGGGH.......",
    "........HHGGGGIII.......IIIGGGGHH........",
    ".........HHGGGGGGIIIIIIIGGGGGGHH.........",
    "...........HHHGGGGGGGGGGGGGHHH...........",
    ".............HHHHGGGGGGGHHHH.............",
    ".................HHHHHHH................."
  ] };

  const axle = { x: 19, y: 16, rows: [
    ".....KKKKK.....",
    "...KKOOOOOK....",
    "..KGYYYGGGOK...",
    ".KGYYYYYGGGOK..",
    ".KYYYYRRRGGOOK.",
    "KGGYYRRRRRGGOK.",
    "KGGGMRRRRRMGOHK",
    "KGGGMRRRRRMGOHK",
    "KHGGMMRRRMMOOHK",
    ".KGGGMMMMMGOHK.",
    ".KHGGGMMMGOHHK.",
    "..KHHOOOOOHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };

  const apple = { x: -6, y: -4, rows: [
    "......K......",
    ".....KHK.....",
    "....KHHHK....",
    "...KMMHMMK...",
    "..KMMMMMMMK..",
    ".KMMnnMnCMMK.",
    "KMMCnnMnCCMMK",
    "KMMCCCMCCCMMK",
    "KMMMCCMCCMMMK",
    "KMRMMMMMMMRMK",
    "KMPPPPPPRRMMK",
    ".KMMRRRRRMMK.",
    "..KMMMMMMMK..",
    "...KMMMMMK...",
    "....KKKKK...."
  ] };

  const pear = { x: -6, y: -4, rows: [
    "......K......",
    ".....KHK.....",
    "....KHHHK....",
    "...KVVHVVK...",
    "..KVVVVVVVK..",
    ".KVVnnVnCVVK.",
    "KVVCnnVnCCVVK",
    "KVVCCCVCCCVVK",
    "KVVVCCVCCVVVK",
    "KVUVVVVVVVUVK",
    "KVLLLLLLUUVVK",
    ".KVVUUUUUVVK.",
    "..KVVVVVVVK..",
    "...KVVVVVK...",
    "....KKKKK...."
  ] };

  const sky = { x: -6, y: -4, rows: [
    "......K......",
    ".....KHK.....",
    "....KHHHK....",
    "...KaaHaaK...",
    "..KaaaaaaaK..",
    ".KaannanCaaK.",
    "KaaCnnanCCaaK",
    "KaaCCCaCCCaaK",
    "KaaaCCaCCaaaK",
    "KacaaaaaaacaK",
    "KaddddddccaaK",
    ".KaacccccaaK.",
    "..KaaaaaaaK..",
    "...KaaaaaK...",
    "....KKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 5, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 96;
    paint(legs);
    paint(rim);
    const colors = [apple, pear, sky];
    for (let k = 0; k < 6; k++) {
      const a = t * Math.PI / 48 + k * Math.PI / 3;
      for (let r = 5; r < 20; r++) {
        const x = 26 + Math.round(r * Math.cos(a));
        const y = 23 + Math.round(r * Math.sin(a));
        span(x, y, 2, "O");
        dot(x, y, "Y");
      }
    }
    for (let k = 0; k < 6; k++) {
      const a = t * Math.PI / 48 + k * Math.PI / 3;
      paint(colors[k % 3], 26 + Math.round(19 * Math.cos(a)), 25 + Math.round(19 * Math.sin(a)));
    }
    paint(axle);
    return canvas;
  };
})();
return ferriswheel_16bit;
},
function(){
const coconuttree_16bit = (() => {
  // 南の島のヤシ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const trunk = { x: 4, y: 11, rows: [
    "......................K....",
    ".....................KHK...",
    "....................KHHHK..",
    "..................KKHHHHK..",
    ".................KHHHHHHHK.",
    "................KHHHHHHHHK.",
    "...............KHHHJJJJHHHK",
    "..............KHHHJJJJHHHK.",
    ".............KHHHHOOJJHHK..",
    ".............KHHHOOOJHHK...",
    "............KHHHHHHJHHHK...",
    "............KHHJHHHHHHK....",
    "...........KHHHOOOHHHHK....",
    "..........KHHHOOOJHHHHK....",
    "..........KHHOOOJJHKKK.....",
    ".........KHHHOOJJHHK.......",
    ".........KHHHHHJJHK........",
    "........KHHJHHHHHHK........",
    "........KHHJTTHHHHK........",
    "........KHHTTTJJHHK........",
    ".......KHHHTTJJJHK.........",
    ".......KHHJTTJJJHK.........",
    ".......KHHHHTJJHHK.........",
    ".......KHHHHHHJHHK.........",
    ".......KHHTHHHHHK..........",
    "......KHHHTTJHHHK..........",
    "......KHHHTTJJHHK..........",
    "......KHHTTTJJHHK..........",
    "......KHHTTJJJHHK..........",
    "......KHHHHJJJHHK..........",
    ".....KHHHHHHHHHHK..........",
    ".....KHHHJHHHHHHK..........",
    ".....KHHJJJJJHHHK..........",
    ".....KHHJJJJJJHHK..........",
    "....KHHJJJJJJJJHK..........",
    "....KHHJJJJJJJJHK..........",
    "...KHHJJJJJJJJJHHK.........",
    "...KHHJJJJHJJJJHHK.........",
    "..KHHJJJHHHHJJJHHHK........",
    "..KHHJJHHHHHHHJHHHHK.......",
    ".KHHJHHHHHHHHHHHHHHK.......",
    ".KHHHHHHHKKKKKKHHHHHK......",
    "KHHHKKKKK......KKKKK.......",
    ".KKK......................."
  ] };

  const palm = { x: -1, y: -1, rows: [
    ".....................................KKK.................",
    "...................................KKVVVKK...............",
    ".............KKKK...............KKKVVNNVVVKKK............",
    ".........KKKKVVVVKK...........KKVVVNNNNNNNVVVKK..........",
    "........KVVVVVVVVVVKK........KVVVNNNNNNNNNNNVVVK.........",
    ".......KVVVNNNNVVVVVVKK......KVNNNUUNNNNNVVVVKK..........",
    ".....KKVVNNUUUNNNNNNVVVK....KVNNNUUUNVVVVVKKK............",
    "....KVVVNNNUUUUUUNNNNVVVK...KVNNNUUVVVVVVK...............",
    "...KVVNNNNVVNUUUUUUUUNVVVK.KVNNNUUUVVVVVK................",
    "..KVVNNVVVVVVVNNUUUUUUUVVK.KVNNUUUVVVVVVK................",
    ".KVVVVVVVVKKKVVVNNNNUUUNVVKVNNNUUVKKVVVKKKK..............",
    "..KKVVVVKK...KKKVVNNNNNNNVKNNNUUUVKKKKVVVVVKKKK..........",
    "....KKKK...KKKKKVVVVNNNNNNVNNUUUVKVVVVVVVVVVVVVKKK.......",
    ".........KKVVVVVVVVVVVNNNNNNNUUVVVVVVVVVVVNNNNVVVVK......",
    "........KVVVVNNNNNNNNNNNNNNNUUUVVVNNNNNLLLLLLLNVVVVK.....",
    ".......KVVVNNUUUUUUUUUUUUUUNUUNNNLLLLLLLLLLLLLNNVVVK.....",
    ".....KKVVNNLLUUUUUUUUUUUUUUNNNNNNLLLLLLLNNNNNNNNNNVVK....",
    "....KVVVNNLLLLNNNVVVVVVVNNNNNNNNNNNNNNVVVVNNNNNNNNNVVK...",
    "...KVVVVNLLLNVVVVVVVVVVNNNNNNNNNNVVVVVVVVVVVVVNNNNNNVK...",
    "...KVVVLLLLVVVVVVVVVVVNNNNNNNNUUNVVKVVVVVVVVVVVVVVNNNVK..",
    "..KVVVLLLLVVVVVVVKKVNNNNNNNNVNUUUUVVKKKKKVVVVVVVKVVVVVVK.",
    "..KVVNLLVVVVVVVKKVVNNNNNNNKVVVNUUUUNVVKK.KKVVVVVKKKVVVVK.",
    "..KVVNNVKVVVVVKVVVNNNNNNNKKVVVNNNUUUNNVVK..KVVVVVK.KKKVVK",
    ".KVVNVVKKVVVVKKVVNVVNNNNVKKVVVVNNNUUUUNVVK..KKVVVK....KK.",
    ".KVVVVK.KVVKK.KVNVVNNNVVK.KVVVVVNNNUUUUVVK....KKVK.......",
    ".KVVKK..KVK...KVVVVNNVVK...KVVVVVNNNNUUNVK......K........",
    "KVVK.....K....KVVVNKVVK.....KVVVVVVNNNNNVK...............",
    "KVK...........KVVVKKVVK......KVVVVVVNNNNVK...............",
    ".K...........KVVVVKKVK........KVVVVVVVNNNVK..............",
    ".............KVVVK..K..........KVVVVVVVVNVK..............",
    ".............KVVK...............KVVVKVVVVVK..............",
    ".............KVVK................KVVKKVVVVK..............",
    ".............KVK..................KVK.KKVVK..............",
    "..............K....................K....KVK..............",
    ".........................................K..............."
  ] };

  const fruit = { x: 17, y: 13, rows: [
    "..............KKK.....",
    ".....KKK...KKKJJJKK...",
    "..KKKJJJKKKOOOOOOOJK..",
    ".KOOOOOOOJKOOOOOOOJJK.",
    ".KOOOOOOOJOOOOOOOOOJK.",
    "KOOOOOOOOOOOOOOOOOOJHK",
    "KOOOOOOOOOOOOOOOOOOJHK",
    "KOOOOOOOOOHOOOOOOOJJHK",
    "KHOOOOOOOJJOOOOOOOJHK.",
    ".KOOOOOOOJHHHHJJJHHHK.",
    ".KHHHJJJHHHKHHHHHHHK..",
    "..KHHHHHHHK.KKHHHKK...",
    "...KKHHHKK....KKK.....",
    ".....KKK.............."
  ] };

  const nut = { x: 23, y: 18, rows: [
    ".....KKK.....",
    "..KKKJJJKK...",
    ".KOOOOOOOJK..",
    ".KOTTTHHOJJK.",
    "KOOTTTHHOHJK.",
    "KOOTTTTTHHHHK",
    "KOOOOOOOOHJHK",
    "KHOOOOOOOJJHK",
    ".KOOOOOOOJHK.",
    ".KHHHJJJHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(trunk);
    const wind = Math.sin(t * Math.PI / 16);
    bend(palm, (_, y) => (18 - y) * wind / 6);
    paint(fruit);
    if (t < 56) {
      const k = Math.max(0, t - 18);
      const y = k < 11 ? Math.round(0.24 * k * k) : 25 - Math.max(0, Math.round((k - 11) * (21 - k) / 4));
      const x = Math.min(16, Math.round(k * 0.7));
      tilt(nut, 29, 24, x * 0.25, x, y);
    }
    return canvas;
  };
})();
return coconuttree_16bit;
},
function(){
const explosive_16bit = (() => {
  // 導火線の爆弾　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    H: "#733828", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", o: "#ff6b22"
  };

  const bomb = { x: 0, y: 4, rows: [
    "...........................KKKK................",
    "..........................KKKKKKK..............",
    ".........................KKKHHKKKKKKKK.........",
    ".........................KKHHHHHKKKKKKKK.......",
    "........................KKKHGGGHHHHHHKKKK......",
    "........................KKHOGGGGHHHHHHHKKK.....",
    ".......................KKKOYYGGHHHHHHHHHKKK....",
    "..................KKKKKKKHOYYYYHHHHHHHHHKKKK...",
    "...............KKKKKKKKKHOOOYYYHHHHHHHHHHHKK...",
    "............KKKKKKKDDDDDOOOOOOYYHHHHHHHGGKKK...",
    "..........KKKKKKBBBBDDDHHOOOOOOOYYHHHGGGGKK....",
    ".........KKKKBBBDDDDDDDDHHHOOOOOOOOOOGGGGKK....",
    ".......KKKKBBBDDDDDDDDDDDDHHHOOOOOOOOOOHKKK....",
    "......KKKKBBDDDBBBBBDDDDDDDDHHHOOOOOOOHKKK.....",
    ".....KKKBBBDBBBBBBBBBBBDDDDDDDHHHOOOOOHKK......",
    ".....KKBBBBBBBBBBBBBBBBBBDDDDDDDHHHOOHDKKK.....",
    "....KKKBBBBBBBBBBBBBBBBBBBDDDDDDDDHHHHDDKKK....",
    "...KKKBBBBBBCCCCCBDDDDDBBBBDDDDDDDDDHDDDDKK....",
    "...KKBBBBBBBCCCCCDDDDDDDDDBBDDDDDDDDDDDDDKKK...",
    "..KKKBBBBBSSSDDDDDDDDDDDDDDDBDDDDDDDDDDDDDKKK..",
    "..KKBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "..KKBBBBBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    ".KKKBBBBBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    ".KKKBBBBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    ".KKBBBBBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKKBBBBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKBDDBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDDDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    ".KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "..KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDDKKKK..",
    "..KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBDDKKKK..",
    "...KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBDDKKKK...",
    "....KKKKDDDDDDDDDDDDDDDDDDDDDDDBBBBBDDDKKKK....",
    "....KKKKKDDDDDDDDDDDDDDDDDDDDBBBBBDDDDKKKKK....",
    ".....KKKKKDDDDDDDDDDDDDDDDDBBBBBDDDDDKKKKK.....",
    "......KKKKKKDDDDDDDDDDDDDDBBBBDDDDDKKKKKK......",
    ".......KKKKKKKDDDDDDDDDDDDBBDDDDDKKKKKKK.......",
    "........KKKKKKKKDDDDDDDDDDDDDDDKKKKKKKK........",
    "..........KKKKKKKKKDDDDDDDDDKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".............KKKKKKKKKKKKKKKKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKK..................."
  ] };

  const fuse = { x: 33, y: 1, rows: [
    "..........KKKKKKK......",
    "......KKKKIIITTHHKK....",
    ".....KIIIIIIITTTTHHKK..",
    "....KTIIIIIHHHTTTTTHHK.",
    "....KTTHHHHHHHHHTTTTHHK",
    "...KTTTHHHHHHKHHHHTTHHK",
    "..KTTTHHHKKKK.KKHHHHHHK",
    ".KTTTHHHHK......KKHHHHK",
    ".KTTHHHHK.........KKKK.",
    "KTTTHHHK...............",
    "KTTHHHK................",
    "KHHHHHK................",
    "KHHHHK.................",
    ".KKKK.................."
  ] };

  const spark = { x: -7, y: -7, rows: [
    ".......M........",
    "......MoM.......",
    "......MooM......",
    ".MM..MoGoM..MMM.",
    "MooMMMoGooMMoooM",
    ".MoGGoGWGooGGoM.",
    "..MoGGWWWGGGoM..",
    "..MooWWWWWGoM...",
    "...MGGWWWGoM....",
    "...MGGGWGGoM....",
    "..MGGooGGGGoM...",
    "..MoooMMoGGoM...",
    ".MooMM..MMoooM..",
    "..MM......MMoM..",
    "............M..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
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
    const burn = Math.min(17, Math.floor(t * 0.45));
    const x = 52 - burn;
    const y = x < 40 ? 44 - x : x < 47 ? 3 : 3 + Math.round((x - 47) / 2);
    const flash = t > 20 && t % (t > 36 ? 4 : 8) < 2;
    bomb.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        dot(bomb.x + i, bomb.y + j, flash && c === "D" ? "M" : flash && c === "B" ? "R" : c);
      }
    });
    fuse.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (fuse.x + i <= x) dot(fuse.x + i, fuse.y + j, row[i]);
    });
    tilt(spark, 0, 0, t * 0.41, x, y);
    return canvas;
  };
})();
return explosive_16bit;
},
function(){
const heartcards_16bit = (() => {
  // めくる切り札　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", a: "#202e63", b: "#2a56ae"
  };

  const front = { x: 1, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK...",
    "..KKKSWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCSKKK..",
    ".KKKSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASSKKK.",
    "KKKSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASSKKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAWWWWWRWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWRRRWWWWWWWWWWWWWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWRRRRRWWWWWWWWWWWWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWRRRWWWWWWWWWWWWWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWRWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWRRRWWWWWWWWWRRRWWWWWWWWWASBKK",
    "KKBAWWWWWWWRRRRRRRRRWWWRRRRRRRRRWWWWWWASBKK",
    "KKBAWWWWWWRRRRRRRRRRRWRRRRRRRRRRRWWWWWASBKK",
    "KKBAWWWWWRRRRWWWRRRRRRRRRRRRRRRRRRWWWWASBKK",
    "KKBAWWWWMRRRRWWWRRRRRRRRRRRRRRRRRRMWWWASBKK",
    "KKBAWWWWMRRRPPPRRRRRRRRRRRRRRRRRRRMWWWASBKK",
    "KKBAWWWWRRRPPPRRRRRRRRRRRRRRRRRRRRRWWWASBKK",
    "KKBAWWWMRRRPPRRRRRRRRRRRRRRRRRRRRRRMWWASBKK",
    "KKBAWWWMRRRRRRRRRRRRRRRRRRRRRRRRRRRMWWASBKK",
    "KKBAWWWMMRRRRRRRRRRRRRRRRRRRRRRRRRMMWWASBKK",
    "KKBAWWWMMRRRRRRRRRRRRRRRRRRRRRRRRRMMWWASBKK",
    "KKBAWWWWMRRRRRRRRRRRRRRRRRRRRRRRRRMWWWASBKK",
    "KKBAWWWWMMRRRRRRRRRRRRRRRRRRRRRRRMMWWWASBKK",
    "KKBAWWWWWMMRRRRRRRRRRRRRRRRRRRRRMMWWWWASBKK",
    "KKBAWWWWWWMMMRRRRRRRRRRRRRRRRRMMMWWWWWASBKK",
    "KKBAWWWWWWWMMMRRRRRRRRRRRRRRRMMMWWWWWWASBKK",
    "KKBAWWWWWWWWMMMRRRRRRRRRRRRRMMMWWWWWWWASBKK",
    "KKBAWWWWWWWWWMMRRRRRRRRRRRRRMMWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWMMRRRRRRRRRRRMMWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWMMMRRRRRRRRRMMMWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWMMMRRRRRRRMMMWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWMMMRRRRRMMMWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWMMRRRRRMMWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWMMRRRMMWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWMMRMMWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWMMMMMWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWWMMMWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWWWMWWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWRWWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWRRRWWWASBKK",
    "KKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWRRRRRWWASBKK",
    "KKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWRRRWWWASBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWRWWWAASBKK",
    "KKBAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAASBKK",
    "KKBSAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAASSBKK",
    "KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK",
    ".KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK.",
    "..KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const reverse = { x: 1, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK...",
    "..KKKOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOKKK..",
    ".KKKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKKK.",
    "KKKOGGGaaaaaaaaaaaaaaaaaaaaaaaaaaaaaGGOOKKK",
    "KKHGGGaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaGGOHKK",
    "KKHGGaaaabbbbbbbbbbbbbbbbbbbbbbbbbaaaaGOHKK",
    "KKHGGaaabbYbbbbbbbbbbbbbbbbbbbbbbbbaaaGOHKK",
    "KKHGGaabbYYYbbbbbbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabYYYYYbbbbbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbYYYbbbbbbbGGGGGbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbbYbbbbbGGGbbbbbbbbbbIIIbbbbaaGOHKK",
    "KKHGGaabbbbbbbbGGbbbbbbbbbbbbIIIbbbbaaGOHKK",
    "KKHGGaabbbbbbGGbbbbbbbbbbbbbbIIIbbbbaaGOHKK",
    "KKHGGaabbbbbGGbbbbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbbbbGbbbYYbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbbbGbbbYYbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbbGGbbYYYbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbbGbbYYYYbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbGGbYYYYbbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbGbbYYYYbbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbGbbYYYYbbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabbGbYYYYYbbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabGbbYYYYYbbbbbbbbbbbbbbbbbbbbaaGOHKK",
    "KKHGGaabGbbYYYYYYbbbbbbbbbbbbbbbbbGbaaGOHKK",
    "KKHGGaabGbbYYYYYYbbbbbbbbbbbbbbbbbGbaaGOHKK",
    "KKHGGaabGbbYYYYYYbbbbbbbbbbbbbbbbbGbaaGOHKK",
    "KKHGGaabGbbGYYYYYYbbbbbbbbbbbbbbbbGbaaGOHKK",
    "KKHGGaabGbbbYYYYYYYbbbbbbbbbbbbbbbGbaaGOHKK",
    "KKHGGaabGbbbYYYYYYYYbbbbbbbbbbbbbbGbaaGOHKK",
    "KKHGGaabbGbbGYYYYYYYYbbbbbbbbbGbbGbbaaGOHKK",
    "KKHGGaabbGbbbGYYYYYYYYYYbbbGGGbbbGbbaaGOHKK",
    "KKHGGaabbGbbbGGYYYYYYYYYYYGGGGbbbGbbaaGOHKK",
    "KKHGGaabbGGbbbGGYYYYYYYYYGGGGbbbGGbbaaGOHKK",
    "KKHGGaabbbGbbbbGGGGYYYGGGGGGbbbbGbbbaaGOHKK",
    "KKHGGaabbbGGbbbbbGGGGGGGGGbbbbbGGbbbaaGOHKK",
    "KKHGGaabbbbGbbbbbbbGGGGGbbbbbbbGbbbbaaGOHKK",
    "KKHGGaabbbbbGbbbbbbbbbbbbbbbbbGbbbbbaaGOHKK",
    "KKHGGaabbbbbGGbbbbbbbbbbbbbbbGGbbbbbaaGOHKK",
    "KKHGGaabbbbbbGGbbbbbbbbbbbbbGGbbbbbbaaGOHKK",
    "KKHGGaabbbbbbbbGGbbbbbbbbbGGbbbbbbbbaaGOHKK",
    "KKHGGaabbbbbbbbbGGGbbbbbGGGbbbbbbbbbaaGOHKK",
    "KKHGGaabbbbbbbbbbbbGGGGGbbbbbbbbYbbbaaGOHKK",
    "KKHGGaabbbbbbbbbbbbbbbbbbbbbbbbYYYbbaaGOHKK",
    "KKHGGaabbbbbbbbbbbbbbbbbbbbbbbYYYYYbaaGOHKK",
    "KKHGGaabbbbbbbbbbbbbbbbbbbbbbbbYYYbbaaGOHKK",
    "KKHGGaaabbbbbbbbbbbbbbbbbbbbbbbbYbbaaaGOHKK",
    "KKHGGaaaabbbbbbbbbbbbbbbbbbbbbbbbbaaaaGOHKK",
    "KKHOGGaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaGOOHKK",
    "KKKHOGGaaaaaaaaaaaaaaaaaaaaaaaaaaaaaGOOHKKK",
    ".KKKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKKK.",
    "..KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK..",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const angle = Math.PI * Math.min(1, Math.max(0, Math.min(t - 4, 44 - t) / 12));
    const face = Math.cos(angle) < 0 ? front : reverse;
    const width = Math.max(4, Math.round(face.rows[0].length * Math.abs(Math.cos(angle))));
    face.rows.forEach((row, j) => {
      for (let i = 0; i < width; i++) {
        const c = row[Math.round(i * (row.length - 1) / (width - 1))];
        dot(22 + i - Math.floor(width / 2), face.y + j, c);
      }
    });
    if (t >= 17 && t < 26) shine(13, 15, 4 - Math.abs(21 - t));
    return canvas;
  };
})();
return heartcards_16bit;
},
function(){
const filter_16bit = (() => {
  // 絞り込み　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const filter = { x: -2, y: 11, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK.",
    "KKKbnnnnnnnnnnnnnnnnnnddddddddddddddddddddddddddddddbKKK",
    "KKaccnnnnnnnnnnnnnnnnnnnnnccccccccccccccccccccccccccbaKK",
    "KKaccnnnnnnnnnnnnnnnnnnnnnccccccccccccccccccccccccccbaKK",
    "KKacccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabcccccccccccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKaaccccWWWddddddddccccccccccccccccbbbbbaaKKKKKK..",
    "...KKKKKaaacccdWWWdddddddccccccccccccccccbbbbaaaKKKKK...",
    "......KKKaaacccdWWWddddddcccccccccccccccbbbbaaaKKK......",
    ".......KKKaaacccdWWWdddddccccccccccccccbbbbaaaKKK.......",
    "........KKKaaacccdWWdddddcccccccccccccbbbbaaaKKK........",
    ".........KKKaaacccWWWddddccccccccccccbbbbbaaKKK.........",
    "..........KKKaabbccWWWddddccccccccccbbbbbaaKKK..........",
    "...........KKKaabbccWWWdddcccccccccbbbbbaaKKK...........",
    "............KKKaabbccWWdddccccccccbbbbbaaKKK............",
    ".............KKKaabbccddddcccccccbbbbbaaKKK.............",
    "..............KKKaabbcddddccccccbbbbbaaKKK..............",
    "...............KKaaabbcdddccccccbbbbaaaKK...............",
    "...............KKKaaabbcdddccccbbbbaaaKKK...............",
    "................KKKaaabbcddcccbbbbaaaKKK................",
    ".................KKKaaabccdccbbbbaaaKKK.................",
    "..................KKKaaaccccbbbbaaaKKK..................",
    "...................KKKaaccccbbbbaaKKK...................",
    "....................KKaaccccbbbbaaKK....................",
    "....................KKaaccccbbbbaaKK....................",
    "....................KKaaccccbbbbaaKK....................",
    "....................KKaaccccbbbbaaKK....................",
    "....................KKaaccccbbaaaaKK....................",
    "....................KKaabbbbaaaaKKKK....................",
    "....................KKaabbaaaKKKKKK.....................",
    "....................KKaaaaaKKKKKK.......................",
    "....................KKaaKKKKKK..........................",
    "....................KKKKKKKK............................",
    ".....................KKKK..............................."
  ] };

  const yellow = { x: 6, y: 0, rows: [
    ".....KKK.....",
    "..KKKOOOKK...",
    ".KGGGGGGGOK..",
    ".KGYYYYYGOOK.",
    "KGGYYYYYGGOK.",
    "KGGYYYYYGGOHK",
    "KGGGGGGGGGOHK",
    "KHGGGGGGGOOHK",
    ".KGGGGGGGOHK.",
    ".KHHHOOOHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const pink = { x: 19, y: -3, rows: [
    ".....KKK.....",
    "..KKKrrrKK...",
    ".KppppppprK..",
    ".KpuuuuuprrK.",
    "KppuuuuupprK.",
    "KppuuuuupprmK",
    "KppppppppprmK",
    "KmppppppprrmK",
    ".KppppppprmK.",
    ".KmmmrrrmmmK.",
    "..KmmmmmmmK..",
    "...KKmmmKK...",
    ".....KKK....."
  ] };

  const green = { x: 33, y: 1, rows: [
    ".....KKK.....",
    "..KKKNNNKK...",
    ".KUUUUUUUNK..",
    ".KULLLLLUNNK.",
    "KUULLLLLUUNK.",
    "KUULLLLLUUNVK",
    "KUUUUUUUUUNVK",
    "KVUUUUUUUNNVK",
    ".KUUUUUUUNVK.",
    ".KVVVNNNVVVK.",
    "..KVVVVVVVK..",
    "...KKVVVKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const pace = t;
    for (const [i, item] of [yellow, pink, green].entries()) {
      const k = Math.max(0, pace - i * 3 - 3);
      if (t < 26 && k <= 11) paint(item, 0, Math.round(k * k / 7));
    }
    paint(filter);
    if (t >= 20 && t < 36) {
      const h = Math.floor((t - 20) * (t - 20) / 19);
      const rows = green.rows;
      rows.forEach((row, j) => {
        if (j + h < 9) return;
        for (let x = 0; x < row.length; x++) dot(20 + x, 35 + j + h, row[x]);
      });
    }
    return canvas;
  };
})();
return filter_16bit;
}
]);
