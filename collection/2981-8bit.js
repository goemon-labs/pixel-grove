window.pixelBatch("2981-8bit",[
function(){
const goldmedal_8bit = (() => {
  // 金メダル　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    r: "#88142a", R: "#ce2436", P: "#f84e56",
    L: "#becbe2", W: "#ffffff",
    g: "#804810", m: "#b87416", y: "#e8ac22", Y: "#fedb4c", H: "#fff4a2",
    M: "#92a0bc", A: "#d6e2f6"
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
    const sway = 0.09 * Math.sin(phase);
    const cosA = Math.cos(sway), sinA = Math.sin(sway);
    const pivX = 10.5, pivY = 1.5;
    const shine = -8 + ((t * 0.72) % 22);

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        let col = ".";

        // 赤と白のしまリボン（V字）
        if (ly >= 0.5 && ly <= 7.8) {
          const u = ly / 7.8;
          const lc = -4.6 * (1 - u) - 0.8 * u;
          const rc = 4.6 * (1 - u) + 0.8 * u;
          const dl = lx - lc;
          if (Math.abs(dl) <= 1.7) {
            col = Math.abs(dl) < 0.55 ? (ly < 4 ? "W" : "L") : (dl > 0.9 ? "r" : dl < -0.9 ? "P" : "R");
          }
          const dr = lx - rc;
          if (Math.abs(dr) <= 1.7 && (col === "." || ly > 3.5)) {
            col = Math.abs(dr) < 0.55 ? (ly < 5 ? "W" : "L") : (dr > 0.9 ? "r" : dr < -0.9 ? "P" : "R");
          }
        }
        // 銀の留め具
        if (ly >= 7.2 && ly <= 8.6 && Math.abs(lx) <= 2.2) {
          col = ly < 8 ? "A" : "M";
        }
        // 丸い金メダル＋中央星模様
        const mx = lx, my = ly - 13.4;
        const r = Math.hypot(mx, my);
        if (r <= 5.2) {
          if (r > 4.1) {
            col = mx + my < -1 ? "H" : mx + my > 2.5 ? "g" : "m";
          } else {
            col = mx + my < -1.5 ? "Y" : mx + my > 2.2 ? "m" : "y";
            // 星模様（5角星風シンプルシルエット）
            const inS = (Math.abs(mx) <= 0.9 && my >= -3.0 && my <= 1.5) ||
              (Math.abs(my + 0.4) <= 0.9 && Math.abs(mx) <= 2.8) ||
              (my >= 0.3 && my <= 2.4 && Math.abs(Math.abs(mx) - (my * 0.9)) <= 0.9);
            if (inS) col = my < 0 ? "H" : "Y";
          }
          const sd = (mx + my * 0.85) - shine;
          if (sd >= -0.9 && sd <= 0.8) col = "W";
          else if (Math.abs(sd) < 1.8 && col !== "g") col = "H";
        }
        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return goldmedal_8bit;
},
function(){
const podium_8bit = (() => {
  // 表彰台　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    b: "#143e86", c: "#2672ce", d: "#52aaf2", n: "#9cdaff",
    D: "#7b8fb8", A: "#bcc9e2", L: "#e6eef9", W: "#ffffff",
    g: "#eab234", y: "#ffe072", Y: "#fff4ba"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function block(x0, x1, yTop, yBot, lit, goldAmt) {
    // 天面
    for (let x = x0 + 1; x <= x1 + 1; x++) {
      let col = lit ? "W" : "L";
      if (goldAmt > 0.3 && x >= x0 + 1 && x <= x1) col = goldAmt > 0.68 ? "Y" : "y";
      dot(x, yTop - 1, col);
    }
    // 右側面
    for (let y = yTop; y < yBot; y++) dot(x1 + 1, y, "b");
    // 正面（白枠＋青面）
    for (let y = yTop; y <= yBot; y++) {
      for (let x = x0; x <= x1; x++) {
        let col = "c";
        if (y === yTop) col = lit ? "W" : "L";
        else if (y === yBot) col = "D";
        else if (x === x0) col = lit ? "W" : "A";
        else if (x === x1) col = "D";
        else if (y === yTop + 1) col = lit ? "n" : "b";
        else if (lit && y === yTop + 2) col = "n";
        else if (x === x0 + 1) col = "d";
        else if (x === x1 - 1) col = "b";
        dot(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const goldAmt = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    const seq = Math.floor((t / N) * 4);
    const litL = seq === 0 || seq === 3;
    const litC = seq === 0 || seq === 1;
    const litR = seq === 2 || seq === 3;

    // 中央の天面に差し込む淡い金色の光（縦ディザーの光線）
    if (goldAmt > 0.25) {
      const bh = Math.round(goldAmt * 4);
      for (let dy = 1; dy <= bh; dy++) {
        const y = 7 - dy;
        for (let x = 8; x <= 13; x++) {
          if (((x + dy) & 1) === 0 && (x >= 9 && x <= 12 || dy < 3)) {
            dot(x, y, x >= 10 && x <= 11 ? "Y" : "y");
          }
        }
      }
    }

    // 3段（左2位・右3位・中央1位）
    block(2, 6, 12, 18, litL, 0);
    block(15, 19, 14, 18, litR, 0);
    block(8, 13, 8, 18, litC, goldAmt);

    // 中央の星装飾
    dot(10, 11, "y"); dot(11, 11, "Y");
    dot(9, 12, "y"); dot(10, 12, "Y"); dot(11, 12, "W"); dot(12, 12, "g");
    dot(10, 13, "y"); dot(11, 13, "g");

    // 共通ベース陰
    for (let x = 2; x <= 19; x++) dot(x, 19, "D");
    if (goldAmt > 0.72) {
      dot(7, 5, "W"); dot(14, 4, "W");
    }
    return canvas;
  };
})();
return podium_8bit;
},
function(){
const scoreboard_8bit = (() => {
  // 得点板　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    n: "#162244", N: "#223668", b: "#3a5698",
    D: "#7c90b8", A: "#c2cee6", L: "#e8eef9", W: "#ffffff",
    M: "#647494", C: "#d8e4f6", R: "#e2424a", B: "#3296ec"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function card(x0, y0, x1, y1, acc) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let col = "W";
        if (y === y1) col = "D";
        else if (x === x1) col = "A";
        else if (y === y0 + 1) col = acc;
        dot(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    let flip = 0;
    if (t >= 4 && t < 24) flip = Math.sin(((t - 4) / 20) * Math.PI * 0.5) * Math.PI;
    else if (t >= 24 && t < 40) flip = Math.cos(((t - 24) / 16) * Math.PI * 0.5) * Math.PI;
    if (t === 0) flip = 0.72;

    // 濃紺の卓上折りたたみフレーム
    for (let y = 7; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === 7 && (x === 2 || x === 19)) continue;
        let col = "N";
        if (y === 7 || x === 2) col = "b";
        else if (y >= 17 || x === 19) col = "n";
        dot(x, y, col);
      }
    }
    // 折りたたみ足
    dot(2, 18, "n"); dot(3, 18, "n"); dot(18, 18, "n"); dot(19, 18, "n");
    // 中央仕切り
    for (let y = 8; y <= 16; y++) {
      dot(10, y, "b"); dot(11, y, "n");
    }

    // 左右2枚ずつの白いめくり札（赤・青の上帯のみ、数字なし）
    card(3, 9, 5, 16, "R");
    card(7, 9, 9, 16, "R");
    card(12, 9, 14, 16, "B");
    card(16, 9, 18, 16, "B");

    // 右端のめくれる白い札
    const hingeY = 8;
    const h = Math.round(8 * Math.cos(flip));
    if (Math.abs(h) < 1) {
      for (let x = 15; x <= 19; x++) dot(x, hingeY, "W");
    } else if (h > 0) {
      for (let y = hingeY + 1; y <= hingeY + h; y++) {
        for (let x = 16; x <= 18; x++) {
          dot(x, y, y === hingeY + h ? "D" : y === hingeY + 2 ? "B" : "W");
        }
      }
    } else {
      const yTop = Math.max(2, hingeY + h);
      for (let y = yTop; y < hingeY; y++) {
        for (let x = 16; x <= 18; x++) {
          dot(x, y, y === yTop ? "D" : "A");
        }
      }
    }

    // 上部の銀リング（札の上でくっきり）
    for (const rx of [4, 8, 13, 17]) {
      dot(rx, 6, "C"); dot(rx, 7, "M");
    }
    return canvas;
  };
})();
return scoreboard_8bit;
},
function(){
const fencingfoil_8bit = (() => {
  // フェンシングの剣　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#46506e", S: "#7c8dae", A: "#b8c9e4", C: "#e4eefc", W: "#ffffff",
    k: "#25293b", K: "#464e6a", r: "#a82a34", R: "#e85658"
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
    let lunge = 0, flex = 0;
    if (u < 0.25) lunge = Math.sin((u / 0.25) * Math.PI * 0.5) * 2.0;
    else if (u < 0.55) {
      const k = (u - 0.25) / 0.30;
      lunge = 2.0 * (1 - k);
      flex = Math.sin(k * Math.PI * 2.5) * 1.1 * (1 - k * 0.5);
    } else {
      lunge = -0.4 * Math.sin(((u - 0.55) / 0.45) * Math.PI);
    }
    if (t === 0) { lunge = 1.2; flex = 0.5; }

    const dirX = -0.7071, dirY = -0.7071;
    const perpX = 0.7071, perpY = -0.7071;
    const gx = 15.2 + dirX * lunge;
    const gy = 15.2 + dirY * lunge;
    const len = 14.5;
    const shineS = ((t * 0.75) % (len + 5)) - 2;

    // 細い真っ直ぐな剣身（少ししなる）
    for (let s = 0; s <= len * 2; s++) {
      const dist = s * 0.5;
      const k = dist / len;
      const bend = flex * Math.sin(k * Math.PI) * (0.4 + k * 0.7);
      const bx = Math.round(gx + dirX * dist + perpX * bend);
      const by = Math.round(gy + dirY * dist + perpY * bend);
      const col = Math.abs(dist - shineS) < 1.8 ? "W" : dist < 5 ? "C" : "A";
      dot(bx, by, col);
      if (dist < 6) dot(bx, by + 1, "D");
    }
    // 先端の安全ボタン
    const tx = Math.round(gx + dirX * len);
    const ty = Math.round(gy + dirY * len);
    dot(tx, ty, "W");
    if (lunge > 1.3) {
      dot(tx - 1, ty, "C"); dot(tx, ty - 1, "C");
    }

    // グリップと柄頭（右下）
    for (let d = 1; d <= 5; d++) {
      const px = Math.round(gx - dirX * d);
      const py = Math.round(gy - dirY * d);
      dot(px, py, d === 5 ? "A" : "k");
      dot(px - 1, py, d === 5 ? "C" : "K");
    }

    // おわん型の銀ガード＋内側の赤クッション
    for (let sy = 8; sy < S - 1; sy++) {
      for (let sx = 8; sx < S - 1; sx++) {
        const dx = sx - (gx - dirX * 0.4);
        const dy = sy - (gy - dirY * 0.4);
        const along = dx * dirX + dy * dirY;
        const across = dx * perpX + dy * perpY;
        if (Math.abs(across) > 3.4 || along < -1.6 || along > 1.8) continue;
        if (Math.hypot(across / 3.2, (along + 0.8) / 2.4) > 1.0) continue;
        let col = "A";
        if (along < -0.7) col = across < 0 ? "R" : "r";
        else if (across < -1.0) col = "W";
        else if (across > 1.3) col = "D";
        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return fencingfoil_8bit;
},
function(){
const javelin_8bit = (() => {
  // やり投げのやり　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#465272", S: "#7c8dae", A: "#b8c9e4", C: "#e4eefc", W: "#ffffff",
    r: "#90162a", R: "#d62636", P: "#fa585c"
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
    const slide = Math.cos(phase) * 1.4;
    const cosA = Math.cos(-0.7854), sinA = Math.sin(-0.7854);
    const cx = 10.5 + cosA * slide;
    const cy = 10.5 + sinA * slide;
    const glint = 0.5 + 0.5 * Math.cos(phase);

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (lx < -10.5 || lx > 10.5) continue;

        let hw = 0.72, col = "A";
        if (lx > 5.4) {
          hw = 0.98 * (1 - ((lx - 5.4) / 5.2) * 0.9);
          col = ly < -0.1 ? "W" : ly > 0.25 ? "S" : "C";
        } else if (lx >= -2.6 && lx <= 2.6) {
          hw = 0.95;
          const cord = (Math.floor(lx + 10) & 1) === 0;
          col = ly < -0.25 ? "P" : ly > 0.35 ? "r" : (cord ? "R" : "r");
        } else {
          col = ly < -0.2 ? "C" : ly > 0.35 ? "D" : "A";
        }
        if (Math.abs(ly) <= hw) dot(sx, sy, col);
      }
    }

    // 銀の先端にきらめく白い光
    const tx = Math.round(cx + cosA * 10.0);
    const ty = Math.round(cy + sinA * 10.0);
    if (glint > 0.45) {
      dot(tx, ty, "W");
      dot(tx - 1, ty, "C"); dot(tx + 1, ty, "C");
      dot(tx, ty - 1, "C"); dot(tx, ty + 1, "C");
    }
    return canvas;
  };
})();
return javelin_8bit;
},
function(){
const handgrip_8bit = (() => {
  // ハンドグリップ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#212333", K: "#3a3e54", H: "#5e6682", L: "#929eba",
    D: "#4e5874", S: "#8391b0", A: "#bccae4", W: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const mx = x0 + (x1 - x0) * k, my = y0 + (y1 - y0) * k;
      for (let y = Math.floor(my - r - 1); y <= Math.ceil(my + r + 1); y++) {
        for (let x = Math.floor(mx - r - 1); x <= Math.ceil(mx + r + 1); x++) {
          if (Math.hypot(x - mx, y - my) <= r) dot(x, y, fn(k, x - mx));
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sq = 0;
    if (u < 0.35) sq = Math.pow(u / 0.35, 1.2);
    else if (u < 0.50) sq = 1.0;
    else sq = 1.0 - Math.sin(((u - 0.50) / 0.50) * Math.PI * 0.5);
    if (t === 0) sq = 0.2;

    const cx = 10.5, topY = 5.4;
    const ang = 0.38 - sq * 0.22;

    for (const side of [-1, 1]) {
      const a = side * ang;
      const sx = cx + side * 2.0 * Math.cos(sq * 0.3);
      const sy = topY + 0.6;
      const mx = sx + Math.sin(a) * 4.5;
      const my = sy + Math.cos(a) * 4.5;
      const ex = sx + Math.sin(a) * 12.6;
      const ey = sy + Math.cos(a) * 12.6;

      // 銀の金属アーム
      seg(sx, sy, mx, my, 0.72, (k, dx) => dx < 0 ? "A" : "D");
      // 黒い握りハンドル
      seg(mx, my, ex, ey, 1.5, (k, dx) => {
        if (side < 0) return dx < -0.5 ? "H" : dx > 0.6 ? "k" : "K";
        return dx > 0.5 ? "H" : dx < -0.6 ? "k" : "K";
      });
      // 先端の小さな光
      dot(Math.round(ex), Math.round(ey), "L");
    }

    // 上の銀コイルばね（締めると少し縮む）
    const r = 2.6 - sq * 0.35;
    for (let y = 1; y < 10; y++) {
      for (let x = 6; x <= 15; x++) {
        const d = Math.hypot(x - cx, y - topY);
        if (d >= r - 1.1 && d <= r + 0.6) {
          let col = y < topY ? "A" : "S";
          if (x < cx - 0.5 && y < topY - 0.5) col = "W";
          else if (x > cx + 1.0 && y > topY) col = "D";
          dot(x, y, col);
        }
      }
    }
    return canvas;
  };
})();
return handgrip_8bit;
},
function(){
const abroller_8bit = (() => {
  // 腹筋ローラー　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#1d1f2e", K: "#363a4f", H: "#575f78",
    M: "#828eae", A: "#cedaef",
    b: "#14428e", c: "#247cda", d: "#52b4fa", n: "#a4e0ff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function cap(x0, y0, x1, y1, r, fn) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const mx = x0 + (x1 - x0) * k, my = y0 + (y1 - y0) * k;
      for (let y = Math.floor(my - r - 1); y <= Math.ceil(my + r + 1); y++) {
        for (let x = Math.floor(mx - r - 1); x <= Math.ceil(mx + r + 1); x++) {
          if (Math.hypot(x - mx, y - my) <= r) dot(x, y, fn(k, x - mx, y - my));
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 10.6 - Math.sin(phase) * 0.9;
    const cy = 10.6 - Math.sin(phase) * 0.4;
    const spin = -Math.sin(phase) * Math.PI * 2;
    const axX = 0.84, axY = 0.54;
    const shad = Math.sin(phase) * 0.4;

    // 左奥の青いスポンジ持ち手
    cap(cx - axX * 2.5, cy - axY * 2.5, cx - axX * 7.2, cy - axY * 7.2, 1.5, (k, dx, dy) => {
      const ny = (dy * axX - dx * axY) / 1.5;
      return ny < -0.35 + shad * 0.2 ? "n" : ny > 0.45 ? "b" : "c";
    });
    dot(Math.round(cx - axX * 7.6), Math.round(cy - axY * 7.6), "k");

    // 太い黒い車輪
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dF = Math.hypot((x - cx) / 4.2, (y - cy) / 6.2);
        const dB = Math.hypot((x - (cx - 1.2)) / 4.2, (y - (cy + 0.9)) / 6.2);
        if (dB <= 1.0 && dF > 0.88) {
          const a = Math.atan2((y - cy) / 6.2, (x - cx) / 4.2) + spin;
          dot(x, y, Math.cos(a * 8) > 0.2 ? "K" : "k");
        } else if (dF <= 1.0) {
          const ex = (x - cx) / 4.2, ey = (y - cy) / 6.2;
          const a = Math.atan2(ey, ex) + spin;
          let col = "k";
          if (dF > 0.78) col = ey < -0.3 ? "H" : Math.cos(a * 8) > 0.3 ? "K" : "k";
          else if (dF > 0.62) col = ey < 0 ? "d" : "b";
          else if (dF > 0.28) col = Math.cos(a * 4) > 0.4 ? "A" : "K";
          else col = "A";
          dot(x, y, col);
        }
      }
    }

    // 右手前の青いスポンジ持ち手
    cap(cx + axX * 0.5, cy + axY * 0.5, cx + axX * 7.0, cy + axY * 7.0, 1.6, (k, dx, dy) => {
      const ny = (dy * axX - dx * axY) / 1.6;
      if (ny < -0.45 + shad * 0.2) return "n";
      if (ny < 0.05) return "d";
      if (ny > 0.45) return "b";
      return "c";
    });
    dot(Math.round(cx + axX * 7.4), Math.round(cy + axY * 7.4), "k");
    return canvas;
  };
})();
return abroller_8bit;
},
function(){
const cleats_8bit = (() => {
  // サッカースパイク　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#7286af", S: "#a4b6d4", A: "#d8e3f4", W: "#ffffff",
    b: "#14449c", c: "#2a86e4", d: "#76cafe",
    k: "#202234", K: "#424862", M: "#6c7692"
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
    const lift = 0.14 * (0.5 + 0.5 * Math.cos(phase));
    const cosA = Math.cos(lift), sinA = Math.sin(lift);
    const pivX = 17.5, pivY = 15.0;
    const shine = 2 + ((t * 0.65) % 20);
    const studs = [4.0, 6.6, 11.4, 14.2, 16.8];

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const x = pivX + dx * cosA + dy * sinA;
        const y = pivY - dx * sinA + dy * cosA;
        let col = ".";

        // 黒いスタッド
        for (const st of studs) {
          if (Math.abs(x - st) <= 0.78 && y >= 14.2 && y <= 16.8) {
            col = y > 15.6 ? "k" : "M";
          }
        }

        // 高さのある右向きスパイク本体
        if (x >= 2.5 && x <= 19.2) {
          let topY, botY = 14.4;
          if (x < 4.5) topY = 6.8 + (4.5 - x) * 1.4;
          else if (x < 7.2) topY = 6.8 + Math.sin(((x - 4.5) / 2.7) * Math.PI) * 1.8;
          else if (x < 10.6) topY = 7.0 - Math.sin(((x - 7.2) / 3.4) * Math.PI * 0.85) * 1.4 + ((x - 7.2) / 3.4) * 1.4;
          else if (x < 17.0) topY = 7.8 + ((x - 10.6) / 6.4) * 3.4;
          else {
            const u = (x - 17.0) / 2.2;
            topY = 11.2 + u * u * 1.9;
            botY = 14.4 - u * u * 0.6;
          }

          if (y >= topY && y <= botY) {
            if (y >= botY - 1.2) col = "k";
            else {
              col = "A";
              if (y <= topY + 0.9) col = "W";
              else if (y >= botY - 2.3) col = "D";
              else if (x < 4.0 || x > 17.5) col = "S";
              // 履き口の青いアクセント
              if (x >= 4.8 && x <= 7.8 && y <= topY + 1.1) col = "b";
              // 青い流線模様
              const wave = 11.0 - Math.sin((x - 3) * 0.28) * 1.9 + (x - 7) * 0.14;
              if (x >= 3.2 && x <= 16.2 && Math.abs(y - wave) < 0.95) {
                col = y < wave - 0.25 ? "d" : y > wave + 0.45 ? "b" : "c";
              }
              if (x <= 5.2 && y >= 10.2 && y < botY - 1.2) col = "b";
              // 靴ひも
              if (x >= 9.6 && x <= 13.8 && y <= topY + 1.1 && Math.round(x) % 2 === 0) col = "D";
              const sd = (x + y * 0.4) - shine;
              if (sd >= -0.7 && sd <= 0.6 && col === "A") col = "W";
              else if (sd >= -0.6 && sd <= 0.6 && col === "c") col = "d";
            }
          }
        }
        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return cleats_8bit;
},
function(){
const catcherhelmet_8bit = (() => {
  // 野球ヘルメット　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    n: "#162656", b: "#264894", c: "#4472ce", d: "#7eaeef",
    e: "#d6ecff", W: "#ffffff", K: "#1c2034", H: "#424e6e"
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
    const tilt = 0.065 * Math.cos(phase);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 9.5, cy = 11.0;
    const shine = -8 + ((t * 0.65) % 22);

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const x = dx * cosA + dy * sinA;
        const y = -dx * sinA + dy * cosA;
        let col = ".";

        const dDome = Math.hypot(x / 6.8, (y + 0.6) / 6.6);
        const inDome = dDome <= 1.0 && (y <= 3.6 || x < 0.6);
        const inRear = x >= -7.0 && x <= -0.3 && y >= 1.5 && y <= 5.4 && Math.hypot((x + 3.6) / 3.4, (y - 1.5) / 3.8) <= 1.0;
        const inEar = x >= -4.0 && x <= 2.2 && y >= 2.5 && y <= 7.2 && Math.hypot((x + 0.9) / 3.1, (y - 3.2) / 4.2) <= 1.0;
        const inBrim = x >= 3.4 && x <= 9.8 && y >= 1.1 && y <= 3.8 &&
          y >= 1.0 + (x - 3.4) * 0.18 && y <= 3.2 + (x - 3.4) * 0.08;

        if (inDome || inRear || inEar || inBrim) {
          col = "b";
          if (inBrim) {
            col = y < 2.2 + (x - 3.4) * 0.12 ? "c" : "n";
          } else {
            const ld = Math.hypot((x + 2.2) / 5.4, (y + 3.0) / 4.8);
            if (ld < 0.45) col = "c";
            else if (x > 3.5 || y > 4.2) col = "n";
            if (inEar && y > 3.2) {
              const ed = Math.hypot(x + 0.9, y - 4.9);
              if (ed < 1.0) col = "K";
              else if (ed < 1.5) col = "H";
              else if (y > 6.4) col = "n";
            }
          }
          // 白い斜めの光沢帯
          if (col !== "K" && col !== "H") {
            const sd = (x + y * 0.48) - shine;
            if (sd >= -0.8 && sd <= 0.7) col = "W";
            else if (sd > 0.7 && sd <= 1.7) col = "e";
            else if (sd >= -1.8 && sd < -0.8) col = "d";
          }
        }
        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return catcherhelmet_8bit;
},
function(){
const cricketbat_8bit = (() => {
  // クリケットバット　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#88562c", b: "#ba844a", c: "#e0ae6c", d: "#f4ce92", e: "#ffecc2",
    n: "#144498", u: "#2a84e0", v: "#72c8fc"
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
    let swing = 0;
    if (u < 0.30) swing = -0.22 * Math.sin((u / 0.30) * Math.PI * 0.5);
    else if (u < 0.62) swing = -0.22 + 0.52 * Math.sin(((u - 0.30) / 0.32) * Math.PI * 0.5);
    else swing = 0.30 * (1 - Math.sin(((u - 0.62) / 0.38) * Math.PI * 0.5));
    if (t === 0) swing = 0.16;

    const pivX = 4.8, pivY = 4.8;
    const ang = 0.72 + swing;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (lx < -1.0 || lx > 17.5) continue;
        let col = ".";

        // 青いゴム巻きの柄
        if (lx <= 6.2) {
          if (Math.abs(ly) <= 1.05) {
            const band = (Math.floor(lx + 4) & 1) === 0;
            col = lx > 5.4 ? "a" : ly < -0.2 ? (band ? "v" : "u") : ly > 0.35 ? "n" : "u";
          }
        }
        // 肩
        else if (lx < 8.0) {
          const hw = 1.0 + ((lx - 6.2) / 1.8) * 1.9;
          if (Math.abs(ly) <= hw) col = ly < 0 ? "d" : ly > hw - 0.7 ? "a" : "b";
        }
        // 平らな幅広木ブレード
        else {
          let hw = 2.9;
          if (lx > 15.6) {
            const u2 = (lx - 15.6) / 1.9;
            hw = 2.9 * Math.sqrt(Math.max(0, 1 - u2 * u2 * 0.8));
          }
          if (Math.abs(ly) <= hw) {
            if (ly > hw - 0.75 || lx > 16.8) col = "a";
            else if (Math.abs(ly) < 0.45) col = "e";
            else if (ly > 0.45) col = "b";
            else col = "d";
            const sd = (lx - 8.5) - (swing * 10 + 4.5);
            if (Math.abs(sd) < 0.9 && ly < hw - 0.8 && col !== "b") col = "e";
          }
        }
        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return cricketbat_8bit;
}
]);
