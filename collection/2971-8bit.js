window.pixelBatch("2971-8bit",[
function(){
const tonguedepressor_8bit = (() => {
  // 舌圧子　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#885630", b: "#b6804c", c: "#d8a66a", d: "#f0c890",
    e: "#fae5bc", W: "#fffbe8", g: "#c69258"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ang = -0.68 + 0.08 * Math.sin(phase);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const pivX = 4.6, pivY = 16.4;
    const shine = -3 + ((t * 0.65) % 24);

    // 裏の薄い木厚み
    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - (pivX + 0.6), dy = sy - (pivY + 1.0);
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const cx = Math.max(1.5, Math.min(16.0, lx));
        if (Math.hypot(lx - cx, ly) <= 2.4) {
          dot(sx, sy, ly > 0.5 ? "a" : "b");
        }
      }
    }

    // 平らな表面
    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const cx = Math.max(1.5, Math.min(16.0, lx));
        const d = Math.hypot(lx - cx, ly);
        if (d > 2.4) continue;

        let col = "c";
        if (ly < -1.0) col = "d";
        else if (ly > 1.1) col = "b";
        if (Math.sin(ly * 3.0 + Math.sin(lx * 0.4)) > 0.7 && d < 2.0) col = "g";

        const sd = lx - shine;
        if (sd >= -1.0 && sd <= 1.0) col = "W";
        else if (sd > 1.0 && sd <= 2.2) col = "e";

        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return tonguedepressor_8bit;
},
function(){
const gauzepack_8bit = (() => {
  // 滅菌ガーゼ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#6c82ad", S: "#96aac9", A: "#c2d0e6", L: "#e4ecf7", W: "#ffffff", P: "#839ac2"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const lift = 1.6 + 1.8 * (0.5 + 0.5 * Math.cos(phase)); // 滑らかな浮き
    const cx = 10.5, cy = 12.2, hw = 8.2, hh = 4.6;

    // 4層重ねの白い織り目ガーゼ（下層エッジは青灰でくっきり分離）
    for (let l = 3; l >= 0; l--) {
      const yc = cy + (l - 1) * 1.4;
      for (let y = Math.floor(yc - hh); y <= Math.ceil(yc + hh); y++) {
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          const v = (y - yc) / hh;
          const a = u + v, b = v - u;
          if (Math.abs(a) > 1.0 || Math.abs(b) > 1.0) continue;

          if (l > 0) {
            let col = x < cx ? "A" : "S";
            if (Math.abs(a) > 0.80 || Math.abs(b) > 0.80) col = l % 2 === 1 ? "D" : "S";
            dot(x, y, col);
          } else {
            const foldLine = (a - b) - (2.0 - lift * 0.28);
            if (foldLine > 0.05) {
              dot(x, y, ((x + y) & 1) ? "P" : "S");
              continue;
            }
            const weave = ((x & 1) === 0 && (y & 1) === 0);
            let col = weave ? "L" : "W";
            if (foldLine > -0.25) col = "P";
            else if (a > 0.85 || b > 0.85) col = x < cx ? "S" : "D";
            dot(x, y, col);
          }
        }
      }
    }

    // ふわっとめくれる右上角（白い塗り三角＋青灰の縁）
    const il = Math.round(lift);
    const fx = 18 - Math.round(lift * 0.45);
    const fy = 10 - il;
    for (let dy = -il; dy <= 1; dy++) {
      for (let dx = -il - 1; dx <= 1; dx++) {
        if (dx + dy > 1) continue;
        if (dy - dx > 2) continue;
        if (dx < -il - 1) continue;
        let col = "W";
        if (dy === -il || dx === -il - 1) col = "S";
        else if (dx + dy === 1) col = "A";
        dot(fx + dx, fy + dy, col);
      }
    }
    return canvas;
  };
})();
return gauzepack_8bit;
},
function(){
const plastercast_8bit = (() => {
  // ギプス包帯　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#7b8bb0", S: "#a9b9d8", A: "#d0dcef", L: "#eaf0fa", W: "#ffffff",
    K: "#363b54", H: "#5c6684"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.075 * Math.cos(phase);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 10.5, cy = 11.2;
    const shine = -9 + ((t * 0.65) % 26);

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;

        const upY = Math.max(-6.8, Math.min(4.2, ly));
        const dUp = Math.hypot(lx + 4.4, ly - upY);
        const rUp = 3.0;

        const loX = Math.max(-4.4, Math.min(6.4, lx));
        const dLo = Math.hypot(lx - loX, ly - 4.0);
        const rLo = 2.8 - ((loX + 4.4) / 10.8) * 0.5;

        const inUp = dUp <= rUp;
        const inLo = dLo <= rLo;
        if (!inUp && !inLo) continue;

        let col = "A";
        if (inLo && (!inUp || ly > lx + 7.5)) {
          const ny = (ly - 4.0) / rLo;
          col = ny < -0.45 ? "L" : ny > 0.5 ? "D" : ny > 0.15 ? "S" : "A";
          if (Math.sin(lx * 1.9 + ly * 0.8) > 0.72) col = "D";
        } else {
          const nx = (lx + 4.4) / rUp;
          col = nx < -0.45 ? "L" : nx > 0.5 ? "D" : nx > 0.15 ? "S" : "A";
          if (Math.sin(ly * 1.9 - lx * 0.7) > 0.72) col = "D";
        }

        // 上と右の空洞穴（腕なし）
        if (Math.hypot((lx + 4.4) / 2.2, (ly + 6.9) / 1.2) <= 1.0 && ly < -5.6) col = "K";
        if (Math.hypot((lx - 6.6) / 1.1, (ly - 4.0) / 1.8) <= 1.0 && lx > 5.4) col = "K";

        if (col !== "K") {
          const sd = (lx + ly * 0.5) - shine;
          if (sd >= -0.9 && sd <= 0.9) col = "W";
          else if (sd > 0.9 && sd <= 2.0 && (col === "A" || col === "L")) col = "L";
        }
        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return plastercast_8bit;
},
function(){
const dentalmirror_8bit = (() => {
  // 歯科用ミラー　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#465270", S: "#7c8dae", A: "#b8c9e4", C: "#e2ecfc", W: "#ffffff",
    b: "#64a4de", c: "#a6daf8", n: "#d8f4ff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const rot = 0.09 * Math.sin(phase);
    const ang = -0.78 + rot * 0.4;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const ox = 3.2, oy = 18.6;
    const glint = -6 + ((t * 0.55) % 15);

    // 銀の細長い柄
    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (lx >= 0 && lx <= 15.8 && Math.abs(ly) <= (lx > 12 ? 0.65 : 1.0)) {
          let col = ly < -0.25 ? "C" : ly > 0.35 ? "D" : "A";
          if (lx > 2 && lx < 10 && Math.abs(ly + 0.35) < 0.35 && Math.sin(phase) > 0) col = "W";
          dot(sx, sy, col);
        }
      }
    }

    // 右上の丸鏡
    const mx = 15.4, my = 6.2;
    const mrX = 3.8;
    const mrY = 2.9 + Math.cos(phase) * 0.35;
    const cm = Math.cos(-0.35), sm = Math.sin(-0.35);

    // 鏡の銀縁の厚み
    for (let y = 2; y <= 11; y++) {
      for (let x = 11; x <= 20; x++) {
        const dx = x - mx - 0.5, dy = y - my + 0.7;
        const ex = (dx * cm + dy * sm) / (mrX + 0.4);
        const ey = (-dx * sm + dy * cm) / (mrY + 0.4);
        if (ex * ex + ey * ey <= 1.0) dot(x, y, "D");
      }
    }

    // 鏡面と反射光
    for (let y = 2; y <= 10; y++) {
      for (let x = 11; x <= 20; x++) {
        const dx = x - mx, dy = y - my;
        const ex = (dx * cm + dy * sm) / mrX;
        const ey = (-dx * sm + dy * cm) / mrY;
        const d2 = ex * ex + ey * ey;
        if (d2 > 1.0) continue;
        let col = "c";
        if (d2 > 0.62) {
          col = (dx + dy) < -0.5 ? "W" : (dx + dy) > 1.2 ? "D" : "A";
        } else {
          col = (ex + ey) > 0.25 ? "b" : (ex + ey) < -0.25 ? "n" : "c";
          const sd = (dx + dy * 1.1) - glint;
          if (sd >= -0.8 && sd <= 0.8) col = "W";
        }
        dot(x, y, col);
      }
    }

    // きらり火花
    if (t >= 18 && t <= 26) {
      dot(13, 4, "W"); dot(12, 4, "n"); dot(14, 4, "n"); dot(13, 3, "n"); dot(13, 5, "n");
    }
    return canvas;
  };
})();
return dentalmirror_8bit;
},
function(){
const oxygenmask_8bit = (() => {
  // 酸素マスク　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    b: "#205898", c: "#449ce0", d: "#84cefc",
    D: "#6384ae", S: "#98bee2", A: "#d0e6fa", W: "#ffffff",
    L: "#8ca0c4"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const fog = 0.5 + 0.5 * Math.cos(phase);
    const sway = Math.sin(phase) * 1.1;

    // 白いゴムひも（青灰の縁で背景から浮く）
    for (const [sx, sy, c] of [
      [5, 7, "L"], [4, 7, "W"], [3, 8, "W"], [2, 9, "L"], [3, 10, "W"], [4, 11, "L"],
      [16, 7, "L"], [17, 7, "W"], [18, 8, "L"], [19, 9, "L"], [18, 10, "L"], [17, 11, "L"]
    ]) dot(sx, sy, c);

    // 下に揺れる酸素チューブ
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const tx = Math.round(10 + Math.sin(u * Math.PI * 1.1) * sway + u * sway * 0.4);
      const ty = 13 + i;
      dot(tx, ty, i % 2 === 0 ? "d" : "c");
      dot(tx + 1, ty, "b");
    }

    // 三角形の半透明マスク本体（水色クッション帯）
    for (let y = 3; y <= 12; y++) {
      const u = (y - 3) / 9;
      const hw = Math.round(1.4 + u * 5.0);
      for (let x = Math.round(10.5 - hw); x <= Math.round(10.5 + hw); x++) {
        const nx = (x - 10.5) / Math.max(1, hw);
        let col = "S";
        if (Math.abs(nx) > 0.72 || y === 12 || y === 3) {
          col = nx > 0.35 || y === 12 ? "b" : nx < -0.35 ? "d" : "c";
        } else {
          col = nx < -0.15 ? "A" : nx > 0.35 ? "D" : "S";
          const fd = Math.hypot(nx * 1.15, (u - 0.65) * 1.6);
          if (fd < fog * 0.85) {
            col = fd < fog * 0.45 ? "W" : (((x + y) & 1) ? col : "A");
          }
          if (y === 10 && (x === 7 || x === 14)) col = "b";
        }
        dot(x, y, col);
      }
    }
    // 鼻あて銀クリップ・下の接続口
    dot(10, 3, "W"); dot(11, 3, "L");
    dot(10, 12, "d"); dot(11, 12, "b");
    dot(10, 13, "c"); dot(11, 13, "b");
    return canvas;
  };
})();
return oxygenmask_8bit;
},
function(){
const yogaball_8bit = (() => {
  // バランスボール　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#9c265c", b: "#ce4480", c: "#f272a6", d: "#ffa8ce",
    e: "#ffe0ee", W: "#ffffff", r: "#b4306c", g: "#fa96be"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let cy = 11, rx = 7.2, ry = 7.2, flat = 0;

    if (u < 0.50) {
      const k = u / 0.50;
      cy = 11.4 - Math.sin(k * Math.PI) * 3.0;
      const st = Math.abs(Math.cos(k * Math.PI)) * 0.45;
      rx = 7.0 - st * 0.5;
      ry = 7.0 + st * 0.7;
    } else if (u < 0.78) {
      const k = (u - 0.50) / 0.28;
      const sq = Math.sin(k * Math.PI);
      rx = 7.0 + sq * 1.4;
      ry = 7.0 - sq * 1.3;
      cy = 18.6 - ry;
      flat = sq;
    } else {
      const k = (u - 0.78) / 0.22;
      const sq2 = Math.sin(k * Math.PI * 2) * 0.3;
      rx = 7.0 + sq2 * 0.6;
      ry = 7.0 - sq2 * 0.6;
      cy = 18.6 - ry;
    }

    const cx = 10.5;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = (flat > 0.1 && ny > 0.3)
          ? nx * nx + Math.pow(ny, 2.0 + flat * 1.8)
          : nx * nx + ny * ny;
        if (d > 1.0) continue;

        const ld = Math.hypot(nx + 0.35, ny + 0.38);
        let col = "c";
        if (ny > 0.62 || nx > 0.62 || (d > 0.85 && (nx > 0 || ny > 0))) col = "a";
        else if (nx > 0.28 || ny > 0.34) col = "b";
        else if (ld < 0.28) col = "W";
        else if (ld < 0.5) col = "e";
        else if (ld < 0.8) col = "d";

        // 細い横の筋
        const rib = Math.abs(((ny - 0.18 * (1 - nx * nx)) * 2.5 + 10) % 1.0);
        if (rib < 0.14 && Math.abs(ny) < 0.78 && ld > 0.32) {
          col = ny > 0.3 ? "a" : "r";
        }
        dot(x, y, col);
      }
    }
    return canvas;
  };
})();
return yogaball_8bit;
},
function(){
const rollerskate_8bit = (() => {
  // ローラースケート　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#7286af", S: "#a4b6d4", A: "#d6e1f2", W: "#ffffff",
    r: "#8c182c", R: "#d82838", F: "#fc6668",
    b: "#1a52a8", c: "#368ee8", d: "#84d2ff",
    M: "#4f5872", L: "#96a4c2"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawWheel(wx, wy, ang, back) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.0) continue;
        let col = back ? "r" : "R";
        if (d < 0.8) col = "W";
        else {
          const sp = Math.cos((Math.atan2(dy, dx) + ang) * 2.0);
          if (sp > 0.45) col = back ? "R" : "F";
          else if (dx > 0 && dy > 0) col = "r";
        }
        dot(wx + dx, wy + dy, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const wAng = phase * 2.0;
    const lift = Math.round(Math.sin(phase * 2) * 0.6);

    // 奥の2輪
    drawWheel(8, 16, wAng, true);
    drawWheel(15, 16 + lift, wAng, true);

    // 白いハイカット靴（右向き）
    for (let y = 3; y <= 13; y++) {
      const yOff = y > 9 ? lift : 0;
      if (y <= 9) {
        for (let x = 4; x <= 10; x++) {
          let col = "A";
          if (y <= 4) col = y === 3 ? "d" : "c";
          else if (x === 4) col = "W";
          else if (x === 10) col = "D";
          else if (x === 9 && y % 2 === 1) col = "D";
          dot(x, y, col);
        }
      } else {
        const x1 = y === 10 ? 15 : y === 11 ? 17 : 17;
        for (let x = 4; x <= x1; x++) {
          let col = "A";
          if (y === 13) col = "M";
          else if (x === 4 || x === x1) col = "D";
          else if (y === 10 && x > 10) col = "W";
          if (y === 11 && (x === 7 || x === 9)) col = "c";
          if (y === 12 && (x === 8 || x === 10)) col = "c";
          dot(x, y + yOff, col);
        }
      }
    }
    // 金属プレートと青いストッパー
    for (let x = 5; x <= 16; x++) dot(x, 14 + (x > 11 ? lift : 0), x < 10 ? "L" : "M");
    dot(17, 14 + lift, "c"); dot(18, 14 + lift, "d");
    dot(17, 15 + lift, "b"); dot(18, 15 + lift, "b");
    dot(18, 16 + lift, "b");

    // 手前の2輪
    drawWheel(6, 17, wAng, false);
    drawWheel(13, 17 + lift, wAng, false);
    return canvas;
  };
})();
return rollerskate_8bit;
},
function(){
const dartboard_8bit = (() => {
  // ダーツボード　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#1f2232", K: "#363b52", C: "#eae0c4", W: "#fffbe8",
    r: "#a41e2c", R: "#e6303c", P: "#ff908a",
    g: "#186e40", G: "#2ea85a",
    M: "#7a89a6", A: "#c8d4e8", H: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * Math.PI * 2;
    const flash = Math.cos(sweep) > 0.5;
    const cx = 11.5, cy = 11.5;

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 9.6) continue;

        let ang = Math.atan2(dy, dx);
        if (ang < 0) ang += Math.PI * 2;
        const sect = Math.floor(((ang + Math.PI / 12) % (Math.PI * 2)) / (Math.PI / 6));
        const even = sect % 2 === 0;

        let diff = Math.abs(ang - sweep);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;

        let col = "k";
        if (r > 8.1) {
          col = diff < 0.45 ? "H" : diff < 0.9 ? "A" : r > 8.9 ? "M" : "k";
        } else if (r >= 6.8) {
          col = even ? "R" : "G";
        } else if (r >= 4.4) {
          col = even ? "k" : "C";
          if (even && dx < -1 && dy < -1) col = "K";
        } else if (r >= 3.2) {
          col = even ? "r" : "g";
        } else if (r >= 1.6) {
          col = even ? "k" : "C";
        } else if (r >= 0.8) {
          col = flash ? "G" : "g";
        } else {
          col = flash ? "H" : "P";
        }
        if (dx === 0 && dy === 0) col = flash ? "H" : "R";
        dot(x, y, col);
      }
    }
    return canvas;
  };
})();
return dartboard_8bit;
},
function(){
const kickboard_8bit = (() => {
  // ビート板　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    b: "#145698", c: "#228ad6", d: "#46baf8", n: "#94e0ff", e: "#e0f8ff", W: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function inBoard(lx, ly) {
    if (ly < -7.4 || ly > 7.4) return false;
    if (ly <= -0.8) return Math.hypot(lx / 6.5, (ly + 0.8) / 6.6) <= 1.0;
    const hw = 6.5 - ((ly + 0.8) / 8.2) * 1.0;
    return Math.abs(lx) <= hw;
  }

  function inHole(lx, ly) {
    return (Math.abs(lx + 2.4) <= 1.25 || Math.abs(lx - 2.4) <= 1.25) && Math.abs(ly + 3.2) <= 0.85;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.14 * Math.cos(phase);
    const bob = Math.sin(phase) * 0.6;
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 10.5, cy = 10.5 + bob;
    const shine = -8 + ((t * 0.65) % 24);

    // 発泡ビート板の厚み（右下）
    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - (cx + 0.5), dy = sy - (cy + 1.2);
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (!inBoard(lx, ly) || inHole(lx, ly)) continue;
        dot(sx, sy, lx > 2 || ly > 5 ? "b" : "c");
      }
    }

    // 表面
    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (!inBoard(lx, ly) || inHole(lx, ly)) continue;

        let col = "d";
        if (ly > 5.4 || lx > 4.6) col = "c";
        else if (ly < -4.8 && lx < 1.5) col = "n";
        if (Math.abs((ly - 2) + lx * 0.35) < 0.7 && Math.abs(lx) < 4.5) col = "n";
        const sd = (lx + ly * 0.65) - shine;
        if (sd >= -0.8 && sd <= 0.8) col = "W";
        else if (sd > 0.8 && sd <= 2.0) col = "e";
        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return kickboard_8bit;
},
function(){
const swimfin_8bit = (() => {
  // 足ひれ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#14182e", n: "#122658", b: "#1d428e", c: "#366cc6",
    a: "#2086d4", d: "#42b8f8", e: "#8ee0ff", W: "#e0f6ff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    for (let x = 2; x <= 19; x++) {
      const u = (x - 2) / 17;
      const flex = u <= 0.34 ? 0 : Math.pow((u - 0.34) / 0.66, 1.4) * 2.0 * Math.sin(phase - (u - 0.34) * 2.4);
      const cy = 10.5 + flex;

      let topY, botY;
      if (u < 0.38) {
        const k = u / 0.38;
        topY = 10.5 - 2.6 * Math.sin(Math.pow(k, 0.55) * Math.PI * 0.72);
        botY = 10.5 + 2.8 * Math.sin(Math.pow(k, 0.5) * Math.PI * 0.62);
      } else {
        const k = (u - 0.38) / 0.62;
        const flare = 2.6 + 2.2 * Math.pow(k, 0.65);
        const endTaper = k > 0.88 ? (k - 0.88) / 0.12 : 0;
        const h = flare * (1 - endTaper * endTaper * 0.45);
        topY = cy - h * 0.85;
        botY = cy + h * 0.9;
      }

      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        const v = (y - topY) / Math.max(1, botY - topY);
        let col = "b";
        if (u < 0.38) {
          col = v < 0.25 ? "c" : v > 0.78 ? "n" : "b";
          if (u < 0.16 && v >= 0.24 && v <= 0.72) col = "k";
          if (u >= 0.24 && v > 0.66 && v < 0.88) col = "d";
        } else {
          if (v < 0.16) col = "c";
          else if (v > 0.84) col = "n";
          else if (Math.abs(v - 0.48) < 0.12) col = "e";
          else if (v > 0.68) col = "a";
          else col = "d";
          if (v > 0.18 && v < 0.32 && Math.abs(flex) > 0.7) col = "W";
        }
        dot(x, y, col);
      }
    }
    return canvas;
  };
})();
return swimfin_8bit;
}
]);
