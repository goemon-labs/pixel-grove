window.pixelBatch("4481-8bit",[
function(){
const ball_pit_8bit = (() => {
  // ボールプール　12fps・30コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function rnd(n) {
    const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453;
    return v - Math.floor(v);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const balls = [["#e32f3c", "#ff8a7c"], ["#ffcc32", "#fff08a"], ["#32b852", "#90ee90"], ["#2f70e0", "#7ab8ff"]];
    ell(12, 13, 9.2, 4.6, "#98e4fa");
    ell(12, 13.4, 7.8, 3.4, "#2a6c94");
    const spots = [[7, 12], [10, 10], [13, 11], [16, 11], [5, 13], [9, 13], [12, 14], [15, 13], [17, 13], [7, 15], [11, 15], [14, 15]];
    spots.forEach(([x, y], n) => {
      const j = Math.round(0.8 * Math.sin(TAU * t / 15 + n * 2.1));
      const c = balls[(n * 3 + (n > 3 ? 1 : 0)) % 4];
      rect(x, y + j, 2, 2, c[0]);
      put(x, y + j, c[1]);
    });
    for (let x = 3; x <= 21; x++) {
      const h = Math.sqrt(Math.max(0, 1 - ((x - 12) / 9.3) ** 2));
      const top = Math.round(13.5 + 3.5 * h), bottom = Math.round(16 + 5 * h);
      for (let y = top; y <= bottom; y++) put(x, y, y === top ? "#e6fcff" : x > 17 || y === bottom ? "#2f86b8" : "#5fc3e8");
    }
    for (const [x, y] of [[5, 17], [9, 19], [15, 19], [19, 17]]) put(x, y, "#ffffff");
    outline();
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 5) % 30) / 30;
      const spread = [-5, 3, -2, 5, 0, -4][i];
      const x = Math.round(11.5 + spread * (0.5 + p * 0.7));
      const y = Math.round(12 - Math.sin(p * Math.PI) * (6 + rnd(i) * 3));
      if (p > 0.06 && p < 0.94) {
        const c = balls[i % 4];
        rect(x - 1, y - 1, 4, 4, K);
        put(x - 1, y - 1, null); put(x + 2, y - 1, null); put(x - 1, y + 2, null); put(x + 2, y + 2, null);
        rect(x, y, 2, 2, c[0]);
        put(x, y, c[1]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 30) + 30) % 30;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return ball_pit_8bit;
},
function(){
const floating_balloons_sky_8bit = (() => {
  // 気球舞う朝空　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const inside = (x, y) => x >= 3 && x <= 20 && y >= 3 && y <= 20 && !((x === 3 || x === 20) && (y === 3 || y === 20));
    const cdot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (inside(x, y)) put(x, y, c); };
    const sky = ["#9fd2fa", "#bfe4ff", "#dcebfb", "#fbdfe8", "#ffc9d6", "#ffdcc4"];
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) cdot(x, y, sky[Math.min(5, Math.floor((y - 3) / 2.6))]);
    for (const [bx, by] of [[1, 5], [11, 12]]) {
      const x = bx + Math.floor(t * 18 / 60);
      for (const [ox, oy] of [[0, 0], [1, 0], [2, 0], [3, 0], [1, -1], [2, -1]]) cdot(3 + (x + ox) % 18, by + oy, "#ffffff");
    }
    for (let x = 3; x <= 20; x++) {
      const h1 = Math.round(17 - 1.5 * Math.sin((x - 2) / 3));
      const h2 = Math.round(19 - 1.2 * Math.sin((x + 4) / 2.2));
      for (let y = h1; y <= 20; y++) cdot(x, y, y === h1 ? "#c8f08a" : "#70bc5a");
      for (let y = h2; y <= 20; y++) cdot(x, y, y === h2 ? "#8fe06a" : "#3fa04c");
    }
    const bob = (ph, amp) => Math.round(amp * Math.sin(TAU * t / 60 + ph));
    const small = (x, y, a, b) => {
      cdot(x, y - 1, a); cdot(x - 1, y, a); cdot(x, y, b); cdot(x + 1, y, a); cdot(x, y + 1, a);
      cdot(x, y + 3, "#7a3f1c");
    };
    small(17, 7 + bob(2, 1), "#ffcc32", "#ffffff");
    small(6, 12 + bob(4, 1), "#38c070", "#ffd84a");
    small(17, 14 + bob(3.6, 1), "#7c54e0", "#6fd0ee");
    const y = 8 + bob(0, 1);
    [3, 5, 7, 7, 5, 3].forEach((w, j) => {
      for (let i = -1; i <= w; i++) cdot(11 - (w - 1) / 2 + i, y - 3 + j, "#5a1c3a");
    });
    [3, 5].forEach((w, j) => { for (let i = 0; i < w; i++) cdot(11 - (w - 1) / 2 + i, y - 4 + j * 0, "#5a1c3a"); });
    [3, 5, 7, 7, 5, 3].forEach((w, j) => {
      for (let i = 0; i < w; i++) {
        const x = 11 - (w - 1) / 2 + i;
        const d = Math.abs(x - 11);
        cdot(x, y - 3 + j, d === 0 || d === 3 ? "#ee3f4c" : d === 1 ? "#fff0c8" : x < 11 ? "#ff8a7c" : "#99142c");
      }
    });
    cdot(10, y + 3, "#6a3a24"); cdot(12, y + 3, "#6a3a24");
    for (let x = 10; x <= 12; x++) cdot(x, y + 4, "#b86c30");
    outline();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return floating_balloons_sky_8bit;
},
function(){
const rainy_window_city_crossing_8bit = (() => {
  // 雨の交差点夜景　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function rnd(n) {
    const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453;
    return v - Math.floor(v);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const inside = (x, y) => x >= 3 && x <= 20 && y >= 3 && y <= 20;
    const cdot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (inside(x, y)) put(x, y, c); };
    const cbox = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cdot(x + i, y + j, c); };
    cbox(3, 3, 18, 10, "#1a1c3e");
    cbox(3, 5, 4, 8, "#2e3363");
    cbox(8, 4, 5, 9, "#323a70");
    cbox(14, 7, 3, 6, "#262b58");
    cbox(17, 4, 4, 9, "#30366a");
    for (const [x, y, c] of [[4, 6, "#ffd66a"], [4, 9, "#74e0ff"], [9, 5, "#ffd66a"], [11, 7, "#74e0ff"], [15, 9, "#ffd66a"], [18, 5, "#74e0ff"], [19, 10, "#ffd66a"], [9, 11, "#ffd66a"]]) cdot(x, y, c);
    const blink = Math.floor(t / 15) % 2;
    cbox(9, 8, 3, 2, blink ? "#ff7aa0" : "#e8366a");
    cbox(18, 7, 1, 3, blink ? "#8ff0ff" : "#2a8ae8");
    cbox(3, 13, 18, 8, "#141830");
    cbox(3, 13, 18, 1, "#7a82b8");
    for (const [lx, c] of [[4, "#ff4a5a"], [9, "#ffc84a"], [12, "#ff5a94"], [15, "#46d8ff"], [19, "#3a9cff"]]) {
      for (let y = 14; y <= 20; y++) {
        const wob = Math.round(Math.sin(y * 1.7 + TAU * t / 12 + lx));
        if ((y + lx) % 3 !== 0) cdot(lx + wob, y, y < 17 ? c : "#56407c");
      }
    }
    for (let x = 5; x <= 18; x += 3) cbox(x, 19, 2, 1, "#9aa4cc");
    const red = Math.floor(t / 30) % 2 === 0;
    cbox(3, 8, 1, 6, "#4a4e70");
    cdot(3, 8, red ? "#ff3f50" : "#5a2030");
    cdot(3, 10, red ? "#1e4a54" : "#40f0d0");
    const person = (x, y, u, lt, coat) => {
      cbox(x - 2, y - 2, 5, 1, lt);
      cbox(x - 3, y - 1, 7, 2, u);
      cbox(x - 1, y - 3, 3, 1, lt);
      cbox(x - 1, y + 1, 3, 3, coat);
      cbox(x - 1, y + 4, 1, 2, "#0a0814");
      cbox(x + 1, y + 4, 1, 2, "#0a0814");
    };
    const mv = Math.round(Math.sin(TAU * t / 60));
    const sway = Math.floor(t / 6) % 2;
    person(7 + mv, 14 - sway, "#e32f4c", "#ff6a7c", "#7c82b4");
    person(16 - mv, 14 + sway, "#2f88e0", "#5abcff", "#6a70a0");
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 5) % 15;
      const x = [11, 5, 17][i], y = [18, 20, 20][i], r = Math.floor(p / 4);
      if (p < 12) { cdot(x - r, y, "#8fb4e8"); cdot(x + r, y, "#8fb4e8"); }
    }
    for (let i = 0; i < 10; i++) {
      const y = 3 + (Math.floor(rnd(i) * 20) + t) % 20;
      const x = 3 + (Math.floor(rnd(i + 50) * 18) - Math.floor((y - 3) / 3) + 36) % 18;
      cdot(x, y, "#7f9ad0"); cdot(x, y + 1, "#cfe4ff");
    }
    outline();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return rainy_window_city_crossing_8bit;
},
function(){
const moon_pampas_field_8bit = (() => {
  // 名月とすすき野　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const inside = (x, y) => x >= 3 && x <= 20 && y >= 3 && y <= 20 && !((x === 3 || x === 20) && (y === 3 || y === 20));
    const cdot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (inside(x, y)) put(x, y, c); };
    const sky = ["#141640", "#1d2158", "#293070", "#3a4288", "#565698"];
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) cdot(x, y, sky[Math.min(4, Math.floor((y - 3) / 3))]);
    [[5, 5], [8, 4], [4, 10], [19, 12], [19, 4]].forEach(([x, y], i) => cdot(x, y, (t + i * 5) % 20 < 10 ? "#ffffff" : "#8c92d0"));
    const mx = 13, my = 9;
    for (let y = my - 5; y <= my + 5; y++) for (let x = mx - 5; x <= mx + 5; x++) {
      const d = Math.hypot(x - mx, y - my);
      if (d > 4.9) continue;
      const l = (x - mx) * 0.6 + (y - my) * 0.8;
      cdot(x, y, d > 3.8 && l > 1 ? "#f0a828" : l < -2.5 ? "#fffbd0" : l < 1 ? "#ffec7a" : "#ffd646");
    }
    cdot(12, 8, "#f6c440"); cdot(15, 10, "#f6c440"); cdot(14, 10, "#f6c440");
    const cx = Math.floor(((t + 14) % 60) * 18 / 60);
    for (const [ox, oy, w] of [[0, 0, 7], [2, -1, 4]]) {
      for (let i = 0; i < w; i++) cdot(3 + (cx + ox + i) % 18, 11 + oy, oy < 0 ? "#b4a8d0" : "#7a74b0");
    }
    for (let x = 3; x <= 20; x++) {
      const h = Math.round(15 - 3 * Math.max(0, 1 - Math.abs(x - 6) / 6) - 2 * Math.max(0, 1 - Math.abs(x - 19) / 5));
      for (let y = h; y <= 20; y++) cdot(x, y, y === h ? "#6a70b4" : y < 18 ? "#252a5e" : "#1a2440");
    }
    for (let i = 0; i < 5; i++) {
      const bx = 4 + i * 4;
      const top = [14, 16, 13, 15, 14][i];
      const sw = 1.4 * Math.sin(TAU * t / 30 - i * 0.9);
      for (let y = 20; y > top; y--) {
        const q = (20 - y) / (20 - top);
        cdot(bx + sw * q * q, y, "#b0a878");
      }
      const px = Math.round(bx + sw);
      cdot(px, top, "#ffffff"); cdot(px, top - 1, "#ffffff");
      cdot(px + 1, top - 2, "#ffffff"); cdot(px + 2, top - 2, "#dcdcf0");
      cdot(px + 1, top - 1, "#dcdcf0"); cdot(px + 2, top - 1, "#9c9cc0"); cdot(px + 3, top - 1, "#9c9cc0");
    }
    outline();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return moon_pampas_field_8bit;
},
function(){
const speed_arrow_floor_8bit = (() => {
  // 加速の矢印床　12fps・20コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    poly([[3, 19], [21.5, 19], [21.5, 21.5], [3, 21.5]], "#35324a");
    poly([[7, 3], [17.5, 3], [21.5, 19], [3, 19]], "#47455f");
    poly([[8, 4], [16.5, 4], [20, 18], [4.5, 18]], "#1c1a2a");
    for (const [x, y] of [[8, 4], [16, 4], [5, 17], [19, 17]]) put(x, y, "#c8cce4");
    const phase = Math.floor(t / 5) % 4;
    [[14, 5], [10, 4], [6, 3]].forEach(([y, w], i) => {
      const lit = phase === i, trail = (phase + 3) % 4 === i;
      const top = lit ? "#eaff8a" : trail ? "#aaf040" : "#569c2a";
      const low = lit ? "#c8ff3a" : trail ? "#7ccc22" : "#3c7a22";
      for (let k = -w; k <= w; k++) {
        const yy = y + Math.ceil(Math.abs(k) * 0.6);
        put(12 + k, yy, top);
        put(12 + k, yy + 1, low);
      }
    });
    for (let k = 0; k < 4; k++) {
      rect(5 + k * 4, 20, 2, 1, (phase - k + 4) % 4 === 0 ? "#d8ff5a" : "#3c6a28");
    }
    outline();
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 5) % 20) / 20;
      const side = i % 2 ? 1 : -1;
      const y = 17 - p * 13;
      const x = 12 + side * (5.5 + (y - 3) * 0.25);
      put(x, y, p < 0.5 ? "#c8ff3a" : "#7ccc22");
      put(x, y + 1, "#7ccc22");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 20) + 20) % 20;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return speed_arrow_floor_8bit;
},
function(){
const karst_pinnacles_8bit = (() => {
  // 石灰岩の尖塔群　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function rnd(n) {
    const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453;
    return v - Math.floor(v);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    ell(12, 18.5, 9.2, 3.2, "#6c5250");
    ell(12, 17.5, 9.2, 2.8, "#3c9444");
    for (let i = 0; i < 16; i++) put(4 + rnd(i) * 16, 16 + rnd(i + 70) * 4, i % 2 ? "#2a7a3c" : "#8cd860");
    const step = Math.floor(t / 4) % 15;
    [[8, 7, 16, 2], [16, 6, 16, 2], [12, 3, 17, 2], [5, 11, 18, 1.5], [19, 10, 18, 1.5], [10, 12, 20, 2], [15, 13, 20, 2]].forEach(([x, tip, base, w], i) => {
      for (let y = tip; y <= base; y++) {
        const half = Math.min(w, Math.floor((y - tip + 1) / 3));
        for (let d = -half; d <= half; d++) {
          put(x + d, y, step === i && d <= 0 ? (d === -half ? "#fff8c0" : "#ffffff") : d < 0 ? "#f8f8f4" : d === 0 ? "#ccd0da" : d < half ? "#989cb4" : "#5c6080");
        }
        if (half) put(x - half - 1, y, "#444868");
      }
      put(x - 1, base + 1, "#62bc50");
      put(x, base + 1, "#359040");
      put(x + 1, base + 1, "#1f6438");
    });
    const shade = { "#f8f8f4": "#b0b8d4", "#ccd0da": "#8c94b8", "#989cb4": "#6a709a", "#5c6080": "#444868", "#62bc50": "#3c8450", "#3c9444": "#27683f", "#8cd860": "#549850", "#2a7a3c": "#1c5434", "#359040": "#24603c", "#1f6438": "#164630", "#ffffff": "#b0b8d4" };
    const sx = -8 + t * 0.7;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.4 - sx;
      const c = G[y * S + x];
      if (d > 0 && d < 6 && shade[c]) G[y * S + x] = shade[c];
    }
    outline();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return karst_pinnacles_8bit;
},
function(){
const bouncy_mushroom_pad_8bit = (() => {
  // 跳ねるキノコ足場　12fps・30コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r) {
    put(x, y, "#ffffff");
    if (r) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const q = (t % 30) / 30;
    const sq = q < 0.3 ? Math.sin(q / 0.3 * Math.PI) : -0.45 * Math.sin((q - 0.3) / 0.7 * TAU) * (1 - (q - 0.3) / 0.7);
    const base = 12 + Math.round(sq * 3);
    const rx = 9 + sq * 0.6, ry = 8 - sq * 2;
    ell(12, 21, 7, 1, "#3c9444");
    poly([[8.5, base], [16.5, base], [17.5, 21], [7.5, 21]], "#fff0de");
    rect(15, base + 1, 1, 20 - base, "#f0dcc8");
    for (let y = 1; y <= base + 1; y++) for (let x = 1; x < S - 1; x++) {
      const u = (x - 12) / rx;
      if (Math.abs(u) > 1) continue;
      if (y < base - ry * Math.pow(1 - u * u, 0.55)) continue;
      const l = -u * 0.6 + (base - y) / ry;
      put(x, y, y > base - 0.5 ? "#35248c" : l > 1.1 ? "#8674f4" : "#5a48d0");
    }
    rect(9, base + 2, 7, 1, "#c8a8d0");
    const dy = Math.round(sq * 1.5);
    rect(11, base - 7 + dy, 3, 2, "#ffffff");
    rect(6, base - 4 + dy, 2, 2, "#f4f4ff");
    rect(17, base - 3, 2, 2, "#f4f4ff");
    put(13, base - 2, "#f4f4ff");
    put(4, base - 1, "#ffffff");
    for (const x of [10, 14]) {
      put(x, base + 4, K);
      if (sq <= 0.55) put(x, base + 3, K);
    }
    put(9, base + 5, "#ff9c9c");
    put(15, base + 5, "#ff9c9c");
    put(12, base + 5, "#8a3044");
    outline();
    for (let i = 0; i < 5; i++) {
      const p = ((t + i * 13) % 30) / 30;
      const x = [3, 7, 12, 17, 20][i];
      const y = [9, 5, 4, 5, 9][i] - p * 3;
      const i2 = Math.max(2, Math.round(y));
      if (p < 0.8 && !G[i2 * S + x]) spark(x, i2, i % 2 ? "#5ce8d8" : "#c89cff", p > 0.2 && p < 0.5 && i2 > 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 30) + 30) % 30;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return bouncy_mushroom_pad_8bit;
},
function(){
const business_card_holder_8bit = (() => {
  // 名刺入れ　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r) {
    put(x, y, "#ffffff");
    if (r) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const u = (t + 24) % 60;
    const ease = (a) => Math.max(0, Math.min(1, a));
    const open = u < 50 ? ease(u / 10) : 1 - ease((u - 50) / 9);
    const rise = u < 30 ? ease((u - 12) / 10) : 1 - ease((u - 40) / 8);
    const fy = 12 - Math.round(open * 11) + 6;
    if (fy < 12) poly([[3, 12.5], [21, 12.5], [20, fy - 0.2], [4, fy - 0.2]], "#4a5ca0");
    rect(3, 11, 18, 10, "#26347c");
    rect(5, 10, 13, 5, "#b0b4d0");
    rect(6, 11, 13, 5, "#f4f4fa");
    const cy = 12 - Math.round(rise * 6);
    rect(6, cy, 12, 7, "#ffffff");
    rect(17, cy + 1, 1, 6, "#dfe2f2");
    rect(3, 15, 18, 7, "#26347c");
    rect(3, 15, 18, 1, "#3c50a8");
    for (let x = 5; x < 20; x += 3) put(x, 20, "#8294e0");
    rect(10, 15, 5, 1, "#f4f4fa");
    rect(16, 17, 2, 2, "#e0a828");
    put(16, 17, "#ffd858");
    if (fy >= 12) {
      poly([[3, 12], [21, 12], [21, 13], [19, fy + 1], [5, fy + 1], [3, 13]], "#32449a");
      rect(4, 13, 16, 1, "#4c62bc");
      rect(11, fy - 1, 3, 1, "#e0a828");
    }
    outline();
    if (rise > 0.95 && u % 10 < 6) spark(19, cy, "#ffd858", 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return business_card_holder_8bit;
},
function(){
const awl_tool_stationery_8bit = (() => {
  // 千枚通し　12fps・30コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r) {
    put(x, y, "#ffffff");
    if (r) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    poly([[3, 16.5], [9, 13.5], [18, 16], [11.5, 19.5]], "#f8f4ea");
    poly([[3, 17], [11.5, 19.8], [18, 16.5], [18, 18.6], [11.5, 21.8], [3, 19]], "#e8e4ee");
    line(3, 18, 11, 20, "#a8a0b8");
    line(12, 20, 17, 17, "#a8a0b8");
    const u = t % 30;
    const down = u < 5 ? u / 5 : u < 12 ? 1 : u < 17 ? 1 - (u - 12) / 5 : 0;
    const dy = Math.round(down * 3) - 2;
    const hx = 9, hy = 16;
    if (u >= 12 || u < 2) put(hx, hy, "#3a2c48");
    const ty = hy + dy;
    line(hx, ty, hx + 4, ty - 6, "#e8eefc");
    line(hx + 1, ty, hx + 5, ty - 6, "#a9b4cc");
    rect(hx + 4, ty - 8, 3, 2, "#e0a828");
    put(hx + 4, ty - 8, "#ffd858");
    ell(hx + 8, ty - 9, 2.7, 2.7, "#a8522a");
    rect(hx + 6, ty - 9, 2, 2, "#a8522a");
    put(hx + 7, ty - 11, "#ffd9a0");
    put(hx + 6, ty - 10, "#ffd9a0");
    put(hx + 7, ty - 10, "#d8823c");
    put(hx + 9, ty - 8, "#6a2e18");
    put(hx + 10, ty - 9, "#6a2e18");
    outline();
    line(15, 19, 19, 16, K);
    line(16, 21, 21, 17, K);
    line(16, 20, 20, 17, "#e32f3c");
    line(15, 20, 19, 17, "#ff6a5c");
    put(20, 16, K); put(21, 18, "#a81c2c"); put(16, 21, "#a81c2c"); put(14, 20, K);
    if (u >= 14 && u < 26) spark(hx + 1, hy, "#ffd040", u < 21);
    if (u >= 5 && u < 9) for (const [a, b] of [[-3, -2], [4, -1], [-4, 0]]) put(hx + a, hy + b, "#f0a020");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 30) + 30) % 30;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return awl_tool_stationery_8bit;
},
function(){
const charango_8bit = (() => {
  // チャランゴ　12fps・20コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    ell(8, 16, 5.2, 5.2, "#c06c28");
    ell(11.5, 12.5, 3.6, 3.6, "#c06c28");
    ell(7.8, 16, 4, 4, "#f0bc6a");
    ell(11, 13, 2.4, 2.4, "#f0bc6a");
    put(5, 14, "#fff0c8"); put(6, 13, "#fff0c8");
    for (let k = 0; k < 7; k++) { rect(12 + k, 10 - k, 2, 2, "#8a4a2c"); }
    put(14, 9, "#d8c8b0"); put(16, 7, "#d8c8b0"); put(18, 5, "#d8c8b0");
    poly([[17.5, 4], [19.5, 2.8], [21.4, 5], [20, 6.5]], "#e89a40");
    put(17, 3, "#e8ecf8"); put(20, 3, "#e8ecf8"); put(21, 6, "#e8ecf8");
    rect(9, 13, 3, 3, "#e84a6a");
    put(10, 14, "#2a1420"); put(9, 13, "#ffd040"); put(11, 15, "#ffd040"); put(9, 15, "#1f8a8a"); put(11, 13, "#1f8a8a");
    line(5, 17, 7, 19, "#4a2418");
    const amp = [1, 1, 0, 0][Math.floor((t % 20) / 5)];
    for (let k = 0; k <= 13; k++) {
      const w = k > 1 && k < 8 && (Math.floor(t / 2) % 2) ? amp : 0;
      put(6 + k + w, 18 - k, "#fff8e0");
    }
    outline();
    const bands = ["#e82c54", "#ffcc30", "#24b0a0", "#7a48d0", "#f47a24"];
    for (let k = 0; k < 10; k++) {
      const x = Math.round(19 + Math.sin(k / 9 * 5 - TAU * t / 20) * 1.1 * k / 9);
      const y = 7 + k;
      put(x - 1, y, K); put(x + 2, y, K);
      put(x, y, bands[Math.floor(k / 2) % 5]);
      put(x + 1, y, bands[Math.floor(k / 2) % 5]);
      if (k === 9) { put(x, y + 1, K); put(x + 1, y + 1, K); }
    }
    if (t % 20 < 10) {
      const s = t % 20 < 5 ? 0 : 1;
      line(14 + s, 16 + s, 15 + s, 18 + s, "#f0a020");
      line(11, 20 + s, 12, 21, "#f0a020");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 20) + 20) % 20;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return charango_8bit;
}
]);
