window.pixelBatch("2931-8bit",[
function(){
const earthglobe_8bit = (() => {
  // 地球　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    d: "#123886", O: "#1c62c6", o: "#409ef0", c: "#88d6ff",
    g: "#266c38", G: "#44a64e", L: "#8ece62",
    t: "#ac864e", T: "#deba78",
    S: "#b8d0ea", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = -t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 10.5, cy = 10.5, R = 8.6;
    for (let j = 1; j < S - 1; j++) {
      const y = (j - cy) / R;
      if (Math.abs(y) > 1.02) continue;
      for (let i = 1; i < S - 1; i++) {
        const x = (i - cx) / R;
        const r2 = x * x + y * y;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(1 - r2);
        const light = -0.45 * x - 0.38 * y + 0.8 * z;
        const shade = light < 0.25 ? 0 : light > 0.78 ? 2 : 1;
        const rim = r2 > 0.82 && light > 0.12;

        const lon = Math.atan2(x, z) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, y)));

        const clon = lon + Math.sin(lat * 3.5) * 0.4;
        const cval = Math.sin(clon * 2.0 + 0.8) * Math.cos(lat * 2.8 - 0.2);
        const isCloud = cval > 0.72 && Math.abs(lat) < 1.1;
        const ice = Math.abs(lat) > 1.2 + 0.08 * Math.sin(lon * 3);
        const land = Math.sin(lon + 0.3) * Math.cos(lat * 1.6 - 0.15)
                   + 0.65 * Math.sin(lon * 2.0 - 1.1 + lat * 0.8)
                   + 0.35 * Math.cos(lon * 3.0 + 0.5) * Math.sin(lat * 2.2);
        const isLand = land > 0.22;
        const isDesert = isLand && Math.abs(lat + 0.1) < 0.4 && Math.sin(lon * 2 + 0.7) > 0.3;

        let col;
        if (ice || isCloud) col = shade === 0 || (r2 > 0.82 && y < -0.5) ? "S" : "W";
        else if (isLand) col = isDesert ? (shade === 0 ? "t" : "T") : (shade === 0 ? "g" : shade === 2 ? "L" : "G");
        else col = rim ? "c" : (shade === 0 ? "d" : shade === 2 ? "o" : "O");
        px(i, j, col);
      }
    }
    return cv;
  };
})();
return earthglobe_8bit;
},
function(){
const marsplanet_8bit = (() => {
  // 火星　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    m: "#682218", r: "#923420", R: "#c24e2a", O: "#e4723a",
    o: "#faa65e", Y: "#ffd498", S: "#c8bebe", W: "#fffcf8"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = -t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 10.5, cy = 10.5, rad = 8.6;
    for (let j = 1; j < S - 1; j++) {
      const y = (j - cy) / rad;
      if (Math.abs(y) > 1.02) continue;
      for (let i = 1; i < S - 1; i++) {
        const x = (i - cx) / rad;
        const r2 = x * x + y * y;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(1 - r2);
        const light = -0.45 * x - 0.35 * y + 0.8 * z;
        const shade = light < 0.2 ? 0 : light > 0.7 ? 2 : 1;

        const lon = Math.atan2(x, z) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, y)));

        const rimGlow = r2 > 0.8 && light > 0.08;
        const northCap = lat < -1.12 + 0.08 * Math.sin(lon * 3);
        const patch = Math.sin(lon - 0.4) * Math.cos(lat * 2.1 + 0.3)
                    + 0.55 * Math.cos(lon * 2.0 + 1.2);
        const isDark = patch > 0.36;

        let col;
        if (northCap) col = shade === 0 || (r2 > 0.82 && x > 0) ? "S" : "W";
        else if (rimGlow) col = r2 > 0.88 && light > 0.4 ? "Y" : "o";
        else if (isDark) col = shade === 0 ? "m" : shade === 2 ? "R" : "r";
        else col = shade === 0 ? "r" : shade === 2 ? "O" : "R";
        px(i, j, col);
      }
    }
    return cv;
  };
})();
return marsplanet_8bit;
},
function(){
const jupiterplanet_8bit = (() => {
  // 木星　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    b: "#723e2a", B: "#a46038", O: "#ce925e",
    C: "#eac694", W: "#fcecca",
    r: "#9c3022", R: "#d64e32", P: "#f48658"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = -t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 10.5, cy = 10.5, rad = 8.6;
    for (let j = 1; j < S - 1; j++) {
      const y = (j - cy) / rad;
      if (Math.abs(y) > 1.02) continue;
      for (let i = 1; i < S - 1; i++) {
        const x = (i - cx) / rad;
        const r2 = x * x + y * y;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(1 - r2);
        const light = -0.38 * x - 0.3 * y + 0.85 * z;
        const dark = light < 0.32;

        const lon = Math.atan2(x, z) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, y)));

        // 赤い大赤斑（正面を横切る楕円渦・少し斜め上で可愛らしく）
        const dlon = ((lon + Math.PI * 1.15) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        const spotD = Math.pow(dlon / 0.44, 2) + Math.pow((lat - 0.24) / 0.2, 2);

        let col;
        if (spotD < 1.0) {
          col = spotD < 0.32 ? (dark ? "R" : "P") : spotD < 0.72 ? (dark ? "r" : "R") : "r";
        } else {
          const wave = 0.04 * Math.sin(lon * 3 + lat * 6);
          const bandY = lat + wave;
          if (Math.abs(bandY) > 1.12) col = dark ? "b" : "B";
          else {
            const idx = Math.floor((bandY + 2.0) * 5.0) % 5;
            if (idx === 0 || idx === 3) col = dark ? "C" : "W";
            else if (idx === 1) col = dark ? "B" : "O";
            else if (idx === 2) col = dark ? "O" : "C";
            else col = dark ? "b" : "B";
          }
        }
        px(i, j, col);
      }
    }
    return cv;
  };
})();
return jupiterplanet_8bit;
},
function(){
const solarsystem_8bit = (() => {
  // 太陽系模型　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    T: "#3a4a76", t: "#7692cc",
    o: "#d66216", O: "#f8a824", Y: "#ffe04e", W: "#fffcc8",
    b: "#1858c6", B: "#44a6fc",
    r: "#a8262a", R: "#f25244",
    y: "#ce9a18", g: "#fcde4a"
  };

  function px(x, y, k) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 10.5, cy = 10.5;
    const tilt = -0.26;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const orbitPt = (rx, ry, ang) => {
      const lx = Math.cos(ang) * rx;
      const ly = Math.sin(ang) * ry;
      return [cx + lx * cs - ly * sn, cy + lx * sn + ly * cs, Math.sin(ang)];
    };

    const orbits = [
      { rx: 4.5, ry: 2.3, speed: 3, p0: 0.4, c1: "b", c2: "B" },
      { rx: 6.5, ry: 3.3, speed: 2, p0: 2.3, c1: "r", c2: "R" },
      { rx: 8.4, ry: 4.3, speed: 1, p0: 5.0, c1: "y", c2: "g" }
    ];

    const rings = (back) => {
      for (const o of orbits) {
        for (let k = 0; k < 48; k++) {
          const ang = k * Math.PI * 2 / 48;
          const [x, y, z] = orbitPt(o.rx, o.ry, ang);
          if ((back && z < 0) || (!back && z >= 0)) px(Math.round(x), Math.round(y), back ? "T" : "t");
        }
      }
    };

    const planets = orbits.map(o => {
      const [x, y, z] = orbitPt(o.rx, o.ry, o.p0 + ph * o.speed);
      return { ...o, x: Math.round(x), y: Math.round(y), z };
    });

    const planet = (p) => {
      px(p.x, p.y, p.c2);
      px(p.x + 1, p.y, p.c2);
      px(p.x, p.y + 1, p.c2);
      px(p.x + 1, p.y + 1, p.c1);
      px(p.x, p.y, "W");
    };

    rings(true);
    for (const p of planets.filter(v => v.z < 0).sort((a, b) => a.z - b.z)) planet(p);

    // 輝く黄金の太陽
    const pulse = Math.sin(ph * 4) > 0;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + ph * 0.5;
      px(Math.round(cx + Math.cos(a) * (pulse ? 3.5 : 3.0)), Math.round(cy + Math.sin(a) * (pulse ? 3.5 : 3.0)), "Y");
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        const d = Math.hypot(i, j);
        if (d > 2.3) continue;
        px(Math.round(cx + i), Math.round(cy + j), d < 0.9 ? "W" : d < 1.7 ? "Y" : (i + j > 0.8 ? "o" : "O"));
      }
    }

    rings(false);
    for (const p of planets.filter(v => v.z >= 0).sort((a, b) => a.z - b.z)) planet(p);

    return cv;
  };
})();
return solarsystem_8bit;
},
function(){
const starwheel_8bit = (() => {
  // 星座早見盤　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    d: "#101a42", n: "#1a2c66", b: "#34569e", c: "#7a98ce",
    G: "#f8d048", Y: "#ffface",
    K: "#6f83a8", S: "#a2b2d0", A: "#d6e2f4", W: "#fcfdff", p: "#e0b444"
  };

  const stars = [
    [-4.2, -2.5, 1], [-1.5, -4.4, 0], [1.6, -3.5, 1], [3.9, -1.6, 0],
    [4.4, 1.5, 1], [2.1, 4.0, 0], [-1.2, 4.5, 1], [-4.0, 2.8, 0],
    [-4.8, 0, 0], [0.4, -1.4, 1], [-2.0, 1.3, 1], [2.6, 0.4, 0]
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = t * Math.PI * 2 / N;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    ctx.clearRect(0, 0, S, S);

    const cx = 10.5, cy = 10.5, R = 8.6;
    const sky = {};
    for (const [sx, sy, big] of stars) {
      const rx = Math.round(cx + sx * cs - sy * sn);
      const ry = Math.round(cy + sx * sn + sy * cs);
      sky[rx + "," + ry] = big ? "Y" : "G";
    }

    // 外枠（白いベゼル＋明るい背景向けの青灰リム陰）と回転する紺色の星空円盤
    for (let j = 1; j < S - 1; j++) {
      const dy = j - cy;
      for (let i = 1; i < S - 1; i++) {
        const dx = i - cx;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        const ox = dx / 6.0;
        const oy = (dy + 0.8) / 4.4;
        const inPane = ox * ox + oy * oy <= 1.0;
        const rimPane = !inPane && ox * ox + oy * oy <= 1.36;

        if (inPane) {
          const sk = sky[i + "," + j];
          if (sk) px(i, j, sk);
          else px(i, j, Math.hypot(dx, dy) < 2.8 ? "b" : Math.hypot(dx, dy) < 5.0 ? "n" : "d");
        } else if (rimPane) {
          px(i, j, dy + 0.8 < 0 ? "S" : "K");
        } else {
          const ang = Math.atan2(dy, dx);
          const tick = r > 6.8 && r < 8.0 && Math.abs(Math.sin(ang * 8)) < 0.16;
          if (r > 7.7) px(i, j, dx + dy > 0 ? "K" : "S");
          else if (tick) px(i, j, "S");
          else if (dx + dy < -3.5) px(i, j, "W");
          else if (dx + dy > 4.2) px(i, j, "S");
          else px(i, j, "A");
        }
      }
    }

    // 中央の真鍮ピン
    px(10, 10, "Y"); px(11, 10, "p"); px(10, 11, "p"); px(11, 11, "p");

    return cv;
  };
})();
return starwheel_8bit;
},
function(){
const refractortelescope_8bit = (() => {
  // 天体望遠鏡　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#262c3e", M: "#4c5672",
    S: "#92a8cc", A: "#d6e4f6", W: "#fcfdff",
    b: "#1860ba", c: "#44b2f8", e: "#baf2ff"
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function line(x0, y0, x1, y1, k) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const up = (0.5 - 0.5 * Math.cos(ph)) > 0.55 ? 1 : 0;
    const glint = Math.sin(ph * 4) > 0.2;

    // 黒い三脚（中央から3本脚＋開き止め）
    line(10, 11, 5, 19, "D"); line(10, 12, 6, 19, "M");
    line(10, 11, 10, 18, "D");
    line(11, 11, 16, 19, "D"); line(11, 12, 15, 19, "M");
    line(8, 15, 13, 15, "M");

    // 経緯台ピボット
    px(9, 10, "M"); px(10, 10, "M"); px(11, 10, "M");
    px(9, 11, "D"); px(10, 11, "D"); px(11, 11, "D");

    // 接眼部（左下）
    px(3, 13, "D"); px(4, 12, "D"); px(3, 14, "M");

    // 主鏡筒（白い細長い筒・右上がり・わずかに上へ傾いて戻る）
    const tx2 = 17, ty2 = 5 - up;
    const tx1 = 5, ty1 = 12;
    line(tx1, ty1 - 1, tx2, ty2 - 1, "W");
    line(tx1, ty1, tx2, ty2, "A");
    line(tx1, ty1 + 1, tx2, ty2 + 1, "S");
    // 補助ファインダー筒（上側）
    line(8, 8 - up, 12, 5 - up, "S");
    line(8, 7 - up, 12, 4 - up, "A");
    px(10, 8, "D"); px(12, 7 - up, "D");

    // 対物レンズフードと青く輝くレンズ
    px(tx2 - 1, ty2 - 2, "D"); px(tx2, ty2 - 2, "W"); px(tx2 + 1, ty2 - 2, "A");
    px(tx2, ty2 - 1, "W"); px(tx2 + 1, ty2 - 1, "c");
    px(tx2, ty2, "A"); px(tx2 + 1, ty2, "b");
    px(tx2 - 1, ty2 + 1, "S"); px(tx2, ty2 + 1, "S"); px(tx2 + 1, ty2 + 1, "b");

    // 対物レンズの青い輝き
    if (glint) {
      px(tx2 + 2, ty2 - 1, "W");
      px(tx2 + 2, ty2 - 2, "e");
      px(tx2 + 3, ty2 - 1, "e");
    } else {
      px(tx2 + 1, ty2 - 1, "e");
    }

    return cv;
  };
})();
return refractortelescope_8bit;
},
function(){
const plasmaglobe_8bit = (() => {
  // プラズマ球　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#202234", M: "#444862",
    g: "#161234", G: "#30205c",
    v: "#7a2ece", V: "#c258fc",
    c: "#2eb2f8", e: "#a4f0ff", W: "#ffffff", R: "#f43e66"
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 10.5, cy = 8.5, rad = 6.6;

    // 黒い台座（電源LED点滅）
    rect(6, 15, 10, 2, "M");
    rect(5, 17, 12, 2, "D");
    rect(6, 16, 10, 2, "D");
    px(10, 17, t % 12 < 6 ? "R" : "V");
    px(11, 17, t % 12 < 6 ? "R" : "V");

    // 透明ガラス球（濃い藍色の内側で放電の筋が映える）
    for (let j = 1; j <= 15; j++) {
      for (let i = 3; i <= 18; i++) {
        const dx = i - cx, dy = j - cy;
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        if (d > rad - 0.9) px(i, j, dx + dy < 0 ? "e" : "c");
        else if (d < 2.2) px(i, j, "G");
        else px(i, j, "g");
      }
    }

    // 中心電極からゆらゆら伸びる紫と水色の放電の筋
    const stepT = Math.floor(t / 3);
    for (let k = 0; k < 5; k++) {
      const ang = k * Math.PI * 2 / 5 + Math.sin(ph + k * 1.4) * 0.65;
      const cyan = k % 2 === 1;
      for (let s = 2; s <= 5; s++) {
        const wig = Math.sin(s * 1.9 + stepT * 1.3 + k * 2.1) * 0.9;
        const ax = Math.round(cx + Math.cos(ang) * s - Math.sin(ang) * wig);
        const ay = Math.round(cy + Math.sin(ang) * s + Math.cos(ang) * wig);
        if (Math.hypot(ax - cx, ay - cy) <= rad - 0.8) {
          px(ax, ay, s === 5 ? "W" : (cyan ? "e" : "V"));
          if (s === 3) px(ax, ay + 1 <= 14 ? ay + 1 : ay, cyan ? "c" : "v");
        }
      }
    }

    // 電極の支柱と中央の輝く球
    px(10, 11, "D"); px(11, 11, "D");
    px(10, 12, "D"); px(11, 12, "D");
    px(10, 13, "M"); px(11, 13, "D");
    px(10, 8, "W"); px(11, 8, "V");
    px(10, 9, "V"); px(11, 9, "v");

    // ガラス左上のつや反射
    px(6, 5, "W"); px(7, 4, "W"); px(5, 7, "e");

    return cv;
  };
})();
return plasmaglobe_8bit;
},
function(){
const teslacoil_8bit = (() => {
  // テスラコイル　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#2a2e44", M: "#586280",
    h: "#883e1c", H: "#c2622a", O: "#f2984a",
    S: "#9aaece", A: "#d6e4f6", W: "#ffffff",
    b: "#2a9af6", c: "#86e4ff"
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // 暗い台座
    rect(7, 15, 8, 2, "M");
    rect(6, 17, 10, 2, "D");
    rect(7, 16, 8, 1, "D");
    rect(8, 15, 6, 1, "S");

    // 銅線が巻かれた円柱コイル
    for (let y = 7; y <= 14; y++) {
      const stripe = y % 2 === 0;
      px(9, y, stripe ? "O" : "H");
      px(10, y, stripe ? "O" : "H");
      px(11, y, stripe ? "H" : "h");
      px(12, y, "h");
    }

    // 上部ネック
    rect(9, 6, 4, 1, "D"); px(9, 6, "M");

    // 左右へパチパチ伸びる青白い電撃の筋
    const bolt = (dir, seed, off) => {
      const lt = (t + off) % 12;
      if (lt > 8) return;
      const reach = 3 + ((lt * 2 + seed) % 3);
      let bx = dir < 0 ? 7 : 14;
      let by = 4;
      for (let s = 1; s <= reach; s++) {
        bx += dir;
        by += Math.round(Math.sin(s * 2.1 + seed + Math.floor(t / 2)) * 1.1);
        if (bx < 1 || bx > 20 || by < 1 || by > 10) break;
        px(bx, by, "W");
        px(bx, by - 1, "c");
        px(bx, by + 1, "b");
      }
    };
    bolt(-1, 1, 0);
    bolt(1, 3, 5);

    // 上の銀のドーナツ型電極
    rect(8, 2, 6, 1, "A");
    px(9, 2, "W"); px(10, 2, "W");
    rect(7, 3, 8, 2, "S");
    rect(8, 3, 5, 1, "A"); px(9, 3, "W");
    rect(8, 5, 6, 1, "M");
    // ドーナツ中央のくぼみ
    px(10, 3, "M"); px(11, 3, "M");

    return cv;
  };
})();
return teslacoil_8bit;
},
function(){
const testtuberack_8bit = (() => {
  // 試験管ラック　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    H: "#683c20", J: "#a46636", O: "#d69456",
    S: "#8ca8cc", A: "#e8f4ff", W: "#ffffff",
    r: "#ce2c36", R: "#fc726a",
    y: "#daa818", Y: "#ffe85c",
    b: "#2272d6", B: "#70caff",
    g: "#26a452", G: "#7aea86"
  };

  const tubes = [
    { x: 4, c: "r", hi: "R", lvl: 10 },
    { x: 8, c: "y", hi: "Y", lvl: 9 },
    { x: 12, c: "b", hi: "B", lvl: 10 },
    { x: 16, c: "g", hi: "G", lvl: 8 }
  ];

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 木の枠（両支柱・上桟奥・下棚）
    rect(2, 7, 1, 12, "O");
    rect(19, 7, 1, 12, "H");
    rect(2, 7, 18, 2, "H");
    rect(2, 17, 18, 2, "J");

    // 4本のガラス試験管（赤・黄・青・緑）
    for (let k = 0; k < 4; k++) {
      const tb = tubes[k];
      const local = ((t - k * 12) + N) % N;
      const wave = local < 16 ? Math.sin(local * Math.PI / 8) > 0.35 : false;
      // ガラス管上縁リップ
      px(tb.x, 3, "S"); px(tb.x + 1, 3, "W"); px(tb.x + 2, 3, "S");
      for (let y = 4; y <= 16; y++) {
        for (let i = 0; i < 3; i++) {
          const x = tb.x + i;
          const surf = tb.lvl + (wave && i === 1 ? -1 : 0);
          if (y >= surf) {
            if (y === surf) px(x, y, tb.hi);
            else px(x, y, i === 0 ? tb.hi : tb.c);
          } else {
            px(x, y, i === 1 ? "A" : "S");
          }
        }
        // 左側ハイライト
        if (y % 3 === 1 && y < tb.lvl) px(tb.x, y, "W");
      }
      // 順に1つ浮かび上がる泡
      if (local >= 2 && local <= 20) {
        const u = (local - 2) / 18;
        const by = 15 - Math.round(u * (15 - tb.lvl));
        if (by >= tb.lvl) px(tb.x + 1, by, "W");
      }
    }

    // 手前の木製レール（試験管をまたぐ）
    rect(2, 7, 18, 1, "O");
    rect(2, 8, 18, 1, "J");
    rect(2, 17, 18, 1, "O");
    rect(2, 18, 18, 1, "H");

    return cv;
  };
})();
return testtuberack_8bit;
},
function(){
const roundflask_8bit = (() => {
  // 丸底フラスコ　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    S: "#82a2cc", A: "#cde2f6", g: "#f4faff", W: "#ffffff",
    p: "#7a4ab2", P: "#a87ce2", L: "#d6b8fa", l: "#f2e2ff"
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 細長い首と口縁（明るい背景でも読める青灰縁）
    rect(8, 2, 6, 1, "W");
    rect(8, 3, 6, 1, "S");
    rect(9, 4, 4, 5, "A");
    for (let y = 4; y <= 8; y++) {
      px(9, y, "S"); px(10, y, "W"); px(12, y, "S");
    }

    // 丸い透明ガラス胴と揺れる淡い紫の液体
    const cx = 10.5, cy = 13.5;
    const slosh = Math.sin(ph) * 0.2;
    for (let j = 8; j <= 19; j++) {
      for (let i = 4; i <= 17; i++) {
        const nx = (i - cx) / 6.2;
        const ny = (j - cy) / 5.7;
        const nd = nx * nx + ny * ny;
        if (nd > 1.0) continue;
        const surf = 0.05 + nx * slosh + Math.sin(nx * 4.5 + ph * 2) * 0.08;
        if (nd > 0.78) {
          px(i, j, nx + ny < -0.2 ? "A" : "S");
        } else if (ny > surf) {
          if (ny < surf + 0.16) px(i, j, "l");
          else if (ny > 0.52 || nx > 0.45) px(i, j, "p");
          else if (nx < -0.15 && ny < 0.35) px(i, j, "L");
          else px(i, j, "P");
        } else {
          px(i, j, "g");
        }
      }
    }

    // 首と胴の接続開口
    px(10, 8, "W"); px(11, 8, "A"); px(10, 9, "W"); px(11, 9, "A");
    // ガラス左上のつや弧
    px(7, 11, "W"); px(6, 12, "W"); px(6, 13, "W");

    // 底から浮かんで液面で消える小さな泡2つ
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.85) continue;
      const p = u / 0.85;
      const bx = Math.round(cx + (k === 0 ? -1.8 : 1.8) + Math.sin(p * Math.PI * 2) * 0.6);
      const by = Math.round(17 - p * 3.5);
      px(bx, by, "W");
    }

    return cv;
  };
})();
return roundflask_8bit;
}
]);
