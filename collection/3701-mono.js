window.pixelBatch("3701-mono",[
function(){
const synthesizer_mono = (() => {
  // アナログシンセサイザー 12fps・36コマ
  const S = 156, N = 36;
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
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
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
  function ln(x0, y0, x1, y1, t, c) {
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, R(Math.hypot(dx, dy)));
    const r = t / 2;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps, cy = y0 + dy * i / steps;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++)
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++)
          if (ox * ox + oy * oy <= r * r + .3) px(cx + ox, cy + oy, c);
    }
  }
  function run(dyn) {
    return function(frame = 0) {
      cur.set(base); L = cur;
      dyn(((frame % N) + N) % N);
      for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // Outer silhouette with wood cheeks & sloped chassis
  const leftCheek = poly([[24, 34], [34, 34], [24, 76], [24, 120], [11, 120], [11, 76]]);
  const rightCheek = poly([[122, 34], [132, 34], [145, 76], [145, 120], [132, 120], [132, 76]]);
  const woodFill = side => (x, y) => {
    const grain = sin((x * 1.4 + y * 0.08) * 1.2) > 0.35 ? 2 : 0;
    const baseD = side < 0 ? (y > 90 ? 6 : 4) : (y > 90 ? 9 : 7);
    const bevel = (side < 0 ? x <= 15 : x >= 140) ? -2 : 0;
    return bay(x, y) < clamp(baseD + grain + bevel, 1, 13) ? 2 : 1;
  };

  // Chassis base shadow lip
  put(rr(12, 111, 132, 14, 5), D(13), 3);
  fr(18, 121, 120, 2, 1);

  // Upper angled dark control panel
  put(poly([[24, 34], [132, 34], [141, 76], [15, 76]]), (x, y) => {
    if (y <= 39) return bay(x, y) < 3 ? 2 : 1;
    if (y >= 72) return 2;
    const sheen = Math.abs((x + y * 1.1) - 110) < 6 ? -3 : 0;
    const d = 11.5 + (y - 38) * 0.06 + sheen;
    return bay(x, y) < d ? 2 : 1;
  }, 3);
  // Crisp highlight strip on upper ridge
  fr(28, 37, 100, 2, 1);

  // Lower deck housing around keyboard
  put(rr(14, 74, 128, 42, 4), (x, y) => {
    if (y <= 78) return bay(x, y) < 3 ? 2 : 1;
    return bay(x, y) < 12.5 ? 2 : 1;
  }, 3);
  fr(20, 77, 116, 2, 1);

  // Left and right wood cheeks (drawn over side edges)
  put(leftCheek, woodFill(-1), 3);
  put(rightCheek, woodFill(1), 3);
  // Highlight bevels on wood cheeks
  ln(24, 38, 15, 76, 2, 1);
  ln(15, 76, 15, 114, 2, 1);
  ln(125, 38, 134, 76, 2, 1);
  ln(134, 76, 134, 114, 2, 1);

  // Waveform display bezel on upper left
  put(rr(31, 43, 48, 28, 3), D(15), 2);
  put(rr(34, 46, 42, 22, 1), (x, y) => {
    if ((x - 34) % 8 === 0 || (y - 46) % 5 === 0) return bay(x, y) < 10 ? 2 : 1;
    if (y === 57) return 1;
    return bay(x, y) < 14 ? 2 : 1;
  }, 1);
  fr(36, 48, 4, 2, 1);

  // Pitch / mod wheels recess on left of keyboard
  put(rr(25, 82, 12, 28, 2), D(15), 2);
  put(rr(27, 84, 3, 24, 1), D(12), 1);
  put(rr(32, 84, 3, 24, 1), D(12), 1);

  // Knob bases (2 rows of 3)
  const knobDef = [
    [93, 50, 0, -1, 3], [107, 50, 1, 0, 5], [121, 50, -1, -1, 1],
    [93, 64, 1, -1, 7], [107, 64, 0, -1, 3], [121, 64, 1, 0, 2]
  ];
  for (const [kx, ky, dx, dy, tone] of knobDef) {
    put(ell(kx, ky, 5, 5), (x, y) => {
      if (y - ky > 2 || x - kx > 2) return 2;
      if (y - ky < -2 && x - kx <= 0) return 1;
      return bay(x, y) < tone ? 2 : 1;
    }, 2);
    px(kx + dx * 2, ky + dy * 2, 1);
    px(kx + dx * 2 - 1, ky + dy * 2, 1);
  }

  return run(t => {
    const phase = (t / N) * PI * 2;
    // Live waveform inside display
    let prevY = 57;
    for (let i = 0; i < 40; i++) {
      const wy = 57 + R(7.2 * sin(phase * 2 + i * 0.28) * (0.76 + 0.24 * cos(phase + i * 0.11)));
      const yA = Math.min(prevY, wy), yB = Math.max(prevY, wy);
      for (let py = yA; py <= yB; py++) {
        px(35 + i, py, 1);
        if (py + 1 < 67) px(35 + i, py + 1, 1);
      }
      prevY = wy;
    }

    // Animated pitch wheel thumb ridge
    const wy = 88 + (t % 6 < 3 ? 0 : 2);
    fr(27, wy, 3, 6, 1);
    fr(32, 91, 3, 5, 1);

    // Blinking indicator LEDs between display and knobs
    const leds = [
      [83, 46, (t % 18) < 9],
      [83, 55, (t % 12) < 6],
      [83, 64, true]
    ];
    for (const [lx, ly, on] of leds) {
      put(ell(lx, ly, 2, 2), on ? 1 : D(10), 1);
    }

    // Knob 0 subtle wobble
    if (t % 12 < 6) {
      fr(91, 47, 3, 3, 2);
      px(95, 48, 1); px(95, 49, 1);
    }

    // Keyboard bed recess
    fr(40, 80, 91, 32, 2);
    // 8 white keys, first 3 press sequentially
    const activeKey = Math.floor(t / 12);
    const local = t % 12;
    const pressedNow = local >= 1 && local <= 8;
    for (let k = 0; k < 8; k++) {
      const kx = 41 + k * 11;
      const isDown = k === activeKey && pressedNow;
      const ky = 81 + (isDown ? 4 : 0);
      const kh = isDown ? 26 : 30;
      put(rect(kx, ky, 10, kh), (x, y) => {
        if (isDown) {
          if (y >= ky + kh - 3) return 2;
          return bay(x, y) < 5 ? 2 : 1;
        }
        if (y >= ky + kh - 4) return bay(x, y) < 5 ? 2 : 1;
        if (x >= kx + 8) return bay(x, y) < 3 ? 2 : 1;
        return 1;
      }, 1);
    }

    // 5 black keys sitting between white keys (skip 2-3 and 6-7)
    for (const bk of [0, 1, 3, 4, 5]) {
      const bx = 48 + bk * 11;
      put(rect(bx, 80, 7, 17), (x, y) => {
        if (y <= 82 && x <= bx + 4) return 1;
        if (y >= 94) return 2;
        return bay(x, y) < 12 ? 2 : 1;
      }, 1);
      fr(bx + 1, 82, 2, 10, bay(bx, 84) < 8 ? 2 : 1);
      fr(bx + 2, 82, 1, 9, 1);
    }
  });
})();
return synthesizer_mono;
},
function(){
const keytar_mono = (() => {
  // ショルダーキーボード 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  function renderFrame(t) {
    cur.fill(0);
    const bob = R(sin((t / N) * PI * 2) * 2.5);
    const cx = 80, cy = 78 + bob;
    const ang = -0.32;
    const ca = cos(ang), sa = sin(ang);
    // Transform screen (x,y) back to local (u,v) for clean pixel-exact rendering!
    const mask = new Uint8Array(S * S);
    const col = new Uint8Array(S * S);

    function shapeFill(x, y, dz) {
      const dx = x - cx, dy = y - cy - dz;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;
      // Black left control neck: u in -64..-19
      if (u >= -64 && u <= -19) {
        const hh = u < -54 ? 7.8 : u < -41 ? 9.5 : 11.2;
        if (Math.abs(v) <= hh) {
          if (dz > 0) return 2;
          if (v < -hh + 2.2) return 1;
          if (v > hh - 3) return 2;
          return bay(x, y) < 12 ? 2 : 1;
        }
      }
      // Red streamlined winged body: u in -24..61
      if (u >= -24 && u <= 61) {
        let top = -18.5, bot = 18.5;
        if (u > 30) {
          const k = (u - 30) / 31;
          top = -18.5 + k * 5.6;
          bot = 18.5 + k * 11.8;
          if (u > 50) bot -= (u - 50) * 3.1;
        } else if (u < -11) {
          const k = (-11 - u) / 13;
          top = -18.5 + k * 7.6;
          bot = 18.5 - k * 6.5;
        }
        if (u > 46 && u < 62) top += (u - 46) * 0.98;
        if (v >= top && v <= bot) {
          if (dz > 0) return bay(x, y) < 13 ? 2 : 1;
          // Crisp bright upper edge bevel
          if (v < top + 3.2 && u > -8 && u < 44) return 1;
          if (v < top + 5.8 && u > -10 && u < 42) return bay(x, y) < 2.5 ? 2 : 1;
          // Diagonal glossy racing stripe on right wing
          const stripe = Math.abs(v - (u * 0.25 - 14.5));
          if (stripe < 2.3 && u > 28 && u < 55) return 1;
          if (stripe < 3.6 && u > 28 && u < 55) return 2;
          // Underside bevel
          if (v > bot - 5.5) return bay(x, y) < 11.5 ? 2 : 1;
          // Classic mid-tone red engraved texture (brighter to pop against black neck)
          const grad = 3.5 + (v - top) / (bot - top) * 4.5;
          return bay(x, y) < grad ? 2 : 1;
        }
      }
      return 0;
    }

    // Back 3D thickness first, then front body
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const back = shapeFill(x, y, 7);
        const front = shapeFill(x, y, 0);
        const c = front || back;
        if (c) {
          mask[y * S + x] = 1;
          col[y * S + x] = c;
        }
      }
    }

    // Bold 3px outer black outline around entire silhouette
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        let edge = false;
        for (let oy = -3; oy <= 3 && !edge; oy++) {
          for (let ox = -3; ox <= 3; ox++) {
            if (ox * ox + oy * oy <= 10 && !mask[(y + oy) * S + (x + ox)]) { edge = true; break; }
          }
        }
        cur[i] = edge ? 2 : col[i];
      }
    }

    function dLoc(u, v, c) {
      const x = R(cx + u * ca - v * sa);
      const y = R(cy + u * sa + v * ca);
      if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
    }
    function rectLoc(u0, v0, u1, v1, fn) {
      for (let u = u0; u <= u1; u += 0.5)
        for (let v = v0; v <= v1; v += 0.5)
          dLoc(u, v, fn(u, v));
    }

    // Neck pitch strip, sliders & controls
    rectLoc(-56, -1.5, -39, 1.5, (u, v) => v > 0.5 ? 2 : 1);
    rectLoc(-50, -6.5, -31, -4.5, () => 2);
    rectLoc(-39, -7, -36, -4, () => 1);
    for (const su of [-32, -26]) {
      rectLoc(su - 1.5, 4, su + 1.5, 7, () => 2);
      dLoc(su, 5.5, 1);
    }

    // Blinking blue LED lamp on left control neck
    const blink = sin((t / N) * PI * 6);
    const on = blink > 0.15;
    for (let dv = -3; dv <= 3; dv++) {
      for (let du = -3; du <= 3; du++) {
        if (du * du + dv * dv <= 9) {
          dLoc(-56 + du, -1 + dv, dv * dv + du * du <= 4 ? (on ? 1 : 2) : 2);
        }
      }
    }
    if (blink > 0.35) {
      for (let a = 0; a < 8; a++) {
        const ra = a * PI / 4;
        dLoc(-56 + cos(ra) * 5.8, -1 + sin(ra) * 5.8, 1);
        dLoc(-56 + cos(ra) * 7.2, -1 + sin(ra) * 7.2, 2);
      }
    }

    // Recessed keyboard well
    rectLoc(-14, -6.5, 46, 14.5, () => 2);

    // 7 white keys waving sequentially
    for (let k = 0; k < 7; k++) {
      const wave = sin((t / N) * PI * 2 - k * 0.85);
      const pressed = wave > 0.5;
      const u0 = -12 + k * 8.2;
      const vShift = pressed ? 2.2 : 0;
      rectLoc(u0, -5.2 + vShift, u0 + 6.4, 12.6 + (pressed ? 0.6 : 0), (u, v) => {
        if (pressed) {
          if (v > 10.5) return 2;
          return bay(R(u + 80), R(v + 80)) < 5 ? 2 : 1;
        }
        if (v > 10.2) return bay(R(u + 80), R(v + 80)) < 6 ? 2 : 1;
        if (u > u0 + 5.2) return 2;
        return 1;
      });
    }

    // 5 black keys
    for (const bk of [0, 1, 3, 4, 5]) {
      const u0 = -6.2 + bk * 8.2;
      rectLoc(u0 - 0.8, -5.8, u0 + 4.4, 3.8, () => 2);
      rectLoc(u0 + 0.2, -4.6, u0 + 2.2, 1.5, (u, v) => v < -2.6 ? 1 : (bay(R(u + 80), R(v + 80)) < 6 ? 2 : 1));
    }

    // Crisp specular shine streak on upper curve
    rectLoc(0, -14.8, 24, -13.3, () => 1);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return renderFrame(((frame % N) + N) % N);
  };
})();
return keytar_mono;
},
function(){
const electricbass_mono = (() => {
  // エレキベース 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  const cx = 78, cy = 79, ang = -PI / 4;
  const ca = cos(ang), sa = sin(ang);
  const toUV = (x, y, dz = 0) => {
    const dx = x - cx, dy = y - cy - dz;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  };
  const inBody = (u, v) => {
    const lower = ((u + 42) ** 2) / 530 + (v ** 2) / 780 <= 1;
    const upper = ((u + 25) ** 2) / 300 + ((v + 3) ** 2) / 380 <= 1;
    const topHorn = ((u + 11) ** 2) / 165 + ((v + 18.5) ** 2) / 52 <= 1;
    const botHorn = ((u + 15) ** 2) / 115 + ((v - 17) ** 2) / 46 <= 1;
    const cutTop = ((u + 5) ** 2) / 72 + ((v + 10.5) ** 2) / 32 <= 1;
    const cutBot = ((u + 6) ** 2) / 64 + ((v - 10) ** 2) / 28 <= 1;
    return (lower || upper || topHorn || botHorn) && !cutTop && !cutBot;
  };
  const inHead = (u, v) => {
    if (u < 52 || u > 74) return false;
    const top = -6.5 - (u > 56 ? 3.8 : 0);
    const bot = 5.6 + (u > 61 ? (74 - u) * 0.28 : 0);
    if (v < top || v > bot) return false;
    if (u > 67 && ((u - 69) ** 2) / 56 + ((v - 0.5) ** 2) / 110 > 1) return false;
    return true;
  };

  // Precompute static base layer (0 transp, 1 white, 2 black)
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);
  const col = new Uint8Array(S * S);

  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const [u0, v0] = toUV(x, y, 0);
      const [ub, vb] = toUV(x, y, 5);
      let c = 0;
      if (inBody(u0, v0)) {
        // Dark navy bass body with crisp rim highlight
        if (v0 < -17.5 && u0 > -46 && u0 < -20) c = 1;
        else if (v0 < -11 && u0 > -50 && u0 < -22) c = bay(x, y) < 5 ? 2 : 1;
        else if (v0 > 14 || u0 < -54) c = bay(x, y) < 14 ? 2 : 1;
        else c = bay(x, y) < 11 ? 2 : 1;
        // Top horn highlight
        if (u0 > -19 && u0 < -2 && v0 < -19 && v0 > -23.5) c = 1;
      } else if (inBody(ub, vb)) {
        c = 2;
      }
      // Long neck & rosewood fretboard
      if (u0 >= -18 && u0 <= 53) {
        const hw = 8.4 - ((u0 + 18) / 71) * 1.4;
        if (Math.abs(v0) <= hw + 1.8) {
          if (Math.abs(v0) > hw) c = v0 < 0 ? 1 : 2;
          else {
            const isFret = Math.abs((u0 + 16) % 8.4) < 0.7 && u0 > -14 && u0 < 51;
            if (isFret) c = 1;
            else c = bay(x, y) < (v0 > 2 ? 12 : 9.5) ? 2 : 1;
          }
        }
      }
      // Maple headstock
      if (inHead(u0, v0)) {
        if (v0 < -5) c = 1;
        else if (v0 > 3.5) c = bay(x, y) < 10 ? 2 : 1;
        else c = bay(x, y) < 4 ? 2 : 1;
      }
      if (c) { mask[y * S + x] = 1; col[y * S + x] = c; }
    }
  }

  // 4 clover tuning pegs along top of headstock
  function drawPegs() {
    for (let i = 0; i < 4; i++) {
      const pu = 56 + i * 4.8;
      for (let y = 3; y < S - 3; y++) {
        for (let x = 3; x < S - 3; x++) {
          const [u, v] = toUV(x, y, 0);
          const stem = Math.abs(u - pu) <= 1.2 && v >= -15 && v <= -7;
          const head = ((u - pu) ** 2) / 8 + ((v + 15.6) ** 2) / 6 <= 1;
          if (stem || head) {
            mask[y * S + x] = 1;
            col[y * S + x] = (v < -15.6 && u < pu + 0.5) ? 1 : (bay(x, y) < 5 ? 2 : 1);
          }
        }
      }
    }
  }
  drawPegs();

  // Outer 3px bold black silhouette outline
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      let edge = false;
      for (let oy = -3; oy <= 3 && !edge; oy++)
        for (let ox = -3; ox <= 3; ox++)
          if (ox * ox + oy * oy <= 9 && !mask[(y + oy) * S + (x + ox)]) { edge = true; break; }
      base[i] = edge ? 2 : col[i];
    }
  }

  function dLoc(u, v, c) {
    const x = R(cx + u * ca - v * sa);
    const y = R(cy + u * sa + v * ca);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base);

    // Pearl dot inlays on fretboard
    for (const du of [-2, 13, 28, 43]) {
      for (let dv = -1.5; dv <= 1.5; dv += 0.5)
        for (let df = -1.5; df <= 1.5; df += 0.5)
          if (df * df + dv * dv <= 2.3) dLoc(du + df, dv, 1);
    }

    // White teardrop pickguard with travelling glossy sheen band
    const sheenPos = -52 + (t / N) * 56;
    for (let y = 40; y < S - 10; y++) {
      for (let x = 10; x < 105; x++) {
        const [u, v] = toUV(x, y, 0);
        const d1 = ((u + 34) ** 2) / 185 + ((v - 5.2) ** 2) / 150 <= 1;
        const d2 = ((u + 23) ** 2) / 115 + ((v - 3.2) ** 2) / 96 <= 1;
        if (d1 || d2) {
          const edge = !((((u + 34) ** 2) / 145 + ((v - 5.2) ** 2) / 115 <= 1) || (((u + 23) ** 2) / 86 + ((v - 3.2) ** 2) / 70 <= 1));
          let c = 1;
          if (edge) c = 2;
          else if (Math.abs((u + v * 0.6) - sheenPos) < 4.5) c = 1;
          else if (v > 12 || u < -44) c = bay(x, y) < 4 ? 2 : 1;
          else c = bay(x, y) < 1.5 ? 2 : 1;
          cur[y * S + x] = c;
        }
      }
    }

    // Dark split-coil bass pickup + bright pole pieces
    for (let u = -37; u <= -27; u += 0.5)
      for (let v = -8.5; v <= 8.5; v += 0.5) dLoc(u, v, 2);
    for (const [pu, pv] of [[-34, -5.5], [-34, 1], [-30, -1], [-30, 5.5]]) {
      for (let dv = -1; dv <= 1; dv += 0.5) for (let du = -1; du <= 1; du += 0.5) dLoc(pu + du, pv + dv, 1);
    }

    // Lower bridge block
    for (let u = -54; u <= -45; u += 0.5) {
      for (let v = -9; v <= 9; v += 0.5) {
        const isEdge = u < -52.5 || u > -46.5 || Math.abs(v) > 7.5;
        dLoc(u, v, isEdge ? 2 : (v > 4 ? (bay(R(u + 80), R(v + 80)) < 6 ? 2 : 1) : 1));
      }
    }

    // 3 chrome control knobs
    for (const [ku, kv] of [[-41, 17.5], [-31, 19.5], [-49, 13.5]]) {
      for (let dv = -4; dv <= 4; dv += 0.5)
        for (let du = -4; du <= 4; du += 0.5) {
          const r2 = du * du + dv * dv;
          if (r2 <= 16) dLoc(ku + du, kv + dv, r2 > 9 ? 2 : (dv < -1 && du < 1 ? 1 : (bay(R(ku + du + 80), R(kv + dv + 80)) < 6 ? 2 : 1)));
        }
    }

    // 4 heavy vibrating bass strings with black edge backing for clarity
    const activeStr = Math.floor(t / 6);
    const strPhase = t % 6;
    for (let s = 0; s < 4; s++) {
      const baseV = -5.1 + s * 3.4;
      const isActive = s === activeStr;
      const amp = isActive ? sin(strPhase * 2.1) * 2.2 : 0;
      for (let u = -50; u <= 56; u += 0.5) {
        const env = (u > -48 && u < 52) ? sin(((u + 48) / 100) * PI) : 0;
        const vOff = baseV + amp * env;
        dLoc(u, vOff - 1.0, 2);
        dLoc(u, vOff + 1.0, 2);
        dLoc(u, vOff, 1);
        dLoc(u, vOff + 0.4, isActive && strPhase < 3 ? 1 : 2);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electricbass_mono;
},
function(){
const djdeck_mono = (() => {
  // デュアルDJデッキ 12fps・24コマ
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
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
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

  // Thick front skirt
  put(rr(12, 96, 132, 23, 5), (x, y) => {
    if (y <= 100) return bay(x, y) < 3 ? 2 : 1;
    if (y >= 112 || x <= 17 || x >= 138) return 2;
    return bay(x, y) < 12 ? 2 : 1;
  }, 3);
  // Front headphone jack & indicator
  put(rr(25, 104, 9, 6, 2), D(15), 1);
  fr(28, 105, 3, 2, 1);
  put(rr(119, 104, 11, 5, 1), 1, 2);

  // Top trapezoidal DJ deck
  put(poly([[22, 41], [134, 41], [144, 99], [12, 99]]), (x, y) => {
    if (y <= 45) return bay(x, y) < 2 ? 2 : 1;
    if (y >= 95) return 2;
    const sheen = Math.abs((x - y * 0.8) - 20) < 7 ? -2 : 0;
    return bay(x, y) < 11.5 + sheen ? 2 : 1;
  }, 3);
  // Crisp highlight across back edge
  fr(27, 43, 102, 2, 1);

  // Center mixer recess panel
  put(rr(62, 46, 32, 49, 3), D(14), 2);
  put(rr(65, 49, 26, 43, 2), D(10), 1);

  // Fader track slots
  fr(68, 53, 2, 27, 2);
  fr(86, 53, 2, 27, 2);
  fr(69, 88, 18, 2, 2);

  function drawPlatter(cx, cy, isLeft, spinAng) {
    const rx = 25, ry = 21;
    for (let dy = -ry - 2; dy <= ry + 2; dy++) {
      for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.09) continue;
        let c = 2;
        if (d > 0.96) c = 2;
        else if (d >= 0.84) {
          // Jog ring: crisp high-contrast white/dithered differentiation for left vs right
          if (isLeft) c = (dy < -2 || dx < -5) ? 1 : (bay(cx + dx, cy + dy) < 5 ? 2 : 1);
          else c = (dy < 0 || dx > 5) ? (bay(cx + dx, cy + dy) < 2 ? 2 : 1) : (bay(cx + dx, cy + dy) < 8 ? 2 : 1);
        } else if (d >= 0.77) {
          c = 2;
        } else if (d >= 0.70) {
          c = bay(cx + dx, cy + dy) < 3 ? 2 : 1;
        } else if (d >= 0.34) {
          // Vinyl groove rings + spinning bright specular wedge!
          const a = Math.atan2(dy / ry, dx / rx);
          const diff1 = Math.atan2(sin(a - spinAng), cos(a - spinAng));
          const diff2 = Math.atan2(sin(a - spinAng - PI), cos(a - spinAng - PI));
          if (Math.abs(diff1) < 0.28 && d < 0.68) c = 1;
          else if (Math.abs(diff2) < 0.20 && d < 0.68) c = bay(cx + dx, cy + dy) < 3 ? 2 : 1;
          else c = (R(d * 20) % 2 === 0) ? 2 : (bay(cx + dx, cy + dy) < 11 ? 2 : 1);
        } else if (d >= 0.12) {
          c = dy < 0 ? 1 : (bay(cx + dx, cy + dy) < (isLeft ? 5 : 9) ? 2 : 1);
        } else {
          c = d < 0.08 ? 1 : 2;
        }
        px(cx + dx, cy + dy, c);
      }
    }
    // Rotating bright strobe marker with black rim
    const mx = R(cx + cos(spinAng) * 15);
    const my = R(cy + sin(spinAng) * 12);
    fr(mx - 2, my - 2, 5, 5, 2);
    fr(mx - 1, my - 1, 3, 3, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    const spinL = (t / N) * PI * 2;
    const spinR = -(t / N) * PI * 2 + 1.2;
    drawPlatter(40, 69, true, spinL);
    drawPlatter(116, 69, false, spinR);

    // Cue pads under each platter
    for (let p = 0; p < 3; p++) {
      const litL = (t % 12) >= p * 4 && (t % 12) < p * 4 + 4;
      const litR = (t % 12) >= ((p + 1) % 3) * 4 && (t % 12) < ((p + 1) % 3) * 4 + 4;
      put(rr(22 + p * 11, 90, 8, 5, 1), litL ? 1 : D(9), 1);
      put(rr(102 + p * 11, 90, 8, 5, 1), litR ? 1 : D(9), 1);
    }

    // Channel fader caps moving in opposite phase
    const fyL = 62 + R(sin((t / N) * PI * 2) * 6);
    const fyR = 62 - R(sin((t / N) * PI * 2) * 6);
    put(rr(66, fyL, 6, 5, 1), 1, 1);
    put(rr(84, fyR, 6, 5, 1), 1, 1);

    // Horizontal crossfader sliding
    const cfX = 75 + R(sin((t / N) * PI * 2) * 5);
    put(rr(cfX, 86, 6, 6, 1), 1, 1);

    // Alternating LED VU meter bars in center
    const levelL = 2 + R(2.5 + 2.5 * sin((t / N) * PI * 4));
    const levelR = 2 + R(2.5 + 2.5 * sin((t / N) * PI * 4 + PI));
    for (let i = 0; i < 6; i++) {
      const ly = 77 - i * 4;
      fr(73, ly, 4, 3, i < levelL ? 1 : 2);
      fr(79, ly, 4, 3, i < levelR ? 1 : 2);
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return djdeck_mono;
},
function(){
const drummachine_mono = (() => {
  // リズムマシン 12fps・32コマ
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
  const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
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

  // Front vertical chassis depth
  put(rr(12, 102, 132, 18, 4), (x, y) => {
    if (y <= 105) return bay(x, y) < 3 ? 2 : 1;
    if (y >= 115 || x <= 17 || x >= 138) return D(11)(x, y);
    return D(8)(x, y);
  }, 3);

  // Sloped retro gray housing
  put(poly([[19, 36], [137, 36], [144, 104], [12, 104]]), (x, y) => {
    if (y <= 40) return 1;
    if (y <= 43) return bay(x, y) < 2 ? 2 : 1;
    if (y >= 100) return D(9)(x, y);
    if (x <= 22 || x >= 134) return D(7)(x, y);
    return bay(x, y) < 3.5 + (y - 40) * 0.03 ? 2 : 1;
  }, 3);

  // Dark recessed upper control strip
  put(rr(21, 44, 114, 28, 2), D(12), 2);
  // Three classic retro accent stripes on upper left
  put(rect(25, 48, 18, 4), D(10), 1);
  put(rect(25, 54, 18, 4), D(5), 1);
  put(rect(25, 60, 18, 4), 1, 1);

  // Tempo LCD readout box
  put(rr(47, 48, 22, 14, 1), D(14), 2);

  // 2 rows of 6 mini rotary voice knobs
  for (let i = 0; i < 6; i++) {
    const kx = 77 + i * 9;
    put(ell(kx, 52, 3, 3), (x, y) => y < 52 ? 1 : D(10)(x, y), 1);
    px(kx, 53, 2);
    put(ell(kx, 63, 3, 3), (x, y) => y < 63 ? 1 : D(9)(x, y), 1);
    px(kx + (i % 2 === 0 ? -1 : 1), 62, 2);
  }

  // Label strip above 16 step buttons
  put(rect(20, 74, 116, 6), D(9), 1);

  // Step button base group tones (4 red=10, 4 orange=6, 4 yellow=3, 4 white=0)
  const grpTone = [10, 6, 3, 0];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;
    const active = Math.floor(t / 2) % 16;

    // Tempo LCD bar pulse
    const barW = 4 + (active % 4) * 4;
    fr(50, 52, barW, 5, 1);

    // 16 chunky step keys in 4 groups of 4
    for (let i = 0; i < 16; i++) {
      const g = (i / 4) | 0;
      const bx = 20 + i * 7 + g * 2;
      const lit = i === active;
      // Running dot LED indicator right above each button
      if (lit) {
        put(ell(bx + 2, 76, 3, 3), 1, 1);
      } else {
        put(ell(bx + 2, 76, 1, 1), D(13), 1);
      }
      // Tall step button
      put(rect(bx, 81, 6, 18), (x, y) => {
        if (lit) return y === 86 || y === 87 ? 1 : (y >= 96 ? 2 : 1);
        if (y <= 83) return 1;
        if (y >= 96) return 2;
        return bay(x, y) < grpTone[g] ? 2 : 1;
      }, 1);
    }

    // Play/start button blinking on beat 1
    const beat1 = (active % 4) === 0;
    put(rr(24, 107, 12, 8, 1), beat1 ? 1 : D(9), 2);
    if (beat1) fr(27, 109, 6, 3, 1);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drummachine_mono;
},
function(){
const theremin_mono = (() => {
  // テルミン 12fps・36コマ
  const S = 156, N = 36;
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
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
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
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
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

  // Left horizontal oval silver loop volume antenna
  put(rect(40, 93, 18, 8), (x, y) => y < 96 ? 1 : D(7)(x, y), 2);
  put(mk(8, 84, 48, 109, (x, y) => {
    const o = ((x - 28) / 18) ** 2 + ((y - 96.5) / 9.8) ** 2;
    const i = ((x - 28) / 13.5) ** 2 + ((y - 96.5) / 5.5) ** 2;
    return o <= 1 && i > 1;
  }), (x, y) => y < 94 ? 1 : D(6)(x, y), 2);

  // Vertical right silver pitch antenna rod + ball tip
  put(rect(104, 73, 12, 10), (x, y) => x < 109 ? 1 : D(8)(x, y), 2);
  put(rect(106, 25, 8, 50), (x, y) => x < 109 ? 1 : (x < 111 ? D(3)(x, y) : D(8)(x, y)), 2);
  put(ell(110, 23, 6, 6), (x, y) => {
    const dx = x - 110, dy = y - 23;
    if (dx < -1 && dy < -1) return 1;
    if (dx + dy > 2) return D(9)(x, y);
    return D(2)(x, y);
  }, 2);
  fr(107, 19, 2, 2, 1);

  // Rubber cabinet feet
  put(rr(54, 120, 10, 8, 2), D(13), 2);
  put(rr(102, 120, 10, 8, 2), D(13), 2);

  // Walnut wooden cabinet top face
  put(poly([[54, 78], [112, 78], [118, 92], [47, 92]]), (x, y) => {
    if (y <= 81) return 1;
    const g = sin(y * 0.9 + x * 0.08) > 0.45 ? 2 : 0;
    return bay(x, y) < 3.5 + g + (x > 108 ? 4 : 0) ? 2 : 1;
  }, 3);

  // Front walnut panel
  put(rr(47, 90, 72, 33, 3), (x, y) => {
    if (y <= 93) return 1;
    if (y >= 117 || x >= 113) return D(11)(x, y);
    const g = ((y % 7 === 0) && (x % 3 !== 0)) ? 3 : 0;
    return bay(x, y) < 6.5 + g ? 2 : 1;
  }, 3);

  // Recessed vintage dark control strip
  put(rr(54, 97, 56, 20, 2), D(13), 2);
  // 3 brass rotary knobs
  for (const kx of [67, 84, 101]) {
    put(ell(kx, 107, 6, 6), (x, y) => {
      if (x - kx < 0 && y - 107 < 0) return 1;
      if (y - 107 > 2 || x - kx > 2) return D(10)(x, y);
      return D(4)(x, y);
    }, 2);
    fr(kx - 2, 104, 2, 2, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    // Expanding concentric dotted halo rings around vertical antenna (unoutlined crisp rings)
    const ax = 110, ay = 49;
    for (let wave = 0; wave < 2; wave++) {
      const p = ((t / N) + wave * 0.5) % 1;
      const rad = 8 + p * 23;
      const steps = 44;
      for (let s = 0; s < steps; s++) {
        if (p > 0.72 && s % 2 === 0) continue;
        if (p > 0.45 && s % 4 === 0) continue;
        const a = (s / steps) * PI * 2;
        const wx = R(ax + cos(a) * rad);
        const wy = R(ay + sin(a) * rad * 0.85);
        // White dot with tiny black pixel for visibility over any background
        if (wx > 8 && wx < S - 8 && wy > 8 && wy < 76) {
          if (cur[wy * S + wx] === 0) {
            px(wx, wy, 2);
            px(wx + 1, wy, 1);
            px(wx, wy + 1, 1);
          }
        }
      }
    }

    // Power indicator jewel blinking
    const jewel = (t % 18) < 9;
    put(ell(57, 102, 2, 2), jewel ? 1 : D(11), 1);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return theremin_mono;
},
function(){
const samplerpad_mono = (() => {
  // パッドサンプラー 12fps・32コマ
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
  const R = Math.round;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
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

  const patterns = [
    [1,0,0,2, 0,3,4,0, 0,4,3,0, 2,0,0,1],
    [0,1,2,0, 3,0,0,4, 4,0,0,3, 0,2,1,0],
    [1,0,3,0, 0,2,0,4, 4,0,2,0, 0,3,0,1],
    [0,0,2,2, 1,1,0,0, 0,0,4,4, 3,3,0,0]
  ];

  // Thick front skirt
  put(rr(16, 114, 124, 19, 6), (x, y) => {
    if (y <= 118) return bay(x, y) < 3 ? 2 : 1;
    if (y >= 127 || x <= 22 || x >= 134) return 2;
    return D(12)(x, y);
  }, 3);

  // Main square angled sampler deck
  put(poly([[28, 22], [128, 22], [140, 116], [16, 116]]), (x, y) => {
    if (y <= 26) return 1;
    if (y <= 29) return D(3)(x, y);
    if (x <= 28 - (y - 22) * 0.1 + 3 || x >= 128 + (y - 22) * 0.1 - 3) return D(13)(x, y);
    return D(11.5)(x, y);
  }, 3);
  fr(34, 24, 88, 2, 1);

  // Dark top mini toolbar strip
  put(rr(31, 30, 94, 9, 2), D(14), 2);
  put(rr(102, 32, 18, 5, 1), D(7), 1);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    const pat = patterns[Math.floor(t / 8) % patterns.length];
    const local = t % 8;

    // Toolbar indicator lights
    put(rr(36, 32, 7, 5, 1), (t % 8) < 4 ? 1 : D(8), 1);
    put(rr(47, 32, 7, 5, 1), 1, 1);
    put(rr(58, 32, 7, 5, 1), D(4), 1);

    // 4x4 rounded silicone pads
    for (let row = 0; row < 4; row++) {
      const vTop = 44 + row * 17;
      const k = (vTop - 22) / 94;
      const rowLeft = R(34 - k * 8);
      const rowRight = R(122 + k * 8);
      const span = rowRight - rowLeft;
      const pw = Math.floor((span - 15) / 4);
      for (let col = 0; col < 4; col++) {
        const px0 = rowLeft + col * (pw + 5);
        const st = pat[row * 4 + col];
        const pressed = st > 0 && local < 6;
        const dy = pressed ? 2 : 0;

        // Well shadow
        put(rr(px0, vTop, pw, 13, 3), 2, 1);

        // Pad cap with distinct tonal pattern per color family when lit
        put(rr(px0, vTop + dy, pw, 12, 3), (x, y) => {
          const ly = y - (vTop + dy), lx = x - px0;
          if (!pressed) {
            if (ly <= 1) return D(2)(x, y);
            if (ly >= 10) return 2;
            return D(7.5)(x, y);
          }
          // Glowing crisp white lit pad with delicate interior mark differentiating pink/cyan/yellow/green
          if (ly >= 10) return D(6)(x, y);
          if (ly <= 1) return 1;
          if (st === 1) return D(1)(x, y);
          if (st === 2) return ((lx + ly) % 6 === 0) ? 2 : 1;
          if (st === 3) return 1;
          return (lx > 3 && lx < pw - 4 && ly > 3 && ly < 8) ? D(3)(x, y) : 1;
        }, 1);

        if (pressed && local < 3) {
          fr(px0 + (pw >> 1) - 2, vTop + 4 + dy, 4, 3, 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return samplerpad_mono;
},
function(){
const grandpiano_mono = (() => {
  // グランドピアノ 12fps・36コマ
  const S = 156, N = 36;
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
  function ln(x0, y0, x1, y1, t, c) {
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, R(Math.hypot(dx, dy)));
    const r = t / 2;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps, cy = y0 + dy * i / steps;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++)
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++)
          if (ox * ox + oy * oy <= r * r + .3) px(cx + ox, cy + oy, c);
    }
  }

  // Three turned legs + casters
  for (const [lx, ly, lh] of [[24, 96, 36], [71, 100, 32], [118, 79, 40]]) {
    put(rr(lx, ly, 11, lh, 2), (x, y) => x < lx + 4 ? D(8)(x, y) : D(13)(x, y), 2);
    fr(lx + 2, ly + 2, 2, lh - 9, 1);
    put(rr(lx + 1, ly + lh - 5, 9, 5, 2), 1, 2);
  }
  // Pedal lyre rods & 3 pedals
  put(rect(49, 100, 4, 24), D(13), 1);
  put(rect(57, 100, 4, 24), D(13), 1);
  put(rr(46, 120, 18, 6, 2), 1, 2);
  fr(49, 122, 3, 2, 2); fr(54, 122, 2, 2, 2); fr(58, 122, 3, 2, 2);

  // Raised glossy open black piano lid
  const lidMask = mk(23, 18, 134, 82, (x, y) => {
    if (x < 24 || x > 132) return false;
    const k = (x - 24) / 108;
    const topY = 58 - sin(k * PI * 0.72) * 34 - (1 - k) * 6;
    const botY = 73 - k * 21 + Math.max(0, (x - 92) * 0.35);
    return y >= topY && y <= botY;
  });
  put(lidMask, (x, y) => {
    const k = (x - 24) / 108;
    const topY = 58 - sin(k * PI * 0.72) * 34 - (1 - k) * 6;
    if (y <= topY + 3) return 1;
    // Dramatic diagonal glossy piano reflection bands
    const slash = Math.abs((x - y * 1.4) - 46);
    if (slash < 4.5) return 1;
    if (slash < 10) return D(5)(x, y);
    if (Math.abs((x - y * 1.4) - 22) < 4) return D(4)(x, y);
    return D(12.5)(x, y);
  }, 3);

  // Lid prop stick
  ln(114, 62, 117, 34, 4, 2);
  ln(114, 62, 116, 34, 2, 1);

  // Streamlined curved black body rim & skirt (under golden soundboard)
  const bodyMask = mk(18, 72, 136, 104, (x, y) => {
    if (x < 19 || x > 135) return false;
    const bot = x > 98 ? 101 - (x - 98) * 0.42 : 101;
    return y >= 73 && y <= bot;
  });
  put(bodyMask, (x, y) => {
    if (y <= 76) return 1;
    if (y <= 80) return D(5)(x, y);
    if (x > 90 && y < 88) return D(9)(x, y);
    return D(13)(x, y);
  }, 3);

  // Keyboard tray frame + felt strip
  put(rr(16, 81, 70, 21, 3), D(13), 3);
  fr(19, 83, 64, 2, 1);
  // Felt strip
  fr(19, 86, 64, 2, 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    // Open interior golden soundboard & diagonal harp strings with shimmer
    const sparkIdx = (t * 2) % 36;
    const harpMask = mk(29, 59, 132, 82, (x, y) => {
      const k = (y - 59) / 23;
      const xL = 30 + k * 4;
      const xR = 132 - (1 - k) * 9;
      if (x < xL || x > xR) return false;
      if (x > 110 && y > 76 - (132 - x) * 0.25) return false;
      return true;
    });
    put(harpMask, (x, y) => {
      const dist = Math.abs((x - 38) - sparkIdx * 2.2);
      if (dist < 4 && ((x + y) & 1) === 0) return 1;
      if ((x - y) % 5 === 0 && x > 36 && x < 120) return 1;
      if (y <= 63) return D(8)(x, y);
      return D(3.5 + (x - 30) * 0.04)(x, y);
    }, 2);

    // 10 crisp white keys with central wave
    for (let k = 0; k < 10; k++) {
      const kx = 19 + k * 6 + (k > 4 ? 1 : 0);
      const distCenter = Math.abs(k - 4.5);
      const wave = sin((t / N) * PI * 2 - k * 0.7);
      const pressed = distCenter < 3.2 && wave > 0.5;
      const ky = 88 + (pressed ? 2 : 0);
      const kh = pressed ? 10 : 12;
      put(rect(kx, ky, 5, kh), (x, y) => {
        if (pressed) return y >= ky + kh - 2 ? 2 : D(5)(x, y);
        return y >= ky + kh - 2 ? D(4)(x, y) : 1;
      }, 1);
    }
    // 7 black sharp keys
    for (const bk of [0, 1, 3, 4, 5, 7, 8]) {
      const bx = 23 + bk * 6 + (bk > 4 ? 1 : 0);
      fr(bx, 88, 3, 7, 2);
      px(bx, 89, 1);
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grandpiano_mono;
},
function(){
const ukulele_mono = (() => {
  // ウクレレ 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  const cx = 78, cy = 78, ang = -PI / 4;
  const ca = cos(ang), sa = sin(ang);
  const toUV = (x, y, dz = 0) => {
    const dx = x - cx, dy = y - cy - dz;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  };
  const inBody = (u, v) => {
    const lower = ((u + 40) ** 2) / 550 + (v ** 2) / 780 <= 1;
    const upper = ((u + 14) ** 2) / 310 + (v ** 2) / 450 <= 1;
    return lower || upper;
  };

  const mask = new Uint8Array(S * S);
  const col = new Uint8Array(S * S);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const [u0, v0] = toUV(x, y, 0);
      const [ub, vb] = toUV(x, y, 6);
      let c = 0;
      if (inBody(u0, v0)) {
        // Light warm honey wood figure-eight body with woodgrain + rim highlight
        const grain = sin(v0 * 0.65) > 0.72 ? 1.8 : 0;
        const edgeL = Math.hypot((u0 + 40) / 23.4, v0 / 27.9);
        const edgeU = Math.hypot((u0 + 14) / 17.6, v0 / 21.2);
        const dEdge = Math.min(edgeL, edgeU);
        if (v0 < -14 && u0 > -50 && u0 < -10) c = 1;
        else if (dEdge > 0.88 && v0 > 4) c = bay(x, y) < 8 ? 2 : 1;
        else if (v0 > 12 || u0 < -54) c = bay(x, y) < 7 + grain ? 2 : 1;
        else c = bay(x, y) < 2.5 + grain + (v0 + 20) * 0.08 ? 2 : 1;
      } else if (inBody(ub, vb)) {
        c = bay(x, y) < 11 ? 2 : 1;
      }
      // Short neck + rosewood fretboard
      if (u0 >= -6 && u0 <= 50) {
        const hw = 5.8 - ((u0 + 6) / 56) * 0.8;
        if (Math.abs(v0) <= hw + 1.4) {
          if (Math.abs(v0) > hw) c = v0 < 0 ? 1 : 2;
          else {
            const isFret = Math.abs((u0 + 4) % 7.5) < 0.7 && u0 > -2 && u0 < 48;
            c = isFret ? 1 : (bay(x, y) < (v0 > 1 ? 12 : 9) ? 2 : 1);
          }
        }
      }
      // Rounded headstock
      if (u0 >= 50 && u0 <= 67) {
        const hw = u0 > 63 ? 5.2 : 7.0;
        if (Math.abs(v0) <= hw) {
          c = v0 < -3.5 ? 1 : (v0 > 3.5 ? (bay(x, y) < 9 ? 2 : 1) : (bay(x, y) < 4 ? 2 : 1));
        }
      }
      if (c) { mask[y * S + x] = 1; col[y * S + x] = c; }
    }
  }
  // 4 tuning pegs (2 each side)
  for (const pu of [55, 62]) {
    for (const side of [-1, 1]) {
      for (let y = 3; y < S - 3; y++) {
        for (let x = 3; x < S - 3; x++) {
          const [u, v] = toUV(x, y, 0);
          if (Math.abs(u - pu) <= 1.6 && Math.abs(v - side * 9.5) <= 2.8) {
            mask[y * S + x] = 1;
            col[y * S + x] = v * side > 10 ? 1 : (bay(x, y) < 5 ? 2 : 1);
          }
        }
      }
    }
  }

  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      let edge = false;
      for (let oy = -3; oy <= 3 && !edge; oy++)
        for (let ox = -3; ox <= 3; ox++)
          if (ox * ox + oy * oy <= 9 && !mask[(y + oy) * S + (x + ox)]) { edge = true; break; }
      base[i] = edge ? 2 : col[i];
    }
  }

  function dLoc(u, v, c) {
    const x = R(cx + u * ca - v * sa);
    const y = R(cy + u * sa + v * ca);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base);
    const pulse = 0.5 + 0.5 * sin((t / N) * PI * 2);

    // Bridge
    for (let u = -46; u <= -40; u += 0.5)
      for (let v = -10.5; v <= 10.5; v += 0.5) dLoc(u, v, 2);
    for (let v = -8.5; v <= 8.5; v += 0.5) dLoc(-43, v, 1);

    // Round soundhole with pulsing glowing rim
    for (let du = -12.5; du <= 12.5; du += 0.5) {
      for (let dv = -12.5; dv <= 12.5; dv += 0.5) {
        const d = Math.hypot(du, dv);
        if (d <= 8.2) dLoc(-20.5 + du, dv, 2);
        else if (d <= 10.8) {
          dLoc(-20.5 + du, dv, (pulse > 0.45 && (du < 1 || dv < 1)) ? 1 : (bay(R(du + 40), R(dv + 40)) < 3 ? 2 : 1));
        } else if (d <= 12.2) {
          dLoc(-20.5 + du, dv, 2);
        }
      }
    }
    // Pulsing sparkle arcs around soundhole rim
    if (pulse > 0.65) {
      for (let a = 0; a < 8; a++) {
        const ra = a * PI / 4 + 0.3;
        dLoc(-20.5 + cos(ra) * 14, sin(ra) * 14, 1);
      }
    }

    // 4 lightly vibrating nylon strings
    for (let s = 0; s < 4; s++) {
      const baseV = -3.6 + s * 2.4;
      const amp = sin((t / N) * PI * 8 + s * 1.3) * 1.5;
      for (let u = -42; u <= 51; u += 0.5) {
        const env = (u > -41 && u < 48) ? sin(((u + 41) / 89) * PI) : 0;
        const vOff = baseV + amp * env;
        dLoc(u, vOff - 0.7, 2);
        dLoc(u, vOff + 0.7, 2);
        dLoc(u, vOff, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ukulele_mono;
},
function(){
const doublebass_mono = (() => {
  // コントラバス 12fps・32コマ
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
  function ln(x0, y0, x1, y1, t, c) {
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, R(Math.hypot(dx, dy)));
    const r = t / 2;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps, cy = y0 + dy * i / steps;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++)
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++)
          if (ox * ox + oy * oy <= r * r + .3) px(cx + ox, cy + oy, c);
    }
  }

  const bx = 74;
  // Silver endpin spike
  put(rect(bx - 3, 121, 6, 20), (x, y) => x < bx ? 1 : D(8)(x, y), 2);
  put(rect(bx - 5, 118, 10, 6), D(13), 2);

  // Tall pear-shouldered double bass body with C-bouts
  const body = mk(bx - 34, 48, bx + 34, 123, (x, y) => {
    if (y < 49 || y > 122) return false;
    let hw = 0;
    if (y < 76) {
      const u = (y - 66) / 19;
      hw = 22 * Math.sqrt(Math.max(0, 1 - u * u * 0.85));
    } else if (y < 86) {
      const w = Math.abs(y - 81) / 5;
      hw = 15.5 + w * 4.6;
    } else {
      const u = (y - 101) / 22;
      hw = 30.5 * Math.sqrt(Math.max(0, 1 - u * u));
    }
    return Math.abs(x - bx) <= hw;
  });
  put(body, (x, y) => {
    const grain = sin(x * 0.45) > 0.7 ? 1.5 : 0;
    const dx = x - bx;
    // Varnished left rim highlight
    if (dx < -14 && dx > -27 && y > 54 && y < 114) {
      if ((y > 60 && y < 74) || (y > 92 && y < 109)) return bay(x, y) < 2 ? 2 : 1;
    }
    const d = 6.5 + (dx / 30) * 5.2 + (y > 113 ? 4 : 0) + grain;
    return bay(x, y) < d ? 2 : 1;
  }, 3);

  // Carved F-holes on lower belly
  for (const side of [-1, 1]) {
    const fx = bx + side * 15;
    ln(fx + side * 2, 82, fx, 103, 3, 2);
    put(ell(fx + side * 2, 82, 2, 2), 2, 0);
    put(ell(fx - side * 2, 103, 2, 2), 2, 0);
    px(fx + side, 92, 2); px(fx - side, 92, 2);
  }

  // Maple bridge
  put(rect(bx - 9, 92, 18, 5), (x, y) => y < 94 ? 1 : D(4)(x, y), 1);

  // Ebony tailpiece & long fingerboard
  put(mk(bx - 7, 98, bx + 7, 120, (x, y) => {
    const hw = y < 109 ? 6 : 4;
    return Math.abs(x - bx) <= hw;
  }), (x, y) => x < bx - 2 ? D(9)(x, y) : D(14)(x, y), 2);
  put(rect(bx - 5, 28, 10, 52), (x, y) => x < bx - 1 ? D(8)(x, y) : D(13)(x, y), 2);

  // Scroll & tuning pegs
  put(ell(bx, 22, 7, 7), (x, y) => (x < bx && y < 22) ? 1 : D(8)(x, y), 2);
  for (const py of [23, 28]) {
    put(rect(bx - 12, py, 7, 3), 1, 1);
    put(rect(bx + 5, py, 7, 3), 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    // 4 vibrating silver strings
    const vib = sin((t / N) * PI * 12);
    for (let s = 0; s < 4; s++) {
      const sx0 = bx - 3 + s * 2;
      const sxShift = (s === 0 || s === 1) ? R(vib * 1.4) : R(-vib * 1.2);
      for (let y = 30; y <= 97; y++) {
        const active = y > 55 && y < 92;
        const px0 = sx0 + (active ? sxShift : 0);
        px(px0, y, s % 2 === 0 ? 1 : (bay(px0, y) < 4 ? 2 : 1));
      }
    }

    // White horsehair bow gliding left-right across strings
    const slide = R(sin((t / N) * PI * 2) * 16);
    const bl = 38 + slide, br = 108 + slide;
    // Stick outline + wood stick
    ln(bl, 79, br, 73, 6, 2);
    ln(bl + 2, 79, br - 2, 73, 2, 1);
    // Horsehair ribbon outline + bright white hair
    ln(bl, 85, br, 79, 6, 2);
    ln(bl + 1, 85, br - 1, 79, 3, 1);
    // Frog block & tip
    put(rect(bl - 2, 78, 8, 9), D(13), 1);
    fr(bl, 80, 3, 2, 1);
    put(rect(br - 2, 73, 5, 7), 1, 1);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return doublebass_mono;
}
]);
