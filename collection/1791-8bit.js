window.pixelBatch("1791-8bit",[
function(){
const analogstick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#def3ff", B: "#4b5b91", D: "#32305b", W: "#ffffff",
    K: "#191837", A: "#accafa", S: "#738ec5", n: "#9af4ff",
    b: "#1252ba", c: "#108cf1", d: "#40cdff"
  };
  const socket = [
    ".....CCCCCCC.....",
    "...CCBBBBBBBCC...",
    ".CCBDDDDDDDDDBCC.",
    "CWBDKKKKKKKKKDBAC",
    "CWDDKKKKKKKKKDDAC",
    "CCDBBBBBBBBBBBDAC",
    "SAWBBBBBBBBBBBAAS",
    ".SAACBBBBBBBCAAS.",
    "..BSAACCCCCAASB..",
    "....BBSSSSSBB....",
    "......DDDDD......"
  ];
  const pad = [
    "...nnnnn...",
    ".nWWnnnnnn.",
    "nnbbbbbbccn",
    "ncdddddddcd",
    "ccdbdbdbdcd",
    "bcdddddddcb",
    ".bcccccccb.",
    "...bbbbb..."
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
    const radius = pulse(t, 3, 14, 48, 59);
    const angle = 2 * Math.PI * Math.max(0, Math.min(1, (t - 14) / 34));
    const x = 8 + Math.round(2.4 * radius * Math.cos(angle));
    const y = 5 + Math.round(1.65 * radius * Math.sin(angle));
    paint(socket, 0, 6);
    line(6, 9, x - 2, y - 1, "D", 5);
    line(7, 12, x - 1, y, "B");
    paint(pad, x - 5, y - 3);
    return canvas;
  };
})();
return analogstick_8bit;
},
function(){
const leaderboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffed76", G: "#ffc523", W: "#fffefb", A: "#abc4e5",
    C: "#daeefe", S: "#788eb7", O: "#d97a12", I: "#ffe1ab",
    J: "#ad531d", T: "#f79f2a"
  };
  const star = [
    "...Y...",
    "..YYG..",
    "YYWYYYG",
    ".GYYYG.",
    "..YGG..",
    ".GG.GG."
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
    const t = frame % 56;
    const grow = pulse(t, 0, 11, 35, 53);
    const central = pulse(t, 4, 16, 36, 55);
    const left = 16 - Math.round(6 * (.73 + .27 * grow));
    const right = 16 - Math.round(5 * (.74 + .26 * grow));
    const top = 16 - Math.round(8 * (.72 + .28 * central));
    dot(0, left, "A", 6, 17 - left);
    dot(0, left, "C", 6);
    dot(0, 16, "S", 6);
    dot(11, right, "O", 6, 17 - right);
    dot(11, right, "I", 6);
    dot(11, 16, "J", 6);
    dot(5, top, "G", 7, 17 - top);
    dot(5, top, "Y", 7);
    dot(6, top + 1, "Y", 1, 15 - top);
    dot(5, 16, "T", 7);
    const y = 5 - Math.round(2 * central + 2 * pulse(t, 10, 16, 17, 22) + .75 * pulse(t, 21, 25, 26, 30));
    paint(star, 5, y - 1);
    if (t > 12 && t < 21) spark(7, y + 1);
    return canvas;
  };
})();
return leaderboard_8bit;
},
function(){
const crouch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#40cdff", W: "#ffffff", c: "#108cf1", b: "#1252ba"
  };
  const head = [
    ".ddd.",
    "dWdcc",
    "dcccc",
    "ccccb",
    ".bbb."
  ];
  const shoe = [
    ".ccc",
    "bbbb"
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
    const t = frame % 60;
    const squat = pulse(t, 3, 18, 31, 47);
    const hipX = 7 - Math.round(2.5 * squat);
    const hipY = 9 + Math.round(2.6 * squat);
    const shoulderX = 8 + Math.round(.65 * squat);
    const shoulderY = 5 + Math.round(4 * squat);
    const hx = 9 + Math.round(2 * squat);
    const hy = 2 + Math.round(4 * squat);
    for (const side of [1, -1]) {
      const foot = side > 0 ? 10 : 5;
      const knee = (side > 0 ? 9 : 6) + Math.round(3 * squat);
      const y = 12 + Math.round(squat * .6);
      const ink = side > 0 ? "b" : "c";
      line(knee - 1, y, foot - 1, 15, ink, 2);
      line(hipX - 1, hipY - 1, knee - 1, y - 1, ink, 2);
      paint(shoe, foot - 1, 15);
    }
    line(hipX - 1, hipY - 1, shoulderX - 1, shoulderY - 1, "c", 3);
    line(hipX - 1, hipY, shoulderX - 1, shoulderY, "d");
    paint(head, hx - 2, hy - 2);
    const ex = 6 + Math.round(squat * 4.5);
    const ey = 7 + Math.round(squat * 2.3);
    line(shoulderX, shoulderY, ex, ey, "b", 2);
    line(ex, ey, ex + 3, ey, "d", 2);
    dot(ex, ey + 1, "c", 4);
    return canvas;
  };
})();
return crouch_8bit;
},
function(){
const sleepstatus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe55c", I: "#fff49d", G: "#ffb91e", K: "#191837",
    P: "#ff8a79", O: "#ec8215", H: "#773520", d: "#40cdff",
    n: "#9af4ff", W: "#ffffff", c: "#108cf1", C: "#def3ff",
    b: "#1252ba"
  };
  const face = [
    ".....YYYYY.....",
    "...YYYYYYYYY...",
    "..YIIYYYYYYYG..",
    ".YIIYYYYYYYYYG.",
    ".YIYYYYYYYYYYG.",
    "YYYYYYYYYYYYYGG",
    "YYKYYKYYYKYYKGG",
    "GYYKKYYYYYKKYGG",
    "GYYYYYYYYYYYGGG",
    "GPPYYYYOYYYPPGG",
    ".GGGYYGHYGGGGO.",
    ".GGGGGHHHGGGGO.",
    "..OGGGGHGGGGO..",
    "...OOGGGGGOO...",
    ".....OOOOO....."
  ];
  const bubble = [
    "...ddd..",
    "..dnWWd.",
    ".dnnWndd",
    ".dnnnddc",
    "dddddcdc",
    ".cddCCc.",
    "..bbbb.."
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
    const t = frame % 48;
    paint(face, 0, 1);
    const breathe = pulse(t, 0, 15, 19, 39);
    const swell = .44 + .35 * breathe;
    stretch(bubble, 0, 5, swell, swell, 9 + Math.round(breathe * 1.3), 11 + Math.round(.7 * breathe));
    line(8, 11, 10 + Math.round(breathe), 12, "b");
    line(8, 10, 10 + Math.round(breathe), 11, "n");
    if (breathe > .56) dot(7, 12, "P");
    return canvas;
  };
})();
return sleepstatus_8bit;
},
function(){
const vibrate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#accafa", B: "#4b5b91", n: "#9af4ff", d: "#40cdff",
    c: "#108cf1", b: "#1252ba", S: "#738ec5"
  };
  const phone = [
    ".AAAAA.",
    "BnnnddB",
    "BnnddcB",
    "BnddccB",
    "BddcccB",
    "BddcccB",
    "BdccccB",
    "BdcccbB",
    "BccccbB",
    "BcccbbB",
    "BcccbbB",
    "BccbbbB",
    "BbbbbbB",
    "BBBSBBB",
    ".BBBBB."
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
    const t = frame % 40;
    const level = pulse(t, 0, 5, 7, 12) + pulse(t, 14, 19, 22, 27);
    const shake = Math.round(1.1 * level * Math.sin(t * Math.PI * .75));
    const spread = Math.round(level);
    for (const side of [-1, 1]) {
      for (let j = -4; j <= 4; j++) {
        const dx = Math.abs(j) > 2 ? 6 : 7;
        dot(8 + side * (dx + spread), 8 + j, Math.abs(j) < 3 ? "n" : "b");
        if (Math.abs(j) <= 2) {
          dot(8 + side * ((Math.abs(j) === 2 ? 4 : 5) + spread), 8 + j, "d");
        }
      }
    }
    paint(phone, 5 + shake, 1);
    return canvas;
  };
})();
return vibrate_8bit;
},
function(){
const notificationsoff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#accafa", C: "#def3ff", S: "#738ec5", W: "#ffffff",
    B: "#4b5b91", R: "#fa3447", E: "#c31838", P: "#ff8a79"
  };
  const bell = [
    ".......AAA.....",
    "......AC.AA....",
    "......A..SA....",
    "....ACCCCCA....",
    "...ACCCCCCAAS..",
    "...CWWCCCAAAS..",
    "..ACWCCCCAAAAS.",
    "..ACWCCCCAAAAS.",
    "..ACWCCCCAAAAS.",
    "..ACCCCCCAAAAS.",
    "..ACCCCCCAAAAS.",
    ".ACCCCCCCAAAAAS",
    ".BBBBBBBBBBBBBB",
    ".AAAAAAAAAAAAAS",
    "..BBBBBBBBBBBB.",
    "......SSSSS....",
    ".......BBB....."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 44;
    const ring = t < 12 ? Math.sin(t * Math.PI / 5) * (1 - t / 13) : 0;
    bend(bell, 0, 0, j => -(j - 3) * .11 * ring);
    const block = pulse(t, 2, 13, 31, 42);
    const radius = Math.round(7 * (.77 + .23 * block));
    for (let i = -radius; i <= radius; i++) {
      dot(8 + i, 8 + i, "R", 2);
      dot(8 + i, 9 + i, "E");
    }
    dot(8 - radius, 8 - radius, "P");
    return canvas;
  };
})();
return notificationsoff_8bit;
},
function(){
const unlink_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#accafa", W: "#ffffff", C: "#def3ff", S: "#738ec5",
    O: "#e67926", Y: "#fff18b"
  };
  const upper = [
    "....AAAA..",
    "...AWCCAA.",
    "..AWC..AA.",
    ".AWC....AA",
    ".SS.....CA",
    ".......CC.",
    "......CC..",
    ".....AS..."
  ];
  const lower = [
    "...CA....",
    "..WC.....",
    ".WC......",
    "WC.....AC",
    "AA....CC.",
    ".AA..CC..",
    ".AAAAA...",
    "..AAA...."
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
    const t = frame % 48;
    const release = pulse(t, 3, 11, 20, 37);
    const gap = Math.round(2 * release) - 1;
    const shift = Math.max(0, gap);
    const lift = Math.round(release);
    paint(upper, 6 + shift, 1 - lift);
    paint(lower, 1 - shift, 8 + lift);
    const burst = pulse(t, 6, 10, 14, 21);
    if (burst > 0) {
      for (const [dx, dy] of [[-3, -2], [-2, 2], [2, 3]]) {
        const x = 8 + Math.round(dx * .55);
        const y = 8 + Math.round(dy * .55);
        const u = 8 + Math.round(dx * (.6 + .72 * burst));
        const v = 8 + Math.round(dy * (.6 + .72 * burst));
        line(x, y, u, v, "O");
        dot(u, v, "Y");
      }
    }
    return canvas;
  };
})();
return unlink_8bit;
},
function(){
const lasso_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#40cdff", c: "#108cf1", b: "#1252ba", W: "#ffffff",
    A: "#accafa", B: "#4b5b91"
  };
  const loop = [
    ".....dcccd.......",
    "...dccbbbcccc....",
    "..cc.......bcccc.",
    ".cc...........bcc",
    "dc.............cc",
    "cc.............cb",
    "bc...........dcc.",
    ".cc.......dcccb..",
    "..cccb...cc......",
    "...bbc...cb......",
    ".........cc....cd",
    "..........ccddcc.",
    "...........bbbb.."
  ];
  const knot = [
    "......dd.",
    "..dddWWdd",
    "bbddddbbd",
    "..bbddddd",
    "....bbbb."
  ];
  const tip = [
    ".W.",
    "WAA",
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(loop, 0, 2);
    paint(knot, 3, 9);
    paint(tip, 14, 11);
    const points = [[3, 8], [3, 6], [4, 5], [6, 5], [8, 5], [10, 6],
      [12, 6], [13, 7], [11, 7], [9, 8], [7, 9], [5, 9], [3, 8]];
    const reveal = pulse(t, 0, 12, 35, 47);
    for (let i = 0; i < points.length - 1; i++) {
      if (reveal * 12 < i + 1) break;
      const [x, y] = points[i], [u, v] = points[i + 1];
      const f = t % 8 / 8;
      dot(Math.round(x + (u - x) * f), Math.round(y + (v - y) * f), "W");
    }
    return canvas;
  };
})();
return lasso_8bit;
},
function(){
const indent_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#40cdff", n: "#9af4ff", c: "#108cf1", b: "#1252ba",
    A: "#accafa", B: "#4b5b91"
  };
  const marker = [
    "d.....",
    "dn....",
    "dndd..",
    "ccddcc",
    "cccc..",
    "cb....",
    "b....."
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
    const t = frame % 44;
    const push = pulse(t, 4, 15, 19, 34);
    const shift = pulse(t, 6, 17, 23, 36);
    const width = Math.round(10 * (1 - .3 * shift));
    for (const y of [1, 13]) {
      dot(0, y, "A", 17);
      dot(0, y + 1, "B", 17);
      dot(0, y + 2, "B", 17);
    }
    for (const y of [5, 9]) {
      dot(17 - width, y, "A", width);
      dot(17 - width, y + 1, "B", width, 2);
    }
    paint(marker, Math.round(2 * push), 5);
    return canvas;
  };
})();
return indent_8bit;
},
function(){
const tableview_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#32305b", c: "#108cf1", d: "#40cdff", b: "#1252ba",
    A: "#accafa", C: "#def3ff", Z: "#079865", X: "#20df88",
    z: "#98ffbb", W: "#ffffff"
  };

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    dot(0, 0, "D", 16, 16);
    dot(0, 0, "c", 16, 3);
    dot(0, 0, "d", 16);
    dot(0, 2, "b", 16);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        dot(1 + col * 5, 4 + row * 4, row === 1 ? "A" : "C", 4, 3);
      }
    }
    const index = Math.floor(t / 6);
    const i = index % 3, j = Math.floor(index / 3);
    const x = 5 * (j === 1 ? 2 - i : i), y = 3 + j * 4;
    dot(x, y, "Z", 6, 5);
    dot(x + 1, y, "X", 4);
    dot(x + 1, y + 1, "z", 4, 3);
    dot(x + 1, y + 4, "X", 4);
    if (t % 6 < 3) {
      dot(x + 1, y + 1, "W", 2);
      dot(x + 1, y + 2, "W");
    }
    return canvas;
  };
})();
return tableview_8bit;
}
]);
