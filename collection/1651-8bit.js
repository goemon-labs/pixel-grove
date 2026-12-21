window.pixelBatch("1651-8bit",[
function(){
const carabiner_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#55cdff", c: "#198be8", W: "#fffefb", B: "#505478",
    b: "#1a54b2", A: "#abc4e5", S: "#788eb7", C: "#daeefe"
  };
  const bow = [
    "....ddddd....",
    "..ddddccccc..",
    ".dWd.....dcc.",
    ".dW........dc",
    "dd.........dc",
    "dc.........dc",
    "dc.........BB",
    "dc...........",
    "dc...........",
    "dc...........",
    "dc...........",
    "dc......ddc..",
    "dc......dcc..",
    "dd.....dcc...",
    ".dc...dcc....",
    ".ddddccc.....",
    "...ccb......."
  ];
  const pin = [
    "ABA",
    ".S."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const open = pulse(t, 4, 18, 25, 31) + .105 * pulse(t, 32, 34, 35, 39);
    paint(bow, 2, 0);
    const a = -.84 * open;
    const x = 10 + Math.round(3 * Math.cos(a) + 5 * Math.sin(a));
    const y = 11 + Math.round(3 * Math.sin(a) - 5 * Math.cos(a));
    line(10, 11, x, y, "S", 2);
    line(10, 11, x, y, "C");
    paint(pin, 10, 11);
    return canvas;
  };
})();
return carabiner_8bit;
},
function(){
const metalfile_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", S: "#788eb7", A: "#abc4e5", B: "#505478",
    W: "#fffefd", T: "#ff8650", O: "#cd4322", J: "#98291f"
  };
  const tool = [
    "............CS.",
    "..........CCSAS",
    ".........CASAAB",
    ".......CCSAASB.",
    "......CASAASB..",
    ".....CSAASB....",
    "....WAASBB.....",
    "..TOOSBB.......",
    ".OTOOJ.........",
    "OTOOJ..........",
    "OOJJ...........",
    ".JJ............"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const strokePhase = t * Math.PI / 10;
    const dx = Math.round(Math.sin(strokePhase));
    const dy = -Math.round(.68 * Math.sin(strokePhase));
    paint(tool, 1 + dx, 2 + dy);
    tool.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const distance = i - j - 2;
        if (distance > -2 && "SAC".includes(row[i]) && Math.abs(distance - (t % 20) * .625 + 1.6) <= .78) {
          dot(i + 1 + dx, j + 2 + dy, "W");
        }
      }
    });
    return canvas;
  };
})();
return metalfile_8bit;
},
function(){
const woodchisel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", C: "#daeefe", A: "#abc4e5", S: "#788eb7",
    T: "#f79f2a", O: "#d97a12", J: "#ad531d"
  };
  const chisel = [
    "......W.....",
    ".....CAWW...",
    ".....CAAAWW.",
    "....CAAAAASS",
    "....CAAAASS.",
    "...CAAAAAS..",
    "...CAAASS...",
    "..SAAASS....",
    "...SSSS.....",
    "...CA.......",
    "..TOOS......",
    ".TOOO.......",
    ".TOOO.......",
    "TOOOJ.......",
    "OOOJ........",
    "CCS.........",
    ".S.........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const lift = pulse(t, 3, 17, 19, 37);
    turn(chisel, 3, 13, .13 * lift, 5 - Math.round(lift), 13);
    if (t >= 12 && t < 25) {
      const v = t - 17;
      const x = Math.round(11.5 + .23 * v);
      const y = Math.round(2.6 + .18 * v);
      if (pulse(t, 11, 17, 19, 25) > .55) spark(x, y);
      else dot(x, y, "W");
    }
    return canvas;
  };
})();
return woodchisel_8bit;
},
function(){
const solderingiron_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#d97a12", H: "#883b20", I: "#ffe1ab", C: "#daeefe",
    A: "#abc4e5", a: "#1b2b61", S: "#788eb7", T: "#f79f2a",
    G: "#ffc523", B: "#505478", M: "#7a1536", R: "#f33743",
    P: "#ff7f7d", Y: "#ffed76"
  };
  const iron = [
    "................O",
    "..............OOH",
    "............IOOH.",
    "..........CAAHH..",
    ".........CAaS....",
    ".....TO.CAaS.....",
    "....aTGOSaS......",
    "...aBaOOOS.......",
    "..aBSaaOO........",
    ".aBSBaMa.........",
    "aBaaMOa..........",
    "aBaaOa...........",
    ".aa.............."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const heat = pulse(t, 3, 22, 28, 47);
    paint(iron, 0, 2);
    if (t > 1 && t < 32) {
      dot(4, 12, "R");
      dot(5, 11, "P");
    }
    iron.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ink = row[i];
        const d = i - j - 5;
        if (d > 0 && d <= 3 + 8 * heat && "HOI".includes(ink)) {
          dot(i, j + 2, ink === "H" ? "R" : ink === "I" ? "Y" : "G");
        }
      }
    });
    return canvas;
  };
})();
return solderingiron_8bit;
},
function(){
const adjustablecaliper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", S: "#788eb7", B: "#505478",
    c: "#198be8", b: "#1a54b2", Y: "#ffed76", D: "#35314e",
    W: "#fffefb"
  };
  const beam = [
    "A................",
    "CA...............",
    "CCA..............",
    "CCC..............",
    "CCCAAAAAAAAAAAAAA",
    "AAASBSBSBSBSBSBSB",
    "SSSSSSSSSSSSSSSSS",
    "CCA..............",
    ".CA..............",
    ".AA..............",
    "..A..............",
    "..A.............."
  ];
  const jaw = [
    "..A..",
    ".CA..",
    "CCA..",
    "CC...",
    "ccccc",
    "bYbbb",
    "bbbbb",
    "AAASA",
    "CA...",
    "AA...",
    "A....",
    "A...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const open = pulse(t, 2, 19, 23, 44);
    const dx = Math.round(5 * open);
    paint(beam, 0, 2);
    paint(jaw, 4 + dx, 2);
    const angle = open * Math.PI * 1.4;
    const u = Math.round(Math.cos(angle)), v = Math.round(Math.sin(angle));
    const x = 8 + dx;
    disc(x, 9, 1, "S");
    line(x - u, 9 - v, x + u, 9 + v, "D");
    dot(x + u, 9 + v, "W");
    return canvas;
  };
})();
return adjustablecaliper_8bit;
},
function(){
const screwnut_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#788eb7", A: "#abc4e5", C: "#daeefe", D: "#35314e",
    B: "#505478", W: "#fffefb"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    const turn = Math.round(4 * pulse(t, 6, 22, 28, 48));
    const angle = turn * Math.PI / 24;
    const rim = Array.from({ length: 6 }, (_, i) => {
      const a = angle + i * Math.PI / 3;
      return [Math.round(8 + 8 * Math.cos(a)), Math.round(6 + 5.4 * Math.sin(a))];
    });
    for (let i = 0; i < 3; i++) {
      const [x, y] = rim[i], [u, v] = rim[i + 1];
      const span = x - u;
      for (let k = 0; k <= span; k++) {
        const top = y + Math.round((v - y) * k / Math.max(1, span));
        dot(x - k, top, i === 0 ? "S" : "A", 1, 5);
        if (i === 1 && k === 0) dot(x - k, top, "C", 1, 5);
      }
    }
    for (let j = 0; j <= 12; j++) {
      const xs = [];
      for (let i = 0; i < 6; i++) {
        const [x, y] = rim[i], [u, v] = rim[(i + 1) % 6];
        if (j < Math.min(y, v) || j > Math.max(y, v)) continue;
        xs.push(y === v ? x : Math.round(x + (u - x) * (j - y) / (v - y)));
      }
      for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
        const dx = Math.abs(x - 8), dy = Math.abs(j - 6);
        if (dx * dx + 2 * dy * dy > 17) dot(x, j, "C");
        else if (j <= 5 || (dy < 2 && dx === 4)) dot(x, j, j === 5 ? "S" : "D");
        else if ((j === 6 || j > 7) && dx > 1) dot(x, j, "B");
      }
    }
    if (t >= 7 && t < 27) {
      const x = 4 + Math.round((t - 7) * .4);
      if (pulse(t, 6, 12, 20, 27) > .65) spark(x, 2);
      else dot(x, 2, "W");
    }
    return canvas;
  };
})();
return screwnut_8bit;
},
function(){
const doorhinge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#d97a12", Y: "#ffed76", G: "#ffc523", J: "#ad531d"
  };
  const left = [
    ".OOOOOO",
    "YGGGGGG",
    "YG..GGG",
    "YG..GGG",
    "YGGGGGG",
    "YGGGGGG",
    "YG..GGG",
    "YG..GGG",
    "YGGGGGG",
    "YGGGGGG",
    "YG..GGG",
    "YG..GGG",
    ".OOOOOO"
  ];
  const right = [
    "OOOOOO.",
    "GGGGGGO",
    "GGG..GO",
    "GGG..GO",
    "GGGGGGO",
    "GGGGGGO",
    "GGG..GO",
    "GGG..GO",
    "GGGGGGO",
    "GGGGGGO",
    "GGG..GO",
    "GGG..GO",
    "OOOOOO."
  ];
  const pivot = [
    "GGG",
    "YGO",
    "YGO",
    "YGO",
    "JJJ",
    "YGO",
    "YGO",
    "YGO",
    "JJJ",
    "YGO",
    "YGO",
    "YGO",
    "JJJ",
    "YGO",
    "YGO",
    "YGO",
    "OOO"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const fold = pulse(t, 2, 19, 23, 42);
    const width = 1 - .78 * fold;
    paint(left, 0, 2);
    if (fold > .2) dot(10 + Math.round(7 * width), 3, "J", 1, 12);
    stretch(right, 0, 6, width, 1 + .1 * fold, 10, 8 + Math.round(.62 * fold));
    paint(pivot, 7, 0);
    return canvas;
  };
})();
return doorhinge_8bit;
},
function(){
const paintcan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", B: "#505478", d: "#55cdff", c: "#198be8",
    A: "#abc4e5", C: "#daeefe", S: "#788eb7", n: "#bdffff",
    D: "#35314e"
  };
  const can = [
    "....WWWWWWW....",
    "..WWBBBBBBBWW..",
    ".WBBddddcccBBW.",
    "ACCddddccccccCA",
    ".AAddddddcccAA.",
    ".AACCAAAAAASSA.",
    ".AACCAAAAAASSA.",
    "SAACCAAAAAASSAS",
    ".AACCAAAAAASSA.",
    ".AACCAAAAAASSA.",
    ".AACCAAAAAASSA.",
    ".AACCAAAAAASSA.",
    ".AACCAAAAAASSA.",
    ".AACCAAAAAASSA.",
    ".AACCAAAAAASSA.",
    "..AAAAAAAAASS..",
    "....SSSSSSS...."
  ];
  const spill = [
    ".ndddccc",
    "ddnddddd",
    "ddddd.dd",
    ".dd...dc"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const swing = Math.sin(t * Math.PI / 28);
    const amount = pulse(t, 1, 19, 27, 48);
    paint(can, 1, 0);
    dot(7 + Math.round(2 * swing), 3, "n", 2);
    const drop = 9 + Math.round(2 * amount);
    dot(5, 5, "d", 2, drop - 5);
    dot(5, drop, "c", 2);
    paint(spill, 4, 4 + Math.round(.6 * swing));
    const bottom = 7 + Math.round(7 * (.87 - .29 * swing));
    for (const edge of [-1, 1]) {
      line(8 + 7 * edge, 7, 8 + 6 * edge, bottom - 2, "D");
      line(8 + 6 * edge, bottom - 2, 8 + 3 * edge, bottom, "D");
    }
    dot(5, bottom, "D", 7);
    return canvas;
  };
})();
return paintcan_8bit;
},
function(){
const pencilcase_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4dcfff", b: "#1552af", C: "#daefff", c: "#148cef",
    A: "#abc7ea", S: "#778fbf", a: "#15295e", W: "#ffffff",
    D: "#302d4f"
  };
  const pouch = [
    "..ddddddddddddd..",
    ".bdCCCCCCCCCCCdb.",
    "bcASASASASASASAbc",
    "bccddddddddcccccb",
    "bcccccccccccccccb",
    "bcccccccccccccccb",
    "bbbbbbbbbbbbbbbbb",
    ".bbbbbbbbbbbbbba.",
    "..aaaaaaaaaaaaa.."
  ];
  const pull = [
    "AS.",
    ".W.",
    "AAA",
    "ADA",
    ".AA"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const amount = pulse(t, 5, 23, 29, 48);
    const x = 13 - Math.round(9 * amount);
    paint(pouch, 0, 4);
    for (let u = x; u < 14; u++) {
      const gap = Math.round((14 - x) * .2 * Math.sin(Math.PI * (u - x) / (14 - x)));
      dot(u, 6, "a", 1, 1 + gap);
      dot(u, 7 + gap, u % 3 ? "A" : "S");
    }
    turn(pull, 1, 0, .36 * Math.sin(t * Math.PI / 15), x, 5);
    return canvas;
  };
})();
return pencilcase_8bit;
},
function(){
const draftingtriangle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#1552af", d: "#4dcfff", c: "#148cef", n: "#a6f2ff",
    W: "#ffffff"
  };
  const triangle = [
    "b..............",
    "dc.............",
    "dnb............",
    "dncd...........",
    "dnddb..........",
    "dnndcd.........",
    "dnndddb........",
    "dnn.ddcd.......",
    "dnn..dddb......",
    "dnn...ddcd.....",
    "dnn....dddb....",
    "dnn.....ddcd...",
    "dnndddddddddb..",
    "dnnnnnnnnnnncd.",
    "bbbbbbbbbbbbbbb"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const angle = .07 * pulse(t, 5, 17, 20, 38);
    turn(triangle, 0, 14, angle, 1, 15);
    if (t > 2 && t < 36) {
      const u = (t - 2) / 34;
      const x = 1 + 12 * u, y = x - 14;
      const px = 1 + Math.round(x * Math.cos(angle) - y * Math.sin(angle));
      const py = 15 + Math.round(x * Math.sin(angle) + y * Math.cos(angle));
      spark(px, py);
    }
    return canvas;
  };
})();
return draftingtriangle_8bit;
}
]);
