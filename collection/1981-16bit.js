window.pixelBatch("1981-16bit",[
function(){
const daffodil_16bit = (() => {
  // スイセン　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", B: "#66536d", A: "#c0c3df", C: "#eaf4fb",
    W: "#fffef6", J: "#a64e29", O: "#e26a15", T: "#fa8421",
    G: "#ffb719", Y: "#ffe845", F: "#fff2cf", V: "#124135",
    U: "#43b746", L: "#b1ed58"
  };

  const stem = { x: -6, y: -13, rows: [
    "..........KKK..",
    "........KKVVVK.",
    "......KKVVUUUVK",
    "....KKVVUUULUVK",
    "...KVVUUULLUUVK",
    "..KVUUULLUUUVK.",
    "..KVULLUUUVVK..",
    "..KVULUUVVKK...",
    ".KVUULUVKK.....",
    ".KVULUUVK......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    "KVUULUVK.......",
    "KVULUUVK.......",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUVK........",
    "KVULUUVK.......",
    "KVUULUVK.......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    ".KVULUVK.......",
    ".KVUUUVK.......",
    "..KVVVK........",
    "...KKK........."
  ] };

  const blades = { x: -20, y: -6, rows: [
    ".KK...................................",
    "KVVKK.................................",
    "KVUVVKK...............................",
    ".KUUVVVK..............................",
    ".KVUUVVVK.............................",
    ".KVUUUUVK.............................",
    "..KVULUUVK............................",
    "..KVUULUUVK...........................",
    "...KVULUUUK...........................",
    "...KVUULUUVK..........................",
    "...KVUULUUUVK.........................",
    "....KVUULUUVK.........................",
    "....KVUULUUUVK........................",
    "....KVVUULUUVK........................",
    ".....KVUULUUUVK.......................",
    ".....KVVUULUUVK...................KKK.",
    ".....KVVUULUUVK...............KKKKVVVK",
    "......KVUUULUVVK............KKVVVVUVK.",
    "......KVVUUUUVVK...........KVVVVLUKK..",
    "......KVVUUUUVVK..........KVVVULUK....",
    ".......KVVUUUVVK........KKVVULLUK.....",
    ".......KVVUUUVVVK......KVVUULUKK......",
    "........KVVUUUVVK.....KVVUULUK........",
    "........KVVUUUVVK....KVVULLUK.........",
    "........KVVUUUVVVK...KVULUUK..........",
    ".........KVVUUVVVK..KVVUUUK...........",
    ".........KVVUUVVVK.KVVUUUK............",
    "..........KVVUVVK.KVVUUUK.............",
    "...........KVUVVK.KVUUUK..............",
    "............KKVK.KVVVKK...............",
    "..............K...KKK................."
  ] };

  const corolla = { x: -15, y: -27, rows: [
    ".............K.....................",
    "............KBK....................",
    "...........KBCBK...................",
    "...........KBWCBK..................",
    "..........KBCWWABK.................",
    "..........KBWWWCAAK................",
    ".........KBAWWWWCAAK.KKKKKKKK......",
    ".........KBWWWWWCCAAKBBBBBBBBK.....",
    "........KBAWWWWWWCAABAWWWCCCBK.....",
    "........KBAWWWWWWCCACCWWWWYYYKK....",
    "......KKBBACWWWWCCCACWWWYYYYYYYK...",
    "...KKKBAABACWWWWCCCACWWYWWWWJJYYK..",
    ".KKBAAACCCACCWWCCCAAWJYYWWWWJJJYYK.",
    "KBCCCCCCCCACCWCCCCAJJOYYYJJOOOJJYK.",
    "KBAWWWWWWCBCCCCCCJJGYYYYYJOOOOOJYK.",
    ".KBWWWWWWCCBCCCJGGYYYYYYJOOOOWWOJYK",
    ".KBAWWWWWWCCBJGGYYYYYYYYJOFFOWWOJYK",
    "..KBWWWWWWCJGGYYYYYGGYYYOOFFGGOOOYK",
    "..KBAWWWWWWOOGYYYGGGGTYYOOFFGGGOOTK",
    "..KBBWWWWBAAOGGGGGGGGTYYOGGGGGGGOTK",
    "...KBACCBAAAAOGGGGGGGGYYYGGGGGGGYK.",
    "...KBBBAAACCCCOOOOOOOOTYYGGGGGGGTK.",
    "....KBAACCCCCCJOOOOOOOOTYYGGGGGTK..",
    "....KBAACCCCCCCJJJOOOOOTTTYGGGTTK..",
    "....KBACWWWWWWCCCCCJJJJJTTTTTTTBK..",
    "....KBAWWWWWWWCCCCCBACCCCJTTTCCBK..",
    "....KBAWWWWWWCCCCCWWBBCCCCCAABKK...",
    "...KBAWWWWWWWCCCCCWWWBBBAABBKK.....",
    "...KBAWWWWWWCCCCCWWWWCABBKKK.......",
    "...KBWWWWWWWCBCCWWWWWWABK..........",
    "...KBCCCWWWABAACCWWWWWABK..........",
    "...KBBBBBBBBKAACCWWWWWBK...........",
    "....KKKKKKKK.KAACCWWWABK...........",
    "..............KAACWWWBK............",
    "...............KAACWCBK............",
    "................KBCWBK.............",
    ".................KBCBK.............",
    "..................KBK..............",
    "...................K..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 33, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const nod = pulse(t, 2, 15, 19, 41);
    paint(stem);
    bend(blades, (_, y) => Math.max(0, 21 - y) * Math.sin(t * Math.PI / 27) * .087);
    tilt(corolla, -4, -7, .22 * nod, 0, Math.round(nod));
    return canvas;
  };
})();
return daffodil_16bit;
},
function(){
const dandelionflower_16bit = (() => {
  // タンポポの花　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", O: "#e47905", T: "#fba816", G: "#ffce0a",
    Y: "#fff14c", F: "#fffad4", V: "#124135", N: "#167341",
    U: "#43b746", L: "#b1ed58"
  };

  const leaf = { x: -23, y: 0, rows: [
    "...........................................K.",
    "..........................................KVK",
    ".........................................KVVK",
    ".KK....................................KKVVVK",
    "KVVKKK............................K...KVVUVVK",
    ".KVVVVKK.........................KVK.KVVUUVVK",
    ".KVUUVVVKKK......................KVVKVVULLVK.",
    "..KVUUUUVVVKK...................KVVVVVVLLLVK.",
    "...KVLUUUUVVVK..................KVUVVVLLLVVK.",
    "...KVVLLUUVVK................KK.KVUUVLLLVVVK.",
    "....KVVVLUUVKKKK............KVVKVUUULLLVKVVK.",
    "...KVVVVULUUUUVVKK..........KVVVVUULLLUVKKK..",
    "..KVVVUUUULLUUUUVVK.........KVUVVLLLLUUVK....",
    "...KKVVUUUUULUUVKK..........KVUULLLLUUUVK....",
    ".....KKKVUUUULUVVKK......KKKVVULLLUVVVVVK....",
    ".......KVVVUUULLUUVKK...KVVKVVLLLUUVKVVVK....",
    "......KVVVVUUUUULUUVVK..KVVVVLLLUUUVKKKK.....",
    ".....KVVVVVVUUUUULUVVK..KVVULLLUVVVK.........",
    "......KKKKVVVUUUUULLVVK.KVVULLUVVVVK.........",
    "..........KKVVVUUUUULVK.KVUUUUUVKVVK.........",
    "..........KVVVVVVVVUUVVKVVUUUUVK.KK..........",
    ".........KVVVVVVVVVVVVVKVUUUUVVK.............",
    "..........KKKKKKKKKKKKKKVUUVVVK..............",
    ".......................KVVVKKK...............",
    "........................KKK.................."
  ] };

  const stem = { x: -15, y: -13, rows: [
    ".......................K.....",
    ".....................KKVK....",
    "....................KVVVVK...",
    ".KKK..............KKVVVVVVK..",
    "KVVVKKKK.........KVVVVVVVVVK.",
    ".KVVVVVVKKKK...KKVVVVVVVUUVVK",
    "..KVVUUUVVVVKKKVVVVVUUUUUVVK.",
    "..KVVVUUUUUUVVVVUUUUUUUUVVK..",
    "...KVVVUUUUUUUUUUUUUUUUVVK...",
    "....KVVVVUUUUUUUUUUUUVVKK....",
    ".....KKVVVVVVUUUUUVVVVK......",
    ".......KKKVVVVVVVVVVKK.......",
    "..........KKKVVVVVKK.........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLUNVK..........",
    "............KVLNNVK..........",
    "............KVVNVVK..........",
    ".............KVVVK...........",
    "..............KKK............"
  ] };

  const bloom = { x: -21, y: -27, rows: [
    ".........................KKK..............",
    "...................KKK..KTFTK.............",
    "...........KKKKK..KTYTK.KTFTK.............",
    "..........KTYTFTK.KTYTKKTGFTKKKK..........",
    "..........KTTTTFTKKTYTYTTFTYTTYTK.........",
    "......KKKKKTTTYTYTYTYTYTGTGYTYTTKKKK......",
    ".....KTTYTKKTTTTTYTTYTTFTTYTTTYTKTYTK.....",
    ".....KTTTYGTKTTTTYTFTGTFTGYTTTFTGYTTKKK...",
    ".....KTTTTYTGTTTTYGTTGFGTYTYTFTTYTTTGFTK..",
    "...KKKTTTTTYGTGTTTYTYTFTTTYTTGYTGYTGYTTK..",
    "..KTYYTTFTTTFGTTTTYTYTGTTGYTTGYTYTTYTTTKK.",
    "..KTTTTTTTTTTFFGTTTGGGGGGYTGYYTTTTTGGGYYTK",
    "..KTTTTTTTTTTTTFGGGYYYOOGGTGFTTTTGGYYTTTTK",
    ".KKKTTTYYTTTTTTTTOYYYYOOGOFFTTGGYYYTTTTTTK",
    "KTYYTTTTTYYYTTTTTOOOYYGGGOTTTTTTTTTTTTKYK.",
    "KTTTTYYTTTOGGTTTTOOOGGGGOOTTOTTTTTGTTYYOK.",
    "KTTTTTTYYTTTTTOOOOOOOOOOOOOYGGTTTTTOYGGGOK",
    ".KKKOFOFOYOOOTTGFOOOOOOOGOOOTTTTYYYYYYYYOK",
    "...KOOOOOYYYYOFTTOOYOOOGOTOTTOOYTTTTOOOOOK",
    "....KOOOTTYYYYYOYTGTTOTFTGTFYTTFYYGOOKKKK.",
    "....KOYYOOOTTOOOYOYYTYTFYTYTTYYTTFOGOK....",
    "....KOOOOKOGYOYYOOTYTYOTYTOYOTOOOOFFOK....",
    ".....KKKKOGYOOTOOOYFTYOTYOTGOOOOKKOOOK....",
    "........KOYOOOGYOTFOTOOTOOOYOGOK..KKK.....",
    "........KOOOKOYOOOFOYOOOOKOOOYOK..........",
    ".........KKKKOOOKOOOOOOFOKKKOOOK..........",
    ".............KKK.KKKKKOFOK..KKK...........",
    ".....................KOOOK................",
    "......................KKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 35, 1, 1);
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
    const wave = Math.sin(t * Math.PI / 24);
    const spread = pulse(t, 1, 14, 21, 44);
    paint(leaf);
    bend(stem, (_, y) => (22 - y) * wave / 10);
    stretch(bloom, 0, -8, 1 + .13 * spread, 1 + .08 * spread, Math.round(3 * wave), 0);
    return canvas;
  };
})();
return dandelionflower_16bit;
},
function(){
const pansy_16bit = (() => {
  // パンジー　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", C: "#d8baff", W: "#fffefa", G: "#ffbf24",
    Y: "#fff18b", V: "#124135", U: "#4ead38", L: "#b1ed58",
    f: "#36145e", g: "#67249d", h: "#9750e6", i: "#b783ff",
    u: "#ffced5"
  };

  const green = { x: -21, y: 0, rows: [
    "...................KKKKK...................",
    "..................KVVVVVK..................",
    "..................KVVVVVK..................",
    "..................KVVVVVK..................",
    "..................KVVLLVK..................",
    "..................KVVLLVK..................",
    "..................KVVLLVK..................",
    ".....KK.....K.....KVVLLVK..................",
    "....KVVKKK.KVK....KVVLLVK............KKK...",
    "...KVVVVVVKKVVKK..KVVLLVK........KKKKVVVK..",
    "..KVUUVVVVVVUVVVK.KVVLLVK.....KKKVVVVVVVK..",
    ".KVVUUUUUVVUUUVVVKKVVLLVK....KVVVVVVUUUVVK.",
    "KVVVUUUUUUUUUUUVVKKVVLLVK....KKVUUUUUUUVVK.",
    ".KVVVUUULUUUUUUUVVKVVLLVKKKKKVVVVUUULUUUVVK",
    ".KVVVUUUULLUUUUUVVKVVLLVKVVVVVVUUULLUUUUVVK",
    "..KVVUUUUUULUUUUUVVVVLLVKVVVUUUULLUUUUUVVK.",
    "..KVVUUUUUUULLUUUVVVVLLVVVVUUULLUVVUUVVVK..",
    "...KVVVVVVUUUULUUUVVVLLVVVVULLUUUVVVVVVK...",
    "...KVVVVVVVUUUULLUVVVLLVVVLLUUUUVVVVVVK....",
    "....KKKKKVVUUUUUULUVVLLVVLUUUUUVVVKKKK.....",
    ".........KVUUUUUUUUVVLLVVUUUUVVVVK.........",
    ".........KVVVVVVVVVVVLVVUUVVVVVVK..........",
    "..........KVVVVVKKKVVVVVVVVKKKKK...........",
    "...........KKKKK...KKKKKKKK................"
  ] };

  const left = { x: -19, y: -25, rows: [
    "..........KKKKK..........",
    ".......KKKgggggKKK.......",
    ".....KKhhhhhhhhhggKK.....",
    "....KhhhhhhhhhhhhhggK....",
    "...KhhiiuuuiihhhhhhggK...",
    "..KhhiiiuuuiiihhhhhhggK..",
    "..KhiiiiiiiiiiihhhhhggK..",
    ".KhhiiiiiiiiiiihhhhhhggK.",
    ".KhhiiiiiiiiiiihhhhhhggK.",
    "KfhhhiiiiiiiiihhhhhhhggfK",
    "KfhhhhiiiiiiihhhhhhhhggfK",
    "KfhhhhhhhggggghhhhhhhggfK",
    "KfghhhhgggggggffgghhgggfK",
    "KfghhgggggggggfffgghgggfK",
    ".KfggggggggggggffgggggfK.",
    ".KfggggggggggggfffggggfK.",
    "..KfggggggggggggffggggK..",
    "..KffgggggggggggfffgggK..",
    "...KfffggggggggggffgggK..",
    "....KKffgggggggggfffggK..",
    "......KffgggggggggffgK...",
    ".......KKKggggggggffgK...",
    "..........KKKKKggggggK...",
    "...............KKKKKK...."
  ] };

  const right = { x: -5, y: -25, rows: [
    "..........KKKKK..........",
    ".......KKKgggggKKK.......",
    ".....KKgghhhhhhhhhKK.....",
    "....KgghhhhhhhhhhhhhK....",
    "...KgghhhhhhiiuuuiihhK...",
    "..KgghhhhhhiiiuuuiiihhK..",
    "..KgghhhhhiiiiiiiiiiihK..",
    ".KgghhhhhhiiiiiiiiiiihhK.",
    ".KgghhhhhhiiiiiiiiiiihhK.",
    "KfgghhhhhhhiiiiiiiiihhhfK",
    "KfgghhhhhhhhiiiiiiihhhhfK",
    "KfgghhhhhhhggggghhhhhhhfK",
    "KfggghhggffggggggghhhhgfK",
    "KfggghggfffggggggggghhgfK",
    ".KfgggggffggggggggggggfK.",
    ".KfggggfffggggggggggggfK.",
    "..KggggffggggggggggggfK..",
    "..KgggfffgggggggggggffK..",
    "..KgggffggggggggggfffK...",
    "..KggfffgggggggggffKK....",
    "...KgffgggggggggffK......",
    "...KgffggggggggKKK.......",
    "...KggggggKKKKK..........",
    "....KKKKKK..............."
  ] };

  const center = { x: -21, y: -14, rows: [
    ".......KKKKKK................KKKKKK........",
    ".....KKhhhhhgKK............KKhhhhhgKK......",
    "....KhhhhhhhhhgKK.........KhhhhhhhhhgKK....",
    "...KhhiiiiihhhhggK.......KhhiiiiCCCChggK...",
    "..KhhiiiiiifhhhhgfK.K...KhhiiiifCCCChhgfK..",
    ".KhhiiCCiiiiffhhhgKKiKKKhhiiifffiiihhhhgK..",
    ".KhhiCCCiiiiffffhgiiiiiKhhiffffiiiihhhhggK.",
    ".KhhCCCiiiiiifffiiiiGGGiihfffffiiiihhhhggK.",
    "KfhhCCfffffffffffiGYYYGGGfffffffffffffhggfK",
    "KfhhhhiffffffffffGYWWYYGGGffffffffffhhhggfK",
    "KfhhhhhhhffffffffYYWWYYYGGffffffffhhhhhggfK",
    "KfhhhhhhhhhffffffGYYYYYGGGhhffffhhhhhhhggfK",
    "KfghhhhhhhhfffffffGYYYGGGfffhhffhhhhhhgggfK",
    ".KfghhhhhhffffffffffGGGffffffhfffhhhhgggfK.",
    ".KffghhhhfffhihffffffffffffffhgfffhhgggffK.",
    "..KfggghhhhhhhhhhfffffffffhfffgfhhgggggfK..",
    "..KfffggggghhhhhfffffffffffhhhgggggggfffK..",
    "...KffffggghhhhhfffffffffffhhhhggggffffK...",
    "....KKfffffhhhhhffffffffffffhhhgfffffKK....",
    "......KKfffhhhhfffhfffffhfffhhhgfffKK......",
    "........KKfghhhfhhhhfffhhhhhhhhgfKK........",
    "..........KfghhhhhhhfffhhhhhhhhfK..........",
    "..........KfgghCCChhhfhhhhhhhggfK..........",
    "..........KffggCCCCCChhhhhhgggffK..........",
    "...........KffgggCCCCCChgggggffK...........",
    "............KfffggggCCCggggfffK............",
    ".............KffffgggggggffffK.............",
    "..............KKfffffffffffKK..............",
    "................KKKfffffKKK................",
    "...................KKKKK..................."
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
    const t = frame % 52;
    const open = pulse(t, 3, 18, 24, 46);
    paint(green, 0, 2);
    tilt(left, 0, -5, -.2 * open);
    tilt(right, 0, -5, .18 * open);
    stretch(center, 0, -5, 1, 1 + .1 * open);
    return canvas;
  };
})();
return pansy_16bit;
},
function(){
const rosemary_16bit = (() => {
  // ローズマリー　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", H: "#773520", O: "#e67926", V: "#143832",
    N: "#176242", U: "#368849", L: "#95cf67", X: "#5eaf73",
    z: "#c4df91"
  };

  const sprig = { x: -22, y: -24, rows: [
    "................................K..............",
    "...............................KVK....K........",
    "...............................KVK...KVK..KKK..",
    "...............................KLVK.KVVK.KLUUK.",
    ".............................KKVLUKKVVVKKLUUUK.",
    "............................KVKVLUKKVLVKLUUUK..",
    "...........................KVVKLUUVVLVKLUUUK...",
    "...........................KVLKLUUVVLVKLUUK....",
    "..........................KVLUULUUVLVVLUVVK....",
    ".........................KVVLUUVUUVLVLUVVVKKKK.",
    ".........................KVLUUUKUVLVLUVVVKKzzNK",
    "....................K...KVVLUUKKUVVLVVVVzzzXNK.",
    "...................KVK..KVLVUUKKVVVVVVVXXXXXK..",
    "...................KVK..KVLUUUKKVNVVVXXXXNNK...",
    "...................KLVK.KLVUUKKHVVVVKKKKKKK....",
    ".................KKVLUK.KVUUUKHHOVVK..KKKK.....",
    "................KVKVLUKKVVUUVHHOHHKKKKzzzNK....",
    "...............KVVKVLUKKVLUUVHHONNzzzzXXNK.....",
    "...............KVLKLUUVVLVVVVNXXXXXXXXXXK......",
    "..............KVVLULUUVVLVVNNNXXXXXXNKKK.......",
    "..............KVLUULUUVLVVVVOHKKKKKKK..........",
    ".............KVVLUUVUUVLVHHOHVVKKKK............",
    "........K....KVLUUKKUVLVHHOHKVVzzzNK...........",
    ".......KVK..KVVLUUKKUVVHHONNzzzXXNK............",
    ".......KVK..KVLUUUKKVVVNXXXXXXXXXK.............",
    ".......KLVK.KVLUUK.KVNNNXXXXXNNKK..............",
    ".......KLUK.KLVUUK.KVVOHKKKKKKK................",
    "......KVLUK.KVUUUKKHHOHK..KKKKK................",
    "......KVLUKKVVUUVKHHOHHKKKzzzzNK...............",
    "......KLUUVKVLUUVHHONNzzzzXXXNK................",
    "......KLUUVVLVVVVNXXXXXXXXXXXK.................",
    "......KLUUVVLVVNNNXXXXXXNNKKK..................",
    "......KLUUVLVVVVOHHKKKKKKK.....................",
    "......KVUUVLVHHOHHVVKKKK.......................",
    ".......KUVLVHHOHHKVVzzzNK......................",
    ".......KUVVHHONNzzzzXXNK.......................",
    ".......KVVVNXXXXXXXXXXK........................",
    ".......KVNNNXXXXXXNKKK.........................",
    ".......KVVOHHKKKKKK............................",
    "......KHHOHHK..................................",
    ".....KHHOHHK...................................",
    "....KHHHOHK....................................",
    "...KHHHOHK.....................................",
    "..KHHHOHK......................................",
    ".KHHHOHK.......................................",
    "KHHHOHK........................................",
    "KHHOHK.........................................",
    "KHHHK..........................................",
    ".KKK..........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 31, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const sway = Math.sin(t * Math.PI / 25);
    bend(sprig, (_, y) => {
      const tip = Math.max(0, 23 - y) / 46;
      return tip * (2.6 * sway + .7 * Math.sin(t * Math.PI / 5 + y / 8));
    });
    return canvas;
  };
})();
return rosemary_16bit;
},
function(){
const snakeplant_16bit = (() => {
  // サンセベリア　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", G: "#d8c630", Y: "#ffed74", V: "#0a382c",
    N: "#127147", U: "#32a956", L: "#78cd6e"
  };

  const heart = { x: -10, y: -25, rows: [
    "........K......",
    ".......KNK.....",
    "......KNGNK....",
    ".....KNGGGK....",
    ".....KNGGGNK...",
    "....KNGGUGGNK..",
    "...KNNGGUGGNNK.",
    "...KNGGLUUGGNK.",
    "...KNGGLUUGGNNK",
    "..KNGGLLUUUGGNK",
    "..KNGGLLUUUGGNK",
    "..KNGLLLUUUUGNK",
    "..KGGLLLLUUUGNK",
    ".KNGNNLLLUUUGNK",
    "KNYNNNNLUVVVNK.",
    "KNYLNNNVVVVVNK.",
    "KNYLLLNVVVLGNK.",
    "KNYLLLLLLLUGNK.",
    "KNYLLLLLUUUGNK.",
    "KNYNNLLLUUUGNK.",
    ".KNYNNNLUVVVNK.",
    ".KNYNNNVVVVVNNK",
    ".KNYLLNVVVLGGNK",
    ".KNYLLLLLLUUGNK",
    ".KNYLLLLUUUUGNK",
    ".KNYNLLLUUUUGNK",
    ".KNYNNNLUVVVGNK",
    ".KNYNNNVVVVVGNK",
    ".KNYLLNVVVLUGNK",
    ".KNYLLLLLLUUGNK",
    ".KNYULLLUUUUGNK",
    "..KYNLLLUUUUGNK",
    "..KNYNNLUVVVGNK",
    "..KNYNNVVVVVGNK",
    "..KNYLNVVVLUGNK",
    "..KNYLLLLLUUGNK",
    "..KNYLLLUUUUGNK",
    "..KNYLLLUUUUGK.",
    "..KNNNNLUVVVNK.",
    "..KNNNNVVVVVNK.",
    "..KNGLNVVVLGNK.",
    "..KNGULLLLUGK..",
    "...KNULLUUUNK..",
    "..KNNULUUUUNK..",
    "..KNNNNUUVVVK..",
    "...KNNNVVVVVK..",
    "...KNUNVVVLK...",
    "...KNUUULLNK...",
    "....KKKKKKK...."
  ] };

  const left = { x: -20, y: -14, rows: [
    "...K..............",
    "..KNK.............",
    "..KGNK............",
    ".KNGNKK...........",
    ".KNGGGNK..........",
    ".KNGUGNNK.........",
    ".KNGUGGNKK........",
    "KNGGUUGNNNK.......",
    "KNNGLUUGGNK.......",
    ".KNGLUUGGNK.......",
    "KNGLLUUGGNK.......",
    "KNGLLLUUUGNK......",
    ".KNGLLLUUGNK......",
    ".KGGLLLUVVNKK.....",
    ".KGNNNNUUVVNNK....",
    "KNNYNNNVVLGNNK....",
    ".KNYLLLVVUGGNK....",
    ".KNYLLLLLUUGGNK...",
    ".KNYLLLLLUUUGNK...",
    "..KNGYNLLUVVGNK...",
    "..KNNYNNNVVVGNK...",
    "...KNYNNNVVLUGNK..",
    "....KNYLLVLUUGNK..",
    "....KNYLLLUUUGNK..",
    "....KNYYLLUUUVGNK.",
    ".....KNNYLNUVVGNK.",
    ".....KNNYNVVVVGK..",
    ".....KNGYNVVLUNNK.",
    ".....KNGGLLLLUUNK.",
    "......KNGLLLUUGNK.",
    "......KNGLLLUUVNK.",
    "......KNNNLNNUVVNK",
    ".......KKNNNVVVGK.",
    "........KNNLVVLNK.",
    "........KNULULUUNK",
    ".........KNULUUUNK",
    ".........KNUUUUKK.",
    ".........KNUKKK...",
    "..........KK......"
  ] };

  const right = { x: 0, y: -19, rows: [
    "..............K....",
    ".............KNK...",
    "............KNGK...",
    "..........KKNGGNK..",
    ".........KNNGGGK...",
    "........KNNGGUGNK..",
    "........KNGGGUGGNK.",
    ".......KKNGGLUUGNNK",
    "......KNGGLLUUGGGNK",
    "......KNGGLLUUUGNNK",
    ".....KKNGLLLUUUGGNK",
    "....KNGGGLLLUUUGGNK",
    "....KNGNNLLLUUUUGNK",
    "....KNYNNNLLUUUGNK.",
    "....KNYLNNNLUVUGNK.",
    "...KNYLLLLNVVVVVNK.",
    "...KNYLLLLVVVLVVNK.",
    "....KYLLLLLLLUGNK..",
    "....KNYNLLLUUUGNK..",
    "...KNYYNNLLUUUGNK..",
    "...KNYNNNLUVVGGNNK.",
    "...KNYLLNVVVVVGNK..",
    "...KNYLLLVVVLVGNK..",
    "..KNYLLLLLLLUUGNK..",
    "..KNYNLLLUUUUGGNK..",
    "..KNYNNNLUUUUGNK...",
    "...KYNNNLUVVUGNK...",
    "..KNYLLNVVVVVGNK...",
    "..KNYLLLVVLUGNNK...",
    "..KNYLLLLLUUGNK....",
    "..KNYLLLUUUUGNK....",
    ".KNNNNNLUUUUGNK....",
    ".KNUNNVVVVVGNNK....",
    ".KNULNVVVVVNKK.....",
    ".KNGLLLVVLGNK......",
    "KNNLLLLLLUGNK......",
    "KNNULLUUUGKK.......",
    ".KNNNUUUUNK........",
    ".KNNNVVVVVK........",
    "KNUNVVVVVVK........",
    "KNULULLLKK.........",
    ".KUUUUUNK..........",
    "..KKKKUNK..........",
    "......KK..........."
  ] };

  const tip = { x: -5, y: -7, rows: [
    ".......K.....",
    "......KNK....",
    ".....KNGNK...",
    ".....KNGNK...",
    "....KNGGGNK..",
    "....KNGUGNK..",
    "...KNGGUGGNK.",
    "...KNGLUUGNK.",
    "...KNGLUUGGNK",
    "..KNGLLUUGGNK",
    "..KNGLLUUGGNK",
    ".KNGLLUUUGNK.",
    ".KGGLLLUUGNNK",
    "KNGNNLLUUGGNK",
    "KNYNNNNUVVGNK",
    "KNYLNNVVVVGNK",
    "KNGYLLVVLUGNK",
    "KNNYLLLLUUGNK",
    ".KNUYLLUUUGNK",
    ".KNNYLLUUUGNK",
    ".KNNNNNUVVGK.",
    ".KNUNNVVVVNK.",
    ".KNGLLVVLUNK.",
    "KNGLLLLUGNK..",
    "KNGLLLUUGNK..",
    "KNNNLUUUGNK..",
    ".KNNNNUVVK...",
    ".KNNNVVVVK...",
    ".KNULVVLNK...",
    ".KNUUULUNK...",
    "..KKKKKKK...."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 54;
    const breeze = Math.sin(t * Math.PI / 27);
    paint(heart);
    const y = -21 + Math.round(15 * pulse(t, 2, 21, 24, 42));
    span(-5, y, 2, "Y");
    span(-5, y + 1, 2, "L");
    tilt(left, -7, 21, -.08 * breeze);
    tilt(right, 4, 21, .08 * breeze);
    paint(tip);
    return canvas;
  };
})();
return snakeplant_16bit;
},
function(){
const hail_16bit = (() => {
  // ひょう　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Q: "#336795", a: "#15295e",
    c: "#4aa7f3", d: "#84e1ff", n: "#a6f2ff"
  };

  const chunk = { x: -6, y: -6, rows: [
    "....KKK......",
    "...KBBBKKK...",
    "..KBBCCBBBK..",
    "..KBWWWCCSBK.",
    ".KBCWWWCCSBK.",
    ".KBCWWWCCSSBK",
    "KBBCCCCCCSSBK",
    "KBBCCCCCddSBK",
    ".KBBSCCCddBK.",
    ".KBBSSSSSBBK.",
    "..KBBBBBBBK..",
    "...KKBBBKK...",
    ".....KKK....."
  ] };

  const pellet = { x: -5, y: -5, rows: [
    "....KKK....",
    "...KcccK...",
    "..KdddccK..",
    ".KdWWWdccK.",
    "KacWWWcccaK",
    "KacccccccaK",
    "KaacccccaaK",
    ".KaacccaaK.",
    "..KaaaaaK..",
    "...KaaaK...",
    "....KKK...."
  ] };

  const granule = { x: -4, y: -4, rows: [
    "...KKK...",
    "..KAAAK..",
    ".KCWWAAK.",
    "KBCWWAABK",
    "KBCCCAABK",
    "KBBAAABBK",
    ".KBBBBBK.",
    "..KBBBK..",
    "...KKK..."
  ] };

  const trail = { x: -3, y: -6, rows: [
    ".Q...",
    "QdQ..",
    "QdnQ.",
    ".QnQ.",
    ".QdnQ",
    "..QnQ",
    "...Q."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const pellets = [
      [granule, -16, 0], [chunk, -17, 16], [pellet, -4, 8], [granule, -5, 24],
      [pellet, 7, 4], [granule, 6, 20], [chunk, 18, 12], [pellet, 18, 28]
    ];
    for (const [ice, center, delay] of pellets) {
      const tick = (t + delay) % 32;
      const x = center + Math.round((tick - 14) * .29);
      const height = ice === chunk ? 6 : ice === pellet ? 5 : 4;
      if (tick >= 28) continue;
      const bounce = (tick - 16) / 10;
      const y = tick < 16 ? -22 + Math.round((45 - height) * (tick / 16) ** 1.3)
        : 23 - height - Math.round(38 * Math.max(0, bounce * (1 - bounce)));
      if (tick >= 5 && tick < 16) paint(trail, x - 3, y - height);
      if (tick >= 26) paint(granule, x, y + height - 4);
      else paint(ice, x, y);
    }
    return canvas;
  };
})();
return hail_16bit;
},
function(){
const meteorite_16bit = (() => {
  // 隕石　12fps・28コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#361525", D: "#392338", B: "#60404a", S: "#8e5a51",
    W: "#fffefa", M: "#7a1536", E: "#bd1734", R: "#ff3e13",
    H: "#80251d", J: "#b02a16", O: "#fa6e11", G: "#ffb210",
    Y: "#ffed48"
  };

  const trail = { x: -23, y: -25, rows: [
    "..K.........................................",
    ".KMKK.......................................",
    "..KMMKK.....................................",
    "..KMMMMKK...................................",
    "...KMEMMMKK.................................",
    "...KMMEEMMMKK.....K.........................",
    "....KMEEEEMMMKK..KMK........................",
    ".....KMEEEEEMMMKKKMMKK......................",
    ".....KMMEOEEEEMMMKKMMMK............K........",
    "......KMEEOOEEEEMMMMMMMK..........KMK.......",
    "......KMMEOOOOEEEEMMMMEMKK.......KMMK.......",
    ".......KMEEOOOOOEEEEMMMEMMK.....KMMMMK......",
    ".KK.....KMEOOOOOOEEEEEMEEMMK....KMMMMK......",
    "KMMKKK..KMMEOOGOOOOEEEEEEEMMKK.KMMMEMMK.....",
    ".KMMMMKKKKMEEOOGGOOOOEEEEEEOMMKMMMMEMMK.....",
    "..KMMMMMMMMMEOOGGGOOOOEEEEEOOMMMMMEEEMK.....",
    "...KEEMMMMMMMEOOGGGOOOOOEEEOOOMMMMEEEMMK....",
    "...KMEEEEMMMMEOOOGGGGOOOOOEEOOOMMEEEEEMK....",
    "....KMEOOEEMMMEOOGGGGGOOOOOOOOOOMEEEEEMMK...",
    ".....KMEOOOEEEEEOOGYGGGGOOOOOOOOEEEEEEMMK...",
    "......KMEOOOOEEEOOOGYYGGGOOOOOGOOEEEOEEMMK..",
    ".......KMEOOOOOEEOOOYYYGGGGOOOGGOOEEOEEMMK..",
    "........KMEOOOOOOOOOGYYYYGGGOOGGGOOOOOEMMK..",
    "........KMMEGGOOOOOOOGYYYYGGGOOGGGGOOOEEMMK.",
    ".........KMMEGGGGGOOOOYYYYYYGGGGYGGGOOEEMMK.",
    ".....KKKKKKMMEGGGGGGGGGYYYYYYYGGYYGGGOEEEMMK",
    "....KMMMMMMMMMEGGGGGGGGYYYYYYYYGGYYGGGOEEMMK",
    ".....KMMMMMMMMMEYYGGGGGWWYYYYYYYWYYYGGOEEMMK",
    "......KMMEEEEEEEEYYYYGGWWWWYYYYYWWYYYGGEMMK.",
    ".......KKMMEEEEEEEYYYYYYWWWWWWYYYWWWYYGEMMK.",
    ".........KMMOOOOEEEOYYYYWWWWWWWWYWWWWYGOMMK.",
    "..........KMMMOOOOOOOYYYWWWWWWWWWWWWWYGGMMK.",
    "...........KMMMMOOOOOOOYYYWWWWWWWWWWYYGGMK..",
    "............KMMMMMOOOOOOOOYYYWWWWWWWYGGGMK..",
    ".............KKMMMMMOOOOOOOOOYYYYWWYYGGGGK..",
    "...............KMMMMMMOOOOOOOOOOYYYYYOGGGK..",
    "................KKKKKKMMOOOOOOOOOOOYYOMMK...",
    "......................KKKKKKKKKOOOOOOMMMK...",
    "...............................KKKKKKKKK...."
  ] };

  const rock = { x: -15, y: -14, rows: [
    "...............KKKKKK..........",
    ".........KKKKKKHHHHHHK.........",
    "........KHHHHJJJHHHHHHK........",
    ".......KHBBBBJRRDDDDDHHK.......",
    "......KHBBSSJRRRSSSBDDHHKK.....",
    ".....KHBBSSSJGRSSSBBBDDHHHK....",
    "....KHBBSSSSGRRSSBBBBDDDDHHK...",
    "...KHBBSSSSJGRJSSBBBBBDDDDHHK..",
    "..KHBBSSSSSGRRJSBBBBKKKDDDDHHK.",
    "..KHBBSSSSJGRJSBBBBBKKKDDDDDHK.",
    ".KHDBBOOORYYYJJBBBBBBBBBJJDDHK.",
    ".KROOORRRRRYYRRJJJBBBJJJJDDDHK.",
    ".KRRRRRRJJRRRROOOOJJJJJJJDDDHK.",
    "KHDJJJJJJJRJJJOOOORRJJJJDDDDHK.",
    "KHDBJJJJJRJBJJJJRRRRRRJJDDDDDHK",
    "KHDBBBJJJRJBBBJJJJJRRRRDDDDDDHK",
    ".KDBBBBJJRJBBBBBBJJJJRRJDDDDDHK",
    ".KHDBBBSSSJBBBDDDBBJJRRJDDDDDHK",
    ".KHDDBBSSSJBBKDDDKBBDRRJJDDDDHK",
    "..KDDBJJRJBBBKDDDKDDDDJJJDDDDHK",
    "..KDDDJJJBBBBKKKKKDDDDDJJJDDHK.",
    "..KHDDJJJBBBBBBBDDDDDDDDDJDHK..",
    "..KHDDJJDDDDBBDDDDDDDDDDDDJK...",
    "...KDJJDDDDDDDDDDDDDDDDDDHHK...",
    "...KHJDDDDDDDDDDDDDDDDDDHHK....",
    "....KKHHDDDDDDDDDDDDDDDHHK.....",
    "......KKHHDDDDDDDDDDHHHHK......",
    "........KKHHDDDDHHHHHKKK.......",
    "..........KKHHHHKKKKK..........",
    "............KKKK..............."
  ] };

  const spark = { x: -3, y: -3, rows: [
    ".KK....",
    "KOOKK..",
    "KOYYOK.",
    ".KYYOK.",
    ".KOOOOK",
    "..KKOOK",
    "....KK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 28;
    const phase = t * Math.PI / 14;
    const drop = Math.round(1.4 * Math.sin(phase));
    bend(trail, (_, y) => Math.max(0, -y) * .14 * Math.sin(phase * 2 + y * .21), drop);
    for (const [x, y, offset] of [[-13, 4, 0], [9, -12, 7], [-9, -12, 13]]) {
      const age = (t + offset) % 14;
      if (age < 11) paint(spark, x - age, y - age + drop);
    }
    tilt(rock, 0, 0, phase, 8 + drop, 8 + drop);
    return canvas;
  };
})();
return meteorite_16bit;
},
function(){
const comet_16bit = (() => {
  // 彗星　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", W: "#ffffff", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff", g: "#5039b5",
    h: "#9660ec", i: "#cda3ff"
  };

  const tail = { x: -25, y: -15, rows: [
    "........................................KKKK.",
    ".................................KKKKKKKbbbbK",
    ".............................KKKKbbbcccbbbbbK",
    "............................KbbcccccccbbbbbK.",
    "..........................KKcccccccccbbbbbbK.",
    ".........................KbcccdccccccbbbbbK..",
    "........................KbccdnnnWnnnbbbbbbK..",
    ".......................KbccdnnnWWWWnbbbbbK...",
    "......................KbcddnnnWWWWnbbbbbbK...",
    "....................KKbcddnnnWWWWnndbbbbaaK..",
    "...................KbcdddnnnWWWnnndbbbbbaK...",
    "..................KbcdddnnnWWWnnnnbbbbbgK....",
    ".................KbcdddnnnWWWnnnbbbbbggK.....",
    "...............KKbcdddnnnWWnnndbbbbbgggK.....",
    "..............KbbccddnnnWWnnddbbbbggggK......",
    ".............KbbccddnnnWWnddbbbbggggggK......",
    "............KbbccddnnnWndddbbbbigggggK.......",
    "...........KbbccddnnnWddddbbbiihgggggK.......",
    "...........KbccddnnnddddbbbbiiihggggK........",
    "..........KbbcddnndddddbbbhiiihggggK.........",
    ".........KbbccddddddddbbbhiiiihggggK.........",
    "........KbbccdddddddbbbhhiiiihhgggK..........",
    "........KbccddddddbbbghhiiiiihhgggK..........",
    ".......KbccdddccbbbbghhiiiiihhgggK...........",
    "......KbccccccbbbbgghhiiiiiihhggK............",
    "......KbccccbbbbggghhiiiiiihhggK.............",
    ".....KbcccbbbbgggghhhiiiiihhggK..............",
    "....KbccbbbbggggghhhiiiiihgggK...............",
    "...KbcbbbgggggggghhiiiihhgggK................",
    "...KbbbggggggggghhiiiihhggKK.................",
    "..KbbagggggggggghiiiihhggK...................",
    "...KagggggggggahiiiihgggK....................",
    "..KaggggaaaaaahiiihhgggK.....................",
    ".KaaaaaaKaaaaahiihhgggK......................",
    "KaaaKKKKaaaaKhiihggggK.......................",
    ".KKK...KaaaKKihggggKK........................",
    "......KaaKKKiggggKK..........................",
    ".....KaaK.KggggKK............................",
    "....KaKK..KggKK..............................",
    ".....K...KgKK................................",
    "..........K.................................."
  ] };

  const core = { x: -2, y: -23, rows: [
    "...........KKKKK...........",
    "........KKKaaaaaKKK........",
    "......KKaaabbbbbaaaKK......",
    ".....KaabbcdddddbbbaaK.....",
    "....KaabcdddddddddbbaaK....",
    "...KaacdddddnnndddddbaaK...",
    "..KaacdddnnnnWWWnndddbaaK..",
    "..KaccddnnnWWWWWWWnddbbaK..",
    ".KabcddnnnWWWWWWWWWnddbbaK.",
    ".KaccddnnnWWWWWWWWWnddbbaK.",
    ".KacdddnnWWWWWWWWWWWdddbaK.",
    "KaccddnnnWWWWWWWWWWWnddbbaK",
    "KaccddnnnWWWWWWWWWWWnddbbaK",
    "KaccddnnnnWWWWWWWWWnnddbbaK",
    "KaccddWWWWWWWWWWWWWndddbbaK",
    "KacccdWWWWWWWWWWWWnnddcbbaK",
    ".KacnnnnWWWnnWWWnnnnddbbaK.",
    ".KacnnnnnnnnnnnnnnnddcbbaK.",
    ".KabccdddnnnnnnnnndddbbbaK.",
    "..KacccdddddnnndddddcbbaK..",
    "..KaaccccdddddddddccbbaaK..",
    "...KaacccccdddddcccbbaaK...",
    "....KaabcccccccccbbbaaK....",
    ".....KaabbcccccbbbbaaK.....",
    "......KKaaabbbbbaaaKK......",
    "........KKKaaaaaKKK........",
    "...........KKKKK..........."
  ] };

  const ice = { x: -3, y: -3, rows: [
    "...a...",
    "..ada..",
    ".aWWda.",
    "adWWdda",
    ".addda.",
    "..ada..",
    "...a..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 31, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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
    const t = frame % 40;
    const phase = t * Math.PI / 20;
    const pulseSize = 1 + .07 * Math.sin(phase * 2);
    bend(tail, (_, y) => .095 * Math.max(0, y + 4) * Math.sin(y / 6 + phase));
    for (const [x, y, d] of [[-5, 8, 9], [-5, -12, 4], [14, 2, 13], [-12, 0, 18]]) {
      const age = (t + d) % 20;
      if (age < (x < -10 ? 10 : 15)) {
        const size = 1 - age / 28;
        stretch(ice, 0, 0, size, size, x - age, y + age);
      }
    }
    const drift = Math.round(10 * (t % 10) / 10);
    stroke(-5 - drift, 2 + drift, -2 - drift, -1 + drift, 2, "n");
    stretch(core, 11, -11, pulseSize, pulseSize);
    shine(12, -12, 5 + Math.round(3 * Math.sin(phase * 2)));
    return canvas;
  };
})();
return comet_16bit;
},
function(){
const blackhole_16bit = (() => {
  // ブラックホール　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#10091f", D: "#190e2b", W: "#fffefa", M: "#9c103d",
    E: "#cd2449", R: "#f44032", j: "#64112c", O: "#ff641b",
    T: "#ff9522", G: "#ffae18", Y: "#ffdf53", F: "#fff5c9"
  };

  const accretion = { x: -26, y: -19, rows: [
    "......................KK..KK.........................",
    "...................KKKKKKKKKKKKKK....................",
    "..................KKKKOOKKOOEKEKKKK..................",
    "................KKKOOOYYYYYYYOYOKKKK.................",
    "...............KKKKYYYYFFGFFYYYYOKKKKK...............",
    "..............KKEOOWWWFFFFFFFFFYYYYOKKK..............",
    "............KKKOYYYFFFFDDFFDDFDFFYYOEKKK.............",
    "...........KKKEYWWWFFDDKKKKKKDKDFFFGOEKKK.K..........",
    "...........KKKOYWWFDDKKKKKKKKKKKDFFGOOMEKKMKKKK......",
    "...........KKOYYWFDKKKKKKKKKKKKKKKDDMMMMMMMMMMMK.....",
    "..........KKOYWWDDKKKKKKKKKKKKKKKKKMMMMMMMMMMMMMKKK..",
    ".........KKKYYWFDKKKKKKKKKKKKKKKKKKKMMMOMMOOOMOOMMMK.",
    ".........KKKOYWFKKKKKKKKKKKKKKKKKKKKKMOMMOMMMOMMOMMMK",
    ".........KKEOWWDKKKKKKKKKKKKKKKKKKKKKMMGMMMKMMMMOMMK.",
    "........KKEOYWDKKKKKKKKKKKKKKKKKKKKKKKDGOEKKKMMMMOMK.",
    "........KKOYYDKKKKKKKKKKKKKKKKKKKKKKKKDOOEEMMMMMMMK..",
    "........KKEMMMMKKKKKKKKKKKKKKKKKKKKKKKKDOEEMMMMMMMK..",
    ".......KKMMMMMKKKKKKKKKKKKKKKKKKKKKKKKKDOMMMMMMMKK...",
    "......KMMMMMMMKKKKKKKKKKKKKKKKKKKKKKKKKRMMMMMMMK.....",
    "....KKMMMMOOOMKKKKKKKKKKKKKKKKKKKKKKKKKRMMMMMMMK.....",
    "...KMMMMMMOMMMKKKKKKKKKKKKKKKKKKKKKKKKKDRMMMKKK......",
    "...KMMMOOOMMGDKKKKKKKKKKKKKKKKKKKKKKKKKDOEMMK........",
    "..KMMMOMMMEOGDKKKKKKKKKKKKKKKKKKKKKKKKDROEKK.........",
    "..KMOOMMKKEEOODKKKKKKKKKKKKKKKKKKKKKKKKTREKK.........",
    ".KMMOMMMKKMEEODKKKKKKKKKKKKKKKKKKKKKKKDTOKKK.........",
    ".KMMOMMMMMMMMORDKKKKKKKKKKKKKKKKKKKKKDTTKKK..........",
    "KMMOMMMMMMMMMMMDKKKKKKKKKKKKKKKKKKKKKTTOKK...........",
    ".KMMMMMMMMMMMMMRTKKKKKKKKKKKKKKKKKKKDTTRKK...........",
    "..KKKMMMMMMMMMMOTDKKKKKKKKKKKKKKKKKDDTOKKK...........",
    ".....KKKKMMKMMEOTTDKKKKKKKKKKKKKKKDTTEKKK............",
    ".........KK.KKEKERTTDKKKKKKKKKKKDDTTRKKK.............",
    ".............KKKKOTTTDKDKKKKKKDDRTRREKK..............",
    "...............KKKORTTDTDDRRDDTTTTKKKK...............",
    "................KKKKKOTRTTTTTTRRRKKKK................",
    ".................KKKKKEKERRKRRKKKK...................",
    "....................KKKKKKKKKKKKK....................",
    "......................K.KKK.KKK......................"
  ] };

  const diskFront = { x: -27, y: -9, rows: [
    ".................................................jjjj...",
    "...............................................jjGFGOj..",
    "..............................................jGFFFGOMj.",
    "............................................jjjFFGGGOMj.",
    "...........................................jGFFGGYGOOOMj",
    "........................................jjjjFFFGYYYOOMMj",
    "......................................jjFFFFGGGGYOOMMMj.",
    ".....................................jGFGGGGYYYYOOOMMj..",
    ".................................jjjjFFGGGGGYOOOMMMMj...",
    "..............................jjjFFFFGGGGYYYOOOOMMMMj...",
    "..........................jjjjFFFGGGGGGYYOOOOMMMMjjj....",
    "......................jjjjFFFFGGGGGGGYYOOMMMMMMMj.......",
    "....j..........jjj.jjjFFFFWWWGGGGGOOYOOOOMMMMjjj........",
    "..jjGjjjjjjjjjjFFGjFFFWWWWGGGGOOOOOOOMMMMMjjj...........",
    ".jGFFFFGFFGFFFFWWFFWWWWGGGOOOOOOOOMMMMMMMj..............",
    ".jOGGGFFWWFWWWWGGWWGGGGOOOOOOOMMMMMMMMjjj...............",
    "jMOGGGWWGWWWGGGOGGGOOOOOOOOMMMMMMMjjjj..................",
    "jMOGOGGGGGGGOOOOOOOOOOOMMMMMMMjjjj......................",
    "jMOOOOOOOOOOOOOOMOOMMMMMMMMjjj..........................",
    ".jMMMMOOMOOOMMMMMMMMMMMjjjj.............................",
    "..jMMMMMMMMMMMMMjjMMjjj.................................",
    "...jMjMMMjMMjjjj..jj....................................",
    "....j.jjj.jj............................................"
  ] };

  const flare = { x: -3, y: -1, rows: [
    "..YYY..",
    "YYWWWWY",
    "..YYY.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 36, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(accretion);
    paint(diskFront);
    const phase = t * Math.PI / 20;
    for (let i = 0; i < 2; i++) {
      const angle = phase + i * Math.PI;
      const x = 22 * Math.cos(angle), y = 4 * Math.sin(angle);
      if (y >= 0) {
        const u = Math.round(.965 * x + .27 * y);
        const v = Math.round(-.27 * x + .965 * y);
        paint(flare, u, v);
        shine(u, v, 2);
      }
      else {
        const u = Math.round(14 * Math.cos(angle - .27));
        const v = Math.round(15 * Math.sin(angle - .27)) - 1;
        shine(u, v, 2);
      }
    }
    return canvas;
  };
})();
return blackhole_16bit;
},
function(){
const fissure_16bit = (() => {
  // 地割れ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#170e20", D: "#3b1a2c", H: "#763532", J: "#ae4d2d",
    O: "#e68846", T: "#ea9956", I: "#ffd588"
  };

  const split = { x: -25, y: -19, rows: [
    "................................................K.",
    "..............................................KKHK",
    "............................................KKHHKK",
    "...........................................KHHDKHK",
    "..........................................KHDDKHK.",
    ".........................................KHDKKKK..",
    "..................................K.....KHDKKKHK..",
    ".........KK......................KOK...KODKKHJK...",
    "........KHHKK...................KODK...KDKKHKK....",
    ".........KHHHKK.................KDDOKKKOKKHK......",
    "..........KHHHHK...............KODKDOOKDKJK.......",
    "...........KHHHK.......K......KOTKKKDDOKKK........",
    "...........KHKHK......KOK.....KTDKKKHKDKDK........",
    "...........KHKHHK.....KDOK...KOTKKKHKHKKHK........",
    "...........KHKHHK....KODDOK.KOTKKKDHHKHDK.........",
    "...........KHKHHK....KDKDDOKOTDKKDHHHHKHK.........",
    "...........KHKHHHKKK.KDKKDDODDKKKJKHHHKHKKK.......",
    "...........KHKHHHHHHKOKKKKDDDKKKDK.KHHHKHHHKKK....",
    "............KHKHHHHHHHKKKKKDKKKDHK..KKHHKJJJHHK...",
    "............KOHKKHHHHDJKKKKKKKKHK.....KHHHHHJJJK..",
    "............KDOHHKHHDKJDKKKKKKDK.......KKKKKHHHHK.",
    "...........KOKDOHHKDKJKDDKKKKDHKKKKK........KKHHK.",
    "...........KDOKDDHODKJDHDDKKKJKKHHHHK.........KKHK",
    "...........KOKKKKDDKJKDKHDDKHHHHHJJHHK..........K.",
    "..........KOODKKKKDKJDHKKJDHHHKJJHHKHHK...........",
    "..........KOKJDKKKKKDJK..KHHKKHHHHHHKKHK..........",
    "......KKKKOKDKHDKKKKHK...KHHHHHHKKHHHHKHK.........",
    "....KKHHHHDKHKKHDKKDK...KHHHKKKK..KKHHHKHK........",
    ".KKKHHDDDDKKK..KHDKHK....KKK........KKHHHHK.......",
    "KHHHDDKKKKKDK.KHHJDK..................KKKK........",
    "KKKKKKKKKKKHK.KKHKHK..............................",
    "KJHHKKHHHJDK..KKHKK...............................",
    ".KKKHJKKKKHK..KKHK................................",
    "....KK....K..KHKHK................................",
    ".............KHKK.................................",
    ".............KHKK.................................",
    "............KKHKK.................................",
    "..........KKHHHHK.................................",
    "........KKHHKKKK..................................",
    ".......KHHKK......................................",
    "........KK........................................"
  ] };

  const stone = { x: -3, y: -3, rows: [
    "..KKK..",
    ".KOOOK.",
    "KIIOOHK",
    "KHHHHHK",
    ".KHHHK.",
    "..KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 30, 1, 1);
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
    const t = frame % 46;
    const crack = pulse(t, 1, 15, 19, 42);
    const height = Math.round(crack * 3);
    for (let i = 0; i < split.rows[0].length; i++) {
      const x = i + split.x;
      const middle = [11,11,11,11,11,11,10,10,10,10,10,8,5,3,4,5,5,6,7,5,3,2,0,-2,-1,0,1,2,1,-1,-2,-4,-5,-7,-8,-7,-6,-6,-5,-7,-9,-11,-12,-13,-14,-14,-15,-16,-17,-17][i] - split.y;
      const half = middle < 0 ? 0 : Math.round(height * Math.max(0, 1 - Math.abs(x) / 17));
      for (let j = -half; j < half; j++) dot(x, middle + split.y + j, "K");
      split.rows.forEach((row, j) => dot(x, j + split.y + (j < middle ? -half : half), row[i]));
    }
    for (const [x, y, at] of [[-10, -1, 4], [7, -9, 9], [1, -5, 16]]) {
      const step = (t - at) / 11;
      if (step >= 0 && step < .85) stretch(stone, 0, 0, 1 - step * .65, 1 - step * .65, x + Math.round(2 * step), y + Math.round(step * 10));
    }
    return canvas;
  };
})();
return fissure_16bit;
}
]);
