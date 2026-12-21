window.pixelBatch("1861-8bit",[
function(){
const marker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#ffffa6", Y: "#fbff3c", L: "#b2db00", G: "#ffd710",
    D: "#2e2735", B: "#505067", O: "#c88a09", S: "#7d8a9d",
    A: "#afc3e2"
  };
  const felt = [
    "...FY",
    "..YYL",
    "..YGG",
    "..G.."
  ];
  const barrel = [
    ".........DDDD.",
    ".........DBBBD",
    "........DFYDBD",
    ".......YFYYGDD",
    "......YFYYGGD.",
    ".....YFYYGGO..",
    "....YFYYGGO...",
    "...DFYYGGO....",
    "..DSDYGGO.....",
    ".DSSBDGO......",
    "DASBBBD.......",
    "DSBBBD........",
    ".DBDD.........",
    "..DD.........."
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
    const t = frame % 52;
    const swipe = pulse(t, 3, 22, 26, 43);
    const x = Math.round(2 * swipe);
    const press = Math.round(pulse(t, 1, 6, 22, 30));
    paint(felt, 10 + x - press, press);
    paint(barrel, x, 2 + press);
    return canvas;
  };
})();
return marker_8bit;
},
function(){
const chalk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffdf5", C: "#e2eef5", A: "#bbc8de", S: "#909bb8"
  };
  const stick = [
    "...........WWC..",
    "..........WWWCC.",
    ".........WWWCCCC",
    "........WWWCCWCA",
    ".......WWWCCCAA.",
    "......WWWCCCAA..",
    ".....WWCWCACS...",
    "....WWWCCCAAS...",
    "...WWWWCCAAS....",
    "..WWWACCAAS.....",
    ".WWWCCWAAS......",
    "WWWCCCAAS.......",
    "WCCWCAAS........",
    "CCCCAAS.........",
    ".CCAAS..........",
    "..ASS..........."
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
    const t = frame % 56;
    const write = pulse(t, 2, 19, 25, 46);
    const x = Math.round(write);
    const y = Math.round(.8 * Math.sin(t * Math.PI / 14) * write);
    paint(stick, x, 1 + y);
    for (let i = 0; i < 4; i++) {
      const age = t - 8 - 4 * i;
      if (age < 0 || age > 16) continue;
      const dx = Math.round(14 + .5 * i + .6 * Math.sin(age * .4 + i));
      const dy = 6 + Math.round(age ** 2 * .035);
      dot(dx, dy, i % 2 || age > 12 ? "C" : "W");
    }
    return canvas;
  };
})();
return chalk_8bit;
},
function(){
const correctiontape_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#99f3ff", W: "#fffcf5", X: "#45d3e0", Z: "#0a799b",
    C: "#dfefff", Q: "#12365c"
  };
  const shell = [
    "...nnnn.........",
    "..nWWWWWX.......",
    ".nWZZZZZWnnX....",
    ".XWZZZZZWCWWX...",
    "XWZZZZZZZCZZWZ..",
    "XWZZZZZZWZZZZWZ.",
    ".XWZZZZZWCZZWWWW",
    ".XWZZZZZWCCWZZ..",
    "..XWWWWWXZZZ....",
    "...ZZZZZ........"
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
    const slide = pulse(t, 4, 24, 27, 43);
    const x = Math.round(slide);
    const y = 3 + Math.round(pulse(t, 2, 10, 27, 37));
    paint(shell, x, y);
    for (const [cx, radius, speed] of [[4, 2, 2.8], [10, 1, -4.5]]) {
      for (let i = 0; i < 4; i++) {
        const angle = slide * speed + Math.PI * i / 2;
        const dx = Math.round(radius * Math.cos(angle));
        const dy = Math.round(radius * Math.sin(angle));
        line(x + cx, y + 5, x + cx + dx, y + 5 + dy, "n");
      }
      dot(x + cx, y + 5, "Q");
    }
    dot(x + 2, y + 2, "W", 2);
    dot(x + 12, y + 6, "W", 4);
    return canvas;
  };
})();
return correctiontape_8bit;
},
function(){
const stickynote_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffcd39", O: "#ce8020", I: "#ffe89a", T: "#f2a330",
    F: "#fffee0", Y: "#fff363"
  };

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
    const t = frame % 68;
    const reach = 2 + Math.round(5 * pulse(t, 4, 25, 37, 56));
    dot(0, 0, "G", 16, 15);
    dot(0, 15, "O", 16);
    dot(0, 14, "I", 15);
    dot(0, 13, "T", 16);
    dot(0, 0, "I", 15, 2);
    dot(1, 0, "F", 11);
    for (let y = 2; y <= 12; y++) {
      const cut = Math.max(0, reach - (12 - y));
      dot(0, y, "Y", 15 - cut);
      if (cut) dot(15 - cut, y, "T", Math.min(cut, 2));
    }
    for (let i = 0; i < reach; i++) {
      dot(15 - reach, 12 - i, "O", i + 1);
      if (i) dot(15 - reach, 12 - i, i < reach / 2 ? "I" : "F", i);
    }
    return canvas;
  };
})();
return stickynote_8bit;
},
function(){
const newspaper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffcec", C: "#d8d8dc", D: "#363247", B: "#565466",
    S: "#848395", A: "#b2b1b7"
  };
  const front = [
    ".WWWWWWWWWWWWWW",
    "CWWDDDDDDDDDDDW",
    "CWWBBBBBBBBBBBW",
    "CWWWWWWWWWWWWWW",
    "CWWBBBBBBWSBBBW",
    "CWWAAAWAAWWWWWW",
    "CWWABAAABWBBSBW",
    "CWWBBBBBBWWWWWW",
    "CWWWWWWWWWSBBBW",
    "CWWBBBWSBBWWWWW",
    "CWWWWWWWWWWWWWW",
    ".SSSSSSSSSSSSSS"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const lift = pulse(t, 7, 29, 40, 68);
    dot(0, 5, "S", 17, 9);
    dot(1, 4, "A", 15, 11);
    dot(1, 5, "W", 15, 8);
    dot(2, 15, "B", 13);
    wave(front, 0, 3, i => -3 * lift * (Math.max(0, i - 5) / 9) ** 2);
    return canvas;
  };
})();
return newspaper_8bit;
},
function(){
const sugarcube_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", C: "#dfedfc", A: "#b4c7e1", S: "#8e9ec3",
    Y: "#fff38b", F: "#fff2a4"
  };
  const cube = [
    ".......WWW......",
    ".....WWWWWWW....",
    "...WWWCWWWWWWW..",
    ".WWWWWWWWWCWWWWW",
    "CWWWWWWWWWWWWWWW",
    "CCWWCWWWWWWWWCAA",
    "CWCCCWWWWWCAAAAA",
    "CWCCCCCWCAAAACAA",
    "CCCCACCCCAAAAAAA",
    ".CCCCCCCCAAACAAA",
    "CACCCCWCCAAAAAAS",
    "CCCCCCCCCAASAAAS",
    "..CCCCCCCAAAAS..",
    "....CACCCAAS....",
    "......CCAS......"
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
    const t = frame % 72;
    paint(cube, 0, 0);
    for (const [x, y, delay] of [[5, 3, 0], [11, 4, 8], [7, 7, 15],
        [3, 9, 23], [12, 10, 30], [10, 12, 39]]) {
      const glint = pulse(t - delay, 0, 3, 4, 9);
      if (glint > .7) spark(x, y, y < 6 ? "Y" : "W");
      if (glint > .2) dot(x, y, glint > .7 ? "W" : "F");
    }
    for (let j = 0; j < 2; j++) {
      const age = t - 33 - 9 * j;
      if (age < 0 || age >= 14) continue;
      dot(3 - j - Math.round(.12 * age), 12 + Math.round(.024 * age ** 2), age < 10 ? "W" : "C");
    }
    return canvas;
  };
})();
return sugarcube_8bit;
},
function(){
const jam_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#ffe0d7", W: "#fffcf5", M: "#891338", A: "#edabb0",
    R: "#f52740", E: "#ca0e38", P: "#ff7978", I: "#ffdc98",
    S: "#c2809b", u: "#ffcedc"
  };
  const jar = [
    "..CCCCCCCCCCC..",
    ".CWMMMMMMMMMCC.",
    "CWMMMMMMMMMMMAC",
    "CWWWCCCCCCCCWWC",
    "..AAMMMMMMMAA..",
    ".CMRRRRRRRREMC.",
    "CWMRRPRRIRREEMC",
    "CWRRRRRRREEEEMC",
    "CWERRIREEEEIREC",
    "CPERRRRREMRREMC",
    "CMEEEIERRRRREMC",
    ".CMMEEEEEEEEMC.",
    ".CCMMMMMMMMMCC.",
    "..ACCCCCCCCCA..",
    "....SSSSSSS...."
  ];
  const jam = [
    "....EER.....",
    "...ERPRRE...",
    ".ERRPRRRRRE.",
    "MERRRRRRIREM"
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
    const t = frame % 68;
    const sway = Math.sin(t * Math.PI / 34);
    paint(jar, 1, 2);
    bend(jam, 2, 0, j => Math.max(0, 3 - j) * .5 * sway);
    dot(6 + Math.round(sway), 2, "W", 2);
    const x = 4 + Math.round((t % 34) / 4);
    if (x < 11) {
      dot(x, 7, "P", 2);
      dot(x + 1, 8, "u");
    }
    return canvas;
  };
})();
return jam_8bit;
},
function(){
const cookingoil_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#45b547", N: "#1a7c42", L: "#aced55", V: "#144832",
    W: "#fffcf5", F: "#fff1ca", A: "#ccb299", C: "#e3e9db",
    Y: "#ffe642", T: "#f08c0d", G: "#ffb708", I: "#fff198",
    S: "#94818b"
  };
  const upright = [
    ".....UUUN...",
    ".....NNNN...",
    "....ULLUUN..",
    "....VVVVVV..",
    ".....WFFA...",
    ".....WFFA...",
    "....WWFFFA..",
    "...WWFFFFCA.",
    "..CWWFFFFFAC",
    "..CWYYYYYYTC",
    "..CWFGGGGGTC",
    "..CWFGGGGGTC",
    "..CIFGGGGGTC",
    "..CWYGGGGGTC",
    "..CYYGGGGGTC",
    "..CCTTTTTTCC",
    "...SCCCCCCS."
  ];
  const leaning = [
    "......UUN...",
    "......NUUN..",
    ".....ULLNNN.",
    ".....VVVVVV.",
    "......WFFA..",
    ".....WWFFA..",
    "....WWFFFA..",
    "...WWFFFFCA.",
    "..CWWFFFFFAC",
    "..CWYYYYYYTC",
    "..CWFGGGGGTC",
    "..CWFGGGGGTC",
    ".CWFGGGGGTCC",
    ".CIYGGGGGTC.",
    ".CYYGGGGGTC.",
    ".CTTTTGGGTC.",
    "..SCCCTTTC.."
  ];
  const pouring = [
    ".......UN...",
    ".......NUUN.",
    "......ULLNN.",
    "......VVUUNN",
    "......WFFVV.",
    ".....WWFFA..",
    "...CWWFFFA..",
    "..CWWFFFFCA.",
    "..CWWFFFFFAC",
    "..CWYYYYYYTC",
    ".CWFGGGGGTCC",
    ".CWFGGGGGTC.",
    ".CIFGGGGGTC.",
    "CWYFGGGGGTC.",
    "CCTTGGGGTCC.",
    ".CCCTTTTTC..",
    "....SCCCC..."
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
    const t = frame % 72;
    const pour = pulse(t, 5, 24, 37, 58);
    paint(pour > .73 ? pouring : pour > .28 ? leaning : upright, 2, 0);
    for (const [x, start, r] of [[8, 2, 1], [9, 10, 1], [7, 24, 2], [9, 36, 1]]) {
      const age = t - start;
      if (age < 0 || age >= 25) continue;
      const y = 14 - Math.round(age / 5);
      if (r === 2) dot(x, y + 1, "T");
      dot(x, y, "W");
    }
    return canvas;
  };
})();
return cookingoil_8bit;
},
function(){
const flour_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#99502d", H: "#713622", I: "#ffdd97", T: "#e9ad61",
    O: "#c77c3c", F: "#fff3cd", W: "#fffdf6", C: "#eee9e7"
  };
  const sack = [
    "....JJJJJJJ....",
    "..JJHHHHHHHJJ..",
    ".JHHHHHHHHHHHJ.",
    "HHHHHHHHHHHHHHH",
    "..ITTTTTTTTOJ..",
    "..ITTFFFFFTOJ..",
    "..ITFFFJFFFOJ..",
    "..ITFJFJFJFOJ..",
    ".ITFFFJFJFFTOJ.",
    ".ITFFJFFFJFTOJ.",
    ".ITFFFJHJFFTOJ.",
    "ITTFFJFHFJFFTOJ",
    "ITTTFFJHJFFTTOJ",
    "OTTTTTTHTTTOOOJ",
    ".JOOOOOOOOOOOJ."
  ];
  const mound = [
    "......WWW....",
    "....WWWWWW...",
    "..WWWWWWCCW..",
    ".CWWCWWWWWWC.",
    "CCCCCCCCCCCCC"
  ];
  const fold = [
    ".IFFFFFFIIIITO.",
    "ITTTTTTTTTTTTOO",
    ".JJJJJJJJJJJJJ."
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
    const t = frame % 72;
    const sink = pulse(t, 6, 17, 26, 49);
    paint(sack, 1, 2);
    paint(mound, 2, Math.round(sink));
    paint(fold, 1, 4);
    for (let i = 0; i < 7; i++) {
      const age = t - 11 - i * 5 % 8;
      if (age < 0 || age > 15) continue;
      const d = Math.round(4 + i * .38 + .11 * age);
      const y = 4 - Math.round((i % 3 + 1) * Math.sin(age * Math.PI / 13));
      dot(8 + (i % 2 ? d : -d), y, i % 2 ? "C" : "W");
    }
    return canvas;
  };
})();
return flour_8bit;
},
function(){
const macaroni_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffca35", I: "#ffeb8f", Y: "#ffdf5c", T: "#f6a420",
    H: "#92451c", F: "#fff7cd", J: "#bd5a16", O: "#de7e12"
  };
  const elbow = [
    ".........GGGGG..",
    "......GGIYYTGGG.",
    ".....GIYYTTGHHHG",
    "....GIFYTGGHJJHG",
    "...GIFYTGGGHJOHG",
    "..GIFYTGGGTTHHGT",
    "..GYTTGGTTTOGGG.",
    ".GIYTGGTTTO.....",
    ".GIYTGTOO.......",
    "GIYTGTTO........",
    "GIYTGTTO........",
    "GGGGGGGO........",
    "GGHHHHGT........",
    "GHJJJJHT........",
    "GGHHHHGT........",
    ".OTTTTO........."
  ];
  const tilted = [
    "........GGG.....",
    ".....GGIYYYGGG..",
    "....GIIYYTTGGGG.",
    "...GIFYTTGGGHHHG",
    "..GIFYTGGGGGHJHG",
    ".GIFYTGGGGGTHTHG",
    ".GIYTGGTTTTTTHGT",
    "GIYTGGTOOOOOOGG.",
    "GIYTGTTO........",
    "GYYTGTO.........",
    "GGGGGGO.........",
    "GGHHHGG.........",
    "GHJJJHG.........",
    "GTHHHGT.........",
    ".OTTTT.........."
  ];
  const rocked = [
    "...........GGGG.",
    "........GGGGHHG.",
    "......GIYYGHHJHG",
    ".....GIYTTGHJJHG",
    "....GIFYTGGHOOHG",
    "...GIFYTGGGTHHGT",
    "..GIFYTGGTTTGGG.",
    "..GIYTGGTTO.....",
    ".GIYTGGTOO......",
    ".GIYTGTO........",
    ".GYYTGTTO.......",
    ".GGGGGGGO.......",
    ".GGHHHHGT.......",
    ".GHJJJJHT.......",
    "..GHHHHGT.......",
    "...OTTTT........"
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
    const t = frame % 64;
    const roll = Math.sin(t * Math.PI / 32);
    if (roll > .46) paint(tilted, 1, 1);
    else if (roll < -.46) paint(rocked, 0, 0);
    else paint(elbow, 0, 1);
    return canvas;
  };
})();
return macaroni_8bit;
}
]);
