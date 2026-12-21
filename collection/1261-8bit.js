window.pixelBatch("1261-8bit",[
function(){
const quartz_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", n: "#bcf6ff", A: "#9dc9ed", d: "#65cfff",
    C: "#daefff", x: "#8cdeff93"
  };
  const prism = [
    ".....W.....",
    "....WnA....",
    "...WWnnA...",
    "..WWnnnAA..",
    ".WWnnnnAAA.",
    "WWnnnnnnddA",
    "CxWxxxxCxdA",
    "CxWxxxCxAdA",
    "CxWxxxxxAdA",
    "CxWxxxWxAdA",
    "CxWxxWxxAdA",
    "AxWxWxxxAdA",
    "AxWWxxxxAdA",
    "AAWxxxCxAdd",
    ".ACxCCAAAdd",
    ".AACCAAAA..",
    "...AA..A..."
  ];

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
    const t = frame % 64;
    const h = (56 - t) * .31;
    prism.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const d = j - h + (i - 4) * (i < 7 ? .8 : -.8);
        let ink = row[i];
        if (ink === ".") continue;
        if (d >= -1.15 && d <= .96) ink = Math.abs(d) < .58 ? "W" : i >= 7 ? "d" : "n";
        dot(i + 3, j, ink);
      }
    });
    const glint = pulse(t, 45, 51, 53, 60);
    if (glint > .53) spark(7, 2);
    else if (glint) dot(7, 2, "W");
    return canvas;
  };
})();
return quartz_8bit;
},
function(){
const stonewall_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#aaa0a4", B: "#5b5062", y: "#94878d", S: "#82798a",
    W: "#fff5e6", w: "#bbafb0"
  };
  const wall = [
    "AAAAABAAAAABAAAAA",
    "ySSSSBAyyyyBSSSSS",
    "SSSSSBSSSSSBSSSSS",
    "BBBBBBBBBBBBBBBBB",
    "AAABAAAAABAAAABAA",
    "SSSBSSSSSBSSSSBSS",
    "BBBBBBBBBBBBBBBBB",
    "AAAAAABAAAABAAAAA",
    "AyyyyyBSSSSByyyyy",
    "BBBBBBBBBBBBBBBBB",
    "AAABAAAAAABAAABAA",
    "yyyBSSSSSSByyyBSS",
    "SSSBSSSSSSBSSSBSS",
    "BBBBBBBBBBBBBBBBB"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const front = (t * 2 - 15) / 3;
    wall.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const offset = Math.abs(x + Math.round(j * 1.35) - front);
        let ink = row[x];
        if (offset < 2.25) {
          if (ink === "A") ink = "W";
          else if (ink === "y") ink = "w";
          else if (ink === "S" && offset < 1.2) ink = "y";
        }
        dot(x, j + 1, ink);
      }
    });
    return canvas;
  };
})();
return stonewall_8bit;
},
function(){
const stonestairs_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#a3a2b2", w: "#bbafb0", B: "#524961", S: "#7a768b",
    D: "#453449", W: "#fff5e6", C: "#dedde1"
  };
  const stairs = [
    "..........AAAAAAA",
    ".........wwwwwwAB",
    ".........SSSSSSBB",
    ".........BBBBBBDB",
    ".......AAAAAAAADB",
    "......wwwwwwAABDB",
    "......SSSSSSBBBDB",
    "......BBBBBBDBBDB",
    "....AAAAAAAADBBDB",
    "...wwwwwwAABDBBDB",
    "...SSSSSSBBBDBBD.",
    "...BBBBBBDBBDBD..",
    ".AAAAAAAADBBDB...",
    "wwwwwwAABDBBD....",
    "SSSSSSBBBDBD.....",
    "BBBBBBDBBD.......",
    "DDDDDDDDD........"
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
    paint(stairs, 0, 0);
    for (let i = 0; i < 4; i++) {
      const energy = pulse(t - 10 * i, 1, 7, 10, 21);
      const x = 3 * i, y = 13 - 4 * i;
      const n = Math.round(6 * energy);
      if (n) dot(x, y, "W", n);
      if (energy > .5) {
        dot(x + 1, y - 1, "C", n - 1);
        dot(x + 1, y + 1, "A", n - 2);
      }
    }
    return canvas;
  };
})();
return stonestairs_8bit;
},
function(){
const portcullis_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#b0b5c8", S: "#837f97", W: "#fffef9", B: "#52506b",
    D: "#322b42", C: "#daefff"
  };
  const header = [
    "AAAAAAAAAAAAAAAAA",
    "SWSSSSWSSSWSSSSWS",
    "BBBBBBBBBBBBBBBBB"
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
    const raise = pulse(t, 5, 23, 32, 36);
    const rebound = pulse(t, 36, 38, 38, 41);
    const lift = Math.round(4 * raise + rebound);
    for (const x of [0, 15]) {
      dot(x, 2, "B", 2, 15);
      dot(x, 3, "S", 1, 13);
      dot(x, 15, "S", 2, 1);
    }
    for (let i = 0; i < 5; i++) {
      const x = 2 + i * 3;
      dot(x, 3, "D", 1, 12 - lift);
      dot(x, 3, "A", 1, 10 - lift);
      dot(x - 1, 13 - lift, "B", 3);
      dot(x, 13 - lift, "S", 1, 2);
      dot(x, 15 - lift, "D");
    }
    for (const y of [6 - lift, 11 - lift]) {
      if (y < 2) continue;
      dot(2, y, "B", 13, 2);
      for (let i = 0; i < 5; i++) dot(2 + 3 * i, y, "C");
    }
    paint(header, 0, 0);
    return canvas;
  };
})();
return portcullis_8bit;
},
function(){
const stonecolumn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#eeece0", A: "#c5c4c4", S: "#99919a", W: "#fffef6"
  };
  const marble = [
    "CCCCCCCCCCCCC",
    "CAAAAAAAAAAAS",
    ".SSSSSSSSSSS.",
    "..CAAAAAAAS..",
    "..CCSACSACS..",
    "..CCSACSACS..",
    "..CCSACSACS..",
    "..CCSACSACS..",
    "..CCSACSACS..",
    "..CCSACSACS..",
    "..CCSACSACS..",
    "..CCSACSACS..",
    "..CCSACSACS..",
    "..AAAAAAAAA..",
    ".SSSSSSSSSSS.",
    "CCCCCCCCCCCCC",
    "AAAAAAAAAAAAS"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const light = (t * .95 - 12) * .35;
    marble.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const distance = Math.abs(i + Math.round(j / 6) - light);
        let ink = row[i];
        if (distance <= 1.3) {
          if (ink === "C" || ink === "A" && distance < .6) ink = "W";
          else if (ink === "A") ink = "C";
          else if (ink === "S") ink = "A";
        }
        dot(i + 2, j, ink);
      }
    });
    return canvas;
  };
})();
return stonecolumn_8bit;
},
function(){
const gravestone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#999aac", S: "#777687", B: "#5b5062", C: "#aeb8d1",
    D: "#453449", n: "#bee8f1"
  };
  const slab = [
    ".....AAAAAA....",
    "...SAAAAAAASA..",
    "..BSSCCAAAAAAA.",
    ".BBSAACAAAAAAAA",
    ".BBSAAAADAAAAAA",
    "BBBSAACADCAAAAA",
    "BBBSAADDDDDDAAA",
    "BBBSAAACDCCCAAA",
    "BBBSAAAADAAAAAA",
    "BBBSAAAADAAAAAA",
    ".BBSAAAADAAAAAA",
    "BBBSAAAACAAAAAA",
    "BBBSAAAAAAAAAAA",
    "BBBBSSSSSSSSSSS",
    "BBSSAAAAAAAAAAA",
    "BSSAAAAAAAAAAAA",
    "BBBSSSSSSSSSSSS"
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
    paint(slab, 1, 0);
    if (t >= 4 && t < 25) {
      const x = 2 + Math.round((t + 5) * .34);
      const y = 1 + Math.round((x - 9) ** 2 / 7);
      dot(x, y, "C", 2);
    }
    const glow = pulse(t, 20, 35, 39, 57);
    if (glow >= .14) {
      const ink = glow < .4 ? "S" : glow < .75 ? "A" : glow < .89 ? "C" : "n";
      dot(9, 4, ink, 1, 7);
      dot(7, 6, ink, 6);
    }
    return canvas;
  };
})();
return gravestone_8bit;
},
function(){
const candle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2c8", I: "#ffd18b", W: "#fffefb", o: "#ff6714",
    G: "#ffbc12", Y: "#fff363", j: "#692032", R: "#f43c49"
  };
  const wax = [
    ".FFF...FFF.",
    "FFIIIIIIIIF",
    "FFWWIIFFFWI",
    "FWWWIFFFFWI",
    "FWWWWFFFFFI",
    "FWWWWFFFFFI",
    "FWWWWFFFFFI",
    "FWWWWFFFFFI",
    "FWWWWFFFFFI",
    "FWWWWFFFFFI",
    ".FFFFFFFFI.",
    "..IIIIIII.."
  ];
  const fire = [
    "..o...",
    "..oo..",
    ".ooGo.",
    ".oYGo.",
    "oGYWGo",
    ".oYGo.",
    "..oG.."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const strength = Math.sin(3 * a + .7) + .4 * Math.sin(7 * a);
    const lean = Math.sin(2 * a) * 2.1 + Math.sin(5 * a);
    paint(wax, 3, 5);
    dot(6, 6, strength > 0 ? "Y" : "G", 5);
    dot(7, 7, strength > .8 ? "F" : "I", 3);
    const dy = -Math.round(.69 * strength);
    bend(fire, 5, 1 + dy, j => lean * ((6 - j) / 6) ** 2 * .48);
    line(8, 7, 7, 6 + dy, "j");
    dot(7, 5 + dy, "R");
    return canvas;
  };
})();
return candle_8bit;
},
function(){
const ironnail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", C: "#daefff", B: "#515778", W: "#fffef9",
    S: "#778bb2"
  };
  const shank = [
    "............A",
    "...........CA",
    "..........CAB",
    ".........CAB.",
    "........CAB..",
    ".......CAB...",
    "......CAB....",
    ".....CAB.....",
    "....CCB......",
    "...CAB.......",
    "..CBB........",
    ".CAB.........",
    "CBB.........."
  ];
  const head = [
    ".AB.....",
    "CAABB...",
    "ACCABB..",
    ".ACCABB.",
    "..ACCABB",
    "...AAABB",
    "....AAB.",
    ".....B.."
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
    paint(shank, 4, 0);
    const roll = pulse(t, 3, 23, 27, 47);
    const offset = Math.round(roll * 4);
    for (let i = 0; i <= 8; i++) {
      if (i + Math.round(offset / 3) > 8 || i === 2) continue;
      const x = 5 + i + Math.round(offset / 3);
      dot(x, 11 - i, offset < 4 ? "W" : "S");
    }
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const d = i + (j + 9) / 2 - (t * 2 - 24) * .31;
        const bright = t > 19 && t < 35 && d >= 0 && d < 1.1;
        if (row[i] !== ".") dot(i, j + 9, bright ? "W" : row[i]);
      }
    });
    return canvas;
  };
})();
return ironnail_8bit;
},
function(){
const wagonwheel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c36b32", A: "#abc2df", J: "#9c4926", C: "#daefff",
    T: "#e99147", B: "#515778", I: "#ffc779"
  };
  const hub = [
    ".OOO.",
    "OAAAJ",
    "OAACJ",
    "JAAAJ",
    ".JJJ."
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
    const t = frame % 96;
    const angle = t * Math.PI / 48;
    for (let i = 0; i < 8; i++) {
      const a = angle + i * Math.PI / 4;
      line(8, 8, 8 + Math.round(6.5 * Math.cos(a)), 8 + Math.round(6.5 * Math.sin(a)), "T");
    }
    for (let x = -8; x <= 8; x++) {
      for (let y = -8; y <= 8; y++) {
        const r = Math.hypot(x, y);
        if (r > 8.5 || r < 5.65) continue;
        const wood = r < 6.35 ? "J" : "O";
        dot(x + 8, y + 8, r > 7.48 ? "B" : wood);
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = angle + i * Math.PI / 4;
      dot(8 + Math.round(6.5 * Math.cos(a)), 8 + Math.round(6.5 * Math.sin(a)), "I");
    }
    paint(hub, 6, 6);
    const x = Math.round(Math.cos(angle)), y = Math.round(Math.sin(angle));
    line(8 - x, 8 - y, 8 + x, 8 + y, "B");
    return canvas;
  };
})();
return wagonwheel_8bit;
},
function(){
const pawn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffdf4", C: "#e9e7ef", A: "#bbbacf"
  };
  const piece = [
    "....WWC....",
    "...WWWWC...",
    "..CWWWWCA..",
    "..CWWWWCA..",
    "...WWWCA...",
    "....CAA....",
    "..CCCCCCC..",
    "...AAAAA...",
    "....WWC....",
    "...CWWCA...",
    "...CWWCA...",
    "..CWWWCAA..",
    ".CWWWWCCCA.",
    "AACCCCCCCAA",
    ".AAAAAAAAA."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const up = Math.max(0, 1 - ((t - 18) / 7) ** 2);
    const bounce = Math.max(0, 1 - ((t - 30) / 3) ** 2);
    const rise = Math.round(up * 1.63 + bounce * .68);
    piece.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const d = x + Math.round(j / 2) - (46 - (t - 25) * 2) * .3;
        const shine = t >= 25 && t < 41 && d >= 0 && d < 1.35;
        if (row[x] !== ".") dot(3 + x, 2 + j - rise, shine ? "W" : row[x]);
      }
    });
    return canvas;
  };
})();
return pawn_8bit;
}
]);
