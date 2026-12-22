window.pixelBatch("3721-mono",[
function(){
const bugle_mono = (() => {
  // 信号ラッパ 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S), col = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    mask.fill(0); col.fill(0); cur.fill(0);

    const lift = sin((t / N) * PI * 2);
    const ang = -0.10 - Math.max(0, lift) * 0.14;
    const ca = cos(ang), sa = sin(ang);
    const ox = 78, oy = 71;

    function pLoc(u, v, c) {
      const x = R(ox + u * ca - v * sa), y = R(oy + u * sa + v * ca);
      if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) { mask[y * S + x] = 1; col[y * S + x] = c; }
    }
    function pScr(x, y, c) {
      x = R(x); y = R(y);
      if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) { mask[y * S + x] = 1; col[y * S + x] = c; }
    }

    // Back coiled brass tubing loop
    for (let u = -34; u <= 18; u += 0.6) for (let v = -2; v <= 26; v += 0.6) {
      const d = Math.hypot((u + 8) / 24.5, (v - 11.2) / 13.2);
      if (d >= 0.52 && d <= 1.0) {
        const bx = R(u + 80), by = R(v + 80);
        let c = bay(bx, by) < 5 ? 2 : 1;
        if (v > 16 || d > 0.88) c = bay(bx, by) < 10.5 ? 2 : 1;
        else if (v < 7 && d < 0.78) c = bay(bx, by) < 2 ? 2 : 1;
        if (Math.abs(v - 1) < 2.2 && u > -21 && u < 4) c = 1;
        pLoc(u, v, c);
      }
    }

    // Small cup mouthpiece at left end
    for (let u = -62; u <= -51; u += 0.6) {
      const hw = u < -58 ? 7.5 : 4.2 + (u + 58) * 0.22;
      for (let v = -hw; v <= hw; v += 0.6) {
        pLoc(u, v - 4.2, v < -hw * 0.3 ? 1 : (v > hw * 0.4 ? (bay(R(u + 80), R(v + 80)) < 10 ? 2 : 1) : (bay(R(u + 80), R(v + 80)) < 4 ? 2 : 1)));
      }
    }

    // Main horizontal conical brass tube flaring right into wide classic bell
    for (let u = -51; u <= 57; u += 0.6) {
      let hw = 5.5 + ((u + 51) / 108) * 4.8;
      if (u > 17) {
        const k = (u - 17) / 40;
        hw = 9.0 + k * k * 22.5;
      }
      for (let v = -hw; v <= hw; v += 0.6) {
        const bx = R(u + 80), by = R(v + 80);
        let c = bay(bx, by) < 4.5 ? 2 : 1;
        if (v > hw * 0.45) c = bay(bx, by) < 10.5 ? 2 : 1;
        else if (v > hw * 0.15) c = bay(bx, by) < 7 ? 2 : 1;
        else if (v < -hw * 0.60 && u > -30 && u < 48) c = 1;
        else if (v < -hw * 0.35) c = bay(bx, by) < 1.8 ? 2 : 1;
        if (u > 53) c = v < -4 ? 1 : (v > 10 ? (bay(bx, by) < 7 ? 2 : 1) : (bay(bx, by) < 2 ? 2 : 1));
        pLoc(u, v - 4.2, c);
      }
    }

    // Dark recessed right-facing bell opening ellipse
    for (let v = -29; v <= 29; v += 0.6) for (let u = 50; u <= 60; u += 0.6) {
      const d = Math.hypot((u - 56) / 4.6, v / 27);
      if (d <= 0.86) pLoc(u, v - 4.2, d > 0.66 ? (bay(R(u + 80), R(v + 80)) < 11 ? 2 : 1) : 2);
    }

    // Red braided ornamental cord wrapping coiled loop (crisp hatched band)
    for (let u = -17; u <= 9; u += 0.6) {
      const wrap = (R(u + 34) % 6) < 2;
      for (let dv = -1.5; dv <= 2.5; dv += 0.6) {
        pLoc(u, 0.5 + dv, wrap ? 1 : (bay(R(u + 80), R(dv + 80)) < 11.5 ? 2 : 1));
        pLoc(u, 22 + dv, wrap ? 1 : (bay(R(u + 80), R(dv + 80)) < 11.5 ? 2 : 1));
      }
    }

    // Twisted hanging cords & chunky swinging tassels
    const tx = R(ox + (-4) * ca - 25 * sa);
    const ty = R(oy + (-4) * sa + 25 * ca);
    const swing = sin((t / N) * PI * 2 - 0.8) * 6.8;
    for (let k = 0; k < 2; k++) {
      const rx0 = tx + (k === 0 ? -10 : 10);
      const len = k === 0 ? 23 : 29;
      for (let s = 0; s <= len; s++) {
        const px0 = R(rx0 + swing * (s / len));
        const py0 = ty + s;
        for (let dx = -1; dx <= 2; dx++) pScr(px0 + dx, py0, ((s >> 1) + dx) & 1 ? 2 : (bay(px0, py0) < 9 ? 2 : 1));
      }
      const bx = R(rx0 + swing), by = ty + len;
      for (let dy = 0; dy <= 11; dy++) {
        const hw = dy < 4 ? 2.8 : 5.2;
        for (let dx = -R(hw); dx <= R(hw); dx++) {
          const fringe = dy > 7 && (Math.abs(dx) & 1);
          pScr(bx + dx, by + dy, fringe ? 2 : (dx < -1 && dy < 6 ? 1 : (bay(bx + dx, by + dy) < 9.5 ? 2 : 1)));
        }
      }
    }

    // Thick 3px black outer silhouette outline
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      let edge = false;
      for (let oy0 = -3; oy0 <= 3 && !edge; oy0++)
        for (let ox0 = -3; ox0 <= 3; ox0++)
          if (ox0 * ox0 + oy0 * oy0 <= 9 && !mask[(y + oy0) * S + (x + ox0)]) { edge = true; break; }
      cur[i] = edge ? 2 : col[i];
    }

    // Rim sparkle glint on raised golden bell edge
    const gPhase = t % 16;
    if (gPhase < 6) {
      const gx = R(ox + 55 * ca - (-27) * sa);
      const gy = R(oy + 55 * sa + (-27) * ca);
      const r = gPhase >= 1 && gPhase <= 4 ? 6 : 3;
      for (let i = -r - 1; i <= r + 1; i++) {
        const p = (xx, yy, c) => { if (xx >= 0 && yy >= 0 && xx < S && yy < S) cur[yy * S + xx] = c; };
        p(gx + i, gy - 1, 2); p(gx + i, gy + 1, 2); p(gx - 1, gy + i, 2); p(gx + 1, gy + i, 2);
      }
      for (let i = -r; i <= r; i++) {
        const p = (xx, yy, c) => { if (xx >= 0 && yy >= 0 && xx < S && yy < S) cur[yy * S + xx] = c; };
        p(gx + i, gy, 1); p(gx, gy + i, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bugle_mono;
},
function(){
const didgeridoo_mono = (() => {
  // ディジュリドゥ 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S), col = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  const cx = 78, cy = 78, ang = -PI / 4;
  const ca = cos(ang), sa = sin(ang);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    mask.fill(0); col.fill(0); cur.fill(0);
    const pulseU = 55 - (t / N) * 118;
    const lowVib = (t % 2 === 0 ? 1 : -1) * 1.6;

    for (let u = -63; u <= 63; u += 0.6) {
      const k = (u + 63) / 126;
      const hw = 17.5 - k * 8.0 + sin(u * 0.08) * 1.1;
      const vibV = k < 0.35 ? lowVib * (1 - k / 0.35) : 0;
      for (let v = -hw; v <= hw; v += 0.6) {
        const x = R(cx + u * ca - (v + vibV) * sa);
        const y = R(cy + u * sa + (v + vibV) * ca);
        if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) continue;
        let c = bay(x, y) < (v > hw * 0.45 ? 13 : v < -hw * 0.65 ? 4 : v < -hw * 0.3 ? 7 : 10) ? 2 : 1;
        if (u > 57.5) {
          // Beeswax mouthpiece collar at top-right
          c = v < -2 ? 1 : (v > 4 ? (bay(x, y) < 11 ? 2 : 1) : (bay(x, y) < 3.5 ? 2 : 1));
        } else if (u < -57.5) {
          // Wide lower bore opening cavity
          c = Math.abs(v) < hw * 0.68 ? 2 : (v < 0 ? 1 : (bay(x, y) < 11 ? 2 : 1));
        } else {
          // Crisp aboriginal-inspired dot-painted bands with travelling bright pulse!
          const band = Math.abs((u + 50) % 21);
          const near = Math.abs(u - pulseU) < 9.5;
          const vSlot = Math.abs(R(v * 0.35));
          if (band < 2.8 && vSlot % 2 === 0 && Math.abs(v) < hw - 2) {
            c = near ? 1 : (Math.abs((R(v) + 20) % 5) < 3 ? 1 : c);
          } else if (band >= 6 && band < 8.5) {
            c = near ? 1 : (bay(x, y) < 3.5 ? 2 : 1);
          } else if (band >= 11.5 && band < 14.0 && Math.abs(v) < hw - 3) {
            const dot = (R(v + 30) % 6) < 3;
            if (dot) c = near ? 1 : 1;
          } else if (band >= 16.8 && band < 19.0 && Math.abs(v) < hw - 4) {
            if ((R(v + 24) % 4) < 2) c = 1;
          }
        }
        mask[y * S + x] = 1; col[y * S + x] = c;
      }
    }

    // Thick 3px outer outline
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      let edge = false;
      for (let oy0 = -3; oy0 <= 3 && !edge; oy0++)
        for (let ox0 = -3; ox0 <= 3; ox0++)
          if (ox0 * ox0 + oy0 * oy0 <= 9 && !mask[(y + oy0) * S + (x + ox0)]) { edge = true; break; }
      cur[i] = edge ? 2 : col[i];
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return didgeridoo_mono;
},
function(){
const bandoneon_mono = (() => {
  // バンドネオン 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const stretch = R(sin((t / N) * PI * 2) * 7.5);
    const halfW = 21 + stretch;
    const cx = 78;
    const folds = 6;
    const bxL = cx - halfW, bxR = cx + halfW;

    // Central crimson pleated bellows expanding & contracting
    const bellows = mk(bxL, 38, bxR, 118, (x, y) => {
      const u = (x - bxL) / Math.max(1, bxR - bxL);
      const wave = sin(u * folds * PI * 2);
      const amp = Math.abs(wave) * 3.0;
      return y >= 43 - amp && y <= 113 + amp;
    });
    put(bellows, (x, y) => {
      const u = (x - bxL) / Math.max(1, bxR - bxL);
      const wave = sin(u * folds * PI * 2);
      const amp = Math.abs(wave) * 3.0;
      const y0 = 43 - amp, y1 = 113 + amp;
      if (y <= y0 + 5 || y >= y1 - 5) return wave > 0 ? 1 : D(9)(x, y);
      if (wave < -0.25) return D(12.5)(x, y);
      if (wave > 0.35) return y < 70 ? 1 : D(4.5)(x, y);
      return D(8)(x, y);
    }, 3);

    // Left & right black-and-gold framed wooden endboxes
    const activeBtn = Math.floor((t / N) * 8);
    const boxW = 36;
    for (const side of [-1, 1]) {
      const x0 = side === -1 ? bxL - boxW + 2 : bxR - 2;
      put(rr(x0, 36, boxW, 84, 5), (x, y) => {
        const dx = x - x0, dy = y - 36;
        const border = dy <= 6 || dy >= 77 || dx <= 5 || dx >= boxW - 6;
        if (border) return (dy <= 6 || (side === -1 ? dx <= 5 : dx >= boxW - 6)) ? 1 : D(5)(x, y);
        const fil = dy === 11 || dy === 72 || dx === 9 || dx === boxW - 10;
        if (fil) return 1;
        if (dy < 20) return D(8)(x, y);
        if (dy > 62) return D(13.5)(x, y);
        return D(11.5)(x, y);
      }, 3);

      // 3x4 grid of ivory pearl buttons pressing sequentially
      const cols = side === -1 ? [x0 + 11, x0 + 19, x0 + 26] : [x0 + 10, x0 + 17, x0 + 25];
      let idx = 0;
      for (let r = 0; r < 4; r++) {
        const by = 52 + r * 15;
        for (const colX of cols) {
          const down = (side === -1 && idx % 8 === activeBtn) || (side === 1 && (idx + 4) % 8 === activeBtn);
          put(ell(colX, by + (down ? 1 : 0), 3, 3), down ? D(8) : 1, 1);
          idx++;
        }
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bandoneon_mono;
},
function(){
const concertina_mono = (() => {
  // コンサティーナ 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }

  function drawHexPanel(cx, cy, rx, ry, isLeft) {
    const m = mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dy) / ry;
      const hw = u < 0.5 ? rx : rx * (1 - (u - 0.5) * 1.15);
      return Math.abs(dx) <= hw && Math.abs(dy) <= ry;
    });
    put(m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dy) / ry;
      const hw = u < 0.5 ? rx : rx * (1 - (u - 0.5) * 1.15);
      const edge = Math.abs(dx) > hw - 4 || Math.abs(dy) > ry - 4;
      if (edge) return (dy < 0 && (isLeft ? dx < 0 : dx > 0)) ? 1 : D(11)(x, y);
      const dist = Math.hypot(dx / (rx * 0.65), dy / (ry * 0.65));
      if (dist > 0.70 && dist < 0.86) return dy < 0 ? 1 : D(4)(x, y);
      if (dist < 0.45 && (Math.abs(dx) <= 2 || Math.abs(dy) <= 2 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 2)) return 2;
      return D(dy < -8 ? 5 : dy > 12 ? 10 : 7.5)(x, y);
    }, 3);
    // 8 ivory pearl buttons arranged in hexagonal pattern
    const btns = [[-13, -11], [-13, 0], [-13, 11], [10, -11], [10, 0], [10, 11], [-2, -19], [-2, 18]];
    for (const [bx, by] of btns) put(ell(cx + bx, cy + by, 3, 3), 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const stretch = sin((t / N) * PI * 2) * 7.2;
    const halfSpan = 18 + R(stretch);
    const cx = 78, cy = 78, folds = 5;
    const bxL = cx - halfSpan, bxR = cx + halfSpan;

    // Dark pleated hexagonal bellows
    const bellows = mk(bxL, cy - 42, bxR, cy + 42, (x, y) => {
      const u = (x - bxL) / Math.max(1, bxR - bxL);
      const wave = sin(u * folds * PI * 2);
      const ry = 36 + wave * 3.0;
      return Math.abs(y - cy) <= ry;
    });
    put(bellows, (x, y) => {
      const u = (x - bxL) / Math.max(1, bxR - bxL);
      const wave = sin(u * folds * PI * 2);
      const dy = y - cy;
      if (Math.abs(dy) === 19 || Math.abs(dy) === 0) return wave > 0.1 ? 1 : 2;
      if (wave < -0.25) return D(14)(x, y);
      if (wave > 0.35) return dy < 0 ? 1 : D(6)(x, y);
      return D(10)(x, y);
    }, 3);

    drawHexPanel(bxL - 10, cy, 24, 39, true);
    drawHexPanel(bxR + 10, cy, 24, 39, false);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return concertina_mono;
},
function(){
const timpani_mono = (() => {
  // ティンパニ 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  const cx = 78;
  // Black metal tripod struts, brace ring & foot pedal plate
  put(rect(41, 100, 9, 32), D(13), 2);
  put(rect(106, 100, 9, 32), D(13), 2);
  put(rect(74, 112, 8, 20), D(13), 2);
  put(rr(39, 123, 78, 9, 2), (x, y) => y < 126 ? D(4)(x, y) : D(13)(x, y), 2);
  put(rr(69, 130, 26, 7, 2), (x, y) => y < 133 ? 1 : D(10)(x, y), 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    const ringRadius = (t % 12) * 3.1;
    const bounce = (t < 3 || (t >= 12 && t < 15)) ? 2 : 0;
    const gleamShift = sin((t / N) * PI * 2) * 5.2;

    // Gleaming copper hemispherical kettle bowl
    const kettle = mk(22, 48, 134, 116, (x, y) => {
      if (y < 49 || y > 115) return false;
      const k = (y - 49) / 66;
      const rx = 54 * Math.sqrt(Math.max(0, 1 - k * k * 0.92));
      return Math.abs(x - cx) <= rx;
    });
    put(kettle, (x, y) => {
      const k = (y - 49) / 66;
      const rx = Math.max(1, 54 * Math.sqrt(Math.max(0, 1 - k * k * 0.92)));
      const dx = x - cx, u = dx / rx;
      // Shifting vertical specular reflection bar across copper bowl
      if (Math.abs(dx - (-19 + gleamShift)) < 3.6 && k < 0.56 && k > 0.14) return 1;
      if (Math.abs(dx - (-19 + gleamShift)) < 8.0 && k < 0.72 && k > 0.08) return D(1.8)(x, y);
      if (u > 0.45 || k > 0.78) return D(11)(x, y);
      if (u < -0.18 && k < 0.72) return D(4.5)(x, y);
      return D(7.5)(x, y);
    }, 3);

    // Black counterhoop rim wrapping top of kettle
    const hoop = mk(20, 44 + bounce, 136, 74 + bounce, (x, y) => {
      const dx = x - cx, dy = y - (49 + bounce);
      return Math.hypot(dx / 55, dy / 19.5) <= 1.0 && dy >= -4;
    });
    put(hoop, (x, y) => y > 60 + bounce ? D(14)(x, y) : D(10)(x, y), 3);

    // 5 brass tuning lugs with T-handles
    for (const lx of [-47, -26, 0, 26, 47]) {
      const ly = 49 + R(Math.sqrt(Math.max(0, 1 - (lx / 55) ** 2)) * 17) + bounce;
      put(rect(cx + lx - 3, ly - 2, 7, 15), (x, y) => x < cx + lx ? 1 : D(6)(x, y), 2);
      fr(cx + lx - 5, ly - 4, 11, 3, 2);
      fr(cx + lx - 4, ly - 3, 9, 1, 1);
    }

    // Wide oval white calfskin drumhead rippling outward from center strike
    const head = mk(26, 26 + bounce, 130, 64 + bounce, (x, y) =>
      Math.hypot((x - cx) / 51, (y - (45 + bounce)) / 17) <= 1.0);
    put(head, (x, y) => {
      const dx = x - cx, dy = y - (45 + bounce);
      const d = Math.hypot(dx / 51, dy / 17);
      if (d > 0.86) return D(4)(x, y);
      if (bounce && d < 0.28) return D(6)(x, y);
      const distPx = Math.hypot(dx, dy * 2.8);
      if (Math.abs(distPx - ringRadius) < 3.6 && distPx < 41) return D(5.5)(x, y);
      if (Math.abs(distPx - (ringRadius - 5.5)) < 2.6 && distPx < 41) return D(2.5)(x, y);
      return 1;
    }, 3);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timpani_mono;
},
function(){
const marimba_mono = (() => {
  // マリンバ 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  // Frame legs, crossbar & caster wheels
  put(rect(18, 50, 8, 76), (x, y) => x < 21 ? D(8)(x, y) : D(13)(x, y), 2);
  put(rect(130, 50, 8, 76), (x, y) => x < 133 ? D(8)(x, y) : D(13)(x, y), 2);
  put(rect(22, 102, 112, 6), D(13), 2);
  put(rr(16, 122, 12, 8, 3), D(13), 2);
  put(rr(128, 122, 12, 8, 3), D(13), 2);
  // Dark wooden rail frame behind bars
  put(rect(21, 50, 114, 14), D(11), 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;
    const active = Math.floor((t / N) * 10);

    // Curved row of 10 hanging silver resonator pipes underneath bars
    for (let i = 0; i < 10; i++) {
      const px0 = 26 + i * 10.6;
      const pipeLen = R(66 - i * 4.5 + sin(i * 0.5) * 2.6);
      const isLit = i === active;
      put(rect(R(px0), 61, 8, pipeLen), (x, y) => {
        if (isLit) return x < R(px0) + 5 ? 1 : D(4)(x, y);
        return x < R(px0) + 3 ? 1 : (x < R(px0) + 5 ? D(3)(x, y) : D(9)(x, y));
      }, 2);
    }

    // Back upper row of rosewood accidental bars
    for (let i = 0; i < 9; i++) {
      if (i === 2 || i === 6) continue;
      const bx = R(29 + i * 10.6);
      const len = 21 - i * 0.9;
      const lit = i === active && t % 2 === 0;
      const by = 38 - R(len * 0.35) + (lit ? 2 : 0);
      put(rr(bx, by, 7, 16, 1), (x, y) => lit ? 1 : (x < bx + 3 ? D(7)(x, y) : D(12)(x, y)), 2);
    }

    // Front main row of 10 rosewood tone bars vibrating sequentially
    for (let i = 0; i < 10; i++) {
      const bx = R(24 + i * 10.6);
      const barH = 26 - R(i * 0.75);
      const isHit = i === active;
      const vibY = isHit ? (t % 2 === 0 ? 2 : -2) : 0;
      put(rr(bx, 47 + vibY, 9, barH, 1), (x, y) => {
        if (isHit) return y < 51 + vibY ? 1 : D(3)(x, y);
        if (y < 51 + vibY) return D(3)(x, y);
        if (x > bx + 5 || y > 47 + barH - 4 + vibY) return D(11)(x, y);
        return D(7.5)(x, y);
      }, 2);
      // Ivory cord pin dots
      fr(bx + 3, 52 + vibY, 2, 2, 1);
      fr(bx + 3, 47 + barH - 6 + vibY, 2, 2, 1);
    }

    // Horizontal front wooden rail
    put(rect(18, 59, 120, 7), (x, y) => y < 62 ? D(4)(x, y) : D(11)(x, y), 2);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marimba_mono;
},
function(){
const tubularbells_mono = (() => {
  // チューブラーベル 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  // Tall black concert chime stand frame
  put(rr(25, 128, 20, 9, 2), (x, y) => y < 131 ? 1 : D(13)(x, y), 2);
  put(rr(111, 128, 20, 9, 2), (x, y) => y < 131 ? 1 : D(13)(x, y), 2);
  put(rect(30, 19, 9, 111), (x, y) => x < 33 ? D(5)(x, y) : D(13)(x, y), 2);
  put(rect(117, 19, 9, 111), (x, y) => x < 120 ? D(5)(x, y) : D(13)(x, y), 2);
  put(rr(27, 17, 102, 9, 2), (x, y) => y < 20 ? 1 : D(13)(x, y), 2);
  put(rect(37, 118, 82, 7), (x, y) => y < 121 ? D(7)(x, y) : D(13)(x, y), 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    // 8 descending-length golden tubular chime pipes swaying & glittering
    const wavePos = (t / N) * 8;
    for (let i = 0; i < 8; i++) {
      const dist = Math.abs(i - wavePos);
      const wrap = Math.min(dist, 8 - dist);
      const lit = wrap < 1.25;
      const swayX = wrap < 1.4 ? R(sin(t * 2.2 - i * 0.9) * 2.0) : 0;
      const bx = 42 + i * 9 + swayX;
      const pipeLen = 91 - i * 6;
      const topY = 31;

      // Silver hanging cord
      fr(bx + 3, 25, 2, 7, 2);
      fr(bx + 3, 26, 1, 5, 1);

      // Chunky golden cylinder chime tube
      put(rect(bx, topY, 8, pipeLen), (x, y) => {
        if (y <= topY + 3) return 1;
        if (lit) return x < bx + 5 ? 1 : D(4)(x, y);
        return x < bx + 3 ? 1 : (x < bx + 5 ? D(3.5)(x, y) : D(9.5)(x, y));
      }, 2);

      // Crisp sparkle star when struck
      if (wrap < 0.75) {
        const sy = topY + 13 + (i % 3) * 6;
        for (let d = -5; d <= 5; d++) {
          px(bx + 4 + d, sy - 1, 2); px(bx + 4 + d, sy + 1, 2);
          px(bx + 3, sy + d, 2); px(bx + 5, sy + d, 2);
        }
        for (let d = -4; d <= 4; d++) {
          px(bx + 4 + d, sy, 1); px(bx + 4, sy + d, 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tubularbells_mono;
},
function(){
const djembe_mono = (() => {
  // ジャンベ 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const sway = (t >= 1 && t <= 3) ? -2 : (t >= 13 && t <= 15) ? 2 : 0;
    const hitCenter = t < 5;
    const hitRim = t >= 12 && t < 17;
    const cx = 78 + sway;

    // Goblet-shaped carved wooden djembe body
    const body = mk(cx - 48, 32, cx + 48, 139, (x, y) => {
      if (y < 33 || y > 137) return false;
      let hw;
      if (y <= 82) {
        const k = (y - 33) / 49;
        hw = 44 - k * k * 24;
      } else {
        const k = (y - 82) / 55;
        hw = 20 + k * 10.5;
      }
      return Math.abs(x - cx) <= hw;
    });
    put(body, (x, y) => {
      const dx = x - cx;
      const hw = y <= 82 ? 44 - (((y - 33) / 49) ** 2) * 24 : 20 + ((y - 82) / 55) * 10.5;
      const u = dx / Math.max(1, hw);
      // Horizontal woven waist belt
      if (y >= 79 && y <= 83) return ((dx + 60) % 4 < 2) ? 1 : 2;
      // Crisscross woven white tuning ropes on upper bowl
      if (y >= 36 && y <= 79) {
        const r1 = Math.abs(((dx + y * 0.6 + 160) % 15) - 1.5);
        const r2 = Math.abs(((dx - y * 0.6 + 160) % 15) - 1.5);
        if (r1 < 1.8 || r2 < 1.8) return u > 0.5 ? D(6)(x, y) : 1;
      }
      // Carved tribal zig-zag relief band around waist & base
      if (y >= 95 && y <= 109) {
        const z = Math.abs(((dx + 64) % 13) - 6.5);
        if (Math.abs(y - (97 + z)) <= 1.7) return u < 0 ? 1 : 2;
      }
      if (y >= 121 && y <= 128 && Math.abs((dx + 64) % 8) < 2) return 2;
      if (u > 0.45) return D(11.5)(x, y);
      if (u < -0.62) return D(2.5)(x, y);
      if (u < -0.25) return D(5)(x, y);
      return D(8)(x, y);
    }, 3);

    // Wide white goatskin oval drumhead with alternating center & rim bounces
    const headDy = hitCenter && t < 2 ? 2 : 0;
    const head = mk(cx - 46, 16 + headDy, cx + 46, 48 + headDy, (x, y) =>
      Math.hypot((x - cx) / 44, (y - (32 + headDy)) / 14.5) <= 1.0);
    put(head, (x, y) => {
      const dx = x - cx, dy = y - (32 + headDy);
      const d = Math.hypot(dx / 44, dy / 14.5);
      if (d > 0.85) return D(3.5)(x, y);
      if (hitCenter) {
        const dc = Math.hypot(dx / 17, dy / 6.5);
        if (dc < 0.8 && t < 3) return D(7)(x, y);
        if (dc < 1.5 && t >= 2) return D(3.5)(x, y);
      }
      if (hitRim) {
        const dr = Math.hypot((dx - 23) / 12, dy / 5.5);
        if (dr < 0.9 && t < 15) return D(7)(x, y);
        if (dr < 1.5 && t >= 14) return D(3.5)(x, y);
      }
      return 1;
    }, 3);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return djembe_mono;
},
function(){
const bongo_mono = (() => {
  // ボンゴ 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }

  function drawDrum(cx, cy, rx, h, bounce, ringAge) {
    const ryTop = R(rx * 0.42);
    // Tapered wooden stave shell
    const shell = mk(cx - rx - 1, cy + bounce, cx + rx + 1, cy + h + bounce, (x, y) => {
      const dy = y - (cy + bounce);
      const hw = rx * (1 - (dy / h) * 0.14);
      return dy >= 0 && dy <= h && Math.abs(x - cx) <= hw;
    });
    put(shell, (x, y) => {
      const dy = y - (cy + bounce);
      const hw = Math.max(1, rx * (1 - (dy / h) * 0.14));
      const u = (x - cx) / hw;
      // Bottom metallic rim band
      if (dy >= h - 7 && dy <= h - 2) return u > 0.35 ? D(7)(x, y) : D(2.5)(x, y);
      // Vertical wood stave lines
      if (dy > 9 && Math.abs((x - cx + 40) % 12) === 0) return 2;
      if (u > 0.45) return D(10.5)(x, y);
      if (u < -0.62) return D(2)(x, y);
      if (u < -0.25) return D(4)(x, y);
      return D(7)(x, y);
    }, 3);

    // Silver upper hoop rim
    const hoop = mk(cx - rx - 3, cy + bounce, cx + rx + 3, cy + ryTop + 7 + bounce, (x, y) => {
      const dy = y - (cy + bounce);
      return dy >= 0 && Math.hypot((x - cx) / (rx + 2), dy / (ryTop + 2)) <= 1.0;
    });
    put(hoop, (x, y) => (x - cx > rx * 0.35 || y - (cy + bounce) > ryTop * 0.7) ? D(7)(x, y) : D(2)(x, y), 2);

    // 3 vertical silver tension lugs
    for (const lx of [-R(rx * 0.74), 0, R(rx * 0.74)]) {
      put(rect(cx + lx - 2, cy + 9 + bounce, 5, h - 14), (x, y) => x < cx + lx ? 1 : D(7)(x, y), 1);
    }

    // White drumhead oval with rhythmic expanding ripple
    const head = mk(cx - rx - 1, cy - ryTop - 2 + bounce, cx + rx + 1, cy + ryTop + 1 + bounce, (x, y) =>
      Math.hypot((x - cx) / rx, (y - (cy - 2 + bounce)) / ryTop) <= 1.0);
    put(head, (x, y) => {
      const dx = x - cx, dy = y - (cy - 2 + bounce);
      const d = Math.hypot(dx / rx, dy / ryTop);
      if (d > 0.85) return D(3.5)(x, y);
      if (ringAge >= 0) {
        const rad = 0.22 + ringAge * 0.16;
        if (ringAge <= 1 && d < 0.34) return D(7)(x, y);
        if (Math.abs(d - rad) < 0.15 && d < 0.86) return D(4.5)(x, y);
      }
      return 1;
    }, 3);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const lAge = t < 5 ? t : (t >= 12 && t < 17 ? t - 12 : -1);
    const rAge = (t >= 6 && t < 11) ? t - 6 : (t >= 18 && t < 23 ? t - 18 : -1);
    const bounceL = (lAge === 0 || lAge === 1) ? 3 : 0;
    const bounceR = (rAge === 0 || rAge === 1) ? 3 : 0;

    // Wooden center joining bridge block
    put(rect(73, 73, 18, 20), (x, y) => y < 78 ? D(3)(x, y) : D(10)(x, y), 2);
    // Larger left hembra & smaller right macho
    drawDrum(49, 54, 34, 56, bounceL, lAge);
    drawDrum(113, 60, 26, 50, bounceR, rAge);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bongo_mono;
},
function(){
const cajon_mono = (() => {
  // カホン 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
    const n = p.length;
    return mk(a, b, c, e, (x, y) => {
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const thump = (t < 3 || (t >= 12 && t < 14)) ? 2 : 0;
    const vib = t < 5 ? (t % 2 === 0 ? 1 : -1) : 0;
    const lightPulse = 0.5 + 0.5 * sin((t / N) * PI * 2);

    // Dark rubber feet under box
    put(rect(34, 130, 11, 7), D(13), 2);
    put(rect(80, 130, 11, 7), D(13), 2);
    put(rect(108, 120, 9, 7), D(13), 2);

    // Top horizontal wood surface
    put(poly([[54, 21 + thump], [123, 21 + thump], [91, 39 + thump], [32, 39 + thump]]), (x, y) => {
      if (y <= 25 + thump) return 1;
      const grain = (x + y) % 16 < 2 ? 2.5 : 0;
      return bay(x, y) < 1.8 + grain ? 2 : 1;
    }, 3);

    // Right side panel showing large circular soundhole
    put(poly([[91, 39 + thump], [123, 21 + thump], [123, 119 + thump], [91, 132 + thump]]), (x, y) => {
      const grain = (y - thump) % 14 < 2 ? 2.5 : 0;
      return bay(x, y) < 8.5 + grain + (x > 116 ? 3 : 0) ? 2 : 1;
    }, 3);

    // Circular soundhole on right side panel with soft pulsing inner light
    const hole = ell(108, 73 + thump, 11, 17);
    put(hole, (x, y) => {
      const dx = x - 108, dy = y - (73 + thump);
      const d = Math.hypot(dx / 11, dy / 17);
      if (d > 0.78) return dx < 0 ? D(7)(x, y) : 2;
      if (lightPulse > 0.5 && dx < -1 && dy > -6 && dy < 6) return 1;
      if (lightPulse > 0.3 && dx < 1 && dy > -8 && dy < 8) return D(5)(x, y);
      return 2;
    }, 2);

    // Front bright wood-grain striking face (tapa panel)
    put(rect(32, 38 + thump, 59, 94), (x, y) => {
      if (y <= 41 + thump || x <= 35) return 1;
      if (x >= 87 || y >= 127 + thump) return D(6)(x, y);
      if (vib !== 0 && (x <= 37 || x >= 85 || y <= 43 + thump)) return 1;
      const g = sin((x + sin(y * 0.08) * 4.2) * 0.28);
      if (g > 0.52) return 1;
      if (g < -0.58) return D(5.5)(x, y);
      return D(2.8)(x, y);
    }, 3);

    // Small corner screws securing tapa face
    for (const [sx, sy] of [[38, 44], [83, 44], [38, 84], [83, 84], [38, 124], [83, 124], [60, 44]]) {
      fr(sx - 1, sy - 1 + thump, 3, 3, 2);
      px(sx, sy + thump, 1);
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cajon_mono;
}
]);
