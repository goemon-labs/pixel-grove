window.pixelBatch("1221-8bit",[
function(){
const protractor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#9afaff", a: "#183783", x: "#8addffce", b: "#196da1",
    c: "#128fea", d: "#2d99db", W: "#fffef9", C: "#dbf1ff"
  };
  const arc = [
    "......nnann......",
    "....nnxxaxxbb....",
    "...nbxxxaxxxxn...",
    "..nxxaxxxxxaxxb..",
    ".nxbxx.....xxbxb.",
    ".naxx.......xxab.",
    "nxxx.........xxxb",
    "nax...........xab",
    "nnnnnnnncnnnnnnnn",
    "ddddddddddddddddd"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const a = Math.PI * pulse(t, 3, 42, 52, 53);
    arc.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        let ink = row[x];
        if (ink === ".") continue;
        if (t > 3 && t < 43 && ink !== "a") {
          const offset = Math.abs(Math.atan2(8 - j, 8 - x) - a);
          if (offset < .17) ink = offset < .095 ? "W" : "C";
        }
        dot(x, j + 3, ink);
      }
    });
    return canvas;
  };
})();
return protractor_8bit;
},
function(){
const artpalette_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffc779", T: "#e99147", O: "#c36b32", R: "#f43c49",
    G: "#ffcf17", U: "#2ac953", c: "#0c70ed", h: "#9c6cfa",
    W: "#fffefd"
  };
  const wood = [
    "......IIIIII.....",
    "....IIIIIIIIIT...",
    "..IIIIIIIIIIIIT..",
    ".IIIIIIIITTTTTTT.",
    ".IIIITTTTTTTTTTTO",
    "IIIIITTTTTTTTTTTO",
    "IIITTTTTTTTTTTTTO",
    "TTTOOOTTTTTTTTTOO",
    "TTO...OTTTTTTTOO.",
    ".TO...OTTOOOOOO..",
    ".TTOOOTTTO.......",
    "..TTTTTTO........",
    "....OOOO........."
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
    const t = frame % 60;
    paint(wood, 0, 2);
    const colors = ["R", "O", "G", "U", "c", "h"];
    [[3, 8], [6, 6], [10, 5], [13, 7], [14, 10], [10, 11]].forEach(([x, y], i) => {
      const k = t - i * 7;
      const lift = pulse(k, 3, 7, 8, 13);
      const dip = pulse(k, 0, 2, 2, 4) + pulse(k, 12, 14, 14, 18);
      const swell = lift - dip * .48;
      const h = 2 + Math.round(swell * 1.25);
      dot(x - 1, y - h + 1, colors[i], 3, h);
      if (h > 1) dot(x, y - h, colors[i]);
      if (h === 3) dot(x, y - h + 1, "W");
      else if (h === 2 && i === 1) dot(x, y - 1, "G");
    });
    return canvas;
  };
})();
return artpalette_8bit;
},
function(){
const crayon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3745", P: "#ff7371", E: "#cd1737", I: "#ffada0",
    M: "#9b1136"
  };
  const wax = [
    "............RR.",
    "..........PRRRE",
    ".........IPRREE",
    "........IMMRREE",
    ".......IIPMMRE.",
    "......IIPPRMM..",
    ".....IIPPRRE...",
    "....IIPPPRE....",
    "...IIPPPRE.....",
    "..IMPPPRE......",
    ".PPMMPRE.......",
    "IPPRMME........",
    ".RPPRE.........",
    "..RRE..........",
    "...E..........."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const roll = Math.round(.87 * Math.sin(t * Math.PI / 22));
    paint(wax, 1 + roll, 1 + roll);
    const seam = Math.round(1.25 * Math.sin(t * Math.PI / 22));
    const x = 5 + seam + roll, y = 10 + seam + roll;
    line(x, y, x + 5, y - 5, "E");
    line(x, y + 1, x + 5, y - 4, "R");
    return canvas;
  };
})();
return crayon_8bit;
},
function(){
const backpack_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#4a537e", b: "#1646a0", c: "#1077d7", d: "#32b9ff",
    a: "#0e2452", A: "#99bce6", K: "#221a33", W: "#fffef9"
  };
  const bag = [
    "......BBBBB......",
    ".....B.....B.....",
    "....bccdddccb....",
    "...bcdddddcccb...",
    "..bccbbbbbbbccb..",
    ".BbcbcccccccbcbB.",
    ".BbcbcccccccbcbB.",
    ".BbcbcccccccbcbB.",
    ".BbacccccccccabB.",
    ".BbacdddddddcabB.",
    "bbbacAAAAAABcabbb",
    "bbbaccccccBccabbb",
    "bbbacccccccccabbb",
    "bbbabcccccccbabbb",
    "aaabbbbbbbbbbbaaa",
    "...abbbbbbbbba...",
    "....aaaaaaaaa...."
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
    const t = frame % 64;
    const open = pulse(t, 4, 22, 32, 51);
    const x = Math.round(12 - open * 8);
    const arc = i => 4 + Math.max(0, i - 11, 5 - i);
    paint(bag, 0, 0);
    for (let i = x; i < 13; i++) {
      const y = arc(i);
      const gap = Math.round(1.5 * open * Math.sin(Math.PI * (i - x) / (13 - x)));
      dot(i, y, "K", 1, gap + 1);
      if (gap) dot(i, y + gap + 1, "B");
    }
    const swing = Math.sin(t * Math.PI / 6) * Math.min(1, 5 * open, 5 - 5 * open);
    dot(x, arc(x), "W");
    dot(x + Math.round(swing), arc(x) + 1, "A", 1, 2);
    return canvas;
  };
})();
return backpack_plain_8bit;
},
function(){
const suitcase_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#515778", A: "#abc2df", O: "#e45e18", I: "#ffcb63",
    D: "#35314b", T: "#ff8b19", J: "#af3919"
  };
  const handle = [
    ".BBBBBBB",
    ".A.....A",
    ".A.....A",
    ".A.....A",
    ".A.....A",
    ".A.....A"
  ];
  const trunk = [
    "..OOOIIIIII..",
    ".DBBDTTTTTDDB",
    "JJOOTTTTTTTDD",
    "JJOJTIOTIOTTO",
    "JJOJTIOTIOTTO",
    "JDOJTIOTIOTTO",
    "JDOJTIOTIOTTO",
    "JJOJTIOTIOTTO",
    "JJOJTOOTOOTTO",
    "DBODDDTTTTTDD",
    ".BBDBBTTTTDBB",
    "..DD......DD.",
    "..DD......DD."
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
    const t = frame % 60;
    const low = pulse(t, 5, 10, 41, 46);
    const high = pulse(t, 14, 19, 32, 37);
    const extension = Math.round(1.25 * low + .9 * high);
    paint(handle, 3, 2 - extension);
    paint(trunk, 2, 4);
    return canvas;
  };
})();
return suitcase_8bit;
},
function(){
const desklamp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", B: "#515778", U: "#39ad32", L: "#91df38",
    N: "#18733a", C: "#daefff", Y: "#fff076", G: "#ffbd2b",
    F: "#fffbd0", W: "#fffef9"
  };
  const foot = [
    ".AB........",
    "..AB.......",
    "..AB.......",
    "...AB......",
    "...AB......",
    "....AB.....",
    "....AB.....",
    "..UUULLUU..",
    ".UUUUUUUUN.",
    "NNNNNNNNNNN"
  ];
  const shade = [
    ".LLLU....",
    "LLUULLU..",
    "UUUUUULLU",
    "NUUUUUNNN",
    ".NUUNN...",
    ".NNN.....",
    ".N......."
  ];
  const pivot = [
    ".A.",
    "ACA",
    ".B."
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
    const t = frame % 64;
    const aim = pulse(t, 5, 17, 39, 52);
    const drop = Math.round(1.65 * aim);
    const dx = Math.round(.9 * aim);
    const light = pulse(t, 14, 17, 39, 43);
    paint(foot, 0, 7);
    line(1, 6, 8 + dx, drop + 1, "B", 2);
    line(1, 6, 8 + dx, drop + 1, "A");
    paint(pivot, 0, 5);
    paint(shade, 7 + dx, drop);
    const edge = light < .28 ? "C" : light > .8 ? "Y" : "G";
    dot(11 + dx, 4 + drop, edge, 4);
    dot(10 + dx, 5 + drop, edge, 5);
    dot(11 + dx, 6 + drop, edge, 3);
    dot(12 + dx, 5 + drop, light > .28 ? "F" : "W", 2);
    return canvas;
  };
})();
return desklamp_8bit;
},
function(){
const baseballcap_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", a: "#143478"
  };
  const cap = [
    ".....bb......",
    "...cccdcc....",
    "..cdcbccccc..",
    ".bccbcccbccc.",
    "bcccbccccbccb",
    "bcccbccccbccb",
    "bbcbccccccbbb",
    "bbbbbbbcbbbbb",
    ".aaaaaaaabb..",
    "...aaaaa....."
  ];
  const brim = [
    "....ddcccc...",
    "..ddcccccccc.",
    ".dcccccbbbbbb",
    "aabbbbbbaaaa."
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
    const t = frame % 48;
    const flap = 3 * pulse(t, 4, 11, 13, 21) - 2 * pulse(t, 20, 24, 25, 31) + pulse(t, 30, 34, 34, 39);
    paint(cap, 0, 2);
    brim.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const move = Math.round((x - 1) * flap * .042);
        dot(4 + x, 8 + j + move, row[x]);
      }
    });
    return canvas;
  };
})();
return baseballcap_8bit;
},
function(){
const necktie_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#cd1737", R: "#fa3745", P: "#ff7371", M: "#9b1136"
  };
  const blade = [
    "...EEE...",
    "...RRE...",
    "...RRE...",
    "..PRRRE..",
    "..PRRRE..",
    "..RRRRE..",
    ".PRRRRRE.",
    ".PRRRRRE.",
    ".PRRRRRE.",
    "RRRRRRREE",
    "RRRRRRREE",
    ".ERRRRRE.",
    "..ERRRE..",
    "...ERE...",
    "....E...."
  ];
  const knot = [
    ".PRRRRRE.",
    "PPRRRRREE",
    ".RRRRRRE.",
    "..RREEE..",
    "...MMM..."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const sway = Math.round(5 * Math.sin(a) + Math.sin(a * 2));
    bend(blade, 4, 2, j => sway * .35 * (j / 14) ** 2);
    paint(knot, 4, 0);
    return canvas;
  };
})();
return necktie_8bit;
},
function(){
const sock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dee8fc", W: "#fffef9", A: "#acbad3"
  };
  const knit = [
    ".CWWWWWWC........",
    ".CWWWWWWC........",
    ".CWWWWWWC........",
    ".CWWWWWWC........",
    ".CWWWWWWC........",
    ".CWWWWWWC........",
    "CCCCCWWWC........",
    "CCCCCAWWWW.......",
    "ACCCCCWWWWWWWCC..",
    ".AACCCWWWWWWWCCCC",
    "...ACCCCWWWWWCCCC",
    ".....AACCCCCCCCA.",
    ".........AAAAAA.."
  ];
  const cuff = [
    "CWCWCWCWC",
    "CWCWCWCWC",
    "CWCWCWCWC",
    "AAAAAAAAA"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 52;
    const flex = pulse(t, 3, 14, 18, 30) + .4 * pulse(t, 29, 33, 36, 45);
    const rise = Math.round(3 * flex);
    knit.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const up = x < 10 ? 0 : x < 13 ? Math.round(flex) : Math.round(flex * 1.56);
        dot(x, j + 4 - up, row[x]);
      }
    });
    stretch(cuff, 4, 3, 1 + flex * .1, 1 + rise * .075, 5, 4);
    return canvas;
  };
})();
return sock_8bit;
},
function(){
const skirt_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#5975b5", b: "#32457f", B: "#292e5a", c: "#455fa2",
    A: "#91ace1"
  };
  const folds = [
    "....SbBbbBbbB....",
    "...bSbBbbBbbBb...",
    "...SbBSbbBbbbB...",
    "..bSbBSbbBcbbBb..",
    "..SbbBSbbBccbBb..",
    "..SbbBSbbBccbBb..",
    ".bSbBSbbbBccbbBb.",
    ".SbbBSbbbBbcbbBb.",
    ".SbbBSbbbBbcbbBb.",
    "SbbbBSbbbBbbbbBbB",
    "bbbbBbbbbBbbbbBbB",
    ".BBBBBBBBBBBBBBB."
  ];
  const waist = [
    "ASSSSbbbb",
    "bbbbbbbbb",
    "BBBBBBBBB"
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
    const t = frame % 54;
    const a = t * Math.PI / 27;
    const phase = Math.round(t * 12 / 54) * Math.PI / 6;
    folds.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const wave = Math.sin(phase - x * .36);
        const y = j < 9 ? 0 : Math.round(wave * .86);
        let ink = row[x];
        if (Math.cos(a - x / 3) > .73 && ink === "b") ink = "c";
        if (j === 9 && y === 1) dot(x, 4 + j, ink);
        dot(x, 4 + j + y, ink);
      }
    });
    paint(waist, 4, 1);
    return canvas;
  };
})();
return skirt_8bit;
}
]);
