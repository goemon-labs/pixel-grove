window.pixelBatch("3351-mono",[
function(){
const hauntedsword_mono = (() => {
  // 呪いの浮遊魔剣　12fps・60コマ
  const S = 156;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const mat = new Uint8Array(S * S); // 0=bayer, 1=diagHatch, 2=solidWhite, 3=solidBlack
  const out = new Uint8Array(S * S); // 0=trans, 1=white, 2=black

  function clear() {
    lum.fill(-1);
    part.fill(0);
    mat.fill(0);
    out.fill(0);
  }
  function setPx(x, y, p, l, m = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    part[i] = p;
    lum[i] = l;
    mat[i] = m;
  }
  function disk(cx, cy, rx, ry, p, fn) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1)), x1 = Math.min(S - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1)), y1 = Math.min(S - 6, Math.ceil(cy + ry + 1));
    const irx = 1 / (rx * rx), iry = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx * irx + dy * dy * iry <= 1) {
          const v = fn(dx / rx, dy / ry, x, y);
          if (v !== null) {
            const i = y * S + x;
            part[i] = p;
            lum[i] = v;
            mat[i] = 0;
          }
        }
      }
    }
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function sparkle(cx, cy, r) {
    const rx = Math.round(cx), ry = Math.round(cy);
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(rx + d, ry - 1, 2); plotRaw(rx + d, ry + 1, 2);
      plotRaw(rx - 1, ry + d, 2); plotRaw(rx + 1, ry + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(rx + d, ry, 1); plotRaw(rx, ry + d, 1);
    }
    plotRaw(rx - 1, ry - 1, 1); plotRaw(rx + 1, ry + 1, 1);
    plotRaw(rx + 1, ry - 1, 1); plotRaw(rx - 1, ry + 1, 1);
  }
  function wisp(cx, cy, sz) {
    const rx = Math.round(cx), ry = Math.round(cy);
    for (let dy = -sz - 2; dy <= sz + 2; dy++) {
      for (let dx = -sz - 2; dx <= sz + 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= sz + 1.5 && d > sz - 0.1) plotRaw(rx + dx, ry + dy, 2);
        else if (d <= sz - 0.1) plotRaw(rx + dx, ry + dy, (BAYER[((ry + dy) & 3) * 4 + ((rx + dx) & 3)] < (sz - d) * 14) ? 1 : 2);
      }
    }
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        // Crisp 1px internal separation along part boundaries
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        const m = mat[i];
        if (m === 2) { out[i] = 1; continue; }
        if (m === 3) { out[i] = 2; continue; }
        if (m === 1) {
          const hatch = ((x + y) % 4 === 0) ? -0.22 : ((x + y) % 4 === 2 ? 0.12 : 0);
          out[i] = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < (l + hatch) ? 1 : 2;
        } else {
          out[i] = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
        }
      }
    }
    // Fast boundary-only bold engraved black silhouette outline
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            const lim = (dx > 0 || dy > 0) ? 9 : 6;
            if (dx * dx + dy * dy > lim) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    clear();

    const bobY = Math.round(Math.sin(ph * 2) * 5.8);
    const swayX = Math.round(Math.sin(ph) * 2.8);
    const ox = 78 + swayX;
    const oy = 80 + bobY;
    const ang = 0.57 + Math.sin(ph) * 0.05;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function drawBladeLocal(uMin, uMax, vMax, fn) {
      const c0x = ox + uMin * sa, c0y = oy - uMin * ca;
      const c1x = ox + uMax * sa, c1y = oy - uMax * ca;
      const pad = Math.ceil(vMax) + 2;
      const x0 = Math.max(5, Math.floor(Math.min(c0x, c1x) - pad));
      const x1 = Math.min(S - 6, Math.ceil(Math.max(c0x, c1x) + pad));
      const y0 = Math.max(5, Math.floor(Math.min(c0y, c1y) - pad));
      const y1 = Math.min(S - 6, Math.ceil(Math.max(c0y, c1y) + pad));
      for (let y = y0; y <= y1; y++) {
        const dy = y - oy;
        for (let x = x0; x <= x1; x++) {
          const dx = x - ox;
          const u = dx * sa - dy * ca;
          if (u < uMin || u > uMax) continue;
          const v = dx * ca + dy * sa;
          if (v < -vMax || v > vMax) continue;
          fn(x, y, u, v);
        }
      }
    }

    const sweep = -10 + ((t * 2.8) % 90);

    // 1: Pommel spike & heavy ornate gold orb
    drawBladeLocal(-64, -41, 10, (x, y, u, v) => {
      let w = 0;
      if (u < -54) w = Math.max(0, (u + 62) * 0.9);
      else w = 7.6 - Math.pow((u + 48) / 7.5, 2) * 2.8;
      if (Math.abs(v) > w) return;
      const i = y * S + x;
      let l = 0.62 - v * 0.08 + (u < -54 ? 0.25 : 0);
      if (Math.abs(v + 3) < 2 && u > -53 && u < -44) l = 0.98;
      if (v > w - 1.6) l = 0.08;
      part[i] = 1; lum[i] = Math.max(0, Math.min(1, l)); mat[i] = 0;
    });

    // 2: Leather wrapped grip with diagonal binding bands
    drawBladeLocal(-42, -16, 8, (x, y, u, v) => {
      const hw = 5.4 + Math.sin((u + 42) * 0.12) * 0.6;
      if (Math.abs(v) > hw) return;
      const i = y * S + x;
      const band = Math.sin((u + v * 0.45) * 0.95);
      let l = band > 0.25 ? 0.44 : 0.14;
      if (v < -2.4 && band > 0) l = 0.72;
      if (v > 2.8) l = 0.05;
      part[i] = 2; lum[i] = l; mat[i] = 1;
    });

    // 3: Wide menacing black-iron greatsword blade with chipped notches & fuller
    drawBladeLocal(-15, 64, 15, (x, y, u, v) => {
      let halfW = 12.2 - Math.max(0, u - 26) * 0.34;
      if (u > 38) halfW = Math.max(0, (62 - u) * 0.36);
      if (u < -2) halfW = 11.4;
      let notch = 0;
      if (v < 0 && u > 18 && u < 24) notch = 2.6 * (1 - Math.abs(u - 21) / 3);
      if (v < 0 && u > 2 && u < 7) notch = 1.6 * (1 - Math.abs(u - 4.5) / 2.5);
      if (v > 0 && u > 28 && u < 33) notch = 2.1 * (1 - Math.abs(u - 30.5) / 2.5);
      if (Math.abs(v) > halfW - notch) return;
      const i = y * S + x;
      const av = Math.abs(v);
      const edgeDist = (halfW - notch) - av;
      let l = 0.26, m = 0;
      if (edgeDist < 3.4) {
        // Sharp gleaming double bevel edges
        l = v < 0 ? 0.94 : 0.54;
        if (edgeDist < 1.0 && v < 0) l = 1.0;
        m = 0;
      } else if (edgeDist < 4.5) {
        l = 0.04; m = 3; // crisp bevel crease line
      } else if (av < 2.6 && u < 44 && u > -4) {
        // Dark cursed fuller with engraved runes
        const rune = (u > 2 && u < 24 && Math.abs(Math.sin(u * 0.7)) > 0.72 && av < 1.5);
        l = rune ? 0.96 : 0.06;
        m = rune ? 2 : 3;
      } else if (v < 0) {
        // Lit black-iron flat
        l = 0.44 - u * 0.002 + ((x - y) % 5 === 0 ? 0.08 : 0);
        m = 1;
      } else {
        // Shadowed black-iron flat
        l = 0.18 + ((x + y) % 7 === 0 ? 0.06 : 0);
        m = 1;
      }
      // Travelling metallic glint sweep
      const ds = Math.abs(u - sweep);
      if (ds < 5.0 && v < 4.0) {
        if (ds < 1.8 && v < 1.0 && av > 2.2) { l = 1.0; m = 2; }
        else if (av > 2.2) l = Math.min(1, l + 0.46);
      }
      part[i] = 3; lum[i] = Math.max(0, Math.min(1, l)); mat[i] = m;
    });

    // 4: Ornate hooked gold crossguard & curved horn spikes
    drawBladeLocal(-26, 4, 30, (x, y, u, v) => {
      const av = Math.abs(v);
      if (av > 29) return;
      const curve = av > 8 ? Math.pow((av - 8) / 21, 1.35) * 14.5 : 0;
      const center = -15 + curve;
      const halfT = av < 9 ? 9.2 - av * 0.18 : Math.max(1.2, 6.2 - (av - 9) * 0.24);
      const du = u - center;
      if (Math.abs(du) > halfT) return;
      const i = y * S + x;
      let l = du > 1.5 ? 0.92 : du > -2.0 ? 0.58 : 0.22;
      // Engraved filigree groove on guard wings
      if (av > 11 && av < 21 && Math.abs(du) < 1.2) l = 0.05;
      if (av > 23 && du > 0) l = 0.98;
      if (Math.abs(du - halfT) < 1.2 && du > 0) l = 1.0;
      part[i] = 4; lum[i] = l; mat[i] = 0;
    });

    // 5: Heavy dark bezel & cursed blinking demonic eye in hilt center
    const ex = Math.round(ox - 15 * sa);
    const ey = Math.round(oy + 15 * ca);
    disk(ex, ey, 11.2, 10.0, 5, (dx, dy) => {
      const d = Math.hypot(dx, dy);
      if (d > 0.84) return 0.06;
      if (d > 0.68) return dy < 0 ? 0.92 : 0.42;
      return 0.04;
    });

    const blink = t % 30;
    const closed = blink === 14 || blink === 15;
    const half = blink === 13 || blink === 16;
    if (closed) {
      for (let dx = -7; dx <= 7; dx++) {
        setPx(ex + dx, ey, 6, Math.abs(dx) < 3 ? 0.95 : 0.3, 2);
        setPx(ex + dx, ey + 1, 6, 0.05, 3);
      }
    } else if (half) {
      for (let dx = -7; dx <= 7; dx++) {
        setPx(ex + dx, ey - 1, 6, 0.1, 3);
        setPx(ex + dx, ey, 6, Math.abs(dx) < 4 ? 1.0 : 0.4, 2);
        setPx(ex + dx, ey + 1, 6, Math.abs(dx) < 2 ? 0.9 : 0.1, 2);
      }
    } else {
      disk(ex, ey, 7.2, 5.4, 6, (dx, dy) => {
        if (Math.abs(dx) < 0.20 && Math.abs(dy) < 0.82) return 0.0; // vertical slit pupil
        const d = Math.hypot(dx, dy);
        if (d < 0.72) return 1.0; // blazing white demonic iris
        return dy < 0 ? 0.78 : 0.45;
      });
      // Glint on upper-left of iris
      setPx(ex - 3, ey - 2, 7, 1, 2);
      setPx(ex - 2, ey - 2, 7, 1, 2);
      setPx(ex - 3, ey - 1, 7, 1, 2);
    }

    flush();

    // Eye flare sparkle on blink cycle peak
    if (blink < 6 && !closed) {
      sparkle(ex - 3, ey - 3, blink < 3 ? 7 : 5);
    }
    // Orbiting eerie 1-bit shadow wisps
    for (let k = 0; k < 3; k++) {
      const a = ph * (k === 1 ? -1 : 1) + k * 2.1;
      const wx = ox + Math.cos(a) * (36 + k * 5) - 6;
      const wy = oy + Math.sin(a) * 26 + (k === 2 ? -22 : 10);
      const sz = ((t + k * 7) % 15 < 5) ? 4 : 3;
      wisp(wx, wy, sz);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hauntedsword_mono;
},
function(){
const magmagolem_mono = (() => {
  // 溶岩ゴーレム　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  const cosT = new Float32Array(128);
  const sinT = new Float32Array(128);
  function rock(cx, cy, rx, ry, seed, p) {
    for (let k = 0; k < 64; k++) {
      const a = (k / 64) * Math.PI * 2 - Math.PI;
      cosT[k] = 0.89 + 0.14 * Math.sin(a * 5 + seed) + 0.08 * Math.cos(a * 7 - seed * 1.7);
      sinT[k] = ((Math.floor((a + Math.PI) * 1.6 + seed) & 1) ? 0.07 : -0.05);
    }
    const x0 = Math.max(5, Math.floor(cx - rx * 1.15)), x1 = Math.min(S - 6, Math.ceil(cx + rx * 1.15));
    const y0 = Math.max(5, Math.floor(cy - ry * 1.15)), y1 = Math.min(S - 6, Math.ceil(cy + ry * 1.15));
    const irx = 1 / rx, iry = 1 / ry;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * iry;
      const dy2 = dy * dy;
      const rOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * irx;
        const d2 = dx * dx + dy2;
        if (d2 > 1.25) continue;
        const d = Math.sqrt(d2);
        const bi = ((Math.atan2(dy, dx) + Math.PI) * 10.1859) | 0;
        const crag = cosT[bi & 63];
        if (d > crag) continue;
        const lit = dx * -0.68 + dy * -0.72;
        let l = 0.22 + lit * 0.26 + sinT[bi & 63];
        if (lit < -0.50 && d > crag - 0.18) l = 0.86;
        else if (lit < -0.35 && d > crag - 0.28) l = 0.56;
        if (dy > 0.5 || lit > 0.35) l = 0.08;
        const blk = hash2(x >> 1, y >> 1);
        if (blk > 0.88 && l < 0.45) l += 0.16;
        if (blk < 0.12) l -= 0.10;
        const i = rOff + x;
        part[i] = p;
        lum[i] = l < 0.02 ? 0.02 : l > 0.95 ? 0.95 : l;
      }
    }
  }

  function crack(x0, y0, x1, y1, w, pulse, p) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5);
    const bright = pulse === 2 ? 1.0 : pulse === 1 ? 0.86 : 0.62;
    const halo = pulse === 2 ? 0.55 : pulse === 1 ? 0.34 : 0.18;
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k + Math.sin(k * 9.2) * 2.1;
      const by = y0 + (y1 - y0) * k + Math.cos(k * 7.5) * 1.0;
      const r = w + (pulse === 2 ? 0.9 : 0.3);
      for (let dy = -Math.ceil(r + 2); dy <= Math.ceil(r + 2); dy++) {
        for (let dx = -Math.ceil(r + 2); dx <= Math.ceil(r + 2); dx++) {
          const xi = Math.round(bx + dx), yi = Math.round(by + dy);
          if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) continue;
          const d = Math.hypot(dx, dy);
          const i = yi * S + xi;
          if (lum[i] < 0) continue;
          if (d <= r * 0.62) {
            lum[i] = bright; part[i] = p;
          } else if (d <= r + 0.5) {
            lum[i] = Math.max(lum[i], 0.02); // scorching dark crack rim for pop
          } else if (d <= r + 2.2) {
            lum[i] = Math.max(lum[i], halo);
          }
        }
      }
    }
  }

  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function ember(cx, cy, r) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d === r + 1) plotRaw(cx + dx, cy + dy, 2);
        else if (d <= r) plotRaw(cx + dx, cy + dy, 1);
      }
    }
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1] && p !== 99 && part[i - 1] !== 99) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1] && p !== 99 && part[i + 1] !== 99) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S] && p !== 99 && part[i - S] !== 99) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S] && p !== 99 && part[i + S] !== 99) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    // Fast boundary-only outline pass
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            const lim = (dx > 0 || dy > 0) ? 9 : 6;
            if (dx * dx + dy * dy > lim) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const heave = Math.round(Math.sin(ph * 2) * 4.2);
    const pWave = Math.sin(ph * 4);
    const pulse = pWave > 0.35 ? 2 : pWave > -0.35 ? 1 : 0;
    clear();

    // 1: Back leg
    rock(96, 114, 15, 19, 4.1, 1);
    rock(102, 130, 15, 9, 2.2, 1);
    crack(91, 105, 100, 121, 2.2, pulse, 99);

    // 2: Back right arm
    const ay = heave;
    rock(117, 70 + ay, 14, 17, 1.3, 2);
    rock(121, 95 + ay, 16, 21, 5.4, 2);
    crack(117, 81 + ay, 123, 105 + ay, 2.5, pulse, 99);

    // 3: Front leg
    rock(58, 116, 17, 19, 0.8, 3);
    rock(62, 132, 19, 9, 3.1, 3);
    crack(54, 107, 62, 125, 2.3, pulse, 99);

    // 4: Waist magma ring
    const wy = Math.round(heave * 0.4);
    rock(77, 94 + wy, 23, 15, 2.7, 4);
    crack(58, 94 + wy, 96, 92 + wy, 3.4, pulse, 99);

    // 5: Huge barrel obsidian chest
    const ty = heave;
    rock(76, 61 + ty, 31, 27, 1.9, 5);
    crack(78, 44 + ty, 80, 81 + ty, 3.8, pulse, 99);
    crack(60, 56 + ty, 78, 62 + ty, 2.4, pulse, 99);
    crack(80, 59 + ty, 100, 53 + ty, 2.4, pulse, 99);
    crack(66, 72 + ty, 79, 68 + ty, 2.2, pulse, 99);
    crack(80, 70 + ty, 95, 79 + ty, 2.3, pulse, 99);
    // Blazing diamond core in chest
    const coreC = pulse === 2 ? 1.0 : pulse === 1 ? 0.92 : 0.72;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= (pulse === 2 ? 6 : 5)) {
          const i = (62 + ty + dy) * S + (79 + dx);
          lum[i] = Math.abs(dx) + Math.abs(dy) <= 3 ? 1.0 : coreC;
          part[i] = 99;
        }
      }
    }

    // 6: Massive recessed obsidian head facing right
    rock(85, 33 + ty, 19, 15, 6.2, 6);
    // Deep brow shadow overhang
    for (let y = 27 + ty; y <= 32 + ty; y++) {
      for (let x = 77; x <= 100; x++) {
        const i = y * S + x;
        if (lum[i] >= 0) lum[i] = 0.02;
      }
    }
    // Glowing blazing eyes (brighter and bolder under dark brow)
    for (const ex of [84, 95]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const i = (35 + ty + dy) * S + (ex + dx);
          lum[i] = (Math.abs(dx) <= 2 && Math.abs(dy) <= 1) ? 1.0 : 0.02;
          part[i] = 99;
        }
      }
      lum[(34 + ty) * S + ex] = 1.0;
    }
    // Glowing jaw fissure
    crack(82, 41 + ty, 98, 41 + ty, 1.9, pulse, 99);

    // 7: Heavy foreground left shoulder boulder & massive forearm
    rock(43, 56 + ty, 20, 19, 3.8, 7);
    crack(32, 50 + ty, 54, 63 + ty, 2.4, pulse, 99);
    rock(37, 87 + Math.round(ty * 0.9), 17, 21, 0.5, 7);
    crack(30, 78 + ty, 45, 99 + ty, 3.4, pulse, 99);

    flush();

    // Rising haloed ember sparks above shoulders
    const life = t % 16;
    if (life < 12) {
      ember(42 + Math.round(Math.sin(t * 0.7) * 4), 28 - life * 1.4, life < 5 ? 3 : 2);
      ember(110 - (life % 6), 34 - life * 1.1, life < 4 ? 2 : 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magmagolem_mono;
},
function(){
const iceelemental_mono = (() => {
  // 氷の精霊　12fps・60コマ
  const S = 156;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function tri(x0, y0, x1, y1, x2, y2, p, lFn) {
    const minX = Math.max(5, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(S - 6, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(5, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(S - 6, Math.ceil(Math.max(y0, y1, y2)));
    const d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
    if (!d) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d;
        const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d;
        const g = 1 - a - b;
        if (a >= -0.01 && b >= -0.01 && g >= -0.01) {
          const i = y * S + x;
          part[i] = p;
          lum[i] = typeof lFn === "function" ? lFn(x, y, a, b, g) : lFn;
        }
      }
    }
  }
  function lineInk(x0, y0, x1, y1) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2);
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const x = Math.round(x0 + (x1 - x0) * k), y = Math.round(y0 + (y1 - y0) * k);
      if (x >= 5 && x < S - 5 && y >= 5 && y < S - 5) {
        const i = y * S + x;
        if (lum[i] >= 0) lum[i] = 0.0;
      }
    }
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function drawMote(mx, my, bright) {
    const rx = Math.round(mx), ry = Math.round(my), r = bright ? 6 : 4;
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const ad = Math.abs(dx) + Math.abs(dy);
        if (ad === r + 1 || (Math.abs(dx) === 1 && Math.abs(dy) <= r) || (Math.abs(dy) === 1 && Math.abs(dx) <= r)) {
          plotRaw(rx + dx, ry + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(rx + d, ry, 1);
      plotRaw(rx, ry + d, 1);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plotRaw(rx + dx, ry + dy, 1);
      }
    }
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (lum[i] >= 0) continue;
        let hit = false;
        for (let dy = -3; dy <= 2 && !hit; dy++) {
          for (let dx = -3; dx <= 2; dx++) {
            const lim = (dx < 0 || dy < 0) ? 9 : 6;
            if (dx * dx + dy * dy > lim) continue;
            if (lum[(y + dy) * S + (x + dx)] >= 0) { hit = true; break; }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 4.5);
    const armDy = Math.round(Math.sin(ph * 2 - 0.8) * 6.5);
    clear();

    // Tapering swirling frost tail (crystalline bands)
    for (let y = 82; y <= 134; y++) {
      const k = (y - 82) / 52;
      const w = (1 - k * 0.87) * 22;
      const sw = Math.sin(ph * 2 + k * 4.6) * (4.5 + k * 6.2);
      const cx = 75 + sw;
      const yy = Math.round(y + bob * (1 - k * 0.45));
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
        const rel = (x - cx) / Math.max(1, w);
        const ridge = Math.sin((k * 10 + rel * 2.5)) > 0.55;
        let l = rel < -0.3 ? 0.90 : rel < 0.2 ? 0.62 : 0.30;
        if (ridge && rel < 0.35) l = 0.98;
        if (rel > 0.72) l = 0.14;
        if (Math.abs(rel - 0.15) < 0.08 && k < 0.8) l = 0.04;
        const i = yy * S + x;
        part[i] = 1; lum[i] = l;
      }
    }

    const ty = bob;
    // Right sculpted crystalline arm (back)
    const rAy = ty - armDy;
    tri(91, 52 + rAy, 108, 46 + rAy, 101, 63 + rAy, 2, 0.76);
    tri(101, 63 + rAy, 108, 46 + rAy, 118, 57 + rAy, 2, 0.92);
    tri(105, 61 + rAy, 118, 57 + rAy, 132, 78 + rAy, 2, (x, y) => x - y * 0.4 > 80 ? 0.42 : 0.66);
    tri(105, 61 + rAy, 118, 57 + rAy, 123, 67 + rAy, 2, 0.98);
    lineInk(105, 61 + rAy, 132, 78 + rAy);

    // Humanoid faceted torso & waist
    tri(51, 51 + ty, 76, 44 + ty, 76, 86 + ty, 3, (x, y, a, b, g) => 0.82 + a * 0.12 - g * 0.18);
    tri(76, 44 + ty, 99, 53 + ty, 76, 86 + ty, 3, (x, y, a, b, g) => 0.36 + a * 0.16 - b * 0.18);
    tri(51, 51 + ty, 61, 82 + ty, 76, 86 + ty, 3, 0.54);
    tri(99, 53 + ty, 88, 82 + ty, 76, 86 + ty, 3, 0.18);
    tri(55, 53 + ty, 71, 49 + ty, 70, 74 + ty, 3, 0.96);
    lineInk(76, 46 + ty, 76, 85 + ty);
    lineInk(51, 51 + ty, 76, 67 + ty);
    lineInk(99, 53 + ty, 76, 67 + ty);
    // Chest diamond crystal core
    tri(76, 56 + ty, 67, 65 + ty, 85, 65 + ty, 4, 1.0);
    tri(76, 75 + ty, 67, 65 + ty, 85, 65 + ty, 4, 0.62);
    lineInk(67, 65 + ty, 85, 65 + ty);

    // Sharp crystal crown spikes & sculpted head facing right
    tri(61, 27 + ty, 72, 42 + ty, 57, 40 + ty, 5, 0.90);
    tri(74, 15 + ty, 85, 36 + ty, 66, 36 + ty, 5, (x) => x < 76 ? 1.0 : 0.68);
    tri(88, 21 + ty, 95, 40 + ty, 80, 36 + ty, 5, 0.52);
    tri(63, 32 + ty, 89, 32 + ty, 80, 51 + ty, 6, (x) => x < 77 ? 0.94 : 0.44);
    tri(89, 32 + ty, 95, 42 + ty, 80, 51 + ty, 6, 0.24);
    lineInk(74, 15 + ty, 76, 36 + ty);
    lineInk(80, 32 + ty, 80, 50 + ty);
    // Sharp glowing eyes facing right
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        lum[(40 + ty + dy) * S + (80 + dx)] = 0.0;
        lum[(40 + ty + dy) * S + (90 + dx)] = 0.0;
      }
    }
    for (let dx = -1; dx <= 2; dx++) lum[(40 + ty) * S + (81 + dx)] = 1.0;
    lum[(39 + ty) * S + 82] = 1.0;
    for (let dx = -1; dx <= 1; dx++) lum[(40 + ty) * S + (90 + dx)] = 1.0;

    // Foreground left crystalline arm + icicle lance
    const lAy = ty + armDy;
    tri(42, 48 + lAy, 59, 48 + lAy, 51, 65 + lAy, 7, 0.96);
    tri(42, 48 + lAy, 34, 61 + lAy, 51, 65 + lAy, 7, 0.58);
    tri(38, 61 + lAy, 51, 65 + lAy, 22, 93 + lAy, 7, (x, y) => x < 36 ? 0.96 : 0.48);
    tri(51, 65 + lAy, 38, 82 + lAy, 22, 93 + lAy, 7, 0.22);
    lineInk(51, 65 + lAy, 22, 93 + lAy);

    flush();

    // Orbiting white crystal motes (with crisp black halo)
    const ox1 = 78 + Math.cos(ph) * 50;
    const oy1 = 63 + Math.sin(ph) * 17;
    const ox2 = 78 + Math.cos(ph + Math.PI) * 50;
    const oy2 = 82 + Math.sin(ph + Math.PI) * 15;
    drawMote(ox1, oy1, t % 12 < 6);
    drawMote(ox2, oy2, (t + 6) % 12 < 6);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iceelemental_mono;
},
function(){
const fireelemental_mono = (() => {
  // 炎の精霊　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); out.fill(0); }

  function flameTongue(bx, by, tx, ty, baseW, ph, shift) {
    const steps = 36;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const curve = Math.sin(u * Math.PI * 1.45 + ph + shift) * (1 - u * 0.25) * 6.5;
      const cx = bx + (tx - bx) * u + curve;
      const cy = by + (ty - by) * u;
      const r = Math.max(1.4, (1 - u * 0.90) * baseW);
      const x0 = Math.max(5, Math.floor(cx - r)), x1 = Math.min(S - 6, Math.ceil(cx + r));
      const y0 = Math.max(5, Math.floor(cy - r)), y1 = Math.min(S - 6, Math.ceil(cy + r));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = Math.hypot(x - cx, y - cy) / r;
          if (d > 1) continue;
          let heat = (1 - d * 0.9) * (1 - u * 0.55);
          if (u > 0.85) heat *= 0.45;
          const i = y * S + x;
          if (heat > lum[i]) lum[i] = heat;
        }
      }
    }
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function spark(cx, cy, r) {
    const rx = Math.round(cx), ry = Math.round(cy);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d === r + 1) plotRaw(rx + dx, ry + dy, 2);
        else if (d <= r) plotRaw(rx + dx, ry + dy, 1);
      }
    }
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        // Dramatic woodcut flame posterization: white blazing heart, layered flame licks, bold ink rim
        if (l > 0.72) {
          const lickCut = Math.sin(x * 0.28 + Math.sin(y * 0.14) * 2.2) > 0.88 && y > 72 && y < 118;
          out[i] = lickCut ? 2 : 1;
        } else if (l < 0.16) out[i] = 2;
        else {
          const wave = Math.sin(x * 0.25 + y * 0.18) * 0.10;
          const mapped = (l - 0.16) / 0.56 + wave;
          out[i] = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < mapped ? 1 : 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (lum[i] >= 0) continue;
        let hit = false;
        for (let dy = -3; dy <= 2 && !hit; dy++) {
          for (let dx = -3; dx <= 2; dx++) {
            const lim = (dx < 0 || dy < 0) ? 9 : 6;
            if (dx * dx + dy * dy > lim) continue;
            if (lum[(y + dy) * S + (x + dx)] >= 0) { hit = true; break; }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    clear();

    // Roaring main flame pillar torso
    for (let y = 34; y <= 135; y++) {
      const k = (y - 34) / 101;
      const lick = Math.sin(ph * 4 - k * 6.5) * 6.2 * (1 - k * 0.6);
      const sway = Math.cos(ph * 2 - k * 3.8) * 3.8;
      let hw = k < 0.25 ? 17 + k * 52 : k < 0.65 ? 30 + Math.sin((k - 0.25) / 0.4 * Math.PI) * 6.5 : 30 - (k - 0.65) * 56;
      hw += Math.sin(ph * 6 + y * 0.24) * 3.8 * (1 - k * 0.5);
      const cx = 78 + sway + lick * 0.35;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if (x < 6 || x >= S - 6) continue;
        const d = Math.abs(x - cx) / Math.max(1, hw);
        if (d > 1) continue;
        const heat = (1 - d * 0.95) + Math.sin(ph * 6 + y * 0.16 + x * 0.10) * 0.12 - (1 - k) * 0.16;
        lum[y * S + x] = Math.max(0.05, Math.min(1, heat));
      }
    }

    // Wild curling crown flame tongues
    flameTongue(61, 47, 48, 22 + Math.sin(ph * 4) * 4.5, 9.0, ph * 4, 0.2);
    flameTongue(73, 43, 66, 15 + Math.cos(ph * 4) * 4.5, 11.2, ph * 4, 1.4);
    flameTongue(84, 43, 88, 17 + Math.sin(ph * 4 + 1) * 4.5, 10.2, ph * 4, 2.5);
    flameTongue(95, 49, 105, 25 + Math.cos(ph * 4 + 1) * 4.5, 8.2, ph * 4, 3.6);

    // Sweeping blazing arms
    const liftL = Math.sin(ph * 4) * 7.2;
    const liftR = Math.sin(ph * 4 + 1.8) * 7.2;
    flameTongue(54, 83, 21, 46 + liftL, 12.0, ph * 4, 0.8);
    flameTongue(35, 66 + liftL * 0.4, 26, 36 + liftL, 5.5, ph * 4, 2.1);
    flameTongue(101, 81, 134, 45 + liftR, 11.6, ph * 4, 2.2);
    flameTongue(118, 63 + liftR * 0.4, 127, 34 + liftR, 5.5, ph * 4, 3.4);

    flush();

    // Fierce dark-rimmed glowing white eyes looking slightly right (sharp angular slits)
    const ey = 62 + Math.round(Math.sin(ph * 2) * 2.4);
    const ex = 82;
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -10; dx <= 2; dx++) {
        const slope = (dx + 10) * 0.42 - 3;
        if (Math.abs(dy - slope) < 4.0) plotRaw(ex - 4 + dx, ey + dy, 2);
        if (Math.abs(dy - slope) < 2.0 && dx > -9 && dx < 1) plotRaw(ex - 4 + dx, ey + dy, 1);
      }
    }
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -2; dx <= 9; dx++) {
        const slope = (9 - dx) * 0.42 - 3;
        if (Math.abs(dy - slope) < 4.0) plotRaw(ex + 9 + dx, ey + dy, 2);
        if (Math.abs(dy - slope) < 2.0 && dx > -1 && dx < 8) plotRaw(ex + 9 + dx, ey + dy, 1);
      }
    }

    // Rising haloed ember sparks above crown
    for (let k = 0; k < 3; k++) {
      const life = (t + k * 16) % 48;
      if (life < 28) {
        const sy = 34 - Math.round((life / 28) * 24);
        const sx = 64 + k * 14 + Math.round(Math.sin(life * 0.45 + k) * 6);
        spark(sx, sy, life < 11 ? 3 : 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fireelemental_mono;
},
function(){
const stormelemental_mono = (() => {
  // 雷の精霊　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function puff(cx, cy, rx, ry, p) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1)), x1 = Math.min(S - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1)), y1 = Math.min(S - 6, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        // Heavy brooding stormcloud (dark ink undersides, crisp white rim tops)
        let l = 0.24 - dy * 0.16 - dx * 0.08;
        if (dy < -0.58 && d2 > 0.56) l = 0.90; // bright silver-lining puff rim
        else if (dy > 0.55 && d2 > 0.65) l = 0.04; // deep puff crease
        const i = y * S + x;
        part[i] = p;
        lum[i] = Math.max(0.02, Math.min(0.95, l));
      }
    }
  }
  function bolt(pts, thick, flash, p) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2);
      for (let k = 0; k <= steps; k++) {
        const u = k / Math.max(1, steps);
        const bx = x0 + (x1 - x0) * u;
        const by = y0 + (y1 - y0) * u;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > thick + 0.2) continue;
            const xi = Math.round(bx + dx), yi = Math.round(by + dy);
            if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) continue;
            const i = yi * S + xi;
            part[i] = p;
            lum[i] = (flash || d < thick * 0.68) ? 1.0 : 0.72;
          }
        }
      }
    }
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function sparkCross(cx, cy, r) {
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(cx + d, cy - 1, 2); plotRaw(cx + d, cy + 1, 2);
      plotRaw(cx - 1, cy + d, 2); plotRaw(cx + 1, cy + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(cx + d, cy, 1); plotRaw(cx, cy + d, 1);
    }
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1] && p === 9) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1] && p === 9) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S] && p === 9) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S] && p === 9) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (lum[i] >= 0) continue;
        let hit = false;
        for (let dy = -3; dy <= 2 && !hit; dy++) {
          for (let dx = -3; dx <= 2; dx++) {
            const lim = (dx < 0 || dy < 0) ? 9 : 6;
            if (dx * dx + dy * dy > lim) continue;
            if (lum[(y + dy) * S + (x + dx)] >= 0) { hit = true; break; }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 4.5);
    const pulse = Math.round(Math.sin(ph * 4) * 2.2);
    const flashL = (t % 12 < 4);
    const flashR = ((t + 6) % 12 < 4);
    clear();

    // Swirling storm funnel tail below clouds
    for (let y = 86; y <= 134; y++) {
      const k = (y - 86) / 48;
      const w = (1 - k * 0.85) * 23;
      const sx = 76 + Math.sin(ph * 4 + k * 5.0) * (5.2 + k * 5.8);
      const yy = Math.round(y + bob * 0.5);
      for (let x = Math.round(sx - w); x <= Math.round(sx + w); x++) {
        const rel = (x - sx) / Math.max(1, w);
        const band = ((Math.floor(y / 8 + Math.sin(ph * 4)) % 2) === 0);
        const i = yy * S + x;
        part[i] = 1;
        lum[i] = rel < -0.25 ? (band ? 0.82 : 0.45) : rel < 0.35 ? 0.24 : 0.08;
      }
    }

    // Back right golden-white zig-zag lightning arm
    const rJit = (t % 6 < 3) ? -4 : 4;
    bolt([
      [101, 59 + bob],
      [118, 44 + bob + rJit],
      [113, 63 + bob],
      [135, 51 + bob - rJit],
      [126, 74 + bob]
    ], 4, flashR, 2);

    // Crown lightning horns
    bolt([[65, 29 + bob], [59, 15 + bob]], 2, flashL, 2);
    bolt([[90, 30 + bob], [98, 17 + bob]], 2, flashR, 2);

    // Billowing multi-puff thundercloud body
    puff(53, 65 + bob, 23 + pulse, 21, 3);
    puff(99, 63 + bob, 21 + pulse, 19, 3);
    puff(76, 76 + bob, 32, 21 + pulse, 3);
    puff(63, 42 + bob, 19, 17, 4);
    puff(90, 44 + bob, 19, 15, 4);
    puff(76, 57 + bob, 23, 19 + pulse, 5);

    // Bright chest lightning emblem
    bolt([[72, 62 + bob], [85, 70 + bob], [74, 77 + bob], [84, 87 + bob]], 2, flashL || flashR, 9);

    // Glowing fierce lightning eyes looking right
    for (const ex of [74, 91]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          lum[(51 + bob + dy) * S + (ex + dx)] = 0.0;
        }
      }
      for (let dx = -3; dx <= 3; dx++) {
        lum[(51 + bob) * S + (ex + dx)] = 1.0;
        if (Math.abs(dx) <= 1) lum[(50 + bob) * S + (ex + dx)] = 1.0;
      }
    }

    // Foreground left zig-zag lightning arm
    const lJit = (t % 6 < 3) ? 4 : -4;
    bolt([
      [48, 61 + bob],
      [30, 46 + bob + lJit],
      [38, 70 + bob],
      [20, 63 + bob - lJit],
      [26, 86 + bob]
    ], 4, flashL, 8);

    flush();

    if (flashL) { sparkCross(20, 42 + bob, 6); sparkCross(30, 92 + bob, 4); }
    if (flashR) { sparkCross(131, 38 + bob, 6); sparkCross(133, 78 + bob, 4); }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stormelemental_mono;
},
function(){
const undine_mono = (() => {
  // 水の精霊ウンディーネ　12fps・60コマ
  const S = 156;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function disk(cx, cy, rx, ry, p, fn) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1)), x1 = Math.min(S - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1)), y1 = Math.min(S - 6, Math.ceil(cy + ry + 1));
    const irx = 1 / (rx * rx), iry = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx * irx + dy * dy * iry <= 1) {
          const i = y * S + x;
          part[i] = p;
          lum[i] = fn(dx / rx, dy / ry, x, y);
        }
      }
    }
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function droplet(cx, cy, r) {
    const rx = Math.round(cx), ry = Math.round(cy);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.2 && d > r - 0.1) plotRaw(rx + dx, ry + dy, 2);
        else if (d <= r - 0.1) plotRaw(rx + dx, ry + dy, 1);
      }
    }
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (lum[i] >= 0) continue;
        let hit = false;
        for (let dy = -3; dy <= 2 && !hit; dy++) {
          for (let dx = -3; dx <= 2; dx++) {
            const lim = (dx < 0 || dy < 0) ? 9 : 6;
            if (dx * dx + dy * dy > lim) continue;
            if (lum[(y + dy) * S + (x + dx)] >= 0) { hit = true; break; }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 4.8);
    clear();

    // 1: Long flowing water hair streaming left
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const hx = 78 - u * 49;
      const hy = 32 + bob + u * 42 + Math.sin(ph * 2 - u * 4.8) * (5.2 + u * 4.5);
      const r = (1 - u * 0.72) * 11.8 + 2.2;
      disk(hx, hy, r, r, 1, (dx, dy) => dy < -0.35 ? 0.94 : dy < 0.25 ? 0.68 : 0.36);
    }
    // Second upper hair ribbon
    for (let s = 0; s <= 28; s++) {
      const u = s / 28;
      const hx = 72 - u * 42;
      const hy = 30 + bob + u * 17 + Math.sin(ph * 2 - u * 4.2 + 0.9) * 6.2;
      const r = (1 - u * 0.78) * 8.0 + 1.8;
      disk(hx, hy, r, r, 2, (dx, dy) => dy < -0.15 ? 0.98 : 0.58);
    }

    // 3: Back arching water ribbon scarf
    for (let s = 0; s <= 44; s++) {
      const u = s / 44;
      const rx = 42 + u * 72;
      const ry = 80 + bob + Math.sin(ph * 2 + u * 5.2) * 7.2 + Math.cos(u * Math.PI) * -8.4;
      const rad = 3.2 + Math.sin(u * Math.PI) * 3.0;
      disk(rx, ry, rad, rad, 3, (dx, dy) => dy < -0.1 ? 0.98 : 0.62);
    }

    // 4: Swirling translucent water dress skirt flaring out with scalloped splash hem
    for (let y = 67; y <= 133; y++) {
      const k = (y - 67) / 66;
      const wave = Math.sin(ph * 2 - k * 5.2) * (3.8 + k * 8.4);
      const hw = 11.5 + k * 33.0 + Math.sin(k * Math.PI * 1.4) * 5.2;
      const cx = 78 + wave * 0.65;
      const yy = Math.round(y + bob * (1 - k * 0.4));
      if (yy < 5 || yy >= S - 5) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if (x < 5 || x >= S - 5) continue;
        const u = (x - cx) / Math.max(1, hw);
        if (k > 0.84) {
          const scallop = Math.sin(u * 9 + ph * 4) * 0.08 + 0.91;
          if (k > scallop) continue;
        }
        const fold = Math.sin(u * 6.5 - k * 2.5 + ph * 2);
        let l = fold > 0.42 ? 0.92 : fold > -0.20 ? 0.68 : fold > -0.60 ? 0.40 : 0.16;
        if (k > 0.78 && fold > 0.05) l = 0.98;
        if (k > 0.86 && Math.abs(u) < 0.88) l = 1.0;
        if (u > 0.72) l = 0.24;
        if (u < -0.55 && fold > -0.5) l = Math.min(1, l + 0.18);
        // Subtle crisp fold ridge line
        if (Math.abs(fold + 0.62) < 0.10) l = 0.05;
        const i = yy * S + x;
        part[i] = 4; lum[i] = l;
      }
    }

    // 5: Upper torso & graceful bodice
    const ty = bob;
    disk(82, 59 + ty, 11.0, 13.0, 5, (dx, dy) => dx < -0.15 ? 0.96 : dx > 0.45 ? 0.42 : 0.78);
    for (let y = 55; y <= 71; y++) {
      const w = 11.2 - (y - 55) * 0.24;
      for (let x = Math.round(82 - w); x <= Math.round(82 + w); x++) {
        const i = (y + ty) * S + x;
        part[i] = 6;
        lum[i] = x < 80 ? 0.76 : x > 89 ? 0.28 : 0.56;
      }
    }
    // Bright waist sash highlight
    for (let x = 70; x <= 93; x++) {
      for (let dy = 0; dy <= 2; dy++) {
        const i = (69 + ty + dy) * S + x;
        part[i] = 7; lum[i] = dy === 0 ? 1.0 : 0.84;
      }
    }

    // 8: Raised graceful right arm reaching forward toward water orb
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const ax = 91 + u * 21;
      const ay = 55 + ty - u * 8.4 + Math.sin(ph * 2 + u * 2) * 3.0;
      const r = 4.2 - u * 0.8;
      disk(ax, ay, r, r, 8, (dx, dy) => dy < 0 ? 0.96 : 0.62);
    }
    // Floating water orb above fingertips
    const orbY = 40 + ty + Math.round(Math.sin(ph * 2) * 3.2);
    disk(114, orbY, 6.4, 6.4, 9, (dx, dy) => Math.hypot(dx + 0.3, dy + 0.3) < 0.45 ? 1.0 : dy < 0 ? 0.82 : 0.45);

    // 10: Head facing right
    disk(84, 36 + ty, 12.2, 12.6, 10, (dx, dy) => dx < 0.05 && dy < 0.15 ? 0.98 : dx > 0.48 ? 0.62 : 0.90);
    // Hair crown & fringe
    disk(80, 26 + ty, 13.0, 8.0, 11, (dx, dy) => dy < -0.25 ? 0.86 : 0.56);
    // Eye & gentle smile facing right
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -1; dx <= 2; dx++) {
        lum[(36 + ty + dy) * S + (89 + dx)] = 0.02;
      }
    }
    lum[(35 + ty) * S + 89] = 1.0;
    lum[(42 + ty) * S + 93] = 0.05;
    lum[(43 + ty) * S + 92] = 0.05;
    // Tiny water tiara crest
    disk(82, 19 + ty, 3.0, 4.0, 12, (dx, dy) => Math.abs(dx) < 0.5 && dy < 0.2 ? 1.0 : 0.85);

    // 13: Foreground left arm curving down
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const ax = 74 - u * 15;
      const ay = 57 + ty + u * 17 + Math.sin(ph * 2) * 2.4;
      const r = 4.0 - u * 0.6;
      disk(ax, ay, r, r, 13, (dx) => dx < 0 ? 0.96 : 0.72);
    }

    flush();

    // Splash foam droplets around scalloped hem
    for (let i = 0; i < 4; i++) {
      const ang = ph * 2 + i * 1.6;
      const dx = 50 + i * 19 + Math.cos(ang) * 4.5;
      const dy = 126 + Math.sin(ang) * 5.0 + bob * 0.3;
      droplet(dx, dy, (i % 2 === 0) ? 3 : 2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return undine_mono;
},
function(){
const giantscarab_mono = (() => {
  // 黄金の巨大スカラベ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function seg(x0, y0, x1, y1, r, p, fn) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.6);
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      const rr = typeof r === "function" ? r(k) : r;
      for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
        for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
          if (dx * dx + dy * dy <= rr * rr) {
            const xi = Math.round(bx + dx), yi = Math.round(by + dy);
            if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) {
              const i = yi * S + xi;
              part[i] = p;
              lum[i] = fn(dx / Math.max(0.1, rr), dy / Math.max(0.1, rr), k);
            }
          }
        }
      }
    }
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (lum[i] >= 0) continue;
        let hit = false;
        for (let dy = -3; dy <= 2 && !hit; dy++) {
          for (let dx = -3; dx <= 2; dx++) {
            const lim = (dx < 0 || dy < 0) ? 9 : 6;
            if (dx * dx + dy * dy > lim) continue;
            if (lum[(y + dy) * S + (x + dx)] >= 0) { hit = true; break; }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 8) * 1.5);
    const sweepPos = 22 + ((t * 3.0) % 130);
    clear();

    // 1: 3 far-side legs (alternating tripod gait)
    const anchorsFar = [50, 74, 95];
    for (let i = 0; i < 3; i++) {
      const step = Math.sin(ph * 8 + (i % 2 === 0 ? 0 : Math.PI));
      const kx = anchorsFar[i] + 2 + step * 5.2;
      const ky = 95 + Math.min(0, step * 3.8);
      const fx = anchorsFar[i] + 10 + step * 8.4;
      const fy = 114 + Math.min(0, step * 5.0);
      seg(anchorsFar[i], 86 + bob, kx, ky, 3.2, 1, (dx, dy) => dy < 0 ? 0.35 : 0.12);
      seg(kx, ky, fx, fy, 2.5, 1, (dx, dy) => dy < 0 ? 0.28 : 0.08);
    }

    // 2: Curved armored lapis & gold carapace shell
    for (let y = 40; y <= 97; y++) {
      for (let x = 19; x <= 101; x++) {
        const dx = (x - 60) / 41;
        const dy = (y - 72) / 29.5;
        const arch = dy < 0 ? dx * dx + dy * dy : dx * dx + (dy * 1.18) * (dy * 1.18);
        if (arch > 1) continue;
        const yy = y + bob;
        const i = yy * S + x;
        part[i] = 2;
        if (y > 86) { lum[i] = 0.08; continue; }
        const edgeGold = (arch > 0.74 || x > 90 || y > 82);
        let l;
        if (edgeGold) {
          l = dy < -0.25 ? 0.94 : dy < 0.2 ? 0.74 : 0.34;
        } else {
          // Carved Egyptian gold stripes on deep dark lapis shell
          const stripe = Math.abs((x - 34) % 21) < 2.6 && y > 50 && y < 80;
          const seam = Math.abs(y - 65) < 2.0 && x < 90;
          if (stripe || seam) {
            l = Math.abs(y - 65) < 0.9 ? 0.04 : (dy < -0.2 ? 0.96 : 0.78);
          } else {
            l = dy < -0.45 ? 0.56 : dy < -0.05 ? 0.36 : dy < 0.35 ? 0.20 : 0.10;
          }
        }
        // Travelling bright specular sheen ribbon across shell
        const dSweep = Math.abs((x - y * 0.55) - (sweepPos - 38));
        if (dSweep < 5.0 && dy < 0.18) l = Math.min(1, l + 0.52);
        if (dSweep < 2.0 && dy < -0.15) l = 1.0;
        lum[i] = l;
      }
    }

    // 3: Thick golden armored pronotum (thorax shield)
    for (let y = 50; y <= 91; y++) {
      for (let x = 84; x <= 112; x++) {
        const dx = (x - 96) / 16, dy = (y - 70.5) / 20;
        if (dx * dx + dy * dy > 1) continue;
        const i = (y + bob) * S + x;
        part[i] = 3;
        let l = dy < -0.45 ? 0.94 : dy < 0.1 ? 0.76 : dy < 0.55 ? 0.48 : 0.22;
        if (Math.abs((x - y * 0.55) - (sweepPos - 38)) < 4.5 && dy < 0.2) l = 1.0;
        lum[i] = l;
      }
    }

    // 4: Head shield & bright jewel eye
    for (let y = 61; y <= 88; y++) {
      for (let x = 103; x <= 125; x++) {
        const dx = (x - 113) / 11.5, dy = (y - 74.5) / 13;
        if (dx * dx + dy * dy > 1) continue;
        const i = (y + bob) * S + x;
        part[i] = 4;
        lum[i] = dy < -0.2 ? 0.60 : dy < 0.35 ? 0.30 : 0.14;
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) {
          lum[(72 + bob + dy) * S + (117 + dx)] = Math.hypot(dx + 1, dy + 1) < 1.6 ? 1.0 : (dx * dx + dy * dy > 4 ? 0.04 : 0.72);
        }
      }
    }

    // 5: Sweeping rhinoceros-scarab golden horn curving upward
    for (let s = 0; s <= 28; s++) {
      const u = s / 28;
      const hx = 118 + u * 19 - u * u * 6.4;
      const hy = 70 + bob - u * 27 - u * u * 6.4;
      const r = Math.max(2.0, (1 - u * 0.72) * 6.2);
      seg(hx, hy, hx, hy, r, 5, (dx, dy) => dx < 0 || dy < -0.1 ? (u > 0.55 ? 1.0 : 0.90) : 0.34);
    }
    // Mandible pincer
    seg(120, 82 + bob, 133, 86 + bob, 2.5, 5, (dx, dy) => dy < 0 ? 0.88 : 0.25);

    // 6: 3 foreground legs (opposite tripod gait!)
    const anchorsNear = [42, 67, 91];
    for (let i = 0; i < 3; i++) {
      const step = Math.sin(ph * 8 + (i % 2 === 1 ? 0 : Math.PI));
      const hipX = anchorsNear[i];
      const hipY = 86 + bob;
      const kx = hipX - 8.4 + step * 6.8;
      const ky = 101 + Math.min(0, step * 4.6);
      const fx = hipX - 2 + step * 10.4;
      const fy = 120 + Math.min(0, step * 6.8);
      seg(hipX, hipY, kx, ky, 4.2, 6, (dx, dy) => dy < 0 ? 0.86 : 0.26);
      seg(kx, ky, fx, fy, 3.2, 6, (dx, dy) => dy < 0 ? 0.62 : 0.18);
      seg(fx, fy, fx + 4, fy + 2, 2.2, 6, () => 0.94); // golden claw tip
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return giantscarab_mono;
},
function(){
const anubisguard_mono = (() => {
  // 遺跡のジャッカル番人　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function box(x0, y0, x1, y1, p, fn) {
    const a0 = Math.max(5, Math.round(x0)), a1 = Math.min(S - 6, Math.round(x1));
    const b0 = Math.max(5, Math.round(y0)), b1 = Math.min(S - 6, Math.round(y1));
    for (let y = b0; y <= b1; y++) {
      for (let x = a0; x <= a1; x++) {
        const i = y * S + x;
        part[i] = p;
        lum[i] = fn(x, y);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, p, fn) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.6);
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const xi = Math.round(bx + dx), yi = Math.round(by + dy);
            if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) {
              const i = yi * S + xi;
              part[i] = p;
              lum[i] = fn(dx / r, dy / r, k);
            }
          }
        }
      }
    }
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function starFlare(cx, cy, r) {
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(cx + d, cy - 1, 2); plotRaw(cx + d, cy + 1, 2);
      plotRaw(cx - 1, cy + d, 2); plotRaw(cx + 1, cy + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(cx + d, cy, 1); plotRaw(cx, cy + d, 1);
    }
    plotRaw(cx - 1, cy - 1, 1); plotRaw(cx + 1, cy + 1, 1);
    plotRaw(cx + 1, cy - 1, 1); plotRaw(cx - 1, cy + 1, 1);
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (lum[i] >= 0) continue;
        let hit = false;
        for (let dy = -3; dy <= 2 && !hit; dy++) {
          for (let dx = -3; dx <= 2; dx++) {
            const lim = (dx < 0 || dy < 0) ? 9 : 6;
            if (dx * dx + dy * dy > lim) continue;
            if (lum[(y + dy) * S + (x + dx)] >= 0) { hit = true; break; }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const br = Math.round(Math.sin(ph * 2) * 2.8);
    const spearFlash = (t >= 34 && t <= 42);
    clear();

    // 1: Dark muscular legs facing right
    seg(59, 103, 55, 133, 6.8, 1, (dx) => dx < -0.45 ? 0.52 : dx > 0.35 ? 0.08 : 0.22);
    seg(80, 103, 86, 133, 6.8, 1, (dx) => dx < -0.45 ? 0.36 : 0.12);
    // Gold ankle greaves
    box(49, 122, 61, 127, 2, (x) => x < 55 ? 0.94 : 0.44);
    box(80, 122, 92, 127, 2, (x) => x < 86 ? 0.92 : 0.42);
    // Feet
    box(51, 131, 67, 137, 1, (x, y) => y < 133 ? 0.45 : 0.10);
    box(82, 131, 98, 137, 1, (x, y) => y < 133 ? 0.35 : 0.10);

    // 3: Pleated Egyptian waist cloth (shendyt) with bright center panel
    for (let y = 82; y <= 112; y++) {
      const k = (y - 82) / 30;
      const wL = 48 - k * 4.2, wR = 89 + k * 6.2;
      for (let x = Math.round(wL); x <= Math.round(wR); x++) {
        const i = y * S + x;
        part[i] = 3;
        const pleat = ((x % 8) < 2);
        let l = pleat ? 0.14 : (x < 71 ? 0.72 : 0.44);
        if (y >= 107) l = 0.92; // golden hem
        if (x >= 67 && x <= 76) l = x < 70 ? 0.98 : x > 74 ? 0.46 : 0.80; // central gold sash
        lum[i] = l;
      }
    }
    box(50, 80, 89, 86, 4, (x, y) => y < 82 ? 0.98 : (Math.abs(x - 70) < 4 ? 0.35 : x > 80 ? 0.42 : 0.82));

    // 5: Broad dark torso (breathing upward)
    for (let y = 51; y <= 80; y++) {
      const k = (y - 51) / 29;
      const w = 19 - k * 3.0;
      for (let x = Math.round(70 - w); x <= Math.round(70 + w); x++) {
        const i = (y + br) * S + x;
        part[i] = 5;
        lum[i] = x < 59 ? 0.44 : x > 80 ? 0.08 : 0.22;
      }
    }

    // 6: Ornate golden usekh collar with dark bead rows
    for (let y = 46; y <= 63; y++) {
      const k = (y - 46) / 17;
      const rx = 17 + k * 9.5;
      for (let x = Math.round(70 - rx); x <= Math.round(70 + rx); x++) {
        const dx = (x - 70) / rx;
        const i = (y + br) * S + x;
        part[i] = 6;
        let l = dx < -0.3 ? 0.96 : dx < 0.35 ? 0.78 : 0.42;
        if (y === 52 || y === 53 || y === 58 || y === 59) l = ((x % 6) < 3) ? 0.16 : 0.62;
        lum[i] = l;
      }
    }

    // 7: Back arm gripping tall spear-staff
    seg(86, 55 + br, 108, 69 + br, 5.6, 7, (dx) => dx < 0 ? 0.28 : 0.10);
    box(103, 67 + br, 114, 76 + br, 8, (x) => x < 109 ? 0.96 : 0.48);

    // 9: Tall golden spear-staff (right foreground)
    const sx = 114;
    box(sx - 3, 34, sx + 3, 137, 9, (x) => x < sx ? 0.88 : x === sx ? 1.0 : 0.40);
    box(sx - 5, 42, sx + 5, 45, 10, () => 0.20);
    box(sx - 5, 48, sx + 5, 51, 10, () => 0.94);
    // Golden leaf spearhead
    for (let y = 14; y <= 40; y++) {
      const k = (y - 14) / 26;
      const hw = k < 0.5 ? k * 15.2 : (1 - k) * 15.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const i = y * S + (sx + dx);
        part[i] = 11;
        let l = dx < 0 ? 0.96 : dx === 0 ? 0.08 : 0.48;
        if (spearFlash) l = dx < 0 || y < 25 ? 1.0 : 0.85;
        lum[i] = l;
      }
    }

    // 12: Foreground left arm guarding waist
    seg(51, 57 + br, 40, 80 + br, 5.8, 12, (dx) => dx < -0.45 ? 0.52 : 0.20);
    box(36, 76 + br, 47, 82 + br, 13, (x) => x < 42 ? 0.96 : 0.46);

    // 14: Tall pointed jackal ears (iconic Anubis silhouette!)
    for (let y = 13; y <= 36; y++) {
      const k = (y - 13) / 23;
      const hw = 1.6 + k * 4.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const i1 = (y + br) * S + (59 + dx);
        const i2 = (y + br) * S + (74 + dx);
        part[i1] = 14; lum[i1] = dx < -1 ? 0.52 : Math.abs(dx) < 1.2 && k > 0.35 ? 0.82 : 0.12;
        part[i2] = 14; lum[i2] = dx < -1 ? 0.54 : Math.abs(dx) < 1.2 && k > 0.35 ? 0.88 : 0.14;
      }
    }

    // 15: Royal striped nemes headdress framing head
    box(52, 34 + br, 80, 51 + br, 15, (x, y) => ((Math.floor((y - br) / 4)) & 1) ? 0.92 : 0.20);

    // 16: Jet-black jackal skull & long pointed snout pointing right
    for (let y = 30; y <= 49; y++) {
      for (let x = 57; x <= 80; x++) {
        const dx = (x - 68.5) / 11.5, dy = (y - 39.5) / 9.5;
        if (dx * dx + dy * dy <= 1) {
          const i = (y + br) * S + x;
          part[i] = 16; lum[i] = dy < -0.45 ? 0.50 : dx > 0.3 ? 0.08 : 0.20;
        }
      }
    }
    for (let x = 76; x <= 97; x++) {
      const h = x > 91 ? 4 : 6;
      for (let dy = 0; dy < h; dy++) {
        const i = (38 + dy + br) * S + x;
        part[i] = 16; lum[i] = dy === 0 ? 0.56 : 0.10;
      }
    }
    // Crisp bright nose glint & glowing golden eye
    lum[(38 + br) * S + 97] = 1.0;
    for (let dy = -1; dy <= 2; dy++) {
      for (let dx = -2; dx <= 3; dx++) {
        lum[(36 + br + dy) * S + (78 + dx)] = (dy === 0 && dx >= -1 && dx <= 2) ? 1.0 : 0.0;
      }
    }

    flush();

    if (spearFlash) {
      const fLen = (t === 38 || t === 37) ? 11 : 7;
      starFlare(sx, 19, fLen);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return anubisguard_mono;
},
function(){
const shadowpanther_mono = (() => {
  // 双尾の漆黒魔豹　12fps・60コマ
  const S = 156;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function seg(x0, y0, x1, y1, r, p, fn) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.6);
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      const rr = typeof r === "function" ? r(k) : r;
      for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
        for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
          if (dx * dx + dy * dy <= rr * rr) {
            const xi = Math.round(bx + dx), yi = Math.round(by + dy);
            if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) {
              const i = yi * S + xi;
              part[i] = p;
              lum[i] = fn(dx / Math.max(0.1, rr), dy / Math.max(0.1, rr), k);
            }
          }
        }
      }
    }
  }
  function drawTail(baseX, baseY, ph, riseY, reachX, dir, p) {
    for (let s = 0; s <= 46; s++) {
      const u = s / 46;
      const x = baseX - u * reachX + Math.sin(ph + u * 4.2) * (5.4 + u * 4.6) * dir;
      const y = baseY - u * riseY + Math.cos(ph + u * 3.8) * (5.8 + u * 3.4);
      const r = Math.max(2.2, (1 - u * 0.56) * 5.2);
      seg(x, y, x, y, r, p, (dx, dy) => {
        if (u > 0.78) return dy < -0.1 ? 0.96 : 0.60; // pale shadow wisp tip
        if (dy < -0.50) return 0.72; // glossy sleek rim highlight
        return dy > 0.35 ? 0.06 : 0.20;
      });
    }
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const crouch = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 4.5);
    clear();

    // 1, 2: Twin sinuous shadow tails arching clearly apart
    drawTail(55, 89 + crouch, ph * 2, 56, 22, 1, 1);
    drawTail(53, 93 + crouch, ph * 2 + 1.8, 30, 36, -1, 2);

    // 3: Far-side legs (dark silhouette)
    seg(65, 93 + crouch, 53, 112, 6.2, 3, () => 0.10);
    seg(53, 112, 46, 125, 4.6, 3, () => 0.08);
    seg(46, 125, 55, 127, 4.2, 3, () => 0.10);
    seg(105, 93 + crouch, 114, 112, 5.4, 3, () => 0.10);
    seg(114, 112, 120, 125, 4.2, 3, () => 0.08);

    // 4: Sleek crouching panther torso with bright glossy back highlight
    for (let s = 0; s <= 32; s++) {
      const u = s / 32;
      const x = 53 + u * 55;
      const y = 86 + crouch + Math.sin(u * Math.PI) * -4.6 + (u > 0.65 ? (u - 0.65) * 15 : 0);
      const r = 13.0 + Math.sin(u * Math.PI) * 3.0;
      seg(x, y, x, y, r, 4, (dx, dy) => {
        if (dy < -0.68 && u > 0.12 && u < 0.88) return 0.94; // glossy panther rim sheen
        if (dy < -0.25) return 0.42;
        if (dy > 0.42) return 0.05;
        return 0.18;
      });
    }

    // 5: Muscular foreground hind haunch & paw
    seg(61, 91 + crouch, 46, 108 + Math.round(crouch * 0.4), 10.2, 5, (dx, dy) => dy < -0.35 ? 0.56 : dx > 0.25 ? 0.08 : 0.22);
    seg(46, 108 + Math.round(crouch * 0.4), 40, 125, 5.8, 5, (dx) => dx < -0.35 ? 0.62 : 0.18);
    seg(40, 125, 53, 127, 5.0, 5, (dx, dy) => dy < -0.2 ? 0.64 : 0.10);

    // 6: Powerful foreground front leg bracing forward
    seg(99, 95 + crouch, 105, 112 + Math.round(crouch * 0.4), 7.2, 6, (dx) => dx < -0.3 ? 0.58 : 0.20);
    seg(105, 112 + Math.round(crouch * 0.4), 116, 127, 5.4, 6, (dx) => dx < -0.25 ? 0.58 : 0.18);
    seg(114, 127, 127, 127, 4.6, 6, (dx, dy) => dy < -0.2 ? 0.64 : 0.10);

    // 7: Lowered predatory neck & panther head facing right
    const hx = 114, hy = 86 + crouch;
    seg(101, 91 + crouch, hx - 4, hy, 9.2, 7, (dx, dy) => dy < -0.3 ? 0.46 : 0.18);
    // Pointed cat ears
    for (let k = 0; k <= 8; k++) {
      const r = Math.max(1.2, 4.0 - k * 0.35);
      seg(hx - 8 - k * 0.2, hy - 10 - k * 0.8, hx - 8, hy - 10 - k * 0.8, r, 7, (dx) => dx < 0 ? 0.68 : 0.18);
      seg(hx - 2, hy - 9 - k * 0.7, hx - 2, hy - 9 - k * 0.7, r, 7, (dx) => dx < 0 ? 0.72 : 0.20);
    }
    // Cranium & squared feline muzzle
    seg(hx - 4, hy - 2, hx + 8, hy + 2, 9.8, 7, (dx, dy) => dy < -0.60 ? 0.90 : dy < -0.1 ? 0.40 : dy > 0.4 ? 0.06 : 0.18);
    seg(hx + 6, hy + 4, hx + 17, hy + 4, 5.6, 7, (dx, dy) => dy < -0.2 ? 0.52 : 0.08);
    // Crisp white fang under upper lip
    for (let fy = 0; fy <= 4; fy++) {
      const w = fy < 2 ? 2 : 1;
      for (let fx = 0; fx < w; fx++) {
        lum[(hy + 8 + fy) * S + (hx + 12 + fx)] = 1.0;
      }
    }
    // Glowing fierce eyes facing right
    const glare = (t % 30 < 6);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 4; dx++) {
        lum[(hy - 2 + dy) * S + (hx + 5 + dx)] = 0.0;
      }
    }
    for (let dx = -1; dx <= 3; dx++) {
      lum[(hy - 2) * S + (hx + 5 + dx)] = 1.0;
      if (glare || Math.abs(dx - 1) <= 1) lum[(hy - 1) * S + (hx + 5 + dx)] = 1.0;
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowpanther_mono;
},
function(){
const carbuncle_mono = (() => {
  // 紅玉の幻獣カーバンクル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function disk(cx, cy, rx, ry, p, fn) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1)), x1 = Math.min(S - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1)), y1 = Math.min(S - 6, Math.ceil(cy + ry + 1));
    const irx = 1 / (rx * rx), iry = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx * irx + dy * dy * iry <= 1) {
          const i = y * S + x;
          part[i] = p;
          lum[i] = fn(dx / rx, dy / ry, x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, p, fn) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.6);
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      disk(bx, by, r, r, p, (dx, dy) => fn(dx, dy, k));
    }
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function sparkle(cx, cy, r) {
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(cx + d, cy - 1, 2); plotRaw(cx + d, cy + 1, 2);
      plotRaw(cx - 1, cy + d, 2); plotRaw(cx + 1, cy + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(cx + d, cy, 1); plotRaw(cx, cy + d, 1);
    }
  }
  function flush() {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (lum[i] >= 0) continue;
        let hit = false;
        for (let dy = -3; dy <= 2 && !hit; dy++) {
          for (let dx = -3; dx <= 2; dx++) {
            const lim = (dx < 0 || dy < 0) ? 9 : 6;
            if (dx * dx + dy * dy > lim) continue;
            if (lum[(y + dy) * S + (x + dx)] >= 0) { hit = true; break; }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2.0);
    const earSway = Math.sin(ph * 2 - 0.5) * 4.8;
    const tailSway = Math.sin(ph * 2 + 0.7) * 6.5;
    const rubyGlow = (Math.sin(ph * 4) > 0.40);
    clear();

    // 1: Big fluffy waving snowy-white tail (left side)
    for (let s = 0; s <= 26; s++) {
      const u = s / 26;
      const tx = 63 - u * 35 + Math.sin(u * Math.PI) * 4.4 + tailSway * u;
      const ty = 113 - u * 47 - Math.sin(u * 2.2) * 8.6;
      const r = 7.0 + Math.sin(u * Math.PI) * 11.2;
      disk(tx, ty, r, r, 1, (dx, dy) => dy < -0.25 && dx < 0.35 ? 1.0 : dy > 0.40 ? 0.58 : dx > 0.42 ? 0.78 : 0.94);
    }

    // 2: Long back ear
    seg(84, 54 + bob, 104 + earSway * 0.8, 19 + bob, 7.8, 2, (dx, dy, k) => {
      if (k > 0.82) return 1.0;
      return dx < 0.25 && k > 0.25 && k < 0.80 ? 0.48 : 0.86;
    });

    // 3: Long front ear (swaying cheerfully)
    seg(69, 56 + bob, 56 + earSway, 22 + bob, 9.0, 3, (dx, dy, k) => {
      if (dx > -0.32 && dx < 0.48 && k > 0.22 && k < 0.82) return dy < 0 ? 0.62 : 0.44;
      return dy < -0.15 ? 1.0 : 0.90;
    });

    // 4: Cute plump sitting white body facing right
    disk(78, 104 + bob, 25.0, 25.0, 4, (dx, dy) => {
      if (dx < -0.15 && dy < -0.10) return 1.0;
      if (dy > 0.50 || dx < -0.58) return 0.56;
      if (dx > 0.38 && dy > 0.05) return 0.82;
      return 0.96;
    });
    // Fluffy white neck ruff
    disk(87, 84 + bob, 20.5, 10.5, 5, (dx, dy) => dy < -0.15 ? 1.0 : dy > 0.45 ? 0.60 : 0.94);

    // 6: Sitting hind thigh & front/hind paws
    disk(67, 121, 13.5, 10.5, 6, (dx, dy) => dy < -0.25 ? 0.96 : dy > 0.35 ? 0.54 : 0.78);
    disk(76, 130, 9.5, 5.4, 7, (dx, dy) => dy < 0 ? 1.0 : 0.58);
    disk(95, 121, 7.4, 11.2, 6, (dx) => dx < 0 ? 1.0 : 0.76);
    disk(100, 130, 7.8, 5.2, 7, (dx, dy) => dy < 0 ? 1.0 : 0.58);

    // 8: Large rounded cute head facing right
    disk(91, 65 + bob, 24.2, 21.2, 8, (dx, dy) => {
      if (dx < -0.15 && dy < -0.10) return 1.0;
      if (dy > 0.52 || dx < -0.60) return 0.58;
      if (dx > 0.48 && dy > 0.22) return 0.80;
      return 0.96;
    });
    // Subtle cheek blush hatch & cute dark nose
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if ((dx + dy) % 2 === 0) lum[(71 + bob + dy) * S + (99 + dx)] = 0.55;
      }
    }
    disk(112, 67 + bob, 2.2, 1.8, 9, () => 0.05);

    // Expressive dark blinking eye with crisp white catchlight
    const blink = (t % 36 === 18);
    if (blink) {
      for (let dx = -4; dx <= 4; dx++) {
        lum[(65 + bob) * S + (100 + dx)] = 0.0;
        lum[(66 + bob) * S + (100 + dx)] = 0.0;
      }
    } else {
      disk(101, 64 + bob, 4.0, 4.6, 9, () => 0.02);
      disk(99.5, 62 + bob, 1.4, 1.6, 9, () => 1.0);
    }

    // 10: Iconic dark-bezeled faceted forehead ruby jewel!
    const rx = 95, ry = 49 + bob;
    disk(rx, ry, 7.8, 9.2, 10, (dx, dy) => {
      const d = Math.hypot(dx, dy);
      if (d > 0.78) return 0.02;
      if (rubyGlow) return Math.hypot(dx + 0.25, dy + 0.3) < 0.52 ? 1.0 : 0.72;
      return (dx < 0 && dy < 0) ? 0.96 : (dx > 0.25 || dy > 0.25) ? 0.14 : 0.36;
    });
    // Specular glint on ruby
    lum[(ry - 3) * S + (rx - 2)] = 1.0;
    lum[(ry - 2) * S + (rx - 2)] = 1.0;
    lum[(ry - 3) * S + (rx - 1)] = 1.0;

    flush();

    // Twinkling ruby star flare!
    if (rubyGlow) {
      sparkle(rx, ry, 11);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carbuncle_mono;
}
]);
