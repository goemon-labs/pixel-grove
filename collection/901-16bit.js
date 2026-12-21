window.pixelBatch("901-16bit",[
function(){
const frog_plain_16bit = (() => {
  // カエル　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff9688", J: "#aa5128",
    O: "#ca7026", Y: "#daff91", I: "#ffdf9e", F: "#fff2ce",
    V: "#153931", N: "#1e8044", U: "#57bd36", L: "#aff14b"
  };

  const body = { x: -2, y: 16, rows: [
    "....................KKKKKKKKK.........................",
    "................KKKKKKKKKKKKKKKKK.....................",
    "..............KKKKKKKNNNNNNNKKKKKKK...................",
    ".............KKKKNNUUUUUUUNNNNNNKKKK..................",
    "...........KKKKNUUUUUUUUUUUUUNNNNNKKKK................",
    "..........KKKKUUUUUUUUUUUUUUUIFFFFFKKKKK..............",
    ".......KKKKKUUUUUUUUUUUUUUIIFFFFFFFFFKKKK.............",
    "......KKKKKNNNNNNNUUUUUUUIFFFFFFFFFFFFFKKK............",
    "....KKKKUUUUUUUUUUUNNUUUIFFFFFFFFFFFFFFFKKK...........",
    "...KKKKUUUUUUUUUUUUUNNUIFFFFFFFFFFFFFFFFFKK...........",
    "..KKKUUUUUULLLUUUUUUUUNIFFFFFFFFFFFFFFFFFKKK..........",
    "..KKUUUUULLLLLLLLUUUUUUNFFFFFFFFFFFFFFFFFFKK..........",
    ".KKKUUULLLLLLLLLLLLUUUUNNFFFFFFFFFFFFFFFFFKKK.........",
    ".KKUUULLLLLLLLLLLLLLUUUUNNFFFFFFFFFFFFFFVFFKK.........",
    "KKKUUULLLLLLLLLLLLLLUUUUNNFFFFFFFFFFFFFFVVFKK.........",
    "KKVUULLLLLUUUUNUULLLLUUUNNVFFFFFFFFFFFFVVVVKK.........",
    "KKVULLLLLNUUUNNNUUULLUUUNNVFFFFFFFFFFFFVVVVKKK........",
    "KKVUULLLNNNUUUNUUUUUUUUUNNVFFFFFFFFFFFFUVNVVKKK.......",
    "KKVNUULNNNNNUUUUUUUUUUUNNNVFFFFFFFFFFFFUUNNVVKK.......",
    "KKVNUUUUNNNUUUUUUUUUUUUNNNVFFFFFFFFFFFVUUUNVVKK.......",
    "KKKVNUUUUNUUUUUUUUUUUUNNNVFFFFFFFFFFFFVUUUUNVKK.......",
    ".KKVVVVVUUUUUUUUUUVVVNNNVVFFFFFFFFFFFFVUUUUNVKK.......",
    ".KKKVNNVVVVVUUUUVVVVVVVVVFFFFFFFFFFFFFVUUUNNVKK.......",
    "..KKVNNNNNVVVVVNNNNVVVVVIIFFFFFFFFFFFVUUUUNNVKK.......",
    ".KKKVNNNNNNNNNNNNNVVVVVNIIIIFFFFFFFFFVUUUUNVVKKKK.....",
    ".KKVNNNLLLLLLLNNVVVVVVNNNIIIIIFFFFFIIVUUUUNNVVKKKKK...",
    ".KKVNNNLLLLLLLVVVVVVVNNNNNIIIIIIIIIIIVUUUNNLLNVVKKKKK.",
    ".KKKVNNNNNNNVVVVVKVVVVVVVVVVVIIIIIKKKVUUUNNLLLLNVVKKKK",
    "..KKKVNNNNNNNNNKKVVKKKVVVVVKKKKKKKKKVVNNNNNNVLLLLNVVKK",
    "...KKVVNNNNNNNNNNVVVVKKKKKKKKKKKKKKKVVNNNNNNNVLLLVVVKK",
    "...KKKVVVVVVVVVVVVVVVVVKKKKK......KKVVVVVVVVVVVVVVVKKK",
    "....KKKKKKKKKKKKKKKKKKKKK.........KKKKKKKKKKKKKKKKKKK.",
    ".....KKKKKKKKKKKKKKKKKKK...........KKKKKKKKKKKKKKKKK.."
  ] };

  const throat = { x: 21, y: 20, rows: [
    ".........KKKKK.........",
    "......KKKIIIIIKKK......",
    ".....KIIIIFFFFFIIK.....",
    "....KIIIFFFFFFFFFIK....",
    "...KIIFFFFFFFFFFFFFK...",
    "..KIIFFFFFFFFFFFFFFFK..",
    ".KIIFFFFFFFFFFFFFFFFFK.",
    ".KIIFFFFFFFFFFFFFFFFFK.",
    ".KIIFFFFFFFFFFFFFFFFFK.",
    "KIIFFFFFFFFFFFFFWWFFFFK",
    "KIIFFFFFFFFFFFFFWWWFFFK",
    "KIIFFFFFFFFFFFFFFWWFFFK",
    "KOIIFFFFFFFFFFFFFWWWFOK",
    ".KIIFFFFFFFFFFFFFFWWFK.",
    ".KIIFFFFFFFFFFFFFFFFFK.",
    ".KOIIFFFFFFFFFFFFFFFOK.",
    "..KOIIFFFFFFFFFFFFFOK..",
    "...KOIIIFFFFFFFFFIOK...",
    "....KOIIIIFFFFFIIOK....",
    ".....KOOOIIIIIOOOK.....",
    "......KKKOOOOOKKK......",
    ".........KKKKK........."
  ] };

  const front = { x: 16, y: 23, rows: [
    "....KKKK............",
    "...KVVVVKKKKK.......",
    "...KVNNNNNNNVK......",
    "...KVNUNNNNNVK......",
    "..KVNNUUNNNVVK......",
    "..KVNNUUUNNVK.......",
    "..KVNUUUUUNVK.......",
    "..KVNUUUUUVVK.......",
    ".KVNNUUUUNVVK.......",
    ".KVNNUUUUNVK........",
    ".KVNULLUNVVK........",
    ".KVNULLUNVVK........",
    "..KVULLUNVVK........",
    "..KVULLLUNVK........",
    "..KVUULLUNVVK.......",
    "..KVUULLUNVVK.......",
    "...KNULLUNVVK.......",
    "...KVULLUUNVK.......",
    "...KVUUUUUNVVKK.....",
    "..KVVUUUUUNNVVVKK...",
    "..KVVULLLLLLLNNVVKK.",
    ".KVVNNLLLLLLLLLNNVVK",
    "KVVVNLLLVLLLVLLLNVVK",
    ".KVNNNNNVNNNNVNNNVVK",
    "..KVVVVVVVVVVVVVVVVK",
    "...KKKKKKKKKKKKKKKK."
  ] };

  const head = { x: 5, y: -2, rows: [
    "............KKKKKKK...........KKKKKKKK.........",
    ".........KKKKKKKKKKKKK......KKKKKKKKKKKK.......",
    ".......KKKKKKNNNNNKKKKKK...KKKKUUUUUNKKKKK.....",
    "......KKKKUUUUUUUUUNNKKKK.KKKUUUUUUUUUNKKKK....",
    ".....KKKUUUUUUUUUUUUUNNKKKKKUULLLYYYUUUNNKKK...",
    "....KKKUULLLLYYLUUUUUUNNKKKUULYYYYYYUUUUNVKK...",
    "....KKUULLLYYYYLLUUUUUUNNKUULLYYYYLLLUUUUNKKK..",
    "...KKKULLYYYYYLLLLUUUUUNNNUULLLLLLLLLUUUUNNKK..",
    "...KKUULLYYYLLLLLLUUUUUUNNUULLLLLLLLLUUUUNNKKK.",
    "..KKKUULLLLLLLLLLLUUUUUUNVUUULLLLLLLUUUUUNNVKK.",
    "..KKVUUULLLLLLLLLUUUUUUUNVUUUULLLLLUUUUUUNNVKK.",
    "..KKVUUUULLLLLLLUUUUUUUUNVUUUUUUUUUUUUUUUNNVKK.",
    "..KKVUUUUUUUUUUUUUUUUUUUNVUUUUUUUUUUUUUUUNNVKK.",
    "..KKVNUUUULLUUUUUUUUUUUNNVNUUUUUUUUUUUUUNNNVKK.",
    "..KKVNUUULLLLLLUUUUUUUUNNNLLLLLLLUUUUUUNNNVKKK.",
    ".KKKUVNULLLLLLLLLUUUUUUULLLLLLLLLLUUUUNNNVVKK..",
    ".KKUUVNNLLLLLLLLLLUUUUULLLLLLLLLLLUUUUUNNVUKKK.",
    ".KKUUUVLLLLLLLLLLLLLULLLLLLLLLLLLLLUUUUUVVUUKK.",
    "KKKUUULLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUKKK",
    "KKUUULLLUUUULLLLLLLLLLLLLLLLLLLUUVVUUUUUUUUUUKK",
    "KKUUUUUUUUPPPULLLLUUUUUUUUUVVUUUUUUUUUUUPPPUUKK",
    "KKUUUUUUPPPPPPPUUUUUUUUUUUUUUUUUUUUUUUUPPPPPUKK",
    "KKKUUUUPPPPPPPPPUUUUUUUUUUUUUUUUUUUUUUVVPPPUKKK",
    ".KKUUUUUPPPPPPPUUVVVUUUUUUUUUUUUUUUUVVUUUIUUKK.",
    ".KKUUUUUUUPPPIIUUVVVVVVVUUUUUUVVVVVVVUUIIUUKKK.",
    ".KKKUUUUUUUIIIIIIIIVVVVVVVVVVVVVVVVVVIIIUUKKK..",
    "..KKKUUUUUUUUIIIFFFFFFFVVVVVVVVFFFFFFFFIUKKK...",
    "...KKKKUUUUUUUIIIIFFFFFFFFFFFFFFFFFFFFIKKKK....",
    "....KKKKKUUUUUVVIIIIIFFFFFFFFFFFFFFFIIKKKK.....",
    "......KKKKKKKVVVVVIIIIIIIFFFFFFFFFIIKKKK.......",
    "........KKKKKKKKVVVVVIIIIIIIIIIIIIKKKKK........",
    "............KKKKKKKKKVVVVVVIIIIIKKKKK..........",
    "...............KKKKKKKKKKKKKKKKKKKK............",
    "....................KKKKKKKKKKKKK.............."
  ] };

  const open = { x: 13, y: 2, rows: [
    ".......FFF................FFF.....",
    "....FFFFFFFFF...........FFFFFFF...",
    "...FFFFFFFFFFF.........FFFFFFFFF..",
    "..FFFFKKKKKKKFF.......FFFFKKKKKFF.",
    ".FFFFKKKKKKWWKFF......FFFKKKKWWKF.",
    ".FFFFKKKWWWWWKFF......FFFKKWWWWKF.",
    ".FFFFKKKWWWKKKFF.....FFFFKKWWKKKFF",
    "FFFFFKKKWWWKKKFFF....FFFFKKKKKKKFF",
    "FFFFFKKKKKKKKKFFF....FFFFKKKKKKKFF",
    "FFFFFKKKKKKKKKFFF.....FFFKKKKKKKF.",
    ".FFFFKKKKKKKKKFF......FFFKKKKKKKF.",
    ".FFFFKKKKKKKKKFF......FFFKJJJJJKF.",
    ".FFFFKJJJJJJJKFF.......FFFKKKKKF..",
    "..FFFFKKKKKKKFF.........FFFFFFF...",
    "...FFFFFFFFFFF............FFF.....",
    "....FFFFFFFFF.....................",
    ".......FFF........................"
  ] };

  const blink = { x: 15, y: 9, rows: [
    ".............................VV",
    "..........VVV........VVV...VVVV",
    "VVVV....VVVVV........VVVVVVVVV.",
    "VVVVVVVVVVV............VVVVV...",
    "...VVVVVV......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const t = frame % 56;
    const gulp = pulse(t, 4, 12, 15, 22) + .72 * pulse(t, 28, 35, 37, 45);
    paint(body);
    stretch(throat, 28, 32, 1 + .28 * gulp, 1 + .16 * gulp);
    paint(front);
    paint(head);
    paint(t === 25 || t === 26 || t === 49 || t === 50 ? blink : open);
    return canvas;
  };
})();
return frog_plain_16bit;
},
function(){
const snake_16bit = (() => {
  // ヘビ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", H: "#733828", O: "#ca7026", T: "#ea9647",
    Y: "#effa91", I: "#ffdf9e", F: "#fff2ce", V: "#16482e",
    N: "#23893c", U: "#6ac13d", L: "#bde84c", p: "#ff90b5"
  };

  const coils = { x: -2, y: 16, rows: [
    "..KKK..............................................",
    ".KKKKK.............................................",
    ".KKVKKK............................................",
    ".KKVVKKK...........................................",
    ".KKVVVKKK..........................................",
    ".KKVNVVKK..........KKKKKKK.........................",
    "KKKVNNVKKKKK...KKKKKKKKKKKKKKKK....................",
    "KKVVNNNVKKKKKKKKKKKKVVVVVKKKKKKKKK.................",
    "KKVNNNNVVVVKKKKKVVVVVVVVVVVVVVKKKKK................",
    "KKVNNNNNVVVVVVVNNNNNUUUUNNVVVVVVVKKK...............",
    "KKVNNNNNNNNNNNNNNNULLLLLLLLUUNNNVVKKK..............",
    "KKVVNUUUUNNNNNNUULLLLLLLLLLLUUUUNVVKKK.............",
    "KKKVNNUUUUUUUUUULLLLLLLLLLLLLUUUUNVVKKK............",
    ".KKVVNUUUUUUUULLLLVVVVVVVVLLLLUUUUNVVKKKK..........",
    ".KKKVNNUUUUUUVVVVNNNNNNNNNVVVVVVVVUNVVKKKKKK.......",
    "..KKVVNNUUVVNNNNNNNNNNNNNNNNNNNNNVVVNVVVKKKKKK.....",
    "..KKKVNNUVVNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVKKKK....",
    "...KKVVNNVNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVNVVVKKK...",
    "...KKVVNVNNNNNNNNNNNNNNNNNNNNVVVVVVNNVVVVVVNVVKK...",
    "..KKKVNNNNNNNNNNNNNNNNVVVVUUUUUUUUUUVVVVVVVVNVKKK..",
    "..KKVVNVVVVVVVVVVVVUUUUUUUUUULLLLLUUUUUUUUUVVVVKKK.",
    "..KKVNNNNVVVVVVUUUUUUUULLYYYLLLLLLLLLUUUUUUUVNVVKK.",
    "..KKVNNNNNNVUUUUUUULLYYYYYYYLLLLLLLLLLLUUUUUUVNVKKK",
    "..KKVNNNNNNNNUUULLYYYYYYYYLLLLLLLLLLLLUUUUUNUUNVVKK",
    "..KKVNNNNNNNNVUUULYYYYLLLUUUUUULLLLLNNNUUUNNNUUNVKK",
    "..KKVNNNNNNNNNUUUUULLLUUUUUUUUUUUUUNNNNNUUUNUUVVKKK",
    "..KKVNNNNNNNNNVUUUUUUUUUUUUUUUUUUUNNNNNNNUUUUVNVKK.",
    "..KKVVNNNNNNNIIVUUUUUUUUUUUUUUUUUUUNNNNNUUUUVNVVKK.",
    "..KKKVVNNNNNNNIIIVUUUUUUUUUUUUUUUUUUNNNUUVIINNVKKK.",
    "...KKKVVNNNNNNNNIIIVVVUUUUUUUUUUUUUUUVIIIIINNVVKK..",
    "....KKKKVVNNNNNNNIIIIIIIIIIIIIIIIIIIIIIIINNVVKKKK..",
    ".....KKKKVVVVVNNNNIIIIIIIIIIIIIIIIIIIIINVVVKKKKK...",
    ".......KKKKKVVVVVVNNIIIIIIIIIINNNNNNNVVVVKKKKK.....",
    "........KKKKKKKKKKVVVVVVVVVVVVVVVVVVVVVKKKKK.......",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".................KKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const neck = { x: 3, y: 8, rows: [
    ".......................K.........",
    ".....................KKVK........",
    "...................KKVVVVK.......",
    ".................KKVVVNNVVK......",
    "...............KKVVVNNNNNVVKK....",
    "..............KVVNNNNNNUNNVVVK...",
    ".............KVNNNNNNUUUNNNNVVK..",
    ".............KVVNNNUUUUUNNNNNVVK.",
    "..............KVNUUUUUUUNNNNNNVVK",
    "..............KVVNUUUUUUUNNNTTTVK",
    "...............KVNUUUUUUTTTIIITVK",
    "...............KVVNUUTTIIIIIIITVK",
    "...............KVVNUUTTIIIIIIITVK",
    "................KVVNUTTTIIIIIITVK",
    "................KVVNUUTTIIIIIITK.",
    "................KVVNNUTTIIIIIIVK.",
    "................KVVNNNTOOOOOOOVK.",
    "................KVVNNNTTTIIIITVK.",
    ".................KVNNNUTTIIIITVK.",
    ".................KVVNUUTTIIIITVK.",
    "...........KKKKKKKVVUUUTIIIIITK..",
    ".........KKVVVVVVVVVUUTOOOIITVK..",
    "......KKKVVVNNNNNNNNUTTIIIOOOK...",
    "....KKVVNUUUUUUUUUUUUTTIIIITVK...",
    "...KVVNULLLLLLLLUUUUTTIIIIIVK....",
    "..KVVNULLLLLLLLUUUUTOOIIIITVK....",
    "..KNULLLLLLLLLUUUUTIIIOOOTVK.....",
    ".KNULLLLLLLUUUUUTTIIIIITTVK......",
    "KVNUUUUUUUUUUUUTTIIIITTVKK.......",
    "KVVUUUUUUUUUUUTTTTTTTVVK.........",
    ".KVUUUNNNNNNNVVVVVVVVKK..........",
    ".KVNNNNVVVVVVVVKKKKKK............",
    ".KVVNNVVVVKKKKK..................",
    "..KVNVVVVVK......................",
    "..KVVVVVVK.......................",
    "...KKVVVVK.......................",
    ".....KKVVK.......................",
    ".......KK........................"
  ] };

  const face = { x: 12, y: -2, rows: [
    ".............KKKKKKKK..................",
    "........KKKKKKKKKKKKKKKK...............",
    ".......KKKKKKKVVVVVVKKKKKKK............",
    ".....KKKKVVVVVVVNNNNNNVKKKKKK..........",
    "....KKKKVVNNNULLLLLUUUUNVVKKKKK........",
    "...KKKVVNNNULLYYYYLLLLLLUNVVKKKK.......",
    "..KKKVNNNUYYYYYYYYLLLLLLLLUNVVKKKK.....",
    "..KKVNNULLYYYYYLLLLLLLLLLLLLUVVKKKK....",
    ".KKKVNUULLLLLLLLLLLLLUUUULLLLUVVVKKK...",
    ".KKVNNULLLLUUULLKKKKKUUUUUUUUUUNVVKKK..",
    ".KKVNUULLLUUUUUKKKKWWKUUUUUUUUUUNVVKK..",
    "KKKVNULLUUUUUUUKKKKWWKUUUUUUUUUUUNVKKK.",
    "KKVNUULUUUUUUUUKKKKKKKUUUUUUUUUUUUNVKK.",
    "KKVNUUUUUUUUUUUKKKKKKKUUUUUUUUVVUUUVKKK",
    "KKVVNUUUUUUUUUUKKKKKKKUUUUUUUUVVUUUVVKK",
    "KKVVNNUUUUUUUUUKKKKKKKUUUUUUUUUUUUUNVKK",
    "KKKVVNUUUUpppUUKHHHHHKUUUUUUUUUUUUUNVKK",
    ".KKVVVNUpppppppUKKKKKUUUUUUUUUUUUUVVVKK",
    ".KKVVVVNUUpppIUUUUUUUUVVVUUUUUVVVVIIKKK",
    ".KKKVVVNNNUUUIIIIIUUUUUUUVVVVVIIIIIVKK.",
    "..KKKVVVNNNNNUIIFFFFIIIIIIIIFFFFFIIVKK.",
    "...KKKKVVVNNNNNIIFFFFFFFFFFFFFFFIIVKKK.",
    "....KKKKKVVVNNNNNIIFFFFFFFFFFFIINVKKK..",
    "......KKKKKVVVVNNNIIIIIIIIIIIINNKKKK...",
    "........KKKKKVVVVVVVVVVVVVVVVVVKKKK....",
    "..........KKKKKKKKKKKKKKKKKKKKKKK......",
    "............KKKKKKKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const sway = Math.round(1.5 * Math.sin(t * Math.PI / 24));
    const taste = pulse(t, 6, 10, 12, 16) + pulse(t, 15, 18, 20, 24);
    paint(coils);
    bend(neck, (j,y) => sway * Math.max(0, 35 - y) / 20);
    paint(face, sway);
    if (taste > 0) {
      const x = 46 + sway + Math.round(6 * taste);
      stroke(46 + sway, 17, x, 18, 2, "M");
      stroke(46 + sway, 17, x, 18, 1, "R");
      if (taste > .55) {
        stroke(x, 18, x + 3, 16, 1, "E");
        stroke(x, 18, x + 3, 20, 1, "E");
      }
    }
    return canvas;
  };
})();
return snake_16bit;
},
function(){
const tortoise_16bit = (() => {
  // リクガメ　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", j: "#482333",
    H: "#713722", J: "#9c5225", O: "#c77431", T: "#eca54d",
    I: "#ffdb87", V: "#54251e", N: "#8c4a22", U: "#be722c"
  };

  const feet = { x: -4, y: 24, rows: [
    "...........................................KKKK...",
    "....KKKKKK................................KKKKKK..",
    "..KKKKKKKKKKK........KKK.................KKKNNKKK.",
    ".KKKKTTJJKKKKKKKK...KKKKK....KKKKKKKKKKKKKKNUNNKKK",
    "KKKTTTTTTTJJKKKKKKKKKKNKKK..KKKKKKKKKKKKKKVUUUNVKK",
    "KKTTTTTTTTTTTJJJKKKKKNNNKKK.KKJJJJJJJJJJKKVUUUNVKK",
    "KKKTTTTTTTTTTTTTTJJKVUUNVKK.KKJJJJJTTTTJKKVUUUNVKK",
    ".KKKTTTTTTTTTTTTTTTJJUUNVKK.KKJTTTTTTTTJKKVUUUNVKK",
    "..KKKKTTTTTTTTTTTTTJVUUNVKK.KKJTTTTTTTJJKKVUUUNVKK",
    "...KKKKTTTTTTTTTTTJJVUUNVKK.KKJTTTOOOTJJKKVUUUNVKK",
    ".....KKJTTTTTTOTTTJKVUUNVKKKKKJTTTOOOTJKKKVUUUNVKK",
    ".....KKJTTTTTOOOTJJKVUUNVKKKKJTTTTTTTTJKKKVUUUNVKK",
    ".....KKJTTTTTTOTTJKKVUUNVKKKKJTOOOTTTJJKKKVUUUNVKK",
    ".....KKJTTOTTTTTJJKKVUUNVKKKKJTOOOTTTJJKKKVUUUNVKK",
    ".....KKJTOOOTTTTJKKKVUUNVKKKKJTOOOTTTTJKKKVUUUNVKK",
    ".....KKJTTOTTTTJJKKKHHHHHHKKKJJTTTTTTTTJKKHHHHHHKK",
    ".....KKJTTTITTTIKKKKHHHHHHKKKKJTTITTTITJJJHHHHHHKK",
    ".....KKJJTTIITIIIKKKHHHHHHKKKKJJTIITTIITJJJHHHHHKK",
    ".....KKKJTIIITIIIJKKKKKKKKKKKKKJIIIIIIIITJJKKKKKKK",
    "......KKJJIIIIIIIIJKKKKKKKK..KKJIIIIIIIIIJKKKKKKK.",
    "......KKKKKKKKKKKKKKK........KKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKK..........KKKKKKKKKKKKK......."
  ] };

  const face = { x: 23, y: 12, rows: [
    ".................KKKKKKKK........",
    "...............KKJJJJJJJJK.......",
    ".............KKJJOTTTOOOOJKK.....",
    "............KJJOOTTIITTTTOJJK....",
    "...........KJOOTTTIIITTTTTOJJK...",
    "...........KJOTTIIIITTTTTTTOJJK..",
    "..........KJOTTIIIITTTTTTTTTOJK..",
    "..........KJOTTIITTTTTTTTTTTTOJK.",
    ".........KJOTTTTTTTTTTTTTTTTHTJK.",
    ".........KJOTTTTTTTTTTTTTTTTHTJJK",
    "........KJOTTTTTTTTTTTTTTTTTTTOJK",
    "....KKKKJJTTTTTTTTTTTTTTTTTTTTOJK",
    ".KKKJJJJOTTTTIIPPPTTTTTTTTTTTHHJK",
    "KJJJJJOOOTTTTIPPPPPTHHTTIIHHHIOK.",
    ".KJJOOOOTTTTIIIPPPIIIIHHHHIIITJK.",
    ".KJOOOOTTTTTIIIIIIIIIIIIIIIIIOJK.",
    "..KJOOTTTTTTIIIIIIIIIIIIIIIIOJK..",
    "...KJOOTTTTTIIIIIIIIIIIIIIIOJK...",
    "....KJOOTTTIIIIIIIIIIIIIIOJKK....",
    "....KJOOTTTIIIIIIIIIIOJJJJK......",
    ".....KJOOTTOOOOOOOOJJJJKKK.......",
    "......KJOOOOOOOKKKKKKKK..........",
    "......KJJOOKKKK..................",
    ".......KJKK......................",
    "........K........................"
  ] };

  const eye = { x: 42, y: 17, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KKKKK",
    "KHHHK",
    ".KKK."
  ] };

  const blink = { x: 42, y: 21, rows: [
    "KKKKK",
    "KKKKK"
  ] };

  const shell = { x: -2, y: 0, rows: [
    "..................KKKKKK.....................",
    "..............KKKKKKKKKKKKKK.................",
    "............KKKKKKKjjjjKKKKKKKK..............",
    "...........KKKKjjjjjjHHHjjjKKKKK.............",
    "..........KKKjjjjHHHHOOOJHjjjjKKK............",
    ".........KKKjjHHJOOOIIIOOOJHHjjKKK...........",
    "........KKKjjHHHOOIIIIIOOOHHJHHjKKK..........",
    ".......KKKjHJOHHIIIIIOOOOOHHOOJHjKKK.........",
    "......KKKjJJOOHHIIIOOOOOOOHHHOOJHjKKK........",
    ".....KKKjJOOOHHHOOOOOOOOOOOHHOOOJjjKKK.......",
    ".....KKjJOOOOHHOOOOOOOOOOOOHHOOOOHjjKK.......",
    "....KKKjOOOOOHHOOOOOOOOOOOHHHHHOOOHjKKK......",
    "....KKjJOOOOHHHOHHOOOOOOHHHJTJJHHOOHjKK......",
    "...KKKjOOOOHOOTOOOHHHOOHHJTTTTTJJHHHjKKK.....",
    "...KKHHOOHHOOTTTTOOOHHHHJTTTTTTTTJHJHjKK.....",
    "..KKKHHHHOOTTTTTTTTOOOHHJTTTTTTJJJHHHjKK.....",
    "..KKjJHHHOTTTTTTTTTTOOHHHTTTTJJJJJJHJjKKK....",
    ".KKKjOOHHHTTTTTTTOOOOOHHHJTTJJJJJJJHHHjKK....",
    ".KKjjOOHHHTTTTOOOOOOOOOHHJTJJJJJJJJJHHjKK....",
    ".KKjJJJJHOTTTTOOOOOOOOOHHJTJJJJJJJJJHHjKK....",
    ".KKjJJJJHOTTTOOOOOOOOOOHHHJJJJJJJJJJJHjKK....",
    ".KKjJJJJHOOTTOOOOOOOOOOHHHJJJJJJJJJJJHjKKK...",
    ".KKjJJJJHHOTOOOOOOOOOOHHJHHJJJJJJJJJHJHjKK...",
    "KKKjJJJJJHOOOOOOOOOOOHHJJJJHHJJJJJJHJJHjKK...",
    "KKjjJJJJJHOOOOOOOOOHHHJJJJJJHHHJJHHJJJHjKK...",
    "KKjJJJJJJHHHHHOOOOHHHJJJJJJJJJHHHHJJJHHjKK...",
    "KKjJJJJJJJJJHHHHHHHHJJJJJJJJJJJJHHHHTTTHKKK..",
    "KKTTTTJJJJJJJJJJHHHJJJJJJJJJJJHTTTTJTTTTHKKK.",
    "KKjTTTTTTTTTJJJJJHHJJJTTTJTTTTTTTTTJTTTTHjKK.",
    "KKjTTTTIIIIJIITTTTTTTTTTTJTTTTTTTTTTJTTTTHKKK",
    "KKKjTTTTTTTJTTIIIIIIIITTTJTTTTTTTTTTJTTHjjjKK",
    ".KKjHHHTTTTJTTTTTTTTTTTTTJTTTTTTTTTHHHHjjjKKK",
    ".KKjjjHHHHHJTTTTTTTTTTTTTJTTTTTHHHHHHjjjjKKK.",
    ".KKKKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjKKK..",
    "..KKKKKKjjjjjHHHHHHHHHHHHHHHHHHjjjjjjjjKKK...",
    "....KKKKKKKKKjjjjHHHHHHjjjjjjjjjjjjKKKKKK....",
    ".......KKKKKKKKKKKKKKjjjjjjjKKKKKKKKKKKK.....",
    "............KKKKKKKKKKKKKKKKKKKKKKKK.........",
    "....................KKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const t = frame % 68;
    const peek = pulse(t, 6, 23, 41, 60);
    const x = Math.round(3 * peek) - 1;
    const y = Math.round(-2 * peek);
    paint(feet);
    paint(face, x, y);
    paint(t >= 32 && t <= 34 ? blink : eye, x, y);
    paint(shell);
    return canvas;
  };
})();
return tortoise_16bit;
},
function(){
const mole_16bit = (() => {
  // モグラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#2e1d29", B: "#49313b", A: "#ae8073",
    W: "#fffefd", M: "#7e1933", P: "#ff8980", H: "#733828",
    I: "#ffdf9e", F: "#fff2ce", r: "#ce6868", p: "#ef998e",
    u: "#ffcedc", s: "#f7baa0", t: "#ffdab3", k: "#624448",
    y: "#865b51", w: "#dec0a1"
  };

  const mole = { x: -4, y: -2, rows: [
    ".....................................KKKKK.................",
    ".................................KKKKKKKKKKK...............",
    "..............................KKKKKKKKDDDKKKKK.............",
    ".............................KKKKKDBBBBDDDDKKKKK...........",
    "............................KKKDDBBkkkyykkkkDKKKK..........",
    "..........................KKKKDDBkkkAAAyyyykkDDKKK.........",
    ".........................KKKKDBBkkAAAAAyyykkkkBDKK.........",
    "....................KKKKKKKDBBBkAAAAAyyyykkkkkkBKKK........",
    "................KKKKKKKKKKDBBkkyAAAyyyykkkkkkkkkBKKK.......",
    "..............KKKKKKKkkkkDBBkkyyyyyykkkkkkkkkkkkkDKK.......",
    "............KKKKKkyyyyyyyDBkkkyyykkkkkkkkkkkkkkkkBKKK......",
    "...........KKKKkyyAAAyyyDBBkkyyykkkkkkkkkkkkkkkkkkDKK......",
    ".........KKKKByAAAAAAyyyDBkkyyyykkkkkkkkkkkkkkkkkkDKKK.....",
    "........KKKKyAAAAAAyyyyDBBkyyyykkkkkkkkkkkkkkkkkkkBDKK.....",
    ".......KKKDyyAAAyyyyyyyDBkkkyykkkkkkkkkkKKKkkkkkkkkDKK.....",
    ".......KKDyyyyyyyyyykkDBBkkkykkkkkkkkkkKKWWKkkkkkkkDKKK....",
    "......KKKByyyyykkkkkkkDBkkkkkkkkkkkkkkkKKWWKkkkkkkkDDKK....",
    ".....KKKDyyyyyykkkkkkDBBBkkkkkkkkkkkkkkKKKKKkkkkkkkBDKKKK..",
    ".KKKKKKDByyyyykkkkkkkDDBBBkkkkkkkkkkkkkKHHHKkwwwwkkkDDKKKK.",
    "KKKKKKKDyyyyykkkkkkkkkDBBBBkkkkkkkkkkkkkKKKkwwwwwwwwwDDDKKK",
    "KKDDKKKBkkkkkkkkkkkkkkDDBBBBkkkkkkkPPPkkkkwwwwwwwwwwwwDDDKK",
    "KKKDDDDBkkkkkkkkkkkkkkkDBBBBBkkkkPPPPPPPkwwwwwwwwFFwwwwDDKK",
    ".KKDDDDBkkkkkkkkkkkkkkkDDBBBBkkkkkkPPPkkwwwwwwwFFFFFwwwBKKK",
    ".KKKDDDBBkkkkkkkkkkkkkkkDBBBBBkkkkkkkkwwwwwwwFFFFFFFFwwwKK.",
    "..KKDDDBBBkkkkkkkkkkkkkkDDBBBBBkkkkkkwwwwwwFFFFFFFFFFFwDKK.",
    "..KKKDDDBBBkkkkkkkkkkkkkkDBBBBBBkkkkwwwwwwwFFHHFFFHHFwDKKK.",
    "...KKKKDBBBBBkkkkkkkkkkkkkDBBBBBBkkkkwwwwwFFFFFHHHFwwDDKK..",
    "....KKKDBBBBBBBkkkkkkkkkkkkDDBBBBBBBkwwwwwFFFFFFFwwBDDKKK..",
    ".....KKDBBBBBBBBBkkkkkkkkkkkkDDBBBBBBBwwwwwwwwwwwwBDKKKK...",
    ".....KKKBBBBBBBBBBBBBkkkkkkkkkDDDBBBBBwwwwwwwwwBBDDKKKK....",
    "......KKBDBBBBBBBBBBBBBBBBBkkkkkDDDBBBBwwwBBBBBDDKKKK......",
    "......KKKBDBBBBBBBBBBBBBBBBBBBkkkkDDDDDDDDDDDDsHHKKK.......",
    ".......KKBDDDBBBBBBBBBBBBBBBBBBkBBBBDDDDDsssssssHHKK.......",
    ".......KKBBDDDDDDDDDBBBBBBBBBBBBBBDDDKKKHssssssssHKKK......",
    ".......KKBBDDDDDDDDDDDDDDDDDBBBBDDDDKKKKHsssssssssHKKK.....",
    ".......KKKKBDDDDDDDDDDDDDDDDDBBBBDKKKKKKKHsssssFFFHHKKK....",
    "........KKKKHtDDDDDDDDDDDDDDDBBBBKKKK..KKHsssssFFFFFFKK....",
    "..........KKKHHHDDDDDDDDDDDDDDBBBBKK...KKHHHHFFssFFFFKK....",
    "...........KKKHHFFDDDDDDDDDDDDKKKKKK...KKKKHHFFFFHHHHKK....",
    "............KKKKFFFHFFFKKKKKKKKKKKK.....KKKKKHFFFFFHHKK....",
    ".............KKKKFFKKFFKKKKKKKK...........KKKKKKFFFKKKK....",
    "...............KKFFKKFFKK...................KKKKKKKKKK.....",
    "...............KKKKKKKKKK......................KKKKK.......",
    "................KKKKKKKK..................................."
  ] };

  const nose = { x: 42, y: 15, rows: [
    "......KKKKKK...",
    "...KKKMMMrprK..",
    ".KKMMppprWWprK.",
    "KMppppprppppprK",
    "KMMpppprrppprrK",
    ".KMMppprrrprrrK",
    ".KMMMMpprrrrrK.",
    "..KKKKMMMrrrK..",
    "......KKKKKK..."
  ] };

  const paw = { x: 12, y: 17, rows: [
    ".......KKKKKK...............",
    ".....KKkkkkkBKKK............",
    "...KKkkkkkkkkkBBK...........",
    "..KkkkkkkkkkkkkkBK..........",
    "..KkkkkkkkkkkkkkBBK.........",
    ".KkkkkkkkkkkkkkkkBDK........",
    ".KkkkkkkkkkkkkkkkBBK........",
    ".KkkkkkkkkkrrrrrkBBK........",
    "KDkkkkkkrppppppprrrDK.......",
    "KDkkkkkpsssssssppprrK.......",
    "KDBkkkpsssssssssppprrK......",
    ".KDkkppssssssssspppprrK.....",
    ".KDBBppsssssssuuuppprrK.....",
    ".KDDHpppsssuuuuuuppprrHK....",
    "..KDHppppppuuuuppppprFFK....",
    "...KHppppssspppppppFFFFFK...",
    "....KHpssssspppppFFHFFFFFK..",
    "....KHHsssFFIHFFFFFFHFFFFK..",
    ".....KHHrIFFFIHFFFFFHFFFFFK.",
    "......KHHIIFFIHFFFFFFHFFFFFK",
    ".......KHHIFFFIHFFFFFHKKKKK.",
    "........KKIIFFIHFFFFFFK.....",
    "..........KKKIIIKKKFFFK.....",
    ".............KKK...KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 19, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const push = pulse(t, 14, 20, 21, 27) + pulse(t, 25, 30, 31, 36);
    const sniff = Math.sin(t * Math.PI / 4);
    paint(mole);
    paint(nose, Math.round(.68 * sniff), Math.round(sniff));
    tilt(paw, 19, 26, -.21 * push, Math.round(2 * push));
    return canvas;
  };
})();
return mole_16bit;
},
function(){
const tanuki_16bit = (() => {
  // タヌキ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#37232a", B: "#694039", S: "#8893b6",
    W: "#fffefd", P: "#ff8980", H: "#69402e", J: "#975930",
    O: "#bd7943", T: "#eda75c", I: "#ffdf9e", F: "#fff2ce",
    k: "#995750"
  };

  const tail = { x: -8, y: 2, rows: [
    "......KKKK..................",
    ".....KKKKKKKK...............",
    "...KKKKDDKKKKKK.............",
    "..KKKKDDBBDDKKKK............",
    ".KKKDDDBBBBBDDKKK...........",
    ".KKDDBBSBBBBBBDKKK..........",
    ".KKDBBBSBBBBBHBDKKK.........",
    ".KKDBBSBBBBHHHJBDKK.........",
    "KKKDBBSBBBHHHHOOBKKK........",
    "KKDBBSBBBBHHHJOOODKKK.......",
    "KKDBBBBBBBHHHJJOOODKKKK.....",
    "KKDBBBBBBHHHHJJJOOHDKKKKK...",
    "KKDDBBBBBHHHJJJJOOOHDDKKKKK.",
    "KKKDBBBBBHHHJJJJJOOOJJJDKKKK",
    ".KKDDBBBBHHJJJJJJJOOJJHHDDKK",
    ".KKKDBBBBBHJJJJJJJJJJJHHHDKK",
    "..KKDDBBBBHHJJJJJJJJJHHHDDKK",
    "..KKKDDBBBBHHHJJJJJJHHHDDKKK",
    "...KKDDDBBBHHHHHJJJJHHBDDKK.",
    "...KKKDDDBBBHHHHHHJHHBBDDKK.",
    "....KKKDDDDBBBHHHHHHBBBDDKK.",
    ".....KKKKDDDBBBHHHHBBBDDDKK.",
    "......KKKKKDDDDBBHBBBBDDKKK.",
    "........KKKKKDDDDDDBBBDDKK..",
    "..........KKKKKKKKDDDDDDKK..",
    "............KKKKKKKKKKKKKK..",
    ".................KKKKKKKK..."
  ] };

  const body = { x: 1, y: 9, rows: [
    "................KKKKKKKKK.....................",
    "............KKKKKKKKKKKKKKKKK.................",
    "..........KKKKKKKJJJJJJJKKKKKKK...............",
    "........KKKKKJJJJJJJJJJJJJJJKKKKK.............",
    "......KKKKKJJJJJOOOOOJJJJJJJJJKKKKK...........",
    ".....KKKKJJJJJOTTOOOOOOOOOOJJJJJKKKKK.........",
    "....KKKJJJJJOTTTTOOOOOOOOOOJJJJJJJKKKK........",
    "...KKKJJJJOTTTTTOOOOOOOOOOJJJJJJJJJHKKK.......",
    "...KKJJJOTTTTTOOOOOOOOOOOOJJJJJJJJJJHKKK......",
    "..KKKJJOOTTTOOOOOOOOOOOOOOJJJJJJJJJJHHKKK.....",
    "..KKJJJOOOOOOOOOOOOOOOOOOJJJJJJJJJJJJHHKK.....",
    ".KKKJJOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJJHHKKK....",
    ".KKJJOOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJJHHKK....",
    "KKKJJOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJJJHHKKK...",
    "KKHJOOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJJJHHHKK...",
    "KKHJJOOOJJOOOJJJJJJJJJJJJJJJJJJJJJJJJJHHHKK...",
    "KKHJJJHJJJJJHHJJJJJJJJJJJJJJJJJJJJJJJJHHHKK...",
    "KKHHHJJJJJJJJJHHJJJJIIIIJJJJJJJJJJJJJHHHHKK...",
    "KKHHJJJJJJJJJJHHJJJJIIIIIIIIIIJJJJJJJHHHHKK...",
    "KKKHJJJJJJJJJJHJJJJJJIIIIIIIIIIIIIJJHHHHDKK...",
    ".KKHJJJJJJJJJHHJJJJJJIIIIIIIIIIIIIJJHHHHDKK...",
    ".KKHHJJJJJJJJHHJJJJJJJIIIIIIIIIIIIIHHHHDDKK...",
    ".KKKHJJJJJJJJHHBBBJJJJIIIIIIIIIIIIIHHHHDDKK...",
    "..KKHJJJJJJJJHBBBBBBBBBIIIIIIIIIIIIBHHDDDKK...",
    "..KKHJJJJJJJHHBBBBBBBBBIIIIIIIIIIIIIBDDDDKK...",
    "..KKHJJJJJJJHHBBBBBBBBBDIIIIIIIIIIIIDDDDKKK...",
    "..KKDDJJJJJHHHBBBBBBBBBBIIIIIIIIIIIDDDDDKK....",
    "..KKDDDDDJHHKKKBBBBBBBBBDIIIIIIIIIBDDDDDKK....",
    "..KKDDDDDDDHKKKBBBBBBBBBDIIIBIIIIBDDDDDDKK....",
    "..KKDDDDDDDHKKKBBBBBBBBBDDIBBIIKKKDDDDDDKKK...",
    "..KKDDDDDDDHKKKDDDDDKKKKDDBBBDIKKKDDDDDDKKKKK.",
    "..KKDDBBBBBDKKKDBBBBDDKKDDBBBDDKKKKDBBBBDDKKKK",
    "..KKDDBBBBBDKK.DBBBBDDD.DDBBDDDKKK.DBBBBDDDDKK",
    "..KKDDBBBBBDKK.DBBBBDDD.DDBHHHHKKK.DBBBBDDDDKK",
    "..KKDDBBBBBDDD.DDDDDDDD.KDDHHHHDDD.DDDDDDDDDKK",
    "..KKDDDDDHHHHD.DDDDDDDD.KDDDDDDDDD.DDDDDDDDDKK",
    "..KKDDDDDDDDDD.KKKKKKKK.KDDDDDDDDD.KKKKKKKKKKK",
    "..KKDDDDDDDDDD.KKKKKKKK.KDDDDDDDDD.KKKKKKKKKK.",
    "..KKKKKKKKKKKKKKK.......KKKKKKKKKKKK..........",
    "...KKKKKKKKKKKKK........KKKKKKKKKKK..........."
  ] };

  const farEar = { x: 37, y: -1, rows: [
    "......KKK......",
    "....KKBBBKK....",
    "...KHHHHHBBK...",
    "..KHHHkkkHBBK..",
    ".KHHHkkkkkHBBK.",
    ".KHHHkkkkkHBBK.",
    "KHHHkkkkkkkHBK.",
    "KHHHkkkkkkkHBDK",
    "KHHHkkkkkkkHBDK",
    "KDHHHkkkkkHBBDK",
    ".KHHHkkkkkHBBK.",
    ".KDHHHkkkHBBDK.",
    ".KDDHHHHHBBDDK.",
    "..KDDDBBBDDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
  ] };

  const head = { x: 11, y: 3, rows: [
    "..................KKKKKKK...................",
    ".............KKKKKKKKKKKKKKKK...............",
    "..........KKKKKKKKKHHHHHKKKKKKKK............",
    ".........KKKKKHHHHHHJJOOOHHHKKKKK...........",
    "........KKKHHHHHJJOOTTTOOOOJHHHKKK..........",
    ".......KKKHHHJJOOTTTTTTOOOOOOJJHKKK.........",
    "......KKKHHJJJOTTTTTTOOOOOOOOOOJHKKK........",
    ".....KKKHHJJJOOTTTOOOOOOOOOOOOOOJHKKK.......",
    "....KKKHJJJOOOOOOOOOOOOOOOOOOOOOOJHKKK......",
    "....KKHJJJOOOOOOOOOOOOOOOOOOOOOOOOJHKKK.....",
    "....KKHJJOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK.....",
    "...KKKJJOOOODDDDDBBBDOOOOOOJIOOODDDJHKKK....",
    "...KKHJJJJDDDDBBBBBBBBBOOJIIIIDDDDDDDDKK....",
    "...KKHJJDDDDDBBBBBKKKBBBJIIIIDDDKKDDDDKK....",
    "...KKHDDDDDDDBBBBKKWWKBBDDIDDDDKWWKDDDKKK...",
    "..KKKJJDDDDDBBBBBKKWWKBBBDDDDDDKWWKDDDHKK...",
    "..KKHJJIDDDDBBBBBKKKKKBBBDDDDDDKKKKDDDDKKK..",
    ".KKKHIIIIDDDBBBBBKKKKKBBBDDDDDBBBBBDDDDHKKK.",
    "KKKKHIIFFFDDDBBBBKHHHKBBDDDFFBBBBBBBDDDIHKK.",
    "KKHHHIIIFFFDDBBBBBKKKBBBDDFFKBBBBBBBKDDIHKKK",
    "KKKHIIIIIFFFDPPPBBBBBBBDDFFFKBBBBBBBKFIIHHKK",
    ".KKHIIIIIIFFPPPPPBBBDDDFFFFFKKBBBBBKKFFFHKKK",
    ".KKKIIIIIIIFFPPPDDDDDDFFFFFFFKKKKKKKFFFHHKK.",
    "..KKHHIIIIIIFFFFFFDDDFFFFFHHFFFHHKFFFFFHKKK.",
    "..KKKHHHIIIIIFFFFFFFFFFFFFFFHHHFFFFFFFHKKK..",
    "...KKKKHHHIIIIIFFFFFFFFFFFFFFFFFFFFFFHKKK...",
    "....KKKKKHHHIIIIIIIFFFFFFFFFFFFFFFFHKKKK....",
    "......KKKKKKKHHHIIIIIIIIIIIIFFFHHHKKKKK.....",
    "........KKKKKKKKKHHHHHIIIIIHHHHHKKKKK.......",
    "............KKKKKKKKKKHHHHHHKKKKKKK.........",
    "................KKKKKKKKKKKKKKKKK...........",
    ".....................KKKKKKKK..............."
  ] };

  const ear = { x: 11, y: -1, rows: [
    "......KKKKKK.......",
    "....KKJJJJJHKK.....",
    "...KJJOOOJJJJHK....",
    "..KJOOOOTTOJJJHK...",
    ".KJJOOTTTTDJJJJHK..",
    ".KJOOTTTTDDDDJJHHK.",
    ".KJJOTTDkkkDDDJHHK.",
    "KJJJODDkkkkkDDJJHK.",
    "KDJJDDkkkkkkkDDHHDK",
    "KDJJDDkkkkkkkDDHHDK",
    "KDJJDDkkkkkkkDDHHDK",
    ".KHJJDDkkkkkDDHHHK.",
    ".KDHJDDDkkkDDDHHDK.",
    ".KDDHHDDDDDDDHHDDK.",
    "..KDDHHH...........",
    "...KDDDH...........",
    "....KDDD...........",
    ".....KKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const wave = Math.sin(t * Math.PI / 30);
    const flick = pulse(t, 5, 9, 10, 16) + .7 * pulse(t, 36, 39, 40, 45);
    tilt(tail, 14, 21, .135 * wave, 2, 1);
    paint(body);
    paint(farEar, Math.round(flick), Math.round(flick));
    paint(head);
    tilt(ear, 23, 12, -.29 * flick);
    return canvas;
  };
})();
return tanuki_16bit;
},
function(){
const duck_16bit = (() => {
  // アヒル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#726485", S: "#9289a0", A: "#bdbbd0",
    C: "#e1e6f2", W: "#fffefd", M: "#7e1933", H: "#733828",
    J: "#aa5128", O: "#f27d21", G: "#ffbe2f", p: "#ff90b5"
  };

  const feet = { x: 6, y: 29, rows: [
    ".....................KKKKKKKK..........",
    ".....KKKKKKKK.......KKKKKKKKKK.........",
    "....KKKKKKKKKK......KKJJJJJJKK.........",
    "....KKJJJJJJKK......KKJJJJJJKK.........",
    "....KKJOOJJJKK......KKJOOOOJKK.........",
    "....KKJOOOOOKK......KKJOOOOJKK.........",
    "....KKJOOOOOKKK.....KKKOOOOJKK.........",
    "....KKJOOOOOJKK......KKOOOOJKK.........",
    "....KKJOOOOOJKK......KKJOOOJKK.........",
    "....KKJOOOOOJKK......KKJOOOJKK.........",
    "....KKJOOOOOJKKK...KKKKJOOOJKKKKKK.....",
    "..KKKKJOOOOOJKKKKKKKKKJJOOOJJKKKKKKK...",
    ".KKKKJOOOOOOJJJKKKKKJJJGGGGGGJJJJKKKK..",
    "KKKJOOOOOOGGGGGJJKKJJJOGGGGGGOOJJJJKKK.",
    "KKJOOOGGGGGGGGGOJJK.JOOOOOOOOOOOOJJJKK.",
    "KKKJOOGGGGGOOOOOOJK.OOOOOOOJJJJJJJJJKKK",
    ".KKJJOOOOOOJJJJJJJK.JJJJJJJJJJJJJJJJJKK",
    ".KKKJJJJJJJJJJJJJJK.KKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKK...................."
  ] };

  const body = { x: -2, y: 13, rows: [
    ".KKK.........................................",
    "KKKKKK.................KKKKKKKKK.............",
    "KKBKKKKK...........KKKKKKKKKKKKKKKKKKK.......",
    "KKBBBKKKKK......KKKKKKKKBBBBBBBKKKKKKKK......",
    "KKBAABBKKKKKKKKKKKKKBBBBBAWWWWWWWBBBBKKK.....",
    "KKBAAAABBKKKKKKKKBBBWWWWWWWWWWWWWWWWWWKKK....",
    "KKKAAAAAABBKKBBBBWWWWWWWWWWWWWWWWWWWWWAKKK...",
    ".KKBCCCCAAABBBCWWWWWWWCWWWWWWWWWWWWWWWWBKK...",
    ".KKBCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWAKKK..",
    ".KKBCCWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKKK.",
    ".KKBACCWWWWWWWWWWWWWWWWWWWWWSSWWWWWWWWWWABKKK",
    ".KKBACCCCWWWWWWWWWWWWWWWWWWWSSWWWWWWWWWWCABKK",
    ".KKBBCCCCCCWWWWWWWWWWWWWWWWWWSWWWWWWWWWWWABKK",
    ".KKKBCCSSCCCCWWWWWWWWWWWWWWWWSWWWWWWWWWWWABKK",
    "..KKBACCSSSCCCCWWWWWWWWWWWWWWSWWWWWWWWWWWABKK",
    "..KKBACCCCSSCCWWWWWWWWWWWWWWCSWWWWWWWWWWCABKK",
    "..KKBACCCCCCSSCWWWWWWWWWWWWWCSWWWWWWWWWWABBKK",
    "..KKKBACCCCCCWSSCWWWWWWWWWWCSSWWWWWWWWWCABBKK",
    "...KKBAACCCCSSCCCCAAAAAAWWCSSWWWWWWWWWWCABBKK",
    "...KKKAACCSSCCCCCCCCCCCCCCSSWWWWWWWWWWCCABBKK",
    "....KKBAACCCSSCCCCCCCCCCCSSWWWWWWWWWWWCAABKKK",
    "....KKKBAACCCCSSCCCCCCCCSSWWWWWWWWWWCAAABKKK.",
    ".....KKBBAAACCCCSSSSSSSSSWWWWWWWCCCCAAABBKK..",
    ".....KKKBBBAAAACCCCCCCCCCCCCCCCCCCCAAABBKKK..",
    "......KKKKBBAAAAACCCCCCCCCCCCCCCCAAABBBKKK...",
    ".......KKKKKBAAAAAAACCCCCCCAAAAAAAABBBKKK....",
    ".........KKKKKBBBAAAAAAAAAAAAAAAABBBKKKK.....",
    "...........KKKKKKKBBBBBBAAAAABBBBBKKKKK......",
    ".............KKKKKKKKKKKKKBBBBBBKKKKK........",
    ".................KKKKKKKKKKKKKKKKKK..........",
    ".........................KKKKKKKK............"
  ] };

  const head = { x: 17, y: -2, rows: [
    ".............KKKKKKK...........",
    "..........KKKKKKKKKKKKK........",
    "........KKKKKKWWWWWKKKKKK......",
    ".......KKKKWWWWWWWWWWWKKKK.....",
    ".....KKKKCWWWWWWWWWWWWWCKKK....",
    "....KKKKWWWWWWWWWWWWWWWWWKKK...",
    "...KKKBWWWWWWWWWWWWWWWWWWWKKK..",
    "...KKBCWWWWWWWWWWWWWWWWWWWCKK..",
    "..KKKBWWWWWWWWWWWWWWWWWWWWWKKK.",
    "..KKBCWWWWWWWWWWWWWWWWWWWWWCKK.",
    "..KKBWWWWWWWWWWWKKKKWWWWWWWWKKK",
    ".KKKCWWWWWWWWWWKKKWWKWWWWWWWCKK",
    ".KKBCWWWWWWWWWWKKKWWKWWWWWWWCKK",
    ".KKBCWWWWWWWWWWKKKKKKWWWWWWWCKK",
    ".KKBCWWWWWWWWWWKKKKKKWWWWWWWCKK",
    ".KKKCCWWWWWWWWWKBBBBKWWWWWWCCKK",
    "..KKBCWWWWWWWWWWKKKKWWWWWWWCKKK",
    "..KKBCCWWWWWpppWWWWWWWWWWWCCKK.",
    "..KKKBCWWWpppppppWWWWWWWWWCBKK.",
    "..KKKBCCWWWWpppWWWWWWWWWWCCBKK.",
    ".KKKBBACCWWWWWWWWWWWWWWCCCBKKK.",
    ".KKBBAAACWWWWWWWWWWWWWWCCKKKK..",
    "KKKBAAAAWWWWWWWWWWWWWWWCKKKK...",
    "..........WWWWWWWWWWWWBKKK.....",
    ".....WWWWWWWWWWWWWWWWWBKK......",
    ".....WWWWWWWWWWWWWWWWWBKK......",
    ".....WWWWWWWWWWWWWWWWAKKK......",
    ".....WWWWWWWWWWWWWWWWBKK.......",
    ".....WWWWWWWWWWWWWWW...K.......",
    ".......WWWWWWWWWWWWW...K.......",
    ".........WWWWW.........K.......",
    ".........WWWWW................."
  ] };

  const lower = { x: 37, y: 15, rows: [
    ".KKKKKKKKKKKKKKKKK.",
    "KHHHHHHHHHHHHHHHHHK",
    ".KOOOOOOOOOOOOOOOK.",
    "..KOOOOOOOOOOOOOHK.",
    "..KHHOOOOOOOOOHHK..",
    "...KHHHHHHHHHHHK...",
    "....KKKKKKKKKKK...."
  ] };

  const upper = { x: 37, y: 10, rows: [
    ".....K..............",
    "....KHKK............",
    "..KKHHGGKKKKKKKKK...",
    ".KHHGGGHHGHHHHHHHK..",
    "KHGGGGGGGGGGGGGGGHK.",
    ".KHGGGGGGGGGGGGGOOHK",
    ".KHOOOOOOOOOOOOOOHK.",
    "..KHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const quack = pulse(t, 7, 11, 13, 19) + pulse(t, 19, 22, 23, 30);
    const x = Math.round(2 * quack);
    paint(feet);
    paint(body);
    paint(head, x, 0);
    if (quack > .22) {
      for (let j = 0; j < Math.round(4 * quack); j++) span(40 + x + j * 2, 18 + j, 13 - 2 * j, "M");
    }
    tilt(lower, 39, 17, .30 * quack, x, Math.round(quack));
    paint(upper, x);
    return canvas;
  };
})();
return duck_16bit;
},
function(){
const swan_16bit = (() => {
  // ハクチョウ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#736884", A: "#a6bed9",
    C: "#dae7f8", W: "#fffefd", H: "#733828", O: "#ed6926",
    T: "#ffab44"
  };

  const body = { x: -3, y: 26, rows: [
    ".KKKK................................................",
    "KKKKKKKK..............KKKKKKK........................",
    "KKBBKKKKKKKK...KKKKKKKKKKKKKKKKK.....................",
    "KKBBBBBKKKKKKKKKKKKKKKKBBBBBKKKKKKK..................",
    "KKKBAABBBBBKKKKKBBBBBBBBBBBAAAAKKKKKKK...............",
    ".KKBAAAAAABBBBBBBBBBBBBAAAAAAAAAABKKKKKKKK...........",
    ".KKBBAAAAAAAAABBCCCCCCCCCCCCCCAAAAAABKKKKKKKKK.......",
    ".KKBBAACCCCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWKKKKKKKK....",
    ".KKKBBACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBKKKKK...",
    "..KKBBAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBKKK..",
    "..KKKBAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABKK..",
    "...KKBBAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBKKK.",
    "...KKKBAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK.",
    "....KKBBAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABKKK",
    "....KKKBAACCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBBKK",
    ".....KKBBAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    ".....KKKBAACCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABKK",
    "......KKKBAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABKKK",
    ".......KKKBACCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCAABKK.",
    "........KKBBAACCCCCCCCCCWWWWWWWWWWWWWWWWWWWWCCAABBKK.",
    "........KKKBAAAACCCCCCCCCCCCCCCCWWWWWWWWCCCCCAABBKKK.",
    ".........KKKBAAAAACCCCCCCCCCCCCCCCCCCCCCCCCAABBKKKK..",
    "..........KKKBBAAAAACCCCCCCCCCCCCCCCCCCAAAABBBKKKK...",
    "...........KKKKBBBAAAAAAAAAAAAAAAAAAAAAAABBBKKKK.....",
    "............KKKKKBBBBBAAAAAAAAAAAAAAAAABBBKKKKK......",
    "..............KKKKKKBBBBBBBBBBBBBBBBBBKKKKKKK........",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...................KKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const neck = { x: 24, y: -2, rows: [
    "..........KKKKKKK.................",
    "......KKKKKKKKKKKKKK..............",
    ".....KKKKKKBBBBBKKKKKK............",
    "....KKKBBBBBCCCABBBKKKK...........",
    "...KKKBBAACCCWWWWCBBBKKK..........",
    "..KKKBBAWWWWWWWWWWWCBBKKK.........",
    ".KKKBACWWWWWWWWWWWWWWABKK.........",
    ".KKBAACWWWWWWWKKKWWWWDBKKK........",
    ".KKBACWWWWWWWKKWWKWDDDDBKK........",
    "KKKBAWWWWWWWWKKWWKDDDDDDKKK.......",
    "KKBACCWWWWWWWKKKKKDDDDDDHKKK......",
    "KKBAACCWWWWWWKBBBKDDDDHHOHKKK.....",
    "KKBAAACWWWWWWWKKKDDDDHOOTTHKKK....",
    "KKKBAACCWWWWWWWWWWDDDHOOTTTHKKK...",
    ".KKKBAACCCCWWWWWWCCDHOOOOTTTHKKK..",
    "..KKKBBAAAAAACCWWWAAHHOOOOTTTHKKK.",
    "...KKKBBBBBAAACCWWWBBHHHOOOTTTHKK.",
    "....KKKKKKBBBBBCCWWWBBKHHHOOTTHKKK",
    ".....KKKKKKKKKBBACCWWBBKHHHOOOHHKK",
    ".........KKKKKKBAACCWWABKHHHHKKKKK",
    ".............KKKBAACWWWABKKHHKKKKK",
    "..............KKKBACWWWWABKKKKKKKK",
    "..............KKKBACWWWWABKKKKKKK.",
    "..............KKBBACWWWWABKK......",
    ".............KKKBAACWWWCABKK......",
    ".............KKBBAACWWWCABKK......",
    "............KKKBBACWWWWCABKK......",
    "...........KKKBBACWWWWCAABKK......",
    "..........KKKBBACCWWWWAABKKK......",
    ".........KKKBBACCWWWWAABBKK.......",
    "........KKKBBAACWWWWCAABKKK.......",
    ".......KKKBBAACWWWWCAABKKK........",
    ".......KKBBAACCWWWWAABKKK.........",
    "......KKKBBACCWWWWAABBKK..........",
    "......KKBBACCWWWWCAABKKK..........",
    ".....KKKBBACCWWWWCAABKK...........",
    ".....KKBBAACCWWWWCAABKK...........",
    ".....KKBBAACCWWWWCCABKK...........",
    ".....KKBBACCWWWWWWCABKK...........",
    ".....KKK..............KK..........",
    "......KK..............KK..........",
    "......KK..............KKK.........",
    ".......K..............BKK.........",
    ".......K..............BKK.........",
    "......................KKK.........",
    "......................KK..........",
    "......................K..........."
  ] };

  const wing = { x: 0, y: 18, rows: [
    ".........K.........................",
    "........KBKK.......................",
    "........KBBBKK.....................",
    "........KBABBBKKK..................",
    "........KBAWWBBBBKKKK..............",
    "........KBAWWWWWWBBBBKKKK..........",
    "........KBBAWWWWWWWWWBBBBKK........",
    "..K......KBAWWWWWWWWWWWWWBBK.......",
    ".KBKK....KBACWWCCWWWWWWWWWBBK......",
    "..KBBKK..KBAAWWWCCCCCWWWWWWABK.....",
    "..KBABBKKKBAAWWWWCCCCCCWWWWWWAK....",
    "...KBAABBKBAACWWWWCCCCCCWWWWWWAK...",
    "...KBAAAABBBAAWWWWWWCCCCCWWWWWWBK..",
    "....KBACCAABAACWWWWWWCCCCWWWWWWABK.",
    "....KBAACCWWWACCWWWWWWWCCCWWWWWCBK.",
    ".....KBAACCWWWWWWCWWWWWWWWWWWWWWBK.",
    ".KKK.KBBACCCCWWWWWWWWWWWWWWWWWWWBK.",
    "KBBBKKKBAACCCCCWWWWWWWWWWWWWWWWWABK",
    ".KBAABBBBAACCCCCCWWWWWWWWWWWWWWCABK",
    "..KBACCAAAAACCCCCCCWWWWWWWWWWWWCABK",
    "...KBBCCCCCACCCWWWWWWWWWWWWWWWCCBBK",
    "....KBBACCCCCCCCCWWWWWWWWWWWWCCABK.",
    ".....KKBBCCCCCCCCCCWWWWWWWWCCCABBK.",
    ".......KBBACCCCCWWWWCWWWCCCCCCABK..",
    "........KBBBACCCWWWWWWWCCCCCCABK...",
    ".........KKBBBACCCCWWWWCCCCCBBBK...",
    "...........KKBBBBCCCCCCAAABBBBK....",
    ".............KKBBBBBBAAABBBKKK.....",
    "...............KKBBBBKKKKKK........",
    ".................KKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const bow = pulse(t, 9, 28, 33, 52);
    const ruffle = pulse(t, 24, 33, 36, 49);
    paint(body);
    bend(neck, (j, y) => -bow * Math.max(0, 32 - y) * .12, Math.round(bow));
    wing.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = wing.x + i;
        const lift = Math.round(Math.max(0, 27 - x) * .137 * ruffle);
        dot(x, wing.y + j - lift, row[i]);
      }
    });
    return canvas;
  };
})();
return swan_16bit;
},
function(){
const pigeon_16bit = (() => {
  // ハト　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#2b2537", B: "#484866", S: "#7882a4",
    A: "#acbad2", C: "#dae7f7", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", H: "#733828", G: "#ffbf2f", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", g: "#7241b1", i: "#cbb7ff"
  };

  const base = { x: -1, y: 27, rows: [
    "..............K.K............................",
    ".............KDKBK...........................",
    "............KDDBBK...........................",
    "..........KKDDBBBDK..........................",
    ".........KDDBBBBBBDKK........................",
    "........KDDBBBSSBBDDDKKK.....................",
    ".......KDDBBSSSSBBDDDDMMK........KKK.........",
    "......KDDBBSSSSBBBDDDDDMK.......KMMMK........",
    "....KKDDBBSSSBBBBBBDDDDDDK......KMMMK........",
    "...KDDBBSSSSBBBBBBBDDDDDDDK.....KMMMK........",
    "..KDDBBSSSSBBBBBBBBDDDDDKK......KMMMK........",
    ".KDDBSSSSBBBBBBBBDDDDDRRK.......KMRRK........",
    "KDDBSSSSBBBBBBDDDDDDKMRRK.......KMRRK........",
    "KDDDSSBBBBBDDDDDDDKKKMRRMK......KMRRK........",
    ".KDDDDBBDDDDDDDKKK..KMRRMK......KMRRK........",
    ".KDDDDDDDDDDDKK......KRRRK......KMRRK........",
    ".KDDDDDDDDDKK........KMRRK......KMRRK........",
    "..KKKKKKKKK..........KMRRK......KMRRK........",
    ".....................KMRRKKK....KMRRKKKKK....",
    "...................KKKRRRRMMKK..KMRRRRRRMKKK.",
    "..................KMRRRRRRRRMM..MRRRRRRRRRMMK",
    "..................KMMMMMMMMMMM..MMMMMMMMMMMMK",
    "...................KKKKKKKKKKK..KKKKKKKKKKKK."
  ] };

  const chest = { x: 5, y: 8, rows: [
    "........................KKKK................",
    ".......................KKKKKKK..............",
    ".....................KKKKDDKKKKK............",
    "....................KKKKDDDDDKKKKKK.........",
    "...................KKKQQQQDDBDDKKKKKKKK.....",
    "...................KKQQQQQQQQQQQQQKKKKKK....",
    "..................KKKQQQQQQQQQQQQQQQQQKK....",
    "................KKKKQQQQQQQQQQQQQQQQQQKK....",
    "............KKKKKKKQQZZZZZZZZZZZZZZQQQKKK...",
    "........KKKKKKKKKDQQZZZZZZZZZZZZZZZZQQQKK...",
    "......KKKKKKKDDDBBQQZXXXXXZZZZZZZZZZZQQKK...",
    ".....KKKKDDDBBBSSQQZZZXXXXXZZZZZZZZZZQQKKK..",
    "....KKKDDDBBBBSSSSZZZZXXXXXXXZZZZZggZZQDKK..",
    "...KKKDDDBBBBSSSSSQZZZZXXXXXXXgggggggZZQKKK.",
    "..KKKDDDBBBBSSSSSSSQZZZXXXXgggggggggggZQDKK.",
    ".KKKDDBBBBSSSSSSSSSQQZZZXXXXgggggiigggQQDKK.",
    "KKKDDBBBBSSSSSSSSSSSQZZZZZXXZZgiiggggggQDKK.",
    "KKDDBBBBSSSSSSSSSSSSQQZZZZZZZZZZggggggQBDKKK",
    "KKDDBBBSSSSSSSSSSSSSSQQZZZZZZZggggggggQBDDKK",
    "KKDDDBBSSSSSSSSSSSSSSQQQQQQQZggggggggQASBDKK",
    "KKDDDBBSSSSSSSSSSSSSSSQQQQQQQQQQggggQAAABDKK",
    "KKDDDBBBSSSSSSSSSSSSSAAAAQQQQQQQQQQACCCABDKK",
    "KKDDDDBBSSSSSSSSSSSSSAAAAAAAAQQQQCCCCCASBDKK",
    "KKDDDDBBSSSSSSSSSSSSAAAAAAAAAACCCCCCCCABBKKK",
    "KKDDDDDBSSSSSSSSSSSSAAAAAAAAACCCCCCCCASBDKK.",
    "KKDDDDDBBSSSSSSSSSSAAAAAAAAACCCCCCCCAABDKKK.",
    "KKKDDDDBBSSSSSSSSSSAAAAAAACCCCCCCCCCASBKKK..",
    ".KKKKDDDBSSSSSSSSSAAAAAAACCCCCCCCCCASBKKK...",
    "..KKKKDDBBBSSSSSSSAAAAAAAAAAAAAAAASSBDKK....",
    "....KKKKDDBBBBSSSSSSSAAAAAAAAAAASSBBDKKK....",
    ".....KKKKKDDBBBBBSSSSSSSSAAAASSSBBDDKKK.....",
    ".......KKKKKDDBBBBBBBBBBSSSSSSBBDDKKKK......",
    ".........KKKKKKDBBBBBBBBBBBBBDDDKKKKK.......",
    "...........KKKKKKDDDDDDDDDDDDDKKKKK.........",
    "..............KKKKKKKKKKKKKKKKKKK...........",
    "................KKKKKKKKKKKKKKK............."
  ] };

  const wing = { x: 3, y: 17, rows: [
    "...................KKKK.......",
    "..............KKKKKDDDDKK.....",
    "............KKDDSSSSBBBBDKK...",
    "...........KDDSSSAAAASSSBDDK..",
    ".........KKDSSSACCCCCCAASBDDK.",
    "........KDSDDDAACCCCCCAAASBDK.",
    ".......KDBSDDDDAAAAAAAAAASBBK.",
    "......KDBSSDDDDAAAAAAAAAAASBDK",
    "......KDBSSSDDDDAAAAAAAAASSBDK",
    ".....KDBSSSSDDDDDAAAAAAASSBDDK",
    ".....KDDDSSSSDDDDDAAAASSSSBDDK",
    "....KDDDDDSSSSDDDDSSSSSSSBBDK.",
    "....KDDDDDDSSSSDDDDSSSSSSBDDK.",
    "...KDBSDDDDSSSSDDDDDSSSSBDDK..",
    "...KDBSSDDDDSSSSDDDDDSBBBDK...",
    "..KDBSSSDDDDDSSSSDDDDBBBDDK...",
    "..KDBSSSSDDDDDSSSSDDDDBDDK....",
    ".KDBSSSSSSDDDDBBBBDDDDDKK.....",
    ".KDBSSSSSSBDDDDDDDDDDDK.......",
    "KDBSSSBBBBBDDDDDDKKKKK........",
    "KDDBBBBBDDDDDDDKK.............",
    ".KDBBDDDDDKKKKK...............",
    ".KDDDKKKKK....................",
    "..KKK........................."
  ] };

  const head = { x: 20, y: -2, rows: [
    "..........KKKKKKKKK.................",
    "........KKKKKKKKKKKKK...............",
    "......KKKKKBBBBBBBKKKKK.............",
    ".....KKKKSSSSSSSSSBBKKKK............",
    "....KKKSSSSSSSSSSSSSBBKKK...........",
    "...KKKSSSSSSSAAASSSSSBBKKK..........",
    "..KKKSSSSSSAAAAASSSSSSBBKKK.........",
    "..KKSSSSSAAAAASSSSSSSSSBBKK.........",
    ".KKKSSSSSAAASSSSGGGSSSSBBKKK........",
    ".KKSSSSSSSSSSSGKKKKKGSSSBBKK........",
    "KKKSSSSSSSSSSGKKKKWWKGSSBBKKK.......",
    "KKDSSSSSSSSSSGKKKKWWKGSSBBDKK.......",
    "KKDSSSSSSSSSGGKKKKKKKGGSBCDKKK......",
    "KKDSSSSSSSSSGGKKKKKKKGGSCCCDKKK.....",
    "KKDBSSSSSSSSGGKKKKKKKGGCCCCCDKKKK...",
    "KKDBSSSSSSSSSGKHHHHHKGSDCCCBDDKKKK..",
    "KKKDBBSSSSSSSGGKKKKKGGBDDCBBBBDDKKK.",
    ".KKDBBBSSSSSSSGGGGGGGBBDDDBBBBBBDKKK",
    ".KKKDBBBSSSSSSSSGGGSBBBDDDDDDDDDDDKK",
    "..KKDDBBBSSSSSSSSSBBBBBBDKDDDDDKKKKK",
    "..KKKDDBBBBBBBBBBBBBBBBBKKKKKKKKKKK.",
    "...KKKDDBBBBBBBBBBBBBBBKKKKKKKKK....",
    "....KKKDDBBBBBBBBBBBBBBKK...........",
    ".....KK................KK...........",
    "......K................KK...........",
    ".......................K............",
    "....................................",
    "..............KKKKK................."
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
    const step = pulse(t, 3, 7, 9, 17) + pulse(t, 21, 25, 27, 35);
    const puff = Math.sin(t * Math.PI / 21);
    paint(base);
    stretch(chest, 22, 40, 1 + .035 * puff, 1 - .026 * puff);
    paint(wing);
    paint(head, Math.round(3 * step), Math.round(2 * step));
    return canvas;
  };
})();
return pigeon_16bit;
},
function(){
const sparrow_16bit = (() => {
  // スズメ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#683425",
    J: "#a45127", O: "#ca6b2c", T: "#ffad62", I: "#ffd69c",
    F: "#fff3d8"
  };

  const feet = { x: 17, y: 33, rows: [
    "....KKK.......KKK........",
    "...KHHHK.....KHHHK.......",
    "...KOOHK.....KHHHK.......",
    "...KOOHK.....KOOHK.......",
    "...KOOHK.....KOOHK.......",
    "...KOOHK.....KOOHK.......",
    "...KOOOHK....KOOOHK......",
    "...KHOOHK....KHOOHK......",
    "....KOOHK.....KOOHK......",
    ".KKKKOOHKKK...KOOHKKKKKK.",
    "KHOOOOOOHHHK.KOOOOOOOHHHK",
    "KHHHHHHHHHHK.KHHHHHHHHHHK",
    ".KKKKHHHKKK...KHHHKKKKKK.",
    ".....KKK.......KKK......."
  ] };

  const tail = { x: -1, y: 21, rows: [
    ".KK.....................",
    "KDDKKK..................",
    "KDDDDDKKK...............",
    "KDDHHDDDDKKK............",
    "KDDDHHHHDDDDKKK.........",
    "KDDDDTHHHHHHDDDKK.......",
    ".KDDDDTTHHHHHHDDDKK.....",
    "..KDDDDHTTHHHHHHDDDK....",
    "...KKDDDHHTTHHHHHHDDKK..",
    "....KKDDDHHHTTHHHHHHDDK.",
    "...KDDDDDHHHHHHHHHHHHDDK",
    "..KDDDHHHHHHHHHHHHHHDDK.",
    "...KKDDDDHHHHHHHHHHDKK..",
    ".....KKKKDDDDDHHHDKK....",
    ".........KKKKDDDKK......",
    ".............KKK........"
  ] };

  const bird = { x: 7, y: -2, rows: [
    "......................KKKKK.....................",
    "..................KKKKKKKKKKKKK.................",
    "...............KKKKKKKKHHHKKKKKKKK..............",
    "..............KKKKKHHHHJJJJJHHKKKKK.............",
    ".............KKKHHJJOOOOOOOOOJHHHKKK............",
    "...........KKKKHJJOOOOTTTOOOOOOJJHKKK...........",
    "..........KKKKHJOOTTTTTTTOOOOOOOOJJKKK..........",
    ".........KKKHJOOTTTTTTTOOOOOOOOOOOOJKKK.........",
    "........KKKHJOOOTTTOOOOOOOOOOOOOOOOOHKKK........",
    "........KKHHJOOOOOOOOOOOOOOOOOOOOOOOJHKKK.......",
    "........KKHJOOOOOOOOOOOOOOOOOOOOOOOOOJHKK.......",
    ".......KKKHJOOOOOOOOOOOOOOOODKKKKKDOOJHKKK......",
    ".......KKHHOOOOOOOODDDDDDDDDKKKKWWKDDOJHKK......",
    ".......KKHJOOOOOODDDDDDDDDDDKKKKWWKDDDJHKK......",
    ".......KKHOOOOODDDDDDDDDDDDDKKKKKKKDDDDDKKKK....",
    "......KKKHJJJDDDDDDDDDDDDDDDKKKKKKKDKKKDDKKKKK..",
    "......KKHJJDDDDDDDFFFFDDDDDDKKKKKKKDKKKKKKKKKKK.",
    ".....KKKHJJJDDDDFFFDDDFFFFFFKHHHHHKDKKOOOOKKKKKK",
    "....KKKJJHJJJDFFFFDDDDDFFFFFFKKKKKDKKKKKKKKKKKKK",
    "...KKKJJJHHJIFFFFDDDDDDDFFFFFFFFFFFKKKKKKKKKKKKK",
    "...KKHJJJJHHJIFFFDDDDDDDFFFFFFFFFFDDKKKKKKKKKKK.",
    "..KKKHJJJDHHHJIFFDDDDDDDFFFFFFFFDDDDDDKKKKKKKK..",
    ".KKKHHJJDHHHHHJJIFDDDDDFFFFFFFDDDDDDDDDDKKKK....",
    ".KKHHHJJDHFFHHHJJIFDDDFFFFFFFDDDDDDDDDDKKK......",
    ".KKHHJJDHHFFFFHHHHIFFFFFFFFFFDDDDDDDDDDKK.......",
    "KKKHHJDHHJTTFFFHHHHHIFFFFFFFFFDDDDDDDDKKK.......",
    "KKHHHJDHJJTTTTFFFHHHHIIIIIIIIIDDDDDDDFHKK.......",
    "KKHHHDHHJTTTTTJJFFFFFJHHDHHIIIDDDDDDDFHKK.......",
    "KKHHDHHJHHTTJJJJJJFFFJHHDFFFFFFDDDDDFFHKK.......",
    "KKHDHHJJHHHHJJJJJJJJJJHDFFFFFFFDDDFFFFHKK.......",
    "KKHDHHJJTHHHHHJJJJJJJHDDFFFFFFFFFFFFFIHKK.......",
    "KKDHHJJTJJJHHHHHJJJHHHDFFFFFFFFFFFFFFHKKK.......",
    "KKDDHHHHJJJJJHHHHJHHHDFFFFFFFFFFFFFFFHKK........",
    "KKKDHHHHHHHHHJJHHHHHDDFFFFFFFFFFFFFFIHKK........",
    ".KKDDHHHHHHHHHHHHHHDDFFFFFFFFFFFFFFIHKKK........",
    ".KKDDDDDDHHHHHHHDDDFFFFFFFFFFFFFFFFHKKK.........",
    ".KKKKHDDDDDDDDDDDFFFFFFFFFFFFFFFFIHHKK..........",
    "..KKKKHHHHDDDDIIIFFFFFFFFFFFFFFFIHHKKK..........",
    "....KKKKHHHIIIIIIIIFFFFFFFFFFFIIHKKKK...........",
    ".....KKKKHHHIIIIIIIIIIFFFFFIIIIHKKKK............",
    ".......KKKKHHHHIIIIIIIIIIIIIHHKKKK..............",
    "........KKKKKHHHHHHIIIIIHHHHKKKKK...............",
    "..........KKKKKKKHHHHHHHKKKKKKK.................",
    "............KKKKKKKKKKKKKKKKK...................",
    "................KKKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 15, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const hop = pulse(t, 5, 9, 10, 14) + .69 * pulse(t, 16, 19, 20, 23);
    const y = -Math.round(4 * hop);
    const perk = pulse(t, 15, 24, 28, 38);
    paint(feet, 0, y + Math.round(1.4 * hop));
    tilt(tail, 16, 30, .33 * perk, 0, y);
    paint(bird, 0, y + Math.round(pulse(t, 13, 14, 15, 17)));
    return canvas;
  };
})();
return sparrow_16bit;
},
function(){
const crow_16bit = (() => {
  // カラス　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#171423", D: "#2b253e", B: "#423d62", S: "#6b6a9b",
    A: "#adafda", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980"
  };

  const bird = { x: -2, y: 7, rows: [
    ".............................KKKKKKKKKKKKK.......",
    "............................KKKKKKKKKKKKKKK......",
    "...........................KKKKKKKKKKKKKKKKK.....",
    "..........................KKKKKKKKKKKKKKKKKK.....",
    ".........................KKKKKKKKKKKKKKKKKKKK....",
    ".........................KKKKKKKKKKKKKKKKKKKK....",
    "........................KKKKKKKKKKKKKKKKKKKKKK...",
    ".......................KKKKKKKKKKKKKKKKKKKKKKK...",
    ".....................KKKKKKKKKKKKKKKDDDDDDKKKKK..",
    "....................KKKKKKKKKDDDDDBBDDDDDDKKKKK..",
    "..................KKKKKKKKDDDDDDDDBBBBBBDDDKKKK..",
    ".................KKKKKDKKKKKDDDDDDBBBBBBBBDKKKK..",
    "................KKKKDDKBBBBKKKKKKDBBBBBBBBDKKKKK.",
    "...............KKKKDDKBBBBBBBBBBKKBBBBBBBBBDKKKK.",
    "...............KKKKDKBBBSSSSSSSBBKKBBBBBBBBDKKKK.",
    "..............KKKKKKBBBSSSSSSSSSBBKKBBBBBBBBDKKK.",
    ".............KKKKKKBBBSSSSSSSSSSSBKKKBBBBBBBDKKK.",
    ".............KKKKKBBSSSSSBBBBBBBBBBKKBBBBBBBBKKKK",
    "............KKKKKBBSSSSSBBBBBBBBBBBKBBBBBBBBBDKKK",
    "...........KKKKKKBSSSSBBBBDBBBBBBBKKBBBBBBBBBDKKK",
    "...........KKKKKBBBBBBBBDDBBBBBBBBKKBBBBBBBBDDKKK",
    "..........KKKKKKBBBBBBDDDBBBBDDBBKKKBBBBBBBBDKKKK",
    "..........KKKKKBBBBBBDDDDBBDDDBBBKKBBBBBBBBDDKKKK",
    "..........KKKKKBBBBDDDDDBDDDDBBKKKKBBBBBBBBDKKKK.",
    ".........KKKKKBBBDDDDDDDDDDDBKKKKKBBBBBBBBDDKKKK.",
    "......KKKKKKKKBDDDDDDDDDDDDKKKKKBBDDBBBBBBDKKKK..",
    "....KKKKKKKKKBDDDDDDDDDDDDKKKKDDDDDDDBBBBDDKKKK..",
    "...KKKKKKKKKKKKDDDDDDDDDKKKKDDDDDDDDDDBDDDKKKK...",
    "...KKKKKKDKKKKKKDDDDDDKKKKDDDDDDDDDDDDDDDKKKKK...",
    "..KKKKKDDKKKKKKKKDDKKKKDDDDDDDDDDDDDDDDKKKKKK....",
    "..KKKKDDBKKKKKKKKKKKKKDDDDDDDDDDDDDDDKKKKKKK.....",
    ".KKKKDDDBBBKKKKKKDDKKKKKKKKKDDDDDDDKKKKKKK.......",
    ".KKKDDKKKKKDDDDDKKKKKKKKKKKKKKKKKKKKKBDKK........",
    "KKKKKKKKKDDDDKKKKKKKKKKKDDBDKKKKKKKKDDBKK........",
    "KKKKKKKDDKKKKKKKKKKKKKKKKDBDKKKKKKKKDDBKKK.......",
    "KKKKKKKKKKKKKKKKKKKKKK.KKDBDKK....KKDDBDKK.......",
    ".KKKKKKKKKKKKKKKKKKK...KKDBDKKKKK..KDDBDKKKKK....",
    "..KKKKKKKKKKKKKKKK...KKKKDBDKKKKK..KKDBDKKKKKKK..",
    "...KKKKKKKKKKKKK....KKKKKDSSSSSSK..KKDSSSSSSKKKK.",
    ".......KKKKKKK......KKDDDDDDDDDDD..DDDDDDDDDDDKK.",
    "........KKKK........KKDDDDDDDDDDD..DDDDDDDDDDDKK.",
    "....................KKKKKKKKKKKKK..KKKKKKKKKKKKK.",
    ".....................KKKKKKKKKKKK..KKKKKKKKKKKK.."
  ] };

  const skull = { x: 18, y: -1, rows: [
    "..............KKKKK............",
    "............KKKKKKKKKKK........",
    "..........KKKKKKDDDKKKKK.......",
    "........KKKKKKDBBBBDDDDKK......",
    ".......KKKKDDBBAABBBBBBDDKK....",
    "......KKKDDBBAASSBBBBBBBDDKK...",
    ".....KKKDBBBBSSSSBBBBBBBBBDKK..",
    "....KKKBBBBSSSSSBBBBBBBBBBBKKK.",
    "...KKKDBBSSSSSBBBBSSSBBBBBBBKK.",
    "..KKKDBBBSSSBBBBSKKKKKSBBBDDDK.",
    "..KKKDBBBBBBBBDSKKKKWWKSDDDDDK.",
    "..KKDDBBBBBBDDDSKKKKWWKSDDDDDKK",
    ".KKKDBBBBBBBDDSSKKKKKKKSSDDDDKK",
    ".KKKDBBBBBBDDDSSKKKKKKKSSDDDDKK",
    ".KKDDBBBBBDDDDSSKKKKKKKSSDDDDKK",
    ".KKDBBBBBBDDDDDSKBBBBBKSDDDDDKK",
    ".KKDBBBBBDDDDDDSSKKKKKSSDDDDDK.",
    "KKDDDBBBBBBBDDDDSSSSSSSDDDDDKK.",
    "KKDDDBBBBBBBBDDDDDSSSDDDDDDKK..",
    "KKKDDDBBBBBBBBDDDDDDDDDDDDKK...",
    ".KKKKDBBBBBBBBDDDDDDDDDDDKKK...",
    "..KKKKBBBBBBBBBDDDDDDDDDKKK....",
    "...KKKKKBBBBDDDDDDDDDDDKKK.....",
    "....KKKKKKKBBDDDDDDDKKKKK......",
    ".....KKKKKKKKDDDKKKKKKK........",
    ".......KKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKK...........",
    ".........KKKKKKKK..............",
    "..........KKK.................."
  ] };

  const beakBottom = { x: 40, y: 14, rows: [
    ".KKKKKKKK.........",
    "KKKKKKKKKKKKKKKKK.",
    "KKKDDDDDDKKKKKKKKK",
    "KKKDDDDDDDDDDDDKK.",
    "KKKKBBBBBDDDDKKK..",
    ".KKKDDDDDDKKKK....",
    ".KKKKKKKKKKKK.....",
    ".KKKKKKKKKK.......",
    ".KKKKKKKK.........",
    "..KKK............."
  ] };

  const beak = { x: 40, y: 9, rows: [
    ".....KKKK..........",
    ".KKKKKKKKKKK.......",
    "KKKKKDBBBKKKKK.....",
    "KKDBBBBBBBBKKKK....",
    "KKDDDBKKBBBBBKKK...",
    "KKKDDDDDDDBBBBKKK..",
    "KKKDDDDDDDDDDDDKK..",
    ".KKKKKKKKDDDDDDDKK.",
    "..KKKKKKKKKKKKKKKKK",
    "....KKKKKKKKKKKKKK."
  ] };

  const blink = { x: 32, y: 7, rows: [
    "....DDD....",
    "..DDDDDDD..",
    ".DDDDDDDDD.",
    ".DDDDDDDDD.",
    "DDDDDDDDDDD",
    "DKKKDDDDKKK",
    "DKKKKKKKKKK",
    ".DDKKKKKKD.",
    ".DDDDDDDDD.",
    "..DDDDDDD..",
    "....DDD...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const caw = pulse(t, 5, 9, 13, 18) + .72 * pulse(t, 17, 22, 24, 29);
    const y = -Math.round(1.5 * caw);
    paint(bird);
    paint(skull, 0, y);
    if (t === 34 || t === 35) paint(blink);
    if (caw > 0) {
      for (let j = 0; j < Math.round(caw * 5); j++) span(43 + j, 17 + j + y, 10 - j, j > 1 ? "R" : "E");
    }
    tilt(beakBottom, 42, 16, .42 * caw, 0, y + Math.round(caw));
    paint(beak, 0, y);
    if (caw > .55) {
      span(45, 18 + y, 8, "M");
      span(47, 19 + y, 6, "R");
      if (caw > .85) span(49, 20 + y, 4, "P");
    }
    return canvas;
  };
})();
return crow_16bit;
}
]);
