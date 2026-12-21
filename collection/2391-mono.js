window.pixelBatch("2391-mono",[
function(){
const dotpattern_mono = (() => {
  // ドットパターンパネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square deep-navy panel (x=16..139, y=16..139 -> 124x124px = 79.5% occ)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const base = new Uint32Array(S * S);
  for (let y = y0; y <= y1; y++) {
    const vg = (y - y0) / (y1 - y0);
    const density = 13.0 + Math.floor(vg * 4) * 0.7;
    for (let x = x0; x <= x1; x++) {
      base[y * S + x] = bayer[y & 3][x & 3] < density ? BLACK : WHITE;
    }
  }

  const count = 6, pitch = 19.0, startX = 30.0, startY = 30.0;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        const cx = startX + c * pitch;
        const cy = startY + r * pitch;
        const wave = 0.5 + 0.5 * Math.cos(ph - (r + c) * 0.62);
        const w = Math.pow(wave, 1.5);
        const rad = 3.2 + w * 4.0;
        const rr = Math.ceil(rad);
        const ix = Math.round(cx), iy = Math.round(cy);

        for (let dy = -rr; dy <= rr; dy++) {
          for (let dx = -rr; dx <= rr; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > rad) continue;
            const px = ix + dx, py = iy + dy;
            if (px < x0 || px > x1 || py < y0 || py > y1) continue;
            const idx = py * S + px;
            if (w > 0.42 || (dx <= -0.5 && dy <= -0.5)) {
              data[idx] = WHITE;
            } else {
              // Smaller far dots delicately stippled
              data[idx] = bayer[py & 3][px & 3] < (8.5 - w * 12) ? BLACK : WHITE;
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dotpattern_mono;
},
function(){
const gridspace_mono = (() => {
  // グリッド空間パネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square perspective grid panel (x=16..139, y=16..139 -> 124x124px = 79.5% occ)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const hzY = 62;
  const vpX = 77.5;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const scroll = (t / N) * 2;
    const pulse = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    data.fill(0);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const bv = bayer[y & 3][x & 3];
        const idx = y * S + x;

        if (y < hzY) {
          const v = (y - y0) / (hzY - y0);
          let density = 15.5 - v * 3.0;
          // Pulsing horizon light bloom near vanishing point
          const distVp = Math.hypot((x - vpX) * 0.65, (y - hzY) * 1.4);
          if (distVp < 38) {
            density -= (1 - distVp / 38) * (7.0 + pulse * 5.0);
          }
          let isWhite = bv >= density;
          // Crisp tiny stars high in deep sky
          if (((x * 37 + y * 59) % 211 === 0) && y < hzY - 14) isWhite = true;
          data[idx] = isWhite ? WHITE : BLACK;
        } else if (y === hzY || y === hzY + 1) {
          data[idx] = WHITE;
        } else {
          const dy = y - hzY;
          const depth = 77 / dy;
          const vFloor = dy / 77;

          const hzPhase = ((depth * 1.25 - scroll) % 1 + 1) % 1;
          const hzDist = Math.min(hzPhase, 1 - hzPhase);
          const hzThick = 0.085 + vFloor * 0.065;

          const worldX = (x - vpX) * (depth * 0.14);
          const vxPhase = ((worldX % 1) + 1) % 1;
          const vxDist = Math.min(vxPhase, 1 - vxPhase);
          const vxThick = 0.065 + (1 - vFloor) * 0.04;

          if (hzDist < hzThick || vxDist < vxThick) {
            data[idx] = WHITE;
          } else if (dy <= 5 && bv < (dy * 2.5 - pulse * 2.0)) {
            data[idx] = WHITE;
          } else {
            data[idx] = BLACK;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gridspace_mono;
},
function(){
const cybercircuit_mono = (() => {
  // サイバー回路パネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square cyber circuit panel (x=16..139, y=16..139 -> 124x124px = 79.5% occ)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;

  function expandPath(pts) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      let [x, y] = pts[i];
      const [tx, ty] = pts[i + 1];
      const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
      while (x !== tx || y !== ty) {
        out.push([x, y]);
        if (x !== tx) x += dx;
        else if (y !== ty) y += dy;
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  const paths = [
    expandPath([[16, 39], [55, 39], [55, 62], [89, 62], [89, 39], [117, 39]]),
    expandPath([[16, 83], [44, 83], [44, 101], [78, 101], [78, 78], [110, 78]]),
    expandPath([[44, 139], [44, 122], [101, 122], [101, 110], [119, 110]])
  ];
  const terms = [[117, 39], [110, 78], [119, 110]];
  const deco = [
    expandPath([[16, 57], [32, 57], [32, 27], [73, 27], [73, 16]]),
    expandPath([[139, 60], [122, 60], [122, 92], [139, 92]]),
    expandPath([[16, 115], [30, 115], [30, 129], [16, 129]])
  ];

  // Precompute static panel into base (0 empty, 1 white, 2 black)
  const base = new Uint8Array(S * S);
  function plotBase(x, y, v) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) base[y * S + x] = v;
  }
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      base[y * S + x] = ((x % 20 === 0 && y % 4 === 0) || (y % 20 === 0 && x % 4 === 0)) ? 1 : 2;
    }
  }
  // Decorative dimmer stippled traces
  for (const dp of deco) {
    for (const [x, y] of dp) {
      if ((x + y) & 1) { plotBase(x, y, 1); plotBase(x + 1, y, 1); plotBase(x, y + 1, 1); }
    }
  }
  // Three main engraved orthogonal traces (4px wide)
  for (const path of paths) {
    for (const [x, y] of path) {
      for (let dy = -1; dy <= 2; dy++) {
        for (let dx = -1; dx <= 2; dx++) {
          const tx = x + dx, ty = y + dy;
          if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) {
            base[ty * S + tx] = bayer[ty & 3][tx & 3] < 9.5 ? 2 : 1;
          }
        }
      }
    }
  }

  const buf = new Uint8Array(S * S);
  function plot(x, y, v) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) buf[y * S + x] = v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(base);

    const segLen = 16;
    const activeIdx = Math.floor(t / segLen) % 3;
    const localU = (t % segLen) / segLen;

    for (let p = 0; p < 3; p++) {
      const path = paths[p];
      const len = path.length;
      let padLit = 0;

      if (p === activeIdx) {
        const head = Math.floor(localU * (len + 20));
        for (let k = 28; k >= 0; k--) {
          const i = head - k;
          if (i < 0 || i >= len) continue;
          const [px, py] = path[i];
          const rad = k <= 7 ? 2 : 1;
          for (let dy = -rad; dy <= rad; dy++) {
            for (let dx = -rad; dx <= rad; dx++) {
              plot(px + dx, py + dy, (k <= 16 || ((px + py) & 1) === 0) ? 1 : 2);
            }
          }
        }
        if (head >= len - 5) padLit = 1;
      } else if (p === (activeIdx + 2) % 3 && localU < 0.35) {
        padLit = 1 - localU / 0.35;
      }

      // Circular via terminal pad at end of trace
      const [tx, ty] = terms[p];
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 8.0) {
            let v = 2;
            if (padLit > 0.35) {
              v = d <= 6.2 ? 1 : 2;
              if (d <= 2.4 && padLit < 0.8) v = 2;
            } else {
              v = (d >= 5.0 && d <= 7.4) ? 1 : (d <= 2.6 ? 2 : (bayer[(ty + dy) & 3][(tx + dx) & 3] < 8 ? 2 : 1));
            }
            plot(tx + dx, ty + dy, v);
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cybercircuit_mono;
},
function(){
const starrypanel_mono = (() => {
  // 星空パネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless midnight starry sky panel (x=16..139, y=16..139 -> 124x124px = 79.5% occ)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const base = new Uint32Array(S * S);
  for (let y = y0; y <= y1; y++) {
    const f = (y - y0) / (y1 - y0);
    const density = 15.8 - f * 2.8;
    for (let x = x0; x <= x1; x++) {
      base[y * S + x] = bayer[y & 3][x & 3] < density ? BLACK : WHITE;
    }
  }

  const STARS = [
    { x: 37, y: 34, big: 2, p: 0.0 },
    { x: 96, y: 30, big: 1, p: 0.25 },
    { x: 64, y: 55, big: 1, p: 0.55 },
    { x: 119, y: 64, big: 2, p: 0.15 },
    { x: 32, y: 87, big: 1, p: 0.72 },
    { x: 83, y: 92, big: 2, p: 0.42 },
    { x: 110, y: 113, big: 1, p: 0.85 },
    { x: 51, y: 119, big: 1, p: 0.12 },
    { x: 25, y: 60, big: 0, p: 0.3 },
    { x: 53, y: 27, big: 0, p: 0.6 },
    { x: 76, y: 37, big: 0, p: 0.1 },
    { x: 108, y: 48, big: 0, p: 0.48 },
    { x: 129, y: 39, big: 0, p: 0.8 },
    { x: 46, y: 71, big: 0, p: 0.9 },
    { x: 94, y: 71, big: 0, p: 0.22 },
    { x: 129, y: 92, big: 0, p: 0.5 },
    { x: 27, y: 115, big: 0, p: 0.35 },
    { x: 71, y: 129, big: 0, p: 0.65 },
    { x: 124, y: 126, big: 0, p: 0.05 }
  ];

  function putPx(x, y, col) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.set(base);

    for (const st of STARS) {
      const tw = 0.5 + 0.5 * Math.cos((u + st.p) * Math.PI * 2);
      const bright = tw > 0.52;
      const peak = tw > 0.84;

      if (st.big === 0) {
        putPx(st.x, st.y, WHITE);
        if (bright) { putPx(st.x + 1, st.y, WHITE); putPx(st.x, st.y + 1, WHITE); }
      } else if (st.big === 1) {
        const r = bright ? 4 : 2;
        for (let i = -r; i <= r; i++) {
          putPx(st.x + i, st.y, WHITE);
          putPx(st.x, st.y + i, WHITE);
        }
        if (peak) {
          putPx(st.x - 1, st.y - 1, WHITE); putPx(st.x + 1, st.y - 1, WHITE);
          putPx(st.x - 1, st.y + 1, WHITE); putPx(st.x + 1, st.y + 1, WHITE);
        }
      } else {
        const r = peak ? 7 : (bright ? 5 : 3);
        for (let i = -r; i <= r; i++) {
          putPx(st.x + i, st.y, WHITE);
          putPx(st.x, st.y + i, WHITE);
        }
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= 2) putPx(st.x + dx, st.y + dy, WHITE);
          }
        }
      }
    }

    // Crisp white shooting star streaking top-right -> bottom-left
    const su = (u + 0.16) % 1;
    if (su < 0.42) {
      const p = su / 0.42;
      const hx = Math.round(131 - p * 101);
      const hy = Math.round(28 + p * 87);
      for (let k = 28; k >= 0; k--) {
        const tx = Math.round(hx + k * 0.92);
        const ty = Math.round(hy - k * 0.80);
        if (k <= 5) {
          putPx(tx, ty, WHITE);
          putPx(tx + 1, ty, WHITE);
          putPx(tx, ty + 1, WHITE);
        } else if (k <= 16 || ((k & 1) === 0)) {
          putPx(tx, ty, WHITE);
        }
      }
      // Small bright flare at comet head
      putPx(hx - 1, hy, WHITE); putPx(hx + 2, hy, WHITE);
      putPx(hx, hy - 1, WHITE); putPx(hx, hy + 2, WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starrypanel_mono;
},
function(){
const hexmesh_mono = (() => {
  // 六角格子パネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square dark honeycomb panel (x=16..139, y=16..139 -> 124x124px = 79.5% occ)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const R = 17.0;
  const wHex = Math.sqrt(3) * R;
  const hHex = 1.5 * R;

  // Precompute hex wall flag, center distance & Bayer value for every pixel inside panel (super fast!)
  const count = (x1 - x0 + 1) * (y1 - y0 + 1);
  const idxMap = new Int32Array(count);
  const isWall = new Uint8Array(count);
  const centerDist = new Float32Array(count);
  const bayerVal = new Uint8Array(count);

  let ptr = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const cx = x - 77.5, cy = y - 77.5;
      let bestD = Infinity, bestCx = 0, bestCy = 0;
      const row0 = Math.round(cy / hHex);
      for (let r = row0 - 1; r <= row0 + 1; r++) {
        const hy = r * hHex;
        const off = (r & 1) ? wHex * 0.5 : 0;
        const col0 = Math.round((cx - off) / wHex);
        for (let c = col0 - 1; c <= col0 + 1; c++) {
          const hx = c * wHex + off;
          const d = Math.hypot(cx - hx, cy - hy);
          if (d < bestD) { bestD = d; bestCx = hx; bestCy = hy; }
        }
      }
      const lx = Math.abs(cx - bestCx), ly = Math.abs(cy - bestCy);
      const edgeDist = R * 0.866 - Math.max(lx, lx * 0.5 + ly * 0.866);
      idxMap[ptr] = y * S + x;
      isWall[ptr] = edgeDist < 2.2 ? 1 : 0;
      centerDist[ptr] = Math.hypot(bestCx, bestCy);
      bayerVal[ptr] = bayer[y & 3][x & 3];
      ptr++;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rippleR = (t / N) * 101;
    data.fill(0);

    for (let i = 0; i < count; i++) {
      const cd = centerDist[i];
      let dr = Math.abs(cd - rippleR);
      dr = Math.min(dr, Math.abs(cd - (rippleR - 101)), Math.abs(cd - (rippleR + 101)));
      const glow = dr < 22 ? Math.cos((dr / 22) * Math.PI * 0.5) : 0;
      const bv = bayerVal[i];

      if (isWall[i]) {
        data[idxMap[i]] = bv < (6.5 - glow * 6.5) ? BLACK : WHITE;
      } else {
        data[idxMap[i]] = bv < (14.5 - glow * 10.5) ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hexmesh_mono;
},
function(){
const datarain_mono = (() => {
  // データ光流パネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless obsidian square data rain panel (x=16..139, y=16..139 -> 124x124px = 79.5% occ)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const base = new Uint32Array(S * S);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      base[y * S + x] = (x % 14 === 0 && (y & 3) === 0) ? WHITE : BLACK;
    }
  }

  const COLS = [
    { x: 21,  speed: 2, offset: 3,  tail: 6 },
    { x: 34,  speed: 1, offset: 14, tail: 7 },
    { x: 47,  speed: 3, offset: 8,  tail: 5 },
    { x: 60,  speed: 2, offset: 22, tail: 6 },
    { x: 73,  speed: 1, offset: 5,  tail: 7 },
    { x: 86,  speed: 3, offset: 17, tail: 5 },
    { x: 99,  speed: 2, offset: 11, tail: 6 },
    { x: 112, speed: 1, offset: 20, tail: 6 },
    { x: 125, speed: 2, offset: 0,  tail: 5 }
  ];

  function putBlock(bx, by, density) {
    for (let dy = 0; dy < 7; dy++) {
      const y = by + dy;
      if (y < y0 || y > y1) continue;
      for (let dx = 0; dx < 7; dx++) {
        const x = bx + dx;
        if (x < x0 || x > x1) continue;
        data[y * S + x] = bayer[y & 3][x & 3] < density ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    const slots = 16;
    for (const col of COLS) {
      const headSlot = ((col.offset + (t * col.speed) / 3) % slots + slots) % slots;
      const headIdx = Math.floor(headSlot);

      for (let k = col.tail; k >= 0; k--) {
        const s = (headIdx - k + slots) % slots;
        const py = y0 + s * 9 - 9;
        const density = k === 0 ? 0 : Math.min(14, (k / col.tail) * 14.0);
        putBlock(col.x, py, density);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return datarain_mono;
},
function(){
const neonhorizon_mono = (() => {
  // ネオン地平線パネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless synthwave horizon panel (x=16..139, y=16..139 -> 124x124px = 79.5% occ)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const hzY = 80;
  const sunCx = 77.5, sunCy = 63.0, sunR = 31.5;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const scroll = (t / N) * 2;
    data.fill(0);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const bv = bayer[y & 3][x & 3];
        const idx = y * S + x;

        if (y < hzY) {
          // Dark retro night sky dithering gently lighter near horizon
          const v = (y - y0) / (hzY - y0);
          let density = 15.8 - Math.pow(v, 1.8) * 6.5;
          let isWhite = bv >= density;
          if (((x * 41 + y * 67) % 193 === 0) && y < hzY - 26) isWhite = true;

          // Iconic retro striped sun disc
          const d = Math.hypot(x - sunCx, y - sunCy);
          if (d <= sunR) {
            const sv = (y - (sunCy - sunR)) / (sunR * 2);
            const waveOffset = Math.sin(ph) * 1.6;
            const stripeMod = ((y + waveOffset) % 8.2 + 8.2) % 8.2;
            const cutWidth = sv > 0.44 ? (sv - 0.44) * 7.4 : 0;
            if (stripeMod >= cutWidth) {
              isWhite = bv >= (sv > 0.65 ? (sv - 0.65) * 12 : 0);
            } else {
              isWhite = false;
            }
          }
          data[idx] = isWhite ? WHITE : BLACK;
        } else if (y === hzY || y === hzY + 1) {
          data[idx] = WHITE;
        } else {
          // Perspective grid floor rushing toward viewer
          const dy = y - hzY;
          const depth = 59 / dy;
          const vf = dy / 59;

          const hPhase = ((depth * 1.15 - scroll) % 1 + 1) % 1;
          const hDist = Math.min(hPhase, 1 - hPhase);
          const vWorld = (x - sunCx) * (depth * 0.14);
          const vPhase = ((vWorld % 1) + 1) % 1;
          const vDist = Math.min(vPhase, 1 - vPhase);

          if (hDist < 0.095 + vf * 0.06 || vDist < 0.075) {
            data[idx] = WHITE;
          } else {
            data[idx] = BLACK;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neonhorizon_mono;
},
function(){
const radargrid_mono = (() => {
  // レーダー網パネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Circular deep-green radar scope (diameter 123px -> 78.8% occ)
  const cx = 77.5, cy = 77.5;
  const R = 61.0;

  const BLIPS = [
    { x: 101, y: 53, ang: Math.atan2(53 - cy, 101 - cx) },
    { x: 51, y: 97, ang: Math.atan2(97 - cy, 51 - cx) }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweepAng = -Math.PI * 0.4 + (t / N) * Math.PI * 2;
    data.fill(0);

    for (let y = 14; y <= 141; y++) {
      for (let x = 14; x <= 141; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 1.5) continue;
        const idx = y * S + x;

        if (d > R - 2.6) {
          data[idx] = d > R - 0.6 ? BLACK : WHITE;
          continue;
        }
        const bv = bayer[y & 3][x & 3];
        const a = Math.atan2(dy, dx);
        let delta = sweepAng - a;
        while (delta < 0) delta += Math.PI * 2;
        while (delta >= Math.PI * 2) delta -= Math.PI * 2;

        let isWhite = false;
        // Trailing Bayer phosphor sweep wedge
        if (delta < 1.25) {
          const fade = Math.pow(1 - delta / 1.25, 1.55);
          if (bv < fade * 10.5) isWhite = true;
        }
        // Concentric crisp radar rings & crosshairs
        if (Math.abs(d - 20.5) < 1.1 || Math.abs(d - 41.0) < 1.1 || Math.abs(dx) < 0.9 || Math.abs(dy) < 0.9) {
          isWhite = (delta < 1.2 || ((x + y) & 1) === 0);
        }
        // Crisp bright white leading sweep line
        if (delta < 0.055) isWhite = true;
        // Center anchor dot
        if (d < 4.5) isWhite = true;

        data[idx] = isWhite ? WHITE : BLACK;
      }
    }

    // Two target blips flaring brightly white after sweep beam passes & fading via Bayer ring
    for (const bp of BLIPS) {
      let delta = sweepAng - bp.ang;
      while (delta < 0) delta += Math.PI * 2;
      while (delta >= Math.PI * 2) delta -= Math.PI * 2;
      const life = Math.max(0, 1 - delta / (Math.PI * 1.45));
      if (life <= 0.06) continue;

      const maxR = 4.2 + life * 4.5;
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > maxR) continue;
          const px = bp.x + dx, py = bp.y + dy;
          if (Math.hypot(px - cx, py - cy) >= R - 3) continue;
          if (d <= 3.2 * (0.5 + life * 0.5) || bayer[py & 3][px & 3] < life * 12) {
            data[py * S + px] = WHITE;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return radargrid_mono;
},
function(){
const pixelclouds_mono = (() => {
  // 青空雲パネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Clear frameless square sky panel (x=16..139, y=16..139 -> 124x124px = 79.5% occ)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const WRAP = 168;

  // Airy horizontal Bayer sky bands (medium top fading gently to airy pale horizon)
  const base = new Uint32Array(S * S);
  for (let y = y0; y <= y1; y++) {
    const f = (y - y0) / (y1 - y0);
    const band = Math.floor(f * 4) / 3;
    const density = 7.4 - band * 4.4;
    for (let x = x0; x <= x1; x++) {
      base[y * S + x] = bayer[y & 3][x & 3] < density ? BLACK : WHITE;
    }
  }

  function drawSteppedCloud(baseX, baseY, mask) {
    const puffs = mask === 0
      ? [[0, 5, 32, 11], [7, 0, 18, 11]]
      : mask === 1
      ? [[0, 7, 46, 14], [9, 0, 28, 14], [23, 5, 16, 11]]
      : [[0, 11, 60, 16], [9, 2, 37, 16], [25, -2, 23, 14], [41, 7, 16, 11]];

    // Build cloud shape locally in panel clip bounds
    for (const [px, py, rw, rh] of puffs) {
      for (let dy = 0; dy < rh; dy++) {
        const y = baseY + py + dy;
        if (y < y0 || y > y1) continue;
        for (let dx = 0; dx < rw; dx++) {
          if ((dy === 0 || dy === rh - 1) && (dx <= 1 || dx >= rw - 2)) continue;
          const x = baseX + px + dx;
          if (x < x0 || x > x1) continue;
          // Crisp bright snowy white body with delicate engraved underside shadow
          let col = WHITE;
          if (dy === rh - 1) col = BLACK;
          else if (dy >= rh - 3 && bayer[y & 3][x & 3] < 3.8) col = BLACK;
          data[y * S + x] = col;
        }
      }
    }
    // Crisp top/side dark ink outline accents where cloud meets bright lower sky
    if (mask === 2) {
      for (const [px, py, rw] of puffs) {
        const y = baseY + py;
        if (y >= y0 && y <= y1) {
          for (let dx = 2; dx < rw - 2; dx++) {
            const x = baseX + px + dx;
            if (x >= x0 && x <= x1 && (dx & 1) === 0 && y > 105) {
              if (data[(y - 1) * S + x] !== WHITE) data[y * S + x] = BLACK;
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    const s1 = (t / N) * WRAP;
    const s2 = ((t * 2) / N) * WRAP;
    const s3 = ((t * 3) / N) * WRAP;

    const drawWrap = (startOff, y, kind) => {
      const raw = startOff % WRAP;
      for (const shift of [-WRAP, 0, WRAP]) {
        const x = Math.round(raw + shift);
        if (x + 76 >= x0 && x <= x1) {
          drawSteppedCloud(x, y, kind);
        }
      }
    };

    drawWrap(41 + s1, 34, 0);
    drawWrap(101 + s2, 66, 1);
    drawWrap(23 + s3, 96, 2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pixelclouds_mono;
},
function(){
const prismwave_mono = (() => {
  // 光波グラデパネル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square four-layer light-wave panel (x=16..139, y=16..139 -> 124x124px = 79.5% occ)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const LAYERS = [
    { density: 11.2, baseY: 41,  amp: 10.2, freq: 0.061, speed: 1, ph0: 0.4 },
    { density: 7.8,  baseY: 66,  amp: 11.4, freq: 0.052, speed: 2, ph0: 1.6 },
    { density: 4.5,  baseY: 92,  amp: 11.0, freq: 0.065, speed: 1, ph0: 2.9 },
    { density: 1.6,  baseY: 117, amp: 9.6,  freq: 0.057, speed: 2, ph0: 4.1 }
  ];
  const ys = LAYERS.map(() => new Float32Array(S));

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    for (let i = 0; i < LAYERS.length; i++) {
      const l = LAYERS[i];
      const arr = ys[i];
      for (let x = x0; x <= x1; x++) {
        arr[x] = l.baseY + Math.sin(x * l.freq - ph * l.speed + l.ph0) * l.amp
                         + Math.cos(x * 0.035 + ph) * 3.2;
      }
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const bv = bayer[y & 3][x & 3];
        const streak = 0.5 + 0.5 * Math.cos(x * 0.07 - ph * 2 + y * 0.02);
        let density = 14.0;
        let forceWhite = false;
        let forceBlack = false;

        for (let i = 0; i < LAYERS.length; i++) {
          const ly = ys[i][x];
          if (y >= ly) {
            const dist = y - ly;
            if (dist < 2.2) {
              forceBlack = true; // razor-sharp dark ink ridge line separating each band
              forceWhite = false;
            } else if (dist < 5.6) {
              forceWhite = true; // luminous pure white glowing wave crest ribbon
              forceBlack = false;
            } else {
              forceWhite = false;
              forceBlack = false;
              density = LAYERS[i].density + Math.min(2.2, (dist - 5.6) * 0.06) - (streak > 0.78 ? 2.6 : 0);
            }
          }
        }

        const idx = y * S + x;
        if (forceWhite) data[idx] = WHITE;
        else if (forceBlack) data[idx] = BLACK;
        else data[idx] = bv < density ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return prismwave_mono;
}
]);
