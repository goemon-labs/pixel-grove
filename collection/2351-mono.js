window.pixelBatch("2351-mono",[
function(){
const abtesting_mono = (() => {
  // AB比較テスト　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const buf = new Uint8Array(S * S);

  function setPx(x, y, v) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    buf[y * S + x] = v;
  }

  function drawCard(cx, cy, ang, theme) {
    const hw = 25.5, hh = 34.5, r = 6.2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bound = 48;
    const x0 = Math.max(4, Math.floor(cx - bound));
    const x1 = Math.min(S - 5, Math.ceil(cx + bound));
    const y0 = Math.max(4, Math.floor(cy - bound));
    const y1 = Math.min(S - 5, Math.ceil(cy + bound));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const qx = Math.max(0, Math.abs(lx) - (hw - r));
        const qy = Math.max(0, Math.abs(ly) - (hh - r));
        const d = Math.hypot(qx, qy) - r;
        if (d > 2.8) continue;

        if (d > -0.2) {
          buf[y * S + x] = 2; // crisp 3px engraved outline
          continue;
        }

        const bx = x & 3, by = y & 3;
        const bv = bayer[by][bx];
        let v = 1; // crisp white card face

        if (ly > hh - 6.8) {
          // Engraved bottom shadow lip
          v = (ly > hh - 4.0) ? 2 : (bv < 10 ? 2 : 1);
        } else if (ly < -hh + 14.5) {
          // Distinct header pattern: left (cool diagonal dot), right (bold woodcut stripe)
          if (ly < -hh + 3.2) {
            v = 1; // crisp top bevel highlight
          } else if (ly > -hh + 12.6) {
            v = 2; // header divider ink rule
          } else if (theme === 0) {
            // Left card: airy cool diagonal halftone
            const diag = ((Math.floor(lx) + Math.floor(ly)) & 3) === 0;
            v = (diag || bv < 6) ? 2 : 1;
          } else {
            // Right winning card: bold dark woodcut horizontal engraving
            const stripe = (Math.floor(ly + 100) % 4) === 0;
            v = stripe ? 1 : (bv < 13 ? 2 : 1);
          }
        } else {
          // Subtle recessed side bevel lines
          if (lx < -hw + 2.8 && bv < 3) v = 2;
          if (lx > hw - 3.2) v = bv < 5 ? 2 : 1;
          if (ly > hh - 9.0 && bv < 4) v = 2;

          // Media block graphic (no text)
          if (ly >= -12.5 && ly <= 1.2 && Math.abs(lx) <= 16.5) {
            const onEdge = Math.abs(lx) > 14.6 || ly < -10.6 || ly > -0.6;
            if (onEdge) {
              v = 2;
            } else if (theme === 0) {
              // Cool cross-dot block
              v = (bv < 7 && ((x + y) & 1) === 0) ? 2 : 1;
              if (ly < -7.5) v = 1;
            } else {
              // Warm ruled winning block with crisp diagonal sheen
              const sheen = (lx + ly * 1.1) > -6 && (lx + ly * 1.1) < 1;
              v = sheen ? 1 : (bv < 10 ? 2 : 1);
            }
          } else if (ly >= 7.2 && ly <= 11.8 && lx >= -16.5 && lx <= 15.5) {
            // Top placeholder bar
            const edge = lx < -15.0 || lx > 14.0 || ly < 8.4 || ly > 10.6;
            v = edge ? 2 : (theme === 0 ? (bv < 6 ? 2 : 1) : (bv < 9 ? 2 : 1));
          } else if (ly >= 16.2 && ly <= 20.6 && lx >= -16.5 && lx <= 5.5) {
            // Short placeholder bar
            const edge = lx < -15.0 || lx > 4.0 || ly < 17.4 || ly > 19.4;
            v = edge ? 2 : (bv < 7 ? 2 : 1);
          }
        }
        buf[y * S + x] = v;
      }
    }
  }

  function drawStar(cx, cy, outerR, gleam) {
    const innerR = outerR * 0.45;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const rad = (i & 1) === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    const ptsOut = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const rad = ((i & 1) === 0 ? outerR : innerR) + 2.8;
      ptsOut.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    function inside(px, py, poly) {
      let ok = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1];
        const xj = poly[j][0], yj = poly[j][1];
        if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ok = !ok;
      }
      return ok;
    }

    const x0 = Math.max(4, Math.floor(cx - outerR - 5));
    const x1 = Math.min(S - 5, Math.ceil(cx + outerR + 5));
    const y0 = Math.max(4, Math.floor(cy - outerR - 5));
    const y1 = Math.min(S - 5, Math.ceil(cy + outerR + 5));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (!inside(dx, dy, ptsOut)) continue;
        if (!inside(dx, dy, pts)) {
          buf[y * S + x] = 2;
          continue;
        }
        // Faceted engraved golden star
        const bv = bayer[y & 3][x & 3];
        let v = 1;
        const d = Math.hypot(dx, dy);
        if (dx > 1 && dy > 2.5) {
          v = bv < 10 ? 2 : 1; // lower-right engraved shadow facet
        } else if (dx > 0.5 && dy < 0.5) {
          v = bv < 4 ? 2 : 1;
        } else if (dy > 4.2) {
          v = bv < 7 ? 2 : 1;
        }
        if (gleam > 0.45 && d < outerR * 0.52) v = 1;
        buf[y * S + x] = v;
      }
    }

    // Crisp 4-pt sparkle with ink halo when star gleams
    if (gleam > 0.4) {
      const rx = Math.round(cx + outerR * 0.92);
      const ry = Math.round(cy - outerR * 0.72);
      const sr = gleam > 0.75 ? 6 : 4;
      for (let i = -sr - 1; i <= sr + 1; i++) {
        setPx(rx + i, ry - 1, 2); setPx(rx + i, ry + 1, 2);
        setPx(rx - 1, ry + i, 2); setPx(rx + 1, ry + i, 2);
        setPx(rx + i, ry, 2); setPx(rx, ry + i, 2);
      }
      for (let i = -sr; i <= sr; i++) {
        setPx(rx + i, ry, 1);
        setPx(rx, ry + i, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.fill(0);

    // Seesaw beam & engraved triangular fulcrum
    const beamAng = -0.105 * Math.cos(ph);
    for (let x = 31; x <= 124; x++) {
      const dx = x - 77.5;
      const by = Math.round(121 + Math.sin(beamAng) * dx);
      for (let dy = -5; dy <= 5; dy++) {
        let v = 1;
        if (dy <= -3 || dy >= 3 || x <= 33 || x >= 122) v = 2;
        else if (dy === -2) v = 1;
        else if (dy === -1 || dy === 0) v = bayer[(by + dy) & 3][x & 3] < 6 ? 2 : 1;
        else v = bayer[(by + dy) & 3][x & 3] < 11 ? 2 : 1;
        setPx(x, by + dy, v);
      }
    }

    // Fulcrum triangle (base at y=137 -> total height fits cleanly inside margin)
    for (let dy = 0; dy <= 17; dy++) {
      const hw = Math.round(dy * 0.85) + 2;
      const py = 120 + dy;
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 1;
        if (Math.abs(dx) >= hw - 2 || dy >= 15) v = 2;
        else if (dx <= -2) v = bayer[py & 3][(77 + dx) & 3] < 3 ? 2 : 1;
        else if (dx >= 3) v = bayer[py & 3][(77 + dx) & 3] < 11 ? 2 : 1;
        else v = bayer[py & 3][(77 + dx) & 3] < 6 ? 2 : 1;
        setPx(77 + dx, py, v);
      }
    }

    // Two seesaw cards rocking gently
    const leftLift = 8.2 * Math.cos(ph);
    const rightLift = -8.2 * Math.cos(ph);
    drawCard(45, 84 + leftLift, beamAng * 0.85, 0);
    drawCard(109, 84 + rightLift, beamAng * 0.85, 1);

    // Winning golden star bouncing brightly above right card
    const winWave = 0.5 + 0.5 * Math.cos(ph);
    const bounce = Math.abs(Math.sin(ph * 2)) * 4.8 * winWave;
    const starR = 14.0 + winWave * 3.0;
    const starY = 34 + rightLift * 0.7 - bounce;
    drawStar(109, starY, starR, winWave);

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return abtesting_mono;
},
function(){
const kanbanboard_mono = (() => {
  // カンバンボード　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  // Precompute static board and 3 recessed lanes: 0 empty, 1 white, 2 black
  const base = new Uint8Array(S * S);
  const bx0 = 14, by0 = 28, bx1 = 141, by1 = 127, brad = 13;
  const laneXs = [23, 62, 101];
  const laneW = 32;
  const ly0 = 40, ly1 = 113;

  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const d = roundRectD(x, y, bx0, by0, bx1, by1, brad);
      if (d > 0) continue;
      const bv = bayer[y & 3][x & 3];
      let v = bv < 12 ? 2 : 1; // dark engraved navy housing
      if (d > -3.0) {
        v = 2; // crisp outer ink frame
      } else if (d > -5.0 && (y < by0 + 18 || x < bx0 + 18)) {
        v = 1; // Mac-style crisp white inner top-left bevel
      } else if (y > by1 - 8) {
        v = 2; // deep bottom lip
      } else if (y > by1 - 10 && x >= bx0 + 10 && x <= bx1 - 10) {
        v = 1; // thin light bottom inner accent ridge
      }
      base[y * S + x] = v;
    }
  }

  for (let i = 0; i < 3; i++) {
    const lx0 = laneXs[i], lx1 = lx0 + laneW - 1;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const d = roundRectD(x, y, lx0, ly0, lx1, ly1, 5);
        if (d > 0) continue;
        const bv = bayer[y & 3][x & 3];
        let v = bv < 14 ? 2 : 1; // deep recessed lane well
        if (y <= ly0 + 2 || x <= lx0 + 1) v = 2;
        if (y >= ly1 - 1 && x >= lx0 + 4 && x <= lx1 - 4) v = 1; // bottom shelf glint
        // Distinct lane header accent stripes
        if (y >= ly0 + 5 && y <= ly0 + 11 && x >= lx0 + 5 && x <= lx1 - 5) {
          if (i === 0) {
            v = 1; // solid white bar
          } else if (i === 1) {
            v = ((x + y) & 2) ? 1 : 2; // hatched bar
          } else {
            v = (x % 3 !== 0) ? 1 : 2; // crisp bright notched bar
          }
        }
        base[y * S + x] = v;
      }
    }
  }

  const buf = new Uint8Array(S * S);

  function drawCard(x0, y0, lifted, glow) {
    const w = 26, h = 22, r = 4.5;
    const x1 = x0 + w - 1, y1 = y0 + h - 1;

    if (lifted > 0) {
      const sy = Math.round(lifted * 7 + 4);
      const sx = Math.round(lifted * 4 + 3);
      for (let y = y0 + sy; y <= y1 + sy; y++) {
        for (let x = x0 + sx; x <= x1 + sx; x++) {
          if (x < 18 || x > 137 || y < 34 || y > 119) continue;
          if (roundRectD(x, y, x0 + sx, y0 + sy, x1 + sx, y1 + sy, r) <= 0) {
            buf[y * S + x] = 2;
          }
        }
      }
    }

    for (let y = y0 - 3; y <= y1 + 3; y++) {
      for (let x = x0 - 3; x <= x1 + 3; x++) {
        const d = roundRectD(x, y, x0, y0, x1, y1, r);
        if (d > 2.5) continue;
        if (d > -0.3) {
          buf[y * S + x] = 2; // bold black card border
          continue;
        }
        const bv = bayer[y & 3][x & 3];
        let v = 1; // pure bright white card body
        if (y >= y1 - 3) {
          v = bv < 10 ? 2 : 1; // subtle shaded card lip
        } else if (!glow && y >= y0 + 2 && x >= x1 - 3) {
          v = bv < 6 ? 2 : 1;
        } else if (y >= y0 + 7 && y <= y0 + 9 && x >= x0 + 5 && x <= x1 - 6) {
          v = 2; // clean placeholder line 1
        } else if (y >= y0 + 13 && y <= y0 + 14 && x >= x0 + 5 && x <= x0 + 14) {
          v = bv < 11 ? 2 : 1; // clean placeholder line 2
        } else if (glow && y <= y0 + 4) {
          v = 1;
        }
        buf[y * S + x] = v;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.14) % 1;
    buf.set(base);

    // Static cards: middle lower, right upper
    drawCard(65, 83, 0, false);
    drawCard(104, 58, 0, false);

    // Moving card: left lane -> floating arc -> middle lane -> back
    let mv = 0, lift = 0;
    if (u < 0.08) {
      mv = 0; lift = 0;
    } else if (u < 0.36) {
      const p = (u - 0.08) / 0.28;
      mv = ease(p);
      lift = Math.sin(p * Math.PI);
    } else if (u < 0.56) {
      mv = 1; lift = 0;
    } else if (u < 0.84) {
      const p = (u - 0.56) / 0.28;
      mv = 1 - ease(p);
      lift = Math.sin(p * Math.PI);
    }

    const cx = Math.round(26 + mv * 39);
    const cy = Math.round(58 - mv * 2 - lift * 10);
    drawCard(cx, cy, lift, lift > 0.25);

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kanbanboard_mono;
},
function(){
const timelineview_mono = (() => {
  // タイムライン表示　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  function drawBand(x0, y0, maxW, h, prog, mode, glow) {
    const w = Math.round(maxW * prog);
    if (w < 10) return;
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    const r = 7;

    for (let y = y0 - 3; y <= y1 + 3; y++) {
      for (let x = x0 - 3; x <= x1 + 3; x++) {
        const d = roundRectD(x, y, x0, y0, x1, y1, r);
        if (d > 2.6) continue;
        if (d > -0.3) {
          buf[y * S + x] = 2;
          continue;
        }
        const bv = bayer[y & 3][x & 3];
        let v = 1;
        if (y >= y1 - 3) {
          v = 2; // solid lower shadow lip
        } else if (y <= y0 + 2 || (prog > 0.08 && prog < 0.99 && x >= x1 - 5)) {
          v = 1; // crisp white top bevel & leading growth flash
        } else if (glow > 0.65) {
          v = bv < 2 ? 2 : 1; // gleaming white flash
        } else if (mode === 0) {
          // Coral orange: horizontal woodcut rule
          v = ((y & 3) === 0) ? 1 : (bv < 11 ? 2 : 1);
        } else if (mode === 1) {
          // Emerald green: clean airy diagonal weave
          v = (((x + y) & 3) === 0 || bv < 4) ? 2 : 1;
        } else {
          // Golden amber: fine open dot stipple
          v = bv < 6 ? 2 : 1;
        }
        if (glow > 0.3 && y <= y0 + 6) v = 1;
        buf[y * S + x] = v;
      }
    }
  }

  function drawNode(cx, cy, lit) {
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 12.2) continue;
        const x = cx + dx, y = cy + dy;
        let v = 1;
        if (d > 9.4) v = 2;
        else if (d <= 4.5) v = lit > 0.25 ? 1 : 1;
        else if (dx < 0 && dy < 0) v = 1;
        else if (dx > 2.5 || dy > 2.5) v = bayer[y & 3][x & 3] < 11 ? 2 : 1;
        else v = lit > 0.45 ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1);
        buf[y * S + x] = v;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.68) % 1;
    buf.fill(0);

    let p0, p1, p2, g0 = 0, g1 = 0, g2 = 0;
    if (u < 0.24) {
      p0 = ease(u / 0.18); p1 = 0; p2 = 0;
      g0 = p0 > 0.5 ? 0.8 : 0.4;
    } else if (u < 0.46) {
      p0 = 1; p1 = ease((u - 0.24) / 0.18); p2 = 0;
      g1 = p1 > 0.5 ? 0.8 : 0.4;
    } else if (u < 0.66) {
      p0 = 1; p1 = 1; p2 = ease((u - 0.46) / 0.18);
      g2 = p2 > 0.5 ? 0.8 : 0.4;
    } else if (u < 0.84) {
      p0 = 1; p1 = 1; p2 = 1;
      const all = Math.sin(((u - 0.66) / 0.18) * Math.PI);
      g0 = g1 = g2 = all;
    } else {
      const k = 1 - ease((u - 0.84) / 0.16);
      p0 = k; p1 = k; p2 = k;
    }

    // Vertical stems connecting nodes to staggered horizontal bands
    const stems = [
      { x: 37, y0: 48, y1: 72, p: p0, g: g0 },
      { x: 78, y0: 82, y1: 105, p: p1, g: g1 },
      { x: 119, y0: 48, y1: 72, p: p2, g: g2 }
    ];
    for (const s of stems) {
      if (s.p <= 0.02) continue;
      for (let y = s.y0; y <= s.y1; y++) {
        for (let dx = -5; dx <= 5; dx++) {
          let v = 1;
          if (Math.abs(dx) >= 3) v = 2;
          else if (dx === -2 || s.g > 0.45) v = 1;
          else v = bayer[y & 3][(s.x + dx) & 3] < 8 ? 2 : 1;
          buf[y * S + (s.x + dx)] = v;
        }
      }
    }

    // Three staggered bands alternating top/bottom/top
    drawBand(22, 27, 53, 24, p0, 0, g0);
    drawBand(51, 104, 57, 24, p1, 1, g1);
    drawBand(87, 27, 48, 24, p2, 2, g2);

    // Horizontal time axis (x=14..141 -> 128px = 82.1% occ)
    for (let y = 69; y <= 86; y++) {
      for (let x = 12; x <= 143; x++) {
        const d = roundRectD(x, y, 14, 72, 141, 83, 5);
        if (d > 2.6) continue;
        if (d > -0.3) {
          buf[y * S + x] = 2;
          continue;
        }
        let v = 1;
        if (y <= 73) v = 1;
        else if (y >= 81) v = 2;
        else v = bayer[y & 3][x & 3] < 8 ? 2 : 1;
        buf[y * S + x] = v;
      }
    }

    // Three circular nodes
    drawNode(37, 77, g0);
    drawNode(78, 77, g1);
    drawNode(119, 77, g2);

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timelineview_mono;
},
function(){
const ganttbars_mono = (() => {
  // スケジュール帯　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  // Static thin vertical guide divider lines (y=19..135 -> 117px = 75% occ)
  const base = new Uint8Array(S * S);
  const guideXs = [30, 62, 94, 126];
  for (const gx of guideXs) {
    for (let y = 19; y <= 135; y++) {
      // Crisp 1-bit ruler guide: black ink hairline flanked by delicate light highlight
      base[y * S + (gx - 3)] = 2;
      base[y * S + (gx - 2)] = 1;
      base[y * S + (gx - 1)] = 1;
      base[y * S + gx] = ((y % 4) < 3) ? 2 : 1;
      base[y * S + (gx + 1)] = 2;
    }
    for (let dx = -2; dx <= 1; dx++) {
      base[19 * S + (gx + dx)] = 2;
      base[135 * S + (gx + dx)] = 2;
    }
  }

  function drawBar(x0, y0, w, h, mode, flash, growing) {
    if (w < 14) return;
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    const r = 6;
    for (let y = y0 - 3; y <= y1 + 3; y++) {
      for (let x = x0 - 3; x <= x1 + 3; x++) {
        const d = roundRectD(x, y, x0, y0, x1, y1, r);
        if (d > 2.7) continue;
        if (d > -0.3) {
          buf[y * S + x] = 2;
          continue;
        }
        const bv = bayer[y & 3][x & 3];
        let v = 1;
        if (y >= y1 - 3) {
          v = 2; // dark underside bevel
        } else if (y <= y0 + 2 || (growing && x >= x1 - 5)) {
          v = 1; // crisp white top shine & growing flash tip
        } else if (flash > 0.6) {
          v = bv < 2 ? 2 : 1;
        } else if (mode === 0) {
          // Top blue bar: bold diagonal engraving
          v = (((x + y) & 3) === 0 || bv < 8) ? 2 : 1;
        } else if (mode === 1) {
          // Middle green bar: airy horizontal pinstripe engraving
          v = ((y % 3 === 0) || bv < 3) ? 2 : 1;
        } else {
          // Bottom orange bar: medium woodcut cross-dot
          v = bv < 10 ? 2 : 1;
          if (y % 4 === 0 && (x & 1) === 0) v = 1;
        }
        if (flash > 0.3 && y <= y0 + 6) v = 1;
        buf[y * S + x] = v;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.68) % 1;
    buf.set(base);

    let p0, p1, p2, flash = 0;
    if (u < 0.22) {
      p0 = ease(u / 0.19); p1 = 0; p2 = 0;
    } else if (u < 0.44) {
      p0 = 1; p1 = ease((u - 0.22) / 0.19); p2 = 0;
    } else if (u < 0.66) {
      p0 = 1; p1 = 1; p2 = ease((u - 0.44) / 0.19);
    } else if (u < 0.85) {
      p0 = 1; p1 = 1; p2 = 1;
      flash = Math.sin(((u - 0.66) / 0.19) * Math.PI);
    } else {
      const k = 1 - ease((u - 0.85) / 0.15);
      p0 = k; p1 = k; p2 = k;
    }

    // Horizontal bars spanning x=18..137 (120px = 76.9% occ)
    if (p0 > 0.08) drawBar(18, 28, Math.max(14, Math.round(73 * p0)), 23, 0, flash, p0 > 0.08 && p0 < 0.99);
    if (p1 > 0.08) drawBar(41, 65, Math.max(14, Math.round(78 * p1)), 23, 1, flash, p1 > 0.08 && p1 < 0.99);
    if (p2 > 0.08) drawBar(62, 102, Math.max(14, Math.round(75 * p2)), 23, 2, flash, p2 > 0.08 && p2 < 0.99);

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ganttbars_mono;
},
function(){
const heatmapgrid_mono = (() => {
  // ヒートマップ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Precompute pixel cell masks for 3x3 rounded squares (3*36 + 2*8 = 124px -> 16..139, 79.5% occ)
  const tile = 36, gap = 8, start = 16;
  const cells = [];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x0 = start + c * (tile + gap);
      const y0 = start + r * (tile + gap);
      const x1 = x0 + tile - 1;
      const y1 = y0 + tile - 1;
      const pxList = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = roundRectD(x, y, x0, y0, x1, y1, 7.5);
          if (d > 0) continue;
          const idx = y * S + x;
          let kind = 0; // interior Bayer fill
          if (d > -2.6) kind = 1; // crisp ink outline
          else if (y >= y1 - 4 || x >= x1 - 3) kind = 2; // shaded lip
          else if (y <= y0 + 4 || (x <= x0 + 4 && y <= y1 - 6)) kind = 3; // top-left white bevel
          else if (y >= y0 + 5 && y <= y0 + 8 && x >= x0 + 6 && x <= x0 + 16) kind = 4; // specular glint bar
          pxList.push(idx, kind, bayer[y & 3][x & 3]);
        }
      }
      cells.push({ r, c, pxList });
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    for (let ci = 0; ci < cells.length; ci++) {
      const cell = cells[ci];
      const wave = (((cell.r + cell.c) / 4) * 0.72 + (t / N)) % 1;
      // Smooth cyclic intensity wave from airy pale (0.6/16) -> deep engraved (13.6/16)
      const heat = 0.5 - 0.5 * Math.cos(wave * Math.PI * 2);
      const density = 0.7 + heat * 13.0;
      const pxList = cell.pxList;

      for (let i = 0; i < pxList.length; i += 3) {
        const idx = pxList[i];
        const kind = pxList[i + 1];
        const bv = pxList[i + 2];
        if (kind === 1) {
          data[idx] = BLACK;
        } else if (kind === 2) {
          data[idx] = (heat > 0.25 || bv < 12) ? BLACK : WHITE;
        } else if (kind === 3) {
          data[idx] = WHITE;
        } else if (kind === 4) {
          data[idx] = WHITE;
        } else {
          data[idx] = bv < density ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heatmapgrid_mono;
},
function(){
const areachart_mono = (() => {
  // 推移エリアグラフ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bx0 = 16, by0 = 23, bx1 = 139, by1 = 131; // 124px = 79.5% occ
  const baseLineY = 114;
  const buf = new Uint8Array(S * S);

  // Precompute static card mask & background guides
  const base = new Uint8Array(S * S);
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const d = roundRectD(x, y, bx0, by0, bx1, by1, 11);
      if (d > 0) continue;
      let v = 1; // clean snowy paper card
      if (d > -2.8) v = 2; // crisp card ink border
      else if (y >= by1 - 5) v = bayer[y & 3][x & 3] < 7 ? 2 : 1; // soft lower bevel
      else if ((y === 50 || y === 71 || y === 92) && x >= 31 && x <= 129 && (x % 4 < 2)) v = 2; // dotted guides
      base[y * S + x] = v;
    }
  }

  const ys = new Float32Array(S);

  function plot(x, y, v) {
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) buf[y * S + x] = v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.set(base);

    const p1x = 55, p1y = 50 - Math.sin(ph) * 10.5;
    const p2x = 101, p2y = 57 + Math.sin(ph) * 10.5;
    const g1 = Math.max(0, Math.cos(ph));
    const g2 = Math.max(0, -Math.cos(ph));

    for (let x = 28; x <= 129; x++) {
      const m1 = Math.exp(-Math.pow((x - p1x) / 21.0, 2)) * (baseLineY - p1y);
      const m2 = Math.exp(-Math.pow((x - p2x) / 22.0, 2)) * (baseLineY - p2y);
      ys[x] = baseLineY - Math.max(m1, m2, m1 * 0.65 + m2 * 0.65);
    }

    // Translucent-look engraved area fill under undulating ridge
    for (let x = 28; x <= 129; x++) {
      const cy = ys[x];
      const yStart = Math.max(30, Math.floor(cy));
      for (let y = yStart; y <= baseLineY; y++) {
        const dist = y - cy;
        if (dist < 0) continue;
        const bv = bayer[y & 3][x & 3];
        if (dist < 3.6) {
          buf[y * S + x] = 2; // bold inked ridge polyline
        } else if (dist < 5.6) {
          buf[y * S + x] = 1; // crisp white inner crest separation
        } else {
          const depthT = Math.max(0, Math.min(1, (baseLineY - y) / 62));
          const density = 2.0 + depthT * 7.2;
          buf[y * S + x] = bv < density ? 2 : 1;
        }
      }
    }

    // Crisp L-axis in front of fill
    for (let y = 34; y <= baseLineY + 4; y++) {
      for (let x = 25; x <= 30; x++) {
        buf[y * S + x] = (x === 26) ? 1 : 2;
      }
    }
    for (let y = baseLineY; y <= baseLineY + 5; y++) {
      for (let x = 25; x <= 129; x++) {
        buf[y * S + x] = (y === baseLineY + 1) ? 1 : 2;
      }
    }

    // Glowing peak nodes alternating pure white flash
    const peaks = [
      { x: p1x, y: ys[p1x], g: g1 },
      { x: p2x, y: ys[p2x], g: g2 }
    ];
    for (const pk of peaks) {
      const rx = Math.round(pk.x), ry = Math.round(pk.y);
      const rad = pk.g > 0.4 ? 9.0 : 7.0;
      for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad + 2.4) continue;
          const px = rx + dx, py = ry + dy;
          if (d > rad) buf[py * S + px] = 2;
          else if (pk.g > 0.35 || d <= 3.6) buf[py * S + px] = 1;
          else if (dx > 1 && dy > 1) buf[py * S + px] = bayer[py & 3][px & 3] < 8 ? 2 : 1;
          else buf[py * S + px] = 1;
        }
      }
      if (pk.g > 0.45) {
        const sr = 6;
        for (let i = 1; i <= sr; i++) {
          plot(rx, ry - Math.round(rad) - 2 - i, 2);
          plot(rx - Math.round(rad) - 2 - i, ry, 2);
          plot(rx + Math.round(rad) + 2 + i, ry, 2);
        }
        plot(rx, ry - Math.round(rad) - 5, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return areachart_mono;
},
function(){
const scatterchart_mono = (() => {
  // 散布図グラフ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 6 dots: 3 "blue" (darker engraved sphere), 3 "orange" (bright open white sphere with crescent shade)
  const DOTS = [
    { x: 51, y: 103, c: 0, p: 0 },
    { x: 71, y: 71, c: 0, p: 2 },
    { x: 105, y: 34, c: 0, p: 4 },
    { x: 76, y: 98, c: 1, p: 1 },
    { x: 99, y: 66, c: 1, p: 3 },
    { x: 124, y: 48, c: 1, p: 5 }
  ];

  // Precompute static dotted guide & chunky beveled L-axis (x=19..136, y=18..135 -> ~75% occ)
  const base = new Uint8Array(S * S);
  for (const gy of [50, 78, 106]) {
    for (let x = 36; x <= 130; x += 6) {
      base[gy * S + x] = 2;
      base[gy * S + x + 1] = 2;
      base[(gy + 1) * S + x] = 2;
      base[(gy + 1) * S + x + 1] = 2;
    }
  }
  for (const gx of [57, 85, 113]) {
    for (let y = 27; y <= 114; y += 6) {
      base[y * S + gx] = 2;
      base[y * S + gx + 1] = 2;
      base[(y + 1) * S + gx] = 2;
      base[(y + 1) * S + gx + 1] = 2;
    }
  }

  // Vertical bar of L-axis
  for (let y = 20; y <= 134; y++) {
    for (let x = 19; x <= 33; x++) {
      let v = bayer[y & 3][x & 3] < 9 ? 2 : 1;
      if (x <= 21 || x >= 31 || y <= 22 || y >= 132) v = 2;
      else if (x <= 24) v = 1;
      base[y * S + x] = v;
    }
  }
  // Horizontal bar of L-axis
  for (let y = 120; y <= 134; y++) {
    for (let x = 19; x <= 134; x++) {
      let v = bayer[y & 3][x & 3] < 9 ? 2 : 1;
      if (y <= 122 || y >= 132 || x <= 21 || x >= 132) v = 2;
      else if (y <= 125) v = 1;
      base[y * S + x] = v;
    }
  }
  // Crisp axis corner bevel clean-up & small arrowheads
  for (let y = 123; y <= 131; y++) {
    for (let x = 22; x <= 32; x++) {
      base[y * S + x] = (x <= 24 || y <= 125) ? 1 : (bayer[y & 3][x & 3] < 9 ? 2 : 1);
    }
  }
  // Top arrow tip
  for (let dy = -6; dy <= 0; dy++) {
    const hw = 7 + dy;
    for (let dx = -hw; dx <= hw; dx++) {
      base[(20 + dy) * S + (26 + dx)] = (Math.abs(dx) >= hw - 2 || dy === -6) ? 2 : 1;
    }
  }
  // Right arrow tip
  for (let dx = 0; dx <= 6; dx++) {
    const hh = 7 - dx;
    for (let dy = -hh; dy <= hh; dy++) {
      base[(127 + dy) * S + (134 + dx)] = (Math.abs(dy) >= hh - 2 || dx === 6) ? 2 : 1;
    }
  }

  const buf = new Uint8Array(S * S);

  function drawDot(cx, cy, isOrange, gleam) {
    const rad = gleam > 0.5 ? 9.0 : 7.8;
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad + 2.5) continue;
        const px = ix + dx, py = iy + dy;
        if (px < 4 || px >= S - 4 || py < 4 || py >= S - 4) continue;
        if (d > rad) {
          buf[py * S + px] = 2;
        } else if (gleam > 0.55 && d <= rad - 2.0) {
          buf[py * S + px] = 1; // crisp white blink
        } else if (isOrange) {
          // Light open glossy sphere with crisp crescent engraving
          const shade = (dx + dy * 0.9) > 2.2 ? 9 : ((dx + dy) > -1 ? 2 : 0);
          buf[py * S + px] = bayer[py & 3][px & 3] < shade ? 2 : 1;
        } else {
          // Rich dark engraved sphere with crisp specular white dot top-left
          if (Math.hypot(dx + 2.6, dy + 2.6) < 2.6) {
            buf[py * S + px] = 1;
          } else {
            const shade = 8.5 + (dx + dy * 0.8) * 0.85;
            buf[py * S + px] = bayer[py & 3][px & 3] < shade ? 2 : 1;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.set(base);

    const drift = 0.5 - 0.5 * Math.cos(ph);
    for (let i = 0; i < DOTS.length; i++) {
      const dt = DOTS[i];
      const tx = dt.x + (115 - dt.x) * 0.14 * drift;
      const ty = dt.y + (44 - dt.y) * 0.14 * drift;
      let dPhase = Math.abs((t / N) - (dt.p / 6));
      dPhase = Math.min(dPhase, 1 - dPhase);
      const gleam = dPhase < 0.12 ? Math.cos((dPhase / 0.12) * Math.PI * 0.5) : 0;
      drawDot(tx, ty, dt.c === 1, gleam);
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return scatterchart_mono;
},
function(){
const roadmapflag_mono = (() => {
  // ロードマップ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Smooth cubic bezier S-curve from bottom-left (26,125) to top-right (116,57)
  const SAMPLES = 160;
  const pathPts = [];
  const p0 = [26, 125], p1 = [122, 118], p2 = [34, 62], p3 = [116, 57];
  for (let i = 0; i <= SAMPLES; i++) {
    const s = i / SAMPLES;
    const u = 1 - s;
    const x = u * u * u * p0[0] + 3 * u * u * s * p1[0] + 3 * u * s * s * p2[0] + s * s * s * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * s * p1[1] + 3 * u * s * s * p2[1] + s * s * s * p3[1];
    pathPts.push([x, y]);
  }

  const buf = new Uint8Array(S * S);

  function drawCircle(cx, cy, r, fn) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const rr = Math.ceil(r);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const px = ix + dx, py = iy + dy;
          if (px >= 4 && px < S - 4 && py >= 4 && py < S - 4) {
            buf[py * S + px] = fn(px, py, dx, dy, d);
          }
        }
      }
    }
  }

  // Precompute static S-curve road and 2 milestone rings
  const base = new Uint8Array(S * S);
  const savedBuf = buf;
  // Build static road into base by writing directly
  function roadCircle(cx, cy, r, fn) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const rr = Math.ceil(r);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const px = ix + dx, py = iy + dy;
          if (px >= 4 && px < S - 4 && py >= 4 && py < S - 4) {
            base[py * S + px] = fn(px, py, dx, dy, d);
          }
        }
      }
    }
  }
  // Outer thick ink contour + underside shadow
  for (let i = 0; i <= SAMPLES; i++) {
    const [px, py] = pathPts[i];
    roadCircle(px, py + 4.0, 11.4, () => 2);
  }
  for (let i = 0; i <= SAMPLES; i++) {
    const [px, py] = pathPts[i];
    roadCircle(px, py, 11.4, () => 2);
  }
  // Engraved road surface
  for (let i = 0; i <= SAMPLES; i++) {
    const [px, py] = pathPts[i];
    roadCircle(px, py, 8.6, (x, y, dx, dy) => {
      if (dy < -3.2) return 1; // crisp white upper road rim
      if (dy > 4.0) return 2;
      return bayer[y & 3][x & 3] < 9 ? 2 : 1;
    });
  }
  // Crisp dashed white centerline along S-curve
  for (let i = 6; i < SAMPLES - 6; i += 10) {
    for (let k = 0; k < 4; k++) {
      const [px, py] = pathPts[i + k];
      roadCircle(px, py, 1.5, () => 1);
    }
  }
  // Two milestone medallions along the curve
  const m1 = pathPts[Math.round(SAMPLES * 0.34)];
  const m2 = pathPts[Math.round(SAMPLES * 0.68)];
  for (const mp of [m1, m2]) {
    roadCircle(mp[0], mp[1], 10.6, () => 2);
    roadCircle(mp[0], mp[1], 7.8, (x, y, dx, dy, d) => {
      if (d < 3.4) return 1;
      if (dx > 2 || dy > 2) return bayer[y & 3][x & 3] < 8 ? 2 : 1;
      return 1;
    });
  }
  // Socket base at end of road
  roadCircle(116, 57, 9.6, () => 2);
  roadCircle(116, 57, 6.8, (x, y, dx, dy) => dy < 0 ? 1 : 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.58) % 1;
    buf.set(base);
    void savedBuf;

    // Traveling glowing orb + trail
    const headIdx = Math.min(SAMPLES, Math.floor(u * (SAMPLES + 10)));
    for (let k = 7; k >= 1; k--) {
      const ti = headIdx - k * 3;
      if (ti >= 0 && ti <= SAMPLES) {
        const [tx, ty] = pathPts[ti];
        const r = Math.max(2.0, 5.4 - k * 0.5);
        drawCircle(tx, ty, r + 1.2, () => 2);
        drawCircle(tx, ty, r, () => 1);
      }
    }
    const [hx, hy] = pathPts[Math.min(SAMPLES, headIdx)];
    drawCircle(hx, hy, 8.6, () => 2);
    drawCircle(hx, hy, 6.2, () => 1);

    // Tall upright pole (y=19..57 -> total height 19..137 = 119px = 76.3% occ!)
    const arrive = u > 0.85 ? Math.sin(((u - 0.85) / 0.15) * Math.PI) : 0;
    const poleX = 114;
    for (let y = 19; y <= 57; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        let v = 2;
        if (dx === -1 || dx === 0) v = 1;
        buf[y * S + (poleX + dx)] = v;
      }
    }
    // Finial ball
    drawCircle(poleX, 19, 5.0, () => 2);
    drawCircle(poleX, 19, 2.6, () => 1);

    // Waving triangular pennant flag pointing right (stays inside x<=143)
    const wave = Math.sin((t / N) * Math.PI * 4) * 2.5;
    const flagLen = 25;
    for (let dx = 2; dx <= flagLen; dx++) {
      const f = dx / flagLen;
      const midY = 30.5 + wave * f - arrive * f * 2.4;
      const hh = (1 - f) * 12.2;
      const yTop = Math.round(midY - hh);
      const yBot = Math.round(midY + hh);
      for (let y = yTop - 2; y <= yBot + 2; y++) {
        let v = 2; // dark rich pennant
        if (y >= yTop && y <= yBot && dx < flagLen - 2) {
          if (y <= yTop + 2) v = 1; // crisp white top edge highlight
          else if (y < midY - 1 && bayer[y & 3][(poleX + dx) & 3] < (arrive > 0.35 ? 2 : 7)) v = 1;
          else if ((dx + y) % 7 === 0 && y < midY + 4) v = 1;
        }
        buf[y * S + (poleX + dx)] = v;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roadmapflag_mono;
},
function(){
const sprintcycle_mono = (() => {
  // スプリント反復　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Clockwise loop around (66,76), R=41, exiting straight right at bottom
  const cx = 66, cy = 76, R = 41;
  const loopPts = [];
  const loopSteps = 128;
  for (let i = 0; i <= loopSteps; i++) {
    const a = Math.PI * 0.5 + (i / loopSteps) * Math.PI * 2;
    loopPts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
  }
  const tailSteps = 36;
  const totalPts = loopPts.length + tailSteps;
  for (let i = 1; i <= tailSteps; i++) {
    loopPts.push([cx + (i / tailSteps) * 58, cy + R]);
  }

  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  function drawDiscTarget(target, px, py, rad, fn) {
    const ix = Math.round(px), iy = Math.round(py);
    const rr = Math.ceil(rad);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rad) {
          const tx = ix + dx, ty = iy + dy;
          if (tx >= 4 && tx < S - 4 && ty >= 4 && ty < S - 4) {
            target[ty * S + tx] = fn(tx, ty, dx, dy, d);
          }
        }
      }
    }
  }

  function drawArrowHead(target, ax, ay) {
    for (let dx = -11; dx <= 19; dx++) {
      const f = (19 - dx) / 30;
      const hh = Math.max(0, Math.round(f * 19.5));
      for (let dy = -hh; dy <= hh; dy++) {
        const tx = Math.round(ax + dx), ty = Math.round(ay + dy);
        if (tx < 4 || tx >= S - 4 || ty < 4 || ty >= S - 4) continue;
        const border = Math.abs(dy) >= hh - 2 || dx <= -9 || dx >= 17;
        if (border) target[ty * S + tx] = 2;
        else if (dy < -hh + 5) target[ty * S + tx] = 1;
        else if (dy > hh - 5) target[ty * S + tx] = 2;
        else target[ty * S + tx] = bayer[ty & 3][tx & 3] < 9 ? 2 : 1;
      }
    }
  }

  // Static loop ribbon
  for (let i = 0; i < totalPts; i++) {
    const [px, py] = loopPts[i];
    drawDiscTarget(base, px, py + 3.5, 11.8, () => 2);
  }
  for (let i = 0; i < totalPts; i++) {
    const [px, py] = loopPts[i];
    drawDiscTarget(base, px, py, 11.8, () => 2);
  }
  for (let i = 0; i < totalPts; i++) {
    const [px, py] = loopPts[i];
    drawDiscTarget(base, px, py, 9.0, (x, y, dx, dy) => {
      if (dy < -3.4) return 1;
      if (dy > 4.2) return 2;
      return bayer[y & 3][x & 3] < 9 ? 2 : 1;
    });
  }
  drawArrowHead(base, 123, cy + R);

  // Crisp lightning bolt centered at (66, 76)
  const boltRows = [
    "......KKK...",
    ".....KyyK...",
    "....KyyyK...",
    "...KyyyK....",
    "..KyyyyKKKK.",
    ".KyyyyyyyyK.",
    ".KKKKKyyyyK.",
    ".....KyyyK..",
    "....KyyyK...",
    "...KyyyK....",
    "..KyyyK.....",
    "..KyyK......",
    "..KKK.......",
    "..K........."
  ];
  function drawBolt(flash) {
    const sc = 3;
    const ox = 48, oy = 55;
    for (let j = 0; j < boltRows.length; j++) {
      const r = boltRows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        for (let sj = 0; sj < sc; sj++) {
          for (let si = 0; si < sc; si++) {
            const x = ox + i * sc + si;
            const y = oy + j * sc + sj;
            if (ch === "K") {
              buf[y * S + x] = 2;
            } else {
              if (flash > 0.4) buf[y * S + x] = 1;
              else if (j > 8 || i > 7) buf[y * S + x] = bayer[y & 3][x & 3] < 6 ? 2 : 1;
              else buf[y * S + x] = 1;
            }
          }
        }
      }
    }
    if (flash > 0.45) {
      const pts = [[46, 62], [86, 68], [46, 88], [84, 90]];
      for (const [sx, sy] of pts) {
        for (let k = -4; k <= 4; k++) {
          buf[sy * S + sx + k] = 2;
          buf[(sy + k) * S + sx] = 2;
        }
        buf[sy * S + sx] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.25) % 1;
    buf.set(base);

    // Fast white comet pulse racing clockwise around loop & out tail
    const headPos = Math.floor(u * totalPts);
    for (let k = 20; k >= 0; k--) {
      if (headPos - k < 0) continue;
      const idx = (headPos - k + totalPts) % totalPts;
      const [px, py] = loopPts[idx];
      const rad = k < 5 ? 7.2 : (k < 11 ? 5.6 : 3.8);
      if (k < 6) drawDiscTarget(buf, px, py, rad + 1.5, () => 2);
      drawDiscTarget(buf, px, py, rad, (x, y) => (k < 11 ? 1 : (bayer[y & 3][x & 3] < 4 ? 2 : 1)));
    }

    let flash = 0;
    if (u > 0.68 && u < 0.96) {
      flash = Math.sin(((u - 0.68) / 0.28) * Math.PI);
    }
    drawBolt(flash);

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sprintcycle_mono;
},
function(){
const milestonegem_mono = (() => {
  // マイルストーン　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function drawEndCap(cx, cy, lit) {
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11.6) continue;
        const x = cx + dx, y = cy + dy;
        if (d > 8.6) buf[y * S + x] = 2;
        else if (lit && d <= 4.8) buf[y * S + x] = 1;
        else if (dx < 0 && dy < 0) buf[y * S + x] = 1;
        else buf[y * S + x] = bayer[y & 3][x & 3] < (lit ? 4 : 10) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.72) % 1;
    buf.fill(0);

    // Horizontal charging line (x=14..141 -> 128px = 82.1% occ)
    const charge = u < 0.45 ? u / 0.45 : (u < 0.85 ? 1 : Math.max(0, 1 - (u - 0.85) / 0.15));
    const chargeX = 23 + charge * 109;

    for (let y = 69; y <= 86; y++) {
      for (let x = 20; x <= 135; x++) {
        const d = roundRectD(x, y, 23, 71, 132, 83, 4);
        if (d > 2.6) continue;
        if (d > -0.3) {
          buf[y * S + x] = 2;
          continue;
        }
        const lit = x <= chargeX;
        const nearHead = Math.abs(x - chargeX) < 7 && charge > 0.04 && charge < 0.99;
        let v = 1;
        if (nearHead) v = 1;
        else if (y <= 73) v = 1;
        else if (y >= 81) v = lit ? (bayer[y & 3][x & 3] < 8 ? 2 : 1) : 2;
        else v = bayer[y & 3][x & 3] < (lit ? 3 : 10) ? 2 : 1;
        buf[y * S + x] = v;
      }
    }
    drawEndCap(24, 77, charge > 0.02);
    drawEndCap(131, 77, charge > 0.96);

    // Center spinning 3D faceted diamond marker
    let spinAng = 0, flash = 0;
    if (u >= 0.25 && u <= 0.65) {
      const sp = (u - 0.25) / 0.40;
      spinAng = sp * Math.PI * 2;
      flash = Math.sin(sp * Math.PI);
    } else if (u > 0.65 && u <= 0.82) {
      flash = 0.55 * (1 - (u - 0.65) / 0.17);
    }

    const cx = 77.5, cy = 77.5;
    const hh = 48.0;
    const hw = Math.max(6.0, 38.0 * Math.abs(Math.cos(spinAng)));
    const thickEdge = 5.5 * Math.abs(Math.sin(spinAng));

    for (let y = Math.floor(cy - hh - 4); y <= Math.ceil(cy + hh + 4); y++) {
      for (let x = Math.floor(cx - hw - thickEdge - 4); x <= Math.ceil(cx + hw + thickEdge + 4); x++) {
        const dx = x - cx, dy = y - cy;
        const adx = Math.abs(dx), ady = Math.abs(dy);
        const outNorm = adx / (hw + thickEdge + 3.0) + ady / (hh + 3.0);
        if (outNorm > 1.0) continue;

        const edgeSide = adx / (hw + thickEdge) + ady / hh;
        if (edgeSide > 1.0) {
          buf[y * S + x] = 2; // thick ink outline
          continue;
        }

        const frontNorm = adx / hw + ady / hh;
        const bv = bayer[y & 3][x & 3];
        let v = 1;
        if (frontNorm > 1.0) {
          // Dark metallic side edge revealed during spin
          v = bv < 13 ? 2 : 1;
        } else if (flash > 0.65 && frontNorm < 0.78) {
          v = 1;
        } else if (dx <= 0 && dy <= 0) {
          // Top-left bright specular facet
          v = (frontNorm > 0.85 && bv < 3) ? 2 : 1;
        } else if (dx > 0 && dy <= 0) {
          // Top-right light-medium facet
          v = bv < (frontNorm < 0.48 ? 2 : 4.5) ? 2 : 1;
        } else if (dx <= 0 && dy > 0) {
          // Bottom-left medium engraving facet
          v = bv < (frontNorm < 0.48 ? 5.5 : 8.5) ? 2 : 1;
        } else {
          // Bottom-right deep woodcut shade facet
          v = bv < (frontNorm < 0.45 ? 9.5 : 12.5) ? 2 : 1;
        }
        if (frontNorm < 0.96 && (Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2) && !(flash > 0.65)) {
          // Crisp engraved facet ridge line
          v = (dx <= 0 && dy <= 0) ? 1 : 2;
        }
        buf[y * S + x] = v;
      }
    }

    // Crisp sparkle star top-right when gleaming
    if (flash > 0.35) {
      const sx = 113, sy = 34;
      const sr = flash > 0.65 ? 9 : 6;
      for (let i = -sr - 1; i <= sr + 1; i++) {
        buf[sy * S + sx + i] = 2;
        buf[(sy + i) * S + sx] = 2;
        buf[(sy - 1) * S + sx + i] = 2;
        buf[(sy + 1) * S + sx + i] = 2;
        buf[(sy + i) * S + sx - 1] = 2;
        buf[(sy + i) * S + sx + 1] = 2;
      }
      for (let i = -sr; i <= sr; i++) {
        buf[sy * S + sx + i] = 1;
        buf[(sy + i) * S + sx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return milestonegem_mono;
}
]);
