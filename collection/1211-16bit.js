window.pixelBatch("1211-16bit",[
function(){
const camcorder_16bit = (() => {
  // ビデオカメラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    R: "#fc3342", a: "#122545", b: "#125195", c: "#178ada",
    d: "#54c4f7", n: "#9ceeff"
  };

  const camera = { x: -2, y: -2, rows: [
    "..KKKKKKK...............................................",
    ".KKKKKKKKKKKKKKKK.......................................",
    "KKKKDDDKKKKKKKKKKK.KKKKKKKKKKKK.........................",
    "KKKSSSSSKDDDDDDDKKKKKKKKKKKKKKKK........................",
    "KKKBBBBDKSSSSSSSDKKKDBBBBBBBBDKKK.......KKKKKKKKK.......",
    "KKKBBBBDKBBBBBBBDKKDAAAAAAAAAADKK......KKKKKKKKKKKK.....",
    "KKKBBBBDKBBBBBBBDKKDSSSSSSSSSBDKKKKKKKKKKKKKKKKKKKKK....",
    "KKKBBBBDKBBBBBBBDKKDBSSSSSSSBBDKKKKKKKKKKKKKKSSSKKKKK...",
    "KKKBBBBDKBDDDBBBBBBBBBBBBBBBBBBBBBDDKKDDKBKKSSDDDKKKK...",
    "KKKDBBDDKDAABCCCCCCCCCCCCCCCCAAAAADDKKDDKBKSSDKKKDKKKK..",
    "KKKKDDDKDBBBSSSSSSSSSSSSSSSSSSSSSSDDKKDSKKSSDKKKKKDKKK..",
    "KKKKKKKDBBDSSSSSSSSSSSSSSSSSSSSSSSDDKKDSKKSDKKKaKKKDKKK.",
    ".KKKKDDDBBDSSSSSSSSSSSSSSSSSSSSSKKKKKKDSKSSDKaaaaaKDKKK.",
    ".KKKDSSSDBDSSSSSSSSSSSSSSSSSSSSSKMMKKKDSKSDKKaaabaKKDKK.",
    ".KKKBBBBDKDSSKKKKKKKKKKKKKKKKKKKKMMKKKDSKSDKaaaWWbaKDKK.",
    ".KKKBMBBDKDSKKKKKKKKKKKKKKKKKKKKKKKKKKDSKSDKaabWWbbKDKKK",
    ".KKKMMMBDKDKKKKKKKKKKKKKKKKKKKKKKKDDKKDKSDKKaabnnbbKKDKK",
    ".KKKMMMBDKDKKSSSSSSSSSSSSSSSKKKKKKDDKKDKSDKaabbnnbbbKDKK",
    ".KKKMMMBDKDKKSSSSSSSSSSSSSSSKKKKKKDDKKDKSDKaabbcccbbKDKK",
    ".KKKMMMBDKDKKSSSSSSSSSSSSSSSKKKKKKDDKKDKSDKaabbcccbbKDKK",
    ".KKKBMBBDKDKKSSSSSSSSSSSSSSSKKKKKKDDKKDKSDKaabcccccbKDKK",
    ".KKKBBBBDKDKKSSSSSSSSSSSSSSSKKKKKKDDKKDKSDKaabcccccbKDKK",
    ".KKKBBBBDKDKKSSSSSSSSSSSSSSSKKKKKKDDKKDKSDKKaacccccKKDKK",
    ".KKKBBBBDKDKKSSSSSSSSSSSSSSSKKKKKKDDKKDSKSDKaabccddKDKKK",
    ".KKKBBBBDKDKKKKKKKKKKKKKKKKKKKKKKKDDKKDSKSDKaaaccddKDKK.",
    ".KKKBBBBDKDKKBBBBBBBBBBBBBBBKKKKKKDDKKDSKSDKKaaacaKKDKK.",
    ".KKKBBBBDKDKKKKKKKKKKKKKKKKKKKKKKKDDKKDSKSSDKaaaaaKDKKK.",
    ".KKKBBBBDKDDKKKKKKKKKKKKKKKKKKKKKDDDKKDSKKSDKKKaKKKDKKK.",
    ".KKKBBBBDKDDDKKKKKKKKKKKKKKKKKKKDDDDKKDSKKSSDKKKKKDKKK..",
    ".KKKDBBDDKBDBSSSSSSSSSSSSSSSSSSSSBDDKKDDKBKSSDKKKDKKKK..",
    ".KKKKDDDKBBBDBBBBBBBBBBBBBBBBBBBBBDDKKDDKBKKSSDDDKKKK...",
    "..KKKKKKKDBBBDDDDDDDDDDDDDDDDDDDDDDDKKDDKBBKKSSSKKKKK...",
    "...KKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKDDKKKKKKKKKKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.KKKKKKKK........"
  ] };

  const cover = { x: 6, y: 11, rows: [
    "...KKKKKKKKKKKKKKKKKKKK...",
    "..KDDDDDDDDDDDDDDDDDDDDK..",
    ".KDSSSSSSSSSSSSSSSSSSSSDK.",
    "KKBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKBBBSSSSSSSSSSSSSSSBBBDKK",
    "KKBBBSSSSSSSSSSSSSSSBBBDKK",
    "KKBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKBBBBBBAAAAAAAABBBBBBBDKK",
    "KKBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKBBDDDDDDDDDDDDDDDDDBBDKK",
    "KKBBDDDDDDDDDDDDDDDDDBBDKK",
    "KKBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBDDKK",
    ".KKDDDDDDDDDDDDDDDDDDDDKK.",
    "..KKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKK..."
  ] };

  const panel = { x: 5, y: 11, rows: [
    "...KKKKKKKKKKKKKKKKKKKKK...",
    "..KDDDDDDDDDDDDDDDDDDDDDK..",
    ".KDAAAAAAAAAAAAAAAAAAAAADK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKBBBbbbbbbbbbbbbbbbbbBBDKK",
    "KKBBbdnnnnnddddddccccaaBDKK",
    "KKBBbdddddddddddccccaaaBDKK",
    "KKBBbdddddddddcccccbaaaBDKK",
    "KKBBbcddddddcccccbbaaaaBDKK",
    "KKBBbcdddddcccccbbaaaaaBDKK",
    "KKBBbcdddccccccbbaaaaaaBDKK",
    "KKBBbcdcccccccbbaaaaaaaBDKK",
    "KKBBbcccccccbbbbaaaaaaaBDKK",
    "KKBBbccccccbbbbaaaaaaaaBDKK",
    "KKBBbbbbbbbbbbaaaaaaaaBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBDDKK",
    ".KKDDDDDDDDDDDDDDDDDDDDDKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const hinge = { x: 28, y: 13, rows: [
    ".KDK.",
    "KSSSK",
    "KBBDK",
    "KAADK",
    "KAADK",
    "KAADK",
    "KAADK",
    "KAADK",
    "KBBDK",
    "KBBDK",
    "KBBDK",
    "KDDDK",
    "KKDKK",
    ".KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const open = pulse(t, 3, 19, 41, 57);
    const face = Math.cos(open * Math.PI);
    paint(camera);
    const panelSide = face > 0 ? cover : panel;
    const w = Math.max(2, Math.round(26 * Math.abs(face)));
    panelSide.rows.forEach((row, j) => {
      for (let i = 0; i < w; i++) {
        const x = 30 - i;
        const y = panelSide.y + j + Math.round(open * (1 + i * .32));
        const source = row.length - 1 - Math.round(i * (row.length - 1) / (w - 1));
        dot(x, y, w <= 3 ? "K" : row[source]);
      }
    });
    if (open > .8) {
      disk(32, 11, 2, "R");
      dot(31, 10, "W");
      if (t > 19 && t < 37) {
        const x = 10 + t - 20;
        span(x, 18 + Math.round((30 - x) * .32), 2, "W");
      }
    }
    paint(hinge);
    return canvas;
  };
})();
return camcorder_16bit;
},
function(){
const remotecontrol_16bit = (() => {
  // リモコン　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342"
  };

  const remote = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKK....",
    "...KKKDDDDDDDDDDDDDDDKKK...",
    "..KKKDBBBBBBBBBBBBBBSDKKK..",
    ".KKKDSSSSSSDDDDDDDDDDDDKKK.",
    "KKKDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKBDDDKKKKDDDDDDDDDDDDDKKK",
    "KKKBDDKKKKKKDDDSSSSBBDDDKKK",
    "KKKBDKKKKKKKKDDBBBBBBDDDKKK",
    "KKKBDKKKKKKKKDDDDDDDDDDDKKK",
    "KKKBDKKKKKKKKDDBBBBBBDDDKKK",
    "KKKBDDKKKKKKDDDBBBBBBDDDKKK",
    "KKKBDDDKKKKDDDDDDDDDDDDDKKK",
    "KKKBDDDDDDDSSSSSDDDDDDDDKKK",
    "KKKBDDDDDSSBBBBBSSDDDDDDKKK",
    "KKKBDDDSSBBBBWBBBBSSDDDDKKK",
    "KKKBDDSKBBBBWWWBBBBKSDDDKKK",
    "KKKBDKBBKDDDKKKDDDKBBKDDKKK",
    "KKKBDSBBDKKKKKKKKKDBBSDDKKK",
    "KKKBKBBDDKKKKKKKKKDDBBKDKKK",
    "KKKBSBDDKKKKKKKKKKKDDBSDKKK",
    "KKKKBBDDKKKKKKKKKKKDDBBKKKK",
    "KKKKBBAKKKKKKKKKKKKKABBKKKK",
    "KKKKBAAKKKKKKKKKKKKKAABKKKK",
    "KKKKBDAKKKKKKKKKKKKKADBKKKK",
    "KKKKBDDDKKKKKKKKKKKDDDBKKKK",
    "KKKBKBDDKKKKKKKKKKKDDBKDKKK",
    "KKKBKBDDKKKKKKKKKKKDDBKDKKK",
    "KKKBDKDKDDKKKKKKKDDKDKDDKKK",
    "KKKBDKBDDDDDKKKDDDDDBKDDKKK",
    "KKKBDDKBDDDDAAADDDDBKDDDKKK",
    "KKKBDDDKKDDDDADDDDKKDDDDKKK",
    "KKKBDDDDDKKBDDDBKKDDDDDDKKK",
    "KKKBDDDDDDDKKKKKDDDDDDDDKKK",
    "KKKBDDKBKDDDKBKDDDKBKDDDKKK",
    "KKKBDKAAAKDKAAAKDKAAAKDDKKK",
    "KKKBDKKBKKDKKBKKDKKBKKDDKKK",
    "KKKBDDKKKDDDKKKDDDKKKDDDKKK",
    "KKKBDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKBDDKBKDDDKBKDDDKBKDDDKKK",
    "KKKBDKAAAKDKAAAKDKAAAKDDKKK",
    "KKKBDKKBKKDKKBKKDKKBKKDDKKK",
    "KKKBDDKKKDDDKKKDDDKKKDDDKKK",
    "KKKBDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKBDDKBKDDDKBKDDDKBKDDDKKK",
    "KKKDDKAAAKDKAAAKDKAAAKDDKKK",
    "KKKDDKKBKKDKKBKKDKKBKKDDKKK",
    "KKKBDDKKKDDDKKKDDDKKKDBDKKK",
    "KKKBBDDDDDDDDDDDDDDDDBBDKKK",
    "KKKDBBKKKKKKKKKKKKKKKBDDKKK",
    "KKKKDBBBBBBBBBBBBBBBBDDKKKK",
    ".KKKKDBBBBBBBBBBBBBBDDKKKK.",
    "..KKKKDDDDDDDDDDDDDDDKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKK....."
  ] };

  const power = { x: 3, y: 2, rows: [
    "...KK...",
    "..KEEK..",
    ".KEWWEK.",
    "KMRRREMK",
    "KMRRREMK",
    "KMEREEMK",
    ".KMEEMK.",
    "..KMMK..",
    "...KK..."
  ] };

  const middle = { x: 5, y: 14, rows: [
    ".....KKK.....",
    "..KKKSSSKK...",
    ".KAAAAAAASK..",
    ".KACWWCCASSK.",
    "KAACWWCCAASK.",
    "KAACCCCCAASBK",
    "KAAAAAAAAASBK",
    "KBAAAAAAASSBK",
    ".KAAAAAAASBK.",
    ".KBBBSSSBBBK.",
    "..KBBBBBBBK..",
    "...KKBBBKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 9, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(remote);
    const red = pulse(t, 4, 7, 10, 14);
    const ok = pulse(t, 22, 24, 27, 30) + pulse(t, 31, 34, 35, 39);
    stretch(power, 6, 9, 1, 1 - .26 * red);
    stretch(middle, 11, 22, 1 - .15 * ok, 1 - .25 * ok, 0, Math.round(ok));
    if (red > .5 || ok > .5) span(10, 1, 3, "R");
    return canvas;
  };
})();
return remotecontrol_16bit;
},
function(){
const dialphone_16bit = (() => {
  // ダイヤル式電話機　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffffb", M: "#9b1136",
    E: "#cd1737", R: "#fa3745", P: "#ff7371", j: "#671228"
  };

  const base = { x: -2, y: 5, rows: [
    ".......KKKKK...........................................",
    ".....KKKKKKKKK.........................................",
    "....KKKKDDDKKKK........................................",
    "...KKKDDDDDDDKKK..KKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "..KKKDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "..KKDDDDKKKDDDDKKKKMMMMMMMMMMMMMMMMMMMMMMMMMKKKK.......",
    ".KKKDDDKKKKKDDDKKEMMMMMMMMMMMMMMMMMMMMMMMMMMMEKK.......",
    ".KKDDDDKK.KKDDDDKEMMMMMMMMMMMMMMMMMMMMMMMMMMMEKKK......",
    ".KKDDDKKK.KKKDDDEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEKK......",
    ".KKDDDKK...KKDDDEMMMMMMMMMMMMWWWWWMMMMMMMMMMMMMKK......",
    ".KKDDDKKK.KKKDDDMMMMMMMMMCWWWWWWWWWWWCMMMMMMMMMKKK.....",
    ".KKDDDDKK.KKDDDMMMMMMMMCWWWWWWWWWWWWWWWCMMMMMMMMKK.....",
    ".KKKDDDKKKKKDDDMMMMMMCCWWWWWWWWWWWWWWWWWCCMMMMMMKKK....",
    ".KKKDDDDKKKDDDMMMMMMCCWWWWWWWWWWWWWWWWWWWCCMMMMMMKK....",
    "KKKDBBBDDDDDDDERMMMKCWWWWWWWWBBBBBWWWWWWWWCKMMMREKK....",
    "KKDDDDDDDDDDDKRPPPMCCWWWWWWBBBKKKBBBWWWWWWCCMRRREKK....",
    "KKDDDKKKDDDKKKRPPPKCWWWWWWBKKKRRRKKKBWWWWWWCKRRREKKK...",
    "KKDDDDDDDDDKKERPPMCCWWWWWBKRPPPRRRRRKBWWWWWCCMRRREKK...",
    "KKKDBBBDDDKKKRPPPKCCWWWWBKKPPPPPRRRRKKBWWWWCCKRRREKK...",
    "KKDDDDDDDDDKKRPPMKCCCWWWBKRRPPPRRRRRRKBWWWCCCKMRREKKK..",
    "KKDDDKKKDDDKRRPPMKACCWWWBKKRRRRRRRRRKKBWWWCCAKMRRREKK..",
    "KKDDDDDDDDDKRPPPMKKCCCWWWBKRRRRRRRRRKBWWWCCCKKMRRREKK..",
    "KKKDBBBDDDKKRPWWMKKACCCWWWBKKKRRRKKKBWWWCCCAKKMRRREKKK.",
    "KKDDDDDDDDDRRPWWMMKACCCCWWWBBBKKKBBBWWWCCCCAKMMRRRREKK.",
    "KKDDDKKKDDDRPWWWPMKKACCCCCWWWBBBBBWWWCCCCCAKKMRRRRREKK.",
    "KKDDDDDDDDRRPWWPPMMKKAACCCCCCWWWWWCCCCCCAAKKMMRRRRREKKK",
    "KKKDBBBDDDRRWWWPPPMKKKAAACCCCCCCCCCCCCAAAKKKMRRRRRRREKK",
    ".KKDDDDDDDERWWPPPRMMKKKAAAAAACCCCCAAAAAAKKKMMRRRRRRREKK",
    ".KKDDDKKKDEEWWPPPRRMMMKKKAAAAAAAAAAAAAKKKMMMRRRRRRREEKK",
    ".KKDDDDDDDEERRRRRRRRMMMKKKKKKAAAAAKKKKKKMMMRRRRRRREEEKK",
    ".KKKDDDDDDEEERRRRRPPPMMMMKKKKKKKKKKKKKMMMMPPPRRRREEEEKK",
    "..KKKKDDDDEEEEEEEEEEEEEMMMMMMKKKKKMMMMMMEEEEEEEEEEEEEKK",
    "...KKKKDDDMEEEEEEEEEEEEEEMMMMMMMMMMMMMEEEEEEEEEEEEEEEKK",
    ".....KKKKKMMEEEEEEEEEEEEEEEEEMMMMMEEEEEEEEEEEEEEEEEEMKK",
    "......KKKKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK",
    ".........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const receiver = { x: 4, y: -2, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".......KKKKKKKKERPPPPPPPPPPPPPPPPPPEKKKKKKK........",
    ".....KKKKKKKRPPWWWWWWWWWPPPPPPPPPPPPPPEKKKKKK......",
    "....KKKKMERPPPPWWWWWWWWWPPPPPPPPPPPPPPPPREKKKK.....",
    "...KKKMEERPPWWPPPPRRRRRRRRRRRRRRRRRRRRRRRRREKKK....",
    "..KKKMEERPPWWWRRRRRRRRRRRRRRRRRRRRRRRPPPPRRREKKK...",
    "..KKMERPPWWWWRRRRRRRRRRRRRRRRRRRRRRRRPPPPPPPREKKK..",
    ".KKKERPPWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPRREKKK.",
    "KKKERPPPWWPRRRRREEEEEEEEEEEEEEEEEERRRRRRRRRRRRREKKK",
    "KKERRRRPPPRRRRRREEEEEEEEEEEEEEEEEERRRRRRRRRRRRRREKK",
    "KKMRRRRRRRRRRRREEMMMMMMMMMMMMMMMMMERRRRRRRRRRRRREKK",
    "KKMRRRRRRRRRRREEEMMKKKKKKKKKKKKKKMEEEEEEERMMMMMRMKK",
    "KKKRMMMMMEEEEEEEMMKKKKKKKKKKKKKKKMMEMMMMMMEEEEEEMKK",
    ".KKMEEEEEMMMMMMEMMKK...........KKKMEEEEEEEEEEEEMKKK",
    ".KKMMEEEEEEEEEEMMKKK............KKMMEEEEEEMMMMMMKK.",
    ".KKMMMMMMMMMMMMMMKK.............KKKMMMMMMMMMMMMMKK.",
    ".KKKKMMMMMMMMMMMKKK..............KKMMMMMMMMMMMKKKK.",
    "..KKKKKKKMMMMKKKKK...............KKKKKMMMMKKKKKKK..",
    "....KKKKKKKKKKKKK.................KKKKKKKKKKKKK....",
    "........KKKKKK.......................KKKKKK........"
  ] };

  const stop = { x: 38, y: 26, rows: [
    ".KBBBBK.",
    "KWWWWWWK",
    ".KKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(base);
    const turn = t < 17 ? pulse(t, 3, 16, 20, 24) :
      Math.min(1, Math.max(0, Math.ceil((44 - t) / 3) / 8));
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * (i / 6 + .33 + turn * .86);
      const x = 29 + Math.round(10 * Math.cos(a));
      const y = 24 + Math.round(7 * Math.sin(a));
      disk(x, y, 1, "M");
      span(x - 1, y, 3, "j");
      dot(x, y + 1, "S");
    }
    paint(stop);
    paint(receiver);
    return canvas;
  };
})();
return dialphone_16bit;
},
function(){
const handmic_16bit = (() => {
  // ハンドマイク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", L: "#adec55"
  };

  const grip = { x: -2, y: 13, rows: [
    ".....................KKK................",
    "....................KKKKK...............",
    "...................KKKDKKK..............",
    "...................KKDDBKKK.............",
    "..................KKKDSBBKKK............",
    ".................KKKDSSSBBKKK...........",
    ".................KKDDSSSSBBKKK..........",
    "................KKKDSSSSSSBDKKKK........",
    "...............KKKDSSSSSSDBBDKKKK.......",
    "..............KKKDAASSSSDDDBBDDKKK......",
    "..............KKDKAAASSSDDDDBBDDKKK.....",
    ".............KKKDKKAAASDDDDDDBBDDKKK....",
    "............KKKDSSKKAAADDDDDDDBBDDKKK...",
    "............KKDDSSAKKAAADDDDDDDBDDDKKK..",
    "...........KKKDSSASSKKAAADDDDDDDBDDDKKK.",
    "..........KKKDSSASKSDKKAAADDDDDDDBDDDKKK",
    "..........KKDBSSAKKKDDKKAASDDDDDBDDDDDKK",
    ".........KKKDSSASKBBKDDKKSSSDDDDDDDDDKKK",
    "........KKKDSSASKBBBKKDDKKSSSBDDDDDKKKK.",
    "........KKDBSASKBBBKKKKDDKKSSSDDDDKKKK..",
    ".......KKKBSSAKKBBKKKKKKDDKKSSSDDKKK....",
    "......KKKDSSASKBBBKKKKKDDDDKKSSSKKK.....",
    "......KKDBSASKBBBKKKKKDDBDDDKKSSKK......",
    ".....KKKBSSSKKBBKKKKDDDDDDDDDKKKKK......",
    "....KKKBSSSSSKKKKKKDDDDDDDDKKKKKK.......",
    "...KKKDSSSSSDDKKKKDDDDDDDDKKKKKK........",
    "...KKDBSSSSSDDDKDDDDDDDDKKKK............",
    "..KKKBSSSSSDDDDDDDDDDDDKKKK.............",
    ".KKKBSSSSSDDDDDDDDDDDDKKK...............",
    ".KKKKSSSSDDDDDDDDDDDKKKK................",
    "KKKKKKSSSBDDDDDDDDDKKKK.................",
    "KKDDKKKSBBBBDDDDDKKKK...................",
    "KKDABKKKBBBDDDDDKKKK....................",
    "KKDDABKKKBDDDDDKKK......................",
    "KKDDDABKKKDDDKKKK.......................",
    "KKKDDDADKKKDKKKK........................",
    ".KKKDDDDDKKKKK..........................",
    "..KKKDDDDKKKKK..........................",
    "...KKKKKKKKKKK..........................",
    "....KKKKKKKKK..........................."
  ] };

  const slider = { x: 10, y: 32, rows: [
    "...K....",
    "..KLK...",
    ".KSSLK..",
    ".KSSSLK.",
    "KSSSSSSK",
    ".KSSSSK.",
    "..KSKK..",
    "...K...."
  ] };

  const mesh = { x: 17, y: -2, rows: [
    "............KKKKKKKKK..............",
    ".........KKKKKKKKKKKKKKK...........",
    ".......KKKKKKCCSCCABKKKKKK.........",
    "......KKKKSCSCSCSCSCSABKKKKK.......",
    ".....KKKCSCWWACCCSCCCSCASKKKK......",
    "....KKKCAWAWAWAWACSCSCSCSABKKK.....",
    "...KKKCAWWWAWWWAWWCSCCCSCAABKKK....",
    "..KKKCAWAWAWAWAWAWACSCSCSCSABKKK...",
    "..KKASWWWAWWWAWWWAWCCSCCCSAAADKK...",
    ".KKKSWAWAWAWAWAWAWAWSCSCSCSASSKKK..",
    ".KKSCWWAWWWAWWWAWWWACCCSCCCSAABKKK.",
    ".KKCSWAWAWAWAWAWAWAWSCSCSCSCSABBKK.",
    "KKKCCSWWWAWWWAWWWAWCCSCCCSCCASSBKK.",
    "KKSCSCAWAWAWAWAWAWACSCSCSCSCSASBKK.",
    "KKASCCCAWWWAWWWAWWCSCCCSCCCSAAABKKK",
    "KKSCSCSCAWAWAWAWACSCSCSCSCSCSASSDKK",
    "KKAACSCCCSCWWACCCSCCCSCCCSCAASASBKK",
    "KKSASCSCSCSCSCSCSCSCSCSCSCSASASSDKK",
    "KKBSACCSCCCSCCCSCCCSCCCSCCASAASBBKK",
    "KKDASCSCSCSCSCSCSCSCSCSCSCSASABBDKK",
    "KKKAASCCCSCCCSCCCSCCCSCCCSAAASSBKKK",
    ".KKBSASCSCSCSCSCSCSCSCSCSASASSBBKK.",
    ".KKDAAASCCCSCCCSCCCSCCCSAAASASBDKK.",
    ".KKBDASASASCSCSCSCSCSASASASABSDBKK.",
    ".KKKBDAAASAAASCCCSAAASAAASASSDBKKK.",
    "..KKKBBASASASASASASASASASABSBBKKK..",
    "...KKBBBSAASAAASAAASAAASSSSBBBKK...",
    "...KKKDBBSBASASASASASABSBSBBDKKK...",
    "....KKKBBDSSSBAAASASSBSSSDBBKKK....",
    ".....KKKDBDBBSBSBSBSBSBBDBDKKK.....",
    "......KKKKBDBBBBSSSBBBBDBKKKK......",
    ".......KKKKKDBDBDBDBDBDKKKKK.......",
    ".........KKKKKKBBDBBKKKKKK.........",
    "...........KKKKKKKKKKKKK...........",
    "..............KKKKKKK.............."
  ] };

  const belt = { x: 20, y: 3, rows: [
    ".....K....................",
    "...KBK....................",
    ".KBBBKK...................",
    "KBAABBK...................",
    "KBAABBK...................",
    "KBAAABK...................",
    ".KBAABKK..................",
    ".KBAAABK..................",
    ".KBBAABKK.................",
    ".KKBAABBKK................",
    "..KKBBBBBKK...............",
    "...KKBSBBBKK..............",
    "....KBBSBBBKK.............",
    "....KKBBSBBKK.............",
    ".....KKBBSBBKK............",
    "......KKBBSBBKK...........",
    ".......KKBBSBBKK..........",
    "........KKKBSBBBKK........",
    ".........KKKBBBBBBKKK.....",
    "..........KKKBBBBBBBBKKK..",
    "............KKKBBBBBBBBKKK",
    ".............KKKKBBBBBBBB.",
    "..............KKKKKBBBBBK.",
    "................KKKKKBBK..",
    "..................KKKKKK..",
    ".....................KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function reflect(part, lineX, dy = 0) {
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i;
        const d = x + Math.round(y / 2) - lineX;
        const c = row[i];
        if (c === "." || c === "K" || c === "D") continue;
        if (d >= 0 && d <= 2) dot(x, y + dy, d === 2 ? "C" : "W");
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const up = Math.round(4 * pulse(t, 4, 9, 32, 37));
    paint(grip);
    paint(slider, up, -up);
    paint(mesh);
    if (t > 10 && t < 31) reflect(mesh, 2 * (t - 10) + 20);
    paint(belt);
    return canvas;
  };
})();
return handmic_16bit;
},
function(){
const drycell_16bit = (() => {
  // 乾電池　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#171a36", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#78311a",
    J: "#b44b15", O: "#db7510", T: "#ef9516", G: "#ffbd19",
    Y: "#ffeb67", I: "#fff0a1", F: "#fff8cd", a: "#1e2a54",
    b: "#254180", c: "#2653a3", d: "#4778c9", n: "#9ccaff"
  };

  const cell = { x: 0, y: 0, rows: [
    ".............................KKKKKKKKK.............",
    "............................KKKKKKKKKKKKKKK........",
    "...........................KKKFFFFFFFKKKKKKKK......",
    "..........................KKKFFTTTTTTFFWWWKKKK.....",
    ".........................KKKYFTTTTTTTTWWWWWWKKK....",
    "........................KKKYYFTTTYYYYCWWWWWCCKKK...",
    ".......................KKKYYFFTTYYJJCCCWWWCCCCKKK..",
    "......................KKKYYYYFTTYJJCCCCWWCCCCCAKK..",
    ".....................KKKYYYYGFTTYJJCCCCCCCCCCAAKKK.",
    "....................KKKYYYYGGFTTYJJJCCCSSCCCAAAAKK.",
    "...................KKKYYYYGGGFFTYJJJJCSSSSCAAAAAKK.",
    "..................KKKSYYYGGGGGFTTYJJJJSSSSBAAAAAKK.",
    ".................KKKSYYYGGGGGGFFTYJJJJJSSBBBBAAHKK.",
    "................KKKSSYYGGGGGGGGFTTYJJJJJBBBBBBTHKKK",
    "...............KKKSSSbGGGGGGGGGGFTTYJJJJJBBBBYTTHKK",
    "..............KKKSSSbbGGGGGGGGGTTFTTYJJJJJBBJYTTHKK",
    ".............KKKSSSbbbGGGGGGGGTTTFHTTYJJJJJJJYTTHKK",
    "............KKKSSSbbbbGGGGGGGTTTTTHHTTYYJJJJYYTTHKK",
    "...........KKKSSSbbbbbbGGGGGTTTTTTTTHTTTYYYYYTTTHKK",
    "..........KKKSSSbbbbbbbGGGGTTTTTTTTTTHHTTTTTTTTTHKK",
    ".........KKKSSSbbbbbbbbcGGTTTTTTTTTTOOHHHTTTTTTHHKK",
    "........KKKSSSbbbbbbbbcccTTTTTTTTTTOOOOOHHHHHHHHKKK",
    ".......KKKSSSbbbbbbbbccccTTTTTTTTTOOOOOOOJJJHJJKKK.",
    "......KKKSSSbbbbbbbbccccccTTTTTTTOOOOOOOJJJJJJKKK..",
    ".....KKKSSSbbbbbbbbccccccccTTTTTOOOOOOOJJJJJJKKK...",
    "....KKKSSSbbbbbbbbcccccccccbTTTOOOOOOOJJJJJJKKK....",
    "...KKKSSSbbbbbbbbcccccccccbbbbOOOOOOOJJJJJJKKK.....",
    "..KKKSSSbbbbbbbbcccccccccbbbbbbOOOOOJJJJJJKKK......",
    ".KKKSSSbbbbbbbbcccccccccbbbbbbbaaOOJJJJJJKKK.......",
    "KKKWSSbbbbbbbbcccccccccbbbbbbbaaaaaaDJJDKKK........",
    "KKWWSbbbbbbbbcccccccccbbbbbbbaaaaaaDDDDKKK.........",
    "KKWWbbbbbbbbcccccccccbbbbbbbaaaaaaDDDDKKK..........",
    "KKWWbbbbbbbcccccccccbbbbbbbaaaaaaDDDDKKK...........",
    "KKWWbbbbbbcccccccccbbbbbbbaaaaaaDDDDKKK............",
    "KKWWbbbbbcccccccccbbbbbbbaaaaaaDDDDKKK.............",
    "KKWWWbbbcccccccccbbbbbbbaaaaaaDDDDKKK..............",
    "KKWWWbbcccccccccbbbbbbbaaaaaaDDDDKKK...............",
    "KKKWWWcccccccccbbbbbbbaaaaaaDDDDKKK................",
    ".KKWWWWcccccccbbbbbbbaaaaaaDDDDKKK.................",
    ".KKKWWWccccccbbbbbbbaaaaaaDDDDKKK..................",
    "..KKWWAAccccbbbbbbbaaaaaaDDDDKKK...................",
    "..KKKAAAAccbbbbbbbaaaaaaDDDDKKK....................",
    "...KKKAAAAbbbbbbbaaaaaaDDDDKKK.....................",
    "....KKKAAAAbbbbbaaaaaaDDDDKKK......................",
    ".....KKKAAAAAbbaaaaaaDDDDKKK.......................",
    "......KKKAAAASaaaaaaDDDDKKK........................",
    ".......KKKAASSSSaaaDDDDKKK.........................",
    "........KKKKSSSSSSSSSSKKK..........................",
    ".........KKKKKSSSSSSSKKK...........................",
    "...........KKKKKKKKKKKK............................",
    ".............KKKKKKKKK............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const roll = Math.round(2 * Math.sin(t * Math.PI / 24));
    cell.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = cell.x + i, y = cell.y + j;
        const belt = x + y - 40 - roll * 2;
        let c = row[i];
        if (c === "b" || c === "c" || c === "a" || c === "S" && x < 20) {
          if (belt >= 0 && belt < 5) c = belt === 0 ? "n" : "d";
        } else if (c === "G" || c === "I" || c === "T") {
          if (belt >= 0 && belt < 4) c = "F";
        }
        dot(x + roll, y + roll, c);
      }
    });
    span(41 + roll, 7 + 2 * roll, 3, "W");
    return canvas;
  };
})();
return drycell_16bit;
},
function(){
const inkbottle_16bit = (() => {
  // インク瓶　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", a: "#120f3e",
    b: "#2b3b9f", c: "#406ee2", g: "#151858"
  };

  const bottle = { x: -2, y: -2, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.........",
    "........KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK........",
    ".......KKKDBBBCCCCCCCSSSSSBBBBBBBBBBBBBDDKKK.......",
    ".......KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.......",
    ".......KKKBBDDBBBDDBBBDDBBBDDBBBDDBBBDDBDKKK.......",
    ".......KKKBBDDBBBDDBBBDDBBBDDBBBDDBBBDDBBKKK.......",
    ".......KKKBBDDBBBDDBBBDDBBBDDBBBDDBBBDDBBKKK.......",
    ".......KKKBBDDBBBDDBBBDDBBBDDBBBDDBBBDDBBKKK.......",
    ".......KKKBBDDBBBDDBBBDDBBBDDBBBDDBBBDDBBKKK.......",
    ".......KKKBBDDBBBDDBBBDDBBBDDBBBDDBBBDDBBKKK.......",
    ".......KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.......",
    "........KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..........KKKSAWWWWAAAAAAAAAAAAAAAAASSKKK..........",
    ".........KKKKACWWWWCCCCCCCCCCCCCCCCAAAKKKK.........",
    "........KKKBCCCWWWWCCCCCCCCCCCCCCCCCAAABKKK........",
    "......KKKKACCWWCAAAAAAAAAAAAAAAAAAACCAAAAKKKK......",
    ".....KKKKACCWWWAAAAAAAAAAAAAAAAAAAAACCAAAAKKKK.....",
    "....KKKBCCWWWWAAAAAAAAAAAAAAAAAAAAAAACCCAAABKKK....",
    "..KKKKBCCWWWWAAAAAAAAAAAAAAAAAAAAAAAAAACCAAABKKKK..",
    ".KKKKACCWWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCAAAAKKKK.",
    "KKKBCCWWWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCAAAABKKK",
    "KKBCCWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABKK",
    "KKBCCWWCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCAAAABKK",
    "KKBCCCCCBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBCAAAABKK",
    "KKBCWWCBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBAAAABKK",
    "KKBCWWBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCCCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCCCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAABKK",
    "KKBCCCBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBAAABKK",
    "KKBCCCCBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBAAAABKK",
    "KKBACCCCBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBAAAAABKK",
    "KKBBACCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAABBKK",
    "KKKBBAACCCWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCAAAABBKKK",
    ".KKKBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const facet = { x: 8, y: 19, rows: [
    "....WW...........................",
    "..WWWW...........................",
    "WWWWWW...........................",
    "WWWWWW...........................",
    "WWWWWW...........................",
    "WWWWWW...........................",
    "WWWWW............................",
    "WWWW.............................",
    "WWC............................SS",
    "WWC............................SS",
    "WWC............................SS",
    "WWC............................SS",
    "CCC............................SS",
    "...............................SS",
    "...............................SS",
    "...............................SS",
    "...............................SS",
    "...............................SS",
    "...............................SS",
    "..............................CC.",
    "............................CCCC.",
    "...........................CCCC..",
    "...........................CC...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const t = frame % 56;
    paint(bottle);
    const angle = t * Math.PI / 28;
    for (let x = 5; x <= 41; x++) {
      const h = 25 + Math.round(1.5 * Math.sin(angle + x / 8) + .6 * Math.cos(angle * 2 - x / 7));
      const edge = Math.min(x - 5, 41 - x);
      for (let y = 23; y <= 42; y++) {
        if (edge < Math.max(26 - y, y - 39)) continue;
        const depth = y - h;
        const c = depth < 0 ? "A" : depth < 2 ? "c" : depth < 4 ? "b" : y > 37 ? "a" : "g";
        dot(x, y, c);
      }
    }
    paint(facet);
    if (t > 25 && t < 35) shine(11, 23, Math.round(3 * pulse(t, 25, 30, 30, 35)));
    return canvas;
  };
})();
return inkbottle_16bit;
},
function(){
const paperclip_16bit = (() => {
  // クリップ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", A: "#abc2df", C: "#daefff",
    W: "#fffef9"
  };

  const wire0 = { x: -29, y: -20, rows: [
    "......................KKKKK............KKKKKKKK..........",
    ".....................KKKKKKK........KKKKKKKKKKKKKK.......",
    "....................KKKAABKKK......KKKKKAAAAABKKKKK......",
    "...................KKKAWAABKK....KKKKAAWWWWWWWAABKKK.....",
    "..................KKKAWWABBKK...KKKKWWWAAAAAAWWWABKKK....",
    ".................KKKAWWABBKKK..KKKAWWAABBBBBBBAWWAAKKK...",
    "................KKKAWWABBKKK..KKKAWWAABBBKKKKBBAAWABKKK..",
    "...............KKKAWWABBKKK..KKKAWWABBBKKKKKKKKBBWWABKKK.",
    "..............KKKAWWABBKKK..KKKAWWABBKKKKK..KKKKBAWWABKK.",
    ".............KKKAWWABBKKK..KKKAWWABBKKKK......KKKBAWABKKK",
    "............KKKAWWABBKKK..KKKAWWABBKKK.........KKKAWABBKK",
    "...........KKKAWWABBKKK..KKKAWWABBKKK...........KKBWWABKK",
    "..........KKKAWWABBKKK..KKKAWWABBKKK............KKKAWABKK",
    ".........KKKAWWABBKKK..KKKAWWABBKKK..............KKAWABKK",
    "........KKKAWWABBKKK..KKKAWWABBKKK...KKKK........KKAWABKK",
    ".......KKKACWABBKKK..KKKACWABBKKK...KKKKKK......KKKWWABKK",
    "......KKKACCABBKKK..KKKACCABBKKK...KKKBBKKK.....KKBCAABKK",
    ".....KKKACCABBKKK..KKKACCABBKKK...KKKCAABKK....KKKACABBKK",
    "....KKKACCABBKKK..KKKACCABBKKK...KKKCCAABKK....KKBCAABKKK",
    "....KKACCABBKKK..KKKACCABBKKK...KKKCCAABBKK...KKKCCABBKK.",
    "...KKKCCABBKKK..KKKACCABBKKK...KKKCCAABBKKK..KKKCCAABKKK.",
    "..KKKACABBKKK..KKKACCABBKKK...KKKCCAABBKKK..KKKCCAABBKK..",
    "..KKACAABKKK..KKKACCABBKKK...KKKCCAABBKKK..KKKCCAABBKKK..",
    "..KKACABBKK...KKACCABBKKK...KKKCCAABBKKK..KKKCCAABBKKK...",
    ".KKKCAABKKK..KKKCCABBKKK...KKKCCAABBKKK..KKKCCAABBKKK....",
    ".KKACABBKK...KKACABBKKK...KKKCCAABBKKK..KKKCCAABBKKK.....",
    ".KKACABKKK...KKACABKKK...KKKCCAABBKKK..KKKCCAABBKKK......",
    ".KKAWABKK....KKAWABKK...KKKCCAABBKKK..KKKWCAABBKKK.......",
    "KKKWAABKK....KKAWABKK..KKKWWAABBKKK..KKKWWAABBKKK........",
    "KKBWAABKK....KKAWABKKKKKKWWAABBKKK..KKKWWAABBKKK.........",
    "KKBWAABKK....KKAWWABKKKKWWAABBKKK..KKKWWAABBKKK..........",
    "KKBWWABKK....KKBAWWAAAAWWAABBKKK..KKKWWAABBKKK...........",
    "KKKAWABKK....KKKBAWWWWWWAABBKKK..KKKWWAABBKKK............",
    ".KKAWABKK.....KKKBAAAAAABBBKKK..KKKWWAABBKKK.............",
    ".KKAWABKKK.....KKKBBBBBBBKKKK..KKKWWAABBKKK..............",
    ".KKBWWABKK......KKKKKKKKKKKK..KKKWWAABBKKK...............",
    ".KKKAWABKKK......KKKKKKKKK...KKKWWAABBKKK................",
    "..KKBWWABKKK................KKKWWAABBKKK.................",
    "..KKKAWWABKKK..............KKKWWAABBKKK..................",
    "...KKBAWAAKKKK...........KKKKWWAABBKKK...................",
    "...KKKBAWAABKKKK.......KKKKKWWAABBKKK....................",
    "....KKKBAWWABKKKKKKKKKKKKKAWWAABBKKK.....................",
    ".....KKBBAWWAABKKKKKKKKKAAWWAABBKKK......................",
    ".....KKKKBAAWWWAAABBBAAWWWAABBBKKK.......................",
    "......KKKKBBAAWWWWWWWWWWAABBBKKKK........................",
    "........KKKKBBBAAAAAAAAABBBBKKKK.........................",
    ".........KKKKKBBBBBBBBBBBKKKKK...........................",
    "...........KKKKKKKKKKKKKKKKKK............................",
    ".............KKKKKKKKKKKKK..............................."
  ] };

  const wire1 = { x: -29, y: -20, rows: [
    "......................KKKKK............KKKKKKKK..........",
    ".....................KKKKKKK........KKKKKKKKKKKKKK.......",
    "....................KKKAABKKK......KKKKKAAAAABKKKKK......",
    "...................KKKAWAABKK....KKKKAAWWWWWWWAABKKK.....",
    "..................KKKAWWABBKK...KKKKWWWAAAAAAWWWABKKK....",
    ".................KKKAWWABBKKK..KKKAWWAABBBBBBBAWWAAKKK...",
    "................KKKAWWABBKKK..KKKAWWAABBBKKKKBBAAWABKKK..",
    "...............KKKAWWABBKKK..KKKAWWABBBKKKKKKKKBBWWABKKK.",
    "..............KKKAWWABBKKK..KKKAWWABBKKKKK..KKKKBAWWABKK.",
    ".............KKKAWWABBKKK..KKKAWWABBKKKK......KKKBAWABKKK",
    "............KKKAWWABBKKK..KKKAWWABBKKK.........KKKAWABBKK",
    "...........KKKAWWABBKKK..KKKAWWABBKKK...........KKBWWABKK",
    "..........KKKAWWABBKKK..KKKAWWABBKKK............KKKAWABKK",
    ".........KKKAWWABBKKK..KKKAWWABBKKK..KKKKKK......KKAWABKK",
    "........KKKAWWABBKKK..KKKAWWABBKKK..KKKKKKKK.....KKAWABKK",
    ".......KKKACWABBKKK..KKKACWABBKKK..KKKAAABKK....KKKWWABKK",
    "......KKKACCABBKKK..KKKACCABBKKK..KKKACCABKK....KKBCAABKK",
    ".....KKKACCABBKKK..KKKACCABBKKK..KKKACCABBKK...KKKACABBKK",
    "....KKKACCABBKKK..KKKACCABBKKK..KKKACCABBKKK...KKBCAABKKK",
    "....KKACCABBKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCABBKK.",
    "...KKKCCABBKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCAABKKK.",
    "..KKKACABBKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCAABBKK..",
    "..KKACAABKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCAABBKKK..",
    "..KKACABBKK...KKACCABBKKK..KKKACCABBKKK...KKKCCAABBKKK...",
    ".KKKCAABKKK..KKKCCABBKKK..KKKACCABBKKK...KKKCCAABBKKK....",
    ".KKACABBKK...KKACABBKKK..KKKACCABBKKK...KKKCCAABBKKK.....",
    ".KKACABKKK...KKACABKKK...KKACCABBKKK...KKKCCAABBKKK......",
    ".KKAWABKK....KKAWABKK...KKKCCABBKKK...KKKWCAABBKKK.......",
    "KKKWAABKK....KKAWABKK..KKKWWAABKKK...KKKWWAABBKKK........",
    "KKBWAABKK....KKAWABKKKKKKWWAABBKK...KKKWWAABBKKK.........",
    "KKBWAABKK....KKAWWABKKKKWWAABBKKK..KKKWWAABBKKK..........",
    "KKBWWABKK....KKBAWWAAAAWWAABBKKK..KKKWWAABBKKK...........",
    "KKKAWABKK....KKKBAWWWWWWAABBKKK..KKKWWAABBKKK............",
    ".KKAWABKK.....KKKBAAAAAABBBKKK..KKKWWAABBKKK.............",
    ".KKAWABKKK.....KKKBBBBBBBKKKK..KKKWWAABBKKK..............",
    ".KKBWWABKK......KKKKKKKKKKKK..KKKWWAABBKKK...............",
    ".KKKAWABKKK......KKKKKKKKK...KKKWWAABBKKK................",
    "..KKBWWABKKK................KKKWWAABBKKK.................",
    "..KKKAWWABKKK..............KKKWWAABBKKK..................",
    "...KKBAWAAKKKK...........KKKKWWAABBKKK...................",
    "...KKKBAWAABKKKK.......KKKKKWWAABBKKK....................",
    "....KKKBAWWABKKKKKKKKKKKKKAWWAABBKKK.....................",
    ".....KKBBAWWAABKKKKKKKKKAAWWAABBKKK......................",
    ".....KKKKBAAWWWAAABBBAAWWWAABBBKKK.......................",
    "......KKKKBBAAWWWWWWWWWWAABBBKKKK........................",
    "........KKKKBBBAAAAAAAAABBBBKKKK.........................",
    ".........KKKKKBBBBBBBBBBBKKKKK...........................",
    "...........KKKKKKKKKKKKKKKKKK............................",
    ".............KKKKKKKKKKKKK..............................."
  ] };

  const wire2 = { x: -29, y: -20, rows: [
    "......................KKKKK............KKKKKKKK..........",
    ".....................KKKKKKK........KKKKKKKKKKKKKK.......",
    "....................KKKAABKKK......KKKKKAAAAABKKKKK......",
    "...................KKKAWAABKK....KKKKAAWWWWWWWAABKKK.....",
    "..................KKKAWWABBKK...KKKKWWWAAAAAAWWWABKKK....",
    ".................KKKAWWABBKKK..KKKAWWAABBBBBBBAWWAAKKK...",
    "................KKKAWWABBKKK..KKKAWWAABBBKKKKBBAAWABKKK..",
    "...............KKKAWWABBKKK..KKKAWWABBBKKKKKKKKBBWWABKKK.",
    "..............KKKAWWABBKKK..KKKAWWABBKKKKK..KKKKBAWWABKK.",
    ".............KKKAWWABBKKK..KKKAWWABBKKKK......KKKBAWABKKK",
    "............KKKAWWABBKKK..KKKAWWABBKKK.........KKKAWABBKK",
    "...........KKKAWWABBKKK..KKKAWWABBKKK..KKKK.....KKBWWABKK",
    "..........KKKAWWABBKKK..KKKAWWABBKKK..KKKKKK....KKKAWABKK",
    ".........KKKAWWABBKKK..KKKAWWABBKKK..KKKAAKKK....KKAWABKK",
    "........KKKAWWABBKKK..KKKAWWABBKKK..KKKAWABKK....KKAWABKK",
    ".......KKKACWABBKKK..KKKACWABBKKK..KKKAWAABKK...KKKWWABKK",
    "......KKKACCABBKKK..KKKACCABBKKK..KKKACAABBKK...KKBCAABKK",
    ".....KKKACCABBKKK..KKKACCABBKKK..KKKACCABBKKK..KKKACABBKK",
    "....KKKACCABBKKK..KKKACCABBKKK..KKKACCABBKKK...KKBCAABKKK",
    "....KKACCABBKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCABBKK.",
    "...KKKCCABBKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCAABKKK.",
    "..KKKACABBKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCAABBKK..",
    "..KKACAABKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCAABBKKK..",
    "..KKACABBKK...KKACCABBKKK..KKKACCABBKKK...KKKCCAABBKKK...",
    ".KKKCAABKKK..KKKCCABBKKK..KKKACCABBKKK...KKKCCAABBKKK....",
    ".KKACABBKK...KKACABBKKK..KKKACCABBKKK...KKKCCAABBKKK.....",
    ".KKACABKKK...KKACABKKK..KKKACCABBKKK...KKKCCAABBKKK......",
    ".KKAWABKK....KKAWABKK..KKKACCABBKKK...KKKWCAABBKKK.......",
    "KKKWAABKK....KKAWABKK..KKAWWABBKKK...KKKWWAABBKKK........",
    "KKBWAABKK....KKAWABKKKKKKWWABBKKK...KKKWWAABBKKK.........",
    "KKBWAABKK....KKAWWABKKKKWWAABKKK...KKKWWAABBKKK..........",
    "KKBWWABKK....KKBAWWAAAAWWAABBKK...KKKWWAABBKKK...........",
    "KKKAWABKK....KKKBAWWWWWWAABBKKK..KKKWWAABBKKK............",
    ".KKAWABKK.....KKKBAAAAAABBBKKK..KKKWWAABBKKK.............",
    ".KKAWABKKK.....KKKBBBBBBBKKKK..KKKWWAABBKKK..............",
    ".KKBWWABKK......KKKKKKKKKKKK..KKKWWAABBKKK...............",
    ".KKKAWABKKK......KKKKKKKKK...KKKWWAABBKKK................",
    "..KKBWWABKKK................KKKWWAABBKKK.................",
    "..KKKAWWABKKK..............KKKWWAABBKKK..................",
    "...KKBAWAAKKKK...........KKKKWWAABBKKK...................",
    "...KKKBAWAABKKKK.......KKKKKWWAABBKKK....................",
    "....KKKBAWWABKKKKKKKKKKKKKAWWAABBKKK.....................",
    ".....KKBBAWWAABKKKKKKKKKAAWWAABBKKK......................",
    ".....KKKKBAAWWWAAABBBAAWWWAABBBKKK.......................",
    "......KKKKBBAAWWWWWWWWWWAABBBKKKK........................",
    "........KKKKBBBAAAAAAAAABBBBKKKK.........................",
    ".........KKKKKBBBBBBBBBBBKKKKK...........................",
    "...........KKKKKKKKKKKKKKKKKK............................",
    ".............KKKKKKKKKKKKK..............................."
  ] };

  const wire3 = { x: -29, y: -20, rows: [
    "......................KKKKK............KKKKKKKK..........",
    ".....................KKKKKKK........KKKKKKKKKKKKKK.......",
    "....................KKKAABKKK......KKKKKAAAAABKKKKK......",
    "...................KKKAWAABKK....KKKKAAWWWWWWWAABKKK.....",
    "..................KKKAWWABBKK...KKKKWWWAAAAAAWWWABKKK....",
    ".................KKKAWWABBKKK..KKKAWWAABBBBBBBAWWAAKKK...",
    "................KKKAWWABBKKK..KKKAWWAABBBKKKKBBAAWABKKK..",
    "...............KKKAWWABBKKK..KKKAWWABBBKKKKKKKKBBWWABKKK.",
    "..............KKKAWWABBKKK..KKKAWWABBKKKKK..KKKKBAWWABKK.",
    ".............KKKAWWABBKKK..KKKAWWABBKKKK......KKKBAWABKKK",
    "............KKKAWWABBKKK..KKKAWWABBKKK..KKKKK..KKKAWABBKK",
    "...........KKKAWWABBKKK..KKKAWWABBKKK..KKKKKKK..KKBWWABKK",
    "..........KKKAWWABBKKK..KKKAWWABBKKK..KKKWABKKK.KKKAWABKK",
    ".........KKKAWWABBKKK..KKKAWWABBKKK..KKKWWABBKK..KKAWABKK",
    "........KKKAWWABBKKK..KKKAWWABBKKK..KKKWWAABKKK..KKAWABKK",
    ".......KKKACWABBKKK..KKKACWABBKKK..KKKCWAABBKK..KKKWWABKK",
    "......KKKACCABBKKK..KKKACCABBKKK..KKKCCAABBKKK..KKBCAABKK",
    ".....KKKACCABBKKK..KKKACCABBKKK..KKKACAABBKKK..KKKACABBKK",
    "....KKKACCABBKKK..KKKACCABBKKK..KKKACAABBKKK...KKBCAABKKK",
    "....KKACCABBKKK..KKKACCABBKKK..KKKACAABBKKK...KKKCCABBKK.",
    "...KKKCCABBKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCAABKKK.",
    "..KKKACABBKKK..KKKACCABBKKK..KKKACAABBKKK...KKKCCAABBKK..",
    "..KKACAABKKK..KKKACCABBKKK..KKKACCABBKKK...KKKCCAABBKKK..",
    "..KKACABBKK...KKACCABBKKK..KKKACCABBKKK...KKKCCAABBKKK...",
    ".KKKCAABKKK..KKKCCABBKKK..KKKACCABBKKK...KKKCCAABBKKK....",
    ".KKACABBKK...KKACABBKKK..KKKACCABBKKK...KKKCCAABBKKK.....",
    ".KKACABKKK...KKACABKKK..KKKACCABBKKK...KKKCCAABBKKK......",
    ".KKAWABKK....KKAWABKK..KKKACCABBKKK...KKKWCAABBKKK.......",
    "KKKWAABKK....KKAWABKK..KKAWWABBKKK...KKKWWAABBKKK........",
    "KKBWAABKK....KKAWABKKKKKKWWABBKKK...KKKWWAABBKKK.........",
    "KKBWAABKK....KKAWWABKKKKWWABBKKK...KKKWWAABBKKK..........",
    "KKBWWABKK....KKBAWWAAAAWWAABKKK...KKKWWAABBKKK...........",
    "KKKAWABKK....KKKBAWWWWWWAABBKK...KKKWWAABBKKK............",
    ".KKAWABKK.....KKKBAAAAAABBBKKK..KKKWWAABBKKK.............",
    ".KKAWABKKK.....KKKBBBBBBBKKKK..KKKWWAABBKKK..............",
    ".KKBWWABKK......KKKKKKKKKKKK..KKKWWAABBKKK...............",
    ".KKKAWABKKK......KKKKKKKKK...KKKWWAABBKKK................",
    "..KKBWWABKKK................KKKWWAABBKKK.................",
    "..KKKAWWABKKK..............KKKWWAABBKKK..................",
    "...KKBAWAAKKKK...........KKKKWWAABBKKK...................",
    "...KKKBAWAABKKKK.......KKKKKWWAABBKKK....................",
    "....KKKBAWWABKKKKKKKKKKKKKAWWAABBKKK.....................",
    ".....KKBBAWWAABKKKKKKKKKAAWWAABBKKK......................",
    ".....KKKKBAAWWWAAABBBAAWWWAABBBKKK.......................",
    "......KKKKBBAAWWWWWWWWWWAABBBKKKK........................",
    "........KKKKBBBAAAAAAAAABBBBKKKK.........................",
    ".........KKKKKBBBBBBBBBBBKKKKK...........................",
    "...........KKKKKKKKKKKKKKKKKK............................",
    ".............KKKKKKKKKKKKK..............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 31, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const lift = pulse(t, 4, 13, 18, 25) + .5 * pulse(t, 25, 28, 29, 34);
    const clip = [wire0, wire1, wire2, wire3][Math.round(3 * lift)];
    paint(clip);
    return canvas;
  };
})();
return paperclip_16bit;
},
function(){
const stapler_plain_16bit = (() => {
  // ホチキス　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", a: "#183783",
    b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };

  const base = { x: -2, y: 10, rows: [
    "....KKKKKKKKKKK........................................",
    "...KKKKKKKKKKKKK.......................................",
    "..KKKBBBBBBBBBKKK......................................",
    ".KKKBCCCCCAAAABKKK.....................................",
    ".KKKSSSSSSSSSSBKKK.....................................",
    ".KKKSSSSSSSSSSBKKK.....................................",
    ".KKKSBBBSSSSSSBKKK.....................................",
    ".KKKSBBBSSSSSSBKKK.....................................",
    ".KKKSBBBSSSSSSBKKK.....................................",
    ".KKKSBBBSSSSSSBKKK.....................................",
    ".KKKSBBBSSSSSSBKKK.....................................",
    ".KKKSBBBSSSSSSBKKK.................KKKKKKKKKKKKKK......",
    ".KKKSBBBSSSSSSBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKSBBBSSSSSSBKKKKKKKKKKKKKKKKKKKKKBWWWWWKKKWWBKKKKK..",
    ".KKKSBBBSSSSSSBKbbbbbbbbbbbbbbbbbbbBBBBBBBKKKBBBBbbKKK.",
    "KKKKSBBBSSSSSSBKdddddnnnnnnnnnnnnnnnBBBBBBBBBBBBnnnbKKK",
    "KKaKSBBBSSSSSSBKcccccccccccccccccccccccccccccccccccbaKK",
    "KKaKBBBBSSSSSBBKcccccccccccccccccccccccccccccccccccbaKK",
    "KKacKBBBBBBBBBKccccccccccccccccccccccccccccccccccccbaKK",
    "KKabcKKKKKKKKKccccccccccccccccccccccccccccccccccccbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK",
    ".KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const arm0 = { x: -2, y: -2, rows: [
    "..................................KKKKKKKKKKKKKK......",
    "............................KKKKKKKKKKKKKKKKKKKKK.....",
    "......................KKKKKKKKKKKKKbbbbbbbbbbbbKKKK...",
    "................KKKKKKKKKKKKKabbbbbcddnnnncccccbKKKK..",
    "..........KKKKKKKKKKKKKaabbbbccddnnnnnnnnnccccccbaKKK.",
    ".......KKKKKKKKKKaaabbbbccddddnnnnnnnnnccccccccccbaKKK",
    ".....KKKKKKaaaabbbbcddddddddddnnnnccccccccccccccccbaKK",
    "...KKKKKaaabbccdddddWWWWdddcccccccccccccccccccccccbaKK",
    ".KKKKKaabcddddWWWWWWWWWWccccccccccccccccccccccccccbaKK",
    "KKKKabcddddWWWWWWWWWWcccccccccccccccccccccccccbbbbbaKK",
    "KKabcccddddWWWWccccccccccccccccccccccccbbbbbbbbbbbbaKK",
    "KKabcccccccccccccccccccccccccccccbbbbbbbbbbbbbbbaaaKKK",
    "KKabccccccccccccccccccccccbbbbbbbbbbbbbbbaaaaaaaaKKKKK",
    "KKabccccccccccccccbbbbbbbbbbbbbbbaaaaaaaaaaaaKKKKKKKK.",
    "KKKbcccccbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaKKKKKSSSSDKKK..",
    ".KKbbbbbbbbbbbbbbbbaaaaaaaaaaaaaKKKKKKCSSSSSSSSSDKK...",
    ".KKaabbbbbbaaaaaaaaaaaaaaaKKKKKKCSSSSBSSSSSSSDDDDKK...",
    ".KKaaaaaaaaaaaaaaaaKKKKKKBCCSSSBSSSSSSSDDDDDDDKKKKK...",
    ".KKKKKaaaaaaaKKKKKKBCCCSSBSSSSSSSSDDDDDDDKKKKKKKKK....",
    ".KKKKKKKKKKKKCCCCSSBSSSSSSSSDDDDDDDDKKKKKKKKKKK.......",
    "..KKKKKSSCCCSSSSSSSSSSDDDDDDDDDKKKKKKKKKKK............",
    ".....KKDSSSSSSSSSDDDDDDDDDKKKKKKKKKKK.................",
    ".....KKDSSSDDDDDDDDDDKKKKKKKKKKK......................",
    ".....KKKDDDDDDDDKKKKKKKKKKK...........................",
    "......KKDDDKKKKKKKKKKK................................",
    "......KKKKKKKKKKK.....................................",
    ".......KKKKK.........................................."
  ] };

  const arm1 = { x: -2, y: -1, rows: [
    ".................................KKKKKKKKKK...........",
    "..........................KKKKKKKKKKKKKKKKKKKKKK......",
    "..................KKKKKKKKKKKKKKKKbbbbbbbbKKKKKKK.....",
    "...........KKKKKKKKKKKKKKKKabbbbbbcdddnnnnbbbbbKKKK...",
    ".......KKKKKKKKKKKKaaabbbbbccddddnnnnnnnnncccccbKKKK..",
    ".....KKKKKKKaaaabbbbbccdddddddnnnnnnnnncccccccccbaKKK.",
    "...KKKKKaaabbbcccdddddddddddddnnnncccccccccccccccbaKKK",
    ".KKKKKaabccddddddWWWWWWWccccccccccccccccccccccccccbaKK",
    "KKKKabcddddWWWWWWWWWWWWWccccccccccccccccccccccccccbaKK",
    "KKabcccddddWWWWWWWccccccccccccccccccccccccccccccccbaKK",
    "KKabcccccccccccccccccccccccccccccccccccccccccbbbbbbaKK",
    "KKabccccccccccccccccccccccccccccccccbbbbbbbbbbbbbbbaKK",
    "KKabcccccccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbaaaKKK",
    "KKKbccccccccccbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaKKKKK",
    ".KKbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaKKKKKKKKK.",
    ".KKaabbbbbbbbbaaaaaaaaaaaaaaaaaaaaKKKKKKKKKSSSSSDKKK..",
    ".KKaaaaaaaaaaaaaaaaaaaaaKKKKKKKKKCCSSBSSSSSSSSSSDKK...",
    ".KKKKKaaaaaaaaKKKKKKKKKKCBCCSSSBSSSSSSSSSSSSDDDDDKK...",
    ".KKKKKKKKKKKKKCCCCCBCSSSSBSSSSSSSSSSDDDDDDDDDKKKKKK...",
    "..KKKKKSSCCCCSSSSSSSSSSSSSSSDDDDDDDDDDDKKKKKKKKKKK....",
    ".....KKDSSSSSSSSSSSSDDDDDDDDDDDDKKKKKKKKKKKKKK........",
    ".....KKDSSSSDDDDDDDDDDDDDKKKKKKKKKKKKKKK..............",
    ".....KKKDDDDDDDDDDDKKKKKKKKKKKKKK.....................",
    "......KKDDDDKKKKKKKKKKKKKK............................",
    "......KKKKKKKKKKKKKK..................................",
    ".......KKKKKK........................................."
  ] };

  const arm2 = { x: -2, y: 0, rows: [
    "................................KKKKKKKKKKK...........",
    "......................KKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "............KKKKKKKKKKKKKKKKKKKKKbbbbbbbbbKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKaabbbbbbbbccdddddccbbbbbKKK....",
    "...KKKKKKKKKKaaaabbbbbbbcccdddddddddnnnnnncccccbKKK...",
    ".KKKKKKaaabbbbbccccdddddddddddnnnnnnnnnnnnccccccbKKK..",
    "KKKKaabbbccddddddWWWWWWWddddccnnnnnnnccccccccccccaKKK.",
    "KKabbbcddddWWWWWWWWWWWWWccccccccccccccccccccccccccaKKK",
    "KKabcccddddWWWWWWWccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabcccccccccccccccccccccccccccccccccccccccbbbbbbbbaKK",
    "KKKbcccccccccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbbaKK",
    ".KKbccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    ".KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaKKKK",
    ".KKaaabbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaKKKKKKKKKKKK",
    ".KKKKaaaaaaaaaaaaaaaaaaaaaaaaKKKKKKKKKKKKCSSSSSSDKKKK.",
    ".KKKKKKKaaaaaaaaKKKKKKKKKKKKKCCBCSSSSBSSSSSSSSSSDKK...",
    "..KKKKDSKKKKKKKKCCCBCCCSSBSSSSSBSSSSSSSSSSSDDDDDDKK...",
    "....KKKSSCCCCCSSSSSBSSSSSSSSSSSSSDDDDDDDDDDDDKKKKKK...",
    ".....KKDSSSSSSSSSSSSSSSDDDDDDDDDDDDDDKKKKKKKKKKKKK....",
    ".....KKDSSSSSDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKK........",
    ".....KKKDDDDDDDDDDDDDKKKKKKKKKKKKKKKKK................",
    "......KKDDDDDKKKKKKKKKKKKKKKKK........................",
    "......KKKKKKKKKKKKKKKK................................",
    ".......KKKKKKK........................................"
  ] };

  const arm3 = { x: -2, y: 2, rows: [
    "......................KKKKKKKKKKKKKKKKKKKKK...........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKKKKKKKKKKKKKKKKKKKaabbbbbbbbbbbbbbbbbKKKKKKK.....",
    ".KKKKKKaaabbbbbbbbbbbbbbcccccccdddddnnnnnnbbbbbKKKK...",
    "KKKKaabbcccccccdddddddddddddddnnnnnnnnnnnncccccbKKKK..",
    "KKabcccddddWWWWWWWWWWWWWddddddnnnnnnncccccccccccbaKKK.",
    "KKabcccddddWWWWWWWWWWWWWcccccccccccccccccccccccccbaKKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKKbccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    ".KKbbbbbbbbbbcccccccccccccccccccccccbbbbbbbbbbbbbbbaKK",
    ".KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    ".KKaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaKKK",
    ".KKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKKK",
    ".KKKKKKKaaaaaaaaaaaaaaaaaaaaaKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKSKKKKKKKKKKKKKKKKKKKKKCCBCCCCCBSSSSSSSSSSDKKK..",
    "....KKKSSCCCCCCCCCCBSSSSSBSSSSSBSSSSSBSSSSSSSSSSDKK...",
    ".....KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDDDDDDDDDKK...",
    ".....KKDSSSSSSSSSSDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKK...",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKK....",
    "......KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "......KKKKKKKKKKKKKKKKKKKKKKKK........................",
    ".......KKKKKKKKK......................................"
  ] };

  const arm4 = { x: -2, y: 3, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".KKKKKKaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbbKKKKKKK.....",
    "KKKKaaaacccccccccccccccdddddddddddddnnnnnnbbbbbKKK....",
    "KKabcccddddWWWWWWWWWWWWWddddddnnnnnnnnnnnncccccbKKK...",
    "KKabcccddddWWWWWWWWWWWWWccccccnnnnnnncccccccccccbKKK..",
    "KKabcccccccccccccccccccccccccccccccccccccccccccccaKKK.",
    "KKabcccccccccccccccccccccccccccccccccccccccccccccbaKKK",
    "KKKbccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    ".KKbbbbbbbbbbcccccccccccccccccccccccccccccccccccccbaKK",
    ".KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccccccccccccccbaKK",
    ".KKaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    ".KKKKaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    ".KKKKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK",
    "..KKKKKSKKKKKKKKKKKKKKKKKKKKKaaaaaaaaaaaaaaaaaaaaKKKKK",
    "....KKKDSCCCCCCCCCCBCCCCCBCCKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".....KKDSSSSSSSSSSSBSSSSSBSSSSSBSSSSSBSSSSSSSSSSDKKK..",
    ".....KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKK...",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "......KKDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKK...",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".......KKKKKKKKKKKKKKKKKKKKKKK........................"
  ] };

  const arm5 = { x: -2, y: 3, rows: [
    ".....KKKKKKKKKKKKKKKKKKK..............................",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "KKKKKKaaaaaaaaaaaaaaaaaKKKKKKKKKKKKKKKKKKKKKK.........",
    "KKaaaaaaccccccccccccccccbbbbbbbbbbbbbbbbKKKKKKKK......",
    "KKabcccddddWWWWWWWddddddddddddddddddddddbbbbKKKKK.....",
    "KKabcccddddWWWWWWWWWWWWWddddddnnnnnnnnnnnnccbbbKKK....",
    "KKabcccccccccccccWWWWWWWccccccnnnnnnnnnnnncccccbKKK...",
    "KKKbccccccccccccccccccccccccccccccccccccccccccccbKKK..",
    "KKKbcccccccccccccccccccccccccccccccccccccccccccccaKKK.",
    ".KKbbbbbbccccccccccccccccccccccccccccccccccccccccbaKKK",
    ".KKabbbbbbbbbbbbbbccccccccccccccccccccccccccccccccbaKK",
    ".KKaaabbbbbbbbbbbbbbbbbbbbbbbcccccccccccccccccccccbaKK",
    ".KKKKaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccccbaKK",
    ".KKKKKKKaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "..KKKKKSKKKKKKKKKKKaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbaKK",
    "....KKKDSCCCCCCCCCCKKKKKKKKKKKKKKKKKKKKaaaaaaaaaaaKKKK",
    ".....KKDSSSSSSSSSSSBSSSSSBSSCCCBCCCCCBKKKKKKKKKKKKKKKK",
    ".....KKDSSSSSSSSSSSSSSSSSSSSSSSBSSSSSBSSSSSSSSSSDKKKK.",
    ".....KKKDDDDDDDDDDDDDDDDDDDDSSSSSSSSSSSSSSSSSSSSDKK...",
    "......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const pivot = { x: 2, y: 14, rows: [
    "....KKK....",
    "..KKAAAKK..",
    ".KKCCCAAKK.",
    ".KCWWDCAAK.",
    "KBACAADAABK",
    "KBADDDDDABK",
    "KBBADDDABBK",
    ".KBBADABBK.",
    ".KKBBBBBKK.",
    "..KKBBBKK..",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    paint(base);
    const press = pulse(t, 7, 12, 15, 24) + .14 * pulse(t, 25, 27, 27, 31);
    paint([arm0, arm1, arm2, arm3, arm4, arm5][Math.round(press * 5)]);
    paint(pivot);
    return canvas;
  };
})();
return stapler_plain_16bit;
},
function(){
const gluestick_16bit = (() => {
  // スティックのり　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffeff", H: "#78311a",
    J: "#b44b15", O: "#db7510", T: "#ef9516", G: "#ffbd19",
    Y: "#ffeb67", I: "#fff0a1", a: "#183783", b: "#1957b7"
  };

  const glue = { x: 1, y: -3, rows: [
    ".......KKKKKKKKKK........",
    "...KKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKWWWWWWWCKKKKKKK..",
    ".KKKWWWWWWWWWWWWWWWCCKKK.",
    "KKKWWWWWWWWWWWWWWWWWCCKKK",
    "KKCCWWWWWWWWWWWWWWWCCCCKK",
    "KKKCCCCCWWWWWWWCCCWWWCKKK",
    "KKSACCCCCCCCCCCWWWCCCASKK",
    "KKSACCWWWCCCCCCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCWWWWWWWWCCCCCAAASKK",
    "KKSACCCCCCCCCCCCCCCAAASKK",
    "KKSACCCCCCCCCCCCCCCAAASKK",
    "KKKACCCCCCCCCCCCCCCAAAKKK",
    ".KKAAAAAAAAAAAAAAAAAAAKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const sleeve = { x: -2, y: 7, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKOOOOOOOOOOOOOOOOOOOOOOOKKK.",
    "KKKYYWWWWWWWYYYYYYYYYYGGGGGGKKK",
    "KKOYYWWWWWWWYYYYYYYYYYGGGGGGOKK",
    "KKOYYYYYYYYYYYYYYYYYYYGGGGGGOKK",
    "KKOGGGGGGGGGGGGGGGGGGGGGGGGGOKK",
    "KKOOHHHHHHHHHHHHHHHHHHHHHHHOOKK",
    "KKOGOOOOOOOOOOOOOOOOOOOOOOOOOKK",
    "KKOGGYYYYYYGIIGGGGGGGGGGTTTOOKK",
    "KKOGGYYGGGYGIIGGGGGGGGGGTTTOOKK",
    "KKOGGYYGGGYGIIGGGGGGGGGGTTTOOKK",
    "KKOGGYYYYYYGIIGGGGGGGGGGTTTOOKK",
    "KKOJJJJJJJJJJJJJJJJJJJJJJJJJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOACCWWWWWCCCCCCCCCCCCCAAAJOKK",
    "KKOSSSSSSSSSSSSSSSSSSSSSSSSJOKK",
    "KKOJJJJJJJJJJJJJJJJJJJJJJJJJOKK",
    "KKOGGYYYYYYGIIGGGGGGGGGGTTTOOKK",
    "KKOGGYYYYYYGIIGGGGGGGGGGTTTOOKK",
    "KKOGGYYYYYYGIIGGGGGGGGGGTTTOOKK",
    "KKOGGYYYYYYGIIGGGGGGGGGGTTTOOKK",
    "KKOGGYYYYYYGGGGGGGGGGGGGTTTOOKK",
    "KKOGGGGGGGGGGGGGGGGGGGGGTTTOOKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHKK.",
    ".KKDBBBBBBBBBBBBBBBBBBBBBBBDKK.",
    ".KKDBBBBBBBBBBBBBBBBBBBBBBBDKK.",
    ".KKDDBBBBBBBBBBBBBBBBBBBBBDDKK.",
    ".KKKDDBBBBBBBBBBBBBBBBBBBDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 56;
    const wind = pulse(t, 4, 20, 29, 47);
    paint(glue, 0, -Math.round(wind * 4));
    paint(sleeve);
    const turn = Math.round(wind * 12);
    for (let x = 2; x <= 24; x++) {
      const groove = (x + 12 - turn) % 4;
      const c = groove === 0 ? "K" : groove === 1 ? "a" : x < 13 ? "b" : "B";
      stroke(x, 42, x, 45, 1, c);
      if (groove === 2) dot(x, 42, "S");
    }
    return canvas;
  };
})();
return gluestick_16bit;
},
function(){
const utilityknife_16bit = (() => {
  // カッターナイフ　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffeff", J: "#b44b15",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", F: "#fff8cd"
  };

  const blade = { x: 15, y: 3, rows: [
    "................KKKKKKKKKKKKKK.",
    "...............KKKKKKKKKKKKKKKK",
    "..............KKKCCCCCCCCWWABKK",
    ".............KKKCCCCCCCCWWWBKKK",
    "............KKKCCCCCCCCWWWBKKK.",
    "...........KKKCCCCCCCCWWWBKKK..",
    "..........KKKCCCCCCCCWWWBKKK...",
    ".........KKKSSSSSSSSSSWBKKK....",
    "........KKKCCCCCCCCWWWBKKK.....",
    ".......KKKCCCCCCCCWWWBKKK......",
    "......KKKBCCCCCCCWWWBKKK.......",
    ".....KKKSSSSSSSSSSWBKKK........",
    "....KKKBCCCCCCCWWWBKKK.........",
    "...KKKBCCCCCCCWWWBKKK..........",
    "..KKKBCCCCCCCWWWBKKK...........",
    ".KKKBCCCCCCCWWWBKKK............",
    "KKKBCCCCCCCWWWBKKK.............",
    "KKBCCCCCCCWWWBKKK..............",
    "KKKBCCCCCAWWBKKK...............",
    ".KKKBCCCAAABKKK................",
    "..KKKBCAAABKKK.................",
    "...KKKKBABKKK..................",
    "....KKKKBKKK...................",
    "......KKKKK....................",
    ".......KKK....................."
  ] };

  const casing = { x: -2, y: 11, rows: [
    "..........................KKKKKKK........",
    "........................KKKKKKKKKKK......",
    "......................KKKKKDDDBBKKKK.....",
    ".....................KKKKDDDBBAABDKKK....",
    "....................KKKGDBBBAAACCBDKKK...",
    "...................KKKGGGTAAAAACCCBDKKK..",
    "..................KKKGYYYGTJABBBCCCBDKK..",
    ".................KKKGFFYYGKTJBBBBCCCBKKK.",
    "................KKKGFFFYYKKKTJBBBBCCCBKKK",
    "...............KKKGFFFYYKKBBKTJBBBBCCBDKK",
    "..............KKKGFFFYYKKBBBKKTJBBBBBDDKK",
    ".............KKKGFFFYYKKBBBKKKKTJBBBBDKKK",
    "............KKKGFFFYYKKBBBKKKKKKTJBBDDKK.",
    "...........KKKGFFFYYKKBBBKKKKKKKKTJBDDKK.",
    "..........KKKGFFFYYKKBBBKKKKKKKKTTTJDKKK.",
    ".........KKKGFFFYYKKBBBKKKKKKKKTTTTTJKKK.",
    "........KKKGFFFYYKKBBBKKKKKKKKTTTTDDTJKK.",
    ".......KKKGYFFYYKKBBBKKKKKKKKTTTTDDDJKKK.",
    "......KKKGYYYYYKKBBBKKKKKKKKTTTTDDDJKKK..",
    ".....KKKGYYYYYKKBBBKKKKKKKKTTTTDDDJKKKK..",
    "....KKKGYYYYYKKBBBKKKKKKKKTTTTDDDJKKKK...",
    "...KKKGYYYYYKKBBBKKKKKKKKTTTTDDDJKKK.....",
    "..KKKGYYYYYKKBBBKKKKKKKKTTTTDDDJKKK......",
    ".KKKBGYYYYKKBBBKKKKKKKKTTTTDDDJKKK.......",
    "KKKBKKYYYGGKBBKKKKKKKKTTTTDDDJKKK........",
    "KKBBKKKGGGGGKKKKKKKKKTTTTDDDJKKK.........",
    "KKBBBKKKGGGGGKKKKKKKTTTTDDDJKKK..........",
    "KKBSSTKKKGGGGGKKKKKTTTTDDDJKKK...........",
    "KKBSSSTKKKGGGGGKKKTTTTDDDJKKK............",
    "KKBBSSSTKKKGGGGGKTTTTDDDJDKK.............",
    "KKBBBSKKKKKKGGGGTTTTDDDJDKKK.............",
    "KKDBBBKBBKKKKGGTTTTDDDJDKKK..............",
    "KKDDBBKBBKTKKKTTTTDDDJDKKK...............",
    "KKKDDBKKKKSTKKKTTDDDJDKKK................",
    ".KKKDDBBBSSSJKKKTDDJDKKK.................",
    "..KKKDDBBBSSSJKKKJJDKKK..................",
    "...KKKKDDBBSSSJKKKDKKK...................",
    "....KKKKDDDDSSBDKKKKK....................",
    "......KKKDDDDDDDDKKK.....................",
    ".......KKKKKDDDDKKK......................",
    "........KKKKKKKKKK.......................",
    "...........KKKKKK........................"
  ] };

  const tab = { x: 9, y: 27, rows: [
    "....KK.........",
    "...KBBK........",
    "..KDBBBK.......",
    ".KSDDBBBK......",
    "KCBSDDBBBK.....",
    "KBCBSDDBBBK....",
    ".KBCBSDDBBBK...",
    "..KBCBSDDBBBK..",
    "...KBBBSDDBBBK.",
    "....KBBBSDDBBBK",
    ".....KBBBSDDBBK",
    "......KBBBDKKK.",
    ".......KBBBK...",
    "........KBBK...",
    ".........KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const steps = pulse(t, 3, 6, 35, 38) + pulse(t, 11, 14, 27, 30);
    const dx = Math.round(3 * steps);
    paint(blade, dx, -dx);
    paint(casing);
    paint(tab, dx, -dx);
    if (t >= 14 && t < 24) {
      const x = 35 + t - 14;
      span(x, 45 - x, 3, "W");
    }
    return canvas;
  };
})();
return utilityknife_16bit;
}
]);
