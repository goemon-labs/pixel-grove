window.pixelBatch("1821-16bit",[
function(){
const carnation_16bit = (() => {
  // カーネーション　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", M: "#831733", E: "#c81130", R: "#f72b42",
    P: "#ff6c69", V: "#144832", N: "#1a7c42", U: "#45b547",
    L: "#aced55", u: "#ffba98"
  };

  const stem = { x: -22, y: -8, rows: [
    ".............KKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKKKKKKKKKKKK..............",
    "............KKNNNNNNNNNNNNNNNKK..............",
    "............KKNNNNNNNNNNNNNNNKK..............",
    "............KKNNNNNNNNNNNNNNNKK..............",
    "............KKNNUUNNNNNNNNNNKKK..............",
    "............KKNNUUUNNNNNNNNNKK...............",
    "............KKNNNUUUNNNNNNNNKK...............",
    "............KKNNNNUUNNNNNNNNKK...............",
    "............KKKNNNUUUNNNNNNKKK...............",
    ".............KKKNNNUUUNNNNNKK................",
    "..............KKKNNNUUNNNNKKK.....KKKKKKKKKK.",
    ".KKKKKK........KKKNNNNNNNKKK....KKKKKKKKKKKKK",
    "KKKKKKKKKKKKK...KKKNNNNNVVKK...KKKKVUUUUUVVKK",
    "KKNNNNKKKKKKKKK..KKKKUVVVVKK.KKKKVUUUUUVVKKKK",
    "KKKNNNNNNNNNKKKKK.KKKVUVVVKKKKKKULUUUVVKKKKK.",
    ".KKKNNNNLLNNNNKKKK.KKVUVVVKKKKULLUUVVKKKKK...",
    "..KKKKNNNNLLLNNNKKKKKVUVVVKKULLUUVVKKKKK.....",
    "...KKKKKKNNNNLLNNKKKKVUVVVKULUUUVKKKKK.......",
    ".....KKKKKKKNNNNNNKKKVUVVVKUUUVVKKKK.........",
    "........KKKKKNNNNNNKKVUVVVUUUVKKKK...........",
    "...........KKKNNNNNNKVUVVVUUVKKKK............",
    "............KKKNNNNNNVUVVUUVKKK..............",
    ".............KKKNNNNNNUVVUKKKK...............",
    "..............KKKNNNNNUVUKKKK................",
    "...............KKKNNNNVUVKK..................",
    "................KKKNNNNUVKK..................",
    ".................KKKKNNUVKK..................",
    "..................KKKKNUVKK..................",
    "....................KKVUVKK..................",
    "....................KKVUVKK..................",
    "....................KKVVVKK..................",
    "....................KKVVVKK..................",
    "....................KKKKKKK..................",
    ".....................KKKKK..................."
  ] };

  const flower = { x: -21, y: -27, rows: [
    "................KKKKK..KKKK................",
    "...............KKKKKKKKKKKKK...............",
    "...........KKKKKKMMMKKKKMMKKKK.............",
    "..........KKKKKKKPPPMMKKPPMKKKKKK..........",
    ".........KKKMKMKKPPPPPMMPPPMMKKKKK.........",
    "........KKKMPMPMMMMMPPRRMMMPPKKMKKK........",
    "....KKKKKKMMMPPRRPPPMMEEPPPMPMMMMKKKK......",
    "...KKKKKKKPPPMMuMPPPPPMMPPPPMRRPPMKKKK.....",
    "...KKMKMKKPPPuuPPPPPPPRRRRRPPMMPPPMMKKK....",
    "...KKPMPMMPPPPPPPPRRPRuRRRRRPRRRRPPPKKKK...",
    "...KKPPPRRRRRPPEEMMMuuPPPMMRRRRRRRPPMMKK...",
    "..KKKPPPRRMMMRMEEPPPMMPPPPPMMEEMMMRRRRKKKK.",
    ".KKKMMPREEPPPMPMMPPPPPMMPPPPuEEPPPMRRRMKKKK",
    ".KKMPPMMMMuPPPPRRPPPPPRRRRuuPPPPPPPMEEPMMKK",
    "KKKPPPPMuuPPPPPRRRRRPRRRRRRRPPPMMMMMMMPPPKK",
    "KKMPPPPPMRPPPPRRRRRRRRRRRRRRRRRPPPPPRRRPPKK",
    "KKRPRRPPRMPPPMMEEMMMRREEMMMMMRRPPPPPRRRRRKK",
    "KKRRRRRPRRPPPPPMEPuPMMEEPPPPPMMRRRRRRRRRRKK",
    "KKRRRRRRERRRPMPRuuPPPPMMPPPPPRRRRRRREERRRKK",
    "KKERRREEEuRRRPMRRMPPPPRRRMMMMMRRRREEEERRRKK",
    "KKEREEEuuPPPRPPMRPMMPRRRMPPPPRERRREEEEERRKK",
    "KKEEEEEEEPPPRPPRMPPPMMEEPPPPPEEEEEEEEEEEEKK",
    "KKEEEEEMMEEEEEPERPPPPPMMPRRRREEEEEMMEEEEEKK",
    "KKEEMMMMMMMMEEEEERPPPPRRRRREEEEMMMMMMMMEEKK",
    "KKMMMMMMKMMMMMEEERRRPREERRREEMMMMMKMMMMMMKK",
    "KKMMKKKKKKKKMMMMEERREEEEREEMMMMKKKKKKKKMMKK",
    "KKKKKKKKKKKKKKMMMMEEEEEEEMMMMKKKKKKKKKKKKKK",
    ".KKKK......KKKKKMMMMMMMMMMMKKKKK......KKKK.",
    ".............KKKKKMMMMMMMKKKKK.............",
    "...............KKKKKKKKKKKKK...............",
    ".................KKKKKKKKK................."
  ] };

  const leftFrill = { x: -22, y: -14, rows: [
    ".K....K............",
    "KEKK.KEK...........",
    "KMPEKMREKK.K.......",
    ".KEPPMRREMKMK......",
    ".KMRRPPRREEMMK.....",
    "..KMRRRRRREEMMK....",
    "..KMEERRRRREEMMK...",
    "...KMEEERRRREEMK...",
    "...KMMEEEEERREEMK..",
    "....KMMMEEEEEEEMMK.",
    ".....KKMMMMMEEEEMMK",
    ".......KKMMMMMMMKK.",
    ".........KKMMMKK...",
    "...........KKK....."
  ] };

  const rightFrill = { x: 5, y: -14, rows: [
    "............K.....",
    "...........KMK....",
    "..........KMRK.KK.",
    "......K..KMPRMKMMK",
    ".....KMK.KPRRMRRMK",
    "....KMRMKMPRRRRMK.",
    "...KMRRRMPRRRRMMK.",
    "..KMMRRRPRRRRMMK..",
    ".KMMRRRRRRRRMMMK..",
    "KMMRRRRRRRRMMMK...",
    ".KMMMMMMMMMMKK....",
    "..KKMMMMMMKK......",
    "....KKMMKK........",
    "......KK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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
    const t = frame % 72;
    const s = Math.sin(t * Math.PI / 36);
    const wind = .14 * s;
    const x = Math.round(2 * s);
    const spread = .16 * (1 + Math.sin((t - 5) * Math.PI / 36));
    bend(stem, (_, y) => (24 - y) * s / 11);
    tilt(flower, 0, 1, wind, x);
    tilt(leftFrill, -6, -3, wind - spread, x, -Math.round(s));
    tilt(rightFrill, 6, -3, wind + spread, x, Math.round(s));
    return canvas;
  };
})();
return carnation_16bit;
},
function(){
const rapeseed_16bit = (() => {
  // 菜の花　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", j: "#472426", J: "#a84e29", O: "#df7119",
    G: "#ffb91f", Y: "#fff532", F: "#fffed6", V: "#144832",
    N: "#1a7c42", U: "#45b547", L: "#aced55", v: "#8ace38"
  };

  const stem = { x: -22, y: -16, rows: [
    "...........KKKK.....KKKKK....................",
    "..........KKKKKKK..KKKKKKK.....KKKK..........",
    "..........KKUUKKKKKKKVVVKK....KKKKKK.........",
    "..........KKUUUUKKKKKVVVKK..KKKKNNKK.........",
    "..........KKKUUUUUKKKUVVKK.KKKKNNNKK.........",
    "...........KKKKUUUUUKUVVKKKKKNNNNKKK.........",
    "............KKKKKUUUUUVVKKKKNNNNKKK..........",
    "..............KKKKKUUUUUKKKNNNKKKK...........",
    "................KKKKKUUUKNNNNKKKK............",
    "..................KKKUVVNNNNKKK..............",
    "...................KKUVNNNKKKK...............",
    "...................KKUVNNKKKK................",
    "...................KKUVVKKK..................",
    "...................KKUVVKK...................",
    "...................KKUVVKK...................",
    "...................KKUVVKK...................",
    "...................KKUVVKK...................",
    "......KKKK.........KKUVVKK...................",
    ".....KKKKKKK.......KKUVVKK...................",
    ".....KKVVKKKKKK....KKUVVKK...................",
    ".KKKKKKVUUVKKKKKK..KKUVVKK...................",
    "KKKKKKKKVUUUVVKKKK.KKUVVKK...................",
    "KKVVVVVVVUUUUUUVKKKKKUVVKK...................",
    "KKKVUUUUUUUUUUUUUKKKKUVVKK...........KKKK....",
    ".KKKVUUUUULLUUUUUUVKKUVVKK........KKKKKKKK...",
    "..KKKKVUUULLLLUUUUNVKUVVKK.....KKKKKKKVVKKKK.",
    "...KKKKUUUULLLLUNNUVVUVVKK...KKKKKKVVNNVKKKKK",
    "...KKVUUUUUUULLLUUUVVUVVKK.KKKKKVVNNUUNKKVVKK",
    "...KKKVUUUUUUULLLLUUVUVVKKKKKKVVNUUUUNVVNNKKK",
    "....KKKKVUUUUUULLLLUVVVVKKKKVNUULLUUNNNNNKKK.",
    ".....KKKKVVUUUUUULLUUVVVKKVNUULLUUUNNNNNKKK..",
    ".......KKKKVVVVVVVVVVVVVKVNULLUUUUNNNNNVKK...",
    "........KKKKKVVVVVVVVVVVKVNUUUUUNNNNNVVKKK...",
    "..........KKKKKKKKKKKUVVVNUUNNNNNNNNVVKKK....",
    "............KKKKKKKKKUVVVNNNNNNNNVVVVKKK.....",
    "...................KKUVVNNNVVVVVVVVKKKK......",
    "...................KKUVVVVVVVVVVKKKKKK.......",
    "...................KKUVVKKKKKKKKKKKK.........",
    "...................KKUVVKKKKKKKKK............",
    "...................KKUVVKK...................",
    "...................KKVVVKK...................",
    "...................KKVVVKK...................",
    "...................KKVVVKK...................",
    "...................KKKKKKK...................",
    "....................KKKKK...................."
  ] };

  const spray = { x: -14, y: -27, rows: [
    "..............KKK.........",
    ".............KUUUK........",
    "............KvvvUUKK......",
    ".......KKK..KvYYUUUUK.....",
    "......KUUUKKVvvvUUVUUK....",
    ".....KvvvUUKVUUUUUVUUK....",
    ".....KvYYUUKUUUUUUVUUVK...",
    "....KVvvvUUvvvUUUVUUUUUK..",
    "...KKVUUUUUvYYUUVVUvvvUUK.",
    "..KUUUUUUUVvvvUUVUUvYYUUK.",
    ".KvvvUUUUUVUUUUUVVVvvvUUVK",
    ".KvYYUUVVVVUUUUUVVVUUUUUVK",
    "KVvvvUUVVVKVUUUVKKVUUUUUVK",
    "KVUUUUUVKKKVVVVVK.KVUUUVK.",
    "KVUUUUUVK..KVVVK..KVVVVVK.",
    ".KVUUUVK....KKK....KVVVK..",
    ".KVVVVVK............KKK...",
    "..KVVVK...................",
    "...KKK...................."
  ] };

  const flower = { x: -7, y: -8, rows: [
    "...jjj...jjj...",
    "..jGGGj.jGGGj..",
    ".jGYGGGjGYGGGj.",
    "jGYYYGGGYYYGGGj",
    "jYYYYYGYYYYYGGj",
    "jGYYYGGGYYYGGGj",
    "jJGYGGGOGYGGGJj",
    ".jJGGGFFOGGGJj.",
    ".jGYGOFFOOGGGj.",
    "jGYYYGOOOYYGGGj",
    "jYYYYYGOYYYYGGj",
    "jGYYYGGGYYYGGGj",
    "jJGYGGGJGYGGGJj",
    ".jJGGGJjJGGGJj.",
    "..jJJJj.jJJJj..",
    "...jjj...jjj..."
  ] };

  const buds = { x: -6, y: -6, rows: [
    ".......KKK...",
    "....KKKLLLK..",
    "...KUUYYYLLK.",
    "..KvvvYYYLLK.",
    ".KvvvVYYYLLVK",
    "KVUvvVLLLLLVK",
    "KVUUUVLLLLLVK",
    "KVVUUUVLLLVK.",
    ".KVVUUVVVVVK.",
    "..KVVVVVVVK..",
    "...KVVVKKK...",
    "....KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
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
    const t = frame % 84;
    const a = t * Math.PI / 42;
    const drift = y => Math.sin(a + y * .04) * (24 - y) * .077;
    bend(stem, (_, y) => drift(y));
    bend(spray, (_, y) => drift(y));
    for (const [x, y, lag] of [[-10, -9, -1], [8, -8, -1], [-1, -4, -1], [-5, -16, 3], [6, -14, 13], [0, -20, 24]]) {
      const open = lag < 0 ? 1 : pulse(t - lag, 0, 10, 40, 54);
      const dx = x + Math.round(drift(y));
      if (open < .4) paint(buds, dx, y);
      if (open > .2) stretch(flower, 0, 0, .1 + open * .86, open, dx, y);
    }
    return canvas;
  };
})();
return rapeseed_16bit;
},
function(){
const aloe_16bit = (() => {
  // アロエ　12fps・80コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", I: "#fff6b7", F: "#fff1ca", V: "#0a413c",
    N: "#157552", U: "#42ae59", L: "#9dda57"
  };

  const middle = { x: -9, y: -26, rows: [
    "................KKK....",
    "...............KKKKK...",
    ".KKK..........KKKVKK...",
    "KKKKK........KKKVVKK...",
    "KKVKKKK.....KKKVUVKK...",
    "KKVVKKKK...KKKVVUVKK...",
    "KKVNVVKKK..KKVVUUVKK...",
    "KKKNNVVKKKKKKVVUNKKK...",
    ".KKNNVVVKKKKVVNUNKK....",
    ".KKVNNVVVKKKVVUUVKKK...",
    ".KKVNNNVVVKKVNUUIIKK...",
    ".KKVNLNNVVKKVNUNIIKK...",
    ".KKVNLNNVVVVVUUNVVKK...",
    ".KKKNNLNNVVVNUUNVVKKK..",
    ".KKIINLNNVVVNUUNNVVKK..",
    ".KKIINLNNVVVNUUNNVVKKK.",
    ".KKKVNLNNNVVNUUUNVVVKK.",
    "..KKVNNLNNVNNUUUNNVVKKK",
    ".KKKVNNLNNVNNULLNNVVVKK",
    ".KKVVNNLNNVNUULLNNVVVKK",
    ".KKVVNNNNNVNUUUUUNNVVKK",
    ".KKVNNNNNNNNLUUUUNNVVKK",
    "KKKVNNNNNNNNUUUUUNNVKKK",
    "KKVVNNNNNNNNUUUUUNNVKK.",
    "KKVVNNNNNNNNUUUUNNVVKK.",
    "KKVVNNNNNNNNUUUUNNVVKK.",
    "KKVVVNNNNNNNUUUNNNVVKK.",
    "KKKVVNNNNNNNUUUNNNVKKK.",
    ".KKVVNNNNNNNUUUNNVVKK..",
    ".KKVVNNNNNNNUUNNNVVKK..",
    ".KKKVVNNNNNUUUNNNVVKK..",
    "..KKVVNNNNNUUUNNNVVKK..",
    "..KKVVNNNNNUUNNNVVKKK..",
    "..KKVVNNNNNUUNNNVVKK...",
    "..KKKVVNNNNUNNNNVVKK...",
    "...KKVVNNNNUVVVVVKKK...",
    "...KKVVVVVVVVVVVKKK....",
    "...KKKVVVVVVVVVVKK.....",
    "....KKVVVVVVVVVKKK.....",
    "....KKKKKKVVVVKKK......",
    ".....KKKKKKKKKKK.......",
    ".........KKKKKK........"
  ] };

  const left = { x: -24, y: -15, rows: [
    ".KKKK.....................",
    "KVVVVKKKKK................",
    ".KNUUVVVVVK...............",
    ".KVNUUUVVVVK..............",
    "..KVNUUUUUVVKK.K..........",
    "...KNNUULLUUVVKIK.........",
    "...KVNFFLLLUUVVIK.........",
    "...KFFFFFLLLLUIIIK........",
    "....KKFFFULLLLIIIK........",
    ".....KVNNUUULLLIIK........",
    "......KVNNUUULLUVVK.......",
    "......KVNNNUUUUUUVK.......",
    "......KVVNNLLUUUUVK.......",
    "......KKIINLLUUUUUVK......",
    ".....KIIIINNNUUUUUVK......",
    "......KKIINNNULUUUVK......",
    ".......KVVNNNNUUUUVVK.....",
    ".......KVVNNNNUUUUUVK.....",
    ".......KVVNNNNNUUUUVK.....",
    "........KVNNNNNNUUUVVK....",
    "........KVVNNNNNNUUVVK....",
    "........KVVNNNNNNUUUVK....",
    "........KVVVNNNNNNUUVVK...",
    ".........KVVVVNNNNNUNVK...",
    "..........KKVVVVNNNNNVVK..",
    "............KKVVVNNNNVVK..",
    "..............KVVVVNNNVK..",
    "...............KKVVVVNVVK.",
    ".................KKVVVVVK.",
    "...................KVVVVK.",
    "....................KKVVVK",
    "......................KKVK",
    "........................K."
  ] };

  const right = { x: -3, y: -19, rows: [
    ".........................KKK.",
    ".......................KKKKKK",
    ".....................KKKKKVKK",
    "...................KKKKKVNKKK",
    ".................KKKKKVNUVKK.",
    "................KKKKVVUUNKKK.",
    "...............KKKVVNUUNKKK..",
    "............KKKKKVNUUUUKKK...",
    "...........KKKKKVNUUUUNKK....",
    "...........KKIIVNULLUNKKK....",
    "...........KKIIIILLFFFFKK....",
    "...........KKKIILLLFFFKKK....",
    "..........KKKVILLLUFVKKK.....",
    ".........KKKVVULLUNNVKK......",
    ".........KKVVULLLNNVVKK......",
    "........KKKVNLLLLLNVVKK......",
    ".......KKKVNLLLULLNVKKK......",
    ".......KKVVULLUUNNNVKK.......",
    "......KKKVNUUUUUNNVVKK.......",
    "......KKVVUUUUUNNIIVKKK......",
    "......KKVNUUUULLNIIIIKK......",
    ".....KKKVNUUUUNNNIIKKKK......",
    ".....KKVVUUUUUNNNVVKKK.......",
    ".....KKVNUUUUNNNNVVKK........",
    "....KKKVNUUUNNNNNVKKK........",
    "....KKVVUUUNNNNNVVKK.........",
    "....KKVNUUUNNNNNVKKK.........",
    "...KKKVUUUNNNNNVVKK..........",
    "...KKVVUUNNNNNNVKKK..........",
    "...KKVNUNNNNNNVVKK...........",
    "..KKKVUUNNNNNNVKKK...........",
    "..KKVVUNNNNNNVVKK............",
    "..KKVNNNNNNNNVKKK............",
    ".KKKVNNNNNNNVVKK.............",
    ".KKVVNNNNNVVVKKK.............",
    ".KKVNNNNVVVKKKK..............",
    "KKKVNNVVVKKKKK...............",
    "KKVVVVKKKKKK.................",
    "KKVVKKKKKK...................",
    "KKKKKKK......................",
    ".KKKK........................"
  ] };

  const front = { x: -27, y: -8, rows: [
    ".........................KKK..........................",
    "........................KKKKK.........................",
    "........................KKVKKK........................",
    ".......................KKKUVKK........................",
    ".......................KKVUVKKK.......................",
    ".......................KKVLVVKKK......................",
    "......................KKKNLUVVKK......................",
    "......................KKVULUVVKKK.....................",
    ".....................KKKVULUVVVKK.....................",
    "..........KKKKKKK....KKVVULUVVVKKK....................",
    ".....KKKKKKKKKKKKKK..KKVNULUUVVVKK....................",
    "....KKKKKKKVVVVVKKKKKKKVNLUUUNVVKK........KKKKK.......",
    "...KKKVVVVVNNNVVVVKKKKKVNLUUUNVVKKK....KKKKKKKKKK.....",
    "..KKKVVVVNUUUUUNNNVVKKKVULUUUNIIIKK..KKKKKKVVVKKKKK...",
    ".KKKVVUULLLLLUUUUUUUNVVVULUUUNNVVKKKKKKKVVVUUNVVKKKKK.",
    "KKKVUUUULLLLLLLLLUUUUNVVULUUUNNVVKKKKKVVVUUUUUUUNVKKKK",
    "KKVNNNNUUUUULLLLLUUUUUVVULUULLNVVKKVVVNUULUUUUUUUUNVKK",
    "KKKKVVNNNNNNUIUUUUUUUUVVUUUULLNNVVVVNUULLUUUUUNNNVKKKK",
    ".KKKKKKVVVINNNNUIIUUUUVNNULLUNNNVVNUUULUUNNNNVKKKKKKK.",
    "...KKKKKKIIIIVNNIIUUUUVNNULLNNNNVVUULLUNINVVKKKKKKK...",
    "......KKIIIKVVVNNUUUUVVNNUUUNNNNVVULUUNNIIVKKKK.......",
    "......KKKKKKKVVVNUULLVVNNNUUNNNVVVUUUNNIIIIKK.........",
    ".......KKKKKKKVVVNUUUVVVNNUUNNNVVVUNNNNVVVKKK.........",
    "............KKKVVVNUUUVVNNUUNNVVVUNNNNVVVKKK..........",
    ".............KKVVVINNUVVVNNUNNVVVNNNNVVVKKK...........",
    ".............KKKIIIIINNVVNNUNNVVNNNVVVVKKK............",
    ".............KKIIIVVVVVVVVNNNVVVVVVVVVKKK.............",
    ".............KKKKKVVVVVVVVNNNVVVVVVVKKKK..............",
    "..............KKKKKKKKKKVVVNVVVVKKKKKKK...............",
    ".................KKKKKKKKKVNVKKKKKKKK.................",
    ".......................KKKVVVKKKK.....................",
    "........................KKKVKKK.......................",
    ".........................KKKKK........................",
    "..........................KKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 80;
    const wind = t * Math.PI / 40;
    for (const [blade, lag] of [[middle, 1.5], [left, 0], [right, .5], [front, 1.9]]) {
      bend(blade, (_, y) => Math.max(0, 18 - y) * .068 * Math.sin(wind - lag + y * .033));
    }
    return canvas;
  };
})();
return aloe_16bit;
},
function(){
const camellia_16bit = (() => {
  // ツバキ　12fps・76コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1823", M: "#8e102e", E: "#c20c28", R: "#f33039",
    P: "#ff7170", G: "#ffbd32", Y: "#fff38b", F: "#fff1ca",
    V: "#103934", N: "#146348", U: "#219052", L: "#80da7f",
    u: "#ffcedc"
  };

  const leaves = { x: -24, y: 0, rows: [
    ".................KKKK..............................",
    "..............KKKKKKKK.............................",
    "..........KKKKKKKKVVKKKK...........................",
    "........KKKKKKKVVVVVVKKKK..........................",
    ".......KKKKVVVVVVNNVVVVKKK.........................",
    "......KKKVVVVVNNNNNNVVVVKKKKKKKKKK.................",
    "......KKVVVUUUUUUUUUVVVVVKKKKKKKKKKKKKKK...........",
    ".....KKKVNUUUUUUUUUVVVNVVKKKVVVVVKKKKKKKKKKK.......",
    "....KKKVNUUUUUUUUUVVVNNNVVVVVVNNNNNNVVVKKKKKK......",
    "...KKKVVUUUUUUUUUVVVNVVNNNNNNNNUUUUUUNVVVVVKKK.....",
    "...KKVVUUULUUUUUVVVNNVVNNUUUUUUUUUUUUUUNVVVVKK.....",
    "..KKKVUUULUUUUUVVVNNNVVVNNNUUUUUUUUUUUUUUNVVKKK....",
    ".KKKVNUULUUUUUVVVNNNNVVVNNVVNUUUUUUUUUUVUUUVVKKK...",
    ".KKVVNULUUUUVVVVNNNNNVVVNNNNVVVVUUUUUVVUUUUUVVKK...",
    ".KKVNUUUUUUVVVVNNNNNNVVVNNNNNNNVVVVVVUUUUUUUUVKKK..",
    ".KKVNUUUUUVVVNNNNNNNNVVVVNNNNNNNVNNVVVVUUUUUUVVKKK.",
    ".KKVNUUUUVVVNNNNNNNNVVKKVNNNNNNNVNNNNNNVVVVUUUVVKK.",
    ".KKVNUUUVVVNNNNNNNNVVKKKKKVNNNNNNVNNNNNNNNNVVNNVKKK",
    "KKKVUUUVVVNNNNNNNVVKKKKKKKKVVVNNNNNNNNNNNNNNVVVVVKK",
    "KKVNUNVVVNNNNNVVVVKKKK...KKKKVVVVNNNNNVVVVVVVVVKKKK",
    "KKVNNVVVNNNVVVVVVKKK......KKKKKVVVVVVVVVVVVVKKKKKK.",
    "KKVNVVVNVVVVVVKKKKK.........KKKKKKKVVVVVKKKKKKKK...",
    "KKVNVVVVVVKKKKKKKK............KKKKKKKKKKKKKKK......",
    "KKVVVKKKKKKKKKK...................KKKKKKK..........",
    "KKKKKKKKKKK........................................",
    ".KKKKK............................................."
  ] };

  const flower = { x: -24, y: -25, rows: [
    ".......................KKKKKKKK.................",
    "...................KKKKKKKKKKKKKKK..............",
    "..................KKKKKKRRRRREKKKKKK............",
    "...........KKKKKKKKKRRPPPPPPRRRRRKKKK...........",
    "........KKKKKKKKKKKRPPPRRRRRRRRRRREKKK..........",
    ".......KKKKKRRRRRERPPRRRRRRRRRRRRRREKKK.........",
    "......KKKRRPPPPPRRPPRRRRRRRRRRRRRRRREKKKKK......",
    ".....KKKRPPPRRRRRPPRRRRRRREEERRRRRRRREKKKKK.....",
    "....KKKRPPRRRRRRRRRRRMMMRREEEEERRPPPRRRREKKK....",
    "....KKRPPRRRRRRRRRRMMMMMMMMMEEEEEPRRRRRRREKKK...",
    "...KKKRPRRuRRRRRMRMMRRRRREMMMMEEERRRRRRRRREKKK..",
    "...KKRPPRuRRRRRRMMMRRRRRRRRRRREMRRRRRRRRRRREKKK.",
    "...KKRRRuRRRRRRMMEPPRRRRRRRRRRREMRRRRRRRRRREMKK.",
    "...KKRRRRRRRRRMEEPPPRFRRRRRRRPRREMRRRRRRRRREEKK.",
    "...KKMRRRRRRRREERPPRYYYRRFRRRRPREMMRRRRRRRRREKKK",
    "...KKMRRRRRRRMERPPPRRYRRYYYRRFRPREMMRRRRRRRREMKK",
    "...KKKMRRRRRREEPPPFRRGRRRYRRYYYRPEEMMRRRRRRREMKK",
    "...KKKRRPPPPMERPPYYYRRGRRGRRRYRREEEMMRRRRRREEMKK",
    "..KKKRPPPRRRMERRRRYRRFGRRFRRRGRRFEEMMRRMRRREEMKK",
    ".KKKRPPRRRRMMERRRRRGYYYRYYYRFRRYYYEMMRRRMMREEMKK",
    ".KKRPPRRRRRMERRRRRRGRYGRRYRYYYRGYEEMRRMMMMEEMKKK",
    "KKKRPRRRMMRMERRRRRRGRRGRRGRRYRRGEEEMMMMMMEEEMKK.",
    "KKRPPRRRMMMMERPPPRRRGRGRRGRGGRGEEEEMMMMRREEMMKK.",
    "KKRRRRRRRMMMMMPPPPPPGMGGRGRGGEGEMEMMMRPRRREMKKK.",
    "KKRRRRRRRRMMMMRRPPPPGRGGRGRGEGMMMMMRPPRRRREMKK..",
    "KKMRRRRRRRRMMMRRRRRRRGRGRGGGEGMMMMRRRRRRRREMKK..",
    "KKMRRRRRRRRRMMMRRRRRRGRGRGGGGMMRPPRRMMRRREEMKK..",
    "KKKMRRRRRRRPMMMRRRRRRRRRREMMMRPPPPRRMRRRREEMKK..",
    ".KKMERRRRRRRRMMRRRRRRRRRRRMRPPPPPRRMMRRRREEMKK..",
    ".KKMMERRRRRRRRMRRRRRRRRRRRRPPPPRRRMMRRRREEMKKK..",
    ".KKKMMEEERMRRRRMPRRRRRRRRRRPPRRRRRMMMRREEMMKK...",
    "..KKKMMEEEMRRRRRRPPRRRRRRRRRRRRRRMMMMEEEEMKKK...",
    "...KKKMMMMEMRRRRRMRPPRRRRRRRRRRMMMMMEEEMMMKK....",
    "....KKKMMMMMERRRRRMMRPRRRRRRRMMMMMEEEMMMMKKK....",
    ".....KKKKKMMMEERRRRMMMMRRRMMMMMMMMMMMMMMKKK.....",
    "......KKKKKKMMMEEEERRRRMMMMMEEMMMKMMMKKKKK......",
    ".........KKKKMMMEEEEEEEEEEEEEMMMKKKKKKKKK.......",
    "...........KKKKMMMMMEEEEEMMMMMKKKKKKKK..........",
    "............KKKKMMMMMMMMMMMMMKKKK...............",
    "..............KKKKKKMMMMMKKKKKK.................",
    "...............KKKKKKKKKKKKKKK..................",
    "...................KKKKKKK......................"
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
    const t = frame % 76;
    const nod = pulse(t, 6, 27, 35, 55);
    paint(leaves);
    const x = Math.round(11 + 6 * Math.sin(t * Math.PI / 38));
    span(x, 11 + Math.round((x - 10) * .4), 3, "L");
    tilt(flower, -1, 9, .105 * nod, 0, Math.round(nod * 2));
    return canvas;
  };
})();
return camellia_16bit;
},
function(){
const branchcoral_16bit = (() => {
  // 枝サンゴ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#351c2f", M: "#8c2246", E: "#d02b49", R: "#fe564c",
    P: "#ffae79", Y: "#fff38b", F: "#fff1ca", s: "#ff9a61"
  };

  const coral = { x: -29, y: -26, rows: [
    ".................................KKK.......KKKKKK........",
    "................................KKKKK.....KKKKKKKK.......",
    ".......................KKK.....KKKEKKK...KKKEEEMKKK......",
    "................KKKKK.KKKKK...KKKssEKKK.KKKEREEEMKKK.....",
    "...............KKKKKKKKKEKKKKKKKEssEEKK.KKERssEEEMKKK....",
    "..............KKKEMMKKKssEKKKKKKEREEEKK.KKRRssREEMMKKK...",
    "...........KKKKKssEMMKEssEEEEEMKEREEEKKKKKRRRRREEMMKKKK..",
    "..........KKKKKEssEEMMEREEERREEMEREEEKKKKKRRRRREEMMKEKKK.",
    ".........KKKEKKEREEEMMEREEERRREEEREEEKKEKKRRRRREEMMssEKKK",
    "........KKKssEKEREEEMMEREEEssRREEREEEKssEKRRRRREEMEssEEKK",
    "........KKEssEEEREEEMMEREEEssRREEssEEEssEERRRRREEMEREEEKK",
    "........KKEREEEEREEEMMEREEERRRREEssEEEREEERRRRREEMEssEEKK",
    "......KKKKEREEEEREEEMMEREEERRRREREEEKEREEERRRRREEEEssEEKK",
    ".....KKKKKEssEEEREEEMMEssEERRRREREEEKEssEERRssREERREEEKKK",
    "....KKKEMMEssEEEREEEMMEssEERRREREEEMKEssEERRssEEREEEEKKK.",
    "...KKKssEMMEREEEEEEEMMKEREEEREREEEMMKKEREEERREEREEEEEKKK.",
    "...KKEssEEMMEREEEEEEMMKKEREEEssEEEMMKKKERssEssREEEMssEKKK",
    "...KKEREEEMMKERREEEEMMKKKEREEssEEEEMKKKEEssEssEEEMEssEEKK",
    "...KKEREEEMMKKEERssEMMKKKEREEEEEREEMMKERREEEEEEEMKEREEEKK",
    "...KKEREEEMMKKKEEssEssKKKMEREEERREEMMERssREEEEMMMKEREEEKK",
    "...KKEREEEMMKKKMEEEEEMMKKKRERssEREEMMRRssREEEMMMKKEREEEKK",
    "...KKEREEEMMKKKMEMMEEMMKKKRREssEEEEMMERRRREEMMMKKKEREEEKK",
    "...KKEREEEMMKKKKEMMEEMMKKKRRREEEREEMssERRREEMMKKKKEREEEKK",
    "...KKEREEEMMKKKKEssEEMMKKKRRRRMMREEEssEERREEMMKKKEREEEKKK",
    "...KKEssEEMMKKKKMEssEEMMKKRRRRMMREEREEERRREEMMKKKEREEEKK.",
    "...KKEssEEEEMMKKMEssEEMMKKRRRRssREEREEERRREEMMKKKEREEEKK.",
    "..KKKMERMMEEEEMMKEREEEMMKKRRRRRRRssEEERRRREEMMKKKEssEEKK.",
    ".KKKEMMEMMREEEEMEREEEMMMKKRRRRRREssEERRRRMMEMMKEEEssEEKK.",
    "KKKssEMMssERRssEEREEEMMMKKRRRRRREREEERRRRMMEMMEERREEEKKK.",
    "KKEssEEMMMEEEssEREEEMMMKKKRRRssREREEERRRRssEEERREEEEKKK..",
    "KKEREEEMMMMMEREEREEEMMMKKKRRRssREREEERRRMMEEEREEEEEKKK...",
    "KKEssEEMMKMMEREREEEMMMKKKRRRRRRREREEERRRMMERREEEEKKKK....",
    "KKEssEEMMKKKERssEEEMMMKKKRRRRMMREREEERRRssREEEEKKKKK.....",
    "KKMEREEEMMKKEEssEEMMMKKKRRRRRMMREREEERREssEEEEKKKK.......",
    "KKMMEREEEMMKEREEEMMMMKKKRRRRRssMMREEERRsEEEEMMKK.........",
    "KKKMEREEEEEEEEMMEEEMMKKRRRRRRRRMMREEERRRREEEMMKK.........",
    ".KKKMERssEEEEEMMEsMMMMKRRRRRMMRssREEERRREEEMMMKK.........",
    "..KKMMEssRRRRRssRsMMEMRRRRRRMMEEEREEERREEEMMMKKK.........",
    "..KKKMMEEEEEEEEEEEssMMRRRRRRssEEEssEEREEEMMMKKK..........",
    "...KKKMMEEEEEEEEEEEEEERRsMMRRMMMEssEEEEEMMMKKK...........",
    "....KKKMMMMMMMMMEEREEEERsMMMMMMMMMMEEEEMMMKKK............",
    ".....KKKMMMMMMMMMMERREEMMssMREEEMMMMMEMMMKKK.............",
    "......KKKKKKKKKKMMREERMMMEERRRREEEMMMMMMKKK..............",
    ".......KKKKKKKKKKKRRMMMssERRRRRRREEMMMMKKK...............",
    "...............KKKRMMMEERRRRRMMRRREEEMMKK................",
    "..............KKKKMMEEERRRRRRMMEEEMMEEMKKKK..............",
    ".............KKKMMEEEERRREEEEssEEEMMEEEEKKKKK............",
    "............KKKMMEEEEEEEEEEEEEEEEEssEEEEEMKKKK...........",
    "............KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...........",
    "............KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK...........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const polyp = { x: -4, y: -4, rows: [
    "....K....",
    ".KKKYKKK.",
    "KFFKYKFFK",
    "KFFKYKFFK",
    ".KPPYPPK.",
    ".KPPPPPK.",
    "..KKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 37, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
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
    const t = frame % 72;
    paint(coral);
    const tips = [[-24,4], [-21,-9], [-17,-16], [-11,-18], [-5,-20], [5,-22], [10,-16], [17,-20], [23,-17], [23,-9]];
    tips.forEach(([x, y], i) => {
      const bloom = pulse((t + 72 - i * 5) % 72, 0, 7, 13, 24);
      if (bloom > .1) stretch(polyp, 0, 0, bloom, bloom, x, y - 2);
      else disk(x, y - 1, 1, "P");
    });
    return canvas;
  };
})();
return branchcoral_16bit;
},
function(){
const clay_16bit = (() => {
  // 粘土　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#341a24", j: "#6a2e2c", H: "#91402d", J: "#b95332",
    O: "#d97445", T: "#f59563", I: "#ffc693"
  };

  const lump = { x: -24, y: -18, rows: [
    "................KKKKKK.............................",
    "..............KKKKKKKKKKKK.........................",
    "............KKKKKjjjjKKKKKK........................",
    "..........KKKKKjjJJJjjjjjKKKK......................",
    ".........KKKKjjJJTTTJJJJjjKKKK...KKKKKKK...........",
    ".........KKjjJJTTTTTTTTJJJHjKKKKKKKKKKKKK..........",
    "........KKKJJTTTTTTTHHTTTJJJHKKKKKjjjjjKKK.........",
    "........KKjJJIIITTHHHHHHTTTJJJHjjjJJJJHHKKK........",
    ".......KKKJJTIIIHHHHHHHHHHHTTJJJOOOTTTTHHKKK.......",
    ".......KKjJJTTTTTJJJJJHHHHHHHHHHHHHHHIIIHHKKK......",
    "......KKKjJTTTTTTTJJJJJJJJJJJJJJHHHHTTTTTJHKKK.....",
    "......KKjjOTTTTTTTTJJJJJJJJJJJJHHHOOOOTTTTJjKKK....",
    ".....KKKjOTTTTTTTTTTHJJJJJJJJHHTTOOOOOOOOOJJjKKK...",
    "....KKKjjOOTTTTTTTTTTHHHHHHTTTTTOOOOOOOOOOOJHjKK...",
    "....KKjjOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOHHHHjKK...",
    "...KKKjOOTIITTTTTTIIIIITTTTTTTOOOOOOOOHHHHHHHjKK...",
    "..KKKjHOOIIITTTTTTIIIIITTTTTTOOOOOHHHHHHHHHHjjKK...",
    ".KKKjHOOIIITTTTTTTTTTTTTTTTOOOHHHHHHHHHHHHHHjjKK...",
    ".KKjHJOIIITTTTTTTTTTTTTTTOOOOHHHHHHHHHHJJJJHHjKK...",
    ".KKjJJTIITTTTTOOOTTTTTOOOOOOHHHHHHHJJJJJJJJHHjKK...",
    ".KKjJOOTTTTTTOOOOOOOOOOOOOHHHHHHOOOOOOOOOOOJHHKK...",
    ".KKjJOOTTTTTOOOOOOOOOOOOOHHHHHHOOTTTTTTTTOOJJHKKK..",
    ".KKjJOOOTTOOOOOOOOOOOOOHHHHHHOOOOTTTTTTTTOOOJJHKK..",
    "KKKJJJOOTOOOOHHOOOOHHHHHHHHHOOOOOOOOOOOOOOOOJJHKKK.",
    "KKjJJJJOOOOHHHHHHHHHHHHHOOOOOOOOOJJJJJJJJJJJJJJHKK.",
    "KKjJJJJJOHHHHHHHHHOOOOOOOOOOOOOJJJJJJJJJJJJJJJHHKKK",
    "KKjJJJJJJJOHHHHOOOOOOOOOOOOOOJJJJJJJJJJJJJJJJHHjjKK",
    "KKjHJJJJJJHOOOJJOOOOOOOOOOOJJJJJJJJJHJJJJJJHHHHjjKK",
    "KKjjHJJJJJJHJJJJJJOOOOOJJJJJJJJJJJJHJJJJJJHHHHjjKKK",
    "KKKjjHJJJJJJHHJJJJJJJJJJJJJJJJJJJJHJJJJHHjjHHjjjKK.",
    ".KKjjjHJJJJJJJHHHHHHHHHHJJJJJJJJJHJHHHHHHjjjjjjKKK.",
    ".KKKjjjjJJJHHHHjHHHHHHHHHHHHHHHHHjHHHHjjjjjjjjKKK..",
    "..KKjjjjjjjjjjjjjjjjHHHHHHHHHHHjjjjjjjjjjjjKKKKK...",
    "..KKKKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKjjjjjjjjjjjjKKKKKKKKKKKKK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 60;
    const push = pulse(t, 4, 21, 28, 51);
    const stretchX = 1 + push * .108;
    stretch(lump, 0, 16, stretchX, 1 - push * .18);
    return canvas;
  };
})();
return clay_16bit;
},
function(){
const amber_16bit = (() => {
  // 琥珀　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#3d1924", W: "#fffcf5", j: "#772229", H: "#a3341e",
    J: "#cd4b0f", O: "#eb6d08", T: "#ff9012", G: "#ffbe1c",
    Y: "#fff15b", I: "#ffdb76", F: "#fff3a6"
  };

  const resin = { x: -24, y: -24, rows: [
    ".........................KKKKKKK.................",
    ".....................KKKKKKKKKKKKKKK.............",
    "..................KKKKKKKKjjjjjKKKKKK............",
    "..............KKKKKKKKjjjjjOOOjjjjjKKK...........",
    "............KKKKKKKjjjjHOOTGGGTTOOjjKKK..........",
    "...........KKKKjjjjjHOTTGGGYYYGGGTTTjKKKK........",
    "..........KKKjjjHHTTGGYYYYYYYYYYGGGTTjKKKK.......",
    "........KKKKjjHTTGGYYYYYYYYYYYYYYYGGTTjjKKK......",
    ".......KKKKjjOTGGYYYFFYYYYYYYYYYYYYGGTTjjKKK.....",
    "......KKKjjjOTGGYYFFFFFFFYYYYYGGGGGGITTTjjKKK....",
    ".....KKKjjHOTGGYFFWWFFFFYGGGGGGGGGGGGITTTjjKKK...",
    "....KKKjjHOTGYFFWWWWFFYGGGGGGGGGGGGGGGITTOjjKK...",
    "....KKjjHHOGYFWWWWWFYGGGGGGGGGGGGGGGGGIGTTOjKKK..",
    "....KKjHHOGGYFWWWFYGGGGGGGGGGGGJJJJGGGGITTOjjKK..",
    "...KKKjHOGGYFFFFFFGGGGGGGGJJJJJJJJJJTGGGITTOjKK..",
    "...KKjjOGGGYFFFFFGGGGGGGJJJJJJJOOJJJJTTGGTTOjKKK.",
    "...KKjHTGGYFFFFFGGGGGTTJJTTTJOOOOOJJJTTTTGTTHjKK.",
    "...KKjHTGGYFFFFFGGTYYJJJJYYTOOOOOYYOJJTTTTTTOjKK.",
    "...KKjTGGYFFFFFGGTOHHHJJHTTTHOOOOHHHOJJTTTTTOjKKK",
    "...KKjTGGYGGGGGGTOJJHJOOOHHHOOOOOOHOOJJTTTTTOHjKK",
    "..KKKjTGWWGGGGGGOJJJJOOOOOHOOYYOOOOOJJJTTTTOOHjKK",
    "..KKjHTGWWGGGGGOOJJJJOOOOOOOOHHHOOOOJJJTTTTOOHjKK",
    "..KKjTGGWWGGGGOOOJJJOOOOOOOOOOHOOOOJJJJTTTTOHHjKK",
    "..KKjTGGWWGGGOOOOJJJOOOOOOOOOOOOOOOJJJOTTTTOHHjKK",
    ".KKKjTGGGGGGTOOOOJJOOOOOOOOOOOOOOOJJJJTTTTTOHHjKK",
    ".KKjjTGGGGGGTOTTTJJOOOOOOOOOOOOTTTJJJTTTTTTOHHjKK",
    ".KKjjTTGGGGTOOYYTJOOOOOOOOOOOOOYYTJJTTGTTTOOHHjKK",
    ".KKjjOTGGGTTOHTTTHJOOOOOOOOOOOHTTTHTTGGTTTGOHHjKK",
    "KKKjOOTTGGTTOOHHHJJJJOOOOOOOOOJHHHTTTGGTTTGHHjKKK",
    "KKjjOOTTGTTOOOJHJJJJJJJOOOOOOJJTHTTTGGGTOOGHHjKK.",
    "KKjjOOTTTTTOOJJJJJJYYJJJJOOJJTTTTTTGGGGTOOGHHjKK.",
    "KKjjHOOTTTTYYOJJJJJHHHJJJJJJTTTTTGGYGGGTOOOHHjKK.",
    "KKKjHOOOTTTHHHOOJJJJHJJJJJTTTTTTGGYGGGTOOOOHHjKK.",
    ".KKjHHOOOTTTHTTOOOJJJTTTTTTTTTGGYYYGGTOOOOHHHjKK.",
    ".KKKjHOOOOGGGTTTTTTTTTTTTTTTGGGYYYGGTOOOOOHHHjKK.",
    "..KKjHHOOOTGGGGGGGTTTTTTGGGGGYYYYGGTTOOOOHHHjKKK.",
    "..KKjjHHOOOTGGGGGGGGGGGYYGGYYYYYYTTTOOOFOHHjKKK..",
    "..KKKjHHHOOOTGGGGGGGGGGHHHYYYYYYTTTOOOFOHHHKKK...",
    "...KKjjHHHOOOOGGYYYYYYYYHYYYYYGTTTOOOFOOHHjKK....",
    "...KKKjHHHHOOOOGGGYYYYYYYYYYGTTTOOOOFOOHHjKKK....",
    "....KKjjHHHHOOOOOOOOGGYYYGTTOOOOOOOOOHHHjKKK.....",
    "....KKKjjjHHHOOOOOOOOOOOOOOOOOOOOOHHHHjjKKK......",
    ".....KKKKjjHHHOOOOOOOOOOOOOOOOOHHHHjjjKKKK.......",
    "......KKKKKjjHHHHHHHOOOOOTTTTTTHHjjjKKKKK........",
    "........KKKKKjjHHHHHHHHHHHHHHHjjjKKKKKK..........",
    "..........KKKKKjjjjjHHHHHHHjjjKKKKKKK............",
    "............KKKKKKKKKjjjjjjjKKKKKK...............",
    "..............KKKKKKKKKKKKKKKKK..................",
    "....................KKKKKKKKK...................."
  ] };

  const haze = { x: -7, y: -7, rows: [
    ".............T",
    "...........TT.",
    ".........TT...",
    ".......TT.....",
    ".....TT.......",
    "....G.........",
    "...G..........",
    "...G..........",
    "..G.........TT",
    ".G........II..",
    ".YY.......II..",
    "GYY..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 31, 1, 1);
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const roll = Math.sin(a) * .09;
    tilt(resin, 0, 6, roll);
    paint(haze, Math.round(2 * Math.cos(a)), Math.round(1.6 * Math.sin(a)));
    const r = Math.round(3 * pulse(t, 12, 18, 20, 25));
    if (r > 0) shine(-7, -13, r);
    return canvas;
  };
})();
return amber_16bit;
},
function(){
const obsidian_16bit = (() => {
  // 黒曜石　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#160f22", D: "#30243f", B: "#53487c", S: "#8c7fca",
    A: "#c4baf9", C: "#e9dbff", W: "#fffcf5", q: "#342e53"
  };

  const glass = { x: -24, y: -27, rows: [
    "...............................KKK..............",
    ".............................KKKKKK.............",
    "............................KKKKSKKK............",
    "..........................KKKKDAqDKKK...........",
    ".........................KKKKSABDKDKK...........",
    "........................KKKDAASqDqDKKK..........",
    "......................KKKKDAASqqKqqDKKK.........",
    ".....................KKKKSAASBqqKKqqDKK.........",
    "...................KKKKDAAASBqqDKKqBDKK.........",
    "..................KKKKDAAASSqqqKKKqBqKKK........",
    "................KKKKDSAAASSqqqqKKKKBBDKK........",
    "...............KKKKDAAAASSBqqqDKKKKBBqKK........",
    "..............KKKDDAAAASSBqqqqKKKKKBBqKK........",
    ".............KKKDSAAAASBBqqqqqKKKKKqBqKKK.......",
    "............KKKDAAAASSBBBqqqqDKKKKKKBBDKK.......",
    "............KKDAAASSSBBBqqqqqKKKKKKKBBqKK.......",
    "...........KKKAASSSBBBBqqqqqqKKKKKKKBBqKK.......",
    "..........KKKDSSSSBBBBBqqqqqBKKKKKKqBSqKKK......",
    ".........KKKDSSSSBBBBBqqqqqBKKKKKKKqBSBDKK......",
    ".........KKDSSSSBBBBBqqqqqBBKKKKKKKqBBSqKK......",
    "........KKKDSSSBBBBBqqqqqBBKKKKKKKqqqBSqKKK.....",
    "........KKDSSSBBBBBBqqqqBBBKKKKKKKqqqBSBqKK.....",
    ".......KKKDSSBBBBBBqqqqBBBKKKKqKKqqqqBBSqKKK....",
    ".......KKDSSBBBBBBqqqqBBSKKKKqKKKqqqqBBSBqKK....",
    "......KKKSSBBBBBBBqqqBBSSKKKKqKKKDqqqqBBBqKKK...",
    "......KKDSBBBBBBBqqqqBSSKKKKqKKKDDDqqqBBBBqKK...",
    ".....KKKSBBBBBBBBqqqBBSSKKKKqKKDDDDDqqqBBBqKKK..",
    ".....KKDBBBBBBBBqqqqBSSSKKKqKKDDKKKDqqqqBBBqKK..",
    "....KKKqBBBBBBBBqqqKBSSSKKqKKKDDKKKKKKKqqBBqKKK.",
    "....KKqBBBBBBBBBqqqBBSSBKKqKKDDKKKKKKKKKqqBBqKK.",
    "...KKKqBBBBBBBBqqqKBSSSKKqKKDDDKKKqBBBBBBqqBqKKK",
    "...KKqBBBBBBBBBqqKKBSSSKKKKDDDKKKqqqBBBBBBqqqqKK",
    "...KKqBBBBBBBBqqqKBSSSSKKKDDDDKKqqqqqqqBBBKDqqKK",
    "...KKBBBBBBBBBqqqKBSSSSKKDDDDKKKqqqqqqqqqBBKDDKK",
    "..KKKqqqAqqqqqqqqKKBBSSKKDDDDKKqqqqqqqqKKqqqKDKK",
    "..KKqKAAKKKKKqqqKKKKBBBKKDDDDKqqqqqqqKKKKKKKKDKK",
    "..KKqAKBBKKKKqqqKKKKKBBBKDDDKKqqqqqqKKKKKKKKDDKK",
    "..KKqKKBBBBKKKqqKKKKKBBSKDDDKKqqqqqKKKKKKqKKDDKK",
    ".KKKKKKKBBBKKKqqKKKKKKBBSDDDKKqqqqqKKKKKqKKKDKKK",
    ".KKDKKKKqBBBKKKqKKKKKKKBSDDDKKKqqqKKKKKqKKKKDKK.",
    ".KKDKKKqqqBBKKKqKKKKKKKKKDDKKKKqqqKKKKKqKKKDDKK.",
    ".KKqKKqqqqBBBKKKKKKKKKKKKDDKKKKqqKKKKKqKKKKDDKK.",
    "KKKKKqqqqqqBBKKKKKKqKKBKKKDKKKKqqKKKKqKKKKDDDKK.",
    "KKDKKKqqqqqBBBKKKKKKqKKBKKKKKKKqKKKKKKKKBDDDKKK.",
    "KKDKKKKqqqqqBBKqKKKKqKKKBKKKKKKKKKKKKKBBDDDKKK..",
    "KKKDKKKqqqqqKKKqDKKKKqKKKBKKKKKKKKKKBBDDDDKKK...",
    ".KKKKDKKqqqqqKKDDDKKKqKKKKBKKKKKKKKBDDDDDKKK....",
    "..KKKKKDKKqqqKKKDDDDKKqKKKKKDKKKKKDDDDDDKKK.....",
    "....KKKKDDKKKKKKKKKKDKqKKKDDDDKKDDDDDDDKKK......",
    "......KKKKDDKKKKKKKKKKKKDDDDDDDDDDDDDKKKK.......",
    ".......KKKKKDDDDDDDDDDDDDDDDDDDDDDKKKKKK........",
    ".........KKKKKKKKKKKKDDDDDDDDDKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKK.............",
    "....................KKKKKKKKKKK................."
  ] };

  const fractures = { x: -18, y: -14, rows: [
    "..................B..............",
    "................BB...............",
    "...............B.................",
    "..............q..................",
    "............Bq...................",
    "...........B.q...................",
    "............q....................",
    "...........q.....................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    "..............................AAA",
    ".............................S...",
    "............................S....",
    "...........................S.....",
    "...........................S.....",
    "..........................S......",
    ".........................S.......",
    ".................................",
    ".................................",
    "..B..............................",
    "BB..............................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(glass);
    paint(fractures);
    const sweep = t * 2 - 34;
    for (const part of [glass, fractures]) {
      part.rows.forEach((row, j) => {
        const y = j + part.y;
        for (let i = 0; i < row.length; i++) {
          const x = i + part.x, c = row[i];
          const d = x + Math.round(y * .48) - sweep;
          if (d < 0 || d > 5) continue;
          if (c === "A" || c === "S") dot(x, y, d < 3 ? "W" : "C");
          if (c === "B") dot(x, y, "S");
        }
      });
    }
    if (t > 34 && t < 46) shine(12, 5, Math.round(2 * Math.sin((t - 34) * Math.PI / 12)), "C");
    return canvas;
  };
})();
return obsidian_16bit;
},
function(){
const fossil_16bit = (() => {
  // 化石　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301e28", W: "#fffcf5", j: "#54332e", H: "#805039",
    J: "#9a6041", O: "#b58056", T: "#d8a165", Y: "#fff38b",
    I: "#f4d590", F: "#ffeeb8", w: "#e8c082"
  };

  const slab = { x: -26, y: -24, rows: [
    ".........................KKKKKK.......................",
    "....................KKKKKKKKKKKKKKK...................",
    "..............KKKKKKKKKKKKjjjjKKKKKKKKKKKKKKK.........",
    "...........KKKKKKKKKKjjjjjHOOOOjjjKKKKKKKKKKKK........",
    "..........KKKKKjjjjjjOTTTTTOOOOOOOjjjjjjjjjjKKK.......",
    ".........KKKjjjOTTTTTTTTTTTJJJTOOOOOOHOOOOOjjKK.......",
    "........KKKjTTTTTTIIIITTTTTTTTTTTOOOHOOOOOOOjKKK......",
    "........KKjTTIIIIIIIITTTTTTTTTTOOOOOHOOOOOOOHjKK......",
    ".......KKKTTIIIIIIIITTTTTTTTTOOOOOOHOOOOOOOOOjKKK.....",
    "......KKKTTIIIIIITTTTTTTTTOOOOOOOOOHOOTTTTTOOOjKKK....",
    ".....KKKOTIIIIITTTTTTTTTOOOOOOOOOOHOOOTTTTTOOOHjKK....",
    "....KKKjTIIIITTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK...",
    "....KKjTIIIITTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjKK...",
    "...KKKTIIIITTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK..",
    "..KKKTIIIITTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjKK..",
    "..KKOTIIIITTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjKK..",
    "..KKOTIIITTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJOjKKK..",
    "..KKOIIITTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJOOjKK...",
    ".KKKOIITTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJOHjKK...",
    ".KKjOITTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJOOjjKK...",
    ".KKOTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHjKKK...",
    ".KKOTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHjKKK...",
    ".KKOTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjKK...",
    ".KKOTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjKKK..",
    "KKKOTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjKK..",
    "KKjOTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjKKK.",
    "KKjOTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjKK.",
    "KKjOOTTJJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIIOOOjjKKK",
    "KKjOOTTJJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIIOOOOjjKK",
    "KKjjOTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjKK",
    "KKjjOTTHHHTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHjjKK",
    "KKKjHHHTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHjKKK",
    ".KKjOOTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHjKK.",
    ".KKjOOTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHjjKK.",
    ".KKjjOOOTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHjjKK.",
    ".KKKjjOOOOTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOJOOOOOOHHjKKK.",
    "..KKjjHOOOOOTTTTOOOOOOOOOOOOOOOOOOOOOOOOOJOOOOHHjjKK..",
    "..KKjjjHHOOOOOTTTOOOOOOOOOOOOOOOOOOOOOOOOOJOHHHjjjKK..",
    "..KKKjjHHHOOOOOOTTOOOOHOOOOOOOOOOOOOOOOOOOJHHjjjjKKK..",
    "...KKKjjjHHHOOOOOOOOOOHOOOOOOOOOOOOOOOOOHHHJjjjjKKK...",
    "....KKKKjjjHHHHOOOOOOHOOOOOOOOOOOOOOOOHHHHHjjjKKKK....",
    ".....KKKKjjjjHHHHOOOOHOOOHHHHHHOOOOOHHHHHHjjjKKKK.....",
    ".......KKKKjjjjHHHHHOOOHHHHHHHHHHHHHHHHHHjjjKKK.......",
    "........KKKKKjjjjHHHHHHHHjjjjHHHHHHHHHHjjjKKKK........",
    "..........KKKKKjjjjHHHjjjjjjjjjjjjjHHHjjjKKKK.........",
    "............KKKKKKjjjjjjjjjjjjjjjjjjjjjjKKK...........",
    "..............KKKKKKjjjjjjjjjjjjjjjjjjKKKK............",
    ".................KKKKKKKKKKKKKKKKKKKKKKKK.............",
    "...................KKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const shell = { x: -14, y: -18, rows: [
    "..............T.................",
    "............IITIIII.............",
    ".........THIIFTIFFIIT...........",
    "........wTIIFFTFFFFTHII.........",
    "......jwIHTFFFTFFFFTFFIIH.......",
    ".....TwIFFTFFFTFFFTHFFFIIT......",
    "....jHTFFFTIIFTIFTHFFFFTTHH.....",
    "...jwIHTFIHTIITIITFFFFTHHIIH....",
    "...HwIFHTIwTwwTwTHIITTHFFFIIH...",
    "..TTIFFFHTwHwwHwHwwTHHFFFFFIwj..",
    ".jHHTTTIwHwHHHHTHwwHwIIFFFITTH..",
    ".HwIHHHTTwHHHHITIHTHwIFTTTTHHHj.",
    "jHwIFFFHHHHjwITHTTHHTTTHHHHFIwj.",
    "jHTTTTTTTHjwwwTTTTTTHHHIFFFIIwH.",
    "jHHHHHHHHHHwwTHHHHHHHwIFFFFFIwHj",
    "jHwIFFFITTHHwHwTTTTTHTTTTTTTTTHj",
    "jHwwITTTHHjHHHHTTTHHHHHHHHHHHHHj",
    "jHwTTHHHTHwjTHHHTHTTHwIFFFFFIwHj",
    "jHHHHIFTHFITHjTITIHHTwIFFFFFIwHj",
    "jjHwwwTHFFFTTITIHTwwHTTFFFFIIwHj",
    ".jHHwTHIFFTHTITIITwHwHHTTFFIwwHj",
    ".jjHHHwwITHFTITwwHTHIIFHHTTIwHHj",
    "..jjHHwwwTIITwTwwHHTIFFFFHHTTHjj",
    "..jjjHHwTHwwHwHHHHIHTFFFFIIHHHj.",
    "...jjjHHHwwwwHHHHIIFHTFFIIwwHjj.",
    "....jjjHHHHHHHHHIIFFFHTIIwwHHj..",
    ".....jjjjHHHHjjwIFFFFFHTwwHHjj..",
    ".......jjjjjjjHwIIFFFIIHTHHHj...",
    ".........jjjjjHwwIIFIIwwHHHjj...",
    ".............jHHwwIIIwwHHHjj....",
    ".............jjHHwwwwwHHHjj.....",
    "..............jHHHwwwHHHjj......",
    "..............jjHHHHHHHjj.......",
    "...............jjjHHHjjj........",
    "................jjjjjjj.........",
    "..................jjj..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(slab);
    paint(shell);
    const step = Math.floor((t - 4) * .6);
    if (step >= 0 && step <= 35) {
      for (let j = 0; j < 4; j++) {
        const i = 11 + (step - j) * 3;
        if (i < 11 || i > 76) continue;
        const a = i * .13 - 2.45, r = 1 + i * .164, w = Math.round(i * .046);
        const x = Math.round(-1 + r * Math.cos(a)), y = Math.round(-4 + r * Math.sin(a));
        const dx = Math.round(w * Math.cos(a)), dy = Math.round(w * Math.sin(a));
        stroke(x - dx, y - dy, x + dx, y + dy, 1, j < 2 ? "W" : "Y");
      }
    }
    return canvas;
  };
})();
return fossil_16bit;
},
function(){
const sandpile_16bit = (() => {
  // 砂の山　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#402431", H: "#95512e", J: "#bd6f31", O: "#db8834",
    T: "#f4ac42", G: "#ffc659", I: "#ffe08a", F: "#fff3be"
  };

  const heap = { x: -27, y: -16, rows: [
    "............................KKKK........................",
    "........................KKKKKKKKK.......................",
    "......................KKKKKKKHHKKKK.....................",
    ".....................KKKKHHHTIIOKKKK....................",
    "....................KKKOTIIIFFITOHKKK...................",
    "....................KKOIIFFFFITTTOHKKK..................",
    "...................KKKIFFFFFIIGTTTHHKKK.................",
    "..................KKKTFFFFFFIGGTTTOHHKK.................",
    ".................KKKTFFFFFFFFGGGTTTOHKKK................",
    ".................KKTIFFFFFIIFGGOOTTTOHKKK...............",
    "................KKKTFFFFFIIIIGGGOTTTOHHKK...............",
    "...............KKKTFFFFFIIIIGGGGGTTTTOHKKK..............",
    "..............KKKTFFFFFIIIIIGGGGGTTTTOOHKKK.............",
    "..............KKHFFFFTTIIIIIGGGGGGTTTTOOHKKK............",
    ".............KKKFFFFFFTIIIIIGGGGGGTTTTOOHHKKK...........",
    "............KKKTFFFFFIIIIIIIIGGGGGTTTTOOOHHKKK..........",
    "..........KKKKTFFFFFIIFFIIIIIGGGGGGTTTTOOOHHKK..........",
    ".........KKKKOFFFFIIIIIFIIIIITTGGGGTTTTOOOHHKKK.........",
    "........KKKHOFFFIIIIIIIIIIIIIITGGGGGTTTTOOOHHKKK........",
    "......KKKKOGFFIIIIIIIIGGGGIIIIIGGGGGTTTTTOOOOHKKK.......",
    ".....KKKKOGIIIGGIFFFGGGGGGGGGGGGGGGGGGTJJTTOOOOKKKK.....",
    "....KKKHOIIIIIIGIIIGGGGIIIGGGGGGGGGGGGGTJTTTOOOOKKKKK...",
    "..KKKKOTIIIIIIIIIIGGOOGGGGIIIGGTTGGGGGGGTOOTTOOOOOKKKKK.",
    ".KKKKOGIIIIIIIIIGGTTGOGGGTTGGGGGTGGGGGGGGGOTTTTOOOOOKKKK",
    "KKKOTGIIIIITTGGGGGGTGGGGTTTTTTTGGGGIIGGGGGGGGTTTTOOOOHKK",
    "KKOTGGGGGGGITIIIIIGGGGGIITTTTTTTTTTTITTTTTTTTTOTOOOHHKKK",
    "KKKHHHOTTTTTTGGGGGGGGGTTITTTTTTTTTTTTTTTTTOOOOOOOHHHKKK.",
    "KKKTTTHHHHHHHOOTTTTTTTTTTTTTTOOOOOOOOOOOOOOOHHHHHHKKKK..",
    "KKTTTTTHHHHHHHHHHOOOOOTTTTTOOOOOOOOOOOHHHHHGGGKKKKKKK...",
    "KKKTTTKKKKKKKKKHHHHHHHHHHHOOOOOOOOOHHHHHKKGGGGGKKKK.....",
    ".KKKKKKKKKKKKTTTKKKHHHHHHHHHHHHHHHHHHHKKKKKGGGKKK.......",
    "..KKKKK....KKTTTKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKK...KKKKK.........",
    "............KKKKK......................................."
  ] };

  const grain = { x: -1, y: -1, rows: [
    ".HH.",
    "HIIH",
    "HOOH",
    ".HH."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(heap);
    for (let j = 0; j < 5; j++) {
      const u = ((t + [0, 5, 13, 20, 26][j]) % 30) / 30;
      const x = 2 + Math.round(20 * u + Math.sin(3.14 * u) * (j % 3 - 2) * 2);
      const y = -13 + Math.round(24 * u + Math.sin(u * 3.1) * (j % 3));
      if (j % 2 && u < .9) paint(grain, x, y);
      else span(x, y, 2, "I");
    }
    const settle = Math.round(pulse(t, 4, 29, 34, 56) * 4);
    span(19, 10, 2 + settle, "T");
    span(20, 11, settle, "O");
    return canvas;
  };
})();
return sandpile_16bit;
}
]);
