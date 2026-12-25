window.pixelBatch("4551-8bit",[
function(){
const zither_8bit = (() => {
  // ツィター　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#4a1d12", b: "#7a2f18", c: "#a8491f", d: "#cf6c2a", e: "#f09a45", h: "#ffd08a", s: "#c3c6d6", y: "#ffd34d", i: "#1d0f14", n: "#2f9fe8", m: "#ef4f8c", o: "#c9871c" };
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
  poly([[1, 9], [9, 8], [13, 9], [16, 11], [21, 12], [21, 20], [1, 20]], "d");
  line(1, 9, 9, 8, "h"); line(9, 8, 13, 9, "h"); line(13, 9, 16, 11, "h"); line(16, 11, 20, 12, "h");
  line(1, 10, 1, 18, "e"); box(1, 19, 20, 1, "b"); box(2, 20, 18, 1, "a");
  const hit = Math.floor(f / 4) % 4;
  for (let k = 0; k < 4; k++) {
    const y = 11 + k * 2;
    for (let x = k === 0 ? 3 : 2; x <= (k === 0 ? 15 : 19); x++) {
      if (k === hit) dot(x, y + (x > 4 && x < 17 && (f % 4 < 2) === (x % 6 < 3) ? -1 : 0), "W");
      else dot(x, y, k % 2 ? "y" : "s");
    }
  }
  ell(7, 14.5, 3.2, 3.2, "y"); ell(7, 14.5, 2.2, 2.2, "i");
  if (hit === 1 || hit === 2) line(5, 13 + (hit - 1) * 2, 9, 13 + (hit - 1) * 2, "W");
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 16) % 48) / 48;
    art([3, 10, 16][k] + Math.round(Math.sin(t * Math.PI * 2)), Math.round(5 - t * 4), [".xx", ".x.", "xx.", "xx."], ["n", "m", "o"][k]);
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
return zither_8bit;
},
function(){
const popup_book_8bit = (() => {
  // 飛び出す絵本　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#7d1630", b: "#e0454e", q: "#ead7b2", r: "#fff3da", p: "#c9b08c", t: "#bcb8d4", u: "#e6e4f4", s: "#6e6994", x: "#4f8ee0", v: "#2f5fb0", g: "#1f6b3d", h: "#35a04f", i: "#7ed464", j: "#7a4a26", d: "#1f8a86", e: "#38c4a8", y: "#ffd23f" };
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
  let s = 1, turn = -1;
  if (f >= 26 && f < 32) s = 1 - (f - 25) / 6 * 0.92;
  else if (f >= 32 && f < 38) { s = 0.08; turn = (f - 32) / 5; }
  else if (f >= 38 && f < 46) s = [0.2, 0.4, 0.62, 0.84, 1.01, 1.04, 1.03, 1][f - 38];
  poly([[3, 15], [19, 15], [21.5, 21], [0.5, 21]], "r");
  box(2, 19, 18, 1, "q"); box(1, 20, 20, 1, "a"); line(11, 16, 11, 19, "p");
  const B = 16, Y = v => B - Math.round(v * s);
  for (const [x, w, h] of [[7, 2, 7], [13, 2, 7], [9, 4, 9]]) {
    box(x - 1, Y(h), w + 2, B - Y(h) + 1, "s"); box(x, Y(h), w, B - Y(h) + 1, "u"); box(x + w - 1, Y(h), 1, B - Y(h) + 1, "t");
    if (s > 0.3) {
      poly([[x - 1, Y(h) + 0.5], [x + w / 2 - 0.5, Y(h + 4)], [x + w, Y(h) + 0.5]], "x");
      line(x - 1, Y(h), x + w, Y(h), "v");
    }
    const wav = f % 8 < 4 ? 0 : 1;
    dot(x + w / 2 - 0.5, Y(h + 5), "j"); dot(x + w / 2 + 0.5, Y(h + 5) + wav, "b");
  }
  if (s > 0.4) { box(10, Y(3), 2, B - Y(3) + 1, "j"); dot(10, Y(7), "K"); dot(11, Y(7), "K"); }
  box(3, Y(3), 1, B - Y(3) + 2, "j");
  ell(3, Y(6), 2.4, 3 * s + 0.3, "h"); ell(2.5, Y(7), 1.2, 1.4 * s, "i"); dot(5, Y(5), "g");
  ell(17.5, Y(3) + 0.5, 2.2, 3 * s + 0.3, "e");
  box(16, Y(8), 3, Math.max(1, Math.round(3 * s)), "e");
  if (s > 0.6) { dot(16, Y(8), "K"); dot(18, Y(9), "y"); dot(19, Y(10), "y"); line(17, Y(4), 17, Y(1), "y"); dot(19, Y(3), "d"); dot(20, Y(4), "d"); }
  if (turn >= 0) {
    const a = turn * Math.PI, x = 11 + 9 * Math.cos(a), lift = 8 * Math.sin(a);
    poly([[11, 16], [x, 15 - lift], [x + Math.cos(a), 19 - lift], [11, 20]], "q");
    line(11, 16, x, 15 - lift, "p");
  }
  if (f < 26) { spark(3, 3, f % 12 < 6 ? 1 : 0, "y"); spark(18, 3, f % 12 < 6 ? 0 : 1, "y"); }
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
return popup_book_8bit;
},
function(){
const biplane_8bit = (() => {
  // 赤い複葉機　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#7a0f22", b: "#b31a2b", c: "#e23333", d: "#ff6a4d", m: "#54596e", n: "#8e96ad", o: "#ccd3e4", t: "#ffd6b0", j: "#6b3e22", h: "#a8652f", y: "#ffd34d", x: "#38b0f0", v: "#a9c8f4" };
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

  function scene(f) {
  const dy = Math.round(Math.sin(f * Math.PI / 24));
  for (let k = 0; k < 2; k++) {
    const x = 3 - ((f / 4 + k * 3) % 3);
    box(Math.round(x), 12 + dy + k * 2, 2, 1, "v");
  }
  poly([[3, 11 + dy], [2, 6 + dy], [5, 6 + dy], [8, 11 + dy]], "c"); box(3, 8 + dy, 2, 2, "W");
  box(8, 7 + dy, 1, 7, "j"); box(15, 7 + dy, 1, 7, "j");
  poly([[3, 11 + dy], [8, 10 + dy], [17, 10 + dy], [17, 14 + dy], [8, 14 + dy], [3, 13 + dy]], "c");
  box(4, 12 + dy, 13, 1, "y"); box(7, 13 + dy, 10, 1, "b");
  box(11, 8 + dy, 3, 2, "t"); box(10, 7 + dy, 4, 1, "h"); dot(13, 8 + dy, "x"); box(10, 9 + dy, 2, 1, "a");
  dot(9, 9 + dy + (f % 12 < 6 ? 0 : -1), "W"); dot(8, 8 + dy + (f % 12 < 6 ? 1 : 0), "v");
  box(17, 10 + dy, 2, 5, "n"); box(17, 10 + dy, 1, 5, "o"); box(19, 11 + dy, 1, 3, "m");
  box(7, 4 + dy, 11, 1, "d"); box(6, 5 + dy, 13, 1, "c"); box(7, 6 + dy, 11, 1, "b");
  box(7, 15 + dy, 10, 1, "c"); box(8, 16 + dy, 8, 1, "b"); dot(10, 15 + dy, "W"); dot(11, 15 + dy, "W");
  dot(13, 17 + dy, "m"); dot(14, 17 + dy, "m");
  box(13, 18 + dy, 3, 2, "K"); dot(14, 18 + dy, "o");
  const len = [5, 3, 1, 3][f % 4];
  line(20, 12 + dy - len, 20, 12 + dy + len, "h"); dot(20, 12 + dy, "y");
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
return biplane_8bit;
},
function(){
const trullo_house_8bit = (() => {
  // 円錐屋根の白い石の家　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#4b4a5c", b: "#6d6c80", c: "#9493a6", d: "#bcbccb", u: "#c4c3d8", w: "#e6e1ee", q: "#2f6cc4", p: "#1c3f86", y: "#ffc928", g: "#2c7a3c", h: "#57b548", m: "#e23c6a", n: "#ff8fb0", j: "#5d4632" };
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
  box(3, 12, 8, 7, "w"); box(4, 13, 1, 5, "W"); box(12, 11, 7, 8, "w"); box(18, 11, 1, 8, "u");
  edge("b");
  const cone = (cx, top, base) => {
    for (let y = top; y <= base; y++) {
      const w = Math.floor((y - top + 1) / 2);
      for (let x = cx - w; x <= cx + w; x++) dot(x, y, y === base ? "a" : (base - y) % 3 === 0 ? "b" : x < cx ? "d" : "c");
    }
  };
  cone(15, 4, 11);
  cone(6, 6, 12); dot(11, 12, "w");
  box(5, 15, 3, 4, "q"); dot(6, 14, "q"); dot(7, 17, "y");
  box(14, 13, 3, 3, "y"); box(15, 13, 1, 3, "j"); box(13, 16, 5, 1, "p");
  for (const [x, y, off] of [[6, 5, 0], [15, 3, 12]]) {
    const k = (f + off) % 24;
    box(x, y, 1, 2, "a"); dot(x, y - 1, "y");
    if (k < 10) spark(x, y - 1, k < 3 || k > 6 ? 1 : 2, "y");
  }
  box(1, 19, 20, 1, "g"); box(3, 20, 16, 1, "j");
  [[2, "m"], [4, "y"], [10, "n"], [13, "y"], [17, "m"], [19, "n"]].forEach(([x, c], i) => {
    const s = Math.round(0.7 * Math.sin(f * Math.PI / 12 + i * 1.3));
    dot(x, 18, "h"); dot(x + s, 17, c); if (i % 2 === 0) dot(x + s, 16, c);
  });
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
return trullo_house_8bit;
},
function(){
const soft_rime_tree_8bit = (() => {
  // 樹氷の木　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#5f79ae", b: "#8aa8d6", c: "#b6d3f0", d: "#dcefff", g: "#14503f", h: "#24795a", j: "#5a3a2a" };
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
  const sw = Math.sin(f * Math.PI / 24) > 0.4 ? 1 : 0;
  box(8, 17, 3, 3, "j");
  const blob = (x, y, rx, ry) => { ell(x, y, rx, ry, "c"); ell(x - 0.6, y - 0.6, rx - 0.8, ry - 0.8, "W"); };
  blob(7, 16, 5, 2.8); blob(13 + sw, 16, 4.5, 2.2);
  blob(10, 13, 5.5, 2.8); blob(15 + sw, 12, 3.8, 2);
  blob(9 + sw, 9, 4.8, 3); blob(14 + sw, 8, 3.5, 2);
  blob(10 + sw, 5, 3.8, 2.8); blob(13 + sw, 3.5, 2.4, 1.6);
  for (const x of [8, 11]) { box(x + sw, 8, 1, 3, "K"); dot(x + sw, 7, "a"); }
  line(9 + sw, 12, 11 + sw, 12, "a");
  for (const [x, y] of [[4, 17], [13, 18], [5, 12], [13, 14]]) { dot(x, y, "g"); dot(x, y - 1, "h"); }
  ell(10.5, 19.5, 9, 1.4, "d");
  edge("a");
  const sp = [[7, 6], [14, 11], [5, 15]];
  sp.forEach(([x, y], i) => { const k = (f + i * 8) % 24; if (k < 8) spark(x, y, k < 2 || k > 5 ? 0 : 1, "d"); });
  for (let k = 0; k < 6; k++) {
    const x = 1 + (k * 7 + 3 + Math.floor(f * 20 / 48) * (k % 2 + 1)) % 20, y = [2, 6, 11, 4, 14, 18][k];
    if (!g[y * S + x]) { dot(x, y, "b"); if (!g[y * S + x - 1]) dot(x - 1, y, "c"); }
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
return soft_rime_tree_8bit;
},
function(){
const momo_dumpling_8bit = (() => {
  // ヒマラヤ蒸し餃子モモ　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#6b4318", b: "#97662a", c: "#c4923f", d: "#e4bd68", e: "#f8dd96", s: "#b88c64", t: "#e8cfa8", v: "#fff8e8", p: "#7d1320", q: "#c4262a", r: "#f4553a", x: "#a9bade" };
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
  function art(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, c || row[i]);
    });
  }

  function scene(f) {
  ell(10.5, 16, 10, 4.4, "c"); box(1, 13, 20, 3, "c");
  box(1, 16, 20, 1, "a");
  for (const x of [4, 8, 13, 17]) box(x, 16, 1, 4, "b");
  ell(10.5, 13, 10, 5, "e"); ell(10.5, 13, 8.8, 4, "b");
  const momo = (x, y) => art(x, y, ["..ss..", ".svvs.", "svsvvs", "svvvts", ".stts."]);
  momo(4, 6); momo(12, 6);
  ell(10.5, 12.5, 3, 1.8, "q"); dot(9, 12, "r"); dot(10, 12, "r");
  momo(2, 11); momo(14, 11); momo(8, 14);
  [[7, 0], [14, 16], [11, 32]].forEach(([x, o], i) => {
    const t = ((f + o) % 48) / 48;
    const y = Math.round(6 - t * 5);
    for (let k = 0; k < (t > 0.75 ? 2 : 4); k++) dot(x + Math.round(Math.sin(k * 1.2 + f * Math.PI / 12 + i)), y + k, "x");
  });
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
return momo_dumpling_8bit;
},
function(){
const seiryu_8bit = (() => {
  // 青龍の神獣　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#0c4250", b: "#11727a", c: "#1ba896", d: "#4fd9ae", y: "#ffd23f", z: "#ffe68a", o: "#c77b16", m: "#f2d79a", v: "#9cb8ec", x: "#d3e6ff", r: "#e83a48", q: "#2a86e0", s: "#66d4ff" };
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
  function art(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, c || row[i]);
    });
  }

  function scene(f) {
  const ph = f * Math.PI / 24, dv = Math.round(Math.sin(ph));
  const cloud = (x, y) => { box(x - 2, y, 7, 2, "x"); box(x - 1, y - 1, 3, 1, "x"); box(x - 1, y + 1, 5, 1, "v"); };
  cloud(4 + dv, 3); cloud(14 - dv, 18);
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    pts.push([3 + 9 * u + 2 * Math.sin(u * Math.PI * 2), 15 - 5 * u + 3.2 * Math.sin(u * Math.PI * 2.5 - ph) * (1 - u * 0.6)]);
  }
  const t = pts[0];
  dot(t[0] - 1, t[1] - 1, "y"); dot(t[0] - 2, t[1] - 2, "z"); dot(t[0] - 1, t[1] + 1, "o"); dot(t[0] - 1, t[1], "y");
  for (const i of [6, 18]) { const [x, y] = pts[i]; line(x, y + 1, x + 1, y + 3, "b"); dot(x + 1, y + 4, "y"); dot(x + 2, y + 3, "y"); }
  for (let i = 3; i < 22; i += 5) { const [x, y] = pts[i]; dot(x, y - 2, "y"); }
  for (let i = 0; i <= 24; i++) { const [x, y] = pts[i]; ell(x, y, 0.9 + i / 24, 0.9 + i / 24, "c"); }
  for (let i = 2; i <= 22; i += 2) { const [x, y] = pts[i]; dot(x, y - 1, "d"); dot(x, y + 1, "m"); }
  const hx = 13, hy = Math.max(9, Math.min(12, Math.round(pts[24][1])));
  art(hx - 2, hy - 5, ["y..y....", ".y..y...", ".sycccc.", "sqccKccc", "sqcccccd", "sqcccrrr", ".scmmmm.", "..cc...."]);
  dot(hx + 3, hy - 2, "W");
  const w = Math.round(Math.sin(ph * 2));
  line(hx + 5, hy + 1, hx + 5 - w, hy + 4, "z"); dot(hx + 4 - w, hy + 5, "z"); dot(hx + 6, hy - 2, "z"); dot(hx + 7, hy - 3 + w, "z");
  const ox = 17 + Math.round(Math.sin(ph * 2)), oy = 3 + (Math.cos(ph * 2) > 0.3 ? 1 : 0);
  ell(ox, oy, 2.2, 2.2, "q"); ell(ox - 0.4, oy - 0.4, 1.2, 1.2, "s"); dot(ox - 1, oy - 1, "W");
  dot(ox - 3, oy - (f % 8 < 4 ? 1 : 2), "y"); dot(ox - 3, oy + 1, "o");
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
return seiryu_8bit;
},
function(){
const glass_slippers_8bit = (() => {
  // ガラスの靴　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#2f6f9e", b: "#54a6d0", c: "#8ad3ee", d: "#c4eefc", p: "#4e0820", q: "#870f2e", r: "#bc1a3c", s: "#e63a55", m: "#8a5a10", y: "#e9ac2c", z: "#ffe27a" };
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
  box(4, 19, 14, 1, "y"); box(2, 20, 18, 1, "m");
  ell(10.5, 17.3, 10, 2.4, "r"); box(3, 16, 16, 1, "s"); box(2, 18, 18, 1, "y"); box(4, 19, 14, 1, "q");
  for (let x = 4; x < 19; x += 4) dot(x, 18, "z");
  for (const x of [1, 20]) { const s = Math.round(Math.sin(f * Math.PI / 12 + x)); dot(x, 18, "z"); dot(x, 19, "y"); dot(x + s, 20, "y"); }
  const shoe = (x, y, pal, shift) => {
    const rows = [
      "11...........",
      "1321.........",
      "13221........",
      "1322211......",
      "1323332111...",
      "13.333322211.",
      "1.....3322221",
      "1.......33333"
    ];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const sx = (f * 2 + shift) % 48 - 10, hit = i + Math.floor((7 - j) / 2) - sx;
        dot(x + i, y + j, hit === 0 || hit === 1 ? "W" : pal[row[i] - 1]);
      }
    });
  };
  shoe(8, 2, ["c", "b", "a"], 0);
  const back = g.slice();
  g = new Array(S * S).fill("");
  shoe(2, 9, ["d", "c", "b"], 8);
  edge("a");
  for (let i = 0; i < S * S; i++) if (!g[i]) g[i] = back[i];
  dot(11, 14, "W"); dot(13, 14, "W"); dot(12, 15, "a");
  [[3, 3], [18, 6], [14, 2], [3, 14]].forEach(([x, y], i) => {
    const k = (f + i * 8) % 24;
    if (k < 12) spark(x, y, [0, 1, 1, 2, 2, 2, 2, 1, 1, 0, 0, 0][k], i % 2 ? "b" : "y");
  });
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
return glass_slippers_8bit;
},
function(){
const coconut_crab_8bit = (() => {
  // ヤシガニ　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#2a1c5c", b: "#453394", c: "#5f55c4", d: "#7f86e8", e: "#b4c4ff", o: "#c25a32", p: "#f09050", j: "#4a240e", k: "#7a421a", l: "#a8682a", m: "#d29a52", n: "#f0cc8c" };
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

  function scene(f) {
  const ph = f * Math.PI / 24;
  const bob = Math.round(Math.sin(ph * 2) * 0.6);
  for (const s of [-1, 1]) {
    const X = v => 10.5 + s * v;
    for (let i = 0; i < 3; i++) {
      const lift = Math.round(Math.sin(ph * 2 + i * 2 + s));
      line(X(4.5), 8 + i * 2, X(8.5), 5 + i * 4 + lift, "b");
      line(X(8.5), 5 + i * 4 + lift, X(9.5), 8 + i * 4 + lift, "c");
    }
  }
  ell(10.5, 8.5 + bob, 6.5, 5, "c"); ell(10.5, 7 + bob, 4.5, 3, "d");
  for (const [x, y] of [[7, 6], [13, 5], [10, 4], [6, 9], [15, 9]]) dot(x, y + bob, "e");
  for (const s of [-1, 1]) {
    const w = Math.round(Math.sin(ph * 3 + s));
    line(10.5 + s * 2.5, 4 + bob, 10.5 + s * 4.5, 2, "o"); line(10.5 + s * 4.5, 2, 10.5 + s * 7.5 + w, 2 + Math.abs(w), "p");
    const ex = 10.5 + s * 2.5;
    box(ex - 0.5, 7 + bob, 2, 2, "K"); dot(ex - 0.5, 7 + bob, "W");
  }
  ell(10.5, 15 + bob, 4.4, 4.4, "k"); ell(9.8, 14 + bob, 2.8, 2.6, "l");
  for (const [x, y] of [[8, 14], [12, 13], [13, 17], [9, 17]]) { dot(x, y + bob, "m"); }
  dot(9, 12 + bob, "n"); dot(10, 12 + bob, "n");
  for (const [x, y] of [[9, 14], [12, 15], [10, 16]]) dot(x, y + bob, "j");
  const beat = f % 16 < 8 ? [0, 1, 1, 2, 2, 1, 1, 0][f % 8] : 0;
  for (const s of [-1, 1]) {
    const X = v => 10.5 + s * v;
    line(X(5), 10 + bob, X(7), 13 + bob, "b");
    ell(X(6.5), 15.5 + bob, 2.6, 2.8, "d");
    line(X(6.5), 13 + bob, X(3.5), 12 + bob - beat, "e"); line(X(6.5), 12 + bob, X(4.5), 11 + bob - beat, "d");
    line(X(6.5), 18 + bob, X(3.5), 18 + bob + Math.min(1, beat), "d");
    dot(X(2.5), 12 + bob - beat, "p"); dot(X(2.5), 18 + bob, "p"); dot(X(7.5), 15 + bob, "W");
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
return coconut_crab_8bit;
},
function(){
const smores_8bit = (() => {
  // 焼きマシュマロサンドのスモア　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#6e3a12", b: "#a05f20", c: "#cc8a34", d: "#e8ad50", e: "#f8cf7c", s: "#c9a88e", t: "#ecd8c0", u: "#fbf0df", j: "#2c120c", k: "#4e2416", m: "#9c5834", o: "#d98f3c", y: "#ffd86a" };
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
  const ph = f * Math.PI / 24, sq = Math.round(Math.sin(ph));
  const cracker = y => {
    poly([[1, y + 3], [8, y], [21, y + 2], [13, y + 6]], "e");
    poly([[1, y + 3], [13, y + 6], [13, y + 8], [1, y + 5]], "b");
    poly([[13, y + 6], [21, y + 2], [21, y + 4], [13, y + 8]], "a");
    line(5, y + 3, 14, y + 4, "d");
    for (const [i, j] of [[8, 2], [12, 2], [16, 3], [11, 4], [5, 3]]) dot(i, y + j, "b");
  };
  cracker(13);
  poly([[2, 14], [10, 12], [20, 14], [13, 17]], "k"); line(4, 14, 13, 16, "m");
  ell(7, 12.5 + sq, 4.5, 2.6, "u"); ell(14, 12.5 + sq, 5.5, 2.8, "u"); ell(10, 11.5 + sq, 6, 3, "u");
  box(5, 14 + sq, 11, 1, "t"); box(4, 12 + sq, 2, 2, "t");
  ell(8, 12.5 + sq, 2, 1.2, "o"); ell(15, 12.5 + sq, 2, 1.2, "o"); dot(8, 12 + sq, "b"); dot(16, 13 + sq, "a");
  const L = Math.round(3 * Math.sin(f / 48 * Math.PI));
  box(3, 13 + sq, 2, 3 + L, "u"); box(3, 16 + L + sq, 2, 1, "s");
  const M = Math.round(2 * (0.5 - 0.5 * Math.cos(ph + 2)));
  box(17, 15, 2, 3 + M, "k"); dot(17, 17 + M, "m");
  cracker(4 + sq);
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 16) % 48) / 48, x = [5, 12, 17][k], y = Math.round(4 - u * 3);
    if (u < 0.85) for (let i = 0; i < 2; i++) dot(x + ((i + Math.floor(f / 6) + k) % 2), y + i, "s");
  }
  if (f % 24 < 8) spark(18, 4, f % 24 < 4 ? 2 : 1, "y");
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
return smores_8bit;
}
]);
