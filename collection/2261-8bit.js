window.pixelBatch("2261-8bit",[
function(){
const elemfire_8bit = (() => {
  // 火属性マーク　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    gs: "#8e5210", gm: "#d48c1c", gb: "#ffce3e", gw: "#fff4a8",
    rd: "#541016", rm: "#8c1a20", rb: "#b82422",
    fo: "#e85418", fa: "#ff8c1a", fy: "#ffd438", fw: "#fff8b8", w: "#ffffff"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function prong(bx, by, h, bw, sway, ph) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, h);
      const y = Math.round(by - j);
      const cx = bx + Math.sin(v * 4.2 - ph * 2) * sway * v;
      const hw = bw * Math.sin(Math.pow(Math.max(0, 1 - v), 0.72) * Math.PI * 0.52);
      if (hw < 0.28) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const d = Math.abs(x - cx) / Math.max(0.5, hw);
        const heat = (1 - d * 0.85) * (1 - v * 0.62);
        dot(x, y, heat > 0.72 ? "fw" : (heat > 0.48 ? "fy" : (heat > 0.25 ? "fa" : "fo")));
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;
    const R = 9.3;
    const glintAng = t < 30 ? -Math.PI * 0.75 + (t / 30) * TAU : -99;

    // 金縁＋暗赤枠の丸い紋章
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        const ang = Math.atan2(dy, dx);
        let k = "rd";
        if (d > R - 1.2) {
          k = lit > 0.3 ? "gb" : (lit < -0.3 ? "gs" : "gm");
          let da = Math.abs(ang - glintAng);
          da = Math.min(da, TAU - da);
          if (da < 0.46) k = da < 0.18 ? "w" : "gw";
        } else if (d > R - 2.6) {
          k = lit > 0.22 ? "rb" : (lit < -0.3 ? "rd" : "rm");
        } else {
          k = d < 3.4 && lit > -0.2 ? "rm" : "rd";
        }
        dot(x, y, k);
      }
    }

    // 中央の三つ又の炎
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 4.1, dy / 3.2);
        if (d <= 1) dot(c + dx, c + 2 + dy, d < 0.4 ? "fy" : (d < 0.72 ? "fa" : "fo"));
      }
    }
    prong(c - 2.5, c + 2, 6.2 + Math.sin(ph * 2) * 0.8, 1.8, -0.8 + Math.sin(ph * 2 + 0.6) * 0.5, ph + 0.4);
    prong(c + 2.5, c + 2, 6.0 + Math.cos(ph * 2) * 0.8, 1.8, 0.8 + Math.cos(ph * 2 + 0.2) * 0.5, ph + 1.2);
    prong(c, c + 2.2, 8.6 + Math.sin(ph * 2 + 0.5) * 0.9, 2.4, Math.sin(ph * 2) * 0.8, ph);

    dot(c, c + 2, "w");
    dot(c, c + 3, "fw");
    return canvas;
  };
})();
return elemfire_8bit;
},
function(){
const elemwater_8bit = (() => {
  // 水属性マーク　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    nd: "#122456", nm: "#204694", nb: "#3e78d4", ns: "#78b4f4",
    bd: "#102860", bm: "#183e88",
    dd: "#1862d0", dm: "#2698f0", db: "#68d2ff", di: "#c2f2ff", w: "#ffffff"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const c = 11;
    const R = 9.3;

    // 深い紺枠の丸い紋章
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let k = "bd";
        if (d > R - 2.1) {
          k = lit > 0.35 ? "ns" : (lit > 0.08 ? "nb" : (lit < -0.32 ? "nd" : "nm"));
        } else {
          k = d < 4.5 && dy < 1 ? "bm" : "bd";
        }
        dot(x, y, k);
      }
    }

    // 底に広がる波紋
    if (t >= 18 && t < 44) {
      const ru = (t - 18) / 26;
      const rx = 2.0 + ru * 3.8;
      const ry = 0.9 + ru * 1.2;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU;
        const px = Math.round(c + Math.cos(a) * rx);
        const py = Math.round(c + 4.4 + Math.sin(a) * ry);
        if (Math.hypot(px - c, py - c) < R - 2.2) dot(px, py, ru < 0.55 ? "di" : "db");
      }
    }

    // 大きな水滴と下から上へ滑る白い照り
    const sheenY = t < 28 ? 5 - (t / 28) * 10 : -99;
    const shift = t >= 14 && t < 26 ? Math.sin(((t - 14) / 12) * Math.PI) * -0.6 : 0;
    const topY = c - 5.2 + shift;

    for (let y = 5; y <= 17; y++) {
      const ny = (y - topY) / 9.8;
      if (ny < 0 || ny > 1.04) continue;
      const hw = ny < 0.66
        ? 4.1 * Math.pow(ny / 0.66, 0.88)
        : 4.1 * Math.sqrt(Math.max(0, 1 - Math.pow((ny - 0.66) / 0.38, 2)));
      for (let x = Math.round(c - hw); x <= Math.round(c + hw); x++) {
        const dx = x - c;
        const nx = dx / Math.max(1, hw);
        let k = "dm";
        if (nx > 0.32 || ny > 0.86) k = "dd";
        else if (nx < -0.25 && ny < 0.72) k = "db";
        if (nx > -0.7 && nx < -0.2 && ny > 0.44 && ny < 0.74) k = "di";
        if (Math.abs((y - c) - sheenY) < 0.9 && nx < 0.55) k = "w";
        dot(x, y, k);
      }
    }
    return canvas;
  };
})();
return elemwater_8bit;
},
function(){
const elemice_8bit = (() => {
  // 氷属性マーク　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    fd: "#1f5da8", fm: "#3e98e2", fb: "#82d8fc", fs: "#d0f4ff",
    bd: "#183f84", bm: "#265eae",
    cd: "#8ed4f8", cm: "#d4f4ff", w: "#ffffff"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function hexD(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;
    const H = 8.0;

    // 澄んだ水色枠の六角紋章
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const dx = x - c, dy = y - c;
        const hd = hexD(dx, dy);
        if (hd > H) continue;
        const lit = -(dx * 0.52 + dy * 0.72) / H;
        let k = "bd";
        if (hd > H - 1.9) {
          k = lit > 0.3 ? "fs" : (lit > 0.08 ? "fb" : (lit < -0.28 ? "fd" : "fm"));
        } else {
          k = hd < 3.6 && lit > -0.2 ? "bm" : "bd";
        }
        dot(x, y, k);
      }
    }

    // 中央の白い六花結晶（わずかに傾き、6先端が時計回りに光る）
    const tilt = Math.sin(ph) * 0.1;
    const active = (t / N) * 6;
    dot(c, c, "w");
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6 + tilt;
      let diff = Math.abs(k - active);
      diff = Math.min(diff, 6 - diff);
      const litTip = diff < 0.8;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 1; r <= 5; r++) {
        dot(c + ca * r, c + sa * r, litTip && r >= 3 ? "w" : (r === 5 ? "cd" : "cm"));
      }
      const bx = c + ca * 3.1, by = c + sa * 3.1;
      for (const sgn of [-1, 1]) {
        dot(bx + Math.cos(a + sgn * 0.9) * 1.5, by + Math.sin(a + sgn * 0.9) * 1.5, litTip ? "w" : "cd");
      }
      if (litTip) {
        const tx = Math.round(c + ca * 5), ty = Math.round(c + sa * 5);
        dot(tx, ty, "w");
      }
    }
    return canvas;
  };
})();
return elemice_8bit;
},
function(){
const elemthunder_8bit = (() => {
  // 雷属性マーク　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    gd: "#8e5410", gm: "#d6981c", gb: "#ffd442",
    nd: "#121c48", nm: "#1e3070", nb: "#3250a4",
    bd: "#c27612", bm: "#f8c822", bl: "#fff066", w: "#ffffff",
    sc: "#44b4ff", si: "#c4f0ff"
  };

  const BOLT_FILL = [
    "...........bb",
    "..........bbb",
    ".........bbb.",
    "........bbbb.",
    ".......bbbb..",
    ".......bbbbbb",
    "........bbbbb",
    ".........bbb.",
    "........bbb..",
    ".......bbb...",
    "......bb.....",
    ".....b......."
  ];

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const c = 11;
    const R = 9.3;
    const flash = (t >= 4 && t < 11) || (t >= 15 && t < 22);

    // 濃紺と金縁の丸い紋章
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let k = "nd";
        if (d > R - 1.2) k = lit > 0.25 ? "gb" : (lit < -0.3 ? "gd" : "gm");
        else if (d > R - 2.6) k = lit > 0.2 ? "nb" : (lit < -0.3 ? "nd" : "nm");
        else k = flash || d < 3.6 ? "nm" : "nd";
        dot(x, y, k);
      }
    }

    // 鋭く折れた黄色の稲妻
    for (let j = 0; j < BOLT_FILL.length; j++) {
      const row = BOLT_FILL[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== "b") continue;
        const x = 3 + i, y = 5 + j;
        const inner = i > 0 && i < row.length - 1 && row[i - 1] === "b" && row[i + 1] === "b";
        let k = "bm";
        if (flash) k = inner ? "w" : "bl";
        else if (inner && j < 7) k = "bl";
        else if (j > 8 || (i > 10 && j >= 5)) k = "bd";
        dot(x, y, k);
      }
    }

    // 丸枠の縁を走る青い火花
    for (let k = 0; k < 2; k++) {
      const a = (t / N) * TAU + k * Math.PI - 0.6;
      dot(c + Math.cos(a) * (R - 0.4), c + Math.sin(a) * (R - 0.4), "si");
      dot(c + Math.cos(a - 0.18) * (R - 0.9), c + Math.sin(a - 0.18) * (R - 0.9), "sc");
    }
    return canvas;
  };
})();
return elemthunder_8bit;
},
function(){
const elemwind_8bit = (() => {
  // 風属性マーク　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    fd: "#14462a", fm: "#247644", fb: "#48ae64", fs: "#8ae094",
    bd: "#103622", bm: "#185032",
    wm: "#66c87a", wl: "#aaf2b4", w: "#e8ffe6"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;
    const R = 9.3;

    // 深い緑枠の丸い紋章
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let k = "bd";
        if (d > R - 2.1) {
          k = lit > 0.32 ? "fs" : (lit > 0.08 ? "fb" : (lit < -0.3 ? "fd" : "fm"));
        } else {
          k = d < 4.0 && lit > -0.2 ? "bm" : "bd";
        }
        dot(x, y, k);
      }
    }

    // 渦巻く三本の薄緑の風筋
    for (let arm = 0; arm < 3; arm++) {
      const baseA = (arm * TAU) / 3 - 0.5;
      const head = (ph / TAU + 0.2 + arm * 0.07) % 1;
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const sr = 1.0 + Math.pow(u, 0.85) * 4.4;
        const ang = baseA + u * 2.0 + ph * 0.35;
        let px = c + Math.cos(ang) * sr;
        let py = c + Math.sin(ang) * sr;
        if (u > 0.70) {
          const cu = (u - 0.70) / 0.30;
          const ca = ang + cu * 2.3;
          px += Math.cos(ca) * 1.1 - Math.cos(ang) * 1.1;
          py += Math.sin(ca) * 1.1 - Math.sin(ang) * 1.1;
        }
        if (Math.hypot(px - c, py - c) > R - 2.2) continue;
        const lit = Math.abs(u - head) < 0.24 || u > 0.75;
        dot(px, py, lit ? "w" : (u > 0.3 ? "wl" : "wm"));
      }
    }
    dot(c, c, "w");
    return canvas;
  };
})();
return elemwind_8bit;
},
function(){
const elemearth_8bit = (() => {
  // 土属性マーク　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    fd: "#442616", fm: "#6c3e22", fb: "#9c6434", fs: "#c68e50",
    bd: "#321c10", bm: "#4d2e1a",
    rd: "#764820", rm: "#aa722e", ro: "#d8a444", rl: "#f4d678", w: "#fff6cc"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function boxD(dx, dy, h, r) {
    const qx = Math.abs(dx) - (h - r);
    const qy = Math.abs(dy) - (h - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function peak(px, topY, baseY, hw, glint) {
    for (let y = Math.round(topY); y <= baseY; y++) {
      const u = (y - topY) / Math.max(1, baseY - topY);
      const w = hw * u;
      for (let x = Math.round(px - w); x <= Math.round(px + w); x++) {
        if (x < 4 || x > 18 || y < 4 || y > 17) continue;
        let k = "rm";
        if (x < px) k = u < 0.28 && glint ? "w" : (u < 0.4 ? "rl" : "ro");
        else if (x === Math.round(px)) k = glint && u < 0.2 ? "w" : "ro";
        else k = u > 0.5 ? "rd" : "rm";
        if (y === baseY) k = "bd";
        dot(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;

    // 焦げ茶枠の角丸紋章
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = boxD(dx, dy, 8.6, 3.0);
        if (d > 0) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / 8.6;
        let k = "bd";
        if (d > -2.0) k = lit > 0.3 ? "fs" : (lit > 0.08 ? "fb" : (lit < -0.28 ? "fd" : "fm"));
        else k = dy < 0 ? "bm" : "bd";
        dot(x, y, k);
      }
    }

    // 重なる三つの岩山（中央が少しせり上がり頂が光る）
    const lift = Math.max(0, Math.sin(ph - 0.3)) * 1.1;
    const glint = Math.sin(ph - 0.3) > 0.55;
    peak(7.5, 9.5, 17, 3.8, false);
    peak(14.5, 10.0, 17, 3.6, false);
    peak(11.0, 6.8 - lift, 17, 5.2, glint);
    if (glint) {
      const gy = Math.round(6.8 - lift);
      dot(11, gy, "w");
    }
    return canvas;
  };
})();
return elemearth_8bit;
},
function(){
const elemlight_8bit = (() => {
  // 光属性マーク　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    gd: "#8a5610", gm: "#ce921c", gb: "#f8ce44", gs: "#fff6a8",
    bd: "#4a3214", bm: "#6c4c1e",
    sd: "#dfa82e", sl: "#fce47c", w: "#fffff4"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;
    const R = 9.3;

    // 黄金枠の丸い紋章
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let k = "bd";
        if (d > R - 2.1) {
          k = lit > 0.32 ? "gs" : (lit > 0.08 ? "gb" : (lit < -0.32 ? "gd" : "gm"));
        } else {
          k = d < 4.5 ? "bm" : "bd";
        }
        dot(x, y, k);
      }
    }

    // 八方へ交互に伸縮する白金の太陽星
    const sway = Math.sin(ph * 2);
    const longR = 5.8 + sway * 0.7;
    const shortR = 4.1 - sway * 0.7;
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 8;
      const len = k % 2 === 0 ? longR : shortR;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 1; r <= Math.round(len); r++) {
        dot(c + ca * r, c + sa * r, r <= 2 ? "w" : (r < len - 0.8 ? "sl" : "sd"));
        if (k % 2 === 0 && r <= 3) {
          dot(c + ca * r - sa, c + sa * r + ca, "sl");
          dot(c + ca * r + sa, c + sa * r - ca, "sl");
        }
      }
    }

    // 脈打つ中心の丸玉
    const oR = 1.9 + Math.sin(ph * 2 + 0.4) * 0.4;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= oR) dot(c + dx, c + dy, d < 1.3 ? "w" : "sl");
      }
    }
    return canvas;
  };
})();
return elemlight_8bit;
},
function(){
const elemdark_8bit = (() => {
  // 闇属性マーク　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    fd: "#2a1644", fm: "#4c2876", fb: "#7a4aae", fs: "#b486dc",
    vk: "#0e0816", vd: "#201034", vm: "#381e58",
    md: "#946cc6", ml: "#c8a8ee", w: "#f8eeff"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;
    const R = 9.3;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 暗紫枠＋反時計回りに回る黒い渦
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let k = "vd";
        if (d > R - 2.1) {
          k = lit > 0.32 ? "fs" : (lit > 0.08 ? "fb" : (lit < -0.3 ? "fd" : "fm"));
        } else {
          const ang = Math.atan2(dy, dx) + ph;
          const sw = Math.sin(ang * 3 + d * 1.15);
          k = d < 2.2 || sw > 0.25 ? "vk" : (sw > -0.35 ? "vd" : "vm");
        }
        dot(x, y, k);
      }
    }

    // 淡紫の三日月（縁が白く光る）
    const mcx = c - 0.5, mcy = c;
    for (let y = 5; y <= 17; y++) {
      for (let x = 5; x <= 17; x++) {
        const dO = Math.hypot(x - mcx, y - mcy);
        const dC = Math.hypot(x - (mcx + 2.1), y - (mcy - 0.4));
        if (dO <= 4.9 && dC >= 3.9) {
          dot(x, y, dC < 4.5 + pulse * 0.3 ? "w" : (dO > 4.2 ? "md" : "ml"));
        }
      }
    }
    return canvas;
  };
})();
return elemdark_8bit;
},
function(){
const atkup_8bit = (() => {
  // 攻撃力上昇　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    sd: "#62708e", sm: "#9eb2d0", sl: "#d8e6f6", w: "#ffffff",
    gd: "#8a4e12", gm: "#e2a424", gl: "#ffe058", h: "#5c2618",
    rd: "#96161e", rm: "#dc2626", rb: "#ff6646", rl: "#ffc894"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function arrow(cx, cy, glow) {
    const m = glow > 0.65 ? "rl" : (glow > 0.25 ? "rb" : "rm");
    const top = glow > 0.35 ? "w" : "rb";
    for (let dx = -3; dx <= 3; dx++) {
      const y = cy + Math.abs(dx);
      dot(cx + dx, y, top);
      dot(cx + dx, y + 1, m);
      dot(cx + dx, y + 2, "rd");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;

    // 右斜め上の銀の直剣
    const ox = 3.5, oy = 18.5;
    const dx = 0.7071, dy = -0.7071;
    const px = -0.7071, py = -0.7071;
    for (let a = 4; a <= 17.5; a += 0.5) {
      const hw = a > 13.5 ? 1.6 * Math.max(0, 1 - (a - 13.5) / 4.2) : 1.6;
      for (let p = -hw; p <= hw; p += 0.5) {
        dot(ox + dx * a + px * p, oy + dy * a + py * p, p > 0.6 ? "sl" : (p < -0.6 ? "sd" : (a > 14 ? "w" : "sm")));
      }
    }
    // 金の鍔と柄・柄頭
    for (let p = -3.2; p <= 3.2; p += 0.5) {
      dot(ox + dx * 3.5 + px * p, oy + dy * 3.5 + py * p, p < -1 ? "gd" : (p > 1 ? "gl" : "gm"));
      dot(ox + dx * 4.2 + px * p, oy + dy * 4.2 + py * p, "gd");
    }
    for (let a = 1; a <= 3; a += 0.5) dot(ox + dx * a, oy + dy * a, "h");
    dot(ox, oy, "gm"); dot(ox - 0.6, oy - 0.6, "gl");

    // 切っ先のきらめき
    const fl = Math.pow(Math.max(0, Math.sin(ph - 0.9)), 2.5);
    if (fl > 0.25) {
      const arm = fl > 0.65 ? 2 : 1;
      dot(16, 6, "w");
      for (let i = 1; i <= arm; i++) {
        dot(16 + i, 6, i === 1 ? "w" : "sl"); dot(16 - i, 6, i === 1 ? "w" : "sl");
        dot(16, 6 + i, i === 1 ? "w" : "sl"); dot(16, 6 - i, i === 1 ? "w" : "sl");
      }
    }

    // 赤い上向き二重矢印
    const wB = Math.max(0, Math.sin(ph));
    const wT = Math.max(0, Math.sin(ph - 0.95));
    arrow(17, 14 - Math.round(wB * 1.3), wB);
    arrow(17, 9 - Math.round(wT * 1.3), wT);
    return canvas;
  };
})();
return atkup_8bit;
},
function(){
const defup_8bit = (() => {
  // 防御力上昇　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    sd: "#667896", sm: "#a6b8d6", sl: "#e4eef8", w: "#ffffff",
    bd: "#183a8a", bm: "#2666ce", bl: "#4c98f0",
    cd: "#1876ba", cm: "#44c6f8", cl: "#a6f2ff"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function arrow(cx, cy, glow) {
    const m = glow > 0.5 ? "cl" : "cm";
    const top = glow > 0.35 ? "w" : "cl";
    for (let dx = -3; dx <= 3; dx++) {
      const y = cy + Math.abs(dx);
      dot(cx + dx, y, top);
      dot(cx + dx, y + 1, m);
      dot(cx + dx, y + 2, "cd");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheen = t < 24 ? -11 + (t / 24) * 22 : -99;

    // 青と銀の紋章盾（白い十字模様付き）
    const sx = 7.5;
    for (let y = 3; y <= 19; y++) {
      const v = (y - 3) / 16;
      const hw = v < 0.42 ? 5.2 : 5.2 * Math.pow(Math.max(0, 1 - (v - 0.42) / 0.58), 0.72);
      for (let x = Math.round(sx - hw); x <= Math.round(sx + hw); x++) {
        const dx = x - sx;
        const rim = Math.abs(dx) > hw - 1.1 || v < 0.08 || v > 0.9;
        let k = rim ? (dx < 0 && v < 0.6 ? "sl" : (dx > 1.5 || v > 0.6 ? "sd" : "sm")) : (dx < 0 ? (dx > -1.2 ? "bl" : "bm") : "bd");
        if (!rim && ((Math.abs(dx) < 0.8 && v > 0.16 && v < 0.72) || (Math.abs(v - 0.36) < 0.07 && Math.abs(dx) < 3.0))) {
          k = dx < 0 ? "sl" : "sm";
        }
        if (Math.abs((dx + (y - 11) * 0.7) - sheen) < 1.0) k = "w";
        dot(x, y, k);
      }
    }
    dot(7, 19, "sd");

    // 水色の上向き二重矢印
    const wB = Math.max(0, Math.sin(ph));
    const wT = Math.max(0, Math.sin(ph - 0.9));
    arrow(17, 13 - Math.round(wB * 1.4), wB);
    arrow(17, 8 - Math.round(wT * 1.4), wT);
    return canvas;
  };
})();
return defup_8bit;
}
]);
