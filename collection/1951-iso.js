window.pixelBatch("1951-iso",[
function(){
const junglegym_iso = (() => {
  // ジャングルジム　12fps・44コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,M=8,E=9,R=10,H=11,J=12,G=13,Y=14,V=15,U=16,L=17,a=18,b=19,c=20,d=21,s=22;
  const hex = ["","#201729","#35314e","#505478","#788eb7","#abc4e5","#daeefe","#fffefb","#7a1536","#bd1734","#f33743","#883b20","#ad531d","#ffc523","#ffed76","#124135","#43b746","#b1ed58","#1b2b61","#1a54b2","#198be8","#55cdff","#ff9462"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 41, cy = 53;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }
  const ramps = [[M,E,R,s],[H,J,G,Y],[a,b,c,d],[V,U,L,L]];

  function pipeTo(ti, tz, x0, y0, z0, x1, y1, z1, ri, sagAmt) {
    const cols = ramps[ri];
    const len = Math.max(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.9, 1);
    for (let i = 0; i <= len; i++) {
      const q = i / len;
      const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q;
      const z = z0 + (z1 - z0) * q - (sagAmt ? Math.sin(q * Math.PI) * sagAmt : 0);
      const sx = cx + x - y, sy = cy + (x + y) * 0.5 - z, dep = x + y + z;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 2.9) continue;
          const lit = -dx * 0.45 - dy * 0.72;
          psetTo(ti, tz, sx + dx, sy + dy, dep + 0.5 - d2 * 0.18, lit > 0.75 ? cols[3] : lit > 0.1 ? cols[2] : lit > -0.55 ? cols[1] : cols[0]);
        }
    }
  }
  function jointTo(ti, tz, x, y, z, glow) {
    const sx = cx + x - y, sy = cy + (x + y) * 0.5 - z, dep = x + y + z;
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 6.5) continue;
        const lit = -dx * 0.4 - dy * 0.65;
        psetTo(ti, tz, sx + dx, sy + dy, dep + 1.2 - d2 * 0.15, glow > 0.4 ? (lit > 0 ? W : Y) : (lit > 0.8 ? W : lit > 0.1 ? C : lit > -0.55 ? S : B));
      }
  }

  const xs = [-16, 0, 16], ys = [-14, 2, 18];
  const mt = (iy) => iy === 0 ? 1 : 2;
  // Static tier-1 base lattice + feet + lower joints
  for (let iy = 0; iy < 3; iy++)
    for (let ix = 0; ix < 3; ix++) {
      pipeTo(baseInk, baseZ, xs[ix], ys[iy], 0, xs[ix], ys[iy], 15, ix % 2 === 0 ? 2 : 0, 0);
      jointTo(baseInk, baseZ, xs[ix], ys[iy], 0, 0);
      jointTo(baseInk, baseZ, xs[ix], ys[iy], 15, 0);
    }
  for (let iy = 0; iy < 3; iy++)
    for (let ix = 0; ix < 2; ix++) pipeTo(baseInk, baseZ, xs[ix], ys[iy], 15, xs[ix + 1], ys[iy], 15, iy === 2 ? 0 : 1, 0);
  for (let ix = 0; ix < 3; ix++)
    for (let iy = 0; iy < 2; iy++) pipeTo(baseInk, baseZ, xs[ix], ys[iy], 15, xs[ix], ys[iy + 1], 15, 2, 0);

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 44;
    const flex = 2.4 * pulse(t, 2, 12, 15, 28);
    const zTop = 30 - flex * 0.45;

    // Animated top tier bars (flex softly downward)
    for (let iy = 1; iy < 3; iy++)
      for (let ix = 0; ix < 3; ix++) pipeTo(ink, zbuf, xs[ix], ys[iy], 15, xs[ix], ys[iy], zTop, ix === 1 ? 3 : 0, 0);
    for (let iy = 1; iy < 3; iy++)
      for (let ix = 0; ix < 2; ix++) pipeTo(ink, zbuf, xs[ix], ys[iy], zTop, xs[ix + 1], ys[iy], zTop, iy === 2 ? 0 : 1, flex * 0.85);
    for (let ix = 0; ix < 3; ix++)
      pipeTo(ink, zbuf, xs[ix], ys[1], zTop, xs[ix], ys[2], zTop, 3, flex * 0.7);
    for (let iy = 1; iy < 3; iy++)
      for (let ix = 0; ix < 3; ix++)
        jointTo(ink, zbuf, xs[ix], ys[iy], zTop, iy === 2 ? pulse(t, 3 + ix * 9, 7 + ix * 9, 10 + ix * 9, 15 + ix * 9) : 0);

    // Sparkles on front top joints
    for (let ix = 0; ix < 3; ix++) {
      const fl = pulse(t, 3 + ix * 9, 7 + ix * 9, 10 + ix * 9, 15 + ix * 9);
      if (fl > 0.35) {
        const rad = Math.round(fl * 2.6);
        const sx = cx + xs[ix] - ys[2], sy = cy + (xs[ix] + ys[2]) * 0.5 - zTop;
        for (let i = -rad; i <= rad; i++) {
          psetTo(ink, zbuf, sx + i, sy, 999, i === 0 ? W : Y);
          psetTo(ink, zbuf, sx, sy + i, 999, i === 0 ? W : Y);
        }
      }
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
return junglegym_iso;
},
function(){
const horizontalbar_iso = (() => {
  // 鉄棒　12fps・44コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,M=8,E=9,R=10,P=11,a=12,b=13,c=14,d=15,n=16;
  const hex = ["","#201729","#35314e","#505478","#788eb7","#abc4e5","#daeefe","#fffefb","#7a1536","#bd1734","#f33743","#ff7f7d","#1b2b61","#1a54b2","#198be8","#55cdff","#bdffff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 58;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }
  function cylZ(x, y, z0, z1, r, fn) {
    for (let z = z0; z <= z1; z += 0.65)
      for (let ag = 0; ag < 6.283185; ag += 0.2) {
        const nx = Math.cos(ag), ny = Math.sin(ag);
        const lit = -0.35 * nx + 0.65 * ny + 0.25;
        const px = x + nx * r, py = y + ny * r;
        psetTo(baseInk, baseZ, cx + px - py, cy + (px + py) * 0.5 - z, px + py + z, fn(lit));
      }
  }
  // Static red posts, blue clamps & round red dome caps
  for (const px of [-20, 20]) {
    const py = px * 0.08;
    cylZ(px, py, 0, 2.5, 4.4, l => l > 0.3 ? R : l > -0.1 ? E : M);
    cylZ(px, py, 2.5, 36, 3.6, l => l > 0.55 ? P : l > 0.12 ? R : l > -0.25 ? E : M);
    cylZ(px, py, 24.5, 32.5, 4.8, l => l > 0.62 ? n : l > 0.32 ? d : l > 0 ? c : l > -0.3 ? b : a);
    const sx0 = cx + px - py, sy0 = cy + (px + py) * 0.5 - 37.5, d0 = px + py + 37.5;
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -5; dx <= 5; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 27) continue;
        const nz = Math.sqrt(Math.max(0, 27 - d2)) / 5.2;
        const lit = -0.35 * (dx / 5.2) - 0.55 * (dy / 5.2) + 0.76 * nz;
        psetTo(baseInk, baseZ, sx0 + dx, sy0 + dy, d0 + nz * 5.2, lit > 0.72 ? W : lit > 0.42 ? P : lit > 0.05 ? R : lit > -0.3 ? E : M);
      }
  }

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 44;
    const load = 3.8 * pulse(t, 1, 14, 16, 24) - 1.4 * pulse(t, 24, 27, 28, 34);
    const shineX = -22 + t * 1.1;

    for (let u = -1; u <= 1; u += 0.022) {
      const x = u * 18.8, y = x * 0.08, z = 28.5 - load * (1 - u * u);
      const glint = Math.abs(x - shineX) < 3.6;
      const sx0 = cx + x - y, sy0 = cy + (x + y) * 0.5 - z, d0 = x + y + z + 0.6;
      for (let dy = -2; dy <= 2; dy++) {
        const lit = -dy * 0.45 + 0.15;
        const col = (glint && dy <= -1) ? W : dy === -2 ? W : dy === -1 ? C : dy === 0 ? A : dy === 1 ? S : B;
        psetTo(ink, zbuf, sx0, sy0 + dy, d0 + 1.0 - Math.abs(dy) * 0.15, col);
      }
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
return horizontalbar_iso;
},
function(){
const sandbox_iso = (() => {
  // 砂場　12fps・50コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,H=3,J=4,O=5,T=6,G=7,Y=8,I=9,F=10;
  const hex = ["","#281524","#4c2935","#7e3823","#ab4e27","#cd702f","#ec9345","#f5ac48","#ffe797","#ffd680","#fff1bd"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 41, cy = 44;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }
  function plank(x0, x1, y0, y1, z0, z1) {
    for (let x = x0; x <= x1; x += 0.65)
      for (let y = y0; y <= y1; y += 0.65) {
        const edge = Math.abs(x - x0) < 0.7 || Math.abs(x - x1) < 0.7 || Math.abs(y - y0) < 0.7 || Math.abs(y - y1) < 0.7;
        const seam = (Math.abs(x) < 0.45 && y1 - y0 < 8) || (Math.abs(y) < 0.45 && x1 - x0 < 8);
        psetTo(baseInk, baseZ, cx + x - y, cy + (x + y) * 0.5 - z1, x + y + z1, seam ? H : edge ? O : (x + y < -2 ? T : O));
      }
    for (let x = x0; x <= x1; x += 0.65)
      for (let z = z0; z <= z1; z += 0.65) {
        const seam = Math.abs(x) < 0.45 && x1 - x0 > 10;
        psetTo(baseInk, baseZ, cx + x - y1, cy + (x + y1) * 0.5 - z, x + y1 + z, seam ? D : z > z1 - 0.8 ? T : z < (z0 + z1) * 0.45 ? J : O);
        psetTo(baseInk, baseZ, cx + x - y0, cy + (x + y0) * 0.5 - z, x + y0 + z, z < 3.5 ? H : J);
      }
    for (let y = y0; y <= y1; y += 0.65)
      for (let z = z0; z <= z1; z += 0.65) {
        const seam = Math.abs(y) < 0.45 && y1 - y0 > 10;
        psetTo(baseInk, baseZ, cx + x1 - y, cy + (x1 + y) * 0.5 - z, x1 + y + z, seam ? D : z > z1 - 0.8 ? O : z < (z0 + z1) * 0.45 ? H : J);
        psetTo(baseInk, baseZ, cx + x0 - y, cy + (x0 + y) * 0.5 - z, x0 + y + z, z < 3.5 ? J : O);
      }
  }

  // Scaled neatly to ±16 (extent ~83% with crisp breathing room)
  plank(-16, 16, -16, -12.4, -2.5, 6.2);
  plank(-16, -12.4, -12.4, 12.4, -2.5, 6.2);
  plank(12.4, 16, -12.4, 12.4, -2.5, 6.2);
  plank(-16, 16, 12.4, 16, -2.5, 6.2);
  for (const [bx, by] of [[-16, -16], [12.4, -16], [-16, 12.4], [12.4, 12.4]])
    for (let x = bx; x <= bx + 3.6; x += 0.7)
      for (let y = by; y <= by + 3.6; y += 0.7)
        psetTo(baseInk, baseZ, cx + x - y, cy + (x + y) * 0.5 - 6.7, x + y + 6.9, (x < bx + 1.5 && y < by + 1.5) ? I : T);

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 50;
    const fall = pulse(t, 2, 20, 29, 47);
    const mH = 7.0 - 4.2 * fall, hD = 3.6 - 2.8 * fall;
    const invM = 1 / (38 + 16 * fall), eps = 0.7;
    function sandH(x, y) {
      const dm2 = (x + 4.5) * (x + 4.5) + (y + 1.4) * (y + 1.4);
      const dh2 = (x - 4.6) * (x - 4.6) + (y - 2.8) * (y - 2.8);
      return 3.0 + mH * Math.exp(-dm2 * invM) - hD * Math.exp(-dh2 / 30) + 0.3 * Math.sin(x * 0.4 + y * 0.25);
    }

    for (let x = -12.3; x <= 12.3; x += 0.85)
      for (let y = -12.3; y <= 12.3; y += 0.85) {
        const z = sandH(x, y);
        const gx = (sandH(x + eps, y) - z) / eps, gy = (sandH(x, y + eps) - z) / eps;
        const lit = (0.55 * gx - 0.55 * gy + 0.72) / Math.hypot(gx, gy, 1);
        const speck = (((x * 3) | 0) * 17 + ((y * 3) | 0) * 31 & 15) === 0;
        const col = z < 2.2 ? (lit > 0.65 ? T : O) : lit > 0.88 ? F : lit > 0.72 ? (speck ? F : Y) : lit > 0.54 ? (speck ? Y : I) : lit > 0.36 ? G : lit > 0.16 ? T : O;
        const sx = cx + x - y, sy = cy + (x + y) * 0.5 - z, dep = x + y + z;
        psetTo(ink, zbuf, sx, sy, dep, col);
        psetTo(ink, zbuf, sx, sy + 1, dep - 0.25, col);
        psetTo(ink, zbuf, sx + 1, sy, dep - 0.3, col);
        psetTo(ink, zbuf, sx + 1, sy + 1, dep - 0.35, col);
      }

    for (let i = 0; i < 6; i++) {
      const q = (t - i * 4) / 14;
      if (q >= 0 && q < 1 && t < 38) {
        const gx = -2.6 + q * 7.5, gy = -0.8 + q * 3.8 + (i & 1 ? -0.8 : 0.8);
        const gz = sandH(gx, gy) + 0.7;
        psetTo(ink, zbuf, cx + gx - gy, cy + (gx + gy) * 0.5 - gz, gx + gy + gz + 0.8, i & 1 ? F : Y);
      }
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
return sandbox_iso;
},
function(){
const streetbin_iso = (() => {
  // 公共ごみ箱　12fps・44コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,Y=8,V=9,N=10,U=11,L=12,X=13;
  const hex = ["","#241628","#403048","#575677","#818db3","#acbfdf","#deeeff","#fffefa","#fff18b","#12433e","#0f7951","#2bbb66","#85e573","#2dd1c5"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 54;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }
  function bpt(x, y, z, col) { psetTo(baseInk, baseZ, cx + x - y, cy + (x + y) * 0.5 - z, x + y + z, col); }

  // Crisp rounded-box green body with vertical ribs facing front-left (+y)
  function binBox(x0, x1, y0, y1, z0, z1, fnTop, fnL, fnR) {
    for (let x = x0; x <= x1; x += 0.65)
      for (let y = y0; y <= y1; y += 0.65) bpt(x, y, z1, fnTop(x, y));
    for (let x = x0; x <= x1; x += 0.65)
      for (let z = z0; z <= z1; z += 0.65) bpt(x, y1, z, fnL(x, z));
    for (let y = y0; y <= y1; y += 0.65)
      for (let z = z0; z <= z1; z += 0.65) bpt(x1, y, z, fnR(y, z));
  }

  // Lower base plinth + ribbed green lower bin (x: -12..12, y: -10..10, z: -2..20)
  binBox(-12.5, 12.5, -10.5, 10.5, -2, 1.5, () => V, () => V, () => V);
  binBox(-12, 12, -10, 10, 1.5, 20.5, () => N,
    (x, z) => {
      if (z < 3.2) return V;
      if (z > 18.8) return U;
      const rib = (Math.abs(x + 8) < 1 || Math.abs(x + 3.5) < 1 || Math.abs(x - 1) < 1 || Math.abs(x - 5.5) < 1);
      if (rib && z > 4.5 && z < 17) return V;
      return x < -4 ? L : x < 6 ? U : N;
    },
    (y, z) => (z < 3.2 || (Math.abs(y + 4) < 1 || Math.abs(y - 2) < 1) && z > 4.5 && z < 17) ? V : (y > 4 ? U : N)
  );
  // Wide turquoise/green protruding collar belt
  binBox(-13.2, 13.2, -11.2, 11.2, 20.5, 24.0, () => L,
    (x, z) => z > 22.8 ? (x < 0 ? L : X) : (x < -2 ? X : U),
    (y, z) => z > 22.8 ? U : N
  );

  // Smooth rounded dome upper hood (z: 24..40)
  binBox(-12.8, 12.8, -10.8, 10.8, 24, 34, () => U,
    (x, z) => {
      if (Math.abs(x) < 9.5 && z > 24.4 && z < 32.8) return K; // dark opening backing
      return x < -9.5 ? (z > 30 ? L : U) : U;
    },
    (y, z) => z > 32 ? U : (y > 4 ? U : N)
  );
  // Smooth arch crown on top of hood
  for (let z = 34; z <= 41.5; z += 0.65) {
    const q = (z - 34) / 7.5;
    const rx = 12.8 * Math.sqrt(Math.max(0.06, 1 - q * q));
    const ry = 10.8 * Math.sqrt(Math.max(0.06, 1 - q * q));
    for (let x = -rx; x <= rx; x += 0.65)
      for (let y = -ry; y <= ry; y += 0.65) {
        if (Math.abs(x) < rx - 0.9 && Math.abs(y) < ry - 0.9 && z < 40.5) continue;
        const lit = -0.35 * (x / 13) + 0.55 * (y / 11) + 0.85 * q;
        const col = lit > 0.82 ? Y : lit > 0.56 ? L : lit > 0.16 ? U : N;
        bpt(x, y, z, col);
      }
  }
  // Recessed dark cavity fill on front-left (+y = 5.5) so mouth reads deep!
  for (let x = -9.4; x <= 9.4; x += 0.7)
    for (let z = 24.4; z <= 32.8; z += 0.7) bpt(x, 10.9, z, z > 31.8 ? D : K);

  // Pivot pins on left & right of slot
  for (const px of [-10.3, 10.3]) {
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++)
        psetTo(baseInk, baseZ, cx + px - 11.4 + dx, cy + (px + 11.4) * 0.5 - 32.0 + dz, px + 11.4 + 34, dx + dz < 0 ? W : dx + dz > 0 ? B : A);
  }

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 44;
    const push = pulse(t, 3, 13, 19, 28);
    const rebound = pulse(t, 28, 32, 33, 40);
    const flapAng = push * 1.15 + rebound * 0.25;

    // Swinging silver push-flap hinged cleanly at z=32.0
    const sf = Math.sin(flapAng), cf = Math.cos(flapAng);
    for (let fx = -8.8; fx <= 8.8; fx += 0.65)
      for (let h = 0; h <= 7.6; h += 0.65) {
        const fy = 11.0 - sf * h;
        const fz = 32.0 - cf * h;
        const rim = Math.abs(fx) > 7.9 || h < 0.75 || h > 6.8;
        const band = Math.sin(fx * 0.35 + h * 0.32);
        const col = rim ? (h < 1 ? C : S) : (band > 0.5 && flapAng < 0.6 ? W : band > 0.1 ? C : band > -0.35 ? A : S);
        psetTo(ink, zbuf, cx + fx - fy, cy + (fx + fy) * 0.5 - fz, fx + fy + fz + 0.8, col);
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
return streetbin_iso;
},
function(){
const towercrane_iso = (() => {
  // タワークレーン　12fps・52コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,M=8,E=9,R=10,H=11,J=12,O=13,T=14,G=15,Y=16,a=17,c=18,d=19;
  const hex = ["","#201729","#35314e","#505478","#788eb7","#abc4e5","#daeefe","#fffefb","#7a1536","#bd1734","#f33743","#883b20","#ad531d","#d97a12","#f79f2a","#ffc523","#ffed76","#1b2b61","#198be8","#55cdff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 33, cy = 62;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }
  function prTo(ti, tz, x, y, z, col) {
    psetTo(ti, tz, cx + x * 0.94 - y * 0.65, cy + x * 0.25 + y * 0.45 - z, x * 0.4 + y * 1.1 + z * 0.5, col);
  }
  function segTo(ti, tz, x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.9, 1);
    for (let i = 0; i <= len; i++) {
      const q = i / len;
      const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, z = z0 + (z1 - z0) * q;
      const sx = cx + x * 0.94 - y * 0.65, sy = cy + x * 0.25 + y * 0.45 - z, dep = x * 0.4 + y * 1.1 + z * 0.5;
      if (r < 0.75) psetTo(ti, tz, sx, sy, dep, fn(0));
      else {
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++)
            if (dx * dx + dy * dy <= r * r + 0.15) psetTo(ti, tz, sx + dx, sy + dy, dep + 0.2, fn(-dx * 0.5 - dy * 0.6));
      }
    }
  }
  function boxTo(ti, tz, x0, x1, y0, y1, z0, z1, topC, leftC, rightC) {
    for (let x = x0; x <= x1; x += 0.65)
      for (let y = y0; y <= y1; y += 0.65) prTo(ti, tz, x, y, z1, topC(x, y));
    for (let x = x0; x <= x1; x += 0.65)
      for (let z = z0; z <= z1; z += 0.65) prTo(ti, tz, x, y1, z, leftC(x, z));
    for (let y = y0; y <= y1; y += 0.65)
      for (let z = z0; z <= z1; z += 0.65) prTo(ti, tz, x1, y, z, rightC(y, z));
  }
  const yCol = l => l > 0.4 ? Y : l > -0.1 ? G : l > -0.6 ? T : H;

  // Static anchor base, yellow mast tower, operator cab, horizontal jib, counterweight, apex stays
  boxTo(baseInk, baseZ, -8.5, 8.5, -7.5, 7.5, -2.5, 2.2, () => A, (x, z) => z > 1 ? C : S, () => B);
  const mx = 4.2, my = 4.2, mh = 38;
  for (const sx of [-mx, mx]) for (const sy of [-my, my]) segTo(baseInk, baseZ, sx, sy, 2, sx, sy, mh, 1.0, yCol);
  for (let z = 2; z < mh - 2; z += 9) {
    const z2 = Math.min(mh, z + 9);
    segTo(baseInk, baseZ, -mx, my, z, mx, my, z2, 0.7, () => O);
    segTo(baseInk, baseZ, mx, my, z, -mx, my, z2, 0.7, () => O);
    segTo(baseInk, baseZ, mx, -my, z, mx, my, z2, 0.7, () => H);
    segTo(baseInk, baseZ, -mx, -my, z, -mx, my, z2, 0.7, () => J);
    segTo(baseInk, baseZ, -mx, my, z2, mx, my, z2, 0.85, () => G);
    segTo(baseInk, baseZ, mx, -my, z2, mx, my, z2, 0.85, () => O);
  }
  // Operator cab with glossy blue glass pane
  boxTo(baseInk, baseZ, 3.5, 11.5, -3.5, 5.2, 31.5, 39.5, () => Y,
    (x, z) => (x > 5 && x < 10 && z > 33 && z < 38) ? (x < 7.5 && z > 35.5 ? W : d) : G,
    (y, z) => (y > -1.5 && y < 3.5 && z > 33 && z < 38) ? c : O
  );
  // Horizontal jib boom truss
  const jz0 = 38, jz1 = 42.5, jy = 2.8;
  segTo(baseInk, baseZ, -18, -jy, jz0, 36, -jy, jz0, 0.9, yCol);
  segTo(baseInk, baseZ, -18, jy, jz0, 36, jy, jz0, 0.9, yCol);
  segTo(baseInk, baseZ, -18, 0, jz1, 36, 0, jz1, 0.95, yCol);
  for (let x = -18; x < 34; x += 6.5) {
    segTo(baseInk, baseZ, x, jy, jz0, x + 3.2, 0, jz1, 0.65, () => O);
    segTo(baseInk, baseZ, x + 3.2, 0, jz1, x + 6.5, jy, jz0, 0.65, () => O);
    segTo(baseInk, baseZ, x, -jy, jz0, x + 3.2, 0, jz1, 0.65, () => H);
    segTo(baseInk, baseZ, x, -jy, jz0, x, jy, jz0, 0.65, () => J);
  }
  boxTo(baseInk, baseZ, -19, -11, -3.8, 3.8, 34.5, 39.5, () => C, (x, z) => z > 38 ? C : S, () => B);
  segTo(baseInk, baseZ, -2.5, 0, 42, 0, 0, 52, 0.95, yCol);
  segTo(baseInk, baseZ, 2.5, 0, 42, 0, 0, 52, 0.95, yCol);
  segTo(baseInk, baseZ, 0, 0, 51, -16, 0, 42, 0.55, () => S);
  segTo(baseInk, baseZ, 0, 0, 51, 24, 0, 42, 0.55, () => S);

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 52;
    const travel = pulse(t, 2, 18, 27, 47);
    const down = pulse(t, 8, 23, 25, 39);
    const tx = 14 + travel * 16;
    const dropLen = 9 + down * 15;
    const lag = Math.sin(t * Math.PI / 8) * pulse(t, 2, 12, 42, 51) * 2.2;

    const beacon = Math.sin(t * Math.PI / 10) > 0 ? Y : R;
    prTo(ink, zbuf, 0, 0, 53.5, beacon);
    prTo(ink, zbuf, -1, 0, 53.5, R);
    prTo(ink, zbuf, 1, 0, 53.5, E);
    prTo(ink, zbuf, 0, 0, 54.5, W);

    boxTo(ink, zbuf, tx - 2.6, tx + 2.6, -2.8, 2.8, 36.2, 38.4, () => A, () => S, () => B);
    const hx = tx + lag, hz = 36.5 - dropLen;
    segTo(ink, zbuf, tx, 0, 36.5, hx, 0, hz, 0.55, () => D);
    boxTo(ink, zbuf, hx - 1.8, hx + 1.8, -1.6, 1.6, hz - 1.5, hz + 1.5, () => G, () => O, () => H);
    segTo(ink, zbuf, hx, 0, hz - 1.5, hx, 0, hz - 3.8, 0.8, () => B);
    segTo(ink, zbuf, hx, 0, hz - 3.8, hx + 2.2, 0, hz - 5.2, 0.8, () => D);
    segTo(ink, zbuf, hx + 2.2, 0, hz - 5.2, hx + 2.8, 0, hz - 3.2, 0.8, () => S);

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
return towercrane_iso;
},
function(){
const subwayentrance_iso = (() => {
  // 地下鉄の入口　12fps・52コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,Y=8,F=9,a=10,b=11,c=12,d=13,n=14;
  const hex = ["","#1b1933","#302d4f","#485184","#778fbf","#abc7ea","#daefff","#ffffff","#fff18b","#fff4d0","#15295e","#1552af","#148cef","#4dcfff","#a6f2ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 41, cy = 53;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }
  function prTo(ti, tz, x, y, z, col) {
    psetTo(ti, tz, cx + x - y, cy + (x + y) * 0.5 - z, x + y + z, col);
  }
  function boxTo(ti, tz, x0, x1, y0, y1, z0, z1, topC, leftC, rightC) {
    for (let x = x0; x <= x1; x += 0.65)
      for (let y = y0; y <= y1; y += 0.65) prTo(ti, tz, x, y, z1, topC(x, y));
    for (let x = x0; x <= x1; x += 0.65)
      for (let z = z0; z <= z1; z += 0.65) prTo(ti, tz, x, y1, z, leftC(x, z));
    for (let y = y0; y <= y1; y += 0.65)
      for (let z = z0; z <= z1; z += 0.65) prTo(ti, tz, x1, y, z, rightC(y, z));
  }
  function seg(x0, y0, z0, x1, y1, z1, r) {
    const len = Math.max(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.9, 1);
    for (let i = 0; i <= len; i++) {
      const q = i / len;
      const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, z = z0 + (z1 - z0) * q;
      const sx = cx + x - y, sy = cy + (x + y) * 0.5 - z, dep = x + y + z + 0.5;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          if (dx * dx + dy * dy <= r * r + 0.15)
            psetTo(baseInk, baseZ, sx + dx, sy + dy, dep, dx + dy < 0 ? W : dx + dy > 0 ? B : A);
    }
  }

  // Open front-left entrance: side parapet walls only, descending steps fully visible!
  boxTo(baseInk, baseZ, -13, 13, -14, -12, -3, 23, () => D, () => K, () => K);
  // Left parapet wall (-16.5..-12) & upper rear wall
  boxTo(baseInk, baseZ, -16.5, -12, -14, 15.5, -3, 7.5, () => A, (x, z) => z < 0 ? B : S, () => B);
  boxTo(baseInk, baseZ, -16.5, -12, -14, 3, 7.5, 23, () => C, (x, z) => z > 21 ? W : S, () => B);
  // Right parapet wall (12..16.5) stepped down so stairs show clearly!
  boxTo(baseInk, baseZ, 12, 16.5, -14, 15.5, -3, 7.5, () => S, () => B, (y, z) => z < 0 ? D : B);
  boxTo(baseInk, baseZ, 12, 16.5, -14, 3, 7.5, 23, () => A, () => S, () => B);
  // Blue sloped canopy roof awning
  boxTo(baseInk, baseZ, -17.5, 17.5, -14, 6.5, 22.8, 29.0,
    (x, y) => (x < -15.2 || y < -11.5) ? n : (x < -3 && y > -4) ? d : (x > 11 || y > 5.2) ? b : c,
    (x, z) => z > 27.2 ? d : z < 24.0 ? a : b,
    (y, z) => z > 27.2 ? c : a
  );
  // Twin low silver handrails framing the open stairway
  for (const rx of [-14.2, 14.2]) {
    seg(rx, 3, 15.5, rx, 14.5, 11.8, 1.0);
    seg(rx, 14.5, 11.8, rx, 14.5, 7.8, 1.0);
    seg(rx, 9, 13.6, rx, 9, 7.8, 0.85);
    seg(rx, 3.5, 15.3, rx, 3.5, 7.8, 0.85);
  }

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 52;
    const lamp = pulse(t, 2, 8, 28, 46);

    // 5 wide clearly visible stone steps stepping cleanly downward from back tunnel portal toward front!
    for (let i = 0; i < 5; i++) {
      const stage = pulse(t, 6 + i * 2, 12 + i * 2, 27 + i * 2, 42 + i * 2);
      const y0 = -12.0 + i * 5.2;
      const y1 = y0 + 5.2;
      const zT = 6.5 - i * 1.9;
      const tC = stage > 0.65 ? F : stage > 0.25 ? C : (i < 2 ? D : S);
      const rC = stage > 0.65 ? A : stage > 0.25 ? S : (i < 2 ? D : B);
      boxTo(ink, zbuf, -12, 12, y0, y1, -3, zT,
        (x, y) => (y > y1 - 0.9 && stage > 0.2) ? W : tC,
        () => rC,
        () => D
      );
    }

    // Horizontal ceiling light bar under front awning lip
    boxTo(ink, zbuf, -9.5, 9.5, 2.2, 5.2, 21.0, 22.7,
      () => a,
      () => lamp > 0.6 ? W : lamp > 0.3 ? Y : S,
      () => lamp > 0.4 ? Y : B
    );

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
return subwayentrance_iso;
},
function(){
const satellitedish_iso = (() => {
  // パラボラアンテナ　12fps・52コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,c=8,d=9;
  const hex = ["","#1b1933","#302d4f","#485184","#778fbf","#abc7ea","#daefff","#ffffff","#148cef","#4dcfff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 36, cy = 58;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, dep, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= tz[p]) { tz[p] = dep; ti[p] = col; }
  }
  function prTo(ti, tz, x, y, z, col) {
    psetTo(ti, tz, cx + x - y, cy + (x + y) * 0.5 - z, x + y + z, col);
  }
  // Static base pedestal foot + tapered mast + pivot yoke
  for (let z = -3; z <= 3; z += 0.7) {
    const r = 13.5 - z * 0.5;
    for (let ag = 0; ag < 6.283185; ag += 0.1) {
      const x = Math.cos(ag) * r, y = Math.sin(ag) * r;
      const lit = -0.4 * Math.cos(ag) + 0.7 * Math.sin(ag) + (z > 2 ? 0.5 : 0);
      prTo(baseInk, baseZ, x, y, z, z < -1 ? D : lit > 0.55 ? C : lit > 0.1 ? A : lit > -0.25 ? S : B);
    }
  }
  for (let rr = 0; rr <= 12; rr += 0.8)
    for (let ag = 0; ag < 6.283185; ag += 0.16)
      prTo(baseInk, baseZ, Math.cos(ag) * rr, Math.sin(ag) * rr, 3.0, Math.cos(ag) < 0 ? C : A);
  for (let z = 3; z <= 18; z += 0.7) {
    const r = 5.2 - (z - 3) * 0.08;
    for (let ag = 0; ag < 6.283185; ag += 0.22) {
      const nx = Math.cos(ag), ny = Math.sin(ag);
      const lit = -0.35 * nx + 0.7 * ny;
      prTo(baseInk, baseZ, nx * r, ny * r, z, lit > 0.4 ? A : lit > -0.1 ? S : lit > -0.45 ? B : D);
    }
  }
  // Hinge swivel collar at (0, 0, 19)
  for (let dy = -3; dy <= 3; dy++)
    for (let dx = -3; dx <= 3; dx++)
      if (dx * dx + dy * dy <= 11)
        psetTo(baseInk, baseZ, cx + dx, cy - 19 + dy, 21 - (dx * dx + dy * dy) * 0.2, dx + dy < -1 ? A : dx + dy < 2 ? S : B);

  function seg(x0, y0, z0, x1, y1, z1, col) {
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, z = z0 + (z1 - z0) * q;
      const sx = cx + x - y, sy = cy + (x + y) * 0.5 - z, dep = x + y + z + 0.4;
      psetTo(ink, zbuf, sx, sy, dep, col);
      psetTo(ink, zbuf, sx, sy + 1, dep - 0.1, S);
    }
  }

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 52;
    const sweep = pulse(t, 2, 16, 20, 41);
    const elev = 0.52 + 0.34 * sweep; // points upper-right!
    // Aim axis in 3D: pointing right-up (x+, y-, z+)
    const ax = Math.cos(elev) * 0.88;
    const ay = -Math.cos(elev) * 0.47;
    const az = Math.sin(elev);
    // Orthonormal basis (u, v) on dish plane
    const ul = Math.hypot(-ay, ax);
    const ux = -ay / ul, uy = ax / ul;
    const vx = -az * uy, vy = az * ux, vz = ax * uy - ay * ux;
    const ox = -2, oy = 0, oz = 24;
    const dishR = 20.0;

    // 1. Parabolic dish shell (front concave white surface + shaded back rim)
    for (let r = 0; r <= dishR; r += 1.05) {
      const q = r / dishR;
      const depthBack = 6.2 * q * q - 2.0;
      const nA = r < 2 ? 1 : Math.ceil(r * 4.2);
      for (let i = 0; i < nA; i++) {
        const th = (i / nA) * 6.283185;
        const ct = Math.cos(th), st = Math.sin(th);
        const px = ox + ux * r * ct + vx * r * st + ax * depthBack;
        const py = oy + uy * r * ct + vy * r * st + ay * depthBack;
        const pz = oz + vz * r * st + az * depthBack;
        const sx = cx + px - py, sy = cy + (px + py) * 0.5 - pz, dep = px + py + pz;
        const isRim = r > dishR - 1.5;
        // Front concave shading (facing viewer toward upper-right)
        const lit = ct * -0.25 + st * 0.72 + (1 - q) * 0.2;
        const fCol = isRim ? (st > 0 ? W : C) : (lit > 0.5 ? W : lit > 0.12 ? C : lit > -0.25 ? A : S);
        // Back shell offset slightly opposite aim axis
        const bx = px - ax * 2.2, by = py - ay * 2.2, bz = pz - az * 2.2;
        const bsx = cx + bx - by, bsy = cy + (bx + by) * 0.5 - bz, bdep = bx + by + bz;
        const bCol = isRim ? A : (st > 0.1 ? S : st > -0.35 ? B : D);
        psetTo(ink, zbuf, bsx, bsy, bdep, bCol);
        psetTo(ink, zbuf, bsx + 1, bsy, bdep - 0.05, bCol);
        psetTo(ink, zbuf, bsx, bsy + 1, bdep - 0.1, D);
        psetTo(ink, zbuf, sx, sy, dep, fCol);
        psetTo(ink, zbuf, sx + 1, sy, dep - 0.05, fCol);
        psetTo(ink, zbuf, sx, sy + 1, dep - 0.05, fCol);
        psetTo(ink, zbuf, sx + 1, sy + 1, dep - 0.1, fCol);
      }
    }

    // 2. Three slender tripod feed arms converging at sky-blue feedhorn receiver!
    const fx = ox + ax * 19.5, fy = oy + ay * 19.5, fz = oz + az * 19.5;
    for (let i = 0; i < 3; i++) {
      const th = i * 2.0944 + 0.55;
      const rx = ox + (ux * Math.cos(th) + vx * Math.sin(th)) * (dishR - 1.5) + ax * 4.2;
      const ry = oy + (uy * Math.cos(th) + vy * Math.sin(th)) * (dishR - 1.5) + ay * 4.2;
      const rz = oz + vz * Math.sin(th) * (dishR - 1.5) + az * 4.2;
      seg(rx, ry, rz, fx, fy, fz, A);
    }

    // 3. Blue feedhorn receiver tip
    const fsx = cx + fx - fy, fsy = cy + (fx + fy) * 0.5 - fz, fdep = fx + fy + fz + 1.0;
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 9.5) continue;
        psetTo(ink, zbuf, fsx + dx, fsy + dy, fdep - d2 * 0.15, dx + dy < -2 ? W : dx + dy < 1 ? d : dx + dy < 3 ? c : B);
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
return satellitedish_iso;
},
function(){
const elevatordoor_iso = (() => {
  // エレベーターの扉　12fps・46コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,P=8,G=9,U=10,L=11,Z=12;
  const hex = ["","#1b1933","#302d4f","#485184","#778fbf","#abc7ea","#daefff","#ffffff","#ff7f7d","#ffbf24","#43b746","#b1ed58","#008c9a"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 59;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, dep, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= tz[p]) { tz[p] = dep; ti[p] = col; }
  }
  // Gentle 2:1-feel isometric housing facing front-left so twin doors & button panel are super readable
  function prTo(ti, tz, x, y, z, col) {
    psetTo(ti, tz, cx + x * 0.92 - y * 0.72, cy + x * 0.28 + y * 0.48 - z, y * 1.4 + x * 0.35 + z * 0.2, col);
  }
  function box(x0, x1, y0, y1, z0, z1, fnT, fnL, fnR) {
    for (let x = x0; x <= x1; x += 0.65)
      for (let y = y0; y <= y1; y += 0.65) prTo(baseInk, baseZ, x, y, z1, fnT(x, y));
    for (let x = x0; x <= x1; x += 0.65)
      for (let z = z0; z <= z1; z += 0.65) {
        const col = fnL(x, z);
        if (col) prTo(baseInk, baseZ, x, y1, z, col);
      }
    for (let y = y0; y <= y1; y += 0.65)
      for (let z = z0; z <= z1; z += 0.65) prTo(baseInk, baseZ, x1, y, z, fnR(y, z));
  }

  // Outer silver housing frame (x: -20..22, y: -10..6, z: -2..45)
  box(-20, 22, -10, 6, -2, 45,
    (x, y) => y > 4 ? W : (x < 0 ? C : A),
    (x, z) => {
      if (x > -14 && x < 12 && z > 0 && z < 34) return 0; // true doorway cutout!
      if (z > 43 || x < -18.2) return C;
      if (z < 0.5) return B;
      // Right call button plate
      if (x > 14 && x < 19.8 && z > 13 && z < 23) {
        if (x > 15.8 && x < 18 && z > 19.2 && z < 21.4) return G;
        if (x > 15.8 && x < 18 && z > 14.8 && z < 17.0) return P;
        return D;
      }
      return (x < -14 || z > 34) ? (z > 38 ? A : S) : S;
    },
    (y, z) => z < 1 ? D : z > 42 ? A : (y > 2 ? S : B)
  );
  // Interior rear cab wall & silver horizontal handrail!
  for (let x = -13.6; x <= 11.6; x += 0.65)
    for (let z = 0.2; z <= 33.8; z += 0.65) {
      let col = D;
      if (z > 30) col = B;
      else if (z > 13.8 && z < 16.0 && Math.abs(x + 1) < 10.5) col = z > 15 ? C : A;
      else if (z > 2 && z < 5) col = B;
      else if (z > 5 && z < 29 && Math.abs(x + 1) < 9.5) col = (Math.abs(x + 1) < 4) ? S : B;
      prTo(baseInk, baseZ, x, 4.4, z, col); // recessed behind sliding doors!
    }
  // Base threshold sill
  for (let x = -14.5; x <= 12.5; x += 0.65)
    for (let y = 5.0; y <= 6.8; y += 0.65) prTo(baseInk, baseZ, x, y, 0.2, C);

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 46;
    const gap = 11.5 * pulse(t, 7, 18, 26, 37);
    const lampOn = t >= 3 && t < 39;

    // Sliding twin silver doors (clipped strictly inside x: -13.5..11.5!)
    const drawDoor = (x0, x1) => {
      for (let x = Math.max(-13.5, x0); x <= Math.min(11.5, x1); x += 0.65)
        for (let z = 0.5; z <= 33.8; z += 0.65) {
          const gloss = Math.abs((x - x0) * 0.8 + (z - 16) * 0.35 - 5) < 3.2;
          const seam = x < x0 + 0.7 || x > x1 - 0.7 || z < 1.5;
          const col = seam ? B : gloss ? C : A;
          prTo(ink, zbuf, x, 5.9, z, col);
        }
    };
    drawDoor(-13.5 - gap, -1.2 - gap);
    drawDoor(-0.8 + gap, 11.5 + gap);

    // Arrival triangle lamp at top center (x: -1, z: 36.5..42)
    for (let z = 36.2; z <= 42.0; z += 0.65) {
      const w = (42.2 - z) * 0.65;
      for (let x = -1 - w; x <= -1 + w; x += 0.65)
        prTo(ink, zbuf, x, 6.2, z, lampOn ? ((z > 37.8 && Math.abs(x + 1) < w * 0.55) ? L : U) : Z);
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
return elevatordoor_iso;
},
function(){
const rubberboat_iso = (() => {
  // ゴムボート　12fps・44コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,R=8,H=9,J=10,O=11,T=12,G=13,I=14;
  const hex = ["","#201729","#35314e","#505478","#788eb7","#abc4e5","#daeefe","#fffefb","#f33743","#883b20","#ad531d","#ed5512","#ff8120","#ffbb41","#ffe1ab"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  function pset(x, y, dep, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 44;
    const wave = Math.sin(t * Math.PI / 22);
    const pitch = wave * 0.14;
    const cx = 42, cy = 44;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const vib = (t & 2) ? 0.9 : -0.6;
    const sc = 1.15;

    function pr(x, y, z, col) {
      const xs = x * sc, ys = y * sc, zs = z * sc;
      const rx = xs * cp - zs * sp, rz = xs * sp + zs * cp;
      pset(cx + rx * 0.92 - ys * 0.68, cy + rx * 0.36 + ys * 0.48 - rz, rx * 0.5 + ys + rz * 0.9, col);
    }

    for (let x = -17; x <= 18; x += 1.15)
      for (let y = -9; y <= 9; y += 1.15) {
        if (x > 10 && Math.abs(y) > 9 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 10) / 10, 2)))) continue;
        const isBench = x > -6 && x < 2 && Math.abs(y) < 8.5;
        const col = isBench ? (y > 4 ? G : I) : (Math.abs(x + 2) < 1.2 || Math.abs(y) > 7 ? D : B);
        pr(x, y, isBench ? 4.8 : 0.2, col);
        pr(x + 0.6, y, isBench ? 4.8 : 0.2, col);
      }

    const rT = 5.4;
    function tubeBall(tx, ty, tz) {
      const xs = tx * sc, ys = ty * sc, zs = tz * sc;
      const rx = xs * cp - zs * sp, rz = xs * sp + zs * cp;
      const sx0 = cx + rx * 0.92 - ys * 0.68, sy0 = cy + rx * 0.36 + ys * 0.48 - rz;
      const d0 = rx * 0.5 + ys + rz * 0.9;
      for (let dy = -5; dy <= 5; dy++)
        for (let dx = -5; dx <= 5; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rT * rT) continue;
          const nz = Math.sqrt(rT * rT - d2) / rT;
          const lit = -0.35 * (dx / rT) - 0.55 * (dy / rT) + 0.76 * nz;
          const col = (tx > 15 && Math.abs(dy) < 2 && dx > 0) ? W : lit > 0.7 ? I : lit > 0.42 ? G : lit > 0.08 ? T : lit > -0.28 ? O : J;
          pset(sx0 + dx, sy0 + dy, d0 + nz * 4.8, col);
        }
    }
    for (let x = -18; x <= 8; x += 2.2) { tubeBall(x, -10.5, 5.2); tubeBall(x, 10.5, 5.2); }
    for (let ag = -1.57; ag <= 1.57; ag += 0.2)
      tubeBall(8 + Math.cos(ag) * 14.5, Math.sin(ag) * 10.5, 5.2 + Math.cos(ag) * 1.4);

    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const rx = -10 + i * 8.5, ry = side * 12.2;
        for (let u = 0; u <= 1; u += 0.16) pr(rx + u * 6.5, ry + side * 0.8, 7.6 - Math.sin(u * Math.PI) * 1.4, D);
        pr(rx, ry, 7.8, A); pr(rx + 6.5, ry, 7.8, A);
      }
    }

    for (let y = -7.5; y <= 7.5; y += 1.0)
      for (let z = 1.5; z <= 8.5; z += 1.0) pr(-18.5, y, z, z > 7.5 ? T : J);
    const mz = vib;
    for (let x = -25; x <= -17.5; x += 1.0)
      for (let y = -4.2; y <= 4.2; y += 1.0)
        for (let z = 8.5 + mz; z <= 15.8 + mz; z += 1.0) {
          if (x > -24 && x < -18.5 && y > -3.2 && y < 3.2 && z < 14.8 + mz) continue;
          const col = (z > 10.6 + mz && z < 12.2 + mz) ? R : z > 14.8 + mz ? (x < -21 ? W : C) : (y > 3.2 ? A : x > -18.4 ? B : S);
          pr(x, y, z, col);
        }
    for (let z = -3.5 + mz; z <= 8.5 + mz; z += 0.9)
      for (let y = -1.8; y <= 1.8; y += 1.0) pr(-22.0, y, z, z < 0 ? B : y > 0.6 ? S : B);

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
return rubberboat_iso;
},
function(){
const rollercoaster_iso = (() => {
  // ジェットコースター　12fps・52コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,M=8,E=9,R=10,P=11,H=12,J=13,O=14,G=15,Y=16,I=17,a=18,b=19,c=20;
  const hex = ["","#201729","#35314e","#505478","#788eb7","#abc4e5","#daeefe","#fffefb","#7a1536","#bd1734","#f33743","#ff7f7d","#883b20","#ad531d","#d97a12","#ffc523","#ffed76","#ffe1ab","#1b2b61","#1a54b2","#198be8"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  function pset(x, y, dep, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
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
    const t = frame % 52;
    const lock = pulse(t, 1, 9, 37, 49);
    const dip = pulse(t, 10, 21, 24, 38);
    const ang = 0.22 * dip;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const cx = 42, cy = 49, sc = 1.18;

    function pr(x, y, z, col) {
      const xs = x * sc, ys = y * sc, zs = z * sc;
      const rx = xs * ca + zs * sa, rz = -xs * sa + zs * ca;
      const sx = cx + rx * 0.96 - ys * 0.72, sy = cy + rx * 0.34 + ys * 0.48 - rz;
      const dep = rx * 0.5 + ys + rz * 0.95;
      pset(sx, sy, dep, col);
      pset(sx + 0.7, sy, dep - 0.1, col);
    }

    for (let x = -19; x <= 21; x += 0.85) {
      const nose = x > 9 ? (x - 9) / 12 : 0;
      const hw = 10.5 * Math.sqrt(Math.max(0.12, 1 - nose * nose * 0.82));
      const hTop = 13.0 - nose * nose * 6.0;
      for (let z = 0; z <= hTop; z += 0.85) {
        const col = z < 1.8 ? M : (z > 5.8 && z < 8.6) ? (x > 14 ? I : G) : z > hTop - 1.4 ? (x < 4 ? W : P) : (x > 15 ? E : R);
        pr(x, hw, z, col);
        if (x > 9) pr(x, -hw, z, E);
      }
      for (let y = -hw; y <= hw; y += 0.9) {
        if (x > 9 || x < -17) pr(x, y, hTop, (y > 2 && x < 16) ? P : (x > 17 ? I : (x > 13 ? R : E)));
        else if (Math.abs(y) > hw - 1.8) pr(x, y, hTop, y > 0 ? P : R);
        else pr(x, y, 2.8, D);
      }
    }
    for (let y = -10.5; y <= 10.5; y += 0.9)
      for (let z = 0; z <= 13.0; z += 0.9) pr(-19, y, z, z > 11.5 ? P : E);

    for (const sx of [-12, 1.5]) {
      for (let y = -8.2; y <= 8.2; y += 0.9) {
        if (Math.abs(y) < 1.1) continue;
        for (let z = 3.5; z <= 22.0; z += 0.9) {
          const w = z > 19.0 ? 2.8 : 3.6;
          if (Math.abs(y) > 4.4 + w || Math.abs(y) < 4.4 - w) continue;
          const frontLit = sx + (z - 3.5) * -0.12;
          pr(frontLit, y, z, z > 19.2 ? (y > 3.5 ? C : b) : (y > 2.5 ? c : b));
          pr(frontLit - 2.4, y, z, a);
        }
      }
    }

    const barAng = 0.25 + lock * 0.95;
    const sb = Math.sin(barAng), cb = Math.cos(barAng);
    for (const bx of [-5.8, 7.6]) {
      for (const side of [-1, 1])
        for (let l = 0; l <= 10.0; l += 0.85) pr(bx - sb * l, side * 7.6, 11.2 + cb * l, l > 7.5 ? Y : G);
      const tx = bx - sb * 9.8, tz = 11.2 + cb * 9.8;
      for (let y = -7.8; y <= 7.8; y += 0.8) {
        pr(tx, y, tz, Y);
        pr(tx, y, tz - 1.1, G);
        pr(tx, y, tz - 2.0, O);
      }
    }

    for (const wx of [-11.5, 8.5])
      for (let dy = -3; dy <= 3; dy++)
        for (let dz = -3; dz <= 3; dz++) {
          const d2 = dy * dy + dz * dz;
          if (d2 > 9.5) continue;
          pr(wx + dy * 0.85, 10.8, -1.6 + dz, dz > 1 ? C : d2 < 2 ? D : dz > -1 ? A : B);
          pr(wx + dy * 0.85, 10.8, -6.0 + dz * 0.7, dz > 0 ? A : S);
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
return rollercoaster_iso;
}
]);
