window.pixelBatch("2721-iso",[
function(){
const apple_juice_iso = (() => {
  // りんごジュース　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#221816", // 1 outline
    "#6280a0", // 2 glass deep shade
    "#9cb8d6", // 3 glass mid
    "#d2e8f6", // 4 glass light
    "#fdfeff", // 5 glass bright highlight
    "#ac6c12", // 6 juice deep amber shadow
    "#da9a22", // 7 juice warm golden mid
    "#f6c642", // 8 juice luminous gold
    "#ffee94", // 9 bright surface light ring
    "#a4cee2", // 10 ice cool shadow
    "#d6eefa", // 11 ice mid
    "#fafeff"  // 12 ice glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  const cx = 40, topY = 25, botY = 60, aspect = 0.45;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 23.4 - v * 3.8;
  }

  function drawIce(ix, iy, sz, rot, z) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let v = -sz; v <= sz; v += 0.5) {
      for (let u = -sz; u <= sz; u += 0.5) {
        if (Math.abs(u) > sz - 0.9 && Math.abs(v) > sz - 0.9) continue;
        const x = ix + u * cr - v * sr;
        const y = iy + (u * sr + v * cr) * 0.68;
        let c = 11;
        if (Math.abs(u) > sz - 0.85 || Math.abs(v) > sz - 0.85) c = 1;
        else if (u > sz - 1.6 || v > sz - 1.6) c = 10;
        else if (u + v < -sz * 0.3) c = 12;
        dot(c, x, y, z);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 33, topRx = rAt(topY), botRx = rAt(botY);

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) {
      const r = rAt(y);
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 1; y++) {
      const r = rAt(y) - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.74) dot(2, x, y, 2);
        else if (u < -0.2) dot(5, x, y, 2);
      }
    }
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.2) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.48 || y > botCurve - 4.0) c = 6;
          else if (u < -0.32) c = 8;
          if (u > -0.60 && u < -0.24 && y > surfY + 6 && y < botCurve - 6) c = 9;
          dot(c, x, y, 3);
        }
      }
    }
    // Golden meniscus with softly pulsing light ring
    const surfR = rAt(surfY) - 1.9, surfRy = surfR * aspect;
    const ringR = 0.28 + 0.30 * (0.5 + 0.5 * Math.sin(p));
    for (let y = Math.floor(surfY - surfRy - 2); y <= Math.ceil(surfY + surfRy + 2); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR, v = (y - surfY) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const rad = Math.sqrt(rr);
        let c = 7;
        if (rad > 0.78) c = v < 0 ? 6 : 9;
        else if (Math.abs(rad - ringR) < 0.095) c = 9;
        else if (rr < 0.65 && u < 0.1) c = 8;
        dot(c, x, y, 4.2);
      }
    }
    // Two bobbing ice cubes
    drawIce(cx - 7.8, surfY - 0.6 + Math.sin(p) * 1.4, 5.4, 0.22 + Math.sin(p) * 0.08, 5.0);
    drawIce(cx + 8.0, surfY + 1.4 + Math.cos(p) * 1.4, 5.2, -0.26 + Math.cos(p) * 0.08, 5.2);

    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 38; y <= 57; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.68);
      if (y < 52) { dot(5, lx, y, 6.6); dot(4, lx + 1, y, 6.6); }
      else dot(4, lx, y, 6.6);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return apple_juice_iso;
},
function(){
const grape_juice_iso = (() => {
  // ぶどうジュース　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#1c1024", // 1 outline
    "#647e9e", // 2 glass deep shade
    "#9cb8d6", // 3 glass mid
    "#d2e8f6", // 4 glass light
    "#fdfeff", // 5 glass bright highlight
    "#36124c", // 6 grape deep shadow
    "#5e227e", // 7 grape royal purple
    "#8e3cb2", // 8 grape vibrant mid
    "#c272e0", // 9 grape luminous sheen
    "#eec6fa"  // 10 sparkling glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  const cx = 40, topY = 20, botY = 62, aspect = 0.44;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 21.8 + Math.sin(v * Math.PI) * 5.2 - v * 3.6;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 28, topRx = rAt(topY), botRx = rAt(botY);
    const tilt = Math.sin(p) * 2.2;
    const gleamPos = Math.sin(p) * 0.65;

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 3; y++) {
      const r = rAt(y);
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) {
      const r = rAt(y) - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.74) dot(2, x, y, 2);
        else if (u < -0.2) dot(5, x, y, 2);
      }
    }
    for (let y = surfY - 4; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const localTop = surfY + u * tilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < localTop - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.2) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.48 || y > botCurve - 4.4) c = 6;
          else if (u < -0.32) c = 8;
          if (u > -0.62 && u < -0.30 && y > localTop + 7 && y < botCurve - 8) c = 9;
          dot(c, x, y, 3);
        }
      }
    }
    // Tilting glossy grape juice surface with sparkling travelling sheen
    const surfR = rAt(surfY) - 2.0, surfRy = surfR * aspect;
    for (let y = Math.floor(surfY - surfRy - 4); y <= Math.ceil(surfY + surfRy + 4); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const v = (y - (surfY + u * tilt)) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = 8;
        if (rr > 0.80) c = v < 0 ? 6 : 9;
        else if (u > 0.35) c = 7;
        else if (u < -0.2 && v > -0.2 && v < 0.35) c = 9;
        if (rr > 0.70 && Math.abs(u - gleamPos) < 0.25 && v > 0.12) c = 10;
        dot(c, x, y, 4.4);
      }
    }
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 34; y <= 59; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.70);
      if (y < 52) { dot(5, lx, y, 6.6); dot(4, lx + 1, y, 6.6); }
      else dot(4, lx, y, 6.6);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return grape_juice_iso;
},
function(){
const tomato_juice_iso = (() => {
  // トマトジュース　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#241216", // 1 outline
    "#6480a0", // 2 glass deep shade
    "#9cb8d6", // 3 glass mid
    "#d4e8f6", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#8a1612", // 6 tomato deep shadow
    "#c2261c", // 7 tomato vivid red mid
    "#e8402a", // 8 tomato bright red
    "#fc7c5c", // 9 tomato glossy sheen
    "#246222", // 10 celery dark shade
    "#449830", // 11 celery mid green
    "#80ce52", // 12 celery bright highlight
    "#b0ea7a"  // 13 celery crisp edge
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  function drawCelery(cx, topY, p, z) {
    const sway = Math.sin(p) * 1.6;
    for (let s = 0; s <= 21; s++) {
      const u = s / 21;
      const sx = cx + 6.5 + u * 8.0 + u * sway * 0.55;
      const sy = topY + 2 - u * 18;
      dot(12, sx - 1.5, sy, z);
      dot(11, sx - 0.5, sy, z);
      dot(10, sx + 0.5, sy, z);
      dot(11, sx + 1.5, sy, z);
    }
    const tipX = cx + 14.5 + sway * 0.85, tipY = topY - 15.5;
    const leaves = [
      [-3.5, -2.5, 4.0, 3.2], [1.2, -4.6, 3.8, 3.8],
      [4.5, 0.2, 4.0, 3.0], [-1.0, 1.4, 3.2, 2.5]
    ];
    for (const [ox, oy, rx, ry] of leaves) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = (dx / rx) ** 2 + (dy / ry) ** 2;
          if (d > 1.0) continue;
          let c = 11;
          if (dx < -0.9 && dy < 0.2) c = 13;
          else if (dx < 0.5 && dy < 0.8) c = 12;
          else if (dx > 1.4 || dy > 1.4) c = 10;
          dot(c, tipX + ox + dx, tipY + oy + dy, z + 0.2);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 38, r = 17.8, topY = 26, botY = 66, surfY = 33, aspect = 0.44;

    for (let y = botY + 3; y >= botY - 2; y--) {
      const rr = r + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, rr, rr * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) {
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 1; y++) {
      const ri = r - 1.8;
      for (let x = Math.ceil(cx - ri); x <= Math.floor(cx + ri); x++) {
        const u = (x - cx) / ri;
        if (Math.abs(u) > 0.72) dot(2, x, y, 2);
        else if (u < -0.2) dot(5, x, y, 2);
      }
    }
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const localTop = surfY + Math.sin(u * 4.0 + p) * 0.8;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < localTop - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.2) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.45 || y > botCurve - 4.4) c = 6;
          else if (u < -0.35) c = 8;
          if (((x * 13 + y * 17) % 37) === 0 && u > -0.7 && u < 0.7) c = 6;
          if (((x * 7 + y * 29) % 43) === 0 && u < 0.3) c = 8;
          dot(c, x, y, 3);
        }
      }
    }
    // Thick rippling tomato meniscus ellipse
    const srx = r - 1.9, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry - 2); y <= Math.ceil(surfY + sry + 2); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - surfY) / sry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const rip = Math.sin(Math.sqrt(rr) * 9 - p);
        let c = 8;
        if (rr > 0.78) c = 6;
        else if (u > 0.35) c = 7;
        else if (rip > 0.62 && rr < 0.70) c = 9;
        dot(c, x, y, 4.2);
      }
    }
    // Ribbed fresh celery garnish & swaying leaves
    drawCelery(cx, surfY, p, 5.5);

    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
      const u = (x - cx) / r;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = r + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 36; y <= 63; y++) {
      const lx = Math.round(cx - r * 0.66);
      if (y < 56) { dot(5, lx, y, 6.7); dot(4, lx + 1, y, 6.7); }
      else dot(4, lx, y, 6.7);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tomato_juice_iso;
},
function(){
const milk_bottle_iso = (() => {
  // ガラス瓶の牛乳　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#201a26", // 1 outline
    "#6280a2", // 2 glass deep shade
    "#9cbada", // 3 glass cool mid
    "#d4e8f8", // 4 glass rim light
    "#fdfeff", // 5 glass bright specular
    "#b0bcd2", // 6 milk shadow
    "#dae2f0", // 7 milk cool mid
    "#f4f6f8", // 8 milk light
    "#fffef8", // 9 milk bright white
    "#901822", // 10 red cap deep shadow
    "#ce2832", // 11 red cap vivid mid
    "#f4585c", // 12 red cap highlight
    "#ffa4a4"  // 13 paper cap rim sheen
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  function bottleR(y) {
    if (y < 20) return 11.4;
    if (y < 24) return 10.6;
    if (y < 41) {
      const t = (y - 24) / 17;
      return 10.6 + Math.pow(t, 1.35) * 8.4;
    }
    const t = Math.max(0, Math.min(1, (y - 41) / 23));
    return 19.0 + Math.sin(t * Math.PI) * 1.2;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    data.fill(0);

    const cx = 40, aspect = 0.42, botY = 63;
    const liqY = 29.5 + Math.sin(p) * 1.5;

    // 1. Thick glass bottle body & pure white creamy milk
    for (let y = 18; y <= botY + 9; y++) {
      const r = bottleR(y);
      for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
        const u = (x - cx) / r;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect);
        if (y > bArc) continue;
        if (y > bArc - 3.6 && y >= 50) {
          dot(y > bArc - 1.6 ? 2 : (u < -0.25 ? 5 : 3), x, y);
          continue;
        }
        if (Math.abs(u) > (r - 2.0) / r) { dot(u < 0 ? 4 : 2, x, y); continue; }
        const wave = Math.sin(u * 3.8 + p) * 0.7;
        if (y < liqY + wave) {
          dot(u < -0.35 ? 5 : (u > 0.45 ? 2 : 3), x, y);
          continue;
        }
        let c = 8;
        if (u > 0.56 || y > bArc - 5.2) c = 6;
        else if (u > 0.22) c = 7;
        else if (u < -0.32) c = 9;
        if (y < liqY + wave + 2.4) c = u < 0.25 ? 9 : 7;
        dot(c, x, y);
      }
    }
    // 2. Rolled glass bottle collar
    const colR = 12.2, colRy = 4.6;
    for (let y = 17; y <= 23; y++) {
      for (let x = Math.round(cx - colR); x <= Math.round(cx + colR); x++) {
        const u = (x - cx) / colR;
        const bArc = 19.5 + Math.sqrt(Math.max(0, 1 - u * u)) * colRy * 0.8;
        if (y > bArc) continue;
        dot(y > bArc - 1.2 ? 2 : (u < -0.15 ? 5 : (u < 0.5 ? 4 : 3)), x, y);
      }
    }
    // 3. Nostalgic red crimped paper cap perched neatly on top (quarter-view oval!)
    const capR = 12.8, capRy = 5.0;
    for (let y = 10; y <= 19; y++) {
      for (let x = Math.round(cx - capR); x <= Math.round(cx + capR); x++) {
        const u = (x - cx) / capR;
        const bArc = 15.0 + Math.sqrt(Math.max(0, 1 - u * u)) * capRy * 0.85;
        if (y > bArc) continue;
        const crimp = (Math.floor(x) % 2 === 0);
        let c = crimp ? 11 : 10;
        if (u > 0.45) c = 10;
        else if (u < -0.35) c = crimp ? 12 : 11;
        dot(c, x, y);
      }
    }
    for (let y = Math.floor(11.5 - capRy); y <= Math.ceil(11.5 + capRy); y++) {
      for (let x = Math.round(cx - capR); x <= Math.round(cx + capR); x++) {
        const u = (x - cx) / capR, v = (y - 11.5) / capRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        dot(rr > 0.78 ? (v < 0 ? 13 : 10) : (u < 0.2 ? 12 : 11), x, y);
      }
    }
    // 4. Gliding bright vertical glass reflection across shoulder
    const sweep = Math.sin(p) * 0.14;
    for (let y = 26; y <= 62; y++) {
      const r = bottleR(y);
      const lx = Math.round(cx - r * (0.62 + sweep));
      dot(5, lx, y);
      if (y > 30 && y < 52) dot(y % 2 === 0 ? 5 : 4, lx + 1, y);
      if (y > 34 && y < 58 && y % 2 === 0) dot(4, Math.round(cx + r * 0.72), y);
    }
    const botR = bottleR(botY);
    for (let x = Math.round(cx - botR + 3); x <= Math.round(cx + botR - 3); x++) {
      const u = (x - cx) / botR;
      if (u < 0.15) dot(u < -0.15 ? 5 : 4, x, Math.round(botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botR * aspect) - 1.5));
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return milk_bottle_iso;
},
function(){
const strawberry_milk_iso = (() => {
  // いちごミルク　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#2a141e", // 1 outline
    "#66809e", // 2 glass deep shade
    "#9ebad6", // 3 glass mid
    "#d4e8f8", // 4 glass light
    "#fdfeff", // 5 glass highlight
    "#d8869a", // 6 pink milk shadow
    "#f0aebe", // 7 pink milk mid
    "#fcd0da", // 8 pink milk light
    "#ffecf0", // 9 pink surface highlight
    "#98182c", // 10 pulp dark red
    "#d62e44", // 11 pulp vivid red
    "#f66676", // 12 pulp bright speck
    "#ce2a38", // 13 straw red stripe
    "#fffcf8", // 14 straw white stripe
    "#c2cadc"  // 15 straw white shadow
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  const cx = 38, topY = 28, botY = 65, aspect = 0.44;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 21.4 + Math.sin(v * Math.PI) * 4.4 - v * 3.8;
  }

  const bits = [
    [-10, 56], [-4, 59], [2, 55], [7, 58], [11, 56], [-7, 62], [4, 61], [-1, 63], [8, 62]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 35, topRx = rAt(topY), botRx = rAt(botY);

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) {
      const r = rAt(y);
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 1; y++) {
      const r = rAt(y) - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.72) dot(2, x, y, 2);
        else if (u < -0.2) dot(5, x, y, 2);
      }
    }
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const localTop = surfY + Math.sin(u * 4.0 + p) * 0.9;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < localTop - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.2) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.48 || y > botCurve - 4.4) c = 6;
          else if (u < -0.32) c = 8;
          const sauceTop = 54.0 + Math.sin(u * 5.0 + p) * 2.0 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.2;
          if (y > sauceTop) c = u > 0.45 ? 10 : (u < -0.25 ? 12 : 11);
          dot(c, x, y, 3);
        }
      }
    }
    // Red strawberry pulp bits swaying near bottom
    for (let i = 0; i < bits.length; i++) {
      const [bx, by] = bits[i];
      const dx = Math.sin(p + i * 1.1) * 1.1;
      const dy = Math.cos(p + i * 0.9) * 0.7;
      dot(10, cx + bx + dx, by + dy, 3.8);
      dot(11, cx + bx + dx + 1, by + dy, 3.8);
      dot(12, cx + bx + dx, by + dy - 1, 3.8);
    }
    // Softly undulating pink milk meniscus
    const srx = rAt(surfY) - 1.9, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry - 2); y <= Math.ceil(surfY + sry + 2); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx;
        const v = (y - (surfY + Math.sin(u * 4.0 + p) * 0.8)) / sry;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.80 ? 6 : (u < -0.15 ? 9 : 8), x, y, 4.4);
      }
    }
    // Red-and-white diagonally striped straw rising upper-right
    for (let y = 9; y <= surfY; y++) {
      const q = (surfY - y) / (surfY - 9);
      const sx = cx + 6.0 + q * 11.2;
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3) { dot(1, sx + dx, y, 6.0); continue; }
        const stripe = ((Math.floor(y + dx * 0.9) % 6) + 6) % 6 < 3;
        dot(stripe ? 13 : (dx === 2 ? 15 : 14), sx + dx, y, 6.0);
      }
    }
    const tipX = cx + 17.2;
    oval(13, tipX, 9, 3.1, 1.7, 6.2);
    oval(10, tipX, 9, 1.7, 0.9, 6.3);
    dot(14, tipX - 2, 9, 6.4);

    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 39; y <= 62; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.70);
      if (y < 55) { dot(5, lx, y, 6.7); dot(4, lx + 1, y, 6.7); }
      else dot(4, lx, y, 6.7);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return strawberry_milk_iso;
},
function(){
const banana_milk_iso = (() => {
  // バナナミルク　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#28201a", // 1 outline
    "#66809e", // 2 glass deep shade
    "#9ebad6", // 3 glass mid
    "#d4e8f6", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#c2a44e", // 6 banana shadow
    "#e2c86c", // 7 banana warm mid
    "#f6e292", // 8 banana creamy light
    "#fff6c6", // 9 frothy top microfoam
    "#fffef0"  // 10 bright foam glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  const cx = 40, topY = 23, botY = 63, aspect = 0.44;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 23.2 - v * 4.4 + Math.sin(v * Math.PI) * 1.6;
  }

  const bubbles = [
    [-10, -1, 2.2], [-4, 2.4, 1.6], [1, -2.5, 2.2], [7, 1.2, 2.0], [12, -1, 1.5],
    [-8, 2.8, 1.3], [3.5, 2.6, 1.5], [-1, 0.2, 2.0], [9, 2.4, 1.3], [-12, 1.2, 1.3]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 31, topRx = rAt(topY), botRx = rAt(botY);

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) {
      const r = rAt(y);
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 1; y++) {
      const r = rAt(y) - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.74) dot(2, x, y, 2);
        else if (u < -0.2) dot(5, x, y, 2);
      }
    }
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.2) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.50 || y > botCurve - 4.2) c = 6;
          else if (u < -0.32) c = 8;
          if (y < surfY + 5.0) c = u > 0.45 ? 8 : 9;
          if (((x * 19 + y * 23) % 59) === 0 && y > surfY + 5 && u > -0.7 && u < 0.7) c = 6;
          dot(c, x, y, 3);
        }
      }
    }
    // Frothy top ellipse with gently moving microfoam bubbles
    const srx = rAt(surfY) - 1.9, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry - 2); y <= Math.ceil(surfY + sry + 2); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - surfY) / sry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = 9;
        if (rr > 0.82) c = 7;
        else if (u > 0.35 && v > 0.1) c = 8;
        else if (u < -0.15) c = 10;
        dot(c, x, y, 4.2);
      }
    }
    for (let i = 0; i < bubbles.length; i++) {
      const [bx, by, br] = bubbles[i];
      const ox = Math.sin(p + i * 0.9) * 1.2;
      const oy = Math.cos(p + i * 1.1) * 0.7;
      const ri = Math.ceil(br);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= br * br) dot(dy > 0 || dx > 0 ? 7 : 10, cx + bx + ox + dx, surfY + by + oy + dy, 4.8);
        }
      }
    }
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    const sweepY = 36 + (0.5 + 0.5 * Math.sin(p)) * 20;
    for (let y = 34; y <= 60; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.68);
      const hot = Math.abs(y - sweepY) < 7;
      dot(hot ? 5 : 4, lx, y, 6.6);
      if (hot) dot(5, lx + 1, y, 6.6);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return banana_milk_iso;
},
function(){
const drinkable_yogurt_iso = (() => {
  // 飲むヨーグルト　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#1c2234", // 1 outline
    "#8a98b4", // 2 bottle deep blue-gray shadow
    "#bac6de", // 3 bottle shade
    "#e2e8f4", // 4 bottle mid
    "#fcfdff", // 5 bottle bright highlight
    "#2c7ec0", // 6 blue band shadow
    "#4ca8e4", // 7 blue band vivid sky mid
    "#8ad4fa", // 8 blue band light
    "#d6f4ff", // 9 band glossy sheen
    "#c2c6d4", // 10 yogurt rim shade
    "#f4f2ec", // 11 yogurt creamy mid
    "#fffef8"  // 12 yogurt bright peak
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  function bottleR(y) {
    if (y < 18) return 11.8;
    if (y < 28) {
      const t = (y - 18) / 10;
      return 11.8 + Math.sin(t * Math.PI * 0.5) * 7.8;
    }
    if (y < 42) {
      const t = (y - 28) / 14;
      return 19.6 - Math.sin(t * Math.PI) * 2.5;
    }
    const t = Math.max(0, Math.min(1, (y - 42) / 22));
    return 19.6 + Math.sin(t * Math.PI) * 1.4;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    data.fill(0);

    const cx = 40, aspect = 0.43, botY = 63;

    // 1. Small contoured white bottle with sky-blue curved band (no text!)
    for (let y = 17; y <= botY + 9; y++) {
      const r = bottleR(y);
      for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
        const u = (x - cx) / r;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect);
        if (y > bArc) continue;
        const curveOff = Math.sqrt(Math.max(0, 1 - u * u)) * 4.5;
        const yy = y - curveOff;
        const inBand = (yy >= 34 && yy <= 50);
        const inStripe = (yy >= 53 && yy <= 55);
        let c = 4;
        if (inBand || inStripe) {
          c = 7;
          if (u > 0.45) c = 6;
          else if (u < -0.35) c = 8;
          if (u > -0.68 && u < -0.44 && inBand) c = 9;
          const waveY = 42 + Math.sin(u * 4.2) * 2.2;
          if (inBand && Math.abs(yy - waveY) < 1.3 && Math.abs(u) < 0.78) c = 9;
        } else {
          if (u > 0.56 || y > bArc - 2.6) c = 2;
          else if (u > 0.18) c = 3;
          else if (u < -0.36) c = 5;
          if (u > -0.68 && u < -0.46 && y > 22 && y < 60) c = 5;
        }
        dot(c, x, y);
      }
    }
    // 2. Rolled open drinking lip at top
    const rimR = 12.2, rimRy = 5.0;
    for (let y = 14; y <= 21; y++) {
      for (let x = Math.round(cx - rimR); x <= Math.round(cx + rimR); x++) {
        const u = (x - cx) / rimR;
        const bArc = 16.5 + Math.sqrt(Math.max(0, 1 - u * u)) * rimRy * 0.85;
        if (y > bArc) continue;
        dot(y > bArc - 1.2 ? 2 : (u < -0.2 ? 5 : (u > 0.5 ? 2 : 4)), x, y);
      }
    }
    // Open oval mouth revealing thick creamy white yogurt inside
    for (let y = Math.floor(13.5 - rimRy); y <= Math.ceil(13.5 + rimRy); y++) {
      for (let x = Math.round(cx - rimR); x <= Math.round(cx + rimR); x++) {
        const u = (x - cx) / rimR, v = (y - 13.5) / rimRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        if (rr > 0.74) dot(v < 0 ? 5 : 2, x, y);
        else dot(rr < 0.30 && u < 0.1 ? 12 : (v > 0.25 ? 10 : 11), x, y);
      }
    }
    // 3. Thick outlined creamy yogurt bead swelling over front lip & retracting
    const swell = 0.5 - 0.5 * Math.cos(p + 1.2);
    const len = 3.2 + swell * 8.6;
    const dx = cx - 2.0;
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const py = 17 + u * len;
      const r = u > 0.60 ? 2.6 * Math.sin(((1 - u) / 0.40) * Math.PI * 0.5 + 0.35) : 1.6;
      const ri = Math.ceil(r);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dxx = -ri; dxx <= ri; dxx++) {
          if (Math.hypot(dxx, dy) <= r + 0.2) {
            let c = 11;
            if (dxx >= ri - 0.3 || dy > 0.8) c = 9;
            else if (dxx < 0 && u > 0.50) c = 12;
            dot(c, dx + dxx, py + dy);
          }
        }
      }
      dot(2, dx + ri + 0.8, py);
    }
    dot(9, dx - 2, 17 + len * 0.7);
    dot(2, dx + 0.6, 17 + len + 1.5);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return drinkable_yogurt_iso;
},
function(){
const craft_beer_glass_iso = (() => {
  // クラフトビール　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#221412", // 1 outline
    "#66809e", // 2 glass deep shade
    "#9ebad6", // 3 glass mid
    "#d4e8f6", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#7a300c", // 6 beer deep amber shadow
    "#b05212", // 7 beer rich amber mid
    "#e0801e", // 8 beer glowing honey-amber
    "#fcbc42", // 9 beer sunlit edge
    "#bab2a6", // 10 foam deep shadow
    "#e0dace", // 11 foam shade
    "#f6f2e8", // 12 foam light
    "#fffdf6"  // 13 foam bright crest
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  function tulipR(y) {
    if (y < 29) return 17.4;
    if (y < 43) {
      const t = (y - 29) / 14;
      return 17.4 - Math.sin(t * Math.PI * 0.65) * 1.8 + t * 2.8;
    }
    const t = Math.min(1, (y - 43) / 18);
    return 18.4 + Math.sin(t * Math.PI * 0.65) * 2.8 - Math.pow(t, 2.2) * 11.4;
  }

  const bubbles = [
    [-6, 0], [2, 8], [-1, 16], [5, 24], [-4, 32], [3, 40], [-8, 11], [7, 28], [0, 5]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2) * 1.1;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 41, rimY = 29, foamBot = 36, bowlBot = 60, aspect = 0.44;

    // 1. Isometric flared foot & stem
    for (let y = 72; y >= 65; y--) {
      const f = (72 - y) / 7;
      const r = 16.5 - f * 4.5;
      oval(y >= 71 ? 2 : (y >= 68 ? 3 : 4), cx, y - 3.5, r, r * aspect, 1);
    }
    for (let y = 65; y >= 58; y--) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const u = (x - cx) / 5;
        dot(u < -0.2 ? 5 : (u > 0.35 ? 2 : 3), x, y, 2);
      }
    }
    // 2. Waisted tulip bowl filled with glowing honey-amber craft beer
    for (let y = rimY; y <= bowlBot; y++) {
      const hw = tulipR(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = bowlBot + Math.sqrt(Math.max(0, 1 - u * u)) * (hw * aspect * 0.55);
        if (y > bArc) continue;
        if (Math.abs(u) > 0.88) { dot(u < 0 ? 4 : 2, x, y, 3); continue; }
        if (y > bArc - 2.8) { dot(y > bArc - 1.1 ? 2 : (u < -0.2 ? 5 : 3), x, y, 3); continue; }
        const wave = Math.sin(u * 4.5 + p) * 0.8;
        if (y < foamBot + wave) {
          let c = 12;
          if (u > 0.45 || y > foamBot - 1.6) c = 10;
          else if (u > 0.12) c = 11;
          else if (u < -0.28) c = 13;
          dot(c, x, y, 3);
          continue;
        }
        let c = 7;
        if (u > 0.48 || y > bArc - 5.2) c = 6;
        else if (u < -0.32) c = 8;
        if (u > -0.62 && u < -0.28 && y > foamBot + 4 && y < bArc - 7) c = 9;
        dot(c, x, y, 3);
      }
    }
    // 3. Rising tiny white carbonation bubbles
    for (let k = 0; k < bubbles.length; k++) {
      const [bx0, off] = bubbles[k];
      const u = ((t + off) % N) / N;
      const by = (bowlBot - 3) - u * (bowlBot - 3 - foamBot);
      const bx = cx + bx0 + Math.sin(u * Math.PI * 3 + off) * 0.9;
      dot(5, bx, by, 3.6);
    }
    // 4. Tall plump creamy white foam crown billowing above rim
    const puffs = [
      [-10.5, -2.5, 7.6, 6.2], [9.5, -1.5, 7.4, 5.8], [-3.5, -8.5, 8.6, 7.4],
      [4.5, -7.0, 7.8, 6.6], [0, -12.5, 6.2, 5.2], [0, 0, 16.4, 5.8]
    ];
    for (const [dx, dy, rx, ry] of puffs) {
      const px = cx + dx, py = rimY + dy + bounce * (dy < -4 ? 1.0 : 0.3);
      for (let y = Math.round(py - ry); y <= Math.round(py + ry); y++) {
        for (let x = Math.round(px - rx); x <= Math.round(px + rx); x++) {
          const nx = (x - px) / rx, ny = (y - py) / ry;
          if (nx * nx + ny * ny > 1.0) continue;
          let c = 12;
          if (ny > 0.45 || nx > 0.52) c = 10;
          else if (nx > 0.16 || ny > 0.2) c = 11;
          else if (nx < -0.22 && ny < 0.05) c = 13;
          dot(c, x, y, 4.8 + (dy < -4 ? 0.2 : 0));
        }
      }
    }
    dot(13, cx - 6, rimY - 4, 5.2);
    dot(11, cx + 4, rimY - 5, 5.2);
    dot(13, cx - 1, rimY - 10, 5.2);
    dot(10, cx + 8, rimY + 1, 5.2);
    // 5. Crisp curved specular glass highlight
    for (let y = foamBot + 2; y <= bowlBot - 3; y++) {
      const hw = tulipR(y), lx = Math.round(cx - hw * 0.68);
      dot(5, lx, y, 5.5);
      if (y % 4 !== 0 && y < bowlBot - 8) dot(4, lx + 1, y, 5.5);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return craft_beer_glass_iso;
},
function(){
const dark_stout_beer_iso = (() => {
  // 黒ビール　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#161016", // 1 outline
    "#66809e", // 2 glass deep shade
    "#9ebad6", // 3 glass mid
    "#d4e8f6", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#160e10", // 6 stout jet black
    "#261614", // 7 stout deep espresso
    "#3e2218", // 8 stout warm ruby-brown glow
    "#98785c", // 9 foam deep tan shadow
    "#c2a27e", // 10 foam warm tan shade
    "#e2c8a4", // 11 foam creamy mid
    "#f8e8ca"  // 12 foam bright top highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  const cx = 41, topY = 19, botY = 66, aspect = 0.43;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    const bulge = v < 0.35 ? Math.sin((v / 0.35) * Math.PI * 0.5) * 2.0 : 2.0 * (1 - (v - 0.35) / 0.65);
    return 20.6 - v * 5.8 + bulge;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const topRx = rAt(topY), botRx = rAt(botY);
    const foamSplit = 36.0 + (0.5 - 0.5 * Math.cos(p)) * 2.4;

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) { dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3); continue; }
        if (y > botCurve - 1.3) { dot(y > botCurve ? 2 : 3, x, y, 3); continue; }
        const wave = Math.sin(u * 4.5 + p) * 0.8 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.0;
        const bSplit = foamSplit + wave;
        if (y < bSplit) {
          let c = 11;
          if (u > 0.45) c = 9;
          else if (u > 0.14) c = 10;
          else if (u < -0.35) c = 12;
          if (y > bSplit - 2.4) c = ((x & 1) ^ (y & 1)) ? 9 : 10;
          dot(c, x, y, 3);
        } else {
          let c = 6;
          if (y < bSplit + 2.5 && ((x + y + (t >> 2)) % 3 === 0)) c = 9;
          else if (u < -0.45 && y < botCurve - 5) c = 8;
          else if (u < -0.10) c = 7;
          dot(c, x, y, 3);
        }
      }
    }
    // Smooth creamy tan foam top oval
    const srx = topRx - 1.2, sry = topRx * aspect - 0.6;
    for (let y = Math.floor(topY - sry); y <= Math.ceil(topY + sry); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - topY) / sry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = 11;
        if (rr > 0.80) c = v < 0 ? 10 : 12;
        else if (u > 0.35) c = 10;
        else if (u < -0.18 && v < 0.25) c = 12;
        dot(c, x, y, 4.2);
      }
    }
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    // Sweeping vertical white highlight down dark glass side
    const glintY = 38 + (t / N) * 24;
    for (let y = 26; y <= 63; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.66);
      const hot = Math.abs(y - glintY) < 7;
      dot(hot ? 5 : 4, lx, y, 6.7);
      if (hot) dot(5, lx + 1, y, 6.7);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dark_stout_beer_iso;
},
function(){
const white_wine_glass_iso = (() => {
  // 白ワイン　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#20202a", // 1 outline
    "#6882a2", // 2 glass deep shade
    "#a0bcda", // 3 glass mid
    "#d6e8f8", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#b09836", // 6 wine deep gold shadow
    "#dac656", // 7 wine warm gold mid
    "#f4e886", // 8 wine pale bright gold
    "#fffacc"  // 9 wine sparkling sheen
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  function bowlR(y) {
    if (y < 15 || y > 49) return 0;
    const v = (y - 15) / 34;
    if (v < 0.45) return 14.5 + Math.sin((v / 0.45) * Math.PI * 0.5) * 4.5;
    const u = (v - 0.45) / 0.55;
    return 19.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 41, topY = 15, bowlBot = 49, liqBase = 32, aspect = 0.44;
    const tilt = Math.sin(p) * 3.0;
    const glintX = Math.sin(p) * 0.78;

    // 1. Broad circular quarter-view foot & slender stem
    for (let y = 73; y >= 67; y--) {
      const f = (73 - y) / 6;
      const r = 17.5 - f * 4.5;
      oval(y >= 72 ? 2 : (y >= 70 ? 3 : 4), cx, y - 4.0, r, r * aspect, 1);
    }
    for (let y = bowlBot - 1; y <= 65; y++) {
      dot(5, cx - 2, y, 2); dot(4, cx - 1, y, 2); dot(3, cx, y, 2); dot(2, cx + 1, y, 2);
    }
    // 2. Back interior rim
    const topR = bowlR(topY);
    for (let y = topY; y <= liqBase + 2; y++) {
      const r = bowlR(y);
      if (r < 2) continue;
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    // 3. Wine bowl with tilting pale golden white wine
    for (let y = topY; y <= bowlBot; y++) {
      const hw = bowlR(y);
      if (hw < 1.5) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.87) { dot(u < 0 ? 4 : 2, x, y, 3); continue; }
        const ly = liqBase + u * tilt;
        if (y < ly) { dot(u < -0.4 ? 4 : (u > 0.55 ? 2 : 3), x, y, 3); continue; }
        let c = 7;
        if (u > 0.48 || y > bowlBot - 4.5) c = 6;
        else if (u < -0.32) c = 8;
        if (u > -0.62 && u < -0.28 && y > ly + 3 && y < bowlBot - 6) c = 9;
        dot(c, x, y, 3);
      }
    }
    // 4. Gently swirling meniscus ellipse
    const lrx = bowlR(liqBase) - 2.0, lry = lrx * aspect * 0.88;
    for (let y = Math.floor(liqBase - lry - 4); y <= Math.ceil(liqBase + lry + 4); y++) {
      for (let x = Math.ceil(cx - lrx); x <= Math.floor(cx + lrx); x++) {
        const u = (x - cx) / lrx;
        const v = (y - (liqBase + u * tilt)) / lry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = 8;
        if (rr > 0.78) c = v < 0 ? 6 : 9;
        else if (u < -0.15) c = 9;
        dot(c, x, y, 4.4);
      }
    }
    // 5. Crisp oval rim with travelling sparkle glint
    const rimRy = topR * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const nx = Math.cos(a);
      const x = cx + nx * (topR + 0.6);
      const y = topY + Math.sin(a) * (rimRy + 0.3);
      const front = Math.sin(a) >= 0;
      const hot = Math.abs(nx - glintX) < 0.22;
      dot(hot ? 5 : (nx < 0.25 ? 4 : 3), x, y, front ? 6.0 : 2.6);
      if (front) dot(2, x, y + 1, 6.0);
    }
    // 6. Curved specular glass streak on bowl
    for (let y = topY + 6; y <= bowlBot - 5; y++) {
      const hw = bowlR(y);
      if (hw < 4) continue;
      const lx = Math.round(cx - hw * 0.68);
      dot(5, lx, y, 6.2);
      if (y % 4 !== 0 && y < bowlBot - 10) dot(4, lx + 1, y, 6.2);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return white_wine_glass_iso;
}
]);
