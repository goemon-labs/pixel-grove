window.pixelBatch("1041-8bit",[
function(){
const kickscooter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#1989f2", A: "#98b0d6", b: "#174db2", R: "#fc3342",
    D: "#2b263a", d: "#69dbff", B: "#424560", W: "#fffef9"
  };
  const handle = [
    "cccAAAAccc",
    "bbb.AA.bbb",
    "....WA....",
    "....WA....",
    ".....WA...",
    ".....WA...",
    ".....WA...",
    ".....WA...",
    "......cc..",
    "......cc..",
    "......cc..",
    "......bb..",
    ".......A..",
    ".......A.."
  ];
  const deck = [
    ".RDD......ccc",
    "D..Addddddcbc",
    "..AAbbbbbbbb."
  ];
  const wheel = [
    ".DD.",
    "DBBD",
    "DBBD",
    ".DD."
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
    const t = frame % 48;
    const sway = Math.sin(t * Math.PI / 24);
    bend(handle, 6, 0, j => sway * (12 - j) / 12);
    paint(deck, 0, 11);
    for (const x of [1, 12]) {
      paint(wheel, x - 1, 13);
      const a = t * Math.PI / 8;
      const u = Math.round(.5 + .6 * Math.cos(a));
      const v = Math.round(.5 + .6 * Math.sin(a));
      dot(x + u, 14 + v, "W");
      dot(x + 1 - u, 15 - v, "A");
    }
    dot(13, 12, "W", 1, 2);
    return canvas;
  };
})();
return kickscooter_8bit;
},
function(){
const tricycle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb91d", R: "#fc3342", C: "#dcf1ff", D: "#2b263a",
    Y: "#ffec76", F: "#fff2ce", S: "#6b769b", W: "#fffef9"
  };
  const chassis = [
    "...........GG.",
    "......GGRRRRGG",
    ".........CC...",
    ".........CC...",
    ".G........C...",
    ".GGGGGG..RR...",
    "..GGGG..RRR...",
    "....R..RR.R...",
    "....RRRR......",
    "...RRRR.......",
    "..RRR.........",
    ".RR..........."
  ];
  const small = [
    ".DDD.",
    "DGGGD",
    "DGYGD",
    "DGGGD",
    ".DDD."
  ];
  const front = [
    "..DDD..",
    ".DFFFD.",
    "DFFFFFD",
    "DFFFFFD",
    "DFFFFFD",
    ".DFFFD.",
    "..DDD.."
  ];
  const guard = [
    "..RRRR.",
    ".RR...R"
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(small, 4, 10);
    paint(chassis, 0, 1);
    paint(small, 0, 11);
    paint(front, 10, 8);
    const angle = t * Math.PI / 12;
    for (let i = 0; i < 6; i++) {
      const a = angle + i * Math.PI / 3;
      line(13, 11, 13 + Math.round(2 * Math.cos(a)), 11 + Math.round(2 * Math.sin(a)), "S");
    }
    disc(13, 11, 1, "R");
    paint(guard, 9, 7);
    const x = 13 + Math.round(2 * Math.cos(angle));
    const y = 11 + Math.round(2 * Math.sin(angle));
    line(13, 11, x, y, "D");
    dot(x - 1, y, "G", 3);
    dot(13, 11, "W");
    dot(2 + Math.round(Math.cos(angle * 1.5)), 13 + Math.round(Math.sin(angle * 1.5)), "W");
    return canvas;
  };
})();
return tricycle_8bit;
},
function(){
const wheelchair_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", A: "#98b0d6", c: "#178ada", b: "#125195",
    C: "#dcf1ff", W: "#fffef9"
  };
  const seat = [
    "DDD............",
    "..Acb..........",
    "..Acb..........",
    "..AcbAAAA......",
    "...cb...A......",
    "...ccccccb.....",
    "...bbbbbbbA....",
    "...DDDDDDDAA...",
    "....A.....A.A..",
    "....AAAAAAA.A..",
    "..........A..A.",
    "..........A.AAA",
    "..........AA...",
    "..........DDD..",
    "..........DAD..",
    "..........DDD.."
  ];
  const rim = [
    "...DDDD...",
    "..DCCCCD..",
    ".DA....AD.",
    "DC......CD",
    "DC......CD",
    "DC......CD",
    "DC......CD",
    ".DA....AD.",
    "..DCCCCD..",
    "...DDDD..."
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
    const t = frame % 60;
    const travel = Math.round(1.4 * Math.sin(t * Math.PI / 30));
    const angle = t * Math.PI / 30;
    paint(seat, 1 + travel, 0);
    for (let i = 0; i < 5; i++) {
      const a = angle + Math.PI * 2 * i / 5;
      line(5 + travel, 12, 5 + travel + Math.round(.5 + 3.7 * Math.cos(a)), 11 + Math.round(.5 + 3.7 * Math.sin(a)), "A");
    }
    paint(rim, 1 + travel, 7);
    dot(5 + travel, 11, "D", 2, 2);
    dot(5 + travel, 11, "C");
    dot(12 + travel + Math.round(Math.sin(3 * angle)), 14 - Math.round(Math.cos(3 * angle)), "W");
    return canvas;
  };
})();
return wheelchair_8bit;
},
function(){
const skateboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#454255", D: "#272031", R: "#fc3342", A: "#98b0d6",
    W: "#fffef9", C: "#dcf1ff"
  };
  const deck = [
    "..............BDD",
    "...........DDDDDR",
    "DDD...DDDDDDDDRR.",
    "BDDDDDDDDDDRRR...",
    ".RRRRRRRRRR......",
    "..AA.....A......."
  ];
  const wheel = [
    "ACA",
    "CWA",
    ".BB"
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
    const pop = pulse(t, 5, 11, 14, 22);
    const bounce = .26 * pulse(t, 22, 25, 26, 32);
    const tilt = Math.round(5 * (pop + bounce));
    const rise = x => Math.round((x - 3) * tilt / 20);
    paint(wheel, 5, 9);
    paint(wheel, 12, 7 - rise(13));
    paint(wheel, 2, 10);
    paint(wheel, 10, 9 - rise(11));
    deck.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) dot(x, 5 + y - rise(x), row[x]);
    });
    return canvas;
  };
})();
return skateboard_8bit;
},
function(){
const stroller_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", A: "#98b0d6", C: "#dcf1ff", c: "#385da2",
    b: "#213771", a: "#10193d", B: "#424560", S: "#6b769b",
    W: "#fffef9"
  };
  const base = [
    "DDD.............",
    "..AC............",
    "...AC...........",
    "....A...........",
    "....AACCCCCCCccc",
    ".....bbbbbbbbbb.",
    "......cbbbbbbb..",
    ".......aaaaaa...",
    ".......A..CA....",
    "........ACA.....",
    ".......CA.AA....",
    "......CA...AA...",
    ".....CA.....AA.."
  ];
  const wheel = [
    ".DD.",
    "DBBD",
    "DCBD",
    ".DD."
  ];
  const hood = [
    "....bbbb.....",
    "..ccbbbbbb...",
    ".ccabbbcbbb..",
    ".ccabbbbbbbb.",
    "ccabbbbbbaaaa",
    "cabbbaaaa....",
    "baaaa........"
  ];
  const lining = [
    "...SSBBB..",
    "..SBBBBBB.",
    ".SBBBBBBBB",
    "BBBBBBBBBB",
    "BBBBBBB..."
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
    const t = frame % 72;
    const unfold = pulse(t, 4, 24, 38, 62);
    stretch(lining, 0, 5, .53 + .47 * unfold, .8 + .2 * unfold, 5, 7);
    paint(base, 0, 2);
    paint(wheel, 3, 13);
    paint(wheel, 11, 13);
    const width = .55 + .45 * unfold;
    stretch(hood, 0, 6, width, .92 + .08 * unfold, 4, 6);
    dot(7, 6, "W");
    return canvas;
  };
})();
return stroller_8bit;
},
function(){
const toothbrush_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", A: "#99bce6", C: "#dbf1ff", d: "#48d4fc",
    c: "#128fea", b: "#1957b7", n: "#9afaff"
  };
  const bristles = [
    "...WW..",
    "..WACW.",
    ".WWCWWA",
    "WWAWCA.",
    ".WWCA..",
    "..CA..."
  ];
  const handle = [
    "..............dd",
    ".............dcc",
    "............dcb.",
    "...........dcb..",
    "..........dcb...",
    ".........dc.....",
    ".......ddc......",
    ".....dddc.......",
    "....nddc........",
    "...ndcb.........",
    "..ndcbc.........",
    ".ndcbc..........",
    "ddcbc...........",
    "dccb............",
    ".bb............."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const brushOut = pulse(t, 2, 6, 8, 13) + pulse(t, 15, 19, 21, 26);
    const dx = Math.round(brushOut);
    const flex = pulse(t, 2, 5, 7, 10) - pulse(t, 8, 11, 13, 16)
      + pulse(t, 15, 18, 20, 23) - pulse(t, 21, 24, 26, 29);
    bend(bristles, 8 + dx, 1 - dx, j => -Math.max(0, 4 - j) * flex * .24);
    paint(handle, dx, 2 - dx);
    return canvas;
  };
})();
return toothbrush_8bit;
},
function(){
const toothpaste_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", A: "#99bce6", W: "#fffef9", c: "#128fea",
    d: "#48d4fc", X: "#24cab9", b: "#1957b7"
  };
  const tube = [
    "CCCCCCCCCCC",
    "ACACACACACA",
    ".CWWWWWWWA.",
    ".CWWWWWWWA.",
    ".CWWWWWWcc.",
    ".CWWWWddcA.",
    ".CWWddccCA.",
    ".cddccXWWA.",
    ".dccXWWWWA.",
    "..XWWWWWA..",
    "..CWWWWWA..",
    "..ACCCCCA..",
    "...AAAAA..."
  ];
  const lid = [
    ".ccccc.",
    "cddcccc",
    "ccccccb",
    "bbbbbbb"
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
    const squeeze = pulse(t, 4, 14, 21, 37);
    tube.forEach((row, y) => {
      const inset = Math.round(1.25 * squeeze * Math.max(0, 1 - Math.abs(y - 6) / 4));
      const width = row.length - 2 * inset;
      for (let i = 0; i < width; i++) {
        const u = Math.round(i * (row.length - 1) / (width - 1));
        dot(3 + i + inset, y, row[u]);
      }
    });
    paint(lid, 5, 13);
    return canvas;
  };
})();
return toothpaste_8bit;
},
function(){
const soap_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#ffdee1", u: "#ffbdc8", W: "#fffcfa", p: "#ef90a0"
  };
  const bar = [
    "........FFFFF....",
    "....FFFFuuuuuuu..",
    "..FWWuuuuuuuuuuF.",
    ".FuuuuuuppppuuuuF",
    "FuuuuuppuuuuFuuuF",
    "FuuuupuuuuuFuuuuF",
    "uFuuuuFFFFFuuuuFp",
    "uuFFuuuuuuuuFFFpp",
    "puuuFFFFFFuuuuupp",
    ".ppuuuuuuuuupppp.",
    "..ppppppppppp....",
    ".....pppp........"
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(bar, 0, 2);
    if (t < 34) {
      const shine = Math.round(t * .65);
      bar.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "F" && Math.round(j / 2) + i === shine) dot(i, 2 + j, "W");
        }
      });
    }
    const glint = Math.round(2 * pulse(t, 25, 30, 31, 38));
    if (glint === 1) dot(11, 6, "W");
    if (glint === 2) spark(11, 6);
    return canvas;
  };
})();
return soap_8bit;
},
function(){
const shampoo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", C: "#dbf1ff", A: "#99bce6", X: "#15c6ba",
    Z: "#027681", z: "#87f6de"
  };
  const pump = [
    "WWWWWWWWWW.",
    "CCCCCCCCCCC",
    "..WA.....AA",
    "..WA.......",
    "..WA......."
  ];
  const bottle = [
    "....XXXXX....",
    "....ZZZZZ....",
    "..zXXXXXXXZ..",
    ".zXXXXXXXXXZ.",
    "XzWXXXXXXXXXZ",
    "XWXXXXXXXXXXZ",
    "XWXXXXXXXXXXZ",
    "XzXXXXXXXXXXZ",
    "XXXXXXXXXXXXZ",
    "XXXXXXXXXXXXZ",
    "XXXXXXXXXXXXZ",
    ".XXXXXXXXXXZ.",
    "..ZZZZZZZZZ.."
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
    const press = pulse(t, 5, 10, 14, 26);
    paint(pump, 5, Math.round(2 * press));
    paint(bottle, 2, 4);
    return canvas;
  };
})();
return shampoo_8bit;
},
function(){
const toiletpaper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#deefff", W: "#fffef9", H: "#663727", J: "#995224",
    A: "#a1b4d4"
  };
  const roll = [
    "....CCCCC....",
    "..CWWWWWWWC..",
    ".WWWWHHHWWWW.",
    "WWWWHHHHHWWWW",
    "WWWWWJJJWWWWW",
    "CWWWWWWWWWWWC",
    "CCCAAAAAAACCA",
    "CWWCCCCCCCCAA",
    "CWWWWWWWCCCAA",
    "CWWWWWWWCCCAA",
    "CWWWWWWWCCCAA",
    "CWWWWWWWCCCAA",
    "CWWWWWWWCCCAA",
    ".CWWWWWWCCAA.",
    "..CCCCCCAAA..",
    "....AAAAA...."
  ];
  const sheet = [
    "......C.",
    ".....WC.",
    "...WWWC.",
    "AWWWWWC.",
    "AWWWWWC.",
    "AWWWWWC.",
    "AWWWWWC.",
    "AWWWWWW.",
    ".AWWWWW.",
    ".AWWWWWC",
    ".AWWWWCC",
    "..AWCCC.",
    "...CC..."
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
    paint(roll, 1, 0);
    const wave = pulse(t, 4, 16, 18, 33) + .48 * pulse(t, 33, 40, 42, 52);
    sheet.forEach((row, j) => {
      const tail = Math.max(0, j - 4) / 8;
      const x = 7 + Math.round(wave * 2 * tail ** 2);
      const lift = Math.round(wave * 2.3 * tail ** 2);
      const next = Math.max(0, j - 3) / 8;
      if (j < sheet.length - 1 && Math.round(wave * 2.3 * next ** 2) > lift) return;
      for (let i = 0; i < row.length; i++) dot(x + i, 4 + j - lift, row[i]);
    });
    return canvas;
  };
})();
return toiletpaper_8bit;
}
]);
