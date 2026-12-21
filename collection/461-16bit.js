window.pixelBatch("461-16bit",[
function(){
const archaeologist_16bit = (() => {
  // 古代遺跡の研究家　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", s: "#f39964", t: "#ffdab3"
  };

  const scholar = { x: -1, y: 2, rows: [
    "...............KKKKKKK..................",
    "............KKKJJJJJJJKKK...............",
    "..........KKOOOOOOOOOOOJJK..............",
    ".........KOOOOOOOOOOOOOOOJKK............",
    "........KOOOOOOOOOOOOOOOOOJJK...........",
    ".......KOOOOOOOOOOOOOOOOOOOJJK..........",
    "......KOOOOOOOOOOOOOOOOOOOOOJHK.........",
    "......KOOOOOOOOOOOOOsssssOOOJJK.........",
    ".....KOOOOOOOOOOssssstttttsssJJK........",
    ".....KOOOOOOOOOsssttJJJJJJJJJJJK........",
    "....KJOOOJJJJJJJJJJJJJJJJJJJJttsK.......",
    "....KOOOJJJJJJJJJJJJJJJJJJJtttttsK......",
    "....KOOOJJJJJJJJJJJJJJJJJJtttttttsK.....",
    "...KHOOJJJJJJJJJJJDDDJJJtttttttDDDKK....",
    "...KHJJJJJJJJJJJDWWWCDDttttttDWWWCDDK...",
    "...KHJJJJJJJJJJDWWWWWCCDttttDWWWWWCCDK..",
    "...KHJJJJJJJJJDWWWWWKKCCDttDWWWWWKKCCDK.",
    "...KJJJJJJJJJJWWWWWKWWKCDttWWWWWKWWKCDK.",
    "..KJJJJtJJJJDDWWWWWKWWKCCDDWWWWWKWWKCCDK",
    ".KJJJJHttJJJDDWWWWWKKKKCCDDWWWWWKKKKCCDK",
    ".KJJJJHtttJJJDCWWWWKHHKCCDDCWWWWKHHKCCDK",
    "KJJJJJHHttttJHDCWWWWKKCCDttDCWWWWKKCCDK.",
    "KJJJJJJHHtttHHDCCWWWCCCCDttDCCWWWCCCCDK.",
    "KJJJJJJJHHHHHttDCCCCCCCDttttDCCCCCCCDK..",
    ".KJJJJJJJHHHssttDDCCCDDttttttDDCCCDDK...",
    ".KJJJJJJJJJJssstPPPPDttttHHHHttDDDKK....",
    "..KJJJJJJJJJJsssPPPPtttttttttttsKK......",
    "...KJJJJJJJHHHHssstttttttttttsHHK.......",
    "....KSJJJWWWHHHHssssstttttsssHHHSK......",
    "...KSWWWWWWWHHHJHHHHsssssWWHHJHHSSK.....",
    "..KSWWWWWWWWHHHJJJHHHWWWHHHHJJHHWSSK....",
    "..KSWWWWWWWWHHJJJJHHHHHHHHHHJJHHWSSK....",
    "..KSWWWWWWWHHHJJJJJJJJJJJJJJJJHHWSSK....",
    "..KSWWWWWWWHHHJJJJJJJJJJJJJJJJHHWSSK....",
    "..KSSWWWWWWHHHJJJJJJJJJJJJJJJJHHSSSK....",
    "..KSSSWWWWWHHJJJJTTTTTTTTTJJJJHSSSSK....",
    "...KSSSWWWWHHJJJJTOOOOOOOOJJJHHSSSK.....",
    "....KSSSWWHHHJJJJTOOOOOOOOJJJHHSSK......",
    ".....KSSSSHHHJJJJTTTTTTTTTJJJHHSK.......",
    "......KSSSHHJJJJJTTTTTTTTTJJJHHK........",
    "......KJTTHHJJJJJTTTTTTTTTJJJHHJK.......",
    ".....KHTTHHHJJJJJJJJJJJJJJJJJHHJHK......",
    ".....KHTTHHHHHHHHHHHHHHHHHHHHHHJHK......",
    ".....KHTTHHHHHHHHHHHHHHHHHHHHHHJHK......",
    ".....KHTTTTTTTTJHKKKHOOOOOOOOOOJHK......",
    ".....KHTTTTTTTTJHK.KHOOOOOOOOOOJHK......",
    ".....KHTTTTTTTTJHK.KHOOOOOOOOOOJHK......",
    ".....KHJTTTTTTJJHK.KHJOOOOOOOOJJHK......",
    "......KHJJJJJJJHK...KHJJJJJJJJJHK.......",
    ".......KHHHHHHHK.....KHHHHHHHHHK........",
    "........KKKKKKK.......KKKKKKKKK........."
  ] };

  const helmet = { x: -1, y: -1, rows: [
    ".................KKKK...................",
    "................KOOOOKK.................",
    "............KKKKOGGGOOJKKKK.............",
    "..........KKTTTHOGGGOOHJJJJKK...........",
    "........KKTTIIIIHOOOOHTTTJJJJK..........",
    ".......KTTIIIIIJJHHHHTTOOTTJJJK.........",
    "......KTTIIIIIIJJIIIIITOOTTTJJJK........",
    ".....KTTIIIIIIJJJIIIIIIOOOTTTJJJK.......",
    "....KTTTIIIIIIJJIIIIIIITOOTTTTJJJK......",
    "....KTTTIIIIIJJJIIIIIIITOOOTTTJJJJK.....",
    "....KTTTTIIIIJJIIIIIIITTGGGTTTJJJJK.....",
    "....KHHHHHHHHHHHHHHHHHHYYYGGHHHHHHK.....",
    "...KHHHHHHHHHHHHHHHHHHHYYYGGHHHHHHHKK...",
    "..KJJJJJJJJJJJJJJJJJJJHYYYGGHJJJJJJJJK..",
    ".KJFFFFFFFFFFFFFIIIIIIHHGGGHHIIIIIIIIJK.",
    "KHJTTTTTTTTTTTTTTTTTTTTHHHHHTTTTTTTTJJHK",
    ".KHJJJJJJJJJJJJJJJJJJJJJHHHJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const urn = { x: 27, y: 21, rows: [
    ".............KKKKK...........",
    ".........KKKKTTTTTKKKK.......",
    "........KTTTTjjjjjTTTTK......",
    ".......KTTjjjjjjjjjjjTTK.....",
    "......KTTjjjjjjjjjjjjjTTK....",
    "......KHTTjjjjjjjjjjjTTHK....",
    ".......KHTTTTjjjjjTTTTHK.....",
    "........KHHHHTTTTTHHHHK......",
    "........KHTTTHHHHHTTJHK......",
    "........KHTTTTTTTTTTJHK......",
    ".......KOHTTTTTTTTTTJHJK.....",
    "......KOOHJTTTTTTTTJJHJJK....",
    ".....KOOOOHJJJJJJJJJHOOJJK...",
    ".....KOOOOOHHHHHHHHHOOOJJK...",
    "....KOOOOOOOOOOOOOOOOOOOJJK..",
    "....KOOOOOOOOOOOOOOOOOOOJJK..",
    "...KHOOOOOOOOOOOOOOOOOOOJJHK.",
    "...KHOHHHHHHHHHHHHHHHHHHHJHK.",
    "..KKHsssHHHHHHHHHHHHHHHHHJHK.",
    ".KtttttttsHHHHHHHHHHHHtttJHK.",
    ".KtttttttssHHHHHHHHHHtttttHK.",
    "KtttttttttsOOOOOOOOOtttttttK.",
    "KtttttttttsHOOOOOOOHtttttttHK",
    "KtttttttttsHOOOOOOOHtttttttHK",
    "KHtttttttssHJJJJJJJHHtttttHHK",
    ".KtttttttsHJJJJJJJJJHHtttHHK.",
    ".KHHHsssHHHHHJJJJJHHHHHHHHK..",
    "..KHHHHHHHHHHHHHHHHHHJHHHK...",
    "...KKHHHKHJJJHHHHHJJJHKKK....",
    ".....KKK.KHHHHHHHHHHHK.......",
    "..........KKKKKKKKKKK........"
  ] };

  const pattern = { x: 33, y: 35, rows: [
    ".........Y.........",
    "........YYY........",
    "GGGGGGGYYHYYGGGGGGG",
    "GGGGGGYYHHHYYGGGGGG",
    ".....YYHHGHHYY.....",
    "......YYHHHYY......",
    "GGGGGGGYYHYYGGGGGGG",
    "GGGGGGGYYYYYGGGGGGG",
    "........YYY........",
    ".........Y........."
  ] };

  const brush = { x: 2, y: 29, rows: [
    ".....KKK......................................",
    "..KKKAAAKK....................................",
    ".KCCCCCCCAK...................................",
    ".KCWWWWWCAAKKKK...............................",
    "KCCWWWWWCCAKsssKK.............................",
    "KCCWWWWWCtttttttsK......................KKK...",
    "KCCCCCCCCtttttttssK.................KKKKOOOK..",
    "KSCCCCCCtttttttttsKKKK......KKKKKKKKOOOOIIOK..",
    ".KCCCCCCtttttttttsHTHHKKKKKKDBBBDOOOIIIIIOK...",
    ".KSSSAAAtttttttttsHTTTTTTTTDCCCCCOIIIIIIIOK...",
    "..KSSSSSHtttttttssHTTTTTTTTDAAAABOIIIIIIOOOK..",
    "...KKSSSKtttttttsHHHHHHHHHHDAAAABOIIIIIIIIOOK.",
    ".....KKKKHHHsssHHHKHHHHHHHHDBAABBOIIIIIIIIIOOK",
    ".........KHHHHHHHK.KKKKKKKKDDBBBDOOOOOOOOOOOK.",
    "..........KKHHHKK..........KDDDDDOOOOOOOOOOOK.",
    "............KKK.............KKKKKKKKKKOOOOOK..",
    "......................................KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const k = (t + 20) % 60;
    paint(scholar);
    paint(helmet, 0, -1);
    paint(urn);
    const u = Math.max(0, Math.min(1, (k - 4) / 26, (60 - k) / 9));
    pattern.rows.forEach((row, j) => {
      for (let i = 0; i < row.length * u; i++) dot(pattern.x + i, pattern.y + j, row[i]);
    });
    const sweep = k < 36 ? Math.sin(k * Math.PI / 6) : 0;
    tilt(brush, 14, 37, .19 * sweep + .19 * u, Math.round(2 * sweep - 5 * u), 0);
    if (k > 29 && k < 42) shine(42, 39, 2, "Y");
    return canvas;
  };
})();
return archaeologist_16bit;
},
function(){
const bellfairy_16bit = (() => {
  // 鈴の妖精　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    c: "#258ee8", d: "#64ceff", m: "#981859", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc"
  };

  const bell = { x: 7, y: -1, rows: [
    ".......KKK...............KKK.........",
    ".....KKKKKKK............KKKKKK.......",
    "...KKKKKaKKKK..........KKKaKKKKK.....",
    "..KKKKaaaaaKKK.KKKKK..KKKaaaaKKKK....",
    ".KKKaaaacaaaKKKKKKKKKKKKaaaacaaKK....",
    ".KKaaaccccaaaKKKOOOKKKKaaacddaaKK....",
    ".KKaccccccccaGGGGGGGOaaaaddddaaKK....",
    ".KKaccdddccccGYYYYYGOOadddddccaKK....",
    ".KKaccddddddGGYYYYYGGOddddccccaKK....",
    ".KKaccccddddGGYYYYYGGOHdccccccaKKK...",
    ".KKaaccccccdGGGGGGGGGOHcccccccaaKK...",
    ".KKaacccccccHGGGGGGGOOHcccccccaaKK...",
    ".KKaaccccccccGGGGGGGOHcccccccccaKK...",
    ".KKaaccccccccHHHOOOHHHcccccccccaKK...",
    ".KKaacccccccaaHHHHHHHccccccccccaKK...",
    ".KKKaaaaaaaaaappHHHpaaacccccccaaKK...",
    "..KKKaaaaaappppppppppaaaacccaaKKKK...",
    "...KKKKaappuuuuuppppppaaaaaarKKKK....",
    "...KKKppuuuuuuuuuuupppppaapprrKKK....",
    "..KKKppuuuuuuuuuuuuupppppppprrrKKK...",
    "..KKppuuuuuuuuuuuuuuupppppppprrrKKK..",
    ".KKKpuuuuuuuuuKKKuuuuupppppKKKrrmKK..",
    ".KKppuuuuuuuuKKWWKuuuuppppKKWWKrrKKK.",
    ".KKppuuuuuuuuKKWWKuuuuppppKKWWKrrmKK.",
    ".KKpppuuuuuuuKKKKKuuupppppKKKKKrrrKK.",
    ".KKppppuuuuuuKKKKKuuppppppKKKKKrrrKK.",
    "KKKpppppuuuuuKBBBKupppppppKBBBKrrrKKK",
    "KKmppppppRRRRuKKKppMpppMpppKKKRRRRmKK",
    "KKmppppppRRRRpppppppMMMpppppppRRRRmKK",
    "KKmppppppppppppppppppppppppppprrrrmKK",
    "KKmpMrrrrrrrrrrrrrrrrrrrrrrrrrrrMrmKK",
    "KKmMrrrrrrrrrrrrrrrrrrrrrrrrrrrrrMmKK",
    "KKMMMrrrrrrrrrrrrrrrrrrrrrrrrrrrMMMKK",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK",
    ".KKmMMMMMMMMMMMMMMMMMMMMMMMMMMMMMmKK.",
    ".KKmmrrppppppppppppKKKpppprrrrrrmmKK.",
    ".KKKmrrrppppppppppKKKKKpprrrrrrrmKKK.",
    "..KKmmrrrrppppppppKKKKKrrrrrrrrmmKK..",
    "..KKKmmrrrrrpppppKKKKKKKrrrrrrmmKKK..",
    "...KKKmmrrrrrrrrrKKKKKKKrrrrrmmKKK...",
    "....KKKmmrrrrrrrrKKKKKKKrrrrmmKKK....",
    ".....KKKmmrrrrrrrrKKKKKrrrrmmKKK.....",
    "......KKKmmmrrrrrrKKKKKrrmmmKKK......",
    ".......KKKmmmmmrrrrKKKmmmmmKKK.......",
    "........KKKKmmmmmmmKKmmmmKKKK........",
    ".........KKKKKKKmmmKKKKKKKKK.........",
    "...........KKKKKKKKKKKKKKK...........",
    "...............KKKKKKKK..............",
    "..................KKKK..............."
  ] };

  const wing = { x: -2, y: 9, rows: [
    "...K............",
    "..KSKK..........",
    ".KSSSSK.........",
    ".KSCSSSK........",
    "KSSCCCSSKK......",
    "KSSCWCCCSSK.....",
    "KSSCWWCCCSSK....",
    "KSSCWWWCCSSK....",
    ".KSCWWWCCCSSK...",
    ".KSCWWWWCCSSK...",
    ".KSCCWWWWCCSK...",
    ".KSCCCWWWCCSSK..",
    ".KSSCCCWWWCCSK..",
    "..KSSCCCWWCCSK..",
    "...KSSCCCWCCCK..",
    "..KKSSSCCCCCCSK.",
    ".KSSSSSCCCCCCCK.",
    "..KSCCWWCCCCCCK.",
    "..KSSCWWWWCCCCSK",
    "...KSSCWWWWWCCSK",
    "...KSSSCCWWWCSSK",
    "....KSSSCCCCCSK.",
    "....KSSSSSSSSSK.",
    ".....KKKKSSSSK..",
    ".........KKKK..."
  ] };

  const tone = { x: -4, y: 1, rows: [
    "......KKK.....",
    ".....KOGGKK...",
    ".....KOGGGGKK.",
    ".....KOOGGGGGK",
    ".....KOOKKGGGK",
    ".....KOOK.KKK.",
    "...KKKOOK.....",
    "..KOOOOOK.....",
    ".KYYYGGOK.....",
    "KHGGGGGHK.....",
    ".KGGGGGOK.....",
    "..KHHHKK......",
    "...KKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const x = Math.round(2 * Math.sin(a));
    const y = Math.round(2 * Math.cos(2 * a));
    for (const side of [-1, 1]) {
      wing.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const u = wing.x + i;
          const flap = Math.round((12 - u) * .58 * Math.sin(a * 6));
          dot((side < 0 ? u : 50 - u) + x, j + wing.y + y + flap, row[i]);
        }
      });
    }
    tilt(bell, 25, 10, .16 * Math.sin(a * 2), x, y);
    const age = t % 24;
    if (age >= 3 && age < 21) {
      const dir = t < 24 ? 1 : -1;
      paint(tone, 25 + dir * Math.round(age * .95), 38 + Math.round(4 * Math.sin(age / 4)));
    }
    return canvas;
  };
})();
return bellfairy_16bit;
},
function(){
const shiba_16bit = (() => {
  // お手をする柴犬　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", p: "#ff90b5", s: "#f39964", t: "#ffdab3"
  };

  const curl = { x: 0, y: 20, rows: [
    ".........KKKKK..........",
    ".......KKHIIIHKK........",
    ".....KKIIIIIIIIIKK......",
    "....KHIIIIIIIIIIIHK.....",
    "...KHIIIIIIIIIIIIIHK....",
    "..KHIIIIIIIJJJIIIIIHK...",
    "..KOIIIIIJJJJJJJIIIOK...",
    ".KHOIIIIJJJJOOOJJIIOHK..",
    ".KHIIIIJJJOOOOOOOJIIHK..",
    ".KOIIIIJJFFFOOOOOOIIOK..",
    "KHOIIIJJFFFFFOOOOOJIOHK.",
    "KHOOIIJFFFFFFFOOOOOOOHK.",
    "KHOOIIJFFFFFFFOOOOOOOHK.",
    "KHOOIIIFFFFFFFOOOOOOOHK.",
    "KHHOOIIJFFFFFOOOOOOOHHK.",
    ".KHOOOIIJFFFOOOOOOOOHK..",
    ".KHOOOOIIJOOOOOOOOOOHK..",
    ".KHHOOOOOOIJOOJJJOOHHK..",
    "..KHHOOOOOOOOOJJJJJHK...",
    "..KHHHOOOOOOOOJJJJJJJKK.",
    "...KHHHOOOOOOOOJJJJJJJJK",
    "....KHHHHHOOOHHHHJJJJJJK",
    ".....KKHHHHHHHHHKKKJJJJK",
    ".......KKHHHHHKK...KKKK.",
    ".........KKKKK.........."
  ] };

  const dog = { x: 6, y: -2, rows: [
    ".........KKKK............................",
    "........KKKKKKK..................KKK.....",
    ".......KKKHHKKKK................KKKKK....",
    ".......KKHHHHHKKK..............KKKHKKK...",
    "......KKKHHHOHHKKK.KKKKKKK.....KKHHHKKK..",
    "......KKHHOOOOHHKKKKKKKKKKKKKKKKKHOHHKKK.",
    ".....KKKHOOOOOOHKKKKHHHHHKKKKKKKHOOHHHKK.",
    ".....KKHHOOPOOOHHHHHOOOOOHHHHKKKHOOOHHKK.",
    ".....KKHHOOPPHHHOOOOOOOOOOOOOHHHOOPOHHKK.",
    ".....KKHHOOPHHOOOOOOOOOOOOOOOOOHHPPOHHKK.",
    ".....KKHHOOHOOOOOOOOOOOOOOOOOOOOOHPOHHKK.",
    ".....KKHHOHOOOOOOOOOOOOOOOOOOOOOOOHPOHKK.",
    ".....KKHHHOOOOOOOOOOOOOOOOOOOOOOOOOHOHKKK",
    ".....KKKHOOOOOOOOOOOOOOOOOOOOOFFOOOOHHHKK",
    ".....KKHHOOOOOOOOOFFOOOOOOOOOOFFFFOOHHHKK",
    ".....KKHOOOOOOOOFFFFOOOOOOOOOOOFFFOOOHHKK",
    "....KKKHOOOOOOOOFFFOOOOOOOOOOOOKKOOOOHHKK",
    "....KKHOOOOOOOOOOOKKKOOOOOOOOOKWWKOOOOHKK",
    "....KKHOOOOOOOOOOKKWWKOOOOOOOOKWWKOOOOHKK",
    "....KKHOOOOOOOOOOKKWWKOOOOFFFFKKKKOOOOHKK",
    "....KKHIIOOOOOOOOKKKKKFFFFFFFFKHHKFOOOIKK",
    "....KKHOIIIIIOOOOKHHHKFFFFFFFKKKKFFFOIIKK",
    "....KKKHOIIIIIIIOOKKKFFFFFFFKKKKKFFFFIKKK",
    ".....KKHOOIIPPPPIIOFFFFFFFFKKKKKKKFFFFKKK",
    ".....KKHHOOIPPPPIIFFFFFFFFFFKKHKKFFFFFFKK",
    ".....KKKHOOIIIIIIIFFFFFFFFFFFKHKFFFFFFFKK",
    "......KKKHOOIIIIIIFFFFFFFFHHFHFFHHFFFFFKK",
    "......KKKOHOOIIIIIIFFFFFFFFFHHHHFFFFFFKKK",
    ".....KKKOORHOOIIIIIIFFFFFFFFFFFFFFFFFKKK.",
    ".....KKOOOMMHHOIIIIIIFFFFFFFFFFFFFFFKKK..",
    "....KKKOOOMMMHHHOOIIIIFFFFFFFFFFFFFKKK...",
    "....KKHOOOOOOMMMHHHHOOOOIIFFFFFIKKKKK....",
    "....KKOOOOOOOOOIIIMMHHHHHYYYGGHMKKKK.....",
    "....KKOOOOOOOOOIIFFFFFMMHYYYGGHMKKK......",
    "...KKKOOOOOOOJIIIFFFFFFFHHGGGHHMIKK......",
    "...KKHOOOOOOOOIIIFFFFFFFFHHHHHFFIKK......",
    "..KKKOOOOOOOOOIIIFFFFFFFFFHHHFFFIKK......",
    ".KKKOOOOOOOOOOIIIFFFFFFFFFFFTTTFIKK......",
    ".KKOOOOOOOOOOOIIIIFFFFFFFFFTFFTTIKK......",
    ".KKOOOOOOOOOOOOIIIFFFFFFFFTFFFFTTKKK.....",
    "KKKOOOOOOOOOOOOIIIFFFFFFFHFFFFFFTHKK.....",
    "KKHOOOOOOOOOOOOIIIFFFFFFFHFFFFFFTHKK.....",
    "KKHOOOOOOOOOOOOIIIIFFFFFFHFFFFFFTHKK.....",
    "KKHOOOOOOOOOOOOOIIIFFFFFFHFFFFFFTHKK.....",
    "KKHOOOOOOOOOOOOOOIIIFFFFFHFFFFFFTHKK.....",
    "KKHJOOOOOOOOOOOOOIIIIFFFFHFFFFFFTHKK.....",
    "KKKHJOOOOOOOOOOOJJIIIIIFFHFFFFFFTHKKKK...",
    ".KKHHJOOOOOtttttttsIIIIIIHFFFFFFFFtKKKK..",
    ".KKKHJJJOtttttttttttssIIIHFFFFFFFFFttKK..",
    "..KKHHHJtttttttttttttsHHHFFFFFFFFFFFtKKK.",
    "..KKKHHHHtttttttttttssHHKHFFFFFFHFFttHKK.",
    "...KKKKHHHHtttttttsHHHKKKKHFFFFFHFtHHKKK.",
    "....KKKKKHHHHHHHHHHHHKKKKKKHHHHHHHHHKKK..",
    "......KKKKKKKHHHHHKKKKK..KKKKHHHHHKKKK...",
    "........KKKKKKKKKKKKKK....KKKKKKKKKKK....",
    "............KKKKKKK.........KKKKKKK......"
  ] };

  const paw = { x: 20, y: 31, rows: [
    "......KK........",
    "....KKHHK.......",
    "..KKHHHTHK......",
    ".KHHHTTTHK......",
    ".KHTTTTTTHK.....",
    ".KHTTTTTTHK.....",
    ".KHTTTTTTTHK....",
    "KHTTTTTTTTHK....",
    "KHTTTTTTTTTHK...",
    "KHHTTTTTTTTHK...",
    ".KHTTTTTtttTHK..",
    ".KHHTFFFFFFFtK..",
    "..KHTFFFFFFFttK.",
    "..KHFFFFFFFFFtK.",
    "...KFFFFFFFFFtHK",
    "...KFFFFFFFJFtHK",
    "...KHFFFFFFFJJHK",
    "....KFFFFFFFtHK.",
    "....KHHHtttHHHK.",
    ".....KHHHHHHHK..",
    "......KKHHHKK...",
    "........KKK....."
  ] };

  const tongue = { x: 31, y: 22, rows: [
    "...KKK...",
    "..KpppK..",
    ".KpppppK.",
    ".KppMppK.",
    "KMppMppMK",
    "KMppMppMK",
    "KMpppppMK",
    ".KMpppMK.",
    ".KMMMMMK.",
    "..KMMMK..",
    "...KKK..."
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
    const k = (t + 24) % 60;
    const reach = Math.min(1, Math.max(0, (k - 6) / 14), Math.max(0, (52 - k) / 12));
    tilt(curl, 16, 39, (.18 + reach * .34) * Math.sin(t * Math.PI / 6));
    paint(dog);
    tilt(paw, 24, 34, -1.22 * reach, Math.round(7 * reach), -Math.round(2 * reach));
    if (k >= 18 && k < 43) paint(tongue, 0, Math.round(Math.sin(t * Math.PI / 5)));
    return canvas;
  };
})();
return shiba_16bit;
},
function(){
const waterflask_16bit = (() => {
  // 旅人の水筒　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", X: "#3bd7bf",
    z: "#9cffe7", b: "#2a56ae", d: "#64ceff"
  };

  const flask = { x: -1, y: 1, rows: [
    "..................KKKKKKKK....................",
    "..............KKKKOOOOOOOHKKKK................",
    "............KKOOOOOOOOOOOOOOOHKK..............",
    "..........KKOOOOOOHHHHHHHOOOOOOHKK............",
    ".........KOOOIIHHHHHHHHHHHHHOOOOOHK...........",
    "........KOOOIIIHHHHKKKKKKKHHHHOSWSDKK.........",
    ".......KOOOIIIHHKKK.......KKKHHSSWSDHK........",
    "......KOOOIIIHKK.............KKSSSWWSDK.......",
    ".....KOOOIIIKK...............KQDSSSSWSDK......",
    "....KOOOIIIK.................KQNDSSSSWSDK.....",
    "...KOOOIIIK.................KQNNNDDSSSSSDKK...",
    "...KOOHIIK.................KQNNNNNNDSSSSSSDK..",
    "..KOOOHHK....K.....KKKKKKKKQQNNNNNNNDSSSSSSDK.",
    "..KOOHHHK...KHK.KKKNNNNNNNQQNNNNNNNNNDSSSSSSDK",
    ".KOOOHHK..KKHHHKNUUUUUUUNNNNNNNNNNNNNQDDSSSSDK",
    ".KOOHHHK.KHTTJHHUUUUUUUUUUUNNNNNNNNNNQQODSSSDK",
    ".KOOHHK.KHHTTTJHHUUUNNNNNUUUUNNNNNNNQQQOODDDDK",
    ".KOOHHK..KHTTTTJHHUUUNNNNNNNUUNNNNNQQQKOOHHKK.",
    "KOOHHHK..KUHTTTTJHHUUUUNNNNNNNUNNNNQQKKHOOHK..",
    "KOOHHK..KUUUHTTTTJHHUUUUUNNNNNNNNNNNQK.KOOHHK.",
    "KOOHHK.KUUUUUHTTTTJHHUUUUUNNNNNNNNNNVK.KOOHHK.",
    "KOOHHKKUUUUUUUHTTTTJHHUUUUUNNNNNNNNNNK.KOOHHK.",
    "KOOHHKKUUUUUUUUHTTTTJOOOOOUNNNNNNNNNNNKKOOHHK.",
    "KOOHHKUUUUULLUUHHTTGYYYGGGONNNNNNNNNNNKKOOHHK.",
    "KOOHHKUUUUULLUUUHHGYYYXXXGGONNNNNNNNNNVKOOHHK.",
    "KHOOHKUUUUULLUUUUHYYYzzzXXGOONNNNNNNNNNOOHHHK.",
    ".KOOHHUUUULLLUUUUGGYzzzzzXXGONNNNNNNVNNOOHHK..",
    ".KOOHHUUNNLLUUUUUGGQXzzzXXXQOHNNNNNNNNNOOHHK..",
    ".KOOOVUUNNLLUUUUUGGQXXXXXXXQOHNNNNNNNNNVOHHK..",
    ".KHOOVUUNNLLUUUUUHGQQXXXXXQQOHNNNNNNNVNVHHHK..",
    "..KOOVUUNNNUUUUUUUGGQQXXXQQOHHHNNNNNNVNVHHK...",
    "..KHOVUUNNNNUUUUUUHGGQQQQQOHHJHHNNNNNVNVHHK...",
    "...KOVNUUNNNNNUUUUUHHOQQQOHHTTJHHNNNVVNVHK....",
    "...KHONUUNNNNNNNUUUUHHHHHHHTTTTJHHNNVVNHHK....",
    "....KHVNUNNNNNNNNNNNNNHHHNHHTTTTJHHNVNVHK.....",
    ".....KVNNUNNNNNNNNNNNNNNNNNHHTTTTJHHVNVK......",
    ".....KVNNNNNNNNNNNNNNNNNNNNNHHTTTTJHHNVK......",
    "......KVNNNNNNNNNNNNNNNNNNNNHHHTTTTJHHK.......",
    "......KVVNNVNNNNNNNNNNNNNNNNNHHHTTTTJHHK......",
    ".......KVNNNVNNNNNNNNNNNNNNNNNHHHTTTTTK.......",
    ".......KVVNNVVVNNNNNNNNNNNNNNNVHHHTTTTTK......",
    "........KVVNNVNNNNNNNNNNNNNNVVVVHHHTTTTK......",
    ".........KVVNNNNNNNNNNNNNVVVVVVVVHHHTTTK......",
    "..........KVVVNNVVVVVVVVVVVVVVVVVVHKKKK.......",
    "...........KVVVVNNVVVVVVVVVVVVVVVKK...........",
    "............KKVVVVVNNVVVVVVVVVVKK.............",
    "..............KKVVVVVVVVVVVVVKK...............",
    "................KKKKVVVVVKKKK.................",
    "....................KKKKK....................."
  ] };

  const lid = { x: 28, y: 2, rows: [
    "...KKKKKKKKKK...",
    "..KBBBBBBBBBBK..",
    ".KBCCCCCCCCCCBK.",
    "KDAWWWWWWWSAABDK",
    "KDAWWWWWWWSAABDK",
    "KDAASSAAASSAABDK",
    "KDAASSAAASSAABDK",
    "KDAASSAAASSAABDK",
    "KDBAAAAAAAAABBDK",
    ".KDBBBBBBBBBBDK.",
    "..KDDDDDDDDDDK..",
    "...KKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    const t = frame % 72;
    const k = (t + 28) % 72;
    const pour = Math.max(0, Math.min(1, (k - 13) / 14, (55 - k) / 12));
    const loose = Math.max(0, Math.min(1, (k - 4) / 10, (66 - k) / 10));
    const a = 1.06 * pour;
    const spout = (x, y) => [20 + Math.round((x - 20) * Math.cos(a) - (y - 28) * Math.sin(a)), 28 + Math.round((x - 20) * Math.sin(a) + (y - 28) * Math.cos(a))];
    const [u, v] = spout(39, 15);
    const [x, y] = spout(36, 7);
    const px = Math.round(x * (1 - loose) + loose * (u + 6 * Math.cos(a)));
    const py = Math.round(y * (1 - loose) + loose * (v + 13));
    tilt(flask, 20, 28, a);
    for (let i = 0; i < 6; i++) {
      const h = i / 6;
      const j = Math.round(u + h * (px - u) + 2 * loose * Math.sin(Math.PI * h));
      const b = Math.round(v + h * (py - v));
      disk(j, b, 1, "D");
      dot(j, b, "A");
    }
    tilt(lid, 36, 7, .73 - loose * 1.23, px - 36, py - 7);
    for (const start of [26, 34]) {
      const h = k - start;
      if (h >= 0 && h < 11) {
        const x = 45 + Math.round(6 * Math.sin(h * .15));
        const y = 32 + Math.round(h * h * .15);
        disk(x, y, 2, "b");
        disk(x, y, 1, "d");
        dot(x, y - 1, "W");
      }
    }
    return canvas;
  };
})();
return waterflask_16bit;
},
function(){
const lollipop_16bit = (() => {
  // うずまきキャンディ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", Q: "#0b5263", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };

  const stick = { x: 0, y: 22, rows: [
    ".........................KKKKK.",
    "........................KBBBBBK",
    ".......................KBCCCBBK",
    "......................KBCCCCBBK",
    ".....................KBCWCCCBBK",
    "....................KBCWCCCBBBK",
    "...................KBCWCCCBBBK.",
    "..................KBCWCCCBBBK..",
    ".................KBCWCCCBBBK...",
    "................KBCWCCCBBBK....",
    "...............KBCWCCCBBBK.....",
    "..............KBCWCCCBBBK......",
    ".............KBCWCCCBBBK.......",
    "............KBCWCCCBBBK........",
    "...........KBCWCCCBBBK.........",
    "..........KBCWCCCBBBK..........",
    ".........KBCWCCCBBBK...........",
    "........KBCWCCCBBBK............",
    ".......KBCWCCCBBBK.............",
    "......KBCWCCCBBBK..............",
    ".....KBCWCCCBBBK...............",
    "....KBCWCCCBBBK................",
    "...KBCWCCCBBBK.................",
    "..KBCWCCCBBBK..................",
    ".KBCWCCCBBBK...................",
    "KBCWCCCBBBK....................",
    "KBCCCCBBBK.....................",
    "KBCCCBBBK......................",
    "KBBBBBBK.......................",
    "KBBBBBK........................",
    ".KKKKK........................."
  ] };

  const candy = { x: 10, y: -2, rows: [
    "..................KKKKKKK..................",
    "..............KKKKKKKKKKKKKKK..............",
    "............KKKKKKKRRRRRKKKKKKK............",
    "..........KKKKKRRSSSSSSSSSRRKKKKK..........",
    "........KKKKKRSSPPRRRRPPSSSSSRKKKKK........",
    ".......KKKKRSPRRRRRRRRRRRRPSSSSRKKKK.......",
    "......KKKMRPRRRRRRRRRRRRRRRRPSSSRMKKK......",
    ".....KKKMRRRRRRRRRRRRRRRRRRRRPWSSRMKKK.....",
    "....KKKMRRRRRRRRRRRRRRRRRRRRRRRWSSRMKKK....",
    "....KKMRRRRRRRRRPWWWWWWPRRRRRRRRWSSRMKK....",
    "...KKKRRRRRRRRWWWWWWWWWWWWRRRRRRPWSSRKKK...",
    "..KKKMRRRRRRPWWWWWWWWWWWWWWPRRRRRWWSSMKKK..",
    "..KKMRRRRRRPWWWWWWWWWWWWWWWWPRRRRRWSSRMKK..",
    "..KKMRRRRRPWWWWWWWPPPPWWWWWWWRRRRRWWSSMKK..",
    ".KKKRRRRRRWWWWWWPRRRRRRPWWWWWWRRRRRWSSRKKK.",
    ".KKMRRRRRWWWWWWRRRRRRRRRRWWWWWRRRRRWWSRMKK.",
    ".KKMRRRRRWWWWWRRRRRRRRRRRPWWWWPRRRRWWSSMKK.",
    "KKKMRRRRWWWWWRRRRRRRRRRRRRWWWWWRRRRPWSSMKKK",
    "KKMRRRRRWWWWWRRRRRPWWWRRRRWWWWWRRRRPWSSRMKK",
    "KKMRRRRRWWWWPRRRRPWWRRRRRRWWWWWRRRRPWSSRMKK",
    "KKMRRRRPWWWWRRRRRWWWRRRRRRWWWWWRRRRPWWSRMKK",
    "KKMRRRRPWWWWRRRRRWWWRRRRRPWWWWPRRRRWWSSRMKK",
    "KKMRRRRPWWWWRRRRRWWWWRRRPWWWWWRRRRRWWSSRMKK",
    "KKMMRRRPWWWWRRRRRWWWWWWWWWWWWPRRRRRWWSSMMKK",
    "KKMMRRRRWWWWPRRRRPWWWWWWWWWWWRRRRRWWWSSMMKK",
    "KKKMRRRRWWWWWRRRRRWWWWWWWWWWRRRRRRWWWSRMKKK",
    ".KKMRRRRWWWWWRRRRRRPWWWWWWPRRRRRRWWWSSRMKK.",
    ".KKMMRRRRCCCCCRRRRRRRPPPPRRRRRRRPCCCSSMMKK.",
    ".KKKMRRRRCCCCCPRRRRRRRRRRRRRRRRPCCCSSRMKKK.",
    "..KKMMEEEECCCCCPEEEEEEEEEEEEEEPCCCCSSMMKK..",
    "..KKMMREEEPCCCCCCEEEEEEEEEEEECCCCCSSRMMKK..",
    "..KKKMMREEECCCCCCCCPEEEEEEPCCCCCCSSRMMKKK..",
    "...KKKMMREEECCCCCCCCCCCCCCCCCCCCSSRMMKKK...",
    "....KKMMMREEEPCCCCCCCCCCCCCCCCCSPRMMMKK....",
    "....KKKMMMREEEECCCCCCCCCCCCCCSSPRMMMKKK....",
    ".....KKKMMMREEEEPCCCCCCCCCCSSPERMMMKKK.....",
    "......KKKMMMMREEEEEPPPSSPPPEERMMMMKKK......",
    ".......KKKKMMMMRREEEEEEEEERRMMMMKKKK.......",
    "........KKKKKMMMMMMRRRRRMMMMMMKKKKK........",
    "..........KKKKKMMMMMMMMMMMMMKKKKK..........",
    "............KKKKKKKMMMMMKKKKKKK............",
    "..............KKKKKKKKKKKKKKK..............",
    "..................KKKKKKK.................."
  ] };

  const ribbon = { x: 0, y: 27, rows: [
    "....K.......................",
    "...KaKK.....................",
    "..KaaaaKK...................",
    ".KaacaaaaKK.................",
    "KaabcccaaaaKK.KKK...........",
    "KabbdddccaaaaKdddK..........",
    "KabbdddddccaadddddK.........",
    "KabbccdddcccdddddddK........",
    "KabbcccccccQdddddddQK.......",
    "KabbccccbbbQdddddddQK.......",
    "KabbbbbbbbbQQdddddQQaKK.....",
    "KabbbbbbbaaaQQdddQQaaaaK....",
    "KabbbaaaaKKKKQQQQQbbbaaaKK..",
    "KaaaKKKKK....KQQQcbbbbaaaaK.",
    ".KKK..........KKKccbbbbbaaaK",
    "................KccccbbbbaaK",
    "................KaccccbbbaaK",
    ".................KbccccbbaaK",
    ".................KaccccbbbaK",
    ".................KabccccbbK.",
    ".................KaabbccbbK.",
    "..................KabbbaaaK.",
    "..................KaaaaaaaK.",
    "..................KaaaaKKK..",
    "...................KKKK....."
  ] };

  const shineSpots = { x: 15, y: 6, rows: [
    "........CC.................",
    ".......CWW.................",
    "......CWWW.................",
    ".....CWWW..................",
    "....CWWW...................",
    "...CWWW....................",
    "..CWWW.....................",
    "..CWW......................",
    "..W........................",
    ".WWW.......................",
    "WWWWW......................",
    ".WWW.......................",
    "..W........................",
    "...........................",
    "...........................",
    "...........................",
    "...........................",
    "...........................",
    "...........................",
    "...........................",
    "...........................",
    "...........................",
    "........................PPP",
    "........................PPP"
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
    paint(stick);
    tilt(candy, 31, 19, a);
    paint(shineSpots);
    tilt(ribbon, 15, 36, .19 * Math.sin(a * 3));
    return canvas;
  };
})();
return lollipop_16bit;
},
function(){
const seaplane_16bit = (() => {
  // 湖の水上飛行機　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Q: "#0b5263", d: "#64ceff"
  };

  const plane = { x: -1, y: 3, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEK.........",
    "..........KEPWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPEK........",
    ".........KMRRWWWWWWWWWWWRRRRRRRRRRRRRRRRRRREMK.......",
    ".........KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK.......",
    "..........KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK........",
    "...........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDK........",
    "....KK......KKKKDDKKKKKDDKKKKKKKKKKKDDKKKKDDK........",
    ".KKKMMK........KDDK...KDDK...KQQQQKKDDK..KDDK........",
    "KMMMRRMK.......KDDDK.KDDDK..KQQdddQQDDDKKDDDK........",
    "KMRRRRMK........KDDK.KDDK...KQQddWdddDDQKDDK.........",
    "KMRRRRRMK.......KDDK.KDDK..KQQddWddddDDQQDDK.........",
    "KMCCCCCCMK......KDDK.KDDK..KQQdWdddddDDdQDDK.........",
    "KMCCCCCCMK......KDDK.KDDK.KQQddddddddDDDDDDKK.KKK....",
    "KMCCCCCCMMK.....KDDDKDDDK.KQQdddddddddDDDDQQMKDBDK...",
    ".KMRRRRRRMKKKKKKKKDDKDDKKKQQQQQQQQQRRRDDDDRRRDCCCDK..",
    ".KMRRRRRRMMMMMMMMKDDKDDKMMMRRRRRRRRRRRDDDDRRRDAABDK..",
    ".KMRRRRRRRMMMMMMMMDDMDDMMMRRRRRRRRRRRRDDDDRRRDAABDK..",
    ".KMRRRRRRRRRRRRRRRDDDDDRRRRRRRRRRRRRRRRDDRRRRDAABDK..",
    ".KMRRRRRRRRRRRRRRRRDDDRRRRRRRRRRRRRRRRRDDRRRRDAABDMK.",
    ".KMMMRRRWWWWWRRRRRRDDDRRRRRRRRRRRRRRRRRDDRRRRDAABDMK.",
    "..KKMMMMWWWWWWWWWWWDDDRRRRRRRRRRRRRRRRDDDDRRRDAABDK..",
    "....KKKMMMMMWWWMMMMMMMMMMMMMMMMMMMMMMMMMMMMMRDAABDK..",
    ".......KKKMMMMMMRRRRRRRRRRRRRRRRRRRRRRRRRMMRRDBBBDK..",
    ".........KKMMMPPPPPPPPPPPPPPPPRRRRRRRRRRMMRMMDDBDDK..",
    ".......KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMDDDK...",
    "......KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMKKKK....",
    ".......KMMRRRRRRRRRRRRRRRRRRRRRRRRMMMMMKBBKKK........",
    "........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKBBBK..........",
    ".........KKMMMMMMMMMMMMMMMMMMMMMMMMMK.KBBK.........K.",
    "...........KKKBBKKKKKKKKKDDKKKKKKKKK..KBBK........KBK",
    ".............KBBK.......KDDK..........KBBK......KKBBK",
    "............KBBBKKKKKKKKKDDDKKKKKKKKKKKBBKKKKKKKBBBK.",
    "............KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBBK.",
    "............KBBBBCCCCCCCCCCCCCCCCCCCCCCCCDDCCCCCBBK..",
    "...........KBBBKBCCCCCCCCCCCCCCCCCCCCCCDDDDCCCCCBBK..",
    "...........KBBKKBBBBBBBBBBBBBBBBBBBBBDDWWDBBBBBBKK...",
    ".....KKKKKKKBBKKKBBBBBBBBBBBBBBBBBBDDWWDDBBBBKKK.....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDWWDDDDKKKK........",
    ".....KDDAAAAAAAAAAAAAAAAAAAAAAAAAWWDDDDDK............",
    "......KKAAAAAAAAAAAAAAAAAAAAAAAAAADDDDDK.............",
    "........KDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..............",
    ".........KKDDDDDDDDDDDDDDDDDDDDDDDDKK................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKK.................."
  ] };

  const prop = { x: 47, y: 7, rows: [
    "...K....",
    "..KKKK..",
    "..KKKKK.",
    ".KOOOOKK",
    ".KOOOOKK",
    ".KKKBKKK",
    "KKKKBKKK",
    "KKKKBKKK",
    "KKKKBKK.",
    "KKKBKKK.",
    "KKKBKKK.",
    ".KKBKKK.",
    ".KKBKKK.",
    ".KKBKKK.",
    ".KKKKK..",
    ".KKKKK..",
    ".KKKKK..",
    ".KKBKKK.",
    ".KKBKKK.",
    ".KKBKKK.",
    ".KKBKKKK",
    ".KKKBKKK",
    "KKKKBKKK",
    "KKKKBKK.",
    "KKKKBKK.",
    "KKOOOK..",
    "KKOOOK..",
    "KKKKK...",
    ".KKKK...",
    "..KK...."
  ] };

  const hub = { x: 46, y: 18, rows: [
    "...KKK...",
    "..KOOOK..",
    ".KGGGOOK.",
    "KHGGGOOHK",
    "KHGGGOOHK",
    "KHHOOOHHK",
    ".KHHHHHK.",
    "..KHHHK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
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
    const t = frame % 60;
    const k = (t + 19) % 60;
    const fly = Math.max(0, Math.min(1, (k - 11) / 21, (55 - k) / 15));
    const dy = -Math.round(8 * fly);
    const angle = -.13 * fly;
    tilt(plane, 23, 30, angle, 0, dy);
    const x = -Math.round(1.4 * fly), y = dy - Math.round(3.4 * fly);
    const spin = Math.cos(t * Math.PI / 3);
    prop.rows.forEach((row, j) => {
      const v = 22 + Math.round((j + prop.y - 22) * spin);
      for (let i = 0; i < row.length; i++) dot(prop.x + i + x, v + y, row[i]);
    });
    paint(hub, x, y);
    if (fly < .68) {
      for (let i = 0; i < 7; i++) {
        const age = (k + 3 * i) % 12;
        const v = 45 - Math.round(5 * Math.sin(age * Math.PI / 12)) + i % 3;
        disk(9 + i - age, v, 2, "d");
        span(8 + i - age, v - 1, 2, "W");
      }
    }
    return canvas;
  };
})();
return seaplane_16bit;
},
function(){
const snowdrop_16bit = (() => {
  // 春待ちスノードロップ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const stem = { x: -2, y: -1, rows: [
    "............................KKKKKKKKKKK.......",
    "..........................KKKKKKKKKKKKKK......",
    ".........................KKKKVVVVVVVVVKKK.....",
    "........................KKKVVVVVVVVVVVVKKK....",
    "......................KKKKVVVVVUUVVVVVVVKKK...",
    ".....................KKKKVVVVUUUUVVVVVVVVKKK..",
    "....................KKKVVVVUUUUUKKVVVVVVVVKKK.",
    "....................KKVVVUUUUUKKKKKKVVVVVVVKK.",
    "...................KKKVVLUUUKKKKKKKKKKVVVVVKK.",
    "...................KKVVVLVKKKKK....KKKVVVVVKKK",
    "..................KKKVVLVVKKK.......KKVVVVVVKK",
    "..................KKVVVLVKKK........KKVVVVVVKK",
    ".................KKKVVLVVKK.........KKKVVVVVKK",
    ".KKK.............KKVVVLVKKK..........KKVVVVVKK",
    "KKKKK...........KKKVVLVVKK...........KKVVVVKKK",
    "KKVKKK..........KKVVVLVKKK...........KKVVKKKK.",
    "KKVVKKK........KKKVVLVVKK............KKKKKKK..",
    "KKKVVKKKK......KKVVVVVKKK.............KKKK....",
    ".KKVNVKKKK....KKKVVVVVKK......................",
    ".KKKNNVVKKK...KKVVVVVVKK......................",
    "..KKVNNVVKKK..KKVVVUUVKK......................",
    "..KKKNNNVVKKK.KKVVVUUVKK......................",
    "...KKVNNNVVKKKKKVVVUUVKK......................",
    "...KKVNNNVVVKKKKVVVUUVKK......................",
    "...KKKNNNNVVVKKKVVVUUVKK......................",
    "....KKVNNNNVVKKKVVVUUVKK......................",
    "....KKKNNNNNVVKKVVUUUKKK....KKK...............",
    ".....KKNNNNNVVKKVVUUVKK...KKKKKK..............",
    ".....KKVNNNNNVVVVVUUVKK.KKKKKVKK..............",
    ".....KKKNNLNNVVVVVUUVKKKKKKVVVKK..............",
    "......KKVNLNNVVVVVUUVKKKKVVVUVKK..............",
    "......KKVNNLNNVVVVUUVKKKVVUUUKKK..............",
    "......KKKNNLNNVVVVUUVKKKVUUUVKK...............",
    ".......KKVNNLNVVVVUUVKKVVUUUVKK...............",
    ".......KKVNNLNNVVVUUVKKVUULUVKK...............",
    ".......KKKNNNLNVVVUUVKKVUULVVKK...............",
    "........KKVNNLNVVVVUVKVVULUVVKK...............",
    "........KKVNNNLNVVVUVKVUULUVKKK...............",
    "........KKVVNNLNVVVVVKVULUVVKK................",
    "........KKKVNNLNVVVVVVVULUVVKK................",
    ".........KKVVNNLVVVVVVUULUVVKK................",
    ".........KKVVNNLNVVVVVULUVVVKK................",
    ".........KKKVVNNLVVVVUULUVVKKK................",
    "..........KKVVVNLVVVVULUUVVKK.................",
    "..........KKVVVNNLVVVULUVVVKK.................",
    "..........KKKVVVNLVVULUUVVKKK.................",
    "...........KKVVVVNVVULUVVVKK..................",
    "...........KKKVVVNNVUUVVVKKK..................",
    "............KKVVVVVUUVVVKKK...................",
    "............KKVVVVVUVVVKKK....................",
    "............KKVVVKVVVVVKK.....................",
    "............KKKKKKKVVVKKK.....................",
    ".............KKKKKKKVKKK......................",
    "..................KKKKK.......................",
    "...................KKK........................"
  ] };

  const flower = { x: 24, y: 5, rows: [
    ".............KKKKK..........",
    "...........KKKKKKKKK........",
    "..........KKKKNNNKKKK.......",
    ".........KKKUUUUUNNKKK......",
    "........KKKUUUUUUUNVKK......",
    "........KKUUUUUUUUUNKK......",
    "........KKUUUUUUUUUNKKK.....",
    "........KKUUUUUUUUUNVKK.....",
    "........KKUUUUUUUUUNVKK.....",
    "........KKUUUUUUUUUNVKK.....",
    ".......KKKKUUUUUUUNVKKK.....",
    "......KKKSSVUUUUUNNVKKK.....",
    ".....KKKSSCVVVNNNVVVSKKK....",
    "....KKKSSCWWVVVVVVVWSSKK....",
    "...KKKSSCWWWWWVVVWWWSSKKK...",
    "...KKSSCWWWWWWWNWAWWWSSKK...",
    "..KKKSSCWWWWWWWNWAWWWCSKKK..",
    "..KKSSCWWWWWWWNNWWAWWWCSKK..",
    "..KKSSCWWWWWWWNNNWAWWWCSKKK.",
    ".KKKSSCWWWWWWNLNNWWAWWCCSKK.",
    ".KKSSCWWWWWWNNLNNNWAWWWCSKKK",
    ".KKSSCWWWWWWNLLLNNWWWWWCSSKK",
    "KKKSSCWWWWWNNLLLNNCWWWWWSSKK",
    "KKSSCWWWWWNNLLLLLNNWWWWWSSKK",
    "KKSSCWWWWNNNLLLLLNNCWWWWSKKK",
    "KKSSCWWWSSNNNLLLNNSSCWWWWKK.",
    "KKKCWWSSSKSNNLLLNSKSSSCWWKK.",
    ".KKCWSSSKKKSNNLNNSKKSSSSSKK.",
    ".KKSSSSKKKKKSNNNSKKKKKSSKKK.",
    ".KKKSSKKK.KKSSNSKKKKKKKSKK..",
    "..KKSKKK..KKKSSSKK...KKKKK..",
    "..KKKKK....KKKSKKK....KKK...",
    "...KKK......KKKKK...........",
    ".............KKK............"
  ] };

  const innerLeft = { x: 31, y: 17, rows: [
    ".......C",
    "......WC",
    ".....WWC",
    ".....WWC",
    "....WWWC",
    "...WWWWC",
    "...WWWWC",
    "..WWWWWC",
    "..WWWWWC",
    ".CWWAWWC",
    ".CWWAWWC",
    ".WWWAWWC",
    ".WWAWWWC",
    "CWWAWWWC",
    "CCWWWWCC",
    ".CCCWCC.",
    "...CCCC.",
    ".....C.."
  ] };

  const innerRight = { x: 37, y: 17, rows: [
    "..C.......",
    "..WC......",
    "..WWC.....",
    "..WWC.....",
    ".CWAWC....",
    ".CWAWWC...",
    ".CWWAWC...",
    ".CWWAWWC..",
    ".WWWWAWC..",
    ".WWWWAWWC.",
    ".WWWWWWWC.",
    "CWWWWWWWCC",
    "CWWWWWWCCC",
    "CWWWWWCCC.",
    "CWWWWCCC..",
    ".CWWCCC...",
    "..CCC.....",
    "...C......"
  ] };

  const snow = { x: 31, y: 29, rows: [
    ".....BBBBB....",
    "...BBAAASSB...",
    "..BWWWCCCASB..",
    ".BWWWWWCCAASB.",
    "BWWWWWWWCAASBB",
    "BWWWWWWWAAASBB",
    "BWWWWWWWAASBBB",
    ".BWWWWWASSBBB.",
    "..BWWWBBBBBB..",
    "...BBBBBBBB...",
    "......BBB....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 60;
    const recoil = t >= 12 ? Math.sin((t - 12) * Math.PI / 9) * (60 - t) / 48 : 0;
    const angle = .34 * recoil;
    paint(stem);
    tilt(flower, 39, 12, angle);
    const gap = .32 * Math.max(0, Math.min(1, (t - 11) / 8, (53 - t) / 8));
    tilt(innerLeft, 39, 12, angle + gap);
    tilt(innerRight, 39, 12, angle - gap);
    if (t < 13 || t >= 53) paint(snow);
    else if (t < 25) {
      const age = t - 12;
      const y = Math.round(age * age * .14);
      paint(snow, Math.round(age / 2), y);
      disk(34, 33 + y, 1, "C");
    }
    return canvas;
  };
})();
return snowdrop_16bit;
},
function(){
const pocketradio_16bit = (() => {
  // 携帯ラジオ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", R: "#f43c49", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263",
    X: "#3bd7bf", k: "#63515a"
  };

  const radio = { x: -2, y: -4, rows: [
    "...............................................KKKKK..",
    "..............................................KKKKKKK.",
    ".............................................KKKBBBKK.",
    ".............................................KKCCCAKKK",
    ".............................................KKDAAADKK",
    "............................................KKKBAAAKKK",
    "...........................................KKKBCBDBKK.",
    "...........................................KKBCBBBKKK.",
    "..........................................KKKCBBBKKK..",
    ".........................................KKKBCBBKKK...",
    "........................................KKKBCBBBKK....",
    ".......................................KKKBCBBBKKK....",
    "......................................KKKBCBBBKKK.....",
    "......................................KKBCBBBKKK......",
    ".....................................KKKCBBBKKK.......",
    "....................................KKKCBBBKKK........",
    ".......KKKKKKKKK...................KKKCBBBBKK.........",
    "......KKKKKKKKKKK.................KKKCBBBBKKK.........",
    ".....KKKHJJJJJHKKK...............KKKDCCCDKKK..........",
    ".....KKHTTTTTTTHKK..............KKKDAAAAADKK..........",
    ".....KKHOOOOOOJHKKKKKKKKKKKKKKKKKKBDSSSSCDKKKKKK......",
    "....KKKHOOOOOOJHKKKKKKKKKKKKKKKKKKCDSSSSCDKKKKKKK.....",
    "...KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK....",
    "..KKKJYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGJKKK...",
    ".KKKJOIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOOOOOOOOOOOJJKKK..",
    "KKKJOOIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTOOJJKKK.",
    "KKHOOTTTTTTTTTTkkkkkTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHKK.",
    "KKHOTTTTTTTTkBBBBBBBkkkTTTTTTTTTDBBBBBBBBBBBBBDTOJHKK.",
    "KKHOTTTTTTkBBBBKKKKKBBkkkTTTTTTDBFBFFBFFBFFBFFBDOJHKK.",
    "KKHOTTTTTBBBBKKKKKKKKKBBkkTTTTTDSFBFFBFFBFFBFFBDOJHKK.",
    "KKHOTTTTBBBBBKBBKBBKBBKBBkkTTTTDSFFFFBFFFFFBFFBDOJHKK.",
    "KKHOTTTDBBKKKKKKKKKKKKKKKkkDTTTDSFFFFFFFFFFFFFBDOJHKK.",
    "KKHOTTTBBKKKKKKKKKKKKKKKKKkkTTTDBFFFFFFFFFFFFFBDOJHKK.",
    "KKHOTTDBBBBKBBKBBKBBKBBKBBkkDTTDDBBBBBBBBBBBBBDDOJHKK.",
    "KKHOTTBBKKKKKKKKKKKKKKKKKKKkkTTTDDDDDDDDDDDDDDDTOJHKK.",
    "KKHOTTBBKKKKKKKKKKKKKKKKKKKkkTTTTTTTTJJJJJTTTTTTOJHKK.",
    "KKHOTDBKBBKBBKBBKBBKBBKBBKBBkDTTTTTJJJJJJJJJTTTTOJHKK.",
    "KKHOTDBKKKKKKKKKKKKKKKKKKKKKkDTTTTJJJJJJJJJJJTTTOJHKK.",
    "KKHOTDBKKKKKKKKKKKKKKKKKKKKKkDTTTJJJJJJJJJJJJJTTOJHKK.",
    "KKHOTDkKKBBKBBKBBKBBKBBKBBKKkDTTJJJJJJJJJJJJJJJTOJHKK.",
    "KKHOTDkKKKKKKKKKKKKKKKKKKKKKkDTTJJJJJJJJJJJJJJJTOJHKK.",
    "KKHOTTDkKKKKKKKKKKKKKKKKKKKkDTTTJJJJJJJJJJJJJJJTOJHKK.",
    "KKHOTTDkBBKBBKBBKBBKBBKBBKBBDTTHJJJJJJJJJJJJJJJHOJHKK.",
    "KKHOTTDDkKKKKKKKKKKKKKKKKKkDDTTHJJJJJJJJJJJJJJJHOJHKK.",
    "KKHOTTTDkKKKKKKKKKKKKKKKKKkDTTTHJJJJJJJJJJJJJJJHOJHKK.",
    "KKHOTTTDDkKKBBKBBKBBKBBKBBDDTTTTJJJJJJJJJJJJJJJTOJHKK.",
    "KKHOTTTTDDkKKKKKKKKKKKKKkDDTTTTTHJJJJJJJJJJJJJHTOJHKK.",
    "KKHOTTTTTDDDkKKKKKKKKKkDDDTTTTTTHHJJJJJJJJJJJHHTOJHKK.",
    "KKHOOTTTTTDDDDDKKKKKDDDDDTTTTTTTTHHJJJJJJJJJHHTOOJHKK.",
    "KKHJOOTTTTTTDDDDDDDDDDDTTTTTTTTTTTHHHJJJJJHHHTOOJJHKK.",
    "KKKHJOOOOOOOOOODDDDDOOOOOOOOOOOOOOOHHHHHHHHHOOOJJHKKK.",
    ".KKKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHOOOOOJJHKKK..",
    "..KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK...",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const knob = { x: 30, y: 32, rows: [
    ".....KKKKK.....",
    "...KKBBBBBK....",
    "..KSAAAKKSBK...",
    ".KSAAAAKKSSBK..",
    ".KAACCCKKSSBBK.",
    "KSSACCCKKSSSBK.",
    "KSSSAAAKKSSSBDK",
    "KSSSSSSKKSSSBDK",
    "KDSSSSSKKSSBBDK",
    ".KSSSSSSSSSBDK.",
    ".KDSSSSSSSBDDK.",
    "..KDDBBBBBDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
  ] };

  const wave = { x: -1, y: -3, rows: [
    "....K......",
    "..KKQK.....",
    ".KQQXQKK...",
    "KQXXXXXQK..",
    ".KQXXXXXQK.",
    "..KQXXXXQK.",
    "...KKXXXXQK",
    ".....KXXXQK",
    ".....KQXQQK",
    "......KQQK.",
    "......KQK..",
    ".......K..."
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
    const t = frame % 60;
    const k = (t + 21) % 60;
    const tune = Math.min(1, Math.max(0, (k - 3) / 20), Math.max(0, (58 - k) / 12));
    paint(radio);
    const x = 31 + Math.round(11 * tune);
    for (let y = 24; y <= 28; y++) span(x, y, 2, "R");
    tilt(knob, 37, 39, 2.3 * tune - 1.15);
    if (k > 20 && k < 46) {
      const age = (k - 21) % 12;
      for (let i = 0; i < 3; i++) {
        if (age > i * 2) paint(wave, 15 + 4 * i, 11 - i * 4);
      }
      disk(15, 34, age < 6 ? 5 : 4, "D");
      disk(15, 34, age < 6 ? 3 : 2, "B");
    }
    return canvas;
  };
})();
return pocketradio_16bit;
},
function(){
const tugmeter_16bit = (() => {
  // 釣りの手応え　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    U: "#4db349", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7", a: "#202e63", c: "#258ee8"
  };

  const meter = { x: -2, y: -2, rows: [
    "..........................KKK..........................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".................KKKKKKKKKKSKKKKKKKKKK.................",
    "...............KKKKKSSSSSSSSSSSSSSSKKKKK...............",
    ".............KKKKKSSSSSSSSSBSSSSSSSSSKKKKK.............",
    "...........KKKKKSSSSSBBBBBBKBBBBBBSSSSSKKKKK...........",
    "..........KKKKSSSSBBBKKKKKKGKKKKKKBBBSSSSKKKK..........",
    ".........KKKSSSSBBKKKGGGGGGKGGGGGGKKKBBSSSSKKK.........",
    "........KKKSSSSBKKKUUKGGGGGKGGGGGKGGKKKBSSSSKKK........",
    ".......KKKSSSBBKKUUUUKGGGGGKGGGGGKGGGGKKBBSSSKKK.......",
    "......KKKSSSBBKKUUUUUGGGGGGKGGGGGGGGGGGKKBBSSSKKK......",
    ".....KKKSSSBKKUKUUUUUUKGGGGGGGGGKGGGGGGKGKKBSSSKKK.....",
    ".....KKSSSBKKUUUKUUUUUGGGGGGGGGGGGGGGGKGRRKKBSSSKK.....",
    "....KKKSSBBKUUUUUKUUUUGGGGGGGGGGGGGGGKGRRRRKBBSSKKK....",
    "....KKSSSBKUUUUUUUUUUUUGGGGDGGGGGGGGGGRRRRRRKBSSSKK....",
    "...KKKSSBKKKUUUUUUUUUUDDDDDDDDDDDGGGGRRRRRRKKKBSSKKK...",
    "...KKSSBKKUUKUUUUUUUUDDaaaaaaaaaDDGGGRRRRRKRRKKBSSKK...",
    "..KKKSSBKUUUUKUUUUUDDaaaaaaaaaaaaaDDRRRRRKRRRRKBSSKKK..",
    "..KKSSBKKUUUUUUUUUDDaaaaaaaaaaaaaaaDDRRRRRRRRRKKBSSKK..",
    ".KKKSSBKUUUUUUUUUDDaaaaaaaaaaaaaaaaaDDRRRRRRRRRKBSSKKK.",
    ".KKSSSBKUUUUUUUUUDaaaaaaaaaaaaaaaaaaaDRRRRRRRRRKBSSSKK.",
    ".KKSSBKUKKUUUUUUDaaaaaaaaaaaaaaaaaaaaaDRRRRRRKKRKBSSKK.",
    ".KKSSBKUUUUKUUUDDaaaaaaaaaaaaaaaaaaaaaDDRRRKRRRRKBSSKK.",
    ".KKSSBKUUUUUUUUDaaaaaaaaaaaaaaaaaaaaaaaDRRRRRRRRKBSSKK.",
    ".KKSSBKUUUUUUUUDaaaaaaaaaaaaaaaaaaaaaaaDRRRRRRRRKBSSKK.",
    ".KKSSBKUUUUUUUUDaaaaaaaaaaaaaaaaaaaaaaaDRRRRRRRRKBSSKK.",
    "KKKSSBKUUUUUUUUDaaaaaaaaaaaaaaaaaaaaaaaDRRRRRRRRKBSSKKK",
    "KKSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSKK",
    "KKKBCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBSSSCCCCCCCCCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const pointer = { x: 20, y: 3, rows: [
    ".....K.....",
    "....KKK....",
    "....KKK....",
    "....KWK....",
    "...KKWKK...",
    "...KKWKK...",
    "...KKWKK...",
    "...KKWKK...",
    "...KWWWK...",
    "..KKWWWKK..",
    "..KKWWWKK..",
    "..KKWWWKK..",
    "..KKWWWKK..",
    "..KKWWWKK..",
    "..KKWWWKK..",
    ".KKKWWWKKK.",
    ".KKWWWWWKK.",
    ".KKWWWWWKK.",
    ".KKWWWWWKK.",
    ".KKWWWWWKK.",
    "KKKWWWWWKKK",
    "KKKKKKKKKKK",
    "KKKKKKKKKKK",
    ".KKKKKKKKK."
  ] };

  const hub = { x: 19, y: 19, rows: [
    ".....KKK.....",
    "..KKKOOOKK...",
    ".KGGGGGGGOK..",
    ".KGYYYYYGOOK.",
    "KGGYYYDYGGOK.",
    "KGGYYDDDGGOHK",
    "KGGGDDDDDGOHK",
    "KHGGGDDDGOOHK",
    ".KGGGGDGGOHK.",
    ".KHHHOOOHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const fish = { x: 11, y: 34, rows: [
    "...............KKKKKKK........",
    ".K..........KKKZZZZZZZKKK.....",
    "KaKK.......KZXXXXXXXXXZZZK....",
    "KaaaK.....KXzzzzzzzXXXXXZZK...",
    ".KaaaKK..KXzzzzzzzzzXXXXXZZK..",
    ".KacaaaKKXzzzzzzzzzzzXKKXXZZK.",
    ".KacccaaKXXzzzzzzzzzXKWWKXZZK.",
    "..KaccccQXXXzzzzzzzXXKWWKXZZQK",
    "..KaccccQXXXXXXZZZXXXKBBKXZZQK",
    "..KaccccQXXZZZZZZZXXXXKKXXCCQK",
    ".KaacccaaQXCZZZZZXXXXXXCCCCQK.",
    ".KacccaaaQQXCZZZZXXXCCCCCCCQK.",
    ".KaccaaaaaQQZXCZCCCCCCCCCCQK..",
    ".KacaaaaKKKQQQQZCCCCCCCCCQK...",
    "KaaaaaKK...KKQQQQQCCCCQQKK....",
    "KaaKKK.......KKKQQQQQKKK......",
    ".KK.............KKKKK........."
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
    const k = (t + 32) % 60;
    const tension = Math.min(1, Math.max(0, k / 17), Math.max(0, (31 - k) / 10));
    const angle = -.88 + tension * 2.14 + (k < 31 ? .17 * Math.sin(k * 1.7) : 0);
    paint(meter);
    tilt(pointer, 25, 25, angle);
    paint(hub);
    const hop = Math.min(1, Math.max(0, (k - 31) / 16));
    tilt(fish, 27, 42, -.34 * Math.sin(hop * Math.PI * 2), 0, -Math.round(8 * Math.sin(hop * Math.PI)));
    if (k >= 31 && k <= 41) shine(12, 14, 2, "W");
    return canvas;
  };
})();
return tugmeter_16bit;
},
function(){
const chatpin_16bit = (() => {
  // 固定する　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", Y: "#fff28a"
  };

  const chat = { x: -1, y: 10, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK......",
    ".....KKKSWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCSKKK.....",
    "....KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSKKK....",
    "...KKKSAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAASSKKK...",
    "..KKKSAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAASSKKK..",
    ".KKKSAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAASSKKK.",
    "KKKSAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAASSKKK",
    "KKBAAAAWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAASBKK",
    "KKBAAAWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAASBKK",
    "KKBAAWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAASBKK",
    "KKBAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAASBKK",
    "KKBAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAASBKK",
    "KKBSAAAAAWWWWWCCCCCCCCCCCCCCCCWWWWWWWWWWAAAAASSBKK",
    "KKKBSAAASSWWWWCCCCCCCCCCCCCCCCWWWWWWWWWAAAAASSBKKK",
    ".KKKBSAASCWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAASSBKKK.",
    "..KKKBSASCWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAASSBKKK..",
    "...KKKBSSCWWWWWWWWCCCCCAAAAAAAAAAAAAAAAAASSBKKK...",
    "....KKKBSCCWWWWWWCCCCCSSAAAAAAAAAAAAAAAASSBKKK....",
    ".....KKKSCCWWWWWCCCCSSSSSSSSSSSSSSSSSSSSSBKKK.....",
    "......KKSCCWWWWCCCCSSBBBBBBBBBBBBBBBBBBBBKKK......",
    "......KKSCCWWWCCCSSSKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKSCCWWCCCSSKKKKKKKKKKKKKKKKKKKKKKKK........",
    "......KKSCCWCCCSSKKKK.............................",
    "......KKSCCCCSSKKKK...............................",
    "......KKSCCCSSKKKK................................",
    "......KKSCSSKKKK..................................",
    "......KKSSSKKKK...................................",
    "......KKSKKKK.....................................",
    "......KKKKKK......................................",
    ".......KKK........................................"
  ] };

  const pin = { x: 23, y: 0, rows: [
    "...............KKKKK..............",
    "..............KMRPPMK.............",
    "..............KMRPPPMK............",
    "..............KMRRWWWMK...........",
    "..............KMMRWWWPMK..........",
    "..............KMMMRRPPPMK.........",
    "...............KMMMRRPPPMK........",
    "..............KMMMMMRRPPPMK.......",
    ".............KMMERMMMRRPPPMK......",
    ".....KKKKKKKKMMEERPMMMRRPPRMK.....",
    "....KMMMMMMMMMEERPPPMMMRRRRRMK....",
    "...KMEEEEEEEEEERPPPPPMMMRRRRRMK...",
    "..KMMMPPERRRRRRPPPPPRRMMMRRRRRMK..",
    "...KMMPPPERRRRPPPPPRREEMMMRRRRRMK.",
    "....KMMPPPEERRRPPPRREEMMMMMRRRRRMK",
    ".....KMMPPPEERRRPRREMMMKKMMMRRRRMK",
    "......KMMPPPEERRRREMMMK..KMMMRRRMK",
    ".......KMMPPPEEEREMMMK....KMMMMMMK",
    "........KMMPPPEEEEMMK......KMMMMMK",
    ".........KDMPPPEEEMMK.......KKKKK.",
    "........KDCDMPPPEEEMK.............",
    ".......KDCDDDMPPMEEMK.............",
    "......KDCDDDKKMMMMEMK.............",
    ".....KDCDDDK..KMMMMMK.............",
    "....KDCDDDK....KMMMMK.............",
    "...KDCDDDK......KKMMK.............",
    "..KDCDDDK.........KK..............",
    ".KDCDDDK..........................",
    "KDCDDDK...........................",
    "KDDDDK............................",
    "KDDDK.............................",
    ".KKK.............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const t = frame % 54;
    const k = (t + 21) % 54;
    const d = Math.round(6 * Math.max(0, Math.min(1, (13 - k) / 5), Math.min(1, (k - 42) / 7)));
    const wobble = k >= 13 && k < 35 ? .24 * Math.sin((k - 13) * Math.PI / 5) * (35 - k) / 22 : 0;
    tilt(chat, 25, 28, wobble);
    paint(pin, d, -d);
    if (k >= 13 && k < 18) shine(24, 29, 3, "Y");
    return canvas;
  };
})();
return chatpin_16bit;
}
]);
