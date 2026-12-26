window.pixelBatch("5141-16bit",[
function(){
const chapel_light_16bit = (() => {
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
    const wall = (x, y) => {
      const off = Math.floor(y / 6) % 2 * 5;
      return y % 6 === 0 || (x + off) % 10 === 0 ? "1" : (x * 3 + y) % 19 < 3 ? "3" : "2";
    };
    ell(34.5, 32, 27, 26, (x, y) => y <= 32 ? wall(x, y) : null);
    rect(8, 32, 54, 32, wall);
  });
  rect(8, 49, 54, 15, (x, y) => {
    if (y === 49) return "4";
    const dx = (x - 35) / (y - 40);
    return Math.abs(((dx * 2.2) % 1 + 1) % 1) < 0.14 || y === 54 || y === 60 ? "2" : "3";
  });
  for (const x of [9, 55]) {
    rect(x, 22, 6, 33, cyl("12344", x, x + 6));
    rect(x - 1, 20, 8, 3, "4"); rect(x - 1, 54, 8, 4, (i, j) => j === 54 ? "4" : "3");
  }
  const cx = 30;
  ell(cx, 19, 11, 11, (x, y) => y <= 19 ? "4" : null);
  rect(cx - 11, 19, 23, 19, "4");
  const glassCol = [["b", "d", "e"], ["n", "o", "p"], ["s", "t", "u"], ["g", "h", "i"], ["R", "S", "T"], ["W", "X", "Z"]];
  const pane = (x, y) => {
    if (x === cx || x === cx - 5 || x === cx + 5 || (y - 19) % 6 === 0) return "K";
    const col = x < cx - 5 ? 0 : x < cx ? 1 : x < cx + 5 ? 2 : 3;
    const row = Math.floor((y - 7) / 6);
    const c = glassCol[(col + row * 2 + 6) % 6];
    const s = Math.sin(x * 0.4 + y * 0.3 - ph * 2);
    return c[s > 0.6 ? 2 : s < -0.6 ? 0 : 1];
  };
  ell(cx, 19, 9, 9, (x, y) => y <= 19 ? pane(x, y) : null);
  rect(cx - 9, 20, 19, 16, pane);
  ell(cx, 16, 4, 4, (x, y, d) => d > 0.65 ? "K" : (x + y) % 2 ? "p" : "q");
  rect(cx - 12, 37, 25, 3, (x, y) => y === 37 ? "5" : "3");
  const bands = ["c", "Y", "p", "i", "u", "t", "T"];
  const shift = Math.round(2 * Math.sin(ph));
  for (let y = 40; y <= 62; y++) {
    const u = (y - 40) / 22;
    const left = cx - 9 + u * 7 + shift * u, width = 19 + u * 8;
    for (let x = Math.round(left); x < left + width; x++) {
      const b = Math.floor((x - left) / width * 7);
      if (x > 62) continue;
      const floor = y >= 52;
      if (floor ? (x + y) % 2 === 0 || Math.sin(y * 0.8 - ph * 3 + b) > 0.5 : (x + 2 * y) % 4 === 0) px(x, y, bands[Math.min(6, b)]);
    }
  }
  for (let i = 0; i < 14; i++) {
    const u = (t + i * 17) % 48;
    const x = 24 + (i * 7) % 24 + Math.round(2 * Math.sin(ph + i));
    const y = 56 - ((i * 5) % 16) - Math.floor(u / 4);
    if (u % 24 < 14) glint(x, y, u % 24 < 6 ? "J" : "q");
    if (u % 24 < 3 && i % 3 === 0) spark(x, y, 1, "p");
  }
  const flick = t % 6 < 3 ? 0 : 1;
  for (const x of [16, 52]) {
    rect(x, 42, 2, 8, "I"); rect(x - 1, 50, 4, 2, "o");
    ell(x + 0.5, 39 - flick, 1.2, 2.2 + flick * 0.4, "XYpq");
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
return chapel_light_16bit;
},
function(){
const switchback_road_16bit = (() => {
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
    poly([[5, 61], [9, 48], [16, 34], [25, 18], [33, 8], [39, 12], [45, 9], [52, 22], [58, 38], [63, 61]], (x, y) => {
      const ridge = 34 + (y - 8) * 0.12 + 3 * Math.sin(y * 0.35);
      const tex = (x * 13 + y * 7) % 31;
      if (y < 15) return x > ridge ? "0" : tex < 6 ? "i" : "j";
      if (x > ridge) return tex < 5 ? "f" : "g";
      return tex < 4 ? "i" : "h";
    });
    rect(5, 61, 59, 2, x => x % 7 < 3 ? "B" : "C");
  });
  const path = [[14, 59], [52, 52], [17, 42], [49, 33], [23, 24], [43, 18], [34, 11]];
  for (let i = 1; i < path.length; i++) seg(path[i - 1][0], path[i - 1][1] + 1, path[i][0], path[i][1] + 1, 2.4 - i * 0.15, "A");
  for (let i = 1; i < path.length; i++) seg(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], 2.6 - i * 0.18, "3");
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    for (let k = 0.08; k < 0.95; k += 0.14) {
      px(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, "5");
    }
  }
  const tree = (x, y, s) => obj(() => {
    rect(x, y + s, 1, 2, "B");
    poly([[x - s, y + s], [x + 0.5, y - s], [x + s + 1, y + s]], a => a <= x ? "h" : "f");
    poly([[x - s + 1, y], [x + 0.5, y - s - 2], [x + s, y]], a => a <= x ? "i" : "g");
  });
  for (const q of [[14, 50, 3], [23, 34, 2], [51, 43, 3], [56, 56, 3], [39, 26, 2], [28, 51, 2], [33, 37, 2], [18, 56, 1], [44, 58, 2], [30, 15, 1], [47, 25, 2]]) tree(q[0], q[1], q[2]);
  obj(() => {
    rect(36, 5, 1, 6, "B");
    poly([[37, 4], [43, 6 + (t % 8 < 4 ? 0 : 1)], [37, 9]], "d");
  });
  const lens = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    lens.push(d); total += d;
  }
  for (let c = 0; c < 3; c++) {
    let d = ((t / 48 + c / 3) % 1) * total;
    let i = 0;
    while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
    const a = path[i], b = path[i + 1], u = Math.min(1, d / lens[i]);
    const x = Math.round(a[0] + (b[0] - a[0]) * u), y = Math.round(a[1] + (b[1] - a[1]) * u);
    const dir = b[0] > a[0] ? 1 : -1;
    obj(() => {
      rect(x - 2, y - 2, 6, 3, c === 0 ? "d" : c === 1 ? "t" : "o");
      rect(x - 1, y - 4, 4, 2, c === 0 ? "e" : c === 1 ? "u" : "p");
      rect(x - 1 + (dir > 0 ? 2 : 0), y - 3, 2, 1, "v");
    });
    px(x - 1, y + 1, "6"); px(x + 2, y + 1, "6");
    const front = dir > 0 ? x + 4 : x - 3, back = dir > 0 ? x - 2 : x + 3;
    glint(front, y - 1, "q"); glint(front + dir, y - 1, "p"); glint(front + dir * 2, y - 2, "p"); glint(front + dir * 2, y, "p");
    glint(back, y - 1, "e");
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
return switchback_road_16bit;
},
function(){
const ice_fishing_hole_16bit = (() => {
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
  obj(() => {
    ell(34, 46, 29, 15, (x, y) => (x + y * 2) % 11 < 3 ? "u" : x > 44 ? "t" : "u");
    rect(5, 39, 59, 7, x => (x * 5) % 13 < 3 ? "v" : x > 44 ? "t" : "u");
    ell(34, 39, 29, 15, (x, y, d) => d > 0.84 ? "v" : (x * 7 + y * 13) % 41 < 2 ? "v" : y > 46 && x > 36 ? "5" : "J");
  });
  for (const [a, b, c, d] of [[10, 36, 15, 38], [15, 38, 17, 42], [48, 48, 55, 45], [39, 27, 44, 30], [12, 46, 18, 48]]) line(a, b, c, d, "v");
  obj(() => ell(31, 41, 17, 9, "45"));
  ell(31, 41.5, 15, 7.5, (x, y) => y < 37 ? "v" : y < 38.5 ? "r" : y < 43 ? "s" : "t");
  const bite = t >= 28 && t < 38;
  const fx = -14 + ((t + 6) % 48) * 1.6;
  const fy = 43 + Math.round(Math.sin(ph * 3));
  const inWater = (x, y) => ((x - 31) / 14) ** 2 + ((y - 41.5) / 6.5) ** 2 < 1;
  const shadow = (x, y) => inWater(x, y) ? "r" : null;
  const sx = 14 + fx;
  ell(sx, fy, 6, 2.5, shadow);
  poly([[sx - 5, fy], [sx - 10, fy - 3 + (t % 4 < 2 ? 0 : 1)], [sx - 10, fy + 3 - (t % 4 < 2 ? 1 : 0)]], shadow);
  if (inWater(Math.round(sx + 3), fy - 1)) px(sx + 3, fy - 1, "u");
  const bobY = bite ? 40 + (t % 4 < 2 ? 2 : 3) : 38 + Math.round(Math.sin(ph * 4));
  for (let k = 0; k < 2; k++) {
    const u = (t + k * 8) % 16;
    const rx = 3 + u * (bite ? 0.65 : 0.4), ry = rx * 0.42;
    for (let a = 0; a < 40; a++) {
      const an = a / 40 * Math.PI * 2;
      const x = Math.round(29 + Math.cos(an) * rx), y = Math.round(41 + Math.sin(an) * ry);
      if (inWater(x, y) && (u < 10 || a % 2)) glint(x, y, u < 8 ? "v" : "u");
    }
  }
  obj(() => {
    ell(12, 30, 4, 2, "234");
    seg(12, 28, 14, 23, 1.2, "C");
    rect(6, 49, 10, 6, (x, y) => y === 49 ? "e" : x > 12 ? "b" : "c");
    rect(5, 48, 12, 2, "4");
    line(6, 47, 8, 44, "2"); line(8, 44, 13, 44, "3"); line(13, 44, 15, 47, "2");
  });
  const bend = bite ? 5 : 0;
  obj(() => {
    seg(57, 42, 50, 27, 1.6, "B");
    seg(50, 27, 41, 17 + bend * 0.4, 1, "D");
    seg(41, 17 + bend * 0.4, 30, 14 + bend, 0.6, "E");
    ell(53, 36, 3, 3, "12345");
    px(53, 36, "d");
    seg(50, 40, 47, 47, 1, "2"); seg(52, 39, 59, 45, 1, "1");
  });
  line(30, 14 + bend, 29, bobY - 4, "8");
  if (!bite) { rect(28, bobY - 4, 3, 3, "d"); px(28, bobY - 4, "e"); rect(28, bobY - 1, 3, 1, "J"); px(29, bobY - 5, "o"); }
  else { rect(28, bobY - 3, 3, 3, "d"); px(28, bobY - 3, "e"); px(29, bobY - 4, "o"); }
  if (bite) {
    const k = (t - 28) % 5;
    glint(25 - k, 38 - k, "J"); glint(33 + k, 38 - k, "J"); glint(26, 34 - k, "u"); glint(33, 34 - k, "u");
    spark(36, 9, t % 4 < 2 ? 3 : 2, "o");
  }
  const flakes = [[10, 2], [20, 20], [52, 7], [60, 31], [44, 40]];
  for (const [x, o] of flakes) {
    const u = (t + o) % 48;
    glint(x + Math.round(2 * Math.sin(u / 6)), 4 + u * 0.5, "v");
  }
  for (const [x, y, o] of [[20, 29, 0], [50, 51, 18], [58, 36, 33]]) if ((t + o) % 48 < 8) spark(x, y, (t + o) % 48 < 4 ? 2 : 1, "u");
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
return ice_fishing_hole_16bit;
},
function(){
const blink_platform_16bit = (() => {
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
  const pads = [[19, 44, 32], [34, 28, 16], [48, 12, 0]];
  pads.forEach(([cx, y, off], i) => {
    const p = (t + off) % 48;
    const x = cx - 12;
    const body = () => {
      poly([[x + 4, y], [x + 24, y], [x + 21, y + 5], [x, y + 5]], (a, b) => b <= y + 1 ? "v" : (a + b) % 8 === 0 ? "v" : "u");
      rect(x, y + 5, 22, 9, (a, b) => b === y + 5 ? "@" : a < x + 2 || a > x + 19 || b > y + 11 ? "!" : b > y + 9 ? "s" : "t");
      poly([[x + 22, y + 5], [x + 25, y], [x + 25, y + 9], [x + 22, y + 14]], "s");
      rect(x + 4, y + 8, 14, 3, (a, b) => a === x + 4 || a === x + 17 || b !== y + 9 ? "!" : "r");
      const run = (t * 2 + i * 7) % 26;
      rect(x + 5 + Math.min(10, run), y + 9, 3, 1, "@");
      px(x + 2, y + 7, "J"); px(x + 3, y + 7, "v"); px(x + 2, y + 8, "v");
    };
    const outline = (step, c) => {
      const pts = [[x + 4, y], [x + 25, y], [x + 25, y + 9], [x + 22, y + 14], [x, y + 14], [x, y + 5], [x + 4, y]];
      let n = 0;
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1], b = pts[k];
        const len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j < len; j++, n++) {
          if ((n + t) % step < 2) glint(a[0] + (b[0] - a[0]) * j / len, a[1] + (b[1] - a[1]) * j / len, c);
        }
      }
    };
    const bits = (spread, keep) => {
      for (let k = 0; k < 54; k++) {
        if (k % 6 >= keep) continue;
        const bx = x + 1 + (k % 9) * 2.7, by = y + 1 + Math.floor(k / 9) * 2.4;
        const h = (k * 37) % 11;
        const gx = bx + (bx - cx) * spread * 0.04 + (h % 3 - 1) * spread * 0.4;
        const gy = by - spread * (h % 4) * 0.35 + (by - y - 7) * spread * 0.05;
        const c = ["@", "u", "t", "v"][k % 4];
        const qx = Math.max(6, Math.min(60, gx)), qy = Math.max(7, Math.min(59, gy));
        glint(qx, qy, c); glint(qx + 1, qy, c);
        if (spread < 4) { glint(qx, qy + 1, "t"); glint(qx + 1, qy + 1, "s"); }
      }
    };
    if (p < 6) {
      outline(3, "@");
      if (p < 4) bits(7 - p, 3 + p);
      else { obj(body); spark(cx, y + 6, 8 - p, "@"); }
    } else if (p < 38) {
      obj(body);
      outline(12, "J");
      if (p > 33 && p % 2) outline(3, "J");
    } else if (p < 46) {
      outline(4, "u");
      bits(p - 37, Math.max(1, 6 - Math.floor((p - 38) / 1.5)));
    } else {
      outline(6, "t");
      if (p % 4 < 2) { glint(cx - 3, y - 2, "u"); glint(cx + 6, y + 8, "s"); }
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
return blink_platform_16bit;
},
function(){
const curta_calculator_16bit = (() => {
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
    rect(17, 27, 34, 29, cyl("66789", 17, 51));
    ell(34, 55, 17, 5, "6789");
  });
  obj(() => rect(17, 46, 34, 8, (x, y) => {
    if (y === 46 || y === 53) return "8";
    return Math.floor((x - 17) / 2) % 2 ? cyl("66789", 17, 51)(x) : "6";
  }));
  rect(17, 33, 34, 10, cyl("12345", 17, 51));
  rect(17, 33, 34, 1, "4"); rect(17, 42, 34, 1, "1");
  const step = Math.floor(t / 4);
  for (let i = 0; i < 5; i++) {
    const x = 19 + i * 6 + (i > 2 ? 0 : 0);
    rect(x, 35, 5, 6, "K");
    rect(x + 1, 36, 3, 4, "I");
    const v = i === 4 ? step % 4 : i === 3 ? Math.floor(step / 3) % 4 : (i + Math.floor(step / 4)) % 4;
    const off = i === 4 && t % 4 === 0 ? 1 : 0;
    for (let k = 0; k <= v; k++) rect(x + 1 + (k % 2), 36 + off + k, 2 - (k % 2 ? 0 : 0), 1, "1");
    px(x + 3, 39, "G");
  }
  for (const x of [20, 24]) rect(x, 27, 2, 5, "3");
  obj(() => {
    ell(34, 26, 18, 6, "12344");
    ell(34, 25, 14, 4, "6789");
  });
  for (let k = 0; k < 14; k++) {
    const a = k / 14 * Math.PI * 2 + ph / 2;
    px(34 + Math.cos(a) * 15.5, 26 + Math.sin(a) * 4.8, k % 2 ? "J" : "1");
  }
  obj(() => {
    rect(30, 16, 9, 9, cyl("12345", 30, 39));
    ell(34, 16, 4.5, 2, "3455");
  });
  const a = ph * 2;
  const kx = 34 + Math.cos(a) * 14, ky = 15 + Math.sin(a) * 3;
  const crank = () => {
    obj(() => seg(34, 15, kx, ky, 1.8, (x, y) => y < 15 + (x - 34) * (ky - 15) / (kx - 34 || 1) ? "5" : "3"));
    obj(() => {
      rect(kx - 2, ky - 7, 5, 7, cyl("abcde", kx - 2, kx + 3));
      ell(kx, ky - 7, 3, 2, "cdee");
      rect(kx - 1, ky - 1, 3, 3, "4");
    });
  };
  crank();
  obj(() => ell(34, 14, 2.5, 1.8, "3455"));
  rect(19, 29, 1, 2, "J"); line(22, 44, 22, 46, "8"); line(23, 54, 23, 56, "9");
  if (t % 4 === 0) { line(54, 34, 57, 33, "o"); line(54, 38, 58, 38, "o"); line(54, 42, 57, 43, "o"); }
  if (t % 24 < 6) spark(24, 24, t % 24 < 3 ? 2 : 1, "v");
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
return curta_calculator_16bit;
},
function(){
const fish_finder_16bit = (() => {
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
  function spark(x, y, r, c) {
    glint(x, y, "J");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t) {
  obj(() => {
    rect(25, 52, 18, 6, cyl("12345", 25, 43));
    rect(17, 58, 34, 4, (x, y) => y === 58 ? "4" : x > 40 ? "1" : "2");
  });
  obj(() => {
    rect(8, 9, 52, 44, (x, y) => {
      const corner = (x < 10 || x > 57) && (y < 11 || y > 50);
      if (corner && (x === 8 || x === 59 || y === 9 || y === 52)) return null;
      return y < 11 ? "5" : x < 10 ? "4" : x > 56 || y > 49 ? "2" : "3";
    });
    rect(5, 24, 3, 14, x => x === 5 ? "4" : "2"); rect(60, 24, 3, 14, x => x === 60 ? "3" : "1");
  });
  rect(11, 12, 38, 36, "6");
  rect(12, 13, 36, 34, (x, y) => y < 17 ? "u" : y < 19 ? ((x + y) % 2 ? "u" : "t") : y < 30 ? "t" : y < 32 ? ((x + y) % 2 ? "t" : "s") : y < 40 ? "s" : "r");
  const bottom = x => 41 + Math.round(2 * Math.sin(x * 0.3) + Math.sin(x * 0.8));
  for (let x = 12; x < 48; x++) {
    for (let y = bottom(x); y < 47; y++) px(x, y, y === bottom(x) ? "Z" : y < bottom(x) + 3 ? "C" : "B");
  }
  rect(26, 13, 8, 2, "J"); rect(27, 15, 6, 1, "4");
  const sweep = (t % 16) * 2.2;
  for (let y = 17; y < 41; y++) {
    const half = (y - 15) * 0.55;
    for (let x = 12; x < 48; x++) {
      const dx = x - 30;
      if (Math.abs(dx) > half) continue;
      const d = Math.hypot(dx, y - 15);
      const w = Math.abs(d - sweep);
      const w2 = Math.abs(d - (sweep + 17) % 35.2);
      if (w < 0.8 || w2 < 0.8) px(x, y, "@");
      else if (w < 2 && (x + y) % 2) px(x, y, "!");
      else if (Math.abs(Math.abs(dx) - half) < 0.8 && y % 2) px(x, y, "!");
    }
  }
  const fish = (x, y, dir, big) => {
    const hit = Math.abs(x - 30) < (y - 15) * 0.55;
    const c = hit && t % 4 < 2 ? "q" : "p";
    const put = (dx, dy, col) => {
      const a = Math.round(x + dx * dir), b = y + dy;
      if (a >= 12 && a < 48) px(a, b, col);
    };
    for (let dx = -3 - big; dx <= 3 + big; dx++) {
      const h = Math.round((1.4 + big * 0.8) * Math.sqrt(Math.max(0, 1 - (dx / (3.5 + big)) ** 2)));
      for (let dy = -h; dy <= h; dy++) put(dx, dy, dy > 0 ? "o" : c);
    }
    for (let k = 0; k < 3; k++) for (let dy = -k; dy <= k; dy++) put(-4 - big - k, dy, "o");
    put(2 + big, -1, "6");
  };
  fish(6 + ((t + 10) % 48), 26, 1, 1);
  fish(54 - ((t + 30) % 48), 35, -1, 0);
  fish(6 + ((t + 34) % 48), 37, 1, 0);
  rect(51, 13, 6, 5, "1"); rect(52, 14, 4, 3, t % 16 < 8 ? "i" : "g");
  for (let i = 0; i < 3; i++) {
    ell(54, 24 + i * 8, 2.8, 2.8, i === 0 ? "abcde" : "12345");
  }
  line(12, 50, 22, 50, "1"); line(12, 51, 22, 51, "5");
  for (let k = 0; k < 4; k++) rect(30 + k * 4, 50, 2, 2, "1");
  line(13, 14, 13, 22, "v"); px(14, 14, "v");
  if (t % 24 < 4) spark(10, 11, 1, "v");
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
return fish_finder_16bit;
},
function(){
const smart_glasses_16bit = (() => {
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
  const bob = Math.round(Math.sin(ph));
  const top = 24 + bob;
  obj(() => {
    seg(8, top + 3, 16, top - 12, 1.6, "7");
    seg(16, top - 12, 21, top - 13, 1.6, "8");
    seg(60, top + 3, 52, top - 12, 1.6, "7");
    seg(52, top - 12, 47, top - 13, 1.6, "8");
  });
  const lens = (x0) => {
    const x1 = x0 + 24;
    obj(() => {
      poly([[x0 + 2, top], [x1 - 2, top], [x1 + 1, top + 4], [x1 - 2, top + 17], [x1 - 7, top + 21], [x0 + 7, top + 21], [x0 + 2, top + 17], [x0 - 1, top + 4]], "7");
      rect(x0 + 2, top, 21, 1, "9");
    });
    poly([[x0 + 3, top + 3], [x1 - 3, top + 3], [x1 - 2, top + 5], [x1 - 4, top + 16], [x1 - 8, top + 19], [x0 + 8, top + 19], [x0 + 4, top + 16], [x0 + 2, top + 5]], (x, y) => {
      const d = (x - x0) + (y - top);
      return d > 15 && d < 19 ? "u" : d > 21 && d < 23 ? "u" : y > top + 15 ? "s" : "t";
    });
  };
  lens(7); lens(37);
  obj(() => {
    rect(30, top + 3, 8, 2, "7");
    rect(5, top + 2, 4, 4, "8"); rect(60, top + 2, 4, 4, "8");
    rect(31, top + 2, 6, 1, "9");
  });
  px(6, top + 3, t % 16 < 8 ? "i" : "g"); px(62, top + 3, "u");
  const inLens = (x, y, x0) => x >= x0 + 4 && x <= x0 + 20 && y >= top + 4 && y <= top + 18;
  const u = t % 48;
  const ringR = u < 6 ? u : u < 40 ? 6 : Math.max(0, 6 - (u - 39));
  if (ringR > 0) {
    for (let a = 0; a < 44; a++) {
      const an = a / 44 * Math.PI * 2;
      const gap = ((a + t) % 22) < 5;
      const x = Math.round(19 + Math.cos(an) * ringR), y = Math.round(top + 11 + Math.sin(an) * ringR);
      if (!gap && inLens(x, y, 7)) glint(x, y, "@");
      const x2 = Math.round(19 + Math.cos(-an) * (ringR - 3)), y2 = Math.round(top + 11 + Math.sin(-an) * (ringR - 3));
      if (ringR > 3 && ((a + t * 2) % 11) < 6) glint(x2, y2, "v");
    }
    if (ringR > 2) { glint(19, top + 11, "J"); glint(18, top + 11, "@"); glint(20, top + 11, "@"); glint(19, top + 10, "@"); glint(19, top + 12, "@"); }
  }
  const v = (t + 36) % 48;
  if (v < 40) {
    const slide = v % 8;
    for (let k = 0; k < 2; k++) {
      const x = 42 + slide * 0.5 + k * 5;
      for (let i = 0; i < 4; i++) {
        for (const w of [0, 1]) {
          const a = Math.round(x + i + w), b = top + 8 + i, c = top + 14 - i;
          if (inLens(a, b, 37)) glint(a, b, w ? "@" : "J");
          if (inLens(a, c, 37)) glint(a, c, w ? "@" : "J");
        }
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const h = 2 + Math.round(2 + 2 * Math.sin(ph * 3 + i * 1.7));
    for (let k = 0; k < h; k++) { glint(20 + i * 7 + 4, 56 - k, "!"); glint(21 + i * 7 + 4, 56 - k, k === h - 1 ? "@" : "0"); }
  }
  for (let x = 20; x <= 50; x++) glint(x, 58, x % 2 ? "0" : "!");
  if (u >= 8 && u < 40) {
    const s = u % 8 < 4 ? 0 : 1;
    for (let k = 0; k < 4; k++) { glint(34 - k, 9 + k + s, "@"); glint(34 + k, 9 + k + s, "@"); glint(34 - k, 10 + k + s, "!"); glint(34 + k, 10 + k + s, "!"); }
  }
  if (t % 24 < 6) spark(11, top + 6, t % 24 < 3 ? 2 : 1, "v");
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
return smart_glasses_16bit;
},
function(){
const sand_mandala_16bit = (() => {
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

  function scene(frame) {
  const t = (frame + 28) % 48;
  const reveal = t < 28 ? 2 + t * 1.05 : 40;
  const wave = t >= 24 ? (t - 24) * 1.5 : -9;
  const bright = { b: "d", c: "e", d: "e", n: "o", o: "p", p: "q", s: "t", t: "u", u: "v", g: "h", h: "i", i: "j", W: "Y", X: "Z", J: "J", H: "I", M: "N", r: "s", a: "c", q: "J", v: "J", I: "J", j: "q", e: "O", Y: "Z" };
  obj(() => ell(34, 34, 29, 29, "CDE"));
  ell(34, 34, 27.5, 27.5, (x, y) => {
    const dx = x - 34, dy = y - 34;
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const k = Math.abs((((a / (Math.PI / 4)) % 1) + 1) % 1 - 0.5) * 2;
    let c;
    if (r < 2.5) c = "o";
    else if (r < 4) c = "c";
    else if (r < 6 + 4 * k) c = k > 0.5 ? "p" : "o";
    else if (r < 7.2 + 4 * k) c = "J";
    else if (r < 13) c = k < 0.3 ? "d" : "s";
    else if (r < 14.2) c = "o";
    else if (r < 15.4) c = "a";
    else if (r < 15.5 + 7 * (1 - k * k)) c = r < 15.5 + 3.5 * (1 - k) ? "i" : r < 16.8 + 7 * (1 - k * k) - 2.4 ? "h" : "J";
    else if (r < 22.5) c = k > 0.6 && Math.hypot(r - 20, (1 - k) * 12) < 2.2 ? "p" : "t";
    else if (r < 23.6) c = "J";
    else if (r < 26) c = Math.floor(a / (Math.PI / 16) + 32) % 2 ? "d" : "o";
    else c = Math.floor(a / (Math.PI / 24) + 48) % 2 ? "s" : "h";
    if (r > reveal) return (x * 7 + y * 13) % 11 < 2 ? "F" : (x * 5 + y * 3) % 7 === 0 ? "H" : "G";
    if (Math.abs(r - reveal) < 1.6 && t < 28) return "q";
    if (Math.abs(r - wave) < 2.4) c = bright[c] || c;
    if ((x * 11 + y * 7) % 13 === 0) c = bright[c] || c;
    return c;
  });
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + Math.PI / 8;
    const u = (t + i * 6) % 24;
    const r = Math.min(reveal, 27);
    if (t < 28) glint(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, "J");
    else if (u < 6) spark(Math.round(34 + Math.cos(a) * 19), Math.round(34 + Math.sin(a) * 19), u < 3 ? 2 : 1, "q");
  }
  if (t % 16 < 8) spark(34, 34, t % 16 < 4 ? 3 : 2, "p");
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
return sand_mandala_16bit;
},
function(){
const flower_chozu_16bit = (() => {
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
    ell(34, 46, 28, 16, (x, y) => (x * 7 + y * 5) % 23 < 3 ? "2" : x > 46 ? "2" : x < 16 ? "4" : "3");
    rect(6, 36, 57, 11, (x, y) => (x * 7 + y * 5) % 23 < 3 ? "2" : x > 46 ? "2" : x < 16 ? "4" : "3");
  });
  for (const [x, y, rx] of [[13, 52, 5], [19, 56, 4], [52, 50, 4], [9, 46, 3]]) ell(x, y, rx, 2.2, "ghi");
  obj(() => ell(34, 34, 28.5, 18, "34455"));
  obj(() => ell(34, 34.5, 24, 14.5, (x, y) => y < 24 ? "r" : y < 28 ? "s" : "t"));
  const water = (x, y) => ((x - 34) / 23) ** 2 + ((y - 34.5) / 14) ** 2 < 1;
  for (let k = 0; k < 3; k++) {
    const r = 4 + ((t + k * 8) % 24) * 0.85;
    for (let a = 0; a < 90; a++) {
      const an = a / 90 * Math.PI * 2;
      const x = Math.round(34 + Math.cos(an) * r), y = Math.round(34.5 + Math.sin(an) * r * 0.6);
      if (water(x, y)) px(x, y, r < 15 ? "v" : "u");
    }
  }
  const hydrangea = (cx, cy, ramp) => obj(() => {
    ell(cx - 6, cy + 2, 4, 2.5, "ghij");
    ell(cx, cy, 7.5, 6, ramp[0]);
    for (const [dx, dy] of [[-4, -2], [1, -4], [4, -1], [-2, 1], [2, 2], [-5, 2], [5, 3], [0, -1]]) {
      const c = dy < -1 ? ramp[2] : ramp[1];
      px(cx + dx, cy + dy, "J"); px(cx + dx - 1, cy + dy, c); px(cx + dx + 1, cy + dy, c);
      px(cx + dx, cy + dy - 1, c); px(cx + dx, cy + dy + 1, c);
    }
  });
  const mum = (cx, cy, ramp) => obj(() => {
    ell(cx + 6, cy + 2, 3.5, 2.2, "ghij");
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2;
      seg(cx, cy, cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 4.8, 1.2, Math.sin(a) < 0.2 ? ramp[1] : ramp[0]);
    }
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2 + 0.3;
      seg(cx, cy - 1, cx + Math.cos(a) * 3.8, cy - 1 + Math.sin(a) * 2.8, 0.8, ramp[2]);
    }
    ell(cx, cy - 1, 1.8, 1.4, "nopq");
  });
  const kinds = [
    (x, y) => hydrangea(x, y, ["s", "t", "u"]),
    (x, y) => mum(x, y, ["n", "o", "p"]),
    (x, y) => hydrangea(x, y, ["R", "S", "T"]),
    (x, y) => mum(x, y, ["b", "d", "e"]),
    (x, y) => hydrangea(x, y, ["M", "N", "O"]),
    (x, y) => mum(x, y, ["G", "I", "J"])
  ];
  const list = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + Math.sin(ph) * 0.3;
    list.push([Math.round(34 + Math.cos(a) * 17), Math.round(31.5 + Math.sin(a) * 10), i]);
  }
  list.push([34, 32 + Math.round(Math.sin(ph * 2)), 5]);
  list.sort((a, b) => a[1] - b[1]);
  for (const [x, y, i] of list) {
    const d = Math.round(Math.sin(ph * 2 + i * 1.8));
    kinds[x === 34 && Math.abs(y - 32) < 2 ? 1 : i](x, y + d);
  }
  const u = t % 24;
  if (u < 10) {
    const y = 6 + u * u * 0.22;
    glint(51, y, "u"); glint(51, y - 1, "v"); glint(50, y, "v"); glint(52, y, "t"); glint(51, y + 1, "t");
  } else if (u < 15) {
    const k = u - 9;
    glint(51 - k, 27 - k, "v"); glint(51 + k, 27 - k, "v"); glint(51, 26 - k, "J");
  }
  for (const [x, y, o] of [[19, 22, 0], [47, 40, 8], [27, 44, 16], [41, 21, 4]]) if ((t + o) % 24 < 6) spark(x, y, (t + o) % 24 < 3 ? 2 : 1, "v");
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
return flower_chozu_16bit;
},
function(){
const calavera_16bit = (() => {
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
    ell(34, 31, 23, 21, "GHIIJJ");
    poly([[20, 40], [48, 40], [46, 56], [41, 61], [27, 61], [22, 56]], (x, y) => x > 41 ? "H" : x < 26 ? "J" : "I");
  });
  line(16, 41, 20, 46, "G"); line(20, 46, 22, 46, "G"); line(52, 41, 48, 46, "G"); line(48, 46, 46, 46, "F");
  for (const ex of [23, 45]) {
    ell(ex, 34, 9, 8.5, ex < 34 ? "t" : "t");
    ell(ex, 34, 8, 7.5, "7");
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2;
      px(ex + Math.cos(a) * 9.6, 34 + Math.sin(a) * 9.1, k % 2 ? "M" : "N");
    }
    const spin = (ex < 34 ? 1 : -1) * t / 48 * Math.PI * 4 / 5;
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 + spin * 1 - Math.PI / 2;
      ell(ex + Math.cos(a) * 3.8, 34 + Math.sin(a) * 3.6, 2.4, 2.4, ex < 34 ? "bcde" : "RSTU");
    }
    ell(ex, 34, 2.4, 2.4, "nopq");
    px(ex, 34, "J");
  }
  poly([[34, 39], [38, 46], [35, 47], [34, 45], [33, 47], [30, 46]], "7");
  for (let x = 25; x <= 43; x++) px(x, 52 + Math.round(1.5 * (1 - ((x - 34) / 9) ** 2)), "8");
  for (let x = 27; x <= 41; x += 3.5) line(x, 50, x, 56, "8");
  ell(34, 58.5, 3, 1.5, "!"); px(34, 58, "@");
  for (const [dx, dir] of [[18, -1], [50, 1]]) {
    px(dx, 46, "h"); px(dx + dir, 45, "i"); px(dx, 48, "M"); px(dx - 1, 49, "N"); px(dx + 1, 49, "N"); px(dx, 50, "N"); px(dx, 49, "p");
    px(dx - dir * 3, 51, "t"); px(dx - dir * 4, 52, "t"); px(dx - dir * 2, 52, "u");
  }
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * Math.PI * 2 - Math.PI / 2;
    ell(34 + Math.cos(a) * 3, 22 + Math.sin(a) * 3, 1.8, 1.8, "!");
  }
  ell(34, 22, 1.6, 1.6, "o");
  line(24, 22, 28, 20, "M"); line(44, 22, 40, 20, "M"); px(23, 23, "N"); px(45, 23, "N");
  px(27, 23, "h"); px(41, 23, "h"); px(34, 28, "M"); px(33, 27, "N"); px(35, 27, "N");
  const marigold = (cx, cy, r, pink) => obj(() => {
    const p = pink ? ["M", "N", "O", "P"] : ["W", "X", "Y", "Z"];
    ell(cx, cy, r, r * 0.85, p[0]);
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * Math.PI * 2;
      ell(cx + Math.cos(a) * (r - 1.6), cy + Math.sin(a) * (r * 0.85 - 1.6), 1.7, 1.6, Math.sin(a) < 0.2 ? p[2] : p[1]);
    }
    ell(cx, cy - 0.5, r - 2.4, r - 2.8, p[1]);
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 + 0.5;
      px(cx + Math.cos(a) * 1.8, cy - 0.5 + Math.sin(a) * 1.4, p[3]);
    }
    px(cx, cy - 1, "p");
  });
  obj(() => { ell(9, 24, 4, 2.5, "ghij"); ell(59, 24, 4, 2.5, "ghij"); ell(19, 11, 3, 2.5, "ghij"); ell(49, 11, 3, 2.5, "ghij"); });
  marigold(12, 20, 6, false);
  marigold(56, 20, 6, false);
  marigold(17, 14, 6, true);
  marigold(51, 14, 6, true);
  marigold(25, 11, 7, false);
  marigold(43, 11, 7, false);
  marigold(34, 10, 7.5, false);
  for (let i = 0; i < 6; i++) {
    const u = (t + i * 8) % 48;
    const x = [8, 59, 11, 57, 7, 60][i] + Math.round(2 * Math.sin(u / 5 + i));
    const y = 18 + u * 0.86;
    const flip = Math.floor(u / 4) % 2;
    const c = i % 3 === 2 ? "N" : "Y";
    glint(x, y, c); glint(x + 1, y + (flip ? 1 : 0), c); glint(x + (flip ? 0 : 1), y + 1, i % 3 === 2 ? "M" : "W");
  }
  if (t % 24 < 6) spark(19, 26, t % 24 < 3 ? 2 : 1, "v");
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
return calavera_16bit;
}
]);
