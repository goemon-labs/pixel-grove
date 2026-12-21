window.pixelBatch("1271-16bit",[
function(){
const watermelon_plain_16bit = (() => {
  // すいか　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", Y: "#b8ee53", V: "#113e32",
    N: "#177039", U: "#3ea638", L: "#75d631"
  };

  const melon = { x: -2, y: 5, rows: [
    ".................KKKKKKKKKKKKK.....................",
    ".............KKKKKKKKKKKKKKKKKKKKK.................",
    "...........KKKKKKKLLLLLLLUUUNKKKKKKKK..............",
    ".........KKKKKLLLLLLLLLLLLLLLUUUNKKKKKK............",
    "........KKKKLLLLLLLLLLLLLLLLLLLUUUUNKKKK...........",
    ".......KKKLLLLLYYYYYLLLLLLLLLLLLLUUUUNKKKK.........",
    "......KKKLLLYYYYYYYYYYYLLLLLLLLLLLUUUUNKKKK........",
    ".....KKKLLYYYYYYYYYYYYYYYLLLLLLLLLLUUUUUNKKK.......",
    "....KKKLLYYYYYYYYYYYYYYYYYLLLLLLLLLLUUUUUNKKK......",
    "...KKKLLYYYYYYYYYYYYYYYYYYYLLLLLLLLLLUUUUUNKKK.....",
    "...KKLLLYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLUUUUUNKKK....",
    "..KKKLLYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLUUUUUNNKK....",
    "..KKLLLYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLUUUUUNKKK...",
    "..KKLLLYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLUUUUUUNKKK..",
    ".KKKLLLLYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLUUUUUUNNKK..",
    ".KKLLLLLYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLUUUUUUNKK..",
    ".KKLLLLLLYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLUUUUUUNKKK.",
    ".KKLLLLLLLYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLUUUUUUNNKK.",
    "KKKLLLLLLLLLYYYYYYYYYYYLLLLLLLLLLLLLLLLLUUUUUUNNKK.",
    "KKULLLLLLLLLLLLYYYYYLLLLLLLLLLLLLLLLLLLLUUUUUUUNKKK",
    "KKUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUNNKK",
    "KKUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUNNKK",
    "KKUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUNNKK",
    "KKUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUNNKK",
    "KKNUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUNNNKK",
    "KKNUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUNNNKK",
    "KKNUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUNNNKK",
    "KKVUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNNVKK",
    "KKKNUUUUULLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNNNKKK",
    ".KKNUUUUUULLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNNNKK.",
    ".KKVNUUUUUUULLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUNNNVKK.",
    ".KKVNNUUUUUUUULLLLLLLLLLLLLLLUUUUUUUUUUUUUUNNNNVKK.",
    ".KKKNNUUUUUUUUUUUULLLLLLLUUUUUUUUUUUUUUUUUUNNNNKKK.",
    "..KKVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVKK..",
    "..KKKVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVKKK..",
    "...KKVNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVKK...",
    "...KKKVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVKKK...",
    "....KKKVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVKKK....",
    ".....KKVVNNNNNUUUUUUUUUUUUUUUUUUUUUNNNNNNNVVKK.....",
    ".....KKKVVNNNNNNNUUUUUUUUUUUUUUUNNNNNNNNNVVKKK.....",
    "......KKKVVVNNNNNNNNNUUUUUUUNNNNNNNNNNNVVVKKK......",
    ".......KKKKVVNNNNNNNNNNNNNNNNNNNNNNNNNVVKKKK.......",
    "........KKKKVVVNNNNNNNNNNNNNNNNNNNNNVVVKKKK........",
    "..........KKKVVVVVNNNNNNNNNNNNNNNVVVVVKKK..........",
    "...........KKKKVVVVVVVNNNNNNNVVVVVVVKKKK...........",
    "............KKKKKKVVVVVVVVVVVVVVVKKKKKK............",
    "..............KKKKKKKKVVVVVVVKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
  ] };

  const stem = { x: 17, y: -1, rows: [
    ".......KKKKKKK...",
    "......KNNNNNNNK..",
    ".....KNNLLLLLNNK.",
    "....KNNNNNNNNNNK.",
    "...KNNUUNNNNNNNNK",
    "..KNNNUUNKKKNNNNK",
    "..KNNNUUKKKNNNNK.",
    "..KNNUUUKKKNNNNK.",
    "..KNNUUNKKKKKKK..",
    "..KNNUUNK........",
    ".KKNNNNNKK.......",
    "KVVVVVVVVVK......",
    "KVVVVVVVVVK......",
    ".KKKKKKKKK......."
  ] };

  const light = { x: 6, y: 15, rows: [
    "........WW...................",
    "......WWWW...................",
    "....WWWWW....................",
    "...WWWW......................",
    "..WWW........................",
    "..WW.........................",
    ".WWW.........................",
    ".WW..........................",
    "WWW..........................",
    "WW...........................",
    "..YY.........................",
    "..YY.........................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    "..........................LLL",
    "..........................LLL"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const roll = Math.sin(t * Math.PI / 36);
    const dx = Math.round(2 * roll);
    const shift = Math.round(3 * roll);
    melon.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = melon.x + i, y = melon.y + j;
        let c = row[i];
        if (c === "K" || c === ".") {
          dot(x + dx, y, c);
          continue;
        }
        const h = Math.min(1, Math.max(-1, (y - 29) / 21));
        const radius = Math.max(1, 23.5 * Math.sqrt(1 - h * h));
        const u = Math.max(-1, Math.min(1, (x - 23 + h * shift) / radius));
        const theta = Math.asin(u) - .17 * roll;
        const pattern = Math.cos(10 * theta + .44 * Math.sin(Math.floor(y / 2) * 1.32 + u * 3));
        if (Math.abs(u) > .96 || pattern > .23) c = c === "L" || c === "Y" ? "N" : "V";
        else if (c === "Y" && pattern > -.3) c = "L";
        dot(x + dx, y, c);
      }
    });
    const tip = Math.sin((t - 5) * Math.PI / 36);
    bend(stem, (j, y) => dx + shift + (10 - y) * tip / 5);
    paint(light, dx);
    return canvas;
  };
})();
return watermelon_plain_16bit;
},
function(){
const blueberry_plain_16bit = (() => {
  // ブルーベリー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#20162e", B: "#4a45a0", S: "#758be0", A: "#94adff",
    C: "#c7e8ff", W: "#fffefd", a: "#2f2059", b: "#504dc0",
    f: "#291442", g: "#3e3687", h: "#6168c6", i: "#b0bcff"
  };

  const berry = { x: -2, y: -2, rows: [
    "..................KKKKKKKKKKKKK......................",
    "..............KKKKKKKKKKKKKKKKKKKKK..................",
    "............KKKKKKKhhhhhhhbbgaKKKKKKKK...............",
    "..........KKKKKhhhSSSSShhhhhhhbbgaKKKKKK.............",
    ".........KKKKhSSSSSSSSSSSSShhhhhbbbgaKKKK............",
    ".......KKKKhSSSSSSSSSSSSSSSSShhhhhbbbgaKKKK..........",
    "......KKKKhSSSSSSSSSSSSSSSSSSShhhhhbbbgaKKKK.........",
    ".....KKKhhSSSAAAAASSSSSSSSSSSSShhhhhhbbgaaKKK........",
    "....KKKhhSSAAAAAAAAASSSSSSSSSSSShhhhhhbbbgaKKK.......",
    "....KKhhSSAAAAAAAAAAASSSSSSSSSSSShhhhhhbbbgaKKK......",
    "...KKKhhSAAAAAAAAAAAAASSSSSSSSSSShhhhhhbbbggaKKK.....",
    "...KKhhSAAAAAAAAAAAAAAASSSSSSSSSSShhhhhhbbbgaaKKK....",
    "..KKKhhSAAAAWWWWWAAAAAASSSSSSSSSSShhhhhhbbbbgaaKK....",
    "..KKhhSSAAAAWWWWWAAAAAASSSSSSSSSSSShhhhhhbbbggaKKK...",
    "..KKhhSSSAACWWWWWAAAAASSSSSSSSSSSSShhhhhhbbbbgaaKK...",
    ".KKKhhSSSSCCCCAAAAAAASSSSSSSSSSSSSShhhhhhbbbbggaKKK..",
    ".KKhhhSSSSCCCCAAAAAASSSSSSSSSSSSSSShhhhhhhbbbbgaaKK..",
    ".KKhhhSSSCCCCAAAAASSSSSSSSSSSSSSSSShhhhhhhbbbbggaKKK.",
    ".KKhhhhSSCCCCSSSSSSSSSSSSSSSSSSSSShhhhhhhhbbbbggaaKK.",
    "KKKhhhhSCCCCSSSSSSSSSSSSSSSSSSSSSShhhhhhhhbbbbggaaKK.",
    "KKbhhhhhCCCCSSSSSSSSSSSSSSSSSSSSShhhhhhhhhbbbbbgaaKK.",
    "KKbbhhhhCCCSSSSSSSSSSSSSSSSSSSSSShhhhhhhhbbbbbbggaKKK",
    "KKbbhhhhhSSSSSSSSSSSSSSSSSSSSSSShhhhhhhhhbbbbbbggaaKK",
    "KKbbhhhhCCSSSSSSSSSSSSSSSSSSSSShhhhhhhhhhbbbbbbggaaKK",
    "KKbbbhhhCChSSSSSSSSSSSSSSSSSSShhhhhhhhhhbbbbbbbggaaKK",
    "KKgbbhhhhhhhSSSSSSSSSSSSSSSSShhhhhhhhhhhbbbbbbgggaaKK",
    "KKgbbbhhhhhhhhSSSSSSSSSSSSShhhhhhhhhhhhbbbbbbbgggaaKK",
    "KKgbbbhhhhhiiihhhhSSSSShhhhhhhhhhhhhhhhbbbbbbbgggaaKK",
    "KKabbbbhhhhiiihhhhhhhhhhhhhhhhhhhhhhhhbbbbbbbbggaaaKK",
    "KKfgbBbbhhhhhhhhhhhhhhhhhhhhhhhhhhhhhbbbbbbbbgggaafKK",
    "KKKgbbBbbbhhhhhhhiihhhhhhhhhhhhhhhhbbbbbbbbbbgggaaKKK",
    ".KKggbBBBbbhhhhhhhhhhhhhhhhhhhhhhhbbbbbbbbbbggggaaKK.",
    ".KKagbbBBBbbbhhhhhhhhhhhhhhhhhhhbbbbbbbbbbBbgggaaaKK.",
    ".KKfggbBBBBbbbbhhhhhhhhhhhhhhhbbbbbbbbbbBBBggggaafKK.",
    ".KKKaggbBBBBBbbbbbbhhhhhhhbbbbbbbbbbbbBBSSggggaaaKKK.",
    "..KKfggbBBBBBBbbbbbbbbbbbbbbbbbbbbbbbBBSSSggggaafKK..",
    "..KKfaggbBBBBBBBBbbbbbbbbbbbbbbbbbbBBSSSSggggaaafKK..",
    "..KKKfagggBBBBBBBBBBBBbbbbbbbbbbbBBBSSSSBgggaaafKKK..",
    "...KKfaggggbBBBBBBBBBBBBBBBBbbbBBBBBSSBBggggaaafKK...",
    "...KKKfaggggbbBBBBBBBBBBBBBBBBBBBBBBBBgggggaaafKKK...",
    "....KKKfagggggbbBBBBBBBBBBBBBBBBBBBBggggggaaafKKK....",
    ".....KKffaaggggggbbbBBBBBBBBBBBBBgggggggaaaaffKK.....",
    ".....KKKffaagggggggggbbbbbBBBBBggggggggaaaaffKKK.....",
    "......KKKffaagggggggggggggggggggggggggaaaaffKKK......",
    ".......KKKfffaagggggggggggggggggggggaaaafffKKK.......",
    "........KKKfffaaaagggggggggggggggaaaaaafffKKK........",
    ".........KKKKfffaaaaaagggggggaaaaaaaafffKKKK.........",
    "..........KKKKfffffaaaaaaaaaaaaaaafffffKKKK..........",
    "............KKKKfffffffaaaaaaafffffffKKKK............",
    ".............KKKKKKfffffffffffffffKKKKKK.............",
    "...............KKKKKKKKfffffffKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
  ] };

  const crown = { x: 14, y: 1, rows: [
    "............h..............",
    "...........hhh.............",
    "...........hhhh............",
    "..........hhfhhh...........",
    ".........hhhffhh...........",
    ".........hhfffihh..........",
    "........hhhffafihhhhhhhhhh.",
    "......hhhhffaaaihhhhffffhh.",
    "....hhhfffffKKKfiffffffhh..",
    "..hfffaaaaKKKKKKKfaaaffhh..",
    "..hhfffaaKKKKKKKKKaaafhh...",
    "...hhfffKKKKKKKKKKKafhhh...",
    "...hhfffKKKKKgggKKKafhh....",
    "....hhffKKKKgggggKKfhhhh...",
    "....hfffaKKgggggggaafhhh...",
    "...hffaaaaKKgggggaaaaffhh..",
    "..hffaaaafffKgggfffaaaffh..",
    ".hffffffffffaaaafffffffffh.",
    "hhhhhiiiiiiffaafhhiiiiiiih.",
    "....hiiiiiiffaffhhiiiiiiihh",
    ".........hhhfffhh..........",
    "..........hhhfhh...........",
    "...........hhhhh...........",
    "............hhh............",
    ".............h............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const t = frame % 56;
    const jump = Math.max(0, 1 - ((t - 17) / 8) ** 2);
    const squash = pulse(t, 3, 7, 7, 10) + pulse(t, 24, 26, 27, 32);
    const sx = 1 + .08 * squash, sy = 1 - .1 * squash;
    const y = -Math.round(jump * 4);
    stretch(berry, 24, 48, sx, sy, 0, y);
    const turn = 2 * pulse(t, 9, 18, 18, 26) - 2 * pulse(t, 26, 31, 32, 43);
    stretch(crown, 24, 48, sx, sy, Math.round(turn), y);
    return canvas;
  };
})();
return blueberry_plain_16bit;
},
function(){
const fig_16bit = (() => {
  // いちじく　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1426", P: "#ff8980", O: "#a27644", Y: "#fcea97",
    I: "#eda588", V: "#154336", U: "#8a9d35", L: "#c0c73e",
    f: "#44203f", g: "#862c50", m: "#63214c", r: "#ae4260",
    p: "#c66e80", t: "#fac89b"
  };

  const fruit = { x: -2, y: 3, rows: [
    "..................KKKKKK.........................",
    ".................KKKKKKKKKKK.....................",
    ".................KKUUUUKKKKKK....................",
    ".................KKUUUUUUUUKK....................",
    "................KKKUUUUUUUUKK....................",
    "................KKfUUUUUUUUKKK...................",
    "................KKUUUUUUUUUfKK...................",
    "...............KKKUUUUUUUUOfKK...................",
    "...............KKgUUUUUUUUOfKK...................",
    "...............KKgUUUUUUUUOfKKK..................",
    "..............KKKrUUUUOOOUOffKKK.................",
    "..............KKgrUUUUOOOOOOffKKK................",
    ".............KKKgUUUUOOOOOOOmffKKK...............",
    "...........KKKKgrUUUUOOOOmOOOmffKKK..............",
    "..........KKKKfgOUUppOOOOmmOOOmffKKK.............",
    ".........KKKffgOOpppOOOOrrmmOOmmffKKKK...........",
    "........KKKfmmrOppppOOOOrrmmrOOmmffKKKK..........",
    ".......KKKfmrrOppppmOOOrrrmmmrggmmfffKKK.........",
    "......KKKfmrrOpttprmOOOrrrrmmmrggmmmffKKKK.......",
    ".....KKKfmrrOptttpmOOOrpprrmmmmrggmmmffKKKK......",
    ".....KKfmrrrptttprmrOOrpprrmmmmrrggmmmfffKKK.....",
    "....KKKfrrrptttprmmrOrppprrrmmmmrgggmmmmffKKK....",
    "....KKfgrrrpttprrmmrrrpprrrrmmmmrrgggmmmmffKK....",
    "...KKKgrrrppppprmmrrrrpprrrrmmmmmrgggmmmmmfKKK...",
    "..KKKmgrrrpppprrmmrrrrpprrrrmmmmmrrgggmmmmffKK...",
    "..KKfmrrrppppprmmmrrrppprrrrrmmmmmrggggmmmmfKKK..",
    ".KKKmgrrrttppprmmmrrrpprrrrrrmmmmmrgggggmmmffKK..",
    ".KKfmrrrpttpprrmmrrrrpprrrrrrmmmmmrgggggmmmmfKKK.",
    ".KKfmrrrpttpprrmmrrrrrrrrrrrrrmmmmmrggggmmmmffKK.",
    ".KKmmrrrppppprmmmrrrrrrrrrrrrrmmmmmrgggggmmmmfKKK",
    ".KKmgrrrppppprmmmrrrrrrrrrrrrrmmmmmrppgggmmmmffKK",
    ".KKmggrrpppprrmmmrrrprrrrrIIrrmmmmmrppgggmmmmffKK",
    "KKKmggrrpppprrmmmrrrprrrrrIIrrmmmmrrrggggmmmmffKK",
    "KKmmggrrpppprrrmmmrrrprrrrrrrrmmmmrrrggggmmmmffKK",
    "KKmmmgrrrpppprrmmmrrrprrrrrrrrmmmmrrggggggmmmffKK",
    "KKmmmgrrrrppprrmmmrrrprrrrrrrmmmmmrrggggggmmmffKK",
    "KKfmmggrrrrrpprmmmrrrrrrrrrrrmmmmrrgggggggmmmffKK",
    "KKfmmgggrrrrrprrmmrrrrrrrrrrrmmmmrrggggggmmmmffKK",
    "KKKfmmgggrrrrrrrmmmrrrrrrrrrrmmmrrgggggggmmmffKKK",
    ".KKffmgggggrrrrrrmmmrrrrrrrrrmmmrrggggggmmmfffKK.",
    ".KKKfmmgggggrrrrrrmmrrrrrrrrrmmrrggggggmmmmffKKK.",
    "..KKKfmmmggggrrrrrrrmrrrrrrrrmmrrgggggmmmmfffKK..",
    "...KKKmmmmmggggrrrrrrrrrrrrrmmrrggggggmmmfffKKK..",
    "....KKfmmmmmmggggggrrrrrKrrrmmgggggggmmmffffKK...",
    "....KKKffmmmmmmggggggggKPKrgmggggggmmmmffffKKK...",
    ".....KKKKfffmmmmmmmgggKPPPKggggggmmmmffffKKKK....",
    "......KKKKKfffmmmmmmmKPPPPPKggmmmmmffffKKKKK.....",
    "........KKKKKffffmmmKKKKKKKKKmmmmffffKKKKK.......",
    "..........KKKKKffffffffffffffffffffKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const stem = { x: 13, y: -2, rows: [
    ".....KKK.....",
    "...KKKKKK....",
    ".KKKKKVKKK...",
    "KKKKYYYUKKK..",
    "KKVULLUUVKKK.",
    "KKVULLUUVVKK.",
    "KKKULLLUUVKK.",
    ".KKVULLUUVKK.",
    ".KKVULLUUVKKK",
    ".KKVULLUUVVKK",
    ".KKKVVVVVVVKK",
    "..KKVVVVVVVKK",
    "..KKKKKVVVVKK",
    "...KKKKKKKKKK",
    "......KKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const t0 = t * Math.PI / 28;
    const dx = Math.sin(t0);
    bend(fruit, (j, y) => 2 * dx * Math.max(0, 1 - y / 40));
    bend(stem, (j, y) => 2 * dx + Math.sin(t0 - .6) * (9 - y) / 7);
    return canvas;
  };
})();
return fig_16bit;
},
function(){
const plum_16bit = (() => {
  // すもも　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", E: "#881337", R: "#f23336",
    P: "#ff7761", H: "#792e22", J: "#ae4621", O: "#fa5c30",
    T: "#ff9e33", I: "#ffd18b", F: "#fff3bc", m: "#581034",
    r: "#ba1839", p: "#ff6576"
  };

  const skin = { x: -2, y: 5, rows: [
    "..................KKKKKKKKKKKKKKKK....................",
    "................KKKKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKmmmmmmmEEEEEEEKKKKKKKK.............",
    "............KKKKKmEEEERRRRRROOOOOOrrKKKKKKK...........",
    "..........KKKKKmErrrOOOOOOOOTTTTTTOOrEmmKKKK..........",
    ".........KKKKmrrrOOOOTTTTTTTTTTTTTTTOrrEEmKKK.........",
    "........KKKmErrOOOOTTTTTTTTTTTTTTTTTTOOrEEEKKK........",
    ".......KKKmErrOOOTTTTTTTTTTTTTTTTTTTTTTOOEEEKKK.......",
    "......KKKmErROOTTTTTTTTTTTTTTTTTTTTTTTTTOOrEEKKK......",
    "......KKmEEROOTTTTTTTTTTTTTOOOOOOTTTTTTOOORrEmKKK.....",
    ".....KKKmErROOOOTTTTTTTTOOOOOOOOOOOOOOOOOORRrEmKKK....",
    "....KKKmErROOOOOOOTTTOOOOOOOOOOOOOOOOOOOOORRREEmKKK...",
    "...KKKmErROOOOOOOOOOOOOOOOOORRRRROOOOOOOOORRRrEEmKK...",
    "..KKKmErROOOOPPPPPPPOOOOORRRRRRRRRRRRRROOORRRREEmKKK..",
    "..KKmEErROOOPPPPPPPOOOOORRRRRRRRRRRRRRRRRRRRRRrEEmKK..",
    "..KKmErRROOPPPPPPPPOOOORRRRRRRRRRRRRRRRRRRRRRRrEEmKK..",
    ".KKKEERRROPPPPPPPPOOORRRRRRRRRRRRRRRRRRRRRRRRRREEmKKK.",
    ".KKmErRRROPPPPPPPOOORRRRRRRRRRRRRRRRRRRRRRRRRRRrEmmKK.",
    ".KKmERRRRPPPPPPPOOORRRRRRRRRRRRRRRRRRRRRRRRRRrrrEEmKK.",
    ".KKmrRRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrEEmKKK",
    ".KKErRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrEEmmKK",
    "KKKrRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrEEEmmKK",
    "KKmrRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrEEEmmKK",
    "KKEERRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrEEEmmKK",
    "KKERRRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrrEEEmmKK",
    "KKmRRRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrrEEmmmKK",
    "KKKERRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrrEEmmmKK",
    ".KKmERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrrEEEmmKKK",
    ".KKmEErRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrrEEEmmKK.",
    ".KKmmEErRRRRIIRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrrrEEEmmKK.",
    ".KKKmEErrRRRIIRRRRRRRRRRRRRRRRRRRRRRrrrrrrrrrEEEmmmKK.",
    "..KKmmEErrrRRRRRRRRRRRRRRRRRRRRRRRRrrrrrrrrrEEEEmmmKK.",
    "..KKKmEErrrrRRRRRRRRRRRRRRRRRRRRRRrrrrrrrrrEEEEEmmmKK.",
    "...KKmmEErrrrrRRRRRRRRRRRRRRRRRRrrrrrrrrrrrEEEEmmmKKK.",
    "...KKKmmEErrrrrRRRRRRRRRRRRRrrrrrrrrrrrpprEEEEmmmmKK..",
    "....KKKmmEEErrrrrRRRRrrrrrrrrrrrrrrrrrpppEEEEmmmmKKK..",
    ".....KKmmEEEErrrrrrrrrrrrrrrrrrrrrrrppppEEEEEmmmKKK...",
    ".....KKKmmEEEEErrrrrrrrrrrrrrrrrrrrppppEEEEEmmmKKK....",
    "......KKKmmEEEEErrrrrrrrrrrrrrrrrrpppEEEEEEmmmmKK.....",
    ".......KKKmmmEEEEErrrrrrrrrrrrrrrrppEEEEEEmmmmKKK.....",
    "........KKKmmmmEEEEEErrrrrrrrrrrrEEEEEEEEmmmmKKK......",
    ".........KKKKmmmmEEEEEEEEEErrrrEEEEEEEEmmmmKKKK.......",
    "..........KKKKmmmmmEEEEEEEEEEEEEEEEEEmmmmmKKKK........",
    "............KKKmmmmmmmEEEEEEEEEEEEmmmmmmKKKK..........",
    ".............KKKKmmmmmmmmmmmEEEEmmmmmmmKKKK...........",
    "..............KKKKKKKmmmmmmmmmmmmmmmmKKKK.............",
    "................KKKKKKKKKmmmmmmmKKKKKKKK..............",
    "....................KKKKKKKKKKKKKKKKKK................",
    "........................KKKKKKKKK....................."
  ] };

  const furrow = { x: 19, y: 10, rows: [
    "............EEE",
    "..mmmmmmmmmEEE.",
    "EEEmmmmmmmEEE..",
    ".EEEEmmmmEEE...",
    "...EEEEmEEE....",
    ".....EEEEE.....",
    "......EEEE.....",
    ".....EEEE......",
    ".....EEEE......",
    ".....EEEE......",
    "....EEEE.......",
    "....EEEE.......",
    "..P.EEEE.......",
    "..P.EEE........",
    "..P.EEE........",
    "..P.EEE........",
    ".P..EEE........",
    ".P..EEE........",
    ".P.EEEE........",
    ".P.EEE.........",
    ".P.EEE.........",
    ".P.EEE.........",
    ".P.EEE.........",
    "..PEEE.........",
    "..PEEE.........",
    "..P.EE.........",
    "..P.EEE........",
    "....EEE........",
    "....EEE........",
    ".....Er........",
    ".....Err.......",
    ".....Err.......",
    ".....EErr......",
    "......Err......",
    "......Errr.....",
    ".......rrr.....",
    "........rrr....",
    "..........r...."
  ] };

  const twig = { x: 22, y: -1, rows: [
    "........KK....",
    ".......KHHKKK.",
    "......KHHIIIHK",
    ".....KHHJIIIHK",
    "....KHHJJJHHHK",
    "...KHHJJJHHHHK",
    "..KHHHJJHKKKK.",
    "..KHHJJJK.....",
    ".KHHJJJHK.....",
    ".KHJJJHK......",
    ".KHJJHHK......",
    "KHHHHHK.......",
    "KHHHHHK.......",
    ".KKHHK........",
    "...KK........."
  ] };

  const fleck = { x: 8, y: 17, rows: [
    "......FF",
    ".....FFF",
    "..WWWWW.",
    "..WWWWW.",
    "..WWWWW.",
    ".FWWWWW.",
    "FFF.....",
    "FF......",
    "........",
    "III.....",
    "III....."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = Math.sin(t * Math.PI / 28);
    const dx = Math.round(phase * 2);
    paint(skin, dx);
    bend(furrow, (j, y) => dx + Math.round(phase * (4 - Math.abs(y - 24) * .16)));
    paint(twig, dx * 2);
    paint(fleck, Math.round(phase));
    return canvas;
  };
})();
return plum_16bit;
},
function(){
const lettuce_16bit = (() => {
  // レタス　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#d5f462", I: "#ddd676", F: "#fff9ad",
    V: "#12482e", N: "#278d2e", U: "#57ba27", L: "#98df3e"
  };

  const heart = { x: 0, y: -2, rows: [
    "...................KKKKKKKKK.......................",
    "..................KKKKKKKKKKK......................",
    "................KKKKVVVVVVVKKKKKKKKKKK.............",
    "..............KKKKKVVUUUUUUUKKKKKKKKKKK............",
    "..........KKKKKKKUUULLLLLUUUUUUUKKVVVKKK...........",
    ".........KKKKKKULLYYYYYYYYLLLUUUUUVVVVKKK..........",
    ".........KKVVULYYYYYYYYYYYYLLLLUUUUUVVVKK..........",
    "........KKKUUUUUUUUYYFFFFFFYYLLLLUUUUUVKKKKK.......",
    ".......KKKVLLLLLLLUYYFFFFFFFYYLUUUUUUUUUKKKKKKKK...",
    "......KKKLULLLLLLUUYYFFFFFFFFYYUUUUUUUUUVVVKKKKKK..",
    "......KKLLLLLLLLUUUYFFFFFFFFFYYUUUUUUUUUVVVVVVVKK..",
    ".....KKKLLLLLUUUUUUYFFFFFYYFFFYYUUUUUUUUUVVVUVVKK..",
    ".KKKKKKLLLUUUUUUYYYYFFFFFYYYYYYYLLUUUUUUUUVUUUVKK..",
    "KKKKKKUUULUUYYYYYYYFFFFFYYYYYYYLLLLLUUUUUUUUUUVKKK.",
    "KKUUUULLLLUUYYYYYYFFFFFFYYYYYYYLLLLLUUUUUUUUUUUVKK.",
    "KKULLLLLLLUUYYYYYFFFFFYYYYYYYYLLLLLLUUUUUUUUUUUVKK.",
    "KKUULLLLLLUYYYYYFFFFYYYYYYYYYYLLLLLYYUUYUUUUUUUUKK.",
    "KKVUULLLLUUYYYYFFYYYYYYYYYYYYLLLLLLYLYYYUUUUUUUUKKK",
    "KKVUUULUUUUYYYYYYYYYYYYYYYYYYLLLLLYYYYYYUUUUUUUUUKK",
    "KKVUUUUUUUUUYYYYYYYYYYYYYYLLLLLLLLYYYYYYUUUUUUUUUKK",
    "KKVUUUUUUUUUUYYYYYYYYYLLLLLLLLLLLYYYYYYYUUUUUUUUKKK",
    "KKVUUUUUUUUUUYYYYYYYYLLLYYLLLLLLYYYYYYYYUUUUUUUUKKK",
    "KKVUUUUUUUUUUYYYYYYYYLYYYYYYYLLYYYYYYYYYUUUUUUUVVKK",
    "KKKUUUUUUUUUUUYYYYYYLYYYYYYYYYYYYYYYYYYUUUUUUUUVVKK",
    ".KKUUUUUUUUUUUYYYYYLYYYYYYYYYYYYYYYYYYYUUUUUUUUVVKK",
    ".KKUUUUUUUUUUUUYYYYYYYYYYYYYYYYYYYYYYYYUUUUUUUVVVKK",
    ".KKUULUUUUUUUUUYYYYYYYYYYYYYYYYYYYYYYYYUUUUUUUVVVKK",
    ".KKUULLLLLUUUUUYYYYYYYYYYYYYYYYYYYYYYYYUUUUUUUVVKKK",
    ".KKVUULLLLYYYYYYYYYYYYYYYYYYYYYYYYYYYYYUUUUUUVVVKK.",
    ".KKVUULLLLLYYYYYYYYYYYYYYYYYYYYYYYYYYYUUUUUUUVVKKK.",
    ".KKVUUULLLLLYYYYYYYYYYYYYYYYYYYYYYYYUUUUUUUUUVVKK..",
    ".KKKUUUULLLLLYYYYYYYYYYYYYYYYYYYYYYUUUUUUUUUUVVKK..",
    "..KKVUUULLLLLLLYYYYYYYYYYYYYYYYYYUUUUUUUUUUUVVKKK..",
    "..KKKUUUULLLLLLLLYYYYYYYYYYYYYYYUUUUUUUUUUUUVVKK...",
    "...KKKUUUUULLLLLLLYYYYYYYYYYYYUUUUUUUUUUUUUVVVKK...",
    "....KKUUUUUULLLLLLYYYYYYYYYYYLLLLUUUUUUUUUUVVKKK...",
    "....KKKUUUUUUULLLLLYYYYYYYYLLLLUUUUUUUUUUUVVVKK....",
    ".....KKKUUUUUUUULLLLLLLLLLLLLUUUUUUUUUUUUVVVKKK....",
    "......KKKUUUUUUUUUUULLLLLUUUUUUUUUUUUUUUVVVVKK.....",
    ".......KKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVKKK.....",
    ".......KKKVUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVVKKK......",
    "........KKKVUUUUUIIIIIIIIIIIIIIIUUUUUVVVVKKK.......",
    ".........KKKVUUUUIIIIIIIIIIIIIIIUUUUVVVVKKK........",
    "..........KKVVVUUUIIFFFFFIIIIIIIUUVVVVVKKK.........",
    "..........KKKVVVVUIIFFFFFFFFFFIIVVVVVVKKK..........",
    "...........KKKVVVVIIIFFFFFFFFFIVVVVVVKKK...........",
    "............KKKKVVIIIFFFFFFFFIIVVVVVKKK............",
    ".............KKKKVVIIIFFFFFFFIIVVVKKKK.............",
    "...............KKKKIIIFFFFFFIIIKKKKKK..............",
    "................KKKKIIIFFFFFIIKKKKK................",
    "..................KKKIIFFFIIIIKK...................",
    "...................KKKIIIIIIIKKK...................",
    "....................KKKKKKKKKKK....................",
    ".....................KKKKKKKKK....................."
  ] };

  const rightLeaf = { x: 20, y: 12, rows: [
    "......................KKKKKK.....",
    ".....................KVVVVVVK....",
    "....................KVVNNNNVVK...",
    "....................KVNLLNNNVVK..",
    "...................KVVLLLLLNNVK..",
    "...................KVNLLLLLLLNVK.",
    "..................KVVLLLLLLLUNVK.",
    ".................KVVNLLLLLUUNVK..",
    "............KKKKKKVNLLLLLUUUNVK..",
    "...........KVVLLLVVNLLLLUUUNVK...",
    "...........KVVLLLLLLLLLLUUUNVVK..",
    "...........KVULLLLLLLLLLUUNVVVVK.",
    "..........KVVLLLLLLLLLLUUUUNNVVVK",
    "..........KVVLLLUUULLLLUUUUUUUNVK",
    "..........KVULLUUUUUULUUUUUUUNNVK",
    "..........KVULLUUUUULLUUUUUUUNVVK",
    ".........KVNLLUUUUULLUUUNUUUNNVK.",
    ".........KVULUUUUUULLUUNNNNNNVVK.",
    ".........KVUUUUUUULLLUUNNNNVVVVK.",
    "........KVUUUUUUULLLLUUNNVVVVVK..",
    ".......KVVUUUUUULLLLUUUNNVVVVK...",
    ".......KVUUUUULLLLLLUUNNNVVKK....",
    "......KVNUUUULLLLLLUUUNNNVVK.....",
    ".....KVVUUUULLLLLLUUUNNNNVVK.....",
    "....KVVNUULLLLLLUUUUNNNNNVVK.....",
    "...KVVNUULLLLYYLLLLLNNNNNVVK.....",
    "..KVVNUUULLLYYYLLLNNNNNNNVVK.....",
    "..KVVNUULLLYYYLLNNNNNNNNVVVK.....",
    ".KVVNUUULLYYYLNNVNNNNNVVVVK......",
    "KVVNNUULLYYYUUNNVVVNVVVVVK.......",
    ".KVVUUULYYYUUNNVVVVVVVVVK........",
    "..KVVNLYYYLNNNNVVKKKVVVK.........",
    "...KVNLYYLNNNNVVVK..KKK..........",
    "....KLLLLNVVVVVVK................",
    ".....KVVVVVVVVVK.................",
    "......KKKKKKKKK.................."
  ] };

  const leftLeaf = { x: -1, y: 11, rows: [
    "......KK.......................",
    "...KKKVVKK.....................",
    ".KKVVLLLVVK....................",
    "KVLLLLLLLVVKK...KKK............",
    "KNNLLLLLLLLVVKKKVVVK...........",
    "KNNLLLLLLLLLVVULLLNVK..........",
    "KVNNLLLLLLLLLLLLLLLNVK.........",
    "KVNNUUUUULLLLLLLLLLLVVK........",
    ".KVNNUUUULLLLLLLLLLLUVVK.......",
    "..KVNNUUUULLLLULLLLLLVVK.......",
    "...KKVNUUULLUUUUULLUNVVK.......",
    "..KVVNNNUUUUUUUUUUUUNVK........",
    ".KVVNNUUUUUUUUULLLUUVVK........",
    ".KVNUUUULLLULLLLLLUNVVK........",
    ".KVNULLLLLLUULLLLLUNVVVKK......",
    ".KVNULLLLLLLYYYYLLUUUNVVVK.....",
    "KVNUULLLLLLLUYYYYLUUUUNNVVK....",
    "KVNUULLLLLLLLYYYYLUUUUUUNVVK...",
    "KVVNNUUUUUUULLYYYYUUUUUUUVK....",
    ".KVVNNNUUUUUULYYYYLLUUUUVVK....",
    "..KVVVNNUUULLLUYYYYLLLUVVK.....",
    "...KVVNNUUULLLLYYYYLLLVVK......",
    "...KVVNNUULLLLLLYYYYLLNVVK.....",
    "...KVNNUUULLLLLLYYYYYNNNVVK....",
    "...KVNNUUUUUUULLLYYYYUNNNVVK...",
    "...KVNNUUUUUUUUUUYYYYYUNNNVK...",
    "...KVVNNNNNNNUUUUUYFYYYUNNNVK..",
    "...KVVNNNNNNNNUUUUYYFYYYUNNNVK.",
    "....KVVNNNNNNNNUUUUYYFYYUUNNVVK",
    ".....KVNNNNNNNNNUUUYYFYYYUNVVVK",
    ".....KVVVVVVVNNNNUUUYYFYYUNVVK.",
    "......KVVVVVVVNNNNUUUYYFYLNVVK.",
    ".......KKKKKVVVNNNNNUUYYYYNVK..",
    "............KVVVNNNNNNNUYYVVK..",
    ".............KKVVVVVVNNNNYVK...",
    "...............KVVVVVVVVVVVK...",
    "................KKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    paint(heart);
    const fan = (part, wave) => {
      bend(part, (j, y) => wave * Math.max(0, 45 - y) / 18);
    };
    fan(rightLeaf, Math.sin(a * 2 - 1) * .9);
    fan(leftLeaf, Math.sin(a * 2 + .7));
    return canvas;
  };
})();
return lettuce_16bit;
},
function(){
const asparagus_16bit = (() => {
  // アスパラガス　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#6e4972", Y: "#f1fb80", F: "#fff2ce",
    V: "#12482e", N: "#348331", U: "#5ba732", L: "#9ed146"
  };

  const stalk = { x: -2, y: 12, rows: [
    "..................................KKKK......",
    "...............................KKKKKKKK.....",
    ".............................KKKKKKVVKKKK...",
    "............................KKKKVNNNVVKKKK..",
    "...........................KKKVVUUNNNNNNKK..",
    ".........................KKKKVNULUUUNNNVKK..",
    "........................KKKKVULLLLUUUUNVKKK.",
    ".......................KKKVVULLLLLUUUNVVVKKK",
    "...................KKKKKKVNULLLLLUUUNNVVVVKK",
    "..................KKKKKKVNLLLLLLUUUNNVVVVKKK",
    "..................KKNKKVULLLLLLVUUNNNVVVKKK.",
    "..................KKNNNLLLLLLVLUUUNNVVVKKK..",
    ".................KKKNNNLLLLVLLVUUNNVVVKKK...",
    "................KKKNNNNLLLVLLLUUNNVVVKKK....",
    "...............KKKNNNNNNLLVLLVUNNVVVKKK.....",
    "..............KKKNNNNNNLLUVLLUNNVVVKKK......",
    ".............KKKNNNNNNLUUUVLVNNNVVKKK.......",
    "........KKK.KKKNLLYNNLUUUUVVNNNVVKKK........",
    ".......KKKKKKKNLLYYYLUUUUUVVNNVVKKK.........",
    ".......KKVKKKNLLYYYLUUUUUUVNNVVKKK..........",
    ".......KKNVVNLLYYYLUUUUUUNNNVVKKK...........",
    "......KKKNNVVVYYYLUUUUUUNNNVVKKK............",
    "......KKVNNNNVVYLUUUUUUNNNVVKKK.............",
    "......KKVNNNNNVLUUUVVLLVVVVVKK..............",
    "......KKVNNNNNVUUULLLLVVNVVKKK..............",
    ".....KKKLLNNNVVUUULLLVVNVVKKK...............",
    "....KKKLLYYYNVVUULLLVVNVVKKK................",
    "...KKKLLYYYLLUUUULVVVNVVKKK.................",
    "..KKKLLYYYLLUUUULNVVNVVKKK..................",
    ".KKKLLYYYLLUUUUUNVVNVVKKK...................",
    "KKKLLLYYLLUUUUUNNVNVVKKK....................",
    "KKYYYYLLLUUUUUNNNNVVKKK.....................",
    "KKKYYYYLUUUUUNNNNVVKKK......................",
    ".KKYFFYYUUUUNNNNVVKKK.......................",
    ".KKKFFFYYUUNNNVVVKKK........................",
    "..KKYFFFYYNNNVVVKKK.........................",
    "..KKKYFFFYYNVVVKKK..........................",
    "...KKYYFFFYYVVKKK...........................",
    "...KKKYYFFYYVKKK............................",
    "....KKKKYYYVKKK.............................",
    ".....KKKKKKKKK..............................",
    ".......KKKKKK..............................."
  ] };

  const bud = { x: 26, y: -1, rows: [
    ".....................KKKK.",
    ".................KKKKVVVVK",
    "................KVVVVLLBBK",
    "...............KVVLLLBBBBK",
    "..............KVVLLLLBBBVK",
    "............KKVLLLLLLNBBVK",
    ".........KKKVVLLLLLLLNBNVK",
    "........KVNNNUNNNLLLNNNVVK",
    "........KVNLUUNNNNNNNNNVVK",
    ".......KVUULUUNNNNUNNNVVK.",
    ".....KKKVULLUUNNUUBNNVVVK.",
    "..KKKVVVVULLUUUUBBBVVVVK..",
    ".KVVNNVVNLLUUUBBBBNVVVVK..",
    ".KVVLNNNNUUUUUUBBBNVVVK...",
    ".KVNLUVNNUUUUUVUBNNVVVK...",
    ".KVULUVVNUUUUVVVNNNVVK....",
    "KVNLLLUVNUUNNVVVVVVVVK....",
    "KVULLLUVVNNNUVVVVVVKK.....",
    "KVVULLUUVVVUUVVVKKK.......",
    ".KVVUUUUVVUUUVVVK.........",
    "..KVVVUUVUUUUVVK..........",
    "...KVVVUUUUUVVVK..........",
    "....KVVVVUVVVVK...........",
    ".....KVVVVVKKK............",
    "......KKKVK...............",
    ".........K................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const phase = t * Math.PI / 26;
    bend(stalk, (j, y) => 2 * Math.sin(phase) * Math.max(0, (48 - y) / 33));
    bend(bud, (j, y) => 2 * Math.sin(phase) + (18 - y) * Math.sin(phase - .7) / 10);
    return canvas;
  };
})();
return asparagus_16bit;
},
function(){
const okra_16bit = (() => {
  // オクラ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#aed94a", I: "#ddd97d", F: "#f9f3ab",
    V: "#154527", N: "#1a7231", U: "#369833", L: "#79c439"
  };

  const pod = { x: -2, y: -2, rows: [
    "...................................................KKKK.",
    ".................................................KKKKKKK",
    "...............................................KKKKKVVKK",
    ".............................................KKKKKVVNVKK",
    "...........................................KKKKKVVUNVKKK",
    ".........................................KKKKKVVUUNNVKK.",
    ".......................................KKKKKVVUUUUNVKKK.",
    ".....................................KKKKKVVULLUUNNVKK..",
    "....................................KKKKVVULLLUUUNVKKK..",
    "...................................KKKVVULLLLUUUNNVKK...",
    ".................................KKKKVNLLLLLUUUUNVKKK...",
    "................................KKKKVULLLLLUUUUNVVKK....",
    "...............................KKKVVLLLLLUUUUUUNVKKK....",
    ".............................KKKKVNLYYLLUUUUUUNVVKK.....",
    "............................KKKKVNYYYYLUUUUUUNNVKKK.....",
    "..........................KKKKVVNYYYYLUUUUUUNNVVKK......",
    ".........................KKKKVNUYYYLLUUUUUUNNNVKKK......",
    "........................KKKVVNYYYYLLUUUUUUNNNVVKK.......",
    "......................KKKKVNNYYYYLLUUUUUUNNNVVKKK.......",
    ".....................KKKKVNYYYYLLLUUUUUUNNNVVKKK........",
    "...................KKKKVVNYYYYLLLUUUUUUNNNNVKKK.........",
    ".................KKKKKVNNYYYLLLUUUUUUUNNNNVVKK..........",
    "...............KKKKKVVNYYYYLLLUUUUUUUUNNNVVKKK..........",
    ".............KKKKKVVUUYYYYLLLUUUUUUUUNNNVVKKK...........",
    "...........KKKKKVVUULLYYLLLLUUUUUUUUNNNVVVKK............",
    ".........KKKKKVVNULLLLLLLLLUUUUUUUUNNNNVVKKK............",
    "........KKKKVVNUULLLLLLLLLUUUUUUUUNNNNVVKKK.............",
    ".......KKKVVNNULLLLLLLLLLUUUUUUUUNNNNVVVKK..............",
    "......KKKVNNNNNNLLLLLLLLUUUUUUUUNNNNVVVKKK..............",
    "......KKNNNNUUUNNLLLLLUUUUUUUUUNNNNVVVKKK...............",
    ".....KKKNUUULLLUNNLLLUUUUUUUUUNNNNNVVKKK................",
    ".....KKNULLLLLLLUNNLUUUUUUUUUNNNNNVVVKK.................",
    "....KKKULLLLLLLLUUNNUUUUUUUUNNNNNVVVKKK.................",
    "....KKNULLLLLLLLLUUNNUUUUUUNNNNNVVVKKK..................",
    "...KKKULLLLLLLLLLUUUNNUUUUNNNNNVVVKKK...................",
    "...KKULLLLLLLLLLUUUUNNUUUUNNNNVVVKKK....................",
    "...KKNUULLLLLLUUUUUUUNNUUNNNNVVVKKK.....................",
    "...KKNNUUULLUUUUUUUUUNNUNNNNVVVKKK......................",
    "...KKKNLUNUUUUUUUUUUUNNNNNNVVVKKK.......................",
    "...KKNLLLUUNNUUUUUUUUNNNNNVVVKKK........................",
    "..KKKNLLLUUUNNNUUUUUUUNNNVVVKKK.........................",
    "..KKNLLLLLUUUNNUUUUUUUNNVVVKKK..........................",
    "..KKNLLLLLUUUNNNUUUUUNNNVVKKK...........................",
    ".KKKLLLLLUUUUNNNUUUUNNNVVKKK............................",
    ".KKNLLLLLUUUUUNNUUUUNNVVKKK.............................",
    "KKKLLLLLUUUUUUNNUUUNNVVKKK..............................",
    "KKNLLLLLUUUUUUNNNUNNNKKKK...............................",
    "KKIFFFLUUUUUUUNNNNNNKKKK................................",
    "KKKFFFIUUUUUUNNNNNNKKK..................................",
    ".KKIIIIIIUUUNNNKKKKKK...................................",
    ".KKKIIIIIIUNNNKKKKKK....................................",
    "..KKIIIIIIINKKKK........................................",
    "..KKKNIIIIIKKKK.........................................",
    "...KKKKNIIKKK...........................................",
    "....KKKKKKKK............................................",
    "......KKKKK............................................."
  ] };

  const ridges = { x: 4, y: 8, rows: [
    ".......................................L",
    "......................................L.",
    "....................................LL..",
    "...................................LL.V.",
    "..................................LL.VV.",
    ".................................LL.VV..",
    "...............................LLL..VV..",
    ".............................ULLLL.VV...",
    "...........................UULLLL.VVV...",
    ".........................YUULLLL.VVV....",
    ".......................YYULLLLL.VVVV....",
    ".....................YYUULLLLL..VVV.....",
    "...................UYYUULLLLL..VVVV.....",
    "..................YYYUULLLLL..VVVV......",
    "................YYYUUULLYLL..VVVVV......",
    "..............YYYYUUULLYLL...VVVV.......",
    "............YYYYUUUULLYLL...VVVV........",
    "........YYYYYYYUUUULLYLL...VVVV.........",
    "......YYYYYYYYUUUULLYLL...VVVV..........",
    "......UUUYYYUUUULLLYLL...VVVVV..........",
    ".......UUUUUUUULLLYLL....VVVV...........",
    "........UUUUUULLLYLLL...VVVV............",
    ".........ULLULLLYLLL...VVVV.............",
    ".......LLLLLLLLYLLL...VVVV..............",
    ".....LLLLLLLLLLLLL...VVVV...............",
    "......LLLLLLLLLLL...VVVV................",
    "..NNNN..LLLLLLLL...VVVV.................",
    "...NNNNNNNNLLLL...VVVVV.................",
    "...Y.NNNNNNNL....VVVVV..................",
    "..Y....NNNNN....VVVVV...................",
    "..Y.....NNNNN..VVVVV....................",
    ".Y........NNNN..........................",
    ".Y..........NN..........................",
    "Y.............N........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const turn = Math.sin(t * Math.PI / 30);
    const shift = Math.round(1.6 * turn);
    paint(pod, shift, shift);
    ridges.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = ridges.x + i;
        const delta = Math.round(2 * turn * (46 - x) / 40);
        dot(x + shift + delta, ridges.y + j + shift + delta, row[i]);
      }
    });
    return canvas;
  };
})();
return okra_16bit;
},
function(){
const shiitake_16bit = (() => {
  // しいたけ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#582323", J: "#803624", O: "#a9542e",
    T: "#ce7635", I: "#ffc477", F: "#fff0c3"
  };

  const gills = { x: 0, y: 14, rows: [
    ".....................KKKKKKKKK.....................",
    "..............KKKKKKKOOOOOOOOOKKKKKKK..............",
    "...........KKKOOOOOOOIIIIIIIIIOOOOOOOKKK...........",
    ".........KKOOOIIIIIIIFFFFFFFFFIIIIIIIOOOKK.........",
    ".......KKOOIIIIFFFFFFFFFFFFFFFFFFFFFIIIIOOKK.......",
    ".....KKOOIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIOOKK.....",
    "....KOOIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIOOK....",
    "...KOIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIOK...",
    "..KOIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIOK..",
    ".KHOIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIOHK.",
    ".KOIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIOK.",
    "KHOTTTTTTTTTTTTTTTTFFFFFFFFFFFTTTTTTTTTTTTTTTTTTOHK",
    "KHOIIFFFFFFFOOOOOOOFFFFFFFFFFFOOOOOOOOFFFFFFFFIIOHK",
    "KHHOOOOOOOOOFFFFTTTTFFFFFFFFFTTTTFFFFFOOOOOOOOOOHHK",
    ".KHOIIIFFFTTTTTTFFFOOTFFFFFTOOOFFTTTTTTTTFFFIIIOHK.",
    ".KHHOITTTTFFFFFOOOOTTFOFTFOFTTFOOOOFFFFFFTTTTIOHHK.",
    "..KHHOOIIFFOOOOFFFTFFOFFTFFOFFTTFFFOOOOFFFIIOOHHK..",
    "...KHHHOOOOIFFFFFTFFFOFFTFFFOFFFTTFFFFFOOOOOHHHK...",
    "....KKHHHOOIIIITTFFFOFFFFTFFFOFFFFTTIIIIOOHHHKK....",
    "......KKHHHOOOTIIIIIOFFFFTFFFFOIIIIITOOOHHHKK......",
    "........KKHHHHOOOOOOOIIIITIIIIOOOOOOOHHHHKK........",
    "..........KKKKHHHHHHHOOOOOOOOOHHHHHHHKKKK..........",
    "..............KKKKKKHHHHHHHHHHHKKKKKK..............",
    "....................KKKKKKKKKKK...................."
  ] };

  const stem = { x: 17, y: 19, rows: [
    "............KK......",
    ".........KKKJJK.....",
    "......KKKJJJJJK.....",
    "...KKKJJJJOOOJK.....",
    ".KKJJOOIIIIOOJK.....",
    "KJOIIIIIIIIOOJK.....",
    "KJOIIIIIFIIOOJJK....",
    ".KJIIIIFFIIIOJJK....",
    ".KJOIIIFFIIIOJJK....",
    ".KJOIIFFFIIIOOJK....",
    "..KJIFFFFIIIOOJK....",
    "..KJIFFFFIIIIOJK....",
    "..KJIFFFFIIIIOJJK...",
    "..KJJFFFFIIIIOJJK...",
    "...KJOFFFIIIIOJJK...",
    "...KJOFFFITIIIJJJK..",
    "...KOOFFFITIIIOJJK..",
    "..KJFOFFFIITIIOJJK..",
    "..KJFOFFFIITIIOOJK..",
    "..KJFFOFFIITIIOOJJK.",
    "..KOFFOFFIITIIOOOJK.",
    ".KJOFFOFFIIITIIOOJK.",
    ".KJIFFOFFIIITIIOOOJK",
    ".KOIFFOFFIIIIIIOOOJK",
    "KJOIIIFFFIIIIIIOOJK.",
    "KJJOIIIIIIIIIIIOJK..",
    ".KJJOOIIIIIOOOOJJK..",
    "..KJJJOOOOOJJJJJK...",
    "...KKJJJJJJJJJJK....",
    ".....KKKKKKKKKK....."
  ] };

  const cap = { x: -2, y: -2, rows: [
    "........................KKKKKKKK.......................",
    ".....................KKKKKKKKKKKKKKKKK.................",
    "..................KKKKKKKHHHHHHKKKKKKKKK...............",
    "................KKKKKKHHJJJJJJJJJJJJJKKKKK.............",
    "...............KKKKHHHJOOOOOOOOOOOOJJJJKKKKK...........",
    ".............KKKKHHJJOOOTTTTTTOOOOOOOJJJHKKKKK.........",
    "............KKKKHJJOOOTTTTTTTTTTTTTTOOOJJJHKKKK........",
    "...........KKKHJJOOTTTTIITTTTTTTTTTTTTOOOJJHHKKK.......",
    ".........KKKKHJOOTTIIIIITTTTTTTTTTTTTTTOOOOJJHKKK......",
    "........KKKKJOOTTIIIIIITTTIIIIITTTTTTTTTTOOOOJHKK......",
    ".......KKKJJOOTTIIIIIITTTTIIIIIOOOOOOTTTTTOOOOJKKK.....",
    "......KKKJJOOTTIIIIIITTTTTOOOOOOOOOOOOOOOOOOOOJHKKK....",
    "......KKJJJOTTIIIIIITTTOOOOOOOOOOOOOOOOOOOOOOOOJHKKK...",
    ".....KKKJJOOTIIIIIITTTOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK...",
    "....KKKJJOOTIIIITTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOJJKKK..",
    "....KKHJOOTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOTTTOOOJJHKK..",
    "...KKKJJOTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOTTTOOOJJJKKK.",
    "..KKKHJOTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHKK.",
    "..KKHJOOTTTTTTTOOOOOOOOOOOJJOOOOOOOOOOOOOOOOOOOJJJJHKK.",
    ".KKKHJOOTTTTOOOOOOOOOOOOJJJJOOOOOOOOOHOOOOOOOOJJJJJJKKK",
    ".KKHJJOOOTTOOOOOOOOOOOOJJJJOOOOOOOOHHOOOOOOOOOJJJJJJHKK",
    ".KKHJOOOOTTOOOOOOOOOOOOJJOOOOOOOOHHOOOOOOOOJJJJJJJJJHKK",
    ".KKHJOOOOTOOOOOOOOTTTOOOOOOOOOOHHOOOOJJJJJJJJJJJJJJHHKK",
    ".KKJJOOOOOOOOOOOOOTTTOOOOOOOOOOOOJJJJJJJJJJJJJJJJHHHKKK",
    "KKKJJOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHHHHHHHHHHKK.",
    "KKHJOOOOTTTOOOOOOOOOOOOOOOOOOJJJJJJHHHHHHHHHHHHHHHHKKK.",
    "KKHJOOOOTTTTTOOOOOOOOOOOOOOJJJJHHHHHHHHHKKKKKKKKKKKKK..",
    "KKJJJOOOOOTTTOOOOOOOOOOOOJJHHHHHHHHKKKKKKKKKKKKKKKKK...",
    "KKJJJOOOOOOOOOOOOOOOOOJJJHHHHHHKKKKKKKKKK..............",
    "KKHJJJOOOOOOOOOOOOOJJJJHHHHHHKKKKKKK...................",
    "KKKHJJJJJJOOOOOJJJJJHHHHHHKKKKKK.......................",
    ".KKHJJJJJJJJJJJJJJHHHHHHKKKKKK.........................",
    ".KKKHJJJJJJHHHHHHHHHHKKKKKK............................",
    "..KKHHHHHHHHHHHHHKKKKKKKK..............................",
    "..KKKHHHHHHHHKKKKKKKKK.................................",
    "...KKKKKKKKKKKKKKK.....................................",
    "....KKKKKKKKKK........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round(2 * Math.sin(a));
    paint(gills);
    paint(stem);
    paint(cap, 0, y);
    return canvas;
  };
})();
return shiitake_16bit;
},
function(){
const bagel_16bit = (() => {
  // ベーグル　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", H: "#792e22", J: "#ae4621", O: "#da611b",
    T: "#ef872c", G: "#ffab43", I: "#ffca76", F: "#ffeaad"
  };

  const bread = { x: -2, y: -2, rows: [
    "..................KKKKKKKKKKKKKK.......................",
    "..............KKKKKKKKKKKKKKKKKKKKKKK..................",
    "...........KKKKKKKKGGGGGGGTTTOOKKKKKKKKK...............",
    "..........KKKKKGGGGGGGGGGGGGGGTTTTOOKKKKKKK............",
    "........KKKKGGGGGGGGGGGGIIIIIIGGGTTTTOOKKKKK...........",
    ".......KKKKGGGGGGGIIIIIIIIIIIIIIGGTTTTTOOOKKKK.........",
    "......KKKGGGGGGGIIIIIIIIIIIIIIIIIIIGTTTTOOOKKKK........",
    ".....KKKGGGGGGIIIIIIIIGGGGGGGIIIIIIIITTTTTOOOKKK.......",
    "....KKKGGGGGIIIIIIFFIGGGGGGGGGGGGGGGGGTTTTTOOOKKK......",
    "....KKGGGGIIIIFFFFFGGGGGGGGGGIIIIGGGGGGTTTTTOOOKKK.....",
    "...KKKGGIIIIFFFFFFGGGGGGGGGGGIIIIGGGGGGTTTTTTOOOKKK....",
    "...KKGGIIIIFFFFFFGGGGGGGGGGGGGGGGGGGGGGGTTTTTTOOOKKK...",
    "..KKKGGIIIFFFFFFIGGGGGGGGOOOOOGGGGGGGGGGTTTTTTOOOOKK...",
    "..KKGGIIIIFFFFFIGGGGGGOOOOOOOOOOOGGGGGGGGTTTTTTOOOKKK..",
    ".KKKGGIIIFFFFFIGGGGGGOOOOJJJJJOOOOGGGGGGGTTTTTTOOOOKK..",
    ".KKTGIIIFFFFFIIGGGGGOOOJJJJJJJJJOOOGGGGGGTTTTTTOOOOKKK.",
    ".KKTIIIFFFFIIIGGIIGOOOJJJJJJJJJJJOOGGGGGGTTTTTTTOOOJKK.",
    ".KKTIIIIIIIIIGGGIIGOOJJJJHHHHHJJJJOGGGGGGTTTTTTTOOOOKK.",
    "KKKIIIIIIIIIGGGGIIOOJJJHHHHHHHHHJJJOGGGGTTTTTTTTOOOOKK.",
    "KKTIIIIIIIIGGGGIIIOOJJHHHHKKKHHHHJJOGGGGTTTTTTTTOOOOKKK",
    "KKIIIIIIIIGGGGGIIGOJJHHKKK...KKKHHJJOGGTTTTTTTTTOOOOJKK",
    "KKIOIIIIIGGGGGGIIGJJHHK.........KHHJJGGTTTTTTTTOOOOOJKK",
    "KKIIIIIGGGGGGGGGGGGJHKK.........KKHJGGTTTTTTTTTOOOOJJKK",
    "KKIIITTTGGGGGGGGGGGJHK...........KHJGTTTTTTTTJJOOOOJJKK",
    "KKIIOTTTTGIIIGGGGGGJJKK.........KKJJTTTTTTTTTJJOOOOJJKK",
    "KKHIITTTTTIIIGGGGGGGJJK.........KJJTTTTTTTTTTTOOOOJJHKK",
    "KKKIIOTTTTTTGGGGGGGGGJJKKK...KKKJJTTTTTTTTTTTOOOOOJJKKK",
    ".KKIIIOTTTTTTTTGGGGGGGIIIHKKKHJJTTTJTTTTTTTTOOOOOTJJKK.",
    ".KKJIIIOTTTTTTTTTTTGGGIIIIIIIJTTTTTTJJTTTTTOOOOOTJJJKK.",
    ".KKHIIIIOTTTTTTTTTTTTTTTIIIIIIITTTTTTJJJTTOOOOOTTJJHKK.",
    ".KKKJIIIIOOTGGTTTTTTTTTTTTTTIIITTTTTTTJJJJOOOOTTJJJKKK.",
    "..KKHIIIIIOOGGGTTTTTTTTTTTTTTTTTTTTTTTTJJJOOOTTJJJHKK..",
    "..KKKHIIIIIIOGGGGTTTTTTTTTTTTTTTTTTTTTTJJJOTTTJJJHKKK..",
    "...KKHJIIIIIIOGGGGTTTTTTTTTTTTTTTTOOTTTTJJJTTJJJJHKK...",
    "...KKKHJIIIIIIIIGGOOOOTTTTTTTOOOOOOOOOTTJJJTJJJJHKKK...",
    "....KKKHJIIIIIIIIIIOOOOOOOOOOOOOOOOOIIIIJJJJJJJHKKK....",
    ".....KKKHJIIIIIIIIIIIIIIOOOOOOOIIIIIIIITTJJJJJHKKK.....",
    "......KKKHHJIIIIIIIIIIIIIIIIIIIIIIIIITTTJJJJHHKKK......",
    ".......KKKHHJJIIIIIIIIIIIIIIIIIIIIITTTJJJJJJJKKK.......",
    "........KKKHHHJJIIIIIIIIIIIIIIIIITTJJJJJJHHHKKK........",
    ".........KKKHHHHJJJJJIIIIIIITTJJJJJJJJJHHHHKKK.........",
    "..........KKKKHHHHHJJJJJJJJJJJJJJJJJHHHHHKKKK..........",
    "...........KKKKKHHHHHHHHJJJJJJJHHHHHHHHKKKKK...........",
    ".............KKKKKKHHHHHHHHHHHHHHHHHKKKKKK.............",
    "...............KKKKKKKKKHHHHHHHKKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".......................KKKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const squash = pulse(t, 4, 12, 14, 20) - .4 * pulse(t, 20, 24, 25, 30)
      + .18 * pulse(t, 30, 33, 34, 38);
    stretch(bread, 25, 42, 1 + .06 * squash, 1 - .13 * squash);
    return canvas;
  };
})();
return bagel_16bit;
},
function(){
const ham_16bit = (() => {
  // ハム　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", R: "#cc3954", P: "#fe6e7a",
    H: "#732526", J: "#982c1d", O: "#bd421b", T: "#dc632a",
    I: "#ffd18b", F: "#ffefcc", p: "#ff94a3", u: "#ffbdba"
  };

  const skin = { x: -2, y: -2, rows: [
    ".................KKKKKKKKK............................",
    ".............KKKKKKKKKKKKKKK..........................",
    "...........KKKKKKKJJJJJKJKKKKK........................",
    ".........KKKKKJJJOOOOTTTTOJKKKKK......................",
    "........KKKKJJJOOTTTTTTTTTTOJKKKKK....................",
    "......KKKKJJJOOTIITTTTTTTTTTTOJKKKKK..................",
    ".....KKKKJJOOOIIIITTTTTTTTTTTTTJHKKKKK................",
    "....KKKJJOOOTIIIITTTTTTTTTTTTTTTTJHKKKKK..............",
    "....KKJJOOTTIIITTTTTTTTTTTTTTTTTTTTHHKKKKK............",
    "...KKKJJOTIIIITTTTTTTTTTTTTTTTTTTTTTTHHKKKKK..........",
    "..KKKJJOTIIIITTTTTTTTTTTTTTTTTTTTTTTTTTHHKKKK.........",
    "..KKJJOOTIITTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHHKKK........",
    ".KKKJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJHHKKKK......",
    ".KKJJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOJHKKKK.....",
    ".KKJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOJHKKK....",
    ".KKOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOJHKKKK..",
    "KKKOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOJJHHKKKK.",
    "KKJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOJHHHHHKKK",
    "KKJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOJJHHHHHHKK",
    "KKJOOTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOJJHHHHHHKK",
    "KKOOOOTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOJJHHHHHHKKK",
    "KKOOOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOJJHHHHHHKK.",
    "KKOOOOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOJJJHHHHHKKK.",
    "KKOOOOOOOOOOOOOOOTTTTTTTTTTOOOOOOOOOOOOOOJJJHHHHHHKK..",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHHHHHKK..",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHHHHKKK..",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHHHHHKK...",
    "KKHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHHHHKKK...",
    "KKHHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHHHHKK....",
    "KKKHHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHHHHHKK....",
    ".KKKHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHHHHKKK....",
    "..KKKHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHHHHKK.....",
    "...KKKHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHHHHHKK.....",
    "....KKHJJJJOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHHHHKKK.....",
    "....KKKHJJJJJJOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHHHKK......",
    ".....KKKHJJJJJJJJOOOOOOOOOOOOOOOOOJJJJJJHHHHHKKK......",
    "......KKKHHJJJJJJJJJOOOOOOOOOOOOOOJJJJJJHHHHHKK.......",
    ".......KKKHHHJJJJJJJJJJJOOOOOOOOOJJJJJJJHHHHHKK.......",
    "........KKKKHHHJJJJJJJJJJJJOOOOOOJJJJJJHHHHHKKK.......",
    ".........KKKKKHHHJJJJJJJJJJJJJOOJJJJJJJHHHHHKK........",
    "...........KKKKKHHHJJJJJJJJJJJJJJJJJJJJHHHHKKK........",
    ".............KKKKKHHHJJJJJJJJJJJJJJJJJHHHHHKK.........",
    "...............KKKKKHHHJJJJJJJJJJJJJJJHHHHHKK.........",
    ".................KKKKKHHHJJJJJJJJJJJJJHHHHKKK.........",
    "...................KKKKKHHHJJJJJJJJJJHHHHHKK..........",
    ".....................KKKKKHHHJJJJJJJJHHHHKKK..........",
    ".......................KKKKKHHHHHHHHHHHHHKK...........",
    ".........................KKKKKHHHHHHKKKKKKK...........",
    "...........................KKKKKKKKKKKKKKK............",
    ".............................KKKKKKKK................."
  ] };

  const cut = { x: 13, y: 7, rows: [
    "................K.KKKKK.................",
    "..............KKHKOOOOHKKKK.............",
    "..........K.KKOOOHHIIIIHHOOKK...........",
    ".........KHKOOIIIIFFFFFIIIIOHKK.........",
    ".........KOHHIIFFFFFFFFFFFIIJHHK........",
    "........KOOIIFFFFpppppPFFFFFIIOOK.......",
    ".....K.KOJIFFFWWuuuupppppPFFFFIJOK......",
    "....KHKOJIFFpWWWuuuuuupppppPFFFIJOK.....",
    ".....KHHIFFuWWWuuuuuuuuuppppPFFFIOOK....",
    "....KOOIIFuWWWuuuuuuuuuuuppppPFFIIOOK...",
    "....KOJIFpWWWuuuuuuuuuuuupppppPFFIJOK...",
    "...KOOIFFuWWuuuuuuuuuuuuuuppppPRFFIOOK..",
    "..KKOJIFpuuuuuuuuuuuuuuuuupppppPRFIJOK..",
    ".KHOOIFFpuuuuuuuuuuuuuuuuupppppPPFFIOOK.",
    "..KHHIFRppuuuuuuuuuuuuuuuppppppPPRFIJOK.",
    "..KOJIFpppuuuuuuuuuuuuuuupppppppPRFIJOK.",
    "..KOJIFppppuuuuuuuuuuuuuppppppppPRFIJOK.",
    ".KOJIFFppppppuuuuuuuuuppppppppppPPFFIJOK",
    ".KOJIFRppppppppuuuuuppppppppppppPPRFIJOK",
    "KHOJIFRpppppppppppppppppppppppppPPRFIJOK",
    ".KHHIFRPpppppppppppppppppppppppPPPRFIJOK",
    ".KOJIFRPpppppppppppppppppppppppPPPRFIJOK",
    ".KHJJIRRpppppppppppppppppppppppPPRRIJJHK",
    ".KHJJIFRPpppppppppppppppppppppPPPIIIJJHK",
    "..KOJIFRPpppppppppppppppppppppPPPIIIJOK.",
    ".KHOJIFRPPpppppppppppppppppppPPPIIIIJOK.",
    "..KHHJIRRPPpppppppppppppppppPPPPIIIJJHK.",
    "...KOJIFRRPPpppppppppppppppPPPPIIIIJOK..",
    "...KHJJIRRPPPPpppppppppppPPPPPPIIIJJHK..",
    "...KHOJIIRRPPPPPPpppppPPPPPPPPIIIIJOHK..",
    "....KHJJIFRRPPPPPPPPPPPPPPPPPRIIIJJHK...",
    "....KHHJJIFRRPPPPPPPPPPPPPPPRRFIJJHK....",
    ".....KHHJJIFRRRPPPPPPPPPPPRRRFIJJHHK....",
    "......KHJJJIIRRRRRPPPPPRRRRRIIJJJHK.....",
    ".......KHJJJJIIRRRRRRRRRRRIIJJJJHK......",
    "........KHHJJJIIIIRRRRRIIIIJJJHHK.......",
    ".........KHHHJJJJJIIIIIJJJJJJHHK........",
    "..........KKHHJJJJJJJJJJJJJHHKK.........",
    "............KKHHHHJJJJJHHHHKK...........",
    "..............KKKKHHHHHKKKK.............",
    "..................KKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const roll = Math.sin(phase) * .32;
    const dx = Math.round(-roll * 3), dy = Math.round(roll * 5);
    skin.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        const x = skin.x + i, y = skin.y + j;
        if (c !== "." && c !== "K" && c !== "H") {
          const u = x + y * .5;
          const v = 17 * Math.asin(Math.max(-1, Math.min(1, (y - x * .5 - 9) / 20))) + 16 * roll;
          if (Math.min(Math.abs(Math.sin((u + v) * .28)), Math.abs(Math.sin((u - v) * .28))) < .23) {
            c = c === "O" ? "J" : c === "T" ? "O" : "H";
          }
        }
        dot(x + dx, y + dy, c);
      }
    });
    paint(cut, dx, dy);
    for (const [u, v, c] of [[-6, -5, "F"], [1, -9, "u"], [4, 2, "P"], [-8, 4, "u"], [-1, 9, "u"], [6, -6, "R"], [7, 7, "p"]]) {
      const x = 33 + dx + Math.round(u * Math.cos(roll) - v * Math.sin(roll));
      const y = 27 + dy + Math.round(u * Math.sin(roll) + v * Math.cos(roll));
      span(x, y, 2, c);
      dot(x, y + 1, c);
    }
    return canvas;
  };
})();
return ham_16bit;
}
]);
