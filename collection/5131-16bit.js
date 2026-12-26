window.pixelBatch("5131-16bit",[
function(){
const kente_robe_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "J");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const shine = Math.floor(t / 4) % 12;
  const weave = (x, y) => {
    const sx = x + Math.floor((y - 20) / 9);
    const band = Math.floor(sx / 6), col = ((sx % 6) + 6) % 6;
    const row = ((y + band * 4) % 12 + 12) % 12;
    const kind = ((band % 3) + 3) % 3;
    let c;
    if (col === 0) c = "K";
    else if (kind === 0) c = row < 4 ? (row === 2 ? "p" : "c") : row < 8 ? ((col + row) % 2 ? "o" : "p") : (col === 3 ? "K" : "h");
    else if (kind === 1) c = row < 6 ? (Math.abs(col - 3) + Math.abs(row - 3) < 3 ? "c" : "o") : (row === 9 ? "p" : "o");
    else c = row < 3 ? "g" : row < 6 ? (col % 2 ? "p" : "g") : row < 9 ? "d" : (col % 2 ? "K" : "o");
    if (((band % 12) + 12) % 12 === shine && c !== "K") {
      c = { o: "p", p: "q", c: "e", d: "e", h: "i", g: "h" }[c] || c;
    }
    const fold = (x * 0.8 + y * 0.45) % 15;
    if (fold < 2.2) c = { o: "n", p: "o", q: "p", c: "b", d: "c", e: "d", h: "g", g: "f", i: "h" }[c] || c;
    return c;
  };
  obj(() => {
    ell(34, 12, 7, 8, "Axx");
    rect(31, 18, 7, 6, x => x < 34 ? "x" : "C");
    ell(34, 8, 8, 5, "6678");
    rect(27, 8, 2, 4, "7"); rect(40, 8, 2, 4, "6");
    rect(30, 12, 2, 2, "K"); rect(36, 12, 2, 2, "K"); px(30, 12, "J"); px(36, 12, "J");
    line(32, 16, 35, 16, "A"); px(31, 15, "A"); px(36, 15, "A");
  });
  obj(() => {
    ell(22, 30, 9, 8, "CDDE");
    seg(17, 30, 13, 46, 3.6, (x, y) => x < 14 ? "E" : x > 17 ? "C" : "D");
    ell(12.5, 49, 3, 3.5, "CDE");
    poly([[24, 22], [44, 22], [44, 40], [22, 40]], "D");
    rect(12, 40, 6, 2, "o");
  });
  obj(() => {
    const sw = i => Math.round(1.8 * Math.sin(ph * 2 + i * 1.3));
    const hem = [];
    for (let i = 0; i <= 8; i++) hem.push([56 - i * 5.25 + sw(i), 60 + Math.round(1.4 * Math.sin(ph * 2 + i * 1.8))]);
    poly([[39, 21], [50, 25], [55, 36]].concat(hem, [[20, 42], [27, 35], [34, 27]]), weave);
  });
  obj(() => {
    poly([[41, 20], [49, 22], [55, 30], [58, 47], [52, 50], [49, 36], [31, 40], [22, 45], [21, 40], [33, 30]], (x, y) => weave(y + 3, x));
  });
  for (let k = 0; k < 2; k++) {
    const u = (t + k * 24) % 48;
    if (u % 12 < 4) spark([46, 27, 38, 49][Math.floor(u / 12)], [28, 47, 36, 54][Math.floor(u / 12)], u % 12 < 2 ? 2 : 1, "q");
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return kente_robe_16bit;
},
function(){
const huipil_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "J");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  obj(() => {
    poly([[12, 9], [56, 9], [59, 51], [9, 51]], (x, y) => {
      const f = (x + Math.floor(y / 9)) % 9;
      return y < 11 ? "J" : x < 12 + 0 ? "J" : x > 52 ? "H" : f === 0 && y > 36 ? "H" : "I";
    });
  });
  for (const x of [15, 52]) {
    rect(x, 10, 2, 41, (i, j) => j % 6 < 3 ? "c" : "s");
  }
  rect(10, 44, 49, 2, x => (x % 4 < 2 ? "M" : "o"));
  rect(9, 46, 51, 2, x => (x % 4 < 2 ? "h" : "0"));
  ell(34, 10, 12, 10, (x, y) => y < 10 ? null : "c");
  ell(34, 10, 10, 8, (x, y) => y < 10 ? null : (x + y) % 4 < 2 ? "p" : "n");
  ell(34, 10, 7.5, 5.5, (x, y) => y < 9 ? null : "7");
  ell(34, 9, 7, 3, (x, y) => y < 9 ? null : "8");
  const flowers = [[17 + 6, 18, 0], [23, 29, 1], [34, 27, 2], [45, 29, 3], [45, 18, 4], [28, 38, 5], [40, 38, 6]];
  const bloom = Math.floor(t / 6) % 8;
  const cols = [["b", "d", "e"], ["R", "S", "T"], ["M", "N", "O"], ["s", "t", "u"], ["W", "X", "Z"], ["n", "o", "p"], ["L", "M", "N"]];
  for (const [fx, fy, i] of flowers) {
    const on = bloom === i;
    const c = cols[i], big = i === 2 ? 1 : 0;
    ell(fx - 5 - big, fy + 3, 2.5, 1.5, "ghij");
    ell(fx + 5 + big, fy + 3, 2.5, 1.5, "ghij");
    const r = 3 + big + (on ? 1 : 0);
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 - Math.PI / 2 + (on ? 0.35 : 0);
      ell(fx + Math.cos(a) * r * 0.8, fy + Math.sin(a) * r * 0.8, 2.2 + big * 0.4, 2.2 + big * 0.4, on ? c[2] : c[1]);
      px(fx + Math.cos(a) * 1.8, fy + Math.sin(a) * 1.8, c[0]);
    }
    ell(fx, fy, 1.4, 1.4, on ? "q" : "o");
    if (on) spark(fx + 4, fy - 4, t % 6 < 3 ? 2 : 1, "p");
  }
  for (const q of [[30, 23], [38, 23], [19, 37], [49, 37], [34, 41]]) { px(q[0], q[1], "h"); px(q[0] + 1, q[1] - 1, "i"); px(q[0] - 1, q[1] - 1, "i"); }
  for (let i = 0; i < 10; i++) {
    const x = 11 + i * 5, s = Math.round(1.7 * Math.sin(ph * 2 - i * 0.7));
    const col = ["c", "o", "h", "t", "M"][i % 5];
    const hi = ["e", "p", "i", "u", "N"][i % 5];
    line(x, 52, x + s * 0.4, 55, col);
    ell(x + s * 0.5, 56, 1.4, 1.4, hi);
    rect(x - 1 + s, 58, 3, 4, (a, b) => a === x - 1 + s ? hi : col);
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return huipil_16bit;
},
function(){
const straw_mino_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const layer = (top, bot, tw, bw, seed) => {
    obj(() => {
      for (let y = top; y <= bot + 4; y++) {
        const u = Math.min(1, (y - top) / (bot - top));
        const half = Math.round(tw + (bw - tw) * u);
        for (let x = 34 - half; x <= 34 + half; x++) {
          const sway = Math.round(u * u * 1.3 * Math.sin(ph * 3 + seed + x * 0.12));
          const strand = Math.floor((x - 34) * (1 - u * 0.25) + 60 + seed * 3);
          const end = bot + [0, 3, 1, 4, 2, 0, 3][strand % 7];
          if (y > end) continue;
          let c = ["n", "D", "o", "E", "n", "o", "C"][strand % 7];
          if (y < top + 2) c = "C";
          else if (x > 34 + half - 5) c = strand % 2 ? "C" : "m";
          else if (x < 34 - half + 6 && strand % 3 === 0) c = "p";
          px(x + sway, y, c);
        }
      }
    });
  };
  layer(40, 56, 14, 24, 2);
  layer(31, 44, 12, 21, 1);
  layer(23, 34, 8, 17, 0);
  obj(() => {
    rect(22, 23, 25, 3, (x, y) => x % 3 === 0 ? "A" : y === 23 ? "D" : "C");
    seg(29, 25, 27, 34, 0.8, "A"); seg(39, 25, 41, 34, 0.8, "A");
    ell(34, 27, 2.4, 2.4, "BCD");
  });
  obj(() => {
    poly([[34, 6], [44, 11], [58, 21], [50, 24], [34, 25], [18, 24], [10, 21], [24, 11]], (x, y) => {
      const a = Math.atan2(y - 3, x - 34);
      const rib = Math.floor(a * 11) % 2 === 0;
      if (y > 21) return rib ? "m" : "n";
      if (x > 41) return rib ? "n" : "D";
      return x < 28 ? (rib ? "E" : "p") : (rib ? "o" : "E");
    });
    for (let x = 17; x <= 51; x++) px(x, 17 + Math.round(2.5 * (1 - Math.pow((x - 34) / 17, 2))), "n");
    ell(34, 7, 3, 2, "mnoE");
  });
  const drops = [[8, 0], [15, 20], [23, 9], [45, 31], [53, 15], [60, 38], [31, 27], [39, 3], [6, 34], [62, 5]];
  drops.forEach(([x, o], i) => {
    const u = (t + o) % 16;
    const hat = x >= 14 && x <= 54;
    const floor = hat ? 6 + Math.abs(x - 34) * 0.6 : 56 - (i % 3) * 5;
    const y = 3 + u * 4.4;
    if (y < floor) {
      glint(x - Math.floor(u / 4), y, "u"); glint(x - Math.floor(u / 4), y - 1, "v"); glint(x - Math.floor(u / 4), y - 2, "t");
    } else if (y < floor + 14) {
      const k = Math.floor((y - floor) / 4.4);
      const bx = x - Math.floor(u / 4);
      glint(bx - 1 - k, floor - 1 - (k < 2 ? k : 1), "v"); glint(bx + 1 + k, floor - 1 - (k < 2 ? k : 1), "v");
      if (!k) glint(bx, floor - 2, "J");
    }
  });
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return straw_mino_16bit;
},
function(){
const pointe_shoes_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "J");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const swing = Math.cos(ph), depth = Math.sin(ph);
  const ribbon = (cx, top, dir) => {
    let px0 = cx - 4 * dir, py0 = top;
    for (let k = 1; k <= 48; k++) {
      const u = k / 48;
      const a = u * Math.PI * 3.6 - ph * 2 + (dir > 0 ? 0 : Math.PI);
      const x = cx - dir * (4 + u * 7) + Math.sin(a) * (u * 5);
      const y = top + u * (dir > 0 ? 31 : 27) + Math.cos(a) * u * 3;
      seg(px0, py0, x, y, 0.9, Math.cos(a) > 0.3 ? "P" : Math.cos(a) > -0.4 ? "O" : "M");
      px0 = x; py0 = y;
    }
  };
  const shoe = (cx, y, dir) => {
    const P = list => list.map(q => [cx + q[0] * dir, y + q[1]]);
    obj(() => ribbon(cx, y + 18, dir));
    obj(() => {
      poly(P([[-7, 9], [-2, 8], [-1, 15], [2, 22], [6, 28], [9, 35], [9, 40], [6, 46], [5, 52], [-4, 52], [-4, 45], [-1, 38], [0, 31], [-3, 25], [-7, 19], [-9, 13]]), (x, yy) => {
        const d = (x - cx) * dir;
        if (yy > y + 45) return d < -1 ? "O" : d > 2 ? "M" : "N";
        const edge = yy < y + 24 ? d + 3 : yy < y + 34 ? d - 1 : d - 3;
        return edge < -2 ? "N" : edge < 2 ? "O" : edge < 4 ? "P" : "N";
      });
      poly(P([[-6, 11], [-3, 10], [-2, 16], [1, 23], [6, 31], [1, 28], [-3, 21], [-7, 15]]), "L");
      poly(P([[-5, 14], [-3, 20], [1, 27], [2, 27], [-2, 20], [-3, 15]]), "Z");
      const sole = P([[-8, 13], [-7, 19], [-2, 26], [0, 31], [-1, 38], [-4, 45], [-4, 51]]);
      for (let i = 1; i < sole.length; i++) line(sole[i - 1][0] + dir, sole[i - 1][1], sole[i][0] + dir, sole[i][1], "G");
      line(cx + 7 * dir, y + 36, cx + 4 * dir, y + 45, "J");
      line(cx + 6 * dir, y + 36, cx + 3 * dir, y + 45, "P");
      line(cx - 3, y + 46, cx + 3, y + 46, "M");
      rect(cx - 4, y + 51, 9, 2, "G");
    });
    obj(() => seg(cx - 6 * dir, y + 17, cx + 4 * dir, y + 27, 0.9, "P"));
  };
  const a = Math.round(34 - 12 * swing), b = Math.round(34 + 12 * swing);
  const ya = 3 + Math.round(2 * depth), yb = 3 - Math.round(2 * depth);
  if (depth >= 0) { shoe(b, yb, -1); shoe(a, ya, 1); }
  else { shoe(a, ya, 1); shoe(b, yb, -1); }
  for (let i = 0; i < 3; i++) {
    const u = (t + i * 16) % 48;
    if (u < 8) spark([9, 58, 34][i], [16, 30, 61][i], u < 2 || u > 5 ? 1 : 2, "P");
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pointe_shoes_16bit;
},
function(){
const caipirinha_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(t) {
  const u = t % 16;
  const down = u < 4 ? u * 2 : u < 8 ? 8 : u < 12 ? 8 - (u - 7) * 2 : 0;
  const crush = u >= 3 && u < 9;
  const wedge = (cx, cy, r, a) => {
    ell(cx, cy, r, r, (x, y) => {
      const s = (x - cx) * Math.sin(a) + (y - cy) * -Math.cos(a);
      if (s < -1) return null;
      const d = Math.hypot(x - cx, y - cy);
      if (d > r - 1.3) return s > r * 0.5 ? "g" : "h";
      if (d > r - 2.5) return "q";
      return Math.floor(Math.atan2(y - cy, x - cx) * 3 + 20) % 2 ? "j" : "i";
    });
  };
  obj(() => {
    poly([[12, 29], [56, 29], [52, 61], [16, 61]], (x, y) => y > 56 ? (x % 6 < 2 ? "v" : x > 42 ? "t" : "u") : x < 16 ? "J" : x > 50 ? "u" : "v");
  });
  poly([[15, 36], [53, 36], [50, 56], [18, 56]], (x, y) => x > 42 ? "h" : (x * 3 + y * 5) % 23 < 4 ? "j" : y > 50 ? "h" : "i");
  const ice = [[20, 44], [29, 49], [40, 48], [46, 41], [35, 41], [23, 52], [45, 52]];
  ice.forEach(([x, y], i) => {
    const dy = crush && i % 2 ? 1 : 0;
    poly([[x - 4, y - 2 + dy], [x + 1, y - 4 + dy], [x + 5, y + dy], [x, y + 3 + dy]], (a, b) => a + b < x + y - 2 ? "J" : a > x + 2 ? "u" : "v");
  });
  obj(() => wedge(22, 39 + (crush ? 2 : 0), 8, -0.5 + (crush ? 0.25 : 0)));
  obj(() => wedge(45, 46 - (crush ? 1 : 0), 7, 0.7));
  obj(() => wedge(31, 49 + (crush ? 1 : 0), 6.5, 3.3));
  obj(() => {
    const y = 6 + down;
    seg(48, y, 36, y + 24, 3.6, (x, yy) => x + (yy - y) * 0.5 < 47 ? "E" : x + (yy - y) * 0.5 > 50 ? "B" : "D");
    seg(37.5, y + 21, 34.5, y + 27, 4.8, (x, yy) => x + (yy - y) * 0.5 < 47 ? "D" : x + (yy - y) * 0.5 > 51 ? "A" : "C");
    ell(48, y + 1, 4, 3.5, "BCDE");
  });
  line(15, 31, 17, 53, "J"); line(16, 31, 18, 45, "J");
  rect(12, 28, 57 - 12, 2, x => x < 30 ? "J" : "v");
  obj(() => wedge(14, 27, 8, -0.9));
  if (u >= 4 && u < 14) {
    const k = u - 4;
    const drops = [[-1.9, -2.6, 33], [-1.1, -3.2, 34], [1.2, -3.0, 38], [2.0, -2.2, 40], [0.5, -3.4, 37], [-0.5, -2.4, 31]];
    for (const [vx, vy, x0] of drops) {
      const x = x0 + vx * k * 1.2, y = 31 + vy * k + 0.35 * k * k;
      if (y < 30) {
        glint(x, y, "j"); glint(x + 1, y, "i"); glint(x, y + 1, "i"); glint(x + 1, y + 1, "h");
      }
    }
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return caipirinha_16bit;
},
function(){
const moscow_mule_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(t) {
  obj(() => {
    seg(44, 29, 55, 31, 3, "&");
    seg(55, 31, 57, 44, 3, x => x < 57 ? "&" : "$");
    seg(57, 44, 44, 54, 3, (x, y) => y > 49 ? "$" : "%");
  });
  obj(() => {
    poly([[11, 24], [47, 24], [47, 56], [43, 61], [15, 61], [11, 56]], (x, y) => {
      const facet = Math.floor((x - 11) / 6);
      const row = Math.floor((y - 24 + (facet % 2) * 5) / 10) % 2;
      const ramp = [["%", "&"], ["&", "*"], ["&", "&"], ["%", "%"], ["$", "%"], ["#", "$"], ["#", "#"]][facet] || ["#", "#"];
      if ((x - 11) % 6 === 0) return ramp[1] === "*" ? "*" : "$";
      return ramp[row];
    });
    rect(11, 56, 37, 1, "#");
    rect(12, 57, 35, 1, "*");
  });
  obj(() => {
    ell(29, 23, 19, 5, (x, y, d) => d > 0.62 ? (x < 30 ? "*" : "&") : "A");
  });
  const cube = (x, y) => obj(() => {
    poly([[x - 5, y - 4], [x + 3, y - 6], [x + 6, y + 1], [x - 2, y + 4]], (a, b) => a + b < x + y - 4 ? "J" : a - b > x - y + 5 ? "u" : "v");
    px(x - 2, y - 2, "J"); px(x + 2, y + 1, "J");
  });
  const bob = t % 24 < 12 ? 0 : 1;
  cube(22, 20 + bob);
  cube(34, 19 - bob);
  obj(() => {
    ell(43, 17, 9, 9, (x, y) => {
      const d = Math.hypot(x - 43, y - 17);
      if (d > 7.6) return x + y < 58 ? "i" : "h";
      if (d > 6.4) return "q";
      const a = Math.atan2(y - 17, x - 43);
      return d < 1.2 || Math.abs(((a + 6.3) % 1.047) - 0.52) > 0.4 ? "q" : d > 4 ? "i" : "j";
    });
  });
  obj(() => ell(14, 17, 5, 3, "ghij"));
  obj(() => ell(18, 14, 3, 5, "ghij"));
  rect(12, 25, 34, 2, x => x < 28 ? "*" : "&");
  const drops = [[16, 30, 0], [28, 36, 17], [37, 29, 31], [22, 44, 40], [42, 40, 9]];
  for (const [x, y, o] of drops) {
    const u = (t + o) % 48;
    const fall = u < 16 ? 0 : Math.round(Math.pow((u - 16) / 32, 1.6) * (58 - y));
    px(x, y + fall, "J"); px(x, y + fall + 1, "v"); px(x + 1, y + fall + 1, "#");
    if (u > 17) for (let k = 2; k < Math.min(fall, 9); k += 2) px(x, y + fall - k, "*");
  }
  for (const q of [[19, 49], [33, 52], [26, 30], [40, 50], [14, 41]]) { px(q[0], q[1], "*"); px(q[0] + 1, q[1] + 1, "#"); }
  const pops = [[20, 13, 0], [29, 11, 7], [36, 12, 3], [25, 9, 12], [52, 22, 9], [10, 22, 5]];
  for (const [x, y, o] of pops) {
    const u = (t + o) % 16;
    const by = y - Math.floor(u / 3);
    if (u < 9) { glint(x, by, u < 4 ? "v" : "J"); if (u > 3) { glint(x + 1, by, "v"); glint(x, by - 1, "v"); glint(x + 1, by - 1, "u"); } }
    else if (u < 12) { glint(x - 2, by, "J"); glint(x + 2, by, "J"); glint(x, by - 2, "J"); glint(x - 1, by - 1, "v"); glint(x + 1, by - 1, "v"); }
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return moscow_mule_16bit;
},
function(){
const cendol_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  obj(() => {
    poly([[15, 14], [51, 14], [46, 58], [20, 58]], (x, y) => x < 19 ? "J" : x > 45 ? "u" : "v");
    rect(29, 58, 9, 3, x => x < 32 ? "v" : "u");
    ell(33.5, 60, 14, 2.2, "uvvJ");
  });
  poly([[17, 19], [50, 19], [46, 55], [21, 55]], (x, y) => {
    const dx = (x - 33.5) / 16, dy = (y - 41) / 14;
    const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const swirl = Math.sin(a * 2 + r * 8 - ph * 3);
    if (y > 47 + Math.round(2 * Math.sin(x * 0.3 + ph * 2))) return y > 51 ? "A" : swirl > 0.3 ? "C" : "B";
    if (r < 1 && swirl > 0.72 && y > 27) return r < 0.55 ? "C" : "D";
    if (r < 1 && swirl > 0.45 && y > 27) return "E";
    return x > 42 ? "H" : x < 22 ? "J" : "I";
  });
  for (let i = 0; i < 6; i++) {
    const y0 = 29 + i * 3.6;
    const from = 21 + (i * 5) % 7, to = 47 - (i * 3) % 6;
    let ly = y0 + Math.sin(from * 0.5 + i * 2 - ph * 2) * 1.7;
    for (let x = from + 1; x <= to; x++) {
      const y = y0 + Math.sin(x * 0.5 + i * 2 - ph * 2) * 1.7;
      line(x - 1, ly, x, y, i % 2 ? "i" : "j");
      line(x - 1, ly + 1, x, y + 1, i % 2 ? "g" : "h");
      ly = y;
    }
  }
  const ice = [[24, 19], [33, 17], [43, 20]];
  ice.forEach(([x, y], i) => {
    const d = Math.round(Math.sin(ph * 2 + i * 2));
    obj(() => poly([[x - 4, y - 2 + d], [x + 2, y - 4 + d], [x + 5, y + 1 + d], [x - 1, y + 3 + d]], (a, b) => a + b < x + y - 3 ? "J" : a > x + 2 ? "u" : "v"));
  });
  const sx = Math.round(33 + 9 * Math.sin(ph * 2));
  obj(() => {
    const hx = Math.round(44 + 9 * Math.sin(ph * 2) * 0.6);
    seg(hx, 8, sx, 34, 1.5, (x, y) => y < 18 ? (x < hx ? "5" : "4") : "4");
    ell(hx, 8, 3, 3.5, "23455");
    ell(sx, 37, 3.6, 5, "23455");
  });
  line(19, 17, 22, 50, "J"); line(20, 17, 22, 34, "J"); line(46, 20, 44, 40, "v");
  rect(15, 13, 37, 2, x => x < 30 ? "J" : "v");
  for (let i = 0; i < 4; i++) {
    const u = (t + i * 12) % 48;
    const x = [18, 48, 45, 22][i], y = 20 + Math.floor(u / 2);
    if (y < 44) { glint(x, y, "J"); glint(x, y + 1, "u"); }
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return cendol_16bit;
},
function(){
const siphon_coffee_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function cyl(ramp, x0, x1) {
    const n = ramp.length;
    return x => {
      const k = Math.floor((1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(t) {
  const up = t < 16 ? t / 15 : t < 32 ? 1 : 1 - (t - 32) / 15;
  const brew = t < 16 ? null : "coffee";
  obj(() => {
    rect(50, 14, 5, 45, cyl("12345", 50, 55));
    rect(40, 23, 12, 3, (x, y) => y === 23 ? "4" : "2");
    rect(12, 59, 45, 4, (x, y) => y === 59 ? "D" : x > 40 ? "B" : "C");
  });
  const amber = t >= 32 || t < 3;
  obj(() => ell(29, 39, 13, 12, (x, y, d) => d > 0.72 ? (x < 26 ? "J" : "u") : "v"));
  const level = 33 + Math.round(up * 16);
  ell(29, 39, 11.5, 10.5, (x, y) => {
    if (y < level) return null;
    if (amber && !(t < 3 && (x + y) % 3 < t)) return y === level ? "Z" : x > 35 ? "W" : y > 46 ? "W" : "X";
    return y === level ? "J" : x > 35 ? "t" : "u";
  });
  obj(() => {
    rect(19, 7, 21, 20, x => x < 22 ? "J" : x > 36 ? "u" : "v");
    ell(29.5, 7, 11.5, 2.5, "uvJ");
    poly([[19, 26], [40, 26], [33, 29], [26, 29]], "u");
    rect(25, 28, 10, 3, x => x < 28 ? "3" : "1");
  });
  const h = Math.round(up * 14);
  if (h > 0) {
    rect(21, 26 - h, 17, h, (x, y) => {
      if (t >= 32 || t >= 22) return y === 26 - h ? "E" : x > 33 ? "B" : y > 22 ? "B" : "C";
      if (brew) return y === 26 - h ? "Z" : (x + y + t) % 9 < 3 ? "C" : x > 33 ? "W" : "X";
      return y === 26 - h ? "J" : x > 33 ? "t" : "u";
    });
  }
  const moving = t < 16 || t >= 32;
  const flow = t >= 32 ? "X" : "u";
  rect(28, 25, 3, 21, (x, y) => x === 28 ? "J" : moving && (y + (t < 16 ? t * 2 : -t * 2) + 96) % 5 < 3 ? flow : x === 30 ? "3" : "v");
  line(21, 9, 21, 23, "J");
  line(20, 34, 18, 40, "J"); px(21, 33, "J");
  if (t >= 12 && t < 32) {
    for (let i = 0; i < 6; i++) {
      const y = 24 - ((t * 2 + i * 5) % 12);
      if (y > 26 - h) glint(23 + (i * 5) % 14, y, "I");
    }
  }
  obj(() => {
    rect(21, 57, 17, 3, (x, y) => y === 57 ? "4" : "2");
    ell(29.5, 57, 6, 2, "3455");
  });
  const fh = t < 32 ? 6 + (t % 4 < 2 ? 1 : 0) : 3 + (t % 4 < 2 ? 1 : 0);
  const sway = [0, 1, 0, -1][Math.floor(t / 2) % 4];
  poly([[26, 55], [29.5 + sway, 55 - fh], [33, 55]], "t");
  ell(29.5, 54.5, 3.5, 2, "tu");
  poly([[28, 55], [29.5 + sway, 57 - fh], [31, 55]], "v");
  if (t >= 16) {
    for (let i = 0; i < 2; i++) {
      const u = (t + i * 8) % 16;
      const x = 14 - i * 4 + Math.round(Math.sin(u / 2));
      const y = 20 - u;
      if (y > 3) { glint(x, y, "H"); glint(x, y + 1, "I"); glint(x + 1, y - 1, "H"); }
    }
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return siphon_coffee_16bit;
},
function(){
const steppe_ger_view_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const inPanel = (x, y) => x >= 5 && x <= 64 && y >= 8 && y <= 61 && !((x < 8 || x > 61) && (y < 11 || y > 58) && Math.hypot(x - (x < 35 ? 8 : 61), y - (y < 35 ? 11 : 58)) > 3.3);
  rect(5, 8, 60, 54, (x, y) => {
    if (!inPanel(x, y)) return null;
    return y < 16 ? "t" : y < 18 ? ((x + y) % 2 ? "t" : "u") : y < 26 ? "u" : y < 28 ? ((x + y) % 2 ? "u" : "v") : "v";
  });
  ell(55, 15, 4, 4, "opqq");
  const cloud = (bx, y, k) => {
    const x = ((bx + t * 60 / 48 * k) % 60 + 60) % 60 + 5;
    for (const o of [-60, 0, 60]) {
      const clip = (a, b) => inPanel(a, b) && b <= y + 1 ? (b >= y ? "v" : "J") : null;
      ell(x + o, y, 7, 2.5, clip); ell(x + o - 2, y - 2, 3.5, 3, clip); ell(x + o + 3, y - 1, 3, 2.5, clip);
    }
  };
  cloud(8, 17, 1); cloud(36, 26, 1);
  rect(5, 29, 60, 8, (x, y) => y > 33 - Math.round(3 * Math.sin((x - 5) / 13) + 1.2 * Math.sin(x / 5)) ? (y > 35 ? "h" : "0") : null);
  rect(5, 36, 60, 26, (x, y) => {
    if (!inPanel(x, y)) return null;
    const wave = Math.sin(x * 0.28 + y * 0.55 - ph * 3);
    if (y < 38) return "h";
    const base = y < 46 ? "i" : "h";
    return wave > 0.82 ? (y < 46 ? "j" : "i") : wave < -0.9 ? (y < 46 ? "h" : "g") : base;
  });
  obj(() => {
    poly([[10, 39], [16, 33], [24, 30], [32, 33], [38, 39]], (x, y) => x > 29 ? "H" : x < 19 ? "J" : "I");
    rect(11, 39, 27, 11, x => x > 30 ? "G" : x < 16 ? "J" : "I");
    rect(11, 39, 27, 2, x => x % 4 < 2 ? "c" : "o");
    rect(11, 47, 27, 1, "F");
    rect(21, 41, 8, 9, "d"); rect(22, 42, 6, 8, "c"); rect(24, 42, 2, 8, "o");
    rect(22, 29, 5, 2, "C");
    line(24, 30, 15, 38, "G"); line(24, 30, 33, 38, "G");
  });
  for (let i = 0; i < 4; i++) {
    const u = (t + i * 12) % 48;
    const x = 25 + Math.floor(u / 6) + (i % 2), y = 27 - Math.floor(u / 4);
    if (y > 16) { glint(x, y, "5"); glint(x + 1, y, "4"); glint(x, y - 1, "5"); }
  }
  const horse = (x, y, graze, c, c2) => {
    obj(() => {
      const hx = x - 7, hy = graze ? y + 4 : y - 7;
      ell(x, y, 5, 2.6, c);
      seg(x - 3, y - 1, hx + 1, hy, 1.4, c);
      seg(hx, hy, hx - 2, hy + 2, 1.1, c);
      px(hx + 1, hy - 2, c2); line(x - 2, y - 3, hx + 3, hy - 1, c2);
      for (const [lx, col] of [[-4, c2], [-2, c], [2, c2], [4, c]]) line(x + lx, y + 2, x + lx, y + 6, col);
      seg(x + 5, y - 1, x + 7, y + 3 + Math.round(Math.sin(ph * 4 + x)), 0.8, c2);
      px(hx - 1, hy, "J");
    });
  };
  horse(52, 38, t % 48 < 24, "B", "A");
  horse(50, 52, t % 48 >= 16 && t % 48 < 40, "C", "A");
  for (const q of [[9, 56, "p"], [18, 58, "J"], [29, 55, "p"], [36, 59, "O"], [53, 58, "J"], [13, 52, "J"]]) {
    const s = Math.round(Math.sin(ph * 3 + q[0]));
    line(q[0], q[1] + 2, q[0] + s, q[1], "g"); px(q[0] + s, q[1], q[2]); px(q[0] + s + 1, q[1], q[2]);
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return steppe_ger_view_16bit;
},
function(){
const sky_whale_night_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "J");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t) {
  const ph = t / 48 * Math.PI * 2;
  const inPanel = (x, y) => x >= 5 && x <= 64 && y >= 6 && y <= 63 && !((x < 9 || x > 60) && (y < 10 || y > 59) && Math.hypot(x - (x < 35 ? 9 : 60), y - (y < 35 ? 10 : 59)) > 4.3);
  rect(5, 6, 60, 58, (x, y) => {
    if (!inPanel(x, y)) return null;
    const band = y + Math.sin(x * 0.14) * 4;
    return band < 20 ? "6" : band < 22 ? ((x + y) % 2 ? "6" : "r") : band < 40 ? "r" : band < 42 ? ((x + y) % 2 ? "r" : "Q") : "Q";
  });
  for (let i = 0; i < 26; i++) {
    const x = 7 + (i * 37) % 56, y = 8 + (i * 23) % 40;
    const tw = (t + i * 7) % 24;
    px(x, y, tw < 6 ? "J" : tw < 14 ? "v" : "3");
    if (tw < 3 && i % 4 === 0) spark(x, y, 1, "u");
  }
  ell(55, 14, 4.5, 4.5, "nopq");
  ell(53, 13, 3.8, 3.8, "6");
  const bob = Math.round(1.6 * Math.sin(ph));
  const flap = Math.sin(ph * 2);
  const ty = 26 + bob + Math.round(flap * 5);
  const skin = (x, y) => (x + y) % 2 === 0 && y > 37 + bob ? "u" : y < 24 + bob ? "u" : y < 31 + bob ? "t" : "s";
  obj(() => {
    poly([[37, 26 + bob], [50, 27 + bob + flap * 2], [57, ty - 1], [57, ty + 3], [48, 34 + bob + flap * 2], [37, 38 + bob]], (x, y) => y < ty + 1 ? "t" : "s");
    poly([[54, ty], [58, ty - 8], [63, ty - 9], [60, ty - 2], [59, ty + 1]], "u");
    poly([[54, ty + 1], [59, ty], [63, ty + 5], [62, ty + 8], [57, ty + 5]], "t");
  });
  obj(() => {
    ell(27, 30 + bob, 19, 12, skin);
    ell(30, 29 + bob, 16, 9, (x, y) => y < 25 + bob ? "u" : "t");
    ell(26, 37 + bob, 17, 6, (x, y) => y < 36 + bob ? null : (y - bob) % 2 ? "v" : "u");
    rect(10, 34 + bob, 18, 1, "r");
    ell(17, 30 + bob, 1.8, 1.8, "6");
    px(16, 29 + bob, "J");
    rect(19, 34 + bob, 3, 1, "N");
    for (let k = 0; k < 6; k++) px(20 + k * 4, 22 + bob + Math.round(Math.abs(k - 2) * 0.8), "v");
  });
  obj(() => {
    const f = Math.round(3 * Math.sin(ph * 2 - 1));
    poly([[27, 36 + bob], [34, 35 + bob], [40, 45 + bob + f], [35, 46 + bob + f]], (x, y) => y > 41 + bob ? "s" : "t");
  });
  for (let i = 0; i < 9; i++) {
    const u = (t * 1 + i * 16 / 3) % 24;
    const x = 40 + u * 1.0 + (i % 3) * 2;
    const y = 40 + bob + Math.sin(u * 0.4 + i) * 3 + (i % 3) * 3 - 2;
    if (inPanel(Math.round(x), Math.round(y)) && x < 63) {
      glint(x, y, u < 8 ? "J" : u < 16 ? "@" : "u");
      if (u < 8) { glint(x + 1, y, "@"); glint(x, y + 1, "@"); }
    }
  }
  if (t % 48 < 12) for (let k = 0; k < 3; k++) { glint(24 - k * 2, 15 + bob - (t % 4) - k, "@"); glint(26 + k * 2, 15 + bob - (t % 4) - k, "v"); }
  const houses = [[5, 56, 8], [13, 53, 7], [20, 57, 9], [29, 54, 6], [35, 58, 8], [43, 52, 7], [50, 56, 8], [58, 54, 7]];
  houses.forEach(([x, y, w], i) => {
    rect(x, y, w, 64 - y, (a, b) => inPanel(a, b) ? "6" : null);
    poly([[x, y], [x + w / 2, y - 4], [x + w, y]], "7");
    for (let k = 0; k < 2; k++) {
      const wx = x + 1 + k * 3, wy = y + 2 + ((i + k) % 2) * 2;
      const on = (t + i * 11 + k * 17) % 48 < 40;
      rect(wx, wy, 2, 2, (a, b) => inPanel(a, b) ? (on ? (b === wy ? "p" : "o") : "8") : null);
    }
  });
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sky_whale_night_16bit;
}
]);
