window.pixelBatch("2391-8bit",[
function(){
const dotpattern_8bit = (() => {
  // ドットパターンパネル　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const BG = ["#141c3c", "#111936", "#0e152e", "#0c1228"];
  const DOT = ["#3088d0", "#58c4f8", "#a4e8ff", "#f6fdff"];

  function px(x, y, col) {
    if (x < 2 || y < 2 || x > 20 || y > 20) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // Frameless navy square panel x=2..20, y=2..20 (19x19 = 82.6%)
    for (let y = 2; y <= 20; y++) {
      const bi = Math.min(3, Math.floor(((y - 2) / 19) * 4));
      ctx.fillStyle = BG[bi];
      ctx.fillRect(2, y, 19, 1);
    }

    // 5x5 dot grid at x,y = 3, 7, 11, 15, 19 (diagonal wave top-left -> bottom-right)
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const cx = 3 + c * 4;
        const cy = 3 + r * 4;
        const wave = Math.pow(0.5 + 0.5 * Math.cos(ph - (r + c) * 0.62), 1.4);
        if (wave > 0.72) {
          // Plump expanded glowing 2x2+ rounded dot
          px(cx - 1, cy, DOT[2]); px(cx + 1, cy, DOT[2]);
          px(cx, cy - 1, DOT[2]); px(cx, cy + 1, DOT[2]);
          px(cx, cy, DOT[3]);
          px(cx - 1, cy - 1, DOT[1]); px(cx + 1, cy - 1, DOT[1]);
          px(cx - 1, cy + 1, DOT[1]); px(cx + 1, cy + 1, DOT[1]);
        } else if (wave > 0.36) {
          // Crisp medium rounded dot
          px(cx, cy, DOT[2]);
          px(cx + 1, cy, DOT[1]);
          px(cx, cy + 1, DOT[1]);
          px(cx + 1, cy + 1, DOT[0]);
        } else {
          px(cx, cy, DOT[0]);
        }
      }
    }

    return canvas;
  };
})();
return dotpattern_8bit;
},
function(){
const gridspace_8bit = (() => {
  // グリッド空間パネル　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY0 = "#0a0e24";
  const SKY1 = "#121e4c";
  const SKY2 = "#2658a8";
  const GLOW = "#62b4f2";
  const FL_FAR = "#122254";
  const FL_NEAR = "#080e24";
  const G_FAR = "#3ca4e8";
  const G_NEAR = "#7ce4ff";
  const HZ = "#daf8ff";

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const scroll = (t / N) * 2;
    const pulse = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);

    // Frameless deep indigo square panel x=2..21, y=2..21 (20x20 = 83.3%)
    const hzY = 9;
    const vpX = 11.5;

    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        let col;
        if (y < hzY) {
          const v = (y - 2) / (hzY - 2);
          col = v < 0.5 ? SKY0 : v < 0.8 ? SKY1 : SKY2;
          const distVp = Math.hypot((x - vpX) * 0.65, (y - hzY) * 1.4);
          if (distVp < (3.2 + pulse * 1.8)) col = GLOW;
          else if (distVp < (5.5 + pulse * 1.8)) col = SKY2;
          // Crisp tiny stars high in deep sky
          if (((x * 17 + y * 31) % 53 === 0) && y < hzY - 2) col = "#c6deff";
        } else if (y === hzY) {
          col = pulse > 0.45 ? HZ : G_NEAR;
        } else {
          const dy = y - hzY; // 1..12
          const depth = 12 / dy;
          const vf = dy / 12;
          col = vf < 0.5 ? FL_FAR : FL_NEAR;

          const hzP = ((depth * 1.0 - scroll) % 1 + 1) % 1;
          const hzD = Math.min(hzP, 1 - hzP);
          const worldX = (x - vpX) * (depth * 0.16);
          const vxP = ((worldX % 1) + 1) % 1;
          const vxD = Math.min(vxP, 1 - vxP);

          if (hzD < 0.14 + vf * 0.08 || vxD < 0.11 + (1 - vf) * 0.05) {
            col = vf < 0.35 ? G_FAR : G_NEAR;
          }
          if (dy === 1 && Math.abs(x - vpX) < 5 + pulse * 2) col = HZ;
        }
        px(x, y, col);
      }
    }

    return canvas;
  };
})();
return gridspace_8bit;
},
function(){
const cybercircuit_8bit = (() => {
  // サイバー回路パネル　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    bg: "#0c122a", gr: "#141e40",
    d: "#145874", t: "#22a8bd", hi: "#68f0f8", w: "#f0ffff",
    p0: "#1a788e", p1: "#58e8f0"
  };

  function expand(pts) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      let [x, y] = pts[i];
      const [tx, ty] = pts[i + 1];
      const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
      while (x !== tx || y !== ty) {
        out.push([x, y]);
        if (x !== tx) x += dx;
        else if (y !== ty) y += dy;
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  // 3 orthogonal traces inside x=2..21, y=2..21
  const paths = [
    expand([[2, 6], [8, 6], [8, 9], [14, 9], [14, 5], [18, 5]]),
    expand([[2, 12], [6, 12], [6, 15], [12, 15], [12, 12], [17, 12]]),
    expand([[6, 21], [6, 18], [15, 18], [15, 17], [18, 17]])
  ];
  const terms = [[18, 5], [17, 12], [18, 17]];
  const deco = [
    expand([[2, 3], [5, 3], [5, 2]]),
    expand([[21, 9], [19, 9], [19, 14], [21, 14]]),
    expand([[2, 17], [4, 17], [4, 20]])
  ];

  function px(x, y, ch) {
    if (x < 2 || y < 2 || x > 21 || y > 21) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // Navy panel x=2..21, y=2..21 (20x20 = 83.3%)
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(2, 2, 20, 20);
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        if ((x - 2) % 4 === 0 || (y - 2) % 4 === 0) px(x, y, "gr");
      }
    }

    // Decorative dim traces
    for (const dp of deco) {
      for (const [x, y] of dp) px(x, y, "d");
    }

    // 3 main teal traces
    for (const path of paths) {
      for (const [x, y] of path) px(x, y, "t");
    }

    // White signal pulses racing sequentially across the 3 traces (16 frames each)
    const active = Math.floor(t / 16) % 3;
    const localU = (t % 16) / 16;

    for (let p = 0; p < 3; p++) {
      const path = paths[p];
      const len = path.length;
      let lit = 0;
      if (p === active) {
        const head = Math.floor(localU * (len + 4));
        for (let k = 4; k >= 0; k--) {
          const i = head - k;
          if (i < 0 || i >= len) continue;
          px(path[i][0], path[i][1], k <= 1 ? "w" : "hi");
        }
        if (head >= len - 1) lit = 1;
      } else if (p === (active + 2) % 3 && localU < 0.35) {
        lit = 0.6;
      }

      // Circular/square hollow terminal pad
      const [tx, ty] = terms[p];
      const ring = lit > 0.7 ? "w" : lit > 0.1 ? "p1" : "p0";
      px(tx - 1, ty, ring); px(tx + 1, ty, ring);
      px(tx, ty - 1, ring); px(tx, ty + 1, ring);
      px(tx, ty, lit > 0.3 ? "w" : "bg");
    }

    return canvas;
  };
})();
return cybercircuit_8bit;
},
function(){
const starrypanel_8bit = (() => {
  // 星空パネル　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY = ["#0a0e22", "#0f1632", "#162046", "#1e2e5c", "#263c72"];
  const WHITE = "#ffffff";
  const ICE = "#b8e0ff";
  const GOLD = "#ffda5c";
  const GOLD_D = "#b88e36";
  const DIM = "#768ebc";

  const STARS = [
    { x: 5, y: 5, big: 1, g: 1, p: 0.0 },
    { x: 15, y: 4, big: 0, g: 0, p: 0.25 },
    { x: 9, y: 9, big: 1, g: 0, p: 0.55 },
    { x: 19, y: 10, big: 1, g: 0, p: 0.15 },
    { x: 5, y: 14, big: 0, g: 1, p: 0.72 },
    { x: 13, y: 15, big: 1, g: 1, p: 0.42 },
    { x: 18, y: 18, big: 0, g: 0, p: 0.85 },
    { x: 8, y: 19, big: 1, g: 0, p: 0.12 },
    { x: 3, y: 10, big: 0, g: 0, p: 0.3 },
    { x: 11, y: 4, big: 0, g: 1, p: 0.6 },
    { x: 19, y: 5, big: 0, g: 0, p: 0.8 },
    { x: 16, y: 12, big: 0, g: 0, p: 0.22 },
    { x: 4, y: 19, big: 0, g: 0, p: 0.35 },
    { x: 20, y: 15, big: 0, g: 1, p: 0.5 }
  ];

  function px(x, y, col) {
    if (x < 2 || y < 2 || x > 21 || y > 21) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    // Banded midnight-navy sky panel x=2..21, y=2..21 (20x20 = 83.3%)
    for (let y = 2; y <= 21; y++) {
      const f = ((y - 2) / 19) * (SKY.length - 1);
      const bi = Math.min(SKY.length - 2, Math.floor(f));
      const frac = f - bi;
      for (let x = 2; x <= 21; x++) {
        const next = frac > 0.7 || (frac > 0.35 && ((x + y) & 1) === 0);
        px(x, y, SKY[next ? bi + 1 : bi]);
      }
    }

    // Gently twinkling white & golden stars
    for (const st of STARS) {
      const tw = 0.5 + 0.5 * Math.cos((u + st.p) * Math.PI * 2);
      const bright = tw > 0.55;
      const peak = tw > 0.85;
      const core = st.g ? (peak ? WHITE : bright ? GOLD : GOLD_D) : (bright ? WHITE : ICE);
      const arm = st.g ? GOLD_D : DIM;
      if (st.big === 0) {
        px(st.x, st.y, bright ? core : DIM);
      } else {
        px(st.x, st.y, peak ? WHITE : core);
        if (bright) {
          px(st.x - 1, st.y, arm); px(st.x + 1, st.y, arm);
          px(st.x, st.y - 1, arm); px(st.x, st.y + 1, arm);
        }
      }
    }

    // Small white shooting star streaking top-right -> bottom-left (mid-flight on frame=0)
    const su = (u + 0.16) % 1;
    if (su < 0.42) {
      const p = su / 0.42;
      const hx = Math.round(20 - p * 16);
      const hy = Math.round(4 + p * 14);
      for (let k = 5; k >= 0; k--) {
        const tx = Math.round(hx + k * 0.9);
        const ty = Math.round(hy - k * 0.8);
        px(tx, ty, k <= 1 ? WHITE : k <= 3 ? ICE : DIM);
      }
    }

    return canvas;
  };
})();
return starrypanel_8bit;
},
function(){
const hexmesh_8bit = (() => {
  // 六角格子パネル　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const CELL0 = "#122244";
  const CELL1 = "#244d8a";
  const CELL2 = "#3f86cc";
  const WALL0 = "#2a74b0";
  const WALL1 = "#6ec0f2";
  const WALL2 = "#b4ecff";
  const PEAK = "#f2fcff";

  const R = 3.5;
  const wHex = Math.sqrt(3) * R;
  const hHex = 1.5 * R;

  // Precompute per-pixel hex wall flag & distance from center for super fast frame render
  const N_PX = 20 * 20;
  const isWall = new Uint8Array(N_PX);
  const cDist = new Float32Array(N_PX);
  for (let y = 2; y <= 21; y++) {
    for (let x = 2; x <= 21; x++) {
      const cx = x - 11.5, cy = y - 11.5;
      let bestD = Infinity, bcx = 0, bcy = 0;
      const r0 = Math.round(cy / hHex);
      for (let r = r0 - 1; r <= r0 + 1; r++) {
        const hy = r * hHex;
        const off = (r & 1) ? wHex * 0.5 : 0;
        const c0 = Math.round((cx - off) / wHex);
        for (let c = c0 - 1; c <= c0 + 1; c++) {
          const hx = c * wHex + off;
          const d = Math.hypot(cx - hx, cy - hy);
          if (d < bestD) { bestD = d; bcx = hx; bcy = hy; }
        }
      }
      const lx = Math.abs(cx - bcx), ly = Math.abs(cy - bcy);
      const edgeD = R * 0.866 - Math.max(lx, lx * 0.5 + ly * 0.866);
      const idx = (y - 2) * 20 + (x - 2);
      isWall[idx] = edgeD < 0.64 ? 1 : 0;
      cDist[idx] = Math.hypot(bcx, bcy);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const rippleR = (t / N) * 16;

    // Frameless dark-blue honeycomb panel x=2..21, y=2..21 (20x20 = 83.3%)
    for (let y = 2; y <= 21; y++) {
      const rowOff = (y - 2) * 20;
      for (let x = 2; x <= 21; x++) {
        const idx = rowOff + (x - 2);
        const cd = cDist[idx];
        let dr = Math.abs(cd - rippleR);
        dr = Math.min(dr, Math.abs(cd - (rippleR - 16)), Math.abs(cd - (rippleR + 16)));
        const glow = dr < 4.2 ? Math.cos((dr / 4.2) * Math.PI * 0.5) : 0;

        let col;
        if (isWall[idx]) {
          col = glow > 0.72 ? PEAK : glow > 0.42 ? WALL2 : glow > 0.16 ? WALL1 : WALL0;
        } else {
          col = glow > 0.55 ? CELL2 : glow > 0.22 ? CELL1 : CELL0;
        }
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    return canvas;
  };
})();
return hexmesh_8bit;
},
function(){
const datarain_8bit = (() => {
  // データ光流パネル　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const BG = "#080c18";
  const STR = "#0e1526";
  const WHITE = "#f2fff8";
  const G = ["#125036", "#209a5c", "#4ee284", "#aefec8"];
  const C = ["#124c78", "#2094cc", "#4cd4f4", "#b4f6ff"];

  // 6 vertical columns inside x=2..21 (2px wide droplets + 1px gap: x=3, 6, 9, 12, 15, 18)
  const COLS = [
    { x: 3, sp: 2, off: 2, cy: 0, tail: 5 },
    { x: 6, sp: 1, off: 7, cy: 1, tail: 6 },
    { x: 9, sp: 3, off: 4, cy: 0, tail: 4 },
    { x: 12, sp: 2, off: 10, cy: 1, tail: 5 },
    { x: 15, sp: 1, off: 3, cy: 0, tail: 6 },
    { x: 18, sp: 3, off: 8, cy: 1, tail: 4 }
  ];

  function block(bx, by, col) {
    if (by < 2 || by > 20) return;
    ctx.fillStyle = col;
    const h = by === 20 ? 1 : 2;
    ctx.fillRect(bx, by, 2, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // Frameless obsidian-navy square panel x=2..21, y=2..21 (20x20 = 83.3%)
    ctx.fillStyle = BG;
    ctx.fillRect(2, 2, 20, 20);
    ctx.fillStyle = STR;
    for (let x = 3; x <= 18; x += 6) ctx.fillRect(x, 2, 2, 20);

    // Seamless falling square light droplets (12 vertical slots of 2px -> wrap evenly mod 48!)
    const slots = 12;
    for (const c of COLS) {
      const ramp = c.cy ? C : G;
      const head = Math.floor((c.off + (t * c.sp) / 4) % slots);
      for (let k = c.tail; k >= 0; k--) {
        const s = (head - k + slots) % slots;
        const py = 2 + s * 2;
        if (py > 21) continue;
        let col;
        if (k === 0) col = WHITE;
        else col = ramp[Math.max(0, Math.min(3, Math.floor((1 - k / c.tail) * 4)))];
        block(c.x, py, col);
      }
    }

    return canvas;
  };
})();
return datarain_8bit;
},
function(){
const neonhorizon_8bit = (() => {
  // ネオン地平線パネル　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY0 = "#140e30";
  const SKY1 = "#381656";
  const SKY2 = "#942c76";
  const FL0 = "#1a0c36";
  const FL1 = "#0a0a1c";
  const G_CYAN = "#48e0f8";
  const G_HI = "#c2f8ff";
  const SUN = ["#ffe47c", "#ffae5c", "#ff7c68", "#e43e76"];

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const scroll = (t / N) * 2;

    // Frameless square synthwave panel x=2..21, y=2..21 (20x20 = 83.3%)
    const hzY = 12;
    const sunCx = 11.5, sunCy = 9.2, sunR = 5.2;
    const waveOff = Math.sin(ph) * 0.45;

    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        let col;
        if (y < hzY) {
          const v = (y - 2) / (hzY - 2);
          col = v < 0.45 ? SKY0 : v < 0.78 ? SKY1 : SKY2;
          if (((x * 19 + y * 29) % 47 === 0) && y < hzY - 5) col = "#ece0ff";

          // Striped peach-orange retro sun disc
          const d = Math.hypot(x - sunCx, y - sunCy);
          if (d <= sunR) {
            const sv = (y - (sunCy - sunR)) / (sunR * 2);
            const band = Math.sin((y + waveOff) * Math.PI) > 0.15;
            if (sv < 0.56 || band) {
              const si = Math.min(3, Math.floor(sv * 4));
              col = SUN[si];
            }
          }
        } else if (y === hzY) {
          col = G_HI;
        } else {
          // Perspective rushing cyan grid floor
          const dy = y - hzY; // 1..9
          const depth = 9 / dy;
          const vf = dy / 9;
          col = vf < 0.5 ? FL0 : FL1;

          const hP = ((depth * 1.05 - scroll) % 1 + 1) % 1;
          const hD = Math.min(hP, 1 - hP);
          const vW = (x - sunCx) * (depth * 0.18);
          const vP = ((vW % 1) + 1) % 1;
          const vD = Math.min(vP, 1 - vP);
          if (hD < 0.16 + vf * 0.08 || vD < 0.11) {
            col = dy <= 2 ? G_HI : G_CYAN;
          }
        }
        px(x, y, col);
      }
    }

    return canvas;
  };
})();
return neonhorizon_8bit;
},
function(){
const radargrid_8bit = (() => {
  // レーダー網パネル　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const RIM = "#081e13";
  const BG0 = "#0a2617";
  const BG1 = "#103a24";
  const LN = "#1d6e3a";
  const TR1 = "#1a6638";
  const TR2 = "#38c66c";
  const BEAM = "#7aff9c";
  const HEAD = "#e6ffec";
  const WHITE = "#ffffff";

  const BLIPS = [
    { x: 15, y: 7, ang: Math.atan2(7 - 11, 15 - 11) },
    { x: 7, y: 14, ang: Math.atan2(14 - 11, 7 - 11) }
  ];

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sweep = -Math.PI * 0.4 + (t / N) * Math.PI * 2;
    const cx = 11, cy = 11, R = 9.2; // diameter 19px (2..20) = 82.6%

    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;

        let col = d > R - 0.9 ? RIM : d < R * 0.6 ? BG1 : BG0;
        if (d <= R - 0.9) {
          const a = Math.atan2(dy, dx);
          let delta = sweep - a;
          while (delta < 0) delta += Math.PI * 2;
          while (delta >= Math.PI * 2) delta -= Math.PI * 2;

          // Trailing phosphor green wedge
          if (delta < 1.25) {
            col = delta < 0.35 ? TR2 : TR1;
          }

          // Concentric rings & crosshairs
          if (Math.abs(d - 4.8) < 0.55 || dx === 0 || dy === 0) {
            col = delta < 0.7 ? BEAM : LN;
          }

          // Bright leading scan beam
          if (delta < 0.14) col = delta < 0.06 ? HEAD : BEAM;

          // Center dot
          if (d < 0.8) col = HEAD;
        }
        px(x, y, col);
      }
    }

    // Two target blips flaring white-green after scan beam passes
    for (const bp of BLIPS) {
      let delta = sweep - bp.ang;
      while (delta < 0) delta += Math.PI * 2;
      while (delta >= Math.PI * 2) delta -= Math.PI * 2;
      const life = Math.max(0, 1 - delta / (Math.PI * 1.45));
      if (life <= 0.12) continue;
      px(bp.x, bp.y, life > 0.55 ? WHITE : BEAM);
      if (life > 0.65) {
        px(bp.x + 1, bp.y, TR2);
        px(bp.x, bp.y + 1, TR2);
      }
    }

    return canvas;
  };
})();
return radargrid_8bit;
},
function(){
const pixelclouds_8bit = (() => {
  // 青空雲パネル　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY = ["#3e98e8", "#5eb4f6", "#86d0ff", "#b2e6ff"];
  const CL_HI = "#ffffff";
  const CL_MID = "#e6f2ff";
  const CL_SH = "#b4cee8";

  const WRAP = 28; // wraps seamlessly outside panel x=2..21

  function cloud(bx, by, kind) {
    const rects = kind === 0
      ? [[0, 1, 5, 2], [1, 0, 3, 2]]                        // small far
      : kind === 1
      ? [[0, 1, 7, 2], [1, 0, 4, 2], [3, 1, 3, 2]]          // mid
      : [[0, 2, 9, 2], [1, 1, 6, 2], [3, 0, 3, 2]];         // large near

    for (const [rx, ry, rw, rh] of rects) {
      for (let dy = 0; dy < rh; dy++) {
        const y = by + ry + dy;
        if (y < 2 || y > 21) continue;
        for (let dx = 0; dx < rw; dx++) {
          const x = bx + rx + dx;
          if (x < 2 || x > 21) continue;
          const col = dy === 0 ? CL_HI : dy === rh - 1 ? CL_SH : CL_MID;
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // Banded clear sky-blue panel x=2..21, y=2..21 (20x20 = 83.3%)
    for (let y = 2; y <= 21; y++) {
      const f = ((y - 2) / 19) * (SKY.length - 1);
      const bi = Math.min(SKY.length - 2, Math.floor(f));
      const frac = f - bi;
      for (let x = 2; x <= 21; x++) {
        const next = frac > 0.72 || (frac > 0.34 && ((x + y) & 1) === 0);
        ctx.fillStyle = SKY[next ? bi + 1 : bi];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Parallax exact integer wrap speeds (1x, 2x, 3x mod N=48)
    const s1 = (t / N) * WRAP;
    const s2 = ((t * 2) / N) * WRAP;
    const s3 = ((t * 3) / N) * WRAP;

    function drawWrap(off, y, kind) {
      const raw = off % WRAP;
      for (const sh of [-WRAP, 0, WRAP]) {
        const x = Math.round(raw + sh);
        if (x + 10 >= 2 && x <= 21) cloud(x, y, kind);
      }
    }

    drawWrap(6 + s1, 4, 0);
    drawWrap(15 + s2, 10, 1);
    drawWrap(3 + s3, 16, 2);

    return canvas;
  };
})();
return pixelclouds_8bit;
},
function(){
const prismwave_8bit = (() => {
  // 光波グラデパネル　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const TOP_BG = "#221852";
  const WHITE = "#ffffff";
  // 4 layered undulating prism wave bands: purple -> blue -> aqua -> pastel pink
  const LAYERS = [
    { base: "#5638b2", hi: "#9880f4", lo: "#3c2488", y0: 6, amp: 1.6, freq: 0.36, sp: 1, ph0: 0.4 },
    { base: "#2a80e0", hi: "#7ad0ff", lo: "#1a5cb0", y0: 10, amp: 1.8, freq: 0.32, sp: 2, ph0: 1.6 },
    { base: "#2ecae2", hi: "#b0f8ff", lo: "#1a9ab8", y0: 14, amp: 1.7, freq: 0.38, sp: 1, ph0: 2.9 },
    { base: "#f28abc", hi: "#ffdcee", lo: "#c86296", y0: 18, amp: 1.5, freq: 0.34, sp: 2, ph0: 4.1 }
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // Precompute crest y per column x=2..21
    const ys = LAYERS.map(l => {
      const arr = new Uint8Array(S);
      for (let x = 2; x <= 21; x++) {
        arr[x] = Math.round(l.y0 + Math.sin(x * l.freq - ph * l.sp + l.ph0) * l.amp + Math.cos(x * 0.22 + ph) * 0.5);
      }
      return arr;
    });

    // Frameless prism gradient panel x=2..21, y=2..21 (20x20 = 83.3%)
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        let col = TOP_BG;
        const streak = 0.5 + 0.5 * Math.cos(x * 0.42 - ph * 2 + y * 0.14);
        for (let i = 0; i < LAYERS.length; i++) {
          const ly = ys[i][x];
          if (y >= ly) {
            const dist = y - ly;
            const lay = LAYERS[i];
            if (dist === 0) col = streak > 0.72 ? WHITE : lay.hi;
            else if (dist <= 2) col = lay.base;
            else col = lay.lo;
          }
        }
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    return canvas;
  };
})();
return prismwave_8bit;
}
]);
