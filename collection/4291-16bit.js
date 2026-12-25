window.pixelBatch("4291-16bit",[
function(){
const tabla_drums_16bit = (() => {
  // タブラ
  const S = 68;
  const P = 0;
  const N = 24;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 丸い棒（左上が明るい）
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const hitL = f % 12 < 4, hitR = f % 12 >= 6 && f % 12 < 10;
    const cushion = (cx, rx) => {
      grp(() => {
        ell(cx, 55, rx, 8, "a");
        rect(cx - rx, 47, rx * 2 + 1, 17, (x, y) => {
          const nx = (x - cx) / rx, ny = (y - 55) / 8;
          const d = nx * nx + ny * ny;
          if (d > 1) return null;
          const k = Math.floor((Math.atan2(ny, nx) + 3.2) * 3) % 3;
          const top = ny < 0.35;
          return ["c", "x", "o"][k] === "c" ? (top ? "d" : "b") : k === 1 ? (top ? "y" : "w") : (top ? "o" : "n");
        });
      });
    };
    const drum = (cx, ty, rx, ry, wall, ramp, hit) => {
      const d = hit ? (f % 2 ? 1 : 0) : 0;
      grp(() => {
        rect(cx - 20, ty, 41, 56 - ty, (x, y) => {
          const t = (y - ty) / (55 - ty);
          const w = wall(t);
          const u = (x - cx) / w;
          if (Math.abs(u) > 1) return null;
          return ramp[u < -0.8 ? 1 : u < -0.55 ? 3 : u < -0.35 ? 4 : u < 0.15 ? 3 : u < 0.55 ? 2 : u < 0.82 ? 1 : 0];
        });
        ell(cx, 54, wall(0.96), 4, ramp[1]);
      });
      // 締め紐
      for (let k = -3; k < 3; k++) {
        const a = k / 3, b = (k + 0.5) / 3, c = (k + 1) / 3;
        line(cx + a * rx, ty + ry * 0.8, cx + b * wall(0.7), ty + (55 - ty) * 0.68, "U");
        line(cx + b * wall(0.7), ty + (55 - ty) * 0.68, cx + c * rx, ty + ry * 0.8, "T");
      }
      for (let x = Math.round(cx - wall(0.7)) + 1; x < cx + wall(0.7); x++) dot(x, Math.round(ty + (55 - ty) * 0.72 + (1 - ((x - cx) / rx) ** 2)), x % 3 ? "M" : "Q");
      // 皮
      grp(() => {
        ell(cx, ty + 1 + d, rx + 1.5, ry + 1.2, "LMNOP");
        ell(cx, ty + d, rx - 0.5, ry - 0.3, hit ? "TUUWW" : "STTUU");
        ell(cx, ty + d, rx * 0.5, ry * 0.52, "0012");
      });
      dot(Math.round(cx - rx * 0.22), Math.round(ty + d - ry * 0.2), hit ? "4" : "3");
      for (let k = 0; k < 14; k++) {
        const a = k * TAU / 14;
        dot(Math.round(cx + Math.cos(a) * rx), Math.round(ty + 1 + d + Math.sin(a) * ry), "Q");
      }
      if (hit) {
        const u = f % 6;
        for (const s of [-1, 0, 1]) {
          const x = cx + s * (rx * 0.75);
          line(x + s * u, ty - ry - 4 - u - (s ? 0 : 2), x + s * (u + 2), ty - ry - 7 - u - (s ? 0 : 2), "n");
        }
      }
    };
    cushion(19, 15); cushion(48, 14);
    drum(19, 30, 14, 5.5, (t) => 13 + Math.sin(Math.min(1, t * 1.15) * 3.14) * 3 - t * 4, "23456", hitL);
    drum(48, 23, 11.5, 5, (t) => 11.5 + Math.sin(t * 2.7) * 3, "LMNOP", hitR);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tabla_drums_16bit;
},
function(){
const hand_crank_organ_16bit = (() => {
  // 手回しオルガン
  const S = 76;
  const P = 4;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      const l = Math.round(lx - x), t = Math.round(ly - y), r = w - 1 - l, b = h - 1 - t;
      if ((l === 0 || r === 0) && (t === 0 || b === 0)) return null;
      if (t === 0) return ramp[4];
      if (b <= 1) return ramp[b === 0 ? 0 : 1];
      if (l <= 1) return ramp[3];
      if (r <= 2) return ramp[1];
      return ramp[2];
    });
  }
  // 縦の円筒
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w;
      const k = Math.floor((1 - Math.abs(u - 0.34) * 1.45) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 金の管
    const hs = [11, 14, 17, 19, 17, 14, 11];
    hs.forEach((h, i) => {
      const x = 12 + i * 5;
      grp(() => {
        cyl(x, 30 - h, 5, h + 3, "mnopn");
        ell(x + 2, 30 - h, 2.4, 1.6, "op");
        dot(x + 2, 30 - h, "M");
        rect(x + 1, 28 - Math.floor(h / 3), 3, 2, "M");
      });
    });
    // 赤い箱
    grp(() => { box(8, 31, 44, 23, "abcde"); });
    grp(() => { box(6, 29, 48, 5, "mnnop"); });
    grp(() => { box(7, 52, 46, 4, "LMNOP"); });
    rect(11, 36, 38, 14, "o"); rect(12, 37, 36, 12, "b");
    const flower = (x, y, a, b) => {
      for (let k = 0; k < 5; k++) {
        const an = k * TAU / 5 - 1.57;
        ell(x + Math.cos(an) * 3, y + Math.sin(an) * 3, 2.2, 2.2, a);
      }
      ell(x, y, 1.6, 1.6, b);
    };
    flower(30, 43, "JYW", "no");
    flower(17, 43, "opp", "cd");
    flower(43, 43, "yzW", "no");
    for (const p of [[22, 39], [23, 47], [37, 39], [36, 47]]) { ell(p[0], p[1], 2.4, 1.3, "stu"); }
    // 車輪
    for (const wx of [16, 44]) {
      grp(() => {
        ell(wx, 57, 7, 7, "LMNO");
        ell(wx, 57, 5, 5, "1");
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6;
          line(wx, 57, wx + Math.cos(a) * 4.5, 57 + Math.sin(a) * 4.5, "O");
        }
        ell(wx, 57, 2, 2, "mop");
      });
    }
    // ハンドル
    const a = f * TAU / 24;
    const kx = 57 + Math.cos(a) * 5, ky = 42 + Math.sin(a) * 7;
    grp(() => { rod(51, 42, 57, 42, 2, 2, "2345"); });
    grp(() => { rod(57, 42, kx, ky, 1.6, 1.6, "3456"); ell(57, 42, 3, 3, "23456"); });
    grp(() => { rod(kx, ky, kx + 3, ky, 2.4, 2.4, "LNOP"); });
    // 音符
    const cols = ["x", "c", "s", "H"];
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const left = i % 2 === 0;
      const x = Math.round((left ? 10 : 52) + (left ? -3 : 5) * u + Math.sin(u * 9) * 2);
      const y = Math.round(26 - u * 19);
      grp(() => {
        ell(x, y, 2.6, 2.1, cols[i]);
        rect(x + 1, y - 7, 2, 7, cols[i]);
        rect(x + 3, y - 7, 1, 2, cols[i]); rect(x + 4, y - 5, 1, 2, cols[i]);
      });
      glint(x - 1, y - 1, "W");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hand_crank_organ_16bit;
},
function(){
const tape_reel_deck_16bit = (() => {
  // オープンリールデッキ
  const S = 70;
  const P = 1;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 丸い棒（左上が明るい）
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      const l = Math.round(lx - x), t = Math.round(ly - y), r = w - 1 - l, b = h - 1 - t;
      if ((l === 0 || r === 0) && (t === 0 || b === 0)) return null;
      if (t === 0) return ramp[4];
      if (b <= 1) return ramp[b === 0 ? 0 : 1];
      if (l <= 1) return ramp[3];
      if (r <= 2) return ramp[1];
      return ramp[2];
    });
  }
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    box(6, 5, 56, 57, "23456");
    rect(9, 62, 7, 3, "1"); rect(52, 62, 7, 3, "1");
    rect(8, 7, 52, 1, "6");
    for (const p of [[9, 9], [58, 9], [9, 58], [58, 58]]) { ell(p[0], p[1], 1.5, 1.5, "1"); }
    // テープ経路
    line(9, 23, 17, 40, "M"); line(58, 23, 50, 40, "M");
    line(17, 40, 50, 40, "M"); line(17, 41, 50, 41, "L");
    grp(() => { box(26, 36, 16, 7, "12345"); rect(30, 39, 2, 3, "0"); rect(36, 39, 2, 3, "0"); });
    for (const x of [18, 49]) { grp(() => { ell(x, 39, 2.6, 2.6, "23456"); }); dot(x, 39, "1"); }
    const rot = f * TAU / 24;
    [[21, 21, 10.5], [47, 21, 8.5]].forEach((r, n) => {
      const cx = r[0], cy = r[1];
      grp(() => {
        ell(cx, cy, 13, 13, "34566");
        ell(cx, cy, 11.5, 11.5, "1");
        ell(cx, cy, r[2], r[2], "LMMNN");
        // 3本スポーク
        rect(cx - 12, cy - 12, 25, 25, (x, y) => {
          const u = x - cx, v = y - cy, d = Math.hypot(u, v);
          if (d > 11.8) return null;
          let p = ((Math.atan2(v, u) - rot - n) * 3 / TAU) % 1;
          if (p < 0) p += 1;
          if (d > 4 && p < 0.34) return p < 0.07 ? "W" : p < 0.24 ? "5" : "4";
          return d > 10.8 ? "5" : null;
        });
        ell(cx, cy, 4.5, 4.5, "34566");
        for (let k = 0; k < 3; k++) {
          const a = rot + n + k * TAU / 3;
          dot(cx + Math.round(Math.cos(a) * 3), cy + Math.round(Math.sin(a) * 3), "1");
        }
        ell(cx, cy, 1.4, 1.4, "bde");
      });
    });
    // 針の計器
    [10, 37].forEach((x, n) => {
      grp(() => {
        rect(x, 45, 21, 10, (lx, ly) => ly < 46 ? "j" : "U");
        for (let k = 0; k <= 8; k++) {
          const a = -2.36 + k * 0.196;
          dot(x + 10 + Math.round(Math.cos(a) * 9), 55 + Math.round(Math.sin(a) * 8), k > 5 ? "c" : "2");
        }
        const sw = -1.75 + 0.45 * Math.sin(f * TAU / 12 + n * 1.7) + 0.25 * Math.sin(f * TAU / 8 + n);
        line(x + 10, 54, x + 10 + Math.cos(sw) * 8, 54 + Math.sin(sw) * 8, "a");
        rect(x + 9, 53, 3, 2, "1");
      });
    });
    // つまみ
    [13, 22, 46, 55].forEach((x, i) => {
      grp(() => { ell(x, 58.5, 2.8, 2.8, "01234"); });
      dot(x + (i % 2 ? 1 : -1), 57, "6");
    });
    for (let i = 0; i < 4; i++) rect(28 + i * 3, 57, 2, 4, i === 1 ? "c" : "2");
    const on = Math.floor(f / 6) % 2;
    rect(33, 9, 3, 3, on ? "u" : "r");
    if (on) glint(33, 9, "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tape_reel_deck_16bit;
},
function(){
const barcode_scanner_gun_16bit = (() => {
  // バーコードリーダー
  const S = 70;
  const P = 1;
  const N = 24;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      const l = Math.round(lx - x), t = Math.round(ly - y), r = w - 1 - l, b = h - 1 - t;
      if ((l === 0 || r === 0) && (t === 0 || b === 0)) return null;
      if (t === 0) return ramp[4];
      if (b <= 1) return ramp[b === 0 ? 0 : 1];
      if (l <= 1) return ramp[3];
      if (r <= 2) return ramp[1];
      return ramp[2];
    });
  }
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // バーコードの札
    grp(() => {
      box(55, 12, 11, 36, "456WW");
      const w = [2, 1, 1, 2, 1, 1, 3, 1, 2, 1, 1, 2, 1, 2];
      let y = 16;
      for (let i = 0; i < w.length && y < 44; i++) {
        if (i % 2 === 0) rect(57, y, 7, w[i], "1");
        y += w[i] + 1;
      }
    });
    // 握り
    grp(() => {
      poly([[14, 29], [30, 29], [24, 55], [22, 61], [8, 61], [7, 56]], (x, y) => {
        const u = x + (y - 29) * 0.3;
        return u < 17 ? "3" : u < 20 ? "2" : u < 29 ? "1" : "0";
      });
      for (let k = 0; k < 5; k++) line(13 - k, 37 + k * 4, 19 - k, 38 + k * 4, "0");
    });
    grp(() => { box(6, 57, 20, 7, "01123"); });
    // 引き金
    const pull = f >= 6 && f < 14 ? 2 : 0;
    grp(() => { rod(34, 33, 36, 44, 1.2, 1.2, "234"); rod(36, 44, 26, 47, 1.2, 1.2, "234"); });
    grp(() => { rod(31 - pull, 32, 30 - pull, 40, 2.2, 1.6, "abde"); });
    // 頭部
    grp(() => {
      poly([[8, 16], [14, 10], [36, 10], [45, 15], [45, 30], [36, 33], [13, 32], [8, 27]], (x, y) => {
        if (y < 13) return "6";
        if (y < 18) return "5";
        if (y < 25) return "4";
        if (y < 29) return "3";
        return "2";
      });
      line(12, 24, 40, 24, "2"); line(12, 25, 40, 25, "5");
      for (let k = 0; k < 4; k++) line(13 + k * 3, 16, 11 + k * 3, 21, "2");
    });
    grp(() => {
      poly([[42, 13], [48, 14], [48, 31], [42, 32]], (x) => x < 44 ? "2" : "1");
      rect(46, 17, 2, 11, f >= 6 && f < 16 ? "e" : "b");
    });
    // 緑の灯
    const pip = f >= 14 && f < 20;
    grp(() => { rect(30, 11, 7, 4, pip ? "u" : "r"); rect(30, 11, 7, 1, pip ? "W" : "s"); });
    if (pip) sparkle(33, 6, 3, "t", "u");
    // 扇形の赤い光
    const sweep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1][(f + 5) % 24];
    for (const ey of [14, 45]) {
      for (let x = 49; x < 57; x++) {
        const t = (x - 48) / 8;
        glint(x, 22 + (ey - 22) * t, "d");
      }
    }
    for (let x = 50; x < 54; x++) {
      const t = (x - 48) / 8;
      for (let y = Math.round(22 - 8 * t) + 1; y < 22 + 23 * t; y++) if ((x * 2 + y + f) % 4 === 0) glint(x, y, "e");
    }
    const ty = 16 + sweep * 2.3;
    for (let x = 49; x <= 65; x++) {
      const y = 22 + (ty - 22) * Math.min(1, (x - 48) / 8);
      glint(x, y, "d");
      glint(x, y + 1, x > 53 ? "e" : "b");
    }
    glint(49, 22, "W"); glint(48, 22, "Y");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barcode_scanner_gun_16bit;
},
function(){
const silicon_wafer_16bit = (() => {
  // シリコンウエハー
  const S = 68;
  const P = 0;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  // 丸い棒（左上が明るい）
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const cx = 34, cy = 33, rx = 28, ry = 26;
    const inD = (x, y, oy) => {
      const nx = (x - cx) / rx, ny = (y - cy - oy) / ry;
      return nx * nx + ny * ny <= 1 && y - oy < cy + ry - 2;
    };
    const full = (oy, fn) => rect(cx - rx, cy - ry + oy, rx * 2 + 1, ry * 2 + 1, (x, y) => inD(x, y, oy) ? fn(x, y) : null);
    full(4, () => "2");
    full(3, (x) => x < 30 ? "4" : "3");
    full(2, (x) => x < 24 ? "5" : x < 44 ? "4" : "3");
    const bands = ["H", "x", "y", "D", "u", "p", "i", "X", "I", "H", "w", "x"];
    const th = f * TAU / 48;
    const dir = 0.7 + 0.5 * Math.sin(th);
    const ux = Math.cos(dir), uy = Math.sin(dir);
    full(0, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 0.9) return nx + ny < -0.4 ? "W" : nx + ny < 0.6 ? "5" : "4";
      const gx = (Math.round(x) + 1) % 6, gy = (Math.round(y) + 4) % 6;
      const s = (x - cx) * ux + (y - cy) * uy;
      const k = Math.floor(((s / 4.5 + f / 4) % 12 + 12) % 12);
      if (gx === 0 || gy === 0) return d > 0.8 ? "3" : "2";
      const c = bands[k];
      const lighter = { H: "I", x: "y", y: "z", D: "E", u: "p", p: "W", i: "j", X: "Y", I: "J", w: "x" };
      const darker = { H: "G", x: "w", y: "x", D: "C", u: "t", p: "o", i: "h", X: "I", I: "H", w: "v" };
      if (gx === 1 || gy === 1) return lighter[c];
      if (gx >= 3 && gx <= 4 && gy >= 3 && gy <= 4) return darker[c];
      return c;
    });
    const t = f % 24;
    if (t < 8) sparkle(19, 17, t < 3 ? 2 : t < 5 ? 4 : 2, "z", "W");
    if (t >= 12 && t < 20) sparkle(49, 45, t < 15 ? 2 : t < 17 ? 3 : 2, "z", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return silicon_wafer_16bit;
},
function(){
const beeswax_cakes_16bit = (() => {
  // 蜜蝋の塊
  const S = 68;
  const P = 0;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const block = (cx, cy, phase) => {
      const rx = 15, ry = 7, h = 11;
      const hex = [[cx - rx, cy], [cx - rx / 2, cy - ry], [cx + rx / 2, cy - ry], [cx + rx, cy], [cx + rx / 2, cy + ry], [cx - rx / 2, cy + ry]];
      grp(() => {
        poly([hex[0], hex[5], [hex[5][0], hex[5][1] + h], [hex[0][0], hex[0][1] + h]], "n");
        poly([hex[5], hex[4], [hex[4][0], hex[4][1] + h], [hex[5][0], hex[5][1] + h]], "g");
        poly([hex[4], hex[3], [hex[3][0], hex[3][1] + h], [hex[4][0], hex[4][1] + h]], "f");
        line(hex[0][0] + 1, hex[0][1] + h - 1, hex[5][0], hex[5][1] + h - 1, "m");
        line(hex[5][0], hex[5][1] + h - 1, hex[4][0], hex[4][1] + h - 1, "m");
        line(hex[5][0], hex[5][1], hex[5][0], hex[5][1] + h - 1, "j");
        line(hex[4][0], hex[4][1], hex[4][0], hex[4][1] + h - 1, "n");
        poly(hex, (x, y) => (x - cx) / rx + (y - cy) / ry < -0.45 ? "p" : (x - cx) / rx + (y - cy) / ry < 0.55 ? "o" : "i");
        line(hex[0][0] + 1, cy, hex[5][0], hex[5][1], "p");
        line(hex[5][0], hex[5][1], hex[4][0], hex[4][1], "p");
        ell(cx, cy, 6, 2.5, "j"); ell(cx + 1, cy + 0.5, 4, 1.5, "o");
        // 移る光
        const s = (f + phase) % 48;
        const lx = cx - rx - 4 + s * 1.3;
        rect(cx - rx, cy - ry, rx * 2, ry * 2 + h, (x, y) => {
          const d = x + (y - cy) * 0.6 - lx;
          return d >= 0 && d < 3 ? "p" : null;
        }, "oin");
      });
    };
    block(21, 41, 8);
    block(45, 43, 0);
    block(33, 24, 16);
    // 蜜
    const t = f % 24;
    grp(() => {
      rod(25, 29, 33, 32, 1.6, 2, "ghhij");
      rod(31, 31, 31, 37, 1.4, 1, "ghij");
      if (t < 8) ell(31, 37 + t * 0.4, 1.6 + t * 0.1, 1.8 + t * 0.15, "ghij");
      else ell(31, 36.5, 1.5, 1.5, "ghij");
    });
    if (t >= 8) {
      const y = 40 + Math.round((t - 8) * (t - 8) * 0.09);
      if (y < 61) grp(() => { ell(31, y, 2, 2.6, "ghij"); dot(31, y - 3, "h"); });
    }
    glint(30, 31, "W"); glint(26, 29, "p");
    // 蜂の巣片
    const cell = (x, y) => {
      grp(() => {
        poly([[x - 4.5, y], [x - 2, y - 4], [x + 2, y - 4], [x + 4.5, y], [x + 2, y + 4], [x - 2, y + 4]], "o");
        poly([[x - 2.5, y], [x - 1, y - 2], [x + 1, y - 2], [x + 2.5, y], [x + 1, y + 2], [x - 1, y + 2]], (lx, ly) => ly < y ? "f" : "h");
        line(x - 2, y - 4, x + 2, y - 4, "p");
        dot(x, y + 1, "j");
      });
    };
    cell(48, 54); cell(55, 58); cell(41, 58); cell(12, 57);
    if (f % 24 < 8) sparkle(24, 19, f % 24 < 4 ? 2 : 3, "p", "W");
    if (f % 24 >= 12 && f % 24 < 20) sparkle(55, 38, 2, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return beeswax_cakes_16bit;
},
function(){
const hunger_gauge_meat_16bit = (() => {
  // 満腹度ゲージ
  const S = 76;
  const P = 0;
  const N = 60;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      const l = Math.round(lx - x), t = Math.round(ly - y), r = w - 1 - l, b = h - 1 - t;
      if ((l === 0 || r === 0) && (t === 0 || b === 0)) return null;
      if (t === 0) return ramp[4];
      if (b <= 1) return ramp[b === 0 ? 0 : 1];
      if (l <= 1) return ramp[3];
      if (r <= 2) return ramp[1];
      return ramp[2];
    });
  }
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 表示枠
    grp(() => { box(5, 27, 66, 24, "MNOPQ"); });
    rect(7, 29, 62, 20, "1"); rect(7, 29, 62, 2, "0"); rect(7, 48, 62, 1, "2");
    for (const p of [[6, 28], [69, 28], [6, 49], [69, 49]]) { dot(p[0], p[1], "p"); }
    let filled = 0, level = [1, 1, 1, 1, 1], jump = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      // 右から順に減る
      const gone = 4 + (4 - i) * 5;
      const back = 33 + i * 5;
      if (f >= gone && f < back) level[i] = 0;
      if (f >= gone && f < gone + 2) level[i] = 2;
      const u = f - back;
      if (u >= 0 && u < 6) jump[i] = [2, 5, 6, 5, 2, -1][u];
      if (level[i] === 1) filled++;
    }
    for (let i = 0; i < 5; i++) {
      const x = 13 + i * 12.5, y = 37 - jump[i];
      const full = level[i] === 1, flash = level[i] === 2;
      grp(() => {
        const bone = full ? "T66W" : flash ? "WW" : "33";
        rod(x, y + 3, x - 3, y + 8, 1.3, 1.3, bone);
        ell(x - 4.6, y + 7.6, 1.9, 1.9, bone);
        ell(x - 2.4, y + 10, 1.9, 1.9, bone);
      });
      grp(() => {
        const r = full ? "LMNNOP" : flash ? "jppWW" : "1223";
        ell(x + 1, y - 3, 5.2, 6.2, r);
        rod(x, y, x - 1, y + 4, 4, 1.8, full ? "MNO" : flash ? "pWW" : "22");
      });
      if (full) {
        rect(Math.round(x - 2), y - 7, 2, 2, "P"); dot(Math.round(x), y - 8, "Q");
        line(x - 1, y + 1, x + 3, y - 3, "M"); line(x + 2, y + 2, x + 4, y, "M");
      }
      if (jump[i] > 3) sparkle(Math.round(x + 3), y - 12, 2, "o", "W");
      if (flash) { glint(x - 6, y - 9, "d"); glint(x + 5, y - 9, "d"); glint(x, y - 12, "d"); glint(x, y - 11, "d"); }
    }
    // 下の残量灯
    for (let i = 0; i < 5; i++) {
      grp(() => { rect(17 + i * 9, 55, 6, 4, i < filled ? (filled < 3 ? "d" : "t") : "2"); });
      if (i < filled) rect(17 + i * 9, 55, 6, 1, filled < 3 ? "e" : "u");
    }
    if (filled === 5 && f % 12 < 6) { sparkle(9, 22, 2, "o", "W"); sparkle(66, 20, 3, "o", "W"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hunger_gauge_meat_16bit;
},
function(){
const music_note_flurry_16bit = (() => {
  // 音符の舞
  const S = 74;
  const P = 3;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ramps = ["abcde", "vwxyz", "mnopp", "qrstu", "abcde", "vwxyz"];
    const pos = (u) => [34 + Math.sin(u * TAU * 1.5) * (9 + u * 11), 56 - u * 40];
    // 星の軌跡と湧き出す光
    ell(34, 61, 13, 2.5, "Hy".slice(0, 1));
    ell(34, 61, 9, 1.5, "I");
    for (let i = 0; i < 12; i++) {
      const u = ((f + i * 4) % 48) / 48;
      const p = pos(Math.max(0, u - 0.09));
      const x = Math.round(p[0] + ((i * 7) % 5) - 2), y = Math.round(p[1] + 4);
      if ((i + Math.floor(f / 3)) % 3 === 0) sparkle(x, y, 2, ["o", "y", "X", "u"][i % 4], "W");
      else glint(x, y, ["o", "y", "X", "u"][i % 4]);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 48) / 48;
      const p = pos(u);
      const x = Math.round(p[0]), y = Math.round(p[1] - Math.abs(Math.sin(u * TAU * 4)) * 2);
      const r = ramps[i];
      const s = u < 0.08 ? 0.7 : 1;
      xf(0.3 * Math.sin(u * TAU * 4), x, y - 4, 0, 0);
      grp(() => {
        if (i % 3 === 1) {
          ell(x - 4, y, 3.6 * s, 3 * s, r);
          ell(x + 5, y - 2, 3.6 * s, 3 * s, r);
          rect(x - 2, y - 10 * s, 2, 10 * s, r[2]);
          rect(x + 7, y - 12 * s, 2, 10 * s, r[2]);
          poly([[x - 2, y - 11 * s], [x + 9, y - 13 * s], [x + 9, y - 9 * s], [x - 2, y - 7 * s]], (lx, ly) => ly < y - 10 * s ? r[3] : r[2]);
        } else {
          ell(x - 1, y, 4.6 * s, 3.6 * s, r);
          rect(x + 2, y - 12 * s, 2, 12 * s, r[2]);
          rod(x + 3, y - 11 * s, x + 7, y - 7 * s, 1.6, 1.4, r.slice(1));
          rod(x + 7, y - 7 * s, x + 6, y - 4 * s, 1.3, 0.7, r.slice(1));
        }
      });
      dot(x - (i % 3 === 1 ? 5 : 3), y - 1, "W");
    }
    xf(0, 0, 0, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return music_note_flurry_16bit;
},
function(){
const kongo_jitte_16bit = (() => {
  // 十手
  const S = 68;
  const P = 0;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const sw = Math.sin(f * TAU / 48 * 2);
    // 房紐
    const kx = 17 + sw * 3, ky = 52;
    grp(() => {
      rod(16, 47, 14 + sw, 50, 1.2, 1.2, "bde");
      rod(14 + sw, 50, kx, ky, 1.2, 1.2, "bde");
      rod(16, 47, 20 + sw * 1.5, 49, 1.2, 1.2, "bde");
      rod(20 + sw * 1.5, 49, kx, ky, 1.2, 1.2, "bde");
    });
    grp(() => {
      poly([[kx - 3, ky + 2], [kx + 3, ky + 2], [kx + 6 + sw * 3, 63], [kx - 6 + sw * 3, 63]], (x, y) => {
        const k = Math.round(x - sw * 3 * (y - ky) / 12);
        return k % 3 === 0 ? "b" : x < kx + sw * 2 ? "d" : "c";
      });
      for (let k = -4; k <= 4; k += 4) line(kx + k * 0.3, ky + 6, kx + k + sw * 3, 62, "a");
    });
    grp(() => { ell(kx, ky + 1, 3.5, 3, "bcde"); rect(kx - 3, ky + 3, 7, 1, "o"); });
    // 鉤
    grp(() => {
      rod(36, 29, 28, 22, 2.4, 2.2, "0234");
      rod(28, 22, 30, 19, 2.2, 2.1, "0245");
      rod(30, 19, 40, 9, 2.1, 0.9, "12456");
    });
    // 棒身
    grp(() => {
      rod(30, 35, 57, 8, 3.2, 2.6, "01245W");
      ell(57.5, 7.5, 2.8, 2.8, "12456");
    });
    // 柄
    grp(() => {
      seg(30, 35, 18, 47, 3.6, 3.6, (x, y) => {
        const a = ((Math.round(x - y) % 4) + 4) % 4, b = ((Math.round(x + y) % 6) + 6) % 6;
        if (b === 0) return "0";
        if (b === 1) return "c";
        if (b === 2) return x + y < 65 ? "e" : "d";
        if (b === 3) return "b";
        return a < 2 ? "1" : "2";
      });
    });
    grp(() => { rod(27.5, 32.5, 33, 38, 2.4, 2.4, "mnop"); });
    grp(() => { ell(16.5, 48, 3.8, 3.8, "mnopp"); ell(16.5, 48, 1.4, 1.4, "0"); });
    // 走る光
    const t = f % 48;
    if (t < 20) {
      const u = t / 19;
      const x = Math.round(33 + u * 24), y = Math.round(31 - u * 24);
      glint(x, y, "W"); glint(x - 1, y + 1, "W"); glint(x - 2, y + 2, "z"); glint(x - 1, y, "z");
      if (t > 14) sparkle(57, 8, t < 17 ? 3 : 4, "z", "W");
    }
    if (t >= 26 && t < 34) sparkle(40, 10, t < 30 ? 2 : 3, "y", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kongo_jitte_16bit;
},
function(){
const back_scratcher_16bit = (() => {
  // 孫の手
  const S = 72;
  const P = 2;
  const N = 24;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const dy = [0, 1, 3, 3, 1, 0, -1, -3, -3, -1, 0, 0][f % 12];
    const sw = Math.sin(f * TAU / 24 * 2 - 1);
    // 赤い紐
    const hx = 20, hy = 50 + dy;
    const kx = 33 + sw * 3, ky = 53 + dy;
    grp(() => {
      rod(hx, hy, 27, 47 + dy + sw, 1.1, 1.1, "bde");
      rod(27, 47 + dy + sw, kx, ky - 1, 1.1, 1.1, "bde");
      rod(hx, hy, 26 + sw, 54 + dy, 1.1, 1.1, "bde");
      rod(26 + sw, 54 + dy, kx, ky, 1.1, 1.1, "bde");
    });
    grp(() => {
      poly([[kx - 2, ky + 1], [kx + 3, ky + 1], [kx + 5 + sw * 2, ky + 9], [kx - 3 + sw * 2, ky + 9]], (x) => Math.round(x) % 3 === 0 ? "b" : x < kx + 1 ? "d" : "c");
    });
    grp(() => { ell(kx, ky, 2.8, 2.6, "bcde"); });
    xf(0, 0, 0, 0, dy);
    // 指（奥から）
    for (let i = 0; i < 4; i++) {
      const bx = 34 + i * 5.2, by = 12 + i * 2.6;
      grp(() => {
        rod(bx, by + 4, bx + 2.5, by - 3, 2.8, 2.6, "MNOPQ");
        rod(bx + 2.5, by - 3, bx + 6.5, by - 2, 2.6, 2.3, "MNOPQ");
        rod(bx + 6.5, by - 2, bx + 7, by + 2, 2.3, 1.7, "MNOP");
      });
    }
    // 柄と掌
    grp(() => {
      rod(19, 54, 37, 22, 3.4, 3.4, "MNOPQ");
      poly([[33, 21], [34, 14], [39, 16], [53, 23], [52, 27], [41, 29]], (x, y) => x + y < 54 ? "Q" : x + y < 64 ? "P" : x + y < 74 ? "O" : "N");
    });
    for (let i = 0; i < 3; i++) line(39 + i * 5, 18 + i * 2.6, 36 + i * 5, 23 + i * 2, "N");
    // 竹の節
    for (const u of [0.28, 0.72]) {
      const x = 19 + 18 * u, y = 54 - 32 * u;
      line(x - 3, y - 2, x + 3, y + 1, "M");
      line(x - 2, y - 3, x + 3, y, "Q");
    }
    ell(20, 51, 1.3, 1.3, "L");
    xf(0, 0, 0, 0, 0);
    // こする線
    if (Math.abs(dy) >= 1) {
      line(59, 28, 63, 27, "4"); line(58, 33, 62, 34, "4"); line(54, 36, 56, 39, "4");
    }
    if (f % 24 < 6) sparkle(24, 24, 2 + (f % 24 > 2 ? 1 : 0), "o", "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return back_scratcher_16bit;
}
]);
