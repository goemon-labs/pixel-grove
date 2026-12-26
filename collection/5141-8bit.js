window.pixelBatch("5141-8bit",[
function(){
const chapel_light_8bit = (() => {
  // 光さす石の礼拝堂内　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "K": "#251728", "d": "#ec3d3c", "e": "#ff7a62",
    "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "h": "#359a45", "i": "#6cc74e", "t": "#3a86d8", "u": "#6cc0f0", "I": "#fbf2e2",
    "J": "#ffffff", "S": "#8a52c4", "T": "#b884e6", "X": "#f47a24", "Z": "#ffc46a"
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
  const wall = (x, y) => y % 4 === 0 || (x + Math.floor(y / 4) * 3) % 6 === 0 ? "2" : "3";
  obj(() => {
    ell(10.5, 9, 8.5, 7, (x, y) => y <= 9 ? wall(x, y) : null);
    rect(2, 9, 18, 11, wall);
  });
  rect(2, 14, 18, 6, (x, y) => y === 14 ? "4" : y === 17 ? "1" : "2");
  for (const x of [3, 17]) {
    rect(x, 8, 2, 7, i => i === x ? "4" : "3");
    rect(x, 7, 2, 1, "5");
  }
  const glass = ["d", "o", "t", "h", "S", "X"];
  const lite = { d: "e", o: "p", t: "u", h: "i", S: "T", X: "Z" };
  obj(() => {
    map(7, 3, ["..4444..", ".444444.", "44444444", "44444444", "44444444", "44444444", "44444444", "44444444", "44444444", "44444444"]);
  });
  for (let y = 4; y <= 11; y++) {
    for (let x = 8; x <= 13; x++) {
      if ((y === 4 && (x === 8 || x === 13))) continue;
      const col = Math.floor((x - 8) / 2), row = Math.floor((y - 4) / 2);
      const c = glass[(col + row * 2) % 6];
      px(x, y, Math.sin(x * 0.7 + y * 0.6 - ph * 2) > 0.5 ? lite[c] : c);
    }
  }
  const bands = ["d", "o", "p", "i", "u", "t", "T"];
  const shift = Math.round(Math.sin(ph));
  for (let y = 13; y <= 19; y++) {
    const u = (y - 13) / 6;
    const left = Math.round(7 + u * (1 + shift)), width = Math.round(8 + u * 3);
    for (let x = left; x < left + width; x++) {
      const b = Math.min(6, Math.floor((x - left) / width * 7));
      if (y < 16 ? (x + y) % 2 === 0 : (x + y) % 2 === 0 || Math.sin(y - ph * 3 + b) > 0.4) px(x, y, bands[b]);
    }
  }
  for (let i = 0; i < 4; i++) {
    const u = (t + i * 13) % 48;
    if (u % 24 < 14) glint([7, 12, 9, 15][i], 17 - i - Math.floor(u / 8), u % 24 < 6 ? "J" : "q");
  }
  for (const x of [4, 17]) {
    rect(x, 16, 1, 3, "I"); px(x, 19, "o");
    px(x, 15, t % 6 < 3 ? "p" : "X");
    if (t % 6 >= 3) glint(x, 14, "p");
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
return chapel_light_8bit;
},
function(){
const switchback_road_8bit = (() => {
  // つづら折りの峠道　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "3": "#8a95ad", "4": "#bcc6d8", "K": "#251728", "d": "#ec3d3c", "e": "#ff7a62", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd",
    "f": "#14432f", "g": "#1f6b3c", "h": "#359a45", "i": "#6cc74e", "v": "#bdeaff", "B": "#763a20"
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
  obj(() => poly([[2, 20], [2, 17], [8, 5], [11, 3], [14, 5], [20, 17], [20, 20]], (x, y) => {
    if (y < 6) return x > 11 ? "h" : "i";
    return x > 12 ? ((x * 5 + y * 3) % 11 < 3 ? "f" : "g") : ((x * 5 + y * 3) % 11 < 3 ? "i" : "h");
  }));
  const way = [[4, 18], [17, 16], [5, 13], [16, 11], [7, 8], [13, 7], [11, 5]];
  for (let i = 1; i < way.length; i++) line(way[i - 1][0], way[i - 1][1], way[i][0], way[i][1], "4");
  line(way[0][0], way[0][1] + 1, way[1][0], way[1][1] + 1, "3");
  for (const [x, y] of [[4, 14], [17, 18], [9, 19]]) { px(x, y - 1, "g"); px(x, y, "f"); }
  obj(() => {
    rect(11, 2, 1, 3, "B");
    rect(12, 2, 3, 2, "d");
    px(t % 8 < 4 ? 15 : 14, 3, "d");
  });
  const lens = [];
  let total = 0;
  for (let i = 1; i < way.length; i++) {
    const d = Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]);
    lens.push(d); total += d;
  }
  for (let c = 0; c < 2; c++) {
    let d = ((t / 48 + c / 2) % 1) * total, i = 0;
    while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
    const a = way[i], b = way[i + 1], u = Math.min(1, d / lens[i]);
    const x = Math.round(a[0] + (b[0] - a[0]) * u), y = Math.round(a[1] + (b[1] - a[1]) * u);
    const dir = b[0] > a[0] ? 1 : -1;
    obj(() => {
      rect(x - 1, y - 1, 3, 2, c ? "o" : "d");
      px(x, y - 2, c ? "p" : "e");
      px(x + dir, y - 1, "v");
    });
    glint(x + dir * 2, y, "q");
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
return switchback_road_8bit;
},
function(){
const ice_fishing_hole_8bit = (() => {
  // 氷上の釣り穴　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "3": "#8a95ad", "6": "#17121f", "8": "#4a4560", "K": "#251728", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "o": "#ffc63a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "B": "#763a20", "D": "#cf8440",
    "E": "#efb568", "J": "#ffffff"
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
  obj(() => {
    ell(10.5, 15, 8.8, 4.8, (x, y) => x > 13 ? "t" : "u");
    ell(10.5, 13, 8.8, 4.8, (x, y) => (x * 7 + y * 3) % 17 === 0 ? "v" : "J");
  });
  obj(() => ell(10, 13.5, 4.4, 2.5, (x, y) => y < 12 ? "r" : y < 15 ? "s" : "t"));
  const water = (x, y) => ((x - 10) / 4.2) ** 2 + ((y - 13.5) / 2.4) ** 2 <= 1;
  const bite = t >= 28 && t < 38;
  const fx = Math.round(((t + 6) % 48) * 0.5 - 1), fy = 14 + Math.round(Math.sin(ph * 3) * 0.5);
  for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [1, -1], [-1, -1], [-1, 1], [3, 0]]) {
    if (water(fx + dx, fy + dy)) px(fx + dx, fy + dy, "6");
  }
  const u = t % 16;
  const rx = 1.5 + u * (bite ? 0.28 : 0.18);
  for (let a = 0; a < 24; a++) {
    const an = a / 24 * Math.PI * 2;
    const x = Math.round(9 + Math.cos(an) * rx), y = Math.round(13 + Math.sin(an) * rx * 0.5);
    if (water(x, y) && (u < 10 || a % 2)) glint(x, y, u < 8 ? "v" : "u");
  }
  obj(() => map(2, 15, ["eeee", "cccb", "cccb"]));
  const bend = bite ? 2 : 0;
  obj(() => {
    line(18, 15, 16, 9, "B");
    line(16, 9, 13, 6 + bend * 0.5, "D");
    line(13, 6 + bend * 0.5, 10, 5 + bend, "E");
    rect(16, 11, 2, 2, "3");
  });
  const by = bite ? 13 + (t % 4 < 2 ? 0 : 1) : 11 + Math.round((1 + Math.sin(ph * 4)) / 2);
  line(10, 6 + bend, 10, by - 1, "8");
  px(10, by, "d");
  if (!bite) { px(10, by + 1, "J"); px(9, by, "d"); px(10, by - 1, "e"); }
  if (bite) {
    const k = t % 4 < 2 ? 0 : 1;
    glint(8 - k, 11 - k, "u"); glint(12 + k, 11 - k, "u"); glint(6, 4, "o"); glint(6, 6 - k, "o");
  }
  for (const [x, o] of [[3, 2], [6, 20], [19, 7], [12, 33]]) {
    const v = (t + o) % 48;
    if (v < 36) glint(x + Math.round(Math.sin(v / 6)), 1 + v / 5, "u");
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
return ice_fishing_hole_8bit;
},
function(){
const blink_platform_8bit = (() => {
  // 点滅して消える足場　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "K": "#251728", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "J": "#ffffff", "!": "#3fc4c8", "@": "#a8f4ee"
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
  const pads = [[2, 15, 32], [7, 9, 16], [12, 3, 0]];
  pads.forEach(([x, y, off], i) => {
    const p = (t + off) % 48;
    const body = () => obj(() => {
      map(x, y, [".vvvvvvv", "@@@@@@@s", "!tttttts", "!!!!!!!."]);
      px(x + 1 + Math.floor((t + i * 3) % 12 / 2), y + 2, "@");
    });
    const outline = (step, c) => {
      let n = 0;
      for (let k = 0; k < 8; k++, n++) if ((n + t) % step < 2) glint(x + k, y, c);
      for (let k = 1; k < 4; k++, n++) if ((n + t) % step < 2) glint(x + 7, y + k, c);
      for (let k = 6; k >= 0; k--, n++) if ((n + t) % step < 2) glint(x + k, y + 3, c);
      for (let k = 2; k > 0; k--, n++) if ((n + t) % step < 2) glint(x, y + k, c);
    };
    const bits = (spread, keep) => {
      for (let k = 0; k < 12; k++) {
        if (k % 4 >= keep) continue;
        const bx = x + 1 + (k % 6) * 1.2, by = y + 1 + Math.floor(k / 6) * 2;
        const gx = bx + (k % 3 - 1) * spread * 0.35;
        const gy = by - spread * (k * 5 % 4) * 0.2;
        glint(gx, gy, ["@", "u", "t", "v"][k % 4]);
      }
    };
    if (p < 6) {
      outline(3, "@");
      if (p < 4) bits(7 - p, 2 + Math.floor(p / 2));
      else { body(); glint(x + 4, y - 1, "J"); }
    } else if (p < 38) {
      body();
      if (p % 8 < 2) glint(x + 1, y, "J");
      if (p > 33 && p % 2) outline(3, "J");
    } else if (p < 46) {
      outline(4, "u");
      bits(p - 37, Math.max(1, 4 - Math.floor((p - 38) / 2)));
    } else {
      outline(4, "t");
    }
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
return blink_platform_8bit;
},
function(){
const curta_calculator_8bit = (() => {
  // 手回し筒形計算機　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e", "8": "#4a4560", "9": "#6b6684",
    "K": "#251728", "b": "#a3162a", "d": "#ec3d3c", "e": "#ff7a62", "o": "#ffc63a", "v": "#bdeaff", "I": "#fbf2e2"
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
  const ph = t / 48 * Math.PI * 2;
  const metal = x => x < 7 ? "9" : x < 9 ? "8" : x > 13 ? "6" : "7";
  obj(() => rect(5, 9, 12, 11, metal));
  rect(5, 11, 12, 4, x => x < 7 ? "4" : x > 13 ? "2" : "3");
  const step = Math.floor(t / 4);
  for (let i = 0; i < 3; i++) {
    const x = 6 + i * 4;
    rect(x, 11, 2, 4, "I");
    const v = i === 2 ? step % 4 : i === 1 ? Math.floor(step / 3) % 4 : Math.floor(step / 4) % 4;
    rect(x, 11 + v, 2, 1, "6");
  }
  rect(5, 16, 12, 3, x => x % 2 ? metal(x) : "6");
  obj(() => ell(10.5, 9, 6, 1.6, (x, y) => (x + Math.floor(t / 2)) % 3 === 0 ? "5" : "3"));
  obj(() => rect(9, 6, 3, 2, x => x === 9 ? "5" : x === 11 ? "2" : "4"));
  const a = ph * 2;
  const kx = Math.round(10.5 + Math.cos(a) * 4.5), ky = Math.round(6 + Math.sin(a));
  obj(() => {
    line(10, 5, kx, ky - 1, "4");
    rect(kx - 1, ky - 4, 3, 3, (x, y) => x === kx - 1 || y === ky - 4 ? "e" : x === kx + 1 ? "b" : "d");
  });
  if (t % 4 < 2) { glint(19, 11, "o"); glint(19, 14, "o"); }
  if (t % 24 < 6) glint(6, 12, "v");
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
return curta_calculator_8bit;
},
function(){
const fish_finder_8bit = (() => {
  // 魚群探知機　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "K": "#251728", "b": "#a3162a",
    "d": "#ec3d3c", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "g": "#1f6b3c", "i": "#6cc74e", "r": "#1c2a5e", "s": "#2850a0",
    "t": "#3a86d8", "v": "#bdeaff", "B": "#763a20", "D": "#cf8440", "J": "#ffffff", "!": "#3fc4c8"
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
  obj(() => {
    rect(8, 17, 6, 2, x => x < 10 ? "4" : "2");
    rect(5, 19, 12, 1, x => x > 13 ? "1" : "2");
  });
  obj(() => rect(2, 3, 18, 14, (x, y) => (x === 2 || x === 19) && (y === 3 || y === 16) ? null : y === 3 ? "5" : x === 2 ? "4" : x === 19 || y === 16 ? "2" : "3"));
  rect(3, 4, 13, 12, "6");
  rect(4, 5, 11, 10, (x, y) => y < 8 ? "t" : y < 12 ? "s" : "r");
  const bottom = x => 13 + Math.round(Math.sin(x * 0.9) * 0.6);
  for (let x = 4; x <= 14; x++) for (let y = bottom(x); y < 15; y++) px(x, y, y === bottom(x) ? "D" : "B");
  const sweep = (t % 16) * 0.65;
  for (let y = 5; y < 13; y++) {
    for (let x = 4; x <= 14; x++) {
      const dx = x - 9, d = Math.hypot(dx, y - 4);
      if (Math.abs(dx) > (y - 3) * 0.8) continue;
      if (Math.abs(d - sweep) < 0.55 || Math.abs(d - (sweep + 5) % 10.4) < 0.55) px(x, y, "!");
    }
  }
  px(9, 5, "J"); px(8, 5, "4"); px(10, 5, "4");
  const fish = (x, y, dir) => {
    const c = Math.abs(x - 9) < 4 && t % 4 < 2 ? "q" : "p";
    for (const [dx, dy, col] of [[0, 0, c], [1, 0, c], [2, 0, "6"], [3, 0, c], [0, -1, c], [1, -1, c], [2, -1, c], [0, 1, "o"], [1, 1, "o"], [-1, 0, "o"], [-2, -1, "o"], [-2, 1, "o"]]) {
      const a = x + dx * dir;
      if (a >= 4 && a <= 14) px(a, y + dy, col);
    }
  };
  fish(1 + Math.floor(((t + 10) % 48) * 0.4), 8, 1);
  fish(17 - Math.floor(((t + 30) % 48) * 0.4), 11, -1);
  rect(17, 5, 2, 2, t % 16 < 8 ? "i" : "g");
  px(17, 9, "d"); px(18, 9, "b");
  px(17, 11, "5"); px(18, 11, "2");
  px(17, 13, "5"); px(18, 13, "2");
  if (t % 24 < 4) glint(4, 5, "v");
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
return fish_finder_8bit;
},
function(){
const smart_glasses_8bit = (() => {
  // 拡張現実スマートグラス　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "0": "#1f7c86", "8": "#4a4560", "9": "#6b6684", "K": "#251728", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "J": "#ffffff",
    "!": "#3fc4c8", "@": "#a8f4ee"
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
  const bob = Math.round((1 + Math.sin(ph)) / 2);
  const top = 8 + bob;
  obj(() => {
    line(2, top, 3, top - 3, "8");
    line(3, top - 3, 6, top - 4, "8");
    line(19, top, 18, top - 3, "8");
    line(18, top - 3, 15, top - 4, "8");
  });
  obj(() => {
    const rows = ["88888888", "8ttttuu8", "8tttuut8", "8ttuttt8", "8sttttt8", ".8ssss8.", "..8888.."];
    map(2, top, rows);
    map(12, top, rows);
    rect(10, top + 1, 2, 1, "9");
  });
  const u = t % 48;
  const ring = [[0, -2], [1, -2], [2, -1], [2, 0], [2, 1], [1, 2], [0, 2], [-1, 2], [-2, 1], [-2, 0], [-2, -1], [-1, -2]];
  if (u < 40) {
    const n = u < 12 ? u + 1 : 12;
    for (let k = 0; k < n; k++) {
      if ((k + Math.floor(t / 2)) % 12 < 2) continue;
      glint(6 + ring[k][0], top + 3 + ring[k][1], "@");
    }
    glint(6, top + 3, "J");
  }
  if ((t + 36) % 48 < 40) {
    const s = Math.floor(t / 4) % 2;
    for (const x of [13 + s, 16 + s]) {
      glint(x, top + 2, "@"); glint(x + 1, top + 3, "J"); glint(x, top + 4, "@");
    }
  }
  if (u >= 8 && u < 40) {
    const s = u % 8 < 4 ? 0 : 1;
    for (const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [-2, 2], [2, 2]]) glint(10 + dx, 2 + dy + s, dy === 2 ? "!" : "0");
  }
  for (let i = 0; i < 5; i++) {
    const h = 1 + Math.round(1 + Math.sin(ph * 3 + i * 1.7));
    for (let k = 0; k < h; k++) glint(6 + i * 2 + (i > 2 ? 1 : 0), 19 - k, k === h - 1 ? "!" : "0");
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
return smart_glasses_8bit;
},
function(){
const sand_mandala_8bit = (() => {
  // 彩色の砂曼荼羅　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "K": "#251728", "d": "#ec3d3c", "e": "#ff7a62", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "h": "#359a45", "i": "#6cc74e",
    "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "D": "#cf8440", "G": "#d2bca4", "H": "#ecdcc4", "J": "#ffffff"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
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
  const reveal = t < 28 ? 1.5 + t * 0.29 : 12;
  const wave = t >= 24 ? (t - 24) * 0.5 : -9;
  const bright = { d: "e", o: "p", p: "q", s: "t", t: "u", h: "i", J: "J" };
  obj(() => ell(10.5, 10.5, 9, 9, "D"));
  ell(10.5, 10.5, 8.2, 8.2, (x, y) => {
    const dx = x - 10.5, dy = y - 10.5;
    const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const k = Math.abs((((a / (Math.PI / 4)) % 1) + 1) % 1 - 0.5) * 2;
    let c;
    if (r < 1) c = "d";
    else if (r < 2.6) c = "p";
    else if (r < 3.7) c = k > 0.5 ? "J" : "d";
    else if (r < 5) c = k > 0.5 ? "s" : "o";
    else if (r < 6.2) c = k > 0.55 ? "h" : "J";
    else if (r < 7.2) c = Math.floor(a / (Math.PI / 8) + 16) % 2 ? "d" : "o";
    else c = Math.floor(a / (Math.PI / 8) + 16) % 2 ? "s" : "h";
    if (r > reveal) return (x * 5 + y * 3) % 7 === 0 ? "H" : "G";
    if (Math.abs(r - wave) < 0.9) c = bright[c] || c;
    return c;
  });
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2 + Math.PI / 4;
    if (t < 28) glint(10.5 + Math.cos(a) * Math.min(reveal, 8), 10.5 + Math.sin(a) * Math.min(reveal, 8), "q");
    else if ((t + i * 6) % 24 < 6) glint(10.5 + Math.cos(a) * 6, 10.5 + Math.sin(a) * 6, "q");
  }
  if (t % 16 < 8) { glint(10, 10, "J"); glint(11, 11, "q"); }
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
    scene((((Math.floor(frame) + 28) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sand_mandala_8bit;
},
function(){
const flower_chozu_8bit = (() => {
  // 花手水の水盤　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "K": "#251728", "b": "#a3162a", "d": "#ec3d3c", "n": "#cf8d1e", "o": "#ffc63a",
    "p": "#ffe466", "h": "#359a45", "i": "#6cc74e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "G": "#d2bca4", "J": "#ffffff",
    "M": "#c8487e", "O": "#ffa6c0", "R": "#5e3390", "T": "#b884e6", "U": "#e2c4fa"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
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
  obj(() => ell(10.5, 13, 9, 6.6, (x, y) => (x * 7 + y * 5) % 13 < 2 ? "2" : x > 14 ? "2" : x < 5 ? "4" : "3"));
  obj(() => ell(10.5, 10, 9, 6.2, "4"));
  obj(() => ell(10.5, 10.2, 7.6, 4.8, (x, y) => y < 8 ? "s" : "t"));
  const water = (x, y) => ((x - 10.5) / 7.6) ** 2 + ((y - 10.2) / 4.8) ** 2 <= 1;
  for (let k = 0; k < 2; k++) {
    const r = 2 + ((t + k * 12) % 24) * 0.3;
    for (let a = 0; a < 40; a++) {
      const an = a / 40 * Math.PI * 2;
      const x = Math.round(10.5 + Math.cos(an) * r), y = Math.round(10.2 + Math.sin(an) * r * 0.65);
      if (water(x, y)) px(x, y, "u");
    }
  }
  const kinds = [["t", "u", "J"], ["n", "o", "p"], ["R", "T", "U"], ["b", "d", "o"], ["M", "O", "J"], ["G", "J", "p"]];
  const list = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 - Math.PI / 2 + Math.sin(ph) * 0.35;
    list.push([10.5 + Math.cos(a) * 5.6, 9.6 + Math.sin(a) * 3.6, i]);
  }
  list.push([10.5, 10, 5]);
  list.sort((a, b) => a[1] - b[1]);
  for (const [fx, fy, i] of list) {
    const x = Math.round(fx - 1.5), y = Math.round(fy - 1 + Math.sin(ph * 2 + i * 1.8) * 0.4);
    const [dk, mid, hi] = kinds[i];
    obj(() => {
      map(x, y, [".22.", "2222", "2222", ".22."].map(r => r.replace(/2/g, mid)));
      px(x + 1, y + 1, hi); px(x + 2, y + 2, hi); px(x, y + 2, dk); px(x + 1, y + 3, dk); px(x + 2, y + 3, dk); px(x + 3, y + 2, dk);
    });
  }
  px(3, 16, "h"); px(4, 16, "i"); px(4, 17, "h");
  const u = t % 24;
  if (u < 8) { const y = 1 + u * u * 0.07; glint(18, y, "u"); glint(18, y + 1, "t"); }
  else if (u < 13) { const k = u - 8; glint(18 - k * 0.5, 6 - k * 0.4, "u"); glint(18 + k * 0.4, 6 - k * 0.4, "u"); }
  for (const [x, y, o] of [[5, 7, 0], [15, 12, 8], [8, 13, 16]]) if ((t + o) % 24 < 5) glint(x, y, "J");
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
return flower_chozu_8bit;
},
function(){
const calavera_8bit = (() => {
  // 花飾りの祝祭ドクロ　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "6": "#17121f", "8": "#4a4560", "K": "#251728", "d": "#ec3d3c", "e": "#ff7a62", "m": "#8a5412", "p": "#ffe466", "h": "#359a45",
    "i": "#6cc74e", "t": "#3a86d8", "H": "#ecdcc4", "I": "#fbf2e2", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "S": "#8a52c4",
    "T": "#b884e6", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a", "!": "#3fc4c8"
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
  obj(() => {
    ell(10.5, 11, 7.2, 6, (x, y) => x > 15 ? "H" : "I");
    rect(6, 14, 10, 3, x => x > 13 ? "H" : "I");
    rect(7, 17, 8, 3, x => x > 12 ? "H" : "I");
  });
  const turn = Math.floor(t / 4) % 2;
  for (const [ex, petal, hi] of [[5, "d", "e"], [12, "S", "T"]]) {
    map(ex, 9, [".666.", "66666", "66666", "66666", ".666."]);
    const cells = turn ? [[1, 1], [3, 1], [1, 3], [3, 3]] : [[2, 1], [3, 2], [2, 3], [1, 2]];
    cells.forEach(([dx, dy], k) => px(ex + dx, 9 + dy, k % 2 ? petal : hi));
    px(ex + 2, 11, "p");
  }
  map(10, 14, [".6", "66"]); px(11, 15, "6");
  px(5, 15, "N"); px(16, 15, "N"); px(10, 9, "t"); px(11, 9, "t");
  rect(7, 17, 8, 1, "8");
  for (const x of [8, 10, 12]) { px(x, 16, "8"); px(x, 18, "8"); }
  px(10, 19, "!"); px(11, 19, "!");
  px(10, 8, "!"); px(11, 8, "!");
  const marigold = (x, y, pink) => obj(() => {
    const m = pink ? "N" : "X", h = pink ? "O" : "Z", d = pink ? "M" : "W";
    map(x, y, [".hh.", "hmmm", "mmmd", ".dd."].map(r => r.replace(/h/g, h).replace(/m/g, m).replace(/d/g, d)));
    px(x + 1, y + 1, "p");
  });
  obj(() => { px(2, 10, "h"); px(3, 10, "i"); px(19, 10, "h"); px(18, 10, "i"); });
  marigold(2, 6, false);
  marigold(16, 6, false);
  marigold(4, 3, true);
  marigold(14, 3, true);
  marigold(9, 2, false);
  for (let i = 0; i < 4; i++) {
    const u = (t + i * 12) % 48;
    const x = [2, 19, 3, 18][i] + (Math.floor(u / 6) % 2 ? (i % 2 ? -1 : 1) : 0);
    glint(x, 9 + u * 0.22, i % 3 === 2 ? "N" : "Y");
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
return calavera_8bit;
}
]);
