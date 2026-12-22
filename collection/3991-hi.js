window.pixelBatch("3991-hi",[
function(){
const pour_over_dripper_hi = (() => {
  // コーヒードリッパー 12fps・36コマ
  const S = 164, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1f161a"), outM = hex("#382830"), outL = hex("#5a444f");
  const whiteRamp = [hex("#9aa9c4"), hex("#bcc9de"), hex("#d8e2f0"), hex("#eef3fa"), hex("#ffffff")];
  const glassRamp = [hex("#88aec9"), hex("#b5d2e6"), hex("#dff0fb"), hex("#ffffff")];
  const filterRamp = [hex("#6d4320"), hex("#966032"), hex("#be824c"), hex("#daa46e"), hex("#ecc292")];
  const cofRamp = [hex("#160a06"), hex("#2e160e"), hex("#522818"), hex("#804226")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy, idx = y * S + x;
          if (occ) occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const cx = 75;

  // 1) Glass server handle extending right
  for (let y = 94; y <= 130; y++) {
    const ny = (y - 112) / 18;
    const hx = Math.round(116 + 18 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
    for (let x = 106; x <= hx; x++) {
      if (Math.hypot((x - 114) / 10.6, (y - 112) / 11.4) < 1.0) continue;
      const idx = y * S + x; occ[idx] = 1;
      baseBuf[idx] = shade(glassRamp, (y > 122 || x > hx - 4) ? 0.14 : y < 100 ? 0.96 : 0.58, x, y, 0.22);
    }
  }

  // 2) Round clear glass coffee server below
  for (let y = 82; y <= 142; y++) {
    let hw;
    if (y <= 89) hw = 24;
    else {
      const v = (y - 89) / 53;
      hw = Math.round(24 + 23 * Math.sin(v * Math.PI * 0.85));
      if (y > 133) hw = Math.max(19, hw - (y - 133) * 4);
    }
    for (let dx = -hw; dx <= hw; dx++) {
      const u = dx / Math.max(1, hw), idx = y * S + (cx + dx); occ[idx] = 1;
      if (y >= 111) {
        baseBuf[idx] = y >= 137 ? glassRamp[0] : shade(cofRamp, u < -0.50 ? 0.72 : u < -0.25 ? 0.34 : 0.08, cx + dx, y, 0.26);
      } else {
        baseBuf[idx] = shade(glassRamp, u > 0.65 ? 0.22 : u < -0.52 ? 0.94 : 0.60, cx + dx, y, 0.24);
      }
    }
  }
  // Curved white glass reflection streak on left server wall
  for (let y = 97; y <= 130; y++) {
    const v = (y - 89) / 53;
    const hw = Math.round(24 + 23 * Math.sin(v * Math.PI * 0.85));
    baseBuf[y * S + (cx - hw + 6)] = glassRamp[3];
    baseBuf[y * S + (cx - hw + 7)] = glassRamp[3];
  }

  // 3) Brown folded cone paper filter peeking inside top of dripper
  for (let y = 22; y <= 41; y++) {
    const hw = 34 - Math.round((y - 22) * 0.3);
    for (let dx = -hw; dx <= hw; dx++) {
      const idx = y * S + (cx + dx); occ[idx] = 1;
      let v = 0.56 - (dx / hw) * 0.26;
      if (Math.abs(dx - 19) < 4) v = 0.24;
      baseBuf[idx] = shade(filterRamp, v, cx + dx, y, 0.28);
    }
  }
  paintEll(baseBuf, occ, cx, 24, 29, 7, (x, y, dx, dy) => shade(cofRamp, dy > 0 ? 0.16 : 0.58, x, y, 0.26));

  // 4) White ceramic fluted conical dripper + ear handle + wide flange collar
  for (let y = 48; y <= 70; y++) {
    for (let x = 106; x <= 123; x++) {
      if (x >= 109 && x <= 116 && y >= 53 && y <= 65) continue;
      const idx = y * S + x; occ[idx] = 1;
      baseBuf[idx] = shade(whiteRamp, (y > 62 || x > 118) ? 0.25 : 0.88, x, y, 0.22);
    }
  }
  for (let y = 36; y <= 75; y++) {
    const v = (y - 36) / 39;
    const hw = Math.round(39 - v * 27);
    for (let dx = -hw; dx <= hw; dx++) {
      const u = dx / Math.max(1, hw), idx = y * S + (cx + dx); occ[idx] = 1;
      const rib = Math.sin(u * 10 + v * 2.2) * 0.16;
      baseBuf[idx] = shade(whiteRamp, 0.78 - u * 0.36 + rib - (y >= 73 ? 0.28 : 0), cx + dx, y, 0.26);
    }
  }
  for (let dy = 0; dy <= 6; dy++) {
    for (let dx = -36; dx <= 36; dx++) {
      const idx = (75 + dy) * S + (cx + dx); occ[idx] = 1;
      baseBuf[idx] = dy <= 2 ? whiteRamp[4] : dy <= 4 ? whiteRamp[2] : whiteRamp[0];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const splashPhase = t % 18;
    buf.set(baseBuf);
    data.fill(0);

    // Coffee surface ellipse + animated expanding ripple ring on drip impact
    paintEll(buf, null, cx, 111, 41, 10, (x, y, dx, dy, d) => {
      let lv = 0.14;
      if (splashPhase >= 11 && splashPhase <= 17) {
        const rr = ((splashPhase - 11) / 6) * 26;
        if (Math.abs(Math.hypot(dx, dy * 2.8) - rr) < 2.4) lv = 0.85;
      } else if (d > 0.78) lv = 0.56;
      return shade(cofRamp, lv, x, y, 0.22);
    });

    // Falling dark coffee drop from dripper tip into server
    if (splashPhase < 12) {
      const dropY = Math.round(82 + (splashPhase / 11) * 27);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx / 5 + dy * dy / 10 <= 1) {
          buf[(dropY + dy) * S + (cx + dx)] = (dx === -1 && dy === 0) ? cofRamp[3] : cofRamp[0];
        }
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 116 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pour_over_dripper_hi;
},
function(){
const french_press_hi = (() => {
  // フレンチプレス 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#18151d"), outM = hex("#2c2a36"), outL = hex("#505062");
  const handleRamp = [hex("#1f202a"), hex("#343844"), hex("#525868"), hex("#767e92")];
  const silverRamp = [hex("#6d7d96"), hex("#96a6bf"), hex("#c2cfe2"), hex("#e4ecf6"), hex("#ffffff")];
  const glassRamp = [hex("#88aec9"), hex("#b8d4e8"), hex("#e0f0fb"), hex("#ffffff")];
  const cofRamp = [hex("#34180c"), hex("#592c16"), hex("#824624"), hex("#b26b36")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy, idx = y * S + x;
          occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx = 70, xL = 39, xR = 101, yTop = 58, yBot = 137;

  // 1) Matte black curved side handle on right
  for (let y = 63; y <= 123; y++) {
    const ny = (y - 93) / 30;
    const hx = Math.round(xR + 27 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
    for (let x = xR; x <= hx; x++) {
      if (Math.hypot((x - (xR + 5)) / 13.5, (y - 93) / 21.2) < 1.0) continue;
      const idx = y * S + x; baseOcc[idx] = 1;
      baseBuf[idx] = shade(handleRamp, (x < hx - 5 && y < 82) ? 0.72 : 0.20, x, y, 0.22);
    }
  }

  // 2) Silver pouring spout lip on upper-left
  for (let y = 53; y <= 65; y++) {
    for (let x = xL - 10; x <= xL + 2; x++) {
      if (x < xL - 10 + (y - 53)) continue;
      const idx = y * S + x; baseOcc[idx] = 1;
      baseBuf[idx] = shade(silverRamp, y <= 56 ? 0.92 : 0.56, x, y, 0.2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const press = Math.round((Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 15);
    buf.set(baseBuf);
    occ.set(baseOcc);
    data.fill(0);

    // 3) Plunger shaft & round knob protruding above domed lid
    const knobY = 22 + press;
    for (let y = knobY + 7; y <= 53; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        const idx = y * S + (cx + dx); occ[idx] = 1;
        buf[idx] = dx < 0 ? silverRamp[4] : dx > 0 ? silverRamp[0] : silverRamp[2];
      }
    }
    paintEll(buf, occ, cx, knobY + 4, 10, 10, (x, y, dx, dy, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      return shade(silverRamp, 0.22 + 0.70 * z - dx * 0.04 - dy * 0.05, x, y, 0.22);
    });

    // 4) Clear glass cylindrical carafe with deep brown coffee & sinking mesh disc
    const meshY = 82 + press;
    for (let y = yTop; y <= yBot; y++) {
      for (let x = xL; x <= xR; x++) {
        const u = (x - xL) / (xR - xL), idx = y * S + x; occ[idx] = 1;
        const surfY = 75 + Math.sin(ph + u * 5.0) * 2.0;
        if (y < surfY) {
          buf[idx] = shade(glassRamp, 0.68 - u * 0.52 + (u < 0.25 ? 0.22 : 0), x, y, 0.22);
        } else {
          let lv = 0.44 - u * 0.36;
          if (Math.abs(y - surfY) < 2.2) lv = 0.94;
          else if (u < 0.36 && y < yBot - 12) lv += 0.16;
          buf[idx] = shade(cofRamp, lv, x, y, 0.28);
          if (Math.abs(x - cx) <= 2 && y < meshY) {
            buf[idx] = x < cx ? silverRamp[4] : x > cx ? silverRamp[0] : silverRamp[2];
          }
          if (Math.abs(y - meshY) <= 3) {
            buf[idx] = y === meshY - 3 ? silverRamp[4] : ((x & 2) === 0 && Math.abs(y - meshY) <= 1 ? silverRamp[0] : silverRamp[2]);
          }
        }
      }
    }

    // 5) Metallic silver frame cage: lid, collar, struts & base skirt
    for (let y = yTop - 7; y <= yTop + 3; y++) {
      for (let x = xL - 3; x <= xR + 3; x++) {
        const idx = y * S + x; occ[idx] = 1;
        buf[idx] = shade(silverRamp, 0.88 - ((x - xL) / (xR - xL)) * 0.68, x, y, 0.24);
      }
    }
    paintEll(buf, occ, cx, yTop - 7, 32, 9, (x, y, dx, dy) => shade(silverRamp, 0.72 - dx * 0.015 - dy * 0.03, x, y, 0.24));
    for (let y = yTop; y <= yBot; y++) {
      for (const sx of [xL - 3, xL - 2, xL - 1, xR + 1, xR + 2, xR + 3]) {
        occ[y * S + sx] = 1;
        buf[y * S + sx] = sx < cx ? (sx === xL - 3 ? silverRamp[4] : silverRamp[2]) : (sx === xR + 3 ? silverRamp[0] : silverRamp[2]);
      }
    }
    for (let y = yBot - 12; y <= yBot + 5; y++) {
      const flare = y >= yBot ? 3 : 0;
      for (let x = xL - 3 - flare; x <= xR + 3 + flare; x++) {
        const idx = y * S + x; occ[idx] = 1;
        buf[idx] = shade(silverRamp, 0.86 - ((x - xL) / (xR - xL)) * 0.68 - (y > yBot ? 0.24 : 0), x, y, 0.24);
      }
    }

    // Left glass vertical specular streak
    for (let y = yTop + 7; y <= yBot - 16; y++) {
      buf[y * S + (xL + 9)] = glassRamp[3];
      buf[y * S + (xL + 10)] = glassRamp[3];
      if ((y & 1) === 0) buf[y * S + (xL + 11)] = glassRamp[2];
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 116 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return french_press_hi;
},
function(){
const moka_pot_hi = (() => {
  // マキネッタ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#161620"), outM = hex("#2c2d3d"), outL = hex("#51556a");
  const handleRamp = [hex("#1f202a"), hex("#343844"), hex("#525868"), hex("#767e92")];
  const silverRamp = [hex("#5c6b82"), hex("#8293ad"), hex("#aab9d0"), hex("#cfdced"), hex("#eef4fc"), hex("#ffffff")];
  const brassHi = hex("#f0cf72"), brassLo = hex("#a47e28");
  const steamW = hex("#ffffff"), steamE = hex("#d4e0f0");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const baseOcc = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);
  const cx = 75;

  function facetLevel(u, gleam) {
    if (u < -0.34) return gleam === 0 ? 0.94 : 0.72;
    if (u < 0.34) return gleam === 1 ? 0.74 : 0.44;
    return gleam === 2 ? 0.52 : 0.16;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gleamFacet = Math.floor((t / N) * 4) % 4;
    buf.fill(0); baseOcc.fill(0); fx.fill(0); data.fill(0);

    // 1) Angled triangular silver pouring spout on upper-left
    for (let y = 51; y <= 75; y++) {
      const reach = Math.round(15 - (y - 51) * 0.56);
      for (let x = cx - 34 - reach; x <= cx - 29; x++) {
        const idx = y * S + x; baseOcc[idx] = 1;
        buf[idx] = shade(silverRamp, y <= 56 ? 0.96 : 0.68, x, y, 0.2);
      }
    }

    // 2) Curved matte-black geometric side handle on right
    for (let y = 53; y <= 111; y++) {
      const outer = y < 65 ? 36 + (y - 53) * 1.4 : y < 92 ? 53 : 53 - (y - 92) * 1.1;
      const inner = y < 68 ? 31 : y < 92 ? 41 : 41 - (y - 92) * 0.9;
      for (let x = cx + Math.round(inner); x <= cx + Math.round(outer); x++) {
        if (y >= 63 && y <= 104 && x < cx + Math.round(inner) + 2) continue;
        const idx = y * S + x; baseOcc[idx] = 1;
        buf[idx] = shade(handleRamp, (y < 64 || x > cx + Math.round(outer) - 6) ? 0.68 : 0.20, x, y, 0.22);
      }
    }

    // 3) Black top finial knob
    for (let y = 26; y <= 41; y++) {
      const hw = y <= 34 ? 10 : 7;
      for (let dx = -hw; dx <= hw; dx++) {
        const idx = y * S + (cx + dx); baseOcc[idx] = 1;
        buf[idx] = shade(handleRamp, dx < 0 && y < 34 ? 0.72 : 0.22, cx + dx, y, 0.2);
      }
    }

    // 4) Hinged faceted silver lid dome
    for (let y = 41; y <= 51; y++) {
      const hw = Math.round(10 + (y - 41) * 2.6);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw), idx = y * S + (cx + dx); baseOcc[idx] = 1;
        buf[idx] = y <= 42 ? silverRamp[5] : shade(silverRamp, facetLevel(u, gleamFacet), cx + dx, y, 0.26);
      }
    }
    for (let dx = -36; dx <= 36; dx++) { buf[52 * S + (cx + dx)] = outD; baseOcc[52 * S + (cx + dx)] = 1; }

    // 5) Upper octagonal flared silver brewing chamber
    for (let y = 53; y <= 92; y++) {
      const v = (y - 53) / 39;
      const hw = Math.round(36 - v * 11);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw), idx = y * S + (cx + dx); baseOcc[idx] = 1;
        let lv = facetLevel(u, gleamFacet) + (v < 0.12 ? 0.08 : -v * 0.08);
        if (Math.abs(u + 0.34) < 0.045 || Math.abs(u - 0.34) < 0.045) lv = 0.06;
        else if (Math.abs(u + 0.39) < 0.035) lv = 0.99;
        buf[idx] = shade(silverRamp, lv, cx + dx, y, 0.28);
      }
    }

    // 6) Pinched narrow dark metallic waist collar
    for (let y = 93; y <= 96; y++) {
      for (let dx = -27; dx <= 27; dx++) {
        const idx = y * S + (cx + dx); baseOcc[idx] = 1;
        buf[idx] = y >= 95 ? outD : silverRamp[0];
      }
    }

    // 7) Flared octagonal lower boiler base (no stove)
    for (let y = 97; y <= 140; y++) {
      const v = (y - 97) / 43;
      const hw = Math.round(27 + v * 13);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw), idx = y * S + (cx + dx); baseOcc[idx] = 1;
        let lv = facetLevel(u, gleamFacet) - (y > 136 ? 0.28 : 0);
        if (Math.abs(u + 0.34) < 0.045 || Math.abs(u - 0.34) < 0.045) lv = 0.06;
        else if (Math.abs(u + 0.39) < 0.035) lv = 0.99;
        buf[idx] = shade(silverRamp, lv, cx + dx, y, 0.28);
      }
    }

    // Small brass safety valve nut on boiler chamber
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 10) buf[(111 + dy) * S + (cx - 4 + dx)] = dx <= 0 && dy <= 0 ? brassHi : brassLo;
    }

    // 8) Delicate white steam wisps puffing up from lid seam
    for (let i = 0; i < 2; i++) {
      const sx0 = i === 0 ? cx - 34 : cx + 25;
      for (let j = 0; j < 26; j++) {
        const p = ((t / N) + i * 0.5 + j / 26) % 1;
        const y = 47 - j;
        if (y < 14) continue;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.3) * 4.2);
        fx[y * S + x] = j > 18 ? steamE : steamW;
        if (j < 14) fx[y * S + x + 1] = steamE;
      }
    }

    // Selective outline + un-outlined steam
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (baseOcc[i]) { data[i] = buf[i]; continue; }
        if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
          data[i] = y > 114 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moka_pot_hi;
},
function(){
const milk_frother_hi = (() => {
  // ミルクフォーマー 12fps・24コマ
  const S = 164, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#181822"), outM = hex("#2c2d3d"), outL = hex("#51556a");
  const bodyRamp = [hex("#1f202a"), hex("#343844"), hex("#4f5564"), hex("#727a8e"), hex("#969fb5")];
  const silverRamp = [hex("#6d7d96"), hex("#98a8c2"), hex("#c2cfe2"), hex("#e4ecf6"), hex("#ffffff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const fx = new Uint32Array(S * S);

  const cx = 86, cy = 79, ang = Math.PI * 0.75;
  const cs = Math.cos(ang), sn = Math.sin(ang);
  function putUV(u, v, col) {
    const x = Math.round(cx + u * cs - v * sn);
    const y = Math.round(cy + u * sn + v * cs);
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) {
      buf[y * S + x] = col; occ[y * S + x] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const vib = (t & 1) === 0 ? -1.8 : 1.8;
    const spin = Math.cos((t / N) * Math.PI * 8);
    buf.fill(0); occ.fill(0); fx.fill(0); data.fill(0);

    // 1) Long slender gleaming silver metal shaft
    for (let u = -5; u <= 49; u += 0.5) {
      const vx = u > 28 ? vib * 0.7 : 0;
      for (let dv = -2.5; dv <= 2.5; dv += 0.5) {
        const col = shade(silverRamp, 0.85 - ((dv + 2.5) / 5.0) * 0.72, u | 0, dv | 0, 0.2);
        putUV(u, vx + dv, col);
      }
    }

    // 2) Ergonomic muted-black rounded cylindrical handle
    for (let u = -68; u <= -5; u += 0.5) {
      const taper = u < -58 ? Math.sqrt(Math.max(0.08, 1 - ((-58 - u) / 10.5) ** 2)) : 1.0;
      const hw = 11.2 * taper;
      for (let v = -hw; v <= hw; v += 0.5) {
        const x = Math.round(cx + u * cs - v * sn);
        const y = Math.round(cy + u * sn + v * cs);
        putUV(u, v, shade(bodyRamp, 0.78 - ((v + hw) / (2 * hw)) * 0.72, x, y, 0.28));
      }
    }
    // Silver collar ring connecting handle to shaft
    for (let u = -6; u <= -2; u += 0.5) {
      for (let v = -9.4; v <= 9.4; v += 0.5) {
        putUV(u, v, shade(silverRamp, 0.88 - ((v + 9.4) / 18.8) * 0.72, u | 0, v | 0, 0.22));
      }
    }
    // Small silver power button bump on handle
    for (let u = -40; u <= -28; u += 0.5) {
      for (let v = -5; v <= 1.2; v += 0.5) {
        putUV(u, v, v < -2 ? silverRamp[4] : silverRamp[2]);
      }
    }

    // 3) Spinning coiled round silver whisk ring at tip (no cup)
    const rMain = 19.0;
    const rCross = Math.max(9.0, Math.abs(spin) * rMain);
    const tipU = 55, tipV = vib * 0.8;
    const wx = Math.round(cx + tipU * cs - tipV * sn);
    const wy = Math.round(cy + tipU * sn + tipV * cs);

    for (let a = 0; a < 120; a++) {
      const theta = (a / 120) * Math.PI * 2;
      const ru = Math.sin(theta) * 9.0;
      const rv = Math.cos(theta) * rCross;
      const sx = Math.round(wx + ru * cs - rv * sn);
      const sy = Math.round(wy + ru * sn + rv * cs);
      const coilHi = Math.sin(theta * 14) > 0.1;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) {
          const idx = (sy + dy) * S + (sx + dx);
          occ[idx] = 1;
          buf[idx] = (dx < 0 && dy < 0 && coilHi) ? silverRamp[4] : coilHi ? silverRamp[3] : silverRamp[1];
        }
      }
    }

    // Crisp un-outlined white spinning motion sparkles around whisk
    for (let a = 0; a < 24; a++) {
      if (a % 3 !== 0) continue;
      const theta = (a / 24) * Math.PI * 2 + t * 0.8;
      const sx = Math.round(wx + Math.cos(theta) * 22);
      const sy = Math.round(wy + Math.sin(theta) * 22);
      if (sx >= 6 && sx < S - 6 && sy >= 6 && sy < S - 6) {
        fx[sy * S + sx] = silverRamp[4];
        fx[sy * S + sx + 1] = silverRamp[3];
      }
    }

    // Selective outline + sparkles
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 106 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return milk_frother_hi;
},
function(){
const tumbler_cup_hi = (() => {
  // 断熱タンブラー 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#18221e"), outM = hex("#263630"), outL = hex("#455d52");
  const sageRamp = [hex("#4d6956"), hex("#698672"), hex("#84a38d"), hex("#a2bfa9"), hex("#c1d9c6"), hex("#dcebdf")];
  const lidRamp = [hex("#242a30"), hex("#3a434c"), hex("#54606c"), hex("#758391")];
  const silverRamp = [hex("#7a8a9e"), hex("#aebcd0"), hex("#d9e3f0"), hex("#ffffff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    const sheenU = -0.9 + (t / N) * 1.8;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const pivX = 80, pivY = 140;

    buf.fill(0); occ.fill(0); data.fill(0);

    function rpx(lx, ly, col) {
      const x = Math.round(pivX + lx * cs - ly * sn);
      const y = Math.round(pivY + lx * sn + ly * cs);
      if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) {
        buf[y * S + x] = col; occ[y * S + x] = 1;
      }
    }

    // 1) Diagonal slender silver straw rising from lid
    for (let k = 0; k <= 40; k += 0.5) {
      const lx = 5 + k * 0.62;
      const ly = -90 - k * 0.72;
      for (let w = -3; w <= 3; w++) {
        rpx(lx + w, ly, w <= -1 ? silverRamp[3] : w >= 2 ? silverRamp[0] : silverRamp[2]);
      }
    }

    // 2) Matte sage-green stainless tumbler body (no text)
    for (let ly = -82; ly <= 0; ly += 0.5) {
      const v = (ly + 82) / 82;
      const hw = 29 - v * 5.8;
      const trim = ly > -2 ? 2 : 0;
      for (let lx = -hw + trim; lx <= hw - trim; lx += 0.5) {
        const u = lx / Math.max(1, hw);
        let lv = 0.56 - u * 0.40 - (ly > -4 ? 0.25 : 0);
        const dist = Math.abs(u - sheenU);
        if (dist < 0.24 && ly < -5) lv += (0.24 - dist) * 1.5;
        rpx(lx, ly, shade(sageRamp, lv, lx | 0, ly | 0, 0.28));
      }
    }

    // 3) Brushed stainless steel bottom rim lip
    for (let ly = 0; ly <= 4; ly += 0.5) {
      for (let lx = -22; lx <= 22; lx += 0.5) {
        rpx(lx, ly, shade(silverRamp, 0.76 - ((lx + 22) / 44) * 0.62, lx | 0, ly | 0, 0.2));
      }
    }

    // 4) Snug matte-charcoal snap lid
    for (let ly = -95; ly <= -82; ly += 0.5) {
      const hw = ly < -92 ? 27 : 32;
      for (let lx = -hw; lx <= hw; lx += 0.5) {
        const u = lx / hw;
        rpx(lx, ly, shade(lidRamp, (ly < -93 || u < -0.45) ? 0.86 : 0.34 - u * 0.28, lx | 0, ly | 0, 0.22));
      }
    }
    for (let lx = -30; lx <= 30; lx += 0.5) rpx(lx, -82, outD);

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 116 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tumbler_cup_hi;
},
function(){
const tea_infuser_hi = (() => {
  // ティーインフューザー 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#181c26"), outM = hex("#2e3646"), outL = hex("#526078");
  const silverRamp = [hex("#384254"), hex("#65748c"), hex("#96a6bf"), hex("#c3d0e3"), hex("#e4ecf7"), hex("#ffffff")];
  const poreCol = hex("#2e3848");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.24;
    const pivX = 82, pivY = 25;

    buf.fill(0); occ.fill(0); data.fill(0);

    // 1) Tiny sculpted silver leaf-shaped charm at top anchor
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const w = 9.5 * (1 - (dx / 12.5) * (dx / 12.5));
        if (Math.abs(dy) <= w * 0.72) {
          const idx = (pivY + dy) * S + (pivX + dx); occ[idx] = 1;
          let lv = 0.62 - dy * 0.06 - dx * 0.03;
          if (Math.abs(dy) < 1.0 && Math.abs(dx) < 8) lv = 0.99;
          buf[idx] = shade(silverRamp, lv, pivX + dx, pivY + dy, 0.22);
        }
      }
    }

    // 2) Fine linked silver pendulum chain swinging smoothly
    const len = 84;
    const bx = Math.round(pivX + Math.sin(ang) * len);
    const by = Math.round(pivY + Math.cos(ang) * len);
    for (let k = 9; k < len - 28; k += 5) {
      const cx = Math.round(pivX + Math.sin(ang) * k);
      const cy = Math.round(pivY + Math.cos(ang) * k);
      const alt = (k % 10 === 0);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (alt && dx === 0 && Math.abs(dy) <= 1) continue;
        if (dx * dx + dy * dy <= 5) {
          const idx = (cy + dy) * S + (cx + dx); occ[idx] = 1;
          buf[idx] = dx <= 0 && dy <= 0 ? silverRamp[4] : silverRamp[1];
        }
      }
    }

    // Hook loop collar sitting on top of tea sphere
    const hx = Math.round(pivX + Math.sin(ang) * (len - 32));
    const hy = Math.round(pivY + Math.cos(ang) * (len - 32));
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 25) {
        const idx = (hy + dy) * S + (hx + dx); occ[idx] = 1;
        buf[idx] = dy < 0 ? silverRamp[4] : silverRamp[1];
      }
    }

    // 3) Round silver mesh spherical tea ball with woven crosshatch screen pores
    const r = 31;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        const x = bx + dx, y = by + dy, idx = y * S + x; occ[idx] = 1;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const lit = clamp(0.28 + 0.56 * z - (dx / r) * 0.28 - (dy / r) * 0.26, 0, 1);

        // Center horizontal clasp rim band
        if (Math.abs(dy) <= 3) {
          let bv = lit + 0.14;
          if (Math.abs(dy) === 3) bv = 0.08;
          else if (dx === -16 && dy === 0) bv = 1.0;
          buf[idx] = shade(silverRamp, bv, x, y, 0.24);
          continue;
        }
        // Solid outer rim ring
        if (d > 0.87) {
          buf[idx] = shade(silverRamp, dx < 0 && dy < 0 ? 0.90 : 0.30, x, y, 0.2);
          continue;
        }
        // Fine crosshatch metallic wire screen weave
        const pore = (Math.abs(dx) % 4 < 2) && (Math.abs(dy) % 4 < 2);
        if (pore) {
          buf[idx] = (dx < -6 && dy < -6) ? silverRamp[1] : poreCol;
        } else {
          buf[idx] = shade(silverRamp, lit + 0.10, x, y, 0.24);
        }
      }
    }

    // Side clasp latch hinge tab
    for (let dy = -3; dy <= 3; dy++) for (let dx = 0; dx <= 4; dx++) {
      const idx = (by + dy) * S + (bx + r + dx); occ[idx] = 1;
      buf[idx] = dy < 0 ? silverRamp[4] : silverRamp[1];
    }

    // Gleaming metallic sparkle on sphere upper-left
    const glintOn = Math.abs(Math.sin(ph)) > 0.60;
    const gx = bx - 14, gy = by - 14;
    buf[gy * S + gx] = silverRamp[5];
    buf[gy * S + gx + 1] = silverRamp[5];
    buf[(gy + 1) * S + gx] = silverRamp[4];
    if (glintOn) {
      for (let d = -4; d <= 4; d++) {
        buf[gy * S + gx + d] = silverRamp[5];
        buf[(gy + d) * S + gx] = silverRamp[5];
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 116 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tea_infuser_hi;
},
function(){
const foam_soap_pump_hi = (() => {
  // 泡ソープディスペンサー 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1f2130"), outM = hex("#363b52"), outL = hex("#5a6480");
  const bodyRamp = [hex("#8d96ad"), hex("#b2bacd"), hex("#cfd4e0"), hex("#e4e6ed"), hex("#f3f4f8"), hex("#ffffff")];
  const foamRamp = [hex("#bac8de"), hex("#d8e3f2"), hex("#eef3fb"), hex("#ffffff")];
  const metalRamp = [hex("#6d7a94"), hex("#96a6bf"), hex("#c2cfe2"), hex("#e6eef8"), hex("#ffffff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function rrDist(x, y, x0, y0, w, h, r) {
    const dx = Math.max(Math.abs(x - (x0 + w * 0.5)) - (w * 0.5 - r), 0);
    const dy = Math.max(Math.abs(y - (y0 + h * 0.5)) - (h * 0.5 - r), 0);
    return Math.hypot(dx, dy) - r;
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy, idx = y * S + x;
          occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx = 87;

  // 1) Plump matte-white ceramic soap bottle body
  for (let y = 70; y <= 143; y++) {
    for (let x = 53; x <= 121; x++) {
      if (rrDist(x, y, 53, 70, 68, 73, 19) > 0) continue;
      const idx = y * S + x; baseOcc[idx] = 1;
      const u = (x - 53) / 68, v = (y - 70) / 73;
      let lv = 0.80 - u * 0.52 - (v > 0.82 ? (v - 0.82) * 1.8 : 0);
      if (u > 0.14 && u < 0.22 && v > 0.15 && v < 0.82) lv = 0.99;
      baseBuf[idx] = shade(bodyRamp, lv, x, y, 0.26);
    }
  }
  // 2) Silver screw neck collar
  for (let y = 58; y <= 70; y++) {
    for (let x = cx - 19; x <= cx + 19; x++) {
      const idx = y * S + x; baseOcc[idx] = 1;
      baseBuf[idx] = shade(metalRamp, 0.88 - ((x - (cx - 19)) / 38) * 0.72, x, y, 0.22);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let press = 0, foamAmt = 0;
    if (t < 10) {
      press = Math.round((t / 10) * 12);
      foamAmt = Math.max(0, (t - 4) / 6);
    } else if (t < 30) {
      press = 12;
      foamAmt = 1.0 + 0.14 * Math.sin(((t - 10) / 20) * Math.PI * 2);
    } else if (t < 40) {
      const k = (t - 30) / 10;
      press = Math.round(12 * (1 - k));
      foamAmt = Math.max(0, 1 - k * 1.15);
    }

    buf.set(baseBuf);
    occ.set(baseOcc);
    data.fill(0);

    // 3) Pump stem & wide ergonomic head cap (moves down smoothly)
    const headY = 27 + press;
    for (let y = headY + 12; y <= 58; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const idx = y * S + x; occ[idx] = 1;
        buf[idx] = shade(metalRamp, 0.88 - ((x - (cx - 7)) / 14) * 0.72, x, y, 0.2);
      }
    }
    for (let y = headY; y <= headY + 14; y++) {
      for (let x = cx - 29; x <= cx + 29; x++) {
        if (rrDist(x, y, cx - 29, headY, 58, 15, 7) > 0) continue;
        const idx = y * S + x; occ[idx] = 1;
        const ly = (y - headY) / 15, lx = (x - (cx - 29)) / 58;
        buf[idx] = shade(bodyRamp, 0.90 - ly * 0.36 - lx * 0.28, x, y, 0.24);
      }
    }
    // Left-pointing angled dispenser nozzle spout
    for (let dx = -44; dx <= -24; dx++) {
      const yb = headY + 5 + Math.round((-24 - dx) * 0.25);
      for (let dy = 0; dy <= 6; dy++) {
        const idx = (yb + dy) * S + (cx + dx); occ[idx] = 1;
        buf[idx] = dy <= 1 ? bodyRamp[5] : dy <= 4 ? bodyRamp[3] : bodyRamp[1];
      }
    }

    // 4) Fluffy white cloud puff of soap foam popping from nozzle tip
    if (foamAmt > 0.08) {
      const fx = cx - 51, fy = headY + 20, sc = foamAmt;
      const puffs = [[0,0,12.5],[-9,5,8.8],[9,5,9.2],[0,-7,9.2],[-5,12,7.8],[7,12,6.8]];
      for (const [ox, oy, rr] of puffs) {
        const r = Math.max(2, Math.round(rr * sc));
        paintEll(buf, occ, Math.round(fx + ox * sc), Math.round(fy + oy * sc), r, r, (x, y, dx, dy, d) => {
          const z = Math.sqrt(Math.max(0, 1 - d));
          return shade(foamRamp, 0.42 + 0.56 * z - dx * 0.025 - dy * 0.035, x, y, 0.22);
        });
      }
      if (sc > 0.7) {
        paintEll(buf, occ, fx - 5, fy + Math.round(22 * sc), 5, 5, (x, y, dx, dy, d) => shade(foamRamp, 0.85 - d * 0.5, x, y, 0.2));
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 116 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foam_soap_pump_hi;
},
function(){
const bath_bomb_hi = (() => {
  // バスボム 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#30223b"), outM = hex("#4c385e"), outL = hex("#765c8a");
  const pinkRamp = [hex("#c96b94"), hex("#e28eb2"), hex("#f5b6cf"), hex("#ffd4e4"), hex("#ffeef4"), hex("#ffffff")];
  const blueRamp = [hex("#558fc7"), hex("#7ab4e3"), hex("#a4d4f5"), hex("#ccebff"), hex("#e8f7ff"), hex("#ffffff")];
  const lavRamp = [hex("#a98dc9"), hex("#c7b0e2"), hex("#e1d0f5"), hex("#f2eafb"), hex("#ffffff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  // Pre-render the marbled pastel bath bomb sphere once
  const r = 46;
  const spSize = r * 2 + 1;
  const spBuf = new Uint32Array(spSize * spSize);
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > r * r) continue;
      const d = Math.sqrt(d2) / r;
      const u = dx / r, v = dy / r, z = Math.sqrt(Math.max(0, 1 - d * d));
      const swirl = Math.sin(u * 3.8 + v * 2.8 + Math.sin(v * 3.2 - u * 1.5) * 1.4);
      const grain = (hash2(dx + 100, dy + 100) - 0.5) * 0.16;
      let lit = 0.28 + 0.62 * z - u * 0.28 - v * 0.30 + grain;
      // Subtle equatorial mold seam line
      if (Math.abs(dy + Math.round(dx * 0.12)) <= 1 && d < 0.96) lit -= 0.26;
      const ramp = swirl > 0.32 ? pinkRamp : swirl < -0.32 ? blueRamp : lavRamp;
      spBuf[(dy + r) * spSize + (dx + r)] = shade(ramp, lit, dx + r, dy + r, 0.34);
    }
  }
  // Crisp top-left soft highlight
  for (const [ox, oy] of [[-19,-19],[-18,-19],[-20,-17],[-19,-17],[-18,-17]]) {
    spBuf[(oy + r) * spSize + (ox + r)] = hex("#ffffff");
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const fx = new Uint32Array(S * S);

  const bubs = [
    { bx: 36, by: 68, r: 5, c: pinkRamp[2], off: 0 },
    { bx: 128, by: 72, r: 5, c: blueRamp[2], off: 8 },
    { bx: 48, by: 39, r: 4, c: hex("#ffffff"), off: 16 },
    { bx: 116, by: 41, r: 4, c: pinkRamp[3], off: 24 },
    { bx: 72, by: 32, r: 3, c: blueRamp[3], off: 32 },
    { bx: 96, by: 36, r: 3, c: lavRamp[2], off: 40 },
    { bx: 27, by: 92, r: 3, c: blueRamp[3], off: 20 },
    { bx: 136, by: 96, r: 3, c: pinkRamp[3], off: 28 },
    { bx: 55, by: 131, r: 3, c: blueRamp[2], off: 12 },
    { bx: 111, by: 131, r: 3, c: pinkRamp[2], off: 36 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const jitX = (t % 6 === 1 || t % 6 === 4) ? 2 : (t % 6 === 2 ? -2 : 0);
    const jitY = (t % 8 === 3) ? -2 : 0;
    buf.fill(0); occ.fill(0); fx.fill(0); data.fill(0);

    const cx = 82 + jitX, cy = 86 + jitY;
    for (let dy = -r; dy <= r; dy++) {
      const sRow = (dy + r) * spSize;
      const dRow = (cy + dy) * S;
      for (let dx = -r; dx <= r; dx++) {
        const col = spBuf[sRow + (dx + r)];
        if (col) {
          buf[dRow + (cx + dx)] = col;
          occ[dRow + (cx + dx)] = 1;
        }
      }
    }

    // Pastel fizzy micro-bubbles popping all around and floating upward
    for (const b of bubs) {
      const prog = ((t + b.off) % 24) / 24;
      const by = Math.round(b.by - prog * 21);
      const bx = Math.round(b.bx + Math.sin(prog * Math.PI * 2) * 3.5);
      if (by < 14 || by > 146) continue;
      const rad = prog < 0.78 ? b.r : Math.max(1, Math.round(b.r * 0.5));
      for (let oy = -rad; oy <= rad; oy++) for (let ox = -rad; ox <= rad; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= rad) {
          fx[(by + oy) * S + (bx + ox)] = (ox < 0 && oy < 0 && d < rad * 0.65) ? hex("#ffffff") : b.c;
        }
      }
    }

    // Selective outline + un-outlined bubbles
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 114 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bath_bomb_hi;
},
function(){
const eco_shopping_bag_hi = (() => {
  // 折りたたみエコバッグ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1b2117"), outM = hex("#2e3824"), outL = hex("#4c5c3a");
  const oliveRamp = [hex("#3f4d2d"), hex("#56663d"), hex("#6f824e"), hex("#889c63"), hex("#a4b87d"), hex("#c3d59c")];
  const backStrap = hex("#5b6b42");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breeze = Math.sin(ph) * 4.8;
    buf.fill(0); occ.fill(0); data.fill(0);

    const cx = 82;

    // 1) Back loop strap with wide open shopping-bag gap
    for (let y = 22; y <= 60; y++) {
      for (let dx = -41; dx <= 41; dx++) {
        const outer = (dx * dx) / 1681 + ((y - 60) * (y - 60)) / 1444 <= 1.0;
        const inner = (dx * dx) / 961 + ((y - 60) * (y - 60)) / 841 <= 1.0;
        if (outer && !inner && Math.abs(dx) > 10) {
          const x = cx + dx + Math.round(breeze * 0.2);
          buf[y * S + x] = backStrap; occ[y * S + x] = 1;
        }
      }
    }

    // 2) Wide soft boxy nylon eco tote bag (no text/contents)
    for (let y = 58; y <= 140; y++) {
      const v = (y - 58) / 82;
      const sway = Math.round(breeze * v * v);
      const flare = v * 7;
      const roundBot = y > 132 ? (y - 132) * 1.1 : 0;
      const hw = Math.round(46 + flare - roundBot);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        const fold = Math.sin(u * 4.8 + v * 2.2 - Math.sin(ph) * 0.9);
        const x = cx + dx + sway, idx = y * S + x; occ[idx] = 1;
        let lv = 0.50 + fold * 0.28 - u * 0.22 - (v > 0.88 ? 0.26 : 0);
        if (y <= 59) lv = 0.16;
        else if (y <= 62) lv = 0.82;
        buf[idx] = shade(oliveRamp, lv, x, y, 0.30);
      }
    }

    // 3) Small sewn square folding storage pocket on lower-right corner
    const pSway = Math.round(breeze * 0.72);
    const px0 = cx + 10 + pSway, py0 = 101, pw = 29, ph2 = 27;
    for (let y = py0; y < py0 + ph2; y++) {
      for (let x = px0; x < px0 + pw; x++) {
        const idx = y * S + x;
        const border = y === py0 || y === py0 + ph2 - 1 || x === px0 || x === px0 + pw - 1;
        const stitch = border || y === py0 + 2 || x === px0 + 2 || x === px0 + pw - 3 || y === py0 + ph2 - 3;
        if (border) buf[idx] = oliveRamp[0];
        else if (stitch && ((x + y) & 3) < 2) buf[idx] = oliveRamp[1];
        else buf[idx] = shade(oliveRamp, y <= py0 + 3 ? 0.82 : 0.48 - ((x - px0) / pw) * 0.2, x, y, 0.24);
      }
    }
    // Tiny snap fastener dot on pocket flap
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) buf[(py0 + 8 + dy) * S + (px0 + 14 + dx)] = dy < 0 ? oliveRamp[5] : oliveRamp[0];
    }

    // 4) Pair of wide curved front handles forming classic tote silhouette
    for (let y = 24; y <= 70; y++) {
      if (y >= 58) {
        for (const side of [-1, 1]) {
          const hxC = side * 29;
          for (let ox = -5; ox <= 5; ox++) {
            const x = cx + hxC + ox, idx = y * S + x; occ[idx] = 1;
            buf[idx] = shade(oliveRamp, 0.68 - ((ox + 5) / 10) * 0.52, x, y, 0.22);
          }
        }
      } else {
        for (let dx = -34; dx <= 34; dx++) {
          const outer = (dx * dx) / 1156 + ((y - 58) * (y - 58)) / 1156 <= 1.0;
          const inner = (dx * dx) / 484 + ((y - 58) * (y - 58)) / 576 <= 1.0;
          if (outer && !inner) {
            const x = cx + dx, idx = y * S + x; occ[idx] = 1;
            buf[idx] = shade(oliveRamp, y < 34 ? 0.78 : dx > 14 ? 0.26 : 0.54, x, y, 0.24);
          }
        }
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 114 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eco_shopping_bag_hi;
},
function(){
const lunch_bento_box_hi = (() => {
  // 二段ランチボックス 12fps・48コマ（記念の #4000）
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1e161c"), outM = hex("#382834"), outL = hex("#5e4532");
  const whiteRamp = [hex("#94a0bc"), hex("#b8c2d8"), hex("#d6dce9"), hex("#ebeff7"), hex("#f6f8fd"), hex("#ffffff")];
  const woodRamp = [hex("#7a451c"), hex("#9e5f2c"), hex("#bf7d3e"), hex("#da9f58"), hex("#ecc078"), hex("#f9db9e")];
  const navyRamp = [hex("#13204a"), hex("#1d326c"), hex("#2b4890"), hex("#4368b8"), hex("#6e94d8"), hex("#b8d2f7")];
  const insideCol = hex("#3d2518");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy, idx = y * S + x;
          occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    let lift = 0;
    if (t >= 8 && t < 16) lift = Math.round(((t - 8) / 8) * 13);
    else if (t >= 16 && t < 28) lift = 13;
    else if (t >= 28 && t < 36) lift = Math.round((1 - (t - 28) / 8) * 13);
    const sheenX = 38 + (t / N) * 88;

    buf.fill(0); occ.fill(0); data.fill(0);
    const cx = 82, rx = 58, ry = 24;

    // 1) Lower white oval bento tier
    for (let y = 90; y <= 132; y++) {
      const botTrim = y > 122 ? Math.round((y - 122) * 1.4) : 0;
      for (let dx = -rx + botTrim; dx <= rx - botTrim; dx++) {
        const curveY = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
        const py = Math.min(140, y + Math.floor(curveY * 0.42));
        const u = dx / rx, idx = py * S + (cx + dx); occ[idx] = 1;
        let lv = 0.80 - u * 0.48 - (y > 125 ? 0.24 : 0);
        if (Math.abs(cx + dx - sheenX) <= 3 && u < 0.3 && y > 92 && y < 126) lv = 1.0;
        buf[idx] = shade(whiteRamp, lv, cx + dx, py, 0.26);
      }
    }

    // 2) Upper white oval bento tier
    for (let y = 60; y <= 92; y++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const curveY = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
        const py = y + Math.floor(curveY * 0.42);
        const u = dx / rx, idx = py * S + (cx + dx); occ[idx] = 1;
        let lv = 0.82 - u * 0.46 - (y > 86 ? 0.22 : 0);
        if (Math.abs(cx + dx - sheenX) <= 3 && u < 0.3 && y > 62 && y < 86) lv = 1.0;
        buf[idx] = shade(whiteRamp, lv, cx + dx, py, 0.26);
      }
    }
    // Crisp dark tier divider line between upper & lower containers
    for (let dx = -rx; dx <= rx; dx++) {
      const curveY = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
      const py = 94 + Math.floor(curveY * 0.42);
      buf[py * S + (cx + dx)] = outD;
      buf[(py + 1) * S + (cx + dx)] = outM;
    }

    // Inner recessed dark bento top rim revealed when wooden lid lifts
    paintEll(buf, occ, cx, 60, rx - 2, ry - 2, (x, y, dx, dy, d) => d > 0.85 ? whiteRamp[5] : insideCol);

    // 3) Deep navy-blue elastic bento band wrapping vertically around center front
    for (let y = 70; y <= 138; y++) {
      const bw = y > 128 ? 12 : 14;
      for (let dx = -bw; dx <= bw; dx++) {
        const u = dx / bw, idx = y * S + (cx + dx); occ[idx] = 1;
        let lv = 0.56 - u * 0.38 - (y > 130 ? 0.24 : 0);
        if (Math.abs(y - 104) <= 1 && Math.abs(dx) < bw) lv = 0.14;
        if (Math.sin(ph) > 0.4 && dx >= -7 && dx <= -5 && y >= 74 && y <= 122) lv = 0.96;
        buf[idx] = shade(navyRamp, lv, cx + dx, y, 0.26);
      }
    }

    // 4) Warm honey wood-grain oval lid floating up gently
    const lidY = 55 - lift;
    for (let y = lidY; y <= lidY + 10; y++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const curveY = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
        const py = y + Math.floor(curveY * 0.42);
        const u = dx / rx, idx = py * S + (cx + dx); occ[idx] = 1;
        buf[idx] = shade(woodRamp, 0.64 - u * 0.38 - (y >= lidY + 9 ? 0.32 : 0), cx + dx, py, 0.28);
      }
    }
    paintEll(buf, occ, cx, lidY, rx, ry, (x, y, dx, dy, d) => {
      const grain = Math.sin((dy + Math.sin(dx * 0.05) * 4.5) * 0.48) * 0.24;
      let lv = 0.62 + grain - dx * 0.005 - dy * 0.01;
      if (d > 0.88 && dy > 4) lv -= 0.24;
      if (Math.abs(x - sheenX) <= 4 && dy >= -10 && dy <= -4) lv = 0.98;
      return shade(woodRamp, lv, x, y, 0.30);
    });

    // Navy elastic band wraps across lid top & front lip when closed
    if (lift <= 2) {
      for (let dy = -ry; dy <= ry; dy++) {
        for (let dx = -14; dx <= 14; dx++) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.0) {
            const idx = (lidY + dy) * S + (cx + dx);
            buf[idx] = shade(navyRamp, 0.56 - (dx / 14) * 0.38, cx + dx, lidY + dy, 0.24);
          }
        }
      }
      for (let y = lidY + 10; y <= 70; y++) {
        for (let dx = -14; dx <= 14; dx++) {
          const idx = y * S + (cx + dx); occ[idx] = 1;
          buf[idx] = shade(navyRamp, 0.56 - (dx / 14) * 0.38, cx + dx, y, 0.24);
        }
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 114 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lunch_bento_box_hi;
}
]);
