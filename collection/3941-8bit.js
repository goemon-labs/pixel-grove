window.pixelBatch("3941-8bit",[
function(){
const copy_clipboard_8bit = (() => {
  // ワンクリックコピー 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {f:"#7688ae",p1:"#b0c0dc",p2:"#e2ecf8",w:"#ffffff",g1:"#126c44",g2:"#2ac470",g3:"#90fab8"};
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
    let dx = 0, dy = 0, showCheck = false;
    if (u >= 0.16 && u < 0.34) {
      const k = ease((u - 0.16) / 0.18);
      dx = Math.round(k * 2); dy = -Math.round(Math.sin(k * Math.PI));
    } else if (u >= 0.34 && u < 0.68) { dx = 2; showCheck = true; }
    else if (u >= 0.68 && u < 0.88) dx = Math.round((1 - ease((u - 0.68) / 0.20)) * 2);
    // Back overlapping white sheet (upper-left)
    rrect(3, 2, 12, 15, 2, "f");
    rrect(4, 3, 10, 13, 1, "p2");
    rect(6, 5, 6, 1, "p1");
    rect(6, 8, 5, 1, "p1");
    // Front overlapping white sheet (lower-right)
    const fx = 7 + dx, fy = 6 + dy;
    rrect(fx, fy, 13, 15, 2, "f");
    rrect(fx + 1, fy + 1, 11, 13, 1, "w");
    rect(fx + 2, fy + 13, 9, 1, "p2");
    if (showCheck) {
      const cx = fx + 6, cy = fy + 8;
      px(cx - 2, cy, "g2"); px(cx - 1, cy + 1, "g1"); px(cx, cy, "g2"); px(cx + 1, cy - 1, "g2"); px(cx + 2, cy - 2, "g2");
      px(cx - 2, cy - 1, "g3"); px(cx + 2, cy - 3, "g3");
    } else {
      rect(fx + 3, fy + 4, 7, 1, "f");
      rect(fx + 3, fy + 7, 7, 1, "p1");
      rect(fx + 3, fy + 10, 5, 1, "p1");
    }
    flush();
    return canvas;
  };
})();
return copy_clipboard_8bit;
},
function(){
const markdown_doc_8bit = (() => {
  // マークダウン文書 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {f:"#7c8eb2",p1:"#b0c0dc",p2:"#e2ecf8",w:"#ffffff",b1:"#144aae",b2:"#308ef4",b3:"#7ed0ff"};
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
    let ay = 0, lit = false;
    if (u >= 0.18 && u < 0.44) ay = Math.round(Math.sin(((u - 0.18) / 0.26) * Math.PI) * 2);
    else if (u >= 0.44 && u < 0.68) lit = true;
    // Tall white dog-eared document sheet
    rrect(5, 2, 14, 20, 2, "f");
    rrect(6, 3, 12, 18, 1, "w");
    rect(7, 19, 10, 1, "p2");
    // Folded top-right corner
    rect(15, 3, 3, 3, "p2");
    px(17, 3, "f"); px(15, 5, "p1"); px(16, 5, "p1");
    // Bold blue downward arrow centered
    rect(10, 6 + ay, 4, 5, "b2");
    rect(10, 6 + ay, 1, 5, "b3");
    rect(13, 6 + ay, 1, 5, "b1");
    for (let r = 0; r < 4; r++) {
      const hw = 4 - r;
      rect(12 - hw, 10 + ay + r, hw * 2, 1, "b2");
      px(12 - hw, 10 + ay + r, "b3"); px(12 + hw - 1, 10 + ay + r, "b1");
    }
    // Bottom two short horizontal bars
    rect(8, 16, 8, 1, lit ? "b3" : "b2");
    rect(8, 18, 6, 1, lit ? "b2" : "f");
    if (lit) { px(8, 16, "w"); px(9, 16, "w"); }
    flush();
    return canvas;
  };
})();
return markdown_doc_8bit;
},
function(){
const json_braces_8bit = (() => {
  // JSONデータ 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {t1:"#127076",t2:"#22b6b2",t3:"#7eece2",o1:"#b64a12",o2:"#f68424",o3:"#ffcc76",b1:"#144aae",b2:"#308ef4",b3:"#86d4ff",y1:"#c48410",y2:"#ffd02a",y3:"#fff69e",w:"#ffffff"};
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
    let sp = 0;
    if (u < 0.35) sp = Math.round(ease(u / 0.35));
    else if (u < 0.65) sp = 1;
    else sp = Math.round(1 - ease((u - 0.65) / 0.35));
    const activeDot = Math.floor(u * 3) % 3;
    // Left teal curly brace
    const lx = 6 - sp;
    rect(lx, 4, 2, 2, "t2"); px(lx + 1, 4, "t3"); px(lx + 2, 4, "t2");
    rect(lx - 1, 6, 2, 4, "t2"); px(lx - 1, 6, "t3");
    rect(lx - 2, 10, 2, 3, "t2"); px(lx - 2, 10, "t3");
    rect(lx - 1, 13, 2, 4, "t2");
    rect(lx, 17, 2, 2, "t1"); px(lx + 2, 18, "t1");
    // Right teal curly brace
    const rx = 16 + sp;
    rect(rx, 4, 2, 2, "t2"); px(rx - 1, 4, "t3"); px(rx, 4, "t3");
    rect(rx + 1, 6, 2, 4, "t2");
    rect(rx + 2, 10, 2, 3, "t2"); px(rx + 3, 12, "t1");
    rect(rx + 1, 13, 2, 4, "t1");
    rect(rx, 17, 2, 2, "t1"); px(rx - 1, 18, "t1");
    // 3 vertically stacked colored round dots
    const dots = [
      [6.5, ["o1", "o2", "o3"]],
      [11.5, ["b1", "b2", "b3"]],
      [16.5, ["y1", "y2", "y3"]]
    ];
    dots.forEach(([dy, c], i) => {
      const lit = i === activeDot;
      disc(11.5, dy, lit ? 2.2 : 1.9, lit ? 2.2 : 1.9, c[0]);
      disc(11.5, dy, 1.5, 1.5, lit ? "w" : c[1]);
      if (!lit) px(11, dy - 1, c[2]);
      else { px(11, dy - 1, "w"); px(12, dy, c[2]); }
    });
    flush();
    return canvas;
  };
})();
return json_braces_8bit;
},
function(){
const csv_export_8bit = (() => {
  // 表データ書き出し 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {f:"#7ec49a",p1:"#baeeca",p2:"#e8f4ee",w:"#ffffff",g1:"#126c44",g2:"#2ac470",g3:"#86f4ae"};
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
    const dart = (u >= 0.25 && u < 0.72) ? Math.sin(((u - 0.25) / 0.47) * Math.PI) : 0;
    const ad = Math.round(dart * 2);
    const activeRow = Math.floor(u * 4) % 4;
    // White spreadsheet table sheet with green grid lines
    rrect(2, 4, 15, 16, 2, "f");
    rrect(3, 5, 13, 14, 1, "w");
    // Header strip
    rect(3, 5, 13, 3, "p1");
    // Active sweeping data row
    if (activeRow > 0) rect(3, 5 + activeRow * 3, 13, 3, "p2");
    // Grid lines
    for (let r = 1; r <= 3; r++) rect(3, 5 + r * 3, 13, 1, "f");
    rect(7, 5, 1, 14, "f"); rect(12, 5, 1, 14, "f");
    // Header pill ticks
    rect(4, 6, 2, 1, "g1"); rect(9, 6, 2, 1, "g1");
    // Bold vivid green export arrow shooting diagonally up-right
    const sx = 12 + ad, sy = 14 - ad;
    line(sx, sy, Math.min(20, sx + 5), Math.max(3, sy - 5), "g1");
    line(sx, sy - 1, Math.min(20, sx + 5), Math.max(3, sy - 6), "g2");
    px(sx + 1, sy - 2, "g3");
    // Arrowhead
    const hx = Math.min(20, sx + 6), hy = Math.max(3, sy - 6);
    poly([[hx, hy], [hx - 5, hy], [hx, hy + 5]], "g1");
    poly([[hx - 1, hy + 1], [hx - 4, hy + 1], [hx - 1, hy + 4]], "g2");
    px(hx - 1, hy + 1, "g3"); px(hx - 2, hy + 1, "w");
    flush();
    return canvas;
  };
})();
return csv_export_8bit;
},
function(){
const thread_reply_8bit = (() => {
  // スレッド返信 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#144aae",b2:"#308ef4",b3:"#7ed0ff",c1:"#1884bc",c2:"#44ccf8",c3:"#a4eeff",g:"#94a4c2",w:"#ffffff"};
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
    const up = (u + 0.35) % 1;
    let sc = 1, byOff = 0;
    if (up < 0.22) {
      const k = ease(up / 0.22);
      sc = 0.4 + 0.6 * k; byOff = -Math.round(Math.sin(k * Math.PI));
    } else if (up >= 0.72) {
      sc = Math.max(0.25, 1 - ease((up - 0.72) / 0.28) * 0.75);
    }
    // Thin gray L-shaped connector line
    line(5, 10, 5, 17, "g");
    line(5, 17, 10, 17, "g");
    // Top large blue rounded speech bubble
    rrect(3, 3, 17, 8, 3, "b1");
    rrect(4, 3, 15, 6, 2, "b2");
    rect(5, 3, 13, 1, "b3");
    rect(6, 5, 9, 1, "w");
    rect(6, 7, 6, 1, "b3");
    // Lower cyan reply speech bubble appearing & bouncing
    if (sc > 0.35) {
      const bw = Math.max(6, Math.round(12 * sc));
      const bh = Math.max(4, Math.round(7 * sc));
      const bx = 15 - Math.round(bw / 2);
      const by = 16 - Math.round(bh / 2) + byOff;
      rrect(bx, by, bw, bh, 2, "c1");
      rrect(bx + 1, by, bw - 2, bh - 1, 1, "c2");
      rect(bx + 2, by, bw - 4, 1, "c3");
      if (sc > 0.75) { rect(bx + 2, by + 2, bw - 5, 1, "w"); rect(bx + 2, by + 4, Math.max(2, bw - 7), 1, "c3"); }
    }
    flush();
    return canvas;
  };
})();
return thread_reply_8bit;
},
function(){
const emoji_react_8bit = (() => {
  // リアクション追加 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {y1:"#c47610",y2:"#ffcc24",y3:"#ffee76",e:"#4e2a18",ch:"#ff9476",b1:"#144aae",b2:"#308ef4",b3:"#7ed0ff",r1:"#a81830",r2:"#ee304c",r3:"#ff98a4",w:"#ffffff"};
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
    const pop = u >= 0.14 && u < 0.36 ? Math.sin(((u - 0.14) / 0.22) * Math.PI) : 0;
    const hT = (u >= 0.22 && u < 0.90) ? (u - 0.22) / 0.68 : -1;
    // Yellow round smiley face
    const cx = 10, cy = 13.5;
    disc(cx, cy + 0.5, 6.8, 6.8, "y1");
    disc(cx, cy, 6.5, 6.3, "y2");
    for (let y = 7; y <= 12; y++) {
      for (let x = 4; x <= 16; x++) {
        const d = Math.hypot((x - cx) / 6.3, (y - cy) / 6.1);
        if (d <= 0.95 && d >= 0.72 && y < 11) px(x, y, "y3");
      }
    }
    px(6, 9, "w");
    // Cute solid dark eyes, rosy blush cheeks, curved smile
    rect(7, 11, 2, 2, "e"); rect(12, 11, 2, 2, "e");
    rect(5, 13, 2, 1, "ch"); rect(14, 13, 2, 1, "ch");
    px(7, 15, "e"); px(8, 16, "e"); px(9, 16, "e"); px(10, 16, "e"); px(11, 16, "e"); px(12, 15, "e");
    // Blue circular plus badge overlapping upper right
    const bx = 16.5, by = 6.5 - Math.round(pop);
    disc(bx, by, 3.8, 3.8, "b1");
    disc(bx, by - 0.2, 3.2, 3.2, "b2");
    px(15, by - 2, "b3");
    rect(bx - 1, by, 3, 1, "w"); rect(bx, by - 1, 1, 3, "w");
    // Floating red heart drifting up on right side
    if (hT >= 0 && hT < 0.95) {
      const hx = Math.round(19 + Math.sin(hT * Math.PI * 2) * 0.8);
      const hy = Math.round(18 - hT * 10);
      px(hx - 1, hy - 1, "r2"); px(hx + 1, hy - 1, "r2");
      px(hx - 1, hy, "r2"); px(hx, hy, "r2"); px(hx + 1, hy, "r1");
      px(hx, hy + 1, "r1"); px(hx - 1, hy - 1, "r3");
    }
    flush();
    return canvas;
  };
})();
return emoji_react_8bit;
},
function(){
const live_presence_8bit = (() => {
  // オンライン稼働中 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {g1:"#0e6c44",g2:"#1cc470",g3:"#70f2a2",g4:"#acfacc",w:"#ffffff"};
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
    const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 2);
    const cx = 11.5, cy = 11.5;
    // Two staggered expanding thin pale green ripple rings
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const r = 4.8 + p * 4.7;
      if (p < 0.62) {
        for (let i = 0; i < 44; i++) {
          const a = i / 44 * Math.PI * 2;
          px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, p < 0.3 ? "g3" : "g4");
        }
      } else {
        for (let s = 0; s < 8; s++) {
          const a0 = s * Math.PI / 4 + 0.1;
          for (let j = 0; j < 2; j++) {
            const a = a0 + j * 0.18;
            px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "g4");
          }
        }
      }
    }
    // Emerald green pulsing core sphere
    const cr = 3.9 + pulse * 0.4;
    disc(cx, cy + 0.4, cr, cr, "g1");
    disc(cx, cy, cr - 0.5, cr - 0.5, "g2");
    disc(cx - 0.8, cy - 0.8, 1.8, 1.8, "g3");
    px(cx - 1, cy - 1, "w");
    flush();
    return canvas;
  };
})();
return live_presence_8bit;
},
function(){
const multi_cursor_8bit = (() => {
  // 共同編集カーソル 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#144aae",b2:"#308ef4",b3:"#86d4ff",o1:"#b64a12",o2:"#f68424",o3:"#ffc666",w:"#ffffff"};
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
    if (u < 0.42) k = ease(u / 0.42);
    else if (u < 0.56) k = 1;
    else if (u < 0.96) k = 1 - ease((u - 0.56) / 0.40);
    // Hand-crafted crisp diagonal arrow cursor bitmaps (8x8)
    const blueCur = [
      ".....111",
      "...113w1",
      ".112221.",
      "122221..",
      ".11221..",
      "..1221..",
      "..1121..",
      "...11..."
    ];
    const orangeCur = [
      "...11...",
      "..1211..",
      "..1221..",
      "..12211.",
      ".1222221",
      ".122211.",
      "1w311...",
      "111....."
    ];
    function stamp(rows, x0, y0, c1, c2, c3) {
      for (let j = 0; j < rows.length; j++) {
        for (let i = 0; i < rows[j].length; i++) {
          const ch = rows[j][i];
          if (ch === ".") continue;
          px(x0 + i, y0 + j, ch === "1" ? c1 : ch === "2" ? c2 : ch === "3" ? c3 : "w");
        }
      }
    }
    // Offset slightly perpendicular to diagonal so both cursors stay crisp as they cross!
    const bx = Math.round(3 + k * 6);
    const by = Math.round(13 - k * 6 - Math.sin(k * Math.PI) * 2);
    const ox = Math.round(13 - k * 6);
    const oy = Math.round(3 + k * 6 + Math.sin(k * Math.PI) * 2);
    if (k > 0.1 && k < 0.92) {
      px(bx, by + 8, "b3");
      px(ox + 7, oy - 1, "o3");
    }
    stamp(orangeCur, ox + 1, oy + 1, "o1", "o2", "o3");
    stamp(blueCur, bx - 1, by - 1, "b1", "b2", "b3");
    flush();
    return canvas;
  };
})();
return multi_cursor_8bit;
},
function(){
const empty_state_box_8bit = (() => {
  // データ未登録表示 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {g0:"#3e4862",g1:"#707e9a",g2:"#9eb0cc",g3:"#ccdaee",g4:"#eaf2fc",w:"#ffffff"};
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
    const rock = Math.round(Math.sin(u * Math.PI * 2) * 0.6);
    const rx = rock;
    // 3 small floating puff dots drifting upward out of box mouth
    for (let i = 0; i < 3; i++) {
      const p = (u + i * 0.33) % 1;
      const fx = Math.round(8 + i * 3 + Math.sin(p * Math.PI * 2));
      const fy = Math.round(9 - p * 6);
      if (p < 0.88 && fy >= 3) {
        px(fx, fy, "g2"); px(fx + 1, fy, "g1");
        if (p < 0.55 && fy >= 4) { px(fx, fy - 1, "w"); }
      }
    }
    // Crisp 3/4 empty pale blue-gray open box (span x:3..20 => occ <=83%!)
    poly([[4 + rx, 11], [12 + rx, 8], [19 + rx, 11], [12 + rx, 14]], "g0");
    // Back angled flaps
    poly([[4 + rx, 11], [3 + rx, 8], [10 + rx, 7], [12 + rx, 8]], "g3");
    poly([[12 + rx, 8], [14 + rx, 7], [20 + rx, 8], [19 + rx, 11]], "g2");
    line(3 + rx, 8, 10 + rx, 7, "g1"); line(14 + rx, 7, 20 + rx, 8, "g1");
    // Crisp front cube faces
    for (let y = 11; y <= 17; y++) {
      for (let x = 4; x <= 11; x++) {
        const yOff = Math.floor((x - 4) * 3 / 8);
        px(x + rx, y + yOff, x === 4 || y === 17 ? "g2" : "g4");
      }
      for (let x = 12; x <= 19; x++) {
        const yOff = Math.floor((19 - x) * 3 / 8);
        px(x + rx, y + yOff, x === 19 || y === 17 ? "g0" : "g2");
      }
    }
    line(4 + rx, 11, 11 + rx, 14, "w");
    line(12 + rx, 14, 19 + rx, 11, "g3");
    line(11 + rx, 14, 11 + rx, 20, "g1");
    line(12 + rx, 14, 12 + rx, 20, "g3");
    flush();
    return canvas;
  };
})();
return empty_state_box_8bit;
},
function(){
const onboarding_tour_8bit = (() => {
  // チュートリアル案内 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {g1:"#94a4c2",g2:"#bac6dc",g3:"#d4e0f2",w:"#ffffff",c1:"#1884c4",c2:"#44ccf8",c3:"#a4eeff",r1:"#a8182a",r2:"#ea3042",r3:"#ff868e"};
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
    let sx = 5, flagPop = 0;
    if (u < 0.25) sx = 5;
    else if (u < 0.42) sx = Math.round(5 + ease((u - 0.25) / 0.17) * 6);
    else if (u < 0.56) sx = 11;
    else if (u < 0.72) sx = Math.round(11 + ease((u - 0.56) / 0.16) * 7);
    else if (u < 0.90) { sx = 18; flagPop = Math.sin(((u - 0.72) / 0.18) * Math.PI); }
    else sx = Math.round(18 - ease((u - 0.90) / 0.10) * 13);
    // Horizontal connecting rail bar
    rect(5, 14, 13, 3, "g2");
    rect(5, 14, 13, 1, "g3");
    // 3 white circular step dots
    for (const dx of [5, 11.5, 18]) {
      disc(dx, 15.5, 2.3, 2.3, "g1");
      disc(dx, 15.2, 1.7, 1.7, "w");
    }
    // Red pennant flag above right step dot
    const fy = 4 - Math.round(flagPop * 1.5);
    const wave = Math.round(Math.sin(u * Math.PI * 6) * (flagPop > 0.1 ? 1.0 : 0.4));
    rect(18, fy, 1, 13 - fy, "g1");
    px(18, fy, "r3");
    poly([[18, fy + 1], [12, fy + 3 + wave], [18, fy + 6]], "r1");
    poly([[18, fy + 1], [13, fy + 3 + wave], [18, fy + 5]], "r2");
    line(18, fy + 1, 13, fy + 3 + wave, "r3");
    // Glowing cyan spotlight ring sliding across the 3 dots
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2;
      px(sx + Math.cos(a) * 3.4, 15.5 + Math.sin(a) * 3.4, flagPop > 0.25 ? "c3" : "c2");
    }
    disc(sx, 15.5, 2.1, 2.1, "c1");
    disc(sx, 15.3, 1.5, 1.5, flagPop > 0.25 ? "w" : "c3");
    flush();
    return canvas;
  };
})();
return onboarding_tour_8bit;
}
]);
