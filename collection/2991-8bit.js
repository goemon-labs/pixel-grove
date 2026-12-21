window.pixelBatch("2991-8bit",[
function(){
const boardgame_8bit = (() => {
  // ボードゲーム盤　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#2a1f28", w: "#744828", W: "#b07844", L: "#e2b276", C: "#fff2d6", S: "#d4c4a2",
    r: "#981826", R: "#e03840", P: "#ff7e76",
    Y: "#f6c828",
    b: "#144a94", B: "#2a92e8", c: "#7ed0ff",
    G: "#2eb85c", H: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  // 外周12マス（明快な赤・黄・青・緑のブロック）
  const track = [
    [11, 6, "R"], [14, 7, "Y"], [17, 9, "B"], [19, 11, "G"],
    [17, 13, "R"], [14, 15, "Y"], [11, 16, "B"], [8, 15, "G"],
    [5, 13, "R"], [3, 11, "Y"], [5, 9, "B"], [8, 7, "G"]
  ];

  function drawPiece(sx, sy, isRed) {
    const px = Math.round(sx), py = Math.round(sy);
    const dk = isRed ? "r" : "b", md = isRed ? "R" : "B", hi = isRed ? "P" : "c";
    dot(px - 1, py, dk); dot(px, py, md); dot(px + 1, py, dk);
    dot(px, py - 1, md); dot(px - 1, py - 1, hi);
    dot(px, py - 2, "H"); dot(px + 1, py - 2, dk);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const cx = 11.5, cy = 11.5;

    // 木枠の厚み（下）
    for (let dy = 2; dy >= 1; dy--) {
      for (let y = 5; y <= 20; y++) {
        for (let x = 2; x <= 21; x++) {
          if (Math.abs(x - cx) / 9.8 + Math.abs(y - dy - cy) / 6.0 <= 1.0) {
            dot(x, y, dy === 2 ? "w" : (x < cx ? "W" : "w"));
          }
        }
      }
    }

    // クリーム地のひし形盤面
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 21; x++) {
        const d = Math.abs(x - cx) / 9.6 + Math.abs(y - cy) / 5.9;
        if (d > 1.0) continue;
        dot(x, y, d > 0.86 ? (y > cy ? "w" : "L") : d > 0.45 ? "S" : "C");
      }
    }

    // ぐるりと並ぶ鮮やかな赤・黄・青・緑のマス（2x2ブロックで超くっきり！）
    for (const [tx, ty, c] of track) {
      dot(tx, ty, c); dot(tx + 1, ty, c);
      dot(tx, ty + 1, c); dot(tx + 1, ty + 1, c);
    }

    // 青い駒（手前左・緑マス上）
    drawPiece(8.5, 14.5, false);

    // 赤い駒（手前中央〜右の黄マスへぴょこんと跳ねて戻る）
    const u = t / N;
    let hop = 0;
    if (u < 0.35) hop = u / 0.35;
    else if (u < 0.50) hop = 1.0;
    else if (u < 0.85) hop = 1.0 - (u - 0.50) / 0.35;
    if (t === 0) hop = 0.45;
    const rx = 11.5 + hop * 3.0;
    const ry = 15.5 - hop * 1.0;
    const arc = Math.sin(hop * Math.PI) * 3.6;
    if (arc > 0.6) dot(Math.round(rx), Math.round(ry), "k");
    drawPiece(rx, ry - arc, true);
    return canvas;
  };
})();
return boardgame_8bit;
},
function(){
const shogiboard_8bit = (() => {
  // 将棋盤　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#70421a", b: "#9c6228", c: "#c2863c", d: "#e6b462",
    e: "#f6cf82", f: "#ffeab8", W: "#fffce8", K: "#845224", P: "#302014"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function foot(fx, fy) {
    dot(fx, fy, "c"); dot(fx + 1, fy, "a");
    dot(fx, fy + 1, "b"); dot(fx + 1, fy + 1, "a");
  }

  // 上面7行（明るい黄褐色の木地を広く見せ、細い暗茶の格子線＋4星点）
  const topRows = [
    [6, "eddedddeddded"],
    [5, "eedKddKddKdee"],
    [4, "edKKKKKKKKKde"],
    [4, "edKPddKddKPde"],
    [3, "edKKKKKKKKKde"],
    [3, "edKPddKddKPde"],
    [2, "eedKddKddKdee"]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const shine = -4 + ((t * 0.72) % 28);

    // 脚付き（左前・右前・右奥）
    foot(5, 17);
    foot(13, 17);
    foot(17, 14);

    // 右側面
    for (let dx = 0; dx <= 3; dx++) {
      const x = 16 + dx;
      const yT = Math.round(9 - dx * 1.9);
      const yB = Math.round(16 - dx * 1.0);
      for (let y = yT; y <= yB; y++) dot(x, y, (dx === 3 || y === yB) ? "a" : "b");
    }
    // 正面の厚い木口
    for (let y = 10; y <= 16; y++) {
      for (let x = 2; x <= 16; x++) {
        let col = "c";
        if (y === 10) col = "e";
        else if (y === 16 || x === 16) col = "a";
        else if (x === 15 || y === 15) col = "b";
        else if (x % 4 === 0) col = "b";
        dot(x, y, col);
      }
    }

    // 明るい黄褐色の天面（細い格子線＋4つの星点＋渡る光）
    for (let r = 0; r < topRows.length; r++) {
      const [x0, row] = topRows[r];
      const y = 3 + r;
      for (let i = 0; i < row.length; i++) {
        const x = x0 + i;
        let col = row[i];
        const isLine = col === "K" || col === "P";
        const sd = (x + y * 1.1) - shine;
        if (sd >= -0.8 && sd <= 0.8) col = isLine ? "a" : "W";
        else if (sd > 0.8 && sd <= 2.1 && !isLine) col = "f";
        dot(x, y, col);
      }
    }
    return canvas;
  };
})();
return shogiboard_8bit;
},
function(){
const goboard_8bit = (() => {
  // 碁盤と碁石　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#885628", b: "#ba8242", c: "#ebc076", d: "#f8dc9e", s: "#b07e3c",
    K: "#8a5a2c",
    n: "#1c202e", g: "#3e445c", h: "#7e88a6",
    D: "#a4b4d0", A: "#dce6f5", W: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function stone(sx, sy, isWhite, lift) {
    const x = Math.round(sx), y = Math.round(sy - lift);
    if (lift > 0.5) dot(x, Math.round(sy), "s");
    if (isWhite) {
      dot(x, y, "W"); dot(x + 1, y, "A");
      dot(x, y + 1, "D"); dot(x + 1, y + 1, "D");
    } else {
      dot(x, y, "h"); dot(x + 1, y, "g");
      dot(x, y + 1, "n"); dot(x + 1, y + 1, "n");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 右側面厚み
    for (let dx = 0; dx <= 3; dx++) {
      const x = 16 + dx;
      const yT = Math.round(14 - dx * 2.4);
      const yB = Math.round(18 - dx * 2.2);
      for (let y = yT; y <= yB; y++) dot(x, y, dx === 3 || y === yB ? "a" : "b");
    }
    // 正面厚み
    for (let y = 15; y <= 18; y++) {
      for (let x = 2; x <= 16; x++) {
        dot(x, y, y === 15 ? "d" : (y === 18 || x === 16) ? "a" : "b");
      }
    }

    // 明るい木の格子盤（細い茶線で黒石・白石がくっきり浮く）
    for (let y = 6; y <= 14; y++) {
      const v = (y - 6) / 8;
      const xL = Math.round(6 - v * 4);
      const xR = Math.round(19 - v * 3);
      for (let x = xL; x <= xR; x++) {
        let col = ((x + y) % 4 === 0) ? "d" : "c";
        if (x >= xL + 1 && x <= xR - 1 && (y === 9 || y === 12)) col = "K";
        if (y >= 7 && y <= 13 && (x === xL + 4 || x === xL + 8)) col = "K";
        dot(x, y, col);
      }
    }

    // 既存の黒石・白石（離して可愛く配置）
    stone(6, 7, false, 0);
    stone(10, 7, true, 0);
    stone(12, 10, false, 0);
    stone(7, 10, true, 0);
    stone(4, 12, false, 0);
    stone(9, 12, true, 0);

    // 上からはらりと降りて格子点に収まり、そっと消える新しい白石
    const nx = 14, ny = 8;
    if (t < 18) {
      const u = t / 18;
      stone(nx, ny, true, (1 - u * u) * 5.2);
    } else if (t < 32) {
      stone(nx, ny, true, 0);
      if (t < 22) {
        dot(nx - 1, ny, "W"); dot(nx + 2, ny, "W");
      }
    } else if (t < 38) {
      dot(nx, ny, "W"); dot(nx + 1, ny, "A");
    }
    return canvas;
  };
})();
return goboard_8bit;
},
function(){
const playingcards_8bit = (() => {
  // トランプの束　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#1a1424", s: "#242638",
    r: "#8a162a", R: "#d42638", P: "#fc7678",
    D: "#a8b8d6", A: "#e0e8f6", W: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function inSpade(lx, ly) {
    const x = Math.abs(lx);
    if (ly >= -2.4 && ly <= 0.9) {
      const u = (ly + 2.4) / 3.3;
      if (u < 0.62) return x <= (u / 0.62) * 2.1 + 0.25;
      return Math.hypot(x - 0.95, ly - 0.1) <= 1.25;
    }
    if (ly > 0.8 && ly <= 2.5) return x <= 0.55 + ((ly - 0.8) / 1.7) * 0.8;
    return false;
  }

  function drawCard(pivX, pivY, ang, front) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const hw = 4.1, hh = 6.2;
    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA + 7.0;
        if (Math.abs(lx) > hw + 0.55 || Math.abs(ly) > hh + 0.55) continue;
        if (Math.abs(lx) > hw || Math.abs(ly) > hh) {
          dot(sx, sy, "k");
          continue;
        }
        let col = "W";
        if (!front) {
          if (Math.abs(lx) > hw - 0.85 || Math.abs(ly) > hh - 0.85) {
            col = (lx > hw - 1.25 || ly > hh - 1.25) ? "D" : "W";
          } else {
            const p = ((Math.round(lx + 10) + Math.round(ly + 10)) & 1) === 0;
            col = p ? "R" : (lx > 1.2 || ly > 2.2 ? "r" : "P");
          }
        } else {
          col = (lx > hw - 0.85 || ly > hh - 0.85) ? "D" : "W";
          if (inSpade(lx, ly)) col = "s";
        }
        dot(sx, sy, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const spread = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    const step = 0.21 + spread * 0.11;
    const px = 11.5, py = 18.6;

    for (let i = 0; i < 4; i++) {
      drawCard(px + (i - 1.5) * 0.4, py, (i - 1.7) * step, i === 3);
    }
    return canvas;
  };
})();
return playingcards_8bit;
},
function(){
const roulettewheel_8bit = (() => {
  // カジノルーレット　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#442216", b: "#763e22", c: "#a86034",
    k: "#202230", r: "#bc202e", R: "#ee4448", g: "#1a8648",
    G: "#885616", y: "#d69a22", Y: "#fcd44a", H: "#fff4b2",
    D: "#cbd6ea", W: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const wAng = (t / N) * Math.PI * 2;
    const bAng = -(t / N) * Math.PI * 4;
    const cx = 11.5, cy = 11.5;

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 9.7) continue;

        let ang = Math.atan2(dy, dx);
        if (ang < 0) ang += Math.PI * 2;
        const rot = ((ang - wAng) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const sect = Math.floor(rot / (Math.PI / 6));

        let col = "b";
        if (r >= 8.0) {
          col = dx + dy < -2 ? "c" : dx + dy > 3 ? "a" : "b";
          if (r > 9.1) col = "a";
        } else if (r >= 6.5) {
          col = dx + dy < 0 ? "a" : "b";
        } else if (r >= 4.0) {
          if (sect === 0) col = "g";
          else col = (sect & 1) ? (r > 5.3 ? "R" : "r") : "k";
          if (r > 6.1 || r < 4.3) col = "y";
        } else if (r >= 2.2) {
          col = dx + dy < 0 ? "c" : "a";
        } else {
          col = dx + dy < -0.5 ? "H" : r < 1.0 ? "Y" : "G";
        }
        // 中央の十字金スピナー
        if (r >= 1.2 && r <= 3.9) {
          const arm = ((rot + Math.PI / 6) % (Math.PI / 2));
          if (Math.abs(arm - Math.PI / 4) < 0.24) col = Math.cos(ang - wAng) > 0.3 ? "H" : "Y";
        }
        dot(x, y, col);
      }
    }

    // 外縁を逆向きに走る白い玉
    const bx = Math.round(cx + Math.cos(bAng) * 7.2);
    const by = Math.round(cy + Math.sin(bAng) * 7.2);
    dot(bx, by, "W");
    dot(Math.round(cx + Math.cos(bAng + 0.25) * 7.2), Math.round(cy + Math.sin(bAng + 0.25) * 7.2), "D");
    // 軸の光
    dot(Math.round(cx + Math.cos(wAng) * 0.6), Math.round(cy + Math.sin(wAng) * 0.6), "W");
    return canvas;
  };
})();
return roulettewheel_8bit;
},
function(){
const pinballtable_8bit = (() => {
  // ピンボール台　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    n: "#162a62", b: "#204a9e", c: "#3a7eda",
    M: "#7684a4", A: "#b6c6e0", W: "#ffffff",
    r: "#90182a", R: "#e42e3e", P: "#ff8480",
    y: "#e29e1a", Y: "#ffe048", d: "#38cef6", S: "#cbd8ee"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n);
      const py = Math.round(y0 + (y1 - y0) * i / n);
      dot(px, py, col);
      dot(px, py + 1, "r");
    }
  }

  const bumpers = [
    { x: 8, y: 6, col: "R", hi: "P", rim: "r" },
    { x: 13, y: 6, col: "Y", hi: "W", rim: "y" },
    { x: 10.5, y: 10, col: "d", hi: "W", rim: "c" }
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    let bx, by, hit = -1, flipL = 0, flipR = 0;
    if (t < 12) {
      const k = t / 12;
      bx = 8.0 - Math.sin(k * Math.PI) * 1.4; by = 14.5 - k * 6.0;
      if (t < 4) flipL = 1;
      if (t >= 10) hit = 0;
    } else if (t < 24) {
      const k = (t - 12) / 12;
      bx = 8.0 + k * 5.0; by = 8.5 - Math.sin(k * Math.PI) * 2.2;
      if (t < 16) hit = 0;
      if (t >= 22) hit = 1;
    } else if (t < 36) {
      const k = (t - 24) / 12;
      bx = 13.0 - k * 2.5 + Math.sin(k * Math.PI) * 1.4; by = 8.5 + k * 3.5;
      if (t < 28) hit = 1;
      if (t >= 33) hit = 2;
    } else {
      const k = (t - 36) / 12;
      bx = 10.5 + k * 2.2; by = 12.0 + k * 2.5;
      if (t >= 43) flipR = 1;
      if (t < 40) hit = 2;
    }

    // 斜めの青い盤面台形＋銀枠
    for (let y = 2; y <= 19; y++) {
      const u = (y - 2) / 17;
      const hw = Math.round(5 + u * 3.6);
      const xL = Math.round(10.5 - hw), xR = Math.round(10.5 + hw);
      for (let x = xL; x <= xR; x++) {
        let col = "b";
        if (y >= 18) col = y === 18 ? "A" : "M";
        else if (x === xL || y === 2) col = "A";
        else if (x === xR) col = "M";
        else if (y < 5) col = "n";
        else if (Math.abs(x - 10.5) < 0.8 && y > 6 && y < 13) col = "c";
        dot(x, y, col);
      }
    }

    // 3つの丸く光るバンパー
    for (let i = 0; i < 3; i++) {
      const b = bumpers[i];
      const on = hit === i;
      const cx = Math.round(b.x), cy = Math.round(b.y);
      dot(cx, cy, on ? "W" : b.col);
      dot(cx - 1, cy, on ? b.hi : b.col);
      dot(cx + 1, cy, on ? b.hi : b.rim);
      dot(cx, cy - 1, on ? b.hi : b.col);
      dot(cx, cy + 1, on ? b.col : b.rim);
    }

    // 下の一対の赤いフリッパー
    seg(5, 15, 9, flipL ? 13 : 16, flipL ? "P" : "R");
    seg(16, 15, 12, flipR ? 13 : 16, flipR ? "P" : "R");

    // 銀の玉（2x2でくっきり見える！）
    const rbx = Math.round(bx), rby = Math.round(by);
    dot(rbx, rby, "W"); dot(rbx + 1, rby, "S");
    dot(rbx, rby + 1, "S"); dot(rbx + 1, rby + 1, "M");
    return canvas;
  };
})();
return pinballtable_8bit;
},
function(){
const reversiboard_8bit = (() => {
  // リバーシ盤　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#202230", K: "#40455c",
    d: "#10502e", G: "#229650", L: "#3cb668",
    b: "#1a1e2c", B: "#565f7e",
    D: "#9eb2d2", A: "#dce6f5", W: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function disc(cx, cy, white, lift, tilt) {
    const x = Math.round(cx), y = Math.round(cy - lift);
    if (lift > 0.5) dot(x, Math.round(cy), "d");
    if (tilt) {
      dot(x, y, white ? "W" : "B"); dot(x + 1, y, white ? "A" : "b");
      dot(x, y + 1, white ? "D" : "D"); dot(x + 1, y + 1, "b");
      return;
    }
    if (white) {
      dot(x, y, "W"); dot(x + 1, y, "A");
      dot(x, y + 1, "D"); dot(x + 1, y + 1, "D");
    } else {
      dot(x, y, "B"); dot(x + 1, y, "b");
      dot(x, y + 1, "b"); dot(x + 1, y + 1, "b");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 盤の暗い外枠と4×4緑チェック盤（広々くっきり）
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === 5 && (x === 2 || x === 19)) continue;
        if (y >= 17) {
          dot(x, y, y === 18 ? "k" : "K");
          continue;
        }
        if (x === 2 || x === 19 || y === 5 || y === 16) {
          dot(x, y, (y === 5 || x === 2) ? "K" : "k");
          continue;
        }
        const col = Math.floor((x - 3) / 4);
        const row = Math.floor((y - 6) / 3);
        const gx = (x - 3) === 4 || (x - 3) === 8 || (x - 3) === 12;
        const gy = (y - 6) === 3 || (y - 6) === 6;
        if (gx || gy) dot(x, y, "d");
        else dot(x, y, ((col + row) & 1) ? "G" : "L");
      }
    }

    // 中央2×2マスに並ぶ白2・黒2の丸石（離して超明快！）
    disc(8, 9, true, 0, false);    // 左上：白
    disc(8, 13, false, 0, false);  // 左下：黒
    disc(12, 13, true, 0, false);  // 右下：白

    // 右上の黒石がくるりと空中で半回転して白い石に裏返る！
    let flip = 0, lift = 0;
    if (t >= 4 && t < 18) {
      const k = (t - 4) / 14;
      flip = k * Math.PI;
      lift = Math.sin(k * Math.PI) * 3.5;
    } else if (t >= 18 && t < 28) {
      flip = Math.PI;
    } else if (t >= 28 && t < 42) {
      const k = (t - 28) / 14;
      flip = Math.PI + k * Math.PI;
      lift = Math.sin(k * Math.PI) * 3.5;
    }
    if (t === 0) { flip = 1.1; lift = 2.6; }
    const cosF = Math.cos(flip);
    disc(12, 9, cosF < 0, lift, Math.abs(cosF) < 0.55);
    return canvas;
  };
})();
return reversiboard_8bit;
},
function(){
const hanafuda_8bit = (() => {
  // 花札　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#10101a", K: "#242230", H: "#454258",
    r: "#a41420", R: "#e0262e", P: "#fa584a",
    W: "#fff6e8", D: "#d4cec6", T: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function card(x0, y0, front, bright) {
    const w = 10, h = 14;
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const bx = x - x0, by = y - y0;
        let col = "K";
        if (bx === 0 || by === 0) col = "H";
        else if (bx >= 1 && bx <= w - 2 && by >= 1 && by <= h - 2) {
          if (!front) {
            col = by < 7 ? "r" : "K";
            if (Math.hypot(bx - 4.5, by - 6.5) < 2) col = "R";
          } else {
            // 芒（満月・赤い空・黒い丘・白いすすき）
            col = by < 6 ? "R" : "r";
            const md = Math.hypot(bx - 4.5, by - 4.5);
            if (md <= 2.6) col = bright ? (md < 1.6 ? "T" : "W") : (md < 1.5 ? "W" : "D");
            const dxH = (bx - 4.5) / 4.6;
            const hillY = 7.4 + dxH * dxH * 3.0;
            if (by >= hillY) col = by < hillY + 0.9 ? "H" : "k";
          }
        }
        dot(x, y, col);
      }
    }
    if (front) {
      // 白いすすきの穂
      const g = bright ? "T" : "W";
      dot(x0 + 2, y0 + 8, g); dot(x0 + 3, y0 + 9, "D"); dot(x0 + 4, y0 + 10, "D");
      dot(x0 + 4, y0 + 7, g); dot(x0 + 4, y0 + 8, g); dot(x0 + 5, y0 + 9, "D");
      dot(x0 + 6, y0 + 7, g); dot(x0 + 6, y0 + 8, "D");
      dot(x0 + 7, y0 + 8, g);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const slide = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    const sx = Math.round(slide * 3);

    // 後ろの札
    card(3, 3, false, false);
    // 手前の札（少し右へずれて満月が明るく映える）
    const fx = 6 + sx, fy = 5;
    for (let y = fy - 1; y <= fy + 14; y++) {
      for (let x = fx - 1; x <= fx + 10; x++) dot(x, y, "k");
    }
    card(fx, fy, true, slide > 0.45);
    if (slide > 0.72) {
      dot(fx + 7, fy + 2, "T");
    }
    return canvas;
  };
})();
return hanafuda_8bit;
},
function(){
const karutacards_8bit = (() => {
  // かるた札　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#1a2420", g: "#165c36", G: "#2e9654", L: "#58c276", M: "#207a46",
    D: "#a4b4d0", A: "#e2e8f2", W: "#fffbf0", H: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function card(x0, y0, w, h, isBack) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const edge = x === x0 || x === x0 + w - 1 || y === y0 || y === y0 + h - 1;
        let col;
        if (isBack) {
          if (edge) col = "g";
          else col = ((x + y) & 1) === 0 ? "M" : "L";
        } else {
          if (edge) col = (x === x0 + w - 1 || y === y0 + h - 1) ? "g" : "G";
          else col = (x === x0 + w - 2 || y === y0 + h - 2) ? "A" : "W";
        }
        dot(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 緑の縁取りの白い取り札（斜めに並ぶ3枚・白い面を広く！）
    card(2, 5, 7, 10, false);
    card(6, 9, 7, 10, false);

    // 手前の1枚が右上へぱっと跳ね上がって裏を見せ、舞い戻る
    const u = t / N;
    let leap = 0, flip = 1;
    if (u < 0.36) {
      const k = u / 0.36;
      leap = Math.sin(k * Math.PI * 0.5);
      flip = Math.cos(k * Math.PI);
    } else if (u < 0.56) {
      leap = 1.0; flip = -1.0;
    } else {
      const k = (u - 0.56) / 0.44;
      leap = 1.0 - k;
      flip = Math.cos((1 - k) * Math.PI);
    }
    if (t === 0) { leap = 0.85; flip = -0.82; }

    const w = Math.max(3, Math.round(7 * Math.abs(flip)));
    const fx = Math.round(10 + leap * 3.0 + (7 - w) * 0.5);
    const fy = Math.round(10 - leap * 6.5);
    if (leap > 0.25) {
      dot(11, 15, "D"); dot(12, 15, "D"); dot(13, 15, "D");
    }
    card(fx, fy, w, 10, flip < 0);
    if (leap > 0.25 && leap < 0.95) {
      dot(fx - 1, fy + 8, "H"); dot(fx - 2, fy + 9, "A");
    }
    return canvas;
  };
})();
return karutacards_8bit;
},
function(){
const airhockey_8bit = (() => {
  // エアホッケー台　12fps・48コマ　★記念の #3000★
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#7b8db5", S: "#adbdd8", A: "#dce4f4", W: "#ffffff",
    b: "#164498", c: "#2a86e4", d: "#7accff",
    r: "#92162a", R: "#e22a3a", P: "#ff8686",
    K: "#222638", H: "#48526e", Y: "#ffec72"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function rinkPos(nu, nv) {
    const v = (nv + 1) * 0.5;
    const y = 7 + v * 6.0;
    const xL = 5.5 - v * 1.5;
    const xR = 18.5 + v * 1.5;
    return [xL + (nu + 1) * 0.5 * (xR - xL), y];
  }

  function mallet(mx, my) {
    const cx = Math.round(mx), cy = Math.round(my);
    dot(cx - 1, cy, "R"); dot(cx, cy, "R"); dot(cx + 1, cy, "r");
    dot(cx, cy - 1, "P"); dot(cx, cy + 1, "r");
  }

  function puck(px, py) {
    const cx = Math.round(px), cy = Math.round(py);
    dot(cx, cy, "c"); dot(cx + 1, cy, "b");
    dot(cx, cy - 1, "d");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 暗い脚
    for (const [x0, y0, x1, y1] of [[4, 16, 5, 19], [18, 16, 19, 19]]) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) dot(x, y, x === x0 ? "H" : "K");
      }
    }

    // 白台の側面（青灰の陰で明るく浮く）
    for (let y = 14; y <= 16; y++) {
      for (let x = 2; x <= 21; x++) {
        dot(x, y, y === 14 ? "b" : y === 16 ? "D" : "S");
      }
    }

    // 青い外枠レールと広い白いプレイ面
    for (let y = 5; y <= 14; y++) {
      const v = Math.max(0, Math.min(1, (y - 6) / 7));
      const xL = Math.round(4 - v * 1.5);
      const xR = Math.round(19 + v * 1.5);
      for (let x = xL - 1; x <= xR + 1; x++) {
        const edge = y < 6 || y > 13 || x < xL || x > xR;
        if (edge) {
          let col = y < 6 || x < xL ? "d" : "b";
          if (y >= 8 && y <= 11 && (x < xL || x > xR)) col = "K";
          dot(x, y, col);
          continue;
        }
        const u = (x - xL) / Math.max(1, xR - xL);
        let col = "W";
        if (y === 6 || y === 13 || x === xL || x === xR) col = "A";
        // すっきりした青い中央線と中央円
        if (Math.abs(u - 0.5) < 0.04) col = "d";
        if (Math.abs(Math.hypot((u - 0.5) * 2.3, (v - 0.5) * 1.15) - 0.28) < 0.07) col = "d";
        dot(x, y, col);
      }
    }

    // パックの素早い往復バウンド
    const u = t / N;
    let pNu, pNv, spark = false;
    if (u < 0.25) {
      const k = u / 0.25;
      pNu = -0.58 + k * 0.62; pNv = 0.05 - k * 0.68;
      if (t < 3 || t > 9) spark = true;
    } else if (u < 0.50) {
      const k = (u - 0.25) / 0.25;
      pNu = 0.04 + k * 0.54; pNv = -0.63 + k * 0.62;
      if (t < 15 || t > 21) spark = true;
    } else if (u < 0.75) {
      const k = (u - 0.50) / 0.25;
      pNu = 0.58 - k * 0.62; pNv = -0.01 + k * 0.68;
      if (t < 27 || t > 33) spark = true;
    } else {
      const k = (u - 0.75) / 0.25;
      pNu = -0.04 - k * 0.54; pNv = 0.67 - k * 0.62;
      if (t < 39 || t > 45) spark = true;
    }

    const [mlx, mly] = rinkPos(-0.74, Math.max(-0.4, Math.min(0.4, pNv * 0.55)));
    const [mrx, mry] = rinkPos(0.74, Math.max(-0.4, Math.min(0.4, -pNv * 0.45)));
    const [px, py] = rinkPos(pNu, pNv);

    const objs = [
      { y: mly, f: () => mallet(mlx, mly) },
      { y: mry, f: () => mallet(mrx, mry) },
      { y: py,  f: () => puck(px, py) }
    ].sort((a, b) => a.y - b.y);
    for (const o of objs) o.f();

    if (spark) dot(Math.round(px), Math.round(py) - 2, "Y");
    return canvas;
  };
})();
return airhockey_8bit;
}
]);
