window.pixelBatch("3381-8bit",[
function(){
const utilitybelt_8bit = (() => {
  // 冒険者の薬瓶ベルト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#482616", w: "#764224", a: "#a46234",
    b: "#7e4e12", o: "#ce9424", g: "#fad04e",
    e: "#e0f2ff", s: "#a4c2dc",
    r: "#e42e3e", p: "#ff868e",
    c: "#3090ee", l: "#88d4ff"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function bottle(cx, y, col, hi, glow) {
    dot(cx, y, "w");
    dot(cx, y + 1, "e");
    dot(cx - 1, y + 2, "e"); dot(cx, y + 2, glow ? "e" : hi); dot(cx + 1, y + 2, "s");
    dot(cx - 1, y + 3, col); dot(cx, y + 3, glow ? hi : col); dot(cx + 1, y + 3, col);
    dot(cx, y + 4, col);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(ph * 4)) > 0.5 ? -1 : 0;
    const s1 = Math.round(Math.sin(ph * 4) * 0.7);
    const s2 = Math.round(Math.sin(ph * 4 + 0.9) * 0.7);
    const s3 = Math.round(Math.sin(ph * 4 + 1.8) * 0.7);
    const glowR = t % 24 < 6;
    const glowB = (t + 12) % 24 < 6;

    // 茶色い厚革ベルト（緩やかなカーブ）
    for (let x = 2; x <= 21; x++) {
      const curve = Math.abs(x - 11.5) > 6 ? -1 : 0;
      const y = 8 + curve + (bounce < 0 ? 0 : 1);
      dot(x, y, "a");
      dot(x, y + 1, "w");
      dot(x, y + 2, "k");
    }

    // 中央の真鍮の留め具バックル
    const by = 8 + (bounce < 0 ? 0 : 1);
    dot(10, by - 1, "g"); dot(11, by - 1, "g"); dot(12, by - 1, "o");
    dot(10, by, "g");     dot(11, by, "k");     dot(12, by, "o");
    dot(10, by + 1, "g"); dot(11, by + 1, "b"); dot(12, by + 1, "o");
    dot(10, by + 2, "o"); dot(11, by + 2, "b"); dot(12, by + 2, "b");
    dot(12, by, "g");

    // 吊り下げられた赤・青・赤の薬瓶三本
    bottle(5 + s1, 11 + (bounce < 0 ? 0 : 1), "r", "p", glowR);
    bottle(9 + s2, 12 + (bounce < 0 ? 0 : 1), "c", "l", glowB);
    bottle(13 + s3, 12 + (bounce < 0 ? 0 : 1), "r", "p", glowR);

    // 右側の道具袋
    const py = 10 + (bounce < 0 ? 0 : 1);
    dot(17, py, "a"); dot(18, py, "a"); dot(19, py, "a"); dot(20, py, "w");
    dot(17, py + 1, "a"); dot(18, py + 1, "g"); dot(19, py + 1, "w"); dot(20, py + 1, "k");
    dot(17, py + 2, "w"); dot(18, py + 2, "w"); dot(19, py + 2, "k"); dot(20, py + 2, "k");
    dot(17, py + 3, "w"); dot(18, py + 3, "k"); dot(19, py + 3, "k"); dot(20, py + 3, "k");
    dot(18, py + 4, "k"); dot(19, py + 4, "k");
    return canvas;
  };
})();
return utilitybelt_8bit;
},
function(){
const shadowdagger_8bit = (() => {
  // 影縫いの双短剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#120c1a", d: "#282438", m: "#464262", h: "#7a769e", w: "#ffffff",
    p: "#4e1a7a", v: "#923ad6", l: "#d694ff",
    r: "#6e2e48", q: "#3c1a2a"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function dagger(dir, sweep, t, seed) {
    for (let s = -7; s <= 7; s++) {
      const curve = s > 0 ? Math.floor((s * s) * 0.04) : 0;
      const x = Math.round(11.5 + dir * (s * 0.85) - dir * curve * 0.2);
      const y = Math.round(11.5 - s * 0.85 + curve * 0.35);
      if (s < -3) {
        dot(x, y, s % 2 === 0 ? "r" : "q");
        dot(x + dir, y, "k");
        if (s === -7) dot(x, y + 1, "r");
      } else if (s === -3) {
        dot(x - 1, y - 1, "h"); dot(x, y, "m"); dot(x + 1, y + 1, "d");
        dot(x - dir, y + 1, "d");
      } else {
        const shine = Math.abs(s - sweep) < 1.3;
        dot(x, y, shine ? "w" : s % 3 === 0 ? "l" : "h");
        dot(x - dir, y, shine ? "h" : s % 2 === 0 ? "v" : "m");
        if (s < 6) {
          dot(x, y + 1, "d");
          dot(x - dir, y + 1, "k");
        }
      }
    }
    for (let k = 0; k < 2; k++) {
      const u = ((t / 48) + k * 0.5 + seed) % 1;
      const sx = Math.round(11.5 + dir * (6 + u * 3));
      const sy = Math.round(5 - u * 2.5 + Math.sin(u * 6 + seed * 3) * 0.6);
      if (sx >= 1 && sx <= 22 && sy >= 1 && sy <= 22) {
        dot(sx, sy, u < 0.45 ? "v" : "p");
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const sweep1 = t < 24 ? -2 + (t / 24) * 10 : -99;
    const sweep2 = t >= 24 ? -2 + ((t - 24) / 24) * 10 : -99;

    dagger(-1, sweep2, t, 0.35);
    dot(11, 11, "k"); dot(12, 12, "k");
    dagger(1, sweep1, t, 0.0);
    return canvas;
  };
})();
return shadowdagger_8bit;
},
function(){
const hourglassorb_8bit = (() => {
  // 刻戻しの魔導砂時計　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#7e4e12", o: "#ce9422", g: "#fad048", y: "#fff4a2",
    e: "#e0f2ff", s: "#a4c6e8", w: "#ffffff",
    d: "#421a6c", p: "#7e30c6", v: "#c260fc", l: "#f4c0ff"
  };

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const glass = [
    "yyyyggob",
    "oggggobb",
    "g.vplp.b",
    "o.dpvd.b",
    "o..pv..b",
    "o...v..b",
    "o..dp..b",
    "o.pvld.b",
    "g.dvvp.b",
    "oggggobb",
    "yyyyggob"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const by = Math.round(Math.sin(ph * 2) * 0.9);
    const cx = 8, cy = 6 + by;

    // 黄金の小さな翼枠
    const flap = Math.round(Math.sin(ph * 2) * 0.7);
    const wL = [
      "yg...",
      "ygg..",
      ".ggo.",
      "..gob",
      "...ob"
    ];
    const wR = [
      "...gy",
      "..ggy",
      ".ogg.",
      "bog..",
      "bo..."
    ];
    for (let j = 0; j < wL.length; j++) {
      for (let i = 0; i < wL[j].length; i++) {
        dot(3 + i, 8 + by - flap + j, wL[j][i]);
        dot(16 + i, 8 + by - flap + j, wR[j][i]);
      }
    }

    // 砂時計本体と紫の星砂
    for (let j = 0; j < glass.length; j++) {
      for (let i = 0; i < glass[j].length; i++) dot(cx + i, cy + j, glass[j][i]);
    }
    // 支柱の金装飾
    dot(cx + 2, cy + 4, "s"); dot(cx + 5, cy + 4, "s");
    dot(cx + 2, cy + 6, "s"); dot(cx + 5, cy + 6, "s");

    // 紫の星砂が下から上へ逆流
    const r1 = (t % 16) / 16;
    const r2 = ((t + 8) % 16) / 16;
    dot(11, Math.round(cy + 8 - r1 * 5), r1 < 0.4 ? "l" : "v");
    dot(12, Math.round(cy + 8 - r2 * 5), "w");
    return canvas;
  };
})();
return hourglassorb_8bit;
},
function(){
const lanternshield_8bit = (() => {
  // ランタン仕込みの盾　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#363c52", m: "#687290", s: "#a4b0d0", e: "#e2ecfc",
    k: "#442416", w: "#62381e", a: "#92562e",
    b: "#764c12", g: "#c28a22", y: "#f8cc48",
    r: "#c23416", o: "#f87a1c", f: "#ffd04a", l: "#fff6a8"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const flick = Math.sin(ph * 6) * 0.5 + Math.cos(ph * 4) * 0.5;
    const rimAng = ph;
    const cx = 12, cy = 11.5;

    // 19px級の堂々とした丸盾
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dBack = Math.hypot((x - (cx - 1.2)) / 8.8, (y - cy) / 9.2);
        const d = Math.hypot((x - cx) / 8.5, (y - cy) / 9.1);
        if (d > 1.0 && dBack <= 1.0 && x < cx) {
          dot(x, y, "d");
          continue;
        }
        if (d > 1.0) continue;
        if (d >= 0.78) {
          const a = Math.atan2(y - cy, x - cx);
          const diff = Math.cos(a - rimAng);
          dot(x, y, diff > 0.75 ? "e" : y < cy ? "s" : x > cx ? "d" : "m");
        } else {
          const seam = (x % 3 === 0);
          dot(x, y, seam ? "k" : x < cx ? "a" : "w");
        }
      }
    }

    // 中央の真鍮格子窓付き魔法ランタン
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const px = 12 + dx, py = 12 + dy;
        const border = Math.abs(dx) === 3 || Math.abs(dy) === 4;
        if (border) {
          dot(px, py, dy < 0 && dx < 0 ? "y" : dx > 0 || dy > 0 ? "b" : "g");
        } else if (dx === 0 && Math.abs(dy) <= 3) {
          dot(px, py, dy === 0 ? "b" : "g");
        } else if (dy === 0) {
          dot(px, py, "b");
        } else {
          const bright = flick > 0.15;
          let col = Math.abs(dx) <= 1 && Math.abs(dy) <= 2 ? (bright ? "l" : "f") :
                    Math.abs(dy) === 3 ? "r" : (bright ? "f" : "o");
          dot(px, py, col);
        }
      }
    }
    return canvas;
  };
})();
return lanternshield_8bit;
},
function(){
const dragonfangspear_8bit = (() => {
  // 竜牙の螺旋槍　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#eef4ff", s: "#bcc6e2", m: "#76809e", d: "#424a62",
    l: "#fcde5c", g: "#d69e24", b: "#825212",
    f: "#fc4a44", r: "#ba202a", k: "#66101c"
  };

  // 太くて迫力ある竜牙の穂先＋赤と金の螺旋柄
  const spear = [
    "..............wd",
    "............wssd",
    "...........wssmd",
    "..........wsrmd.",
    ".........wsrmd..",
    "........wsrmd...",
    ".......wsrmd....",
    "......wgrmd.....",
    ".....lgrlg......",
    "......ggb.......",
    ".....krk........",
    "....lgr.........",
    "...krk..........",
    "..lgr...........",
    ".krk............",
    "lgr.............",
    "gb.............."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const mana = Math.floor((t / 30) * 9);
    const tipFlash = t >= 26 && t <= 32;

    for (let j = 0; j < spear.length; j++) {
      for (let i = 0; i < spear[j].length; i++) dot(4 + i, 4 + j, spear[j][i]);
    }

    // 穂先の溝を駆け上がる赤い魔力
    if (mana >= 0 && mana <= 7) {
      const mx = 11 + mana;
      const my = 12 - mana;
      dot(mx, my, "f");
      if (mana > 0) dot(mx - 1, my + 1, "r");
    }

    if (tipFlash) {
      dot(19, 4, "w"); dot(20, 4, "w");
      dot(19, 3, "w"); dot(20, 5, "l");
      dot(21, 3, "f");
    }
    return canvas;
  };
})();
return dragonfangspear_8bit;
},
function(){
const shieldgauge_8bit = (() => {
  // シールド耐久ゲージ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#364466", m: "#687ca8", s: "#b0c2e4", e: "#e4eeff",
    n: "#10244a", b: "#1a62b8", a: "#4494f0",
    c: "#30a6ee", l: "#76deff", w: "#e2faff"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sweep = 7 + Math.floor((t / 30) * 16);
    const pulse = Math.sin(ph * 4) > 0.3;

    // 角張った横長銀青フレーム（少し厚めに7〜16）
    for (let y = 8; y <= 15; y++) {
      const cut = y === 8 || y === 15 ? 1 : 0;
      const xR = 21 - cut;
      for (let x = 7; x <= xR; x++) {
        if (y === 8) dot(x, y, "s");
        else if (y === 15) dot(x, y, "d");
        else if (x === xR) dot(x, y, "n");
        else dot(x, y, "n");
      }
    }

    // 輝く水色の六角紋帯
    for (let y = 9; y <= 14; y++) {
      for (let x = 9; x <= 20; x++) {
        if (x === 20 && (y === 9 || y === 14)) { dot(x, y, "d"); continue; }
        const sep = ((x - 9) % 3 === 2);
        const onSweep = Math.abs(x - sweep) <= 1;
        let col = sep ? "n" : y === 9 ? "l" : y === 14 ? "b" : y === 10 || y === 11 ? "c" : "a";
        if (!sep && onSweep) col = x === sweep ? "w" : "l";
        dot(x, y, col);
      }
    }

    // 左端の盾印（濃い紺縁で背景からもゲージからもクッキリ！）
    const sh = [
      "..nnnn..",
      ".nllccn.",
      "nlwwccbn",
      "nlwwbbbn",
      "ncwwbann",
      ".ncbann.",
      "..nbnn..",
      "...nn..."
    ];
    for (let j = 0; j < sh.length; j++) {
      for (let i = 0; i < sh[j].length; i++) {
        let ch = sh[j][i];
        if (ch === ".") continue;
        if (pulse && (ch === "c" || ch === "b")) ch = "l";
        dot(2 + i, 8 + j, ch);
      }
    }
    return canvas;
  };
})();
return shieldgauge_8bit;
},
function(){
const ultimategauge_8bit = (() => {
  // 必殺技チャージゲージ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#341618", b: "#764610", o: "#c2861e", g: "#f8c63e",
    y: "#fff29a", w: "#fffff8",
    r: "#a42216", d: "#ea6016", f: "#ffb224"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    let frac;
    let burst = false;
    if (t < 32) frac = 0.2 + (t / 32) * 0.8;
    else if (t < 40) { frac = 1.0; burst = true; }
    else frac = 0.2;
    const flash = burst && t >= 33 && t <= 37;

    // 黄金の翼飾り（左右）
    const wL = [
      "yg.",
      ".go",
      "ygo",
      ".ob"
    ];
    const wR = [
      ".gy",
      "og.",
      "ogy",
      "bo."
    ];
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 3; i++) {
        if (wL[j][i] !== ".") dot(2 + i, 9 + j, flash ? "w" : wL[j][i]);
        if (wR[j][i] !== ".") dot(19 + i, 9 + j, flash ? "w" : wR[j][i]);
      }
    }

    // 横長フレーム
    for (let y = 9; y <= 14; y++) {
      for (let x = 5; x <= 18; x++) {
        const edge = y === 9 || y === 14 || x === 5 || x === 18;
        if (edge) {
          dot(x, y, flash ? "w" : y === 9 ? "y" : y === 14 ? "b" : "o");
        } else {
          dot(x, y, "k");
        }
      }
    }
    // 上下飾り宝石
    dot(11, 8, flash ? "w" : "y"); dot(12, 8, flash ? "w" : "g");
    dot(11, 15, flash ? "y" : "o"); dot(12, 15, flash ? "y" : "b");

    // 燃える橙と白金の光液チャージ
    const fillX = 5 + Math.round(frac * 12);
    for (let y = 10; y <= 13; y++) {
      for (let x = 6; x <= fillX; x++) {
        if (flash) dot(x, y, "w");
        else if (burst) dot(x, y, y === 11 ? "w" : "y");
        else {
          const tip = x === fillX;
          dot(x, y, tip ? "y" : y === 10 ? "f" : y === 11 ? "g" : y === 12 ? "d" : "r");
        }
      }
    }
    // 眩しい閃光
    if (flash) {
      dot(11, 7, "w"); dot(12, 16, "w");
      dot(4, 8, "y"); dot(19, 8, "y");
    }
    return canvas;
  };
})();
return ultimategauge_8bit;
},
function(){
const minimapkey_8bit = (() => {
  // ミニマップ鍵印　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#420e18", d: "#761220", r: "#c02230", h: "#f44e52", p: "#ffa298",
    b: "#7e4c10", o: "#ce9420", g: "#fad048", y: "#fff6a8", w: "#ffffff"
  };

  // 斜めに浮かぶ黄金の装飾鍵
  const key = [
    "........yyg.",
    ".......ygog.",
    "......yg.ob.",
    ".....ygo.b..",
    "....ygo.....",
    "...ygb......",
    "..ygg.......",
    ".ygoob......",
    "ygo..go.....",
    "gok..ob.....",
    ".ob.gb......",
    "..bbb......."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 2.0);
    const sparkle = t >= 20 && t <= 28;

    // 赤い小さな丸台座
    for (let y = 16; y <= 20; y++) {
      const rx = y === 16 || y === 20 ? 4 : 6;
      for (let x = 11 - rx; x <= 12 + rx; x++) {
        let col = y === 16 ? "p" : y === 17 ? "h" : y === 18 ? "r" : y === 19 ? "d" : "k";
        if (y === 17 && Math.abs(x - 11.5) < 2) col = "k";
        dot(x, y, col);
      }
    }

    // 黄金の装飾鍵（軽快に上下に弾む）
    const ky = 5 - bounce;
    for (let j = 0; j < key.length; j++) {
      for (let i = 0; i < key[j].length; i++) dot(6 + i, ky + j, key[j][i]);
    }

    // 先端の歯に小さな白い星がきらめく
    if (sparkle) {
      const sx = 16, sy = ky + 1;
      dot(sx, sy, "w");
      if (t >= 22 && t <= 26) {
        dot(sx - 1, sy, "y"); dot(sx + 1, sy, "y");
        dot(sx, sy - 1, "y"); dot(sx, sy + 1, "y");
      }
    }
    return canvas;
  };
})();
return minimapkey_8bit;
},
function(){
const minimapstairs_8bit = (() => {
  // ミニマップ階段印　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    n: "#16223e", d: "#2c4068", b: "#165e98", c: "#30a8e4", l: "#7adeff",
    s: "#8e9cb8", m: "#cedaee", e: "#f4f8ff", w: "#ffffff"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const step = t % 16;
    const bounce = step < 4 ? 0 : step < 8 ? 1 : step < 12 ? 2 : 1;

    // 水色の丸枠
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot(x - 11.5, y - 11.5);
        if (d > 8.8) continue;
        if (d >= 6.9) dot(x, y, y < 10 ? "l" : y > 14 ? "b" : "c");
        else dot(x, y, y < 11 ? "d" : "n");
      }
    }

    // 三段の白い石階段（左下→右下へくっきり下降）
    const hi = Math.floor(t / 16) % 3;
    // 1段目
    for (let x = 6; x <= 10; x++) { dot(x, 11, hi === 0 ? "w" : "e"); dot(x, 12, "m"); }
    // 2段目
    for (let x = 8; x <= 13; x++) { dot(x, 13, hi === 1 ? "w" : "e"); dot(x, 14, "s"); }
    // 3段目
    for (let x = 10; x <= 16; x++) { dot(x, 15, hi === 2 ? "w" : "e"); dot(x, 16, "s"); }

    // ぴょこぴょこ弾む白い下向き三角矢印（右上空間）
    const ay = 6 + bounce;
    dot(13, ay - 1, "w"); dot(14, ay - 1, "w");
    for (let dx = -2; dx <= 2; dx++) dot(13 + dx, ay, "w");
    for (let dx = -1; dx <= 1; dx++) dot(13 + dx, ay + 1, "e");
    dot(13, ay + 2, "l");
    return canvas;
  };
})();
return minimapstairs_8bit;
},
function(){
const minimapsave_8bit = (() => {
  // ミニマップ休息印　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#122e38", d: "#166a3e", g: "#2ab25c", h: "#6ce886",
    b: "#1860ac", c: "#36aef0", l: "#8ae4ff", w: "#ffffff"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) > 0.35;
    const bounce = Math.round(Math.sin(ph * 2) * 0.9);
    const starBright = Math.sin(ph * 4) > 0.25;

    // 鮮やかな緑の菱形枠
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const md = Math.abs(x - 11.5) + Math.abs(y - 11.5);
        if (md > 9) continue;
        if (md >= 6.8) {
          const top = y < 11.5;
          dot(x, y, pulse ? (top ? "h" : "g") : (top ? "g" : "d"));
        } else {
          dot(x, y, "k");
        }
      }
    }

    // 大きく透き通る水色の水滴
    const dy = 7 + bounce;
    dot(11, dy, "w"); dot(12, dy, "l");
    dot(10, dy + 1, "l"); dot(11, dy + 1, "w"); dot(12, dy + 1, "c"); dot(13, dy + 1, "c");
    dot(9, dy + 2, "l"); dot(10, dy + 2, "w"); dot(11, dy + 2, "c"); dot(12, dy + 2, "c"); dot(13, dy + 2, "b");
    dot(9, dy + 3, "c"); dot(10, dy + 3, "c"); dot(11, dy + 3, "c"); dot(12, dy + 3, "b"); dot(13, dy + 3, "b");
    dot(9, dy + 4, "b"); dot(10, dy + 4, "c"); dot(11, dy + 4, "b"); dot(12, dy + 4, "b");
    dot(10, dy + 5, "b"); dot(11, dy + 5, "b");

    // 小さな白い十字星
    const sx = 14, sy = 7;
    dot(sx, sy, starBright ? "w" : "l");
    if (starBright) {
      dot(sx - 1, sy, "l"); dot(sx + 1, sy, "l");
      dot(sx, sy - 1, "l"); dot(sx, sy + 1, "l");
    }
    return canvas;
  };
})();
return minimapsave_8bit;
}
]);
