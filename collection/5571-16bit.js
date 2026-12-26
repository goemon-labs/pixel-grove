window.pixelBatch("5571-16bit",[
function(){
const speed_skate_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#8c1c14", b: "#cc3018", c: "#f8581c", d: "#ff8a30", e: "#ffc058",
    p: "#101c4c", q: "#1e3484", r: "#3458c0", s: "#6c94e8", f: "#ffd2a8", F: "#e8a47c",
    W: "#ffffff", m: "#70789c", n: "#aab4d0", o: "#e4ecfa", x: "#7cb8e8", y: "#c0e4fa",
    Y: "#ffd834"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 湯気や煙のかたまり（細い縁取りつき）
  function puff(cx, cy, r, fill, edge) {
    cx = Math.round(cx); cy = Math.round(cy);
    const R = Math.ceil(r);
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r + 0.3) glint(cx + x, cy + y, d > r - 0.9 ? edge : fill);
      }
    }
  }

  function scene(fr) {
    const ph = fr * Math.PI * 2 / 24 + Math.PI / 2;
    const s = Math.sin(ph);
    const bob = Math.round(Math.abs(Math.cos(ph)) * 1.6);
    const hip = [28, 33 + bob], sho = [45, 27 + bob];
    // 氷
    grp(() => {
      ell(34, 61, 31, 4, "xyyo");
    });
    for (let k = 0; k < 5; k++) {
      const x = 62 - ((fr * 3 + k * 13) % 56);
      rect(x, 60 + (k % 3), 5, 1, "W");
    }
    const leg = (e, near) => {
      // e: 0=体の下で支える 1=後ろへ蹴り切る
      const foot = [38 - e * 29, 54 - e * 6];
      const knee = [42 - e * 20, 45 + bob - e * 1];
      const cols = near ? ["r", "q"] : ["q", "p"];
      grp(() => {
        seg(hip[0], hip[1] + 1, knee[0], knee[1], 6, 3.8, (x, y) => y < 38 + bob ? (near ? "c" : "b") : cols[0]);
        seg(knee[0], knee[1], foot[0], foot[1], 3.4, 2.2, cols[0]);
        seg(knee[0] - 1, knee[1] + 1, foot[0] - 1, foot[1], 0.5, 0.5, near ? "s" : "r");
      });
      grp(() => {
        seg(foot[0] - 1, foot[1], foot[0] + 4, foot[1] + 1, 2.8, 2, near ? "c" : "a");
      });
      grp(() => {
        rect(Math.round(foot[0]) - 5, Math.round(foot[1]) + 4, 14, 2, (x, y) => y < foot[1] + 5 ? "o" : "n");
        rect(Math.round(foot[0]) - 1, Math.round(foot[1]) + 2, 2, 2, "m");
        rect(Math.round(foot[0]) + 4, Math.round(foot[1]) + 2, 2, 2, "m");
      });
    };
    const arm = (swing, near) => {
      const elbow = [sho[0] - 8 + swing * 9, sho[1] + 7 - Math.abs(swing) * 5];
      const hand = [elbow[0] - 6 + swing * 12, elbow[1] + 4 - swing * swing * 7 - (swing < 0 ? 5 * -swing : 0)];
      grp(() => {
        seg(sho[0] - 1, sho[1] + 1, elbow[0], elbow[1], 3.8, 2.6, near ? "c" : "a");
        seg(elbow[0], elbow[1], hand[0], hand[1], 2.6, 1.9, near ? "d" : "b");
      });
      grp(() => ell(hand[0], hand[1], 2.6, 2.6, near ? "pqrs" : "ppqq"));
    };
    const a = 0.5 + 0.5 * s;
    arm(-s, false);
    leg(1 - a, false);
    // 胴体
    grp(() => {
      seg(hip[0], hip[1], sho[0], sho[1], 8, 7.5, (x, y) => {
        const v = (y - hip[1]) + (x - hip[0]) * 0.35;
        return v < -4 ? "e" : v < 0 ? "d" : v < 4 ? "c" : "b";
      });
      seg(hip[0] + 2, hip[1] + 4, sho[0] - 1, sho[1] + 4, 1.6, 1.6, "q");
      seg(hip[0] + 1, hip[1] - 1, sho[0] - 3, sho[1] - 2, 0.6, 0.6, "W");
      ell(hip[0], hip[1] + 1, 7, 6.5, "pqrr");
    });
    leg(a, true);
    // 頭
    const hx = 52, hy = 20 + bob;
    grp(() => {
      ell(hx, hy, 9, 8.5, "abcde");
      seg(hx - 8, hy - 2, hx + 2, hy - 8, 0.8, 0.8, "W");
    });
    grp(() => {
      ell(hx + 3.5, hy + 2.5, 5.5, 4.8, "Ffff");
      rect(hx + 1, hy - 1, 9, 3, (x, y) => y < hy ? "s" : "q");
      dot(hx + 7, hy - 1, "W");
      dot(hx + 7, hy + 5, "a");
    });
    arm(s, true);
    // 蹴り上げる氷の粉
    for (let k = 0; k < 16; k++) {
      const p = ((fr + k * 3) % 12) / 12;
      const x = 24 - p * 20 + (k % 4) * 2, y = 58 - Math.sin(p * Math.PI) * (4 + (k % 5) * 3);
      if (k % 3 === 0) puff(x, y, 1.2, "W", "x");
      else glint(x, y, k % 2 ? "x" : "m");
    }
    for (let k = 0; k < 3; k++) {
      const x = 16 - ((fr * 2 + k * 4) % 12);
      for (let i = 0; i < 7; i++) glint(x + i, 16 + k * 7, i < 3 ? "y" : "x");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return speed_skate_16bit;
},
function(){
const bobotie_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#4a1c14", b: "#7c3418", c: "#a85424", d: "#d07c30", o: "#d8860c",
    p: "#f4ac18", q: "#ffcc30", r: "#ffe46c", s: "#fff4b0", g: "#245c2c", h: "#3c8438",
    i: "#72b04c", u: "#17567c", v: "#2484a8", w: "#50b4cc", m: "#c8d4e4", n: "#eef4fa",
    W: "#ffffff", y: "#8c92ac"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    // 皿
    grp(() => {
      ell(34, 47, 31, 16, "uvvw");
    });
    grp(() => {
      ell(34, 43, 30, 14, "vvwwn");
      ell(34, 43, 25, 11, "u");
    });
    // ひき肉の層
    grp(() => {
      ell(34, 43, 23, 11, "abbc");
      for (let i = 0; i < 46; i++) {
        const x = 13 + (i * 17) % 43, y = 42 + (i * 7) % 11;
        const nx = (x - 34) / 22, ny = (y - 43) / 10;
        if (nx * nx + ny * ny < 1) {
          dot(x, y, i % 3 ? "c" : "d");
          dot(x + 1, y, i % 4 ? "b" : "a");
        }
      }
    });
    // 黄色い卵の層
    grp(() => {
      ell(34, 39, 22.5, 10.5, "o");
      ell(34, 37.5, 22, 10, "opqqr");
      for (const [x, y, rx] of [[22, 36, 4], [44, 40, 5], [38, 32, 3], [27, 43, 3], [50, 35, 2.5]]) {
        ell(x, y, rx, rx * 0.55, "p");
        ell(x, y, rx * 0.55, rx * 0.3, "d");
      }
    });
    // ぷくっと膨らむ泡
    [[30, 34, 0], [47, 36, 16], [20, 41, 32], [35, 43, 8]].forEach(([x, y, k]) => {
      const p = ((f + k) % 24) / 24;
      if (p < 0.75) {
        const r = 1.2 + p * 3;
        grp(() => {
          ell(x, y - p * 1.5, r, r * 0.75, "pqrs");
          dot(Math.round(x - r * 0.35), Math.round(y - p * 1.5 - r * 0.3), "W");
        }, "o");
      } else {
        for (const d of [-1, 1]) glint(x + d * 4, y - 3, "s");
      }
    });
    // 月桂葉
    const leaf = (x, y, a, len) => {
      grp(() => {
        xf(a, x, y);
        poly([[x - len, y], [x - len * 0.4, y - 4], [x + len * 0.3, y - 3.5], [x + len, y], [x + len * 0.3, y + 3.5], [x - len * 0.4, y + 4]], (px, py) => py < y ? "i" : "h");
        seg(x - len - 2, y, x + len * 0.7, y, 0.4, 0.4, "g");
        for (const d of [-3, 1]) {
          seg(x + d, y, x + d + 3, y - 2, 0.3, 0.3, "g");
          seg(x + d, y, x + d + 3, y + 2, 0.3, 0.3, "g");
        }
        xf();
      });
    };
    leaf(30, 37, -0.5, 9);
    leaf(41, 37, 0.45, 8);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const x0 = 19 + k * 15, top = k === 1 ? 6 : 11;
      for (let y = top; y <= 26; y++) {
        if ((y + f + k * 5) % 16 > 11) continue;
        const x = x0 + Math.sin(y * 0.45 + ph * 4 + k * 2) * 2.4;
        glint(x - 1, y, "y");
        glint(x, y, "n");
        glint(x + 1, y, "n");
        glint(x + 2, y, "y");
      }
    }
    if (f % 24 < 8) sparkle(10, 40, 2, "n", "W");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bobotie_16bit;
},
function(){
const egg_cooker_16bit = (() => {
  const S = 68, P = 1, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#14606c", b: "#1f8c94", c: "#38b8b8", d: "#72dcd4", e: "#c0f8ec",
    u: "#5c90bc", v: "#9cc8e8", w: "#d4ecfa", x: "#eef9ff", W: "#ffffff", s: "#b89470",
    t: "#dcbc94", y: "#f6e0bc", z: "#fff2dc", m: "#565a76", n: "#9ca2bc", o: "#dce2f0",
    R: "#ff3c30", Q: "#ffa040", Y: "#ffe050", r: "#7c2430"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 縦向き円柱の陰影（左上から光）
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, lx => {
      const u = (lx - x + 0.5) / w, v = 1 - Math.abs(u - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 湯気や煙のかたまり（細い縁取りつき）
  function puff(cx, cy, r, fill, edge) {
    cx = Math.round(cx); cy = Math.round(cy);
    const R = Math.ceil(r);
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r + 0.3) glint(cx + x, cy + y, d > r - 0.9 ? edge : fill);
      }
    }
  }

  function scene(f) {
    const on = f % 24 < 14;
    // 透明な丸ふた
    grp(() => {
      shape(9, 11, 59, 44, (x, y) => {
        const nx = (x - 34) / 24.5, ny = (y - 41) / 28;
        if (y > 42 || nx * nx + ny * ny > 1) return null;
        return nx * nx + ny * ny > 0.82 ? "w" : "x";
      });
    });
    const egg = (x, y) => {
      const j = Math.floor((f + x) / 3) % 8 === 0 ? -1 : 0;
      grp(() => {
        ell(x, y + j, 5.6, 7, "styzz");
        dot(x - 2, y - 3 + j, "W");
      });
    };
    egg(24, 29);
    egg(34, 26);
    egg(44, 29);
    grp(() => ell(34, 41, 23, 5, "mnno"));
    egg(17, 34);
    egg(28, 36);
    egg(40, 36);
    egg(51, 34);
    // 卵の受け縁
    grp(() => {
      shape(10, 39, 58, 46, (x, y) => {
        const k = (x - 34) / 24;
        if (Math.abs(k) > 1) return null;
        const top = 39 + 3 * Math.sqrt(1 - k * k);
        return y >= top && y < top + 3 ? (y < top + 1 ? "o" : "n") : null;
      });
    });
    // ふたの反射
    for (let a = 3.35; a < 4.35; a += 0.03) glint(34 + Math.cos(a) * 21.5, 41 + Math.sin(a) * 25, "W");
    for (let a = 3.5; a < 4.0; a += 0.03) glint(34 + Math.cos(a) * 18.5, 41 + Math.sin(a) * 22, "v");
    for (let a = 5.5; a < 6.0; a += 0.03) glint(34 + Math.cos(a) * 21.5, 41 + Math.sin(a) * 25, "v");
    // 本体
    grp(() => {
      shape(9, 43, 59, 63, (x, y) => {
        const k = (x - 34) / 25;
        if (Math.abs(k) > 1) return null;
        const curve = Math.sqrt(1 - k * k);
        const top = 42 + 4 * curve, bot = 58 + 4 * curve;
        if (y < top || y > bot) return null;
        if (y < top + 2) return "e";
        return k < -0.75 ? "c" : k < -0.45 ? "e" : k < 0.2 ? "d" : k < 0.65 ? "c" : k < 0.88 ? "b" : "a";
      });
    });
    grp(() => {
      rect(24, 51, 21, 9, "o");
      rect(25, 52, 19, 7, "m");
    });
    grp(() => {
      ell(30, 55.5, 3, 3, on ? "rRRQY" : "rrrR");
      dot(29, 54, on ? "W" : "R");
    });
    for (let k = 0; k < 3; k++) rect(36, 53 + k * 2, 7, 1, "n");
    if (on) {
      for (const [dx, dy] of [[-5, 0], [0, -5], [0, 5], [5, -4]]) glint(30 + dx, 55 + dy, "Y");
    }
    // 蒸気の穴
    grp(() => {
      cyl(29, 9, 11, 6, "abcde");
      rect(32, 10, 5, 2, "a");
    });
    for (let k = 0; k < 6; k++) {
      const p = ((f + k * 8) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      puff(34 + side * p * 18 + Math.sin(p * 8 + k) * 2, 8 - Math.sin(p * Math.PI) * 3 + p * 5, 1.2 + p * 2.6, "w", "v");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return egg_cooker_16bit;
},
function(){
const ink_cartridge_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#0c1864", b: "#1a2ea8", c: "#2a54e0", d: "#5c8cfa", e: "#a4c4ff",
    u: "#6c8cb4", v: "#a8c4e0", w: "#d8e8f8", x: "#f0f8ff", W: "#ffffff", m: "#565a76",
    n: "#9ca2bc", o: "#e0e6f4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 縦向き円柱の陰影（左上から光）
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, lx => {
      const u = (lx - x + 0.5) / w, v = 1 - Math.abs(u - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const tube = (x, y, h, level, neckDown, bubbles) => {
      grp(() => {
        // 透明な胴と丸い端
        ell(x, y + 3, 7, 4, "vwxx");
        ell(x, y + h - 3, 7, 4, "uvww");
        rect(x - 7, y + 3, 15, h - 6, (px) => px < x - 5 ? "v" : px > x + 5 ? "u" : "w");
        // 青いインク
        const top = y + level;
        const wave = px => top + Math.round(Math.sin(px * 0.6 + ph * 3 + x) * 0.8);
        shape(x - 5, top - 1, x + 5, y + h - 2, (px, py) => {
          if (py < wave(px)) return null;
          if (py > y + h - 4 && Math.abs(px - x) > 3) return null;
          if (py < wave(px) + 1.5) return "e";
          return px < x - 3 ? "c" : px < x - 1 ? "d" : px < x + 3 ? "b" : "a";
        });
        if (bubbles) {
          for (let k = 0; k < 4; k++) {
            const p = ((f + k * 12) % 48) / 48;
            const by = y + h - 6 - p * (h - level - 8);
            const bx = Math.round(x + Math.sin(p * 10 + k * 2) * 2);
            ell(bx, Math.round(by), k % 2 ? 1.5 : 2.2, k % 2 ? 1.5 : 2.2, "e");
            dot(bx, Math.round(by), "x");
          }
        }
        seg(x - 4, y + 5, x - 4, y + h - 8, 0.4, 0.4, "W");
        seg(x - 4, y + h - 5, x - 4, y + h - 4, 0.4, 0.4, "W");
      });
      grp(() => {
        if (neckDown) {
          cyl(x - 5, y + h - 1, 11, 4, "mnoo");
          cyl(x - 3, y + h + 3, 7, 4, "mnoo");
        } else {
          cyl(x - 5, y - 2, 11, 4, "mnoo");
          cyl(x - 3, y - 6, 7, 4, "mnoo");
          ell(x, y - 6, 2.5, 1.5, "mnoW");
        }
      });
    };
    tube(12, 27, 34, 8, false, false);
    tube(56, 27, 34, 13, false, false);
    tube(34, 5, 34, 12, true, true);
    // 落ちる雫
    const t = f % 24;
    if (t < 8) {
      const r = 1 + t * 0.25;
      grp(() => ell(34, 46 + r, r, r + 0.4, "bcd"));
    } else if (t < 16) {
      const y = 49 + Math.round((t - 8) * (t - 8) * 0.18);
      grp(() => {
        ell(34, y, 2.6, 2.8, "bccde");
        poly([[34, y - 5], [36, y - 1], [32, y - 1]], "c");
        dot(33, y - 1, "W");
      });
    }
    const splash = t >= 16 && t < 21;
    const big = splash ? 1.5 : 0;
    grp(() => {
      ell(34, 61, 8 + big, 3, "abccd");
      dot(31, 60, "e");
    });
    if (splash) {
      const s = t - 15;
      for (const d of [-1, 1]) {
        glint(34 + d * (4 + s), 59 - s + s * s * 0.15, "c");
        glint(34 + d * (2 + s), 58 - s * 1.6 + s * s * 0.2, "d");
      }
    }
    if (f % 16 < 6) sparkle(20, 13, 2, "d", "e");
    if (f % 16 > 8) sparkle(49, 9, 2, "d", "e");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ink_cartridge_16bit;
},
function(){
const road_stud_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#26263a", b: "#3a3a52", c: "#50506c", d: "#6c6c8a", m: "#4c5070",
    n: "#7c82a4", o: "#b0b8d4", p: "#dce4f4", W: "#ffffff", r: "#7c2c10", s: "#c44c10",
    t: "#ff7c14", u: "#ffb030", v: "#ffe468", y: "#f8c828", Y: "#fff4a8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const beam = f >= 28 && f < 42;
    const full = f >= 31 && f < 39;
    const on = f % 12 < 7;
    // 路面
    grp(() => {
      shape(3, 30, 65, 63, (x, y) => {
        const nx = (x - 34) / 31, ny = (y - 45) / 17;
        if (Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.6) > 1) return null;
        const h = (Math.round(x) * 37 + Math.round(y) * 91 + Math.round(x * y)) % 23;
        return h < 3 ? "c" : h === 3 ? "d" : h < 7 ? "a" : "b";
      });
      for (const [x0, x1] of [[4, 9], [59, 64]]) {
        rect(x0, 43, x1 - x0 + 1, 4, (x, y) => y < 45 ? "Y" : "y");
      }
    });
    // 金属の鋲
    grp(() => {
      ell(34, 47, 24, 12, "mmnn");
    });
    grp(() => {
      ell(34, 44, 23, 11.5, "mnoop");
      shape(11, 28, 57, 45, (x, y) => {
        const nx = (x - 34) / 19, ny = (y - 42) / 16;
        const d = nx * nx + ny * ny;
        if (y > 42 || d > 1) return null;
        const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        return k > 0.86 ? "W" : k > 0.66 ? "p" : k > 0.4 ? "o" : k > 0.15 ? "n" : "m";
      });
    });
    // 橙の灯
    grp(() => {
      poly([[20, 39], [25, 33], [43, 33], [48, 39], [46, 49], [22, 49]], "m");
    });
    grp(() => {
      poly([[23, 39], [26, 36], [42, 36], [45, 39], [43, 46], [25, 46]], (x, y) => {
        const d = Math.hypot((x - 34) / 11, (y - 41) / 6);
        const grid = Math.round(x) % 4 === 0 ? 1 : 0;
        if (full) return d < 0.6 ? "W" : d < 0.9 ? "Y" : "v";
        if (on) return grid ? "t" : d < 0.45 ? "v" : d < 0.8 ? "u" : "t";
        return grid ? "r" : y < 39 ? "s" : "r";
      });
      seg(27, 38, 32, 38, 0.4, 0.4, full || on ? "W" : "u");
    });
    for (const [x, y] of [[15, 45], [53, 45], [34, 53], [22, 51], [46, 51]]) {
      grp(() => ell(x, y, 1.6, 1.4, "mopW"), "m");
    }
    // 点滅の光
    if (on && !beam) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1]]) {
        for (let k = 0; k < 4; k++) {
          const r = 20 + k + (f % 12 < 3 ? 0 : 1);
          glint(34 + dx * r, 35 + dy * r * (dx ? 0.7 : 0.95), k < 2 ? "u" : "t");
        }
      }
      sparkle(28, 39, 1, "v", "W");
    }
    // 車の光
    if (beam) {
      const u = (f - 28) / 14;
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 15; i++) {
          const x = 4 + i + k * 5, y = 4 + i * 1.1 - k * 1;
          if (y > 2 && (i + f * 2) % 7 < 5) {
            glint(x, y, "y");
            glint(x + 1, y, "Y");
          }
        }
      }
      if (full) {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          const len = (i % 2 ? 13 : 21) - (f % 2) * 2;
          for (let k = 9; k <= len + 6; k++) {
            const x = 34 + Math.cos(a) * k * 1.25, y = 41 + Math.sin(a) * k;
            if (y > 3 && y < 64 && x > 2 && x < 65) {
              glint(x, y, k > len ? "y" : "Y");
              if (k < len - 3) glint(x + 1, y, "W");
            }
          }
        }
        sparkle(34, 33, 5, "Y", "W");
      }
      sparkle(Math.round(15 + u * 40), Math.round(35 - Math.sin(u * Math.PI) * 4), full ? 4 : 2, "Y", "W");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return road_stud_16bit;
},
function(){
const pixiu_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const JADE = ["#0d3f38", "#17664f", "#27926a", "#4cc186", "#8fe6ac", "#d6fbdc"];
  const GOLD = ["#8a4f14", "#c9861c", "#f5bb32", "#ffe36b", "#fff7bd"];
  function coin(x, y, w) {
    layer(() => {
      ell(x, y, w, 3.6, GOLD);
      if (w > 2) rect(x, y - 1, 1, 3, GOLD[1]);
    });
  }
  function scene(f) {
    const p = f / N, wag = Math.sin(p * TAU * 2);
    const gulp = f % 16, full = gulp >= 9 ? Math.sin((gulp - 9) / 7 * Math.PI) : 0;
    // 尾
    layer(() => {
      const tx = 8.5 + wag * 1.5, ty = 27 - Math.abs(wag) * 2;
      path([[18, 52], [9, 50], [7, 41], [tx + 1, 34], [tx + 2, ty]], 3.2, 2, JADE);
      ell(tx + 3, ty - 2, 4.5, 5, GOLD);
      ell(tx + 5, ty - 6, 2, 3, GOLD);
    });
    // 奥の脚
    layer(() => { seg(34, 46, 36, 59, 3.5, 3, JADE.slice(0, 3)); ell(38, 60, 4, 2.5, JADE.slice(0, 4)); });
    // 胴
    layer(() => { ell(29, 45, 15 + full * 1.5, 11.5 + full * 1.5, JADE); });
    layer(() => { ell(34, 50, 8 + full * 2.5, 5.5 + full * 2, GOLD); });
    for (let k = 0; k < 3; k++) line(30 + k * 4, 47, 29 + k * 4, 54, GOLD[1]);
    // 後ろ脚
    layer(() => { ell(20, 50, 8, 8.5, JADE); });
    layer(() => { ell(24, 59.5, 6, 3, JADE); });
    // 前脚
    layer(() => { seg(43, 45, 45, 59, 4, 3.2, JADE); ell(47, 60, 5, 3, JADE); });
    px(46, 62, K); px(49, 62, K); px(23, 62, K); px(26, 62, K);
    // 翼
    layer(() => {
      const lift = Math.sin(p * TAU * 2) * 2;
      poly([[34, 40], [14, 20 - lift], [20, 27 - lift], [13, 29 - lift], [20, 33], [15, 37], [23, 39], [22, 43], [32, 45]], ["#1b6f66", "#35a58c", "#66d2ae", "#aef0cf", "#e8fff0"]);
      line(32, 41, 16, 22 - lift, "#1b6f66");
      line(30, 42, 16, 30 - lift, "#1b6f66");
      line(29, 43, 19, 37, "#1b6f66");
    });
    // たてがみと頭
    layer(() => {
      for (const q of [[38, 25], [35, 31], [37, 37], [41, 41], [46, 43]]) ell(q[0], q[1], 5, 5, GOLD.slice(0, 4));
    });
    const nod = gulp < 8 ? 0 : 1;
    layer(() => {
      ell(46, 30 + nod, 11, 10.5, JADE);
    });
    layer(() => { path([[45, 21 + nod], [42, 13 + nod], [36, 9 + nod]], 2.8, 0.8, GOLD); });
    layer(() => { poly([[36, 27], [33, 18], [42, 23]], JADE); });
    // 口
    const open = gulp < 8 ? 4 : gulp < 10 ? 1 : 0;
    layer(() => { ell(54, 36 + nod + open * 0.6, 7, 3.2, JADE); });
    if (open > 1) {
      layer(() => { poly([[47, 34], [62, 31], [59, 38], [50, 39]], "#7a1630"); ell(54, 37, 4, 1.6, "#e8566a"); });
      px(58, 32, "#ffffff"); px(59, 33, "#ffffff"); px(57, 38, "#ffffff");
    }
    layer(() => { ell(55, 31 + nod, 7.5, 3.8, JADE); });
    ell(60, 29 + nod, 1.6, 1.4, JADE[1]);
    layer(() => { ell(48, 26 + nod, 2.8, 3, "#fff6d8"); rect(48, 25 + nod, 2, 3, K); px(48, 25 + nod, "#ffffff"); });
    line(44, 22 + nod, 52, 23 + nod, GOLD[3]);
    px(61, 30 + nod, K);
    // 金貨
    if (gulp < 8) {
      const t = gulp / 8;
      coin(59 - t * 4, 12 + t * t * 23, Math.max(1, 3.6 * Math.abs(Math.cos(t * Math.PI * 1.5))));
    }
    coin(56, 59, 4);
    if (full > 0.5) { spark(60, 44, 2, "#fff7bd", "#f5bb32"); spark(7, 57, 1, "#fff7bd"); }
    if (f % 24 < 6) spark(56, 15, 2, "#ffffff", "#ffe36b");
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pixiu_16bit;
},
function(){
const hikeshi_matoi_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const INDIGO = ["#141c42", "#22306a", "#324a94", "#4f70bd", "#7c9edc"];
  const SKIN = ["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"];
  const PAPER = ["#8f94b0", "#bcc3d8", "#e4e8f2", "#ffffff"];
  const TILE = ["#262c3e", "#3b465c", "#59677f", "#8593a8"];
  function scene(f) {
    const p = f / N, sw = Math.sin(p * TAU * 2), sw2 = Math.sin(p * TAU * 2 - 1.2);
    // 屋根
    layer(() => {
      poly([[4, 62], [16, 50], [52, 50], [64, 62]], TILE);
      for (let x = 8; x < 64; x += 7) line(34 + (x - 34) * 0.6, 52, x, 62, TILE[0]);
      for (let x = 12; x < 62; x += 7) line(34 + (x - 34) * 0.6, 52, x - 1, 61, TILE[3]);
    });
    layer(() => {
      rect(15, 48, 39, 3, TILE);
      ell(15, 49, 3, 3, TILE); ell(53, 49, 3, 3, TILE);
    });
    // 纏の柄
    const topx = 23 + sw * 8, topy = 13 + Math.abs(sw) * 2;
    const hx = 29 + sw * 2, hy = 38;
    layer(() => { seg(topx, topy, hx + (hx - topx) * 0.55, hy + (hy - topy) * 0.45, 1.3, 1.3, ["#5c2c14", "#9a5a2a", "#d1924a"]); });
    // 馬簾
    const fx0 = topx + (hx - topx) * 0.2, fy0 = topy + (hy - topy) * 0.2;
    for (let k = -4; k <= 4; k++) {
      const ex = fx0 + k * 3.3 - sw2 * (7 - Math.abs(k) * 0.6), ey = fy0 + 13 - Math.abs(k) * 1.5 - Math.abs(sw2) * Math.abs(k) * 0.5;
      layer(() => {
        path([[fx0 + k * 0.7, fy0], [fx0 + k * 2.8 - sw2 * 2, fy0 + 3], [ex, ey]], 1.2, 1.1, PAPER);
      }, "#5a5f80");
    }
    layer(() => { ell(fx0, fy0 - 1, 5, 2.5, ["#7a1220", "#c22030", "#f04a3a", "#ff8a6a"]); });
    layer(() => {
      ell(topx, topy, 6.5, 6, PAPER);
      rect(topx - 1, topy - 6, 2, 12, "#c22030");
      rect(topx - 6, topy - 1, 12, 2, "#c22030");
    });
    layer(() => { ell(topx, topy - 7.5, 2, 2, ["#8a4f14", "#f5bb32", "#fff09a"]); });
    // 脚
    layer(() => {
      seg(41, 45, 35, 52, 3, 2.3, INDIGO.slice(0, 3)); seg(35, 52, 34, 57, 2.2, 2, INDIGO.slice(0, 3));
      ell(33, 58, 3.5, 1.8, TILE);
    });
    layer(() => {
      seg(46, 45, 53, 51, 3.2, 2.5, INDIGO); seg(53, 51, 53, 57, 2.3, 2, INDIGO);
      ell(54, 58, 3.8, 1.8, TILE);
    });
    // 半纏
    layer(() => {
      poly([[37, 31], [49, 30], [53, 47], [46, 49], [36, 47]], INDIGO);
    });
    for (let y = 34; y < 46; y += 3) for (let x = 39; x < 50; x += 3) px(x + (y % 2), y, "#7c9edc");
    line(40, 31, 45, 40, "#e4e8f2"); line(41, 31, 46, 40, "#e4e8f2");
    layer(() => { rect(37, 42, 15, 3, ["#7a1220", "#c22030", "#f04a3a"]); });
    for (let x = 38; x < 52; x += 3) px(x, 47, "#e4e8f2");
    // 頭
    layer(() => { ell(44, 23, 7, 7, SKIN); });
    layer(() => { poly([[37, 21], [38, 16], [44, 14], [50, 17], [52, 24], [49, 22], [46, 20]], ["#141018", "#2e2636", "#4c425a"]); });
    layer(() => { seg(38, 19, 50, 19, 1.6, 1.6, PAPER); path([[50, 19], [55, 20 + sw], [57, 24 + sw * 2]], 1.4, 0.8, PAPER); });
    rect(39, 23, 2, 2, K); rect(44, 23, 2, 2, K);
    px(39, 22, K); px(45, 22, K);
    line(40, 27, 42, 27, "#8a2a24"); px(46, 26, "#f08a7a");
    // 腕
    layer(() => { seg(47, 33, 43, 40, 3, 2.3, INDIGO); seg(43, 40, hx + 3, hy + 6, 2.3, 1.8, SKIN); ell(hx + 1.5, hy + 4, 2.6, 2.4, SKIN); });
    layer(() => { seg(39, 33, 34, 37, 3, 2.3, INDIGO); seg(34, 37, hx + 1, hy - 1, 2.2, 1.8, SKIN); ell(hx, hy - 1, 2.6, 2.4, SKIN); });
    // 火の粉
    for (let k = 0; k < 9; k++) {
      const t = ((f + k * 11) % 24) / 24;
      const x = 52 + (k * 7) % 12 - t * 6 + Math.sin(t * TAU + k) * 2, y = 48 - t * (26 + (k % 3) * 8);
      fx(x, y, t < 0.4 ? "#fff09a" : t < 0.7 ? "#ffa126" : "#e8442a");
      if (k % 3 === 0 && t < 0.7) fx(x + 1, y, "#ff6a26");
    }
    if (f % 16 < 8) spark(9, 46, 1, "#ffdc5a"); else spark(60, 13, 1, "#ffa126");
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hikeshi_matoi_16bit;
},
function(){
const receipt_printer_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const BOX = ["#17151f", "#2c2a3a", "#434256", "#62637c", "#9294ae"];
  function strip(bx, by, h, wob, rot) {
    layer(() => {
      for (let j = 0; j < h; j++) {
        const t = j / 34, off = Math.round(Math.sin(t * 4 + wob) * t * 2.2 + rot * (j - h / 2));
        const y = by - j;
        for (let i = -8; i <= 8; i++) px(bx + i + off, y, i < -5 ? "#c4c8dc" : i > 5 ? "#dfe2ee" : "#ffffff");
        const k = h - 1 - j;
        if (k % 4 === 2 && k > 2) {
          const len = [11, 7, 9, 12, 6, 10, 8, 11][(k >> 2) % 8];
          for (let i = 0; i < len; i++) if (i !== 4) px(bx - 6 + i + off, y, "#5a5870");
        }
      }
    }, "#4a4862");
  }
  function scene(f) {
    const t = (f + 24) % N;
    layer(() => { poly([[8, 45], [15, 38], [53, 38], [60, 45]], [BOX[2], BOX[3], BOX[4]]); });
    layer(() => { rect(8, 45, 53, 17, BOX.slice(0, 4)); });
    rect(10, 46, 49, 1, BOX[4]);
    rect(10, 59, 49, 2, BOX[0]);
    layer(() => { rect(20, 39, 29, 3, "#0b0a10"); });
    if (t < 34) {
      const h = Math.min(32, Math.floor(t / 2) * 2 + 2);
      strip(34, 40, h, t < 30 ? f * 0.15 : 4.5, 0);
      if (t < 30 && t % 3 === 0) { spark(14, 34, 1, "#8fd8ff"); spark(55, 32, 1, "#8fd8ff"); }
    } else {
      const k = t - 34;
      strip(34 + k * 0.7, 37 - k * 0.45, Math.floor(Math.max(8, 30 - k * 1.2)), 4.5 + k * 0.7, Math.sin(k * 0.45) * 0.3);
    }
    // 切り刃
    layer(() => {
      rect(17, 40, 35, 3, ["#5b607a", "#9aa2bc", "#e8ecfa"]);
      for (let x = 18; x < 51; x += 4) poly([[x, 41], [x + 2, 39], [x + 4, 41]], "#c8cee2");
    });
    if (t >= 32 && t < 36) { line(16, 39, 53, 39, "#ffffff", fx); spark(54, 39, 3, "#ffffff", "#8fd8ff"); }
    layer(() => { rect(13, 49, 16, 8, ["#0c2a24", "#124438", "#1c6650"]); });
    rect(15, 51, 8, 1, "#6df0a8"); rect(15, 54, 11, 1, "#6df0a8");
    layer(() => { ell(46, 53, 2.8, 2.8, ["#1f6b3a", t < 30 && f % 6 < 3 ? "#8dff9a" : "#35b85a", "#c6ffc0"]); });
    layer(() => { ell(54, 53, 2.8, 2.8, ["#7a1c20", "#c8343a", "#ff8a80"]); });
    layer(() => { rect(12, 62, 7, 2, BOX[1]); rect(50, 62, 7, 2, BOX[1]); });
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return receipt_printer_16bit;
},
function(){
const stage_curtain_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const RED = ["#4a0816", "#700e20", "#9c1a2c", "#c62c36", "#e85448"];
  const GLD = ["#7a4a10", "#b97d1a", "#f0b832", "#ffe36b", "#fff8c4"];
  const WOOD = ["#4a2714", "#6e3c1c", "#96582a", "#bd7c3c", "#dda45a"];
  function scene(f) {
    const t = (f + 24) % N / N;
    const up = ease(0.12, 0.42, t) - ease(0.68, 0.98, t);
    const bottom = 52 - up * 31;
    const spx = 34 + Math.sin(f / N * TAU * 2) * 13;
    // 舞台奥
    rect(10, 11, 48, 37, (x, y) => y < 24 ? "#151236" : y < 36 ? "#201a4a" : "#2c2460");
    for (let y = 12; y < 47; y++) {
      const w = 2 + (y - 12) * 0.22;
      for (let x = Math.ceil(spx - w); x <= spx + w; x++) if ((x + y) % 2 === 0) px(x, y, y < 30 ? "#6a62a8" : "#8d84c4");
    }
    // 板張りの床
    poly([[10, 47], [57, 47], [61, 60], [6, 60]], (x, y) => WOOD[(Math.floor((x - 34) / (1 + (y - 40) * 0.05) / 6 + 20)) % 2 ? 3 : 2]);
    for (let k = -4; k <= 4; k++) line(34 + k * 5, 47, 34 + k * 6.2, 60, WOOD[1]);
    line(10, 47, 57, 47, WOOD[0]); line(9, 54, 58, 54, WOOD[1]);
    ell(spx, 54, 10, 4, (x, y, v) => (v > 0.55 ? "#fff3b8" : "#f4cc70"));
    // 緞帳
    layer(() => {
      scan(10, 10, 57, bottom + 4, (x, y) => {
        const u = ((x - 8) % 9) / 9;
        const edge = bottom + Math.sin(u * Math.PI) * 3;
        if (y > edge) return null;
        if (y > edge - 2) return (x + y) % 3 === 0 ? GLD[1] : GLD[3];
        if (y > edge - 3) return GLD[0];
        return RED[[1, 2, 3, 4, 3, 3, 2, 1, 0][(x - 8) % 9]];
      });
    });
    for (let x = 11; x < 57; x += 3) fx(x, bottom + Math.sin(((x - 8) % 9) / 9 * Math.PI) * 3 + 1, GLD[2]);
    // 上の飾り幕と柱
    layer(() => {
      rect(9, 7, 50, 6, RED.slice(1));
      for (let x = 9; x < 58; x += 12.5) ell(x + 6, 12, 6.5, 4.5, RED);
    });
    for (let x = 9; x < 58; x += 12.5) for (let i = 0; i <= 12; i++) px(x + i, 12 + Math.sin(i / 12 * Math.PI) * 4.6, GLD[2]);
    layer(() => { rect(7, 4, 54, 4, GLD.slice(1)); });
    for (const x of [7, 55]) {
      layer(() => { rect(x, 8, 6, 52, x < 30 ? [GLD[0], GLD[1], GLD[2], GLD[3]] : [GLD[0], GLD[0], GLD[1], GLD[2]]); });
      rect(x + 2, 10, 1, 48, GLD[4]);
      layer(() => { rect(x - 1, 59, 8, 3, GLD); });
    }
    for (const x of [15, 52]) {
      const s = Math.round(Math.sin(f / N * TAU * 2 + x));
      layer(() => {
        line(x, 14, x + s, 22, GLD[2]);
        ell(x + s, 23, 2.2, 2.2, GLD);
        poly([[x + s - 2, 25], [x + s + 2, 25], [x + s + 3 + s, 31], [x + s - 3 + s, 31]], GLD);
      });
    }
    layer(() => { ell(34, 7, 4.5, 4, GLD); ell(34, 7, 2, 2, ["#7a1220", "#d8303a", "#ff8a80"]); });
    if (f % 24 < 6) spark(34, 4, 2, "#ffffff", "#ffe36b");
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stage_curtain_16bit;
},
function(){
const sea_blowhole_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const ROCK = ["#14141f", "#242536", "#383a50", "#54586e", "#7d8398"];
  const SEA = ["#0d3a6e", "#1661a0", "#2492c8", "#58c4e0", "#b8f0f4", "#ffffff"];
  function scene(f) {
    const t = (f + 28) % N;
    const power = ease(12, 20, t) - ease(32, 44, t);
    // 海
    layer(() => {
      scan(6, 46, 61, 63, (x, y) => {
        const s = 49 + Math.sin(x * 0.35 + f / N * TAU * 3) * 1.6 - (x < 22 ? ease(0, 12, t) * (1 - ease(12, 18, t)) * 6 * (1 - x / 22) : 0);
        if (y < s || y > 63 - Math.max(0, Math.abs(x - 33.5) - 25)) return null;
        if (y < s + 1.4) return SEA[5];
        if (y < s + 3) return SEA[3];
        return (x + y * 3 + Math.floor(f / 4)) % 11 < 3 && y % 3 === 0 ? SEA[3] : y > 58 ? SEA[0] : SEA[1];
      });
    });
    // 岩
    layer(() => {
      poly([[9, 56], [12, 47], [20, 43], [29, 42], [40, 42], [50, 44], [57, 48], [61, 57], [52, 60], [42, 58], [30, 61], [18, 58]], ROCK);
    });
    poly([[13, 47], [21, 44], [40, 43], [52, 45], [56, 48], [42, 50], [24, 50]], [ROCK[2], ROCK[3], ROCK[4]]);
    line(20, 52, 24, 57, ROCK[0]); line(46, 52, 44, 57, ROCK[0]); line(50, 51, 55, 54, ROCK[0]); line(14, 52, 18, 54, ROCK[3]);
    layer(() => { ell(34, 46, 8, 3, "#06060c"); });
    for (let x = 27; x <= 41; x++) px(x, 49 - (Math.abs(x - 34) > 5 ? 1 : 0), ROCK[4]);
    // 潮柱
    if (power > 0.03) {
      const top = 46 - power * 33;
      layer(() => {
        scan(20, top, 48, 46, (x, y) => {
          const k = (46 - y) / (46 - top + 0.01);
          const w = 3 + k * k * 5 + Math.sin(y * 0.7 + f * 1.7) * 1.1;
          const d = (x - 34) / w;
          if (Math.abs(d) > 1) return null;
          const streak = (x * 5 + y * 2 + f * 9) % 13 < 3;
          return d < -0.55 ? SEA[4] : d < 0.05 ? (streak ? SEA[4] : SEA[5]) : d < 0.55 ? (streak ? SEA[3] : SEA[4]) : SEA[2];
        });
        ell(34, top, 8 * power + 1, 5 * power + 1, SEA.slice(3));
        ell(27, top + 3, 4.5 * power, 3.5 * power, SEA.slice(3));
        ell(41, top + 4, 4.5 * power, 3.5 * power, SEA.slice(3));
      }, "#1c5a92");
    } else {
      layer(() => { ell(34, 45, 4, 1.5, SEA.slice(2, 5)); }, "#06060c");
    }
    // 霧としぶき
    if (t > 18) {
      for (let k = 0; k < 26; k++) {
        const u = ((t - 18) / 30 + (k % 5) * 0.06);
        if (u > 1) continue;
        const side = k % 2 ? 1 : -1;
        const x = 34 + side * (5 + (k * 7) % 17) * (0.3 + u), y = 17 + (k * 5) % 9 - Math.sin(u * Math.PI) * 9 + u * u * 26;
        if (k % 3 === 0) disc(x, y, 1.2, SEA[4]); else fx(x, y, k % 2 ? SEA[5] : SEA[3]);
      }
    }
    if (t > 8 && t < 22) {
      for (let k = 0; k < 8; k++) fx(9 + k * 1.6 + (k % 3), 47 - Math.sin((t - 8) / 14 * Math.PI) * (3 + (k * 3) % 8), k % 2 ? SEA[5] : SEA[4]);
    }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sea_blowhole_16bit;
}
]);
