window.pixelBatch("3741-mono",[
function(){
const juicer_mono = (() => {
  // スロージューサー 12fps・32コマ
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

  // Rubber base plinth
  put(rr(30, 127, 54, 9, 2), D(13), 2);
  // Tall red vertical slow-juicer body
  const body = mk(31, 33, 81, 128, (x, y) => {
    const xL = y < 47 ? 32 + (47 - y) * 0.4 : 32;
    return x >= xL && x <= 80;
  });
  put(body, (x, y) => {
    const xL = y < 47 ? 32 + (47 - y) * 0.4 : 32;
    if (y <= 36) return 1;
    if (x > xL + 4 && x < xL + 9 && y > 47 && y < 115) return 1;
    if (x > 72 || y > 119) return D(10.5)(x, y);
    if (x < xL + 8) return D(3.5)(x, y);
    return D(6.5)(x, y);
  }, 3);
  // Side power switch
  put(rr(45, 102, 11, 11, 2), D(14), 2);
  fr(49, 106, 3, 3, 1);

  // Tall feed chute rising cleanly above top
  put(rr(43, 16, 28, 20, 2), (x, y) => y < 20 ? 1 : (x < 51 ? D(4)(x, y) : D(12.5)(x, y)), 3);
  fr(48, 21, 4, 11, 1);

  // Pulp exit chute far right
  put(rr(117, 67, 14, 17, 2), (x, y) => y < 71 ? D(5)(x, y) : D(13)(x, y), 3);
  // Downward juice spout beneath clear drum
  put(rr(90, 97, 16, 14, 2), (x, y) => x < 96 ? D(5)(x, y) : D(13)(x, y), 3);
  fr(95, 108, 6, 3, 1);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    // Clear horizontal side juicing drum with rotating helical auger screw
    put(rr(80, 52, 39, 47, 5), (x, y) => {
      const inner = x >= 84 && x <= 115 && y >= 58 && y <= 91;
      if (!inner) return y <= 55 ? 1 : (y >= 94 || x >= 116 ? D(5)(x, y) : D(2)(x, y));
      // Glass vertical reflection
      if (x >= 90 && x <= 93) return 1;
      if (y >= 82) return D(3.5)(x, y); // pooled orange juice
      if (y >= 64 && y <= 81) {
        const sp = sin((x - 84) * 0.42 - (t / N) * PI * 4);
        if (sp > 0.32) return D(9)(x, y);
        if (sp > -0.32) return 2;
      }
      return D(1.8)(x, y);
    }, 3);

    // Falling juice droplet from spout
    const dropP = (t % 16) / 16;
    if (dropP < 0.78) {
      const dy = R(dropP * dropP * 23);
      const dx = 98, dropY = 112 + dy;
      if (dropY < 138) {
        put(mk(dx - 4, dropY - 5, dx + 4, dropY + 5, (x, y) => {
          const r = (y - (dropY - 4)) / 9;
          return r >= 0 && r <= 1 && Math.abs(x - dx) <= sin(r * PI * 0.85 + 0.15) * 4;
        }), (x, y) => x < dx ? 1 : D(4)(x, y), 2);
      }
    } else {
      put(rr(95, 111, 6, 6, 3), 1, 2);
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return juicer_mono;
},
function(){
const sousvide_mono = (() => {
  // 低温調理器 12fps・32コマ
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

  // Side pot mounting clamp arm extending off right back
  put(rect(88, 62, 18, 11), D(13), 2);
  put(rect(99, 54, 9, 52), (x, y) => x < 103 ? D(8)(x, y) : D(13)(x, y), 2);
  put(rr(97, 101, 13, 7, 2), D(8), 2);

  // Upper glossy black control cylinder head
  put(rr(54, 17, 37, 59, 6), (x, y) => {
    if (x >= 58 && x <= 60 && y > 24 && y < 70) return 1;
    if (x >= 82) return D(14)(x, y);
    if (x <= 61) return D(8)(x, y);
    return D(11.8)(x, y);
  }, 3);

  // Chrome dividing collar ring
  put(rr(51, 73, 42, 8, 2), (x, y) => y < 76 ? 1 : (y > 78 ? D(8)(x, y) : D(3)(x, y)), 3);

  // Lower brushed stainless steel immersion cylinder with horizontal vent slots
  put(rr(56, 80, 33, 57, 5), (x, y) => {
    if (y >= 99 && y <= 125 && (y % 6 < 2) && x >= 61 && x <= 84) return 2;
    if (x >= 60 && x <= 63 && y < 129) return 1;
    if (x >= 80 || y >= 131) return D(8.5)(x, y);
    if (x <= 66) return D(2.2)(x, y);
    return D(4.8)(x, y);
  }, 3);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;
    const pulse = 0.5 + 0.5 * sin((t / N) * PI * 2);

    // Small glowing display bezel pulsing serenely (no digits)
    put(rr(60, 26, 26, 21, 2), D(14.5), 2);
    fr(66, 32, 13, 4, pulse > 0.4 ? 1 : D(5)(66, 32));
    fr(68, 39, 9, 3, pulse > 0.65 ? 1 : D(6)(68, 39));
    // Tiny control ring dot under display
    put(rr(68, 54, 9, 7, 2), D(14), 1);
    fr(71, 56, 3, 3, pulse > 0.5 ? 1 : 2);

    // Gentle circulating water flow particles drifting out of lower vent slots
    for (let i = 0; i < 8; i++) {
      const p = ((t / N) + i * 0.125) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 5 + p * 23;
      const gx = R(72.5 + side * (17 + dist));
      const gy = R(112 + sin(p * PI * 2 + i) * 7.5 + (i % 3 - 1) * 5.2);
      if (gx > 8 && gx < S - 8) {
        fr(gx - 1, gy - 1, 4, 4, 2);
        fr(gx, gy, 2, 2, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sousvide_mono;
},
function(){
const shavedicemaker_mono = (() => {
  // 電動かき氷機 12fps・32コマ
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;
    const pressed = t < 24 ? 4 : 0;

    // Wide retro pale-blue weighted base pedestal
    put(rr(34, 117, 85, 18, 5), (x, y) => y <= 121 ? 1 : (y >= 128 || x > 103 ? D(6.5)(x, y) : D(3)(x, y)), 3);

    // Thick rear vertical pale-blue spine column
    put(rect(82, 39, 31, 80), (x, y) => {
      if (x <= 86 && y > 47 && y < 112) return 1;
      if (x >= 103) return D(6.5)(x, y);
      return D(3)(x, y);
    }, 3);

    // Rounded retro top dome head
    put(rr(36, 26, 78, 29, 7), (x, y) => {
      if (y <= 31) return 1;
      if (y >= 49 || x > 101) return D(6.5)(x, y);
      return D(2.5)(x, y);
    }, 3);

    // Red top power button pushed down
    put(rr(56, 17 + pressed, 26, 13 - (pressed > 0 ? 2 : 0), 3), (x, y) => y < 21 + pressed ? D(4)(x, y) : D(10.5)(x, y), 2);
    fr(59, 19 + pressed, 12, 2, 1);

    // Clear cylindrical ice chamber suspended on left
    put(rect(43, 54, 49, 37), (x, y) => {
      if (x >= 47 && x <= 50) return 1;
      if (x > 82) return D(5)(x, y);
      // Spinning frosted ice cube block inside transparent chamber
      if (y >= 62 && y <= 86 && x >= 50 && x <= 79) {
        const shift = R(sin((t / N) * PI * 6) * 5.2);
        const facet = Math.abs(x - (65 + shift));
        if (facet < 5) return 1;
        if (facet < 11) return D(2.5)(x, y);
      }
      return D(1.4)(x, y);
    }, 3);

    // Gleaming silver shaver blade collar plate + blade edge
    put(rr(43, 90, 49, 9, 2), (x, y) => y < 93 ? 1 : D(7)(x, y), 2);
    put(rect(60, 99, 17, 5), (x, y) => y < 101 ? 1 : D(6)(x, y), 2);

    // Pure white shaved snow flakes drifting down continuously from blade
    for (let i = 0; i < 10; i++) {
      const p = ((t / N) + i * 0.1) % 1;
      const fx = R(51 + ((i * 15) % 32) + sin(p * PI * 3 + i) * 4.2);
      const fy = R(103 + p * 14);
      if (fy <= 116) {
        fr(fx - 1, fy - 1, 4, 4, 2);
        fr(fx, fy, 2, 2, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shavedicemaker_mono;
},
function(){
const icecreammaker_mono = (() => {
  // アイスクリームメーカー 12fps・32コマ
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
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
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
  // Base feet & side carry handles
  put(rr(45, 127, 13, 7, 2), D(11), 2);
  put(rr(98, 127, 13, 7, 2), D(11), 2);
  put(rr(23, 65, 9, 17, 3), (x, y) => x < 28 ? 1 : D(6)(x, y), 2);
  put(rr(124, 65, 9, 17, 3), (x, y) => x < 128 ? D(3)(x, y) : D(8)(x, y), 2);

  // Cream-yellow tabletop bucket body
  const bucket = mk(28, 51, 128, 130, (x, y) => {
    if (y < 52 || y > 129) return false;
    const k = (y - 52) / 77;
    const hw = 48.5 - k * 5.2 - (k > 0.85 ? (k - 0.85) * 38 : 0);
    return Math.abs(x - cx) <= hw;
  });
  put(bucket, (x, y) => {
    const k = (y - 52) / 77;
    const hw = 48.5 - k * 5.2 - (k > 0.85 ? (k - 0.85) * 38 : 0);
    const u = (x - cx) / hw;
    if (y >= 111 && y <= 115) return u < 0 ? D(4)(x, y) : D(10)(x, y); // recessed base trim band
    if (u < -0.68 && y > 60 && y < 112) return 1;
    if (u > 0.45 || y > 120) return D(6.2)(x, y);
    if (u < -0.25) return D(1.4)(x, y);
    return D(3.2)(x, y);
  }, 3);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;
    const rot = (t / N) * PI * 2;
    const lamp = 0.5 + 0.5 * sin((t / N) * PI * 4);

    // Front switch bezel & blinking cooling lamp
    put(rr(cx - 11, 90, 22, 16, 2), D(11), 2);
    put(rr(cx - 6, 94, 12, 8, 2), lamp > 0.45 ? 1 : D(8), 1);

    // Translucent oval dome top lid showing slowly rotating white churning paddle
    const rx = 50, ry = 25;
    const lid = mk(cx - rx - 1, 50 - ry - 1, cx + rx + 1, 50 + ry + 1, (x, y) =>
      Math.hypot((x - cx) / rx, (y - 50) / ry) <= 1.0);
    put(lid, (x, y) => {
      const dx = x - cx, dy = y - 50;
      const d = Math.hypot(dx / rx, dy / ry);
      if (d > 0.86) return (dx < 0 && dy < 0) ? 1 : D(5)(x, y);
      // Rotating white churning paddle blade sweeping in slow circle
      const pxx = cos(rot) * dx + sin(rot) * (dy * 1.9);
      const pyy = -sin(rot) * dx + cos(rot) * (dy * 1.9);
      if (Math.abs(pyy) < 4.8 && Math.abs(pxx) < 34 && d < 0.78) return pxx < 0 ? 1 : D(4)(x, y);
      // Swirling creamy ribbons beneath translucent lid
      const a = Math.atan2(dy / ry, dx / rx);
      const swirl = sin(a * 2 - rot * 2 + d * 4.5);
      if (d > 0.18 && d < 0.78 && swirl > 0.35) return 1;
      if (dy < -8 && dy > -17 && dx > -34 && dx < -8) return 1;
      return (dx > 18 || dy > 10) ? D(5.5)(x, y) : D(2.5)(x, y);
    }, 3);

    // Center white motor cap knob crowning top of lid
    const knob = mk(cx - 12, 22, cx + 12, 39, (x, y) => Math.hypot((x - cx) / 11, (y - 30) / 7.5) <= 1.0);
    put(knob, (x, y) => (y > 32 || x > cx + 4) ? D(4)(x, y) : 1, 2);
    fr(cx - 4, 26, 4, 2, 1);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return icecreammaker_mono;
},
function(){
const takoyakimaker_mono = (() => {
  // たこ焼き器 12fps・32コマ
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

  // Compact red square base housing
  put(rr(12, 97, 132, 26, 6), (x, y) => {
    if (y <= 101) return 1;
    if (y >= 115 || x > 128) return D(10.5)(x, y);
    if (x < 22) return D(3.5)(x, y);
    return D(6.5)(x, y);
  }, 3);
  // Power toggle switch on front face
  put(rr(46, 106, 15, 7, 1), D(13), 1);
  fr(49, 107, 6, 4, 1);

  // Sloped top red collar border
  put(poly([[24, 52], [132, 52], [144, 100], [12, 100]]), (x, y) => {
    if (y <= 56) return 1;
    if (x > 132) return D(10)(x, y);
    return D(6)(x, y);
  }, 3);

  // Recessed black cast-iron 4x3 grill plate
  put(poly([[30, 56], [126, 56], [134, 95], [22, 95]]), (x, y) => {
    if (y <= 58) return D(6)(x, y);
    if (y >= 92) return 2;
    return D(12.2)(x, y);
  }, 2);

  // 12 round hemispheric dimple cavities (4 cols x 3 rows)
  for (let row = 0; row < 3; row++) {
    const cy = 63 + row * 12;
    const k = (cy - 56) / 39;
    const rowL = 39 - k * 6.5, rowR = 117 + k * 6.5;
    for (let col = 0; col < 4; col++) {
      const cx0 = R(rowL + (col / 3) * (rowR - rowL));
      put(ell(cx0, cy, 8, 5), (x, y) => {
        const dy = y - cy;
        if (dy < -2) return D(4)(x, y);
        if (dy > 1) return D(14.5)(x, y);
        return 2;
      }, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    // Blinking power indicator lamp
    const lit = (t % 16) < 12;
    put(rr(30, 106, 9, 7, 1), lit ? 1 : D(10), 2);

    // Wispy white heat steam curls rising off the hot empty wells
    for (let row = 0; row < 3; row++) {
      const cy = 63 + row * 12;
      const k = (cy - 56) / 39;
      const rowL = 39 - k * 6.5, rowR = 117 + k * 6.5;
      for (let col = 0; col < 4; col++) {
        const idx = row * 4 + col;
        if (idx % 2 !== 0 && row !== 0) continue;
        const cx0 = R(rowL + (col / 3) * (rowR - rowL));
        const p = ((t / N) + idx * 0.17) % 1;
        const sy = R(cy - 8 - p * 26);
        const sx = R(cx0 + sin(p * PI * 2 + idx) * 3.5);
        if (sy >= 24) {
          fr(sx - 1, sy - 1, 4, 4, 2);
          fr(sx, sy, 2, 2, 1);
          if (p < 0.45) fr(sx + 1, sy - 4, 2, 2, 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return takoyakimaker_mono;
},
function(){
const sandwichpress_mono = (() => {
  // ホットサンドメーカー 12fps・32コマ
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

    let open = 0;
    if (t >= 4 && t < 10) open = R(((t - 4) / 6) * 11);
    else if (t >= 10 && t < 18) open = 11;
    else if (t >= 18 && t < 24) open = R((1 - (t - 18) / 6) * 11);

    // Lower black housing base
    put(rr(18, 89, 119, 31, 6), (x, y) => {
      if (y <= 93) return D(5)(x, y);
      if (x < 28) return D(9)(x, y);
      if (y >= 112 || x > 122) return D(14.5)(x, y);
      return D(12.2)(x, y);
    }, 3);

    // Warm golden gap glow peeking out when lid is cracked open
    if (open > 0) {
      put(rect(24, 86 - R(open * 0.5), 108, open + 4), 2, 1);
      if (open >= 5) fr(30, 88 - R(open * 0.3), 96, 4, 1);
    }

    // Lower front handle bar
    put(rr(47, 110, 62, 11, 3), (x, y) => y < 114 ? D(7)(x, y) : D(14)(x, y), 2);

    // Upper hinged red clamshell lid lifting smoothly upward
    const ls = open;
    put(poly([[30, 45 - ls], [126, 45 - ls], [137, 87 - ls], [19, 87 - ls]]), (x, y) => {
      const ly = y + ls;
      if (ly <= 49) return 1;
      if (ly >= 82 || x > 126) return D(10.5)(x, y);
      if (ly > 52 && ly < 76 && (Math.abs(x - 52) < 2 || Math.abs(x - 78) < 2 || Math.abs(x - 104) < 2)) return 2;
      if (x < 30) return D(3.5)(x, y);
      return D(6.5)(x, y);
    }, 3);
    // Upper front handle loop & power lamp
    put(rr(47, 78 - ls, 62, 9, 2), (x, y) => y < 81 - ls ? D(6)(x, y) : D(14)(x, y), 2);
    put(rr(108, 57 - ls, 7, 5, 1), 1, 1);

    // Gleaming front silver locking clasp latch
    put(rr(71, 84 - R(ls * 0.6), 14, 30, 3), (x, y) => x < 76 ? 1 : (x > 80 ? D(7)(x, y) : D(2.5)(x, y)), 2);

    // Two gentle white steam wisps curling upward out of the cracked gap
    if (open >= 4) {
      for (let s = 0; s < 2; s++) {
        const baseSx = s === 0 ? 48 : 106;
        const p = ((t - 4) / 20 + s * 0.3) % 1;
        for (let seg = 0; seg < 6; seg++) {
          const sy = R(78 - seg * 7.5 - p * 8);
          const sx = R(baseSx + sin(seg * 1.1 + t * 0.35 + s * 2) * 5.2);
          if (sy >= 16) {
            put(rr(sx - 2, sy - 2, 5, 5, 2), 1, 1);
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sandwichpress_mono;
},
function(){
const sodamaker_mono = (() => {
  // 炭酸水メーカー 12fps・32コマ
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

  // Slim white base plinth + dark recessed drip grid
  put(rr(43, 119, 68, 18, 4), (x, y) => (y >= 130 || x > 98) ? D(5.5)(x, y) : (x > 85 ? D(2.5)(x, y) : 1), 3);
  put(rect(49, 121, 33, 7), D(13), 1);
  for (let x = 53; x < 79; x += 6) fr(x, 123, 3, 2, 1);

  // Tall sleek rear white tower column
  put(rr(80, 28, 29, 93, 4), (x, y) => x > 100 ? D(5.5)(x, y) : (x > 93 ? D(2.5)(x, y) : 1), 3);
  // Overhanging upper white dispensing head
  put(rr(47, 26, 60, 26, 5), (x, y) => y <= 29 ? 1 : (y >= 46 || x > 98 ? D(5.5)(x, y) : (y >= 40 ? D(2.5)(x, y) : 1)), 3);
  // Silver nozzle cap
  put(rect(58, 49, 18, 11), (x, y) => x < 65 ? 1 : D(6)(x, y), 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    let press = 0;
    if (t >= 1 && t < 4) press = 4;
    else if (t >= 4 && t < 10) press = 6;
    else if (t >= 10 && t < 14) press = 2;

    // Push carbonation button crowning top tower
    put(rr(65, 16 + press, 26, 13 - (press > 0 ? 2 : 0), 3), (x, y) => y < 20 + press ? 1 : D(9)(x, y), 2);

    // Clear docked water bottle filled with refreshing pale sky-blue water
    const bottle = mk(49, 59, 85, 120, (x, y) => {
      if (y < 60 || y > 119) return false;
      const k = (y - 60) / 59;
      const hw = k < 0.22 ? 8.2 + (k / 0.22) * 8.2 : 16.4;
      return Math.abs(x - 67) <= hw;
    });
    put(bottle, (x, y) => {
      const k = (y - 60) / 59;
      const hw = k < 0.22 ? 8.2 + (k / 0.22) * 8.2 : 16.4;
      const u = (x - 67) / hw;
      if (y >= 112) return D(13)(x, y); // black bottle base cup
      if (Math.abs(x - 67) <= 2.2 && y < 100) return x < 67 ? 1 : D(8)(x, y); // silver carbonation wand
      if (u > -0.76 && u < -0.44 && y > 69 && y < 110) return 1; // vertical glass reflection
      if (y === 71 || y === 72) return 1; // waterline
      if (y < 71) return D(1.4)(x, y);
      return u > 0.52 ? D(6.2)(x, y) : D(3.4)(x, y);
    }, 3);

    // Lively white fizzy soda bubbles bursting upward through bottle
    const fizzCount = (press > 0 || t < 24) ? 11 : 6;
    for (let i = 0; i < fizzCount; i++) {
      const p = ((t / N) * 1.5 + i * 0.19) % 1;
      const by = R(110 - p * 38);
      const bx = R(67 + sin(p * PI * 3 + i * 1.7) * 9.0);
      if (by >= 73 && by <= 110 && bx >= 54 && bx <= 80) {
        fr(bx - 1, by - 1, 3, 3, 2);
        px(bx, by, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sodamaker_mono;
},
function(){
const stickvacuum_mono = (() => {
  // コードレススティック掃除機 12fps・24コマ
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
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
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
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const glide = R(sin((t / N) * PI * 2) * 6.5);
    const spinAng = (t / N) * PI * 6;
    const gTop = R(glide * 0.32);

    // Pistol grip handle & lower battery block upper-left
    const grip = mk(28 + gTop, 28, 56 + gTop, 68, (x, y) => {
      const k = (y - 30) / 36;
      const hx = 43 - k * 9 + gTop;
      return y >= 30 && y <= 66 && x >= hx && x <= hx + 11;
    });
    put(grip, (x, y) => {
      const k = (y - 30) / 36;
      const hx = 43 - k * 9 + gTop;
      if (x <= hx + 3) return D(4)(x, y);
      if (x >= hx + 8) return D(12)(x, y);
      return D(8)(x, y);
    }, 3);
    put(rr(25 + gTop, 56, 22, 16, 3), (x, y) => y < 60 ? D(5)(x, y) : D(12.5)(x, y), 3);

    // Slanted metallic silver wand tube down to brush head
    const topX = 59 + gTop, topY = 48;
    const botX = 97 + glide, botY = 116;
    const wand = mk(Math.min(topX, botX) - 10, topY - 8, Math.max(topX, botX) + 10, botY + 8, (x, y) => {
      const dx = botX - topX, dy = botY - topY, l2 = dx * dx + dy * dy;
      const s = ((x - topX) * dx + (y - topY) * dy) / l2;
      if (s < 0 || s > 1) return false;
      const px0 = topX + dx * s, py0 = topY + dy * s;
      return Math.hypot(x - px0, y - py0) <= 5.2;
    });
    put(wand, (x, y) => {
      const dx = botX - topX, dy = botY - topY, l2 = dx * dx + dy * dy;
      const s = ((x - topX) * dx + (y - topY) * dy) / l2;
      const px0 = topX + dx * s;
      if (Math.abs(s - 0.14) < 0.035) return 1;
      return x < px0 - 1 ? 1 : (x > px0 + 1.5 ? D(8)(x, y) : D(3)(x, y));
    }, 3);

    // Purple cyclone motor barrel housing at top
    put(ell(51 + gTop, 34, 17, 13), (x, y) => {
      const dx = x - (51 + gTop), dy = y - 34;
      if (dy < -6 && dx > -10 && dx < 4) return 1;
      if (dy > 4 || dx > 8) return D(12)(x, y);
      if (dy < -4 && dx < 6) return D(5)(x, y);
      return D(8.5)(x, y);
    }, 3);

    // Clear cylindrical cyclone dust bin with spinning white vortex spiral inside
    const bx = 63 + gTop, by = 55;
    const ang = 0.48, ca = cos(ang), sa = sin(ang);
    const bin = mk(bx - 22, by - 20, bx + 22, by + 20, (x, y) => {
      const dx = x - bx, dy = y - by;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      return Math.abs(u) <= 15 && Math.abs(v) <= 11.8;
    });
    put(bin, (x, y) => {
      const dx = x - bx, dy = y - by;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      if (Math.abs(v) < 7.8 && Math.abs(u) < 12) {
        const r = Math.hypot(u / 9.5, v / 7.0);
        const theta = Math.atan2(v, u);
        if (r < 0.30) return D(11)(x, y);
        if (sin(theta * 2 - spinAng + r * 3.5) > 0.42 && r < 0.92) return 1;
      }
      if (v > 7.5) return D(5)(x, y);
      if (v < -7.5) return 1;
      return D(2.5)(x, y);
    }, 3);

    // Wide low-profile motorized brush head gliding right-facing along floor
    const hx0 = 78 + glide;
    put(rr(hx0, 115, 49, 17, 4), (x, y) => {
      if (y <= 118) return D(4)(x, y);
      if (y <= 121) return D(8)(x, y);
      if (y === 124 || y === 125) return x > hx0 + 9 && x < hx0 + 41 ? (((x + t * 2) % 8 < 4) ? 1 : D(12)(x, y)) : D(13)(x, y);
      return D(13.5)(x, y);
    }, 3);
    // Small side wheel on cleaner head
    put(ell(hx0 + 7, 124, 6, 6), (x, y) => Math.hypot(x - (hx0 + 7), y - 124) < 2.2 ? 1 : D(11)(x, y), 2);
    fr(hx0 + 6, 123, 2, 2, 1);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stickvacuum_mono;
},
function(){
const windowrobot_mono = (() => {
  // 窓拭きロボット 12fps・32コマ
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
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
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
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const slideY = R(sin((t / N) * PI * 2) * 10.5);
    const pulse = 0.5 + 0.5 * sin((t / N) * PI * 4);
    const cx = 78, cy = 78 + slideY;

    // Subtle cleaning motion trail dashes beneath robot when climbing
    if (cos((t / N) * PI * 2) < 0) {
      for (let i = 0; i < 3; i++) {
        const tx = 44 + i * 34;
        const ty = cy + 52;
        if (ty < S - 8) { fr(tx - 1, ty, 3, 6, 2); fr(tx, ty + 1, 1, 4, 1); }
      }
    }

    // Thick dark microfiber cleaning pad rim peeking underneath chassis
    put(rr(cx - 48, cy - 43, 96, 91, 16), D(13.5), 3);

    // Slim rounded-square glossy white robot housing
    put(rr(cx - 43, cy - 41, 86, 80, 15), (x, y) => {
      const dx = x - cx, dy = y - cy;
      if ((Math.abs(dx) === 32 && Math.abs(dy) < 24) || (Math.abs(dy) === 28 && Math.abs(dx) < 28)) return D(7)(x, y);
      if (dy >= 29 || dx >= 34) return D(5.5)(x, y);
      if (dy >= 21 || dx >= 24) return D(2.5)(x, y);
      return 1;
    }, 3);

    // Central raised dark grip handle bar on top face
    put(rr(cx - 17, cy - 22, 34, 11, 3), (x, y) => y < cy - 18 ? D(8)(x, y) : D(13.5)(x, y), 2);
    fr(cx - 14, cy - 10, 28, 3, D(4)(cx, cy));

    // Bright central glowing circular power button
    put(ell(cx, cy + 11, 12, 12), (x, y) => {
      const d = Math.hypot(x - cx, y - (cy + 11));
      if (d > 8.2) return pulse > 0.4 ? 1 : D(4)(x, y);
      if (d > 5.2) return D(10)(x, y);
      return pulse > 0.5 ? 1 : D(3)(x, y);
    }, 2);

    // Four tiny corner sensor dots
    for (const [sx, sy] of [[-26, -19], [26, -19], [-26, 19], [26, 19]]) {
      fr(cx + sx - 1, cy + sy - 1, 3, 3, 2);
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windowrobot_mono;
},
function(){
const futoncleaner_mono = (() => {
  // 布団クリーナー 12fps・32コマ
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
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const glideX = R(sin((t / N) * PI * 2) * 8.5);
    const uvPulse = 0.5 + 0.5 * sin((t / N) * PI * 4);
    const cx = 78 + glideX;

    // Soft dithered UV sanitizing light fan beam underneath base
    for (let y = 104; y <= 125; y++) {
      const k = (y - 104) / 21;
      const hw = 32 + k * 16;
      for (let dx = -R(hw); dx <= R(hw); dx++) {
        if (k > 0.65 && ((dx + y) & 1) !== 0) continue;
        const density = uvPulse > 0.55 ? 6 + k * 5 : 9 + k * 4;
        px(cx + dx, y, bay(cx + dx, y) < density ? 2 : 1);
      }
    }

    // Lower dark suction head skirt
    put(rr(cx - 46, 90, 97, 16, 4), (x, y) => {
      if (y <= 93) return 1;
      if (y <= 96) return D(4)(x, y);
      return D(13)(x, y);
    }, 3);
    // Glowing UV emitter bar tucked along bottom edge
    fr(cx - 28, 101, 56, 4, uvPulse > 0.45 ? 1 : D(6)(cx, 101));

    // Raised arched ergonomic carry handle loop on top left-center
    for (let i = 0; i <= 40; i++) {
      const p = i / 40;
      const hx = R(cx - 41 + p * 58);
      const hy = R(60 - sin(p * PI) * 24);
      put(rr(hx - 4, hy, 9, 9, 3), (x, y) => y < hy + 3 ? 1 : D(4)(x, y), 2);
    }

    // Sweeping aerodynamic white upper shell hood arching rightward
    const hood = mk(cx - 45, 49, cx + 49, 92, (x, y) => {
      const dx = x - cx;
      if (dx < -44 || dx > 48) return false;
      const u = (dx + 44) / 92;
      const topY = 91 - sin(Math.pow(u, 0.72) * PI) * 41;
      return y >= topY && y <= 91;
    });
    put(hood, (x, y) => {
      const u = (x - (cx - 44)) / 92;
      const topY = 91 - sin(Math.pow(u, 0.72) * PI) * 41;
      // Sky-blue racing trim ribbon sweeping along body
      if (y >= 78 && y <= 84 && u > 0.14 && u < 0.94) return y === 78 ? 1 : D(4.5)(x, y);
      if (y <= topY + 4) return 1;
      if (y >= 84 || u > 0.86) return D(5.5)(x, y);
      if (y >= 73) return D(2.5)(x, y);
      return 1;
    }, 3);

    // Translucent cyan round removable dust cup inset near right nose
    put(ell(cx + 17, 66, 13, 10), (x, y) => {
      const dx = x - (cx + 17), dy = y - 66;
      const d = Math.hypot(dx / 13, dy / 10);
      if (d > 0.76) return D(6)(x, y);
      if (dx < -2 && dy < -2) return 1;
      return D(2.5)(x, y);
    }, 2);

    // Small power button dot on handle crest
    put(rr(cx - 13, 35, 9, 5, 1), 1, 2);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return futoncleaner_mono;
}
]);
