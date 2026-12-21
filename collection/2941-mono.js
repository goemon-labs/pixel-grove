window.pixelBatch("2941-mono",[
function(){
const microscopeslide_mono = (() => {
  // プレパラート　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const sheenPos = -30 + (t / N) * 220;
    const wobbleX = Math.round(Math.sin(ph) * 3.0);
    const wobbleY = Math.round(Math.cos(ph * 2) * 2.0);
    out.fill(0);

    // 3D beveled lower glass thickness rim
    poly([[17, 93], [139, 93], [139, 104], [17, 104]], (vx, vy, px, py) => tone(px, py, vy > 0.45 ? 10.6 : 6.2));
    // Main glass slide plate with frosted left label zone (no text!)
    poly([[17, 54], [139, 54], [139, 95], [17, 95]], (vx, vy, px, py) => {
      if (px < 37) return tone(px, py, (px + py) % 4 === 0 ? 4.2 : 1.0);
      if (px === 37 || px === 38) return 2;
      if (vy < 0.08 || vy > 0.92) return tone(px, py, 5.2);
      return tone(px, py, 1.8);
    });
    commit(2);

    // Stained biological cell specimen gently bobbing inside coverslip
    const sx = 82 + wobbleX, sy = 74 + wobbleY;
    ell(sx, sy, 17.8, 13.5, (nx, ny, nd, px, py) => {
      if (nd > 0.72) return tone(px, py, 3.2);
      if (nd > 0.45) return tone(px, py, 7.6);
      return tone(px, py, 10.2);
    });
    ell(sx - 4, sy - 2, 6.0, 5.0, 2);
    ell(sx - 5, sy - 3, 2.0, 1.8, 1);
    ell(sx + 6, sy + 2, 3.2, 2.8, 2);
    commit(2);

    // Square translucent glass coverslip frame centered over specimen
    const cx0 = 56, cy0 = 54, cw = 52, ch = 41;
    for (let j = cy0; j <= cy0 + ch; j++) {
      for (let i = cx0; i <= cx0 + cw; i++) {
        const edge = i === cx0 || i === cx0 + cw || j === cy0 || j === cy0 + ch;
        if (edge) {
          const isLit = i === cx0 || j === cy0;
          out[j * S + i] = isLit ? 1 : 2;
          if (!isLit && i + 1 < S && j + 1 < S) out[(j + 1) * S + (i + 1)] = 2;
        }
      }
    }

    // Sweeping diagonal reflection highlight band crossing slide & coverslip
    for (let j = 56; j <= 92; j++) {
      const ro = j * S;
      for (let i = 19; i <= 137; i++) {
        const diag = (i - sheenPos) + (j - 74) * 0.85;
        if (Math.abs(diag) < 4.5 && out[ro + i] === 2) {
          // Invert dark Bayer flecks inside the bright reflection glare only (keep specimen borders!)
          if (Math.hypot(i - sx, j - sy) > 17 || i < cx0 + 1 || i > cx0 + cw - 1) out[ro + i] = 1;
        } else if (Math.abs(diag - 10) < 1.8 && i < cx0 && out[ro + i] === 2) {
          out[ro + i] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return microscopeslide_mono;
},
function(){
const barmagnet_mono = (() => {
  // 棒磁石　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  // Pre-build 3D chunky bar magnet once (no text!)
  const cx = 78, cy = 78;
  // Top lit face (left N-pole bright dotted, right S-pole crisp diagonal hatch)
  poly([[30, cy - 24], [117, cy - 24], [130, cy - 11], [43, cy - 11]], (vx, vy, px, py) => {
    if (px < cx + 2) return tone(px, py, 2.2);
    return ((px + py) % 6 === 0) ? 2 : tone(px, py, 4.2);
  });
  // Front main face (left red-pole distinct diagonal hatch, right blue-pole horizontal hatch)
  poly([[43, cy - 11], [130, cy - 11], [130, cy + 15], [43, cy + 15]], (vx, vy, px, py) => {
    const left = px < cx + 9;
    if (vy < 0.14) return 1; // bright front bevel lip
    if (left) {
      if (vy > 0.72) return tone(px, py, 10.6);
      return ((px + py) % 5 === 0) ? 2 : tone(px, py, 4.6);
    } else {
      if (vy > 0.72) return tone(px, py, 13.0);
      return (py % 3 === 0) ? 2 : tone(px, py, 9.6);
    }
  });
  // Left beveled end face
  poly([[30, cy - 24], [43, cy - 11], [43, cy + 15], [30, cy + 2]], (vx, vy, px, py) => tone(px, py, 10.2));
  // Crisp vertical dividing seam between N and S halves
  for (let j = cy - 23; j <= cy + 14; j++) {
    const x = j < cy - 11 ? cx + 2 + (j - (cy - 24)) : cx + 9;
    setL(x, j, 2); setL(x + 1, j, 2);
  }
  commit(2);
  const magnetBase = out.slice();

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const flow = t / N;
    out.fill(0);

    // Flowing dotted magnetic field arcs sweeping LEFT (red) -> RIGHT (blue)
    const drawArc = (ry, dir, dots) => {
      for (let k = 0; k < dots; k++) {
        const u = ((k / dots) + flow) % 1;
        const ang = Math.PI * (1 - u);
        const px = Math.round(cx + Math.cos(ang) * 61);
        const py = Math.round(cy + dir * (13 + Math.sin(ang) * ry));
        const big = Math.abs(u - 0.5) < 0.16;
        if (big) {
          for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            const d = ox * ox + oy * oy;
            if (d <= 5) setL(px + ox, py + oy, d <= 1 ? 1 : 2);
          }
        } else {
          for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
            if (Math.abs(ox) + Math.abs(oy) <= 1) setL(px + ox, py + oy, 2);
          }
        }
      }
      commit(0);
    };
    drawArc(47, -1, 14);
    drawArc(26, -1, 10);
    drawArc(47, 1, 14);
    drawArc(26, 1, 10);

    for (let i = 0; i < S * S; i++) {
      const m = magnetBase[i];
      if (m) out[i] = m;
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return barmagnet_mono;
},
function(){
const newtoncradle_mono = (() => {
  // ニュートンのゆりかご　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = ((t + 10) % N) * Math.PI * 2 / N;
    const s = Math.sin(ph);
    const leftAng = s < 0 ? s * 0.44 : 0;
    const rightAng = s > 0 ? s * 0.44 : 0;
    const barY = 41, len = 54, ballR = 8.0;
    out.fill(0);

    // Base tray & gleaming silver tubular frame posts
    rbox(30, 117, 96, 11, 2, (vx, vy, px, py) => vy < 0.32 ? tone(px, py, 5.2) : tone(px, py, 12.8));
    cap(39, 45, 35, 117, 3.2, (u, dx, dy, px, py) => dx < -0.5 ? 1 : tone(px, py, 5.5));
    cap(117, 45, 121, 117, 3.2, (u, dx, dy, px, py) => dx < -0.5 ? tone(px, py, 2.0) : tone(px, py, 7.6));
    cap(39, 45, 117, 45, 3.8, (u, dx, dy, px, py) => dy < -0.5 ? 1 : tone(px, py, 7.0));
    commit(2);

    const restX = [48, 63, 78, 93, 108];
    const angles = [leftAng, 0, 0, 0, rightAng];

    // 5 crisp pairs of suspension strings
    for (let k = 0; k < 5; k++) {
      const ax = restX[k], ang = angles[k];
      const bx = ax + Math.sin(ang) * len;
      const by = barY + Math.cos(ang) * len;
      cap(ax - 4, barY, bx, by, 0.7, 2);
      cap(ax + 4, barY, bx, by, 0.7, 2);
    }
    commit(0);

    // 5 glossy chrome steel spheres with sharp specular glints
    for (let k = 0; k < 5; k++) {
      const ax = restX[k], ang = angles[k];
      const bx = ax + Math.sin(ang) * len;
      const by = barY + Math.cos(ang) * len;
      ell(bx, by, ballR, ballR, (nx, ny, nd, px, py) => {
        const lit = Math.hypot(nx + 0.34, ny + 0.36);
        if (lit < 0.34) return 1;
        if (lit < 0.65) return tone(px, py, 2.8);
        if (ny > 0.35 || nx > 0.38) return tone(px, py, 10.6);
        return tone(px, py, 6.2);
      });
    }
    commit(2);

    // Subtle crisp spark glint on impact!
    if (Math.abs(s) < 0.14) {
      const ix = s <= 0 ? 55 : 101;
      for (let d = -5; d <= 5; d++) setL(ix, barY + len + d, 1);
      setL(ix - 3, barY + len, 1); setL(ix + 3, barY + len, 1);
      commit(1);
    }

    // Front top chrome crossbar rail
    cap(39, 41, 117, 41, 3.0, (u, dx, dy, px, py) => dy < -0.5 ? 1 : tone(px, py, 4.8));
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return newtoncradle_mono;
},
function(){
const electroscope_mono = (() => {
  // 箔検電器　12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = ((t + 10) % N) * Math.PI * 2 / N;
    const cx = 76, cy = 93;
    const charge = Math.max(0, Math.sin(ph));
    const spread = 0.09 + charge * 0.56;
    out.fill(0);

    // Base ring under flask
    rbox(cx - 22, 126, 44, 11, 4, (vx, vy, px, py) => vy < 0.35 ? tone(px, py, 6.2) : tone(px, py, 13.0));
    commit(2);

    // Clear round glass jar body
    ell(cx, cy, 37, 35, (nx, ny, nd, px, py) => {
      if (nd > 0.86) return (nx + ny < 0) ? 1 : tone(px, py, 4.5);
      return 1;
    });
    // Neck glass & dark rubber insulating stopper
    rbox(cx - 13, 46, 28, 22, 2, (vx, vy, px, py) => vx < 0.25 ? 1 : (vx > 0.75 ? tone(px, py, 4.8) : 1));
    rbox(cx - 11, 44, 24, 15, 2, (vx, vy, px, py) => vy < 0.3 ? tone(px, py, 6.2) : tone(px, py, 13.0));
    commit(2);

    // Vertical conductor rod descending inside jar
    rbox(cx - 2, 30, 6, 58, 0, (vx, vy, px, py) => vx < 0.45 ? 1 : 2);
    commit(0);

    // Two crisp gold-foil leaves opening smoothly into inverted V
    const drawLeaf = (sign) => {
      const len = 26;
      const dx = Math.sin(spread) * len * sign;
      const dy = Math.cos(spread) * len;
      poly([
        [cx + sign * 2, 87],
        [cx + sign * 5, 89],
        [cx + dx + sign * 5, 87 + dy],
        [cx + dx - sign * 2, 87 + dy + 2]
      ], (vx, vy, px, py) => vy < 0.35 ? 1 : tone(px, py, 5.2));
      commit(2);
    };
    drawLeaf(-1);
    drawLeaf(1);

    // Curved glass reflection streak on left inner wall
    for (let k = 0; k <= 18; k++) {
      const a = 3.5 + k * 0.05;
      setL(Math.round(cx + Math.cos(a) * 28), Math.round(cy + Math.sin(a) * 26), 2);
    }
    commit(0);

    // Flat gleaming silver collector disc on top
    ell(cx, 28, 28, 7.8, (nx, ny, nd, px, py) => ny < -0.25 ? 1 : tone(px, py, ny > 0.4 ? 9.5 : 4.2));
    commit(2);

    // Crisp electric discharge spark when charged
    if (charge > 0.18) {
      const rad = charge > 0.65 ? 6 : 4;
      const sx = cx + 13, sy = 17;
      for (let d = -rad; d <= rad; d++) { setL(sx + d, sy, 1); setL(sx, sy + d, 1); }
      setL(sx - 2, sy - 2, 1); setL(sx + 2, sy + 2, 1);
      commit(1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electroscope_mono;
},
function(){
const geigercounter_mono = (() => {
  // 放射線測定器　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const twitch = Math.sin(ph * 5) * 0.45 + Math.sin(ph * 11) * 0.25 + 0.1;
    const blink = (t % 6 < 3);
    out.fill(0);

    // Curved connecting cord from meter body to handheld probe detector
    for (let k = 0; k <= 64; k++) {
      const u = k / 64;
      const cx0 = 91 + u * 35 + Math.sin(u * Math.PI) * 6.5;
      const cy0 = 100 + Math.sin(u * Math.PI * 1.4) * 24;
      setL(Math.round(cx0), Math.round(cy0), 2);
      setL(Math.round(cx0), Math.round(cy0) + 1, 2);
      setL(Math.round(cx0), Math.round(cy0) + 2, 2);
    }
    commit(1);

    // Cylindrical black wand detector probe on right
    cap(123, 28, 123, 102, 8.2, (u, dx, dy, px, py) => dx < -2 ? tone(px, py, 5.2) : tone(px, py, 13.0));
    rbox(114, 39, 19, 9, 1, (vx, vy, px, py) => tone(px, py, vy < 0.4 ? 2.5 : 8.5));
    rbox(114, 54, 19, 9, 1, (vx, vy, px, py) => tone(px, py, vy < 0.4 ? 2.5 : 8.5));
    commit(2);

    // Top handle grip arc
    cap(35, 37, 78, 37, 4.8, (u, dx, dy, px, py) => dy < 0 ? tone(px, py, 5.2) : tone(px, py, 12.6));
    cap(35, 37, 35, 50, 4.2, 2);
    cap(78, 37, 78, 50, 4.2, 2);
    commit(2);

    // Main yellow rounded Geiger counter housing (rich light-mid stipple)
    rbox(17, 48, 78, 76, 11, (vx, vy, px, py) => {
      if (vy < 0.1) return 1;
      if (vy > 0.86 || vx > 0.88) return tone(px, py, 7.6);
      return tone(px, py, 3.0);
    });
    // Crisp white fan-shaped analog meter screen (NO numbers!)
    rbox(26, 56, 60, 35, 6, 2);
    rbox(29, 59, 54, 29, 4, 1);
    // Tick arc marks along meter top
    for (let k = -3; k <= 3; k++) {
      const a = -Math.PI / 2 + k * 0.25;
      cap(56 + Math.cos(a) * 21, 86 + Math.sin(a) * 21, 56 + Math.cos(a) * 26, 86 + Math.sin(a) * 26, k > 1 ? 1.4 : 0.9, 2);
    }
    // Twitching dark meter needle
    const nAng = -Math.PI / 2 + twitch * 0.78;
    cap(56, 86, 56 + Math.cos(nAng) * 24, 86 + Math.sin(nAng) * 24, 1.2, 2);
    ell(56, 86, 4.2, 4.2, 2);
    // Blinking warning lamp, rotary dial knob & speaker grille slots
    ell(35, 106, 6.2, 6.2, (nx, ny, nd, px, py) => nd > 0.7 ? 2 : (blink ? 1 : tone(px, py, 9.5)));
    ell(78, 106, 7.8, 7.8, (nx, ny, nd, px, py) => nd > 0.72 ? 2 : (Math.abs(nx + ny) < 0.16 ? 1 : tone(px, py, ny < 0 ? 5.6 : 12.2)));
    for (const sx of [50, 56, 62]) rbox(sx, 101, 3, 12, 1, 2);
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return geigercounter_mono;
},
function(){
const centrifuge_mono = (() => {
  // 遠心分離機　12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const spin = ph * 6;
    const ledOn = (t % 8 < 4);
    const cx = 76;
    out.fill(0);

    // Low cylindrical benchtop centrifuge base body
    ell(cx, 104, 54, 25, (nx, ny, nd, px, py) => tone(px, py, ny > 0.35 ? 10.6 : 4.2));
    rbox(22, 69, 108, 37, 13, (vx, vy, px, py) => {
      if (vy > 0.62) return tone(px, py, vy > 0.72 ? 8.8 : 2.0);
      if (vx < 0.28) return 1;
      if (vx > 0.72) return tone(px, py, 4.6);
      return tone(px, py, 1.4);
    });
    // Front indicator control cluster (no text!)
    rbox(61, 93, 30, 15, 4, 2);
    ell(67, 100.5, 3.8, 3.8, ledOn ? 1 : tone(67, 100, 9.0));
    ell(78, 100.5, 3.4, 3.4, (nx, ny, nd, px, py) => tone(px, py, 5.2));
    ell(87, 100.5, 3.4, 3.4, 1);
    commit(2);

    // Recessed circular blue rotor chamber visible through clear top lid
    ell(cx, 67, 53, 26.5, (nx, ny, nd, px, py) => ny < -0.3 ? 1 : tone(px, py, ny > 0.4 ? 5.2 : 1.4));
    ell(cx, 66, 42, 20, (nx, ny, nd, px, py) => tone(px, py, ny > 0.25 ? 13.0 : 10.6));
    commit(2);

    // Rapidly spinning rotor disc & 6 tiny angled micro-tubes
    ell(cx, 65, 35, 15.6, (nx, ny, nd, px, py) => {
      if (nd < 0.14) return 1;
      const ang = Math.atan2(ny, nx) - spin;
      return Math.cos(ang * 3) > 0.25 ? tone(px, py, 2.5) : tone(px, py, 8.8);
    });
    for (let k = 0; k < 6; k++) {
      const ang = k * Math.PI / 3 + spin;
      const tx = cx + Math.cos(ang) * 25;
      const ty = 65 + Math.sin(ang) * 10.4;
      ell(tx, ty, 5.0, 3.5, (nx, ny, nd) => nd > 0.65 ? 2 : 1);
    }
    commit(2);

    // Translucent clear domed upper lid rim & reflection highlight ticks
    ell(cx, 61, 48, 24.4, (nx, ny, nd, px, py) => {
      if (nd > 0.9) return 2;
      if (nd > 0.84) return 1;
      if (nd > 0.5 && nx < -0.15 && ny < 0.1 && (px + py) % 4 === 0) return 1;
      return 0;
    });
    commit(0);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return centrifuge_mono;
},
function(){
const benzenemodel_mono = (() => {
  // 分子構造模型　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cx = 78, cy = 78;
    const yaw = Math.sin(ph) * 0.68;
    const tilt = 0.24;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    out.fill(0);

    const project = (x, y, z) => {
      const rx = x * cyaw + z * syaw;
      const rz = -x * syaw + z * cyaw;
      const ry = y * ct - rz * st;
      const pz = y * st + rz * ct;
      const sc = 1 + pz * 0.004;
      return { x: cx + rx * sc, y: cy + ry * sc, z: pz, sc };
    };

    const carbons = [], hydrogens = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 6;
      carbons.push({ ...project(Math.cos(a) * 31.4, Math.sin(a) * 31.4, 0), kind: "C", r: 12.0 });
      hydrogens.push({ ...project(Math.cos(a) * 57.4, Math.sin(a) * 57.4, 0), kind: "H", r: 8.0 });
    }

    const items = [];
    for (let k = 0; k < 6; k++) {
      const a = carbons[k], b = carbons[(k + 1) % 6], h = hydrogens[k];
      items.push({ type: "bond", p1: a, p2: b, rad: 3.3, z: (a.z + b.z) * 0.5 - 0.5 });
      items.push({ type: "bond", p1: a, p2: h, rad: 2.6, z: (a.z + h.z) * 0.5 - 0.5 });
      items.push({ type: "atom", p: a, z: a.z });
      items.push({ type: "atom", p: h, z: h.z });
    }
    items.sort((u, v) => u.z - v.z);

    const shift = yaw * 0.35;
    for (const it of items) {
      if (it.type === "bond") {
        cap(it.p1.x, it.p1.y, it.p2.x, it.p2.y, it.rad, (u, dx, dy, px, py) => dy < 0 ? 1 : tone(px, py, 8.2));
      } else {
        const p = it.p, rad = p.r * p.sc;
        if (p.kind === "C") {
          ell(p.x, p.y, rad, rad, (nx, ny, nd, px, py) => {
            const lit = Math.hypot(nx + 0.34 - shift, ny + 0.36);
            if (lit < 0.32) return 1;
            if (lit < 0.62) return tone(px, py, 7.6);
            return tone(px, py, ny > 0.35 || nx > 0.4 ? 14.5 : 12.2);
          });
        } else {
          ell(p.x, p.y, rad, rad, (nx, ny, nd, px, py) => {
            const lit = Math.hypot(nx + 0.3 - shift, ny + 0.34);
            if (lit < 0.42) return 1;
            return tone(px, py, ny > 0.35 || nx > 0.4 ? 5.2 : 1.5);
          });
        }
      }
      commit(2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return benzenemodel_mono;
},
function(){
const plantcell_mono = (() => {
  // 植物細胞　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  const cx = 78, cy = 78;
  const hex = (rad) => {
    const pts = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * (rad * 0.92)]);
    }
    return pts;
  };
  // Static thick hexagonal outer cell wall + cytoplasm + vacuole + nucleus
  poly(hex(63), (vx, vy, px, py) => ((px + py) % 6 === 0) ? 2 : tone(px, py, vy < 0.25 ? 4.8 : (vy > 0.78 ? 11.4 : 8.2)));
  commit(2);
  poly(hex(52), (vx, vy, px, py) => tone(px, py, (vx + vy < 0.7) ? 0.5 : 1.8));
  commit(2);
  // Large central vacuole with airy stippled center & glossy top-left glint
  ell(cx + 9, cy + 4, 24.4, 20.8, (nx, ny, nd, px, py) => {
    if (nd > 0.84) return tone(px, py, 6.2);
    if (nx < -0.2 && ny < -0.2) return 1;
    return tone(px, py, 3.0);
  });
  commit(2);
  // Distinct round shaded nucleus with dark nucleolus
  ell(cx - 22, cy - 6, 13.8, 13.4, (nx, ny, nd, px, py) => {
    if (Math.hypot(nx + 0.25, ny + 0.25) < 0.34) return 1;
    if (Math.hypot(nx - 0.1, ny - 0.1) < 0.38) return tone(px, py, 13.5);
    return tone(px, py, 8.6);
  });
  commit(2);
  const cellBase = out.slice();

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    out.set(cellBase);

    // 5 crisp oval chloroplasts circulating clockwise inside cell wall
    for (let k = 0; k < 5; k++) {
      const ang = k * Math.PI * 2 / 5 + ph;
      const ox = cx + Math.cos(ang) * 40.5;
      const oy = cy + Math.sin(ang) * 35.8;
      ell(ox, oy, 8.2, 5.0, (nx, ny, nd, px, py) => {
        if (Math.abs(ny) < 0.22) return 2; // thylakoid lamella line!
        return ny < 0 ? 1 : tone(px, py, 7.6);
      });
    }
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plantcell_mono;
},
function(){
const whitecell_mono = (() => {
  // 白血球　12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = ((t + 10) % N) * Math.PI * 2 / N;
    const cx = 69, cy = 76;
    const pod = Math.max(0, Math.sin(ph)) * 22.8;
    out.fill(0);

    // Undulating translucent cell membrane extending a right pseudopod
    for (let j = 10; j < S - 10; j++) {
      const dy = j - cy;
      for (let i = 10; i < S - 10; i++) {
        const dx = i - cx;
        const r = Math.hypot(dx, dy);
        if (r > 72) continue;
        const ang = Math.atan2(dy, dx);
        const wobble = Math.sin(ang * 5 + ph * 2) * 3.0 + Math.cos(ang * 3 - ph) * 2.4;
        const c = Math.max(0, Math.cos(ang));
        const podBulge = c * c * c * c * pod;
        const target = 46.5 + wobble + podBulge;
        if (r <= target) {
          const u = r / target;
          let v;
          if (u > 0.84) v = tone(i, j, 4.2);
          else if (Math.hypot(dx + 15, dy + 17) < 16) v = 1;
          else if (dx + dy > 22) v = tone(i, j, 2.0);
          else v = tone(i, j, 0.7);
          setL(i, j, v);
        }
      }
    }
    commit(2);

    // Multi-lobed dark purple nucleus inside cell (chromatin bridges + 3 plump glossy lobes)
    const nxOff = Math.round(pod * 0.25);
    cap(cx - 15 + nxOff, cy - 11, cx + 13 + nxOff, cy - 9, 4.8, (u, dx, dy, px, py) => tone(px, py, 13.0));
    cap(cx - 15 + nxOff, cy - 11, cx - 2 + nxOff, cy + 15, 4.8, (u, dx, dy, px, py) => tone(px, py, 13.0));
    const drawLobe = (lx, ly, rx, ry) => {
      ell(lx + nxOff, ly, rx, ry, (nx, ny, nd, px, py) => {
        if (Math.hypot(nx + 0.3, ny + 0.32) < 0.38) return 1;
        if (ny > 0.35 || nx > 0.4) return tone(px, py, 13.5);
        return tone(px, py, 10.6);
      });
    };
    drawLobe(cx - 17, cy - 11, 13.5, 11.2);
    drawLobe(cx + 13, cy - 9, 12.0, 10.4);
    drawLobe(cx - 2, cy + 15, 13.5, 10.8);
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return whitecell_mono;
},
function(){
const neuron_mono = (() => {
  // 神経細胞　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const pulseX = 42 + (t / N) * 105;
    const sx = 46, sy = 80;
    out.fill(0);

    // Horizontal axon stem & branching terminal twigs on right
    cap(sx + 13, sy, 124, sy, 3.2, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 5.2 : 9.2));
    cap(120, sy, 133, sy - 15, 2.5, (u, dx, dy, px, py) => tone(px, py, 8.2));
    cap(133, sy - 15, 139, sy - 19, 1.9, 2);
    cap(122, sy, 139, sy - 2, 2.5, (u, dx, dy, px, py) => tone(px, py, 8.2));
    cap(120, sy, 133, sy + 15, 2.5, (u, dx, dy, px, py) => tone(px, py, 10.6));
    cap(133, sy + 15, 139, sy + 19, 1.9, 2);
    ell(139, sy - 19, 3.8, 3.8, (nx, ny, nd, px, py) => tone(px, py, 4.5));
    ell(139, sy - 2, 3.8, 3.8, (nx, ny, nd, px, py) => tone(px, py, 4.5));
    ell(139, sy + 19, 3.8, 3.8, (nx, ny, nd, px, py) => tone(px, py, 7.2));
    commit(2);

    // 3 plump myelin sheath segments along the axon
    for (const mx of [74, 93, 112]) {
      const lit = Math.abs(mx - pulseX) < 11;
      cap(mx - 5.5, sy, mx + 5.5, sy, 8.2, (u, dx, dy, px, py) => {
        if (lit) return Math.abs(dy) < 5.0 ? 1 : tone(px, py, 3.2);
        if (dy < -3.2) return 1;
        if (dy > 3.8) return tone(px, py, 6.2);
        return tone(px, py, 2.8);
      });
    }
    commit(2);

    // Star-shaped soma cell body + branching dendrites on LEFT
    const rays = [
      [-21, -25, -27, -31],
      [-23, -6, -29, -4],
      [-21, 21, -27, 29],
      [-6, -27, -4, -36],
      [-4, 27, -2, 36],
      [8, -23, 15, -30],
      [8, 23, 13, 30]
    ];
    for (const [x1, y1, x2, y2] of rays) {
      cap(sx, sy, sx + x1, sy + y1, 4.6, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 5.2 : 9.6));
      cap(sx + x1, sy + y1, sx + x2, sy + y2, 2.4, (u, dx, dy, px, py) => tone(px, py, 6.2));
    }
    ell(sx, sy, 18.5, 18.0, (nx, ny, nd, px, py) => {
      const lit = Math.hypot(nx + 0.3, ny + 0.3);
      if (lit < 0.35) return tone(px, py, 4.5);
      if (ny > 0.4 || nx > 0.45) return tone(px, py, 11.4);
      return tone(px, py, 8.2);
    });
    // Inner nucleus glowing bright when signal originates
    const birth = pulseX < 61;
    ell(sx - 2, sy, 8.2, 7.6, (nx, ny, nd, px, py) => {
      if (birth) return nd < 0.45 ? 1 : tone(px, py, 2.2);
      return Math.hypot(nx + 0.25, ny + 0.25) < 0.45 ? 1 : tone(px, py, 4.8);
    });
    commit(2);

    // Traveling glowing white electric pulse rocketing soma -> axon terminal
    if (pulseX <= 137) {
      ell(pulseX, sy, 8.6, 6.2, (nx, ny, nd) => nd < 0.55 ? 1 : 2);
      commit(2);
      for (const tx of [pulseX - 12, pulseX - 19]) {
        if (tx >= 54 && tx <= 128) {
          const ix = Math.round(tx);
          setL(ix, sy, 1); setL(ix + 1, sy, 1);
          setL(ix, sy - 1, 1); setL(ix + 1, sy + 1, 1);
        }
      }
      commit(1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return neuron_mono;
}
]);
