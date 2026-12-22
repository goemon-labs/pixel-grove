window.pixelBatch("3931-8bit",[
function(){
const oauth_connect_8bit = (() => {
  // 外部アカウント連携 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#144aae",b2:"#308ef4",b3:"#7ed0ff",g1:"#126c44",g2:"#2ac470",g3:"#86f4b2",y1:"#cc8e18",y2:"#ffd444",w:"#ffffff"};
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
    const pT = u < 0.56 ? u / 0.56 : -1;
    const endGlow = u >= 0.58 && u < 0.86;
    // Center opposing blue arrows
    rect(9, 9, 6, 1, "b2"); px(15, 9, "b1"); px(14, 8, "b3"); px(14, 10, "b1");
    rect(9, 14, 6, 1, "b2"); px(8, 14, "b1"); px(9, 13, "b3"); px(9, 15, "b1");
    if (pT >= 0) {
      px(Math.round(9 + pT * 5), 9, "w");
      px(Math.round(14 - pT * 5), 14, "w");
    }
    // Left blue person circle badge
    disc(5.5, 11.5, 4.4, 4.4, endGlow ? "b3" : "b1");
    disc(5.5, 11.2, 3.8, 3.8, endGlow ? "b3" : "b2");
    disc(5.5, 9.8, 1.4, 1.4, "w");
    for (let y = 12; y <= 14; y++) for (let x = 3; x <= 8; x++) if (Math.hypot((x - 5.5) / 2.6, (y - 14.5) / 2.5) <= 1) px(x, y, "w");
    // Right green shield badge with golden key emblem
    const sx = 18;
    const sc = endGlow ? "g3" : "g2", sd = endGlow ? "g2" : "g1";
    rect(sx - 4, 7, 8, 6, sc);
    rect(sx - 3, 13, 6, 2, sc);
    rect(sx - 2, 15, 4, 1, sd);
    rect(sx - 1, 16, 2, 1, sd);
    rect(sx - 3, 7, 6, 1, endGlow ? "w" : "g3");
    // Tiny golden keyhole inside shield
    rect(sx - 1, 9, 2, 2, "y2"); px(sx - 1, 9, "y1");
    rect(sx - 1, 11, 2, 2, "y1"); px(sx, 11, "y2");
    flush();
    return canvas;
  };
})();
return oauth_connect_8bit;
},
function(){
const privacy_incognito_8bit = (() => {
  // シークレット閲覧 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {d0:"#0e0e18",d1:"#1c1e2c",d2:"#30364a",d3:"#58607e",d4:"#8a94b2",w:"#ffffff",g:"#2a3a56",r:"#6088b2",p:"#c4d2e8"};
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
    const dip = u < 0.35 ? ease(u / 0.35) : (u < 0.65 ? 1 : 1 - ease((u - 0.65) / 0.35));
    const hy = Math.round(dip);
    const glintX = (u >= 0.25 && u < 0.72) ? ((u - 0.25) / 0.47) * 20 + 2 : -99;
    // White divider bar beneath hat
    rect(3, 11, 18, 2, "w");
    rect(4, 12, 16, 1, "p");
    // Pair of round dark spectacles lenses
    rect(9, 16, 6, 1, "d1");
    for (const lx of [6.5, 16.5]) {
      disc(lx, 16.5, 3.6, 3.6, "d0");
      disc(lx, 16.5, 2.7, 2.7, "g");
      px(lx - 1, 15, "r");
      if (glintX > -10) {
        for (let y = 14; y <= 19; y++) {
          for (let x = Math.round(lx - 2); x <= Math.round(lx + 2); x++) {
            if (Math.hypot(x - lx, y - 16.5) <= 2.6 && Math.abs((x + (y - 16)) - glintX) < 1.1) px(x, y, "w");
          }
        }
      }
    }
    // Stylish black fedora hat dipping slightly down
    disc(11.5, 9 + hy, 9.2, 2.0, "d1");
    rect(3, 9 + hy, 18, 1, "d2");
    rrect(6, 3 + hy, 11, 6, 2, "d1");
    rect(7, 3 + hy, 9, 1, "d3");
    rect(7, 4 + hy, 4, 3, "d2");
    // Crown ribbon band
    rect(6, 7 + hy, 11, 2, "d4");
    rect(6, 7 + hy, 11, 1, "d3");
    flush();
    return canvas;
  };
})();
return privacy_incognito_8bit;
},
function(){
const cookie_consent_8bit = (() => {
  // クッキー設定 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {c1:"#442416",c2:"#703e1c",c3:"#ac6a30",c4:"#da9e56",c5:"#f6cc8a",g1:"#126c44",g2:"#2ac470",g3:"#90fab8",w:"#ffffff"};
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
    const tilt = Math.sin(u * Math.PI * 2) * 0.08;
    const pop = u >= 0.36 && u < 0.60 ? Math.sin(((u - 0.36) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.42 && u < 0.54;
    const cx = 10.5, cy = 11.5;
    // Bite-taken cookie body
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const ang = Math.atan2(y - cy, x - cx) + tilt;
        const d = Math.hypot(x - cx, y - cy);
        const edgeR = 8.1 + Math.sin(ang * 7) * 0.4;
        if (d > edgeR) continue;
        if (Math.hypot(x - 16, y - 5.5) < 3.6) continue;
        if (Math.hypot(x - 13, y - 3.5) < 2.2) continue;
        let c = "c3";
        if (d > edgeR - 1.2 && (x > cx || y > cy)) c = "c2";
        else if (x + y < cx + cy - 2) c = "c4";
        if (d < edgeR - 1.4 && x < cx - 2 && y < cy - 2) c = "c5";
        px(x, y, c);
      }
    }
    // Crumbs near bite
    px(17, 3, "c3"); px(19, 6, "c4");
    // Chocolate chips rotating gently
    const chips = [[-3, -2], [0, -3], [-4, 2], [0, 1], [-2, 5], [2, 3]];
    for (const [ox, oy] of chips) {
      const rx = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt);
      const ry = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);
      rect(rx, ry, 2, 2, "c1"); px(rx, ry, "c2");
    }
    // Lower-right green check shield (keep emerald edge during flash!)
    const sx = 17, sy = 16 - Math.round(pop * 1.5);
    const sc = flash ? "w" : "g2", sd = flash ? "g2" : "g1";
    if (flash) {
      rect(sx - 5, sy - 4, 10, 5, "g2");
      rect(sx - 4, sy + 1, 8, 2, "g2");
      rect(sx - 3, sy + 3, 6, 1, "g1");
      rect(sx - 2, sy + 4, 4, 1, "g1");
      rect(sx - 4, sy - 5, 8, 1, "g2");
    }
    rect(sx - 4, sy - 4, 8, 5, sc);
    rect(sx - 3, sy + 1, 6, 2, sc);
    rect(sx - 2, sy + 3, 4, 1, sd);
    rect(sx - 1, sy + 4, 2, 1, sd);
    rect(sx - 3, sy - 4, 6, 1, "g3");
    const cc = flash ? "g1" : "w";
    px(sx - 2, sy, cc); px(sx - 1, sy + 1, cc); px(sx, sy, cc); px(sx + 1, sy - 1, cc); px(sx + 2, sy - 2, cc);
    flush();
    return canvas;
  };
})();
return cookie_consent_8bit;
},
function(){
const seat_license_8bit = (() => {
  // ユーザー席数管理 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#144aae",b2:"#308ef4",b3:"#7ed0ff",c1:"#1884bc",c2:"#44ccf8",c3:"#a4eeff",w:"#ffffff"};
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
    let appear = 0;
    if (u >= 0.16 && u < 0.42) appear = ease((u - 0.16) / 0.26);
    else if (u >= 0.42 && u < 0.70) appear = 1;
    else if (u >= 0.70 && u < 0.92) appear = 1 - ease((u - 0.70) / 0.22);
    const lit = u >= 0.42 && u < 0.62;
    function person(cx, c1, c2, c3, sc) {
      disc(cx, 8, 2.3 * sc, 2.3 * sc, c1);
      disc(cx - 0.2, 7.8, 1.8 * sc, 1.8 * sc, c2);
      px(cx - 1, 7, c3);
      for (let y = 11; y <= 17; y++) {
        for (let x = Math.round(cx - 3.5); x <= Math.round(cx + 3.5); x++) {
          if (Math.hypot((x - cx) / (2.9 * sc), (y - 16.5) / (5.2 * sc)) <= 1) {
            px(x, y, x < cx ? c3 : x > cx + 1 ? c1 : c2);
          }
        }
      }
    }
    person(5.5, "b1", "b2", "b3", 1);
    person(11.5, "b1", "b2", "b3", 1);
    // Right dashed empty seat frame
    for (let x = 15; x <= 21; x++) {
      if (x % 2 === 1) { px(x, 4, "c1"); px(x, 19, "c1"); }
    }
    for (let y = 4; y <= 19; y++) {
      if (y % 2 === 0) { px(15, y, "c1"); px(21, y, "c1"); }
    }
    if (appear > 0.2) person(18, "c1", lit ? "c3" : "c2", "w", Math.min(1, appear));
    if (lit) { px(18, 3, "w"); px(22, 6, "c3"); }
    flush();
    return canvas;
  };
})();
return seat_license_8bit;
},
function(){
const usage_quota_8bit = (() => {
  // 利用上限ゲージ 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {n1:"#1a264c",n2:"#3a4e80",g1:"#167c48",g2:"#30cc74",g3:"#86f4ae",y1:"#c48810",y2:"#ffd02a",y3:"#fff48e",o1:"#b64212",o2:"#f67822",o3:"#ffc466",w:"#ffffff"};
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
    let k = 0, orangeFlash = false;
    if (u < 0.45) k = ease(u / 0.45);
    else if (u < 0.68) { k = 1; orangeFlash = true; }
    else if (u < 0.94) k = 1 - ease((u - 0.68) / 0.26);
    const cx = 11.5, cy = 17.5;
    // Semicircular gauge arch segments (green, yellow, orange)
    for (let y = 6; y <= 18; y++) {
      for (let x = 2; x <= 21; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < 5.0 || d > 9.4 || y > cy) continue;
        const a = Math.atan2(y - cy, x - cx);
        let c;
        if (a < -2.08) c = d > 8.1 ? "g3" : d < 6.0 ? "g1" : "g2";
        else if (a < -1.06) c = d > 8.1 ? "y3" : d < 6.0 ? "y1" : "y2";
        else c = orangeFlash ? (d > 8.1 ? "w" : "o3") : (d > 8.1 ? "o3" : d < 6.0 ? "o1" : "o2");
        px(x, y, c);
      }
    }
    // Base bar lip under arch
    rect(2, 18, 20, 2, "n1");
    rect(3, 18, 18, 1, "n2");
    // Clean sharp dark navy pointer needle + pivot cap
    const nAng = -Math.PI + 0.22 + k * (Math.PI - 0.44);
    line(cx, cy, cx + Math.cos(nAng) * 7.6, cy + Math.sin(nAng) * 7.6, "n1");
    disc(cx, cy, 2.2, 2.2, "n1");
    disc(cx, cy - 0.3, 1.3, 1.3, "n2");
    px(cx - 1, cy - 1, "w");
    if (orangeFlash) { px(20, 10, "w"); px(21, 13, "o3"); }
    flush();
    return canvas;
  };
})();
return usage_quota_8bit;
},
function(){
const checkout_pay_8bit = (() => {
  // ワンクリック決済 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {n0:"#0e142c",n1:"#18244a",n2:"#2a3c74",n3:"#4e68a4",y1:"#cc8414",y2:"#ffcc2a",y3:"#fff48a",g1:"#126c44",g2:"#2ac470",g3:"#90fab8",w:"#ffffff"};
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
    const pop = u >= 0.28 && u < 0.52 ? Math.sin(((u - 0.28) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.34 && u < 0.48;
    const dy = -Math.round(pop);
    // Dark navy 3D credit card (shifted slightly left for clean bolt room)
    rrect(2, 8 + dy, 16, 12, 2, "n1");
    rrect(3, 9 + dy, 14, 10, 1, "n2");
    rect(3, 9 + dy, 13, 1, "n3");
    // Magnetic stripe
    rect(3, 11 + dy, 14, 2, "n0");
    // Gold EMV chip
    rect(5, 14 + dy, 3, 2, "y2"); px(5, 14 + dy, "y3"); px(7, 15 + dy, "y1");
    // Subtle card dash bars
    rect(5, 17 + dy, 4, 1, "n3"); rect(10, 17 + dy, 4, 1, "n3");
    // Upper-right green circular check badge
    const bx = 16.5, by = 6.5;
    disc(bx, by, 3.8, 3.8, flash ? "g3" : "g1");
    disc(bx, by, 3.1, 3.1, flash ? "g3" : "g2");
    px(14, 7, "w"); px(15, 8, "w"); px(16, 7, "w"); px(17, 6, "w"); px(18, 5, "w");
    // Crisp pixel-art yellow lightning bolt right side
    const bmap = [
      "..111",
      ".1231",
      "12221",
      ".1221",
      "..121",
      "..11."
    ];
    for (let j = 0; j < bmap.length; j++) {
      for (let i = 0; i < bmap[j].length; i++) {
        const ch = bmap[j][i];
        if (ch === ".") continue;
        px(17 + i, 12 + j, ch === "1" ? (flash ? "y2" : "y1") : ch === "2" ? (flash ? "w" : "y2") : "w");
      }
    }
    flush();
    return canvas;
  };
})();
return checkout_pay_8bit;
},
function(){
const refund_return_8bit = (() => {
  // 返金・キャンセル 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#1244a2",b2:"#2c88f2",b3:"#7cd0ff",y1:"#ba6c10",y2:"#ffc026",y3:"#ffe86c",y4:"#fffcd8"};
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
    const rot = -u * Math.PI * 2;
    const flip = Math.cos(u * Math.PI * 2);
    const rx = Math.max(1.2, Math.abs(flip) * 4.2);
    const cx = 11.5, cy = 11.5;
    // Outer vivid blue counter-clockwise circular arrow
    const a0 = rot + 0.55, a1 = a0 + 4.95;
    for (let i = 0; i <= 42; i++) {
      const a = a0 + (a1 - a0) * (i / 42);
      disc(cx + Math.cos(a) * 8.1, cy + Math.sin(a) * 8.1 + 0.3, 1.3, 1.3, "b1");
    }
    for (let i = 0; i <= 42; i++) {
      const a = a0 + (a1 - a0) * (i / 42);
      disc(cx + Math.cos(a) * 8.1, cy + Math.sin(a) * 8.1, 1.15, 1.15, "b2");
      if (Math.sin(a) < 0) px(cx + Math.cos(a) * 8.7, cy + Math.sin(a) * 8.7, "b3");
    }
    // Bold CCW arrowhead at a0
    const tipX = cx + Math.cos(a0 - 0.34) * 8.1, tipY = cy + Math.sin(a0 - 0.34) * 8.1;
    const inX = cx + Math.cos(a0 + 0.14) * 5.6, inY = cy + Math.sin(a0 + 0.14) * 5.6;
    const outX = cx + Math.cos(a0 + 0.14) * 10.6, outY = cy + Math.sin(a0 + 0.14) * 10.6;
    poly([[tipX, tipY], [inX, inY], [outX, outY]], "b1");
    poly([[cx + Math.cos(a0 - 0.25) * 8.1, cy + Math.sin(a0 - 0.25) * 8.1], [cx + Math.cos(a0 + 0.08) * 6.3, cy + Math.sin(a0 + 0.08) * 6.3], [cx + Math.cos(a0 + 0.08) * 9.9, cy + Math.sin(a0 + 0.08) * 9.9]], "b3");
    // Central flipping golden coin
    disc(cx + 0.5, cy, rx + 0.6, 4.7, "y1");
    disc(cx, cy, rx, 4.5, "y2");
    if (rx > 2.2) {
      disc(cx - 0.5, cy - 0.8, rx * 0.65, 2.8, "y3");
      px(cx - 1, cy - 2, "y4");
    } else {
      rect(cx, cy - 3, 1, 6, "y4");
    }
    flush();
    return canvas;
  };
})();
return refund_return_8bit;
},
function(){
const verified_check_8bit = (() => {
  // 公式認証バッジ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#166cc4",b2:"#36aef8",b3:"#86daff",b4:"#c4f2ff",w:"#ffffff"};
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
    const rot = Math.sin(u * Math.PI * 2) * 0.12;
    const glintPos = (u >= 0.25 && u < 0.72) ? ((u - 0.25) / 0.47) * 20 - 2 : -99;
    const cx = 10.5, cy = 10.5;
    // 12-petal scalloped sky-blue rosette seal
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const ang = Math.atan2(y - cy, x - cx) + rot;
        const d = Math.hypot(x - cx, y - cy);
        const rr = 7.4 + Math.abs(Math.cos(ang * 6)) * 1.45;
        if (d > rr) continue;
        let c = "b2";
        if (d > rr - 1.2 && y > cy + 1) c = "b1";
        else if (d > rr - 1.4 && y < cy - 1 && x < cx + 2) c = "b3";
        else if (d < 6.2 && d > 5.2 && y < cy) c = "b3";
        if (glintPos > -10 && Math.abs((x + (20 - y) * 0.65) - glintPos) < 1.5) c = "b4";
        px(x, y, c);
      }
    }
    // Bold crisp pure white checkmark
    const ck = [[6, 11], [7, 12], [8, 13], [9, 14], [10, 13], [11, 12], [12, 11], [13, 10], [14, 9], [15, 8]];
    for (const [x, y] of ck) px(x, y + 1, "b1");
    for (const [x, y] of ck) { px(x, y, "w"); px(x, y - 1, "w"); }
    flush();
    return canvas;
  };
})();
return verified_check_8bit;
},
function(){
const bento_layout_8bit = (() => {
  // ベントーグリッド 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#1444a2",b2:"#2c84ec",b3:"#70c6ff",b4:"#c4f0ff",w:"#ffffff"};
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
    const step = Math.floor(u * 4);
    function tile(x, y, w, h, idx) {
      const lit = step === idx;
      rrect(x, y, w, h, 2, lit ? "b2" : "b1");
      rrect(x, y, w, h - 1, 2, lit ? "b3" : "b2");
      rect(x + 1, y, w - 2, 1, lit ? "w" : "b3");
      px(x + 1, y + 1, lit ? "w" : "b4");
      // Subtle inner detail pill lines
      if (idx === 0) {
        rect(x + 2, y + 4, 3, 2, lit ? "w" : "b4");
        rect(x + 2, y + 8, 3, 1, lit ? "b4" : "b3");
      } else if (idx === 1) {
        rect(x + 2, y + 3, 6, 2, lit ? "w" : "b4");
      } else {
        rect(x + 1, y + 4, 2, 1, lit ? "w" : "b4");
      }
    }
    tile(3, 3, 7, 18, 0);
    tile(12, 3, 9, 8, 1);
    tile(12, 13, 4, 8, 2);
    tile(17, 13, 4, 8, 3);
    flush();
    return canvas;
  };
})();
return bento_layout_8bit;
},
function(){
const dropzone_upload_8bit = (() => {
  // ドラッグ＆ドロップ領域 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {c1:"#1884c4",c2:"#44c8f8",c3:"#9eecff",p:"#cceeff",f:"#7688ae",p1:"#b6c4de",p2:"#e2ecf8",w:"#ffffff"};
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
    let fy = 2, landed = false;
    if (u < 0.36) fy = Math.round(2 + ease(u / 0.36) * 7);
    else if (u < 0.68) { fy = 9; landed = true; }
    else if (u < 0.92) fy = Math.round(9 - ease((u - 0.68) / 0.24) * 7);
    const dashOff = Math.floor(t / 4);
    if (landed) rrect(4, 7, 16, 13, 2, "p");
    // Dashed cyan rounded dropzone frame
    for (let x = 3; x <= 20; x++) {
      if ((x + dashOff) % 4 < 2) {
        px(x, 6, landed ? "c2" : "c1"); px(x, 7, "c3");
        px(x, 20, landed ? "c2" : "c1"); px(x, 19, "c3");
      }
    }
    for (let y = 6; y <= 20; y++) {
      if ((y + dashOff) % 4 < 2) {
        px(3, y, landed ? "c2" : "c1"); px(4, y, "c3");
        px(20, y, landed ? "c2" : "c1"); px(19, y, "c3");
      }
    }
    for (const [cx, cy] of [[3, 6], [20, 6], [3, 20], [20, 20]]) px(cx, cy, "c1");
    // Falling white dog-eared document
    rrect(8, fy, 8, 10, 1, "f");
    rect(9, fy + 1, 6, 8, "w");
    px(14, fy + 1, "p1"); px(13, fy + 1, "p2"); px(14, fy + 2, "p2");
    rect(10, fy + 4, 4, 1, "p1");
    rect(10, fy + 6, 3, 1, "p1");
    if (landed) { px(2, 12, "c2"); px(21, 12, "c2"); }
    flush();
    return canvas;
  };
})();
return dropzone_upload_8bit;
}
]);
