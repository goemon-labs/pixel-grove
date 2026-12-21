window.pixelBatch("1811-16bit",[
function(){
const piranha_16bit = (() => {
  // ピラニア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#425175", S: "#6c86a6",
    A: "#9ec6db", C: "#d5f5ff", W: "#fffcf5", M: "#7e1933",
    E: "#be1833", R: "#f44231", P: "#ff837f", G: "#ffbd32",
    F: "#fff1ca", a: "#222640"
  };

  const tail = { x: -29, y: -13, rows: [
    ".KKK................",
    "KKKKK...............",
    "KKaKKK..............",
    "KKaaKKK.............",
    "KKaBaKKK............",
    "KKaBBaKKK...........",
    "KKKBBBaKKK..........",
    ".KKaBBaaKKKK........",
    ".KKaBSBaaKKKKKKK....",
    ".KKaBBSSBaaKKKKKKKK.",
    ".KKKBBBBSBBBaaaKKKKK",
    "..KKaBBBBSBBBBBaaaKK",
    "..KKKBBBBBSSBBBBBaKK",
    "...KKEEEEEEEEBBBBaKK",
    "..KKKEEEEEEEEBBBBaKK",
    "..KKaBBBBBSSBBBBBaKK",
    "..KKBBBBSSBBBaaaaaKK",
    "..KKBBSSBaaaaaaaaaKK",
    ".KKKBSBBaaaaaaKKKKKK",
    ".KKaBBBaaKKKKKKKKKK.",
    ".KKBBaaKKKKKKKK.....",
    "KKKBaaKKKK..........",
    "KKaaaKKK............",
    "KKaKKKK.............",
    "KKKKKK..............",
    ".KKK................"
  ] };

  const jaw = { x: 5, y: -2, rows: [
    "...............KKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKWK",
    "KDDDDDDDKKKKKFKKKFKKKWK",
    "KDDDDDDDKKKKFFKKKFKKWWK",
    ".KDDDDDDDKKKFFFKFFFKWWK",
    "KEEEEEEEEKKFFFFKFFFWWWK",
    "KEEEEEERRKKKKKKKRRRREK.",
    ".KEEEEERRRRRRRRRRRRRDK.",
    ".KEEEERRRRRRRRRRRRREDK.",
    "..KEEERRRRRRRRRRRREDK..",
    "..KEERRRRRRRRRRREEKK...",
    "..KDEEEERRRRREEEDK.....",
    "...KEEEEEEEEEEDKK......",
    "...KDDDDDDDDDKK........",
    "....KKKKKKKKK.........."
  ] };

  const body = { x: -18, y: -20, rows: [
    ".......KKKKKK...............................",
    "......KKKKKKKKKKK...........................",
    "......KKaaaaKKKKKKK.........................",
    "......KKKaDBBaaaKKKKK.......................",
    ".......KKaDBBBBBaaKKKKK.....................",
    ".......KKKaDBBBBBBaaKKKKKK..................",
    "........KKKDBBBBBBBaaaKKKKKKKK..............",
    ".........KKaDBBBBBBBBaaaaKKKKKKK............",
    "........KKKKDaBBBBBBBBBBaaaaaKKKKK..........",
    "......KKKKaaBBSSSSSSSSSSSSSBaaaKKKKK........",
    ".....KKKKaBBSSSSSSSSSSSSSSDDDSSaaKKKK.......",
    "....KKKaBBSSSSSSSSSAAAAAASDDDDDDDaaKKKK.....",
    "....KKaBSSSSSSSAAAAAAACCCCCADDDDDDDaKKKK....",
    "...KKKaSSSSSAAAWWWWSSCCCCCCEEGKKDDDEaaKKK...",
    "...KKaSSSSSAAAAWWWWSSCCCBCCEGKKKWWKESaaKKK..",
    "..KKKSSSSSAAACCCCCCCAAABAAEGGKKKWWKGESaaKK..",
    "..KKaSSSSAACCCCCCCBBAAABAAEGGKKKKKKGEASaKKK.",
    ".KKKSSSAACCCBBCCAABBAABAAAEGGKKKKKKGEAASaKK.",
    "KKKSSSAAAAAABBAAAAAAAADAAAAEGKRRRRKEAAASBKKK",
    "KKSSSAAAAAAAAAABBBAAAADAAAAEEGKKKKEEAAAKWWKK",
    "KKSSAAAAAAAAAAABBBAAAAADAAAAEEGGGEEWWKWWWKKK",
    "KKSSSAAAAAAAAAAAAAAARRRDRRPPRREEEWWWWKKWWKKK",
    "KKSSSSAAAAAAAAAARRRRRRRDPPPPPRRREKWWKKKWKKK.",
    "KKSSSSAAAAAARRRRRRRRRPPPPPPPPRREEKKWKKKKKKK.",
    "KKaSSMEEERRRRRRRRRRRRRPPPPPPPPREEEKKKKKKKK..",
    "KKaaaSMEEERRRRRRRRRRRRPPPPPPRRREEMMKKKKK....",
    "KKKaaaBMEEEERRRRRRRRRRRPPRRRRREEEMKKK.......",
    ".KKKKaaaMMEEEERRRRRRRRRRRRRRRREEMMKK........",
    "..KKKKKaaMMEEEEERRRRRRRRRRRREEEMMMKK........",
    "....KKKKaaMMEEEEEEEERRRRREEEEMMMMKKK........",
    "......KKKKaaMMEEEEEEEEEEEEEMMMMaKKK.........",
    ".......KKKKKaaMMMMMEEEEEEMMMMaaKKK..........",
    ".........KKKKKaaMMMMMMMMMMMaaKKKK...........",
    "...........KKKKKaaaaaMMMMaaKKKKK............",
    ".............KKKKKKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKK................"
  ] };

  const fin = { x: -10, y: 0, rows: [
    "....KKKKKKKKK.",
    "...KDDDDDBBBDK",
    "..KDDBBBAABDK.",
    "..KDBBAABBDDK.",
    ".KDDAABBBDDK..",
    ".KDBBBBDDDDK..",
    "KDBBBBDDDDK...",
    ".KDDDDDDKK....",
    "..KKDDKK......",
    "....KK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24, y = Math.round(Math.sin(a) * 1.5);
    const bite = pulse(t, 3, 12, 14, 17) + .45 * pulse(t, 18, 23, 24, 27);
    tilt(tail, -14, 1, .24 * Math.sin(4 * a), 0, y);
    tilt(jaw, 11, 5, .29 * bite, 1, y + 1);
    paint(body, 0, y);
    tilt(fin, 1, 2, .22 * Math.cos(2 * a), 0, y);
    return canvas;
  };
})();
return piranha_16bit;
},
function(){
const sardine_16bit = (() => {
  // イワシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#a4c6df", C: "#dfefff", W: "#fffcf5", G: "#ffbd32",
    Z: "#108398", a: "#192a54", b: "#205797", c: "#1e8abc",
    d: "#52d4e2"
  };

  const tail = { x: -30, y: -10, rows: [
    ".K................",
    "KaK...............",
    "KaaK..............",
    ".KbaKK............",
    ".KabaaK...........",
    ".KabbaaK..........",
    ".KaabbaaKK........",
    "..KabcbaaaKK......",
    "..KaabccbaaaKKK...",
    "...KabbbcbbbaaaKK.",
    "....KabbbccbbbaaaK",
    "....KbbbbbbcbbbaaK",
    "...KabbbbbddbbbaaK",
    "...KbbbbddbbaaaaaK",
    "..KabbddaaaaaKKKK.",
    "..KbddaaKKKKK.....",
    ".KabbaKK..........",
    ".KbaKK............",
    "KaKK..............",
    ".K................"
  ] };

  const fish = { x: -21, y: -13, rows: [
    "..........KKKK.....................................",
    ".........KKKKKKKK..................................",
    ".........KKaaKKKKKK................................",
    ".........KKKbbaaKKKK...............................",
    "..........KKabbbbaKKKK.............................",
    "..........KKKabbbbbKKKKKKKKKKKKKKKKK...............",
    "...........KKKabbbbbaKKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKaaabbbbbaaaaaabbbbbbaKKKKKKKK........",
    ".......KKKKKKKaabbbbbbbbbccccccbbbbbbaaKKKKKK......",
    ".....KKKKKabbbbbbbbccccccccccccccccccbbbaaKKKK.....",
    "...KKKKKabbbbbccccccccccccdddddddddcccccGGGaKKK....",
    ".KKKKKabbbbcccccddddddddddAAAAAAAAABdddGKKKGaKKKK..",
    "KKKKabbcccccdddddddAAAAAAAAACaaCCCABAAGKKWWKGaKKKK.",
    "KKabbcccdddddAAAAACCCaaCCaaCCaaCWWWBAAGKKWWKGbaaKKK",
    "KKabbbdAAaaCCaaCCaaCWaaWWaaWWWWWWWBWCCGKZZZKGAbaaKK",
    "KKaAACCCCaaCWaaWWaaWWWWWWWWWWWSSBWBWWCCGKKKGAADDaKK",
    "KKaaaAAACCCCCCCCCWWWWWWWWWWBSSSBWWWBWCCCGGGADDAaKKK",
    "KKKKaaaaaAAACCSSSSCCCCCCCWWBSSBWWCCBCCCCCCCCAAaaKK.",
    ".KKKKKKKaaaaaAAACCSSSSCCCCBSBBCCCCCCBCCCAAAaaaKKKK.",
    "...KKKKKKKKKKaaaaAAACCCCCCBBBCCCCCAAAaaaaaKKKKKKK..",
    ".......KKKKKKKKKaaaaaaAAABBAAAaaaaaaaaKKKKKKKKK....",
    "............KKKKaaaaaKKKKaaaaaaaKKKKKKKKKKK........",
    "..............KKaaaKKKKKKKKKKKKKKKKKKKK............",
    "..............KKaKKKKK..KKKKKKKKK..................",
    "..............KKKKKK...............................",
    "...............KKK................................."
  ] };

  const stripe = { x: -12, y: -4, rows: [
    ".........CCCCCCCCCCCCCCCC...",
    "...CCCCCC................CCC",
    "CCC........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 37, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round(Math.sin(a));
    const swish = Math.sin(a * 5);
    stretch(tail, -17, 0, .86 + swish * .14, 1 - swish * .09, 0, y + Math.round(swish));
    paint(fish, 0, y);
    paint(stripe, 0, y);
    if (t < 20) {
      const x = -11 + t;
      span(x, y + 3, 4, "W");
      if (t > 4) span(x - 3, y + 4, 2, "C");
    }
    return canvas;
  };
})();
return sardine_16bit;
},
function(){
const oyster_16bit = (() => {
  // カキ貝　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#3b3344", B: "#605967", S: "#898494",
    A: "#b5b7c1", C: "#dedfe4", W: "#fffcf5", H: "#783725",
    I: "#ffdc98", F: "#fff1ca", k: "#63515a", y: "#9b7d71",
    w: "#dec0a1"
  };

  const base = { x: -25, y: -14, rows: [
    "..................KKKKKK...........................",
    ".................KKKKKKKKKKKKKKK...................",
    "...............KKKKDDDDKKKKKKKKKKKKKK..............",
    "..............KKKKDDBBBDDDDDDDDKKKKKKKK............",
    ".............KKKDDBBBBBBBBBBDDDDDDDDKKKK...........",
    "...........KKKKDBBBBBBBBBBBBBBBBBDDDDDKKKK.........",
    "..........KKKKDBBBBBBBBBBBBBBBBBBBBBDDDKKKK........",
    "........KKKKDBBBBBBBBBBBBBBBBBBBBBBBBDDDDKKK.......",
    ".......KKKKBBBSAAAAAASSSSSBBBBWWWWWWBBBDDDKK.......",
    "......KKKBBBBSAAAAAWWWWWWWWWWWWWWWWWSSSBDDKK.......",
    "......KKBBBBSWWWWWWWWWWWWWWWWWWWWWWWWASBBDKK.......",
    ".....KKKBBBSWWWWWWWWWWWWWWWWWWWWWWWWWASBBDKK.......",
    ".....KKBBSSWWWWWWWWWWWWWWWWWWWWWWWWWWWASBDKKK......",
    "....KKKBSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBDDKK......",
    "...KKKBSSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBBDKK......",
    "...KKDSSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABBDKK......",
    "..KKKBSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBDKK......",
    "..KKDBSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBDKK......",
    ".KKKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABDKKK.....",
    ".KKDBSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBDKKK....",
    "KKKBBSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBDKKK...",
    "KKDDBAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBBDKK...",
    "KKDDDSSAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBDKKK..",
    "KKKDDDSSSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBDKKK.",
    ".KKKKDDDSSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAASSBDKKK",
    "..KKKKDDBBSAAWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAASBBDKK",
    "...KKKDBBBAAAAAWWWWWWWWWWWWWWWWWWWWWAASSSSSSSSSBDKK",
    "...KKDDBBBAAAAAAAWWWWWWWWWWWWWWWWWWAASSSSASSSSBDDKK",
    "...KKDDBBBADASSSAAAWWWWWAAAAAWWWWWAAASSBSSAABBBDKKK",
    "...KKDDDBBDSSSSSSSAAAWAAAAAAASSAAAAASSBBBBBBABDDKK.",
    "...KKKDDDDSSSSBBBSSSAAAAAAASSSSSSAASSBBBBDDBBBDDKK.",
    "....KKKDDDDBBBBBBBBSSSBAASSSBBSSSSSSSBBBDDDDDDKKKK.",
    ".....KKKDDDDBBBBBBBBSSBSSSBBBBBBBBSSSBBBDDDDKKKKK..",
    "......KKKDDDDDDDDDDDBBSSBBBBBBBBBBBBBBBBDDKKKKK....",
    ".......KKKDDDDDDDDDDDBBBBBBBBDDBBBBBBBDDDKKKK......",
    "........KKKKKKKDDDDDDDDBBBBBDDDDDDDBBDDDDKK........",
    ".........KKKKKKKKKKKDDDDDBDDDDKKDDDDDDDDKKK........",
    "..............KKKKKKKKDDDDDDKKKKKKKKDDDKKK.........",
    "...................KKKKKDDKKKKKKKKKKKKKKK..........",
    ".....................KKKKKKKK......KKKKK...........",
    ".......................KKKK........................"
  ] };

  const meat = { x: -15, y: -7, rows: [
    "..........KKK..................",
    "........KKDDDKKKKKK............",
    "......KKDDDDDDDDDDDKKKK........",
    "....KKDDDyyyyyyDDDDDDDDK.......",
    "..KKDDDyywwwwwyyyyyyyyDDK......",
    ".KDDDDyyFFFFFwwwwwwwyyyDDK.....",
    ".KDDykyyFFFFFFFFFFwwwyyyDDK....",
    ".KDyykwyFFFFFFFFFFFwwwwyDDDK...",
    ".KDDykyFFFWWWWWFFFFFIIIwyDDK...",
    "KDyDkwyFFFWWWWWFFFIIWWWIIyDDK..",
    "KDyDkwyFFFFFFFFFFIIIWWWHIIyDDK.",
    "KyDywFFFFFFFFFFFFIIIIIHIIIyDDK.",
    "KDDywwFFFFFFFIIIIIIIIHIIIIyyDDK",
    ".KDyyHwwFFFFFFFFFFIHIIIIIyyyDDK",
    ".KDDyyHwwyyyFFFwwwHwIIIDDDDDDK.",
    "..KDDDyHHwwwwwwwwHwyDDDDDDDDDK.",
    "...KKDDyyHyyyyyyHyyDDDKKKDDDK..",
    ".....KKDDDyyyyyyyyDDDK...KKK...",
    ".......KKDDDDDyyyDDDK..........",
    ".........KKKKKDDDDDK...........",
    "..............KKKKK............"
  ] };

  const lid = { x: -21, y: -27, rows: [
    "...................KKKK....................",
    "..................KKKKKKKK..KKKKK..........",
    "................KKKKDDKKKKKKKKKKKKK........",
    ".........KKKKK.KKKKDDDDDDKKKKDDDKKKK.......",
    "........KKKKKKKKKDDDBBBDDDDDDDDDDDKKKK.....",
    "........KKDDDKKKDDDBBBBBBBDDDDBBDDDKKKK....",
    ".......KKKDDDDDDDDBBBBSBBBBBBBBBBDDDDKKK...",
    ".......KKDDBBBDDDBBBSBSSASSBBBBSSBBDDDKK...",
    ".....KKKKDDBBBBBDBBSSSSSASSSSSSASBBBDDKK...",
    "..KKKKKKDDBBSSSBDBSSSSSSSACSSSSASBBBDDKK...",
    ".KKKKKDDDDBBSSSSDSSSSSSCCACCCCASSSBBDKKK...",
    ".KKDDDDDDBBSSSSSCCSSSCCCCCCWWCACSSBBDKKK...",
    ".KKDBBBkBBBSSSSCCCCCCCCCCWWWWCCCSBBBDDKKK..",
    "KKKDBSSSkkBSSSSCCCCCWWWWWWWWWCCCSBBBBDDKKK.",
    "KKDDBBSSSSSBCCCCWWWWWWWWWWWWWWCCBSSBBBDDKKK",
    "KKDDBBSSSCCBCCCCWWWWWWWWWWWWWWCBCSSSBBBDDKK",
    "KKDDBBBSSSCCBCCCWWWWWWWWWWWWWWCCCSSSSBDDKKK",
    "KKKDDBBBSSCCCCCCWWWWWWWWWWWWWCCCSSSSBDDKKK.",
    ".KKDDBBBBSSCCCCCWWWWWWWWWWSSCCCSSSBBDDDKK..",
    ".KKKDDBBBSSCCCCCWWWWWWSSSSCCCCSSBBBDDDKKK..",
    "..KKKDBBBBSSCCCCCCCCSSCCCCCCSBBBBDDDDKKK...",
    "...KKDDBBBBBBBBBBCCCCCCCSSSBBBBDDDDKKKK....",
    "...KKKDDDBBBBBBBBBBBBBBBBBBBDDDDDKKKKK.....",
    "....KKKKDDDBBBBBBBBBDDDDDDDDDDDKKKKK.......",
    ".....KKKKKKKDDDDDDDDDDDDDDDDDKKKKK.........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const open = pulse(t, 2, 19, 34, 54);
    paint(base);
    paint(meat);
    stretch(lid, 0, -4, 1 - .06 * open, .54 + open * .48, 0, Math.round((1 - open) * 5));
    if (open > .5) {
      const x = Math.round(6 * Math.sin((t - 18) * Math.PI / 22));
      span(x - 4, 4, 3, "W");
      if (t >= 25 && t < 31) shine(7, 3, 1, "F");
    }
    return canvas;
  };
})();
return oyster_16bit;
},
function(){
const hornet_16bit = (() => {
  // スズメバチ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#412839", B: "#554148", W: "#fffcf5",
    j: "#4f232c", H: "#783725", J: "#a84e29", O: "#e46c13",
    T: "#ff9d21", G: "#ffbd32", Y: "#fff38b", I: "#ffd977ba",
    F: "#fff4c2d6"
  };

  const rearWing = { x: -21, y: -22, rows: [
    "...........KK...........",
    ".........KKHHKK.........",
    ".......KKHHHIHHKK.......",
    "......KHHHIIIIHHHK......",
    "......KHIIFFFFIIHHK.....",
    ".......KHIIFFFFIIHHK....",
    ".......KHIIIFFFIIHHK....",
    "........KHIIFFFFIIHHK...",
    "........KHIIIFFFIIHHK...",
    ".........KHIIIFFFIIHHK..",
    "...KKK...KHHIIIFFIIHHK..",
    "..KHHHKKKKKHHIIIFFIHHHK.",
    ".KHTTTHHHHKKHHIIIFIIHHK.",
    ".KHTTTTTTTHHHHHIIFFIHHK.",
    "KHTTTTTTTTTTTHKHIIFIHHK.",
    ".KHTTTTTTTTTTTHKHHIFIHK.",
    "..KHTTTTTTTTTTTTKHHIIHHK",
    "...KHTTTTTTTTTTTTKHHIIHK",
    "....KHHHTTTTTTTTTTKHHIHK",
    ".....KKKHHHHHTTTTTTTKHHK",
    "........KKKKKHHHHHTTTKHK",
    ".............KKKKKHHHKK.",
    "..................KKK..."
  ] };

  const wings = { x: -26, y: -19, rows: [
    ".....KKKKKKK...................",
    "....KjjjjjjjKK.................",
    "..KKjjIIITTTjjK................",
    ".KjjTIIIIIIIITjK...............",
    "KjTTIFFFFFFFFIIjKK.............",
    "KjTIIFFFFFFFFIIITjK............",
    ".KjTIIIIIIIIIIIIITjK...........",
    ".KjTTIIIOOOIIIIIIIITKK.........",
    ".KjjTTIIIIIOOOOOOIIITjK........",
    "..KjjTTTIIIIIIIIIOOOITjK.......",
    "...KjjjHHHIIIIIIIIIIIITjK......",
    "...KKHHIIIHHIIIIIIIIIITjK......",
    "..KHIIIIIIIIHHHIIIIIIIITjK.....",
    "..KHIFFFIIIIIIHHHIIIIIIITjK....",
    "..KIIIIIFFFFIIIIHHHIIIIIITjK...",
    ".KHIIIIIIIIIIIIIIIHHHIIIITTK...",
    ".KHHIIIIIIIIIIIIIIIIHHTTIITjK..",
    "..KHHIIIIIIIIIIIIIIIIIHHTTTTjK.",
    "...KHHHIIIIIIIIIIIIIIIIIHHjTTK.",
    "....KKHHHHHHHHHHHHHHHHHHHHHKjjK",
    "......KKKKKKKKKKKKKKKKKKKKK.KK."
  ] };

  const legs = { x: -21, y: 2, rows: [
    "...................KK..........KK........",
    "..................KDDK.KK.....KDDK.......",
    "..................KDDKKHHK....KDDK.......",
    ".................KDDDKKHHHK...KDDDK......",
    ".................KDDK..KHHK....KDDK......",
    "................KDDDK..KHHHK...KDDK......",
    "................KDDK....KHHK...KDDK......",
    "...............KDDDK....KHHHK..KDDDK.....",
    "..............KKDDK......KHHK...KDDDKK...",
    "............KKGDDDK......KHHHK..KDDDDDKK.",
    "..........KKGGDDDK........KDDK...KKDDDDDK",
    ".........KGGDDDKK.........KDDK.....KKDDDK",
    ".......KKGDDDKK..........KDTDK.......KKK.",
    ".KKKKKKDDDDDK............KDTK............",
    "KDDDDDDDDDKK............KDTDK............",
    ".KKKKKDDKK..............KDDK.............",
    "......KK................KDDK.............",
    ".........................KK.............."
  ] };

  const wasp = { x: -29, y: -23, rows: [
    ".........................................KK................",
    "........................................KDDK...............",
    "......................................KKDDDK...............",
    ".....................................KDDDDK.......KKK......",
    "....................................KDDDDK.......KDDDKKK...",
    "...................................KDDDKK........KDDDDDDKK.",
    "...................................KDDK.........KDDDDDDDDDK",
    "...................................KDDDK........KDDKKKKDDDK",
    "....................................KDDK.......KDDDK...KKK.",
    "....................................KDDK.KKKKKKKDDK........",
    "....................................KDDDKTTTTTODDDK........",
    ".....................................KDTTTTTTTTTOKK........",
    ".....................................KTTGGGGKKKTTOOK.......",
    "....................................KTTGGGGKKKKKTTOJK......",
    "...................................KTTGGYYKKWWWKKTTOK......",
    "..............................KKKKKKTTGGYYKWWWWKKTTOOK.....",
    "............................KKDDDDDKTTGGGKKWWWDDKKTOOK.....",
    "..........................KKOOBBDDDJTTTGGKKDDDDDKKTOOJK....",
    ".........................KBBOOBBBBBJTTTTGKDDDDDDDKTOOJK....",
    ".........................KBOOOBBBBBJTTTTTKDDDDDDDKTOOJK....",
    "...............KKKKKKK..KBBOOBBBBBBJTTTTTKDDDDDDDKTOOJK....",
    ".............KKDDDJJDDK.KDOOOBBBBBBJOTTTTTKDDBBDKTHHHJK....",
    "...........KKDDDJKKKKDDOODOOBBBBBBBDJOTTTTKDDDDDKOHHHK.....",
    ".........KKDDDGGGKKKKGJOODOODBBBDDDDJJOTTTTKDDDKOOOJJK.....",
    "........KDDKKGGGGKKKKKGOODDDDDDDDDDDDJOOOTTTKKKOOOOJK......",
    ".......KDKKKKGYYYGKKKKGOODDDDDDDDDDDDJJJOOOOOOOOOJJJKK.....",
    "......KDDKKKKKYYYGKKKKGOODDDDDDDJJJDDDJJJJOOOOOJJJJDDDK....",
    "....KKDDGGKKKKGGGGKKKKJDDDDDDDDDJJJJJDDKJJJJJJJJJDDDDDK....",
    "..KKDDJGGGKKKKKGGGKKKKKDDDDDDDDDDDJJJDK.KKJJJJJDDDDDDDK....",
    ".KDDDJGGGGGKKKKGGGGKKKKDDDDKDDDDDDDDDK....KKKKDDDDDDDDK....",
    "KDDDDDJJJJGKKKKKJJJKKKDDDDK.KKDDDDDKK........KDDDDDKDDK....",
    ".KKDDDDDJJJJKKKKJJJKDDDDKK....KKKKK...........KKDDDDKK.....",
    "...KKKKDDDDDKKJJJJDDDDDK........................KKDDK......",
    ".......KKDDDDDDDDDDDDKK...........................KK.......",
    ".........KKKKKKKKKKKK......................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 39, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const flap = Math.cos(t * Math.PI / 2), y = Math.round(1.8 * Math.sin(a));
    tilt(legs, 3, 4, .24 * Math.sin(a - .7), 0, y - Math.round(1.6 * (1 - Math.cos(a))));
    stretch(rearWing, 1, 0, .86, .75 + .24 * flap, 0, y);
    paint(wasp, 0, y);
    wave(wings, x => y + (1 - flap) * .36 * Math.max(0, -x));
    return canvas;
  };
})();
return hornet_16bit;
},
function(){
const bagworm_16bit = (() => {
  // ミノムシ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", W: "#fffcf5", j: "#3a2227",
    H: "#6a3525", J: "#9c5228", O: "#ca7d3d", T: "#e3aa54",
    I: "#ffdc98", k: "#63515a", y: "#9b7d71", w: "#debb82"
  };

  const caseBody = { x: -17, y: -18, rows: [
    "...............KKKKKKK.............",
    "...........KKKKKKKKKKKKKKK.........",
    "..........KKKKKKDDDDDKKKKKK........",
    ".........KKKDDDDDDDDDDDDDKKK.......",
    ".......KKKKDDDDKKKKKKKDDDDKKK......",
    ".....KKKKKDDKKKKKKKKKKKKKDDKK......",
    "...KKKKKjKKKKKKKKKKKKKKKKKKKK......",
    "..KKKKjJjHHHKKKKKKKKKKKKKjHKK......",
    "..KKjTJJjHHOTOOKKKKKKKyyyjHKKK.....",
    ".KKKjTJJjHOTOOOjJjOJJjwyyyjHKK.....",
    ".KKjJTJJjOTOOOjJJjOJJjjwyyjHKK.....",
    ".KKjJTJJjOOOOjjJjOJJjJjjwyyjKKK....",
    ".KKjTJJjjjOOjjjJjOJJjJJjywyyjKK....",
    "KKKJTJJjJjOOjTjjJOjTjJJJjywyyKKK...",
    "KKjJTJJjJjOjjTTjjITTjJJJjjywyjKK...",
    "KKjJJJJjJJjjITjJjITTjJJJjjyyyyKKK..",
    "KKjjJJjjJJjjTIjjTITTjJJJJjjyyjjKK..",
    "KKKjJJjJJJjjTIjjTITTjJJjHjjyyjjKK..",
    ".KKjJjjJjyjjTTTjITTjJjOHHJjyjjOKKK.",
    ".KKKjjjwyyyjjTjTITTjjHOHjJjjjOOjKK.",
    "..KKjHHjwyyjjOjTITTjjOHHjJJjOIOOKKK",
    "..KKKHHjywjIOOjTTTTjHOHHjJHjOOOOjKK",
    "...KKHHJjJjIOOjjTTjjOHHjJJHjjOOjjKK",
    "...KKKjOJJJjIOOjTTjHOHHjJJHHjOOjKKK",
    "....KKjjOJJjIOOjTjjOHjjjJJHHjOjjKK.",
    "....KKHjOJJJjOOjjjHjOjjJJJHHHjjKKK.",
    "....KKHjjOJJjIOOjjTOOjjJJJHHHjKKK..",
    "....KKKHjJOJJIOOjjTOOOjjJJHHHKKK...",
    ".....KKHjjOJJjOOjjOTOOjjJJHHHKK....",
    ".....KKHHjJOJJOjjjjTOOjjJHHHKKK....",
    ".....KKHHjJJJjyjjJjTOOjjJHHHKK.....",
    ".....KKHHjjjwyyyjJjOTOOJHHHKKK.....",
    ".....KKKHHjJjwyyjjjOTOOjjHHKK......",
    "......KKHHjJjywyyjjOOOOjjHHKK......",
    "......KKHHHjjjywyyjjOOjjjHKKK......",
    "......KKKHHjJjjwyyjjOOjjHHKK.......",
    ".......KKHHHJJjywyyjOjjjHHKK.......",
    ".......KKKHHHJjjywyjjjjHHKKK.......",
    "........KKKHHHJjyyyyjjHHHKK........",
    ".........KKHHHHjjyyjjHHHKKK........",
    ".........KKKHHHJjyyjHHHHKK.........",
    "..........KKHHHHjyjjHHHKKK.........",
    "..........KKKHHHHjjHHHKKK..........",
    "...........KKKHHHjHHHKKK...........",
    "............KKKHHHHKKKK............",
    ".............KKKKHKKKK.............",
    "..............KKKKKK...............",
    "................KKK................"
  ] };

  const larva = { x: -2, y: -25, rows: [
    "......KKKKKK......",
    ".....KHHHkkkKKK...",
    "....KHDyyyykkkDK..",
    "...KHDkyyyyKKkkDK.",
    "..KHHkkkkkKWWKkkK.",
    ".KHODkkkkkKWWKkkDK",
    "KHOODkkkkkKHHKkkDK",
    "KHOODDkkkkkKKkkDDK",
    "KHOOODDkkkkkkkDDK.",
    "KHOOODDDDkkkDIIDK.",
    ".KOOOODDDDDDDDDK..",
    ".KOOOOOOODDDHHK...",
    ".KOOOOOOOHHHKK....",
    ".KHHOOOOHHHK......",
    ".KHHHHOOHHK.......",
    "..KHHHHHHHK.......",
    "..KHHHHHHK........",
    "...KKKKKK........."
  ] };

  const lip = { x: -8, y: -14, rows: [
    ".K.............KK.",
    "KHKK........KKKHHK",
    ".KTTKK...KKKHHOOHK",
    ".KTTTTKKKHHHOOHHHK",
    "..KTTTTTHHOOHHHHHK",
    "...KHTTTHHHHHHHHK.",
    "...KHHHHHHHHHHKK..",
    "....KHHHHHHHKK....",
    ".....KKHHHKK......",
    ".......KKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 39, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const peek = pulse(t, 4, 20, 36, 55);
    const sway = Math.sin(t * Math.PI / 36) * .105;
    stroke(0, -30, 0, -12, 2, "y");
    tilt(caseBody, 0, -13, sway);
    const h = Math.round((1 - peek) * 14);
    larva.rows.forEach((row, j) => {
      const y = larva.y + j + h;
      if (y > -12) return;
      const dx = Math.round((peek - 1) * 7 - sway * (y + 13));
      for (let i = 0; i < row.length; i++) dot(larva.x + i + dx, y, row[i]);
    });
    tilt(lip, 0, -13, sway);
    return canvas;
  };
})();
return bagworm_16bit;
},
function(){
const cherrytree_16bit = (() => {
  // 桜の木　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#311b2d", j: "#471e2d", H: "#773434", J: "#aa5840",
    O: "#d98a61", G: "#ffbd32", F: "#fff4dd", m: "#a32753",
    r: "#e85384", p: "#ff90ac", u: "#ffccd0"
  };

  const trunk = { x: -19, y: -9, rows: [
    "...............KKKKKKKK.................",
    "..............KKKKKKKKKK........KKK.....",
    "..............KKjjjjjjKK.......KKKKK....",
    "..............KKjjjjjjKK.......KKjKKKK..",
    "..............KKjjjjjjKK......KKKjjKKKK.",
    "...KKKK.......KKjjjjjjKK......KKjjjjjKKK",
    "..KKKKKKK.....KKjjjjjjKK......KKjjjjjjKK",
    "..KKjjKKKKK...KKjjjjjjKK.....KKKjjjHjjKK",
    ".KKKjjjjKKKKKKKKjjjjjKKK.....KKjjjHHjKKK",
    ".KKjjHjjjjKKKKKjjHjjjKK.....KKKjjjHjjKK.",
    "KKKjjHHHjjjjKKKjjHHjjKK....KKKjjjHHjjKK.",
    "KKjjjHHHHHjjjjKjjHHHjKK...KKKjjjHHjjjKK.",
    "KKKjjjHHHHHHjjjjjHHHjKKK.KKKjjjHHHjjKKK.",
    ".KKKKjjjHHHHHjjjjHHHHjKKKKKjjHHHHjjjKK..",
    "..KKKKKjjjHHHHjjHHHHHjKKKKjjHHHHjjjKKK..",
    "....KKKKKjjjHOHjHHHHHHjKKjjHHJjjjKKKK...",
    "......KKKKKjjHOHHHHHHHjKjjHHJjjjKKKK....",
    "........KKKjjHHOHHHHHHjjHHJJjjjKKK......",
    ".........KKKjjHHOHHHHHHHHJjjjKKKK.......",
    "..........KKKjHHHOHHHHHHJjjjKKKK........",
    "...........KKKjHHHHHHHHHHjKKKK..........",
    "............KKjHHHHHHHHHjjKKK...........",
    "............KKKjHHHHHHHHjKKK............",
    ".............KKjHHJHHHHHjKK.............",
    ".............KKjHJJjHHHjjKK.............",
    "............KKKjJJJjHHHjKKK.............",
    "............KKjHJJHjHHjjKK..............",
    "............KKjJJJHjHHjKKK..............",
    "...........KKKjJOJHjHHHKKK..............",
    "..........KKKjJOJJJHHHHHKKKK............",
    ".........KKKjHJOJJHHjHHHHKKKK...........",
    "........KKKHHJOJJHHjKjjHHHjKKK..........",
    ".......KKKHHHHJHHjjjKjjjjHHjKKK.........",
    "......KKKHHHHHHHjjjKKKjjjjjjjKKK........",
    "......KKjjjjjjjjjjKKKKKKKKjjjjKK........",
    "......KKKKKKKKKKKKKK.KKKKKKKKKKK........",
    ".......KKKKKKKKKKKK......KKKKKK........."
  ] };

  const blossoms = { x: -30, y: -28, rows: [
    "...........................KKKKKKKKKKK......................",
    ".........................KKKKKKKKKKKKKK.....................",
    ".......................KKKKKpppppprKpKKKK...................",
    "...............KKKKKKKKKKKpuupuuuppuupKKKK..................",
    ".............KKKKKKKKKKKpppuuppuuupuupprKKKKKKKK............",
    "............KKKKpppppprppuupppuuuuupFppprKKKKKKKK...........",
    "...........KKKpuupppppppppuFpuuuuuuFGFppppprKKpKKK..........",
    "..........KKKppuuppuuppuupFGFuuuupppFppppppppuupKKKK........",
    "........KKKKppupppuuuupuuppFpppppppppppuuppupuuppKKKK.......",
    "......KKKKKppuuupuuuuuFpppppppuuppppprruupuuupppprrKK.......",
    ".....KKKKpppppuuuuuuuFGFprrrrpuupprrrrrrpuuuuupppprKKK......",
    "....KKKpuupuupppuuuuupFpmmmrrrrrrrrrrrmmmuuFuuppppprKK......",
    "...KKKppuupuuppppppppppppuurrrrrrrrrrrrmuuFGFpppppppKKK.....",
    "...KKpuuppppFppppppppppppuuprrmpppppprupuupFpppppppppKKK....",
    "...KKppuupuFGFppppuuppppppuuppuuppppppuuppppppuuppppppKK....",
    "..KKKuuppuuuFmrrrpuuppuuppuuppuuppuuppuuppppppuuprppppKKK...",
    "..KKpuuppppppmmuuupppuuuuFppprpppuuuuupppprppppprrrppprKK...",
    "..KKKpppppppppruuuupuuuuFGFppprpuuuuuuupppprppprrrrmpprKKK..",
    "...KKKprrrrppppppuFuuuuuuFpppppuuuuuuupppppprrpppprpppprKK..",
    "..KKKppppprrprruuFGFuuuuppppuuFpuuuupppppppppuupupFuupppKKK.",
    "..KKpuuFuppuuppuupFpppppppppuuGFpppppppppppppuuppFGFuppppKKK",
    ".KKKpuFGFupuuppppppppuuppppprpFpppppppppprppupppuuFppprpppKK",
    ".KKppppFuuuppppmprpppuupppprrrpppuuppppprFrppupuuupppuuppKKK",
    "KKKuuppuuuuuppppmrrrrpppprrrrrmrpuupprrrFGFuupuuuppppuupKKK.",
    "KKpuuppuupuupppppmmrrrrrrrrrrmrrrrrrrrrrrFpuuppppppppppppKK.",
    "KKKppprrpprrrppppprrrrrrrrrrrrrrrrrrrrrrrrrpuupppppprpppKKK.",
    ".KKKprrrrrrrrrppprrrrrmmmmrrrmrrrmmmmmrrrrrruurrpprrrrpKKK..",
    "..KKmrrrrrrrrrrrrrrrrmmmmmKrKKKrKmmmmmKrrrrrmmrrrrrrrrmKK...",
    "..KKKmrrrmmrrrrrrrrrrrrKKKKKKKKKKKKKKKKKKrrrmrrrrrrrrrrKK...",
    "...KKKKrmmmrrmmmmmmrrrKKKKKKK.KKKKKKKKKKKKrKmmrrrmmrrrKKK...",
    "....KKKKKKKrKmmmmmKKrKKK................KKKKKKKrmmmKrKKK....",
    "......KKKKKKKKKKKKKKKKK..................KKKKKKKKKKKKKK.....",
    "..........KKKKKKKKKKKK........................KKKKKKKK......"
  ] };

  const petal = { x: 0, y: 0, rows: [
    "uup",
    "ppp",
    ".mm"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 38, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const a = t * Math.PI / 42;
    paint(trunk);
    wave(blossoms, x => Math.sin(2 * a + x * .13) * Math.abs(x) * .054);
    for (let j = 0; j < 2; j++) {
      const h = (t + 42 * j) % 84;
      if (h >= 51) continue;
      const x = (j ? -18 : 13) + Math.round(3 * Math.sin(h * .19) + h * .09);
      const y = Math.round(h * .57 - 5);
      tilt(petal, 1, 1, h * .21, x, y);
    }
    return canvas;
  };
})();
return cherrytree_16bit;
},
function(){
const pinetree_16bit = (() => {
  // 松の木　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211b20", j: "#421c20", H: "#733026", J: "#b8542c",
    O: "#da8336", T: "#ef9945", V: "#0d3a38", N: "#13664b",
    U: "#2e9e54", L: "#8cda50"
  };

  const wood = { x: -20, y: -20, rows: [
    "...................KKK.......................",
    "..................KKKKK......................",
    "..................KKjKKK.....................",
    ".................KKKjjKKK...KKK..............",
    ".................KKjjHjKKKKKKKKK.............",
    "................KKKjHHjjKKKKKjKKK............",
    ".........KKKK...KKjjHHjjKKKjjjjKK............",
    ".......KKKKKKKKKKKjHHHjjKKjjjjHKKK...........",
    "......KKKKjjKKKKKjjHHHjKKjjjHHjjKK...........",
    ".....KKKjHHjjjjKKjHHHjjjjjHHjjjKKK...........",
    ".....KKjjjjHHHHjjjHHHjjjHHHjjKKKK............",
    ".....KKKKjjjjHHHHHHHHjHHHjjKKKKK.............",
    "......KKKKKjjjjHHHHHHHHHjjKKKK...............",
    "........KKKKKKjjHHHHHHjjKKKK.................",
    "..........KKKKKHTHHHHjKKKKK............KKK...",
    "............KKjHTHHHHjKKK.............KKKKK..",
    "...........KKKHHTHHHjKKK.............KKKjKKK.",
    "...........KKjHTHHHHjKK.............KKKjjjKK.",
    "..........KKKHHTHHHjKKK.............KKjjjjKKK",
    "....KKK...KKjHJJHHHjjKKK........KKKKKKjjjjjKK",
    "..KKKKKK..KKjHJJJHjjjjKK..KKKKKKKKKKKjjjHjjKK",
    ".KKKKjKKK.KKKjHJJHHjjjKKKKKKKKKKKjjjjjjHHjKKK",
    "KKKjjjjKKK.KKjHJJJHHjjjKKKKjjjjjjjjjjHHHjjKK.",
    "KKjHjjjjKKKKKjHHJJjHHjjjjjjjjjjjjHHHHHHHjKKK.",
    "KKjjHHjjKKKKKjHHJJJjjHjjjjHHHHHJJJJHHHHjKKK..",
    "KKKjjHHHHjjKKKjHHJJHHjHHHHJJJJJHHHHHHjjjKK...",
    ".KKjjHHHHHHHHjjHHHHHHHHHHHHHHHHHHjjjjjjKKK...",
    ".KKKjjHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjKKKK....",
    "..KKjjjjjjjjjjjjjjHHHHHHHHjjjjjjjKKKKKKK.....",
    "..KKKKKKKKKjjjjjjjjHHOHHHjjjjKKKKKKKKK.......",
    "...KKKKKKKKKKKKKKjjHHOOHHjjKKKKKKK...........",
    "..........KKKKKKKKjjHOOOHHjKKK...............",
    "................KKjjHjOOHHjjKK...............",
    "................KKKjjHjOOHjjKK...............",
    "................KKKjjHOjHHjjKK...............",
    "................KKjjHOOOHHjjKK...............",
    "...............KKKjHTOOHHjjKKK...............",
    "...............KKjjTOOOHHjjKK................",
    "..............KKKjTOOOHHjjKKK................",
    "..............KKjTOOOHHHjjKK.................",
    "............KKKKOOOHHHHjjKKKK................",
    "..........KKKKKOOHHHHHHHHjjKKK...............",
    "........KKKKKHOHHHHHjjjHHHjjKKKK.............",
    "......KKKKKjHHHHHjjjjKjjjHHHjKKKK............",
    ".....KKKKjjHHjjjjjjjKKKKjjjHHjjKKK...........",
    ".....KKjjjjjjjjjjjKKKKKKKKKKjjjjKK...........",
    ".....KKKKKKKKKKKKKKKK..KKKKKKKKKKK...........",
    "......KKKKKKKKKKKKK........KKKKKK............"
  ] };

  const left = { x: -29, y: -6, rows: [
    ".......KKK.KKK...........",
    "......KKKKKKKKKKKK.......",
    "...KKKKKUKKKUKKKKKKKK....",
    "..KKKKKKLLLULLLUUKKKKK...",
    "..KKUUUKUUUUUUUULLLUKKK..",
    "..KKLLLUUUNNUUUNUUUUUKKK.",
    ".KKKUUUUUUNNNUNNNUUNNUKK.",
    ".KKUUUNNNNNNNNNNNNNUNUKK.",
    "KKKUNVNNNNVNNNNVNNNNVNKKK",
    "KKVNNNVVNNVVVNNVVVNNVVVKK",
    "KKKVKVVVVVVVVVVVVVVVKKKKK",
    ".KKKKKKVVKKKVVKKKVVKKKKK.",
    "..KKKKKKKKKKKKKKKKKKK....",
    "......KKKK.KKKK.KKKK....."
  ] };

  const right = { x: 3, y: -10, rows: [
    "...........KKK.............",
    ".......KKKKKKKKKKKK........",
    ".....KKKKKKKUKKKKKKKKK.....",
    "...KKKKKUKUULLLUUUKKKKKK...",
    "..KKKKUULLLUUUUULLLKUKKKK..",
    "..KKUUUUUUUNUUUNNUUUUUUKK..",
    ".KKKLLLUUUUNNNNUNUUNLLLKKK.",
    "KKKUUUNNNNNNNNNNNNNUUUNUKK.",
    "KKNNNUVNNNNVNNNNVNNNNUNNKKK",
    "KKKVNNNVVNNVVVNNVVVNNVNVNKK",
    ".KKVVNVVVVVVVVVVVVVVVNKVKKK",
    ".KKKKKKKVVKKKVVKKKVVKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK..",
    ".......KKKK.KKKK.KKKK......"
  ] };

  const back = { x: -23, y: -18, rows: [
    "...........KKK.............",
    ".......KKKKKKKKKKKK........",
    ".....KKKKKKKUKKKKKKKKK.....",
    "...KKKKKUKUULLLUUUKKKKKK...",
    "..KKKKUULLLUUUUULLLKUKKKK..",
    "..KKUUUUUUUNUUUNNUUUUUUKK..",
    ".KKKLLLUUUUNNNNUNUUNLLLKKK.",
    "KKKUUUNNNNNNNNNNNNNUUUNUKK.",
    "KKNNNUVNNNNVNNNNVNNNNUNNKKK",
    "KKKVNNNVVNNVVVNNVVVNNVNVNKK",
    ".KKVVNVVVVVVVVVVVVVVVNKVKKK",
    ".KKKKKKKVVKKKVVKKKVVKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK..",
    ".......KKKK.KKKK.KKKK......"
  ] };

  const top = { x: -12, y: -28, rows: [
    "..........KKK.KKK...........",
    "......KKKKKKKKKKKKK.........",
    ".....KKKKKKUKKKUKKKKKK......",
    "..KKKKKUKKULLLKLLLKKKKKK....",
    ".KKKKKULLLUUUUUUUUKUUKKKK...",
    ".KKUKUUUUUUUUUNUUUNLLLUKK...",
    "KKKLLLNUUUNNUNUUNNUUUUUKKK..",
    "KKUUUUNNNNUNNNUUNNNUUNNUKKK.",
    "KKUNUUNNNNNNNNNNNNNNNNNNUKKK",
    "KKNNNNVNNNNVNNNNVNNNNVNNUUKK",
    "KKVVNNVVVNNVVVNNVVVNNVVVNNKK",
    "KKKVVVVVVVVVVVVVVVVVVVVVVKKK",
    ".KKKVKKKVVVVVVVVVVVVKKKKKKK.",
    "..KKKKKKKVKKKVVKKKKKKKKKKK..",
    "...KKK.KKKKKKKKKKKKKK.......",
    "........KKK.KKKK............"
  ] };

  const mid = { x: -2, y: -18, rows: [
    ".......KKK.KKK...........",
    "......KKKKKKKKKKKK.......",
    "...KKKKKUKKKUKKKKKKKK....",
    "..KKKKKKLLLULLLUUKKKKK...",
    "..KKUUUKUUUUUUUULLLUKKK..",
    "..KKLLLUUUNNUUUNUUUUUKKK.",
    ".KKKUUUUUUNNNUNNNUUNNUKK.",
    ".KKUUUNNNNNNNNNNNNNUNUKK.",
    "KKKUNVNNNNVNNNNVNNNNVNKKK",
    "KKVNNNVVNNVVVNNVVVNNVVVKK",
    "KKKVKVVVVVVVVVVVVVVVKKKKK",
    ".KKKKKKVVKKKVVKKKVVKKKKK.",
    "..KKKKKKKKKKKKKKKKKKK....",
    "......KKKK.KKKK.KKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 38, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const a = t * Math.PI / 42;
    paint(wood);
    for (const [tuft, x, lag] of [[back, -6, 2], [top, 0, 3], [mid, 5, 1], [left, -10, 0], [right, 9, -1]]) {
      wave(tuft, u => (u - x) * .095 * Math.sin(2 * a + lag), Math.round(.72 * Math.cos(a + lag)));
    }
    return canvas;
  };
})();
return pinetree_16bit;
},
function(){
const moss_16bit = (() => {
  // 苔　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#242328", H: "#783725", J: "#a84e29", G: "#ffbd32",
    Y: "#edff86", V: "#0c4036", N: "#258247", U: "#56af35",
    L: "#b5e949", Q: "#0b6351", v: "#8bd03c"
  };

  const carpet = { x: -29, y: -13, rows: [
    ".....................KKKKKKKKKK............................",
    "...................KKKKKKKKKKKKKK..........................",
    ".................KKKKKYvYvvvvvKKKKK........................",
    "...............KKKKKYvvvvvvvvvvvKKKKKKKKKKKKK..............",
    "..............KKKKYvvUULLUULLvvvvvKKKKKKKKKKKKKKK..........",
    "..........KKKKKKYvvLLvvvvvvvvUUvvvvvKKYvUUvvKKKKKK.........",
    "........KKKKKKKKvUUvvvvvvvvvUUvLLvYvYUvvUUvvUUvvKKK........",
    "......KKKKKYvUULLvvvLLLLvvvvUUUUvUvvUUUUUUUvUUvvKKKK.......",
    ".....KKKKYUvvUUUvvvvLLLLvvvvUUUUYUUUUUvvUUvUUUUvUUKK.......",
    ".....KKYvUUUUUUUUUvvvvvvvvvUUUUUUUvvUULvvvUUUUvvUUKK.......",
    "....KKKvUUUvvUVUUUUUvvvvvUUUUUUUUUvLLLLvvvvUUUUUUUKKKKK....",
    "....KKUUvUULLvVUUYvUUvvUUUUUUUUUUYUYvUUvvUUUUUUUUUKKKKKKK..",
    "...KKKUvvLLLLvVYUvvUUvvUUUUUUUVYvUUvvUUvvUUvvUUUYvUUvvKKKK.",
    "...KKUUUUvvvvYvUUUUUUUvUUvvUUYUvUUUUUUUUUUUvvUUUvvUUvvUUKK.",
    "..KKKVYvUUvYUvUUUvvUUvUUUvvUUUUUvUUvvUUvvUUUvUUUUUUUUvUUKK.",
    "..KKYUvvUUvUUUvUUvvvvUUUUUvYUUUvvvvvvvvvUUUvUUUvvvUUvUUUKK.",
    ".KKKUUUUUUUUUvvLLLvvvvUUUvUvvUULLLLLvvvvvUUUUUUvvLvvUUUUKKK",
    "KKKUUUvvUUUUUvLLLLvvvUUUUUUUvvvLLLLLvvvvUUUUUUUUvvvUUUUNVKK",
    "KKUvUULLvvUUvvvvvvvvvUUUUUUvvUvvvvvvvvvUUUUUUUUvvUUUUUUQVKK",
    "KKUUvvvvvVUUUUvvvvvUUUUUUQUYvYvvvvvvvUUUUUUUUUUNNVUUUUUNQKK",
    "KKUUUUUUUVUUUUUUUUUUUUUUUYvvvvvvvvvvvUUUUUUUUUQNNVUUUUUNKKK",
    "KKVUUUUUUVUUUUUUUUUUUUUYvvUULLUULLvvvvvUUUUUUUUUNVNNNNNNKK.",
    "KKKUUUUUUUUUUUUUUUUUUUUvLLvvvvvvvvUUvvvUUUUUUUUUQNNNNNNNKK.",
    ".KKVNNNQNNVNNUUUUUUUUUUUvvvLLLvvvUUvLLvUUUUNNNNVVQVVKKKKKK.",
    ".KKKNNNNQNNNNNNNNNNQNVUvvvvvvvvvvUUUUvvQNNNNNNNNNKKKKKKKK..",
    "..KKKKKVVQKNNNNNNNNNQVUUUUUUUUUUUUUUUNNVQNNNNNNNNKKKK......",
    "...KKKKKKKKNNNNNNNNNNQUUUUUUUUUUUUUUUUVVNQNNNNNNNKK........",
    "......KKKKKKKKVVVVVVVVUUUUUUUUUUUUUUUUNVVVQVKKKKKKK........",
    "..........KKKKKKKVVVVVKQNNNNNNNNQNNNNNNVKKKKKKKKKK.........",
    ".............KKKKKKKKKKKKVVVVVVVVQVVKKKKKKKKK..............",
    "................KKKKKKKKKKKKVVVVVKKKKKKKK..................",
    "........................KKKKKKKKKKKKK......................",
    "...........................KKKKKKK........................."
  ] };

  const spore = { x: -2, y: -18, rows: [
    "....KKK...",
    "...KJJJK..",
    "..KJYYGGK.",
    ".KJJGGGGJK",
    "..KJJJJJK.",
    ".KHHJJJK..",
    ".KHHKKK...",
    ".KHHK.....",
    "KHHHK.....",
    "KHHK......",
    "KHHK......",
    "KNUK......",
    "KNUK......",
    "KNUK......",
    "KNUK......",
    "KNUK......",
    "KNUK......",
    ".KNUK.....",
    ".KNUK.....",
    ".KNUK.....",
    ".KNUK.....",
    ".KNUK.....",
    ".KNUK.....",
    ".KNUK.....",
    ".KNK......",
    "..K......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 40, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    for (const [x, y, angle] of [[-14, -3, -.4], [-6, -7, -.12], [1, -6, .31], [11, -3, .43]]) {
      tilt(spore, 0, 0, angle + .19 * Math.sin(2 * a - x * .15), x, y);
    }
    paint(carpet);
    return canvas;
  };
})();
return moss_16bit;
},
function(){
const seaweed_16bit = (() => {
  // 海藻　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191d2a", V: "#0e493e", N: "#108159", U: "#3dbe5b",
    L: "#b1ee55", Q: "#0d3942"
  };

  const left = { x: -26, y: -20, rows: [
    "..KKKK.......................",
    ".KKKKKKK.....................",
    ".KKVVKKKKK...................",
    ".KKNNVVKKKKK.................",
    ".KKNUNNVVKKKK................",
    ".KKNLLNNNVVKKK...............",
    "KKKNLLLNNNNVKKK..............",
    "KKVVULLLLNNNVKKK.............",
    "KKVVUULLLLNNNVKKK............",
    "KKVVUUUULLUUNVVKKK...........",
    "KKVVNUUUUUUUUNVVKK...........",
    "KKVVNNUUUUUUUUNVKK...........",
    "KKKVVNNUUUUUUUUVKK...........",
    ".KKKVVNNUUUUUUUVKK...........",
    "..KKKVVVNUUUUUNVKK...........",
    "...KKKKVVNUUUUVVKK...........",
    "....KKKKVNNUUUVVKK...........",
    "......KKVNNLUUVVKK...........",
    "......KKVNNLUNVVKKK..........",
    "......KKVNLLUNNVVKKK.........",
    "......KKVNLLUUNNVVKKK........",
    "......KKVVLLLUNNNVVKKK.......",
    "......KKVVLLLUUNNVVVKKK......",
    "......KKVVLLLUUUNNVVVKK......",
    "......KKVVLLLUUUUNNVVKK......",
    "......KKVVLLLLUUUNNNVKK......",
    "......KKVVNLLLUUUUNNVKK......",
    "......KKVVVNLLLUUUUNVKK......",
    "......KKKVVVNNLUUUUVVKK......",
    ".......KKKVVVNNUUUUUVKK......",
    "........KKKVVVNNUUUUVKKK.....",
    ".........KKKVVVNNUUUUVKK.....",
    "..........KKKVVVNNUUUNKKK....",
    "...........KKKKVVNNNUUNKK....",
    "............KKKKVVVNNUNKKK...",
    "..............KKKVVVVNUNKKK..",
    "...............KKKVVVVVNNKKK.",
    "................KKKVVVVVVNKK.",
    ".................KKKKVVVVVKK.",
    "..................KKKKKVVVKKK",
    "....................KKKKKVVKK",
    "......................KKKKKKK",
    "........................KKKK."
  ] };

  const right = { x: -2, y: -21, rows: [
    ".......................KKK....",
    "......................KKKKK...",
    ".....................KKKVKK...",
    "....................KKKVNKK...",
    "...................KKKVNUKK...",
    "..................KKKVNUUKKK..",
    ".................KKKVNNUUVKK..",
    ".................KKVNNUUNVKK..",
    ".................KKVNUUUNVKK..",
    ".................KKVNLUUNVKK..",
    ".................KKVVLUUNVKK..",
    ".................KKKVNLUUVKKK.",
    "..................KKVNLUUVVKK.",
    "..................KKVNLUUNVKK.",
    "..................KKVVNUUUVKKK",
    ".................KKKVVNUUUNVKK",
    "................KKKVVVNUUUNVKK",
    "...............KKKVVVNNUUUNVKK",
    "...............KKVVVNNNUUNVKKK",
    "..............KKKVNNNNUUUNVKK.",
    ".............KKKVNNNNUUUUVVKK.",
    "............KKKVNNNUULLUNVVKK.",
    "...........KKKVNNNUULLLNVVKKK.",
    "...........KKVVNNUULLLNNVVKK..",
    "...........KKVVNUULLLUNVVKKK..",
    "...........KKVNNULLLUNVVKKK...",
    "...........KKVNNLLLUNVVKKK....",
    "...........KKVNLLLUNVVKKK.....",
    "..........KKKVNLLUNNVKKK......",
    "..........KKVVNUUUNNVKK.......",
    "..........KKVNNUUUNVKKK.......",
    "..........KKVNUUUUNVKK........",
    "..........KKVNUUUUNVKK........",
    ".........KKKNUUUUUNVKK........",
    ".......KKKKNNUUUUUVKKK........",
    "......KKKKNNUUUUUNVKK.........",
    "....KKKKVNNUUUUNNVKKK.........",
    "..KKKKKVNNNUUNNVVKKK..........",
    ".KKKKVVNNNUNNNVVKKK...........",
    "KKKVVVNNNNNNNVVKKK............",
    "KKVVVNNNNNNVVVKKK.............",
    "KKKKKVVVVVVVVKKK..............",
    ".KKKKKKKKVVVKKK...............",
    "....KKKKKKKKKK................",
    "........KKKKK................."
  ] };

  const center = { x: -11, y: -28, rows: [
    ".........KKK..........",
    "........KKKKK.........",
    ".......KKKVKK.........",
    "......KKKVVKK.........",
    ".....KKKVNVKK.........",
    "....KKKVNNVKK.........",
    "...KKKVUNNVKK.........",
    "..KKKVNUNNKKK.........",
    "..KKVNUUNVKK..........",
    "..KKNNUUNVKK..........",
    ".KKKNULNNVKKK.........",
    ".KKVNULNNNVKKKK.......",
    ".KKVULLNNNNVKKKK......",
    ".KKNULLUNNNNVVKKK.....",
    "KKKNULLUUNNNNVVKKK....",
    "KKVNUULLUUNNNNVVKKK...",
    "KKVNUULLLUUNNNNVVKK...",
    "KKVNUULLLLUUNNNVVKK...",
    "KKKVUULLLLLUUNNNVKKK..",
    ".KKVNUULLLLLUUNNVVKK..",
    ".KKKVNUULLLLLUNNVVKK..",
    "..KKVNNUULLLLUUNNVKK..",
    "..KKKVNUUUULLUUNNVKK..",
    "...KKVNNUUUULUUNNVKK..",
    "...KKVVNNUUUUUUNNVKK..",
    "...KKKVNNNUUUUNNVKKK..",
    "....KKVVNNUUUUNNVKK...",
    "....KKKVNNUUUUNNVKK...",
    ".....KKVVNUUUUNNVKK...",
    ".....KKKVNNUUUNNVKK...",
    "......KKVNNUUNNVKKK...",
    ".....KKKVNNUUNNVKK....",
    ".....KKVVNNUUNNVKKK...",
    ".....KKVNNNLUUNNVKK...",
    ".....KKVNNULLUNNVKKK..",
    "....KKKVNNULLLUNNVKK..",
    "....KKVVNNLLLLUNNVKKK.",
    "....KKVVNULLLUUUNNVKK.",
    "....KKVVNULLLUUUNNVKKK",
    "...KKKVNUULLUUUUUNNVKK",
    "...KKVVNULLUUUUUUNNVKK",
    "...KKVVNNLUUUUUUNNNVKK",
    "...KKKVNNUUUUUUUNNVVKK",
    "....KKKVNNUUUUUNNNVKKK",
    ".....KKVVNUUUUUNNNVKK.",
    ".....KKKVVNNNNNNNVVKK.",
    "......KKKVNNNNNNNVVKK.",
    ".......KKKVNNNNNVVKKK.",
    "........KKVVNNVVVVKK..",
    "........KKKVVVVKKKKK..",
    ".........KKKKKKKKKK...",
    "..........KKKKKK......"
  ] };

  const base = { x: -20, y: 4, rows: [
    "....KKKKK...............................",
    ".KKKKKKKKKK.............................",
    "KKKKKQQQKKKKK...........................",
    "KKQNNNQQQQKKKK....................KKKKK.",
    "KKKQNNNNNQQQKKK..............KKKKKKKKKKK",
    ".KKKQQNUUNQQQKKK..........KKKKKKKKKQQQKK",
    "..KKKQNUUUNQQQKK.........KKKKKQQQQQNNKKK",
    "...KKKQNUUUNQQKKK.......KKKQQQQNLLNNKKK.",
    "....KKQNNUUUQQQKKK......KKQQNNNLLLNQKK..",
    "....KKKQNNUUUQQQKK.....KKKQNNLLLLNQKKK..",
    ".....KKQNNNUUNQQKKK...KKKQQNLLLLQQKKK...",
    ".....KKQQNNNNNNQQKKKKKKKQQNLLLNQQKKK....",
    ".....KKKQNNNNNNQQKKKKKKKQNNLLNNQQKK.....",
    "......KKQNNNNNNNQQQQQQQQQNNNNNNQQKK.....",
    "......KKQQNNNNNNQQQQQQQNNNNNNNQQKKK.....",
    "......KKQQNNNNNNNQQNNNNNNNNNNNQQKK......",
    "......KKKQQNNNNNNNNNUUUNNNNNNQQQKK......",
    ".......KKQQNNNNNNUUUUUUNNNNQQQQKKK......",
    ".......KKKKQQQQUUUUUUNNNNQQQQKKKK.......",
    "........KKKKKKQUUUQQQQQQQQQQKKKK........",
    "..........KKKKKKKKKKQQQQQQKKKK..........",
    ".............KKKKKKKKKKKKKKKK...........",
    "...................KKKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 38, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    for (const [leaf, phase] of [[left, 0], [right, 1.4], [center, .65], [base, 2]]) {
      bend(leaf, (_, y) => (22 - y) * .095 * Math.sin(a + y * .12 - phase));
    }
    return canvas;
  };
})();
return seaweed_16bit;
},
function(){
const flowerbud_16bit = (() => {
  // つぼみ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", V: "#144832", N: "#1a7c42",
    U: "#45b547", L: "#aced55", m: "#921849", r: "#d72864",
    p: "#ff69a0", u: "#ffacca"
  };

  const stem = { x: -23, y: -1, rows: [
    "....................KKKKKKK...................",
    "...................KKKKKKKKK..................",
    ".KKKKKK............KKVVVVVKK..................",
    "KKKKKKKKKKKK.......KKVUUVVKK..................",
    "KKVVVVKKKKKKKK.....KKVUUVVKK..................",
    "KKVNNNNVVVVKKKKK...KKVUUVVKK............KKKKK.",
    "KKKVUUUUUUUUVKKKKKKKKVUUVVKK........KKKKKKKKKK",
    ".KKVNULLUUUUUNVKKKKKVVUUVVKK.....KKKKKKKKVVVKK",
    ".KKKVULLLLUUUUUVVKKKVVUUVVKK...KKKKKKVVVVUUVKK",
    "..KKVNULLLLUUUUUNVVKVVUUVKKK..KKKKVVVULLLUNKKK",
    "..KKKVNUULLLLUUUUNVKVVUUVKK..KKKVVULLLLLLNVKK.",
    "...KKVNUUULLLLLUUUNVVVUUVKKKKKKVVLLLLLLUNNVKK.",
    "...KKKVNUUUULLLLUUUVVVUUVKKKKKVVULLLUUUNNVKKK.",
    "....KKVVNNUUUULVUUUNVVUUVKKKVVUUUUUUUUNNNVKK..",
    "....KKKVVVNNNNUUVVUUNVUUVKKVVUUUUUUUNNNNVKKK..",
    ".....KKKKVVNNNNNNNVVUVUUVKVVUUUUUNNNNNNVKKK...",
    "......KKKKKVVNNNNNNNVVUUVKVUUNNNNNNNNVKKKK....",
    "........KKKKKVVVVVVVVVVUVVNNNNNNVVVVVKKKK.....",
    "..........KKKKKKKKVVVVVUVVVVVVVVVVVKKKK.......",
    "............KKKKKKKKKVUUVVVVVVVVKKKKKK........",
    ".................KKKKVUUVVKKKKKKKKKK..........",
    "...................KKKUUVVKKKKKKK.............",
    "....................KKUUVVKK..................",
    "....................KKUUVVKK..................",
    "....................KKUUVVKK..................",
    "....................KKKKKKKK..................",
    ".....................KKKKKK..................."
  ] };

  const back = { x: -14, y: -27, rows: [
    "...............KKK...........",
    ".............KKKKKK..........",
    "...........KKKKKmKKK.........",
    ".........KKKKKmmpmKKK........",
    ".......KKKKKmmrpppmKKK.......",
    "......KKKKmmmppupppmKKK......",
    ".....KKKmmmrppuuuuprmKKK.....",
    ".....KKmmrrppuuuuupprmKKK....",
    "....KKKmrrrppuuuuppprrmKKK...",
    "...KKKmmrrppuuuuupppprmmKKK..",
    "..KKKmmrrrpuuuuuppppprrmmKK..",
    "..KKmmmrrpuuuuuuppppprrmmKKK.",
    ".KKKmmrrppuuuuupppppprrrmmKK.",
    "KKKmmmrrpuuuuuuppppppprrmmKKK",
    "KKmmmrrpuuuupppppppppprrmmmKK",
    "KKmmmrrppppppppppppppprrmmmKK",
    "KKmmrrpppppppppppppppprrmmmKK",
    "KKmmmrrrrrppppppppppppprrmmKK",
    "KKmmmmrrrrrrrrrrrrppppprrmmKK",
    "KKmmmmrrrrrrrrrrrrrrrrrrrmmKK",
    "KKmmmmmrrrrrrrrrrrrrrrrrrmmKK",
    "KKmmmmmmrrrrrrrrrrrrrrrrrmmKK",
    "KKKmmmmmmrrrrrrrrrrrrrrrrmmKK",
    ".KKKmmmmmrrrrrrrrrrrrrrrmmmKK",
    "..KKKmmmmmrrrrrrrrrrrrmmmmKKK",
    "...KKKmmmmmrrrrrrrrrmmmmmKKK.",
    "....KKmmmmmmrrrrrrmmmmmmKKK..",
    "....KKKmmmmmrrrrmmmmmmmKKK...",
    ".....KKKmmmmmrmmmmmmmmKKK....",
    "......KKKmmmmmmmmmmmmKKK.....",
    ".......KKKKKKKKKKKKKKKK......",
    "........KKKKKKKKKKKKKK......."
  ] };

  const outer = { x: -8, y: -23, rows: [
    ".................K......",
    "................KmK.....",
    "..............KKrmK.....",
    ".............KmrprmK....",
    "............KmrpurmK....",
    "..........KKmrpupprmK...",
    ".........KmmrpuppprmK...",
    "........KmrrpupppprrmK..",
    ".......KmrppppppppprmK..",
    ".....KKmrpppppppppprrmK.",
    "....KmmrpppppppppprrrmK.",
    "...KmmrppppppppppprrrmK.",
    "..KmmrppppppppppprrrrmK.",
    "..KmmppppppppppprrrrrmmK",
    "..KmrppppppppppprrrrrmmK",
    ".KmmrpppppppppprrrrrrmmK",
    ".KmrrppppppppprrrrrrrmmK",
    ".KmrpppppppprrrrrrrrmmmK",
    ".KrrpppppprrrrrrrrrrmmK.",
    "KmrrppprrrrrrrrrrrrmmmK.",
    "KmmrrrrrrrrrrrrrrrrmmK..",
    ".KmmmrrrrrrrrrrrrrmmmK..",
    ".KmmmmmrrrrrrrrrrrmmK...",
    "..KmmmmmrrrrrrrrrmmK....",
    "..KmmmmmmmrrrrrrmKK.....",
    "...KmmmmmmmmrrmmK.......",
    "...KmmmmmmmmmmKK........",
    "....KKKKKKKKKK.........."
  ] };

  const front = { x: -16, y: -22, rows: [
    "......K.................",
    ".....KmK................",
    "....KmpmK...............",
    "....KpppmK..............",
    "...KmpuppmK.............",
    "..KmpuuuprmK............",
    "..KmpuWWuprmKK..........",
    ".KmruuWWuuprrmKK........",
    ".KmpuWWWuupprrmmKK......",
    ".KmuuWWuuuuppprmmmK.....",
    ".KmuuuupuuupppprrmmK....",
    ".KmuuuupppuppppprrmmK...",
    "KmppuupppppppppprrrmK...",
    "KmppuuppppppppppprrmmK..",
    "KmppupppppppppppprrrmmK.",
    "KmrppppppppppppppprrmmK.",
    "KmrppppppppppppppprrrmmK",
    ".KmpppppppppppppprrrrmmK",
    ".KmrppppppppppppprrrrmmK",
    "..KmpppppppppprrrrrrrmmK",
    "..KmrrrrrrrrrrrrrrrrmmK.",
    "...KmrrrrrrrrrrrrrrrmmK.",
    "...KmrrrrrrrrrrrrrrrmmK.",
    "....KKmmmmmmrrrrrrrrmmK.",
    "......KKmmmmmmmmmmmmKK..",
    "........KKKmmmmmmmKK....",
    "...........KKmmmKK......",
    ".............KKK........"
  ] };

  const green = { x: -17, y: -9, rows: [
    "..............K...................",
    ".K...........KVK..................",
    "KVK..........KNVKK..............K.",
    "KVVKK........KUNVVK............KVK",
    "KVVVVK.......KUUNVVK..........KVVK",
    ".KVNVVKK.....KUUUNVVK.......KKVVK.",
    ".KVVNNVVKK..KVNLUUVVVK....KKVVNVK.",
    ".KVVNLNVVVKKKVVLUUNVVK.KKKVVNNVVK.",
    "..KVVNLLNVVVKVVULUUNVVKVVVNNUNVVK.",
    "...KVVNNLLNVVVVULUUUNVVVNNUUNVVK..",
    "....KVNNNNLNNNVNLUUUNVNNUUNNVVVK..",
    ".....KVNNNNNNNNNUUUUNNNUNNNVVVK...",
    "......KVVNNNNNNNNUUNNNNNNNVVKK....",
    ".......KVVVVNNNNNUUNNNNNVVVK......",
    "........KKVVVVVNNNUNVVVVVKK.......",
    "..........KKKVVVVVVVVVVKK.........",
    ".............KKKVVVKKKK...........",
    "................KKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const bloom = pulse(t, 3, 24, 34, 58);
    paint(stem);
    stretch(back, 0, 2, 1 + .09 * bloom, 1 + .05 * bloom);
    tilt(outer, 1, 1, .18 * bloom);
    tilt(front, -2, 2, -.21 * bloom);
    paint(green);
    return canvas;
  };
})();
return flowerbud_16bit;
}
]);
