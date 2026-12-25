window.pixelBatch("4561-8bit",[
function(){
const mariachi_8bit = (() => {
  // マリアッチ楽士　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#17131f", b: "#2c2638", c: "#474058", y: "#ffcf3a", z: "#fff09a", o: "#b8791a", s: "#b96a42", t: "#e0996a", u: "#f8c393", r: "#d8283a", j: "#5a2c12", k: "#8c4a1c", l: "#c4762e", m: "#eba652", n: "#2f9fe8", p: "#ef4f8c", h: "#3a1f14" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }
  function art(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, c || row[i]);
    });
  }

  function scene(f) {
  const ph = f * Math.PI / 24;
  const sw = Math.round(Math.sin(ph * 2)), bob = f % 12 < 6 ? 0 : 1, x = 10 + sw;
  box(x - 2, 17, 2, 3, "b"); box(x + 2, 17, 2, 3, "b"); box(7, 20, 4, 1, "a"); box(12, 20, 4, 1, "a");
  box(x - 3, 12 + bob, 8, 6 - bob, "b");
  box(x, 12 + bob, 2, 2, "W"); dot(x, 13 + bob, "r"); dot(x + 1, 13 + bob, "r");
  box(x - 3, 17, 8, 1, "y");
  box(x - 2, 8 + bob, 6, 4, "u"); box(x - 2, 8 + bob, 6, 1, "h");
  dot(x - 1, 9 + bob, "K"); dot(x + 2, 9 + bob, "K");
  box(x - 1, 10 + bob, 4, 1, "h"); dot(x - 2, 11 + bob, "h"); dot(x + 3, 11 + bob, "h");
  if (f % 24 < 12) box(x, 11 + bob, 2, 1, "r");
  ell(x + 0.5, 6 + bob, 8.6, 1.4, "b"); box(x - 7, 7 + bob, 16, 1, "a");
  for (let k = -6; k <= 7; k += 3) dot(x + k, 7 + bob, "y");
  dot(x - 8, 5 + bob, "y"); dot(x + 9, 5 + bob, "y");
  poly([[x - 3, 6 + bob], [x - 1, 2 + bob], [x + 3, 2 + bob], [x + 5, 6 + bob]], "c");
  box(x - 2, 5 + bob, 6, 1, "y"); dot(x, 5 + bob, "r"); dot(x + 2, 5 + bob, "r");
  line(x + 4, 13 + bob, x + 6, 14, "c");
  line(x + 2, 15, x + 7, 12, "k"); box(x + 7, 11, 2, 2, "l");
  ell(x - 2, 17, 3.4, 2.6, "l"); ell(x + 1, 15.5, 2.2, 2, "m"); dot(x - 1, 16, "h"); dot(x - 2, 16, "h");
  line(x - 4, 19, x + 5, 13, "z");
  dot(x + 6, 14, "t"); dot(x + 5, 13, "t");
  const st = [-1, 0, 1, 0][Math.floor(f / 3) % 4];
  line(x - 4, 12 + bob, x - 5, 15, "c"); line(x - 5, 15, x - 3, 16 + st, "b");
  box(x - 2, 15 + st, 2, 2, "u");
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 16) % 48) / 48;
    art([1, 18, 1][k], Math.round([13, 12, 4][k] - t * 3), [".xx", ".x.", "xx.", "xx."], ["n", "p", "o"][k]);
  }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return mariachi_8bit;
},
function(){
const flame_test_8bit = (() => {
  // 炎色反応　12fps・48コマ
  const S = 22;
  const PAL = { "0": "#14b89c", "1": "#e05a10", "2": "#ff9a1a", "3": "#ffd23a", "5": "#8a1f9a", "6": "#d0389e", "7": "#ff78c4", "9": "#0d7a80", W: "#ffffff", K: "#251728", a: "#3a3f55", b: "#636b86", c: "#98a2be", d: "#ced6ea", j: "#5a2e16", k: "#8e4c22", l: "#c47a34", p: "#54ecb8", y: "#66b4ff", x: "#2a62d8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }
  function art(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, c || row[i]);
    });
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
  const HUES = ["123", "567", "90p"];
  const phase = Math.floor(f / 16), k = f % 16;
  const hue = HUES[phase], outer = k >= 13 ? HUES[(phase + 1) % 3] : hue;
  const fl = [0, 1, 0, 1][f % 4], lean = Math.round(Math.sin(f * Math.PI / 6));
  poly([[7.5 + lean, 2 + fl], [11.5, 8], [11.5, 11], [9, 13.5], [6, 13.5], [3.5, 11], [3.5, 8], [5, 5.5], [5.5, 7]], outer[0]);
  poly([[7.5 + lean, 5 + fl], [10.5, 9], [10, 12], [8, 13.5], [7, 13.5], [5, 11], [5, 9]], outer[1]);
  ell(7.5, 11, 1.6, 2.4, hue[2]);
  box(6, 13, 4, 1, "y"); box(7, 12, 2, 1, "x");
  box(6, 14, 4, 5, "c"); box(6, 14, 1, 5, "d"); box(9, 14, 1, 5, "b"); dot(7, 16, "K"); dot(8, 16, "K");
  line(10, 18, 12, 20, "k");
  box(3, 19, 9, 1, "b"); box(2, 20, 11, 1, "a");
  const wob = Math.round(Math.sin(f * Math.PI / 4) * 0.4);
  line(10, 9 + wob, 14, 7 + wob, "d");
  art(6, 8 + wob, [".WWW.", "W...d", "W...d", ".ddd."]);
  line(14, 7 + wob, 16, 6 + wob, "c"); line(16, 6 + wob, 20, 3 + wob, "k"); line(16, 5 + wob, 19, 3 + wob, "l"); line(17, 6 + wob, 20, 4 + wob, "j");
  for (let i = 0; i < 6; i++) {
    const t = ((f * 3 + i * 17) % 48) / 48, a = -Math.PI / 2 + ((i * 37) % 23 - 11) * 0.11;
    const r = 4 + t * 8, x = 8 + Math.cos(a) * r, y = 8 + Math.sin(a) * r + t * t * 2;
    if (t < 0.8 && y >= 1) dot(x, y, t < 0.4 ? hue[2] : hue[1]);
  }
  if (k < 5) spark(12, 11, k < 2 ? 2 : 1, hue[2]);
  for (let i = 0; i < 3; i++) {
    const x = 13 + i * 3;
    box(x, 14, 2, 1, i === phase ? "3" : "k"); box(x, 15, 2, 6, "d"); box(x, 16, 2, 4, HUES[i][1]); dot(x, 17, HUES[i][2]);
  }
  dot(13 + phase * 3, 12, f % 8 < 4 ? "3" : "2"); dot(14 + phase * 3, 12, f % 8 < 4 ? "3" : "2");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return flame_test_8bit;
},
function(){
const nurse_call_button_8bit = (() => {
  // ナースコール　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#6a6f8c", b: "#9ba3c0", c: "#c9cfe4", d: "#eef1fb", o: "#b8480c", p: "#f07818", q: "#ffa436", r: "#ffd488", e: "#8a0c1c", h: "#e8202e", i: "#ff8a80", y: "#ffc928" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }
  function art(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, c || row[i]);
    });
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function edge(c) {
    const src = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) g[i] = c;
      }
    }
  }

  function scene(f) {
  const press = f >= 4 && f < 10, call = f >= 6 && f < 44, py = press ? 1 : 0;
  const lit = call && Math.floor(f / 4) % 2 === 1;
  box(7, 2 + py, 5, 4 - py, "p"); box(8, 2 + py, 3, 1, "q"); dot(8, 3 + py, "r"); box(11, 3, 1, 3, "o");
  box(6, 5, 7, 1, "b");
  poly([[4, 6], [15, 6], [14, 14], [13, 20], [6, 20], [5, 14]], "d");
  line(13, 7, 12, 19, "c"); box(6, 6, 7, 1, "W");
  box(7, 17, 5, 1, "c"); box(7, 19, 5, 1, "c");
  ell(9.5, 9.5, 2.9, 2.9, "a"); ell(9.5, 9.5, 2, 2, lit ? "h" : "e"); dot(9, 9, lit ? "W" : "i");
  art(8, 13, [".pp.", "pWWp", ".pp."]);
  edge("a");
  let px0 = 9.5, py0 = 20;
  for (let i = 1; i <= 24; i++) {
    const u = i / 24, a = u * Math.PI * 7 - f * Math.PI / 12, r = 1.4 * Math.min(1, u * 4, (1 - u) * 4);
    const x = 10 + 9 * u + Math.cos(a) * r * 0.7, y = 20 - 9 * u * u + Math.sin(a) * r;
    line(px0, py0, x, Math.min(20, y), i % 2 ? "b" : "a"); px0 = x; py0 = Math.min(20, y);
  }
  line(19, 11, 19, 7, "b"); box(18, 7, 3, 4, "c"); box(18, 7, 1, 4, "d");
  if (lit) for (const [x, y] of [[9, 7], [6, 9], [13, 9], [9, 12]]) dot(x, y, "i");
  if (call) {
    const n = Math.floor((f - 6) / 4) % 3;
    for (let w = 0; w <= n; w++) {
      const d = w * 2;
      for (const s of [-1, 1]) {
        const x = 9.5 + s * (4.5 + d);
        dot(x, 2, w === 2 ? "q" : "p"); dot(x + s * 0.6, 3, w === 2 ? "q" : "p"); dot(x, 4, w === 2 ? "q" : "p");
      }
    }
  }
  if (press) { spark(3, 2, 1, "y"); spark(16, 2, 1, "y"); }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return nurse_call_button_8bit;
},
function(){
const twin_tails_8bit = (() => {
  // ツインテール　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#5a2410", b: "#8a3d16", c: "#b85c22", d: "#dd8332", e: "#f6ac50", h: "#ffd88c", p: "#8c0d28", q: "#d01c3a", r: "#f4455a", s: "#ff98a0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }
  function art(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, c || row[i]);
    });
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
  const ph = f * Math.PI / 24;
  const dy = Math.round(-2 * Math.abs(Math.sin(ph * 2))) + 1;
  const lag = Math.round(Math.sin(ph * 4 - 1.2)), sw = Math.round(Math.sin(ph * 2 - 0.9) * 1.2);
  ell(10.5, 8.5 + dy, 5, 6, "c"); ell(10.5, 7 + dy, 3.8, 4, "d");
  art(6, 13 + dy, ["cccccccccc", ".cb.cc.bc.", "..b.cb.b.."]);
  line(10.5, 3 + dy, 10.5, 13 + dy, "a");
  for (const [x, y] of [[8, 4], [7, 5], [13, 4], [14, 5]]) dot(x, y + dy, "h");
  line(8, 7 + dy, 7, 11 + dy, "b"); line(13, 7 + dy, 14, 11 + dy, "b");
  for (const s of [-1, 1]) {
    const X = v => 10.5 + s * v;
    poly([[X(4.5), 5 + dy], [X(8.5), 6 + dy], [X(9.8) + sw, 11 + dy], [X(8.5) + sw, 16 + lag], [X(10) + sw, 19.5 + lag], [X(6.5) + sw, 17 + lag], [X(5.5) + sw, 12 + dy], [X(5), 8 + dy]], "d");
    line(X(6.5), 8 + dy, X(7.5) + sw, 14 + dy, "e"); line(X(7.5) + sw, 15 + lag, X(8.5) + sw, 18 + lag, "b");
    line(X(4.5), 7 + dy, X(5) + sw, 14 + dy, "a"); line(X(5) + sw, 15 + dy, X(6) + sw, 17 + lag, "a"); dot(X(8), 8 + dy, "h");
  }
  for (const s of [-1, 1]) {
    const X = v => 10.5 + s * v;
    const y = 5 + dy;
    line(X(4.5), y + 1, X(3.5), y + 4 - lag, "q"); line(X(5.5), y + 1, X(6.5), y + 4 + lag, "p");
    poly([[X(5), y], [X(1.5), y - 3.5 - Math.max(0, lag)], [X(1.5), y + 1]], "r");
    poly([[X(5), y], [X(8.8), y - 3.5 - Math.max(0, lag)], [X(8.8), y + 1]], "q");
    dot(X(2.5), y - 1, "s"); box(X(5) - 0.5, y - 1, 2, 3, "p"); dot(X(4.5), y - 1, "r");
  }
  if (f % 24 < 10) spark(8, 5 + dy, f % 24 < 3 || f % 24 > 6 ? 0 : 1, "h");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return twin_tails_8bit;
},
function(){
const pinata_8bit = (() => {
  // ピニャータ　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#c0185a", b: "#ff4f8a", c: "#e8860c", d: "#ffc21c", e: "#fff07a", g: "#14925a", h: "#46d46a", p: "#2458c8", q: "#35b4f0", r: "#7a2cb4", s: "#b86cf0", j: "#6a3a18", t: "#f03a3a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
  const hit = f % 24, n = hit >= 6 ? hit - 6 : hit + 18;
  const kick = Math.exp(-n / 8) * Math.sin(n * 0.7);
  const cx = 9 + Math.round(kick * 2), cy = 10;
  line(9, 1, cx, cy - 6, "j");
  const pts = [], tips = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 3.8 : 8.4;
    pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
    if (i % 2 === 0) tips.push([cx + 7.6 * Math.cos(a), cy + 7.6 * Math.sin(a)]);
  }
  poly(pts, "b");
  for (const [x, y] of tips) line(cx, cy, x, y, "s");
  ell(cx, cy, 4.4, 4.4, "b");
  for (let dx = -4; dx <= 4; dx++) {
    const z = Math.abs(dx) % 2;
    for (const [off, c] of [[-2, "d"], [0, "h"], [2, "q"]]) if (dx * dx + (off + z) ** 2 <= 19) dot(cx + dx, cy + off + z, c);
  }
  box(cx - 1, cy - 1, 2, 2, "e"); dot(cx - 1, cy - 1, "W");
  tips.forEach(([x, y], i) => {
    const s = Math.round(Math.sin(f * Math.PI / 6 + i * 2) * 0.7);
    const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
    dot(x + Math.cos(a), y + Math.sin(a), ["d", "q", "t", "h", "d"][i]);
    dot(x + Math.cos(a) * 1.4 + s, y + Math.sin(a) * 1.4 + 1, ["t", "d", "q", "d", "h"][i]);
  });
  const sa = hit < 4 ? -0.2 - hit * 0.1 : hit < 7 ? -0.5 + (hit - 4) * 0.35 : hit < 12 ? 0.2 : 0.2 - (hit - 12) * 0.035;
  const ex = 20 - 8 * Math.cos(sa + 0.6), ey = 19 - 8 * Math.sin(sa + 0.6);
  for (let i = 0; i <= 8; i++) {
    const x = 20 + (ex - 20) * i / 8, y = 19 + (ey - 19) * i / 8;
    box(x - 0.5, y, 2, 1, Math.floor(i / 2) % 2 ? "t" : "W");
  }
  box(19, 19, 2, 2, "j");
  if (hit >= 6 && hit < 10) spark(ex - 1, ey - 1, hit < 8 ? 2 : 1, "d");
  for (let i = 0; i < 6; i++) {
    const t = (f + 48 - 7 - i * 3) % 24;
    const x = cx + (i * 5) % 11 - 5, y = 15 + t * 0.5 + t * t * 0.02 - (i % 3);
    if (t < 9 && y < 20) box(x, y, 1, 2, ["t", "q", "h", "d", "s", "b"][i]);
  }
  [[2, "t"], [4, "d"], [7, "q"], [11, "h"], [14, "s"]].forEach(([x, c], i) => { box(x, 19 + i % 2, 2, 1, c); });
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return pinata_8bit;
},
function(){
const noodle_maker_8bit = (() => {
  // 自動製麺機　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", O: "#565b76", a: "#7a7f9a", b: "#a9b0c8", c: "#d2d7e8", d: "#eef1fb", g: "#8fc4e0", h: "#c4e8f8", o: "#b87c14", y: "#f0b428", z: "#ffd95a", s: "#d9a860", t: "#f4d898", r: "#e8404a", m: "#474c66", e: "#3cc468", j: "#8c2a30" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function edge(c) {
    const src = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) g[i] = c;
      }
    }
  }

  function scene(f) {
  const ph = f * Math.PI / 24;
  box(7, 2, 8, 2, "c"); box(9, 2, 4, 1, "m");
  box(4, 4, 14, 11, "d"); box(16, 4, 2, 11, "b"); box(4, 4, 12, 1, "W");
  box(5, 5, 10, 6, "h"); box(5, 10, 10, 1, "g");
  const wob = Math.sin(ph * 4);
  ell(9.5 + Math.round(Math.sin(ph * 2)), 8.5, 3 + wob * 0.6, 2.2 - wob * 0.4, "s");
  ell(9 + Math.round(Math.sin(ph * 2)), 8, 1.8, 1.2, "t");
  const a = ph * 3;
  line(9.5 - 3.5 * Math.cos(a), 7.5 - 2 * Math.sin(a), 9.5 + 3.5 * Math.cos(a), 7.5 + 2 * Math.sin(a), "a");
  dot(5, 5, "W"); dot(6, 5, "W"); dot(5, 6, "W");
  box(5, 12, 3, 2, "m"); dot(6, 12, f % 16 < 8 ? "e" : "g");
  box(13, 12, 2, 2, "r");
  box(7, 14, 8, 2, "m"); box(7, 14, 8, 1, "a");
  box(4, 15, 2, 1, "m"); box(16, 15, 2, 1, "m");
  edge("O");
  ell(10.5, 19.3, 8.5, 1.4, "r"); box(4, 20, 14, 1, "j");
  for (let i = 0; i < 4; i++) {
    const len = 3 + Math.min(1, ((i + Math.floor(f / 4)) % 4));
    for (let y = 16; y < 16 + len; y++) dot(7 + i * 2 + Math.round(Math.sin(y * 1.4 - ph * 4 + i) * 0.45), y, (y + i + Math.floor(f / 2)) % 4 === 0 ? "z" : "y");
  }
  box(6, 19, 10, 1, "z");
  for (let x = 7; x < 16; x += 3) dot(x + Math.floor(f / 8) % 2, 19, "o");
  box(8, 18, 6, 1, "y");
  if (f % 16 < 6) spark(19, 3, f % 16 < 3 ? 1 : 0, "y");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return noodle_maker_8bit;
},
function(){
const samovar_tea_8bit = (() => {
  // サモワールの紅茶　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#6e3c0a", b: "#a5650f", c: "#d49420", d: "#f4c23c", e: "#ffe684", p: "#1c3a82", q: "#3468c0", r: "#f4f6ff", s: "#b4bcd8", h: "#d8ecf8", g: "#7ea0c4", u: "#d0580e", v: "#f69222", j: "#4a2414" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
  ell(8.5, 20, 6.5, 0.9, "a");
  poly([[6, 16], [12, 16], [14, 20], [4, 20]], "c"); box(4, 19, 10, 1, "b");
  ell(8.5, 12.5, 6, 4.5, "c"); ell(7.5, 11.5, 4, 3, "d"); ell(6, 10.5, 1.4, 1.4, "e"); dot(5, 11, "W");
  box(4, 8, 10, 1, "d"); box(3, 14, 12, 1, "b"); box(8, 12, 2, 2, "b"); dot(8, 12, "e");
  for (const x of [1, 15]) { box(x, 11, 2, 1, "c"); box(x, 12, 1, 3, "j"); }
  box(6, 7, 6, 1, "c"); box(6, 7, 2, 1, "e");
  ell(8.5, 5, 4.8, 3.1, "p"); ell(8.5, 5, 3.8, 2.2, "r"); box(6, 5, 6, 1, "q"); dot(7, 4, "W"); dot(9, 6, "p");
  line(12, 5, 14, 3, "r"); line(5, 4, 3, 4, "q"); line(3, 4, 3, 6, "q"); line(3, 6, 5, 6, "q");
  box(7, 2, 4, 1, "c"); dot(8, 1, "d"); dot(9, 1, "d");
  box(14, 13, 4, 1, "d"); box(17, 14, 1, 1, "c"); dot(16, 12, "e");
  const lvl = f < 36 ? Math.floor(f / 36 * 3) + 1 : 4 - Math.floor((f - 36) / 12 * 3);
  box(15, 16, 5, 5, "h");
  box(16, 20 - lvl, 3, lvl, "u"); box(16, 20 - lvl, 3, 1, "v");
  box(15, 16, 1, 5, "g"); box(19, 16, 1, 5, "g"); box(16, 20, 3, 1, "g"); dot(16, 17, "W"); dot(20, 18, "c"); dot(20, 17, "c");
  if (f < 36) for (let y = 15; y < 20 - lvl; y++) dot(17, y, (y - f + 48) % 3 === 0 ? "v" : "u");
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 16) % 48) / 48, y = Math.round(3 - t * 2), x = 15 + k * 2 + Math.round(Math.sin(t * Math.PI * 4 + k));
    dot(x, y, "s"); if (t < 0.6) dot(x, y + 1, "s");
  }
  if (f % 24 < 8) spark(4, 10, f % 24 < 4 ? 1 : 0, "e");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return samovar_tea_8bit;
},
function(){
const stained_glass_window_8bit = (() => {
  // 丸いステンドグラス　12fps・48コマ
  const S = 22;
  const PAL = { "1": "#8c1030", "2": "#d6243c", "3": "#ff6a6a", "4": "#1a2e8c", "5": "#2c68d8", "6": "#70c0ff", "7": "#0e6a44", "8": "#1eaa5a", "9": "#80ec8c", W: "#ffffff", K: "#251728", m: "#b87410", n: "#f0b41e", o: "#ffee78", a: "#4c4a5e", b: "#7c7a90", c: "#aaa8bc", d: "#d6d4e2", L: "#161020" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
  const RAMP = { r: "123", b: "456", g: "789", y: "mno" };
  const light = f / 48 * Math.PI * 2 - Math.PI * 0.75, pet = Math.PI / 4;
  for (let y = 1; y <= 20; y++) {
    for (let x = 1; x <= 20; x++) {
      const dx = x - 10.5, dy = y - 10.5, r = Math.hypot(dx, dy);
      if (r > 9.8) continue;
      const a = Math.atan2(dy, dx), deg = (a + Math.PI * 2) % (Math.PI * 2);
      if (r > 8.2) { const l = -(dx + dy) / r; dot(x, y, l > 0.6 ? "d" : l > -0.6 ? "c" : "b"); continue; }
      const k = Math.floor((deg + pet / 2) % (Math.PI * 2) / pet);
      const local = ((deg + pet / 2) % pet) - pet / 2;
      const diff = Math.atan2(Math.sin(a - light), Math.cos(a - light));
      let v = Math.abs(diff) < 0.6 ? 2 : Math.abs(diff) < 1.8 ? 1 : 0;
      let key;
      if (r < 2) { key = "y"; v = f % 12 < 6 ? 2 : 1; }
      else if (r < 3) { dot(x, y, "L"); continue; }
      else if (r < 6.6) {
        if (Math.abs(local) > pet / 2 - 0.13) { dot(x, y, "L"); continue; }
        key = k % 2 ? "b" : "r"; if (v < 2) v++;
      } else key = Math.floor(deg / (Math.PI / 4)) % 2 ? "y" : "g";
      dot(x, y, RAMP[key][v]);
    }
  }
  const sx = 10.5 + 6 * Math.cos(light), sy = 10.5 + 6 * Math.sin(light);
  spark(Math.round(sx), Math.round(sy), f % 8 < 4 ? 2 : 1, "o");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return stained_glass_window_8bit;
},
function(){
const chokoku_to_8bit = (() => {
  // 彫刻刀セット　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#1c2c58", b: "#2e4886", c: "#4468ac", d: "#8cb0e4", j: "#5e3212", k: "#90541e", l: "#c28434", m: "#e8b05e", n: "#ffdc9a", s: "#5c647c", t: "#98a2bc", u: "#d0d8ec", y: "#f0c030", r: "#d0364a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, c || row[i]);
    });
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function edge(c) {
    const src = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) g[i] = c;
      }
    }
  }

  function scene(f) {
  box(1, 4, 15, 7, "c"); box(1, 4, 15, 1, "d");
  [3, 6, 9, 12].forEach((x, i) => {
    const tips = [["..u", ".uu", "uuu"], ["u.u", "uuu", "uuu"], [".u.", ".u.", "uuu"], [".u.", "uuu", "utu"]][i];
    art(x - 1, 1, tips);
    box(x, 4, 1, 1, "t"); box(x, 5, 2, 1, "y"); box(x, 6, 2, 4, "l"); box(x, 6, 1, 4, "m");
  });
  edge("a");
  box(1, 9, 15, 4, "b"); box(1, 9, 15, 1, "d"); box(1, 12, 15, 1, "a");
  for (const x of [5, 8, 11]) box(x, 10, 1, 3, "a");
  for (let x = 2; x < 15; x += 3) dot(x, 11, "u");
  line(16, 10, 18, 9, "r"); line(18, 9, 18, 12, "r"); box(17, 12, 3, 2, "r");
  box(1, 16, 20, 3, "n"); box(1, 19, 20, 1, "l"); box(2, 20, 18, 1, "k");
  line(3, 17, 6, 17, "m"); line(14, 18, 19, 18, "m");
  const t = f < 36 ? f / 36 : 1 - (f - 36) / 12;
  const tip = Math.round(12 - 5 * t);
  if (tip < 11) line(tip + 1, 17, 12, 17, "k");
  line(tip, 17, tip + 3, 15, "u"); line(tip + 1, 17, tip + 3, 16, "t");
  line(tip + 4, 15, tip + 8, 13, "l"); line(tip + 4, 14, tip + 8, 12, "m"); line(tip + 5, 15, tip + 8, 14, "k");
  dot(tip + 4, 14, "y"); dot(tip + 4, 15, "y");
  const grow = f < 36 ? Math.min(1, f / 24 + 0.25) : 1 - (f - 36) / 12;
  if (grow > 0.7) art(tip - 4, 13, [".mm.", "m..m", "m.nm", ".mm."]);
  else if (grow > 0.35) art(tip - 3, 14, [".mm", "m.m", ".mm"]);
  else if (grow > 0.15) art(tip - 1, 15, ["mm", ".m"]);
  if (f % 24 < 8) spark(18, 4, f % 24 < 4 ? 2 : 1, "t");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return chokoku_to_8bit;
},
function(){
const beach_flags_8bit = (() => {
  // ビーチフラッグス　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#b8905c", b: "#dab87e", c: "#f0d8a0", d: "#fff0c8", p: "#8a0c1c", q: "#d01c2c", r: "#f8463c", s: "#ff8c70", j: "#6a3a18", k: "#9c5c28", l: "#d29048", m: "#b8663c", n: "#e0925e", o: "#f8bc86", u: "#1c60c0", v: "#48a0f0", y: "#ffc928" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
  ell(10.5, 17.5, 10, 3.4, "c"); box(2, 19, 18, 1, "b"); box(4, 20, 14, 1, "a"); box(5, 15, 11, 1, "d");
  for (const [x, y] of [[5, 17], [8, 19], [16, 17], [14, 19], [18, 18]]) dot(x, y, "a");
  let lift = 0, hx = 2, hy = 14, grab = false;
  if (f < 12) { const t = f / 12; hx = 2 + t * t * 8; hy = 14 - Math.sin(t * Math.PI) + t; }
  else if (f < 26) { const t = Math.min(1, (f - 12) / 9); grab = true; lift = Math.round(t * 5); hx = 10 - lift * 0.6; hy = 15 - lift; }
  else if (f < 36) { const t = (f - 26) / 10; lift = Math.round(5 * (1 - t * t)); grab = f < 33; hx = 10 - lift * 0.6 - (grab ? 0 : (f - 32) * 1.3); hy = 15 - lift; }
  else { const t = (f - 36) / 12; hx = 5 - t * 3; hy = 15 - t; }
  const bx = 12 - Math.round(lift * 0.6), by = 17 - lift, ty = by - 12;
  if (lift < 2) box(10, 17, 5, 1, "a");
  box(bx, ty, 1, 13, "k"); box(bx + 1, ty, 1, 13, "j"); box(bx, ty - 1, 2, 1, "y");
  for (let i = 0; i < 7; i++) {
    const wav = Math.round(Math.sin(i * 0.9 - f * Math.PI / 6) * Math.min(1, i / 3));
    const h = i < 5 ? 5 : 4;
    box(bx + 2 + i, ty + 1 + wav, 1, h, i % 4 < 2 ? "r" : "q");
    if (i > 0 && i < 6) dot(bx + 2 + i, ty + 3 + wav, "s");
    dot(bx + 2 + i, ty + h + wav, "p");
  }
  if (f < 46) {
    const x = Math.round(hx), y = Math.round(hy);
    box(x - 6, y + 1, 3, 3, "u"); box(x - 5, y + 1, 2, 1, "v");
    box(x - 3, y, 3, 3, "n"); box(x - 1, y - 1, 2, 4, "o");
    if (grab) { box(x + 1, y - 1, 2, 1, "o"); box(x + 1, y + 1, 2, 1, "n"); }
    else { box(x + 1, y - 1, 2, 1, "o"); box(x + 1, y + 1, 3, 1, "o"); dot(x, y + 3, "n"); }
  }
  const puff = (x, y, t) => {
    if (t < 0 || t >= 1) return;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + (i + 0.5) / 7 * Math.PI, r = 1.5 + t * (3 + i % 3);
      dot(x + Math.cos(a) * r, y + Math.sin(a) * r + t * t * 3, i % 2 ? "a" : "b");
    }
  };
  puff(5, 18, f / 14); puff(12, 17, (f - 12) / 12); puff(12, 17, (f - 35) / 11);
  if (f >= 35 && f < 41) spark(17, 3, f < 38 ? 2 : 1, "y");
  spark(3, 4, f % 24 < 12 ? 1 : 0, "y");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return beach_flags_8bit;
}
]);
