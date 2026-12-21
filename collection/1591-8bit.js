window.pixelBatch("1591-8bit",[
function(){
const layerstack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#1252ba", a: "#12286e", d: "#40cdff", c: "#108cf1",
    X: "#16d9b2", Z: "#008695", W: "#ffffff"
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
    const t = frame % 52;
    const extend = pulse(t, 4, 18, 24, 40);
    const distance = 3 + Math.round(extend);
    function sheet(y, surface, edge) {
      for (let j = -4; j <= 4; j++) {
        const w = 8 - 2 * Math.abs(j);
        dot(8 - w, y + j, surface, 2 * w + 1);
        if (j > 0) {
          dot(8 - w, y + j, edge, w ? 2 : 1);
          dot(8 + w - (w ? 1 : 0), y + j, edge, w ? 2 : 1);
        }
      }
    }
    sheet(8 + distance, "b", "a");
    sheet(8, "d", "c");
    sheet(8 - distance, "X", "Z");
    if (t > 24 && t < 40) {
      const x = 4 + Math.round((t - 25) * .56);
      dot(x, 8 - distance, "W", t < 29 || t > 36 ? 1 : 2);
    }
    return canvas;
  };
})();
return layerstack_8bit;
},
function(){
const externallink_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#40cdff", c: "#108cf1", b: "#1252ba"
  };
  const box = [
    "..ddddd.......",
    ".dddddd.......",
    "ddd...........",
    "dd............",
    "dd............",
    "dd............",
    "dd............",
    "dd..........cc",
    "dd..........cc",
    "dd..........cc",
    "dd..........cc",
    "dcc........ccc",
    ".cccccccccccc.",
    "..bbbbbbbbbb.."
  ];
  const arrow = [
    "...ddddddd",
    "...dcccccc",
    "......cccc",
    ".....ccccc",
    "....ccc.cc",
    "...ccc..cc",
    "..ccc...cc",
    ".ccc......",
    "ccc.......",
    ".cc......."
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
    const push = pulse(t, 2, 15, 18, 31);
    const step = Math.round(push);
    paint(box, 0, 3);
    if (push < .75) {
      dot(7, 3, "d", 1, 2);
      dot(12, 9, "c", 2);
    }
    paint(arrow, 6 + step, 1 - step);
    return canvas;
  };
})();
return externallink_8bit;
},
function(){
const database_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#40cdff", c: "#108cf1", b: "#1252ba", n: "#9af4ff",
    C: "#def3ff", X: "#16d9b2", Z: "#008695", B: "#4b5b91",
    W: "#ffffff"
  };
  const barrel = [
    "..ddddddddddd..",
    ".dcccccccccccb.",
    "dcccccccccccccb",
    "dccbbbbbbbbbccb",
    "dcccccccccccccb",
    "dcccccccccccccb",
    "bbcccccccccccbb",
    "..bbbbbbbbbbb.."
  ];
  const lid = [
    "....nnnnnnn....",
    "..nnCCCCCCCnn..",
    "dnCCCCCCCCCCCnd",
    ".ddnnnnnnnnndd.",
    "...ddddddddd..."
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
    const open = Math.round(pulse(t, 7, 17, 26, 40));
    for (let level = 0; level < 3; level++) {
      const y = 9 - 4 * level - (level === 2 ? open : 0);
      paint(barrel, 1, y);
      if (level === 2) paint(lid, 1, y);
      const flash = pulse(t, level * 7 + 2, level * 7 + 7, level * 7 + 13, level * 7 + 20);
      dot(12, y + 5, flash > .57 ? "X" : flash > 0 ? "Z" : "B");
      if (flash > .64) dot(12, y + 5, "W");
    }
    return canvas;
  };
})();
return database_8bit;
},
function(){
const seekbar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#12286e", D: "#32305b", W: "#ffffff", C: "#def3ff",
    A: "#accafa", d: "#40cdff"
  };
  const track = [
    "..aaaaaaaaaaaaa..",
    ".aaaaaaaaaaaaaaa.",
    "aaaaaaaaaaaaaaaaa",
    ".aaaaaaaaaaaaaaa.",
    "..DDDDDDDDDDDDD.."
  ];
  const thumb = [
    "..WWW..",
    ".WWWWW.",
    "WWWWWWW",
    "WWWWWWW",
    "CWWWWWC",
    ".CCCCC.",
    "..AAA.."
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
    const t = frame % 58;
    const travel = pulse(t, 6, 23, 28, 50);
    const x = 6 + Math.round(5 * travel);
    const lift = Math.round(pulse(t, 1, 6, 34, 46));
    paint(track, 0, 6);
    dot(1, 7, "d", x, 3);
    dot(0, 8, "d");
    paint(thumb, x - 3, 5 - lift);
    return canvas;
  };
})();
return seekbar_8bit;
},
function(){
const resizecursor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", C: "#def3ff", W: "#ffffff"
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
    const t = frame % 54;
    const shift = Math.round(2.35 * pulse(t, 4, 18, 22, 38));
    const distance = 5 + shift;
    const mask = new Set();
    for (let y = -distance; y <= distance; y++) {
      for (let x = -distance; x <= distance; x++) {
        const stem = Math.abs(x + y) <= 2;
        const head = Math.abs(x - y) >= 2 * distance - 5 - Math.min(1, shift);
        if (stem || head) mask.add((y + 8) * 17 + x + 8);
      }
    }
    for (const p of mask) dot(p % 17 - 1, Math.floor(p / 17) - 1, "K", 3, 3);
    for (const p of mask) {
      const x = p % 17, y = Math.floor(p / 17);
      dot(x, y, x + y > 17 ? "C" : "W");
    }
    return canvas;
  };
})();
return resizecursor_8bit;
},
function(){
const micoff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#accafa", C: "#def3ff", S: "#738ec5", W: "#ffffff",
    D: "#32305b", B: "#4b5b91", X: "#16d9b2", z: "#87ffe6",
    R: "#fa3447", M: "#871742", P: "#ff8a79"
  };
  const mic = [
    "AA.........AA",
    "AA.........AA",
    "AA.........AA",
    "AA.........AA",
    ".AA.......AA.",
    "..CC.....CC..",
    "...CCCCCCC...",
    "....SSSSS....",
    ".....AAA.....",
    ".....AAA.....",
    "..CCCCCCCCC.."
  ];
  const capsule = [
    "..CCC..",
    ".CCCCA.",
    "CWCAAAA",
    "CWCAAAA",
    "CWCAAAA",
    "CCDDDCA",
    "CCDDDAA",
    "CAAAAAS",
    ".AAAAS.",
    "..SSS.."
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
    const mute = pulse(t, 3, 17, 28, 43);
    paint(mic, 2, 6);
    paint(capsule, 5, 0);
    dot(7, 5, mute > .6 ? "B" : "X", 2);
    dot(7, 6, mute > .6 ? "D" : "z", 2);
    const end = 5 + Math.round(2 * mute);
    for (let x = -end; x <= end; x++) {
      dot(8 + x, 7 - x, "R", 1, 2);
      dot(8 + x, 9 - x, "M");
    }
    dot(8 + end, 8 - end, "P");
    return canvas;
  };
})();
return micoff_8bit;
},
function(){
const contrastadjust_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#108cf1", W: "#ffffff", C: "#def3ff", a: "#15204a",
    B: "#4b5b91", D: "#32305b"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const beat = Math.sin(t * Math.PI / 30);
    const split = Math.round(1.45 * beat);
    const tone = Math.abs(beat);
    disc(8, 8, 8, "c");
    for (let y = -6; y <= 6; y++) {
      const r = Math.floor(Math.sqrt(40 - y * y));
      for (let x = -r; x <= r; x++) {
        const light = tone > .38 ? "W" : "C";
        const dark = tone > .58 ? "a" : "B";
        dot(8 + x, 8 + y, x < split ? light : x === split ? "D" : dark);
      }
    }
    return canvas;
  };
})();
return contrastadjust_8bit;
},
function(){
const scrollbar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#def3ff", c: "#108cf1", A: "#accafa", d: "#40cdff",
    b: "#1252ba", n: "#9af4ff"
  };
  const rail = [
    "..CCCCC.",
    ".CCCcCCC",
    ".CCcccCC",
    ".CcccccC",
    ".CCCCCCC",
    ".CAAAAAC",
    ".CAAAAAC",
    ".CAAAAAC",
    ".CAAAAAC",
    ".CAAAAAC",
    ".CAAAAAC",
    ".CAAAAAC",
    ".CCCCCCC",
    ".CcccccC",
    ".CCcccCC",
    ".CCCcCCC",
    "..CCCCC."
  ];
  const grip = [
    ".ddd.",
    "dcccb",
    "ccccc",
    ".bbb."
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
    const t = frame % 66;
    const descend = pulse(t, 5, 25, 36, 56);
    paint(rail, 4, 0);
    paint(grip, 6, 5 + Math.round(3 * descend));
    if (t <= 8 || t >= 57) {
      dot(7, 13, "n", 3);
      dot(8, 14, "d");
    }
    if (t >= 29 && t <= 38) {
      dot(8, 2, "d");
      dot(7, 3, "n", 3);
    }
    return canvas;
  };
})();
return scrollbar_8bit;
},
function(){
const marqueeselect_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#4b5b91", W: "#ffffff", c: "#108cf1"
  };
  const handle = [
    "BBBBB",
    "BWWWB",
    "BWWWB",
    "BWWWB",
    "BBBBB"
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
    const grow = pulse(t, 3, 21, 29, 50);
    const width = 12 + Math.round(2 * grow), height = 8 + Math.round(3 * grow);
    const total = (width + height) * 2;
    for (let i = 0; i < total; i++) {
      if ((10 * i / total + t / 28) % 1 >= .42) continue;
      const first = i < width + height;
      const along = i % (width + height);
      const u = Math.min(width, along);
      const v = Math.max(0, along - width);
      const x = first ? u : width - u;
      const y = first ? v : height - v;
      dot(x, 2 + y, "c", 2, 2);
    }
    paint(handle, width - 2, height);
    return canvas;
  };
})();
return marqueeselect_8bit;
},
function(){
const faceunlock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#108cf1", B: "#4b5b91", X: "#16d9b2", D: "#32305b",
    W: "#ffffff", d: "#40cdff", n: "#9af4ff"
  };
  const corner = [
    "..ccc",
    ".cccc",
    "cc...",
    "cc...",
    "cc..."
  ];
  const features = [
    "...B...",
    "...B...",
    "..BB...",
    "B.....B",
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const approved = t >= 34 && t <= 51;
    const ink = approved ? "X" : "c";
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        corner.forEach((row, j) => {
          for (let i = 0; i < row.length; i++) {
            if (row[i] !== ".") dot(8 + sx * (8 - i), 8 + sy * (8 - j), ink);
          }
        });
      }
    }
    paint(features, 5, 7);
    for (const x of [4, 11]) {
      if (t >= 6 && t <= 8) {
        dot(x - 1, 6, "B");
        dot(x + 2, 6, "B");
        dot(x, 7, "B", 2);
      } else {
        dot(x, 5, "D", 2, 3);
        dot(x + 1, 5, "W");
      }
    }
    if (t >= 11 && t <= 33) {
      const y = 2 + Math.round(12 * (t - 11) / 22);
      dot(2, y, "d", 13);
      dot(3, y, "n", 11);
    }
    return canvas;
  };
})();
return faceunlock_8bit;
}
]);
