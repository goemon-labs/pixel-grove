window.pixelBatch("3921-8bit",[
function(){
const debug_breakpoint_8bit = (() => {
  // ブレークポイント 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {n1:"#182244",n2:"#2a3a70",n3:"#526aa4",b1:"#1c60cc",b2:"#3e9ef8",b3:"#98deff",r1:"#94162a",r2:"#ea2a3a",r3:"#ff767c",r4:"#ffd4d4",w:"#ffffff"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    const active = u >= 0.22 && u < 0.78;
    const pulse = active ? Math.sin(((u - 0.22) / 0.56) * Math.PI) : 0;
    // 3 chunky navy code bars on right
    rrect(10, 4, 12, 4, 2, "n1"); rect(11, 4, 10, 2, "n2"); rect(11, 4, 9, 1, "n3");
    if (active) {
      rrect(10, 10, 12, 4, 2, "b1"); rect(11, 10, 10, 2, "b2"); rect(11, 10, 9, 1, "b3");
      px(12, 10, "w"); px(13, 10, "w");
    } else {
      rrect(10, 10, 12, 4, 2, "n1"); rect(11, 10, 10, 2, "n2"); rect(11, 10, 9, 1, "n3");
    }
    rrect(10, 16, 10, 4, 2, "n1"); rect(11, 16, 8, 2, "n2"); rect(11, 16, 7, 1, "n3");
    // Pulsing crimson red breakpoint dot on left of middle bar
    if (active) disc(5, 11.5, 3.3 + pulse * 0.8, 3.3 + pulse * 0.8, "r4");
    disc(5, 12, 2.8 + pulse * 0.5, 2.8 + pulse * 0.5, "r1");
    disc(5, 11.5, 2.5 + pulse * 0.4, 2.5 + pulse * 0.4, "r2");
    px(4, 10, "r3"); px(4, 11, "w"); px(5, 10, "r3");
    flush();
    return canvas;
  };
})();
return debug_breakpoint_8bit;
},
function(){
const code_refactor_8bit = (() => {
  // コード整形 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#144aae",b2:"#308cf2",b3:"#7ed0ff",c1:"#1a7eb2",c2:"#3ec4ee",c3:"#a4ecff",o1:"#b64a12",o2:"#f68424",o3:"#ffc466",g1:"#cc7412",g2:"#ffc42a",g3:"#fff6a2",w:"#ffffff"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    let align = 0;
    if (u >= 0.18 && u < 0.36) align = ease((u - 0.18) / 0.18);
    else if (u >= 0.36 && u < 0.68) align = 1;
    else if (u >= 0.68 && u < 0.86) align = 1 - ease((u - 0.68) / 0.18);
    const starPop = u >= 0.16 && u < 0.50;
    // Left alignment guide line when aligned
    if (align > 0.65) {
      for (let y = 3; y <= 20; y++) if (y % 2 === 0) px(2, y, "c3");
    }
    const rows = [
      { x0: 8, y: 4, w: 9, c: ["b1", "b2", "b3"] },
      { x0: 4, y: 8, w: 12, c: ["c1", "c2", "c3"] },
      { x0: 10, y: 12, w: 10, c: ["o1", "o2", "o3"] },
      { x0: 6, y: 16, w: 11, c: ["b1", "b2", "b3"] }
    ];
    for (const r of rows) {
      const bx = Math.round(r.x0 + (4 - r.x0) * align);
      rrect(bx, r.y, r.w, 3, 1, r.c[1]);
      rect(bx + 1, r.y, r.w - 2, 1, r.c[2]);
      rect(bx + 1, r.y + 2, r.w - 2, 1, r.c[0]);
      px(bx + 1, r.y, "w");
    }
    // Twinkling golden 4-point star upper-right
    const sx = 19, sy = 4;
    const sr = starPop ? 3 : 2;
    for (let d = -sr; d <= sr; d++) { px(sx + d, sy, "g2"); px(sx, sy + d, "g2"); }
    px(sx, sy, "w");
    if (starPop) { px(sx - 1, sy - 1, "g3"); px(sx + 1, sy + 1, "g1"); px(sx + 1, sy - 1, "g3"); px(sx - 1, sy + 1, "g3"); }
    flush();
    return canvas;
  };
})();
return code_refactor_8bit;
},
function(){
const package_registry_8bit = (() => {
  // パッケージ導入 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {d:"#30364e",t1:"#766258",t2:"#a68870",t3:"#d4b694",s1:"#4c4244",s2:"#586c88",s3:"#869ebe",c1:"#167eb8",c2:"#36c2f4",c3:"#98ecff",w:"#ffffff"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    let ay = 2, flash = false;
    if (u < 0.36) ay = Math.round(2 + ease(u / 0.36) * 8);
    else if (u < 0.58) { ay = 10; flash = u < 0.48; }
    else if (u < 0.84) ay = Math.round(10 - ease((u - 0.58) / 0.26) * 8);
    // Open box back interior & crisp angled back flaps
    poly([[4, 11], [12, 8], [20, 11], [12, 14]], "d");
    poly([[4, 11], [3, 8], [10, 6], [12, 8]], "s3");
    poly([[12, 8], [14, 6], [21, 8], [20, 11]], "t3");
    line(3, 8, 10, 6, "s2"); line(14, 6, 21, 8, "t1");
    // Descending cyan arrow (clipped cleanly inside box mouth y<=12)
    for (let y = ay; y <= Math.min(12, ay + 4); y++) {
      rect(10, y, 4, 1, "c2"); px(10, y, "c3"); px(13, y, "c1");
    }
    const hy = ay + 4;
    for (let r = 0; r < 4; r++) {
      const y = hy + r;
      if (y > 12) break;
      const hw = 4 - r;
      rect(12 - hw, y, hw * 2, 1, "c2");
      px(12 - hw, y, "c3"); px(12 + hw - 1, y, "c1");
      if (r === 0) rect(11, y, 2, 1, "w");
    }
    // Crisp 3/4 cube body faces (left warm brown-tan, right shaded blue-slate)
    for (let y = 11; y <= 17; y++) {
      for (let x = 4; x <= 11; x++) {
        const yOff = Math.floor((x - 4) * 3 / 8);
        px(x, y + yOff, flash ? "t3" : (x === 4 || y === 17 ? "t1" : "t2"));
      }
      for (let x = 12; x <= 19; x++) {
        const yOff = Math.floor((19 - x) * 3 / 8);
        px(x, y + yOff, flash ? "s3" : (x === 19 || y === 17 ? "d" : "s2"));
      }
    }
    line(4, 11, 11, 14, "t3");
    line(12, 14, 19, 11, "s3");
    line(11, 14, 11, 20, "c1");
    line(12, 14, 12, 20, "c2");
    if (flash) { px(3, 11, "w"); px(20, 11, "w"); }
    flush();
    return canvas;
  };
})();
return package_registry_8bit;
},
function(){
const edge_cdn_8bit = (() => {
  // エッジ配信網 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#1242a2",b2:"#2680ec",b3:"#60c0ff",b4:"#b8ecff",g1:"#2abc7c",g2:"#60e29e",c1:"#1884b2",c2:"#3ecaf6",w:"#ffffff"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    const cx = 11.5, cy = 11.5;
    const nodes = [[4, 4], [19, 4], [4, 19], [19, 19]];
    const sigT = u < 0.56 ? u / 0.56 : -1;
    const hitFlash = u >= 0.52 && u < 0.80;
    // 4 thin radial lines & white light packets
    for (const [nx, ny] of nodes) {
      line(cx, cy, nx, ny, "c2");
      if (sigT >= 0) {
        const sx = cx + (nx - cx) * (0.28 + sigT * 0.72);
        const sy = cy + (ny - cy) * (0.28 + sigT * 0.72);
        px(sx, sy, "w");
      }
    }
    // Central circular blue globe
    disc(cx, cy, 5.8, 5.8, "b1");
    disc(cx, cy, 5.0, 5.0, "b2");
    // Stylized latitude & longitude
    for (let i = -4; i <= 4; i++) { px(cx + i, cy - 1, "b3"); }
    px(cx - 2, cy - 4, "b3"); px(cx - 2, cy + 2, "b1");
    px(cx + 2, cy - 3, "b3"); px(cx + 2, cy + 3, "b1");
    // Green continent patches inside globe
    rect(8, 10, 3, 2, "g1"); px(9, 10, "g2"); px(10, 12, "g1");
    rect(12, 12, 3, 2, "g1"); px(13, 12, "g2"); px(14, 11, "g1");
    px(9, 8, "b4"); px(8, 9, "b4");
    // 4 cyan outer edge nodes (clean round dots!)
    for (const [nx, ny] of nodes) {
      disc(nx, ny, 1.9, 1.9, hitFlash ? "b4" : "c1");
      rect(nx - 1, ny - 1, 3, 3, hitFlash ? "w" : "c2");
      if (!hitFlash) { px(nx - 1, ny - 1, "b4"); px(nx + 1, ny + 1, "c1"); }
    }
    flush();
    return canvas;
  };
})();
return edge_cdn_8bit;
},
function(){
const feature_flag_8bit = (() => {
  // 機能フラグ切替 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {d1:"#4c5870",d2:"#707e9a",d3:"#9eaeca",g1:"#127044",g2:"#2ac470",g3:"#7ef4ac",p1:"#bac4da",p2:"#d6e0f2",w:"#ffffff"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    let k = 0;
    if (u < 0.22) k = ease(u / 0.22);
    else if (u < 0.68) k = 1;
    else if (u < 0.90) k = 1 - ease((u - 0.68) / 0.22);
    const isOn = k > 0.55;
    const wave = isOn ? Math.sin(u * Math.PI * 10) : 0;
    // Flagpole
    rect(9, 3, 2, 11, "d2");
    rect(9, 3, 1, 11, "p2");
    px(9, 2, "w");
    // Pennant flag switching gray -> green & fluttering!
    for (let lx = 0; lx <= 9; lx++) {
      const wOff = Math.round(wave * (lx / 9));
      const hTop = 3 + wOff;
      const hBot = 10 + wOff - (lx > 6 ? lx - 6 : 0);
      for (let y = hTop; y <= hBot; y++) {
        let c = isOn ? "g2" : "d2";
        if (y === hTop) c = isOn ? "g3" : "d3";
        else if (y === hBot) c = isOn ? "g1" : "d1";
        px(11 + lx, y, c);
      }
    }
    if (isOn) px(13, 5 + Math.round(wave * 0.2), "w");
    // Lower horizontal toggle track
    rrect(3, 14, 17, 7, 3, isOn ? "g1" : "d1");
    rrect(4, 15, 15, 5, 2, isOn ? "g2" : "d2");
    rect(5, 15, 13, 1, isOn ? "g3" : "d3");
    // Sliding round white knob (stays cleanly inside rounded track!)
    const kx = Math.round(6 + k * 10);
    rect(kx - 1, 16, 3, 3, "p1");
    disc(kx, 17, 1.8, 1.8, "w");
    px(kx - 1, 16, "w"); px(kx + 1, 18, "p1");
    flush();
    return canvas;
  };
})();
return feature_flag_8bit;
},
function(){
const cron_schedule_8bit = (() => {
  // 定期ジョブ実行 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#1244a2",b2:"#2a7ee8",b3:"#70c4ff",b4:"#def0ff",c1:"#167eb8",c2:"#3ac6f8",c3:"#a4eeff",w:"#ffffff"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    const cx = 11.5, cy = 11.5;
    const handAng = -Math.PI / 2 + u * Math.PI * 2;
    const pulseA = -Math.PI / 2 + u * Math.PI * 2;
    // Outer circular cyan loop arrow
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * Math.PI * 2;
      if (a > -1.05 && a < -0.55) continue;
      let da = Math.abs(Math.atan2(Math.sin(a - pulseA), Math.cos(a - pulseA)));
      const rx = cx + Math.cos(a) * 9.0, ry = cy + Math.sin(a) * 9.0;
      disc(rx, ry, 0.9, 0.9, da < 0.35 ? "w" : da < 0.7 ? "c3" : "c2");
    }
    // Bold clockwise arrowhead upper-right
    poly([[18, 6], [14, 2], [14, 6]], "c1");
    poly([[17, 5], [14, 3], [14, 5]], "c3");
    px(15, 2, "c1"); px(16, 3, "c2"); px(17, 4, "c2");
    // Central blue clock disc
    disc(cx, cy, 6.2, 6.2, "b1");
    disc(cx, cy, 5.4, 5.4, "b2");
    disc(cx, cy, 4.3, 4.3, "b4");
    disc(cx - 0.5, cy - 0.5, 3.6, 3.6, "w");
    // 4 cardinal ticks (no numbers)
    px(cx, 8, "b1"); px(cx, 15, "b1"); px(8, cy, "b1"); px(15, cy, "b1");
    // Steady vertical minute hand + rotating short hour hand
    line(cx, cy, cx, cy - 3, "b2");
    line(cx, cy, cx + Math.cos(handAng) * 3.1, cy + Math.sin(handAng) * 3.1, "b1");
    px(cx, cy, "c1");
    flush();
    return canvas;
  };
})();
return cron_schedule_8bit;
},
function(){
const serverless_bolt_8bit = (() => {
  // サーバーレス関数 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {c1:"#1c80c4",c2:"#4ec2f8",c3:"#9ee6ff",w:"#ffffff",y1:"#cc7412",y2:"#ffcc20",y3:"#fff27e"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    const fAmt = u >= 0.28 && u < 0.72 ? Math.sin(((u - 0.28) / 0.44) * Math.PI) : 0;
    const peak = fAmt > 0.65;
    const flash = fAmt > 0.30;
    const bob = Math.round(Math.sin(u * Math.PI * 2) * 0.7);
    const edge = flash ? "w" : "c1";
    // Plump cyan puffy cloud
    disc(7, 13 + bob, 4.8, 4.4, edge);
    disc(12, 9 + bob, 5.8, 5.4, edge);
    disc(17, 13 + bob, 4.8, 4.4, edge);
    rect(7, 13 + bob, 10, 5, edge);
    disc(7, 13 + bob, 3.9, 3.5, "c2");
    disc(12, 9 + bob, 4.9, 4.5, "c2");
    disc(17, 13 + bob, 3.9, 3.5, "c2");
    rect(7, 13 + bob, 10, 4, "c2");
    if (!flash) {
      disc(11, 7 + bob, 3.2, 2.4, "c3");
      disc(6, 11 + bob, 2.0, 1.5, "c3");
      rect(8, 5 + bob, 5, 1, "w");
    } else if (peak) {
      rect(7, 16 + bob, 10, 1, "c3");
    }
    // Sharp yellow lightning bolt centered (keeps warm rim when flashing!)
    const bolt = [
      "..111..",
      ".1231..",
      ".1221..",
      "122221.",
      ".11221.",
      "..121..",
      "..11..."
    ];
    for (let j = 0; j < bolt.length; j++) {
      for (let i = 0; i < bolt[j].length; i++) {
        const ch = bolt[j][i];
        if (ch === ".") continue;
        const c = ch === "1" ? (peak ? "y2" : "y1") : ch === "2" ? (peak ? "w" : "y2") : "w";
        px(9 + i, 9 + j + bob, c);
      }
    }
    flush();
    return canvas;
  };
})();
return serverless_bolt_8bit;
},
function(){
const console_inspect_8bit = (() => {
  // 要素インスペクタ 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {c1:"#1884c4",c2:"#44c8f8",c3:"#9eecff",p:"#c6eaff",d:"#64789c",w:"#ffffff"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    const nudge = u < 0.42 ? ease(u / 0.42) : (u < 0.68 ? 1 : 1 - ease((u - 0.68) / 0.32));
    const glow = nudge > 0.35;
    const ax = Math.round(14 - nudge * 2);
    const ay = Math.round(14 - nudge * 2);
    const dashOff = Math.floor(t / 4);
    // Pale blue interior glow
    if (glow) rrect(5, 5, 13, 13, 2, "p");
    // Dashed cyan rounded frame x:3..19, y:3..19
    for (let x = 3; x <= 19; x++) {
      if ((x + dashOff) % 4 < 2) {
        px(x, 3, glow ? "c2" : "c1"); px(x, 4, "c3");
        px(x, 19, glow ? "c2" : "c1"); px(x, 18, "c3");
      }
    }
    for (let y = 3; y <= 19; y++) {
      if ((y + dashOff) % 4 < 2) {
        px(3, y, glow ? "c2" : "c1"); px(4, y, "c3");
        px(19, y, glow ? "c2" : "c1"); px(18, y, "c3");
      }
    }
    // Solid corners
    for (const [cx, cy] of [[3, 3], [19, 3], [3, 19], [19, 19]]) px(cx, cy, "c1");
    // Crisp pixel-art white arrow pointer entering from lower right
    const cur = [
      "11......",
      "1w1.....",
      "1ww1....",
      "1www1...",
      "1wwww1..",
      "1ww111..",
      "1w1w1...",
      "11.1w1..",
      "....11.."
    ];
    for (let j = 0; j < cur.length; j++) {
      for (let i = 0; i < cur[j].length; i++) {
        const ch = cur[j][i];
        if (ch === ".") continue;
        px(ax + i, ay + j, ch === "1" ? "d" : "w");
      }
    }
    flush();
    return canvas;
  };
})();
return console_inspect_8bit;
},
function(){
const passkey_auth_8bit = (() => {
  // パスキー認証 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {g1:"#126c44",g2:"#2ac470",g3:"#90fab8",b1:"#144aae",b2:"#308ef4",b3:"#7ed0ff",y1:"#ba6c10",y2:"#ffc026",y3:"#ffee80",w:"#ffffff"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    const cx = 11.5, cy = 11.5;
    const sweepA = -Math.PI / 2 + u * Math.PI * 2;
    const tilt = Math.sin(u * Math.PI * 2) * 0.14;
    // Outer green ring sweeping clockwise
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * Math.PI * 2;
      let da = Math.abs(Math.atan2(Math.sin(a - sweepA), Math.cos(a - sweepA)));
      disc(cx + Math.cos(a) * 9.0, cy + Math.sin(a) * 9.0, 0.8, 0.8, da < 0.35 ? "w" : da < 0.75 ? "g3" : "g2");
    }
    // Blue person bust inside ring
    for (let y = 11; y <= 18; y++) {
      for (let x = 5; x <= 17; x++) {
        if (Math.hypot((x - 10.5) / 5.4, (y - 17) / 5.0) <= 1.0 && Math.hypot(x - cx, y - cy) <= 7.4) {
          px(x, y, x < 10 ? "b3" : x > 13 ? "b1" : "b2");
        }
      }
    }
    disc(10.5, 8.5, 3.0, 3.0, "b1");
    disc(10.2, 8.2, 2.5, 2.5, "b2");
    px(9, 7, "b3"); px(9, 6, "b3");
    // Small golden key overlapping lower-right (crisp hollow bow & teeth)
    const kx = 14, ky = 15;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let i = 2; i <= 7; i++) {
      px(kx + i * ca, ky + i * sa, "y1");
      px(kx + i * ca, ky + i * sa - 1, "y2");
    }
    px(kx + 5 * ca, ky + 5 * sa + 1, "y1");
    px(kx + 7 * ca, ky + 7 * sa + 1, "y1");
    px(kx + 6 * ca, ky + 6 * sa - 1, "y3");
    disc(kx, ky, 2.3, 2.3, "y1");
    disc(kx, ky, 1.8, 1.8, "y2");
    px(kx - 1, ky - 1, "y3");
    px(kx, ky, "g1");
    flush();
    return canvas;
  };
})();
return passkey_auth_8bit;
},
function(){
const magic_link_mail_8bit = (() => {
  // マジックリンク認証 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {f:"#7086ae",p1:"#b0c0dc",p2:"#e2ecf8",w:"#ffffff",b1:"#144aae",b2:"#308ef4",b3:"#7ed0ff",g1:"#cc7412",g2:"#ffc426",g3:"#fff494"};
  const buf = new Array(S * S).fill("");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - 1 - i : i >= w - r ? i - (w - r) : 0;
        const dy = j < r ? r - 1 - j : j >= h - r ? j - (h - r) : 0;
        if (dx * dx + dy * dy <= r * r - (r > 1 ? 0.5 : 0)) px(x + i, y + j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
    let minY = 99, maxY = -99, minX = 99, maxX = -99;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function clear() { buf.fill(""); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = buf[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();
    const fy = Math.round(Math.sin(u * Math.PI * 2) * 1.1);
    const twinkle = (u >= 0.16 && u < 0.30) || (u >= 0.62 && u < 0.76);
    // Back open triangle flap of white envelope
    poly([[3, 11], [11.5, 5], [20, 11]], "f");
    poly([[4, 11], [11.5, 6], [19, 11]], "p2");
    // Clean interlocking blue chain links (two crisp diagonal ovals)
    const link1 = [
      ".111.",
      "13321",
      "12.21",
      "12221",
      ".111."
    ];
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        const ch = link1[j][i];
        if (ch !== ".") px(7 + i, 7 + j + fy, ch === "1" ? "b1" : ch === "2" ? "b2" : "b3");
      }
    }
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        const ch = link1[j][i];
        if (ch !== ".") px(11 + i, 5 + j + fy, ch === "1" ? "b1" : ch === "2" ? "b2" : "b3");
      }
    }
    px(11, 8 + fy, "w");
    // Front white envelope pocket
    rrect(3, 11, 18, 10, 1, "f");
    rrect(4, 12, 16, 8, 1, "w");
    line(4, 12, 11, 16, "p1"); line(19, 12, 12, 16, "p1");
    line(4, 19, 9, 16, "p2"); line(19, 19, 14, 16, "p2");
    // Golden 4-point star twinkling upper-right
    const sx = 19, sy = 5 + Math.round(fy * 0.4);
    for (let d = -(twinkle ? 3 : 2); d <= (twinkle ? 3 : 2); d++) { px(sx + d, sy, "g2"); px(sx, sy + d, "g2"); }
    px(sx, sy, "w");
    if (twinkle) { px(sx - 1, sy - 1, "g3"); px(sx + 1, sy + 1, "g1"); }
    flush();
    return canvas;
  };
})();
return magic_link_mail_8bit;
}
]);
