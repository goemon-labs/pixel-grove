window.pixelBatch("3651-mono",[
function(){
const hooparcade_mono = (() => {
  // バスケシュート筐体 1bit engraving (156px, 36f loop)
  const S = 156, N = 36;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const fillRectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const line = (buf, x0, y0, x1, y1, v, w = 1) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = Math.floor(w / 2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * u), cy = Math.round(y0 + (y1 - y0) * u);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) setP(buf, cx + dx, cy + dy, v);
        }
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const i = y * S + x;
        if (!src[i]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) {
              dst[ny * S + nx] = 2;
            }
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  // Build static cabinet once during init
  (function bakeStatic() {
    // Outer silhouette: tall arched arcade cabinet with wider lower chute pedestal
    for (let y = 24; y <= 135; y++) {
      let xL = 36, xR = 119;
      if (y === 24) { xL = 48; xR = 107; }
      else if (y === 25) { xL = 44; xR = 111; }
      else if (y <= 27) { xL = 40; xR = 115; }
      else if (y >= 91) {
        const spread = Math.min(7, Math.floor((y - 91) / 7));
        xL = 36 - spread;
        xR = 119 + spread;
      }
      for (let x = xL; x <= xR; x++) {
        let v = 2;
        if (y < 91) {
          if (x < 45) {
            const d = (x - xL) < 3 ? 3 : 8 + ((y >> 2) & 1);
            v = shade(x, y, d);
          } else if (x > 110) {
            const d = (xR - x) < 2 ? 12 : 11 + ((x + y) & 1 ? 1 : 0);
            v = shade(x, y, d);
          } else {
            // Deep dark inner cage recess with subtle diagonal hatch
            v = ((x + y) % 5 === 0 && (x - y) % 5 === 0) ? 1 : 2;
          }
        } else if (y < 107) {
          if (x < 41 || x > 114) {
            v = x < 41 ? shade(x, y, 7) : shade(x, y, 11);
          } else {
            v = y < 99 ? 2 : shade(x, y, 13);
          }
        } else {
          if (x < 41) v = shade(x, y, (x - xL < 3) ? 2 : 7);
          else if (x > 114) v = shade(x, y, (xR - x < 3) ? 13 : 11);
          else if (y < 111) v = (y < 109 ? 1 : 2);
          else if (y >= 134) v = shade(x, y, 13);
          else v = shade(x, y, y < 120 ? 11 : 13);
        }
        setP(tmp, x, y, v);
      }
    }
    stamp(staticBuf, tmp, 3);

    // Top arched marquee hood
    for (let y = 21; y <= 31; y++) {
      let xL = 37, xR = 118;
      if (y <= 22) { xL = 48; xR = 107; }
      else if (y <= 24) { xL = 42; xR = 113; }
      for (let x = xL; x <= xR; x++) {
        let v;
        if (y <= 23) v = 1;
        else if (y >= 29) v = 2;
        else if (x === xL || x === xR) v = 2;
        else v = shade(x, y, 7 + ((y - 24) >> 1));
        setP(staticBuf, x, y, v);
      }
    }
    line(staticBuf, 37, 31, 118, 31, 2, 2);

    // White framed backboard with crisp inner target square
    fillRectD(staticBuf, 48, 31, 107, 65, () => 2);
    fillRectD(staticBuf, 50, 33, 105, 63, (x, y) => {
      if (x <= 53 || x >= 102 || y <= 36 || y >= 60) {
        return shade(x, y, (y <= 36 || x <= 53) ? 6 : 10);
      }
      if (x === 54 || x === 101 || y === 37 || y === 59) return 2;
      if (y <= 40) return 1;
      if (y >= 55) return shade(x, y, 2);
      return 1;
    });
    // Target inner box
    fillRectD(staticBuf, 68, 45, 87, 56, (x, y) => {
      if (x < 71 || x > 84 || y < 48 || y > 54) return 2;
      return 1;
    });

    // Side beveled highlight strips & wire cage cross-lines
    line(staticBuf, 39, 32, 39, 88, 1, 2);
    line(staticBuf, 34, 93, 34, 134, 1, 2);
    for (let y = 37; y <= 89; y += 8) {
      line(staticBuf, 38, y, 47, y + 6, 1, 1);
      line(staticBuf, 117, y, 108, y + 6, 1, 1);
    }

    // Lower front panel decorative stripes & recessed mouth
    fillRectD(staticBuf, 47, 111, 108, 129, (x, y) => {
      if (y === 111 || y === 129 || x === 47 || x === 108) return 2;
      if (y < 118) return ((x + y) % 4 === 0) ? 1 : 2;
      return shade(x, y, 12);
    });
    line(staticBuf, 43, 109, 112, 109, 1, 2);
    fillRectD(staticBuf, 47, 124, 108, 127, (x, y) => (y === 124 ? 1 : shade(x, y, 5)));
    fillRectD(staticBuf, 47, 132, 108, 135, (x, y) => (y === 132 ? 1 : shade(x, y, 6)));

    // Return ramp lip & vertical red-framed chute pillars
    fillRectD(staticBuf, 38, 92, 117, 96, (x, y) => (y <= 93 ? 1 : y === 96 ? 2 : shade(x, y, 4)));
    fillRectD(staticBuf, 45, 97, 48, 107, (x, y) => (x === 45 ? 1 : shade(x, y, 8)));
    fillRectD(staticBuf, 107, 97, 110, 107, (x, y) => (x === 107 ? 1 : shade(x, y, 10)));
    fillRectD(staticBuf, 49, 97, 106, 106, (x, y) => (((x + y) % 6 === 0) ? 1 : 2));
    // Front cage vertical rails
    line(staticBuf, 38, 86, 38, 101, 1, 1);
    line(staticBuf, 39, 86, 39, 101, 2, 1);
    line(staticBuf, 117, 86, 117, 101, 1, 1);
    line(staticBuf, 116, 86, 116, 101, 2, 1);
  })();

  function drawBall(cx, cy) {
    const r = 9;
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 2) continue;
        let v;
        const seam = Math.abs(dy) <= 0.7 || Math.abs(dx) <= 0.7 ||
          Math.abs(Math.hypot(dx - 7, dy) - 6.8) < 0.8 ||
          Math.abs(Math.hypot(dx + 7, dy) - 6.8) < 0.8;
        if (seam) v = 2;
        else if (Math.hypot(dx + 3.5, dy + 3.5) < 2.6) v = 1;
        else {
          const dens = 4.5 + (dx + dy) * 0.55 + (d2 > 54 ? 4 : 0);
          v = shade(ix + dx, iy + dy, dens);
        }
        setP(tmp, ix + dx, iy + dy, v);
      }
    }
    stamp(main, tmp, 2);
  }

  function drawNet(sway, flare) {
    const topY = 62, botY = 85;
    const anchors = [-13, -6.5, 0, 6.5, 13];
    const tx = a => 77.5 + a;
    const bx = a => 77.5 + a * (0.62 + flare * 0.25) + sway;
    // Black halo behind white diamond cords so net pops cleanly over dark recess
    for (let s = 0; s < anchors.length; s++) {
      line(main, tx(anchors[s]), topY, bx(anchors[s]), botY, 2, 3);
      if (s < anchors.length - 1) {
        const a0 = anchors[s], a1 = anchors[s + 1];
        line(main, tx(a0), topY + 2, bx(a1), botY - 2, 2, 2);
        line(main, tx(a1), topY + 2, bx(a0), botY - 2, 2, 2);
      }
    }
    for (let s = 0; s < anchors.length; s++) {
      line(main, tx(anchors[s]), topY, bx(anchors[s]), botY, 1, 1);
      if (s < anchors.length - 1) {
        const a0 = anchors[s], a1 = anchors[s + 1];
        line(main, tx(a0), topY + 2, bx(a1), botY - 2, 1, 1);
        line(main, tx(a1), topY + 2, bx(a0), botY - 2, 1, 1);
      }
    }
    for (let r = 1; r <= 2; r++) {
      const k = r / 3;
      const y = Math.round(topY + k * (botY - topY));
      const xL = Math.round(77.5 - (13 - k * 4.5 + flare * 2) + sway * k);
      const xR = Math.round(77.5 + (13 - k * 4.5 + flare * 2) + sway * k);
      for (let x = xL; x <= xR; x += 3) setP(main, x, y, 1);
    }
  }

  function sparkle(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      setP(main, cx + i, cy, 2);
      setP(main, cx, cy + i, 2);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      setP(main, cx + i, cy - 1, 2); setP(main, cx + i, cy + 1, 2);
      setP(main, cx - 1, cy + i, 2); setP(main, cx + 1, cy + i, 2);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      setP(main, cx + i, cy, 1);
      setP(main, cx, cy + i, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Chasing marquee bulbs across arch
    for (let i = 0; i < 5; i++) {
      const lx = 51 + i * 13;
      const lit = ((Math.floor(t / 3) + i) % 5 === 0) || (t >= 18 && t <= 22 && i % 2 === 0);
      fillRectD(main, lx - 3, 24, lx + 3, 29, (x, y) => {
        if (x === lx - 3 || x === lx + 3 || y === 24 || y === 29) return 2;
        if (lit) return 1;
        return shade(x, y, 11);
      });
    }

    // Trajectory matching 16bit (0..15 arc, 16..23 drop through net, 24..35 chute return)
    let bx = 54, by = 110, behindRim = false, inChute = true;
    let sway = 0, flare = 0;
    if (t <= 15) {
      const u = t / 15;
      bx = 54 + u * 23.5;
      by = 112 - 4 * u * (1 - u) * 72 - u * 56;
      behindRim = false;
      inChute = u < 0.35;
    } else if (t <= 23) {
      const u = (t - 15) / 8;
      bx = 77.5 + Math.sin(u * Math.PI) * 2;
      by = 56 + u * 45;
      behindRim = true;
      inChute = false;
      flare = Math.sin(u * Math.PI) * 1.6;
      sway = Math.sin(u * Math.PI * 2.2) * 4.5;
    } else {
      const u = (t - 23) / 13;
      bx = 77.5 - u * 23.5;
      by = 101 + u * 11 - Math.abs(Math.sin(u * Math.PI * 2)) * 3;
      behindRim = false;
      inChute = true;
      sway = Math.exp(-u * 3.5) * Math.sin(u * Math.PI * 4) * 4.2;
    }

    // Back rim bracket
    fillRectD(main, 62, 56, 93, 59, () => 2);
    fillRectD(main, 69, 55, 86, 57, (x, y) => (y === 55 ? 1 : 2));

    if (behindRim) drawBall(bx, by);
    drawNet(sway, flare);

    // Front rim bar
    fillRectD(main, 61, 58, 94, 62, (x, y) => {
      if (x === 61 || x === 94 || y === 58 || y === 62) return 2;
      return y === 59 ? 1 : shade(x, y, 8);
    });

    if (!behindRim) drawBall(bx, by);

    // Backboard score twinkle
    if (t >= 16 && t <= 20) {
      sparkle(63, 42, 4);
      sparkle(92, 42, 4);
      if (t === 17 || t === 18) sparkle(78, 39, 5);
    }

    // Subtle chute contact shadow under ball
    if (inChute && by > 98) {
      const ix = Math.round(bx);
      fillRectD(main, ix - 7, 118, ix + 7, 119, () => 2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hooparcade_mono;
},
function(){
const photobooth_mono = (() => {
  // プリント写真ブース 1bit engraving (156px, 36f loop)
  const S = 156, N = 36;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  (function bakeStatic() {
    // Rounded arch canopy + solid cabinet body
    for (let y = 23; y <= 133; y++) {
      for (let x = 27; x <= 128; x++) {
        if (y < 51) {
          const dx = (x - 77.5) / 50.5;
          const dy = (y - 51) / 28.0;
          if (dx * dx + dy * dy > 1.0) continue;
        }
        let v;
        if (y < 51) {
          // Ribbed canopy stripes with soft woodcut curvature shading
          const rib = Math.floor((x - 27) / 12) % 2;
          const topGlow = (y < 30 || x < 39) ? -2.2 : (x > 113 || y > 47 ? 3.5 : 0);
          v = shade(x, y, (rib === 0 ? 1.8 : 5.2) + topGlow);
          if ((x - 27) % 12 === 0 && y > 28) v = 2;
        } else if (y >= 126) {
          v = shade(x, y, y === 126 ? 2 : 12);
        } else if (x < 69) {
          // Crisp light exterior print wall
          v = shade(x, y, x < 33 ? 3.5 : x > 65 ? 4 : 0.8);
          if (y >= 55 && y <= 60) v = shade(x, y, 7);
        } else {
          // Right side framing wall
          v = shade(x, y, x > 122 ? 9 : 4.5);
        }
        setP(tmp, x, y, v);
      }
    }
    stamp(staticBuf, tmp, 3);

    // Trim band directly beneath arch
    rectD(staticBuf, 27, 50, 128, 56, (x, y) => {
      if (y === 50 || y === 56 || x === 27 || x === 128) return 2;
      if (y <= 52) return 1;
      return shade(x, y, 8);
    });

    // Left panel: glossy display screen, knobs, lower print exit slot
    rectD(staticBuf, 34, 65, 62, 92, () => 2);
    rectD(staticBuf, 36, 67, 60, 90, (x, y) => shade(x, y, (y < 70 || x < 39) ? 1 : 4));
    rectD(staticBuf, 40, 71, 56, 86, (x, y) => {
      if (x === 40 || x === 56 || y === 71 || y === 86) return 2;
      const band = (x + y - 115);
      if (band >= -4 && band <= -1) return 1;
      if (band === 3 || band === 4) return 1;
      return shade(x, y, 7.5 + (y - 71) * 0.25);
    });
    // Two round control knobs
    for (const [kx, ky, d] of [[41, 100, 6], [53, 100, 9]]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > 4.2) continue;
          if (dist > 3.1) setP(staticBuf, kx + dx, ky + dy, 2);
          else setP(staticBuf, kx + dx, ky + dy, dx + dy < -1 ? 1 : shade(kx + dx, ky + dy, d));
        }
      }
    }
    // Lower photo print slot
    rectD(staticBuf, 36, 110, 60, 121, () => 2);
    rectD(staticBuf, 38, 112, 58, 119, (x, y) => (y >= 116 ? shade(x, y, 5) : 2));
    // Plinth & feet
    rectD(staticBuf, 28, 126, 127, 128, (x, y) => (y === 126 ? 1 : 2));
    rectD(staticBuf, 29, 133, 45, 135, () => 2);
    rectD(staticBuf, 110, 133, 126, 135, () => 2);
    // Booth doorway frame
    rectD(staticBuf, 69, 57, 119, 125, () => 2);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Double strobe flash timing matching 16bit
    const flash1 = (t >= 9 && t <= 12) ? (t === 10 || t === 11 ? 2 : 1) : 0;
    const flash2 = (t >= 19 && t <= 22) ? (t === 20 || t === 21 ? 2 : 1) : 0;
    const flash = Math.max(flash1, flash2);

    // Arch marquee bulbs
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + 0.25 + i * ((Math.PI - 0.5) / 5);
      const lx = Math.round(77.5 + Math.cos(a) * 41.5);
      const ly = Math.round(48 + Math.sin(a) * 19.5);
      const lit = flash > 0 || ((Math.floor(t / 4) + i) % 3 === 0);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.2) continue;
          if (d > 2.2) setP(main, lx + dx, ly + dy, 2);
          else setP(main, lx + dx, ly + dy, lit ? 1 : shade(lx + dx, ly + dy, 10));
        }
      }
    }

    // Interior booth behind curtain
    rectD(main, 72, 60, 116, 122, (x, y) => {
      if (flash === 2) {
        return (Math.hypot(x - 104, y - 82) < 26) ? 1 : shade(x, y, 2);
      } else if (flash === 1) {
        return (Math.hypot(x - 104, y - 82) < 16) ? 1 : shade(x, y, 7);
      }
      if (y < 69) return shade(x, y, 12.5);
      if (y >= 106 && x >= 93 && x <= 108) return shade(x, y, 11.5);
      return 2;
    });

    // Camera lens starburst flash peeking inside curtain gap
    if (flash > 0) {
      const fx = 104, fy = 82;
      const rad = flash === 2 ? 15 : 9;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const d = Math.hypot(dx, dy);
          if (d < (flash === 2 ? 5.5 : 3.5)) setP(main, fx + dx, fy + dy, 1);
          else if ((Math.abs(dx) <= 1 || Math.abs(dy) <= 1) && d <= rad) setP(main, fx + dx, fy + dy, 1);
          else if (Math.abs(Math.abs(dx) - Math.abs(dy)) <= 0.7 && d <= rad * 0.78) setP(main, fx + dx, fy + dy, 1);
        }
      }
    }

    // Curtain rod
    rectD(main, 70, 57, 118, 60, (x, y) => (y === 58 ? 1 : 2));

    // Left pleated swaying curtain (covering ~60% of opening)
    const hemSway = Math.round(Math.sin(t * Math.PI * 2 / N) * 3.0 + (flash === 2 ? -2 : 0));
    for (let y = 61; y <= 122; y++) {
      const k = (y - 61) / 61;
      const sway = Math.round(hemSway * k * k);
      const rightEdge = 97 - Math.round(k * 3) + sway;
      for (let x = 72; x <= rightEdge; x++) {
        const wave = Math.sin((x - 72 + sway * 0.4) * 0.78);
        let d = 3.2 - wave * 3.0 + (y > 116 ? 2.5 : 0);
        if (flash === 2 && x >= rightEdge - 9) d = 0;
        else if (flash === 1 && x >= rightEdge - 5) d = Math.min(d, 1.5);
        if (y === 122) d = 16;
        setP(main, x, y, shade(x, y, d));
      }
      setP(main, rightEdge + 1, y, 2);
      setP(main, rightEdge + 2, y, 2);
    }

    // Narrow right tucked curtain
    for (let y = 61; y <= 122; y++) {
      const k = (y - 61) / 61;
      const sway = Math.round(-hemSway * 0.4 * k * k);
      const leftEdge = 111 + sway;
      setP(main, leftEdge - 2, y, 2);
      setP(main, leftEdge - 1, y, 2);
      for (let x = leftEdge; x <= 116; x++) {
        let d = (x === leftEdge) ? (flash > 0 ? 0 : 0.8) : (x === 116 ? 9 : 4.2);
        if (y === 122) d = 16;
        setP(main, x, y, shade(x, y, d));
      }
    }

    // Subtle strobe rays emerging straight past curtain during peak strobe
    if (flash === 2) {
      for (let i = 0; i < 6; i++) {
        setP(main, 129 + i, 76 - Math.floor(i / 2), 1);
        setP(main, 129 + i, 88 + Math.floor(i / 2), 1);
        setP(main, 129 + i, 82, 1);
        setP(main, 129 + i, 75 - Math.floor(i / 2), 2);
        setP(main, 129 + i, 89 + Math.floor(i / 2), 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return photobooth_mono;
},
function(){
const prizewheel_mono = (() => {
  // 回転抽選ルーレット 1bit engraving (156px, 30f loop)
  const S = 156, N = 30;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const thickLine = (buf, x0, y0, x1, y1, r, fn) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.4) {
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            setP(buf, x, y, fn(x, y, dx, dy));
          }
        }
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const CX = 78, CY = 70, R = 44;

  // Bake sturdy stand legs & base behind wheel
  (function bakeStatic() {
    thickLine(tmp, CX, 78, 43, 130, 5.0, (x, y, dx) => shade(x, y, dx < 0 ? 1 : 4.5));
    thickLine(tmp, CX, 78, 113, 130, 5.0, (x, y, dx) => shade(x, y, dx < 0 ? 2 : 7.5));
    // Horizontal cross brace
    for (let y = 115; y <= 121; y++) {
      for (let x = 48; x <= 108; x++) setP(tmp, x, y, shade(x, y, y <= 116 ? 0 : y >= 120 ? 8 : 3.5));
    }
    // Wide weighted foot bar
    for (let y = 128; y <= 138; y++) {
      for (let x = 32; x <= 124; x++) {
        let d = y <= 129 ? 0 : y >= 136 ? 9 : 3.5;
        if (x < 38 || x > 118) d += 2.5;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    // Top mounting post behind flapper
    for (let y = 19; y <= 30; y++) {
      for (let x = 72; x <= 84; x++) setP(tmp, x, y, shade(x, y, x < 78 ? 1 : 6.5));
    }
    stamp(staticBuf, tmp, 3);
  })();

  // 5 distinct high-contrast monochrome textures for the 5 rotating wedge colors
  function wedgeTone(ci, x, y, dx, dy, d) {
    if (ci === 0) return shade(x, y, 10.2 + (d > R - 9 ? 2 : 0)); // red: rich dark Bayer
    if (ci === 1) return shade(x, y, d > R - 8 ? 1.5 : 0);        // yellow: bright white
    if (ci === 2) return ((x + y) & 3) === 0 ? 2 : 1;             // green: crisp diagonal hatch
    if (ci === 3) return shade(x, y, 6.2);                        // blue: even mid halftone
    // purple: tight cross-hatch
    return ((x + y) & 2) === 0 && ((x - y) & 2) === 0 ? 2 : shade(x, y, 12.2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    const wedges = 10;
    const angleOff = (t / N) * Math.PI * 2;

    // Rotating wheel disk
    for (let y = CY - R - 5; y <= CY + R + 5; y++) {
      for (let x = CX - R - 5; x <= CX + R + 5; x++) {
        const dx = x - CX, dy = y - CY;
        const d = Math.hypot(dx, dy);
        if (d > R + 4.5) continue;
        if (d > R + 2.0) { setP(main, x, y, 2); continue; }
        if (d >= R - 2.6) {
          // Brass outer rim with engraved specular highlight
          const rim = (dx + dy < -12) ? 0 : (dx + dy > 18 ? 9 : 4.2);
          setP(main, x, y, shade(x, y, rim));
          continue;
        }
        if (d >= R - 4.6) { setP(main, x, y, 2); continue; }
        const rawA = Math.atan2(dy, dx) - angleOff;
        const a = ((rawA % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const wFloat = a / (Math.PI * 2) * wedges;
        const idx = Math.floor(wFloat) % wedges;
        const frac = wFloat - Math.floor(wFloat);
        const edgeDist = Math.min(frac, 1 - frac) * d * (Math.PI * 2 / wedges);
        if (edgeDist < 1.15 && d > 11) { setP(main, x, y, 2); continue; }
        setP(main, x, y, wedgeTone(idx % 5, x, y, dx, dy, d));
      }
    }

    // 10 crisp pegs around outer rim
    for (let k = 0; k < wedges; k++) {
      const a = angleOff + k * (Math.PI * 2 / wedges);
      const px = Math.round(CX + Math.cos(a) * (R - 0.1));
      const py = Math.round(CY + Math.sin(a) * (R - 0.1));
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 2.3) setP(main, px + dx, py + dy, dd > 1.3 ? 2 : 1);
        }
      }
    }

    // Center hub cap with concentric rings & highlight
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11.2) continue;
        if (d > 8.8 || (d > 5.2 && d < 6.4)) setP(main, CX + dx, CY + dy, 2);
        else if (Math.hypot(dx + 3.2, dy + 3.2) < 2.5) setP(main, CX + dx, CY + dy, 1);
        else setP(main, CX + dx, CY + dy, shade(CX + dx, CY + dy, dx + dy > 4 ? 10 : 3.2));
      }
    }

    // Top flicking triangular flapper pointer
    const flick = (t % 3 === 0) ? 4 : (t % 3 === 1 ? 2 : 0);
    for (let dy = 0; dy <= 20; dy++) {
      const half = Math.max(0, Math.round((1 - dy / 20) * 8.5));
      const tilt = Math.round(flick * (dy / 20) * 2.2);
      for (let dx = -half; dx <= half; dx++) {
        const d = dx < -1 ? 1.5 : dx > 2 ? 11 : 7;
        setP(tmp, CX + dx + tilt, 14 + dy, shade(CX + dx + tilt, 14 + dy, d));
      }
    }
    stamp(main, tmp, 2);
    // Rivet pin
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) setP(main, CX + dx, 18 + dy, (dx === 0 && dy === 0) ? 1 : 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return prizewheel_mono;
},
function(){
const garapon_mono = (() => {
  // ガラポン福引器 1bit engraving (156px, 48f loop)
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const line = (buf, x0, y0, x1, y1, v, w = 1) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = Math.floor(w / 2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * u), cy = Math.round(y0 + (y1 - y0) * u);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) setP(buf, cx + dx, cy + dy, v);
        }
      }
    }
  };
  const fillPoly = (buf, pts, fn) => {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) setP(buf, x, y, fn(x, y));
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const CX = 67, CY = 65, R = 36;

  // Bake static wooden base & back legs
  (function bakeStatic() {
    // Back stand posts
    for (let y = 55; y <= 116; y++) {
      const sp = (y - 55) * 0.16;
      for (let x = Math.round(29 - sp * 0.3); x <= Math.round(44 + sp * 0.3); x++) {
        setP(tmp, x, y, shade(x, y, y < 62 ? 4 : 9.5));
      }
      for (let x = Math.round(91 - sp * 0.3); x <= Math.round(106 + sp * 0.3); x++) {
        setP(tmp, x, y, shade(x, y, 10.5));
      }
    }
    stamp(staticBuf, tmp, 3);

    // Wide wooden base tray platform
    for (let y = 105; y <= 133; y++) {
      for (let x = 27; x <= 116; x++) {
        let d = 5.5;
        if (y <= 108) d = 0.5;
        else if (y <= 117) d = ((x < 42 || x > 101) ? 3.5 : 5.5) + ((y % 4 === 0) ? 2 : 0);
        else if (y >= 129) d = 11.5;
        else d = 7.0 + ((y % 5 === 0) ? 2 : 0);
        if (y >= 114 && y <= 122 && x >= 46 && x <= 93) d = (y === 114 ? 16 : 12.5);
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(staticBuf, tmp, 3);
    line(staticBuf, 29, 108, 114, 108, 1, 1);
    line(staticBuf, 29, 124, 114, 124, 1, 1);
    // Catch basin interior
    for (let y = 116; y <= 120; y++) {
      for (let x = 48; x <= 91; x++) setP(staticBuf, x, y, 2);
    }
    line(staticBuf, 48, 121, 91, 121, 1, 2);

    // Front wooden A-frame post
    fillPoly(tmp, [[52, 62], [82, 62], [90, 109], [44, 109]], (x, y) => {
      const grain = ((x + (y >> 3)) % 5 === 0) ? 2.5 : 0;
      return shade(x, y, 6.2 + grain);
    });
    stamp(staticBuf, tmp, 2);
  })();

  function drawBall(cx, cy) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 38) continue;
        if (Math.hypot(dx + 2.2, dy + 2.2) < 1.9) setP(tmp, ix + dx, iy + dy, 1);
        else setP(tmp, ix + dx, iy + dy, shade(ix + dx, iy + dy, 6.8 + (dx + dy) * 0.7));
      }
    }
    stamp(main, tmp, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Full revolution 0..27, rest 28..47 during ball drop
    const rot = t <= 27 ? (t / 27) * Math.PI * 2 : 0;
    const hex = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      hex.push([CX + Math.cos(a) * R, CY + Math.sin(a) * R]);
    }
    const hexBack = hex.map(p => [p[0] + 10, p[1] + 4]);

    // 3D drum rim side faces
    for (let i = 0; i < 6; i++) {
      const a = hex[i], b = hex[(i + 1) % 6], c = hexBack[(i + 1) % 6], d = hexBack[i];
      const avgY = (a[1] + b[1]) * 0.5;
      const tone = avgY < CY - 6 ? 2.5 : avgY > CY + 8 ? 12.2 : 8.5;
      fillPoly(tmp, [a, b, c, d], (x, y) => shade(x, y, tone + (((x + y) % 5 === 0) ? 2 : 0)));
    }
    stamp(main, tmp, 2);

    // Front hexagonal face with directional wood-grain wedges
    fillPoly(tmp, hex, (x, y) => shade(x, y, 5.5));
    stamp(main, tmp, 2);
    for (let i = 0; i < 6; i++) {
      const a = hex[i], b = hex[(i + 1) % 6];
      const nx = (a[0] + b[0]) * 0.5 - CX;
      const ny = (a[1] + b[1]) * 0.5 - CY;
      const tone = (nx + ny < -16) ? 1.5 : (nx + ny > 12 ? 9.5 : 4.6);
      const ax = b[0] - a[0], ay = b[1] - a[1];
      fillPoly(main, [[CX, CY], a, b], (x, y) => {
        const proj = Math.round(((x - CX) * (-ay) + (y - CY) * ax) / 38);
        return shade(x, y, tone + (proj % 4 === 0 ? 2.0 : 0));
      });
    }
    for (let i = 0; i < 6; i++) {
      const a = hex[i], b = hex[(i + 1) % 6];
      line(main, a[0], a[1], b[0], b[1], 2, 2);
      line(main, CX, CY, a[0], a[1], 2, 1);
    }

    // Rotating drop spout hole on drum face
    const holeA = rot + Math.PI / 2;
    const hx = Math.round(CX + Math.cos(holeA) * (R - 11));
    const hy = Math.round(CY + Math.sin(holeA) * (R - 11));
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dy) <= 5) setP(main, hx + dx, hy + dy, 2);
      }
    }
    // Corner rivets
    for (let i = 0; i < 6; i++) {
      const rx = Math.round(CX + Math.cos(rot + i * Math.PI / 3) * (R - 5));
      const ry = Math.round(CY + Math.sin(rot + i * Math.PI / 3) * (R - 5));
      setP(main, rx, ry, 1); setP(main, rx + 1, ry, 1); setP(main, rx, ry + 1, 2);
    }
    // Brass axle hub cap
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.2) continue;
        if (d > 7.2) setP(main, CX + dx, CY + dy, 2);
        else if (Math.hypot(dx + 2.5, dy + 2.5) < 2.2) setP(main, CX + dx, CY + dy, 1);
        else setP(main, CX + dx, CY + dy, shade(CX + dx, CY + dy, 3 + (dx + dy) * 0.45));
      }
    }

    // Drop chute directly below drum
    for (let y = 98; y <= 108; y++) {
      for (let x = 61; x <= 74; x++) setP(tmp, x, y, (x >= 63 && x <= 72 && y >= 100) ? 2 : shade(x, y, 7));
    }
    stamp(main, tmp, 2);

    // Ball rolling out of spout & bouncing in catch tray (26..45)
    if (t >= 26 && t <= 45) {
      let bx = 67, by = 102;
      if (t <= 32) {
        const u = (t - 26) / 6;
        bx = 67 + u * 11;
        by = 100 + u * u * 15;
      } else if (t <= 38) {
        const u = (t - 32) / 6;
        bx = 78 + u * 6;
        by = 115 - Math.sin(u * Math.PI) * 8;
      } else if (t <= 42) {
        bx = 84; by = 115;
      } else {
        const u = (t - 42) / 3;
        bx = 84 - u * 17;
        by = 115 - Math.sin(u * Math.PI) * 5;
      }
      drawBall(bx, by);
    }

    // Right wooden axle pillar + rotating silver crank arm & knob
    for (let y = 63; y <= 107; y++) {
      for (let x = 99; x <= 110; x++) {
        setP(tmp, x, y, shade(x, y, x <= 102 ? 2.5 : x >= 108 ? 10 : 6));
      }
    }
    stamp(main, tmp, 2);

    const crankA = rot + 0.5;
    const armX = Math.round(110 + Math.cos(crankA) * 15);
    const armY = Math.round(65 + Math.sin(crankA) * 19);
    line(tmp, 105, 65, armX, armY, 1, 5);
    line(tmp, 105, 66, armX, armY + 1, 2, 1);
    // Cylindrical handle grip
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = 0; dx <= 10; dx++) {
        setP(tmp, armX + dx, armY + dy, shade(armX + dx, armY + dy, dy < -1 ? 1.5 : dy > 1 ? 12 : 8.5));
      }
    }
    stamp(main, tmp, 2);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garapon_mono;
},
function(){
const shootinggallery_mono = (() => {
  // 射的の景品棚 1bit engraving (156px, 40f loop)
  const S = 156, N = 40;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function drawCan(dst, cx, bottomY, darkTone, tilt = 0) {
    const h = Math.max(8, Math.round(28 * (1 - tilt * 0.72)));
    const w = 19;
    const x0 = cx - Math.floor(w / 2), x1 = x0 + w - 1;
    const y0 = bottomY - h + 1;
    for (let y = y0; y <= bottomY; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / (w / 2);
        let d;
        if (y <= y0 + 1) d = 0.5;
        else if (y === y0 + 2 || y === bottomY - 1) d = 14.0;
        else if (h >= 15 && y >= y0 + Math.floor(h * 0.42) && y <= y0 + Math.floor(h * 0.60)) {
          // Crisp wraparound white tin-can label band
          d = (y === y0 + Math.floor(h * 0.42) || y === y0 + Math.floor(h * 0.60)) ? 13.5 : (nx > 0.45 ? 6.5 : 0);
        } else {
          d = darkTone + nx * 4.5 + (nx < -0.55 ? -4 : 0);
        }
        setP(dst, x, y, shade(x, y, d));
      }
    }
    // Silver lip shine when knocked flat
    if (tilt > 0.45) {
      rectD(dst, x0 + 2, y0, x1 - 2, y0 + 3, (x, y) => (y === y0 + 1 ? 1 : shade(x, y, 5)));
    }
    stamp(dst, tmp, 2);
  }
  function canOn(cx, bottomY, darkTone, tilt = 0) {
    const h = Math.max(8, Math.round(28 * (1 - tilt * 0.72)));
    const w = 19;
    const x0 = cx - Math.floor(w / 2), x1 = x0 + w - 1;
    const y0 = bottomY - h + 1;
    for (let y = y0; y <= bottomY; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / (w / 2);
        let d;
        if (y <= y0 + 2) d = 1.0;
        else if (h >= 15 && y >= y0 + Math.floor(h * 0.36) && y <= y0 + Math.floor(h * 0.58)) {
          d = nx > 0.5 ? 4.5 : 0;
        } else {
          d = darkTone + nx * 4.5 + (nx < -0.55 ? -4 : 0);
        }
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    if (tilt > 0.45) {
      rectD(tmp, x0 + 2, y0, x1 - 2, y0 + 3, (x, y) => (y === y0 + 1 ? 1 : shade(x, y, 4.5)));
    }
    stamp(main, tmp, 2);
  }

  function boxOn(cx, bottomY, boxTone) {
    const x0 = cx - 10, x1 = cx + 9;
    const y0 = bottomY - 22, y1 = bottomY;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let d = boxTone;
        if (x <= x0 + 2 || y <= y0 + 1) d -= 3.5;
        else if (x >= x1 - 2 || y >= y1 - 1) d += 3.5;
        // Ribbed cross ribbon
        if (Math.abs(x - cx) <= 1 || Math.abs(y - (y0 + 8)) <= 1) d = 0.8;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    // Ribbon bow loop
    rectD(tmp, cx - 5, y0 - 3, cx - 2, y0 - 1, () => 1);
    rectD(tmp, cx + 1, y0 - 3, cx + 4, y0 - 1, () => 1);
    stamp(main, tmp, 2);
  }

  (function bakeStatic() {
    // Booth wooden frame cabinet
    rectD(tmp, 25, 34, 129, 130, () => 2);
    stamp(staticBuf, tmp, 3);

    // Side pillars with vertical wood-grain lines
    rectD(staticBuf, 26, 38, 35, 128, (x, y) => shade(x, y, x < 30 ? 3.5 : 8.0 + ((x % 3 === 0) ? 2 : 0)));
    rectD(staticBuf, 119, 38, 128, 128, (x, y) => shade(x, y, x < 123 ? 5.5 : 10.5 + ((x % 3 === 0) ? 2 : 0)));

    // Dark planked interior wall
    rectD(staticBuf, 36, 42, 118, 120, (x, y) => {
      if (y % 15 === 0) return 2;
      return shade(x, y, 13.5 + (((x + y) % 5 === 0) ? -2 : 0));
    });

    // Two thick beveled shelves
    for (const sy of [82, 120]) {
      rectD(staticBuf, 32, sy, 122, sy + 10, (x, y) => {
        if (y === sy) return 1;
        if (y <= sy + 3) return shade(x, y, 3.0);
        if (y <= sy + 7) return shade(x, y, 7.5 + ((x % 7 === 0) ? 2 : 0));
        return 2;
      });
    }
    // Lower skirt molding
    rectD(staticBuf, 23, 127, 131, 133, (x, y) => {
      if (y === 127) return 1;
      if (y >= 131) return 2;
      return shade(x, y, 6.5);
    });

    // Scalloped red-and-white striped awning
    for (let y = 21; y <= 49; y++) {
      const expand = Math.min(8, Math.floor((y - 21) * 0.55));
      const xL = 27 - expand, xR = 127 + expand;
      for (let x = xL; x <= xR; x++) {
        const phase = (x - 19) % 16;
        if (y >= 44) {
          const dx = phase - 7.5;
          const dy = y - 43;
          if (dx * dx + dy * dy > 62) continue;
        }
        const stripe = Math.floor((x - 19) / 16) % 2;
        const d = stripe === 0
          ? (y <= 25 ? 4.5 : y >= 44 ? 11.5 : 8.5)
          : (y <= 25 ? 0 : y >= 44 ? 2.5 : 0);
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(staticBuf, tmp, 3);
    // Drop shadow under scalloped awning
    rectD(staticBuf, 36, 50, 118, 53, (x, y) => shade(x, y, 15));
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Hit tilt choreography matching 16bit
    let tilt = 0, wobbleX = 0, showPop = false;
    if (t >= 8 && t <= 12) {
      tilt = (t - 8) / 4;
      showPop = t <= 10;
    } else if (t > 12 && t <= 22) {
      tilt = 1 - Math.abs(Math.sin((t - 12) * Math.PI / 5)) * 0.22 * Math.exp(-(t - 12) * 0.22);
      wobbleX = Math.round(Math.sin((t - 12) * 2.4) * 2);
    } else if (t > 22 && t <= 30) {
      const u = (t - 22) / 8;
      tilt = (1 - u) * (1 - u);
    } else if (t === 7) {
      wobbleX = -2;
    }

    // Top shelf: blue box (L), HERO red can (C), gold box (R)
    boxOn(51, 80, 9.2);
    canOn(77 + wobbleX, 80, 9.8, tilt);
    boxOn(105, 80, 4.2);

    // Lower shelf: red can (L), blue box (C), gold can (R)
    canOn(51, 118, 9.8, 0);
    boxOn(77, 118, 9.2);
    canOn(105, 118, 4.4, 0);

    // Crisp hit starburst over center target
    if (showPop) {
      const sx = 77, sy = 61;
      for (let i = -8; i <= 8; i++) {
        setP(main, sx + i, sy, 2); setP(main, sx, sy + i, 2);
        setP(main, sx + i, sy - 1, 2); setP(main, sx + i, sy + 1, 2);
        setP(main, sx - 1, sy + i, 2); setP(main, sx + 1, sy + i, 2);
      }
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 10) setP(main, sx + dx, sy + dy, 1);
        }
      }
      for (let i = -7; i <= 7; i++) {
        setP(main, sx + i, sy, 1); setP(main, sx, sy + i, 1);
      }
      for (let i = -4; i <= 4; i++) {
        setP(main, sx + i, sy + i, 1); setP(main, sx + i, sy - i, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shootinggallery_mono;
},
function(){
const skee_ball_mono = (() => {
  // スキーボール台 1bit engraving (156px, 48f loop)
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const fillPoly = (buf, pts, fn) => {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) setP(buf, x, y, fn(x, y));
      }
    }
  };
  const line = (buf, x0, y0, x1, y1, v, w = 1) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = Math.floor(w / 2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * u), cy = Math.round(y0 + (y1 - y0) * u);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) setP(buf, cx + dx, cy + dy, v);
        }
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const TX = 104, TY = 50;

  (function bakeStatic() {
    // Oblique alley body & upright rear hood
    fillPoly(tmp, [[17, 103], [59, 133], [135, 72], [135, 32], [93, 21], [17, 86]], (x, y) => shade(x, y, 12.2));
    fillPoly(tmp, [[74, 34], [112, 18], [135, 32], [135, 72], [97, 89]], (x, y) => shade(x, y, 11.8));
    stamp(staticBuf, tmp, 3);

    // Target deck outer trim housing
    fillPoly(staticBuf, [[76, 36], [112, 22], [133, 34], [133, 70], [97, 85], [76, 70]], (x, y) => shade(x, y, 8.2));
    fillPoly(staticBuf, [[80, 36], [112, 24], [129, 34], [112, 29]], () => 1);

    // Concentric tilted scoring rings on board
    for (let y = 28; y <= 76; y++) {
      for (let x = 74; x <= 130; x++) {
        const dx = (x - TX) / 22.0;
        const dy = (y - TY) / 18.5;
        const r = Math.hypot(dx, dy);
        if (r > 1.15) continue;
        let v;
        if (r > 1.02) v = shade(x, y, 9.2);
        else if (r > 0.85) v = shade(x, y, 5.2);
        else if (r > 0.68) v = 1;
        else if (r > 0.50) v = shade(x, y, 8.0);
        else if (r > 0.30) v = shade(x, y, 2.5);
        else v = 2;
        if (Math.abs(r - 0.85) < 0.032 || Math.abs(r - 0.68) < 0.032 || Math.abs(r - 0.50) < 0.032 || Math.abs(r - 0.30) < 0.032) v = 2;
        setP(staticBuf, x, y, v);
      }
    }

    // Wood-plank alley ramp leading up to target
    for (let s = 0; s <= 110; s++) {
      const u = s / 110;
      const xL = 23 + u * 57, yL = 88 - u * 27;
      const xR = 55 + u * 51, yR = 114 - u * 32;
      const steps = 40;
      for (let k = 0; k <= steps; k++) {
        const v = k / steps;
        const wx = xL + v * (xR - xL);
        const wy = yL + v * (yR - yL);
        let d = 3.0;
        if (v < 0.08 || v > 0.92) d = 8.5;
        else if (Math.abs(v - Math.round(v * 6) / 6) < 0.025) d = 9.0;
        else if (((Math.floor(v * 6)) & 1) === 0) d = 1.6;
        if (u > 0.78 && u < 0.88) d = 0; // glossy jump lip
        setP(staticBuf, wx, wy, shade(wx, wy, d));
        setP(staticBuf, wx, wy + 1, shade(wx, wy + 1, d));
      }
    }

    // Raised side bumper rails
    fillPoly(staticBuf, [[19, 86], [78, 57], [80, 62], [21, 93]], () => 1);
    fillPoly(staticBuf, [[19, 93], [78, 63], [78, 70], [19, 99]], (x, y) => shade(x, y, 11.2));
    fillPoly(staticBuf, [[57, 114], [107, 80], [110, 86], [59, 120]], () => 1);
    fillPoly(staticBuf, [[59, 120], [110, 86], [110, 95], [59, 129]], (x, y) => shade(x, y, 11.2));
    // Front kickplate face & ball return slot
    fillPoly(staticBuf, [[21, 93], [59, 120], [59, 131], [21, 103]], (x, y) => shade(x, y, 8.2));
    fillPoly(staticBuf, [[25, 101], [55, 122], [55, 127], [25, 105]], () => 2);
    line(staticBuf, 21, 93, 59, 120, 2, 2);
    line(staticBuf, 59, 120, 107, 80, 2, 1);
  })();

  function drawBall(cx, cy, r = 6) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.3) continue;
        setP(tmp, ix + dx, iy + dy, (dx + dy > 2.2) ? shade(ix + dx, iy + dy, 4.5) : 1);
      }
    }
    stamp(main, tmp, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Bullseye pulsing ring glint
    if (t >= 23 && t <= 31) {
      for (let y = TY - 10; y <= TY + 10; y++) {
        for (let x = TX - 11; x <= TX + 11; x++) {
          const r = Math.hypot((x - TX) / 10, (y - TY) / 8.8);
          if (r > 0.65 && r < 0.98 && ((x + y + t) & 1) === 0) setP(main, x, y, 1);
        }
      }
    }

    // Ball rolls up alley -> arcs into bullseye -> twinkles -> returns down side rail
    let bx = 40, by = 97, br = 6;
    if (t <= 16) {
      const u = t / 16;
      bx = 40 + u * 49;
      by = 97 - u * 27;
      br = 6;
    } else if (t <= 26) {
      const u = (t - 16) / 10;
      bx = 89 + u * 15;
      by = 70 - u * 20 - Math.sin(u * Math.PI) * 19;
      br = u > 0.7 ? 5 : 6;
    } else if (t <= 32) {
      const u = (t - 26) / 6;
      if (u < 0.35) drawBall(TX, TY, 5);
      if (t % 2 === 0) {
        for (let i = -4; i <= 4; i++) {
          setP(main, TX + i, TY - 11, 1); setP(main, TX, TY - 11 + i, 1);
        }
      }
      bx = -10;
    } else {
      const u = (t - 32) / 15;
      bx = 97 - u * 57;
      by = 82 + u * 30 - Math.abs(Math.sin(u * Math.PI * 2)) * 4;
      br = 6;
    }
    if (bx > 0) drawBall(bx, by, br);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skee_ball_mono;
},
function(){
const balloondartbooth_mono = (() => {
  // 風船割りダーツ盤 1bit engraving (152px, 36f loop)
  const S = 152, N = 36;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  (function bakeStatic() {
    // Chunky beveled wooden frame
    rectD(tmp, 19, 19, 132, 132, (x, y) => {
      if (y <= 25 || x <= 25) return shade(x, y, 2.5 + ((x % 9 === 0 || y % 9 === 0) ? 1.5 : 0));
      if (y >= 126 || x >= 126) return shade(x, y, 9.5 + ((x % 7 === 0 || y % 7 === 0) ? 2 : 0));
      return shade(x, y, 6.2);
    });
    stamp(staticBuf, tmp, 3);

    // Inner miter seams
    for (let i = 0; i <= 10; i++) {
      setP(staticBuf, 19 + i, 19 + i, 2); setP(staticBuf, 132 - i, 19 + i, 2);
      setP(staticBuf, 19 + i, 132 - i, 2); setP(staticBuf, 132 - i, 132 - i, 2);
    }
    // 4 corner brass tacks
    for (const [tx, ty] of [[25, 25], [126, 25], [25, 126], [126, 126]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) setP(staticBuf, tx + dx, ty + dy, (dx <= 0 && dy <= 0) ? 1 : 2);
        }
      }
    }

    // Dark planked board interior
    rectD(staticBuf, 29, 29, 122, 122, () => 2);
    rectD(staticBuf, 32, 32, 119, 119, (x, y) => {
      if (y === 61 || y === 90) return 2;
      if (y === 62 || y === 91) return 1; // crisp plank edge glint
      const shadeBase = (y < 38 || x < 38) ? 11.2 : (y > 113 || x > 113 ? 14.5 : 13.0);
      return shade(x, y, shadeBase + (((x + y) % 7 === 0) ? -1.5 : 0));
    });
  })();

  // Different 1-bit tones for red, sky blue, pink, and center bright yellow!
  const tones = [9.5, 4.0, 6.2, 6.2, 1.0, 9.5, 4.0, 9.5, 6.2];

  function drawBalloon(cx, cy, scale, baseTone) {
    const rx = 11.4 * scale, ry = 13.1 * scale;
    if (rx < 2.2) return;
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 3; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const ex = dx / rx;
        const ey = (dy + (dy > 0 ? 0.45 : 0)) / ry;
        const d = ex * ex + ey * ey;
        if (d > 1.0) continue;
        // Glossy crescent highlight top-left + curved shade bottom-right
        if (Math.hypot(dx + rx * 0.36, dy + ry * 0.38) < Math.max(1.8, rx * 0.28)) {
          setP(tmp, cx + dx, cy + dy, 1);
          continue;
        }
        const dens = baseTone + (ex + ey) * 3.8 + (d > 0.72 && dy > 0 ? 3.5 : 0);
        setP(tmp, cx + dx, cy + dy, shade(cx + dx, cy + dy, dens));
      }
    }
    // Tied knot
    if (scale > 0.45) {
      const ky = Math.round(cy + ry + 1);
      rectD(tmp, cx - 2, ky, cx + 2, ky + 2, () => 2);
      setP(tmp, cx, ky, 1);
    }
    stamp(main, tmp, 2);
  }

  function drawPop(cx, cy, age) {
    const rad = age === 0 ? 17 : age === 1 ? 21 : 15;
    if (age <= 1) {
      // Bold jagged 8-point starburst with crisp black outline & white interior
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + age * 0.15;
        const len = i % 2 === 0 ? rad : rad * 0.62;
        for (let s = 0; s <= len; s++) {
          const px = cx + Math.cos(a) * s, py = cy + Math.sin(a) * s;
          setP(tmp, px, py, 1);
          setP(tmp, px + 1, py, 1); setP(tmp, px, py + 1, 1);
        }
      }
      if (age === 0) {
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -6; dx <= 6; dx++) {
            if (dx * dx + dy * dy <= 38) setP(tmp, cx + dx, cy + dy, 1);
          }
        }
      }
      stamp(main, tmp, 2);
    }
    // Scattered balloon shreds
    const dist = 8 + age * 4.5;
    const angles = [0.4, 1.3, 2.3, 3.6, 4.9, 5.7];
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const sx = cx + Math.cos(a) * dist;
      const sy = cy + Math.sin(a) * dist + age * 1.2;
      rectD(tmp, sx - 1, sy - 1, sx + 1, sy + 1, () => 1);
    }
    stamp(main, tmp, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let centerScale = 1.0, popAge = -1;
    if (t >= 7 && t <= 11) centerScale = 1.0 + (t - 7) * 0.06;
    else if (t >= 12 && t <= 17) { centerScale = 0; popAge = t - 12; }
    else if (t >= 18 && t <= 22) centerScale = 0;
    else if (t >= 23 && t <= 29) {
      const u = (t - 23) / 6;
      centerScale = 0.25 + u * 0.82 - (u > 0.7 ? (u - 0.7) * 0.22 : 0);
    }

    const cols = [49, 76, 103];
    const rows = [49, 74, 99];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const bob = Math.round(Math.sin((t / N) * Math.PI * 2 + idx * 0.8) * 1.4);
        const cx = cols[c], cy = rows[r] + bob;
        if (idx === 4) {
          // Small peg tack hole on board
          rectD(main, 74, 72, 77, 75, (x, y) => (x === 75 && y === 73 ? 1 : 2));
          if (centerScale > 0) drawBalloon(cx, cy, centerScale, tones[idx]);
          else if (popAge >= 0) drawPop(76, 74, popAge);
        } else {
          drawBalloon(cx, cy, 0.94, tones[idx]);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balloondartbooth_mono;
},
function(){
const teacupride_mono = (() => {
  // 回転ティーカップ遊具 1bit engraving (156px, 36f loop)
  const S = 156, N = 36;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const spin = (t / N) * Math.PI * 2;
    const tilt = Math.sin(spin * 2) * 3.2;
    const CX = 78;

    // Round rotating turntable base platform
    for (let y = 92; y <= 134; y++) {
      for (let x = 22; x <= 134; x++) {
        const dBot = Math.hypot((x - CX) / 53.5, (y - 115.0) / 18.0);
        const dTop = Math.hypot((x - CX) / 53.5, (y - 107.5) / 17.0);
        if (dBot <= 1.0 || dTop <= 1.0) {
          let d;
          if (dTop <= 1.0) {
            if (dTop > 0.85) d = 1.0; // bright outer rim ring
            else if (dTop > 0.72) d = 7.5;
            else d = 3.5 + (x - CX) * 0.03;
          } else {
            d = 11.2 + (y > 120 ? 2 : 0);
          }
          setP(tmp, x, y, shade(x, y, d));
        }
      }
    }
    stamp(main, tmp, 3);

    // Chasing rim bulbs along turntable skirt
    for (let i = 0; i < 6; i++) {
      const a = spin + i * (Math.PI / 3);
      if (Math.sin(a) > -0.25) {
        const lx = Math.round(CX + Math.cos(a) * 48);
        const ly = Math.round(112 + Math.sin(a) * 13.5);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 5) setP(main, lx + dx, ly + dy, 1);
          }
        }
      }
    }

    const handleA = spin + 0.3;
    const hCos = Math.cos(handleA), hSin = Math.sin(handleA);
    function drawHandle() {
      const hx = CX + hCos * 38;
      const hy = 74 + hSin * 5 + tilt * hCos * 0.5;
      const side = hCos >= 0 ? 1 : -1;
      for (let a = -Math.PI * 0.48; a <= Math.PI * 0.48; a += 0.08) {
        const ox = hx + Math.cos(a) * 14 * side;
        const oy = hy + Math.sin(a) * 18;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 10.5) {
              setP(tmp, ox + dx, oy + dy, shade(ox + dx, oy + dy, dy < 0 ? 1.2 : 8.2));
            }
          }
        }
      }
      stamp(main, tmp, 2);
    }

    if (hSin < 0) drawHandle();

    // Rounded porcelain teacup body with scrolling 5-petal flowers
    const topY = 48 + tilt * 0.3;
    const botY = 105;
    for (let y = Math.round(topY); y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const hw = 41.0 * Math.sqrt(Math.max(0.18, 1 - Math.pow(v, 1.85) * 0.62));
      const tiltShift = Math.round(tilt * (0.5 - v));
      for (let x = Math.round(CX - hw) + tiltShift; x <= Math.round(CX + hw) + tiltShift; x++) {
        const nx = (x - (CX + tiltShift)) / Math.max(1, hw);
        let d = 1.0 + Math.max(0, nx + 0.15) * 5.2;
        if (nx < -0.45) d = 0; // crisp sunlit porcelain left side
        if (v > 0.86) d = 8.2 + (nx > 0.2 ? 3 : 0); // pink base band
        else if (v < 0.08) d = nx > 0.35 ? 7 : 2;
        // Scrolling engraved flowers wrapped around cylinder
        const theta = Math.asin(Math.max(-1, Math.min(1, nx))) + spin;
        const wrap = ((theta / (Math.PI * 2) * 5) % 1 + 1) % 1;
        if (v > 0.24 && v < 0.74) {
          const fu = (wrap - 0.5);
          const fv = (v - 0.49) / 0.24;
          const fd = Math.hypot(fu * 2.1, fv * 1.05);
          if (fd < 0.22) d = 0; // crisp white center stamen
          else if (fd < 0.80) {
            const pAng = Math.atan2(fv, fu * 2.1);
            const petals = 0.60 + 0.20 * Math.abs(Math.cos(pAng * 2.5));
            if (fd < petals) d = (fd > petals - 0.13 || fd < 0.29) ? 16 : 6.2;
          }
          if (Math.abs(wrap - 0.05) < 0.045 && Math.abs(v - 0.50) < 0.045) d = 10;
        }
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 3);

    // Inner hollow oval opening
    const cupCx = CX + Math.round(tilt * 0.45);
    const rimY = Math.round(topY) + 2;
    for (let y = rimY - 14; y <= rimY + 14; y++) {
      for (let x = cupCx - 40; x <= cupCx + 40; x++) {
        const d = Math.hypot((x - cupCx) / 39.5, (y - rimY) / 13.0);
        if (d > 1.0) continue;
        if (d > 0.88) setP(main, x, y, shade(x, y, y < rimY ? 0 : 2.5));
        else if (d > 0.80) setP(main, x, y, 2);
        else setP(main, x, y, shade(x, y, y < rimY ? 10.5 : 5.2));
      }
    }

    // Center steering pole + round spinning steering wheel
    for (let y = rimY - 17; y <= rimY + 2; y++) {
      setP(main, cupCx - 3, y, 2);
      setP(main, cupCx - 2, y, 1); setP(main, cupCx - 1, y, 1);
      setP(main, cupCx, y, shade(cupCx, y, 6));
      setP(main, cupCx + 1, y, 2); setP(main, cupCx + 2, y, 2);
    }
    const wy = rimY - 17;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx / 14.5, dy / 5.5);
        if (d <= 1.0 && d >= 0.42) setP(tmp, cupCx + dx, wy + dy, shade(cupCx + dx, wy + dy, dy < 0 ? 0.5 : 5.5));
      }
    }
    for (let i = 0; i < 3; i++) {
      const sa = spin * 2 + i * (Math.PI * 2 / 3);
      const ex = cupCx + Math.cos(sa) * 12, ey = wy + Math.sin(sa) * 4.5;
      for (let s = 0; s <= 10; s++) {
        const u = s / 10;
        setP(tmp, cupCx + (ex - cupCx) * u, wy + (ey - wy) * u, 1);
      }
    }
    stamp(main, tmp, 2);

    if (hSin >= 0) drawHandle();

    // Rim sparkle chasing around edge
    const sparkA = spin + 1.1;
    if (Math.sin(sparkA) > -0.3) {
      const spx = Math.round(cupCx + Math.cos(sparkA) * 38);
      const spy = Math.round(rimY + Math.sin(sparkA) * 11.5);
      for (let i = -5; i <= 5; i++) {
        setP(main, spx + i, spy, 2); setP(main, spx, spy + i, 2);
        setP(main, spx + i, spy - 1, 2); setP(main, spx + i, spy + 1, 2);
      }
      for (let i = -4; i <= 4; i++) {
        setP(main, spx + i, spy, 1); setP(main, spx, spy + i, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teacupride_mono;
},
function(){
const pirateshipride_mono = (() => {
  // バイキング海賊船遊具 1bit engraving (156px, 48f loop)
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const line = (buf, x0, y0, x1, y1, v, w = 1) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = Math.floor(w / 2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * u), cy = Math.round(y0 + (y1 - y0) * u);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) setP(buf, cx + dx, cy + dy, v);
        }
      }
    }
  };
  const thickLine = (buf, x0, y0, x1, y1, r, fn) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.4) {
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            setP(buf, x, y, fn(x, y, dx, dy));
          }
        }
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const pivX = 78, pivY = 34, L = 66;

  // Bake static ground plinth & red A-frame tower legs
  (function bakeStatic() {
    for (let y = 122; y <= 134; y++) {
      for (let x = 27; x <= 129; x++) {
        setP(tmp, x, y, shade(x, y, y <= 124 ? 1.5 : y >= 131 ? 14 : 9.5));
      }
    }
    stamp(staticBuf, tmp, 3);

    thickLine(tmp, pivX, pivY, 38, 123, 4.2, (x, y, dx) => shade(x, y, dx < -1 ? 1.5 : 8.5));
    thickLine(tmp, pivX, pivY, 118, 123, 4.2, (x, y, dx) => shade(x, y, dx < -1 ? 4.5 : 10.5));
    stamp(staticBuf, tmp, 2);
  })();

  function shipPixel(lx, ly, sx, sy) {
    const ax = Math.abs(lx);
    if (ax > 43) return 0;
    let topEdge = -9.5;
    if (ax > 23) topEdge = -9.5 - Math.pow((ax - 23) / 20, 1.35) * 19.5;
    const botEdge = 17.5 - Math.pow(ax / 43, 1.85) * 34.0;
    if (ly < topEdge || ly > botEdge) return 0;

    // Decorative prow/stern finials
    if (ax > 36) return shade(sx, sy, ly < topEdge + 5 ? 0 : 4.5);
    // Bright top gunwale rim
    if (ly < topEdge + 3.5) return shade(sx, sy, lx < 0 ? 0 : 3.5);
    if (ly < topEdge + 5.5) return 2;
    // Deep keel shadow
    if (ly > botEdge - 3.8) return shade(sx, sy, 13.5);
    // Hull plank seams
    if (Math.abs(ly - 2.0) < 1.1 || Math.abs(ly - 8.8) < 1.1) return 2;
    // Round shields along upper waist
    if (ax < 29 && Math.abs(ly + 1.0) < 3.0) {
      const m = ((ax + 5.5) % 11) - 5.5;
      const sd = Math.hypot(m, ly + 1.0);
      if (sd < 3.2 && sd > 2.2) return 2;
      if (sd <= 2.2) return shade(sx, sy, sd < 0.8 ? 2 : 0);
    }
    return shade(sx, sy, ly < 4.5 ? 5.2 : 9.2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Smooth pendulum swing matching 16bit amplitude
    const theta = 0.62 * Math.sin((t / N) * Math.PI * 2);
    const cosT = Math.cos(theta), sinT = Math.sin(theta);

    // Suspension arms + cross bar
    const hLx = pivX + (-19) * cosT - (L - 6) * sinT;
    const hLy = pivY + (-19) * sinT + (L - 6) * cosT;
    const hRx = pivX + (19) * cosT - (L - 6) * sinT;
    const hRy = pivY + (19) * sinT + (L - 6) * cosT;
    line(tmp, pivX, pivY, hLx, hLy, 1, 3);
    line(tmp, pivX, pivY, hRx, hRy, 1, 3);
    const mLx = pivX + (-12) * cosT - 42 * sinT;
    const mLy = pivY + (-12) * sinT + 42 * cosT;
    const mRx = pivX + (12) * cosT - 42 * sinT;
    const mRy = pivY + (12) * sinT + 42 * cosT;
    line(tmp, mLx, mLy, mRx, mRy, 1, 3);
    stamp(main, tmp, 2);

    // Inverse-mapped crisp rotated Viking ship
    const shipCx = pivX - L * sinT;
    const shipCy = pivY + L * cosT;
    for (let y = Math.floor(shipCy - 50); y <= Math.ceil(shipCy + 50); y++) {
      for (let x = Math.floor(shipCx - 54); x <= Math.ceil(shipCx + 54); x++) {
        const dx = x - pivX, dy = y - pivY;
        const lx = dx * cosT + dy * sinT;
        const ly = -dx * sinT + dy * cosT - L;
        const v = shipPixel(lx, ly, x, y);
        if (v) setP(tmp, x, y, v);
      }
    }
    stamp(main, tmp, 3);

    // Top circular pivot hub wheel
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.2) continue;
        if (d > 7.2) setP(tmp, pivX + dx, pivY + dy, shade(pivX + dx, pivY + dy, 8.5));
        else if (Math.hypot(dx + 2.5, dy + 2.5) < 2.2) setP(tmp, pivX + dx, pivY + dy, 1);
        else setP(tmp, pivX + dx, pivY + dy, shade(pivX + dx, pivY + dy, 3.2));
      }
    }
    stamp(main, tmp, 2);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pirateshipride_mono;
},
function(){
const droptower_mono = (() => {
  // フリーフォール塔 1bit engraving (156px, 48f loop)
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const line = (buf, x0, y0, x1, y1, v, w = 1) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = Math.floor(w / 2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * u), cy = Math.round(y0 + (y1 - y0) * u);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) setP(buf, cx + dx, cy + dy, v);
        }
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const CX = 78;

  (function bakeStatic() {
    // Pedestal base platform
    rectD(tmp, 39, 126, 117, 137, (x, y) => shade(x, y, y <= 128 ? 2 : 12));
    rectD(tmp, 46, 119, 110, 126, (x, y) => shade(x, y, y <= 121 ? 1 : 9));
    stamp(staticBuf, tmp, 3);
    rectD(staticBuf, 50, 129, 106, 133, (x, y) => shade(x, y, (x % 8 < 4) ? 5 : 10));

    // Core dark guide shaft + alternating red/white steel lattice rails
    rectD(tmp, 72, 30, 84, 121, (x, y) => shade(x, y, 13.5));
    for (let y = 29; y <= 121; y++) {
      const seg = Math.floor((y - 29) / 15) % 2;
      const dL = seg === 0 ? 7.5 : 0.8;
      const dR = seg === 0 ? 11.5 : 3.2;
      for (let x = 63; x <= 67; x++) setP(tmp, x, y, shade(x, y, dL));
      for (let x = 89; x <= 93; x++) setP(tmp, x, y, shade(x, y, dR));
      if ((y - 29) % 15 <= 1) {
        rectD(tmp, 63, y, 93, y, (x, yy) => shade(x, yy, seg === 0 ? 9 : 1.5));
      }
    }
    // Crisp X cross-bracing per lattice bay
    for (let b = 0; b < 6; b++) {
      const y0 = 30 + b * 15;
      const v = b % 2 === 0 ? 2 : 1;
      line(tmp, 66, y0, 90, y0 + 13, 2, 3);
      line(tmp, 90, y0, 66, y0 + 13, 2, 3);
      if (v === 1) {
        line(tmp, 66, y0, 90, y0 + 13, 1, 1);
        line(tmp, 90, y0, 66, y0 + 13, 1, 1);
      }
    }
    stamp(staticBuf, tmp, 2);

    // Domed striped crown cap & spire
    for (let y = 16; y <= 29; y++) {
      const half = Math.round(y < 21 ? 6 + (y - 16) * 4.2 : 21 - (y - 21) * 0.9);
      for (let x = CX - half; x <= CX + half; x++) {
        const stripe = Math.floor((x - CX + 22) / 8) % 2;
        setP(tmp, x, y, shade(x, y, stripe === 0 ? 8.5 : 0.8));
      }
    }
    rectD(tmp, CX - 1, 12, CX + 1, 16, () => 1);
    stamp(staticBuf, tmp, 2);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Beacon twinkle at top hold
    if (t >= 24 && t <= 31 && (t % 2 === 0)) {
      for (let i = -5; i <= 5; i++) {
        setP(main, CX + i, 11, 2); setP(main, CX, 11 + i, 2);
      }
      for (let i = -4; i <= 4; i++) {
        setP(main, CX + i, 11, 1); setP(main, CX, 11 + i, 1);
      }
    }

    // Seat ring motion: climb 0..23, pause 24..31, free-fall 32..38, bounce 39..47
    const botY = 111, topY = 42;
    let ringY = botY, dropping = false;
    if (t <= 23) ringY = botY - (t / 23) * (botY - topY);
    else if (t <= 31) ringY = topY;
    else if (t <= 38) {
      const u = (t - 32) / 6;
      ringY = topY + u * u * (botY - topY);
      dropping = u > 0.25;
    } else {
      const u = (t - 38) / 9;
      ringY = botY - Math.sin(u * Math.PI) * 7.5 * (1 - u);
    }
    const ry = Math.round(ringY);

    // Wind streaks during rapid drop
    if (dropping) {
      for (const [sx, len] of [[44, 28], [55, 20], [101, 20], [112, 28]]) {
        line(main, sx, Math.max(32, ry - len), sx, ry - 8, 2, 3);
        line(main, sx, Math.max(33, ry - len + 1), sx, ry - 9, 1, 1);
      }
    }

    // Back rim of seat ring
    for (let dx = -31; dx <= 31; dx++) {
      const dy = Math.round(-Math.sqrt(Math.max(0, 1 - (dx / 31) ** 2)) * 5);
      if (Math.abs(dx) > 15) setP(tmp, CX + dx, ry + dy - 2, shade(CX + dx, ry + dy, 9));
    }
    stamp(main, tmp, 2);

    // Main circular seat ring body
    for (let y = ry - 4; y <= ry + 9; y++) {
      for (let x = CX - 36; x <= CX + 36; x++) {
        const dx = (x - CX) / 36.0;
        const dy = (y - (ry + 2)) / 8.0;
        if (dx * dx + dy * dy > 1.0) continue;
        const d = (y <= ry - 2 || x < CX - 20) ? 0 : (y >= ry + 6 || x > CX + 20 ? 5.5 : 1.5);
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    // 5 vertical red harness seats along front ring
    for (const sx of [-23, -12, 0, 12, 23]) {
      rectD(tmp, CX + sx - 3, ry - 7, CX + sx + 3, ry + 3, (x, y) => {
        if (x === CX + sx - 3 || x === CX + sx + 3 || y === ry - 7 || y === ry + 3) return 2;
        return shade(x, y, x < CX + sx ? 6.5 : 10.5);
      });
    }
    stamp(main, tmp, 2);

    // Crisp specular shine on ring front
    rectD(main, CX - 20, ry + 4, CX - 14, ry + 5, () => 1);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return droptower_mono;
}
]);
