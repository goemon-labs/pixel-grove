window.pixelBatch("5691-8bit",[
function(){
const spiral_gear_ruler_8bit = (() => {
  // 歯車の模様描き定規　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","C":"#58b8e8","c":"#2c80b8","H":"#c0ecff","G":"#f878b8","g":"#b83880","V":"#2a2ac0","M":"#d01c70","U":"#7a9ae8","B":"#3060d8","Y":"#ffe060","W":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    for (let y = 2; y < 20; y++) for (let x = 2; x < 20; x++) {
      const r = Math.hypot(x - 10.5, y - 10.5);
      if (r <= 8.9 && r >= 7) put(x, y, r > 8 ? "c" : x + y < 19 ? "H" : "C");
    }
    const prog = Math.min(1, (f + 1) / 42) * TAU * 2;
    const pt = (u) => {
      const q = 4.3 + 1.9 * Math.cos(u * 5 + (u > TAU ? Math.PI : 0));
      return [10.5 + q * Math.cos(u), 10.5 + q * Math.sin(u)];
    };
    const gx = 10.5 + 3.8 * Math.cos(prog), gy = 10.5 + 3.8 * Math.sin(prog), spin = -prog * 1.7;
    for (let y = 3; y < 19; y++) for (let x = 3; x < 19; x++) {
      const r = Math.hypot(x - gx, y - gy);
      const a = Math.atan2(y - gy, x - gx) - spin;
      if (r <= (((a / TAU * 8 + 80) % 1) < 0.5 ? 2.5 : 3.2)) put(x, y, r > 2 ? "g" : "G");
    }
    for (let u = 0; u <= prog; u += 0.08) {
      const q = pt(u);
      fx(q[0], q[1], f >= 45 ? "U" : u <= TAU ? "V" : "M");
    }
    const p = pt(prog);
    fx(p[0], p[1], "K");
    fx(p[0] + 1, p[1] - 1, "Y"); fx(p[0] + 1, p[1] - 2, "B"); fx(p[0] + 2, p[1] - 3, "B"); fx(p[0] + 2, p[1] - 2, "B"); fx(p[0] + 3, p[1] - 4, "B");
    if (f >= 42) { fx(3, 3, "W"); fx(2, 3, "Y"); fx(4, 3, "Y"); fx(3, 2, "Y"); fx(3, 4, "Y"); fx(18, 17, "Y"); }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return spiral_gear_ruler_8bit;
},
function(){
const weather_radome_8bit = (() => {
  // 白い球の気象レーダー塔　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","W":"#f4f8ff","H":"#ffffff","w":"#b8c4dc","D":"#7890c0","d":"#4c6090","S":"#8890a8","s":"#565c78","C":"#b0a8b0","R":"#f03830","r":"#901c28","B":"#2878e8","b":"#80bcf8"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    line(8, 13, 7, 18, "S"); line(13, 13, 14, 18, "s");
    line(8, 14, 13, 17, "s"); line(13, 14, 8, 17, "S");
    rect(10, 13, 2, 6, "S");
    rect(5, 19, 12, 1, "C");
    rect(7, 13, 8, 1, "s");
    ell(10.5, 8, 5.6, 5.4, "W");
    for (let y = 4; y < 13; y++) for (let x = 6; x < 16; x++) {
      if (g[y * S + x] === "W" && (x - 10.5) * 0.6 + (y - 8) > 2.6) put(x, y, "w");
    }
    const a = ph * 2, off = Math.sin(a) * 1.3;
    ell(10.5 + off, 8.5, Math.max(0.6, Math.abs(Math.cos(a)) * 2.6), 2.8, "D");
    put(10.5 + off * 2, 8, "d"); put(10.5 + off * 2.6, 7, "R");
    put(7, 5, "H"); put(8, 4, "H"); put(6, 6, "H");
    put(10, 2, f % 16 < 8 ? "R" : "r"); put(11, 2, f % 16 < 8 ? "R" : "r");
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 12) % 24) / 24;
      const r = 7 + t * 2;
      const col = t < 0.5 ? "B" : "b";
      for (let k = -2; k <= 2; k++) {
        const dx = Math.cos(k * 0.24) * r, dy = Math.sin(k * 0.24) * r;
        fx(10.5 + dx, 8 + dy, col); fx(10.5 - dx, 8 + dy, col);
      }
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return weather_radome_8bit;
},
function(){
const kasha_cat_8bit = (() => {
  // 炎の車を引く火車　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","O":"#f08c28","o":"#b85818","C":"#fff0d0","Y":"#ffe040","R":"#c02c20","r":"#80141c","F":"#ff5c18","f":"#ffbc24","W":"#a86430","w":"#6c3818","D":"#584c68","d":"#3c304c"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const b = Math.round(Math.sin(ph * 2) * 0.7);
    for (let i = 0; i < 6; i++) {
      const x = 4 + ((i * 3 + f * 0.375) % 14);
      ell(x, 18.6 - (i % 2) * 0.6, 1.4, 0.8, i % 2 ? "D" : "d");
    }
    map(["..rRRRR", ".rRrRrR", "..WWwWW", "..WWwWW"], 12, 4 + b);
    // 燃える車輪
    const wx = 15, wy = 12 + b;
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ph * 2;
      put(wx + Math.cos(a) * 4.2, wy + Math.sin(a) * 4.2, (i + Math.floor(f / 3)) & 1 ? "F" : "f");
    }
    for (let y = wy - 4; y <= wy + 4; y++) for (let x = wx - 4; x <= wx + 4; x++) {
      const r = Math.hypot(x - wx, y - wy);
      if (r <= 3.6 && r >= 2.4) put(x, y, "W");
      else if (r < 2.4) put(x, y, "w");
    }
    const q = ph * 3;
    for (let i = 0; i < 4; i++) {
      const a = -q + i * TAU / 4;
      line(wx, wy, wx + Math.cos(a) * 2.6, wy + Math.sin(a) * 2.6, "W");
    }
    put(wx, wy, "R");
    line(9, 13 + b, 12, 12 + b, "w");
    // 炎の尾
    for (let i = 0; i < 3; i++) {
      const y = 7 + b - i * 2 + Math.round(Math.sin(ph * 3 - i) * 0.6);
      put(9 + i, y, "F"); put(9 + i, y - 1, "f");
    }
    // 猫
    map([
      ".K.....K.",
      "KOK...KOK",
      "KORKKKROK",
      "KOOOoOOOK",
      "KOYKOYKOK",
      "KOCCRCCOK",
      ".KCKKKCK.",
      "..KKKKK.."
    ], 2, 2 + b);
    map([".OOCOo.", ".OCCCOK", ".OCCCOK", "..OOOo."], 2, 10 + b);
    const s = Math.round(Math.sin(ph * 3));
    line(4, 14 + b, 3 - s, 16, "O"); put(2 - s, 17, "C"); put(3 - s, 17, "C");
    line(6, 14 + b, 7 + s, 16, "o"); put(7 + s, 17, "C"); put(8 + s, 17, "C");
    line(8, 11 + b, 11, 12 + b, "O"); put(11, 12 + b, "C");
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 6) % 24) / 24;
      fx(11 + i * 2.4 + t * 2, 3 - t * 1.5, t < 0.5 ? "f" : "F");
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return kasha_cat_8bit;
},
function(){
const optician_8bit = (() => {
  // 眼鏡調整の職人　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","H":"#6c4028","h":"#94603c","S":"#f8c090","s":"#d89068","F":"#342c48","L":"#c0ecff","W":"#f0f4fc","V":"#788098","v":"#545c74","T":"#c83850","D":"#b8743c","d":"#804820","G":"#40b868","Y":"#ffd048"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const lift = f < 26 ? 0 : f < 32 ? (f - 25) / 7 : f < 42 ? 1 : (48 - f) / 6;
    const up = Math.round(lift * 6);
    const hy = 2 + (Math.sin(f * TAU / N * 2) > 0.5 ? 1 : 0);
    map([
      "..hhhh..",
      ".hHHHHH.",
      "HHHHHHHH",
      "HHSSSSHH",
      "HFFSSFFH",
      "FLKFFLKF",
      "SFFSSFFS",
      ".SSTTSS.",
      "..ssss.."
    ], 7, hy);
    map([
      "..WWVTTVWW..",
      ".WWVVTTVVWW.",
      "WWWVVVTVVWWW",
      "WWWvVVTVvWWW",
      "WWWvVVVVvWWW",
      "WWWvVVVVvWWW"
    ], 5, 12);
    rect(2, 18, 18, 1, "D"); rect(2, 19, 18, 1, "d");
    // 手に持つ眼鏡とねじ回し
    const gx = 4 - Math.round(lift * 2), gy = 14 - up;
    line(5, 15, gx + 1, gy + 2, "W");
    map([".FF..FF.", "FLWFFLWF", "FLLF.FLLF", ".FF...FF."], gx, gy - 1);
    put(gx, gy + 2, "S"); put(gx + 1, gy + 2, "S"); put(gx, gy + 3, "S");
    const tw = f < 26 ? Math.round(Math.sin(f * TAU / 6.5)) : 0;
    if (lift < 0.3) {
      line(12, 13 + tw, 14, 15 + tw, "W");
      put(15, 15 + tw, "G"); put(16, 16 + tw, "G"); put(17, 16 + tw, "S"); put(17, 15 + tw, "S"); put(16, 15 + tw, "S");
      line(17, 16, 17, 15, "W");
      if (f < 26 && f % 7 < 3) { fx(12, 11, "Y"); fx(13, 10, "Y"); fx(13, 12, "Y"); }
    } else {
      put(17, 15, "S"); put(18, 15, "S"); put(18, 14, "G"); put(18, 13, "G"); put(18, 12, "V");
    }
    if (lift >= 1) {
      fx(3, 3, "Y"); fx(4, 4, "Y"); fx(2, 5, "Y");
      if (f % 8 < 4) { fx(3, 7, "W"); fx(2, 7, "Y"); fx(4, 7, "Y"); fx(3, 6, "Y"); }
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return optician_8bit;
},
function(){
const passport_book_8bit = (() => {
  // 旅券の冊子　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","N":"#28387c","n":"#1c2458","L":"#4858a8","Y":"#ffd048","y":"#c89420","P":"#fff4dc","p":"#d8c8a8","R":"#e03848","G":"#28a060","B":"#2878d8","O":"#e88020","V":"#9048c0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const o = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : f < 42 ? 1 : Math.max(0, (47 - f) / 6);
    const emblem = () => {
      map(["..yYYy..", ".Y....Y.", "Y..YY..Y", "Y.YYYY.Y", "Y..YY..Y", ".y....y.", "..yyyy.."], 7, 6);
      rect(7, 15, 8, 1, "Y"); rect(8, 17, 6, 1, "y");
    };
    if (o === 0) {
      const b = f < 6 || f >= 47 ? Math.round(Math.sin(f * TAU / 8) * 0.6) : 0;
      rect(5, 3 + b, 13, 17, "P");
      for (let y = 4; y < 19; y += 2) put(17, y + b, "p");
      rect(4, 2 + b, 13, 17, "N"); rect(4, 2 + b, 1, 17, "n"); rect(5, 2 + b, 11, 1, "L");
      emblem();
      if (f < 6) { fx(14, 3 + b + Math.floor(f / 2), "P"); }
    } else if (o < 0.5) {
      const w = Math.round((1 - o * 2) * 9) + 1;
      rect(9, 4, 9, 15, "P"); rect(9, 4, 1, 15, "p");
      rect(9, 3, w, 16, "N"); rect(9, 3, w, 1, "L");
      if (w > 5) rect(11, 9, w - 5, 3, "Y");
    } else {
      const w = Math.round((o - 0.5) * 2 * 8) + 1;
      rect(10, 4, 10, 15, "N"); rect(11, 5, 8, 13, "P");
      rect(11 - w, 4, w, 15, "N");
      if (w > 1) rect(12 - w, 5, w - 1, 13, "P");
      rect(10, 5, 1, 13, "p");
      if (o >= 1) {
        rect(4, 6, 3, 4, "p"); put(5, 7, "N"); rect(4, 9, 3, 1, "N");
        put(8, 7, "p"); put(9, 7, "p"); put(8, 9, "p"); put(9, 9, "p");
        const stamps = [[3, 11, 15, "R"], [11, 6, 19, "B"], [6, 14, 23, "G"], [15, 11, 27, "O"], [11, 14, 31, "V"]];
        for (const [x, y, at, c] of stamps) {
          const t = f - at;
          if (t < 0) continue;
          map([".##.", "#..#", "#..#", ".##."].map((r) => r.replace(/#/g, c)), x, y);
          put(x + 1, y + 1, c);
          if (t < 3) { fx(x - 1, y - 1, "Y"); fx(x + 4, y - 1, "Y"); fx(x - 1, y + 4, "Y"); fx(x + 4, y + 4, "Y"); }
        }
      }
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return passport_book_8bit;
},
function(){
const mud_splat_8bit = (() => {
  // べちゃりと泥はね　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","M":"#80501c","m":"#563014","H":"#a87434","W":"#e0b470","s":"#c89050"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const blob = (x, y, r) => {
      ell(x, y, r, r, "M");
      if (r >= 1.5) { put(x - r * 0.4, y - r * 0.4, "W"); put(x + r * 0.5, y + r * 0.5, "m"); }
    };
    if (f < 6) {
      const t = f / 6, x = 5 + t * 6, y = 16 - t * 5.5, r = 2 + t;
      line(x - 3, y + 3, x, y, "m"); line(x - 3, y + 2, x - 1, y, "M");
      blob(x, y, r);
      for (const [dx, dy] of [[15, 4], [17, 8], [12, 2]]) blob(dx, dy + f * 0.3, 0.8);
      fx(x - 6, y + 3, "s"); fx(x - 4, y + 5, "s");
      return;
    }
    const t = f - 6;
    const grow = Math.min(1, (t + 1) / 5), fall = Math.max(0, t - 10);
    const shrink = t < 30 ? 1 : Math.max(0, 1 - (t - 30) / 11);
    const k = grow * (0.35 + 0.65 * shrink);
    if (shrink > 0) {
      for (const [a, L] of [[-2.7, 8.2], [-2.15, 7.6], [-1.57, 8.2], [-0.95, 7.6], [-0.4, 8.4], [0.2, 7], [2.95, 8]]) {
        const x = 10.5 + Math.cos(a) * L * k, y = 11 + Math.sin(a) * L * k + Math.min(1, fall * 0.06);
        line(10.5 + Math.cos(a) * 2, 11 + Math.sin(a) * 2, x, y, "M");
        ell(x, y, 0.8 + shrink * 0.3, 0.8 + shrink * 0.3, "M");
      }
      ell(10.5, 11, 4.8 * k + 0.5, 4 * k + 0.5, "M");
      ell(10.5, 10.5, 2.6 * k, 2.2 * k, "H");
      put(10.5 - 2 * k, 10.5 - 1.5 * k, "W"); put(10.5 - k, 10.5 - 2 * k, "W");
    }
    for (const [dx, delay, sp] of [[-3, 0, 1], [0, 3, 1.35], [3, 6, 0.85]]) {
      const u = t - delay - 3;
      if (u < 0 || shrink <= 0.15) continue;
      const len = Math.min(5, u * 0.22 * sp) * (0.4 + 0.6 * shrink);
      const x = Math.round(10.5 + dx), y0 = 11 + 3 * k;
      line(x, y0, x, y0 + len, "M");
      blob(x + 0.5, Math.min(18, y0 + len), 0.9);
    }
    if (t < 4) for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10;
      fx(10.5 + Math.cos(a) * (8 + t * 0.6), 11 + Math.sin(a) * (8 + t * 0.6), "s");
    }
    if (t >= 34) { const q = t - 34; blob(3 + q * 0.8, 18 - q * 0.3, 0.8 + q * 0.12); }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return mud_splat_8bit;
},
function(){
const mammatus_cloud_8bit = (() => {
  // こぶが垂れる乳房雲　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","T":"#c86870","H":"#f4a478","h":"#ffd0a0","D":"#8c4068","d":"#643060","O":"#f09058","Y":"#ffd080","w":"#fff0d0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    ell(6, 6, 4, 3, "T"); ell(11, 5, 5, 3.2, "T"); ell(15.5, 6.5, 3.8, 2.8, "T");
    rect(2, 6, 18, 3, "T");
    for (const [x, y] of [[4, 4], [5, 3], [6, 3], [9, 3], [10, 2], [11, 2], [12, 3], [15, 4], [16, 4]]) put(x, y, "H");
    rect(2, 9, 18, 2, "D");
    const lobe = (x, y, k) => {
      const dy = y + Math.round(Math.sin(ph * 2 - x * 0.45 + k) * 0.8);
      rect(x + 1, 10, 2, dy - 10, "D");
      map([".DD.", "THHO", "THhO", ".OO."], x, dy);
      put(x - 1, dy + 1, "K"); put(x - 1, dy + 2, "K"); put(x + 4, dy + 1, "K"); put(x + 4, dy + 2, "K");
      put(x, dy + 3, "K"); put(x + 3, dy + 3, "K");
    };
    for (const x of [3, 9, 15]) lobe(x, 10, 1.6);
    lobe(6, 15, 0); lobe(12, 15, 3.1);
    for (let i = 0; i < 3; i++) {
      const x = 2 + Math.floor((f * 0.33 + i * 6) % 15);
      for (let k = 0; k < 3; k++) fx(x + k, 19 + (i === 1 ? 1 : 0), i === 1 ? "Y" : "O");
    }
    if (f % 24 < 7) { fx(18, 3, "w"); if (f % 24 > 1 && f % 24 < 5) { fx(17, 3, "Y"); fx(19, 3, "Y"); fx(18, 2, "Y"); fx(18, 4, "Y"); } }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return mammatus_cloud_8bit;
},
function(){
const crucible_heating_8bit = (() => {
  // 素焼きるつぼの加熱　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","W":"#fff4e4","H":"#ffffff","w":"#d8c4ac","R":"#f04020","O":"#ff9030","Y":"#ffd860","I":"#788098","i":"#484c64","C":"#c87850","B":"#2870e8","b":"#68c0ff","c":"#d8f4ff","G":"#d8a838"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    line(4, 13, 3, 19, "I"); line(17, 13, 18, 19, "i");
    rect(10, 17, 2, 2, "G"); rect(8, 19, 6, 1, "i");
    const s = Math.floor(f / 3) & 1;
    map(s ? [".b..", ".bB.", "BbbB", "BccB"] : ["..b.", ".Bb.", "BbbB", "BccB"], 9, 13);
    rect(3, 12, 16, 1, "C");
    for (let x = 5; x <= 17; x += 4) put(x, 12, "i");
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    map(["WWWWWwww", "WWWWWwww", "HWWWWwww", ".HWWWww.", "..ORRO.."], 7, 7);
    rect(9, 11, 4, 1, glow > 0.4 ? "O" : "R");
    rect(6, 6, 10, 1, glow > 0.7 ? "O" : "R");
    if (glow > 0.3) { put(9, 6, "Y"); put(12, 6, "Y"); }
    const j = f % 12 < 6 ? [0, -1, -1, 0, 0, -1][f % 6] : 0;
    const tl = f % 12 < 3 ? -1 : f % 12 < 6 ? 1 : 0;
    for (let x = 6; x <= 15; x++) put(x, 4 + j + (x < 9 ? -Math.min(0, tl) : x > 12 ? Math.max(0, tl) : 0), x < 11 ? "H" : "w");
    rect(8, 3 + j, 6, 1, "W");
    rect(10, 2 + j, 2, 1, "w");
    if (j < 0) { fx(4, 4, "O"); fx(3, 3, "O"); fx(17, 4, "O"); fx(18, 3, "O"); }
    for (const [bx, d] of [[3, 0], [18, 6]]) {
      for (let k = 0; k < 3; k++) fx(bx + Math.sin(k * 1.4 - ph * 4) * 0.6, 10 - k * 2 - ((f + d) % 12) / 6, "O");
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return crucible_heating_8bit;
},
function(){
const sarong_wrap_8bit = (() => {
  // 腰に巻くサロン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","S":"#e8a870","s":"#b87850","I":"#2c3c90","i":"#1c2460","L":"#5870c8","B":"#a05c28","b":"#6c3818","C":"#fff0c8","c":"#8c9cc0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const wave = (y) => Math.round(Math.sin(ph * 2 - y * 0.5) * Math.max(0, y - 10) / 8);
    rect(8, 2, 6, 4, "S"); rect(8, 2, 1, 4, "s"); put(11, 4, "s");
    rect(8, 18, 2, 2, "S"); rect(12, 18, 2, 2, "S"); put(7, 19, "S"); put(14, 19, "S");
    for (let y = 6; y <= 17; y++) {
      const hw = y < 8 ? 4 : y < 10 ? 5 : 6;
      const dx = wave(y);
      for (let x = 11 - hw; x < 11 + hw; x++) {
        const u = x, v = y + Math.round(Math.sin(ph * 2 - x * 0.7) * 0.6);
        let c = "I";
        if (v >= 16) c = (u + v) % 3 === 0 ? "C" : "B";
        else if (v === 15) c = "C";
        else if ((u + v) % 6 === 0 || (u - v + 60) % 6 === 0) c = "B";
        else if (u % 6 === 2 && v % 6 === 2) c = "C";
        if (c === "I" && x < 11 - hw + 2) c = "L";
        if (c === "I" && x > 8 + hw) c = "i";
        put(x + dx, y, c);
      }
    }
    rect(6, 6, 10, 2, "B"); rect(7, 6, 8, 1, "C");
    for (let x = 8; x < 15; x += 2) put(x, 6, "b");
    // ひらめく結び端
    const s = Math.sin(ph * 2), s2 = Math.sin(ph * 2 - 1.3);
    for (let k = 0; k < 7; k++) {
      const x = Math.round(12 + k * 0.7 + (s2 * k) / 4), y = 8 + k;
      put(x, y, "C"); put(x + 1, y, "L"); if (k > 1) put(x + 2, y, "I");
    }
    for (let k = 0; k < 5; k++) put(10 + Math.round(s * k / 5), 9 + k, k % 2 ? "C" : "B");
    map(["II.II", "IIBII", ".BbB."], 8, 6);
    if (Math.abs(s) > 0.8) { fx(19, 10, "c"); fx(19, 11, "c"); }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return sarong_wrap_8bit;
},
function(){
const wobbegong_8bit = (() => {
  // 海底に化けるオオセ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","B":"#94642c","b":"#684420","d":"#422c14","P":"#d8ac60","S":"#f4e4b8","s":"#c8ac70","W":"#489048","m":"#3c1820","F":"#40c8e0","f":"#2080b0","w":"#ffffff","c":"#9fdcf0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const gulp = f >= 27 && f < 35 ? 1 : f >= 24 && f < 27 ? (f - 23) / 4 : f >= 35 && f < 39 ? (39 - f) / 5 : 0;
    for (let y = 5; y < 17; y++) put(17 + Math.round(Math.sin(ph * 2 + y * 0.6) * 0.7), y, "W");
    ell(10.5, 17.5, 8.4, 1.8, "S");
    for (let i = 0; i < 9; i++) put(3 + (i * 7) % 16, 17 + (i % 3), "s");
    const tw = Math.round(Math.sin(ph));
    map(["....b", "...bB", "..bBB", ".bBBb", "BBBb.", "BBbb."], 15, 6 + tw);
    ell(8.5, 12.5, 6.2, 3.2, "B");
    ell(13, 12.5, 4.5, 2, "B");
    rect(15, 11 + (tw > 0 ? 1 : 0), 3, 2, "B");
    map(["..bb", ".bBB"], 9, 8);
    rect(4, 16, 13, 1, "K");
    map(["bbB", ".bbb"], 11, 15);
    for (const [x, y] of [[8, 10], [12, 12], [10, 14], [6, 13], [15, 11]]) {
      put(x, y, "d"); put(x + 1, y, "d"); put(x, y - 1, "P"); put(x + 1, y + 1, "P");
    }
    for (const x of [5, 9]) {
      if (gulp >= 1) { put(x - 1, 11, "K"); put(x, 11, "K"); }
      else { put(x - 1, 9, "S"); put(x, 9, "S"); put(x - 1, 10, "K"); put(x, 10, "S"); }
    }
    const mh = 1 + Math.round(gulp * 2);
    rect(3, 14, 7, mh, "m");
    rect(3, 13, 8, 1, "P");
    if (gulp > 0.5) { put(4, 14, "w"); put(6, 14, "w"); put(8, 14, "w"); }
    // 口周りの房
    [[3, 12, -1, 0], [3, 14, -1, 1], [4, 14 + mh, 0, 1], [6, 14 + mh, 0, 1], [8, 14 + mh, 1, 0], [11, 15, 0, 1]].forEach(([x, y, dx, dy], i) => {
      const w = Math.round(Math.sin(ph * 3 + i * 1.3) * 0.7);
      put(x, y, i % 2 ? "B" : "P");
      put(x + dx + (dy ? w : 0), y + dy + (dy ? 0 : w), i % 2 ? "B" : "P");
    });
    if (f < 30) {
      let x, y;
      if (f < 12) { x = 14 - f * 0.9; y = 3 + f * 0.75; }
      else if (f < 24) { x = 3 + Math.sin(f) * 0.6; y = 12 + Math.sin(f * 0.5); }
      else { x = 3 + (f - 23) * 0.4; y = 12 + (f - 23) * 0.35; }
      if (f < 27) map(["FF.f", "KFFf", "FF.f"], Math.round(x), Math.round(y) - 1);
      else map(["Ff"], Math.round(x), Math.round(y));
    }
    if (f >= 26 && f < 34) for (let i = 0; i < 3; i++) {
      const t = ((f * 2 + i * 3) % 10) / 10;
      fx(2 + t * 2, 9 + i * 4 + t * (5 - i * 4) * 0.8, "c");
    }
    if (f >= 36 || f < 6) { const u = (f + 12) % 48; fx(3, 8 - u * 0.25, "c"); fx(5, 6 - u * 0.2, "c"); }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return wobbegong_8bit;
}
]);
