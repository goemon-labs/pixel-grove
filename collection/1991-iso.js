window.pixelBatch("1991-iso",[
function(){
const cryingface_iso = (() => {
  // 泣き顔　12fps・44コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,B=2,A=3,W=4,P=5,j=6,H=7,J=8,O=9,G=10,Y=11,F=12,Q=13,b=14,c=15,d=16,n=17;
  const hex = ["","#191837","#553359","#accafa","#ffffff","#ff8a6e","#492134","#773520","#9d4320","#ef8423","#ffca2f","#ffe972","#fff4d0","#10446e","#1252ba","#108cf1","#40cdff","#9af4ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const cx = 38, cy = 41, r0 = 26;

  function pset(sx, sy, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi >= 1 && xi < size - 1 && yi >= 1 && yi < size - 1) ink[yi * size + xi] = col;
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    const t = frame % 44;
    const sob = pulse(t, 1, 12, 21, 38);
    const fall = pulse(t, 0, 24, 30, 39);

    // 1. Plump 3D extruded yellow coin/sphere side wall (angled gently forward-right in iso!)
    for (let k = 8; k >= 1; k--) {
      const ox = k * 0.82, oy = -k * 0.36;
      for (let dy = -r0; dy <= r0; dy++)
        for (let dx = -r0; dx <= r0; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r0 * r0) continue;
          const col = k > 6 ? O : dy > 8 ? H : dy > -6 ? J : O;
          pset(cx + ox + dx, cy + oy + dy, col);
        }
    }

    // 2. Front glossy rounded face disc with rosy cheeks
    for (let dy = -r0; dy <= r0; dy++)
      for (let dx = -r0; dx <= r0; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r0 * r0) continue;
        const u = dx / r0, v = dy / r0;
        const nz = Math.sqrt(1 - u * u - v * v);
        const lit = -0.35 * u - 0.5 * v + 0.8 * nz;
        const cheek = Math.hypot(u + 0.54, v - 0.14) < 0.22 || Math.hypot(u - 0.52, v - 0.12) < 0.22;
        const col = cheek ? P : Math.hypot(u + 0.36, v + 0.42) < 0.18 ? W : Math.hypot(u + 0.32, v + 0.36) < 0.32 ? F : lit > 0.65 ? Y : lit > 0.25 ? G : lit > -0.15 ? O : J;
        pset(cx + dx, cy + dy, col);
      }

    // 3. Worried slanted eyebrows + glossy tearful eyes!
    const fy = cy + Math.round(sob);
    for (let i = -8; i <= -2; i++) {
      const y = fy - 11 - Math.round((i + 8) * 0.65);
      pset(cx + i - 2, y, j); pset(cx + i - 2, y + 1, j);
      pset(cx - i + 2, y, j); pset(cx - i + 2, y + 1, j);
    }
    for (const ex of [cx - 9, cx + 9]) {
      for (let dy = -5; dy <= 5; dy++)
        for (let dx = -5; dx <= 5; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 26) continue;
          let col = dy > 2 ? (dy > 3 ? b : d) : d2 < 9 ? K : B;
          if (dx === -2 && dy === -2 || dx === -1 && dy === -2 || dx === -2 && dy === -1) col = W;
          else if (dx === 2 && dy === -1) col = W;
          if (dy === 3 && Math.abs(dx) < 3) col = n;
          pset(ex + dx, fy - 2 + dy, col);
        }
    }

    // 4. Trembling downturned frown mouth
    const mx = cx + Math.round(sob * Math.sin(t * Math.PI / 2));
    for (let dx = -7; dx <= 7; dx++) {
      const arch = Math.round((dx * dx) / 11);
      pset(mx + dx, fy + 10 + arch, H);
      pset(mx + dx, fy + 11 + arch, j);
    }

    // 5. Rolling cyan glossy teardrop falling from right eye!
    if (t > 1 && t < 31) {
      const sc = 0.45 + 0.55 * pulse(t, 2, 11, 24, 30);
      const tx = cx + 12 + Math.sin(fall * Math.PI) * 1.4;
      const ty = fy + 4 + 17 * fall * fall;
      const tr = 4.6 * sc;
      for (let dy = -Math.ceil(tr * 1.4); dy <= Math.ceil(tr); dy++)
        for (let dx = -Math.ceil(tr); dx <= Math.ceil(tr); dx++) {
          const taper = dy < 0 ? (1 + dy / (tr * 1.5)) : 1;
          if (taper <= 0 || Math.hypot(dx / taper, dy) > tr) continue;
          pset(tx + dx, ty + dy, dx < 0 && dy < 0 ? W : dy > tr * 0.4 ? b : Math.abs(dx) < tr * 0.4 ? n : d);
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
return cryingface_iso;
},
function(){
const angryface_iso = (() => {
  // 怒り顔　12fps・42コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,S=3,A=4,C=5,W=6,M=7,E=8,R=9,P=10,Y=11,F=12,s=13;
  const hex = ["","#191837","#32305b","#738ec5","#accafa","#def3ff","#ffffff","#871742","#bb1332","#f93632","#ff8a59","#fff18b","#fff4d0","#ffac5f"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const cx = 38, cy = 41;

  function pset(sx, sy, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi >= 1 && xi < size - 1 && yi >= 1 && yi < size - 1) ink[yi * size + xi] = col;
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    const t = frame % 42;
    const flare = pulse(t, 2, 14, 18, 32);
    const rx = 25.5 + flare * 2.5, ry = 25.5;

    // 1. Chunky 3D extruded crimson iso face disc
    for (let k = 8; k >= 1; k--) {
      const ox = k * 0.82, oy = -k * 0.36;
      for (let dy = -26; dy <= 26; dy++)
        for (let dx = -28; dx <= 28; dx++) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) > 1) continue;
          pset(cx + ox + dx, cy + oy + dy, k > 6 ? E : dy > 6 ? M : E);
        }
    }

    // 2. Front glossy crimson-to-peach angry face!
    for (let dy = -26; dy <= 26; dy++)
      for (let dx = -28; dx <= 28; dx++) {
        const u = dx / rx, v = dy / ry;
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        const lit = -0.3 * u - 0.5 * v + 0.8 * nz;
        let col;
        if (Math.hypot(u + 0.35, v + 0.44) < 0.17) col = W;
        else if (Math.hypot(u + 0.30, v + 0.36) < 0.32) col = P;
        else if (v > 0.25) col = v > 0.55 ? s : P;
        else col = lit > 0.45 ? R : lit > 0.05 ? E : M;
        pset(cx + dx, cy + dy, col);
      }

    // 3. Glaring eyes + thick pinching furrowed brows!
    const mv = Math.round(2.4 * flare);
    for (const side of [-1, 1]) {
      const ex = cx + side * 9.5;
      for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy > 18) continue;
          pset(ex + dx, cy - 1 + dy, (dx * dx + dy * dy < 9) ? K : F);
        }
      pset(ex - 1, cy - 2, W);
      // Thick angry slanted brow
      for (let i = 0; i <= 11; i++) {
        const bx = cx + side * (2 + i) - side * mv;
        const by = cy - 4 - Math.round(i * 0.6) + mv;
        for (let h = 0; h < 3; h++) pset(bx, by - h, h === 1 ? D : K);
      }
    }

    // 4. Clenched white toothy grin!
    const mw = 11 + Math.round(flare * 2), mh = 4 - Math.round(flare * 0.8);
    for (let dy = -mh; dy <= mh; dy++)
      for (let dx = -mw; dx <= mw; dx++) {
        const col = Math.abs(dy) === mh || Math.abs(dx) === mw ? K : dy === 0 || Math.abs(dx) === 5 || dx === 0 ? A : dy < 0 ? W : C;
        pset(cx + dx, cy + 12 + dy, col);
      }

    // 5. Pulsing red-gold cross anger vein mark on upper-right forehead!
    const vx = cx + 15, vy = cy - 14;
    const arm = 4 + Math.round(flare * 2.2);
    for (const [sx, sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]) {
      for (let i = 2; i <= arm; i++) {
        pset(vx + sx * i, vy + sy * 2, Y);
        pset(vx + sx * 2, vy + sy * i, Y);
        pset(vx + sx * i, vy + sy * 1, E);
        pset(vx + sx * 1, vy + sy * i, E);
        pset(vx + sx * i, vy + sy * 3, E);
        pset(vx + sx * 3, vy + sy * i, E);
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
return angryface_iso;
},
function(){
const surprisedface_iso = (() => {
  // 驚き顔　12fps・44コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,A=3,C=4,W=5,M=6,R=7,P=8,O=9,G=10,Y=11,I=12,c=13,d=14,n=15;
  const hex = ["","#191837","#32305b","#caeaf1","#def3ff","#ffffff","#871742","#fa3447","#ff966a","#e67926","#ffbf24","#ffed91","#ffdd85","#3a99f2","#8bd3ff","#9af4ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const cx = 38, cy = 41, rx = 22.5, ry = 27.5;

  function pset(sx, sy, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi >= 1 && xi < size - 1 && yi >= 1 && yi < size - 1) ink[yi * size + xi] = col;
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    const t = frame % 44;
    const sur = pulse(t, 3, 11, 16, 31);

    // 1. Chunky 3D extruded iso egg-shaped face wall!
    for (let k = 8; k >= 1; k--) {
      const ox = k * 0.82, oy = -k * 0.36;
      for (let dy = -28; dy <= 28; dy++)
        for (let dx = -23; dx <= 23; dx++) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) > 1) continue;
          pset(cx + ox + dx, cy + oy + dy, dy < -3 ? c : dy < 4 ? d : O);
        }
    }

    // 2. Front icy-blue top blending into warm yellow-gold bottom!
    for (let dy = -28; dy <= 28; dy++)
      for (let dx = -23; dx <= 23; dx++) {
        const u = dx / rx, v = dy / ry;
        if (u * u + v * v > 1) continue;
        let col;
        if (Math.hypot(u + 0.32, v + 0.48) < 0.16) col = W;
        else if (Math.hypot(u + 0.60, v - 0.12) < 0.19 || Math.hypot(u - 0.60, v - 0.12) < 0.19) col = P;
        else if (v < -0.58) col = u < 0 ? d : c;
        else if (v < -0.20) col = u < -0.2 ? n : d;
        else if (v < 0.08) col = u < 0 ? C : A;
        else if (v < 0.48) col = u < 0 ? Y : I;
        else col = u < -0.2 ? I : v > 0.78 ? O : G;
        pset(cx + dx, cy + dy, col);
      }

    // 3. Raised thin surprised eyebrows!
    const bUp = Math.round(3.2 * sur);
    for (const side of [-1, 1]) {
      for (let i = -5; i <= 4; i++) {
        const arch = Math.round((i * i) / 9);
        pset(cx + side * 8.5 + i, cy - 16 - bUp + arch, D);
        pset(cx + side * 8.5 + i, cy - 15 - bUp + arch, D);
      }
    }

    // 4. Huge widening white round eyes with tiny black pupils!
    const er = 7.4 + sur * 1.6;
    for (const side of [-1, 1]) {
      const ex = cx + side * 8.5;
      for (let dy = -Math.ceil(er); dy <= Math.ceil(er); dy++)
        for (let dx = -Math.ceil(er); dx <= Math.ceil(er); dx++) {
          const d = Math.hypot(dx, dy) / er;
          if (d > 1) continue;
          const col = d > 0.88 ? K : dy > er * 0.5 ? A : d < 0.34 ? K : W;
          pset(ex + dx, cy - 3 + dy, col);
        }
    }

    // 5. Vertical oval open surprised mouth popping taller & wider!
    const mrX = 4.6 + sur * 2.4, mrY = 6.2 + sur * 3.8;
    for (let dy = -Math.ceil(mrY); dy <= Math.ceil(mrY); dy++)
      for (let dx = -Math.ceil(mrX); dx <= Math.ceil(mrX); dx++) {
        const r2 = (dx * dx) / (mrX * mrX) + (dy * dy) / (mrY * mrY);
        if (r2 > 1) continue;
        pset(cx + dx, cy + 13 + dy, r2 > 0.72 ? M : dy > mrY * 0.42 ? P : dy > mrY * 0.18 ? R : K);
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
return surprisedface_iso;
},
function(){
const peacehand_iso = (() => {
  // ピースサイン　12fps・44コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,H=3,J=4,O=5,T=6,G=7,Y=8,I=9,F=10;
  const hex = ["","#191837","#ffffff","#773520","#b5521b","#e48214","#ffac32","#ffcd3c","#ffea74","#ffe1a0","#fff4d0"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const front = new Uint8Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; front[p] = col; }
  }
  function cap(x0, y0, x1, y1, r, dep, colFn) {
    const len = Math.max(Math.hypot(x1 - x0, y1 - y0) * 0.65, 1);
    const ri = Math.ceil(r), r2m = r * r + 0.2;
    for (let i = 0; i <= len; i++) {
      const q = i / len, mx = x0 + (x1 - x0) * q, my = y0 + (y1 - y0) * q;
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r2m) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / r2m));
          pset(mx + dx, my + dy, dep + nz * r, colFn(-dx / r * 0.35 - dy / r * 0.45 + nz * 0.8, q));
        }
    }
  }
  const skin = l => l > 0.72 ? F : l > 0.45 ? Y : l > 0.15 ? G : l > -0.2 ? T : O;
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    front.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 44;
    const gather = pulse(t, 3, 13, 16, 23);
    const spring = pulse(t, 23, 26, 27, 35);
    const spread = 0.35 - 0.27 * gather + 0.08 * spring;
    const tilt = -0.10 * gather + 0.05 * spring;
    const cx = 38, cy = 48, ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rot = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];

    const [b1x, b1y] = rot(-4.5, -4), [t1x, t1y] = rot(-4.5 - Math.sin(spread) * 28, -4 - Math.cos(spread) * 28);
    cap(b1x, b1y, t1x, t1y, 4.9, 22, (l, q) => q > 0.85 && l > 0.55 ? W : skin(l));
    const [b2x, b2y] = rot(4.2, -3.5), [t2x, t2y] = rot(4.2 + Math.sin(spread) * 26, -3.5 - Math.cos(spread) * 26);
    cap(b2x, b2y, t2x, t2y, 4.9, 24, (l, q) => q > 0.85 && l > 0.55 ? W : skin(l));
    const [px0, py0] = rot(-2, 4), [px1, py1] = rot(1, 12);
    cap(px0, py0, px1, py1, 12.6, 18, skin);
    const [r0x, r0y] = rot(7, 0), [r1x, r1y] = rot(6, 7);
    cap(r0x, r0y, r1x, r1y, 4.4, 30, skin);
    const [k0x, k0y] = rot(12, 2.5), [k1x, k1y] = rot(11, 8.5);
    cap(k0x, k0y, k1x, k1y, 3.8, 29, skin);
    const [th0x, th0y] = rot(-10, 6.5), [th1x, th1y] = rot(3.5, 2.5);
    cap(th0x, th0y, th1x, th1y, 4.8, 36, (l, q) => q > 0.8 && l > 0.5 ? F : skin(l));

    // Fast 2-pass 3D isometric extrusion!
    ink.set(front);
    for (let k = 1; k <= 5; k++) {
      const ox = (k * 0.8 + 0.5) | 0, oy = -(k * 0.35 + 0.5) | 0, col = k > 3 ? H : J;
      for (let y = 1; y < size - 1; y++) {
        const ty = y + oy;
        if (ty < 1 || ty >= size - 1) continue;
        const sr = y * size, tr = ty * size;
        for (let x = 1; x < size - 1; x++) {
          if (!front[sr + x]) continue;
          const tx = x + ox;
          if (tx >= 1 && tx < size - 1 && !ink[tr + tx]) ink[tr + tx] = col;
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
return peacehand_iso;
},
function(){
const handshake_iso = (() => {
  // 握手　12fps・32コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,A=3,W=4,H=5,J=6,O=7,T=8,I=9,F=10,a=11,b=12,c=13,d=14;
  const hex = ["","#2c192b","#32305b","#accafa","#ffffff","#682937","#9f4b2c","#d97c3c","#f4a668","#ffcb8e","#fff0bd","#12286e","#1252ba","#108cf1","#40cdff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function cap(x0, y0, x1, y1, r, dep, fn) {
    const len = Math.max(Math.hypot(x1 - x0, y1 - y0) * 0.36, 1);
    const ri = Math.ceil(r), r2m = r * r + 0.2;
    for (let i = 0; i <= len; i++) {
      const q = i / len, mx = x0 + (x1 - x0) * q, my = y0 + (y1 - y0) * q;
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r2m) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / r2m));
          pset(mx + dx, my + dy, dep + nz * r, fn(-dx / r * 0.35 - dy / r * 0.5 + nz * 0.78, q));
        }
    }
  }
  const lightSkin = l => l > 0.65 ? F : l > 0.25 ? I : l > -0.15 ? T : O;
  const darkSkin = l => l > 0.62 ? T : l > 0.25 ? O : l > -0.15 ? J : H;

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 32;
    const wave = Math.sin(t * Math.PI / 8) * Math.sin(t * Math.PI / 32);
    const shake = -wave * 4.0;
    const cx = 41, cy = 42 + shake;

    cap(cx - 15, cy - 3, cx + 4, cy + 4, 10.2, 18, lightSkin);
    cap(cx + 14, cy - 3, cx - 5, cy + 5, 10.5, 14, darkSkin);
    for (let i = 0; i < 4; i++) {
      const oy = i * 4.3;
      cap(cx - 8 + i * 2.2, cy + 5 + oy * 0.7, cx - 2 + i * 2.2, cy + 10.5 + oy * 0.6, 3.3, 29 - i * 0.5, darkSkin);
    }
    cap(cx - 11, cy - 5.5, cx + 1, cy - 1.8, 4.2, 32, lightSkin);
    cap(cx - 24, cy - 10 - shake * 0.45, cx - 15, cy - 2.5 - shake * 0.1, 7.8, 34, l => l > 0.35 ? b : a);
    cap(cx - 15, cy - 2.5 - shake * 0.1, cx - 13, cy - 1 - shake * 0.1, 6.8, 33, l => l > 0.3 ? W : A);
    cap(cx + 24, cy - 10 - shake * 0.45, cx + 15, cy - 2.5 - shake * 0.1, 7.8, 35, l => l > 0.45 ? d : l > 0.05 ? c : b);
    cap(cx + 15, cy - 2.5 - shake * 0.1, cx + 13, cy - 1 - shake * 0.1, 6.8, 33, l => l > 0.3 ? W : A);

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
return handshake_iso;
},
function(){
const autoplay_iso = (() => {
  // 自動再生　12fps・40コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,B=2,C=3,W=4,a=5,b=6,c=7,d=8,n=9;
  const hex = ["","#191837","#4b5b91","#def3ff","#ffffff","#12286e","#1252ba","#108cf1","#40cdff","#9af4ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 38, cy = 41;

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
    const t = frame % 40;
    const turn = pulse(t, 2, 29, 31, 39);
    const rot = t <= 29 ? turn * 6.283185 : 0;
    const beat = 1 + 0.16 * pulse(t, 27, 31, 33, 38);

    // 1. Thick 3D beveled blue broken circular arc + orbiting arrowhead!
    for (let k = 6; k >= 0; k--) {
      const ox = k * 0.78, oy = -k * 0.34;
      const isTop = k === 0;
      for (let ag = 0.45; ag <= 5.55; ag += 0.032) {
        const th = ag + rot;
        const ct = Math.cos(th), st = Math.sin(th);
        for (let r = 19.5; r <= 27.5; r += 0.85) {
          const sx = cx + ox + ct * r, sy = cy + oy + st * r;
          const col = !isTop ? (k > 3 ? a : b) : (r > 26.2 ? n : st < -0.2 ? n : ct < 0 ? d : c);
          pset(sx, sy, (isTop ? 20 : 12 - k), col);
        }
      }
      // Chunky arrowhead triangle riding at end of arc!
      const tipA = 5.55 + rot;
      const tx = Math.cos(tipA) * 23.5, ty = Math.sin(tipA) * 23.5;
      const nx = -Math.sin(tipA), ny = Math.cos(tipA); // forward tangent
      const rx = Math.cos(tipA), ry = Math.sin(tipA); // radial outward
      for (let s = -4; s <= 10; s += 0.8) {
        const hw = (1 - (s + 4) / 14) * 9.0;
        for (let w = -hw; w <= hw; w += 0.8) {
          const px = cx + ox + tx + nx * s + rx * w;
          const py = cy + oy + ty + ny * s + ry * w;
          pset(px, py, (isTop ? 24 : 13 - k), !isTop ? a : s < 2 ? n : d);
        }
      }
    }

    // 2. Raised glossy white right-facing Play triangle pulsing once!
    const pw = 13.5 * beat, ph = 13.0 * beat;
    for (let k = 6; k >= 0; k--) {
      const ox = k * 0.78, oy = -k * 0.34;
      const isTop = k === 0;
      for (let x = -pw * 0.55; x <= pw * 0.9; x += 0.78) {
        const q = (x + pw * 0.55) / (pw * 1.45);
        const hh = ph * (1 - q);
        for (let y = -hh; y <= hh; y += 0.78) {
          const col = !isTop ? (k > 3 ? B : C) : (y < -hh * 0.35 || q < 0.25 ? W : C);
          pset(cx + ox + x, cy + oy + y, isTop ? 36 : 28 - k, col);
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
return autoplay_iso;
},
function(){
const swipe_iso = (() => {
  // 横スワイプ　12fps・48コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,B=2,S=3,A=4,C=5,W=6,a=7,b=8,c=9,d=10,n=11;
  const hex = ["","#191837","#4b5b91","#738ec5","#accafa","#def3ff","#ffffff","#12286e","#1252ba","#108cf1","#40cdff","#9af4ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const front = new Uint8Array(size * size);
  const fType = new Uint8Array(size * size); // 1=blue arrow, 2=white hand
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(sx, sy, dep, col, tp) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; front[p] = col; fType[p] = tp; }
  }
  function cap(x0, y0, x1, y1, r, dep) {
    const len = Math.max(Math.hypot(x1 - x0, y1 - y0) * 0.65, 1);
    const ri = Math.ceil(r), r2m = r * r + 0.2;
    for (let i = 0; i <= len; i++) {
      const q = i / len, mx = x0 + (x1 - x0) * q, my = y0 + (y1 - y0) * q;
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r2m) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / r2m));
          const lit = -dx / r * 0.35 - dy / r * 0.45 + nz * 0.8;
          pset(mx + dx, my + dy, dep + nz * r, lit > 0.52 ? W : lit > 0.15 ? C : lit > -0.2 ? A : S, 2);
        }
    }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    front.fill(0); fType.fill(0); zbuf.fill(-1e9);
    const t = frame % 48;
    const dir = pulse(t, 2, 16, 21, 39);
    const ext = dir * 7.5;

    // 1. Floating blue double-headed horizontal arrow
    const ay = 22, lx = 15, rx = 59 + ext;
    for (let x = lx + 9; x <= rx - 9; x++)
      for (let dy = -3; dy <= 3; dy++)
        pset(x, ay + dy, 20, dy < -1 ? n : dy < 2 ? d : c, 1);
    for (let s = 0; s <= 10; s++) {
      const hw = Math.round((s / 10) * 9);
      for (let dy = -hw; dy <= hw; dy++) pset(lx + s, ay + dy, 22, dy < 0 ? n : c, 1);
      const hw2 = Math.round(((10 - s) / 10) * 9);
      for (let dy = -hw2; dy <= hw2; dy++) pset(rx - 10 + s, ay + dy, 22, dy < 0 ? (dir > 0.3 ? W : n) : d, 1);
    }

    // 2. Unmistakable cute pointing white hand (angled thumb left, tall index, 3 tucked knuckles right, flat wrist cuff!)
    const hx = 34 + dir * 18, hy = 52;
    cap(hx - 6, hy + 2, hx - 6, hy - 20, 4.4, 28); // tall raised index finger
    cap(hx - 17, hy - 1, hx - 9, hy + 10, 4.2, 26); // clear angled left thumb pointing up-left!
    cap(hx - 5, hy + 7, hx + 6, hy + 8, 9.2, 22); // palm body
    cap(hx - 6, hy + 15, hx + 8, hy + 15, 5.2, 23); // flat wrist cuff bottom!
    // Three distinct tucked fingers on right with subtle dark creases
    cap(hx + 2, hy + 1, hx + 2, hy + 7, 3.8, 30);
    cap(hx + 7.5, hy + 2, hx + 7.5, hy + 8, 3.6, 29);
    cap(hx + 12.5, hy + 4, hx + 12.5, hy + 10, 3.2, 28);
    pset(hx + 5, hy + 2, 36, B); pset(hx + 5, hy + 5, 36, B);
    pset(hx + 10, hy + 3, 36, B); pset(hx + 10, hy + 6, 36, B);

    // Fast 2-pass 3D extrusion!
    ink.set(front);
    for (let k = 1; k <= 5; k++) {
      const ox = (k * 0.72 + 0.5) | 0, oy = -(k * 0.34 + 0.5) | 0;
      for (let y = 1; y < size - 1; y++) {
        const ty = y + oy;
        if (ty < 1 || ty >= size - 1) continue;
        const sr = y * size, tr = ty * size;
        for (let x = 1; x < size - 1; x++) {
          const tp = fType[sr + x];
          if (!tp) continue;
          const tx = x + ox;
          if (tx >= 1 && tx < size - 1 && !ink[tr + tx]) ink[tr + tx] = tp === 1 ? a : (k > 3 ? B : S);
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
return swipe_iso;
},
function(){
const pinch_iso = (() => {
  // ピンチ操作　12fps・44コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,B=2,S=3,A=4,C=5,W=6,a=7,b=8,c=9,d=10,n=11;
  const hex = ["","#191837","#4b5b91","#738ec5","#accafa","#def3ff","#ffffff","#12286e","#1252ba","#108cf1","#40cdff","#9af4ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const front = new Uint8Array(size * size);
  const fType = new Uint8Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(sx, sy, dep, col, tp) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; front[p] = col; fType[p] = tp; }
  }
  function cap(x0, y0, x1, y1, r, dep) {
    const len = Math.max(Math.hypot(x1 - x0, y1 - y0) * 0.65, 1);
    const ri = Math.ceil(r), r2m = r * r + 0.2;
    for (let i = 0; i <= len; i++) {
      const q = i / len, mx = x0 + (x1 - x0) * q, my = y0 + (y1 - y0) * q;
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r2m) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / r2m));
          const lit = -dx / r * 0.35 - dy / r * 0.45 + nz * 0.8;
          pset(mx + dx, my + dy, dep + nz * r, lit > 0.52 ? W : lit > 0.15 ? C : lit > -0.2 ? A : S, 2);
        }
    }
  }
  function diagArrow(px, py, dx, dy) {
    for (let s = 0; s <= 9; s++)
      for (let w = -1; w <= 1; w++) {
        pset(px - dx * s + w, py + w * 0.4, 36, s < 3 ? n : d, 1);
        pset(px + w * 0.4, py - dy * s + w, 36, s < 3 ? n : d, 1);
      }
    for (let s = 0; s <= 11; s++)
      for (let w = -1; w <= 1; w++)
        pset(px - dx * s + w, py - dy * s, 35, c, 1);
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    front.fill(0); fType.fill(0); zbuf.fill(-1e9);
    const t = frame % 44;
    const pinch = pulse(t, 3, 14, 19, 34);
    const pull = pinch * 7.5;
    const cx = 42, cy = 48;

    cap(cx - 2, cy - 2, cx + 8, cy + 12, 11.2, 18);
    const ia = -0.35 - pinch * 0.45;
    cap(cx + 2, cy - 4, cx + 2 + Math.sin(ia) * 26, cy - 4 - Math.cos(ia) * 26, 4.6, 26);
    const ta = -1.55 + pinch * 0.48;
    cap(cx - 4, cy + 6, cx - 4 + Math.sin(ta) * 24, cy + 6 - Math.cos(ta) * 24, 4.8, 28);

    diagArrow(61 - pull * 0.85, 16 + pull * 0.6, 1, -1);
    diagArrow(16 + pull * 0.85, 60 - pull * 0.6, -1, 1);

    ink.set(front);
    for (let k = 1; k <= 4; k++) {
      const ox = (k * 0.68 + 0.5) | 0, oy = -(k * 0.32 + 0.5) | 0;
      for (let y = 1; y < size - 1; y++) {
        const ty = y + oy;
        if (ty < 1 || ty >= size - 1) continue;
        const sr = y * size, tr = ty * size;
        for (let x = 1; x < size - 1; x++) {
          const tp = fType[sr + x];
          if (!tp) continue;
          const tx = x + ox;
          if (tx >= 1 && tx < size - 1 && !ink[tr + tx]) ink[tr + tx] = tp === 1 ? a : (k > 2 ? B : S);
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
return pinch_iso;
},
function(){
const guidesnap_iso = (() => {
  // ガイドに吸着　12fps・42コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,C=2,W=3,M=4,R=5,H=6,J=7,O=8,T=9,G=10,Y=11,I=12,a=13,b=14,c=15,d=16,n=17;
  const hex = ["","#191837","#def3ff","#ffffff","#871742","#fa3447","#773520","#af5126","#e67926","#f6a454","#ffbf24","#fff18b","#ffe1a0","#12286e","#1252ba","#108cf1","#40cdff","#9af4ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function rTileFast(x0, y0, w, h, fnTop, colSide, colBot) {
    // Draw side/back silhouette extrusion ONCE per rim pixel, then crisp front face!
    for (let dy = 0; dy <= h; dy++) {
      for (let dx = 0; dx <= w; dx++) {
        const corner = Math.max(0, 3 - dx) + Math.max(0, 3 - dy) + Math.max(0, dx - (w - 3)) + Math.max(0, dy - (h - 3));
        if (corner > 3) continue;
        if (dx === w || dy === 0 || dx > w - 4 || dy < 4) {
          for (let k = 6; k >= 1; k--) {
            const tx = Math.round(x0 + k * 0.80 + dx), ty = Math.round(y0 - k * 0.34 + dy);
            if (tx >= 1 && tx < size - 1 && ty >= 1 && ty < size - 1) ink[ty * size + tx] = k > 3 ? colBot : colSide;
          }
        }
      }
    }
    for (let dy = 0; dy <= h; dy++) {
      const row = (y0 + dy) * size;
      for (let dx = 0; dx <= w; dx++) {
        const corner = Math.max(0, 3 - dx) + Math.max(0, 3 - dy) + Math.max(0, dx - (w - 3)) + Math.max(0, dy - (h - 3));
        if (corner > 3) continue;
        ink[row + x0 + dx] = fnTop(dx, dy, w, h);
      }
    }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    const t = frame % 42;
    const snap = pulse(t, 1, 14, 24, 39);
    const shift = Math.round(14 * snap);

    rTileFast(25, 45, 41, 21, (dx, dy, w, h) =>
      (dy < 2 || dx < 2) ? Y : (dy > h - 2 || dx > w - 2) ? O : (dx > 4 && dx < 14 && dy > 3 && dy < 7) ? W : dy < 10 ? G : dy < 16 ? T : O,
      J, H
    );
    rTileFast(11 + shift, 14, 23, 22, (dx, dy, w, h) =>
      (dy < 2 || dx < 2) ? n : (dy > h - 2 || dx > w - 2) ? c : (dx > 3 && dx < 9 && dy > 3 && dy < 7) ? W : dy < 11 ? d : c,
      b, a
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

    if (shift === 14) {
      const gx = 24;
      for (let y = 8; y <= 73; y += 8)
        for (let h = 0; h < 5; h++) {
          const yy = y + h;
          out[yy * size + gx] = abgr[R];
          out[yy * size + gx + 1] = abgr[R];
          out[yy * size + gx - 1] = abgr[M];
        }
      if (t >= 14 && t < 22) {
        const sx = 24, sy = 40;
        for (let i = -4; i <= 4; i++) {
          out[sy * size + sx + i] = abgr[Math.abs(i) < 2 ? W : Y];
          out[(sy + i) * size + sx] = abgr[Math.abs(i) < 2 ? W : Y];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guidesnap_iso;
},
function(){
const sidebar_iso = (() => {
  // サイドバー　12fps・44コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,S=3,C=4,W=5,a=6,b=7,c=8,d=9,n=10;
  const hex = ["","#191837","#32305b","#738ec5","#def3ff","#ffffff","#12286e","#1252ba","#108cf1","#40cdff","#9af4ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const ink = new Uint8Array(size * size);
  const x0 = 10, y0 = 18, w = 55, h = 47;

  // Pre-render static chunky 3D extruded app frame, header bar & dark outline base!
  for (let k = 8; k >= 0; k--) {
    const ox = Math.round(k * 0.85), oy = Math.round(-k * 0.36);
    const top = k === 0;
    for (let dy = 0; dy <= h; dy++)
      for (let dx = 0; dx <= w; dx++) {
        const corner = Math.max(0, 4 - dx) + Math.max(0, 4 - dy) + Math.max(0, dx - (w - 4)) + Math.max(0, dy - (h - 4));
        if (corner > 4) continue;
        const p = (y0 + oy + dy) * size + (x0 + ox + dx);
        if (!top) baseInk[p] = k > 5 ? a : dy < 10 ? c : b;
        else if (dy < 10) {
          baseInk[p] = dy === 9 ? a : (dy >= 3 && dy <= 5 && (dx === 6 || dx === 7 || dx === 11 || dx === 12 || dx === 16 || dx === 17)) ? W : dy < 3 ? n : dx < 32 ? d : c;
        } else if (dx < 3 || dx > w - 3 || dy > h - 3) baseInk[p] = dy > h - 4 ? a : D;
        else baseInk[p] = W;
      }
  }
  // Bake static outer 1px contour once during init (check > K so outline never cascades)!
  for (let y = 0; y < size; y++) {
    const row = y * size;
    for (let x = 0; x < size; x++) {
      const p = row + x;
      if (!baseInk[p] && ((x > 0 && baseInk[p - 1] > K) || (x < size - 1 && baseInk[p + 1] > K) ||
                          (y > 0 && baseInk[p - size] > K) || (y < size - 1 && baseInk[p + size] > K))) baseInk[p] = K;
    }
  }

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    const t = frame % 44;
    const fold = pulse(t, 1, 15, 22, 39);
    const sbW = Math.round(18 * (1 - 0.76 * fold));

    // Only repaint the interior panel region (blazing ~0.08ms/frame!)
    for (let iy = 0; iy < h - 13; iy++) {
      const row = (y0 + 10 + iy) * size + x0 + 3;
      for (let ix = 0; ix < w - 6; ix++) {
        let col;
        if (ix < sbW) {
          if (ix >= sbW - 2) col = a;
          else if (sbW > 9 && ix >= 3 && ix < sbW - 4 && (iy === 8 || iy === 9 || iy === 16 || iy === 17 || iy === 24 || iy === 25)) col = (iy % 8 === 0) ? W : C;
          else col = ix < 3 ? n : iy < 6 ? d : c;
        } else {
          col = (ix === sbW || iy === 0 || iy > h - 15) ? C : (iy > h - 16 ? S : W);
        }
        ink[row + ix] = col;
      }
    }

    for (let p = 0; p < size * size; p++) out[p] = ink[p] ? abgr[ink[p]] : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sidebar_iso;
}
]);
