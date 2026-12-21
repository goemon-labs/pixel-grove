window.pixelBatch("1961-iso",[
function(){
const lynx_iso = (() => {
  // オオヤマネコ　12fps・48コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,W=3,P=4,H=5,J=6,O=7,T=8,I=9,F=10;
  const hex = ["","#26192c","#443047","#fffef6","#ff7f7d","#783b28","#aa4b29","#cf723a","#ef9f51","#ffcd86","#fff0cd"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 41, cy = 57;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function ell(x, y, z, rx, ry, rz, fn) {
    const sx0 = cx + x - y, sy0 = cy + (x + y) * 0.5 - z, d0 = x + y + z;
    const wr = rx + ry * 0.45, hr = rz * 0.92 + ry * 0.25;
    const wx = Math.ceil(wr), wy = Math.ceil(hr);
    for (let dy = -wy; dy <= wy; dy++) {
      const v = dy / hr, v2 = v * v;
      if (v2 > 1) continue;
      for (let dx = -wx; dx <= wx; dx++) {
        const u = dx / wr, r2 = u * u + v2;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        pset(sx0 + dx, sy0 + dy, d0 + nz * Math.max(rx, ry), fn(-0.32 * u - 0.52 * v + 0.78 * nz, u, v));
      }
    }
  }
  const fur = (l, sp) => sp ? (l > 0.2 ? J : H) : (l > 0.62 ? I : l > 0.22 ? T : l > -0.18 ? O : l > -0.5 ? J : H);
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 48;
    const twitch = pulse(t, 3, 8, 9, 13) - 0.6 * pulse(t, 12, 15, 16, 22);
    const blink = t >= 15 && t <= 17;

    for (let i = 0; i <= 5; i++) {
      const q = i / 5;
      ell(-16 - q * 6, -1 + q * 0.5, 13 + q * 5, 3.6 - q * 0.6, 3.2, 3.6, lit => q > 0.5 ? (lit > 0.35 ? D : K) : fur(lit, false));
    }
    for (const [lx, ly, near] of [[-11, -5, 0], [-10, 5.5, 1], [6, -6, 0], [8, 5, 1]]) {
      for (let z = 0; z <= 13; z += 2.6) {
        const paw = z < 3.5;
        ell(lx + (z > 8 ? -1 : 0), ly, z, paw ? 3.8 : 3.2, 3.1, 3.4, lit => paw ? (near ? (lit > 0.3 ? F : I) : (lit > 0.2 ? I : T)) : fur(lit - (near ? 0 : 0.22), z > 6 && z < 9 && lx < 0));
      }
    }
    ell(-2, 0, 15.5, 14.5, 9.5, 9.5, (lit, u, v) => v > 0.5 && u > -0.4 ? (lit > 0.2 ? F : I) : fur(lit, Math.sin(u * 6.5 + v * 3) * Math.cos(u * 3.2 - v * 5) > 0.45 && v < 0.4));
    ell(10, 2, 16, 6.2, 6.0, 7.2, lit => lit > 0.45 ? F : lit > 0 ? I : T);

    const hx = 11, hy = 1.5, hz = 28;
    for (const side of [-1, 1])
      for (let k = 0; k < 2; k++)
        ell(hx + side * (2 + k), hy + side * (8.2 + k * 1.6), hz - 3.5 - k * 1.4, 3.8 - k * 0.5, 3.2, 2.8, lit => lit > 0.2 ? F : lit > -0.2 ? I : T);
    ell(hx, hy, hz, 9.4, 8.8, 9.2, (lit, u, v) => v > 0.35 && Math.abs(u + 0.15) < 0.55 ? F : fur(lit, Math.abs(u) < 0.3 && v < -0.2 && Math.sin(u * 14) > 0.5));

    const drawEar = (ex, ey, side) => {
      const tw = twitch * side * 2.2;
      for (let h = 0; h <= 8.5; h += 1.6) {
        const q = h / 8.5;
        ell(ex + tw * q * 0.6, ey, hz + 7.2 + h, (1 - q * 0.72) * 3.8, 2.4, 2.2, (lit, u) => (q < 0.55 && u > -0.3 && u < 0.5 && side > 0) ? P : q > 0.72 ? K : fur(lit, false));
      }
      for (let k = 0; k <= 4.5; k += 1.4)
        ell(ex + tw * (0.9 + k * 0.08) + side * k * 0.3, ey, hz + 16.0 + k, 1.8 - k * 0.22, 1.3, 1.5, () => k < 2.2 ? D : K);
    };
    drawEar(hx - 4.5, hy - 5.5, -1);
    drawEar(hx + 3.5, hy + 5.8, 1);

    const fx = cx + hx - hy, fy = cy + (hx + hy) * 0.5 - hz, fd = hx + hy + hz + 11.5;
    if (blink) {
      for (let i = -2; i <= 0; i++) pset(fx + i - 2, fy + 1, fd, K);
      for (let i = 0; i <= 1; i++) pset(fx + i + 6, fy, fd, K);
    } else {
      for (let j = -2; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(fx - 2 + i, fy + j, fd, K);
      pset(fx - 3, fy - 1, fd + 0.5, W);
      for (let j = -2; j <= 1; j++) for (let i = 0; i <= 1; i++) pset(fx + 6 + i, fy - 1 + j, fd, K);
      pset(fx + 6, fy - 2, fd + 0.5, W);
    }
    pset(fx + 3, fy + 2, fd + 0.4, P); pset(fx + 4, fy + 2, fd + 0.4, P);
    pset(fx + 3, fy + 3, fd + 0.3, H); pset(fx + 2, fy + 4, fd + 0.3, K); pset(fx + 4, fy + 4, fd + 0.3, K);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lynx_iso;
},
function(){
const waterbuffalo_iso = (() => {
  // スイギュウ　12fps・54コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,J=8;
  const hex = ["","#26192c","#322e42","#535164","#777993","#abaabf","#dfeefa","#fffef6","#ae6c69"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 38, cy = 55;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function ell(x, y, z, rx, ry, rz, fn) {
    const sx0 = cx + x - y, sy0 = cy + (x + y) * 0.5 - z, d0 = x + y + z;
    const wr = rx + ry * 0.45, hr = rz * 0.9 + ry * 0.25;
    const wx = Math.ceil(wr), wy = Math.ceil(hr);
    for (let dy = -wy; dy <= wy; dy++) {
      const v = dy / hr, v2 = v * v;
      if (v2 > 1) continue;
      for (let dx = -wx; dx <= wx; dx++) {
        const u = dx / wr, r2 = u * u + v2;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        pset(sx0 + dx, sy0 + dy, d0 + nz * Math.max(rx, ry), fn(-0.32 * u - 0.52 * v + 0.78 * nz, u, v));
      }
    }
  }
  const hide = l => l > 0.65 ? A : l > 0.28 ? S : l > -0.15 ? B : D;
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 54;
    const nod = pulse(t, 4, 19, 25, 44);
    const tailSwish = Math.sin(t * Math.PI / 27) * 4.5;

    for (let i = 0; i <= 8; i++) {
      const q = i / 8;
      ell(-19 - q * 3, tailSwish * q * q, 19 - q * 15, q > 0.75 ? 2.6 : 1.5, q > 0.75 ? 2.2 : 1.5, 2.0, l => q > 0.72 ? (l > 0.2 ? B : D) : hide(l));
    }
    for (const [lx, ly, near] of [[-13, -5.5, 0], [-12, 6, 1], [6, -6, 0], [8, 5.5, 1]]) {
      for (let z = 0; z <= 14; z += 2.6) {
        const hoof = z < 3.2;
        ell(lx, ly, z, hoof ? 4.0 : 3.6, 3.3, 3.6, l => hoof ? (l > 0.2 ? S : B) : hide(l - (near ? 0 : 0.22)));
      }
    }
    ell(-2, 0, 17, 17.5, 12.0, 11.8, (l, u, v) => v > 0.58 ? D : (Math.abs(u) < 0.25 && v < -0.55) ? A : hide(l));
    ell(10, 0.5, 20.5, 10.2, 11.0, 11.0, l => hide(l + 0.08));

    const hx = 14 + nod * 1.5, hy = 1.2, hz = 23.0 - nod * 5.2;
    ell(hx, hy, hz, 8.8, 8.0, 8.6, l => hide(l + 0.06));
    ell(hx + 7.0, hy + 1.5, hz - 3.2, 5.8, 5.8, 4.6, (l, u, v) => {
      if (v > -0.1 && v < 0.28 && (Math.abs(u - 0.16) < 0.16 || Math.abs(u + 0.36) < 0.16)) return K;
      return l > 0.55 ? C : l > 0.2 ? A : l > -0.2 ? S : B;
    });
    for (const side of [-1, 1]) {
      ell(hx - 2, hy + side * 9.8, hz + 0.5, 3.6, 3.4, 2.2, l => side > 0 && l > 0.1 ? J : hide(l - 0.1));
    }
    // Wide symmetric crescent water-buffalo horns sweeping outward laterally & proudly upward!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 11; i++) {
        const q = i / 11;
        const spread = 5.2 + q * 8.4;
        const px = hx - 2.0 + side * spread * 0.68;
        const py = hy - side * spread * 0.68 - q * 1.6;
        const pz = hz + 5.6 + Math.pow(q, 1.5) * 9.8;
        const rad = 2.9 * (1 - q * 0.56);
        ell(px, py, pz, rad, rad, rad * 0.9, l => {
          const ring = (i & 1) === 0 && q < 0.65;
          return l > 0.65 ? W : l > 0.30 ? C : l > -0.08 ? (ring ? S : A) : l > -0.42 ? S : B;
        });
      }
    }

    const fx = cx + hx - hy, fy = cy + (hx + hy) * 0.5 - hz, fd = hx + hy + hz + 10.5;
    for (let j = -1; j <= 1; j++) for (let i = 0; i <= 2; i++) pset(fx - 3 + i, fy + j, fd, K);
    pset(fx - 3, fy - 1, fd + 0.5, W);
    for (let j = -1; j <= 1; j++) for (let i = 0; i <= 1; i++) pset(fx + 5 + i, fy - 1 + j, fd, K);
    pset(fx + 5, fy - 2, fd + 0.5, W);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterbuffalo_iso;
},
function(){
const proboscismonkey_iso = (() => {
  // テングザル　12fps・48コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,P=3,H=4,J=5,O=6,T=7,I=8,F=9,s=10,tC=11,w=12;
  const hex = ["","#26192c","#fffef6","#db6247","#783b28","#96391e","#cb5123","#ef8c43","#ffda94","#fff2cf","#fa9667","#ffc399","#e1b588"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 44, cy = 59;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function ell(x, y, z, rx, ry, rz, fn) {
    const sx0 = cx + x - y, sy0 = cy + (x + y) * 0.5 - z, d0 = x + y + z;
    const wr = rx + ry * 0.45, hr = rz * 0.9 + ry * 0.25;
    const wx = Math.ceil(wr), wy = Math.ceil(hr);
    for (let dy = -wy; dy <= wy; dy++) {
      const v = dy / hr, v2 = v * v;
      if (v2 > 1) continue;
      for (let dx = -wx; dx <= wx; dx++) {
        const u = dx / wr, r2 = u * u + v2;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        pset(sx0 + dx, sy0 + dy, d0 + nz * Math.max(rx, ry), fn(-0.32 * u - 0.52 * v + 0.78 * nz, u, v, r2));
      }
    }
  }
  const fur = l => l > 0.65 ? I : l > 0.28 ? T : l > -0.15 ? O : l > -0.45 ? J : H;
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 48;
    const breath = pulse(t, 0, 18, 23, 43);
    const up = breath * 2.5;
    const blink = t >= 18 && t <= 20;
    const nWob = Math.sin(t * Math.PI / 12) * 2.2;

    // Bigger curled tan tail (reaches left for ~80% total extent!)
    for (let i = 0; i <= 15; i++) {
      const q = i / 15, ang = q * 3.8;
      ell(-10 - q * 21 + Math.sin(ang) * 5, -2 - Math.cos(ang) * 3.5, 7 + q * 11 + Math.sin(ang * 1.2) * 5.5, 2.7, 2.4, 2.5, (l, u, v, r2) => r2 > 0.78 ? H : l > 0.25 ? F : l > -0.2 ? w : J);
    }
    // Seated folded legs with dark crease outlines
    ell(-6, 8, 6.8, 9.2, 7.2, 7.2, (l, u, v, r2) => r2 > 0.80 ? H : fur(l + 0.05));
    ell(5, 8.8, 2.0, 5.4, 4.2, 2.8, (l, u, v, r2) => r2 > 0.78 ? H : l > 0.3 ? F : l > -0.1 ? I : T);
    ell(1, -8, 6.8, 8.6, 6.6, 6.4, (l, u, v, r2) => r2 > 0.80 ? H : fur(l - 0.18));
    ell(9.5, -6.8, 2.0, 5.2, 4.0, 2.8, l => l > 0.2 ? I : T);

    // Plump breathing torso + warm cream belly
    ell(0, 0, 17 + up * 0.4, 12.2 + breath * 1.6, 10.6, 13.0 + breath * 1.4, (l, u, v, r2) => {
      if (u > 0.02 && v > -0.5 && v < 0.72) return (u < 0.08 && Math.abs(v) < 0.5) ? H : l > 0.42 ? F : l > -0.1 ? I : T;
      return r2 > 0.82 && l < 0.1 ? H : fur(l);
    });
    // Arm resting on front knee
    ell(2.5, 10, 13 + up * 0.5, 4.5, 3.8, 7.5, (l, u, v, r2) => r2 > 0.78 ? H : fur(l));
    ell(7.5, 9, 7.5 + up * 0.5, 4.0, 3.2, 3.5, l => l > 0.2 ? I : T);

    // Cute big round monkey head + peach face mask
    const hx = 4.5, hy = 1.8, hz = 34 + up;
    for (const side of [-1, 1])
      ell(hx - 2.5, hy + side * 11.4, hz - 0.5, 3.8, 3.2, 3.8, (l, u, v, r2) => side > 0 ? (r2 > 0.7 ? J : l > 0.2 ? P : J) : H);
    ell(hx, hy, hz, 11.4, 10.4, 11.2, (l, u, v, r2) => {
      if (u > -0.25 && v > -0.35 && v < 0.72) return l > 0.5 ? tC : l > 0.02 ? s : P;
      return r2 > 0.84 && l < 0.1 ? H : fur(l);
    });
    ell(hx + 4.5, hy + 2.2, hz - 9, 7.5, 6.8, 3.6, l => l > 0.35 ? F : I);

    const fx = cx + hx - hy, fy = cy + (hx + hy) * 0.5 - hz, fd = hx + hy + hz + 13.5;
    if (blink) {
      pset(fx + 1, fy - 1, fd, K); pset(fx + 2, fy - 1, fd, K); pset(fx + 3, fy - 1, fd, K);
      pset(fx + 8, fy - 2, fd, K); pset(fx + 9, fy - 2, fd, K); pset(fx + 10, fy - 2, fd, K);
    } else {
      for (let j = -2; j <= 1; j++) for (let i = 0; i <= 1; i++) pset(fx + 1 + i, fy - 1 + j, fd, K);
      pset(fx + 1, fy - 2, fd + 0.5, W);
      for (let j = -2; j <= 1; j++) for (let i = 0; i <= 1; i++) pset(fx + 8 + i, fy - 2 + j, fd, K);
      pset(fx + 8, fy - 3, fd + 0.5, W);
    }

    // Iconic big droopy peach nose with subtle dark rim
    for (let i = 0; i <= 6; i++) {
      const q = i / 6;
      const r = 3.0 + Math.sin(q * Math.PI * 0.85) * 2.8;
      ell(hx + 8.8 + q * 3.0 + nWob * q * 0.4, hy + 2.8 + q * 3.2 + nWob * q * 0.3, hz - 0.5 - q * 9.8, r, r * 0.85, r * 0.95, (l, u, v, r2) => r2 > 0.72 && l < 0.0 ? J : l > 0.55 ? F : l > 0.18 ? tC : l > -0.2 ? s : P);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return proboscismonkey_iso;
},
function(){
const mandarinduck_iso = (() => {
  // オシドリ　12fps・44コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,C=3,W=4,M=5,R=6,P=7,H=8,J=9,O=10,T=11,G=12,Y=13,I=14,F=15,V=16,Q=17,Z=18,X=19;
  const hex = ["","#26192c","#443047","#dfeefa","#fffef6","#7a1536","#f33743","#ff7f7d","#783b28","#952f1b","#dc5220","#ff9c3d","#ffb533","#ffe673","#ffda94","#fff2cf","#17382e","#173649","#127763","#52cd86"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 42, cy = 65;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function ell(x, y, z, rx, ry, rz, fn) {
    const sx0 = cx + x - y, sy0 = cy + (x + y) * 0.5 - z, d0 = x + y + z;
    const wr = rx + ry * 0.45, hr = rz * 0.9 + ry * 0.25;
    const wx = Math.ceil(wr), wy = Math.ceil(hr);
    for (let dy = -wy; dy <= wy; dy++) {
      const v = dy / hr, v2 = v * v;
      if (v2 > 1) continue;
      for (let dx = -wx; dx <= wx; dx++) {
        const u = dx / wr, r2 = u * u + v2;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        pset(sx0 + dx, sy0 + dy, d0 + nz * Math.max(rx, ry), fn(-0.32 * u - 0.52 * v + 0.78 * nz, u, v));
      }
    }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 44;
    const nod = pulse(t, 4, 14, 17, 33);
    const fan = pulse(t, 9, 19, 23, 40);

    // Webbed orange feet (scaled ~1.22x for ~80% extent!)
    for (const [fx, fy] of [[-2.5, -5.5], [1.2, 6.5]]) {
      for (let z = 1; z <= 8; z += 2.0) ell(fx, fy, z, 2.2, 2.2, 2.4, l => l > 0.2 ? O : J);
      ell(fx + 3.4, fy + 1.0, 1.0, 5.8, 4.0, 1.8, l => l > 0.45 ? G : l > 0 ? O : J);
    }

    // Plump jewel-toned body
    ell(-2.5, 0, 17.5, 18.8, 12.2, 11.2, (l, u, v) => {
      if (v > 0.44) return l > 0 ? W : C;
      if (u > 0.32) return l > 0.2 ? Z : Q;
      if (u > 0.02 && v > -0.3) return Math.sin(u * 24) > 0.2 ? W : D;
      return l > 0.38 ? T : l > -0.08 ? O : H;
    });
    for (let i = 0; i <= 5; i++) {
      const q = i / 5;
      ell(-17 - q * 7, 0, 19 + q * 5.2, 4.4 - q * 1.4, 5.0 - q * 1.4, 2.6, l => q > 0.6 ? V : l > 0.1 ? Z : Q);
    }

    // Sculpted curving orange sail feathers fanning gracefully!
    for (const side of [-1, 1]) {
      const ang = fan * 0.48 * side;
      for (let h = 0; h <= 16; h += 1.6) {
        const q = h / 16;
        const w = 6.8 * Math.sin(q * 2.4 + 0.35);
        ell(-10.5 - q * 5.2, side * (7.5 + q * 2.0) + ang * h * 0.85, 22 + h, Math.max(1.8, w), 2.1, 3.2, (l, u) => q > 0.88 ? H : (u < -0.35 && q > 0.25) ? Y : l > 0.45 ? G : l > 0.05 ? T : O);
      }
    }

    const hx = 12 - nod * 4.2, hy = 0.5, hz = 32 - nod * 2.2;
    ell(hx - 2.5, hy, hz - 9, 7.6, 7.0, 5.0, (l, u) => u > 0 ? (l > 0.3 ? Y : T) : O);
    for (let i = 0; i <= 6; i++) {
      const q = i / 6;
      ell(hx - 3.5 - q * 9.5, hy, hz + 6.5 - q * 4.2, 5.6 - q * 1.8, 4.8 - q * 1.6, 3.5, l => q > 0.65 ? V : l > 0.4 ? X : l > 0 ? Z : Q);
    }
    ell(hx, hy, hz, 9.2, 8.2, 8.8, (l, u, v) => {
      if (v > -0.30 && v < 0.08 && u > -0.38) return W;
      if (v > 0.12 && u > 0.05) return l > 0.35 ? I : T;
      if (v < -0.28) return l > 0.45 ? X : l > 0 ? Z : Q;
      return l > 0.2 ? Z : V;
    });
    for (let i = 0; i <= 5; i++) {
      const q = i / 5;
      ell(hx + 7.8 + q * 5.2, hy + 1.8 + q * 1.4, hz - 1.4 - q * 1.0, 3.4 - q * 1.3, 2.6 - q * 0.9, 2.4 - q * 0.8, l => q > 0.82 ? F : l > 0.35 ? P : l > -0.1 ? R : M);
    }

    const fx = cx + hx - hy, fy = cy + (hx + hy) * 0.5 - hz, fd = hx + hy + hz + 10.5;
    for (let j = -1; j <= 1; j++) for (let i = 1; i <= 3; i++) pset(fx + i, fy + j, fd, K);
    pset(fx + 2, fy - 1, fd + 0.5, W);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandarinduck_iso;
},
function(){
const mackerel_iso = (() => {
  // サバ　12fps・24コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,B=2,S=3,A=4,C=5,W=6,Y=7,Q=8,Z=9,X=10;
  const hex = ["","#26192c","#5c5b7a","#8496b8","#b7c7e0","#dfeefa","#fffef6","#ffe673","#153459","#087e86","#39d7b8"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 24;
    const wag = Math.sin(t * Math.PI / 6);
    const drift = Math.sin(t * Math.PI / 12) * 1.4;
    const gillOpen = pulse(t, 1, 7, 10, 19);
    const cx = 42, cy = 44 - drift;

    function pr(x, y, z, col) {
      pset(cx + x * 0.94 - y * 0.62, cy + x * 0.25 + y * 0.45 - z, x * 0.4 + y * 1.1 + z * 0.5, col);
    }

    // 1. Sleek spindle-shaped mackerel body facing right-front (+x)
    for (let x = -22; x <= 23; x += 0.9) {
      const u = x / 23;
      const bodyW = 6.2 * Math.pow(Math.max(0, 1 - u * u), 0.7);
      const bodyH = 10.6 * Math.pow(Math.max(0, 1 - u * u), 0.62);
      const sway = u < 0 ? wag * u * u * 3.8 : 0;
      for (let a = 0; a < 6.283185; a += 0.22) {
        const py = Math.cos(a) * bodyW + sway;
        const pz = Math.sin(a) * bodyH;
        const sa = Math.sin(a), ca = Math.cos(a);
        const lit = 0.5 * ca + 0.8 * sa;
        let col;
        if (sa > 0.08) {
          // Crisp chunky wavy dark mackerel stripes (no noisy specks!)
          const stripe = Math.sin(x * 0.52 + Math.sin(pz * 0.42) * 1.6);
          col = stripe > 0.48 ? Q : lit > 0.62 ? X : lit > 0.14 ? Z : Q;
        } else {
          col = lit > -0.1 ? W : lit > -0.45 ? C : lit > -0.75 ? A : S;
        }
        if (x > 6 && x < 16 && Math.abs(sa - 0.1) < 0.2 && ca > 0.3) col = Y;
        pr(x, py, pz, col);
        pr(x + 0.6, py, pz, col);
      }
    }

    // 2. Small dorsal & pectoral fins
    for (let x = -5; x <= 6; x += 0.8) {
      const h = (1 - Math.abs(x - 0.5) / 6.2) * 7.5;
      for (let z = 9.0; z <= 9.0 + h; z += 0.8) pr(x, 0, z, z > 13.5 ? Q : Z);
    }
    for (let i = 0; i <= 6; i++) {
      const q = i / 6;
      pr(7 - q * 5.5, 5.2 + q * 3.2, -1 - q * 3.2, q > 0.7 ? A : S);
    }

    // 3. Gill crescent opening & closing smoothly!
    const gx = 9.5 - gillOpen * 1.8;
    for (let z = -4.5; z <= 3.5; z += 0.8) {
      const cyOff = Math.sin((z + 4.5) / 8 * Math.PI) * 1.8;
      pr(gx + cyOff, 5.8, z, gillOpen > 0.3 ? Q : B);
    }

    // 4. Crisp forked tail fin swishing rapidly!
    for (let i = 0; i <= 10; i++) {
      const q = i / 10;
      const fx = -21 - q * 11;
      const fy = wag * (3.8 + q * 6.5);
      const spread = 2.0 + q * 10.5;
      for (let z = -spread; z <= spread; z += 0.9) {
        if (Math.abs(z) < spread * 0.42 && q > 0.35) continue; // sharp V-fork!
        pr(fx, fy, z, Math.abs(z) > spread * 0.72 ? Q : q < 0.4 ? X : Z);
      }
    }

    // Big cute glossy golden-ringed eye!
    const ex = 14.5, ey = 4.6, ez = 1.8;
    const esx = cx + ex * 0.94 - ey * 0.62, esy = cy + ex * 0.25 + ey * 0.45 - ez;
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 5.5) continue;
        pset(esx + dx, esy + dy, 90, d2 <= 1.8 ? K : Y);
      }
    pset(esx - 1, esy - 1, 91, W);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mackerel_iso;
},
function(){
const angelfish_iso = (() => {
  // エンゼルフィッシュ　12fps・40コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,O=8,G=9,Q=10;
  const hex = ["","#26192c","#2a243f","#52516b","#8496b8","#b7c7e0","#dfeefa","#fffef6","#cb7130","#ffb735","#333459"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 20);
    const tailWag = Math.sin(t * Math.PI / 10);
    const cx = 42, cy = 41 - wave * 1.4;

    function pr(x, y, z, col) {
      pset(cx + x * 0.94 - y * 0.62, cy + x * 0.25 + y * 0.45 - z, x * 0.4 + y * 1.1 + z * 0.5, col);
    }

    // 1. Tall sweeping dorsal & anal fins undulating smoothly!
    for (let u = 0; u <= 1; u += 0.04) {
      const topZ = 10 + u * 23;
      const fx = 6 - u * 20;
      const fy = wave * u * u * 6.5;
      const half = (1 - u) * 7.5 + 1.0;
      for (let x = fx - half; x <= fx + half; x += 0.9) {
        const stripe = Math.abs(x - (fx - 1)) < 2.2;
        pr(x, fy, topZ, u > 0.72 ? D : stripe ? D : (x > fx ? G : (u > 0.3 ? A : C)));
      }
      const botZ = -10 - u * 22;
      const bx = 4 - u * 18;
      const by = wave * u * u * 5.8;
      for (let x = bx - half; x <= bx + half; x += 0.9) {
        const stripe = Math.abs(x - (bx - 1)) < 2.2;
        pr(x, by, botZ, u > 0.72 ? D : stripe ? D : (u > 0.3 ? S : A));
      }
    }

    // 2. Diamond-shaped flattened silver body with bold black vertical stripes!
    for (let x = -14; x <= 17; x += 0.85) {
      const hSpan = Math.max(0, 14.5 - Math.abs(x - 1.5) * 0.92);
      const thick = Math.max(0.8, 3.8 * (1 - Math.abs(x - 1.5) / 17.5));
      for (let z = -hSpan; z <= hSpan; z += 0.85) {
        const zf = z / Math.max(1, hSpan);
        const yOff = thick * Math.sqrt(Math.max(0, 1 - zf * zf));
        const stripe = (x > -10.5 && x < -6.5) || (x > -2.5 && x < 1.5) || (x > 6.5 && x < 9.5);
        const crownGold = x > 2 && z > 2;
        const lit = (z / 14.5) * 0.5 + 0.5;
        let col;
        if (stripe) col = D;
        else if (crownGold && lit > 0.6) col = G;
        else col = lit > 0.72 ? W : lit > 0.45 ? C : lit > 0.2 ? A : S;
        pr(x, yOff, z, col);
        if (x > 10 || x < -10) pr(x, -yOff, z, B);
      }
    }

    // 3. Two delicate long trailing pelvic filament feelers!
    for (let f = 0; f < 2; f++) {
      for (let i = 0; i <= 15; i++) {
        const q = i / 15;
        const fx = 5 - f * 4 - q * 11;
        const fy = 2.0 - f * 1.2 + Math.sin(t * Math.PI / 20 + q * 3.5 + f) * q * 3.2;
        const fz = -9 - q * 15;
        pr(fx, fy, fz, q > 0.6 ? Q : C);
      }
    }

    // 4. Solid translucent fan tail wagging (zero gaps!)
    for (let i = 0; i <= 14; i++) {
      const q = i / 14;
      const fx = -13 - q * 9.5;
      const fy = tailWag * q * 5.0;
      const sp = 3.5 + q * 6.5;
      for (let z = -sp; z <= sp; z += 0.75) {
        const col = Math.abs(z) > sp - 1.2 ? B : q > 0.55 ? A : C;
        pr(fx, fy, z, col);
        pr(fx - 0.6, fy, z, col);
      }
    }

    // Crisp eye + tiny gold mouth
    const esx = cx + 10.5 * 0.94 - 2.6 * 0.62, esy = cy + 10.5 * 0.25 + 2.6 * 0.45 - 2.2;
    for (let dy = -2; dy <= 1; dy++) for (let dx = -1; dx <= 2; dx++) pset(esx + dx, esy + dy, 90, (dx === 0 || dx === 1) && dy === -1 ? K : O);
    pset(esx + 1, esy - 1, 91, K); pset(esx, esy - 1, 91, W);
    pr(17.5, 0, -1, O); pr(17.5, 0, 0, G);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return angelfish_iso;
},
function(){
const gurnard_iso = (() => {
  // ホウボウ　12fps・48コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,M=3,R=4,P=5,H=6,J=7,O=8,T=9,G=10,Y=11,I=12,V=13,N=14,U=15,L=16,Q=17,Z=18,X=19,c=20;
  const hex = ["","#26192c","#fffef6","#741e2c","#ed4524","#ff9265","#783b28","#a64e29","#cf3617","#e5964e","#ffb735","#ffe673","#ffda94","#124135","#167341","#43b746","#b1ed58","#102746","#098d9d","#2dd1c5","#198be8"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 48;
    const flare = pulse(t, 1, 17, 23, 44);
    const bob = Math.sin(t * Math.PI / 24) * 1.6;
    const cx = 42, cy = 40 - bob, sc = 1.15;

    function pr(x, y, z, col, pad) {
      const xs = x * sc, ys = y * sc, zs = z * sc;
      const sx = cx + xs * 0.94 - ys * 0.62, sy = cy + xs * 0.25 + ys * 0.45 - zs;
      const dep = xs * 0.4 + ys * 1.1 + zs * 0.5;
      pset(sx, sy, dep, col);
      if (pad) {
        pset(sx + 1, sy, dep - 0.05, col);
        pset(sx, sy + 1, dep - 0.05, col);
      }
    }

    for (let x = -22; x <= 20; x += 0.95) {
      const q = (x + 22) / 42;
      const bw = 2.0 + Math.pow(q, 0.8) * 5.2;
      const bh = 2.5 + Math.pow(q, 0.72) * 6.5 - (x > 12 ? (x - 12) * 0.35 : 0);
      for (let a = 0; a < 6.283185; a += 0.28) {
        const sa = Math.sin(a), lit = 0.4 * Math.cos(a) + 0.8 * sa;
        const col = sa < -0.3 ? (lit > -0.45 ? I : P) : x > 8 ? (lit > 0.55 ? Y : lit > 0.15 ? R : lit > -0.2 ? O : M) : (lit > 0.55 ? P : lit > 0.1 ? R : lit > -0.25 ? O : M);
        pr(x, Math.cos(a) * bw, sa * bh, col, true);
      }
    }
    for (let i = 0; i <= 9; i++) {
      const q = i / 9;
      for (let z = -(1.5 + q * 6.8); z <= 1.5 + q * 6.8; z += 0.85)
        pr(-22 - q * 7.8, 0, z, q > 0.7 ? M : Math.abs(z) > 4.2 ? P : R, true);
    }
    for (let x = -6; x <= 6; x += 1.0) {
      const h = Math.max(0, 7.8 - Math.abs(x - 1) * 0.85);
      for (let z = 6; z <= 6 + h; z += 0.9) pr(x, 0, z, z > 10 ? Y : O, true);
    }

    const wingOpen = 0.42 + 0.58 * flare;
    for (const side of [1, -1]) {
      const len = 19.5 * (side > 0 ? 1 : 0.78);
      for (let u = 0; u <= 1; u += 0.055) {
        const span = 1.15 * wingOpen;
        for (let v = -0.3; v <= span; v += 0.075) {
          const r = u * len, th = -0.35 - v * 0.85;
          const isRim = u > 0.86 || v > span - 0.14;
          const isSpot = Math.hypot((u - 0.48) * 3.5, v - 0.35) < 0.25 || Math.hypot((u - 0.70) * 3.5, v - 0.62) < 0.24 || Math.hypot((u - 0.62) * 3.5, v - 0.12) < 0.22;
          const col = isRim ? (u > 0.92 ? Q : c) : isSpot ? X : (v < 0.2 && u < 0.5) ? L : u > 0.55 ? N : U;
          pr(8 - r * Math.cos(th * 0.55) * 0.95, side * (4.8 + r * (0.25 + wingOpen * 0.65)), 0.5 + r * Math.sin(th) * (side > 0 ? 1 : 0.65), col, true);
        }
      }
    }

    for (let i = 0; i < 3; i++)
      for (let q = 0; q <= 1; q += 0.12)
        pr(10 + i * 2.5 - q * 3.5 + flare * q * (i - 1) * 2.5, 2.8 + i * 0.6, -4.2 - q * 9.5, q > 0.7 ? H : P, false);

    const esx = cx + (13 * 0.94 - 4.2 * 0.62) * sc, esy = cy + (13 * 0.25 + 4.2 * 0.45 - 3.6) * sc;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5.5) pset(esx + dx, esy + dy, 90, dx * dx + dy * dy <= 2 ? K : Y);
    pset(esx - 1, esy - 1, 91, W);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gurnard_iso;
},
function(){
const moray_iso = (() => {
  // ウツボ　12fps・44コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,M=3,j=4,H=5,J=6,O=7,T=8,G=9,Y=10,I=11;
  const hex = ["","#281524","#fffefa","#7a1536","#462332","#77401c","#975020","#cd702f","#dd8622","#f5b138","#fff393","#ffe991"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 42, cy = 44;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function ell(x, y, z, rx, ry, rz, fn) {
    const sx0 = cx + x * 0.96 - y * 0.65, sy0 = cy + x * 0.30 + y * 0.45 - z, d0 = x * 0.45 + y + z * 0.7;
    const wr = rx + ry * 0.4, hr = rz + ry * 0.25;
    const wx = Math.ceil(wr), wy = Math.ceil(hr);
    for (let dy = -wy; dy <= wy; dy++) {
      const v = dy / hr, v2 = v * v;
      if (v2 > 1) continue;
      for (let dx = -wx; dx <= wx; dx++) {
        const u = dx / wr, r2 = u * u + v2;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        pset(sx0 + dx, sy0 + dy, d0 + nz * Math.max(rx, ry), fn(-0.3 * u - 0.5 * v + 0.8 * nz, u, v));
      }
    }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 44;
    const gape = pulse(t, 4, 15, 18, 33);
    const wave = Math.sin(t * Math.PI / 22);

    // 1. Sinuous S-curved body from tail (-27) to neck (10)
    const segs = 17;
    for (let i = 0; i <= segs; i++) {
      const q = i / segs;
      const x = -27 + q * 36;
      const y = Math.sin(q * 4.8 + wave * 0.9 * (1 - q)) * 11.2 * (1 - q * 0.30);
      const z = Math.sin(q * 3.1 - 0.6) * 6.5 + wave * 2.0 * (1 - q);
      const rad = 2.0 + Math.pow(q, 0.7) * 5.8;
      ell(x, y, z + rad + 1.0, rad * 0.78, 1.5, 2.6 + q * 1.2, l => l > 0.3 ? G : l > -0.1 ? O : H);
      ell(x, y, z, rad * 1.12, rad * 0.95, rad * 1.04, (l, u, v) => {
        if (v > 0.45) return l > 0 ? I : T;
        const spot = Math.sin(i * 1.45 + v * 3.2) * Math.cos(i * 0.85 - u * 2.4) > 0.22;
        if (spot) return l > 0.15 ? H : j;
        return l > 0.68 ? Y : l > 0.25 ? G : l > -0.15 ? T : l > -0.45 ? O : J;
      });
    }

    // 2. Fierce cute moray head facing right-front with hinged lower jaw & white teeth!
    const hx = 10, hy = -1.5, hz = 3.5;
    const jawAng = 0.10 + gape * 0.58;
    // Red throat cavity revealed when mouth opens
    if (gape > 0.12) {
      ell(hx + 7.5, hy + 1.2, hz - 1.5 - gape * 2, 5.2, 3.6, 2.5 + gape * 2.5, l => l > 0.2 ? M : K);
    }
    // Hinged lower jaw dropping open
    const jx = hx + 7.5, jy = hy + 1.5, jz = hz - 3.6 - Math.sin(jawAng) * 7.2;
    ell(jx, jy, jz, 7.6, 4.2, 2.6, (l, u, v) => v > 0.2 ? I : l > 0.3 ? G : O);
    // Upper snout & skull
    ell(hx + 1.5, hy, hz + 2.4, 7.5, 5.6, 5.2, (l, u, v) => (Math.sin(u * 6 + v * 5) > 0.55) ? H : l > 0.5 ? Y : l > 0.15 ? G : O);
    ell(hx + 9.2, hy + 1.6, hz + 1.8, 6.2, 3.8, 3.4, l => l > 0.5 ? G : l > 0.1 ? T : O);

    // Sharp white teeth along upper & lower jaws!
    const msx = cx + (hx + 10) * 0.96 - (hy + 2) * 0.65, msy = cy + (hx + 10) * 0.30 + (hy + 2) * 0.45 - hz;
    for (let k = 0; k < 3; k++) {
      pset(msx - 2 + k * 3, msy - 1 + k, 92, W);
      pset(msx - 1 + k * 3, msy + 2 + Math.round(gape * 6) + k, 92, W);
    }
    // Crisp golden-yellow fierce eye
    const esx = cx + (hx + 5) * 0.96 - (hy + 3.5) * 0.65, esy = cy + (hx + 5) * 0.30 + (hy + 3.5) * 0.45 - (hz + 4.8);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) pset(esx + dx, esy + dy, 93, dx === 0 && dy === 0 ? K : Y);
    pset(esx - 1, esy - 1, 94, W);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moray_iso;
},
function(){
const newt_iso = (() => {
  // イモリ　12fps・44コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,W=5,M=6,R=7,P=8,H=9,J=10,G=11;
  const hex = ["","#26192c","#292138","#46445b","#747587","#fffef6","#7a1536","#ff5122","#ff7f7d","#783b28","#a64e29","#ffb735"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 42, cy = 48;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function ell(x, y, z, rx, ry, rz, fn) {
    const sx0 = cx + x * 0.94 - y * 0.72, sy0 = cy + x * 0.34 + y * 0.48 - z, d0 = x * 0.5 + y + z * 0.8;
    const wr = rx + ry * 0.42, hr = rz + ry * 0.25;
    const wx = Math.ceil(wr), wy = Math.ceil(hr);
    for (let dy = -wy; dy <= wy; dy++) {
      const v = dy / hr, v2 = v * v;
      if (v2 > 1) continue;
      for (let dx = -wx; dx <= wx; dx++) {
        const u = dx / wr, r2 = u * u + v2;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        pset(sx0 + dx, sy0 + dy, d0 + nz * Math.max(rx, ry), fn(-0.3 * u - 0.5 * v + 0.8 * nz, u, v));
      }
    }
  }
  const skin = l => l > 0.62 ? S : l > 0.22 ? B : D;
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 44;
    const lift = pulse(t, 3, 13, 20, 34);
    const wag = Math.sin(t * Math.PI / 22);

    // 1. Long flat laterally-compressed tail snaking left-back
    for (let i = 0; i <= 16; i++) {
      const q = i / 16;
      const tx = -8 - q * 24;
      const ty = -2 + Math.sin(q * 2.8) * 6.5 + wag * q * q * 7.5;
      const tz = 4.5 + Math.sin(q * 1.4) * 3.5;
      ell(tx, ty, tz, 2.8 - q * 1.2, 1.4, 3.6 - q * 1.8, (l, u, v) => v > 0.55 && q < 0.7 ? R : skin(l));
    }

    // 2. Four splayed cute newt legs with round toes!
    const drawLeg = (bx, by, sx, sy) => {
      for (let q = 0; q <= 1; q += 0.25)
        ell(bx + sx * q, by + sy * q, 4.5 - q * 3.6, 2.4, 2.2, 2.0, l => skin(l));
      // Three tiny round toes splayed outward
      for (let k = -1; k <= 1; k++) {
        ell(bx + sx + 1.8 + k * 0.8, by + sy + k * 2.0, 0.8, 1.6, 1.4, 1.1, l => l > 0.2 ? S : B);
      }
    };
    drawLeg(-7, -5, -3, -8.5);
    drawLeg(6, -6, 3, -8.5);
    drawLeg(-8, 5.5, -2.5, 9.5);
    drawLeg(6, 5.5, 3.5, 9.0);

    // 3. Low sleek dark-brown body WITH bright red-orange belly showing underneath!
    for (let i = 0; i <= 10; i++) {
      const q = i / 10;
      const x = -11 + q * 21;
      const r = 5.4 + Math.sin(q * Math.PI) * 2.8;
      ell(x, 0, 5.0 + q * 0.8, r, r * 0.88, r * 0.72, (l, u, v) => {
        if (v > 0.28) return l > 0.25 ? P : l > -0.15 ? R : M; // vivid red-orange newt belly!
        return skin(l);
      });
    }

    // 4. Rounded cute head lifting smoothly + bright orange chin + amber eyes!
    const hx = 13.5, hy = 0.5, hz = 6.5 + lift * 4.2;
    ell(hx, hy, hz, 7.6, 6.2, 4.8, (l, u, v) => {
      if (v > 0.28) return l > 0.25 ? P : R;
      if (v < -0.35 && u < 0.2) return G;
      return skin(l);
    });
    const esx = cx + (hx + 2.5) * 0.94 - (hy + 4.2) * 0.72, esy = cy + (hx + 2.5) * 0.34 + (hy + 4.2) * 0.48 - (hz + 2.5);
    for (let dy = -2; dy <= 1; dy++) for (let dx = -1; dx <= 2; dx++) pset(esx + dx, esy + dy, 95, (dx >= 0 && dx <= 1 && dy <= 0) ? K : G);
    pset(esx, esy - 1, 96, W);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return newt_iso;
},
function(){
const divingbeetle_iso = (() => {
  // ゲンゴロウ　12fps・36コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,W=5,H=6,J=7,T=8,G=9,Y=10,V=11,L=12,Q=13,Z=14,X=15;
  const hex = ["","#26192c","#443047","#5c5b7a","#8496b8","#fffef6","#783b28","#a64e29","#e5964e","#ffb735","#ffe673","#0f3c36","#b1ed58","#10313a","#186650","#58ad80"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 36;
    const kick = pulse(t, 3, 12, 15, 31);
    const cx = 42 + kick * 2.0, cy = 43 - kick * 1.0;

    function pr(x, y, z, col) {
      const sx = cx + x * 0.88 - y * 0.68, sy = cy + x * 0.34 + y * 0.48 - z, dep = x * 0.5 + y + z * 0.7;
      pset(sx, sy, dep, col);
      pset(sx + 0.65, sy, dep - 0.08, col);
    }
    function seg(x0, y0, z0, x1, y1, z1, r, col) {
      const n = 12;
      for (let i = 0; i <= n; i++) {
        const q = i / n;
        const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, z = z0 + (z1 - z0) * q;
        const sx = cx + x * 0.88 - y * 0.68, sy = cy + x * 0.34 + y * 0.48 - z, dep = x * 0.5 + y + z * 0.7;
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++)
            if (dx * dx + dy * dy <= r * r + 0.1) pset(sx + dx, sy + dy, dep, col);
      }
    }

    // 1. Compact wide feathered hind swimming oars kicking symmetrically!
    const ang = -0.25 + kick * 1.15;
    for (const side of [-1, 1]) {
      const bx = -6.5, by = side * 9.0;
      const kx = bx - 6.0 * Math.cos(ang), ky = by + side * (6.2 + 3.2 * Math.sin(ang));
      const tx = kx - 9.2 * Math.cos(ang - 0.18), ty = ky + side * (6.8 - 4.8 * Math.sin(ang));
      seg(bx, by, 1.5, kx, ky, 1.0, 1.3, B);
      for (let u = 0; u <= 1; u += 0.10) {
        const px = kx + (tx - kx) * u, py = ky + (ty - ky) * u;
        seg(px, py, 0.8, px, py, 0.8, 1.8, u < 0.7 ? Z : S);
        if (u > 0.25) pr(px - 1.8, py - side * 1.4, 0.6, S);
      }
      seg(8.5, side * 8.2, 2.0, 13.5, side * 13.0, 0.5, 1.0, D);
      seg(13.5, side * 13.0, 0.5, 17.5, side * 14.5, 0.0, 0.8, B);
      seg(1, side * 9.8, 1.8, 4.5, side * 14.5, 0.5, 1.0, D);
    }

    // 2. Glossy domed oval deep-green beetle carapace WITH bright golden-yellow border rim!
    const rx = 18.5, ry = 13.5, rz = 9.5;
    const sx0 = cx, sy0 = cy - 2;
    for (let x = -rx; x <= rx; x += 0.75) {
      for (let y = -ry; y <= ry; y += 0.75) {
        const r2 = (x * x) / (rx * rx) + (y * y) / (ry * ry);
        if (r2 > 1) continue;
        const z = Math.sqrt(1 - r2) * rz;
        const nx = x / rx, ny = y / ry, nz = z / rz;
        const lit = -0.35 * nx + 0.55 * ny + 0.78 * nz;
        let col;
        if (r2 > 0.78) col = lit > 0.45 ? Y : lit > 0.08 ? G : T; // iconic yellow rim!
        else if (Math.abs(y) < 0.8 && x < 7) col = V; // center wing seam!
        else if (Math.abs(x - 7.5) < 0.9) col = r2 > 0.6 ? Y : Q; // pronotum groove
        else if (lit > 0.88) col = W; // glossy wet highlight!
        else if (lit > 0.66) col = L;
        else if (lit > 0.40) col = X;
        else if (lit > 0.08) col = Z;
        else if (lit > -0.25) col = Q;
        else col = V;
        // Head shield front
        if (x > 12 && Math.abs(y) < 7.5) {
          col = r2 > 0.82 ? G : (lit > 0.45 ? X : Q);
        }
        pr(x, y, z, col);
      }
    }

    // Cute tiny curved golden antennae & glossy eyes on front-right head
    for (const side of [-1, 1]) {
      seg(15.5, side * 4.5, 2.5, 21.5, side * 8.2, 2.2, 0.8, T);
      const ex = 15, ey = side * 6.8, ez = 4.2;
      pr(ex, ey, ez, K);
      pr(ex - 0.5, ey, ez + 0.8, W);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return divingbeetle_iso;
}
]);
