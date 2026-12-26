window.pixelBatch("5161-hi",[
function(){
const curling_broom_hi = (() => {
  // 氷を掃くブラシ　12fps・36コマ
  const S = 76, N = 36, OX = 4, OY = 4;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const POLE = M(["#8a1c2c", "#c8303c", "#f05a4c", "#ff9c80"], "soft", 0.02);
  const HEAD = M(["#1c3a70", "#2c5cac", "#4a88dc", "#8cc0f8"], "soft", 0.04);
  const GRIP = M(["#1c1830", "#3a3454", "#6a6488"], "leather");
  const JOINT = M(["#4a5270", "#8a94b4", "#d0d8ec", "#ffffff"], "metal");
  const ICE = ramp(["#5a90d0", "#7aaede", "#bfe6fa", "#e8fbff"]);
  const ice = layer(() => {
    ell(34, 55, 31, 10, (nx, ny, d, x, y, px, py) => {
      let v = 0.68 - nx * 0.1 - ny * 0.22;
      if (ny > 0.55) v = 0.32 - nx * 0.06;
      else if (d > 0.82 && ny < 0) v += 0.2;
      v += (vn(x * 0.16 + y * 0.12, y * 0.7) - 0.5) * 0.24;
      return pick(ICE, v, px, py);
    });
    for (const [x, y, l] of [[9, 55, 7], [46, 60, 9], [22, 61, 6], [52, 50, 7], [14, 50, 5]]) { line(x, y, x + l, y, "#ffffff", 0.6); line(x + 1, y + 1.1, x + l - 2, y + 1.1, "#8cc4ea", 0.4); }
    for (const [x, y, l] of [[28, 48, 9], [38, 63, 8], [6, 57, 4]]) line(x, y, x + l, y - 1.4, "#e8fbff", 0.35);
  });
  const bodyL = layer(() => {
    part(() => {
      poly([17, 45, 41, 45, 44, 49.4, 14, 49.4], M(["#2c5cac", "#4a88dc", "#8cc0f8", "#c8e4ff"], "soft", 0.12, 1.2));
      box(14, 50, 31, 3, HEAD);
    });
    line(17.4, 45.6, 40.6, 45.6, "#d8ecff", 0.5);
    for (const x of [17, 41.4]) { dot(x, 51.4, 0.8, "#d0d8ec"); }
    line(22, 51.4, 36, 51.4, "#8cc0f8", 0.7);
  });
  const bristles = [-1, 1].map((dir) => layer(() => {
    for (let i = 0; i < 30; i++) {
      const x = 15 + i, bend = -dir * (i % 2 ? 1 : 2);
      line(x, 53, x + bend, 55.4 + (i % 3 === 0 ? 0 : 1), i % 3 === 0 ? "#c89440" : i % 3 === 1 ? "#f0c46c" : "#ffe4a4", 1.05);
    }
    for (let i = 1; i < 30; i += 3) line(15 + i, 53.6, 15 + i - dir * 1.2, 55.6, "#a87428", 0.35);
    line(14.6, 53.2, 44.4, 53.2, "#8a5a18", 0.6);
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const s = Math.sin(ph * 4);
    const hx = 30 + Math.round(s * 7);
    const dir = Math.cos(ph * 4) > 0 ? 1 : -1;
    draw(ice);
    line(hx - 14, 57, hx + 14, 57, "#8cc4ea", 0.6); line(hx - 10, 59, hx + 10, 59, "#8cc4ea", 0.6);
    for (let i = 1; i <= 3; i++) line(hx - dir * (15 + i * 2), 51 + i * 1.5, hx - dir * (19 + i * 2), 51 + i * 1.5, "#ffffff", 0.6);
    draw(bodyL, hx - 30, 0);
    draw(bristles[dir < 0 ? 0 : 1], hx - 30, 0);
    const tx = 56 + Math.round(s * 3), ty = 6;
    part(() => seg(hx + 1, 44, tx, ty, 2.3, POLE));
    line(hx + 0.4, 43, tx - 0.8, ty, "#ffb8a0", 0.45);
    part(() => { ell(hx + 1, 45, 4.1, 2.9, JOINT); });
    dot(hx + 1, 44.6, 0.9, "#4a5270");
    const at = (u) => [hx + 1 + (tx - hx - 1) * u, 44 + (ty - 44) * u];
    for (const u of [0.6, 0.94]) {
      const a = at(u - 0.07), b = at(u + 0.07);
      part(() => seg(a[0], a[1], b[0], b[1], 2.9, GRIP));
      for (let k = 1; k < 5; k++) {
        const p = at(u - 0.07 + k * 0.028);
        line(p[0] - 2.4, p[1] - 0.8, p[0] + 2.2, p[1] + 1.2, "#1c1830", 0.4);
      }
    }
    sheen(2, 45, 66, 66, 36 + f * 60 / N, 2.4, 0.6);
    for (let i = 0; i < 28; i++) {
      const t = ((f * 3 + i * 7) % 27) / 27;
      const side = i % 2 ? 1 : -1;
      const x = hx + side * (11 + t * (6 + i % 5));
      const y = 54 - Math.sin(t * Math.PI) * (4 + i % 7 * 1.4);
      const c = i % 3 ? "#ffffff" : "#9cd4f8";
      fx(x, y, c, t < 0.5 ? 1.8 : 1);
      if (t < 0.4) fx(x, y + 1, "#7ab8ec", 1);
    }
    const t = f % 18;
    if (t < 9) spark(12, 44, t < 3 || t > 5 ? 2 : 3.2, "#8cd0ff");
    else spark(58, 40, t < 12 || t > 14 ? 2 : 3.2, "#8cd0ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return curling_broom_hi;
},
function(){
const rose_quartz_hi = (() => {
  // 紅水晶の原石　12fps・48コマ
  const S = 72, N = 48, OX = 2, OY = 2;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const QC = ["#9c4c74", "#c46c94", "#e58cae", "#f7afc6", "#ffd0dc", "#fff0f4"];
  const QR = ramp(QC);
  const ROCK = M(["#3c3048", "#594a66", "#7c6c88", "#a294a8"], "stone", 0.02, 2);
  // 結晶1本: 根元から先端へ向かう角柱
  function crystal(bx, by, tx, ty, w) {
    part(() => {
      const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const P = (u, v) => [bx + ux * u + nx * v, by + uy * u + ny * v];
      const top = len - w * 0.9;
      const face = (list, base) => {
        const p = [];
        for (const q of list) p.push(...P(q[0], q[1]));
        poly(p, (lx, ly, x, y, edge) => {
          const u = (lx - bx) * ux + (ly - by) * uy, v = (lx - bx) * nx + (ly - by) * ny;
          let val = base + (u / len - 0.5) * 0.22;
          // 内側の筋
          const vein = Math.sin(v * 2.1 + vn(u * 0.18, v * 0.4) * 6 + u * 0.22);
          val += vein > 0.86 ? 0.14 : vein < -0.9 ? -0.09 : 0;
          val += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.2;
          if (edge < 0.55) val += 0.12;
          return pick(QR, val, x, y);
        });
      };
      face([[0, -w], [top, -w], [top + 2, -w * 0.3], [0, -w * 0.3]], 0.7);
      face([[0, -w * 0.3], [top + 2, -w * 0.3], [top + 1, w * 0.45], [0, w * 0.45]], 0.54);
      face([[0, w * 0.45], [top + 1, w * 0.45], [top - 1, w], [0, w]], 0.32);
      face([[top, -w], [len, 0], [top + 2, -w * 0.3]], 0.86);
      face([[top + 2, -w * 0.3], [len, 0], [top + 1, w * 0.45]], 0.68);
      face([[top + 1, w * 0.45], [len, 0], [top - 1, w]], 0.46);
      const a = P(1, -w * 0.3), b = P(top + 2, -w * 0.3), c = P(2, w * 0.45), d = P(top + 1, w * 0.45), e = P(len - 0.3, 0);
      line(a[0], a[1], b[0], b[1], "#fff0f4", 0.45);
      line(b[0], b[1], e[0], e[1], "#fff0f4", 0.45);
      line(c[0], c[1], d[0], d[1], "#e58cae", 0.4);
      line(d[0], d[1], e[0], e[1], "#ffd0dc", 0.35);
      const i = P(top * 0.14, w * 0.72), j = P(top * 0.6, w * 0.72);
      line(i[0], i[1], j[0], j[1], "#e58cae", 0.4);
    });
  }
  const SPEC = [[27, 50, 10, 21, 6], [42, 50, 58, 17, 6.5], [34, 50, 33, 4, 10], [46, 54, 62, 39, 5], [24, 54, 6, 41, 5], [30, 56, 22, 34, 5.5], [40, 56, 46, 30, 5]];
  const stone = layer(() => {
    for (const s of SPEC) crystal(s[0], s[1], s[2], s[3], s[4]);
    part(() => poly([9, 55, 17, 50, 26, 55, 34, 51, 43, 56, 52, 50, 61, 55, 58, 62, 40, 65, 20, 64, 12, 61], ROCK));
    for (const [p, q] of [[[17, 50.6], [19, 58]], [[34, 51.6], [32, 60]], [[52, 50.6], [49, 59]], [[26, 55], [28, 63]], [[43, 56], [44, 63]]]) line(p[0], p[1], q[0], q[1], "#3c3048", 0.45);
    for (const [x, y] of [[17, 55], [33, 58], [50, 55], [43, 61], [24, 60], [55, 59], [13, 59]]) { poly([x - 1.4, y, x, y - 1.8, x + 1.4, y, x, y + 1.2], M(["#c46c94", "#f7afc6", "#fff0f4"], "flat", 0, 0.8)); }
  });

  function scene(f) {
    const ph = f * TAU / N;
    const glow = (Math.sin(ph * 2) + 1) / 2;
    draw(stone);
    // 内側を走る光
    for (const k of [0, 1, 2]) {
      const s = SPEC[k];
      const u0 = 0.14 + 0.1 * k, u1 = u0 + 0.18 + 0.32 * glow;
      const at = (u) => [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u];
      const a = at(u0), b = at(Math.min(0.78, u1));
      line(a[0], a[1], b[0], b[1], glow > 0.5 ? "#ffffff" : "#ffd0dc", 0.55);
    }
    sheen(2, 2, 66, 52, 20 + f * 80 / N, 3, 0.5);
    const spots = [[31, 15], [53, 28], [14, 29], [44, 40], [25, 43], [58, 43]];
    const k = (f / 8) | 0, t = f % 8;
    const r = [1, 2, 3, 4.4, 4.4, 3, 2, 1][t];
    spark(spots[k][0], spots[k][1], r, "#ffe6a0");
    const o = spots[(k + 3) % 6];
    if (t < 4) spark(o[0] + 3, o[1] - 2, 1.4, "#ffc4d8");
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return rose_quartz_hi;
},
function(){
const rebar_bundle_hi = (() => {
  // 鉄筋の束　12fps・48コマ
  const S = 76, N = 48, OX = 4, OY = 4;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const BAR = M(["#4a1c16", "#763020", "#a04a2a", "#c66c3c", "#eaa06a"], "stone", 0.01);
  const CAP = M(["#763020", "#a04a2a", "#c66c3c", "#eaa06a"], "stone", 0);
  const STEEL = M(["#59627c", "#8c96ac", "#c8d0e2", "#ffffff"], "metal", 0.04);
  const HOT = M(["#ffb02e", "#ffe27a", "#fff8d0", "#ffffff"], "flat", 0.12);
  const WIRE = M(["#4a5068", "#8c96b0", "#dce4f4", "#ffffff"], "metal", 0.08);
  const HAM = M(["#5a3418", "#a86e32", "#e8b468"], "woodv");
  const ends = [[13, 49], [24, 51], [35, 53], [18.5, 40], [29.5, 42], [24, 31]];
  const DX = 30, DY = -15;
  const order = [3, 5, 4, 0, 1, 2];
  function rod(i, on) {
    const [x0, y0] = ends[i];
    return layer(() => {
      part(() => seg(x0, y0, x0 + DX, y0 + DY, 5.1, BAR));
      for (let u = 0.2; u < 0.95; u += 0.12) {
        const x = x0 + DX * u, y = y0 + DY * u;
        curve([x - 1.6, y - 4.2, x + 0.8, y - 1.6, x + 1.8, y + 2.6], 0.55, hex("#4a1c16"));
        curve([x - 0.4, y - 4.4, x + 2, y - 1.8, x + 3, y + 2.2], 0.4, hex("#d8844c"));
      }
      line(x0 + 4, y0 - 5.4, x0 + DX - 2, y0 + DY - 3.6, "#f4b888", 0.4);
      part(() => ell(x0, y0, 5.1, 5.3, CAP));
      ell(x0, y0, 3.6, 3.8, on ? HOT : STEEL);
      area(x0 - 3, y0 - 3, x0 + 3, y0 + 3, (lx, ly) => {
        const d = Math.hypot(lx - x0, (ly - y0) * 0.95);
        return d > 1.7 && d < 2.2 ? hex(on ? "#ffd040" : "#8c96ac") : 0;
      });
      dot(x0 + 0.7, y0 + 0.7, 0.8, on ? "#ffb02e" : "#59627c");
      dot(x0 - 1.4, y0 - 1.6, 0.6, "#ffffff");
    });
  }
  const rods = ends.map((e, i) => [rod(i, false), rod(i, true)]);
  const ties = layer(() => {
    for (const u of [0.34, 0.74]) {
      const at = (i) => [ends[i][0] + DX * u, ends[i][1] + DY * u];
      const a = at(0), t = at(5), c = at(2);
      part(() => {
        curve([a[0] - 1, a[1] + 5, a[0] - 3.4, a[1] - 3, a[0] - 2, a[1] - 5.6, t[0] - 2, t[1] - 6, t[0] + 3, t[1] - 5.4, c[0] + 4, c[1] - 3], 0.75, WIRE);
        curve([a[0] + 0.4, a[1] + 5, a[0] - 1.8, a[1] - 3, a[0] - 0.4, a[1] - 5, t[0] - 0.4, t[1] - 4.8, t[0] + 2.4, t[1] - 4, c[0] + 2.8, c[1] - 2.4], 0.55, WIRE);
      });
      part(() => { curve([t[0], t[1] - 6, t[0] - 1.4, t[1] - 8, t[0] - 2, t[1] - 10.4], 0.7, WIRE); curve([t[0] + 1, t[1] - 6, t[0] + 2.4, t[1] - 8.4, t[0] + 4.4, t[1] - 9], 0.65, WIRE); dot(t[0] + 0.4, t[1] - 6.4, 1.2, "#8c96b0"); });
    }
  });
  const hammer = layer(() => {
    const hx = 21, hy = 30;
    part(() => seg(hx - 7, hy - 14, hx - 1, hy - 2, 2.2, HAM));
    line(hx - 7.6, hy - 12.6, hx - 3.6, hy - 4.4, "#ffd8a0", 0.4);
    part(() => seg(hx - 4, hy + 2, hx + 2, hy - 4, 3.1, WIRE));
    line(hx - 5, hy - 0.6, hx - 0.6, hy + 3.4, "#4a5068", 0.5);
    line(hx - 0.4, hy - 5, hx + 3.8, hy - 1.2, "#4a5068", 0.5);
  });

  function scene(f) {
    const lit = f >= 12 && f < 36 ? ((f - 12) / 4) | 0 : -1;
    const push = f === 9 ? 2 : f === 10 ? 3 : f === 11 ? 1 : 0;
    for (const i of [2, 1, 0, 4, 3, 5]) {
      const on = lit === order.indexOf(i);
      draw(rods[i][on ? 1 : 0], i === 5 ? push : 0, i === 5 ? -push * 0.5 : 0);
    }
    draw(ties);
    let gap = 10;
    if (f < 6) gap = 12;
    else if (f < 9) gap = [9, 5, 1][f - 6];
    else if (f < 16) gap = [2, 3, 4, 6, 8, 9, 10][f - 9];
    else if (f > 40) gap = 10 + Math.min(2, f - 40);
    const hx = ends[5][0] - 3 - gap * 0.7, hy = ends[5][1] - 1 - gap * 0.3;
    draw(hammer, hx - 21, hy - 30);
    sheen(6, 20, 66, 60, 26 + f * 80 / N, 2.2, 0.4);
    if (lit >= 0) { const [x, y] = ends[order[lit]]; spark(x - 2, y - 3, 3.4, "#ffd54a"); }
    if (f >= 9 && f < 13) {
      const [x, y] = ends[5];
      for (const [a, b, c, d] of [[-8, -3, -13, -4], [-3, -9, -4, -14], [3, -9, 6.4, -14]]) line(x + a, y + b, x + c, y + d, "#ffb428", 1.1);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return rebar_bundle_hi;
},
function(){
const lace_fabric_hi = (() => {
  // 花模様のレース生地　12fps・48コマ
  const S = 72, N = 48, OX = 2, OY = 2;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const LC = ["#8c90b4", "#bcc0da", "#e2e4f2", "#ffffff"];
  const LR = ramp(LC);
  const WD = M(["#7a4a20", "#a86e32", "#d29a50", "#f0c478"], "wood", 0.04);
  const HOLE = hex("#4a3c68"), THREAD = hex("#9498bc"), WHITE = hex("#ffffff");
  const rod = layer(() => part(() => seg(6, 12, 62, 12, 3, WD)));
  const roll = layer(() => {
    part(() => area(12, 4, 56, 20.5, (x, y, px, py) => {
      if (x < 12 || x > 55.5 || y < 3.6 || y > 20.4) return 0;
      const u = (y - 3.6) / 16.8;
      let v = u < 0.3 ? 0.62 + u : u < 0.6 ? 0.92 - (u - 0.3) * 0.7 : 0.71 - (u - 0.6) * 1.35;
      v += (((px >> 1) + (py >> 1)) & 1 ? 0.025 : -0.025);
      return pick(LR, v, px, py);
    }));
    for (let x = 16; x < 54; x += 5.4) {
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5; dot(x + 1 + Math.cos(a) * 2, 11.4 + Math.sin(a) * 2, 0.7, THREAD); }
      dot(x + 1, 11.4, 0.9, HOLE);
      line(x + 3, 6.6, x + 5, 5.4, THREAD, 0.45); line(x + 3, 17, x + 5, 15.6, THREAD, 0.45);
    }
    line(12, 17.8, 55, 17.8, "#8c90b4", 0.45);
    part(() => ell(12, 12, 3.6, 8.6, (nx, ny, d, x, y, px, py) => d < 0.25 ? sh(WD, 0.5 + ny * 0.3, x, y, px, py) : pick(LR, 0.78 - ny * 0.25 - (Math.abs(d - 0.55) < 0.07 ? 0.2 : 0), px, py)));
    part(() => ell(56, 12, 3.6, 8.6, (nx, ny, d, x, y, px, py) => pick(LR, 0.46 - ny * 0.3 - nx * 0.1, px, py)));
    part(() => { ell(6, 12, 3.1, 5.1, WD); ell(62, 12, 3.1, 5.1, WD); });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const wave = (y) => Math.sin(y * 0.22 - ph) * Math.min(1, (y - 18) / 20) * 3.5;
    const edgeL = (y) => 17 - (y - 18) * 0.24 + wave(y);
    const edgeR = (y) => 51 + (y - 18) * 0.22 + wave(y + 5);
    const bottom = (x) => 58 + Math.sin(x * 0.12 - ph) * 2.5 + Math.abs(Math.sin((x + 1) * Math.PI / 8)) * 3.5;
    draw(rod);
    part(() => {
      area(2, 17, 66, 66, (x, y, px, py) => {
        if (y < 17) return 0;
        const a = edgeL(y), b = edgeR(y);
        if (x < a || x > b || y > bottom(x)) return 0;
        const u = (x - a) / (b - a);
        const fold = Math.sin(u * 11 + (y - 18) * 0.06 - ph);
        let v = 0.7 + fold * 0.2 - (u - 0.5) * 0.12 - (y < 22 ? (22 - y) * 0.06 : 0);
        // 網目の織り
        const net = ((px % 4 === 0) || (py % 4 === 0)) ? 0.05 : -0.04;
        v += y > 23 ? net : 0;
        if (x - a < 1 || b - x < 1 || bottom(x) - y < 1) v += 0.16;
        return pick(LR, v, px, py);
      });
    });
    const flower = (x, y) => {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.5;
        const cx = x + Math.cos(a) * 3.6, cy = y + Math.sin(a) * 3.6;
        dot(cx + 0.5, cy + 0.6, 1.5, WHITE);
        dot(cx, cy, 1.4, HOLE);
        dot(cx - 0.3, cy - 0.3, 0.6, "#6a5c8c");
      }
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; dot(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 0.4, THREAD); }
      dot(x, y, 1.4, "#e8b84a"); dot(x - 0.4, y - 0.4, 0.55, "#fff0a0");
    };
    const leaf = (x, y, d) => {
      const tx = x + 6 * d, ty = y - 3.6, mx = x + 3 * d, my = y - 1.8;
      poly([x, y, mx - 0.8 * d, my - 1.6, tx, ty, mx + 0.8 * d, my + 1.6], () => HOLE);
      line(x, y, tx, ty, THREAD, 0.35);
      curve([x, y + 1, mx + 0.8 * d, my + 2.4, tx + 0.6 * d, ty + 0.6], 0.3, WHITE);
    };
    for (const [bx, by] of [[24, 29], [44, 33], [31, 44], [53, 49], [15, 49]]) flower(bx + wave(by + 2) * 0.9, by + Math.sin(bx * 0.2 - ph));
    for (const [bx, by, d] of [[32, 34, 1], [44, 46, -1], [20, 41, -1], [38, 53, 1], [52, 38, 1], [25, 55, -1]]) leaf(bx + wave(by) * 0.9, by + Math.sin(bx * 0.2 - ph), d);
    for (let x = 7; x <= 62; x += 4) {
      const y = 56 + Math.sin(x * 0.12 - ph) * 2.5;
      if (x > edgeL(y) + 1 && x < edgeR(y) - 1) { dot(x, y, 1.05, HOLE); dot(x + 1.2, y + 0.6, 0.45, THREAD); dot(x, y - 2.6, 0.45, THREAD); }
    }
    draw(roll);
    sheen(12, 4, 56, 20, 16 + f * 56 / N, 2.4, 0.6);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % N) / N;
      const y = 22 + t * 36;
      const x = k ? edgeR(y) - 1 : edgeL(y) + 1;
      spark(x, y, f % 8 < 4 ? 2.2 : 3.2, "#ffd86a");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return lace_fabric_hi;
},
function(){
const chopstick_rest_hi = (() => {
  // 動物の箸置き　12fps・48コマ
  const S = 74, N = 48, OX = 3, OY = 3;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const RAB = M(["#a8a4c4", "#ccc8e0", "#eeecf8", "#ffffff"], "soft", 0.08);
  const PINK = M(["#e07890", "#ffa8b8", "#ffd0d8"], "soft");
  const RED = M(["#7a1020", "#b81c2c", "#e83c38", "#ff8070"], "soft");
  const TRAY = M(["#1e3458", "#2c4c7c", "#4470a8", "#76a4d4"], "stone", 0);
  const tray = layer(() => {
    part(() => ell(34, 55, 30, 8.2, TRAY));
    ell(34, 53, 25, 4.6, (nx, ny, d, x, y, px, py) => sh(TRAY, ny < -0.2 ? 0.22 + d * 0.1 : 0.46 + ny * 0.2, x, y, px, py));
    curve([8, 56.6, 16, 60.4, 34, 62.4, 52, 60.4, 60, 56.6], 0.3, hex("#76a4d4"));
    for (const [x, y] of [[13, 58.4], [23, 60.4], [34, 61], [45, 60.4], [55, 58.4]]) {
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; dot(x + Math.cos(a) * 1.3, y + Math.sin(a) * 0.9, 0.6, "#dceaff"); }
      dot(x, y, 0.5, "#ffd54a");
    }
    curve([9, 52.6, 18, 48.8, 30, 47.6], 0.35, hex("#a8ccf0"));
  });
  const bodyL = layer(() => {
    part(() => ell(58, 39, 6.1, 6.1, RAB));
    for (const [x, y] of [[60, 36], [62, 40], [58, 42]]) curve([x - 1.6, y, x, y + 1.2, x + 1.6, y], 0.25, hex("#ccc8e0"));
    part(() => ell(39, 42, 21, 12.1, RAB));
    part(() => ell(49, 45, 10.1, 8.6, RAB));
    part(() => { ell(46, 52, 8.1, 3.1, RAB); ell(27, 51.5, 6.1, 3.1, RAB); ell(16, 52, 6.1, 3.1, RAB); });
    for (const x of [14, 25, 44]) { line(x, 51.6, x, 54, "#a8a4c4", 0.35); line(x + 2.6, 51.8, x + 2.6, 54.2, "#a8a4c4", 0.35); }
  });
  const ears = {};
  function ear(tw) {
    return ears[tw] || (ears[tw] = layer(() => {
      part(() => seg(25, 30, 36 + tw * 0.5, 14 - tw, 3.7, M(["#a8a4c4", "#ccc8e0", "#eeecf8"], "soft"), 3.4));
      seg(28, 27, 35 + tw * 0.5, 17 - tw, 1.3, PINK, 1);
      part(() => seg(19, 29, 22 + tw, 9 + Math.abs(tw) * 0.5, 4.3, RAB, 3.8));
      seg(20, 25, 22 + tw * 0.9, 12 + Math.abs(tw) * 0.5, 1.7, PINK, 1.2);
    }));
  }
  const heads = [0, 1].map((blink) => layer(() => {
    part(() => ell(20, 39, 13.1, 11.6, RAB));
    for (const ex of [15, 25]) {
      if (blink) curve([ex - 2, 38.6, ex, 39.8, ex + 2, 38.6], 0.4, hex("#8a1c30"));
      else {
        ell(ex, 39, 1.5, 2.3, M(["#5a0c20", "#a01c34", "#d84860"], "soft"));
        dot(ex - 0.45, 38, 0.65, "#ffffff"); dot(ex + 0.5, 40.2, 0.35, "#ffc0cc");
      }
    }
    for (const ex of [11.5, 28.5]) ell(ex, 43, 1.9, 1.2, PINK);
    ell(19.5, 43.3, 1.6, 1.1, M(["#b84060", "#e0607c", "#ff9cae"], "soft"));
    curve([17, 46.4, 18.4, 46.6, 19.5, 44.8, 20.6, 46.6, 22, 46.4], 0.3, hex("#8a6c8c"));
    for (const s of [-1, 1]) for (const dy of [-0.4, 1.4]) line(19.5 + s * 6, 44.4 + dy * 0.6, 19.5 + s * 10.4, 43.8 + dy * 1.4, "#b8b4d0", 0.25);
  }));
  const sticks = {};
  function chop(bob) {
    return sticks[bob] || (sticks[bob] = layer(() => {
      for (const [ox, oy] of [[-1, -6], [2, 0]]) {
        const x0 = 30 + ox, y0 = 40 + oy + bob, x1 = 63 + ox, y1 = 22 + oy + bob * 1.6;
        const at = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
        part(() => seg(x0, y0, x1, y1, 0.95, RED, 1.75));
        line(x0 + 3, y0 - 2.4, x1 - 2, y1 - 0.7, "#ffb0a0", 0.3);
        for (const [u, w] of [[0.8, 0.7], [0.86, 0.35]]) {
          const p = at(u);
          line(p[0] - 0.8, p[1] - 1.4, p[0] + 0.8, p[1] + 1.4, "#ffd54a", w);
        }
        const q = at(0.93);
        dot(q[0], q[1], 0.6, "#ffd54a");
      }
    }));
  }

  function scene(f) {
    const t = f % 24;
    const tw = t < 12 ? 0 : [0, 2, 4, 2, -1, 1, 0, 0, 0, 0, 0, 0][t - 12];
    const bob = t < 14 ? 0 : [-2, -4, -3, -1, 0, -1, 0, 0, 0, 0][t - 14];
    draw(tray);
    draw(bodyL);
    draw(ear(tw));
    draw(heads[t >= 6 && t < 9 ? 1 : 0]);
    draw(chop(bob));
    if (t >= 14 && t < 18) { line(62, 30, 65.4, 32, "#ffb428", 0.9); line(56, 36, 58.4, 39.4, "#ffb428", 0.9); }
    if (t >= 13 && t < 17) { line(8, 15, 11, 18, "#ffb428", 0.9); line(12, 9, 13, 13, "#ffb428", 0.9); }
    sheen(6, 46, 64, 64, 30 + f * 56 / N, 1.8, 0.45);
    spark(31, 34, t < 3 ? 2.4 : 0, "#bcd8ff");
    if (f >= 30 && f < 38) spark(62, 50, f < 32 || f > 35 ? 1.4 : 2.6, "#bcd8ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return chopstick_rest_hi;
},
function(){
const shampoo_hat_hi = (() => {
  // シャンプーハット　12fps・36コマ
  const S = 74, N = 36, OX = 3, OY = 3;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const YEL = ramp(["#a86a0c", "#d8940c", "#fcc018", "#ffdc44", "#fff49c"]);
  const FOAM = M(["#a8c4e8", "#d4e6fa", "#f4faff", "#ffffff"], "flat", 0.1);
  const DROP = M(["#2c78c8", "#58b4f0", "#b8e8ff", "#ffffff"], "flat", 0.02);
  const HOLE = M(["#3a2440", "#5c3a58", "#8a6080"], "soft");
  const cx = 34, cy = 40;
  const brim = layer(() => {
    part(() => area(2, 20, 66, 62, (x, y, px, py) => {
      const dx = (x - cx) / 29, dy = (y - cy) / 16, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
      const edge = 0.9 + 0.1 * Math.abs(Math.sin(a * 4));
      if (d <= edge) {
        let v = 0.64 - dx * 0.14 - dy * 0.16;
        if (d > edge - 0.14) v += dy < -0.3 ? 0.22 : 0.1;
        else if (d > edge - 0.24) v -= 0.13;
        const rib = Math.abs(Math.sin(a * 4));
        if (d > 0.55 && rib < 0.14) v -= 0.14;
        else if (d > 0.55 && rib < 0.3) v += 0.09;
        const gx = dx + 0.45, gy = dy + 0.45;
        if (gx * gx + gy * gy < 0.05) v += 0.16;
        return pick(YEL, v, px, py);
      }
      const yy = (y - 3 - cy) / 16;
      if (Math.hypot(dx, yy) <= 0.9 + 0.1 * Math.abs(Math.sin(Math.atan2(yy, dx) * 4))) return pick(YEL, 0.28 - dx * 0.16, px, py);
      return 0;
    }));
    part(() => ell(cx, cy - 1, 13.6, 7.6, (nx, ny, d, x, y, px, py) => pick(YEL, 0.56 + ny * 0.34 - nx * 0.12, px, py)));
    part(() => ell(cx, cy - 1, 10, 5.1, (nx, ny, d, x, y, px, py) => sh(HOLE, 0.3 + ny * 0.35 + d * 0.1, x, y, px, py)));
  });
  const PUFFS = [[21, 33, 6.5], [46, 33, 6], [28, 29, 8], [39, 28, 8.5], [34, 21, 7.5], [33, 34, 6.5], [42, 35, 4.5], [25, 36, 4]];
  const puffs = PUFFS.map(([x, y, r]) => layer(() => {
    ell(x, y, r, r * 0.85, (nx, ny, d, lx, ly, px, py) => {
      let v = 0.72 - nx * 0.22 - ny * 0.32 + (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2;
      if (d > 0.75 && ny > 0.3) v += 0.12;
      return sh(FOAM, v, lx, ly, px, py);
    });
    for (const [dx, dy, br] of [[-0.35, -0.3, 0.2], [0.4, 0.15, 0.13], [-0.1, 0.45, 0.1]]) {
      const bx = x + dx * r, by = y + dy * r, s = br * r;
      curve([bx - s, by, bx - s * 0.4, by + s * 0.8, bx + s * 0.6, by + s * 0.7, bx + s, by - s * 0.1], 0.25, hex("#b8d4f4"));
      dot(bx - s * 0.3, by - s * 0.3, 0.45, "#ffffff");
    }
  }));
  const drop = layer(() => {
    ell(20, 20.4, 1.9, 2.2, DROP);
    poly([18.4, 19.4, 20, 16.6, 21.6, 19.4], DROP);
    dot(19.3, 19.9, 0.55, "#ffffff");
  });
  const bubbles = [2, 3].map((r) => layer(() => {
    ell(20, 20, r, r, FOAM);
    dot(20 - r * 0.35, 20 - r * 0.35, r * 0.26, "#ffffff");
    curve([20 + r * 0.7, 20 - r * 0.1, 20 + r * 0.45, 20 + r * 0.5, 20 - r * 0.1, 20 + r * 0.72], 0.28, hex("#d8b8f0"));
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const bump = Math.sin(ph * 2) * 0.9;
    draw(brim);
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 9) % 18) / 18;
      const a = 0.25 + (i % 8) * 0.38;
      const s = i < 8 ? 1 : -1;
      const x = cx + Math.cos(a) * (16 + t * 12), y = cy + Math.sin(a) * s * (9 + t * 6);
      if (s > 0 || Math.abs(Math.cos(a)) > 0.6) {
        line(x - Math.cos(a) * 1.6, y - Math.sin(a) * s, x, y, "#8ad0f8", 0.8);
        dot(x, y + 0.4, 0.85, "#58b4f0"); dot(x - 0.25, y, 0.4, "#ffffff");
      }
    }
    for (const [x, y, o] of [[9, 45, 0], [19, 54, 12], [34, 58, 24], [49, 54, 6], [59, 45, 18]]) {
      const t = ((f + o) % 18) / 18;
      draw(drop, x - 20, y + t * 8 - 20);
    }
    PUFFS.forEach((p, i) => draw(puffs[i], 0, (i % 2 ? bump : -bump) * 0.6));
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 9) % 36) / 36;
      const x = [17, 49, 25, 43][i] + Math.sin(t * 9 + i) * 2, y = 6 + t * (i < 2 ? 22 : 12);
      draw(bubbles[i % 2], x - 20, y - 20);
    }
    sheen(3, 34, 65, 60, 36 + f * 56 / N, 2, 0.5);
    if (f % 12 < 6) spark(56, 29, f % 12 < 3 ? 2 : 3.2, "#ffd84a");
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return shampoo_hat_hi;
},
function(){
const food_cover_net_hi = (() => {
  // 折りたたみ蠅帳　12fps・48コマ
  const S = 74, N = 48, OX = 3, OY = 3;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const NC = ["#1c4890", "#2c6cc0", "#4c98e4", "#90ccff"];
  const NET = M(NC, "soft", 0.04);
  const PLATE = M(["#8a90b0", "#b8bed8", "#e4e8f6", "#ffffff"], "soft", 0.05);
  const RICE = M(["#b8b4c8", "#dcdae8", "#f8f8ff", "#ffffff"], "stone", 0.08, 2.6);
  const NORI = M(["#101c18", "#1c3428", "#2c5040"], "stone");
  const KNOB = M(["#a81c2c", "#e83c40", "#ff8c78"], "soft");
  const WING = M(["#a8c0e8", "#dcecff", "#ffffff"], "flat", 0.1);
  const FLY = M(["#1c1828", "#342c48", "#5c5478"], "fur");
  const cx = 33;
  const plate = layer(() => {
    part(() => ell(cx, 56, 27, 7.6, PLATE));
    ell(cx, 55, 20, 4.6, (nx, ny, d, x, y, px, py) => sh(PLATE, ny < -0.1 ? 0.34 : 0.62, x, y, px, py));
    curve([10, 58.4, 18, 61.4, 33, 62.4, 48, 61.4, 56, 58.4], 0.5, hex("#2c6cc0"));
    const onigiri = (x, y) => {
      part(() => poly([x - 2.4, y - 12, x + 2.4, y - 12, x + 9, y - 0.6, x + 7.8, y + 3, x - 7.8, y + 3, x - 9, y - 0.6], RICE));
      for (let i = 0; i < 16; i++) {
        const gx = x - 6 + hs(i, x) * 12, gy = y - 9 + hs(x, i) * 10;
        if (Math.abs(gx - x) < (gy - y + 13) * 0.55) line(gx, gy, gx + 0.9, gy + 0.3, "#c8c4d8", 0.45);
      }
      part(() => box(x - 3, y - 3, 7, 6, NORI));
    };
    onigiri(25, 51); onigiri(42, 51);
  });
  const domes = {};
  function dome(o) {
    const key = Math.round(o * 100);
    return domes[key] || (domes[key] = layer(() => {
      const base = 53 - (1 - o) * 2, rx = 12 + o * 17, ry = 33 - o * 8;
      const top = base - ry;
      area(cx - rx - 1, top - 1, cx + rx + 1, base, (x, y, px, py) => {
        const nx = (x - cx) / rx, ny = (y - base) / ry, d = nx * nx + ny * ny;
        if (d > 1 || y > base) return 0;
        const lat = Math.asin(cl(nx / Math.sqrt(Math.max(0.02, 1 - ny * ny)), -1, 1));
        const rib = Math.abs(lat / 0.52 - Math.round(lat / 0.52)) * 0.52 * rx * Math.cos(lat) * Math.sqrt(Math.max(0, 1 - ny * ny)) < 0.55;
        const v = 0.56 - nx * 0.34 - ny * 0.14;
        if (rib) return pick(NET.r, v + 0.14, px, py);
        if (d > 0.88) return pick(NET.r, nx + ny < -0.6 ? 0.82 : v - 0.08, px, py);
        const gx = nx + 0.45, gy = ny + 0.62;
        if (o < 0.5) return (px + py) % 3 ? 0 : pick(NET.r, v, px, py);
        return (px + py) % 8 === 0 || (px - py + 800) % 8 === 0 ? pick(NET.r, v + 0.04 + (gx * gx + gy * gy < 0.07 ? 0.34 : 0), px, py) : 0;
      });
      part(() => box(cx - rx - 1, base - 1, rx * 2 + 3, 3, NET));
      line(cx - rx, base - 1, cx + rx, base - 1, "#c4e4ff", 0.4);
      for (let k = -0.8; k <= 0.81; k += 0.4) dot(cx + k * rx, base + 0.4, 0.45, "#1c4890");
    }));
  }
  const knobs = [0, 3].map((pull) => layer(() => {
    part(() => ell(cx, 30, 3.6, 2.6, NET));
    curve([cx, 28, cx - 0.4, 26.5 - pull * 0.5, cx + 1, 25 - pull], 0.4, hex("#f4d488"));
    part(() => ell(cx + 1, 23 - pull, 2.7, 2.7, KNOB));
    dot(cx + 0.2, 22 - pull, 0.6, "#ffffff");
  }));
  const fly = [0, 1].map((flap) => layer(() => {
    part(() => { ell(18, 17 + flap, 2.6, 2.1, WING); ell(23, 17 + flap, 2.6, 2.1, WING); });
    line(17, 17.6 + flap, 19, 17 + flap, "#a8c0e8", 0.25); line(24, 17.6 + flap, 22, 17 + flap, "#a8c0e8", 0.25);
    part(() => ell(20, 20, 3.1, 2.6, FLY));
    ell(18, 19.2, 1.1, 1.2, KNOB); dot(17.7, 18.8, 0.35, "#ffffff");
    for (const k of [-1, 0.6, 2]) line(20 + k, 22, 19.4 + k * 1.3, 24, "#1c1828", 0.35);
  }));

  function scene(f) {
    let o = 1;
    if (f >= 8 && f < 16) o = 1 - (f - 7) / 8;
    else if (f >= 16 && f < 22) o = 0;
    else if (f >= 22 && f < 30) o = (f - 21) / 8;
    else if (f >= 30 && f < 34) o = [1.08, 1.05, 0.97, 1][f - 30];
    const base = 53 - (1 - o) * 2, top = base - (33 - o * 8);
    draw(plate);
    const net = dome(o);
    net.eat = new Int32Array(0); // 網目の隙間は塗らず、中のおにぎりを透かす
    draw(net);
    const pull = f >= 6 && f < 24 ? 3 : 0;
    draw(knobs[pull ? 1 : 0], 0, top - 30);
    sheen(3, 18, 63, 54, 28 + f * 64 / N, 2, 0.6);
    let x, y;
    if (f < 30) { const t = f / 30; x = 56 - Math.sin(t * Math.PI) * 4 + Math.sin(t * 31) * 2.5; y = 14 + t * 10 + Math.sin(t * 23) * 3; }
    else if (f < 34) { const t = (f - 30) / 4; x = 56 - t * 5; y = 24 + t * 8; }
    else { const t = (f - 34) / 14; x = 51 + t * 5 + Math.sin(t * Math.PI) * 4; y = 32 - t * 18 - Math.sin(t * Math.PI) * 8; }
    draw(fly[f % 2], x - 20, y - 20);
    if (f >= 33 && f < 38) { line(x - 7, y - 2, x - 10, y - 4, "#ffb428", 0.9); line(x - 6, y + 3, x - 9.4, y + 4, "#ffb428", 0.9); line(x - 1, y - 7, x - 2, y - 10, "#ffb428", 0.9); }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return food_cover_net_hi;
},
function(){
const sword_rain_hi = (() => {
  // 降る光の剣陣　12fps・50コマ
  const S = 76, N = 50, OX = 4, OY = 4;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const GC = ["#a86408", "#d89410", "#fcc42c", "#ffe468", "#fffbd0"];
  const GOLD = M(GC, "soft", 0.08, 1);
  const GR = ramp(GC);
  const WRAP = M(["#7a3c08", "#a86408", "#d89410"], "cloth");
  const cx = 34, rr = 23;
  function ring(x, y, r, th, c, c2) {
    const a = hex(c), b = hex(c2);
    area(x - r, y - r * 0.4 - 1, x + r, y + r * 0.4 + 1, (lx, ly) => {
      const d = Math.hypot((lx - x) / r, (ly - y) / (r * 0.4));
      return d <= 1 && d > 1 - th / r ? (ly < y ? a : b) : 0;
    });
  }
  const floor = layer(() => {
    ring(cx, 54, 26.5, 2.6, "#d89410", "#ffe468");
    ring(cx, 54, 19, 2, "#a86408", "#d89410");
    ring(cx, 54, 13, 1, "#d89410", "#fcc42c");
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24;
      line(cx + Math.cos(a) * 20.4, 54 + Math.sin(a) * 8.1, cx + Math.cos(a + 0.09) * 23, 54 + Math.sin(a + 0.09) * 9.1, "#d89410", 0.5);
    }
  });
  const sword = layer(() => {
    const x = 34, y = 30;
    part(() => {
      poly([x - 3.2, y - 14, x + 4.2, y - 14, x + 4.2, y + 3, x + 0.5, y + 9.4, x - 3.2, y + 3], (lx, ly, px, py, edge) => {
        const s = lx - (x + 0.5);
        let v = s < 0 ? 0.86 : 0.55;
        if (edge < 0.7) v = s < 0 ? 1 : 0.36;
        v += (ly - y) * -0.006;
        return pick(GR, v, px, py);
      });
      line(x + 0.5, y - 13, x + 0.5, y + 6, "#ffffff", 0.55);
      line(x + 1.4, y - 12, x + 1.4, y + 4, "#d89410", 0.4);
      poly([x - 7.4, y - 18.4, x - 4, y - 16, x + 5, y - 16, x + 8.4, y - 18.4, x + 6.2, y - 13, x - 5.2, y - 13], GOLD);
      box(x - 1, y - 20, 3, 5, WRAP);
      for (let k = 0; k < 3; k++) line(x - 1.4, y - 19.6 + k * 1.5, x + 2, y - 18.8 + k * 1.5, "#ffe468", 0.4);
      ell(x + 0.5, y - 21.2, 2.5, 2.4, GOLD);
    });
    ell(x + 0.5, y - 14.8, 1.5, 1.5, M(["#1868a8", "#40c8f0", "#c8f8ff"], "soft"));
    dot(x, y - 15.3, 0.45, "#ffffff");
  });

  function scene(f) {
    draw(floor);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + f * TAU / 6 / N;
      const x = cx + Math.cos(a) * 24.8, y = 54 + Math.sin(a) * 9.9;
      dot(x, y, 1.2, "#fff6b0"); dot(x, y, 0.55, "#ffffff");
    }
    const at = (x, y, clipY, glow) => {
      draw(sword, x - 34, y - 30, clipY);
      if (glow) spark(x + 0.5, y - 21, 2.4, "#ffe468");
    };
    const list = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5;
      list.push({ i, x: Math.round(cx + Math.cos(a) * rr * 0.95), gy: Math.round(54 + Math.sin(a) * 7), hy: Math.round(33 + Math.sin(a) * 7) });
    }
    list.sort((a, b) => a.gy - b.gy);
    for (const s of list) {
      const t = (f - s.i * 10 + N) % N;
      const bob = Math.sin(f * Math.PI * 4 / 25 + s.i) * 1.2;
      if (t < 4) {
        const y = s.hy + (s.gy - 4 - s.hy) * [0.15, 0.4, 0.7, 1][t];
        for (const [dx, c] of [[-3, "#ffe468"], [0.5, "#fff6b0"], [4, "#fcc42c"]]) line(s.x + dx, Math.max(3, y - 31), s.x + dx, Math.max(6, y - 23), c, 0.7);
        at(s.x, y, s.gy, false);
      } else if (t < 18) {
        at(s.x, s.gy - 4, s.gy, false);
        line(s.x - 4, s.gy, s.x + 5, s.gy, "#fff6b0", 0.8);
        const k = t - 4;
        if (k < 8) {
          ring(s.x, s.gy, 4 + k * 1.2, 2, "#fff6b0", "#ffffff");
          if (k < 4) {
            spark(s.x, s.gy, 5 - k, "#ffe468");
            for (const d of [-1, 1]) { fx(s.x + d * (5 + k * 2), s.gy - 3 - k * 2, "#fff6b0"); fx(s.x + d * (3 + k), s.gy - 6 - k * 2, "#fcc42c"); }
          }
        }
      } else if (t < 22) {
        if (t % 2 === 0) at(s.x, s.gy - 4, s.gy, false);
        for (let k = 0; k < 4; k++) fx(s.x - 3 + k * 2, s.gy - 8 - (t - 18) * 4 - k % 2 * 5, "#ffe468");
      } else if (t < 28) {
        if (t % 2 === 1 || t > 25) at(s.x, s.hy + bob, undefined, t > 25);
      } else {
        at(s.x, s.hy + bob, undefined, t > 40);
      }
    }
    sheen(3, 6, 65, 56, 14 + f * 90 / N, 2.4, 0.7);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return sword_rain_hi;
},
function(){
const butterfly_light_hi = (() => {
  // 光の蝶の群舞　12fps・48コマ
  const S = 72, N = 48, OX = 2, OY = 2;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const WC = ["#2c6cd0", "#48a4f4", "#84d4ff", "#c8f2ff", "#ffffff"];
  const WR = ramp(WC);
  const flies = {};
  // 1匹分（大きさ s・開き open・向き dir は段階化して作り置き）
  function fly(s, open, dir) {
    const key = s + "_" + open + "_" + dir;
    return flies[key] || (flies[key] = layer(() => {
      const x = 34, y = 34, w = s * (0.35 + 0.65 * open / 4);
      part(() => {
        for (const d of [-1, 1]) {
          const wing = (ex, ey, rx, ry, base) => {
            ell(ex, ey, rx, ry, (nx, ny, q, lx, ly, px, py) => {
              const r = Math.hypot(lx - x, ly - y) / (s * 1.25);
              let v = base - r * 0.55 + (d * dir > 0 ? -0.08 : 0.04);
              if (q > 0.66) v = 0.24 + (ny < 0 && d * dir < 0 ? 0.18 : 0);
              const vein = Math.sin(Math.atan2(ly - y, (lx - x) * d) * 9);
              if (vein > 0.86 && q <= 0.66) v += 0.18;
              return pick(WR, v, px, py);
            });
          };
          wing(x + d * w * 0.62, y - s * 0.3, w * 0.68, s * 0.62, 0.98);
          wing(x + d * w * 0.45, y + s * 0.42, w * 0.45, s * 0.42, 0.9);
        }
      });
      for (const d of [-1, 1]) {
        dot(x + d * w * 0.9, y - s * 0.55, 0.55, "#ffffff");
        dot(x + d * w * 0.62, y + s * 0.52, 0.5, "#ffffff");
        curve([x + d * 0.4, y - 0.6, x + d * w * 0.5, y - s * 0.34, x + d * w * 0.85, y - s * 0.46], 0.22, hex("#ffffff"));
      }
      seg(x, y - s * 0.42, x, y + s * 0.6, s * 0.11 + 0.2, M(["#1c2458", "#2a3c80", "#6c88d0"], "soft"), 0.35);
      dot(x, y - s * 0.55, s * 0.1 + 0.35, "#e8faff");
      for (const d of [-1, 1]) {
        curve([x + d * 0.5, y - s * 0.65, x + d * s * 0.22, y - s * 0.92, x + d * s * 0.4, y - s * 0.98], 0.22, hex("#3c58b0"));
        dot(x + d * s * 0.42, y - s * 0.98, 0.4, "#c8f2ff");
      }
    }));
  }
  const pos = (u) => {
    const a = u * Math.PI * 4;
    return [34 + Math.sin(a) * (20 - u * 6), 56 - u * 45 + Math.cos(a) * 3, Math.cos(a)];
  };

  function scene(f) {
    const list = [];
    for (let i = 0; i < 6; i++) {
      const u = ((f / N) + i / 6) % 1;
      const [x, y, depth] = pos(u);
      const fade = Math.min(1, u / 0.12, (1 - u) / 0.12);
      list.push({ i, u, x, y, depth, s: (7.5 + depth * 3) * (0.45 + 0.55 * fade) });
    }
    list.sort((a, b) => a.depth - b.depth);
    for (const b of list) {
      for (let k = 1; k <= 8; k++) {
        const u = b.u - k * 0.02;
        if (u < 0) continue;
        const [x, y] = pos(u);
        const j = ((k * 7 + b.i * 3 + (f >> 1)) % 5) - 2;
        const c = k < 3 ? "#d8f8ff" : k < 5 ? "#78ccff" : "#4894ec";
        fx(x + j, y + 5 + ((k + f) % 3), c, k < 3 ? 1.5 : k < 6 ? 1 : 0.6);
      }
      const open = Math.round(Math.abs(Math.cos((f + b.i * 3) * Math.PI / 4)) * 4);
      const s = Math.max(3, Math.round(b.s));
      draw(fly(s, open, b.x > 34 ? 1 : -1), b.x - 34, b.y - 34);
    }
    const spots = [[11, 14], [57, 22], [14, 48], [55, 52], [33, 8], [60, 38]];
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 24;
      if (t < 8) spark(spots[k][0], spots[k][1], t < 2 || t > 5 ? 1.4 : 2.6, "#78ccff");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return butterfly_light_hi;
},
function(){
const fireboat_hi = (() => {
  // 放水する消防艇　12fps・48コマ
  const S = 74, N = 48, OX = 3, OY = 3;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const RC = ["#70101c", "#a41c28", "#d8303a", "#f46050", "#ff9c84"];
  const RR = ramp(RC);
  const RED = M(RC, "soft");
  const WHITE = M(["#8c94b4", "#bcc6de", "#e8eef8", "#ffffff"], "soft", 0.06);
  const BRASS = M(["#8a5a0c", "#d89c1c", "#ffdc64", "#fff6c0"], "metal", 0.04);
  const GLASS = M(["#163c78", "#2c5ca8", "#70bcec", "#b8e8ff"], "soft");
  const WATER = M(["#2c78d0", "#58b4f0", "#a8e4ff", "#ffffff"], "flat", 0.04);
  const SEA = ramp(["#163c78", "#2058a0", "#3480c8", "#70bcec"]);
  const tower = layer(() => {
    part(() => {
      for (const [a, b] of [[27.4, 30.4], [36.8, 33.6]]) seg(a, 40, b, 17, 1.05, RED);
      for (let y = 20; y < 40; y += 5) { line(29, y, 35, y + 4, "#f46050", 0.7); line(35, y, 29, y + 4, "#a41c28", 0.7); line(29.4, y, 34.6, y, "#d8303a", 0.7); }
    });
    part(() => box(27, 16, 11, 3, WHITE));
    for (let x = 27; x <= 37; x += 2.5) line(x, 14.4, x, 16, "#e8eef8", 0.45);
    line(27, 14.4, 37, 14.4, "#e8eef8", 0.45);
    part(() => { seg(32, 16, 28, 13, 1.9, BRASS); seg(32, 16, 36, 13, 1.9, BRASS); });
  });
  const cabin = layer(() => {
    part(() => { box(38, 33, 17, 10, WHITE); box(36, 31, 21, 3, RED); });
    for (const x of [40, 45, 50]) {
      part(() => box(x, 36, 4, 4, GLASS));
      line(x, 38, x + 2, 36, "#e8f8ff", 0.45);
    }
    part(() => { box(44, 26, 4, 5, RED); box(43.6, 27, 4.8, 1, M(["#14101e", "#2a2438", "#504868"], "flat")); });
    part(() => { seg(14, 41, 16, 30, 1.6, WHITE); seg(14, 30, 19, 28, 2.1, BRASS); seg(52, 33, 54, 31, 1.6, BRASS); });
  });
  const hull = layer(() => {
    part(() => poly([4, 40, 16, 43, 58, 43, 66, 39, 62, 54, 57, 60, 16, 60, 10, 53], (x, y, px, py, edge) => {
      let v = 0.7 - (x - 34) * 0.006 - (y - 40) * 0.012;
      if (edge < 0.7 && y < 44) v += 0.25;
      if (y >= 49 && y < 51.4) return pick(WHITE.r, 0.82 - (x - 34) * 0.006, px, py);
      if (y < 45) v += 0.16;
      else if (y > 55) v -= 0.22;
      if (Math.abs(y - 55) < 0.3 || Math.abs(y - 45) < 0.3) v -= 0.2;
      return pick(RR, v, px, py);
    }));
    for (let x = 13; x < 60; x += 4) dot(x, 57.2, 0.4, "#f46050");
    for (const x of [20, 30, 40, 50]) {
      part(() => ell(x, 46.5, 2, 2, BRASS));
      ell(x, 46.5, 1.2, 1.2, GLASS); dot(x - 0.5, 46, 0.45, "#ffffff");
    }
    part(() => box(5, 38, 6, 2, RED));
  });
  function jet(f, x0, y0, x1, y1, h, w) {
    const at = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - h * 4 * u * (1 - u)];
    part(() => {
      const pts = [];
      for (let i = 0; i <= 14; i++) pts.push(...at(i / 14));
      curve(pts, w, WATER, w * 1.15);
    });
    for (let i = 0; i < 16; i++) {
      const u = ((i * 2.75 + (f % 8) * 0.69) % 44) / 44;
      const a = at(u), b = at(Math.min(1, u + 0.035));
      line(a[0], a[1] - 0.3 + (i % 3 - 1) * w * 0.5, b[0], b[1] - 0.3 + (i % 3 - 1) * w * 0.5, i % 2 ? "#ffffff" : "#d8f4ff", 0.6);
    }
    for (let i = 0; i < 7; i++) {
      const t = ((f + i * 4) % 12) / 12;
      const x = x1 + (i - 3) * 1.2 * (0.4 + t), y = y1 + t * 6 - Math.sin(t * Math.PI) * 3;
      fx(x, y, i % 2 ? "#a8e4ff" : "#58b4f0", 1.4 - t);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.sin(ph * 2) * 1.5;
    jet(f, 16, 27 + bob, 7, 40, 17, 1.4);
    jet(f, 30, 14 + bob, 8, 22, 8, 1.6);
    jet(f, 32, 14 + bob, 57, 20, 9, 1.6);
    jet(f, 52, 33 + bob, 62, 43, 14, 1.3);
    draw(tower, 0, bob);
    draw(cabin, 0, bob);
    draw(hull, 0, bob);
    part(() => area(2, 53, 66, 66, (x, y, px, py) => {
      const top = 57 + Math.sin(x * 0.45 - ph * 4) * 1.6;
      if (y < top || Math.hypot((x - 34) / 32, (y - 56) / 9.5) > 1) return 0;
      const d = y - top;
      let v = d < 1 ? 0.98 : d < 2.6 ? 0.72 : 0.5 - (y - 60) * 0.05;
      const r = Math.sin(x * 0.7 + Math.sin(y * 0.9) * 2 - ph * 4);
      v += d > 2 && r > 0.8 ? 0.18 : d > 2 && r < -0.85 ? -0.14 : 0;
      return pick(SEA, v, px, py);
    }));
    for (const [x, y] of [[12, 62], [28, 63], [46, 61], [56, 62]]) { const o = Math.sin(ph * 2 + x) * 2; line(x + o, y, x + o + 4, y, "#a8e4ff", 0.6); }
    for (let i = 0; i < 12; i++) {
      const x = 8 + i * 4.8;
      fx(x, 56 + Math.sin(x * 0.45 - ph * 4) * 1.6, "#ffffff", i % 3 ? 0.8 : 1.3);
    }
    if (f % 24 < 10) spark(50, 26 + bob, f % 24 < 3 || f % 24 > 6 ? 1.4 : 2.6, "#ffdc64");
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return fireboat_hi;
}
]);
