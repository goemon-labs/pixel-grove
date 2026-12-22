window.pixelBatch("3911-8bit",[
function(){
const hallucination_check_8bit = (() => {
  // 事実確認チェック 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {f:"#7c8eb2",p1:"#b6c4de",p2:"#e2ecf8",w:"#ffffff",c1:"#1e7ebc",c2:"#4ec2f8",c3:"#a4e6ff",c4:"#d0f4ff",h1:"#704424",h2:"#b2723a",g1:"#126c44",g2:"#2ac470",g3:"#80f2aa"};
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
    let scanX = 9, shieldFlash = false;
    if (u < 0.45) scanX = Math.round(7 + ease(u / 0.45) * 5);
    else if (u < 0.72) { scanX = 12; shieldFlash = u >= 0.48 && u < 0.64; }
    else scanX = Math.round(12 - ease((u - 0.72) / 0.28) * 5);
    // White doc sheet
    rrect(3, 2, 14, 17, 2, "f");
    rrect(4, 3, 12, 15, 1, "w");
    rect(5, 16, 10, 1, "p2");
    rect(6, 5, 7, 1, "f");
    rect(6, 8, 8, 1, "p1");
    rect(6, 11, 7, 1, "p1");
    rect(6, 14, 5, 1, "p1");
    // Scanning cyan magnifying glass (handle down-left)
    line(scanX - 3, 12, scanX - 5, 15, "h1");
    px(scanX - 3, 13, "h2");
    disc(scanX, 9, 3.6, 3.6, "c1");
    disc(scanX, 9, 3.0, 3.0, "c2");
    disc(scanX, 9, 2.2, 2.2, "c4");
    px(scanX - 1, 8, "w"); px(scanX + 1, 10, "c3");
    // Lower-right emerald check shield (keep emerald rim on flash!)
    const sx = 17, sy = 16;
    const sc = shieldFlash ? "w" : "g2", sd = shieldFlash ? "g2" : "g1", sh = shieldFlash ? "g3" : "g3";
    if (shieldFlash) {
      rect(sx - 5, sy - 4, 11, 5, "g2");
      rect(sx - 4, sy + 1, 9, 2, "g2");
      rect(sx - 3, sy + 3, 7, 1, "g1");
      rect(sx - 2, sy + 4, 5, 1, "g1");
      rect(sx - 1, sy + 5, 3, 1, "g1");
      px(sx, sy + 6, "g1");
      rect(sx - 4, sy - 5, 9, 1, "g2");
    }
    rect(sx - 4, sy - 4, 9, 5, sc);
    rect(sx - 3, sy + 1, 7, 2, sc);
    rect(sx - 2, sy + 3, 5, 1, sd);
    rect(sx - 1, sy + 4, 3, 1, sd);
    px(sx, sy + 5, sd);
    rect(sx - 3, sy - 4, 7, 1, sh);
    px(sx - 4, sy - 4, ""); px(sx + 4, sy - 4, "");
    // Crisp checkmark inside shield
    const cc = shieldFlash ? "g1" : "w";
    px(sx - 2, sy, cc); px(sx - 1, sy + 1, cc); px(sx, sy, cc); px(sx + 1, sy - 1, cc); px(sx + 2, sy - 2, cc);
    if (shieldFlash) { px(sx + 4, sy - 5, "g3"); px(sx - 5, sy + 1, "g3"); }
    flush();
    return canvas;
  };
})();
return hallucination_check_8bit;
},
function(){
const model_switcher_8bit = (() => {
  // AIモデル切替 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {t1:"#18142a",t2:"#222a4a",t3:"#36446c",w:"#ffffff",e:"#e2ecfa",b1:"#164eb0",b2:"#3492f4",b3:"#86d4ff",p1:"#602aa8",p2:"#9e52ee",p3:"#d4a2ff",o1:"#b64a12",o2:"#f68424",o3:"#ffc666"};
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
    let shift = 0;
    if (u >= 0.16 && u < 0.44) shift = ease((u - 0.16) / 0.28);
    else if (u >= 0.44 && u < 0.66) shift = 1;
    else if (u >= 0.66 && u < 0.94) shift = 1 + ease((u - 0.66) / 0.28);
    else if (u >= 0.94) shift = 2;
    const glowing = (u < 0.16) || (u >= 0.44 && u < 0.66) || (u >= 0.94);
    // Pill rail track behind chips
    rrect(2, 7, 20, 10, 4, "t2");
    rect(4, 7, 16, 1, "t3");
    rect(4, 16, 16, 1, "t1");
    const chips = [
      ["b1", "b2", "b3"],
      ["p1", "p2", "p3"],
      ["o1", "o2", "o3"]
    ];
    const list = [];
    for (let i = 0; i < 3; i++) {
      const pos = (i + shift) % 3;
      let cx, r;
      if (pos <= 1) { cx = 5.5 + pos * 6.0; r = 2.6 + pos * 0.7; }
      else if (pos <= 2) { const k = pos - 1; cx = 11.5 + k * 6.0; r = 3.3 - k * 0.7; }
      else { const k = pos - 2; cx = 17.5 - k * 12.0; r = 2.2; }
      list.push({ cx: Math.round(cx), r, c: chips[i], mid: Math.abs(cx - 11.5) < 2.2 });
    }
    list.sort((a, b) => a.r - b.r);
    for (const ch of list) {
      hex(ch.cx, 12, ch.r, ch.c[0]);
      hex(ch.cx, 12, ch.r - 0.7, ch.c[1]);
      px(ch.cx - 1, 10, ch.c[2]);
      px(ch.cx, 12, ch.mid && glowing ? "w" : ch.c[2]);
    }
    // White center selection frame
    const fc = glowing ? "w" : "e";
    for (let x = 8; x <= 15; x++) { px(x, 4, fc); px(x, 19, fc); }
    for (let y = 5; y <= 18; y++) { px(7, y, fc); px(16, y, fc); }
    px(7, 4, ""); px(16, 4, ""); px(7, 19, ""); px(16, 19, "");
    if (glowing) { px(11, 5, "b3"); px(12, 5, "b3"); px(11, 18, "b3"); px(12, 18, "b3"); }
    flush();
    return canvas;
  };
})();
return model_switcher_8bit;
},
function(){
const deep_thinking_8bit = (() => {
  // 思考プロセス 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {r:"#568cb8",c1:"#86bade",c2:"#c2e6fa",c3:"#eaf8ff",w:"#ffffff",b1:"#164eb0",b2:"#308ef2",b3:"#76ccff",b4:"#3e9eee",b5:"#a4e8ff"};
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
    const rot = u * Math.PI * 2;
    const activeDot = Math.floor(u * 3) % 3;
    // Trailing thought circles bottom-left
    disc(6, 17, 1.9, 1.9, "r"); disc(6, 17, 1.2, 1.2, "c3");
    disc(3, 20, 1.3, 1.3, "r"); px(3, 20, "w");
    // Puffy cyan cloud thought bubble
    disc(7, 10, 4.3, 4.0, "r"); disc(12, 8, 5.2, 4.8, "r"); disc(17, 10, 4.2, 4.0, "r"); disc(12, 12, 6.2, 3.6, "r");
    disc(7, 10, 3.5, 3.2, "c2"); disc(12, 8, 4.4, 4.0, "c2"); disc(17, 10, 3.4, 3.2, "c2"); disc(12, 12, 5.4, 2.8, "c2");
    disc(7, 9, 2.8, 2.5, "c3"); disc(12, 7, 3.6, 3.1, "c3"); disc(17, 9, 2.6, 2.4, "c3");
    rect(8, 5, 6, 1, "w"); px(6, 7, "w");
    // Spinning chunky blue gear inside left-center
    const gcx = 9, gcy = 9;
    disc(gcx, gcy, 2.6, 2.6, "b1");
    for (let k = 0; k < 6; k++) {
      const a = rot + k * Math.PI / 3;
      px(gcx + Math.round(Math.cos(a) * 2.8), gcy + Math.round(Math.sin(a) * 2.8), Math.sin(a) < 0 ? "b3" : "b1");
    }
    disc(gcx, gcy, 2.0, 2.0, "b2");
    px(gcx - 1, gcy - 1, "b3");
    px(gcx, gcy, "c3");
    // 3 glowing dots left -> right
    for (let i = 0; i < 3; i++) {
      const dx = 14 + i * 2 + (i === 2 ? 1 : 0);
      const lit = i === activeDot;
      px(dx, 11, lit ? "w" : "b4");
      if (lit) { px(dx, 10, "b5"); px(dx, 12, "b3"); }
    }
    flush();
    return canvas;
  };
})();
return deep_thinking_8bit;
},
function(){
const eval_benchmark_8bit = (() => {
  // 精度ベンチマーク 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {a1:"#364468",a2:"#7082a8",b1:"#1448a8",b2:"#2a86ee",b3:"#70caff",b4:"#c4f0ff",w:"#ffffff",g1:"#cc7412",g2:"#ffbc26",g3:"#ffec76"};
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
    const up = (u + 0.55) % 1;
    const g1 = Math.min(1, up < 0.25 ? up / 0.25 : 1);
    const g2 = Math.min(1, up < 0.18 ? 0.3 : up < 0.45 ? (up - 0.18) / 0.27 : 1);
    const g3 = Math.min(1, up < 0.34 ? 0.25 : up < 0.62 ? (up - 0.34) / 0.28 : 1);
    const starPop = up >= 0.62 && up < 0.94;
    // L-axis plate
    rect(3, 4, 2, 16, "a1");
    rect(3, 4, 1, 15, "a2");
    rect(3, 19, 18, 2, "a1");
    rect(4, 19, 16, 1, "a2");
    // 3 ascending blue bars
    const bars = [
      [6, Math.max(3, Math.round(6 * g1))],
      [11, Math.max(4, Math.round(10 * g2))],
      [16, Math.max(5, Math.round(13 * g3))]
    ];
    for (const [bx, bh] of bars) {
      rect(bx, 19 - bh, 4, bh, "b2");
      rect(bx, 19 - bh, 1, bh, "b3");
      rect(bx + 3, 19 - bh, 1, bh, "b1");
      rect(bx, 19 - bh, 3, 1, "b4");
    }
    // Rising trend arrow needle
    line(6, 11, 15, 4, "b3");
    px(15, 4, "w"); px(14, 4, "b3"); px(15, 5, "b3");
    // Golden star above tallest bar
    star4(19, 4, starPop ? 2 : 1, "g2", starPop ? "w" : "g3");
    if (starPop && (t % 4) < 2) { px(19, 2, "g3"); px(21, 4, "g3"); }
    flush();
    return canvas;
  };
})();
return eval_benchmark_8bit;
},
function(){
const git_cherrypick_8bit = (() => {
  // 変更ピックアップ 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {g1:"#687694",g2:"#9eaecc",g3:"#dae4f4",b1:"#144aae",b2:"#308ef4",b3:"#7ed0ff",r1:"#b02e18",r2:"#f66026",r3:"#ffb05c",w:"#ffffff"};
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
    let nx = 6, ny = 12, flash = false;
    if (u < 0.22) { nx = 6; ny = 12; }
    else if (u < 0.50) {
      const k = ease((u - 0.22) / 0.28);
      nx = Math.round(6 + k * 11); ny = Math.round(12 - Math.sin(k * Math.PI) * 5);
    } else if (u < 0.72) { nx = 17; ny = 12; flash = u < 0.62; }
    else {
      const k = ease((u - 0.72) / 0.28);
      nx = Math.round(17 - k * 11); ny = Math.round(12 - Math.sin(k * Math.PI) * 4);
    }
    // Right vertical blue main line
    rect(16, 4, 3, 16, "b2");
    rect(16, 4, 1, 16, "b3");
    rect(18, 4, 1, 16, "b1");
    disc(17, 4, 2.2, 2.2, "b1"); disc(17, 4, 1.5, 1.5, "b2"); px(16, 3, "b3");
    disc(17, 19, 2.2, 2.2, "b1"); disc(17, 19, 1.5, 1.5, "b2"); px(16, 18, "b3");
    // Target hollow ring on main line
    disc(17, 12, 2.2, 2.2, "b1"); disc(17, 12, 1.2, 1.2, "g3");
    // Left gray curved branch feeding into main line
    line(6, 5, 6, 19, "g1"); line(7, 5, 7, 19, "g2");
    line(7, 6, 15, 4, "g2"); line(7, 18, 15, 19, "g1");
    disc(6, 5, 1.8, 1.8, "g1"); px(6, 5, "g3");
    disc(6, 19, 1.8, 1.8, "g1"); px(6, 19, "g3");
    disc(6, 12, 2.0, 2.0, "g1"); px(6, 12, "g3");
    // Leap trail dots
    if (u >= 0.22 && u < 0.50) {
      for (let i = 1; i <= 3; i++) {
        const k = i / 4;
        px(Math.round(6 + k * 11), Math.round(12 - Math.sin(k * Math.PI) * 5), "r3");
      }
    }
    // Red-orange commit node
    disc(nx, ny, flash ? 3.2 : 2.7, flash ? 3.2 : 2.7, flash ? "w" : "r1");
    disc(nx, ny, 2.1, 2.1, flash ? "r3" : "r2");
    px(nx - 1, ny - 1, "w");
    px(nx, ny - 1, "r3");
    flush();
    return canvas;
  };
})();
return git_cherrypick_8bit;
},
function(){
const git_stash_8bit = (() => {
  // 作業一時退避 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {n0:"#0e1224",n1:"#162042",n2:"#26386c",n3:"#445e9a",n4:"#708cc6",f:"#7688ae",p1:"#b6c4de",p2:"#e4ecf8",w:"#ffffff",c:"#4ec2f8"};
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
    let sheetY = 3, lidOpen = 1, showSheet = true;
    if (u < 0.22) { sheetY = 3; lidOpen = 1; }
    else if (u < 0.44) { sheetY = Math.round(3 + ease((u - 0.22) / 0.22) * 9); lidOpen = 1; }
    else if (u < 0.58) { showSheet = false; lidOpen = 1 - ease((u - 0.44) / 0.14); }
    else if (u < 0.72) { showSheet = false; lidOpen = 0; }
    else if (u < 0.84) { showSheet = false; lidOpen = ease((u - 0.72) / 0.12); }
    else { sheetY = Math.round(12 - ease((u - 0.84) / 0.16) * 9); lidOpen = 1; }
    // Drawer back wall & open angled flaps
    rect(4, 10, 16, 4, "n0");
    if (lidOpen > 0.15) {
      const fh = Math.round(lidOpen * 3);
      line(4, 11, 2, 11 - fh, "n3"); line(5, 11, 3, 11 - fh, "n2");
      line(19, 11, 21, 11 - fh, "n3"); line(18, 11, 20, 11 - fh, "n2");
    }
    // Entering white sheet (clipped at y=12)
    if (showSheet) {
      const h = Math.max(0, Math.min(10, 13 - sheetY));
      if (h > 1) {
        rrect(7, sheetY, 10, h, 1, "f");
        if (h > 2) rect(8, sheetY + 1, 8, h - 1, "w");
        if (h > 4) rect(9, sheetY + 3, 6, 1, "p1");
        if (h > 6) rect(9, sheetY + 5, 4, 1, "p1");
        if (h > 8) rect(9, sheetY + 7, 5, 1, "p1");
      }
    }
    // Front navy drawer box body
    rrect(4, 12, 16, 9, 2, "n1");
    rect(5, 13, 14, 7, "n2");
    rect(4, 12, 16, 1, "n4");
    rect(5, 13, 14, 1, "n3");
    // Handle notch
    rrect(9, 15, 6, 3, 1, "n0");
    rect(10, 16, 4, 1, "n4");
    // Closed lid flat bar
    if (lidOpen <= 0.15) {
      rect(3, 10, 18, 2, "n3");
      rect(4, 10, 16, 1, "n4");
      if (u >= 0.58 && u < 0.66) { px(16, 9, "c"); px(17, 10, "w"); }
    }
    flush();
    return canvas;
  };
})();
return git_stash_8bit;
},
function(){
const git_tag_release_8bit = (() => {
  // リリースタグ 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {b1:"#144aae",b2:"#308ef4",b3:"#7ed0ff",o1:"#ac3e10",o2:"#f67620",o3:"#ffba4e",o4:"#ffeca4",w:"#ffffff",t:"#c4b29a"};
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
    const sway = Math.sin(u * Math.PI * 2) * 0.08;
    const glintPos = (u >= 0.35 && u < 0.72) ? ((u - 0.35) / 0.37) * 14 - 3 : -99;
    // Left vertical blue commit stem & node
    rect(4, 3, 3, 18, "b2");
    rect(4, 3, 1, 18, "b3");
    rect(6, 3, 1, 18, "b1");
    disc(5, 12, 3.1, 3.1, "b1");
    disc(5, 12, 2.3, 2.3, "b2");
    px(4, 11, "b3"); px(4, 10, "w");
    // String tie
    line(7, 12, 10, 10, "t");
    // Clean rounded diagonal orange luggage tag tilted by gentle sway
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const pivX = 9.5, pivY = 12.0;
    const tagShape = [
      "..1111111.",
      ".122222231",
      "12.2222231",
      "12.2444231",
      "1222222211",
      ".11111111."
    ];
    for (let j = 0; j < tagShape.length; j++) {
      for (let i = 0; i < tagShape[j].length; i++) {
        const ch = tagShape[j][i];
        if (ch === ".") continue;
        const lx = i + 0.5;
        const ly = j - 2.5;
        const rx = Math.round(pivX + lx * ca - ly * sa);
        const ry = Math.round(pivY + lx * sa + ly * ca - lx * 0.35);
        let c = ch === "1" ? "o1" : ch === "2" ? "o2" : ch === "3" ? "o3" : "o4";
        if (j === 1 && i >= 2 && i <= 7) c = "o3";
        if (glintPos > -20 && Math.abs((i - j * 0.6) - glintPos) < 1.2) c = "w";
        px(rx, ry, c);
      }
    }
    line(7, 12, 10, 11, "t");
    flush();
    return canvas;
  };
})();
return git_tag_release_8bit;
},
function(){
const ci_green_pass_8bit = (() => {
  // テスト合格バッジ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {g1:"#0e6844",g2:"#1ab86c",g3:"#4ee490",g4:"#acffcc",w:"#ffffff"};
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
    const pop = (u >= 0.62 && u < 0.82) ? Math.sin(((u - 0.62) / 0.2) * Math.PI) : 0;
    const dy = -Math.round(pop);
    const cx = 10.5, cy = 10.5;
    // Outer sweeping bright ring
    const headA = -Math.PI / 2 + u * Math.PI * 2;
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2;
      let da = (a - headA) % (Math.PI * 2);
      if (da < 0) da += Math.PI * 2;
      if (da > Math.PI * 1.45 || da < 0.15) {
        const rx = cx + Math.cos(a) * 9.0, ry = cy + Math.sin(a) * 9.0;
        px(rx, ry, da < 0.35 || da > Math.PI * 1.88 ? "w" : "g4");
      }
    }
    // 3D emerald badge disc
    disc(cx, cy + 0.6, 7.6, 7.5, "g1");
    disc(cx, cy - 0.1, 7.4, 7.3, "g2");
    for (let y = 3; y <= 10; y++) {
      for (let x = 3; x <= 18; x++) {
        const d = Math.hypot((x - cx) / 7.3, (y - (cy - 0.1)) / 7.2);
        if (d <= 0.96 && d >= 0.72 && y < 8) px(x, y, "g3");
      }
    }
    px(6, 5, "g4"); px(7, 4, "g4");
    // Bold white checkmark with shadow
    const ck = [[6, 11], [7, 12], [8, 13], [9, 14], [10, 13], [11, 12], [12, 11], [13, 10], [14, 9], [15, 8]];
    for (const [x, y] of ck) { px(x, y + 1 + dy, "g1"); }
    for (const [x, y] of ck) { px(x, y + dy, "w"); px(x, y - 1 + dy, "w"); }
    if (pop > 0.35) { px(16, 6, "w"); px(5, 6, "g4"); }
    flush();
    return canvas;
  };
})();
return ci_green_pass_8bit;
},
function(){
const ci_red_fail_8bit = (() => {
  // テスト失敗警告 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {r1:"#8a1626",r2:"#e22e3e",r3:"#ff7076",r4:"#ffc4c4",w:"#ffffff"};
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
    let sx = 0, flash = false;
    if (u >= 0.18 && u < 0.42) {
      const k = Math.floor((u - 0.18) * 48);
      sx = (k % 2 === 0) ? -1 : 1;
      flash = u >= 0.22 && u < 0.36;
    }
    const cx = 11.5 + sx, cy = 11.5;
    if (flash) disc(cx, cy, 8.7, 8.6, "r4");
    disc(cx, cy + 0.6, 7.6, 7.5, "r1");
    disc(cx, cy - 0.1, 7.4, 7.3, flash ? "r3" : "r2");
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot((x - cx) / 7.3, (y - (cy - 0.1)) / 7.2);
        if (d <= 0.94 && d >= 0.72 && y < 9) px(x, y, flash ? "r4" : "r3");
      }
    }
    px(Math.round(cx - 4), 6, "r4");
    // Bold white X with crimson shadow
    for (let d = -3; d <= 3; d++) {
      const lx = Math.round(cx + d), ly = Math.round(cy + d), ry = Math.round(cy - d);
      px(lx, ly + 1, "r1"); px(lx + 1, ly + 1, "r1");
      px(lx, ry + 1, "r1"); px(lx + 1, ry + 1, "r1");
    }
    for (let d = -3; d <= 3; d++) {
      const lx = Math.round(cx + d), ly = Math.round(cy + d), ry = Math.round(cy - d);
      px(lx, ly, "w"); px(lx + 1, ly, "w");
      px(lx, ry, "w"); px(lx + 1, ry, "w");
    }
    if (flash) { px(2, 6, "r2"); px(21, 6, "r2"); px(2, 17, "r3"); px(21, 17, "r3"); }
    flush();
    return canvas;
  };
})();
return ci_red_fail_8bit;
},
function(){
const hot_reload_8bit = (() => {
  // ホットリロード 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {r1:"#9e1c18",r2:"#ea3e24",r3:"#ff862a",r4:"#ffcc60",y1:"#cc7412",y2:"#ffd426",y3:"#fff484",w:"#ffffff"};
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
    const rot = u * Math.PI * 2;
    const flash = u >= 0.44 && u < 0.60;
    const cx = 11.5, cy = 11.5;
    // Two smooth rotating curved circular arrows
    for (let k = 0; k < 2; k++) {
      const a0 = rot + k * Math.PI + 0.28;
      const a1 = a0 + 1.98;
      for (let i = 0; i <= 32; i++) {
        const a = a0 + (a1 - a0) * (i / 32);
        disc(cx + Math.cos(a) * 7.6, cy + Math.sin(a) * 7.6 + 0.35, 1.45, 1.45, "r1");
      }
      for (let i = 0; i <= 32; i++) {
        const a = a0 + (a1 - a0) * (i / 32);
        disc(cx + Math.cos(a) * 7.6, cy + Math.sin(a) * 7.6, 1.25, 1.25, "r2");
        if (Math.sin(a) < 0.2) px(cx + Math.cos(a) * 8.1, cy + Math.sin(a) * 8.1, "r3");
      }
      const tipX = cx + Math.cos(a1 + 0.38) * 7.6, tipY = cy + Math.sin(a1 + 0.38) * 7.6;
      const inX = cx + Math.cos(a1 - 0.14) * 5.0, inY = cy + Math.sin(a1 - 0.14) * 5.0;
      const outX = cx + Math.cos(a1 - 0.14) * 10.2, outY = cy + Math.sin(a1 - 0.14) * 10.2;
      poly([[tipX, tipY], [inX, inY], [outX, outY]], "r1");
      poly([[cx + Math.cos(a1 + 0.24) * 7.6, cy + Math.sin(a1 + 0.24) * 7.6], [cx + Math.cos(a1 - 0.08) * 5.7, cy + Math.sin(a1 - 0.08) * 5.7], [cx + Math.cos(a1 - 0.08) * 9.5, cy + Math.sin(a1 - 0.08) * 9.5]], "r2");
      line(cx + Math.cos(a1 - 0.08) * 9.1, cy + Math.sin(a1 - 0.08) * 9.1, cx + Math.cos(a1 + 0.22) * 7.6, cy + Math.sin(a1 + 0.22) * 7.6, "r4");
    }
    // Central sharp yellow lightning bolt (keep crisp amber rim during flash!)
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
        let c = ch === "1" ? (flash ? "y2" : "y1") : ch === "2" ? (flash ? "w" : "y2") : "w";
        px(9 + i, 8 + j, c);
      }
    }
    flush();
    return canvas;
  };
})();
return hot_reload_8bit;
}
]);
