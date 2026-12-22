window.pixelBatch("3991-16bit",[
function(){
const pour_over_dripper_16bit = (() => {
  const S = 68, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 26],      // 1 outline
    [255, 255, 255],   // 2 white dripper / glass glint
    [224, 232, 244],   // 3 white shade / glass tint
    [172, 188, 212],   // 4 glass shade / rim deep
    [186, 134, 82],    // 5 brown paper filter main
    [142, 94, 52],     // 6 paper filter shade
    [224, 178, 122],   // 7 paper filter highlight
    [42, 20, 14],      // 8 black coffee pool deep
    [82, 42, 24],      // 9 coffee ripple / sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 31;

    // 1) Glass server handle extending right
    for (let y = 39; y <= 54; y++) {
      const ny = (y - 46.5) / 7.5;
      const hx = Math.round(48 + 7.5 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
      for (let x = 44; x <= hx; x++) {
        const inner = Math.hypot((x - 47) / 4.4, (y - 46.5) / 4.8) < 1.0;
        if (inner) continue;
        px(x, y, y > 51 || x > hx - 2 ? 4 : 3);
      }
    }

    // 2) Round clear glass coffee server below
    for (let y = 34; y <= 59; y++) {
      let hw;
      if (y <= 37) hw = 10;
      else {
        const v = (y - 37) / 22;
        hw = Math.round(10 + 9.5 * Math.sin(v * Math.PI * 0.85));
        if (y > 55) hw = Math.max(8, hw - (y - 55) * 2);
      }
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        let c = 3;
        if (y >= 46) {
          // Glossy dark brewed coffee pool
          c = y >= 57 ? 4 : u < -0.52 ? 9 : 8;
        } else {
          c = u > 0.65 ? 4 : u < -0.55 ? 2 : 3;
        }
        px(cx + dx, y, c);
      }
    }
    // Coffee surface ellipse + animated ripple ring on drip splash!
    const splashPhase = t % 18;
    ellipse(cx, 46, 17, 4, (x, y, dx, dy, d) => {
      let c = 8;
      if (splashPhase >= 11 && splashPhase <= 17) {
        const rr = ((splashPhase - 11) / 6) * 11;
        if (Math.abs(Math.hypot(dx, dy * 2.8) - rr) < 1.3) c = 9;
      } else if (d > 0.78) c = 9;
      px(x, y, c);
    });
    // Crisp curved white glass highlight streak on server wall
    for (let y = 40; y <= 54; y++) {
      const v = (y - 37) / 22;
      const hw = Math.round(10 + 9.5 * Math.sin(v * Math.PI * 0.85));
      px(cx - hw + 3, y, 2);
    }

    // Falling dark coffee drop from dripper tip -> pool!
    if (splashPhase < 12) {
      const dropY = Math.round(33 + (splashPhase / 11) * 12);
      px(cx, dropY, 8);
      px(cx - 1, dropY + 1, 8); px(cx, dropY + 1, 9); px(cx + 1, dropY + 1, 8);
      px(cx, dropY + 2, 8);
    }

    // 3) Brown folded cone paper filter peeking inside top of white dripper
    for (let y = 9; y <= 17; y++) {
      const hw = 14 - Math.round((y - 9) * 0.3);
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 5;
        if (dx > hw - 4) c = 6;
        else if (dx < -4) c = 7;
        // Paper fold crease
        if (Math.abs(dx - 8) < 2) c = 6;
        px(cx + dx, y, c);
      }
    }
    // Coffee grounds ellipse peeking inside filter top
    ellipse(cx, 10, 12, 3, (x, y, dx, dy) => {
      px(x, y, dy > 0 ? 8 : 9);
    });

    // 4) White ceramic conical dripper with spiral ribs & side ear handle
    // Wide flat flange collar resting over glass server neck
    for (let dx = -15; dx <= 15; dx++) {
      px(cx + dx, 31, 2);
      px(cx + dx, 32, 3);
      px(cx + dx, 33, 4);
    }
    // Little dripper ear handle on right
    for (let y = 20; y <= 29; y++) {
      for (let x = 44; x <= 51; x++) {
        const inner = x >= 45 && x <= 48 && y >= 22 && y <= 27;
        if (inner) continue;
        px(x, y, y > 26 || x > 49 ? 4 : 2);
      }
    }
    // Conical fluted white body
    for (let y = 15; y <= 31; y++) {
      const v = (y - 15) / 16;
      const hw = Math.round(16 - v * 11);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        const rib = Math.sin(u * 9 + v * 2);
        let c = 2;
        if (u > 0.45 || rib < -0.5) c = 3;
        if (u > 0.78 || y === 31) c = 4;
        px(cx + dx, y, c);
      }
    }

    // Crisp dark border seam beneath white dripper flange
    for (let dx = -11; dx <= 11; dx++) px(cx + dx, 34, 4);

    flush();
    return canvas;
  };
})();
return pour_over_dripper_16bit;
},
function(){
const french_press_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 22, 28],      // 1 outline
    [46, 48, 56],      // 2 matte black handle
    [82, 86, 98],      // 3 handle highlight
    [138, 152, 174],   // 4 silver deep shade
    [194, 206, 224],   // 5 silver mid
    [244, 248, 255],   // 6 silver gleaming highlight / glass streak
    [214, 232, 246],   // 7 clear glass top tint
    [76, 38, 22],      // 8 coffee deep brown
    [122, 66, 34],     // 9 coffee rich highlight
    [168, 98, 48],     // 10 coffee crema rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Slow pressing motion: plunger rod & round knob press down 6px and return!
    const press = Math.round((Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 6);
    grid.fill(0);

    const cx = 29, xL = 16, xR = 42, yTop = 24, yBot = 57;

    // 1) Black curved handle on right attached to silver cage
    for (let y = 26; y <= 51; y++) {
      const ny = (y - 38.5) / 12.5;
      const hx = Math.round(xR + 11 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
      for (let x = xR; x <= hx; x++) {
        const inner = Math.hypot((x - (xR + 2)) / 5.5, (y - 38.5) / 8.8) < 1.0;
        if (inner) continue;
        px(x, y, x < hx - 2 && y < 34 ? 3 : 2);
      }
    }

    // 2) Silver spout lip on left upper rim
    for (let y = 22; y <= 27; y++) {
      for (let x = xL - 4; x <= xL + 1; x++) {
        if (x < xL - 4 + (y - 22)) continue;
        px(x, y, y <= 23 ? 6 : 5);
      }
    }

    // 3) Plunger rod & round knob protruding above lid (moves down with press!)
    const knobY = 9 + press;
    for (let y = knobY + 3; y <= 22; y++) {
      px(cx - 1, y, 6);
      px(cx, y, 5);
      px(cx + 1, y, 4);
    }
    ellipse(cx, knobY + 2, 4, 4, (x, y, dx, dy) => {
      px(x, y, dx < 0 && dy < 0 ? 6 : dy > 1 || dx > 1 ? 4 : 5);
    });

    // 4) Clear glass cylindrical carafe containing deep brown coffee + internal plunger mesh!
    const meshY = 34 + press;
    for (let y = yTop; y <= yBot; y++) {
      for (let x = xL; x <= xR; x++) {
        const u = (x - xL) / (xR - xL);
        let c = 7;
        const surfY = 31 + Math.round(Math.sin(ph + u * 5.0) * 0.8);
        if (y < surfY) {
          c = u > 0.72 ? 4 : u < 0.25 ? 6 : 7;
        } else {
          c = 8;
          if (y === surfY) c = 10;
          else if (u < 0.36 && y < yBot - 5) c = 9;
          // Internal silver plunger shaft passing down through coffee
          if (Math.abs(x - cx) <= 1 && y < meshY) {
            c = x < cx ? 6 : 4;
          }
          // Internal silver filter press disc sinking smoothly inside coffee
          if (Math.abs(y - meshY) <= 1) {
            c = y === meshY - 1 ? 6 : 5;
            if ((x & 1) === 0 && y === meshY) c = 4;
          }
        }
        px(x, y, c);
      }
    }

    // 5) Metallic silver frame cage: top collar, side struts, sturdy bottom base
    for (let y = yTop - 3; y <= yTop + 1; y++) {
      for (let x = xL - 1; x <= xR + 1; x++) {
        px(x, y, x < xL + 8 ? 6 : x > xR - 6 ? 4 : 5);
      }
    }
    // Domed silver lid cap
    ellipse(cx, yTop - 3, 13, 4, (x, y, dx, dy) => {
      px(x, y, dy < -1 && dx < 4 ? 6 : dx > 6 ? 4 : 5);
    });
    // Left & right silver vertical cage struts + diagonal cross gleam
    for (let y = yTop; y <= yBot; y++) {
      px(xL - 1, y, 6); px(xL, y, 5);
      px(xR, y, 5); px(xR + 1, y, 4);
    }
    // Wide sturdy silver bottom band skirt
    for (let y = yBot - 5; y <= yBot + 2; y++) {
      const flare = y >= yBot ? 1 : 0;
      for (let x = xL - 1 - flare; x <= xR + 1 + flare; x++) {
        px(x, y, x < xL + 7 ? 6 : x > xR - 6 || y > yBot ? 4 : 5);
      }
    }

    // Crisp vertical specular glass reflection streak
    for (let y = yTop + 3; y <= yBot - 7; y++) {
      px(xL + 4, y, 6);
      if ((y & 1) === 0) px(xL + 5, y, 7);
    }

    flush();
    return canvas;
  };
})();
return french_press_16bit;
},
function(){
const moka_pot_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 34],      // 1 outline
    [46, 48, 56],      // 2 black handle/knob dark
    [82, 86, 98],      // 3 black handle highlight
    [118, 132, 152],   // 4 silver deep facet
    [168, 182, 202],   // 5 silver mid facet
    [216, 228, 242],   // 6 silver bright facet
    [255, 255, 255],   // 7 crisp metallic glint / steam
    [206, 176, 102],   // 8 brass safety valve dot
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function facetColor(u, flashFacet) {
    // Classic 3 visible octagonal front facets: left bright, center mid, right deep
    if (u < -0.34) return flashFacet === 0 ? 7 : 6;
    if (u < 0.34) return flashFacet === 1 ? 6 : 5;
    return flashFacet === 2 ? 5 : 4;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gleamFacet = Math.floor((t / N) * 4) % 4; // 0,1,2 gleam facets sequentially
    grid.fill(0);
    fx.fill(0);

    const cx = 31;

    // 1) Angled triangular silver pouring spout on upper-left
    for (let y = 21; y <= 31; y++) {
      const reach = Math.round(6 - (y - 21) * 0.55);
      for (let x = cx - 14 - reach; x <= cx - 12; x++) {
        px(x, y, y <= 23 ? 7 : 6);
      }
    }

    // 2) Curved matte-black side handle on right (classic geometric moka silhouette)
    for (let y = 22; y <= 46; y++) {
      const outer = y < 27 ? 15 + (y - 22) * 1.4 : y < 38 ? 22 : 22 - (y - 38) * 1.1;
      const inner = y < 28 ? 13 : y < 38 ? 17 : 17 - (y - 38) * 0.9;
      for (let x = cx + Math.round(inner); x <= cx + Math.round(outer); x++) {
        if (y >= 26 && y <= 43 && x < cx + Math.round(inner) + 1) continue;
        px(x, y, y < 27 || x === cx + Math.round(outer) - 2 ? 3 : 2);
      }
    }

    // 3) Black rounded top knob finial on lid peak
    for (let y = 11; y <= 17; y++) {
      const hw = y <= 14 ? 4 : 3;
      for (let dx = -hw; dx <= hw; dx++) {
        px(cx + dx, y, dx < 0 && y < 14 ? 3 : 2);
      }
    }

    // 4) Hinged faceted silver lid dome
    for (let y = 17; y <= 21; y++) {
      const hw = Math.round(4 + (y - 17) * 2.9);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        px(cx + dx, y, y === 17 ? 7 : facetColor(u, gleamFacet));
      }
    }
    // Crisp lid seam groove
    for (let dx = -15; dx <= 15; dx++) px(cx + dx, 22, 1);

    // 5) Upper octagonal flared silver brewing chamber
    for (let y = 23; y <= 38; y++) {
      const v = (y - 23) / 15;
      const hw = Math.round(15 - v * 4.5);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        let c = facetColor(u, gleamFacet);
        // Sharp vertical octagon ridge crease lines
        if (Math.abs(u + 0.34) < 0.06 || Math.abs(u - 0.34) < 0.06) c = 4;
        if (Math.abs(u + 0.38) < 0.04) c = 7;
        px(cx + dx, y, c);
      }
    }

    // 6) Pinched narrow dark metallic waist collar seam
    for (let dx = -11; dx <= 11; dx++) {
      px(cx + dx, 39, 4);
      px(cx + dx, 40, 1);
    }

    // 7) Wide flared octagonal lower boiler base (no stove!)
    for (let y = 41; y <= 58; y++) {
      const v = (y - 41) / 17;
      const hw = Math.round(11 + v * 5.2);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        let c = facetColor(u, gleamFacet);
        if (Math.abs(u + 0.34) < 0.06 || Math.abs(u - 0.34) < 0.06) c = 4;
        if (Math.abs(u + 0.38) < 0.04) c = 7;
        if (y >= 57) c = 4;
        px(cx + dx, y, c);
      }
    }
    // Small brass pressure safety valve dot on boiler chamber
    px(cx - 2, 46, 8); px(cx - 1, 46, 8);
    px(cx - 2, 47, 4); px(cx - 1, 47, 8);

    // 8) Delicate thin white steam wisps puffing up from lid seam!
    for (let i = 0; i < 2; i++) {
      const sx0 = i === 0 ? cx - 14 : cx + 10;
      for (let j = 0; j < 10; j++) {
        const p = ((t / N) + i * 0.5 + j / 15) % 1;
        const y = 20 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.55) * 1.9);
        if (y < 7) continue;
        fpx(x, y, j > 7 ? 6 : 7);
      }
    }

    flush();
    return canvas;
  };
})();
return moka_pot_16bit;
},
function(){
const milk_frother_16bit = (() => {
  const S = 68, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 34],      // 1 outline
    [46, 48, 56],      // 2 muted black handle dark
    [76, 80, 92],      // 3 handle mid
    [114, 120, 136],   // 4 handle matte highlight
    [142, 156, 178],   // 5 silver deep shade
    [198, 210, 228],   // 6 silver mid
    [255, 255, 255],   // 7 pure white glint / spin flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const vib = (t & 1) === 0 ? -1 : 1;
    const spin = Math.cos((t / N) * Math.PI * 8); // fast high-speed buzz!
    grid.fill(0);
    fx.fill(0);

    // Diagonal orientation from top-right handle (55, 13) -> lower-left whisk tip (16, 52)
    const cx = 35, cy = 33, ang = Math.PI * 0.75; // pointing down-left
    const cs = Math.cos(ang), sn = Math.sin(ang);

    function dpx(u, v, c) {
      px(Math.round(cx + u * cs - v * sn), Math.round(cy + u * sn + v * cs), c);
    }

    // 1) Long slender gleaming silver metal shaft (u: -2 .. +20)
    for (let u = -2; u <= 20; u += 0.5) {
      const vx = u > 12 ? vib * 0.6 : 0;
      dpx(u, vx - 1, 7);
      dpx(u, vx, 6);
      dpx(u, vx + 1, 5);
    }

    // 2) Ergonomic muted-black rounded cylindrical handle (u: -28 .. -2)
    for (let u = -28; u <= -2; u += 0.5) {
      const endTaper = u < -24 ? Math.sqrt(Math.max(0.1, 1 - ((-24 - u) / 4.2) ** 2)) : 1.0;
      const hw = 4.6 * endTaper;
      for (let v = -hw; v <= hw; v += 0.5) {
        let c = 3;
        if (v < -hw + 1.7) c = 4;
        else if (v > hw - 1.9) c = 2;
        dpx(u, v, c);
      }
    }
    // Silver collar ring connecting handle to shaft
    for (let v = -3.8; v <= 3.8; v += 0.5) {
      dpx(-2, v, v < 0 ? 7 : 5);
      dpx(-1, v, v < 0 ? 7 : 5);
    }
    // Small silver power button bump on handle
    for (let du = -16; du <= -12; du += 0.5) {
      for (let dv = -2; dv <= 0.5; dv += 0.5) {
        dpx(du, dv, dv < -1 ? 7 : 6);
      }
    }

    // 3) Spinning coiled round silver whisk ring at tip (NO cup!)
    const rMain = 7.8;
    const rCross = Math.max(3.8, Math.abs(spin) * rMain);
    const tipU = 22.5, tipV = vib * 0.8;
    const wx = Math.round(cx + tipU * cs - tipV * sn);
    const wy = Math.round(cy + tipU * sn + tipV * cs);

    for (let a = 0; a < 64; a++) {
      const theta = (a / 64) * Math.PI * 2;
      const ru = Math.sin(theta) * 3.8;
      const rv = Math.cos(theta) * rCross;
      const sx = Math.round(wx + ru * cs - rv * sn);
      const sy = Math.round(wy + ru * sn + rv * cs);
      const col = Math.sin(theta * 14) > 0.15 ? 7 : 6;
      px(sx, sy, col);
      px(sx + 1, sy, 5);
      px(sx, sy + 1, 5);
    }
    // Crisp solid outer wire hoop highlight arc
    for (let a = 0; a < 24; a++) {
      const theta = (a / 24) * Math.PI * 2 + t * 0.8;
      const sx = Math.round(wx + Math.cos(theta) * 8.8);
      const sy = Math.round(wy + Math.sin(theta) * 8.8);
      if (a % 3 === 0) fpx(sx, sy, 7);
    }

    // Extra crisp white spinning motion sparkles around whisk tip
    if (t % 4 < 2) {
      fpx(wx - 10, wy - 3, 7);
      fpx(wx + 9, wy + 5, 7);
      fpx(wx - 3, wy + 10, 6);
    } else {
      fpx(wx - 9, wy + 4, 7);
      fpx(wx + 10, wy - 3, 7);
      fpx(wx + 2, wy - 9, 6);
    }

    flush();
    return canvas;
  };
})();
return milk_frother_16bit;
},
function(){
const tumbler_cup_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 34, 30],      // 1 outline
    [94, 122, 102],    // 2 matte sage green deep
    [134, 164, 142],   // 3 matte sage green main
    [174, 202, 182],   // 4 matte sage highlight
    [214, 232, 218],   // 5 soft sweeping sheen
    [54, 62, 68],      // 6 lid dark charcoal
    [92, 102, 112],    // 7 lid highlight
    [164, 178, 194],   // 8 silver straw shade
    [224, 234, 246],   // 9 silver straw mid
    [255, 255, 255],   // 10 crisp white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    const sheenU = -0.9 + ((t / N) * 1.8);
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const pivX = 33, pivY = 58;

    grid.fill(0);

    function rpx(lx, ly, c) {
      const x = Math.round(pivX + lx * cs - ly * sn);
      const y = Math.round(pivY + lx * sn + ly * cs);
      px(x, y, c);
    }

    // 1) Diagonal slender silver straw rising from lid
    for (let k = 0; k <= 16; k += 0.5) {
      const lx = 2 + k * 0.62;
      const ly = -37 - k * 0.72;
      rpx(lx - 1, ly, 10);
      rpx(lx, ly, 9);
      rpx(lx + 1, ly, 8);
    }

    // 2) Matte sage-green slender stainless tumbler body (NO text!)
    for (let ly = -34; ly <= 0; ly++) {
      const v = (ly + 34) / 34; // 0 top -> 1 bottom
      const hw = Math.round(12 - v * 2.4);
      const endTrim = ly === 0 ? 1 : 0;
      for (let lx = -hw + endTrim; lx <= hw - endTrim; lx++) {
        const u = lx / Math.max(1, hw);
        let c = 3;
        if (u > 0.42 || ly >= -1) c = 2;
        else if (u < -0.35) c = 4;
        // Soft sweeping light band gliding across matte surface
        const dist = Math.abs(u - sheenU);
        if (dist < 0.24 && ly < -2) c = dist < 0.1 ? 5 : 4;
        rpx(lx, ly, c);
      }
    }

    // 3) Subtle metallic bottom stainless rim lip
    for (let lx = -9; lx <= 9; lx++) {
      rpx(lx, 0, lx < -2 ? 9 : 8);
      rpx(lx, 1, lx < -2 ? 9 : 8);
    }

    // 4) Snug matte-charcoal snap lid at top
    for (let ly = -39; ly <= -34; ly++) {
      const hw = ly === -39 ? 11 : 13;
      for (let lx = -hw; lx <= hw; lx++) {
        const u = lx / hw;
        let c = 6;
        if (ly === -39 || u < -0.45) c = 7;
        rpx(lx, ly, c);
      }
    }
    // Crisp dark lid seam groove
    for (let lx = -12; lx <= 12; lx++) rpx(lx, -34, 1);

    flush();
    return canvas;
  };
})();
return tumbler_cup_16bit;
},
function(){
const tea_infuser_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 28, 38],      // 1 outline
    [112, 126, 148],   // 2 silver mesh deep shade
    [168, 182, 204],   // 3 silver mid
    [222, 232, 246],   // 4 silver bright highlight
    [255, 255, 255],   // 5 crisp metallic spark glint
    [62, 74, 92],      // 6 dark mesh interior pores
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.24; // gentle pendulum swing!
    const pivX = 34, pivY = 10;

    grid.fill(0);

    // 1) Tiny silver leaf-shaped charm perched at top chain anchor
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const w = 4.2 * (1 - (dx / 5.2) * (dx / 5.2));
        if (Math.abs(dy) <= w * 0.72) {
          let c = 3;
          if (dy < -1 || dx < -2) c = 4;
          else if (dy > 1 || dx > 2) c = 2;
          if (Math.abs(dy) < 0.6 && dx > -3 && dx < 3) c = 5;
          px(pivX + dx, pivY + dy, c);
        }
      }
    }

    // 2) Fine silver chain swinging down from anchor to spherical tea ball
    const len = 34;
    const bx = Math.round(pivX + Math.sin(ang) * len);
    const by = Math.round(pivY + Math.cos(ang) * len);
    for (let k = 4; k < len - 11; k += 2) {
      const cx = Math.round(pivX + Math.sin(ang) * k);
      const cy = Math.round(pivY + Math.cos(ang) * k);
      px(cx, cy, k % 4 === 0 ? 4 : 3);
      px(cx + 1, cy + 1, 2);
    }

    // Hook loop collar sitting on top of tea sphere
    const hx = Math.round(pivX + Math.sin(ang) * (len - 13));
    const hy = Math.round(pivY + Math.cos(ang) * (len - 13));
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) px(hx + dx, hy + dy, dy < 0 ? 4 : 2);
      }
    }

    // 3) Round silver mesh spherical tea ball with crisp crosshatch weave & center seam band!
    const r = 13;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        // Center horizontal clasp rim band
        if (Math.abs(dy) <= 1) {
          let c = 3;
          if (dx < -4) c = 4;
          else if (dx > 5 || dy === 1) c = 2;
          if (dx === -7 && dy === 0) c = 5;
          px(bx + dx, by + dy, c);
          continue;
        }
        // Fine crosshatch metallic screen mesh illusion
        const pore = ((dx & 1) === 0 && (dy & 1) === 0);
        let c = 3;
        if (pore) {
          c = (dx < -3 && dy < -3) ? 3 : 6;
        } else {
          if (d > 0.85 && (dx > 2 || dy > 2)) c = 2;
          else if (dx < -3 && dy < -3) c = 4;
          else if (dx > 4 && dy > 2) c = 2;
        }
        // Solid crisp metallic rim ring
        if (d > 0.86) c = dx < 0 && dy < 0 ? 4 : 2;
        px(bx + dx, by + dy, c);
      }
    }

    // Side clasp latch hinge tab
    px(bx + r, by - 1, 4); px(bx + r + 1, by, 3); px(bx + r, by + 1, 2);

    // Specular gleaming metallic sparkle sliding across sphere curve
    const glintOn = Math.abs(Math.sin(ph)) > 0.65;
    px(bx - 6, by - 6, 5);
    px(bx - 5, by - 6, 5);
    px(bx - 6, by - 5, 4);
    if (glintOn) {
      px(bx - 6, by - 7, 5);
      px(bx - 7, by - 6, 5);
      px(bx - 5, by - 5, 5);
    }

    flush();
    return canvas;
  };
})();
return tea_infuser_16bit;
},
function(){
const foam_soap_pump_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 34, 48],      // 1 outline
    [255, 255, 255],   // 2 fluffy pure white foam / ceramic hi
    [232, 232, 238],   // 3 muted white ceramic bottle
    [194, 198, 212],   // 4 bottle soft shade
    [152, 160, 178],   // 5 bottle deep shade / shadow
    [214, 224, 240],   // 6 foam cool shade
    [186, 198, 218],   // 7 pump neck metallic mid
    [122, 134, 156],   // 8 pump neck deep shade
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function roundRect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const dx = x < x0 + r ? x0 + r - x : x >= x0 + w - r ? x - (x0 + w - r - 1) : 0;
        const dy = y < y0 + r ? y0 + r - y : y >= y0 + h - r ? y - (y0 + h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) fn(x, y, x - x0, y - y0);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Pump presses down smoothly 0..10, holds while foam puffs out 10..34, springs back!
    let press = 0, foamAmt = 0;
    if (t < 10) {
      press = Math.round((t / 10) * 5);
      foamAmt = Math.max(0, (t - 4) / 6);
    } else if (t < 30) {
      press = 5;
      foamAmt = 1.0 + 0.14 * Math.sin(((t - 10) / 20) * Math.PI * 2);
    } else if (t < 40) {
      const k = (t - 30) / 10;
      press = Math.round(5 * (1 - k));
      foamAmt = Math.max(0, 1 - k * 1.15);
    }

    grid.fill(0);
    const cx = 36;

    // 1) Wide rounded matte-white ceramic soap bottle body
    roundRect(22, 29, 28, 30, 8, (x, y, lx, ly) => {
      let c = 3;
      if (lx < 7 && ly > 2 && ly < 26) c = 2;
      else if (lx > 18 || ly > 24) c = 4;
      if (lx > 23 || ly > 27) c = 5;
      px(x, y, c);
    });
    // Glossy ceramic vertical reflection bar on left shoulder
    for (let y = 34; y <= 52; y++) {
      px(26, y, 2);
      if (y % 2 === 0) px(27, y, 2);
    }

    // 2) Silver screw neck collar
    for (let y = 24; y <= 29; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        px(x, y, x < cx - 3 ? 2 : x > cx + 3 ? 8 : 7);
      }
    }

    // 3) Pump stem & wide flat foam pump head (moves down with press!)
    const headY = 12 + press;
    for (let y = headY + 5; y <= 24; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        px(x, y, x < cx - 1 ? 2 : x > cx + 1 ? 8 : 7);
      }
    }
    // Wide ergonomic pump head cap
    roundRect(cx - 12, headY, 24, 6, 3, (x, y, lx, ly) => {
      let c = 3;
      if (ly <= 1) c = 2;
      else if (ly >= 4 || lx > 17) c = 4;
      px(x, y, c);
    });
    // Left-pointing angled foam dispenser nozzle spout
    for (let dx = -18; dx <= -10; dx++) {
      const yBase = headY + 2 + Math.round((-10 - dx) * 0.25);
      px(cx + dx, yBase, 2);
      px(cx + dx, yBase + 1, 3);
      px(cx + dx, yBase + 2, 4);
    }

    // 4) Fluffy white cloud puff of soap foam popping out from nozzle tip!
    if (foamAmt > 0.08) {
      const fx = cx - 21;
      const fy = headY + 8;
      const sc = foamAmt;
      const puffs = [
        [0, 0, 5.2], [-4, 2, 3.6], [4, 2, 3.8], [0, -3, 3.8],
        [-2, 5, 3.2], [3, 5, 2.8],
      ];
      for (const [ox, oy, rr] of puffs) {
        const r = Math.max(1, Math.round(rr * sc));
        ellipse(Math.round(fx + ox * sc), Math.round(fy + oy * sc), r, r, (x, y, dx, dy) => {
          px(x, y, dy > 1 || dx > 2 ? 6 : 2);
        });
      }
      // Crisp tiny floating bubble dot below puff
      if (sc > 0.7) {
        ellipse(fx - 2, fy + Math.round(9 * sc), 2, 2, (x, y, dx, dy) => px(x, y, dy > 0 ? 6 : 2));
      }
    }

    flush();
    return canvas;
  };
})();
return foam_soap_pump_16bit;
},
function(){
const bath_bomb_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [48, 34, 58],      // 1 soft plum outline
    [252, 186, 206],   // 2 pastel pink main
    [226, 134, 168],   // 3 pastel pink shade
    [255, 224, 234],   // 4 pale pink highlight
    [154, 212, 246],   // 5 pastel blue main
    [108, 166, 218],   // 6 pastel blue shade
    [206, 238, 255],   // 7 pale blue highlight
    [255, 255, 255],   // 8 white marble / fizz glint
    [224, 198, 246],   // 9 soft lavender blend band
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const jitX = (t % 6 === 1 || t % 6 === 4) ? 1 : (t % 6 === 2 ? -1 : 0);
    const jitY = (t % 8 === 3) ? -1 : 0;
    grid.fill(0);
    fx.fill(0);

    const cx = 34 + jitX, cy = 36 + jitY, r = 19;

    // 1) Round marbled pastel-pink & sky-blue bath bomb (NO water/background!)
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        const u = dx / r, v = dy / r;
        // Flowing marbled diagonal swirls mixing pink, blue & creamy lavender-white
        const swirl = Math.sin(u * 3.8 + v * 2.8 + Math.sin(v * 3.2 - u * 1.5) * 1.4);
        const shade = (dx * 0.45 + dy * 0.55) / r + (d > 0.82 ? 0.35 : 0);
        let c;
        if (swirl > 0.35) {
          c = shade > 0.38 ? 3 : shade < -0.35 ? 4 : 2;
        } else if (swirl < -0.35) {
          c = shade > 0.38 ? 6 : shade < -0.35 ? 7 : 5;
        } else {
          c = shade > 0.42 ? 3 : shade < -0.38 ? 8 : 9;
        }
        // Pressed fizzy mineral grain speckles
        if (((dx * 7 + dy * 13) & 15) === 0 && d < 0.88) {
          c = c === 2 ? 4 : c === 5 ? 7 : 8;
        }
        // Subtle equatorial mold seam line across middle
        if (Math.abs(dy + Math.round(dx * 0.12)) === 0 && d < 0.96) {
          c = swirl > 0 ? 3 : 6;
        }
        px(cx + dx, cy + dy, c);
      }
    }
    // Crisp specular round highlight on top-left
    px(cx - 8, cy - 8, 8); px(cx - 7, cy - 8, 8);
    px(cx - 9, cy - 7, 8); px(cx - 8, cy - 7, 4);

    // 2) Pastel fizzy micro-bubbles popping out all around & drifting upward!
    const bubs = [
      { bx: 15, by: 28, r: 2, c: 2, off: 0 },
      { bx: 53, by: 30, r: 2, c: 5, off: 8 },
      { bx: 20, by: 16, r: 2, c: 8, off: 16 },
      { bx: 48, by: 17, r: 2, c: 4, off: 24 },
      { bx: 30, by: 13, r: 1, c: 7, off: 32 },
      { bx: 40, by: 15, r: 1, c: 9, off: 40 },
      { bx: 11, by: 38, r: 1, c: 7, off: 20 },
      { bx: 56, by: 40, r: 1, c: 4, off: 28 },
      { bx: 23, by: 54, r: 1, c: 5, off: 12 },
      { bx: 46, by: 54, r: 1, c: 2, off: 36 },
    ];
    for (const b of bubs) {
      const prog = ((t + b.off) % 24) / 24;
      const by = Math.round(b.by - prog * 9);
      const bx = Math.round(b.bx + Math.sin(prog * Math.PI * 2) * 1.4);
      if (by < 6 || by > 59) continue;
      if (b.r === 2 && prog < 0.78) {
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (Math.abs(ox) + Math.abs(oy) <= 2) {
              fpx(bx + ox, by + oy, ox < 0 && oy < 0 ? 8 : b.c);
            }
          }
        }
      } else {
        fpx(bx, by, b.c);
        if (prog < 0.5) fpx(bx + 1, by, 8);
      }
    }

    flush();
    return canvas;
  };
})();
return bath_bomb_16bit;
},
function(){
const eco_shopping_bag_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 34, 24],      // 1 outline
    [82, 96, 58],      // 2 muted olive deep fold
    [126, 144, 88],    // 3 muted olive main cloth
    [164, 182, 120],   // 4 muted olive highlight
    [194, 212, 152],   // 5 nylon fabric sheen
    [102, 118, 72],    // 6 stitched pocket border / back strap
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breeze = Math.sin(ph) * 2.0;
    grid.fill(0);

    const cx = 34;

    // 1) Back loop strap with wide open shopping-bag gap!
    for (let y = 9; y <= 25; y++) {
      for (let dx = -17; dx <= 17; dx++) {
        const outer = (dx * dx) / 289 + ((y - 25) * (y - 25)) / 256 <= 1.0;
        const inner = (dx * dx) / 169 + ((y - 25) * (y - 25)) / 144 <= 1.0;
        if (outer && !inner && Math.abs(dx) > 4) {
          px(cx + dx + Math.round(breeze * 0.2), y, 6);
        }
      }
    }

    // 2) Wide soft boxy rectangular nylon eco tote bag (NO text/contents!)
    for (let y = 24; y <= 58; y++) {
      const v = (y - 24) / 34;
      const sway = Math.round(breeze * v * v);
      const flare = Math.round(v * 3);
      const roundBot = y > 55 ? (y - 55) : 0;
      const hw = 19 + flare - roundBot;
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        const fold = Math.sin(u * 4.8 + v * 2.2 - Math.sin(ph) * 0.9);
        let c = 3;
        if (fold > 0.42 && u < 0.35) c = 4;
        else if (fold < -0.45 || u > 0.68 || v > 0.89) c = 2;
        if (fold > 0.78 && u < -0.1 && v < 0.72) c = 5;
        if (y === 24) c = 2;
        else if (y === 25) c = 4;
        px(cx + dx + sway, y, c);
      }
    }

    // 3) Small sewn square folding storage pocket on lower-right corner
    const pSway = Math.round(breeze * 0.72);
    const px0 = cx + 4 + pSway, py0 = 42, pw = 12, ph2 = 11;
    for (let y = py0; y < py0 + ph2; y++) {
      for (let x = px0; x < px0 + pw; x++) {
        let c = 3;
        if (y === py0 || y === py0 + ph2 - 1 || x === px0 || x === px0 + pw - 1) {
          c = ((x + y) & 1) === 0 ? 2 : 6;
        } else if (y === py0 + 1) {
          c = 4;
        }
        px(x, y, c);
      }
    }
    px(px0 + 5, py0 + 3, 5);
    px(px0 + 5, py0 + 4, 2);

    // 4) Wide curved pair of front handles clearly forming tote silhouette
    for (let y = 10; y <= 29; y++) {
      for (const side of [-1, 1]) {
        if (y >= 24) {
          const hxCenter = side * 12;
          for (let ox = -2; ox <= 2; ox++) {
            px(cx + hxCenter + ox, y, ox === -2 ? 4 : ox === 2 ? 2 : 3);
          }
        }
      }
      if (y < 24) {
        for (let dx = -14; dx <= 14; dx++) {
          const outer = (dx * dx) / 196 + ((y - 24) * (y - 24)) / 196 <= 1.0;
          const inner = (dx * dx) / 81 + ((y - 24) * (y - 24)) / 100 <= 1.0;
          if (outer && !inner) {
            px(cx + dx, y, y < 14 ? 4 : dx > 6 ? 2 : 3);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return eco_shopping_bag_16bit;
},
function(){
const lunch_bento_box_16bit = (() => {
  // 二段ランチボックス 12fps・48コマ ★記念の #4000★
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [30, 22, 28],      // 1 outline
    [255, 255, 255],   // 2 white container highlight / glint
    [224, 228, 240],   // 3 white container main
    [176, 184, 206],   // 4 white container deep shade
    [156, 98, 46],     // 5 warm wood grain dark
    [206, 146, 78],    // 6 warm wood lid main
    [238, 192, 118],   // 7 bright wood lid highlight
    [24, 38, 86],      // 8 navy elastic band deep
    [42, 66, 134],     // 9 navy elastic band main
    [82, 118, 196],    // 10 navy band highlight
    [76, 48, 30],      // 11 inner dark bento lip shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Wooden lid lifts gently up 5px and settles softly closed!
    let lift = 0;
    if (t >= 8 && t < 16) lift = Math.round(((t - 8) / 8) * 5);
    else if (t >= 16 && t < 28) lift = 5;
    else if (t >= 28 && t < 36) lift = Math.round((1 - (t - 28) / 8) * 5);
    const sheenX = 16 + Math.round((t / N) * 36);

    grid.fill(0);
    const cx = 34, rx = 24, ry = 10;

    // 1) Lower white oval bento tier (y: 37..55)
    for (let y = 37; y <= 55; y++) {
      const bottomTrim = y > 51 ? Math.round((y - 51) * 1.4) : 0;
      for (let dx = -rx + bottomTrim; dx <= rx - bottomTrim; dx++) {
        const curveY = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
        const py = Math.min(58, y + Math.floor(curveY * 0.42));
        const u = dx / rx;
        let c = 3;
        if (u < -0.35) c = 2;
        else if (u > 0.48 || y > 52) c = 4;
        if (y === 37) c = 1; // crisp tier seam groove
        if (Math.abs(dx + cx - sheenX) <= 1 && u < 0.3 && y > 38 && y < 52) c = 2;
        px(cx + dx, py, c);
      }
    }

    // 2) Upper white oval bento tier (y: 25..38)
    for (let y = 25; y <= 38; y++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const curveY = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
        const py = y + Math.floor(curveY * 0.42);
        const u = dx / rx;
        let c = 3;
        if (u < -0.35) c = 2;
        else if (u > 0.48 || y > 36) c = 4;
        if (Math.abs(dx + cx - sheenX) <= 1 && u < 0.3 && y > 26 && y < 36) c = 2;
        px(cx + dx, py, c);
      }
    }
    // Crisp dark tier dividing shadow line between upper & lower containers
    for (let dx = -rx; dx <= rx; dx++) {
      const curveY = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
      px(cx + dx, 39 + Math.floor(curveY * 0.42), 1);
    }

    // Inner dark recessed top rim revealed briefly when wooden lid lifts!
    ellipse(cx, 25, rx - 1, ry - 1, (x, y, dx, dy, d) => {
      px(x, y, d > 0.85 ? 2 : 11);
    });

    // 3) Deep navy-blue elastic bento band wrapping vertically around center front!
    for (let y = 29; y <= 57; y++) {
      const inBandBot = y > 53 ? 1 : 0;
      const bw = 6 - inBandBot;
      for (let dx = -bw; dx <= bw; dx++) {
        let c = 9;
        if (dx <= -3) c = 10;
        else if (dx >= 4 || y > 54) c = 8;
        if (y === 29) c = 1;
        if (Math.abs(y - 43) <= 0 && Math.abs(dx) < bw) c = 8;
        if (Math.sin(ph) > 0.4 && dx === -3 && y >= 31 && y <= 51) c = 2;
        px(cx + dx, y, c);
      }
    }

    // 4) Warm bright honey wood-grain oval lid floating up with lift!
    const lidY = 23 - lift;
    // Wooden lid outer vertical rim lip
    for (let y = lidY; y <= lidY + 4; y++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const curveY = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
        const py = y + Math.floor(curveY * 0.42);
        px(cx + dx, py, dx > 12 || y === lidY + 4 ? 5 : dx < -10 ? 7 : 6);
      }
    }
    // Top oval wood lid surface with rich curved horizontal wood-grain lines!
    ellipse(cx, lidY, rx, ry, (x, y, dx, dy, d) => {
      const grain = Math.sin((dy + Math.sin(dx * 0.12) * 1.8) * 1.15);
      let c = 6;
      if (grain > 0.55 || (dx < -6 && dy < -2)) c = 7;
      else if (grain < -0.58 || d > 0.9 && dy > 2) c = 5;
      if (Math.abs(dx + cx - sheenX) <= 2 && dy >= -4 && dy <= -2) c = 2;
      px(x, y, c);
    });

    // Navy band strap wraps smoothly across lid top & front lip when lid is closed
    if (lift <= 1) {
      for (let dy = -ry; dy <= ry; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.0) {
            px(cx + dx, lidY + dy, dx <= -3 ? 10 : dx >= 4 ? 8 : 9);
          }
        }
      }
      for (let y = lidY + 4; y <= 29; y++) {
        for (let dx = -6; dx <= 6; dx++) {
          px(cx + dx, y, dx <= -3 ? 10 : dx >= 4 ? 8 : 9);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return lunch_bento_box_16bit;
}
]);
