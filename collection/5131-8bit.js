window.pixelBatch("5131-8bit",[
function(){
const kente_robe_8bit = (() => {
  // ケンテ織の礼装　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "6": "#17121f", "K": "#251728", "c": "#d02432", "e": "#ff7a62", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "h": "#359a45",
    "i": "#6cc74e", "A": "#4a2418", "D": "#cf8440", "E": "#efb568", "J": "#ffffff", "x": "#c07a5a", "y": "#eaa97c"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.01, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const shine = Math.floor(t / 4) % 6;
  const weave = (x, y) => {
    const sx = x + Math.floor(y / 6);
    const band = Math.floor(sx / 3), col = sx % 3, row = (y + band * 2) % 4;
    let c;
    if (col === 0 && row > 1) c = "K";
    else if (band % 3 === 0) c = row < 2 ? "c" : "o";
    else if (band % 3 === 1) c = row < 2 ? "o" : "p";
    else c = row < 2 ? "h" : row === 2 ? "o" : "c";
    if (band % 6 === shine && c !== "K") c = { o: "p", p: "q", c: "e", h: "i" }[c] || c;
    return c;
  };
  obj(() => map(8, 2, [".666.", "66666", "6yyy6", "xKyKx", "xyyyx", ".xAx.", "..x.."]));
  obj(() => {
    poly([[5, 9], [9, 8], [16, 9], [16, 16], [6, 16]], "D");
    rect(4, 10, 3, 6, x => x === 4 ? "E" : "D");
    rect(3, 15, 2, 3, "D");
    rect(3, 14, 3, 1, "o");
  });
  obj(() => {
    const s = Math.round(Math.sin(ph * 2));
    poly([[13, 8], [18, 10], [19, 15], [19 + Math.min(0, s), 20], [6 + s, 20], [6, 15], [9, 12]], weave);
  });
  if (t % 12 < 6) glint([15, 10, 13, 17][Math.floor(t / 12)], [11, 17, 14, 18][Math.floor(t / 12)], t % 12 < 3 ? "J" : "q");
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return kente_robe_8bit;
},
function(){
const huipil_8bit = (() => {
  // 刺繍の貫頭衣ウィピル　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "7": "#2e2a3e", "K": "#251728", "c": "#d02432", "e": "#ff7a62", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "h": "#359a45",
    "i": "#6cc74e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "H": "#ecdcc4", "I": "#fbf2e2", "M": "#c8487e", "O": "#ffa6c0",
    "R": "#5e3390", "T": "#b884e6", "X": "#f47a24", "Z": "#ffc46a"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.01, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  obj(() => poly([[3, 2], [19, 2], [20, 15], [2, 15]], (x, y) => x > 16 ? "H" : "I"));
  for (const x of [4, 17]) rect(x, 2, 1, 11, (i, j) => j % 4 < 2 ? "c" : "s");
  rect(2, 14, 18, 1, x => x % 4 < 2 ? "M" : "h");
  map(7, 2, ["o777777o", ".o7777o.", "..oooo.."]);
  const bloom = Math.floor(t / 6) % 8 % 5;
  const flowers = [[7, 7, "c", "e"], [11, 9, "M", "O"], [15, 7, "s", "u"], [7, 11, "R", "T"], [15, 11, "X", "Z"]];
  flowers.forEach(([x, y, c, hi], i) => {
    const on = bloom === i;
    const col = on ? hi : c;
    px(x - 1, y, col); px(x + 1, y, col); px(x, y - 1, col); px(x, y + 1, col);
    px(x, y, on ? "q" : "o");
    if (on) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); if (t % 6 < 3) glint(x + 2, y - 2, "p"); }
  });
  px(11, 12, "h"); px(10, 13, "i"); px(12, 13, "i"); px(9, 8, "h"); px(13, 8, "h");
  for (let i = 0; i < 6; i++) {
    const x = 2 + i * 3;
    const s = Math.round(0.6 * Math.sin(ph * 2 - i * 0.9));
    const c = ["c", "o", "h", "t", "M", "c"][i];
    rect(x, 16, 2, 1, "o");
    rect(x + s, 17, 2, 3, c);
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return huipil_8bit;
},
function(){
const straw_mino_8bit = (() => {
  // 藁の雨蓑　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "K": "#251728", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff",
    "A": "#4a2418", "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const layer = (top, h, tw, bw, seed) => {
    obj(() => {
      for (let y = top; y <= top + h; y++) {
        const u = (y - top) / h;
        const half = tw + (bw - tw) * u;
        for (let x = Math.ceil(11 - half); x <= Math.floor(11 + half); x++) {
          if (y === top + h && (x + seed) % 2 === 0) continue;
          const sway = y >= top + h - 1 ? Math.round(0.7 * Math.sin(ph * 3 + seed * 2 + x * 0.2)) : 0;
          let c = ["o", "n", "E", "n"][(x + seed * 2) % 4];
          if (y === top) c = "C";
          if (x > 11 + half - 2) c = "m";
          px(x + sway, y, c);
        }
      }
    });
  };
  layer(14, 5, 6, 8, 1);
  layer(11, 4, 5, 6.5, 0);
  layer(8, 4, 3, 5.5, 1);
  obj(() => {
    rect(8, 8, 7, 1, "C");
    px(9, 9, "A"); px(13, 9, "A"); px(11, 9, "B");
  });
  obj(() => map(3, 2, [
    ".......Eo.......",
    ".....pEooED.....",
    "...pEEooooDDD...",
    ".pEooEooDooDDnn.",
    "nnmnnmnnnmnnmnnm"
  ]));
  for (const [x, o] of [[2, 0], [19, 9], [3, 5]]) {
    const u = (t + o) % 16;
    if (u < 12) { glint(x, 2 + u, "u"); glint(x, 1 + u, "v"); }
  }
  for (const [x, y, o] of [[6, 3, 0], [16, 3, 7], [11, 1, 12]]) {
    const u = (t + o) % 16;
    if (u < 3) { glint(x, y + 1 - u, "t"); glint(x, y - u, "v"); }
    else if (u < 6) { glint(x - (u - 2), y - 1, "u"); glint(x + (u - 2), y - 1, "u"); }
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return straw_mino_8bit;
},
function(){
const pointe_shoes_8bit = (() => {
  // トウシューズ　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "K": "#251728", "G": "#d2bca4", "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const swing = Math.cos(ph), depth = Math.sin(ph);
  const shoe = (cx, y, dir) => {
    obj(() => {
      for (let k = 0; k <= 30; k++) {
        const u = k / 30;
        const a = u * Math.PI * 3 - ph * 2 + (dir > 0 ? 0 : Math.PI);
        px(cx - dir * (3 + u * 3) + Math.sin(a) * u * 2, y + 6 + u * (dir > 0 ? 11 : 9), Math.cos(a) > 0 ? "O" : "M");
      }
    });
    obj(() => map(cx - 2, y, [
      ".N...",
      "NLN..",
      "NLLN.",
      ".NLON",
      ".NOON",
      "..NOP",
      "..NOP",
      "..NOO",
      ".NOOP",
      ".NOOP",
      "NOOOP",
      "NOOON",
      "MMMMM",
      ".GGG."
    ], dir < 0));
    px(cx - dir, y + 6, "M"); px(cx, y + 7, "M"); px(cx + dir, y + 8, "M");
  };
  const a = Math.round(11 - 4.4 * swing), b = Math.round(11 + 4.4 * swing);
  const ya = 3 + Math.round(depth), yb = 3 - Math.round(depth);
  if (depth >= 0) { shoe(b, yb, -1); shoe(a, ya, 1); }
  else { shoe(a, ya, 1); shoe(b, yb, -1); }
  for (let i = 0; i < 2; i++) {
    const u = (t + i * 24) % 48;
    const x = [3, 18][i], y = [5, 9][i];
    if (u < 8) { glint(x, y, "J"); if (u > 1 && u < 6) { glint(x - 1, y, "O"); glint(x + 1, y, "O"); glint(x, y - 1, "O"); glint(x, y + 1, "O"); } }
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pointe_shoes_8bit;
},
function(){
const caipirinha_8bit = (() => {
  // ライムのカイピリーニャ　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "K": "#251728", "q": "#fff7bd", "h": "#359a45", "i": "#6cc74e", "j": "#b4e86a", "u": "#6cc0f0", "v": "#bdeaff", "C": "#a65a2a",
    "D": "#cf8440", "E": "#efb568", "J": "#ffffff"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.01, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const u = t % 16;
  const down = u < 4 ? Math.round(u * 0.6) : u < 8 ? 2 : u < 12 ? Math.round((12 - u) * 0.5) : 0;
  const crush = u >= 3 && u < 9;
  obj(() => poly([[4, 9], [19, 9], [18, 20], [5, 20]], (x, y) => y > 17 ? (x % 3 === 0 ? "v" : "u") : x < 6 ? "J" : x > 16 ? "u" : "v"));
  rect(6, 11, 11, 7, (x, y) => (x * 3 + y * 5) % 11 < 2 ? "j" : y > 15 ? "h" : "i");
  const d = crush ? 1 : 0;
  map(6, 12 + d, ["JJv", "Jvu"]);
  map(13, 15 - d, ["JJv", "Jvu"]);
  map(7, 15, ["qjjq", ".hh."]);
  map(11, 12 + d, ["hqqh", "qjjq", ".qq."]);
  obj(() => {
    line(17, 2 + down, 11, 12 + down, "D");
    line(18, 2 + down, 12, 12 + down, "C");
    line(16, 2 + down, 11, 10 + down, "E");
    rect(10, 11 + down, 3, 3, (x, y) => x === 10 || y === 13 ? "C" : "D");
  });
  rect(4, 9, 15, 1, x => x < 10 ? "J" : "v");
  line(5, 11, 5, 17, "J");
  obj(() => map(2, 5, ["..hhh..", ".hqjqh.", "hqjqjqh", "hjqqqjh", ".hhhhh."]));
  if (u >= 4 && u < 13) {
    const k = u - 4;
    for (const [vx, vy, x0] of [[-0.4, -1.4, 9], [0.3, -1.7, 12], [0.8, -1.1, 14]]) {
      const y = 9 + vy * k + 0.17 * k * k;
      if (y < 9) { glint(x0 + vx * k, y, "j"); glint(x0 + vx * k, y + 1, "h"); }
    }
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return caipirinha_8bit;
},
function(){
const moscow_mule_8bit = (() => {
  // 銅マグのモスコミュール　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "K": "#251728", "q": "#fff7bd", "g": "#1f6b3c", "h": "#359a45", "i": "#6cc74e", "j": "#b4e86a", "t": "#3a86d8", "u": "#6cc0f0",
    "v": "#bdeaff", "J": "#ffffff", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  obj(() => map(14, 10, ["&&&&.", "&&&&&", "...&&", "...&$", "...%$", "...%$", "%%%%$", "$$$$."]));
  obj(() => {
    rect(3, 9, 12, 11, x => ["%", "%", "*", "&", "&", "&", "%", "%", "%", "$", "$", "#"][x - 3]);
    rect(3, 19, 12, 1, "#");
  });
  rect(3, 9, 12, 1, x => x < 9 ? "*" : "&");
  const bob = t % 24 < 12 ? 0 : 1;
  obj(() => map(4, 6 + bob, ["JJv.", "Jvvu", "vvuu"]));
  obj(() => map(8, 7 - bob, ["JJv", "Jvu", "vuu"]));
  obj(() => map(11, 2, ["..hhh..", ".hqqqh.", "hqjqjqh", "hqqiqqh", "hqjqjqh", ".hqqqh.", "..hhh.."]));
  obj(() => map(2, 4, [".ji..", "jiih.", ".ihh.", "...g."]));
  for (const [x, y, o] of [[4, 11, 0], [8, 13, 17], [12, 11, 31]]) {
    const u = (t + o) % 48;
    const fall = u < 16 ? 0 : Math.round((u - 16) / 32 * (18 - y));
    px(x, y + fall, "J"); px(x, y + fall + 1, "v");
  }
  for (const [x, y, o] of [[3, 3, 0], [8, 4, 7], [18, 9, 3], [7, 2, 11]]) {
    const u = (t + o) % 16;
    if (u < 8) glint(x, y - Math.floor(u / 4), u < 4 ? "u" : "t");
    else if (u < 11) { glint(x - 1, y - 2, "u"); glint(x + 1, y - 2, "u"); }
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return moscow_mule_8bit;
},
function(){
const cendol_8bit = (() => {
  // 緑麺のチェンドル　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "K": "#251728", "h": "#359a45", "i": "#6cc74e", "u": "#6cc0f0", "v": "#bdeaff",
    "A": "#4a2418", "B": "#763a20", "C": "#a65a2a", "H": "#ecdcc4", "I": "#fbf2e2", "J": "#ffffff"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.01, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  obj(() => poly([[4, 6], [18, 6], [16, 20], [6, 20]], (x, y) => x < 7 ? "J" : x > 14 ? "u" : "v"));
  poly([[5, 8], [17, 8], [15, 18], [7, 18]], (x, y) => {
    if (y >= 16) return (x + Math.round(2 * Math.sin(ph * 3))) % 5 === 0 ? "C" : y > 16 ? "A" : "B";
    const wave = Math.round(Math.sin(x * 0.9 - ph * 3));
    if ((y - wave) % 3 !== 0 && y > 9) return (y - wave) % 3 === 1 ? "i" : (x + y) % 4 === 0 ? "h" : "I";
    return x > 14 ? "H" : "I";
  });
  obj(() => { map(6, 6, ["JJv", "Jvu"]); map(12, 5 + Math.round((1 + Math.sin(ph * 2)) / 2), ["JJv", "Jvu"]); });
  const sx = Math.round(11 + 3 * Math.sin(ph * 2));
  const hx = Math.round(14 + 2 * Math.sin(ph * 2));
  obj(() => {
    line(hx, 3, sx, 12, "3");
    rect(hx - 1, 2, 3, 2, (x, y) => y === 2 ? "5" : "4");
    rect(sx - 1, 12, 2, 3, (x, y) => y === 12 ? "5" : "3");
  });
  rect(4, 6, 2, 1, "J"); rect(17, 6, 1, 1, "v");
  line(6, 9, 7, 15, "J");
  for (let i = 0; i < 2; i++) {
    const u = (t + i * 24) % 48;
    if (u < 32) glint([5, 16][i], 8 + Math.floor(u / 4), "J");
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return cendol_8bit;
},
function(){
const siphon_coffee_8bit = (() => {
  // サイフォンで淹れる珈琲　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "K": "#251728", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "B": "#763a20",
    "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "H": "#ecdcc4", "J": "#ffffff", "W": "#c4501a", "X": "#f47a24", "Z": "#ffc46a"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const up = t < 16 ? t / 15 : t < 32 ? 1 : 1 - (t - 32) / 15;
  obj(() => {
    rect(17, 4, 2, 15, x => x === 17 ? "4" : "2");
    rect(13, 8, 4, 2, "3");
    rect(3, 19, 17, 1, x => x > 13 ? "B" : "D");
  });
  const amber = t >= 32 || t < 3;
  obj(() => ell(9.5, 12.5, 4.8, 4.2, "v"));
  const level = 11 + Math.round(up * 6);
  ell(9.5, 12.5, 4.8, 4.2, (x, y) => y < level ? null : amber ? (y === level ? "Z" : x > 11 ? "W" : "X") : (x > 11 ? "t" : "u"));
  obj(() => {
    rect(6, 2, 8, 7, x => x === 6 ? "J" : x === 13 ? "u" : "v");
    rect(8, 9, 4, 1, "2");
  });
  const h = Math.round(up * 5);
  if (h > 0) {
    rect(7, 8 - h, 6, h, (x, y) => t >= 22 ? (y === 8 - h ? "E" : x > 10 ? "B" : "C") : (y === 8 - h ? "Z" : (x + y + t) % 5 < 2 ? "C" : "X"));
  }
  const moving = t < 16 || t >= 32;
  rect(9, 8, 2, 7, (x, y) => x === 9 ? "J" : moving && (y + (t < 16 ? t : -t) + 96) % 3 === 0 ? (t >= 32 ? "X" : "t") : "4");
  line(6, 11, 6, 13, "J"); px(7, 3, "J"); px(7, 4, "J");
  const tall = t < 32 ? 1 : 0;
  const sway = [0, 1, 0, 0][Math.floor(t / 2) % 4];
  obj(() => {
    rect(7, 18, 6, 1, "2");
    rect(8, 17, 4, 1, "t");
    rect(9 + sway, 17 - tall, 2, 1 + tall, "u");
    px(9 + sway, 17, "v");
  });
  if (t >= 16) {
    for (let i = 0; i < 2; i++) {
      const u = (t + i * 8) % 16;
      glint(3 + i + (u % 8 < 4 ? 0 : 1), 8 - Math.floor(u / 2.5), "H");
    }
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return siphon_coffee_8bit;
},
function(){
const steppe_ger_view_8bit = (() => {
  // 草原と白い天幕の朝　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "0": "#1f7c86", "4": "#bcc6d8", "5": "#eef3fa", "K": "#251728", "c": "#d02432", "d": "#ec3d3c", "o": "#ffc63a", "p": "#ffe466",
    "h": "#359a45", "i": "#6cc74e", "j": "#b4e86a", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418", "B": "#763a20",
    "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2", "J": "#ffffff", "O": "#ffa6c0"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const panel = (x, y) => x >= 2 && x <= 19 && y >= 3 && y <= 18 && !((x === 2 || x === 19) && (y === 3 || y === 18));
  rect(2, 3, 18, 16, (x, y) => {
    if (!panel(x, y)) return null;
    if (y < 6) return "t";
    if (y < 9) return "u";
    if (y < 10) return "v";
    if (y < 11) return (x > 5 && x < 11) || x > 15 ? "0" : "h";
    return Math.sin(x * 0.8 + y * 1.3 - ph * 3) > 0.7 ? "j" : y < 14 ? "i" : "h";
  });
  rect(16, 4, 2, 2, "p");
  const cx = 2 + Math.floor(t * 18 / 48);
  for (const [dx, dy] of [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1]]) px(2 + (cx - 2 + dx) % 18, 5 + dy, "J");
  obj(() => map(3, 9, [
    "...JJJ...",
    ".JJIIIHH.",
    "JIIIIIIHH",
    "cocococoG",
    "IIIdddIGG",
    "IIIdodIGG"
  ]));
  const horse = (x, y, graze) => {
    map(x, y, graze
      ? [".BBB..", "BBBBB.", "A.A.BB", ".....A"]
      : ["A.....", "BBBBB.", ".BBBBA", ".A..A."]);
  };
  horse(12, 10, t < 24);
  horse(13, 15, t >= 16 && t < 40);
  for (let i = 0; i < 2; i++) {
    const u = (t + i * 24) % 48;
    glint(8 + Math.floor(u / 16), 8 - Math.floor(u / 12), u < 24 ? "5" : "4");
  }
  for (const [x, y, c] of [[3, 17, "p"], [8, 17, "J"], [10, 16, "O"]]) px(x + Math.round(Math.sin(ph * 3 + x) * 0.6), y, c);
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return steppe_ger_view_8bit;
},
function(){
const sky_whale_night_8bit = (() => {
  // 夜空を泳ぐ大鯨　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "3": "#8a95ad", "6": "#17121f", "7": "#2e2a3e", "K": "#251728", "o": "#ffc63a", "p": "#ffe466", "r": "#1c2a5e", "s": "#2850a0",
    "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "J": "#ffffff", "N": "#ee74a0", "Q": "#3a1f5c", "@": "#a8f4ee"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.01, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const panel = (x, y) => x >= 2 && x <= 19 && y >= 2 && y <= 19 && !((x === 2 || x === 19) && (y === 2 || y === 19));
  rect(2, 2, 18, 18, (x, y) => !panel(x, y) ? null : y < 6 ? "6" : y < 13 ? "r" : "Q");
  [[4, 4], [8, 3], [12, 5], [3, 13], [7, 15], [14, 3], [18, 12], [11, 16]].forEach(([x, y], i) => {
    const tw = (t + i * 7) % 24;
    px(x, y, tw < 6 ? "J" : tw < 14 ? "v" : "3");
  });
  map(15, 3, [".pp", "..o", "..o", ".oo"]);
  const bob = Math.round(0.8 * Math.sin(ph));
  const flap = Math.round(1.4 * Math.sin(ph * 2));
  obj(() => {
    poly([[11, 9 + bob], [17, 10 + bob + flap * 0.5], [17, 12 + bob + flap * 0.5], [11, 14 + bob]], "s");
    map(15, 7 + bob + flap, ["u...u", "tu.ut", ".ttt.", "..t.."]);
  });
  obj(() => {
    ell(9, 11 + bob, 6, 3.8, (x, y) => y < 9 + bob ? "u" : y < 12 + bob ? "t" : y % 2 ? "v" : "u");
    rect(4, 12 + bob, 5, 1, "r");
    px(5, 11 + bob, "6"); px(5, 10 + bob, "J");
    px(7, 11 + bob, "N");
  });
  obj(() => {
    const f = Math.round(Math.sin(ph * 2 - 1));
    line(10, 13 + bob, 12, 15 + bob + f, "t");
    line(11, 13 + bob, 13, 15 + bob + f, "s");
  });
  for (let i = 0; i < 4; i++) {
    const u = (t + i * 6) % 24;
    glint(13 + u * 0.25, 13 + bob + (i % 3) + Math.sin(u * 0.4 + i), u < 8 ? "J" : u < 16 ? "@" : "u");
  }
  if (t < 12) { glint(7, 6 + bob - (t % 4 < 2 ? 0 : 1), "@"); glint(6, 5 + bob, "v"); glint(8, 5 + bob, "v"); }
  map(2, 16, ["..7.....77........", ".777...7777..77...", "7777.77777777777.7"], false);
  for (let x = 2; x <= 19; x++) if (panel(x, 19)) px(x, 19, "6");
  [[3, 18], [6, 19], [10, 17], [13, 18], [17, 18]].forEach(([x, y], i) => {
    if ((t + i * 11) % 48 < 40) px(x, y, i % 2 ? "p" : "o");
  });
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sky_whale_night_8bit;
}
]);
