window.pixelBatch("2511-16bit",[
function(){
const mace_16bit = (() => {
  // メイス　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    G: "#ffc523", K: "#201729", O: "#d97a12", S: "#788eb7",
    W: "#fffefb", Y: "#ffed76", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b", w: "#3a2224"
  };

  const mace = { x: 7, y: 6, rows: [
    "......................................................K.",
    ".............................................K.......KWK",
    "............................................KDK....KKWK.",
    "...........................................KDDDK.KKCWK..",
    "..........................................KAADDDKCCBBK..",
    ".........................................KASAADCCCBBK...",
    ".............................KKKKKKKKK.KKSSDACCCCBBBK...",
    "............................KWWWWWWWWWKSSSDDASCCBBBK....",
    ".............................KCCCAAAAAASSDDASASBBBBDK...",
    "..............................KCCAAAAAAADDDSSSSCBBDDDK..",
    "..............................KCCAAAAAAAADDSSSCACBBDDDK.",
    "...............................KCAAAAAAAAASSDCACABBBDK..",
    "...............................KCAAAAAAAACCDSAAAACABK...",
    "................................KAAAAAAACCDCAAAACABK....",
    "................................KSAAAAACCDCWBAAAAAK.....",
    "...............................KASAAAASCDCCBBBAAAK......",
    "..............................KASDDAASSDCWBBBBBAAK......",
    ".............................KDAAAASSSDSABBBBBBBK.......",
    "............................KDDDAASASDCABBBBBBBBCK......",
    ".............................KDDDASSDCABBBBBBBBBCK......",
    "..............................KDDDSSCABBBBBBBBBBCK......",
    "..............................KCDDDSBCAABBBBBBBBCK......",
    ".............................KCCADDDBBBCAASSSSSSCK......",
    "............................KCCAASDDDBBABKKSSSSSCK......",
    "...........................KCCAASBBDDDBBK..KKSSSCK......",
    "..........................KCCAASBBKKDDDK.....KKSCK......",
    ".........................KCCAASBBK..KDK........KK.......",
    "........................KCCAASBBK....K..................",
    ".......................KCCAASBBK........................",
    "......................KCCAASBBK.........................",
    ".....................KCCAASBBK..........................",
    "....................KCCAASBBK...........................",
    "..................KKCCAASBBK............................",
    ".................KYCCAASBBK.............................",
    "................KYYYAASBBK..............................",
    "...............KYYYYGSBBK...............................",
    "...............KtYYGOOBK................................",
    "..............KwwuGOOOOK................................",
    ".............KttwwnOOOK.................................",
    "............KttuuwwnOK..................................",
    "...........KwwuunnwKK...................................",
    "..........KttwwnnnK.....................................",
    ".........KttuuwwnK......................................",
    "........KtwuunnwK.......................................",
    ".......KttuwnnnK........................................",
    "......KwtuunwnK.........................................",
    ".....KtwwunnnK..........................................",
    "..KKKttuwwnnK...........................................",
    ".KDDDDDunwwK............................................",
    "KDCCCBBDnnK.............................................",
    "KDCCBBBDnK..............................................",
    "KDCBBBBDK...............................................",
    "KDBBBBBDK...............................................",
    "KDBBBBBDK...............................................",
    ".KDDDDDK................................................",
    "..KKKKK................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -1, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const ang = -0.08 * pulse(t, 4, 16, 20, 32);
    tilt(mace, 16, 52, ang);
    if (t >= 10 && t <= 16) shine(37, 13, 2, "W");
    if (t >= 16 && t <= 22) shine(59, 8, 2, "W");
    if (t >= 22 && t <= 28) shine(54, 29, 2, "W");
    return canvas;
  };
})();
return mace_16bit;
},
function(){
const warhammer_16bit = (() => {
  // ウォーハンマー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    K: "#201729", S: "#788eb7", W: "#fffefb", f: "#d6995b",
    n: "#5c3322", t: "#b06e3c", u: "#844b2b"
  };

  const hammer = { x: 6, y: 15, rows: [
    "..........................................K....KK...........",
    ".........................KKKKKKK........KKCK.KKWWK..........",
    "........................KWCCCCCCKK.....KCCCCKWWWWK..........",
    ".......................KWWCCCCCCCCK...KCCCCAAAWWK...........",
    "......................KWWWCCCCCCCCCK.KCCCAAAABBWK...........",
    ".....................KAAAAAAAAAAAAAAKCCCAAAABBBK............",
    "......................KKAAAAAAAAAAAACCCCCAABBBBCK...........",
    "........................KKAAAAAAAAACCCCCSSBBBBDCCK..........",
    "..........................KKAAAAAACCCCCSSSSBBBDDCCK.........",
    "............................KSSSSCCCCCSSASDDBDDDACCK........",
    ".............................KKSCCCCCSSSSDDDDDDAAACCK.......",
    "...............................KCCCCSSWSDDDDDDAAAAACCK......",
    "................................KCCSSSSDDDDDDSSAAAAACCKK....",
    "................................KfSSSSDDDDDDSSSSAAAAACCCK...",
    "...............................KfftSSDDDDDDBSSSSSAAAAAACCK..",
    "..............................KffttuDDDDDDBBBSSSSSAAAAAAWWK.",
    ".............................KffttuunDDDDBBBBBSSSSSAAAAWWWWK",
    "............................KffttuunKKDDBBBBBBBSSSSSSAWWWWWK",
    "...........................KAfttuunK..KDDBBBBBBBSSSSSWWWWWDK",
    "..........................KAAStuunK....KDDBBBBBBBSSSCWWWWDK.",
    ".........................KffSSBunK......KDDBBBBBBBSCCCWWDK..",
    "........................KffttBBBK........KDDBBBBBBCCCCCDK...",
    ".......................KffttuuBK..........KDDBBBBAACCCDK....",
    "......................KffttuunK............KDBBBAAAACDK.....",
    ".....................KffttuunK.............KDDBAAAAADK......",
    "....................KAfttuunK...............KDAAAAADK.......",
    "...................KAAStuunK.................KAAAADK........",
    "..................KffSSBunK...................KAADK.........",
    ".................KffttBBBK.....................KDK..........",
    "................KffttuuBK.......................K...........",
    "...............KffttuunK....................................",
    "..............KffttuunK.....................................",
    ".............KAfttuunK......................................",
    "............KAAStuunK.......................................",
    "...........KffSSBunK........................................",
    "..........KffttBBBK.........................................",
    ".........KffttuuBK..........................................",
    "........KffttuunK...........................................",
    ".......KffttuunK............................................",
    "......KAfttuunK.............................................",
    ".....KAAStuunK..............................................",
    "...KKffSSBunK...............................................",
    "..KAAAttBBBK................................................",
    ".KAAAABuuBK.................................................",
    "KAAAABBBnK..................................................",
    "KAAABBBBK...................................................",
    "KAABBBBBK...................................................",
    ".KBBBBBK....................................................",
    "..KBBBK.....................................................",
    "...KKK......................................................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -1, y + -5, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = -5 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = -5 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ang = 0.09 * pulse(t, 6, 18, 22, 34);
    tilt(hammer, 15, 55, ang);
    if (t >= 16 && t <= 26) {
      shine(56, 33, Math.round(2.5 * pulse(t, 16, 20, 22, 26)), "W");
    }
    if (t >= 26 && t <= 34) {
      shine(29, 12, 2, "W");
    }
    return canvas;
  };
})();
return warhammer_16bit;
},
function(){
const ironscythe_16bit = (() => {
  // 死神の大鎌　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", E: "#bd1734", K: "#201729",
    M: "#7a1536", P: "#ff7f7d", R: "#f33743", S: "#788eb7",
    W: "#fffefb", d: "#2c2938", g: "#413e52", m: "#5f5d74",
    s: "#86869e"
  };

  const scythe = { x: 9, y: 4, rows: [
    "...................................KKKKKK................",
    "..............................KKKKKWWWWWWKK..............",
    "...........................KKKWWWWWWWWWWWWWKK............",
    ".........................KKWWWWWCCCCCCCCCCCCWKK..........",
    ".......................KKWWWCCCCCCCCCCCCCCCCCCWK.K.......",
    ".....................KKWWWCCCCAAAAAAAAAAAAAAAACCKCK......",
    "...................KKWWWCCCAAAAAAAAAAAAAAAAAAAACCK.......",
    "..................KWWWCCCAAAAASSSSSSSSSSSSSSPPPCCCK......",
    ".................KWWCCCAAASSSSSSSSSSSSSSSSSPMPRRmACK.....",
    "................KWWCCAAASSSSSgggggggggggggPPPMMREAAK.....",
    "...............KWCCAAASSSSgggdddddddddddggMPPRMMEEAK.....",
    "..............KWCCAASSSggddddddKKKKddddddPPMRREMMESK.....",
    ".............KWCCAASSggdddKKKKK....KKKKKMPPRMEEEEKK......",
    "............KWCCAASSgddKKK............KPMMPRRMMEK........",
    "...........KWCCASSgddKK..............KPPPPMREEMK.........",
    "..........KWCCASSgdKK................KMMPRRERRK..........",
    ".........KWWCASSddK...................KMMREEERRK.........",
    ".........KWCASgdKK...................KssMMEEEERRK........",
    "........KWCASgdK....................KssmdEMEEERRKKKK.....",
    ".......KWCASgdK.....................KsmmddKKEEERRRRRKKK..",
    ".......KCASgdK.....................KssmdddK.KEEERRRERRRK.",
    "......KWCAgdK.....................KssmdddK...KKEEEEEEERRK",
    ".....KWCASdK......................KsmmddK......KKKKKEEERK",
    ".....KWASdK......................KsmmddK............KKEK.",
    "....KWCSdK......................KssmdddK..............K..",
    "....KCAgK......................KssmdddK..................",
    "...KWASK.......................KsmmddK...................",
    "...KCSdK......................KssmdddK...................",
    "..KWAdK......................KssmdddK....................",
    "..KCgK.......................KsmmddK.....................",
    "..KAK.......................KsmmddK......................",
    ".KWdK......................KssmdddK......................",
    ".KSK......................KssmmddK.......................",
    "KCK.......................KsmmddK........................",
    "KSK......................KssmdddK........................",
    ".K......................KssmdddK.........................",
    "........................KsmmddK..........................",
    ".......................KssmdddK..........................",
    "......................KssmdddK...........................",
    "......................KsmmddK............................",
    ".....................KsmmddK.............................",
    "....................KssmdddK.............................",
    "...................KssmdddK..............................",
    "...................KsmmddK...............................",
    "..................KssmdddK...............................",
    ".................KssmdddK................................",
    ".................KsmmddK.................................",
    "................KsmmddK..................................",
    "...............KssmdddK..................................",
    "..............KssmmddK...................................",
    "..............KsmmddK....................................",
    ".............KssmdddK....................................",
    "............KssmdddK.....................................",
    "............KsmmddK......................................",
    "...........KssmdddK......................................",
    "..........KssmdddK.......................................",
    "..........KsmmddK........................................",
    "........KKsmmddK.........................................",
    ".......KAAAmdddK.........................................",
    "......KAAAggddK..........................................",
    "......KAAgggdK...........................................",
    "......KAggggdK...........................................",
    ".......KgggdK............................................",
    "........KKKK............................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 0, y + 1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ang = -0.07 * pulse(t, 4, 18, 22, 38);
    tilt(scythe, 24, 58, ang);
    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const sx = Math.round(50 - k * 39);
      const sy = Math.round(16 - Math.sin(k * Math.PI) * 5 + k * 21);
      dot(sx, sy, "W");
      dot(sx - 1, sy + 1, "C");
      if (k > 0.8) shine(sx, sy, 2, "W");
    }
    return canvas;
  };
})();
return ironscythe_16bit;
},
function(){
const lance_16bit = (() => {
  // 騎士槍　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    F: "#fffbd0", G: "#ffc523", J: "#ad531d", K: "#201729",
    O: "#d97a12", S: "#788eb7", T: "#f79f2a", W: "#fffefb",
    Y: "#ffed76", a: "#233b7a", b: "#2c62bd", c: "#4498eb",
    e: "#7fd4ff", i: "#ccf3ff", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b", z: "#182147"
  };

  const lance = { x: 5, y: 8, rows: [
    "...........................................................K.",
    ".........................................................KKCK",
    "........................................................KWCK.",
    ".......................................................KWCCK.",
    "......................................................KWCCK..",
    ".....................................................KWCCK...",
    "....................................................KWCCK....",
    "..................................................KKWCaK.....",
    ".................................................KWWCaK......",
    "................................................KWecbK.......",
    "...............................................KeecbSK.......",
    "..............................................KeccASK........",
    "............................................KKecCASK.........",
    "...........................................KWWCCASK..........",
    "..........................................KWWCCAaK...........",
    ".........................................KWWCcbaK............",
    "........................................KeeccbaaK............",
    ".......................................KeeccbaaK.............",
    ".....................................KKeeccASSK..............",
    "....................................KWWWCCASSK...............",
    "...................................KWWWCCASSK................",
    "..................................KWWWCCAAaK.................",
    ".................................KWeeccbbaK..................",
    "................................KeeeccbbaaK..................",
    "..............................KKeecccbbaaK...................",
    ".............................KeeecccAASSK....................",
    "............................KWWWCCCAASSK.....................",
    "...........................KWWWCCCAASSK......................",
    "..........................KWWWCCCAASSK.......................",
    "........................KKeeecccbbaaK........................",
    ".......................KeeeecccbbaaaK........................",
    "......................KeeeecccbbaaaK.........................",
    ".....................KWWWWCCCAAASSK..........................",
    "....................KWWWWCCCAAASSK...........................",
    "...................KWWWWCCCAAASSK............................",
    ".................KKWeeeCCCAAASSK.............................",
    "...............KKWWWWecccbbbaaaK.............................",
    ".............KKWWWWWCCccbbbaaaK..............................",
    "...........KKWWWWWCCCAAbbbaaaK...............................",
    ".........KKWWWWWWCCCAAASASaaK................................",
    "........KYYWWWWCCCCAAASSBSSK.................................",
    "........KYYYWWCCCCAAASSSBBK..................................",
    "........KSSYYCCCCAAASSSBBK...................................",
    ".......KSSSSYYCCAAASSSBBBK...................................",
    ".......KSSSSSYGAAAASSSBBK....................................",
    "........KSSSSSGGAASSSBBBK....................................",
    ".........KSSSDDGGSSSBBBK.....................................",
    ".........KtSDDDDOOSSBBBK.....................................",
    "........KttuDDDDDOOBBBK......................................",
    ".......KttuunDDDDDOOBBK......................................",
    "......KttuunnnDDDDDOOK.......................................",
    ".....KttuunnnKKDDDDOOK.......................................",
    "....KttuunnnK..KDDKKK........................................",
    "..KKFtuunnnK....KK...........................................",
    ".KFFYGGnnnK..................................................",
    ".KFYGGTnnK...................................................",
    "KFYGGTOJK....................................................",
    ".KGGTOJK.....................................................",
    ".KTTOJJK.....................................................",
    "..KKJKK......................................................",
    "....K........................................................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 2, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const k = pulse(t, 6, 15, 19, 30);
    const d = Math.round(k * 2.5);
    paint(lance, d, -d);
    if (t >= 10 && t <= 32) {
      sheen(lance, 26 + (t - 10) * 2.2, -1.0, 3.6, function(ch, dist) {
        if (ch === "K" || ch === "z" || ch === "a" || ch === "n" || ch === "u") return null;
        return dist < 1.6 ? "W" : "i";
      }, d, -d);
    }
    return canvas;
  };
})();
return lance_16bit;
},
function(){
const ironclaws_16bit = (() => {
  // 鉄の鉤爪　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", F: "#fffbd0",
    G: "#ffc523", K: "#201729", W: "#fffefb", d: "#2c2938",
    g: "#413e52", m: "#5f5d74", s: "#86869e"
  };

  const clawTop = { x: 23, y: 13, rows: [
    ".................KKKKKKK..............",
    "............KKKKKWWWWWWWKKKKK.........",
    "........KKKKWWWWWWWWWWWWWWWWWKKK......",
    ".....KKKWWWWWWCCCCCCAAAAAACCCWWWKK....",
    "...KKWWWWWWCCCCAAABBBBBBBBBBBWWWWWKKK.",
    "..KWWWWWCCCCAAABBBBBBKKKKKKKKKWWWWWWWK",
    ".KWWWWCCCAAABBBBBKKKK.........KKKKKKWK",
    "KWWWCCCAAABBBBKKK...................K.",
    "KCCCCAAABBBBKK........................",
    "KCCAAABBBBKK..........................",
    ".KAABBBBKK............................",
    "..KBBBKK..............................",
    "...KKK................................"
  ] };

  const clawMid = { x: 23, y: 28, rows: [
    "...........KKKKKK.....................",
    "...KKKKKKKKWWWWWWKKKKKKK..............",
    "..KWWWWWWWWWWWWWWWWWWWWWKKKK..........",
    ".KWWWWWWWCCCCCCCCCCCCCCWWWWWKKK.......",
    "KWWCCCCCCCCAAAAAAAAAAAAAACCCWWWKK.....",
    "KCCCCAAAAAABBBBBBBBBBBBBBBBAAWWWWKKK..",
    "KAAAAABBBBBBBBBBKKKKKKKKKKKKBBWWWWWWK.",
    ".KBBBBBBBBKKKKKK............KKKKKWWWWK",
    "..KBBBBKKK.......................KKKK.",
    "...KKKK..............................."
  ] };

  const clawBot = { x: 23, y: 41, rows: [
    "...KKKKKKKK...........................",
    "..KWWWWWWWWKKKKKK.....................",
    ".KWWWWWWWWWWWWWWWKKKK.................",
    "KCCCCCCCCCCCWWWWWWWWWKKK..............",
    "KCCCCCCAAACCCCCCCCCWWWWWKKK...........",
    "KAAAAAAAAAAAAAAAAAACCCCWWWWKK.........",
    ".KBBBBBBBBBBBBBBBBBBBAAACCWWWKK.......",
    "..KBBBBBBKKKKKKKKKBBBBBBBBACCWWKK.....",
    "...KKKKKK.........KKKKKKKBBBBWWWWKK...",
    ".........................KKKKKWWWWWKK.",
    "..............................KKKWWWWK",
    ".................................KKKWK",
    "....................................K."
  ] };

  const gauntlet = { x: 7, y: 17, rows: [
    ".........K.....KKKKKKK.....",
    "........KKKKKKKgggBsssKK...",
    "...KKKKKKKdgggggggBssAAAK..",
    "..KmmmmmgKdgggggggBsAAAABK.",
    "..KmmmmmgKdgggggggBAAAABBBK",
    "..KmmmmmgKdggFGGggBAAABBBBK",
    "..KmmmmmgKdggGGGggBAABBBBBK",
    "..KmmmmmgKdggGGGggBsBBBBBK.",
    "..KmmmmmgKdgggggggBssBBBK..",
    "..KmmmmmgKdgggggggBssssK...",
    ".KmmmmmmgKdgggggggBssssK...",
    ".KmmmmmmgKdgggggggBsssssK..",
    ".KmmmmmmdKddddddddBsssssK..",
    ".KggggggdKddddddddBssAAAK..",
    ".KggggggdKddddddddBsAAAABK.",
    ".KggggggdKdddFGGddBAAAABBBK",
    "KgggggggdKdddGGGddBAAABBBBK",
    ".KggggggdKdddGGGddBAABBBBBK",
    ".KggggggdKddddddddBBBBBBBK.",
    ".KggggggdKddddddddBBBBBBK..",
    ".KggggggdKddddddddBBBBBBK..",
    ".KggggggdKddddddddBBBBBBK..",
    ".KggggggdKddddddddBBBBBK...",
    "..KgggggdKddddddddBBBBBK...",
    "..KgggggdKddddddddBBBAAAK..",
    "..KgggggdKdddFGGddBBAAAABK.",
    "..KgggggdKdddGGGddBAAAABBBK",
    "..KgggggdKdddGGGddBAAABBBBK",
    "..KgggggdKddddddddBAABBBBBK",
    "..KgggggdKddddddddBBBBBBBK.",
    "...KKKKKKKddddddddBBBBBBK..",
    "........KKKKKKKdddBBBBKK...",
    ".........K.....KKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -1, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const spread = Math.round(2.0 * pulse(t, 6, 16, 22, 34));
    paint(clawTop, 0, -spread);
    paint(clawMid, 1 * (spread > 0 ? 1 : 0), 0);
    paint(clawBot, 0, spread);
    paint(gauntlet);
    if (t >= 12 && t <= 20) shine(56, 17 - spread, 2, "W");
    if (t >= 18 && t <= 26) shine(58, 32, 2, "W");
    if (t >= 24 && t <= 32) shine(56, 49 + spread, 2, "W");
    return canvas;
  };
})();
return ironclaws_16bit;
},
function(){
const steelknuckles_16bit = (() => {
  // 鋼の拳甲　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    G: "#ffc523", J: "#ad531d", K: "#201729", S: "#788eb7",
    W: "#fffefb", d: "#2c2938", g: "#413e52", m: "#5f5d74"
  };

  const knuckle = { x: 6, y: 10, rows: [
    "...................KKKKKKKKKKKK..................",
    "..................KSSSWWWWWWWWWKK................",
    "..................KSSSWWWWWWWWWWWKK..............",
    "..................KSBBWWWWWWWWWWWDDKK..KKKKK.....",
    "..................KSBBWWWWWWWWWWWDDCWKKDDCDDK....",
    "..................KSBBWWWWWWWWWWWDDCWWDWWCCADK...",
    "..............KKKKSSBBWWWWWWWWWWWDDCWWDWWCAADK...",
    ".....KKKKKKKKKmmmmSSBBWWWWWWWWWWWDDCWCCCCAABBK...",
    "....KdddgmmmmmmmmmSSBBWWWWWWWWWWWDDCCCDCAABBDK...",
    "....KddggmmmmmmmggSSBBWWWWWWWWWWWDDCCCDAABBBDK...",
    "...KdddgmmmggggggSSSBBWWWWWWWWWWWDDCCCCDDBDDK....",
    "...KddggmmgggggdddSSBBWWWWWWWWWWCDDCCCCCCCCCK....",
    "..KdddgmmmddddddddSSBBDDDDDDDDDDDDDDDDDDDDDDK....",
    "..KddggmmddddddddKSSBBWWWWWWWCCCCDDCCCCCCCAAAKK..",
    "..KddgmmmdddKKKKKKSSBBWWWWWWCCCCCDDCCCCCAADDCDDK.",
    ".KddggmmmKKK.....KSSBBWWWWWCCCCCCDDCCCCAADWWCCADK",
    ".KddggmmK........KSSBBWWWCCCCCCCCDDCCCAAADWWCAADK",
    ".KddgmmmK.........KSBBWWCCCCCCCCCDDCAAAAACCCAABBK",
    "KddGGGGGK.........KSBBWCCCCCCCCCCDDCAAAAADCAABBDK",
    "KddGGGGGK.........KSBBCCCCCCCCCCCDDCAAAAADAABBBDK",
    "KddGGdddK.........KBBBCCCCCCCCCCADDCAAAAAADDBDDK.",
    "KddGGdddK.........KBBBCCCCCCCCCAADDCAAAAAAAAAKK..",
    "KddJJdddK.........KBBBDDDDDDDDDDDDDDDDDDDDDDSK...",
    "KddJJdddK.........KBBBCCCCCCAAAAADDCAAAAAASSSKK..",
    "KddJJJJJK.........KBBBCCCCCAAAAAADDCAAAAASDDCDDK.",
    "KddJJJJJK.........KBBBCCCCAAAAAAADDCAAAASDWWCCADK",
    "KdddgmmmK.........KBBBCCAAAAAAAAADDCAASSSDWWCAADK",
    ".KddgmmmK.........KBBBCAAAAAAAAAADDCASSSSCCCAABBK",
    ".KddggmmK........KBBBBAAAAAAAAAAADDCSSSSSDCAABBDK",
    ".KdddgmmmKKK.....KBBBBAAAAAAAAAAADDCSSSSSDAABBBDK",
    "..KddgmmmgggKKKKKKBBBBAAAAAAAAAAADDCSSSSSSDDBDDK.",
    "..KddggmmggggggggKBBBBAAAAAAAAAASDDCSSSSSSSBBKK..",
    "..KdddgmmmdgggggggBBBBDDDDDDDDDDDDDDDDDDDDDDK....",
    "...KddggmmdddddgggBBBBAAAAAAASSSSDDCSSSSBBBBK....",
    "...KdddgmmdddddddBBBBBAAAAAASSSSSDDCSSSDDCDDK....",
    "....KddggmddddddddBBBBAAAASSSSSSSDDCSBDWWCCADK...",
    "....KdddgmddddddddBBBBAAASSSSSSSSDDCBBDWWCAADK...",
    ".....KKKKKKKKKddddBBBBAASSSSSSSSSDDCBBCCCAABBK...",
    "..............KKKKBBBBSSSSSSSSSSSDDCBBDCAABBDK...",
    "..................KBBBSSSSSSSSSSBDDCBBDAABBBDK...",
    "..................KBBBSSSSSSSSSBBDDCBKKDDBDDK....",
    "..................KBBBSSSSSSSBBBBDDKK..KKKKK.....",
    "..................KBBBSSSSSSBBBBBDDK.............",
    "...................KKKKKKKKKKKKKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 2, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const dx = Math.round(2.5 * pulse(t, 6, 12, 16, 28));
    paint(knuckle, dx, 0);
    const studs = [[47,17],[50,27],[50,37],[47,47]];
    for (let i = 0; i < studs.length; i++) {
      const s = 10 + i * 6;
      if (t >= s && t <= s + 7) {
        shine(studs[i][0] + dx, studs[i][1], t === s + 3 ? 2 : 1, "W");
      }
    }
    return canvas;
  };
})();
return steelknuckles_16bit;
},
function(){
const silverdagger_16bit = (() => {
  // 銀の短剣　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", F: "#fffbd0",
    G: "#ffc523", H: "#883b20", J: "#ad531d", K: "#201729",
    L: "#7fe677", N: "#1a683f", O: "#d97a12", S: "#788eb7",
    T: "#f79f2a", U: "#28a653", W: "#fffefb", Y: "#ffed76",
    d: "#2c2938", g: "#413e52", m: "#5f5d74", q: "#d3ffd1"
  };

  const dagger = { x: 7, y: 9, rows: [
    ".................................................K.",
    "................................................KWK",
    "..............................................KKWK.",
    ".............................................KWWK..",
    "............................................KWWWK..",
    "...........................................KWWWK...",
    ".........................................KKWWWK....",
    "........................................KWCWWK.....",
    ".......................................KWCWSK......",
    ".....................................KKWCWSBK......",
    "....................................KWWCWSBK.......",
    "...................................KWWCWSBK........",
    "..................................KWWCWSSK.........",
    "................................KKWWCWASBK.........",
    "...............................KWWWCWASBK..........",
    "..............................KWWCCWASBK...........",
    ".............................KWWCCWASBK............",
    ".......KKK.................KKWWCCWASBK.............",
    "......KGFFK...............KWWWCCWASBBK.............",
    ".....KOOGFFK.............KWWWCCWASSBK..............",
    ".....KOOGGFFK...........KWWWCCWASSBK...............",
    "......KOOGGFFK........KKWWWCCWASSBK................",
    ".......KOOGFFFK......KWWWWCCWASSBK.................",
    ".......KOOOGFFFK....KWWWCCCWASSBBK.................",
    "........KOOGGFFK...KWWWCCCWASSBBK..................",
    ".........KOOGGFFK.KWWWCCCWASSBBK...................",
    ".........KOOOGGFFKWWWCCCWASSSBK....................",
    "..........KOOOGGFFWWCCCWASSSBK.....................",
    "...........KOOOGFFFCCCWAASSBBK.....................",
    "............KOOGFFFYGWAASSBBK......................",
    "............KOOFFqLLGTASSBBK.......................",
    ".............KOFqqLLUTSSBBK........................",
    ".............KmYLLLUUOFBBK.........................",
    "............KmmYLLUUNJFFKK.........................",
    "...........KdmmGTUUNJJFFFFK........................",
    "..........KmddggTOOJJOGGFFFK.......................",
    ".........KmmmddggggOOOOGGFFFK......................",
    "........KdmmggddggKKKOOOGGFFFK.....................",
    ".......KmmdggggddK...KOOOOGGFFK....................",
    "......KmmmgdggggK.....KKOOOGGFFK...................",
    ".....KddmgggdggK........KOOOGGFK...................",
    "....KmmddggggdK..........KKOOOK....................",
    "..KKmmmgddgggK.............KKK.....................",
    ".KHHHHHggddgK......................................",
    "KHFFYGGHggdK.......................................",
    "KHYWGGTHggK........................................",
    "KHYGGTOHgK.........................................",
    "KHGGTOOHK..........................................",
    "KHTTOOJHK..........................................",
    ".KHHHHHK...........................................",
    "..KKKKK............................................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const ang = 0.06 * Math.sin(t * Math.PI / 10) * pulse(t, 0, 8, 22, 30);
    tilt(dagger, 21, 45, ang);
    if (t >= 12 && t <= 22) {
      shine(54, 12, Math.max(0, 3 - Math.abs(t - 17)), "W");
    }
    if (t >= 20 && t <= 32) {
      dot(25, 41, "W");
      dot(24, 40, "q");
    }
    return canvas;
  };
})();
return silverdagger_16bit;
},
function(){
const sabre_16bit = (() => {
  // サーベル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", F: "#fffbd0",
    G: "#ffc523", J: "#ad531d", K: "#201729", O: "#d97a12",
    S: "#788eb7", T: "#f79f2a", W: "#fffefb", Y: "#ffed76",
    d: "#2c2938", g: "#413e52", m: "#5f5d74"
  };

  const sabre = { x: 7, y: 9, rows: [
    "......................................................K.",
    ".....................................................KAK",
    "....................................................KBWK",
    "...................................................KBCK.",
    "..................................................KBAWK.",
    ".................................................KBSCWK.",
    "................................................KBSAWK..",
    "...............................................KBSACWK..",
    "..............................................KBBACWWK..",
    ".............................................KBBSACWK...",
    ".............................................KBSACWWK...",
    "............................................KBSACCWK....",
    "...........................................KBSAACWWK....",
    "..........................................KBSSACWWK.....",
    ".........................................KBBSACWWK......",
    "........................................KBBSACCWK.......",
    "........................................KBSACCWWK.......",
    ".......................................KBSAACWWK........",
    "......................................KBSAACWWK.........",
    ".....................................KBSAACWWK..........",
    "....................................KBSSACWWK...........",
    "...................................KBSSACWWK............",
    "..................................KBSSACCWK.............",
    ".................................KBSSACCWK..............",
    "................................KBSSACCWK...............",
    "...............................KBSSACCWK................",
    ".............................KKBSAACCWK.................",
    "............................KBBSAACWWK..................",
    "...........................KBBSAACWWK...................",
    "..........................KBBSAACWWK....................",
    "..............K.........KKBSSACCWWK.....................",
    ".............KFK.......KBBSSACCWWK......................",
    "............KGFFK.....KBBSAACCWWK.......................",
    "...........KGGGFFK..KKBSSAACWWWK........................",
    "............KGGGFFKKBBSSACCWWKK.........................",
    ".............KGGGFFBSSAACCWWK...........................",
    ".............KGGGGFFSAACWWWK............................",
    "..............KGGGGFFCCWWKK.............................",
    "..............KmGGGGFFOWK...............................",
    ".............KmmgGGGGFFK................................",
    "............KdmgggGGGFFOK...............................",
    "...........KmmdggggGGGFFK...............................",
    "..........KmmgddggKKGGGFFK..............................",
    "........KKdmgggddK.KGGGGK...............................",
    ".......KmmmdggggK.KGGGGOK...............................",
    "......KdmmggdgKK..KGGGGOK...............................",
    "...KKKmddggggK....KGGYYOK...............................",
    "..KFFYmmddggK...KKGGGYGOK...............................",
    ".KFFYGGgGdgKKKKKGGGGKYGOK...............................",
    "KFFWGGTOGGGGGGGGGGGKKYGOK...............................",
    "KFYGGTOOGGGGGGGGGKKKYYOOK...............................",
    "KYGGTOJJYYYYKKKKKKYYYGOK................................",
    ".KTTOJJOGGGYYYYYYYYGGOK.................................",
    "..KOJJOOOOOOGGGGGGOOOK..................................",
    "...KKKKKKKOOOOOOOOOKK...................................",
    "..........KKKKKKKKK....................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ang = -0.06 * pulse(t, 6, 18, 24, 38);
    tilt(sabre, 19, 52, ang);
    if (t >= 12 && t <= 32) {
      const k = (t - 12) / 20;
      dot(Math.round(28 + k * 32), Math.round(44 - k * 32), "W");
      if (k > 0.8) shine(60, 11, 2, "W");
    }
    if (t >= 26 && t <= 34) shine(28, 56, 1, "F");
    return canvas;
  };
})();
return sabre_16bit;
},
function(){
const flamberge_16bit = (() => {
  // フランベルジュ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    E: "#bd1734", F: "#fffbd0", G: "#ffc523", H: "#883b20",
    J: "#ad531d", K: "#201729", M: "#7a1536", O: "#d97a12",
    P: "#ff7f7d", R: "#f33743", S: "#788eb7", T: "#f79f2a",
    W: "#fffefb", Y: "#ffed76"
  };

  const sword = { x: 6, y: 8, rows: [
    ".........................................................K.",
    ".......................................................KKCK",
    ".....................................................KKWCK.",
    "...................................................KKWWCCK.",
    ".................................................KKWWWCCK..",
    "...............................................KKWWCWCCCK..",
    "..............................................KWWCCACCCK...",
    "..............................................KWCCACSDCK...",
    "..............................................KWCACSDBK....",
    "........................................KKKKKKKCACSDDBK....",
    ".......................................KWWWWWWCACBSDBK.....",
    ".......................................KWWCCCCACBSDDBK.....",
    ".......................................KWCCCAACBSSDDBK.....",
    ".......................................KCCAACCSSDDDBBK.....",
    ".......................................KCCACCSDDDDBBK......",
    ".......................................KCACCSDBBBBBK.......",
    "......................................KWCACSDKKKKKK........",
    "................................KKKKKKKWACSDBK.............",
    "...............................KWWWWWCCACBSDBK.............",
    "...............................KWWCCCAACBSSDBK.............",
    "...............................KWCCAACCBSSDDBK.............",
    "...............................KWCAACCSSDDDBBK.............",
    ".......KKK.....................KWCACCSDDBBBBBK.............",
    "......KGFFK....................KWCACSBKKKKKKK..............",
    ".....KOGGFFK..............KKKKKKCACSDBK....................",
    ".....KOOGFFFK............KWWWWWCACBSDK.....................",
    ".....KOOOGFFK...........KWWCCCCACBSDDK.....................",
    "......KOOGGFFK.........KWWCCCAACBSSDDK.....................",
    "......KOOOGFFK.........KWCCAACCSSDDDBK.....................",
    ".......KOOOGFFK........KWCCACCSDDDDBBK.....................",
    "........KOOOGFFK.......KWCACCSDBBBBBBK.....................",
    ".........KOOGFFK.......KWCACSDKKKKKKK......................",
    "..........KOOGFFK...KKKKCACSDBK............................",
    "..........KOOOGFFK.KWWWCACBSDBK............................",
    "...........KOOOGFFKWWCAACBSDDBK............................",
    "............KOOGGFFWCAACBSSDDBK............................",
    ".............KOOGFFFAACSSDDDBBK............................",
    "..............KOOFFYGGSSDDDBBBK............................",
    "..............KOOFYGGTSDBBKKKK.............................",
    "...............KFYGGTOJBBK.................................",
    "..............KMMGGTOJFFK..................................",
    ".............KPPMTTOJJFFFK.................................",
    "............KPPRRMMJOOGGFFKK...............................",
    "...........KMMRREEMKOOOGGFFFKKK............................",
    "..........KPPMMEEEK.KKOOOGFFFFFK...........................",
    ".........KPPRRMMEK....KOOOGGFFFFK..........................",
    "........KPMRREEMK......KOOOGGGFFFK.........................",
    ".......KPPRMEEEK........KKOOOOGGFK.........................",
    "......KMPRREMEK...........KOOOOOGK.........................",
    ".....KPMMREEEK.............KOOOOK..........................",
    "...KKPPRMMEEK...............KKKK...........................",
    "..KHHHRREMMK...............................................",
    ".KHFYGHEEEK................................................",
    "KHFYGGTHEK.................................................",
    "KHYGGTOHK..................................................",
    "KHGGTOOHK..................................................",
    ".KHTOOHK...................................................",
    "..KHHHK....................................................",
    "...KKK....................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    tilt(sword, 21, 51, ang);
    if (t >= 6 && t <= 36) {
      const k = (t - 6) / 30;
      const sx = Math.round(28 + k * 33 - Math.sin(k * Math.PI * 9.5) * 2);
      const sy = Math.round(44 - k * 33 - Math.sin(k * Math.PI * 9.5) * 2);
      shine(sx, sy, (t % 4 < 2) ? 2 : 1, "W");
    }
    return canvas;
  };
})();
return flamberge_16bit;
},
function(){
const runeblade_16bit = (() => {
  // ルーンブレード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    K: "#201729", S: "#788eb7", W: "#fffefb", a: "#233b7a",
    b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff",
    z: "#182147"
  };

  const sword = { x: 6, y: 8, rows: [
    "........................................................K.",
    "......................................................KKWK",
    "...................................................KKKWWK.",
    ".................................................KKWWWWWK.",
    "...............................................KKWWWWWWK..",
    "..............................................KWWCCAWWWK..",
    ".............................................KWCCCACSWWK..",
    "...........................................KKWCCAACSDBK...",
    "..........................................KWWCCAACSDDBK...",
    ".........................................KWWCCAACSSDBK....",
    "........................................KWWCCAACSSDDBK....",
    ".......................................KWWCCAzzSSDDBK.....",
    "......................................KWWCCAzzzSDDBK......",
    ".....................................KWWCCAzzzSDDBK.......",
    "....................................KWWCCAzzzSDDBBK.......",
    "...................................KWWCCAzzzSDDBBK........",
    "..................................KWWCCAzzzSDDBBK.........",
    ".................................KWWCCAzzzSDDBBK..........",
    "................................KWWCCAzzzSDDBBK...........",
    "...............................KWWCCAzzzSDDBBK............",
    "..............................KWWCCAzzzSDDBBK.............",
    ".......KKK...................KWWCCAzzzSDDBBK..............",
    "......KAWWK.................KWWCCAzzzSDDBBK...............",
    ".....KSAAWWK...............KWWCCAzzzSDDBBK................",
    ".....KSSAWWWK.............KWWCCAzzzSDDBBK.................",
    ".....KSSSAWWK............KWWCCAzzzSDDBBK..................",
    "......KSSSAWWK..........KWWCCAzzzSDDBBK...................",
    "......KSSSAAWWK........KWWCCAzzzSDDBBK....................",
    ".......KSSSAWWWK......KWWCCAzzzSDDBBK.....................",
    "........KKSSAWWK.....KWWCCAzzzSDDBBK......................",
    ".........KSSSAWWK...KWWCCAzzzSDDBBK.......................",
    "..........KSSSAWWK.KWWCCAzzzSDDBBK........................",
    "...........KSSAAWWKWWCCAzzzSDDBBK.........................",
    "............KSSAWWWWCCAzzzSDDBBK..........................",
    "............KSSSAWWCCAzzzSDDBBK...........................",
    ".............KSSSAWCAAzzSDDBBK............................",
    "..............KSSCCCCSSSDDBBK.............................",
    "...............KSCCeSSSDDBBK..............................",
    "...............KCCeeeSSDBBK...............................",
    "..............KzzCSeSSWWWK................................",
    ".............KcczSSSSSAWWWK...............................",
    "............KccbbzzSSSSAAWWKK.............................",
    "...........KzzbbaazKKSSSAAWWWKK...........................",
    "..........KcczzaaaK..KKSSSAAWWWK..........................",
    ".........KccbbzzaK.....KSSSAAWWWK.........................",
    "........KczbbaazK.......KSSSAAWWWK........................",
    ".......KccbzaaaK.........KKSSSAAWK........................",
    "......KzcbbazaK...........KSSSSAAK........................",
    ".....KczzbaaaK.............KKSSSK.........................",
    "...KKccbzzaaK................KKK..........................",
    "..KDDDbbazzK..............................................",
    ".KDCCCDaaaK...............................................",
    "KDCCCSSDaK................................................",
    "KDCCSSSDK.................................................",
    "KDCSSSSDK.................................................",
    ".KDSSSDK..................................................",
    "..KDDDK...................................................",
    "...KKK...................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(sword);
    const runes = [[32,39],[36,35],[40,31],[44,27],[48,23],[52,19]];
    for (let i = 0; i < runes.length; i++) {
      const [rx, ry] = runes[i];
      const wave = Math.sin((t * 2 * Math.PI / 48) - i * 0.85);
      const col = wave > 0.55 ? "W" : (wave > 0.15 ? "i" : (wave > -0.35 ? "e" : "c"));
      dot(rx, ry, col);
      dot(rx + 1, ry, wave > 0.4 ? "i" : "c");
      dot(rx - 1, ry - 1, wave > 0.4 ? "i" : "b");
    }
    if (t >= 20 && t <= 36) {
      sheen(sword, 26 + (t - 20) * 2.4, -1.0, 3.2, function(ch, d) {
        if (ch === "K" || ch === "z" || ch === "a" || ch === "b" || ch === "c" || ch === "e" || ch === "i") return null;
        return d < 1.5 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return runeblade_16bit;
}
]);
