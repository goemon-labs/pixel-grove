window.pixelBatch("1991-16bit",[
function(){
const cryingface_16bit = (() => {
  // 泣き顔　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#553359", A: "#accafa", W: "#ffffff",
    P: "#ff8a6e", j: "#492134", H: "#773520", J: "#9d4320",
    O: "#ef8423", G: "#ffca2f", Y: "#ffe972", F: "#fff4d0",
    Q: "#10446e", b: "#1252ba", c: "#108cf1", d: "#40cdff",
    n: "#9af4ff"
  };

  const face = { x: -24, y: -24, rows: [
    "...................KKKKKKKKKK....................",
    "...............KKKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKGGGGGGGOKKKKKKK..............",
    "...........KKKKKGGGGGGGGGGGGGGGOKKKKK............",
    ".........KKKKKGGGYYYYYGGGGGGGGGGGOKKKKK..........",
    "........KKKKGYYYYYYYYGGGGGGGGGGGGGGOKKKK.........",
    ".......KKKGYYYYYYGGGGGGGGGGGGGGGGGGGGOKKK........",
    "......KKKYYYYYYGGGGGGGGGGGGGGGGGGGGGGGOKKK.......",
    ".....KKKYYYYYYFFGGGGGGGGGGGGGGGGGGGGGGGOKKK......",
    "....KKKYYYYYWWWWGGGGGGGGGGGGGGGGGGGGGGGGOKKK.....",
    "...KKKYYYYYFWWWWGGGGGGGGGGGGGGGGGGGGGGGGGOKKK....",
    "...KKGYYYYFFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKKK...",
    "..KKKGYYYFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK...",
    "..KKGYYYYFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKKK..",
    ".KKKGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK..",
    ".KKGGYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKK..",
    ".KKGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKKK.",
    ".KKGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK.",
    "KKKGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK.",
    "KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKKK",
    "KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK",
    "KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK",
    "KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK",
    "KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK",
    "KKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOKK",
    "KKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOKK",
    "KKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOKK",
    "KKJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOJKK",
    "KKKOGGGGPPPGGGGGGGGGGGGGGGGGGGGGGGGGGGPPPGGOOOKKK",
    ".KKOGGPPPPPPPGGGGGGGGGGGGGGGGGGGGGGGPPPPPPPOOOKK.",
    ".KKJOPPPPPPPPPGGGGGGGGGGGGGGGGGGGGGPPPPPPPPPOJKK.",
    ".KKJOGPPPPPPPGGGGGGGGGGGGGGGGGGGGGGGPPPPPPPOOJKK.",
    ".KKKOOGGPPPGGGGGGGGGGGGGGGGGGGGGGGGGGGPPPOOOOKKK.",
    "..KKJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOJKK..",
    "..KKKOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOKKK..",
    "...KKJOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOJKK...",
    "...KKKJOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOJKKK...",
    "....KKJJOOOOGGGGGGGGGGGGGGGGGGGGGGGOOOOOOJJKK....",
    "....KKKJJOOOOOGGGGGGGGGGGGGGGGGGGOOOOOOOJJKKK....",
    ".....KKKJJOOOOOOGGGGGGGGGGGGGGGOOOOOOOOJJKKK.....",
    "......KKKJJOOOOOOOOOGGGGGGGOOOOOOOOOOOJJKKK......",
    ".......KKKJJJOOOOOOOOOOOOOOOOOOOOOOOJJJKKK.......",
    "........KKKJJJJOOOOOOOOOOOOOOOOOOOJJJJKKK........",
    ".........KKKKJJJJOOOOOOOOOOOOOOOJJJJKKKK.........",
    "..........KKKKKJJJJJJOOOOOOOJJJJJJKKKKK..........",
    "............KKKKKJJJJJJJJJJJJJJJKKKKK............",
    "..............KKKKKKKJJJJJJJKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const look = { x: -14, y: -14, rows: [
    ".........jjj.....jjj.........",
    "........jjjj.....jjjj........",
    ".......jjjjj.....jjjjj.......",
    "....jjjjjjj.......jjjjjjj....",
    "jjjjjjjjjj.........jjjjjjjjjj",
    "jjjjjjjjj...........jjjjjjjjj",
    "jjjjjj.................jjjjjj",
    ".............................",
    "....HHH...............HHH....",
    "..HHKKKHH...........HHKKKHH..",
    ".HKKKKKKKH.........HKKKKKKKH.",
    ".KWWWKKKKK.........KWWWKKKKK.",
    ".KWWWKWWKK.........KWWWKWWKK.",
    "KKWWWBWWKKK.......KKWWWBWWKKK",
    "KKKBBBBBKKK.......KKKBBBBBKKK",
    "KKBBBBBBBKK.......KKBBBBBBBKK",
    ".KBBBAABBK.........KBBBAABBK.",
    ".KBbbbbbBK.........KBbbbbbBK.",
    ".bnnnnddbb.........bnnnnddbb.",
    "bdddddddddb.......bdddddddddb",
    ".bbdddddbb.........bbdddddbb.",
    "...bbbbb.............bbbbb..."
  ] };

  const tear = { x: -5, y: -7, rows: [
    ".....K.....",
    "....KQK....",
    "...KQdQK...",
    "...KdddK...",
    "..KQdddQK..",
    ".KQdddddQK.",
    ".KcdddddcK.",
    "KcdWWddddcK",
    "KcdWWddddcK",
    "KccnnddddcK",
    "KQcdddddcQK",
    ".KQcccccQK.",
    "..KQcccQK..",
    "...KKKKK..."
  ] };

  const frown = { x: -5, y: 9, rows: [
    "...KKKKKH...",
    "..HHHHHHHH..",
    ".HHH....HHH.",
    "HHH......HHH",
    "HH........HH"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 29, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const sob = pulse(t, 1, 12, 21, 38);
    paint(face);
    paint(look, 0, Math.round(sob));
    paint(frown, Math.round(sob * Math.sin(t * Math.PI / 2)), Math.round(sob));
    const fall = pulse(t, 0, 24, 30, 39);
    if (t > 1 && t < 30) {
      const size = .36 + .64 * pulse(t, 2, 11, 24, 30);
      stretch(tear, 0, 0, size, size, 11 + Math.round(Math.sin(fall * Math.PI)), 6 + Math.round(16 * fall * fall));
    }
    return canvas;
  };
})();
return cryingface_16bit;
},
function(){
const angryface_16bit = (() => {
  // 怒り顔　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", S: "#738ec5", A: "#accafa",
    C: "#def3ff", W: "#ffffff", M: "#871742", E: "#bb1332",
    R: "#f93632", P: "#ff8a59", Y: "#fff18b", F: "#fff4d0",
    s: "#ffac5f"
  };

  const face = { x: -24, y: -23, rows: [
    "...................KKKKKKKKKK....................",
    "...............KKKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKEEEEEEEMKKKKKKK..............",
    "...........KKKKKEEERRRRRRREEEEEMKKKKK............",
    "..........KKKKERRRRRREEEEEEERREEEMKKKKK..........",
    "........KKKKERRRERRRRRRREEEEEEEEEEEMKKKK.........",
    ".......KKKKRRRRRRRRRRRRRRRRREEEEEEEEMMKKK........",
    "......KKKERRRRRRRRRRRRRRRRRRRREEEEEEEEMKKK.......",
    ".....KKKRRRRRPPPRRRRRRRRRRRRRRRREEEEEEEMKKK......",
    "....KKKRRRRRPWWPRRRRRRRRRRRRRRRRREEEEEEEMKKK.....",
    "....KKRRRRPWWWWPRRRRRRRRRRRRRRRRREEEEEEEEMKKK....",
    "...KKKRRRPWWWWPRRRRRRRRRRRRRRRRRRREEEEEEEMMKKK...",
    "..KKKRRRRPWWPPRRRRRRRRRRRRRRRRRRRREEEEEEEEMMKK...",
    "..KKRRRRRPPPRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMKKK..",
    ".KKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEMMKK..",
    ".KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEERREMMKK..",
    ".KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEERREEMKKK.",
    ".KKRRRRRRRERRRRRRRRRRRRRRRRRRREEEEEEEEERRREEMMKK.",
    "KKKRRRRRRRREERRRRRRRRRRRRRRREEEEEEEEEERRRREEMMKK.",
    "KKRRRRRRRRRREEEEERRRRRRREEEEEEEEEEEEERRRRRREEMKKK",
    "KKRPRRRRRRRRRREEEEEEEEEEEEEEEEEEEEERRRRRRsREEMMKK",
    "KKRPRRRRRRRRRRRREEEEEEEEEEEEEEEEERRRRRRRRsREEMMKK",
    "KKRPPRRRRRRRRRRRRRRRREEEEEEERRRRRRRRRRRRsssEEMMKK",
    "KKRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRssssEEMMKK",
    "KKERPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRsssssEEMMKK",
    "KKERPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRsssssssEMMKK",
    "KKMRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRPPssssssssMMMKK",
    "KKKRRsPPPPPPPRRRRRRRRRRRRRRRRRRRPPPsssssssssMMKKK",
    ".KKERssPPPPPPPPPPPPRRRRRRRPPPPPPPPssssssssssMMKK.",
    ".KKMRsssPPPPPPPPPPPPPPPPPPPPPPPPPsssssssssssMMKK.",
    ".KKKERssssPPPPPPPPPPPPPPPPPPPPPssssssssssssMMKKK.",
    "..KKEEsssssssPPPPPPPPPPPPPPPsssssssssssssssMMKK..",
    "..KKMEsssssssssssPPPPPPPsssssssssssssssssssMMKK..",
    "..KKKMEsssssssssssssssssssssssssssssssssssMMKKK..",
    "...KKMEsssssssssssssssssssssssssssssssssssMMKK...",
    "...KKKMEsssssssssssssssssssssssssssssssssMMKKK...",
    "....KKKMEsssssssssssssssssssssssssssssssMMKKK....",
    ".....KKKMEsssssssssssssssssssssssssssssMMKKK.....",
    "......KKKMMsssssssssssssssssssssssssssMMKKK......",
    ".......KKKMMEsssssssssssssssssssssssMMMKKK.......",
    "........KKKMMMsssssssssssssssssssssMMMKKK........",
    ".........KKKKMMMEsssssssssssssssMMMMKKKK.........",
    "..........KKKKKMMMMMEsssssssMMMMMMKKKKK..........",
    "............KKKKKMMMMMMMMMMMMMMMKKKKK............",
    "..............KKKKKKKMMMMMMMKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const eyes = { x: -15, y: -4, rows: [
    ".......K...............K.......",
    ".....KKKKK...........KKKKK.....",
    "..MMMKKKKKM.........MKKKKKMMM..",
    ".MMFFKKKKKMM.......MMKKKKKFFMM.",
    ".MFFKKKKKKKM.......MKKKKKKKFFM.",
    "MFFFKKKWWKKFM.....MFKKKWWKKFFFM",
    "MFFFKKKWWKKFM.....MFKKKWWKKFFFM",
    "MFFFFKKKKKFFM.....MFFKKKKKFFFFM",
    ".MFFFKKKKKFM.......MFKKKKKFFFM.",
    ".MMFFKKKKKMM.......MMKKKKKFFMM.",
    "..MMMFFKMMM.........MMMKFFMMM..",
    ".....MMM...............MMM....."
  ] };

  const brow = { x: -16, y: -9, rows: [
    "KKKKK...........",
    "KKDDKKK.........",
    "KKDDDKKK........",
    "KKKDDDDKK.......",
    "KKKKDDDDKKK.....",
    ".KKKKKDDDKKK....",
    "...KKKKDDDDKK...",
    "....KKKKDDDDKKK.",
    "......KKKKDDDKKK",
    ".......KKKKDDKKK",
    ".........KKKKKKK",
    "............KKKK"
  ] };

  const right = { x: 1, y: -9, rows: [
    "...........KKKKK",
    ".........KKKDDKK",
    "........KKKDDDKK",
    ".......KKDDDDKKK",
    ".....KKKDDDDKKKK",
    "....KKKDDDKKKKK.",
    "...KKDDDDKKKK...",
    ".KKKDDDDKKKK....",
    "KKKDDDKKKK......",
    "KKKDDKKKK.......",
    "KKKKKKK.........",
    "KKKK............"
  ] };

  const clench = { x: -10, y: 8, rows: [
    "...KKKKKKKKKKKKKKK...",
    "..KWWWAWWWWWWWAWWWK..",
    ".KCWWWAWWWWWWWAWWWCK.",
    "MKSSSSASSSSSSSASSSSKM",
    "MKCCCCACCCCCCCACCCCKM",
    ".MKCCCACCCCCCCACCCKM.",
    "..MKKKKKKKKKKKKKKKM..",
    "...MMMMMMMMMMMMMMM..."
  ] };

  const anger = { x: -9, y: -8, rows: [
    "......KKK.KKK......",
    ".....KEEEKEEEK.....",
    "....KEEYEEEYEEK....",
    "....KEEYEEEYEEK....",
    "..KKKEEYEEEYEEKKK..",
    ".KEEEEYEEKEEYEEEEK.",
    "KEEYYYEEK.KEEYYYEEK",
    ".KEEEEEK...KEEEEEK.",
    "..KKKKK.....KKKKK..",
    ".KEEEEEK...KEEEEEK.",
    "KEEYYYEEK.KEEYYYEEK",
    ".KEEEEYEEKEEYEEEEK.",
    "..KKKEEYEEEYEEKKK..",
    "....KEEYEEEYEEK....",
    "....KEEYEEEYEEK....",
    ".....KEEEKEEEK.....",
    "......KKK.KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const flare = pulse(t, 2, 14, 18, 32);
    stretch(face, 0, 0, 1 + .1 * flare, 1);
    paint(eyes);
    const move = Math.round(2 * flare);
    paint(brow, move - 1, move - 2);
    paint(right, 1 - move, move - 2);
    stretch(clench, 0, 12, 1 + .18 * flare, 1 - .16 * flare);
    const size = .88 + .21 * flare;
    stretch(anger, 0, 0, size, size, 12, -15);
    return canvas;
  };
})();
return angryface_16bit;
},
function(){
const surprisedface_16bit = (() => {
  // 驚き顔　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", A: "#caeaf1", C: "#def3ff",
    W: "#ffffff", M: "#871742", R: "#fa3447", P: "#ff966a",
    O: "#e67926", G: "#ffbf24", Y: "#ffed91", I: "#ffdd85",
    c: "#3a99f2", d: "#8bd3ff", n: "#9af4ff"
  };

  const head = { x: -21, y: -26, rows: [
    ".................KKKKKKKKK.................",
    ".............KKKKKKKKKKKKKKKKK.............",
    "...........KKKKKKKcccccccKKKKKKK...........",
    "..........KKKKcccccccccccccccKKKK..........",
    "........KKKKcccccccccccccccccccKKK.........",
    ".......KKKKcccccccccccccccccccccKKK........",
    "......KKKdcccCCCcdddcccccccccccccKKK.......",
    ".....KKKdccnnCCCddddddccccccccccccKKK......",
    "....KKKdccnnnndddddddddccccccccccccKKK.....",
    "...KKKddccnWWndddddddddccccccccccccAKKK....",
    "...KKddccnnWWdddddddddddccCCccccccccAKKK...",
    "..KKKddccnnWWddddddddddCCcCCcCCcccccAAKK...",
    "..KKdddccnnnnddddddddddCCcCCcCCcccccdAKKK..",
    ".KKKddddccnnnndddddddddCCcCCcCCccccddAAKK..",
    ".KKdddddccnnnndddddddddCCcCCcCCccccdddAKK..",
    ".KKddddddccnnnndddddddcCCcCCcCCcccddddAKKK.",
    ".KKdddddddcccnnncdddcccCCccccCCccdddddAAKK.",
    ".KKddddddddccccccccccccCCccccCCcddddddAAKK.",
    ".KKdddddddddcccccccccccccccccccdddddddAAKK.",
    ".KKAddddddddddcccccccccccccccddddddddAAAKK.",
    ".KKAddddddddddddddcccccccddddddddddddAAAKK.",
    ".KKIAdddddddddddddddddddddddddddddddAAAGKK.",
    "KKKIAdddddddddddddddddddddddddddddddAAAGKKK",
    "KKOIAAdddddddddddddddddddddddddddddAAAAGOKK",
    "KKOIIAAdddddddddddddddddddddddddddAAAAGGOKK",
    "KKOYIAAAdddddddddddddddddddddddddAAAAAGGOKK",
    "KKOYIIAAAdddddddddddddddddddddddAAAAAYGGOKK",
    "KKOYIIIAAAAdddddddddddddddddddAAAAAAIYGGOKK",
    "KKOYIIIIAAAAAdddddddddddddddAAAAAAAIIYGOOKK",
    "KKOYYIIIIAAAAAAAAdddddddAAAAAAAAAAIIYYGOOKK",
    "KKKOYYIIIIAAAAAAAAAAAAAAAAAAAAAAAIIYYGGOKKK",
    ".KKOYYIPPPIIAAAAAAAAAAAAAAAAAAAIIPPPYGGOKK.",
    ".KKOYPPPPPPPIIAAAAAAAAAAAAAAAIIPPPPPPPGOKK.",
    ".KKOPPPPPPPPPIIIIIAAAAAAAIIIIIPPPPPPPPPOKK.",
    ".KKOOPPPPPPPIIIIIIIIIIIIIIIIIIIPPPPPPPOOKK.",
    ".KKKOYYPPPIIIIIIIIIIIIIIIIIIIIIYYPPPGOOKKK.",
    "..KKOOYYYYYYIIIIIIIIIIIIIIIIIYYYYYYGGOOKK..",
    "..KKKOYYYYYYYYIIIIIIIIIIIIIYYYYYYYYGOOKKK..",
    "...KKOOYYYYYYYYYYYIIIIIYYYYYYYYYYYGGOOKK...",
    "...KKKOOYYYYYYYYYYYYYYYYYYYYYYYYYGGOOKKK...",
    "....KKOOOYYYYYYYYYYYYYYYYYYYYYYYGGOOOKK....",
    "....KKKOOOYYYYYYYYYYYYYYYYYYYYYGGOOOKKK....",
    ".....KKKOOOYYYYYYYYYYYYYYYYYYYGGOOOKKK.....",
    "......KKOOOOYYYYYYYYYYYYYYYYYGGOOOOKK......",
    "......KKKOOOOOYYYYYYYYYYYYYGGOOOOOKKK......",
    ".......KKKOOOOOOGGYYYYYGGGGOOOOOOKKK.......",
    "........KKKKOOOOOOOGGGGGOOOOOOOKKKK........",
    ".........KKKKOOOOOOOOOOOOOOOOOKKKK.........",
    "...........KKKKOOOOOOOOOOOOOKKKK...........",
    "............KKKKKKKOOOOOKKKKKKK............",
    "..............KKKKKKKKKKKKKKK..............",
    "..................KKKKKKK.................."
  ] };

  const eye = { x: -8, y: -9, rows: [
    ".......KKK.......",
    "....KKKKKKKKK....",
    "...KKKKWWWKKKK...",
    "..KKWWWWWWWWWKK..",
    "..KWWWWWWWWWWWK..",
    ".KKWWWWKKKWWWWKK.",
    ".KWWWWKKKWWWWWWK.",
    "KKWWWWKKKWWWWWWKK",
    "KKWWWKKKKKKKWWWKK",
    "KKWWWKKKKKKKWWWKK",
    "KKWWWKKKKKKKWWWKK",
    "KKAWWWKKKKKWWWAKK",
    ".KAWWWKKKKKWWWAK.",
    ".KKAWWWKKKWWWAKK.",
    "..KKAAAWWWAAAKK..",
    "..KKKAAAAAAAKKK..",
    "...KKKKAAAKKKK...",
    "....KKKKKKKKK....",
    ".......KKK......."
  ] };

  const mouth = { x: -6, y: -8, rows: [
    ".....MMM.....",
    "...MMKKKMM...",
    "..MKKKKKKKM..",
    "..KKKKKKKKK..",
    ".MKKKKKKKKKM.",
    ".MKKKKKKKKKM.",
    "MKKKKKKKKKKKM",
    "MKKKKKKKKKKKM",
    "MKKKKKKKKKKKM",
    "MMKKKRRRKKKMM",
    "MMKRRRRRRRKMM",
    ".MRRPPPPRRRM.",
    ".MRRPPPPRRRM.",
    "..RRRRRRRRR..",
    "..MRRRRRRRM..",
    "...MMRRRMM...",
    ".....MMM....."
  ] };

  const eyebrow = { x: -13, y: -14, rows: [
    "....DDDDDD.......DDDDDDD...",
    "..DDDDDDDD.......DDDDDDDDD.",
    "DDDDD..................DDDD",
    "DDD......................DD"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const surprise = pulse(t, 3, 11, 16, 31);
    paint(head);
    paint(eyebrow, 0, -1 - Math.round(3 * surprise));
    const wide = .84 + .2 * surprise;
    for (const side of [-1, 1]) stretch(eye, 0, 0, wide, wide, side * 8, -3);
    stretch(mouth, 0, 0, .72 + .36 * surprise, .58 + .39 * surprise, 0, 12);
    return canvas;
  };
})();
return surprisedface_16bit;
},
function(){
const peacehand_16bit = (() => {
  // ピースサイン　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", W: "#ffffff", H: "#773520", J: "#b5521b",
    O: "#e48214", T: "#ffac32", G: "#ffcd3c", Y: "#ffea74",
    I: "#ffe1a0", F: "#fff4d0"
  };

  const palm = { x: -17, y: -7, rows: [
    ".......KKKKKKKKKK..................",
    "......KKKKKKKKKKKKKKKKKKK..........",
    ".....KKKJJJJJJJJKKKKKKKKKK.........",
    "....KKKJJTTTTTTTJJJJJGGGKKK........",
    "...KKKJTTTTTTTTGGGGGGGGGGKKKK......",
    "..KKKJTTTGGGGGGGGGGGGGGGGGKKKK.....",
    ".KKKTTGGGGGGGGGGGGGGGGGGGGGJKKK....",
    ".KKTTTGGGGGGGGGGGGGGGGGGGGGJJKKK...",
    ".KKTTTGGGGGGGGGGGGGGGGGGGGGGJJKKK..",
    ".KKTTTGGGGGGGGGGGGGGGGGGGGGGGJJKK..",
    ".KKTTTGGGGGGGGGGGGGGGGGGGGGGGGJKK..",
    ".KKJTTGGGGGGGGGGGGGGGGGGGGGGGGJKKK.",
    "KKKJTTGGGGGGGGGGGGGGGGGGGGGGGGJJKK.",
    "KKJJTGGGGGGGGGGGGGGGGGGGGGGGGTJJKK.",
    "KKJJTGGGGGGGGGGGGGGGGGGGGGGGGTTJKK.",
    "KKJJTGGGGGGGGGGGGGGGGGGGGGGGGTTJKKK",
    "KKJJTGGGGGGGGGGGGGGGGGGGGGGGGTTJJKK",
    "KKJJTGGGGGGGGGGGGGGGGGGGGGGGTTTJJKK",
    "KKKJTGGGGGGGGGGGGGGGGGOGGGGGTTJJJKK",
    ".KKJJGGGGGGGGGGGGGGGGOGGGGGTTJJJKKK",
    ".KKKJTGGGGGGGGGGGGGGOGGGGGTTTJJJKK.",
    "..KKJTTGGGGGGGGGGGGOGGGGGGTTJJJKKK.",
    "..KKKTTTGGGGGGGGGGOGGGGGGTTJJJKKK..",
    "...KKJTTTTGGGGGGGOGGGGGGTTJJJKKK...",
    "...KKKJTTTTGYYYYYYYYYYYYTTJJJKK....",
    "....KKJJTTTTYYYYYYYYYYYYTJJJKKK....",
    "....KKKJJTTTYYYYYYYYYYYYJJJKKK.....",
    ".....KKKJJTTTTTTTTTTTJJJJJKKK......",
    "......KKKJJTTTTJJJJJJJJJJKKK.......",
    ".......KKKKJJJJJJJJJJJJJKKK........",
    "........KKKKKKKKKKKKKKKKKK.........",
    "..........KKKKKKKKKKKKKKK.........."
  ] };

  const middle = { x: -11, y: -26, rows: [
    "....KKKK.....",
    "...KKKKKK....",
    "..KKKGOKKK...",
    ".KKKGGGOKKK..",
    "KKKGWWWGOKKK.",
    "KKGYWWWGGOKK.",
    "KKGYYYGGGOKKK",
    "KKGYYYGGGOJKK",
    "KKGYYYGGGOJKK",
    "KKGYYYGGGOJKK",
    "KKGYYYGGGOJKK",
    "KKGYYYGGGOJKK",
    "KKGYYYGGGOJKK",
    "KKGYYTTTTOJKK",
    "KKGYYTTTTOJKK",
    "KKGYYYGGGOJKK",
    "KKGYYYGGGOJKK",
    "KKGYYYGGGOJKK",
    "KKGGGGGGGOJKK",
    "KKGGGGGGGOJKK",
    "KKGGGGGGGOJKK",
    "KKGGGGGGGOJKK",
    "KKGGGGGGGOJKK",
    "KKGGGGGGGOJKK",
    "KKGGGGGGGOJKK",
    "KKOGGGGGOOJKK",
    "KKJOGGGOOJJKK",
    "KKKJOGOOJJKKK",
    ".KKKJOOJJKKK.",
    "..KKKJJJKKK..",
    "...KKKJKKK...",
    "....KKKKK....",
    ".....KKK....."
  ] };

  const index = { x: -1, y: -24, rows: [
    ".....KKKKK....",
    "....KKKKKKK...",
    "...KKKGOOKKK..",
    "..KKKWWWOOKKK.",
    ".KKKGWWWGOOKKK",
    "KKKGYYYGGGOOKK",
    "KKJGYYYGGGOOKK",
    "KKJGYYYGGGOOKK",
    "KKJGYYYGGGOOKK",
    "KKJGYYYGGGOOKK",
    "KKJGYYYGGGOOKK",
    "KKJGYYYGGGOOKK",
    "KKJGYYYGGGOOKK",
    "KKJGYYYGGGOOKK",
    "KKJGYYTTTTOOKK",
    "KKJGYYTTTTOOKK",
    "KKJGGGGGGGOOKK",
    "KKJGGGGGGGOOKK",
    "KKJGGGGGGGOOKK",
    "KKJGGGGGGGOOKK",
    "KKJGGGGGGGOOKK",
    "KKJGGGGGGGOOKK",
    "KKJGGGGGGGOOKK",
    "KKJGGGGGGGOOKK",
    "KKJOGGGGGOOOKK",
    "KKJJOGGGOOOJKK",
    "KKKJJOGOOOJKKK",
    ".KKKJJOOOJKKK.",
    "..KKKJJJJKKK..",
    "...KKKJJKKK...",
    "....KKKKKK....",
    ".....KKKK....."
  ] };

  const heel = { x: -16, y: -6, rows: [
    "........GGGGG........YYGGG.....",
    "......TTGGGGGG.OOOO.GYYGGGG....",
    "......TTGGGGGGG....GGYYGTTT....",
    "......GGHHHGGGGGGGGGGYYGGGGG...",
    ".......HTTTHGGGGGGGGGGGGGGGG...",
    "......HTGGTTHGGGGGGGGGGGGGGG...",
    ".....HTFFFGTTHGGGGGGHHHHGGGG...",
    "....HTGFFFGGTTHGHHHHHHHHHHGG...",
    "...HHHGGGGGGTTHHHYYYGGGGGTHH...",
    "..HHTHHGGGGGTHHWWWYYYYGGGGTHHH.",
    ".HYIIIHHGGGTHYYWWWYYYGGGGGGTTHH",
    "HHYIIITHHGTTHYYYYYYYGGGGGGGGTTH",
    "HGYYYGGTHTTTHYYYYYGGGGGGGGGGGTH",
    "HTGGGGTTHTTTHHGGGGTTTGGGGGGGGTH",
    "HTTGGTTTHTTHHHTTTTTTTGGGGGGGGTH",
    "HHTTTTTHHHHGGHTTTTHHJTGGGGGGTTH",
    ".HHTTTHH..GGGGGHHHGJHTGGGGGGTTH",
    "..HHTHH...GGG.....J.HHGGGGGGTTH",
    "...HHH...............HHTTTTTTH.",
    "......................HHTTTTHH.",
    "......................HHTTTHH..",
    ".......................HHTHH..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 32, 1, 1);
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
    const t = frame % 44;
    const gather = pulse(t, 3, 13, 16, 23);
    const spring = pulse(t, 23, 26, 27, 35);
    const spread = .38 - .35 * gather + .07 * spring;
    const tiltHand = -.12 * gather + .05 * spring;
    tilt(palm, 0, 6, tiltHand);
    tilt(middle, -5, 3, -spread + tiltHand);
    tilt(index, 6, 3, spread + tiltHand);
    tilt(heel, 0, 6, tiltHand);
    return canvas;
  };
})();
return peacehand_16bit;
},
function(){
const handshake_16bit = (() => {
  // 握手　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2c192b", D: "#32305b", A: "#accafa", W: "#ffffff",
    H: "#682937", J: "#9f4b2c", O: "#d97c3c", T: "#f4a668",
    I: "#ffcb8e", F: "#fff0bd", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff"
  };

  const sleeveL = { x: -25, y: -20, rows: [
    ".........KK.........",
    "......KKKDDK........",
    "...KKKDDaaDK........",
    ".KKDaaaabbDDK.......",
    "KaaabbbcccaDKK......",
    "KabbccccccWWAAK.....",
    "KaccccccbbWWWAAK....",
    "KacccbbbbbAWWAAK....",
    "KabbbbbbbbAWWWAAK...",
    "KDbbbbbbbbbAWWAAK...",
    "KDbbbbbbbbbAWWWAAK..",
    "KDbbbbbbbbbbAWWAAK..",
    "KDbbbbbbbbbbAWWWAAK.",
    "KDabbbbbbbbbbAWWAAK.",
    "KDabbbbbbbbbbAWWAAAK",
    "KDabbbbbbbbbbaAAAAAK",
    "KDabbbbbbbbbbbAAAAAK",
    "KDabWWbbbbbbbbaAAAAK",
    "KDabWWbbbbbbaaaAAAAK",
    "KDDbbbbbbbaaaaaaDDK.",
    "KDDbbbbaaaaaaaDDDK..",
    "KDDbbaaaaaaaDDDKK...",
    "KDDaaaaaaaDDDDK.....",
    "KDDaaaaDDDDDKK......",
    "KDDaaDDDDDKK........",
    ".KKDDDDDDK..........",
    "...KKDDKK...........",
    ".....KK............."
  ] };

  const sleeveR = { x: 7, y: -20, rows: [
    ".......KKK.........",
    "......KaaaKKKK.....",
    "......KaccaaaaKKK..",
    ".....KaadddcccaaaK.",
    ".....KacddddddccaK.",
    ".....KaAWWAdddddaK.",
    "....KaaAWWAccdddaK.",
    "....KaAWWWAcccccaK.",
    "....KaAWWAAcccccaK.",
    "...KaAWWWAAcccccaK.",
    "...KaAWWAAccccccaK.",
    "...KAAWWAAccccccaK.",
    "...KAWWWAccccccccK.",
    "..KAAWWAAccccccccaK",
    "..KAWWWAcccccccccaK",
    ".KAAWWAAcccccccccaK",
    ".KAAWWAcccccWWcccaK",
    ".KAAAAAcccccWWcccaK",
    ".KAAAAcccccccccccaK",
    "KaAAAAcccccccccccaK",
    "KaaaaaaccccccccccaK",
    ".KKaaaaaacccccccaaK",
    "...KKaaaaaacccccaaK",
    ".....KKaaaaaaccaaaK",
    ".......KKaaaaaaaaK.",
    ".........KKaaaaaK..",
    "...........KKaaK...",
    ".............KK...."
  ] };

  const hands = { x: -19, y: -15, rows: [
    "...........KK.....KKKKKKKKK.............",
    ".........KKHHKKKKKHHHHHHHHHKKKKKK.......",
    ".......KKTTTHHHHHHHHHHJJJJJHHHHHHK......",
    ".....KKHTTIITTTTHHHHJJJOTTTOJJJJHK......",
    "...KKHHTIIWWIITTTTHJJOTTTTTOOOOOHHK.....",
    "..KHHTTIIWWWIIIIHJJOTTTTTOOOOOOOJHK.....",
    ".KHHTIIWWWWIIIIHJJOOTTTOOOOOOOOOJHK.....",
    "KHHTIIWWWWIIIIHJJOTTOOOJJJJOOOOOJJHK....",
    "KHHTIIWWIIIIIIHJOTTTOJJJJJJJJJJJJJHK....",
    "KHHTTIIIIIIIIHJTTTTOJJJJJJJJJJJJJJJHK...",
    ".KHTTIIIIIIIHJTTTTOJJJJHJJJJJJJJJJJHK...",
    ".KHTTIIIIIIIHIITOJJJJHHHHJJJJJJJJJHHHK..",
    "KHHHTTIIIIIHJIIJJJJHHHIIHHJJJJJJJHHJHK..",
    "KHHHTTIIIIIHHJJJJHHHIIIIIHHHJJJHHHJJJHK.",
    "KHHHTTIIIIIHHJJHHHIIIIIIIIHHHJHHHJJJJHK.",
    "KHHHTTIIIIIHHHHHHIIIIIIIFIIIHHHHJJJJJJHK",
    "KHHHTTTIIIIIIHHIIIIIIIIIIFFIIHTTHJJJJJK.",
    ".KHHHTTIIIIIIIIIIIIIIIIIHIIFIIITHJJJJK..",
    ".KHHHTTTIIIIIIIIIIIIIIIIIHIIFIIITHJHHK..",
    "..KHHHTTTIIIIIIIIIIIIIIIIIHIIFFIITHHK...",
    "..KHHHTTTIIIIIIIIIIIIIIIIIIHIIIFTTHK....",
    "...KHHHTTTIIIIIIIIIIJIIIIIIIHIITTHK.....",
    "...KHHHTTTTIIIIIIIIIIJIIIIIITHTTTHK.....",
    "...KHHHHTTTTIIIIIIIIIIJIIITTTTHHHK......",
    "....KHHHHTTTTTIIIHIIIIIJIITTTTHHK.......",
    ".....KKHHHTTTTTTIIHIIIIIJTTTTTHK........",
    ".......KHHHHTTTTTTIHIIIIIJTTTHK.........",
    "........KKHHHTTTTTTTHIITTTJHHHK.........",
    "..........KHHHTTTTTTTHTTTTHHKK..........",
    "...........KKHHTTTTTTTHTTHHK............",
    ".............KHHHTTTTTTHTHK.............",
    "..............KKHHTTHHHHHHK.............",
    "................KHHHHKKKKK..............",
    ".................KKHK...................",
    "...................K...................."
  ] };

  const grasp = { x: -17, y: 1, rows: [
    "....KK..............",
    "...KHHK.............",
    "..KHOOHK............",
    ".KHTTTOHK...........",
    "KHOTTTOOHK..........",
    "KHOOOOOHHHK.........",
    ".KHOOOHOOOHK........",
    "..KHOHOTTOOHKK......",
    "...KHHOTTOOHHHK.....",
    "....KHOOOOHOOOHK....",
    ".....KHOOHOTTOOHK...",
    "......KHHHOTTOOHHK..",
    ".......KKHOOOOHOOHK.",
    ".........KHOOHOOOOHK",
    "..........KHHHOOOOHK",
    "...........KKKHOOHK.",
    "..............KHHK..",
    "...............KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 32;
    const wave = Math.sin(t * Math.PI / 8) * Math.sin(t * Math.PI / 32);
    const y = -Math.round(3.5 * wave);
    const grip = Math.round(1.3 * Math.abs(wave));
    paint(hands, 0, y);
    paint(grasp, grip, y - grip);
    tilt(sleeveL, -24, -7, y * .033, grip, Math.round(y / 2));
    tilt(sleeveR, 24, -7, -y * .033, -grip, Math.round(y / 2));
    return canvas;
  };
})();
return handshake_16bit;
},
function(){
const autoplay_16bit = (() => {
  // 自動再生　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", C: "#def3ff", W: "#ffffff",
    a: "#12286e", b: "#1252ba", c: "#108cf1", d: "#40cdff",
    n: "#9af4ff"
  };

  const cycle = { x: -24, y: -25, rows: [
    "........................KKKK.....................",
    "..................KKKKKKKKKKKKKK.................",
    "...............KKKKKKKKKKaaKKKKKKKKK.............",
    ".............KKKKKKaaaaaaaaabccKKKKKKKKK.........",
    "............KKKKaaabbbbbbbaaabdddcaKKKKKKKKK.....",
    "..........KKKKaabbbbdddddddaabddddddccaKKKKKKKK..",
    ".........KKKKnnnnnddcccccccaaabcdddddddccaaKKKKK.",
    "........KKKannnnnnccccccccccaabccccddddddccaaaKK.",
    ".......KKKnnnnnnnncccccccccccaabccccccdddcaaaKKK.",
    "......KKKnnnnnnncccccccccccccaabbccccccccbaaKKK..",
    ".....KKKnnWWnnncccccbbbbbbbbbcaabcccccccbaaaKK...",
    "....KKKnnWWnncccccbbbaaaaaaabbaabbccccbbaaaKKK...",
    "...KKKanWWnnccccbbbaaKKKKKKKaaaaabcccbbbaaKKK....",
    "...KKannWnncccbbbaaKKKKKKKKKKKKaabbcbbbaaKKK.....",
    "..KKKnnWWncccbbaaKKKKK.....KKKKKaabbbbaaKKK......",
    "..KKannnnnccbbaKKKKK..........KKKabbbaaKKK.......",
    ".KKKannnncccbaKKKK.............KKaabbaaKK........",
    ".KKabnnncccbbaKK...............KKKabaaKKK........",
    ".KKabdcccccbaKKK................KKaaaKKK.........",
    "KKKabdccccbbaKK.................KKKaKKK..........",
    "KKabbdccccbaKKK..................KKKKK...........",
    "KKabdccccbbaKK....................KKK............",
    "KKabdccccbaKKK...................................",
    "KKabdccccbaKK..........................KKKKKK....",
    "KKabdccccbaKK.........................KKKKKKKK...",
    "KKabdccccbaKK........................KKKaaaaKKK..",
    "KKabdccccbaKK.......................KKKabbbbaKKK.",
    "KKabdccccbaKK......................KKKabbccbbaKKK",
    "KKabdccccbaKKK.....................KKabbccccbbaKK",
    "KKabdccccbbaKK.....................KKabccccccbaKK",
    "KKabbdccccbaKKK...................KKKabcccccbbaKK",
    "KKKabdccccbbaKK...................KKabbcccccbaKKK",
    ".KKabdcccccbaKKK..................KKabcccccdbaKK.",
    ".KKabbdccccbbaKK.................KKKabccccdbbaKK.",
    ".KKKabdcccccbaKKKK.............KKKKabbccccdbaKKK.",
    "..KKabddccccbbaKKKKK..........KKKKabbccccdbbaKK..",
    "..KKKabddccccbbaaKKKKK.....KKKKKaabbcccccdbaKKK..",
    "...KKabbdcccccbbbaaKKKKKKKKKKKKabbbcccccdbaKKK...",
    "...KKKabbdccccccbbbaaKKKKKKKaaabbccccccdbbaKK....",
    "....KKKabbdcccccccbbbaaaaaaabbbbccccccddbaKKK....",
    ".....KKKabbdccccccccbbbbbbbbbccccccccddbaKKK.....",
    "......KKKabbdcccccccccccccccccccccccdbbaKKK......",
    ".......KKKabbddcccccccccccccccccccddbbaKKK.......",
    "........KKKaabdddcccccccccccccccddbbbaKKK........",
    ".........KKKKabbbdddcccccccccdddbbbaaKKK.........",
    "..........KKKKaabbbbdddddddddbbbbaaKKKK..........",
    "............KKKKaaabbbbbbbbbbbaaaKKKKK...........",
    ".............KKKKKKaaaaaaaaaaaKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "..................KKKKKKKKKKKKK.................."
  ] };

  const play = { x: -8, y: -11, rows: [
    ".KKK................",
    "KKKKKK..............",
    "KKCKKKKK............",
    "KKCWCKKKK...........",
    "KKCWWWBKKKK.........",
    "KKCWWWWWKKKKK.......",
    "KKCWWWWWWBKKKK......",
    "KKCWWWWWWWWBKKKK....",
    "KKCWWWWWWWWWWKKKKK..",
    "KKCWWWWWWWWWWWWKKKK.",
    "KKCWWWWWWWWWWWWWBKKK",
    "KKCWWWWWWWWWWWWCCBKK",
    "KKCWWWWWWWWWWCCCBKKK",
    "KKCWWWWWWWWCCCBKKKK.",
    "KKCWWWWWWCCCBKKKKK..",
    "KKCWWWWCCCBBKKKK....",
    "KKCWWCCCBBKKKK......",
    "KKCCCCBBKKKKK.......",
    "KKCCBBBKKKK.........",
    "KKBBBKKKK...........",
    "KKBKKKKK............",
    "KKKKKK..............",
    ".KKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 31, 1, 1);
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
    const t = frame % 40;
    const turn = pulse(t, 2, 29, 31, 39);
    const angle = t <= 29 ? turn * Math.PI * 2 : 0;
    const beat = 1 + .14 * pulse(t, 27, 31, 33, 38);
    tilt(cycle, 0, 0, angle);
    stretch(play, 0, 0, beat, beat);
    return canvas;
  };
})();
return autoplay_16bit;
},
function(){
const swipe_16bit = (() => {
  // 横スワイプ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", S: "#738ec5", A: "#accafa",
    C: "#def3ff", W: "#ffffff", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const arrow = { x: -22, y: -24, rows: [
    "..........K.......................K..........",
    ".........KaK.....................KaK.........",
    ".......KKcaK.....................KacKK.......",
    "......KaccaK.....................KaccaK......",
    ".....KacccaKKKKKKKKKKKKKKKKKKKKKKKacWcaK.....",
    "...KKccWccaaaaaaaaaaaaaaaaaaaaaaaaaccWWcKK...",
    "..KacWWcddddnnnnnnnnnnnddddddddddddddccccaK..",
    ".KacWcccdddddddddddddddddddddddddddddcccccaK.",
    "KacccccccccccccccccccccccccccccccccccccccccaK",
    ".KabccccccbbbbbbbbbbbbbbbbbbbbbbbbbccccccbaK.",
    "..KaabccccbbbbbbbbbbbbbbbbbbbbbbbbbccccbaaK..",
    "...KKabbccaaaaaaaaaaaaaaaaaaaaaaaaaccbbaKK...",
    ".....KabbbaKKKKKKKKKKKKKKKKKKKKKKKabbbaK.....",
    "......KaabaK.....................KabaaK......",
    ".......KKaaK.....................KaaKK.......",
    ".........KaK.....................KaK.........",
    "..........K.......................K.........."
  ] };

  const swipeHand = { x: -18, y: -8, rows: [
    "...........KKKKK....................",
    "..........KKKKKKK...................",
    ".........KKKAWAKKK..................",
    "........KKKAWWWAKKK.................",
    "........KKAWWWWWAKK.................",
    "........KKAWWWWWAKK.................",
    "........KKAWWWWWAKKKKK..............",
    "........KKAWWWWWAKKKKKKKK...........",
    "........KKAWWWWWAKCWCKKKKKKKK.......",
    "........KKAWWWWWACWWWCBBKKKKKKKK....",
    "........KKAWWWWBCWWWWWCWWWBBKKKKK...",
    "........KKAWWWWBCWWWWBWWWWWABBBKKK..",
    "....KKKKKKAWWWWBCWWWWBWWWWBAACABKKK.",
    "..KKKKKKKBAWWWWBCWWWWBWWWWBACCCABKKK",
    ".KKKKBBKKBAWWWWBCWWWWBWWWWBCCCCCBBKK",
    "KKKBBAWBBBAWWWWBCWWWWBWWWWBCCCCCABKK",
    "KKBAAWSCWBAWWWWWWWWWWWWWWWWCCCCCABKK",
    "KKBAWWWSCWAWCWWWWWWWWWWWWWWCCCCCABKK",
    "KKBAAWWWSCWACWWWWWWWWWWWWWWCCCCCABKK",
    "KKBBAAWWWSCWCWWWWWWWWWWWWWWWCCCAABKK",
    "KKKBBAAWWWSCWWWWWWWWWWWWWWWWWCWAABKK",
    ".KKKBBAAAWWSWWWWWWWWWWWWWWWWWWWAABKK",
    "..KKKBBAAAWWWWWWWWWWWWWWWWWWWWAAABKK",
    "...KKKBBAAAWWWWWWWWWWWWWWWWWWWAABKKK",
    "....KKKBBBAAWWWWWWWWWWWWWWWWWAABKKK.",
    ".....KKKKBBAAWWWWWWWWWWWWWWWAAABKK..",
    "......KKKKBBAAAWWWWWWWWWWWWWAABKKK..",
    "........KKKBBAAAWWWWWWWWWWWAABKKK...",
    ".........KKKBBBBBBBBBBBBBBBBBBKK....",
    "..........KKKBACCCCCCCCCCCCCABKK....",
    "...........KKBACCCCCCCCCCCCCABKK....",
    "...........KKBAAAAAAAAAAAAAAABKK....",
    "...........KKBBBBBBBBBBBBBBBBBKK....",
    "...........KKKKKKKKKKKKKKKKKKKKK....",
    "............KKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dir = pulse(t, 2, 16, 21, 39);
    stretch(arrow, -16, -16, 1 + .12 * dir, 1, 0, -2);
    paint(swipeHand, -2 + Math.round(13 * dir));
    return canvas;
  };
})();
return swipe_16bit;
},
function(){
const pinch_16bit = (() => {
  // ピンチ操作　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", S: "#738ec5", A: "#accafa",
    C: "#def3ff", W: "#ffffff", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const palm = { x: -12, y: -3, rows: [
    "..........KKKKK......KKKK..........",
    ".........KKKKKKKKKKKKKKKKK.........",
    "........KKKBBBKKKKKKKKCCKKK........",
    ".......KKKBAWWWBBBBKKCCCCKKK.......",
    "......KKKBAWWWWWWWWBCCCCCCKKK......",
    "......KKBBWWWWWWWWWSCCCCCCSKK......",
    ".....KKKBWWWWWWWWWWSCCCCCCSKKK.....",
    "....KKKBWWWWWWWWWWWSCCCCCCWSKKK....",
    "...KKKBWWWWWWWWWWWWSCCCCCWWWSKKK...",
    "...KKBWWWWWWWWWWWWWSCCCCWWWWWSKKK..",
    "..KKKBWWWWWWWWWWWWWSCCCCWWWWWSSKK..",
    "..KKBWWWWWWWWWWWWWWSCCCCWWWWWSSKK..",
    "..KKBWWWWWWWWWWWWWWSCCCCWWWWWBBKKK.",
    ".KKKWWWWWWWWWWWWWWWSCCCCWWWWCCBBKKK",
    ".KKBWWWWWWWWWWWWWWWWSCCCWWWCCCCBBKK",
    ".KKWWWWWWWWWWWWWWWWWWSCCSWWCCCCBBKK",
    "KKKWWWWWWWWWWWWWWWWWWWSSWSWCCCCBBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWASCCCCBBKK",
    "KKBAAAAWWWWWWWWWWWWWWWWWAAABCCBBBKK",
    "KKKBAAAAAWWWWWWWWWWWWWWWAAAABBBBKKK",
    ".KKKKBAAAAAAWWWWWWWWWWWAAAAAKBBKKK.",
    "..KKKKBBAAAAAAWWWWWWWAAAAAABKKKKK..",
    "....KKKKBAAAAAAAWWWAAAAAABBKKKKK...",
    ".....KKKKBBAAAAAAAAAAAAABBKKK......",
    ".......KKKKBBAAAAAAAAAABBKKK.......",
    "........KKKKBBBAAAAAAABBKKK........",
    "..........KKKKBAABBBBBBKKK.........",
    "...........KKKKKKKKKKKKKK..........",
    ".............KKKKKKKKKKK..........."
  ] };

  const index = { x: -6, y: -16, rows: [
    "......KKKKKK...",
    ".....KBBBBBBK..",
    "....KBAAAAABBK.",
    "....KAWWWWWABK.",
    "...KBAWWWWWABBK",
    "..KBAWWWWWWAABK",
    "..KBAWWWWWWAABK",
    "..KBAWWWWWWAABK",
    "..KBAWWWWWWAABK",
    "..KBWWWWWWWAAK.",
    ".KBAWWWWWWWABK.",
    ".KBAWWWWWWWABK.",
    ".KBAWWWWWWWABK.",
    ".KBAWWWWWWWABK.",
    ".KBWWWWWWWWABK.",
    ".KBWWWWWWWAABK.",
    ".KBWWWWWWWAABK.",
    ".KBWWWWWWWAAK..",
    "KBWWWWWWWWABK..",
    "KBWWWWWWWWABK..",
    "KBWWWWWWWWABK..",
    "KBAWWWWWWAABK..",
    ".KKKKWWWWKKK...",
    ".....KKWWK.....",
    ".......KK......"
  ] };

  const thumb = { x: -21, y: 3, rows: [
    "....KKKKKKK.............",
    "...KBBBBBBBKK...........",
    "..KBBAAWWWABBKKK........",
    ".KBAWWWWWWWWABBBKKK.....",
    "KBAAWWWWWWWWWWWBBBBKK...",
    "KBAAWWWWWWWWWWWWWWBBBKK.",
    ".KBAWWWWWWWWWWWWWWWWBBBK",
    ".KBAAWWWWWWWWWWWWWWWWWBK",
    ".KBBAAAWWWWWWWWWWWWWWWBK",
    "..KBBBAAAWWWWWWWWWWWWBBK",
    "...KKBBAAAAWWWWWWWWWWBBK",
    ".....KKBBAAAAWWWWWWWABBK",
    ".......KBBAAAAAAAAAAAABK",
    "........KKBBAAAAAAAAAABK",
    "..........KKBBBBBBBBBBBK",
    "............KKKKKBBBBBBK",
    ".................KKKKKK."
  ] };

  const join = { x: -8, y: 1, rows: [
    "...............S.........",
    ".........WWWW..S.........",
    ".......WWWWWW..S.........",
    ".....WWWWWWWW..S.........",
    "...WWWWWWWWWW..S....S....",
    ".A.WWWWWWWWWW..S....S....",
    "..AAWWWWWWWWW.......S....",
    "..WWAAWWWWWWW.......S....",
    "..WWWWWWWWWWWW......S....",
    ".WWWWWWWWWWWWW..........B",
    ".WWWWWWWWWWWCC..........B",
    "WWWWWWWWWWCCCC..........B",
    ".WWWWWWWCCCCCW..........B",
    "...WWWWCCCCWWW..........B",
    ".AAAAAAWWWW..............",
    "..AAAAAWWW.S.............",
    "...AAAACCSS..............",
    ".....AACSCA.............."
  ] };

  const out = { x: -7, y: -6, rows: [
    "..KKKKKKKKKKK.",
    ".KaaaaaaaaaaaK",
    "..KacddnnndcaK",
    "...KaddddddcaK",
    "....KabdccccaK",
    "...KabdcccccaK",
    "..KabdccccccaK",
    ".KabdccccbccaK",
    "KabdccccbabbaK",
    ".KabcccbaKabaK",
    "..KabcbaK.KaaK",
    "...KabaK...KaK",
    "....KaK.....K.",
    ".....K........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 32, 1, 1);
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
    const t = frame % 44;
    const pinch = pulse(t, 3, 14, 19, 34);
    const pull = Math.round(5 * pinch);
    paint(palm);
    tilt(index, 2, 5, -.41 * pinch);
    tilt(thumb, -2, 12, .46 * pinch);
    paint(join);
    paint(out, 15 - pull, -19 + Math.round(pull * .3));
    tilt(out, 0, 0, Math.PI, -22 + Math.round(pull * .4), 21 - Math.round(pull * .3));
    return canvas;
  };
})();
return pinch_16bit;
},
function(){
const guidesnap_16bit = (() => {
  // ガイドに吸着　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", C: "#def3ff", W: "#ffffff", M: "#871742",
    R: "#fa3447", H: "#773520", J: "#af5126", O: "#e67926",
    T: "#f6a454", G: "#ffbf24", Y: "#fff18b", I: "#ffe1a0",
    a: "#12286e", b: "#1252ba", c: "#108cf1", d: "#40cdff",
    n: "#9af4ff"
  };

  const square = { x: -24, y: -23, rows: [
    "....KKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKK...",
    "..KKKbbbbbbbbbbbbbKKK..",
    ".KKKbdddddddddddddbKKK.",
    "KKKbccddddddddddCcbbKKK",
    "KKaccdWWWWWnnnnndCcbaKK",
    "KKacddWWWWWnnnnnddCbaKK",
    "KKacddWWWWWnnnnnddcbaKK",
    "KKacddddddddddddddcbaKK",
    "KKacdnndddddddddddcbaKK",
    "KKacdnndddddddddddcbaKK",
    "KKacdnndddddddddddcbaKK",
    "KKacddddddddddddddcbaKK",
    "KKacddddddddddddddcbaKK",
    "KKacddddddddddddddcbaKK",
    "KKaccddddddddddddccbaKK",
    "KKacccddddddddddcccbaKK",
    "KKabcccccccccccccccbaKK",
    "KKKacccccccccccccccaKKK",
    ".KKKacccccccccccccaKKK.",
    "..KKKaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKK...."
  ] };

  const bar = { x: -12, y: 0, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK..",
    ".KKKJYYYYYYYYYYYYGGGGGGGGGGGGGGGGJKKK.",
    "KKKJOYWWWWWWWWYYYYYYYYYYYYYYYYYYGJJKKK",
    "KKHOGYWWWWWWWWYYYYYYYYYYYYYYYYYYGGJHKK",
    "KKHOGYYYYYYYYYYYYYYYYYYYYYYYYYYYGGJHKK",
    "KKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJHKK",
    "KKHOGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGJHKK",
    "KKHOGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGJHKK",
    "KKHOGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGJHKK",
    "KKHOGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGJHKK",
    "KKHOGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGJHKK",
    "KKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJHKK",
    "KKHOGGTTTTTTTTTTTTTTTTTTTTTTTTTTTGJHKK",
    "KKHJOGTTTTTTTTTTTTTTTTTTTTTTTTTTTJJHKK",
    "KKKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKKK",
    ".KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const guide = { x: -2, y: -3, rows: [
    "..K..",
    ".KRK.",
    "KMRMK",
    "KMRMK",
    ".KRK.",
    "..K.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const snap = pulse(t, 1, 14, 24, 39);
    paint(bar, 0, 3);
    paint(square, Math.round(12 * snap));
    if (Math.round(12 * snap) === 12) {
      for (let y = -22; y <= 22; y += 8) paint(guide, -10, y);
      if (t >= 14 && t < 21) {
        shine(-10, 2, 3, "Y");
        shine(-10, 2, 1);
      }
    }
    return canvas;
  };
})();
return guidesnap_16bit;
},
function(){
const sidebar_16bit = (() => {
  // サイドバー　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", S: "#738ec5", C: "#def3ff",
    W: "#ffffff", a: "#12286e", b: "#1252ba", c: "#108cf1",
    d: "#40cdff", n: "#9af4ff"
  };

  const window = { x: -25, y: -21, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...",
    "..KKKadnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddddddcaKKK..",
    ".KKKaddWWddCCddCCddddddddddddddddddddddddddddcaKKK.",
    "KKKacddWWddCCddCCddddddddddddddddddddddddddddccaKKK",
    "KKDccddddddddddddddddddddddddddddddddddddddddcccDKK",
    "KKDccddddddddddddddddddddddddddddddddddddddddcccDKK",
    "KKDcaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacDKK",
    "KKDccDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDccDKK",
    "KKDcDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDcDKK",
    "KKDcDDDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDDDcDKK",
    "KKDcDDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDcDKK",
    "KKDcDDSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSDDcDKK",
    "KKDcDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDcDKK",
    "KKDcDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDcDKK",
    "KKDaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaDKK",
    "KKKDaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaDKKK",
    ".KKKDacbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcaDKKK.",
    "..KKKDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const panel = { x: -19, y: -10, rows: [
    "bddddddddddddbaa",
    "bnnddddddddddbaa",
    "bnnddddddddddbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bnnccccccccccbaa",
    "bccccccccccccbaa",
    "bbbbbbbbbbbbbbaa",
    "bbbbbbbbbbbbbbaa"
  ] };

  const line = { x: -15, y: 0, rows: [
    "WWWWWWC",
    "CCCCCCC"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const fold = pulse(t, 1, 15, 22, 39);
    const scale = 1 - .78 * fold;
    paint(window);
    stretch(panel, -19, 0, scale, 1);
    if (scale > .46) {
      for (const y of [-5, 0, 5]) stretch(line, -19, 0, scale, 1, 0, y);
    }
    return canvas;
  };
})();
return sidebar_16bit;
}
]);
