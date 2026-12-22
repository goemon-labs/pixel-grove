window.pixelBatch("3901-8bit",[
function(){
const ai_image_gen_8bit = (() => {
  // AI画像生成 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {d:"#1b2848",f:"#6e84ad",b:"#b8c6e0",e:"#e2ebf8",w:"#ffffff",u1:"#4e5e84",u2:"#8296ba",s1:"#3e9ef2",s2:"#7ed0ff",s3:"#ccf0ff",m1:"#164aa6",m2:"#2670d6",m3:"#58a8f4",m4:"#d6eaff",g1:"#cc7412",g2:"#ffba2a",g3:"#ffe86c",g4:"#fffacc"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    let reveal = 1.0, sx = 19, sy = 5, sr = 2;
    if (u < 0.25) {
      reveal = 1.0; sx = 19; sy = 5; sr = 2 + (Math.floor(t / 3) % 2);
    } else if (u < 0.45) {
      const k = (u - 0.25) / 0.2;
      reveal = 1.0 - ease(k); sx = 19; sy = 5 + Math.round(Math.sin(k * Math.PI)); sr = 2;
    } else if (u < 0.78) {
      const k = ease((u - 0.45) / 0.33);
      reveal = k; sx = Math.round(19 - k * 10); sy = Math.round(5 + k * 7); sr = 2 + Math.round(Math.sin(k * Math.PI));
    } else {
      const k = (u - 0.78) / 0.22;
      reveal = 1.0; sx = Math.round(9 + k * 10); sy = Math.round(12 - k * 7); sr = 2 + (Math.floor(t / 3) % 2);
    }
    // Rounded white frame
    rrect(2, 5, 19, 17, 3, "f");
    rrect(3, 6, 17, 15, 2, "w");
    rect(4, 19, 15, 1, "b");
    rect(19, 7, 1, 13, "b");
    rect(4, 6, 13, 1, "w");
    rect(3, 7, 17, 12, "e");
    // Landscape viewport x:4..18, y:8..18
    const revX = Math.round(4 + reveal * 15);
    for (let y = 8; y <= 18; y++) {
      for (let x = 4; x <= 18; x++) {
        const farH = 15 - Math.max(0, 5 - Math.abs(x - 14) * 1.1);
        const nearH = 16 - Math.max(0, 6 - Math.abs(x - 9) * 1.05);
        const sd = Math.hypot(x - 15, y - 10);
        let c;
        if (x <= revX) {
          if (y >= nearH) c = (y - nearH < 1.5 && Math.abs(x - 9) < 2) ? "m4" : (x <= 9 ? "m3" : (y > 16 ? "m1" : "m2"));
          else if (y >= farH) c = x <= 14 ? "m2" : "m1";
          else if (sd <= 1.8) c = sd < 1 ? "g4" : "g3";
          else c = y < 11 ? "s1" : y < 14 ? "s2" : "s3";
          if (reveal > 0.05 && reveal < 0.96 && x === revX) c = (y & 1) ? "g4" : "w";
        } else {
          if (y >= nearH) c = "u1";
          else if (y >= farH) c = "u1";
          else if (sd <= 1.6) c = "u2";
          else c = ((x + y) & 1) ? "u2" : "b";
        }
        px(x, y, c);
      }
    }
    px(5, 9, "w"); px(6, 9, "s3");
    // Descending golden 4-point star (outer edge stays in 1..22)
    const stx = Math.max(3, Math.min(20, sx)), sty = Math.max(3, Math.min(20, sy));
    star4(stx, sty, Math.min(sr, 2), "g2", "g4");
    if (sr >= 3 && stx <= 20 && sty >= 3) {
      px(stx, sty - 2, "g3"); px(stx + 2, sty, "g3"); px(stx, sty + 2, "g1"); px(stx - 2, sty, "g3");
      px(stx - 1, sty - 1, "g4"); px(stx + 1, sty + 1, "g2");
    } else if (sr >= 2) {
      px(stx, sty + 2, "g1"); px(stx + 2, sty, "g1");
    }
    if ((Math.floor(t / 3) % 2) === 0) px(Math.min(22, stx + 2), Math.max(2, sty - 2), "g3");
    else px(Math.max(2, stx - 2), Math.min(21, sty + 2), "w");
    flush();
    return canvas;
  };
})();
return ai_image_gen_8bit;
},
function(){
const ai_code_assist_8bit = (() => {
  // AIコード補完 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {k:"#161426",n1:"#182244",n2:"#22305c",n3:"#364a80",n4:"#526aa2",b1:"#1c5ec4",b2:"#3890f2",b3:"#7eccff",c1:"#8ad0ee",c2:"#b6ecff",c3:"#e0faff",w:"#ffffff",g1:"#cc7412",g2:"#ffb826",g3:"#ffe86c",g4:"#fffacc",r:"#ee5e6c",gr:"#4ed694"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    const confirmed = u >= 0.28 && u < 0.72;
    const flash = u >= 0.28 && u < 0.40;
    const starBig = (u >= 0.22 && u < 0.42) || (Math.floor(t / 6) % 2 === 0 && u >= 0.72);
    // Dark navy editor panel
    rrect(2, 5, 19, 16, 3, "n1");
    rrect(3, 6, 17, 14, 2, "n2");
    rect(3, 6, 17, 3, "n3");
    rect(4, 6, 15, 1, "n4");
    // 3 chrome dots
    px(4, 7, "r"); px(6, 7, "g2"); px(8, 7, "gr");
    // Gutter ticks
    px(4, 11, "n4"); px(4, 14, "n4"); px(4, 17, "n4");
    // Code bar 1 (blue)
    rect(6, 11, 11, 2, "b2"); rect(6, 11, 10, 1, "b3");
    // Code bar 2 (blue)
    rect(6, 14, 8, 2, "b1"); rect(6, 14, 7, 1, "b2");
    // Code bar 3 (predicted cyan bar -> confirms crisp!)
    if (confirmed) {
      const topC = flash ? "w" : "c3", botC = flash ? "c3" : "c2";
      rect(6, 17, 11, 2, botC); rect(6, 17, 11, 1, topC);
      if (flash) { px(18, 17, "w"); }
    } else {
      for (let x = 6; x < 15; x++) {
        if ((x & 1) === 0) { px(x, 17, "c2"); px(x, 18, "c1"); }
      }
      if ((t % 6) < 3) { px(16, 17, "c3"); px(16, 18, "c3"); }
    }
    // Golden 4-point star upper-right
    star4(19, 5, starBig ? 3 : 2, "g2", "g4");
    if (starBig) { px(18, 4, "g3"); px(20, 6, "g1"); }
    else { px(19, 7, "g1"); px(21, 5, "g1"); }
    flush();
    return canvas;
  };
})();
return ai_code_assist_8bit;
},
function(){
const ai_summarize_8bit = (() => {
  // AI要約 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {g1:"#687490",g2:"#94a2be",g3:"#c8d4e8",g4:"#eef4fc",b1:"#1856b8",b2:"#308ef2",b3:"#70caff",b4:"#c4f0ff",w:"#ffffff",c1:"#1c76e0",c2:"#58c4ff",y:"#ffd860"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    const starGlow = u >= 0.24 && u < 0.56;
    const bar1Lit = u >= 0.38 && u < 0.72;
    const bar2Lit = u >= 0.54 && u < 0.88;
    // Clean converging flow lines
    line(8, 6, 11, 9, "c1");
    line(8, 10, 10, 11, "c2");
    line(8, 13, 10, 12, "c2");
    line(8, 17, 11, 13, "c1");
    line(14, 10, 16, 9, "c2");
    line(14, 13, 16, 14, "c2");
    if (u < 0.28) {
      const fx = Math.round(8 + (u / 0.28) * 3);
      px(fx, Math.round(7 + (u / 0.28) * 3), "b4");
      px(fx, Math.round(16 - (u / 0.28) * 3), "b4");
    }
    // Left: 4 long gray document bars
    for (let i = 0; i < 4; i++) {
      const y = 4 + i * 4;
      rect(2, y, 6, 3, "g2");
      rect(2, y, 6, 1, "g3");
      rect(2, y + 2, 6, 1, "g1");
      px(2, y, "g4");
    }
    // Right: 2 shorter vivid blue bullet bars
    const bullets = [[8, bar1Lit], [14, bar2Lit]];
    for (const [y, lit] of bullets) {
      rect(16, y, 2, 2, lit ? "b4" : "b3");
      px(16, y, lit ? "w" : "b4");
      rect(19, y, 3, 2, lit ? "b3" : "b2");
      rect(19, y + 1, 3, 1, lit ? "b2" : "b1");
      if (lit) { px(21, y, "w"); px(20, y, "b4"); }
    }
    // Center: glowing blue 4-point star
    const sr = starGlow ? 4 : 3;
    star4(12, 11, sr, starGlow ? "b3" : "b2", starGlow ? "w" : "b4");
    px(11, 10, "b4"); px(13, 10, "b3"); px(11, 12, "b1"); px(13, 12, "b1");
    if (starGlow) { px(12, 8, "w"); px(12, 14, "b4"); px(9, 11, "b4"); px(15, 11, "w"); px(10, 9, "y"); }
    flush();
    return canvas;
  };
})();
return ai_summarize_8bit;
},
function(){
const ai_translate_8bit = (() => {
  // AI翻訳切替 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#164aae",b2:"#2a86f2",b3:"#70c6ff",b4:"#cef2ff",o1:"#b64812",o2:"#f68022",o3:"#ffbe58",o4:"#ffecb0",g1:"#cc7818",g2:"#ffcc36",g3:"#fff494",w:"#ffffff"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    let ang = 0;
    if (u < 0.35) ang = ease(u / 0.35) * Math.PI;
    else if (u < 0.50) ang = Math.PI;
    else if (u < 0.85) ang = Math.PI + ease((u - 0.50) / 0.35) * Math.PI;
    const a1 = -Math.PI * 0.75 + ang;
    const a2 = Math.PI * 0.25 + ang;
    const bx = Math.max(6, Math.min(17, Math.round(11.5 + Math.cos(a1) * 5.8)));
    const by = Math.max(5, Math.min(17, Math.round(11.5 + Math.sin(a1) * 5.6)));
    const ox = Math.max(6, Math.min(17, Math.round(11.5 + Math.cos(a2) * 5.8)));
    const oy = Math.max(5, Math.min(17, Math.round(11.5 + Math.sin(a2) * 5.6)));
    // Subtle arc dots during swap
    if ((u > 0.04 && u < 0.33) || (u > 0.52 && u < 0.82)) {
      px(17, 6, "b4"); px(6, 17, "o4");
    }
    function bubble(cx, cy, c1, c2, c3, c4, tailRight) {
      rrect(cx - 4, cy - 3, 9, 6, 2, c2);
      rect(cx - 3, cy - 3, 7, 1, c3);
      rect(cx - 3, cy + 2, 7, 1, c1);
      px(cx - 3, cy - 2, c4);
      if (tailRight) { px(cx + 2, cy + 3, c1); px(cx + 3, cy + 3, c1); px(cx + 3, cy + 4, c1); }
      else { px(cx - 2, cy + 3, c1); px(cx - 3, cy + 3, c1); px(cx - 3, cy + 4, c1); }
      rect(cx - 2, cy - 1, 5, 1, "w");
      rect(cx - 2, cy + 1, 3, 1, c4);
    }
    if (by <= oy) {
      bubble(bx, by, "b1", "b2", "b3", "b4", false);
      bubble(ox, oy, "o1", "o2", "o3", "o4", true);
    } else {
      bubble(ox, oy, "o1", "o2", "o3", "o4", true);
      bubble(bx, by, "b1", "b2", "b3", "b4", false);
    }
    const pulse = (Math.floor(t / 4) % 2 === 0) || (u > 0.34 && u < 0.50);
    star4(11, 11, pulse ? 2 : 1, "g2", "w");
    if (pulse) { px(11, 9, "g3"); px(11, 13, "g1"); px(9, 11, "g3"); px(13, 11, "g1"); }
    flush();
    return canvas;
  };
})();
return ai_translate_8bit;
},
function(){
const vector_search_8bit = (() => {
  // ベクトル検索 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {f:"#8296ba",p1:"#b6c6e8",p2:"#d8e4f8",p3:"#eef5ff",b1:"#1658ba",b2:"#3090f4",b3:"#70ceff",b4:"#c4f2ff",w:"#ffffff",l1:"#60b8f2",l2:"#ace2ff",h1:"#6e4424",h2:"#ac6e36",h3:"#e8ac66",g1:"#9e6c1e",g2:"#e4b03a",g3:"#ffe480"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    const gx = Math.round(14 + Math.sin(u * Math.PI * 2) * 1);
    const gy = Math.round(14 + Math.cos(u * Math.PI * 2) * 1);
    const flashOn = u >= 0.32 && u < 0.62;
    // Pale vector space panel
    rrect(2, 2, 16, 16, 3, "f");
    rrect(3, 3, 14, 14, 2, "p3");
    rect(3, 16, 14, 1, "p2");
    rect(16, 4, 1, 12, "p2");
    // Subtle stipple grid
    for (let y = 5; y <= 14; y += 3) for (let x = 5; x <= 14; x += 3) px(x, y, "p1");
    // Links between 3 close cluster nodes
    line(5, 6, 12, 5, flashOn ? "b4" : "l1");
    line(5, 6, 8, 12, flashOn ? "b4" : "l1");
    line(12, 5, 8, 12, flashOn ? "b4" : "l1");
    // 3 unlinked dots
    px(5, 14, "b2"); px(15, 5, "b2"); px(14, 15, "b2");
    // 3 linked cluster nodes (flash white!)
    const nodes = [[5, 6], [12, 5], [8, 12]];
    for (const [nx, ny] of nodes) {
      if (flashOn) { px(nx, ny, "w"); px(nx - 1, ny, "b3"); px(nx + 1, ny, "b3"); px(nx, ny - 1, "b4"); px(nx, ny + 1, "b3"); }
      else { px(nx, ny, "b1"); px(nx - 1, ny, "b2"); px(nx, ny - 1, "b3"); }
    }
    // Handle lower-right
    line(gx + 3, gy + 3, Math.min(21, gx + 6), Math.min(21, gy + 6), "h1");
    line(gx + 3, gy + 2, Math.min(21, gx + 6), Math.min(20, gy + 5), "h2");
    px(gx + 4, gy + 3, "h3");
    // Magnifying glass gold rim + sky lens
    disc(gx, gy, 4.1, 4.1, "g1");
    disc(gx, gy, 3.6, 3.6, "g2");
    px(gx - 2, gy - 3, "g3"); px(gx - 3, gy - 2, "g3");
    disc(gx, gy, 2.7, 2.7, "b3");
    disc(gx, gy, 2.1, 2.1, "b4");
    px(gx - 1, gy - 1, "w"); px(gx - 2, gy, "w"); px(gx + 1, gy + 1, "l1");
    flush();
    return canvas;
  };
})();
return vector_search_8bit;
},
function(){
const rag_knowledge_8bit = (() => {
  // ナレッジ参照 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {f:"#7e90b2",p1:"#b6c4de",p2:"#e2ecf8",w:"#ffffff",b1:"#184eb0",b2:"#368eee",b3:"#70caff",b4:"#bcecff",y:"#ffd448"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    // Arched dotted path from doc to DB
    for (let i = 0; i <= 7; i++) {
      const s = i / 7;
      const ax = Math.round(7 + s * 10);
      const ay = Math.round(7 - Math.sin(s * Math.PI) * 4);
      if ((i & 1) === 0) px(ax, ay, "b2");
    }
    // Flowing glowing blue bead traveling along arch
    for (let b = 0; b < 2; b++) {
      const s = (u + b * 0.5) % 1;
      const ax = Math.round(7 + s * 10);
      const ay = Math.round(7 - Math.sin(s * Math.PI) * 4);
      px(ax, ay, "b4");
      if (ax > 1 && ay < 22) px(ax, ay - 1, "b3");
      if (s > 0.85) px(17, 6, "w");
    }
    // Back white document
    rrect(2, 7, 8, 11, 1, "f");
    rrect(3, 8, 6, 9, 1, "p2");
    // Front white document with folded corner
    rrect(4, 9, 8, 12, 1, "f");
    rrect(5, 10, 6, 10, 1, "w");
    px(10, 10, "p1"); px(9, 10, "p2"); px(10, 11, "p2");
    rect(6, 13, 4, 1, "f");
    rect(6, 15, 3, 1, "p1");
    rect(6, 17, 4, 1, "p1");
    // Right: Blue 3-tier cylinder DB
    for (let tier = 2; tier >= 0; tier--) {
      const y = 8 + tier * 4;
      rect(14, y + 1, 8, 3, "b2");
      rect(14, y + 1, 2, 3, "b3");
      rect(20, y + 1, 2, 3, "b1");
      rect(15, y + 4, 6, 1, "b1");
      px(14, y + 3, "b1"); px(21, y + 3, "b1");
      px(15, y + 2, tier === Math.floor(u * 3) ? "y" : "b4");
    }
    // Bright top disc cap
    rect(15, 7, 6, 1, "b3");
    rect(14, 8, 8, 2, "b4");
    rect(15, 8, 4, 1, "w");
    rect(15, 10, 6, 1, "b3");
    flush();
    return canvas;
  };
})();
return rag_knowledge_8bit;
},
function(){
const agent_swarm_8bit = (() => {
  // マルチエージェント 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#1442a2",b2:"#2a7eec",b3:"#6cc4ff",b4:"#c4f2ff",w:"#ffffff",c1:"#167ca8",c2:"#36bae4",c3:"#86e4fc",v:"#1e264a",m:"#52f8c6",y:"#ffd44e"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    const bots = [[11, 5], [5, 17], [17, 17]];
    const cx = 11, cy = 12;
    const sigT = u < 0.45 ? u / 0.45 : -1;
    const eyeFlash = u >= 0.44 && u < 0.72;
    // Connecting lines
    for (const [bx, by] of bots) {
      line(cx, cy, bx, by, "b3");
      if (sigT >= 0) {
        const sx = Math.round(cx + (bx - cx) * sigT);
        const sy = Math.round(cy + (by - cy) * sigT);
        px(sx, sy, "w");
      }
    }
    // Central blue hexagonal node
    hex(cx, cy, 4.2, "b1");
    hex(cx, cy, 3.4, "b2");
    line(cx - 2, cy - 2, cx + 2, cy - 2, "b3");
    disc(cx, cy, 1.5, 1.5, u < 0.25 ? "w" : "b4");
    // 3 small cyan bots
    for (const [bx, by] of bots) {
      px(bx, by - 3, "y");
      rrect(bx - 3, by - 2, 7, 5, 1, "c1");
      rect(bx - 2, by - 2, 5, 1, "c3");
      rect(bx - 2, by - 1, 5, 3, "c2");
      rect(bx - 2, by, 5, 2, "v");
      const ec = eyeFlash ? "w" : "m";
      px(bx - 1, by, ec); px(bx + 1, by, ec);
      if (eyeFlash) { px(bx - 1, by + 1, "m"); px(bx + 1, by + 1, "m"); }
      px(bx - 3, by, "c3"); px(bx + 3, by, "c1");
    }
    flush();
    return canvas;
  };
})();
return agent_swarm_8bit;
},
function(){
const mcp_socket_8bit = (() => {
  // MCPプラグ連携 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {n1:"#182244",n2:"#263668",n3:"#445e9a",n4:"#708ac2",b1:"#164eb0",b2:"#2c88ee",b3:"#72caff",s1:"#98a4be",s2:"#dee8f8",w:"#ffffff",g1:"#207e52",g2:"#2acc74",g3:"#9effc6"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    let plugX = 15, lampOn = false, clickFlash = false;
    if (u < 0.25) plugX = Math.round(15 - ease(u / 0.25) * 3);
    else if (u < 0.65) { plugX = 12; lampOn = true; clickFlash = u < 0.36; }
    else if (u < 0.88) plugX = Math.round(12 + ease((u - 0.65) / 0.23) * 3);
    // Left dark navy hexagonal socket
    hex(7, 11, 5.5, "n1");
    hex(7, 11, 4.7, "n2");
    line(4, 7, 10, 7, "n4");
    line(4, 8, 10, 8, "n3");
    rect(4, 9, 7, 5, "n1");
    px(9, 10, "s1"); px(9, 12, "s1");
    // Central status lamp LED
    rect(5, 10, 3, 3, lampOn ? "g2" : "n3");
    if (lampOn) { px(6, 11, "w"); px(5, 10, "g3"); px(7, 12, "g1"); }
    else px(6, 11, "n4");
    // Right blue 2-prong plug
    rect(plugX - 3, 10, 3, 1, "s2");
    rect(plugX - 3, 12, 3, 1, "s1");
    px(plugX - 3, 10, "w");
    // Cord stub right
    rect(Math.min(20, plugX + 5), 10, 2, 3, "n2");
    rect(Math.min(20, plugX + 5), 10, 2, 1, "n4");
    // Plug housing
    rrect(plugX, 8, 5, 7, 1, "b1");
    rect(plugX, 8, 4, 5, "b2");
    rect(plugX, 8, 4, 1, "b3");
    rect(plugX + 2, 9, 1, 5, "b3");
    if (clickFlash) { px(11, 7, "g3"); px(11, 15, "g3"); px(12, 6, "w"); }
    flush();
    return canvas;
  };
})();
return mcp_socket_8bit;
},
function(){
const stream_reply_8bit = (() => {
  // ストリーミング応答 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {n1:"#162042",n2:"#223462",n3:"#3a528a",n4:"#607cb4",c1:"#1a7ec4",c2:"#3ec4f8",c3:"#98ecff",w:"#ffffff"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    const up = (u + 0.32) % 1;
    let prog = up < 0.72 ? up / 0.72 : (up < 0.88 ? 1.0 : 0.08);
    // Chunky navy speech bubble
    rrect(2, 4, 20, 14, 4, "n1");
    rrect(3, 5, 18, 12, 3, "n2");
    rect(5, 5, 14, 1, "n4");
    rect(4, 6, 16, 1, "n3");
    // Bottom-left tail
    rect(5, 17, 4, 2, "n1");
    rect(5, 18, 3, 2, "n2");
    px(5, 20, "n1"); px(6, 19, "n1"); px(4, 17, "n1");
    // Completed subtle upper bar
    rect(6, 8, 10, 2, "n3");
    rect(6, 8, 9, 1, "n4");
    // Active streaming cyan bar growing left -> right
    const w = Math.max(2, Math.round(12 * prog));
    rect(6, 12, w, 2, "c2");
    rect(6, 12, w, 1, "c3");
    if (w >= 2) px(6 + w - 1, 13, "c1");
    // Fast blinking white cursor at tip
    if ((t % 4) < 3) {
      const cx = Math.min(18, 6 + w);
      rect(cx, 11, 1, 4, "w");
    }
    flush();
    return canvas;
  };
})();
return stream_reply_8bit;
},
function(){
const prompt_template_8bit = (() => {
  // プロンプト雛形 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {f:"#7d90b5",p1:"#b6c4de",p2:"#e2ecf8",w:"#ffffff",b1:"#144cac",b2:"#308ef4",b3:"#7ed0ff",o1:"#b64a12",o2:"#f68024",o3:"#ffc260"};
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
  function star4(cx, cy, r, c, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let d = -r; d <= r; d++) { px(cx + d, cy, c); px(cx, cy + d, c); }
    if (r >= 2) { px(cx - 1, cy - 1, core || c); px(cx + 1, cy - 1, core || c); px(cx - 1, cy + 1, core || c); px(cx + 1, cy + 1, core || c); }
    if (core) px(cx, cy, core);
  }
  function hex(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
        if (ay <= r * 0.88 && ax * 0.86 + ay * 0.5 <= r * 0.92) px(x, y, c);
      }
    }
  }
  function rim(c, diag) {
    const src = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
        if (!hit && diag) hit = src[i - S - 1] || src[i - S + 1] || src[i + S - 1] || src[i + S + 1];
        if (hit) buf[i] = c;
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
    const swapped = u >= 0.25 && u < 0.73;
    let b1y = 0, b2y = 0;
    if (u >= 0.16 && u < 0.34) {
      const k = Math.sin(((u - 0.16) / 0.18) * Math.PI);
      b1y = -Math.round(k); b2y = Math.round(k);
    } else if (u >= 0.64 && u < 0.82) {
      const k = Math.sin(((u - 0.64) / 0.18) * Math.PI);
      b1y = -Math.round(k); b2y = Math.round(k);
    }
    // White rounded sheet
    rrect(4, 2, 16, 20, 3, "f");
    rrect(5, 3, 14, 18, 2, "w");
    rect(6, 19, 12, 1, "p2");
    // Header accent & gray lines
    rect(7, 5, 5, 1, "f");
    rect(7, 7, 10, 1, "p1");
    rect(7, 13, 10, 1, "p2");
    // Two colored rounded slot boxes
    const tCols = swapped ? ["o1", "o2", "o3"] : ["b1", "b2", "b3"];
    const bCols = swapped ? ["b1", "b2", "b3"] : ["o1", "o2", "o3"];
    rrect(6, 9 + b1y, 12, 3, 1, tCols[1]);
    rect(7, 9 + b1y, 10, 1, tCols[2]);
    rect(7, 11 + b1y, 10, 1, tCols[0]);
    rect(8, 10 + b1y, 5, 1, "w");
    rrect(6, 15 + b2y, 12, 3, 1, bCols[1]);
    rect(7, 15 + b2y, 10, 1, bCols[2]);
    rect(7, 17 + b2y, 10, 1, bCols[0]);
    rect(8, 16 + b2y, 6, 1, "w");
    if ((u >= 0.22 && u < 0.31) || (u >= 0.70 && u < 0.79)) {
      px(3, 10, "o3"); px(20, 15, "b3");
    }
    flush();
    return canvas;
  };
})();
return prompt_template_8bit;
}
]);
