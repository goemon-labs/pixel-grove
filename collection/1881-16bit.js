window.pixelBatch("1881-16bit",[
function(){
const impact_16bit = (() => {
  // 打撃の衝撃　12fps・20コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef1", M: "#9e1330", R: "#fa3030", G: "#ffb319",
    Y: "#fff033", o: "#ff6620"
  };

  const hit = { x: -28, y: -27, rows: [
    "..............................M.........................",
    ".............................MRM........................",
    "............................MRRM........................",
    "............................MRRRM.......................",
    "...........................MRRoRM.......................",
    ".............M.............MRRoRM...............M.......",
    "............MRM...........MRRooRM.............MMRM......",
    "............MRRMM.........MRRooRRM...........MRRRM......",
    ".............MRRRM.......MRRooGoRM..........MRoRM.......",
    ".............MRoRRM......MRRooGoRM........MMoooRM.......",
    ".............MRooRRM....MRRooGGoRM.......MRoooRM........",
    "..............MRooRRMM..MRRooGYoRRM....MMRooooRM........",
    "..............MRoooRRRMMRRooGGYoRRM...MRoooGoRRM........",
    "..............MRooGooRRMRRooGYYoRRM..MRoooGooRM.........",
    "..............MRRoGGooRRRoooGYYoRRMMMoooGGGoRRM.........",
    "...............MRooGGooRRooGGYYGoRRRoooGGGooRM..........",
    "...............MRRoGGYoooooGGYYGoRRoooGGGGooRM..........",
    ".MMMMMMMM......MRRoGGYYoooGGYYWGooooGGGYGooRRM..........",
    "MRRRRRRRRMMMMMMMMRooGYYYooGGYYWGoooGGYYGGooRM...........",
    ".MRRooooooooRRRRRRRoGYYYYGGGYWWGooGGYYYGooRRM...........",
    "..MRRoooooooooooooooGGYYYWGGYWWGGGYYWYGGooRM............",
    "...MRRooooGGGGGGoooooGYYYWWYYWWGGYYWYYGooRRRMMMM........",
    "....MRRooooGYYYYYGGGGGYYYWWWWWWYYYWWYGGooooRRRRRMMMM....",
    ".....MRRooooGYYYYYYYYYYYWWWWWWWYWWWYYGGGoooooooooRRRMMM.",
    "......MRRooooGYYYWWWWYYYWWWWWWWWWWWYGGGGGGGGGooooooooRRM",
    ".......MRRoooGGYYYWWWWWWWWWWWWWWWWYYGGGGGGGGGGGGooooRRM.",
    "........MRRoooGGGYYWWWWWWWWWWWWWWWYYYYYYYYYYGGooooRRMM..",
    ".........MRRoooGGGYYYWWWWWWWWWWWWWWWWWWYYYGGooooRRMM....",
    "..........MRRoooGGGYYYWWWWWWWWWWWWWWWYYYGGooooRRRM......",
    ".........MRRoooGGGYYYWWWWWWWWWWWWWYYYGGGooooRRRMM.......",
    "........MRRoooGGGYYWWWWWWWWWWWWWWWYYYGGGooRRRMM.........",
    ".......MRRoooGGYYYWWWWYYWWWWWWWWWWWWYYGGoooRRRM.........",
    "......MRooooGGYYYYYYGYYWWWWWWWWWYWWWWYYGGooRRRM.........",
    ".....MRooooGGYYYGGGGYYYWWWWYWWWWYYYYWWYYGGooRRRM........",
    "....MRooooGGGGGGGGooYYWWWYYYWWWWYGGYYYYYYGGooRRM........",
    "...MRooooGGGoooRRRoGYYWWYYYGYWWYYGGoGGGYYYGoooRRM.......",
    "..MRooooRRRRRMMMRooYYWYYYGGGYWWYYGGoooGGGGGGooRRM.......",
    ".MRRRRMMMMMMM.MRRoGYYYYGGGoGGYWYYGooooooGGGGGooRRM......",
    "..MMMM........MRooYYYGGGooooGYYYGGooRoooooGGGoooRM......",
    ".............MRRooYGGGGooRooGGYYGGooRMRRRoooGGoooRM.....",
    ".............MRRoGGGGGoRRRoooGYYGGoRRMMMMRRRoooooRM.....",
    ".............MRooGGGooRRRMRoooGYGGoRM....MMMRRRRooRM....",
    "............MRRoGGGoRRRMMMRRoooGGooRM.......MMMRRRRM....",
    "............MRooGooRRMM...MRoooGGooRM..........MMMRRM...",
    "............MRoooRRMM......MRoooGoRRM.............MM....",
    "...........MRoooRRM.........MoooooRM....................",
    "...........MRoRRMM..........MRooooRM....................",
    "..........MRRRMM.............MRoooRM....................",
    "..........MRMM................MooRRM....................",
    "...........M...................MoRM.....................",
    "...............................MRRM.....................",
    "................................MRM.....................",
    ".................................M......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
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
    const t = frame % 20;
    const age = (t + 4) % 20;
    const growth = [ .22, .46, .74, .91, 1, 1, .98, .95, .94, .92, .9 ][age];
    if (growth) {
      const hole = Math.max(0, age - 5) * 5;
      hit.rows.forEach((row, j) => {
        const y = j + hit.y;
        for (let i = 0; i < row.length; i++) {
          const x = i + hit.x;
          if (x * x + y * y < hole * hole) continue;
          dot(Math.round(x * growth), Math.round(y * growth), row[i]);
        }
      });
    }
    const tips = [[-24,-9], [-15,-21], [2,-24], [19,-20], [24,-3], [21,16], [5,23], [-17,20], [-24,10]];
    tips.forEach(([u, v], i) => {
      const phase = age - (i * 5 % 4);
      if (phase < 4 || phase > 16) return;
      const k = .81 + .036 * phase;
      const d = Math.min(.25, (17 - phase) * .034);
      const x = Math.round(u * k), y = Math.round(v * k);
      const x2 = Math.round(u * (k - d)), y2 = Math.round(v * (k - d));
      const w = phase < 10 ? 4 : phase < 14 ? 3 : 2;
      stroke(x, y, x2, y2, w, "M");
      stroke(x, y, x2, y2, w - 1, phase > 12 ? "R" : "G");
      if (phase < 12) dot(x2, y2, "Y");
    });
    return canvas;
  };
})();
return impact_16bit;
},
function(){
const barrier_16bit = (() => {
  // バリア　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#142747", S: "#34adfc78", C: "#caffffce", W: "#fffcf5",
    Q: "#133a7c", Z: "#3caef593", X: "#56eaf5a5", z: "#97ffde",
    b: "#2151b8", c: "#149bff", d: "#32ceff", n: "#9ffffaea",
    x: "#47c6fb3e"
  };

  const field = { x: -25, y: -25, rows: [
    "......................KKKKKKK......................",
    "..................KKKKQQQQQQQKKKK..................",
    "...............KKKQQQQbbbbbbbQQQQKKK...............",
    ".............KKQQQbbbnnncccccbbbbQQQKK.............",
    "............KQQQbnnnncdddddddccccbbQQQK............",
    "..........KKQQbnnndddddnnnnndddddccbbQQKK..........",
    ".........KQQbnnndCCCnnnZZZZZnnnndddccbbQQK.........",
    "........KQQbnndCCCnZZZZxxxxxZZZZnnnddccbQQK........",
    ".......KQQbnzzCCnZZxxxxxxxxxxxxxZZnnddccbQQK.......",
    "......KQQbnzCCCZZxxxxxxxxxxxxxxxxxZZnndccbQQK......",
    ".....KQQbnzCCZZxxxxxxxxxxxxxxxxxxxSSZZnddcbQQK.....",
    ".....KQbnzCCZZxxxxxxxxxxxxxxxxxxxxxSSZZndccbQK.....",
    "....KQbnzCCZZxxxxxxxxxxxxxxxxxxxxxxxSxZZndccbQK....",
    "...KQQnzzCZZxxxxxxxxxxxxxxxxxxxxxxxxSSxZZndcbQQK...",
    "...KQbnzCCZxxxxxxxxxxxxxxxxxxxxxxxxxxSxxZnddcbQK...",
    "..KQQnzznZxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxZndcbQQK..",
    "..KQbnznZZxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxZZndcbQK..",
    "..KQnzznZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSSxxZndcbQK..",
    ".KQbnzdnZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxZnddcbQK.",
    ".KQbnznZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxxZndcbQK.",
    ".KQbzznZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSSxxZndcbQK.",
    ".KQnzdnZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxZndcbQK.",
    "KQbnznZZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxZZndcbQK",
    "KQbndnZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxxZndcbQK",
    "KQbndnZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxxZndcbQK",
    "KQbcdnZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxxZndcbQK",
    "KQbcdnZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxxZndcbQK",
    "KQbcdnZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxxZndcbQK",
    "KQbcdnZZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxxZZndcbQK",
    ".KQbcdnZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSxCZndcbQK.",
    ".KQbcdnZxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSSxCZndcbQK.",
    ".KQbcdnZxxxxxSxxxxxxxxxxxxxxxxxxxxxxxxxSxxCZnbbbQK.",
    ".KQbcddnZxxxxSxxxxxxxxxxxxxxxxxxxxxxxxxSxCCnbbbbQK.",
    "..KQbcdnZxxxxSxxxxxxxxxxxxxxxxxxxxxxxxSSxCZbbbbbbK.",
    "..KQbcdnZZxxxSSxxxxxxxxxxxxxxxxxxxxxxxSxCCZcbbbbK..",
    "..KQQbcdnZxxxxSxxxxxxxxxxxxxxxxxxxxxxxSxCZccbbbbK..",
    "...KQbcddnZxxxSxxxxxxxxxxxxxxxxxxxxxxSxCCccbbbbK...",
    "...KQQbcdnZZxxSSxxxxxxxxxxxxxxxxxxxxSSCCZcbbbbbK...",
    "....KQbccdndZxxSxxxxxxxxxxxxxxxxxxxxSCCZccbbbbK....",
    ".....KQbccdnddxSSxxxxxxxxxxxxxxxxxxxCCZccbbbbK.....",
    ".....KQQbcddnddxSSxxxxxxxxxxxxxxxxxxCZccbbbbQK.....",
    "......KQQbccdndddSSxxxxxxxxxxxxxxxZdcccbbbbbK......",
    ".......KQQbccddnddSSxxxxxxxxxxxxZddccbbbbbbK.......",
    "........KQQbccddnndSSdZxxxxxZZdddcccbbbbbbK........",
    ".........KQQbbccddccSSSdddddddcccbbbbbbbbK.........",
    "..........KKQQbbccdbbcSSccccccbbbbbbbbbKK..........",
    "............KQQQbbbbbbbbbbbbbbbbbbbbbbK............",
    ".............KKQQQbbbbbbbbbbbbbbbbbbKK.............",
    "...............KKKQbbbbbbbbbbbbbbbKK...............",
    "..................KKbbbbbbbbbbbKKK.................",
    "....................KKKKKKKKKKK...................."
  ] };

  const shineSpot = { x: -17, y: -15, rows: [
    "......WWWWW.....................",
    ".....WWWWWW.....................",
    "....WWW.........................",
    "...WWW..........................",
    "..WWW...........................",
    ".WWW............................",
    "WWW.............................",
    "WW..............................",
    ".nn.............................",
    ".nn.............................",
    ".nn.............................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "............................WWWW",
    "............................WWWW"
  ] };

  const hexagon = { x: -6, y: -5, rows: [
    "...nnnnnnn...",
    "..n.......n..",
    "..n.......n..",
    ".n.........n.",
    ".n.........n.",
    "n...........n",
    ".n.........n.",
    ".n.........n.",
    "..n.......n..",
    "..n.......n..",
    "...nnnnnnn..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const size = 1 - .032 * (1 - Math.cos(a * 2));
    stretch(field, 0, 0, size, size);
    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        const x = 9 * i, y = 10 * j + (i % 2) * 5;
        if (x * x + y * y > 385) continue;
        const phase = (t + 72 - 5 * i - 3 * j) % 36;
        if (phase >= 20) continue;
        const c = phase < 4 ? "n" : phase < 11 ? "X" : "S";
        hexagon.rows.forEach((row, v) => {
          for (let u = 0; u < row.length; u++) {
            const px = x + u + hexagon.x, py = y + v + hexagon.y;
            if (row[u] !== "." && px * px + py * py < 378) dot(px, py, c);
          }
        });
      }
    }
    stretch(shineSpot, 0, 0, size, size);
    return canvas;
  };
})();
return barrier_16bit;
},
function(){
const laserbeam_16bit = (() => {
  // レーザー　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffdfb", M: "#991169", f: "#5d1053", m: "#d50075",
    r: "#ff1763", p: "#ff67ad", u: "#ffcef0"
  };

  const beam = { x: -28, y: -5, rows: [
    ".......ffffffffff.........................ffffffffff......",
    ".....ffMMMMMMMMMMfffffffffffffffffffffffffMMMMMMMMMMf.....",
    "....fMMMrrrrrrMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMrrrMff...",
    "..ffMMrrrppppppppprrrrrrrrrrrrrrrrrrrrppppppppppppprrMMf..",
    ".fMMruuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuprMf.",
    "fMppWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWpMf",
    ".fMMpuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuurrMf.",
    "..ffMMrpppppppppppppppppppppppppppppppppppppppppprrrrMMf..",
    "....ffMMrrrrrrrrrrrrrrrrMMMMMMMMMMMMMMMMMMMMrrrrrrrMMff...",
    "......ffMMMMMfffffffffffffffffffffffffffMMMMMMMMMMMMf.....",
    "........fffff...........................ffffffffffff......"
  ] };

  const flare = { x: -11, y: -8, rows: [
    "...........f..........",
    "..........fmf.........",
    "........ffmrf.........",
    ".......fmmmrrff.......",
    ".....ffmmrpprmfff.....",
    "..fffmmrpppWpprmmmf...",
    "fffmrrpppuuWupprrrmmm.",
    "fmrrpppuuuuWuuupprrrm.",
    "fmmrrpppuuuWuuuupprrff",
    "fmmmmrrppuuWuuupprrmff",
    "fffmmmmrppuWuuprrmmff.",
    "..ffffmmmppWppmmmff...",
    ".....ffffmrprmmff.....",
    "........ffrrmff.......",
    "..........frmf........",
    "..........fmff........",
    "...........ff.........",
    "...........f.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 38, 1, 1);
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
    const t = frame % 36;
    const age = (t + 12) % 36;
    const energy = pulse(age, 0, 8, 21, 33);
    stretch(beam, 0, 0, 1, .56 + .44 * energy);
    const x = Math.round(-18 + 36 * Math.min(1, age / 23));
    const charge = pulse(age, 0, 6, 19, 27);
    if (charge > 0) stretch(flare, 0, 0, charge, charge, x);
    span(-23, 0, 49, "W");
    if (energy > .5) {
      span(-16, -1, 33, "W");
      span(-17, 1, 34, "u");
    }
    for (let j = 0; j < 3; j++) {
      const pos = (t * 2 + j * 12) % 36;
      if (pos < 28) span(pos - 17, (j % 2 ? -1 : 1) * (5 + j), Math.min(8, pos, 28 - pos), "p");
    }
    return canvas;
  };
})();
return laserbeam_16bit;
},
function(){
const confetti_16bit = (() => {
  // 紙吹雪　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#28172b", M: "#7e1933", E: "#be1833", R: "#f53a49",
    P: "#ff837f", J: "#a84e29", O: "#cf722e", G: "#ffbd32",
    Y: "#fff38b", V: "#144832", N: "#1a7c42", U: "#45b547",
    L: "#aced55", Q: "#104566", Z: "#108398", X: "#24ccb8",
    z: "#97ffde", a: "#192d61", b: "#2453aa", c: "#198fe5",
    d: "#5bd4ff", f: "#4a2363", g: "#743eaa", h: "#975bec",
    i: "#cfabff"
  };

  const strip0 = { x: -4, y: -5, rows: [
    "..KKKKK..",
    ".KEEEEEK.",
    "KMPPPREMK",
    "KMPPPREMK",
    "KMRRRREMK",
    "KMRRRREMK",
    "KMRREEEMK",
    "KMEEEPPMK",
    "KMEEEEEMK",
    ".KMMMMMK.",
    "..KKKKK.."
  ] };

  const strip1 = { x: -4, y: -5, rows: [
    "..KKKKK..",
    ".KOOOOOK.",
    "KJYYYGOJK",
    "KJYYYGOJK",
    "KJGGGGOJK",
    "KJGGGGOJK",
    "KJGGOOOJK",
    "KJOOOYYJK",
    "KJOOOOOJK",
    ".KJJJJJK.",
    "..KKKKK.."
  ] };

  const strip2 = { x: -4, y: -5, rows: [
    "..KKKKK..",
    ".KbbbbbK.",
    "KadddcbaK",
    "KadddcbaK",
    "KaccccbaK",
    "KaccccbaK",
    "KaccbbbaK",
    "KabbbddaK",
    "KabbbbbaK",
    ".KaaaaaK.",
    "..KKKKK.."
  ] };

  const strip3 = { x: -4, y: -5, rows: [
    "..KKKKK..",
    ".KNNNNNK.",
    "KVLLLUNVK",
    "KVLLLUNVK",
    "KVUUUUNVK",
    "KVUUUUNVK",
    "KVUUNNNVK",
    "KVNNNLLVK",
    "KVNNNNNVK",
    ".KVVVVVK.",
    "..KKKKK.."
  ] };

  const strip4 = { x: -4, y: -5, rows: [
    "..KKKKK..",
    ".KgggggK.",
    "KfiiihgfK",
    "KfiiihgfK",
    "KfhhhhgfK",
    "KfhhhhgfK",
    "KfhhgggfK",
    "KfgggiifK",
    "KfgggggfK",
    ".KfffffK.",
    "..KKKKK.."
  ] };

  const strip5 = { x: -4, y: -5, rows: [
    "..KKKKK..",
    ".KZZZZZK.",
    "KQzzzXZQK",
    "KQzzzXZQK",
    "KQXXXXZQK",
    "KQXXXXZQK",
    "KQXXZZZQK",
    "KQZZZzzQK",
    "KQZZZZZQK",
    ".KQQQQQK.",
    "..KKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 38, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const pieces = [strip0, strip1, strip2, strip3, strip4, strip5];
    for (let i = 0; i < 20; i++) {
      const lane = i % 5;
      const period = lane % 2 ? 42 : 84;
      const offset = [6, 10, 17, 4, 11][lane];
      const h = (t + offset + Math.floor(i / 5) * period / 4) % period;
      const u = h / period;
      const a = Math.PI * 2 * u;
      const spin = a * (i % 3 + 1) + i * 2;
      const x = -21 + Math.round(lane * 10.5 + 2.4 * Math.sin(a + 2 * i));
      const y = -26 + Math.round(52 * u);
      const size = Math.min(1, u * 12, (1 - u) * 12);
      if (size < .35) continue;
      const part = pieces[i % 6];
      const w = (.38 + .51 * Math.abs(Math.cos(spin))) * size;
      const hScale = (.53 + .23 * Math.abs(Math.sin(spin))) * size;
      const slope = .67 * Math.sin(spin * 2);
      const rx = Math.max(1, Math.round(w * 4));
      const ry = Math.max(2, Math.round(hScale * 5));
      for (let j = -ry; j <= ry; j++) {
        const row = part.rows[5 + Math.round(j * 5 / ry)];
        for (let k = -rx; k <= rx; k++) {
          const color = row[4 + Math.round(k * 4 / rx)];
          dot(x + k + Math.round(j * slope), y + j, color);
        }
      }
    }
    return canvas;
  };
})();
return confetti_16bit;
},
function(){
const springpad_16bit = (() => {
  // ばね床　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211a2b", D: "#30243c", B: "#575a77", S: "#888eae",
    A: "#a9bfe3", C: "#dfefff", W: "#fffcf5", M: "#7e1933",
    E: "#be1833", R: "#f53a49", P: "#ff837f", Y: "#fff38b",
    F: "#fff1ca"
  };

  const lower = { x: -24, y: 10, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDDSSCCCCCCCCCCCSSSSSSSSSSSSSSSSSSSSSSSSSSDDKKK",
    "KKDDBSSCCCCCCCCCCCSSSSSSSSSSSSSSSSSSSSSSSSSSBDDKK",
    "KKDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDDBBBBBBBBBBBBBBBAAAAAAAAAAABBBBBBBBBBBBBBBDDKK",
    "KKDDDBKKKKKKKKBBBBBBBBBBBBBBBBBBBBBKKKKKKKKBDDDKK",
    "KKKDDDKKKKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKKKKDDDKKK",
    ".KKKDDKKKKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKKKKDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const plate = { x: -26, y: -23, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKMPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMKKK..",
    ".KKKMRPPFFFFFFFFFFPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRMKKK.",
    "KKKMRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRMKKK",
    "KKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMERRRRYYYYRRRRRRRRRRRRRRRRRRRRRRRRRRRRRYYYYRRRREMKK",
    "KKMEERRRYYYYRRRRRRRRRRRRRRRRRRRRRRRRRRRRRYYYYRRREEMKK",
    "KKMMEERRYYYYRRRRRRRRRRRRRRRRRRRRRRRRRRRRRYYYYRREEMMKK",
    "KKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKK",
    "KKKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKKKKKKDDDSSSSSSSSSSSSSSSSSSSSSSSSSDDDKKKKKKKK...",
    "....KKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKK....",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 36, 1, 1);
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
    const t = frame % 48;
    const press = pulse(t, 0, 11, 13, 17);
    const bounce = pulse(t, 13, 17, 18, 22) - .53 * pulse(t, 20, 23, 24, 27) + .3 * pulse(t, 26, 29, 30, 34);
    const y = Math.round(12 * press - 5 * bounce);
    paint(lower);
    for (const side of [1, -1]) {
      for (let i = 0; i < 3; i++) {
        const h = -9 + y + (1 - side) * (22 - y) / 12 + i * (22 - y) / 3;
        const x = 13 * side;
        const start = Math.round(h), end = Math.round(h + (22 - y) / 6);
        stroke(-x, start, x, end, 5, "K");
        stroke(-x, start, x, end, 3, side === 1 ? "D" : "A");
        stroke(-x, start - 1, x, end - 1, 1, side === 1 ? "S" : "W");
      }
    }
    paint(plate, 0, y);
    return canvas;
  };
})();
return springpad_16bit;
},
function(){
const domino_16bit = (() => {
  // ドミノ牌　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211a26", D: "#35303d", B: "#5a5767", S: "#8c91aa",
    A: "#bbc1d4", C: "#e3e6ef", W: "#fffdee", F: "#fff6de"
  };

  const tile = { x: -17, y: -26, rows: [
    "..............KKKKKKKKKKKKK.......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..KKKKKKKKKKKKKCCCCCCCCCCDKKKKK...",
    ".KKKCWWWWWWWWWWWWWWWWWWWCCDDKKKKK.",
    "KKKCWWWWWWWWWWWWWWWWWWWWWCCDDDKKKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWCCSDDDKK",
    "KKCWWWWWAAAWWWWWWWAAAWWWWWCCASDDKK",
    "KKCFFWWAKKKAWWWWWAKKKAWWWCCCASSDKK",
    "KKCFFWWKKKKKWWWWWKKKKKWWWCCCASSDKK",
    "KKCFFWWDKKKDWWWWWDKKKDWWWCCCASSDKK",
    "KKCFFWWDBBDDWWWWWDBBDDWWWCCCASSDKK",
    "KKCFFWWWDDDWWWWWWWDDDWWWWCCCASSDKK",
    "KKCFFWWWAAAWWWWWWWAAAWWWWCCCASSDKK",
    "KKCFFWWAKKKAWWWWWAKKKAWWWCCCASSDKK",
    "KKCFFWWKKKKKWWWWWKKKKKWWWCCCASSDKK",
    "KKCFFWWDKKKDWWWWWDKKKDWWWCCCASSDKK",
    "KKCFFWWDBBDDWWWWWDBBDDWWWCCCASSDKK",
    "KKCFFWWWDDDWWWWWWWDDDWWWWCCCASSDKK",
    "KKCFFWWWAAAWWWWWWWAAAWWWWCCCASSDKK",
    "KKCFFWWAKKKAWWWWWAKKKAWWWCCCASSDKK",
    "KKCFFWWKKKKKWWWWWKKKKKWWWCCCASSDKK",
    "KKCFFWWDKKKDWWWWWDKKKDWWWCCCASSDKK",
    "KKCFFWWDBBDDWWWWWDBBDDWWWCCCASSDKK",
    "KKCFFWWWDDDWWWWWWWDDDWWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWWWWWWWWWCCCASSDKK",
    "KKCFBBBBBBBBBBBBBBBBBBBBBBBCBBBDKK",
    "KKCABBBBBBBBBBBBBBBBBBBBBBBCBBBDKK",
    "KKCACCCCCCCCCCCCCCCCCCCCCCCCBBBDKK",
    "KKCFFWWWWWWWWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWWAAAWWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWAKKKAWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWKKKKKWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWDKKKDWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWDBBDDWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWWDDDWWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWWWWWWWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWWAAAWWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWAKKKAWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWKKKKKWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWDKKKDWWWCCCASSDKK",
    "KKCFFWWWWWWWWWWWWDBBDDWWWCCCASSDKK",
    "KKCWWWWWWWWWWWWWWWDDDWWWWCCCASSDKK",
    "KKCCWWWWWWWWWWWWWWWWWWWWWCCCASSDKK",
    "KKCCCWWWWWWWWWWWWWWWWWWWCCCCASSDKK",
    "KKDCCCCCCCCCCCCCCCCCCCCCCCCSSSDDKK",
    "KKKDCSSSSSSSSSSSSSSSSSSSSSCSSDDDKK",
    ".KKKDCCCCCCCCCCCCCCCCCCCCCDDDDDKKK",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "...KKKKKKKKKKKKKDDDDDDDDDDDDKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...............KKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 35, 1, 1);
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
    const t = frame % 68;
    const lean = pulse(t, 4, 22, 28, 46) - .19 * pulse(t, 46, 50, 51, 56);
    tilt(tile, 10, 23, .185 * lean);
    return canvas;
  };
})();
return domino_16bit;
},
function(){
const pokerchip_16bit = (() => {
  // ポーカーチップ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1826", A: "#b6aac3", C: "#e1ebff", W: "#fffcf5",
    M: "#810d2e", E: "#bd112b", R: "#ef263b", P: "#ff7d72",
    u: "#ffcedc"
  };

  const edgeBand = { x: -26, y: -22, rows: [
    "......................KKKKKKKKK......................",
    ".................KKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKKRRRRRRRKKKKKKKKK..............",
    "............KKKKKKRRRPPPPPPPPPPPRRRKKKKKK............",
    "..........KKKKKRRPPPPRRRRRRRRRRRPPPPRRKKKKK..........",
    ".........KKKKRRPPRRRRRRRRRRRRRRRRRRPPPPRKKKK.........",
    "........KKKRPPPRRRRRRRRRRRRRRRRRRRRRRRPPPRKKK........",
    ".......KKKRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRKKK.......",
    "......KKKPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRKKK......",
    ".....KKKPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPKKK.....",
    "....KKKRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPKKK....",
    "...KKKRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRKKK...",
    "..KKKRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRKKK..",
    "..KKMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPMKK..",
    ".KKKRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRKKK.",
    ".KKMRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK.",
    ".KKMPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK.",
    "KKKRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKKK",
    "KKMRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMKK",
    "KKEMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMEKK",
    "KKEMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMEKK",
    "KKEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMEKK",
    "KKEEMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMEEKK",
    "KKMEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMEMKK",
    "KKMEEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMEEMKK",
    "KKKEEEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMEEEKKK",
    ".KKMEEEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMEEEMKK.",
    ".KKMEEEEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMEEEEMKK.",
    ".KKKMEEEEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMEEEEMKKK.",
    "..KKMMEEEEEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRMMEEEREMMKK..",
    "..KKKMMEEEEEMMMRRRRRRRRRRRRRRRRRRRRRRRMMMEEERRMMKKK..",
    "...KKMMMEEEEEEEMMMRRRRRRRRRRRRRRRRRMMMEEEEERRMMMKK...",
    "...KKKMMMEEEEEEEEEMMMMMRRRRRRRMMMMMEEEEEEERRMMMKKK...",
    "....KKKMMMMRREEEEEEEEEEMMMMMMMEEEEEEEEEERRMMMMKKK....",
    ".....KKKMMMMRRREEEEEEEEEEEEEEEEEEEEEEERRRMMMMKKK.....",
    "......KKKKMMMMRRREEEEEEEEEEEEEEEEEERRRRMMMMKKKK......",
    ".......KKKKMMMMMMRRRREEEEEEEEEEERRRRMMMMMMKKKK.......",
    ".........KKKKMMMMMMMMRRRRRRRRRRRMMMMMMMMKKKK.........",
    "..........KKKKKMMMMMMMMMMMMMMMMMMMMMMMKKKKK..........",
    "............KKKKKKMMMMMMMMMMMMMMMMMKKKKKK............",
    "..............KKKKKKKKKMMMMMMMKKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };

  const center = { x: -16, y: -15, rows: [
    ".............PPPPPPP.............",
    ".........MPPPPPPPPPPPPPM.........",
    ".......PPPPPPPEEEEEPPPPPPP.......",
    "......PPPPEEMMMMMMMMMEEPPPP......",
    "....MPuuEMMMMRRRRRRRMMMMEPPPM....",
    "...MPuuMMMRRRRRRRRRRRRRMMMEPPM...",
    "..MPuuMMRRRRRRRRRRRRRRRRRMMEPPM..",
    "..PPuMMRRRRRRRRRRRRRRRRRRRMMEPP..",
    ".MPuuMRRRRRRRRRRRRRRRRRRRRREEEPM.",
    ".MPuMRRRRRRRRRRRRRRRRRRRRRREEEPM.",
    "MPPuRRRRRRRRRRRRRRRRRRRRRRRREEPPM",
    "MPEuRRRRRRRRRRRRRRRRRRRRRRRREEEPM",
    "MPERRRRRRRRRRRRRRRRRRRRRRRRREEEPM",
    "MMEERRRRRRRRRRRRRRRRRRRRRRREEEEMM",
    "MMPERRRRRRRRRRRRRRRRRRRRRRREEEPMM",
    ".MPEPPRRRRRRRRRRRRRRRRRRRREPPEPM.",
    ".MMEEPPRRRRRRRRRRRRRRRRRREPPEEMM.",
    "..MMEEPPRRRRRRRRRRRRRRRREPPEEMM..",
    "..MMMEEPPPRRRRRRRRRRRREPPPEEMMM..",
    "...MMMEEEPPPPRRRRREEPPPPEEEMMM...",
    "....MMMPEEEEPPPPPPPPPEEEEPMMM....",
    "......MMMMEEEEEEEEEEEEEMMMM......",
    ".......MMMMMMPEEEEEPMMMMMM.......",
    ".........MMMMMMMMMMMMMMM.........",
    ".............MMMMMMM............."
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
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const y = Math.round(1.5 * Math.sin(a * 2));
    paint(edgeBand, 0, y);
    for (let i = 0; i < 10; i++) {
      const angle = a + i * Math.PI / 5;
      for (let j = -6; j <= 6; j++) {
        const b = angle + j * .021;
        const x = Math.round(22 * Math.cos(b)), h = Math.round(15.7 * Math.sin(b)) - 3 + y;
        if (Math.sin(b) > 0) stroke(x, h, x, h + 6, 1, "A");
        const u = Math.round(15 * Math.cos(b)), v = Math.round(10 * Math.sin(b)) - 3 + y;
        stroke(u, v, x, h, 2, j < -4 ? "C" : "W");
      }
    }
    paint(center, 0, y);
    return canvas;
  };
})();
return pokerchip_16bit;
},
function(){
const shogipiece_16bit = (() => {
  // 将棋の駒　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1e21", H: "#63301f", J: "#9c5023", O: "#cb752c",
    T: "#efa944", I: "#ffcc72", F: "#ffea9d"
  };

  const piece = { x: -21, y: 9, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK..",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    ".KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK",
    "KKKJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHKK",
    "KKHJOTTTTTTTTTOOOOOOOJJJJJJJOOOOOOOOOJJJHKK",
    "KKHJOTTTJJJJJJJJOOOOOOOOOOOOOOOOHHHHHHHJHKK",
    "KKHJOTTTTTTTTTOOOOOOOOOOOOOOOOOOHHHHHHHJHKK",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const face = { x: -21, y: -25, rows: [
    "....................KKK....................",
    "..................KKKKKKK..................",
    "................KKKKKJKKKKK................",
    "..............KKKKKJJIJJKKKKK..............",
    "............KKKKKJJIFIIIJJKKKKK............",
    "..........KKKKKJJIFFIIIIITJJKKKKK..........",
    "........KKKKKJJIFFIIIIIIIIITJJKKKKK........",
    "......KKKKKJJIIFIIIIIIIIIIIIITJJKKKKK......",
    ".....KKKKJJIIFFIIIIIIIIIIIIIIITTJJKKKK.....",
    ".....KKJJIIFFIIIIIIIIIIIIIIIIIIITTJJKK.....",
    ".....KKJIIFIIIIIIIIIIIIIIIIIIIIIITTJKK.....",
    ".....KKJIFFIIIIIIIIIIIIIIIIIIIIIITTJKK.....",
    "....KKKJIFFIIIIIIIIIIIIIITIIIIIIITTJKKK....",
    "....KKJJIFFIFIIIIIIIIIIIITIIIIIIITTJJKK....",
    "....KKJIIFFIFIIIIIIIIIIIITKKKKIIITTTJKK....",
    "....KKJIFFFKKKIIIIIIKKKKKKKKKKKIIOTTJKK....",
    "....KKJIFFIKKKKKKKKKKKKKKKKKKKKKIOTTJKK....",
    "....KKJIFFIIKKKKKKKKKKKKKKKKKKKIIOTTJKK....",
    "...KKKJIFFIIKKKKKKKKKKKKIITIIIIIIOTTJKKK...",
    "...KKJJIFFIFIIIIIIIKKKKKIITIIIIIIOTTJJKK...",
    "...KKJTIFFIFIIIIIIIKKKKKIIIIIIIIIOTTJJKK...",
    "...KKJIFFFIFIIIIIIIKKKKKIIIIIIIIIIOTJJKK...",
    "...KKJIFFIIFIIIIIIIKKKKKKKKKIIIIIIOTTJKK...",
    "...KKJIFFIIFIKKKKKKKKKKKKKKKKKIIIIOTTJKK...",
    "...KKJIFFIITIKKKKKKKKKKKKKKKKKIIIIOTTJKK...",
    "..KKKJIFFIITIIKKKKKKKKKKKKKKKIIIIIOTTJKKK..",
    "..KKJTIFFITIIIKKKKKKKKKIIIIIIIIIIIOTTJJKK..",
    "..KKJTFFFITIIIIIIIIIKKKIIIIITIIIIIOTTJJKK..",
    "..KKJTFFIITIIIIIIIIIKKKIIIIITIIIIIITTJJKK..",
    "..KKJIFFIITIIIIIIIIIKKKIIIIITIIIIIITTTJKK..",
    "..KKJIFFIITIIITIIIIIKKKIIIIITIIIIIITTTJKK..",
    "..KKJIFFIITIIITIIIIIKKKIIIIITIKKIIITTTJKK..",
    ".KKKTIFFIIIIIITIIIIKKKKKKKKKKKKKKIITTTJKKK.",
    ".KKJTFFFIKKKKKKKKKKKKKKKKKKKKKKKKKITTTJJKK.",
    ".KKJTFFIIIKKKKKKKKKKKKKKKKKKKKKKKKKITOJJKK.",
    ".KKJTFFIIIKKKKKKKKKKKKKKKKKKKKKKKKIITOJJKK.",
    ".KKJIFFIIIIKKKKKKKKKKKKIIIIIITIIIIIITOJJKK.",
    ".KKJIFFIIIIIIITIIIIIIIIIIIIIIIIIIIIITOTJKK.",
    "KKKTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITOTJKKK",
    "KKJTIIFFFFFFFFFFFFFFFFFFFFFFFFTTTTTTTOTJJKK",
    "KKJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJKK",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 37, 1, 1);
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
    const raise = pulse(t, 3, 14, 18, 23);
    const slide = pulse(t, 12, 21, 34, 53);
    const flick = pulse(t, 23, 25, 26, 30);
    const y = -Math.round(5 * slide);
    stretch(piece, 0, 23, 1, 1 + raise * .36, 0, y);
    stretch(face, 0, -20, 1, 1 - raise * .13 - flick * .025, 0, y);
    return canvas;
  };
})();
return shogipiece_16bit;
},
function(){
const dart_16bit = (() => {
  // ダーツの矢　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281929", D: "#393141", B: "#505875", S: "#8392b6",
    A: "#b5cbe5", C: "#e6f5ff", W: "#fffcf5", M: "#7e1933",
    E: "#be1833", R: "#f53a49", P: "#ff837f", H: "#783725",
    I: "#ffdc98"
  };

  const point = { x: -18, y: -26, rows: [
    "...........................................KD.",
    "..........................................KSDK",
    ".........................................KSDK.",
    "........................................KSDDK.",
    ".......................................KCDDK..",
    "......................................KCDDK...",
    "....................................KKCDDK....",
    "...................................KSCDDK.....",
    "..................................KSCDDK......",
    "...........................K.....KSCDDK.......",
    "..........................KBK...KSCKDDK.......",
    ".........................KBBBKKKSCKDDK........",
    "........................KBIABBDSCKDDK.........",
    ".......................KBSDIABBCDDDK..........",
    "......................KBSWADIABBDDK...........",
    "....................KKBIWAAADSSBBK............",
    "...................KBBSDIAAASDSSBBK...........",
    "..................KBBSWADIASSSDBBK............",
    ".................KBBIWAAADASSSBDK.............",
    "................KBBSDIAAAADSSBBK..............",
    "...............KBBBWADIAASSDBBK...............",
    "..............KBBIWAAADASSSBDK................",
    ".............KBBBDIAAAADSSBBK.................",
    ".............KBBWADIAASSDBBK..................",
    "............KBBWAAADASSSBDK...................",
    "............KBWAAAAADSSBBK....................",
    "...........KBWAAAAAASDBBK.....................",
    "..........KCSSAAAAASSBDK......................",
    ".........KCBBSSSAASSBBK.......................",
    "........KCWCBBBSSSBBKK........................",
    ".......KCWCBBBBBBBKK..........................",
    "......KCWCBBBBBBKK............................",
    ".....KCWCBBBBBBK..............................",
    "....KCWCBBBBBBK...............................",
    "...KCWCBBBBBBK................................",
    "..KCWCBBBBBBK.................................",
    ".KCCCBBBBBBK..................................",
    "KCCCBBBBBBK...................................",
    "KCCBBBBBBK....................................",
    "KBBBBBBBK.....................................",
    "KBBBBBBK......................................",
    "KBBBBBK.......................................",
    ".KKKKK........................................"
  ] };

  const flights = { x: -30, y: 1, rows: [
    "............KKKKK.............",
    "...........KKKKKKKKK..........",
    "..........KKKMMMKKKKK.........",
    ".........KKKMMMMMMMKK.........",
    "........KKKMMEEEEMMKKK........",
    "......KKKKMMEPEEEMMMKK........",
    ".....KKKKMEEPPRREEMMKKKK......",
    "....KKKMMERPPPREEMMMKKKKK.....",
    "...KKKMMERPPPREEMMRRMMMKK.....",
    "..KKKMMEPPPPREMMMRRRRKMKKK....",
    ".KKKMERPPPPREMMRRRRRKMMKKKKK..",
    "KKKMERPPPPREMMRRRRRKMMMMMKKKK.",
    "KKMERPPPRREMMRRIRKKMMMRMMMMKK.",
    "KKMEPPPRREMMRRIRKRMMMMRRRRMKK.",
    "KKMEPPRRMMMRRIRKRMMMMRRRRRMKKK",
    "KKMMPRRMMRRIIRKRMMMMRRRRRRRMKK",
    "KKKMERMMRRIRRKMMMMMRRRRRPPRMKK",
    ".KKMEEMRRIRRKMMMMMRRRRRPPPRMKK",
    ".KKMEMMRIRRKMMMMMRRRRRPPPRMMKK",
    ".KKMMMMRRKKMMMMRRRRRRPPPRMMKKK",
    ".KKKKMRRKRMMMMRRRRRRPPPRMMKKK.",
    "..KKKMRKMMMMMRRRRRRPPPRMMKKK..",
    "..KKMMKMMMMMKMRRRRPPPRMMKKK...",
    "..KKMMMMMMMKKMMRRPPPRMMKKK....",
    "..KKKKKKKKKKKKMMRPPRMMKKK.....",
    "...KKKKKKKKKKKKMRRRMMKKK......",
    ".............KKKMRMMKKK.......",
    "..............KKMMMKKK........",
    "..............KKKMKKK.........",
    "...............KKKKK..........",
    "................KKK..........."
  ] };

  const edgeView = { x: -28, y: 6, rows: [
    "............KK........",
    "...........KMMKKKK....",
    "..........KMMMMMMMKKK.",
    ".........KMMRRRMMMMHHK",
    "........KMMRRRRRRRHHHK",
    ".......KMMRRPPRRRHHHMK",
    "......KMMRRPPPRRHHEMMK",
    "......KMRRPPPRRHHEEMMK",
    ".....KMRRPPPRRHHEEEMK.",
    "....KMRPPPPRRHHEEEMMK.",
    "...KMRPPPPRRHHEPEEMMK.",
    "..KMRPPPRRRHHEPEEEMMK.",
    ".KMRPPPRRRHHEPPEEMMK..",
    "KMRRPPRRRHHEPPEEMMK...",
    ".KMRRRRRHHEPPEEMMK....",
    "..KMMRRHHEPPEEMMK.....",
    "...KMMHHEPPPEMMK......",
    "....KHHEPPPEMKK.......",
    "...KHHHPPPEMK.........",
    "...KHHMMEEMK..........",
    "....KKKMEMK...........",
    ".......KMK............",
    "........K............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 39, 1, 1);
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
    const t = frame % 54;
    const throwDart = pulse(t, 9, 16, 23, 42);
    const x = Math.round(5 * throwDart);
    const turn = pulse(t, 2, 14, 18, 31);
    paint(point, x, -x);
    if (turn > .7) paint(edgeView, x, -x);
    else tilt(flights, -14, 14, .11 * turn, x, -x);
    return canvas;
  };
})();
return dart_16bit;
},
function(){
const poolball_16bit = (() => {
  // ビリヤード球　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#15111e", D: "#252335", B: "#4b4d69", S: "#7b85a3",
    A: "#c5c9e0", C: "#eff6fe", W: "#fffff8", q: "#343448"
  };

  const ball = { x: -25, y: -25, rows: [
    ".....................KKKKKKKKK.....................",
    ".................KKKKKKKKKKKKKKKKK.................",
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    ".............KKKKKKKSSSSSSSSSSSKKKKKKK.............",
    "...........KKKKKKDDSSqqqqqqDDDSSSSKKKKKK...........",
    "..........KKKKDDqqqqqqqqqqqqqqqDDSSSKKKKK..........",
    ".........KKKDDqqqBBBBBBBqqqqqqqqqDDSSSKKKK.........",
    ".......KKKKDqqBSSSSSBBBBBBBqqqqqqqqDDDKKKKK........",
    "......KKKKqBSSSSSSSSSSSBBBBBBBqqqqqqqDDKKKKK.......",
    ".....KKKDqSSSSSSSSSSSSSSSBBBBBBqqqqqqqDDDKKKK......",
    ".....KKDqSSSSSSSSSSSSSSSSSBBqqqqqqqqqqqDDDKKKK.....",
    "....KKKqBSSSSSSSSSSSSSSSSSBqqqqqqqqqqqqqDDKKKKK....",
    "...KKKqBSSSSSSSSSSSSSSSSSSqqqqqqqqqqqqqqqDDKKKK....",
    "...KKDBBSSSSSSSSSSSSSSSSSqqqqqqqqqqqqqqqqDDDKKKK...",
    "..KKKqBBSSSSSSSSSSSSSSSSqqqqqqqqqqqqqqqqqqDDKKKK...",
    "..KKDqBBBSSSSSSSSSSSSSSSqqqqqqqqqqqqqqqqqqDDDKKKK..",
    ".KKKqBBBBSSSSSSSSSSSSSSqqqqqqqqqqqqqqqqqqqqDDKKKK..",
    ".KKDqBBBBBSSSSSSSSSSSSSqqqqqqqqqqqqqqqqqqqqDDDKKKK.",
    ".KKDqBBBBBBBSSSSSSSSSSSqqqqqqqqqqqqqqqqqqqqDDDKKKK.",
    ".KKqqqBBBBBBBBBSSSSSBBqqqqqqqqqqqqqqqqqqqqqqDDKKKK.",
    "KKKqqqBBBBBBBBBBBBBBBBqqqqqqqqqqqqqqqqqqqqqqDDKKKK.",
    "KKDqqqBBBBBBBBBBBBBBBBqqqqqqqqqqqqqqqqqqqqqqDDDKKKK",
    "KKDqqqqBBBBBBBBBBBBBBBqqqqqqqqqqqqqqqqqqqqqqDDDKKKK",
    "KKDqqqqqBBBBBBBBBBBBBBqqqqqqqqqqqqqqqqqqqqqqDDDKKKK",
    "KKDDqqqqqBBBBBBBBBBBBBBqqqqqqqqqqqqqqqqqqqqDDDDKKKK",
    "KKDDqqqqqqBBBBBBBBBBBBBqqqqqqqqqqqqqqqqqqqqDDDDKKKK",
    "KKKDqqqqqqqBBBBBBBBBBBBqqqqqqqqqqqqqqqqqqqqDDDKKKKK",
    "KKKDDqqqqqqqqqBBBBBBBBBBqqqqqqqqqqqqqqqqqqDDDDKKKKK",
    "KKKDDqqqqqqqqqqqqBBBBBBBqqqqqqqqqqqqqqqqqqDDDDKKKKK",
    "KKKDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqDDDDDKKKKK",
    ".KKKDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqDDDDBKKKK.",
    ".KKKDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqDDDDDBKKKK.",
    ".KKKKDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqDDDDDKBKKKK.",
    ".KKKKDDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqDDDDDDBBKKKK.",
    "..KKKKDDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqDDDDDDKBKKKK..",
    "..KKKKKDDDDDqqqqqqqqqqqqqqqqqqqqqqqDDDDDDDKBBKKKK..",
    "...KKKKDDDDDDDqqqqqqqqqqqqqqqqqqqDDDDDDDDDKBKKKK...",
    "...KKKqqDDDDDDDDqqqqqqqqqqqqqqqDDDDDDDDDDKBKKKKK...",
    "....KKKqqKDDDDDDDDDDqqqqqqqDDDDDDDDDDDDKKBBKKKK....",
    "....KKKKqKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKBBKKKKK....",
    ".....KKKKqKKDDDDDDDDDDDDDDDDDDDDDDDDDKKBBKKKKK.....",
    "......KKKqqKKKDDDDDDDDDDDDDDDDDDDDDKKKBBKKKKK......",
    ".......KKKqqqKKKKDDDDDDDDDDDDDDDKKKKKBBKKKKK.......",
    "........KKKKqqKKKKKKKDDDDDDDKKKKKKKBBBKKKKK........",
    ".........KKKKqqqKKKKKKKKKKKKKKKKKBBBKKKKKK.........",
    "..........KKKKKqqqKKKKKKKKKKKKBBBBKKKKKKK..........",
    "...........KKKKKKqqqqBBBBBBBBBKKKKKKKKKK...........",
    ".............KKKKKKKqqqqKKKKKKKKKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
  ] };

  const number = { x: -13, y: -13, rows: [
    "...........DDDDD...........",
    "........DDWWWWWCDDD........",
    "......DWWWWWWWWWWWCDD......",
    ".....DWWWWWWWWWWWWWCCD.....",
    "....WWWWWWWWKKKWWWWWWCD....",
    "...WWWWWWWKKKKKKKWWWWWCD...",
    "..DWWWWWWKKKKKKKKKWWWWCCD..",
    "..WWWWWWWKKKKWKKKKWWWWWCD..",
    ".DWWWWWWKKKKWWWKKKKWWWWCCD.",
    ".WWWWWWWKKKWWWWWKKKWWWWWCD.",
    ".WWWWWWWKKKKWWWKKKKWWWWWCC.",
    "DWWWWWWWWKKKKWKKKKWWWWWWCCD",
    "DWWWWWWWWKKKKKKKKKWWWWWWCCD",
    "DWWWWWWWWKKKKKKKKKWWWWWWCCD",
    "DCWWWWWWKKKKKKKKKKKWWWWCCCD",
    "DAWWWWWWKKKKWWWKKKKWWWWCCAD",
    ".DCWWWWKKKKWWWWWKKKKWWCCCD.",
    ".DAWWWWKKKWWWWWWWKKKWWCCAD.",
    ".DACWWWKKKKWWWWWKKKKWCCCAD.",
    "..DACCWWKKKKWWWKKKKCCCCAD..",
    "..DAACCWKKKKKKKKKKKCCCAAD..",
    "...DAACCCKKKKKKKKKCCCAAD...",
    "....DAAACCCCKKKCCCCAAAD....",
    ".....DAAAAACCCCCAAAAAD.....",
    "......DDAAAAAAAAAAADD......",
    "........DDDAAAAADDD........",
    "...........DDDDD..........."
  ] };

  const shinePatch = { x: -17, y: -16, rows: [
    ".....CCC..........................",
    "..CCCWWWWWC.......................",
    "..CWWWWWWWC.......................",
    ".CCWWWWWWWCC......................",
    "..CWWWWCCCC.......................",
    "..CWWWWCCCC.......................",
    ".....CCC..........................",
    "CC................................",
    "CC................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "................................SS",
    "................................SS"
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
    const roll = pulse(t, 3, 28, 37, 65);
    const dx = Math.round(5 * roll);
    paint(ball, dx);
    tilt(number, 0, 0, .39 * roll, dx + Math.round(9 * roll) - 2, 2);
    paint(shinePatch, dx);
    return canvas;
  };
})();
return poolball_16bit;
}
]);
