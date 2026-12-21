window.pixelBatch("2841-8bit",[
function(){
const headband_8bit = (() => {
  // カチューシャ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141e44", n: "#22346c", b: "#365098", l: "#6886ca",
    s: "#788eb7", a: "#abc4e5", w: "#e8f0fa", W: "#fffefc"
  };

  const bow = [
    ".Wwa...",
    "WWwa.w.",
    "wsaWwwa",
    ".sssaWs",
    "...asss"
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bowBob = Math.sin(ph * 2) > 0.45 ? -1 : 0;
    const sheenAng = 155 + (t / N) * 230;

    // 紺の布を巻いたアーチ
    for (let a = 148; a <= 392; a += 4) {
      const rad = (a * Math.PI) / 180;
      const bx = 10.5 + Math.cos(rad) * 7.2;
      const by = 13.5 + Math.sin(rad) * 8.0;
      const near = Math.abs(a - sheenAng);
      let c = near < 20 ? "l" : a > 330 ? "k" : a < 290 ? "b" : "n";
      dot(Math.round(bx), Math.round(by), c);
      dot(Math.round(bx + Math.cos(rad)), Math.round(by + Math.sin(rad)), near < 12 ? "l" : "k");
    }

    // 右上の白いリボン（青灰の陰を入れて背景に埋もれないようにする）
    for (let j = 0; j < bow.length; j++) {
      for (let i = 0; i < bow[j].length; i++) {
        dot(11 + i, 3 + j + bowBob, bow[j][i]);
      }
    }
    return canvas;
  };
})();
return headband_8bit;
},
function(){
const scrunchie_8bit = (() => {
  // シュシュ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#7e62a8", d: "#a486ce", p: "#ccb2ec", l: "#e8d6f8", h: "#fcf4ff"
  };

  function dot(x, y, c) {
    if (!c || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const expand = Math.sin(ph) * 0.7;
    const cx = 10.5, cy = 10.5;

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const ruffle = Math.sin(ang * 9 + ph * 0.5) * 0.85 + Math.sin(ang * 5 - ph) * 0.45;
        const innerR = 2.7 + expand * 0.3;
        const outerR = 7.4 + expand + ruffle;
        if (d < innerR || d > outerR) continue;
        const fold = Math.cos(ang * 9 + ph * 0.25);
        const rFrac = (d - innerR) / Math.max(0.5, outerR - innerR);
        let c = "p";
        if (fold < -0.5 || rFrac < 0.16 || (dx + dy > 5 && rFrac > 0.65)) c = "k";
        else if (fold < -0.05 || (dx + dy > 3)) c = "d";
        else if (fold > 0.4 && dx + dy < 0) c = "h";
        else if (fold > 0.15 && dx + dy < 3) c = "l";
        dot(x, y, c);
      }
    }
    return canvas;
  };
})();
return scrunchie_8bit;
},
function(){
const pearlnecklace_8bit = (() => {
  // 真珠のネックレス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#8894b2", a: "#bac6de", p: "#e4e8f2", w: "#f8f6f2",
    W: "#ffffff", o: "#986816", g: "#e8b636", G: "#fff4b0"
  };

  function dot(x, y, c) {
    if (!c || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  // 一列に連なる14粒の丸い真珠（左から右の順）
  const pearls = [];
  const count = 14;
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    const deg = 248 - u * 316;
    const rad = (deg * Math.PI) / 180;
    pearls.push([
      Math.round(10.5 + Math.cos(rad) * 7.2),
      Math.round(10.8 + Math.sin(rad) * 7.0)
    ]);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const relay = (t / N) * (count + 2);

    // 上の金の留め具
    dot(9, 4, "G"); dot(10, 4, "g"); dot(11, 4, "g"); dot(12, 4, "o");
    dot(10, 5, "o"); dot(11, 5, "o");

    // 乳白色の丸い真珠をスタンプ（左→右に光沢がリレー）
    for (let i = 0; i < count; i++) {
      const [px, py] = pearls[i];
      const glow = Math.abs(i - relay) < 1.15;
      dot(px, py, glow ? "W" : "w");
      dot(px + 1, py, glow ? "W" : "p");
      dot(px, py + 1, glow ? "p" : "a");
      dot(px + 1, py + 1, "s");
    }
    return canvas;
  };
})();
return pearlnecklace_8bit;
},
function(){
const dropearring_8bit = (() => {
  // 揺れるピアス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    o: "#8a5c14", g: "#ce9828", y: "#f8ce4c", h: "#fff4ae",
    k: "#123080", d: "#225ac6", b: "#4c9ef8", l: "#a8e0ff", W: "#ffffff"
  };

  function dot(x, y, c) {
    if (!c || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawOne(hx, dx, spark) {
    // 金の細い輪
    dot(hx, 3, "h"); dot(hx + 1, 3, "y");
    dot(hx - 1, 4, "y"); dot(hx + 2, 4, "g");
    dot(hx - 1, 5, "g"); dot(hx + 2, 5, "o");
    dot(hx, 6, "g"); dot(hx + 1, 6, "o");

    // 繋ぎ輪と振り子のように揺れるしずく形の青い宝石
    const gx = hx + dx;
    dot(hx + Math.round(dx * 0.4), 7, "h");
    dot(gx, 8, "y"); dot(gx + 1, 8, "o");
    dot(gx, 9, "l"); dot(gx + 1, 9, "d");
    dot(gx - 1, 10, "l"); dot(gx, 10, "b"); dot(gx + 1, 10, "d"); dot(gx + 2, 10, "k");
    dot(gx - 2, 11, "b"); dot(gx - 1, 11, "l"); dot(gx, 11, "d"); dot(gx + 1, 11, "b"); dot(gx + 2, 11, "k");
    dot(gx - 2, 12, "b"); dot(gx - 1, 12, "d"); dot(gx, 12, "d"); dot(gx + 1, 12, "d"); dot(gx + 2, 12, "k");
    dot(gx - 1, 13, "d"); dot(gx, 13, "d"); dot(gx + 1, 13, "k"); dot(gx + 2, 13, "k");
    dot(gx - 1, 14, "k"); dot(gx, 14, "k"); dot(gx + 1, 14, "k");
    if (spark) {
      dot(gx - 1, 10, "W");
      dot(gx - 2, 10, "l");
      dot(gx - 1, 9, "W");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dxL = Math.round(Math.sin(ph) * 1.15);
    const dxR = Math.round(Math.sin(ph + Math.PI) * 1.15);
    const spL = (t % 24 >= 3 && t % 24 <= 9);
    const spR = (t % 24 >= 15 && t % 24 <= 21);

    drawOne(6, dxL, spL);
    drawOne(15, dxR, spR);
    return canvas;
  };
})();
return dropearring_8bit;
},
function(){
const silverbracelet_8bit = (() => {
  // 銀のバングル　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#525e76", s: "#8896b2", a: "#c0cce0", w: "#e8f0fa", W: "#ffffff"
  };

  function dot(x, y, c) {
    if (!c || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function angDiff(a, b) {
    return Math.abs(((a - b) % 360 + 540) % 360 - 180);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const glintAng = (t / N) * 360;
    const cx = 10.5, cy = 10.5;
    const startA = 104, endA = 414;

    // 少し上から見た開き輪の銀バングル（光の筋がぐるりと滑る）
    for (let layer = 0; layer < 2; layer++) {
      for (let a = startA; a <= endA; a += 3) {
        const na = a % 360;
        const isFront = na >= 0 && na <= 180;
        if ((layer === 0 && isFront) || (layer === 1 && !isFront)) continue;
        const rad = (na * Math.PI) / 180;
        const bx = cx + Math.cos(rad) * 7.6;
        const by = cy + Math.sin(rad) * 4.7;
        const gd = angDiff(na, glintAng);
        const hMax = isFront ? 3 : 2;
        for (let h = 0; h < hMax; h++) {
          let c = h === 0 ? "w" : h === hMax - 1 ? "k" : "a";
          if (!isFront && h === 1) c = "s";
          if (gd < 30) c = gd < 14 ? "W" : "w";
          dot(Math.round(bx), Math.round(by + h - 0.5), c);
        }
      }
    }
    return canvas;
  };
})();
return silverbracelet_8bit;
},
function(){
const corsage_8bit = (() => {
  // コサージュ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#8a2a4a", d: "#ce587c", p: "#f8a2ba", l: "#ffd4e2",
    e: "#26623c", g: "#44985c", G: "#7ac684",
    s: "#8899bc", w: "#e8eef8", W: "#ffffff"
  };

  const leaves = [
    "...Ggg....ggG...",
    "..GggG...GggG...",
    "...gggg..ggge...",
    "....ege..ege....",
    "................",
    "................",
    "....eg...ge.....",
    "...eeg...gee....",
    "..eeeg...geee..."
  ];
  const rose = [
    "..lpppl..",
    ".lppdpll.",
    "lpdppdppl",
    "lppkpkppl",
    "lppdpddpl",
    ".lpddppl.",
    "..ddkdd.."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pSway = Math.sin(ph) > 0.55 ? 1 : (Math.sin(ph) < -0.55 ? -1 : 0);
    const ribWave = Math.sin(ph - 0.6);

    // 二本の白いサテンリボン
    for (let j = 0; j < 8; j++) {
      const u = (j + 1) / 8;
      const dx = Math.round(ribWave * u * 1.25);
      dot(9 - Math.floor(u * 2) + dx, 12 + j, "W");
      dot(10 - Math.floor(u * 2) + dx, 12 + j, "s");
      dot(12 + Math.floor(u * 2) + dx, 12 + j, "w");
      dot(13 + Math.floor(u * 2) + dx, 12 + j, "s");
    }
    // バラの後ろに密着する緑の葉
    for (let j = 0; j < leaves.length; j++) {
      const r = leaves[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 3 + j, r[i]);
    }
    // 淡い桜色のバラ
    for (let j = 0; j < rose.length; j++) {
      const r = rose[j];
      for (let i = 0; i < r.length; i++) dot(7 + i + pSway, 5 + j, r[i]);
    }
    // 小さな白真珠（小さく光る）
    const p1 = (t % 24 >= 3 && t % 24 <= 9);
    const p2 = (t % 24 >= 14 && t % 24 <= 20);
    dot(6, 10, p1 ? "W" : "w"); dot(7, 10, "s");
    dot(15, 6, p2 ? "W" : "w"); dot(16, 6, "s");
    dot(14, 10, p1 ? "W" : "w"); dot(15, 10, "s");
    return canvas;
  };
})();
return corsage_8bit;
},
function(){
const choker_8bit = (() => {
  // チョーカー　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1c2a", b: "#2e2e42", l: "#4c4e66",
    o: "#a88630", g: "#f4ce56",
    d: "#761024", r: "#c21e38", R: "#f84860", p: "#ffc6d0", W: "#ffffff"
  };

  function dot(x, y, c) {
    if (!c || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph);
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const cx = 10.5, cy = 10.5;

    // 奥のベルベット帯
    for (let a = 180; a <= 360; a += 5) {
      const rad = (a * Math.PI) / 180;
      const x = Math.round(cx + Math.cos(rad) * 7.5);
      const dyTilt = Math.round((x - cx) * tilt * 0.14);
      const y = Math.round(cy + Math.sin(rad) * 3.5) + dyTilt;
      dot(x, y, "l");
      dot(x, y + 1, "b");
      dot(x, y + 2, "k");
    }
    // 手前のベルベット帯
    for (let a = 0; a <= 180; a += 4) {
      const rad = (a * Math.PI) / 180;
      const x = Math.round(cx + Math.cos(rad) * 7.5);
      const dyTilt = Math.round((x - cx) * tilt * 0.14);
      const y = Math.round(cy + Math.sin(rad) * 3.5) + dyTilt;
      dot(x, y, "l");
      dot(x, y + 1, a > 50 && a < 130 ? "l" : "b");
      dot(x, y + 2, "k");
      dot(x, y + 3, "k");
    }
    // 中央の赤い丸石と金の石座（奥がふっと明るくなる）
    const gx = 10, gy = 14;
    dot(gx, gy - 1, "g"); dot(gx + 1, gy - 1, "g");
    dot(gx - 1, gy, "g"); dot(gx + 2, gy, "o");
    dot(gx - 1, gy + 1, "g"); dot(gx + 2, gy + 1, "o");
    dot(gx, gy + 2, "o"); dot(gx + 1, gy + 2, "o");

    dot(gx, gy, pulse > 0.55 ? "p" : "R");
    dot(gx + 1, gy, pulse > 0.35 ? "R" : "r");
    dot(gx, gy + 1, "r");
    dot(gx + 1, gy + 1, "d");
    if (pulse > 0.65) dot(gx, gy, "W");
    return canvas;
  };
})();
return choker_8bit;
},
function(){
const tiara_8bit = (() => {
  // ティアラ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#5e6c86", s: "#98a6c2", a: "#cedaee", w: "#fafcff", W: "#ffffff",
    d: "#2268a8", b: "#48a8e4", l: "#9ce0ff"
  };

  const rows = [
    "........wp........",
    ".......w..s.......",
    "......w.lb.s......",
    ".....a.llbd.s.....",
    "...w.s.lbbd.s.w...",
    "...s.s..bd..s.s...",
    "..a.a.a.dd.s.s.k..",
    "ws.s.k.s..s.k.s.sk",
    "s.a.w.s.aa.s.a.k.k",
    ".waaaassaaasskskk.",
    "assssskkkkkkksssk."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const seq = t % 48;
    const gL = (seq >= 0 && seq <= 12);
    const gC = (seq >= 15 && seq <= 29);
    const gR = (seq >= 32 && seq <= 45);
    const shineX = 2 + (t / N) * 18;

    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === "." || ch === "p") continue;
        const x = 2 + i;
        if (j === 9 && Math.abs(x - shineX) < 1.2) ch = "W";
        dot(x, 5 + j, ch);
      }
    }
    // 順にきらきらと光る真珠と中央のしずく宝石
    dot(10, 5, gC ? "W" : "w"); dot(11, 5, gC ? "W" : "a");
    dot(5, 9, gL ? "W" : "w");
    dot(16, 9, gR ? "W" : "w");
    dot(2, 12, gL ? "W" : "w");
    dot(19, 12, gR ? "W" : "w");
    if (gC && seq >= 18 && seq <= 25) {
      dot(10, 7, "W"); dot(9, 7, "l"); dot(10, 6, "W");
    }
    if (gL && seq >= 3 && seq <= 9) dot(5, 8, "W");
    if (gR && seq >= 35 && seq <= 41) dot(16, 8, "W");
    return canvas;
  };
})();
return tiara_8bit;
},
function(){
const penlight_8bit = (() => {
  // ペンライト　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function lerpRgb(a, b, u) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * u),
      Math.round(a[1] + (b[1] - a[1]) * u),
      Math.round(a[2] + (b[2] - a[2]) * u)
    ];
  }
  function hex(rgb) {
    return "#" + rgb.map(v => v.toString(16).padStart(2, "0")).join("");
  }
  function ledColor(u) {
    const red = [248, 56, 82], blue = [56, 146, 255], yellow = [255, 210, 40];
    if (u < 1 / 3) return lerpRgb(red, blue, u * 3);
    if (u < 2 / 3) return lerpRgb(blue, yellow, (u - 1 / 3) * 3);
    return lerpRgb(yellow, red, (u - 2 / 3) * 3);
  }

  function dot(x, y, col) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph) * 0.24;
    const base = ledColor(t / N);
    const deep = hex(base.map(v => Math.round(v * 0.62)));
    const main = hex(base);
    const lit = hex(base.map(v => Math.min(255, Math.round(v + (255 - v) * 0.45))));
    const core = hex(base.map(v => Math.min(255, Math.round(v + (255 - v) * 0.72))));

    const P = {
      s: "#7d92bc", a: "#bacce8", w: "#e8f0fa", W: "#fffefc",
      m: "#7e8aa6", M: "#d4e0f0",
      d: deep, b: main, l: lit, c: core
    };

    const cos = Math.cos(wave), sin = Math.sin(wave);
    const pivX = 10.5, pivY = 18.5;

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const rx = x - pivX, ry = y - pivY;
        const lx = Math.round(rx * cos + ry * sin + pivX);
        const ly = Math.round(-rx * sin + ry * cos + pivY);
        let ch = null;
        if (ly >= 2 && ly <= 12) {
          // 輪郭がはっきり読める発光円筒部（赤→青→黄）
          if (ly === 2 && lx >= 9 && lx <= 12) ch = lx === 9 ? "l" : "d";
          else if (ly >= 3 && ly <= 12 && lx >= 8 && lx <= 13) {
            if (lx === 8) ch = "d";
            else if (lx === 9) ch = "l";
            else if (lx === 10 || lx === 11) ch = "c";
            else if (lx === 12) ch = "b";
            else ch = "d";
          }
        } else if (ly === 13 && lx >= 9 && lx <= 12) {
          ch = lx >= 11 ? "m" : "M";
        } else if (ly >= 14 && ly <= 18 && lx >= 9 && lx <= 12) {
          if (lx === 9) ch = "W";
          else if (lx === 10) ch = (ly === 15 || ly === 16) ? "b" : "w";
          else if (lx === 11) ch = "a";
          else ch = "s";
        } else if (ly === 19 && lx >= 9 && lx <= 12) {
          ch = lx >= 11 ? "m" : "s";
        }
        if (ch) dot(x, y, P[ch]);
      }
    }
    return canvas;
  };
})();
return penlight_8bit;
},
function(){
const cheerfan_8bit = (() => {
  // 応援うちわ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#20202e", d: "#303042", m: "#4a4a60",
    s: "#8298c2", a: "#c0d0e8", w: "#eaf2fc", W: "#fffefc",
    o: "#c49216", y: "#fad236", Y: "#fff69a",
    q: "#c04472", p: "#f8729e", P: "#ffc2d6"
  };

  function dot(x, y, c) {
    if (!c || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph) * 0.2;
    const starGlint = (t % 24 >= 5 && t % 24 <= 12);
    const cos = Math.cos(wave), sin = Math.sin(wave);
    const pivX = 11.5, pivY = 20.5;

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const rx = x - pivX, ry = y - pivY;
        const lx = Math.round(rx * cos + ry * sin + pivX);
        const ly = Math.round(-rx * sin + ry * cos + pivY);
        let ch = null;
        // 持ち手
        if (ly >= 17 && ly <= 21 && lx >= 11 && lx <= 12) {
          ch = lx === 11 ? "m" : "k";
        }
        // 白フリルと丸い黒い扇面
        const dx = lx - 11.5, dy = ly - 9.5;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const scallop = 7.4 + Math.sin(ang * 12) * 0.55;
        if (d <= scallop && d > 5.8) {
          const fold = Math.cos(ang * 12);
          ch = (dy > 3.5 || fold < -0.35) ? "s" : fold > 0.35 ? "W" : "w";
        } else if (d <= 5.8) {
          ch = dx + dy > 3.5 ? "k" : dx + dy < -3.5 ? "m" : "d";
        }
        // 黄色い星（左上）
        if ((lx === 9 && ly >= 6 && ly <= 9) || (ly === 7 && lx >= 8 && lx <= 10)) {
          ch = (lx === 10 && ly >= 8) ? "o" : (starGlint ? "Y" : "y");
        }
        // 桃色のハート（右下）
        if (
          (ly === 10 && (lx === 12 || lx === 14)) ||
          (ly === 11 && lx >= 12 && lx <= 14) ||
          (ly === 12 && lx === 13)
        ) {
          ch = (lx === 14 && ly === 11) || ly === 12 ? "q" : (lx === 12 && ly === 10 ? "P" : "p");
        }
        if (ch) dot(x, y, ch);
      }
    }
    return canvas;
  };
})();
return cheerfan_8bit;
}
]);
