window.pixelBatch("1761-16bit",[
function(){
const tyrannosaurus_16bit = (() => {
  // ティラノサウルス　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", M: "#7a1536", P: "#ff7f7d",
    O: "#cb7130", T: "#e5964e", I: "#ffe18c", F: "#fff2cf",
    V: "#175139", N: "#218044", U: "#47b844", L: "#9ae74d"
  };

  const tail = { x: -28, y: -5, rows: [
    ".....................KKK.",
    "...................KKKKKK",
    ".................KKKKKVKK",
    ".KKK...........KKKKKVVVKK",
    "KKKKKK........KKKKNVVVVKK",
    "KKVKKKKK....KKKKNNNUVVVKK",
    "KKVVVKKKKKKKKKKNNNUUVVVKK",
    "KKKNVVVKKKKKKNNNNUUUVVVKK",
    ".KKNNVVVVVVNNNNUUUUUVVVKK",
    ".KKVULLVNNNNVVUUUUUUUVVKK",
    ".KKVNULLLLLLVVVUUUUUUVVKK",
    ".KKKVNULLLLLLVVUUUUUUVVKK",
    "..KKVNUULLLLUVVUUUUUUVVKK",
    "..KKKIIUUUUUNNNUUUUUVVVKK",
    "...KKKIIIIUUNNNUUUNVVVVKK",
    "....KKKVIIIINNNUNNNVVVVKK",
    ".....KKKVIIIIIIIIIIVVVVKK",
    "......KKKKVIIIIIIIIIVVVKK",
    ".......KKKKKKVVIIIIIVKKKK",
    ".........KKKKKKKVVVKKKKK.",
    "............KKKKKKKKKK...",
    "...............KKKKK....."
  ] };

  const farLeg = { x: -3, y: 4, rows: [
    "...KKKKKKK...........",
    "..KKKKKKKKKKKKK......",
    "..KKVVVVVKKKKKKK.....",
    ".KKKVVVVVVVVVVKK.....",
    ".KKVVVVVVVVVVVKK.....",
    "KKKVVVNNNNNNNVKKK....",
    "KKVVVVNNNNNNNVVKK....",
    "KKVVVVNNNNNNNVVKK....",
    "KKKVVVNNNNNNVVVKK....",
    ".KKVVVNNNNNNVVVKK....",
    ".KKKVVNNNNNNVVKKK....",
    "..KKVVNNNNVVVKKK.....",
    "..KKKVNNNNVVKKKKKK...",
    "...KKKVNNNVVVKKKKKK..",
    "....KKVNNNNVVVVVVKKK.",
    "....KKKVNNNVVVVVVVKK.",
    ".....KKVNNVVTTVIIIKKK",
    ".....KKKVVVVTTVIIIVKK",
    "......KKVVVVVVVVVVKKK",
    "......KKKKKKKKKKKKKK.",
    ".......KKKKKKKKKKKK.."
  ] };

  const body = { x: -16, y: -14, rows: [
    "...............KKKK............",
    "..............KKKKKKKKK........",
    ".............KKKVVKKKKKKKK.....",
    ".............KKVVVVVVVKKKKK....",
    "............KKKVVVVVVVVVVKKK...",
    "...........KKKVVVVVVVNVVVVKK...",
    "..........KKKVVVUVVNNNNVVVKKK..",
    "..........KKVVVUUUUNNNNNVVVKKK.",
    "........KKKKVVVUUUUUTNNNNVVVKK.",
    ".......KKKKVVVUUUUUUTTTNNNVVKKK",
    ".....KKKKVVVUUUUUUUTTTIFFNNVVKK",
    "....KKKKVVULVVLUUUUTTTIFFFFVVKK",
    "...KKKVVUULLVVVUUUUTTIIFFFFVVKK",
    "...KKVVUVVLLLVVUUUTTTIIFFFFVVKK",
    "..KKKVULVVVLLVVUUUTTTIIFFFFVKKK",
    "..KKVVLLLVVLUUUUUUTTTIIFFFIVKK.",
    ".KKKVLLLLVVUUUUUUUTTIIFFFFIVKK.",
    ".KKVULLLLLUUUUUUUTTTIIFFFFTVKK.",
    "KKKUUULLUUUUUUUUUTTTIIFFFITVKK.",
    "KKVUUULUUUUUUUUUUTTTIIFFFITVKK.",
    "KKVNUUUUUUUUUUUUTTTIIIFFIITKKK.",
    "KKKVUUUUUUUUUUUUTTTIIIFIIITKK..",
    ".KKVNUUUUUUUUUUTTTIIIIIIITTKK..",
    ".KKVVUUUUUNNNNTTTIIIIIIITTKKK..",
    ".KKVVNUUUNNNNNTTTIIIIIITTKKK...",
    ".KKKVVUNNNNNNTTTIIIIIITTVKK....",
    "..KKVVVVNNNNTTTIIIIIITTVKKK....",
    "..KKKVVVVVNTTTTTTTTTTTVKKK.....",
    "...KKKKVVVVVVVVVTTTTTVKKK......",
    "....KKKKKVVVVVVVVVVVKKKK.......",
    "......KKKKKKKKKKKKKKKKK........",
    "........KKKKKKKKKKKKK.........."
  ] };

  const leg = { x: -16, y: 1, rows: [
    "........KKKK...........",
    ".....KKKKKKKK..........",
    "...KKKUUUUUUKKK........",
    "..KKKULLLLLUUKKK.......",
    "..KKUULLLLLUUVKKK......",
    ".KKUUUUUUUUUUUVKK......",
    ".KKVUUUUUUUUUUNKKK.....",
    ".KKVUUUUUUUUUUUVKK.....",
    ".KKUUUUUUUUUUUUVKKK....",
    "KKKUUUUUUUUUUUNNVKK....",
    "KKVVUUUUUUUUUUNNVKK....",
    "KKVVNUUUUUUUUNNNKKK....",
    "KKKVVNUUUUUUNNNVKK.....",
    ".KKKVVNNUUNNNNVKKK.....",
    "..KKVVVVNNNNVVVKK......",
    "..KKKVVVUUNNVVKKK......",
    "...KKKVNUUNNVVKKK......",
    "....KKVNUUUNVVKKKKKK...",
    "....KKVNNUUNVVVVKKKKK..",
    "....KKVVNUUNNNVVVVVKKK.",
    "....KKKVNUUNNNINNNFVKK.",
    ".....KKKVNNNNNIINFFFKKK",
    "......KKVNNNNIIIFFFFFKK",
    "......KKKVVVVVVVVVVVVKK",
    ".......KKKKKKKKKKKKKKKK",
    "........KKKKKKKKKKKKKK."
  ] };

  const arm = { x: -1, y: -1, rows: [
    "...KK.............",
    "..KUVK............",
    "..KUVVK...........",
    ".KLLUVK..KKKK.....",
    "KVLLUVVKKVVVVKKK..",
    "KVLLLUVVUUUVVVVVK.",
    ".KVLLUUUUUUUUVIIK.",
    ".KVLLUUUUUUFFVIIVK",
    ".KVVUUUUVVVFFVKVVK",
    "..KVVUVVVKVVVK.KK.",
    "...KKVVKK.KKVK....",
    ".....KK.....K....."
  ] };

  const lower = { x: 4, y: -12, rows: [
    "..KKKKKKKKK..........",
    ".KMMMMMMMMMKKKKKKKKK.",
    ".KMMMMMMMMMMMMMMMMMMK",
    ".KVMMMMMMMMMMMMMMMMMK",
    ".KVMMMMMMMMMMMFMMMMMK",
    ".KVIMMPPPPPPPPFMMMMK.",
    "KVVVMMMPPPPPPFFFMMMIK",
    "KVVVVIIPPPPPPFFFPMMVK",
    "KVVVVIIIIIIIIIIIIIIVK",
    "KVVVVVIIIIIIIIIIIIVK.",
    ".KKVVVVIIIIIIIIVVVK..",
    "...KKVVVVVVVVVVVVK...",
    ".....KKVVVVVVKKKK....",
    ".......KKKKKK........"
  ] };

  const head = { x: -5, y: -26, rows: [
    "...........KKKKKK................",
    ".......KKKKKKKKKKKK..............",
    "......KKKKKKVVVVKKKKK............",
    ".....KKKVVVUUUNNNVKKKK...........",
    "....KKKVVVUULLLUUNVVKKK..........",
    "....KKVVUULFFFLLLLNVVKKKKK.......",
    "...KKKVULFFFFFLLLLLNVVKKKKKKK....",
    "..KKKVULLFFFLLLLLLLUNVVVVKKKKK...",
    "..KKVNULLLLLLUUULLLLULLLVVVVKKK..",
    ".KKKVULLLLLUUUUUUUULLLLLLLLLVKKK.",
    ".KKVNNNLLUUUUUUUULLLLLLLLLLLLVKK.",
    ".KKVUNNUUUUUUUUUUULLLLLLLLLLLVKKK",
    ".KKNUUUUUUUUUUUUUUULLLLLUUULLLVKK",
    "KKKNNNUUUUUUUUUUUUUULLUUKUUUVUVKK",
    "KKNNNNUUUUUUUUUUUUUUUUUKKKUUVNVKK",
    "KKVNUUUUUUUUUUUUUUUUUUUUKUNNNNVKK",
    "KKKVUUPPPUUUUUUUUNNNUUUIIIIIIIVKK",
    ".KKKNUPPPUUUUUUIIIIIIIIKKKKKKIVKK",
    "..KKKUUUUUUUUVIIKKKKKFFFFIWWWIKKK",
    "...KKVNNNNNNIIIIWWWWIIFFVVVWWKKK.",
    "...KKKVVVNNIIIIIIWWKKKFKKKKWKKK..",
    "....KKKVVVVVVIIIKWKKKKKKKKKKK....",
    ".....KKKKKVVVVKKKKK..............",
    "......KKKKKKKKKKK................",
    ".........KKKKKK.................."
  ] };

  const open = { x: 4, y: -17, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KKKKKK",
    "KOOOOK",
    ".KKKK."
  ] };

  const shut = { x: 4, y: -13, rows: [
    "....KKK",
    "KKKKKKK",
    "KKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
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
    const roar = pulse(t, 4, 17, 23, 38);
    const tiltHead = -Math.round(2 * roar);
    const wag = Math.sin(t * Math.PI / 36);
    tail.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + tail.x;
        dot(x, tail.y + j + Math.round(wag * Math.max(0, -13 - x) * .25), row[i]);
      }
    });
    paint(farLeg);
    paint(body);
    paint(leg);
    paint(arm, 0, -Math.round(roar));
    tilt(lower, 8, -6, .23 * roar);
    paint(head, 0, tiltHead);
    paint(t >= 43 && t < 46 ? shut : open, 0, tiltHead);
    return canvas;
  };
})();
return tyrannosaurus_16bit;
},
function(){
const triceratops_16bit = (() => {
  // トリケラトプス　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", P: "#ff7f7d", j: "#632231",
    H: "#922d27", J: "#cd4829", O: "#f1723c", T: "#ffa356",
    I: "#ffe6a0", F: "#fff2cf"
  };

  const farFeet = { x: -14, y: 2, rows: [
    "...............KKKKKKKKKKKK...",
    ".KKKKKKKKKK...KKKKKKKKKKKKKK..",
    "KKKKKKKKKKKK..KKJJJJJJJJJJKK..",
    "KKJJJJJJJJKK..KKJJJJJJJJJJKK..",
    "KKJJJJJJJJKK..KKKJJJJJJJJJKK..",
    "KKKJJJJJJJKK...KKJJJJJJJJJKK..",
    ".KKJJJJJJJKK...KKJJJJJJJJJKK..",
    ".KKJJJJJJJKK...KKJJJJJJJJJKK..",
    ".KKJJJJJJJKK...KKKJJJJJJJKKK..",
    ".KKKJJJJJJKK....KKJJJJJJJKK...",
    "..KKJJJJJJKK....KKJJJJJJJKK...",
    "..KKJJJJJJKKK...KKKJJJJJJKKK..",
    "..KKJJJJJJJKK....KKJJJJJJKKKK.",
    "..KKKJJJJJJKKK...KKJJJJJJJJKKK",
    "...KKJJJIIIJKK...KKJJJJJIIIJKK",
    "...KKKJJIIIJKK...KKKJJJJIIIJKK",
    "....KKJJJJJJKK....KKJJJJJJJJKK",
    "....KKKKKKKKKK....KKKKKKKKKKKK",
    ".....KKKKKKKK......KKKKKKKKKK."
  ] };

  const back = { x: -27, y: -10, rows: [
    "...................KKKKKK.............",
    ".................KKKKKKKKKKKKK........",
    "...............KKKKKjjjjKKKKKKKKK.....",
    ".............KKKKKjjHJJHHjjjjKKKKK....",
    "............KKKKjHHJJJJJJHHHHHjjKK....",
    "...........KKKjHHJOOOJHHJJJJHHjjKKK...",
    "..........KKKjHJJOIIOOHHJJJJJJjjjKK...",
    "..........KKjHJOIIIIOOHHJJJJJJHjjKKK..",
    ".KKKKKK..KKKHJOIIIIOOOHHOJJJJJHjjjKK..",
    "KKKKKKKKKKKjHJOIIOOOOOHHOJJJJJHjjjKKK.",
    "KKHHjjKKKKjHJOOOOOOOOOOJJJJJJJHjjjjKK.",
    "KKKHHHHHjjHHJOOOOOOOOJJJJJJJJJHHjjjKKK",
    ".KKHTJHHHHHJOOOOOOOJJJJJJJJJJJHHjjjjKK",
    ".KKKHTTJJHHJOOOOOOOJJJJJJJJJJJHHjjjjKK",
    "..KKHHJTJJJOOOOOOOOOOJJJJJJJJJHHjjjjKK",
    "..KKKHHJJJJJOOOOOOOOOJJJJJJJJJHHjjjjKK",
    "...KKjjHJJJJJOOOOOOOOJJJJJJJJJHHjjjKKK",
    "...KKKjjjjJJJOOOOOOOJJJJJJJJJJHHjjjKK.",
    "....KKKKjjjJJOOOOOOOJJJHHHJJJJHHjjjKK.",
    ".....KKKKKjHOOOOOOOJHHHHHJJHJJHjjjjKK.",
    ".......KKKjHOOOOOOHHHHHHHJJJHHHjjjKKK.",
    "........KKjJJJOOJHjjjjjjjHJJHHHjjjKK..",
    "........KKjJOOJJHjjjjjjjjjJJOOHjjjKK..",
    ".......KKKjJOOHjjjKKKKKKjjHJOOHjjjKK..",
    ".......KKjjJOOjjjKKK....KjHJOOOjjjKK..",
    ".......KKjjHOOjjjKKK....KjHHJOOHjKKK..",
    ".......KKjjHJJHjKKKK....KjjHJOOHjKKK..",
    ".......KKjjHJJHjKKKK....KjjHHOOHHjKKK.",
    ".......KKjjTTHIIIKKK....KKjHTTHIIIjKK.",
    ".......KKKjTTjIIIjKK....KKjjTTHIIIjKK.",
    "........KKjjjjjjjjKK....KKjjjjjjjjjKK.",
    "........KKKKKKKKKKKK....KKKKKKKKKKKKK.",
    ".........KKKKKKKKKK......KKKKKKKKKKK.."
  ] };

  const frill = { x: -12, y: -23, rows: [
    "...............KKKKK..............",
    "..............KKKKKKKKK...........",
    ".............KKKjjjKKKKK..........",
    ".........KKKKKKjjJJjjjKKK.........",
    ".......KKKKKKKKjJTIITTjKKKKKKKK...",
    ".....KKKKKjjKKjjJIIITTTjKKKKKKKK..",
    "....KKKKjjTTTjjJIIITTTTjjjjjjjKK..",
    "....KKjTTTFFTTjJIITTTTTTjjJJJjKKK.",
    "....KKjTFFTTTTTTTTHTTTTTJJJTTTjKK.",
    "....KKjTTTTTTTTTTTHHHTTTTTTTTTjKKK",
    "....KKjJTTTTTTTTTHHHHHHTTTTTTTjjKK",
    "....KKjjTTHTTTTTTHHHHHHHHTTTTJjjKK",
    "....KKjjTTHHHTTTTHHHHHHHHTTTTJjjKK",
    "..KKKKjjTTHHHHHTHHHHHHHHHTTJJjjKKK",
    ".KKKKjTTTTTHHHHHHHHHHHHHHJJJJjjKK.",
    "KKKjJTTTTTTHHHHHHHHHHHHHJJJJjjKKK.",
    "KKjJJTHHHTTHHHHHHHHHHHHHJJJJjjKK..",
    "KKKjJJHHHHHHHHHHHHHHHHHHJJJJjKKK..",
    ".KKjJJTHHHHHHHHHHHHHHHHHJJJjjKK...",
    ".KKKjJJHHHHHHHHHHHHHHHHHJJJjKKK...",
    "..KKjjJHHHHHHHHHHHHHHHHJJJJKKK....",
    "..KKKjJJHHHHHHHHHHHHHHHJJJjKK.....",
    "..KKKjjJHHHHHHHHHHHHHHJJJJKKK.....",
    "..KKjOOOHHHHHHHHHHHHHHJJJKKK......",
    ".KKKjOOOOOOHHHHHHHHHHJJJJKK.......",
    ".KKjjJJOOOOHHHHHHHHHHJJJKKK.......",
    ".KKKjjJJJHHHHHHHHHHHJJJKKK........",
    "..KKKjjJJJJJHHHHHHHHJJKKK.........",
    "...KKKjjjJJJJJJJHHHJJKKK..........",
    "....KKKjjjjjJJJJJJJJjKK...........",
    ".....KKKjjjjjjjjJJJjKKK...........",
    "......KKKKKKKjjjjjjKKK............",
    ".......KKKKKKKKKKKKKK.............",
    "............KKKKKKKK.............."
  ] };

  const farHorn = { x: 10, y: -19, rows: [
    "...........K..",
    "..........KFK.",
    ".........KFFTK",
    "........KTFFTK",
    "........KFFFTK",
    ".......KFFFTTK",
    "......KTFFFTTK",
    ".....KTFFFFTK.",
    ".....KFFFFTTK.",
    "....KTFFFFTTK.",
    "...KTFFFFTTTK.",
    "..KTFFFFTTTK..",
    "..KTFFTTTTK...",
    ".KTFTTTTTK....",
    "KTTTTTTTK.....",
    ".KKKTTTK......",
    "....KKK......."
  ] };

  const head = { x: -4, y: -14, rows: [
    ".........KKKKK..................",
    ".......KKKKKKKKKKK..............",
    "......KKKKjjjKKKKKKKK...........",
    "....KKKKjjjjHHjjjKKKKK..........",
    "...KKKKjjjHHJJJHHHjjKKK.........",
    "..KKKjjjHHJJJJOOJJJHjKK.........",
    "..KKjjHHJJOOOOOOOOJJHKKK........",
    "..KKHHJJOOOOOOOOOOOOJjKK........",
    ".KKKHJJOOOOOOOOOOOOOJHKKK.......",
    ".KKjHJJOOOOOOOOOOOOOOJjKKK......",
    ".KKjHJOOOOOOOOOOOOOOOJJjKKK.....",
    ".KKjHOOOOOOOOOOOJJOOOJJJjKKK....",
    "KKKHHOOOOOOOOOOJJTTTTJJJHjKKKK..",
    "KKjHJJOOOOOOOJJJTTTTTTTTTHHKKKK.",
    "KKjHJJOOOOOOJJJJTTTTTTTTTTTHjKKK",
    "KKjHJJOOOOOJJJJTTTTTTTTHTTTTTjKK",
    "KKjHJJJOOOJJJJJJJTTTTTHHHTTTTjKK",
    "KKKjHJJJPPPJJJJJJTTTTTTHHHTTHHKK",
    ".KKjjHJJPPPJJJJJJTTTTTTTHTHHHHKK",
    ".KKKjjJJJJJJJJTIHHHTTTTTIHHHHHKK",
    "..KKjjjJJJHHHHJTIIIHHHHHHIHHHHKK",
    "..KKKjjjjHHHHHHHTIIIIIIIIITjHHKK",
    "...KKKjjjjjHHHHHHIIIIIIIIIjjKKKK",
    "....KKKKjjjjjjjjHHIIIIHjjjjKKKK.",
    ".....KKKKjjjjjjjjjjjjjjjjjKKK...",
    ".......KKKKKKKjjjjjjjjKKKKKK....",
    "........KKKKKKKKKKKKKKKKKKK.....",
    ".............KKKKKKKKKK........."
  ] };

  const horns = { x: 2, y: -21, rows: [
    ".............KK.........",
    "...........KKKKK........",
    "..........KKKFTK........",
    ".........KKFFTK.........",
    "........KKWWFTK.........",
    ".......KKWWWTTK.........",
    "......KKWWWFTTK.........",
    ".....KKWWWFTTK..........",
    "....KKWWWFFTTK..........",
    "...KKWWWFFTTK...........",
    "..KKWWWFFTTTK...........",
    ".KKFWWFFTTTK............",
    ".KKFFFFFTTK..........K..",
    "KFKFFFFTTK..........KFK.",
    "KKFFFFTTTK.........KFFK.",
    "KKTTFTTTK.........KFFFK.",
    ".KTTTTTK.........KTFFTTK",
    "..KKTTK.........KTFFFTTK",
    "....KK.........KTFFFFTTK",
    "..............KTFFFTTTK.",
    "...............KKTTTTTK.",
    ".................KKTTK..",
    "...................KK..."
  ] };

  const eye = { x: 8, y: -1, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KOOOK",
    ".KKK."
  ] };

  const blink = { x: 8, y: 1, rows: [
    "KK..K",
    "KKKK.",
    ".KKK."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const lower = Math.round(4 * pulse(t, 3, 21, 26, 44));
    paint(farFeet, 0, 1);
    paint(back);
    paint(frill, 0, Math.round(lower * .75));
    paint(farHorn, 0, lower);
    paint(head, 0, lower);
    paint(horns, 0, lower);
    paint(t >= 22 && t < 25 ? blink : eye, 0, lower);
    return canvas;
  };
})();
return triceratops_16bit;
},
function(){
const brachiosaurus_16bit = (() => {
  // ブラキオサウルス　12fps・76コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", I: "#ffda94", Q: "#235884",
    Z: "#1766a2", a: "#183567", b: "#1c6199", c: "#289fd2",
    d: "#61dfff", n: "#bdfff2", p: "#ff84a9"
  };

  const far = { x: -11, y: 3, rows: [
    ".............KKKKKKKKKKK....",
    "............KKKKKKKKKKKKK...",
    ".KKKKK......KKQQQQQQQQQKK...",
    "KKKKKKKKKK..KKQQQQQQQQQKK...",
    "KKQQQKKKKKK.KKKQQQQQQQQKK...",
    "KKQQQQQQQKK..KKQQQQQQQQKK...",
    "KKQQQQQQQKK..KKQQQQQQQQKK...",
    "KKQQQQQQQKK..KKQQQQQQQQKK...",
    "KKKQQQQQQKK..KKKQQQQQQQKK...",
    ".KKQQQQQQKK...KKQQQQQQQKK...",
    ".KKQQQQQQKK...KKQQQQQQQKK...",
    ".KKbbbbbbKK...KKQQQQQQQKK...",
    ".KKbbbbbbKK...KKKQQQQQQKK...",
    ".KKbbbbbbKKK...KKQQQQQQKKK..",
    ".KKbbbbbbQKKK..KKQQQQQQQKKK.",
    ".KKbbbbbbQQKK..KKQQQQQQQQKKK",
    ".KKbbIIIIQQKK..KKKQQQddddQKK",
    ".KKbbIIIIQQKK...KKQQQddddQKK",
    ".KKKQQQQQQQKK...KKQQQQQQQQKK",
    "..KKKKKKKKKKK...KKKKKKKKKKKK",
    "...KKKKKKKKK.....KKKKKKKKKK."
  ] };

  const body = { x: -26, y: -7, rows: [
    "...........................KKKKKKK.......",
    ".......................KKKKKKKKKKKKKKK...",
    "....................KKKKKKKKaaaaaKKKKKK..",
    "...................KKKKKbbbccdddbbaaaKK..",
    ".................KKKKabcccdddddddddaaKKK.",
    "................KKKKcccdddddddddddccaaKK.",
    "...............KKKbccddnndddddddccccaaKK.",
    "..............KKKbccdnnnnddddddccccbaaKK.",
    ".KKK.........KKKbccnnnnnddddddcccccbaaKKK",
    "KKKKK......KKKKbccnnnnddbdddcccccccbaaaKK",
    "KKaKKK....KKKKacddnndddbbbdcccccccbbaaaKK",
    "KKbaKKKKKKKKaacddddZddddbdccccccccbbaaaKK",
    "KKbbaKKKKKKaacddddZZZddddccccccccbbaaaKKK",
    "KKacbbaaaaacddddcZZZZZcccccccccccbbaaaKK.",
    "KKabccbaacdddddcccZZZccbccccccccbbbaaKKK.",
    "KKaabcccdddddccccccZccbbbcccccbbbbbaaKK..",
    "KKaabnnncccccncccccccccbcccccbbbbbaaKKK..",
    "KKaaabnnnnnnnncccccccccccccbbbbbbaaaKK...",
    "KKKaaabnnnnnnccccccbbbbbbbbbbbbbaaaKKK...",
    ".KKKaaabnnnnncccccbbbbbbbbccbbbbaaKKK....",
    "..KKKKaaaaaacccccbbbbbbbbbccbbbaKKKK.....",
    "...KKKKKKKKKcccccaaaaaaaabcccbaaKKK......",
    ".....KKKKKKKccccaaaaaaaaabbccaaaKK.......",
    ".........KKKbcccaaaKKaaaabbccaaaKK.......",
    ".........KKabccaaaK....KabbccaaaKK.......",
    ".........KKabccaaaK....KabbcccaKKK.......",
    ".........KKabccaaaK....KabbbccaKK........",
    ".........KKbbccaaKK....KKbbbccaKKKK......",
    ".........KKbbccaaKK....KKbbbccaaKKKK.....",
    ".........KKbIbIIIIK....KKbbIIaIIIaKK.....",
    ".........KKaIaIIIIaKK..KKaaIIaIIIaKK.....",
    ".........KKaaaaaaaKKK..KKaaaaaaaaaKK.....",
    ".........KKKKKKKKKKK...KKKKKKKKKKKKK.....",
    "..........KKKKKKKKK.....KKKKKKKKKKK......"
  ] };

  const neck = { x: -5, y: -24, rows: [
    "..............KKK.....",
    "............KKKKKK....",
    "..........KKKKKaKKK...",
    ".........KKKKaaaaKKK..",
    "........KKKaaaaaaaKK..",
    "........KKaaaaaaaaKKK.",
    "........KKaaaaaaaaaKKK",
    ".......KKKaaaaacaaaaKK",
    ".......KKaaaacccbaaaKK",
    ".......KKaaccddcbaaaKK",
    ".......KKabddddcbaaaKK",
    ".......KKacddddcnaaaKK",
    ".......KKbcddddcnnaKKK",
    "......KKKbddddccnnaKK.",
    "......KKabddddccnnnKK.",
    "......KKbcddddcbnnnKK.",
    "......KKbcbdddcbnnnKK.",
    ".....KKKbbbbddcnnnnKK.",
    ".....KKbbdbdddcnnnnKKK",
    "....KKKbcdcddccnnnnaKK",
    "....KKdddccddccnnnnaKK",
    "...KddddcccddccnnnnaKK",
    "..ddddddcccddccnnnnaKK",
    "dddddddccccdccnnnnnaKK",
    "dddddddccccdccnnnnnaKK",
    "ddddddccccdcccnnnnaKKK",
    "dddcccccccdcccnnnnaKK.",
    "..cccccccccccnnnnnaKK.",
    ".ccccccccccccnnnnnaKK.",
    ".ccccccZccccnnnnnaKKK.",
    "..ccccZZZcccnnnnnaKK..",
    "..cccccZccccnnnnaKKK..",
    "...cccccccccnnnaKKK...",
    "....cccccccnnnaKKK....",
    "....KcccccnnnaKKK.....",
    "....KKcccnnnaKKK......",
    ".....KKaaaaaKKK.......",
    ".....KKaaaKKKK........",
    ".....KKKKKKKK.........",
    "......KKKKK..........."
  ] };

  const head = { x: 2, y: -27, rows: [
    ".......KKKKKKKKKKK........",
    "......KKKKKKKKKKKKK.......",
    "....KKKKaaaaaaaaaKKK......",
    "...KKKKaaacdddbbbaKKK.....",
    "..KKKaaacdWWWddddbaKKK....",
    "..KKaacdWWWWWdddddaaKK....",
    ".KKKabddWWWdddddddbaKK....",
    ".KKaacdddddddddddddaKKK...",
    ".KKabddddddddddddddbKKKKK.",
    "KKKacdddccccdddddcccaaKKKK",
    "KKabddccccccccccnnnnnnaaKK",
    "KKabbccccccccccnnnnnnnnaKK",
    "KKKabbccccccccnnnnnnQnnaKK",
    ".KKabbpppccccnnnnnnnnnnnKK",
    ".KKKabpppccnnQnnnnnnQnnaKK",
    "..KKKbbbccnnnnQQQQQQnnnaKK",
    "...KKaabbbbnnnnnnnnnnnaKKK",
    "...KKKaaaabbbnnnnnaaaKKKK.",
    "....KKKKKaaaaaaaaKKKKKKK..",
    ".....KKKKKKKKKKKKKKKKK....",
    "........KKKKKKKKKK........"
  ] };

  const eye = { x: 12, y: -20, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KKKKK",
    "KbbbK",
    ".KKK."
  ] };

  const blink = { x: 12, y: -16, rows: [
    "KK..K",
    "KKKK.",
    ".KKK."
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
    const t = frame % 76;
    const reach = pulse(t, 3, 21, 26, 53);
    const x = Math.round(reach * 3);
    const y = Math.round(reach * 2);
    paint(far, 1, 1);
    paint(body);
    bend(neck, (_, v) => Math.max(0, -v) * reach * .19);
    paint(head, x, y - 2);
    paint(t >= 19 && t < 22 ? blink : eye, x, y - 2);
    return canvas;
  };
})();
return brachiosaurus_16bit;
},
function(){
const stegosaurus_16bit = (() => {
  // ステゴサウルス　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", M: "#8e2732", R: "#fa6131",
    P: "#ff7f7d", H: "#783b28", J: "#a64e29", G: "#ffb735",
    I: "#ffda94", F: "#fff2cf", V: "#194139", N: "#277640",
    U: "#63bf46", L: "#c2e958"
  };

  const tail = { x: -28, y: -11, rows: [
    ".KKK..................",
    "KKKKK.................",
    "KKHKKKK....KKK........",
    "KKHFKKKK..KKKKK.......",
    "KKKFFHKKK.KKHKKK..KKK.",
    ".KKHFFHKKKKKIHKK.KKKKK",
    ".KKHFFFHKKKHIHKKKKKVKK",
    ".KKVFFFHKKKIIHKKKKVVKK",
    ".KKVFFFFHKHIIHKKKVVVKK",
    ".KKVHFFFHVHIIHKKVVNVKK",
    ".KKVVFFHHVIIIHKVVNNVKK",
    ".KKKVHUUUHIIIVVNUNNVKK",
    "..KKVNUUUUIIHVUUUUNVKK",
    "..KKKINUUUUUHUUUUUNVKK",
    "..KKIIIUUUUUUUUUUUUKKK",
    ".KKKIIIUUUUUUUUUUUUKK.",
    "KKKIIIIIUUUUUUUUUNVKK.",
    "KKIIIIKKVVUUUUIINNVKK.",
    "KKKKKKKKKKVIIIIIIIIKK.",
    ".KKKKKKKKKKVIIIIIIIKK.",
    ".........KKKKVVIIIIKK.",
    "..........KKKKKKVVVKK.",
    "............KKKKKKKKK.",
    "...............KKKKK.."
  ] };

  const legs = { x: -12, y: 2, rows: [
    "...................KKKK........",
    "..................KKKKKKK......",
    "..................KKVVKKKKK....",
    ".KKKKKKKK.........KKVVVVKKKK...",
    "KKKKKKKKKK........KKVVVVVVKK...",
    "KKVVVVVVKK........KKVVVVVVKK...",
    "KKVVVVVVKK........KKKVVVVVKK...",
    "KKVVVVVVKK.........KKVVVVVKK...",
    "KKVVVVVVKK.........KKVNNNVKK...",
    "KKVVNNNVKK.........KKVNNNVKK...",
    "KKVVNNNVKK.........KKVNNNVKK...",
    "KKKVNNNVKK.........KKVNNNVKKK..",
    ".KKVNNNVKKK........KKVNNNVKKKK.",
    ".KKVNNNVVKKK.......KKKNNNVVVKKK",
    ".KKVNIIIIVKK........KKVVVIIIVKK",
    ".KKVVIIIIVKK........KKVVVIIIVKK",
    ".KKVVVVVVVKK........KKVVVVVVVKK",
    ".KKKKKKKKKKK........KKKKKKKKKKK",
    "..KKKKKKKKK..........KKKKKKKKK."
  ] };

  const plates = { x: -21, y: -24, rows: [
    "......................KKK.....................",
    ".....................KKKKK....................",
    "..............KKK...KKKMKKKK..................",
    ".............KKKKK..KKMRMKKKK.................",
    "...........KKKKMKKKKKKMRRMMKKK................",
    "..........KKKKMRMKKKKMRGGRMMKKK...............",
    ".........KKKMMRGRMKKKMRGGRRMMKK..KKK..........",
    "........KKKMRGGGRMKKMRGGGRRRMKK.KKKKK.........",
    "........KKMRGGGRRRMKMRGGRRRRMKKKKKMKKK........",
    ".....KKKKKMRGGGRRRMMMGGGRRRRMMKKKMRMKKK.......",
    "....KKKKKKMRGGRRRRRMRGGRRRRRMMKMMRRRMKK.......",
    "..KKKKMKKKMRGGRRRRRMRRRRRRRRRMMMMRGRMKKK......",
    ".KKKKMRMKKMRGRRRRRRRRRRRRRRRRMMMRGRRRMKK......",
    "KKKMRRPRMKMRRRRRRRRRRRRRRRRRRMMRRGRRRMKKKK....",
    "KKMRPPRRRMMRRRRRRRMMRRRRRRRRRMMRGRRRRMKKKKK...",
    "KKMRRRRRRMMRRRRRRRMMMRRRRRRRMMRRRRRRMMKKMKKK..",
    "KKKMRRRRRRMMMRRRRRMMMMRRRRRMMMMRRRRRMKKMRMKKK.",
    ".KKMRRRRRRMMMMMMRRMMMMMRRRMMMMMMRRRRMMMRPRMKK.",
    ".KKKMRRRRRMMMMMMMMMMMMMMRMMMMMMMRRRRMMMRPRMKKK",
    "..KKMRRRRRMMMMMMMMMMMMMMMMMMMMMMMRRMMMRPRRRMKK",
    "..KKMMRRRRMMMMMMMMMMMMMMMMMMMMMMMMRMMMRRRRMMKK",
    "..KKKMRRRRMMMMMMMMMMMMMMMMMMMMMMMMMMMRRRRRMKKK",
    "...KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMRRRMMKK.",
    "...KKKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMRRRMMKK.",
    "....KKKKKKKKKKKKMMMMMMMMMMMMMMMMMMMMMMMRMMKKK.",
    "........KKKKKKKKKKKKKKKMMMMMMMMMMMMMMMMMMMKK..",
    "...............KKKKKKKKKKKKKKKMMMMMMMMMMMKKK..",
    "......................KKKKKKKKKKKKKKKMMMMKK...",
    ".............................KKKKKKKKKKKKKK...",
    "....................................KKKKKK...."
  ] };

  const torso = { x: -18, y: -12, rows: [
    "...............KKKKKKK..............",
    "...........KKKKKKKKKKKKKKK..........",
    "..........KKKKKKVVVVVKKKKKKK........",
    "........KKKKVVVVVUUUUNVVVKKKK.......",
    ".......KKKKVVUUUUULLLUUNVVVKKK......",
    "......KKKVVVUULLLLLLLLLLUNVVKKK.....",
    ".....KKKVVULLLLLLLLLLLLUUUUNVKKK....",
    "....KKKVNULLLLLLLLLLLLUUUUUUNVKK....",
    "....KKVVUULLLLLLLLLLLUUUUUUUUVKKK...",
    "...KKKVNULLLLLLLLNLUUUUNUUUUUNVKKK..",
    "...KKVVULLLLLNLUNNNUUUNNNUUUUUVVKKK.",
    "..KKKVNLLLLLNNNUUNUUUNNNNNUUUUNVVKK.",
    "..KKVVULLLUNNNNNUUUUUUNNNUUUUUUVVKK.",
    ".KKKVNLLUUUUNNNUUUUUUUUNUUUUUUUNVKKK",
    ".KKVVUUUUUUUUNUUUUUUNUUUUUUUUUNNVVKK",
    ".KKVNUUUUUUUUUUUUUUNNNUUUUUUUNNNVVKK",
    ".KKVUUUUUUUUUUUUUUUUNUUUUUUUNNNVVVKK",
    ".KKVUUUUUUUUUUUUUUUUUUUUUUUNNNNVVVKK",
    ".KKVNUUUUUUVUUUUNNUUUUUUUUNNNNVVVKKK",
    "KKKVNUUUUUUVUUNIIIIIIIUNNNNNNNVVKKK.",
    "KKVVNUUUUUVUIIIIIIVIINNNNNNNNVVKKK..",
    "KKVVNNUUUUVIIIIIIIVIINNNNNNVVVKKK...",
    "KKVNNNUUNVNIIIIIIIVIUUNNNVVVVKKK....",
    "KKVNNNNNNVVIIIIIIIIVUUNNVVVKKKK.....",
    "KKVNUUNNVVVVVVVVVVVVUUNNVVKKKK......",
    "KKVNUUNNVVKKKKKKKVVVUUUNVVKK........",
    "KKVNUUNVVVK....KKKVNNUUVVKKK........",
    "KKVNUUNVVKK.....KKVNNUUVVKKK........",
    "KKKVUUVVKKK.....KKVVNUUVVKKK........",
    ".KKVUUVVVKK.....KKVVNNNNVVKK........",
    ".KKVVVIIIIK.....KKKVNNNIIIVK........",
    ".KKVIVIIIIK......KKVIIVIIIVKK.......",
    ".KKVVVVVVVV......KKVVVVVVVVKK.......",
    ".KKKKKKKKKKKK....KKKKKKKKKKKK.......",
    "..KKKKKKKKKK......KKKKKKKKKK........"
  ] };

  const head = { x: 4, y: -6, rows: [
    "........KKKKKKKK........",
    ".......KKKKKKKKKK.......",
    ".....KKKKVVVNNVKKKK.....",
    "....KKKKVLLLLLLVKKKK....",
    "...KKUVNLLLLLLLLVVKKK...",
    "..KKUUULLLLLLLLLLVVKKK..",
    "..UUUUULLLUUUUUUUUVVKK..",
    ".UUUUUUULUUUUUUUUUUVKKK.",
    ".UUUUUUUUUUUUUUUUUUUVKK.",
    "KKUUUUUUUUUUUUUUUUKUVKKK",
    "KKUUUUUUUUUUUUUUIIIUUVKK",
    "KKKUUUUPPUUUUIIIIIIIIVKK",
    ".KKUUUUPPUIIIIIIIIIIIVKK",
    ".KKKVVNIIIIIIVVVVVIIVKKK",
    "..KKVVNNIIIIIIIIIIIIVKK.",
    "..KKKVVVNNIIIIIIIIIVKKK.",
    "...KKKKVVVNNNIIIIVVKKK..",
    "....KKKKKVVVVVVVVKKKK...",
    "......KKKKKKKKKKKKKK....",
    "........KKKKKKKKKK......"
  ] };

  const open = { x: 13, y: 0, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJJJK",
    ".KKK."
  ] };

  const shut = { x: 13, y: 3, rows: [
    "KK.KK",
    "KKK..",
    ".KK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const wag = Math.sin(t * Math.PI / 33);
    paint(legs);
    paint(plates);
    tail.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(tail.x + i, tail.y + j - Math.round(wag * Math.max(0, 17 - i) * .25), row[i]);
      }
    });
    paint(torso);
    paint(head);
    paint(t >= 29 && t < 32 ? shut : open);
    return canvas;
  };
})();
return stegosaurus_16bit;
},
function(){
const pteranodon_16bit = (() => {
  // プテラノドン　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", j: "#512535", H: "#783b28",
    J: "#a64e29", O: "#cb7130", T: "#e5964e", G: "#ffb735",
    Y: "#ffe673", I: "#ffda94", F: "#fff2cf"
  };

  const backWing = { x: -15, y: -26, rows: [
    ".......KKKKKK...............",
    "......KKKKKKKKKKK...........",
    "......KKDDDDKKKKKKK.........",
    "......KKKJOOODDDKKKK........",
    ".......KKDJOTTTOODKKK.......",
    ".......KKKJJTTTTTODKKKK.....",
    "........KKDJJJTTTTTDKKKK....",
    "........KKKDJJJOTTTDDDKKK...",
    ".........KKDJJJJJOOODDDKK...",
    ".........KKKHJJJJJJOODDKKK..",
    ".........KKKHHJJJJJJJJDDKK..",
    ".........KKDHHJJJJJJJJDDKK..",
    ".........KKDHHHJJJJJJJHDKKK.",
    "........KKKDHHHHJJJJJJJDDKK.",
    "........KKDDHHHHJJJJJJJDDKK.",
    ".......KKKDDHHHHHJJJJJJDDKKK",
    ".......KKDDHHHHHHJJJJJJHDDKK",
    "......KKKDDHHHHHHHJJJJJHDDKK",
    "......KKDDHHHHHHHHJJJJJJDDKK",
    ".....KKKDHHHHHHHHHHJJJJJDDKK",
    "....KKKDHHHHHHHHHHHHHJJJHDKK",
    "....KKDDHHHHHHHHHHHHHHHHHDKK",
    "...KKKDHHHHHHHHHHHHHHHHHDKKK",
    "...KKDHHHHHHHHHHHHHHHHHDDKK.",
    "..KKKHHHHHHHHHHHHHHHHHDDDKK.",
    ".KKKDHHHHHHHHHHHHHHHHHDDDKK.",
    ".KKDHHHHHHHHHHHHHHHHHDDDKKK.",
    "KKKDDDDHHHHHHHHHHHHHDDKKKK..",
    "KKDDDDDDDDDHHHHHHHHDDKKKK...",
    "KKKKDDDDDDDDDDDHHHDDKKK.....",
    ".KKKKKKDDDDDDDDDDDKKKK......",
    "...KKKKKKKDDDDDDDKKKK.......",
    "......KKKKKKKDDKKKK.........",
    ".........KKKKKKKKK..........",
    "............KKKK............"
  ] };

  const body = { x: -23, y: -12, rows: [
    "............................KKKK.......",
    "...........................KKKKKKK.....",
    "..........................KKKHHKKKKK...",
    ".........................KKKHHHHHKKKK..",
    "........................KKKHHHOHHHHKK..",
    "....................KKKKKKHHOOOOHHHKKK.",
    "................KKKKKKKKKHHOOOOOOHHHKK.",
    "..............KKKKKKKHHHHHOOOOOOOHHHKKK",
    "............KKKKKHHHHHHHOOOOOOOOOOHHHKK",
    "..........KKKKKHHHHHOOOOOOOOOOIIIIIHHKK",
    ".......KKKKKKHHHOOOOOOOOOOOOOIIIIIIHHKK",
    ".....KKKKKKHHHOOOOOOOOOOOOOIIIIIIIHHKKK",
    "....KKKKHHHHHOOOOOOOOOOOOOIIIIIIIIHHKK.",
    "....KKHHHHHHOOOOOOOOOOOOOIIIIIIIIHHKKK.",
    "....KKHHHHOOOOOOOOOOOOOOIIIIIIIIIHHKK..",
    "....KKKHHOOOOOOOOOOOOOIIIIIIIIIIHHKKK..",
    "....KKKHHHOOOOOOOOOOOIIIIIIIIIIIHHKK...",
    "...KKKHHHHHHOOOOOIIIIIIIIIIIIIIHHKKK...",
    "..KKKHHHHHHHIIJJIIIIIIIIIIIIIHHKKKK....",
    ".KKKHHHHHHHJJJJIIIIIIIIIIIIHHKKKKK.....",
    "KKKHHHHHHJJJJJHIIIIIIIHHHHHKKKKK.......",
    "KKHHHHHJJJJJJKKKHHHHHHKKKKKKKK.........",
    "KKKKKKJJJJJJKKKKKKKKKKKKKKKK...........",
    ".KKKKTTTJJJKKK.KKKKKKKK................",
    ".KKKJTTTJJKKK..........................",
    ".KKJJJJKKKKK...........................",
    ".KKKKKKKKKK............................",
    "..KKKKKK..............................."
  ] };

  const crest = { x: -15, y: -21, rows: [
    ".KKKKKKKKKKKKK................",
    "KKKKKKKKKKKKKKKKKK............",
    "KKMMMMMMMMMMMKKKKKKKKK........",
    "KKMRRPPPPPPRMMMMMKKKKKKK......",
    "KKKMMPPPPPPPPPPPMMMMMKKKK.....",
    ".KKMMMMRRRPPPPPPRRRMMMMKKKK...",
    ".KKKMMMMMRRRRRRRRRRRRMMMKKKK..",
    "..KKKKMMMMMRRRRRRRRRRRRMMMKKK.",
    "...KKKKKMMMMMMRRRRRRRRRRRMMKKK",
    ".....KKKKKMMMMMMRRRRRRRRRRMMKK",
    ".......KKKKKMMMMMMRRRRRRRMMKKK",
    ".........KKKKKMMMMMMRRRMMKKKK.",
    "...........KKKKKMMMMMMMMKKKK..",
    ".............KKKKKMMMMMKKK....",
    "...............KKKKKMKKKK.....",
    ".................KKKKKKK......",
    "...................KKK........"
  ] };

  const face = { x: 0, y: -18, rows: [
    "......KKKKK.........",
    ".....KKKKKKKKKK.....",
    "...KKKKHOOKKKKKK....",
    "..KKKKHOOOOOHHKKK...",
    ".KKKHOOIIIITTOHKK...",
    ".KKHOOTTTTTTTTOKKK..",
    ".KKHOOTTTTTTTTOHKKK.",
    "KKKHOTTTTTOOTTTOHKK.",
    "KKHOTTTTTOOOOOOOHKKK",
    "KKHOOOTTOOOOOOOOOHKK",
    "KKHOOOOOOOOFFOOOHHKK",
    "KKHHOOOOOFFFFFFOHHKK",
    "KKHHOPPPFFFFFFFFFKKK",
    "KKHHHPPPFFFFFFFFFKK.",
    "KKHHHFFFFFFFFFFFHKK.",
    "KKKHHHFFFFFFFFFFKKK.",
    ".KKKHHFFFFFFFFFKKK..",
    "..KKKHHHFFFFFHKKK...",
    "...KKKKKKHHHHKKK....",
    "....KKKKKKKKKKK.....",
    "........KKKKKK......"
  ] };

  const beak = { x: 8, y: -12, rows: [
    "......KKK............",
    ".....KKKKKK..........",
    "....KKKHKKKKK........",
    "....KKHHGHKKKK.......",
    "...KKKHGYGHHKKK......",
    "..KKKHYYGGGHHKKK.....",
    "..KKHGGGGHGGHHKKK....",
    ".KKKGGGGGGGGGHHKKK...",
    ".KKHHHOGGGGGGHHHKK...",
    "KKKHIOHHOOGGGGHHKKK..",
    "KKHHHIIOHHOOGGGHHKKK.",
    "KKKHHIIIIOHHOOGGHHKKK",
    ".KKKKHIIIIIOHHOOOHHKK",
    "..KKKKKHHHIIIIHHHHHKK",
    "....KKKKKKHHHHHHHHHKK",
    "......KKKKKKKKKKHHHKK",
    ".........KKKKKKKKKKKK",
    "...............KKKKK."
  ] };

  const frontWing = { x: -27, y: -17, rows: [
    "...............KKKK.............",
    "............KKKKKKKKK...........",
    "...........KKKKKjjKKKKK.........",
    "..........KKKjjHTTOjKKKK........",
    ".........KKKjjTIITTOjjKK........",
    ".......KKKKjTIIIITTTOjKKK.......",
    "......KKKKjIIIIITOOOOjjKK.......",
    ".....KKKjOIIIIOOJOTTOOjKK.......",
    "....KKKjTTIIOOJJJOTTTOjKKK......",
    "...KKKjTTTOOJJJJJJOTTOOjKK......",
    "..KKKjTTOOJJJJJJJJOTTTOjKKK.....",
    "..KKjTOOOJJJHHJJJJJOTTTOjKK.....",
    ".KKKjOOJHHHHHHJJJJJJOTTOjKK.....",
    "KKKjOOHHHHHjjHHJJJJJOTTTOKKK....",
    "KKjOHHHHjjjjjjHHJJJJJOTTOjKK....",
    "KKKHHjjjjjjKKjHHHJJJJOOOOOKKKK..",
    ".KKKjjjKKKKKKKjHHJJJJHOOOOOKKKK.",
    "..KKKKKKKKKKKKKjHHJHHHOOOOOjjKKK",
    "...KKKKK.....KKKjHHHHHHOOOOOjjKK",
    "..............KKKHHHHHHHjjjjjjKK",
    "...............KKKHHHHjjjjjjjjKK",
    "................KKKHjjjjjjjjjKKK",
    ".................KKKjjjjjjjjjKK.",
    "..................KKKKKKKKKKKKK.",
    "...................KKKKKKKKKKK.."
  ] };

  const open = { x: 8, y: -12, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJJJK",
    ".KKK."
  ] };

  const blink = { x: 8, y: -8, rows: [
    "KKKKKK",
    "KKKKKK"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 39, 1, 1);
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
    const flap = (1 - Math.cos(t * Math.PI / 16)) / 2;
    const height = Math.round(-3 * flap);
    tilt(backWing, 0, 1, .27 + .17 * flap, -1, height - 2);
    paint(body, 0, height);
    paint(crest, 0, height - 1);
    paint(face, 0, height);
    paint(t >= 21 && t < 23 ? blink : open, 0, height);
    paint(beak, 0, height);
    tilt(frontWing, -2, 2, .065 - 1.44 * flap, 0, height);
    return canvas;
  };
})();
return pteranodon_16bit;
},
function(){
const ankylosaurus_16bit = (() => {
  // アンキロサウルス　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#3b2335", W: "#fffef6", P: "#ff7f7d",
    j: "#592639", H: "#773431", J: "#a75133", O: "#c57135",
    T: "#e9ac4a", I: "#ffdc85", F: "#fff2cf"
  };

  const feet = { x: -13, y: -1, rows: [
    ".....KKKKK.....................",
    ".KKKKKKKKKK.......KKKK.........",
    "KKKKKKHHHKK......KKKKKKKKK.....",
    "KKHHHHHHHKK......KKHHKKKKKKK...",
    "KKHHHHHHHKK......KKHHHHHHKKKK..",
    "KKKHHHHHHKK......KKKHHHHHHHKK..",
    ".KKHHHHHHKKK......KKHHHHHHHKK..",
    ".KKHHHHHHHKK......KKHHHHHHHKK..",
    ".KKKHHHHHHKK......KKHHHHHHHKK..",
    "..KKHHHHHHKK......KKKHHHHHHKK..",
    "..KKHHHHHHKK.......KKHHHHHHKK..",
    "..KKKHHHHHKK.......KKHHHHHHKKK.",
    "...KKHHHHHKKK......KKHHHHHHHKK.",
    "...KKHIIIIHKKK.....KKKHHIIIIKKK",
    "...KKKIIIIHHKKK.....KKHHIIIIHKK",
    "....KKHHHHHHHKK.....KKHHHHHHHKK",
    "....KKKKKKKKKKK.....KKKKKKKKKKK",
    ".....KKKKKKKKK.......KKKKKKKKK."
  ] };

  const tail = { x: -30, y: -5, rows: [
    "....KKKKK.................",
    "...KKKKKKK................",
    "..KKKHHHKKK...............",
    ".KKKJJJJJKKK..............",
    "KKKOIIIJJJKK..............",
    "KKDOIIIJDJKKKK............",
    "KKDOOOJJDJJKKKK...........",
    "KKDDJJJDDJJHHKKKKKKKKKKKK.",
    "KKDDDDDDJJJOOHKKKKKKKKKKKK",
    "KKKDDDDJJDJTTOHHHHHOOOOOKK",
    ".KKDDHHHDDOTTTTOOOOOOOOOKK",
    ".KKKDDDDDHHOTTTTTOOOOOOOKK",
    "..KKKDDDKKHOOOTTTOOOOOOHKK",
    "...KKKKKKKKHOOOOOOOOOOOKKK",
    "....KKKKKKKKHHHHHOOOOOOKK.",
    "..........KKKKKKKHHHHHHKK.",
    "...........KKKKKKKKKKKKKK.",
    "................KKKKKKKK.."
  ] };

  const body = { x: -17, y: -12, rows: [
    "...........KKKKKKK..................",
    ".........KKKKKKKKKKKKKKK............",
    ".......KKKKKHHHHHKKKKKKKKK..........",
    ".....KKKKKHHHHHHHHHHHHHKKKKK........",
    "...KKKKKHHHHHHHHHHHJJJJHHKKKKK......",
    "..KKKKHHHHHHJJJJJJJJJJJJJHHKKKKK....",
    "..KKHHHHJJJJTTTJJJJJJJJJJJJHHKKKK...",
    ".KKKHHHJJJTTTTTTTTTTTJJJJJJJJHHKK...",
    ".KKHHHHJJTTTTTTTTTTTTTTTJJJJJJHKKK..",
    ".KKHHHJTTTTTTTTTTTTTTTTTJJJJJJHHKK..",
    ".KKHHHTTTTTTTTTTTTTTTTTTTJJJJJHHKK..",
    "KKKHTTTTTTTTTTTTTTTTTTTTTJJJJJHHKKK.",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTJJJJHHHKK.",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTJJJJHHHKK.",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTJJJHHHKKK",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTJJJHHHHKK",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTJJHHHHKK",
    "KKHJTTTTTTTTTTTTTTTTTTTTTTTTJJHHHKKK",
    "KKHJTTTTIIIIIIIIITTJJJTTTTTTTJHHKKK.",
    "KKHJOOTJJIIIIIIIIIJJJJJJJJTTTHHHKK..",
    "KKHJOOJHHHIIIIIIIIJTTJJJJJJHHHHKKK..",
    "KKHHOOJHHHTIIIIIIIITTJJJJHHHHHKKK...",
    "KKHHOOJHHHHHIIIIHHJTTJJHHH..........",
    "KKHHOOHHHK....KHHHJTTTJHHK..........",
    "KKHHOOHHKK....KKKHHJTTJHKK..........",
    "KKHHOOHHKK....KKKHHJTTJHHK..........",
    "KKHIIOFFFK....KKKKHIITFFFK..........",
    "KKKIIHFFFK....K.KKHIIHFFFK..........",
    ".KKHHHHHHH....K.KKHHHHHHHK..........",
    ".KKKKKKKKKKK....KKKKKKKKKK..........",
    "..KKKKKKKKK......KKKKKKKK..........."
  ] };

  const plates = { x: -20, y: -17, rows: [
    "....................KKK...............",
    "...................KjjjK..............",
    "..................KjJJJjK.............",
    ".............KKK.KjOTTJJjK.KKK........",
    "............KjjjKjDOTTJJDjKjjjK.......",
    "...........KjJJJjjDOOOJJDjjJJJjK......",
    ".K........KjOTTJJjDDJJJDDjOTTJJjK.....",
    "KJKK.....KjDOTTJJDjDDDDDjDOTTJJDjK....",
    ".KIJKK..KKjDOOOJJDjjjjDjjDOOOJJjjjK...",
    ".KJIIJKKjjjDDJJJDDjJJJjDjDDJJJjJJJjK..",
    "..KIIIIJJJJjDDDDDjOTTJJjDjjjjjOTTJJjK.",
    "..KJIIIIJTJJjjjDjDOTTJJDjjJJJjOTTJJDjK",
    "...KIIJJJJJjJJJjjDOOOJJDjOTTJJjOOJJDjK",
    "...KJJJTJJjOTTJJjDDJJJDjDOTTJJDjJJDDjK",
    "...KDJJJTJJOTTJJIjjDDDDjjjjOJJDjDDDjDK",
    "...KDDjDTTTJJOJjJIIjDDjjJJJjJDDjDDjDDK",
    "..KDDDDjDTTTJJJOTIIIjjjOTTJJjDjjjjDDK.",
    "...KDDDDjTTTTJJJTTIIIIDOTTJJDjDDDDDK..",
    "....KDDDDDTTJJJJOOIIIIIOOOJJDjDDDDK...",
    "....KDDDDDJJJJJJJJJIIIIIJJJDDjDDDK....",
    ".....KDDDDDDDJJJJDDIIIIIDDDDjDDDK.....",
    "......KKDDDDDDDjDDDjDDDjDDDjDDDK......",
    "........KKKDDDDKjjjKDDDDjjjKKKK.......",
    "...........KKKK.KKK.KKKKKKK..........."
  ] };

  const head = { x: 1, y: -10, rows: [
    "........KKKKKKKK...........",
    "......KKKKKKKKKKKK.........",
    ".....KKKKJJJJJHKKKK........",
    ".....KKJJJTTOJJJHKKKK......",
    ".KKKKKKJJOTTOOJJHHKKKK.....",
    "KKKKKKKJJJOOOJJJHHHHKKK....",
    "KKHHHHKKDJJJJJHDOOOJJKKK...",
    "KKKTTTHHHHDDDDDDJJJJJDKK...",
    ".KKKTTTTTTHDDDTTJJJJJKKK...",
    "..KKKTTTTTHHTTTTTDDDOHKK...",
    "...KKHHTTHHHHTTTTTTTOHKKK..",
    "...KKKHHTHHTTTTTTTTTTOHKKK.",
    "..KKKKHHHTTTTTTTTTTTTOHHKKK",
    ".KKKKKHHTTTTTTTTIIIIIHOHHKK",
    ".KKIIKHHTTTTTTTIIIIIHHHIHKK",
    ".KKKIIIIHPPPOIIIIIIIIHIIIKK",
    "..KKKIIIIPPPIIIHHIIIIIIIHKK",
    "...KKKIIIHOOIIIIIHHHHHHHHKK",
    "....KKKIHHHIIIIIIIIIIIHHKKK",
    ".....KKKKKHHHIIIIIIHHHHKKK.",
    "......KKKKKKHHHHHHHHHKKKK..",
    ".........KKKKKKKKKKKKKKK...",
    "...........KKKKKKKKKKK....."
  ] };

  const open = { x: 14, y: 0, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJJJK",
    ".KKK."
  ] };

  const blink = { x: 14, y: 4, rows: [
    "KKKKKK",
    "KKKKKK"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 34, 1, 1);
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
    const t = frame % 60;
    const swing = pulse(t, 2, 17, 20, 36) - .29 * pulse(t, 34, 41, 43, 51);
    paint(feet);
    tail.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + tail.x;
        const y = j + tail.y + 2 - Math.round(9 * swing * Math.max(0, Math.min(1, (-14 - x) / 8)));
        dot(x + 2, y, row[i]);
      }
    });
    paint(body);
    paint(plates);
    paint(head);
    paint(t >= 38 && t < 41 ? blink : open);
    return canvas;
  };
})();
return ankylosaurus_16bit;
},
function(){
const velociraptor_16bit = (() => {
  // ヴェロキラプトル　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", B: "#3d5078", S: "#698db0",
    A: "#94d9e7", C: "#c5ffff", W: "#fffef6", P: "#ff7f7d",
    O: "#cb7130", T: "#e5964e", I: "#ffda94", F: "#fff2cf",
    a: "#262441"
  };

  const farLeg = { x: -3, y: 0, rows: [
    ".KKKK................",
    "KKKKKKKKK............",
    "KKaaKKKKKKK..........",
    "KKaaaaaaKKKK.........",
    "KKaBBBaaaaKKK........",
    "KKaBBBBBBaaKK........",
    "KKaBBBBBBBaKKK.......",
    "KKaaBBBBBBaaKK.......",
    "KKaaBBBBBBBaKK.......",
    "KKaaBBBBBBaKKK.......",
    "KKaaBBBBBaKKK........",
    "KKaaBBBaaKKK.........",
    "KKKaaBSSKKK..........",
    ".KKaaBSSSKK..........",
    ".KKKaBBSSKKK.........",
    "..KKaaBSSSKK.........",
    "..KKKaBBSSKKK........",
    "...KKaaBSSSKKKKKKKK..",
    "...KKKaaBSSaKKKKKKKK.",
    "....KKKaBSSBBaaaaaKKK",
    ".....KKaaBBTTBIIIIaKK",
    ".....KKKaaaTTaIIIIaKK",
    "......KKKaaaaaaaaaKKK",
    ".......KKKKKKKKKKKKK.",
    "........KKKKKKKKKKK.."
  ] };

  const body = { x: -28, y: -14, rows: [
    "..................................KKKK.......",
    ".................................KKKKKKKKK...",
    "................................KKKaaKKKKKKK.",
    "................................KKaaaaaaaKKKK",
    "...............................KKKaaaSaaaaaKK",
    "...............................KKaaBSSaaaaaKK",
    "..............................KKKaBBSSSaaaaKK",
    ".............................KKKaaBSSSSBaaaKK",
    "........................KKKKKKKaaBBSSSSFBBKKK",
    "......................KKKKKKKKKaBBSSSSBFFFKK.",
    ".....................KKKKaaaaaaaBBSSSBFFFFKK.",
    "...................KKKKaaAAASSSSSSSSSBFFFaKK.",
    ".................KKKKKaaAAASSDDSSSSSBFFFFKKK.",
    "..............KKKKKKaaSDDAASSDDDSSSBBFFFaKK..",
    ".KKKKKK...KKKKKKKKaaaAADDDSSSSDDSSBBFFFFKKK..",
    "KKKKKKKKKKKKKKKaaaDDAAAADDSSSSDDSBBBFFFaKK...",
    "KKaaaaKKKKKaaaaAAADDDAASDDSSSSSSBBBFFFFKKK...",
    "KKKaBBBaaaaaAAAAAAADDDSSSSSSSSSBBFFFFFKKK....",
    ".KKKaBSSSSAAAAAAAABSDDSSSSSBBBBBFFFFFaKK.....",
    "..KKKaBBSSSBBBBBBBBBBBBBBBBBBBFFFFFFaKKK.....",
    "...KKKaaBBBBBaaaaaaaBBBBBBBBBFFFFFFaKKK......",
    "....KKKaaaaaaaaaaaaaaaaaaaBBBFFFFaKKKK.......",
    ".....KKKKKKKKKKKKKKKaaaaaaaaFFaKKKKKK........",
    "......KKKKKKKKKKKKKKKKKKaaaaKKKKKKK..........",
    "...................KKKKKKKKKKKKK.............",
    ".......................KKKKKK................"
  ] };

  const leg = { x: -14, y: -1, rows: [
    ".......KKKKK........",
    "...KKKKKKKKKK.......",
    "..KKKKSSSSaKKK......",
    "..KKaaSSSSSBKKK.....",
    "..KKaSAAAAASaKKK....",
    "..KKaSAAAAASBaKK....",
    "..KKaSSSSSSSSaKKK...",
    "..KKKSSSSSSSSBaKKK..",
    "...KKSSSSSSSBBaaKK..",
    "...KKSSSSSSSBBaKKK..",
    "..KKKaSSSSSBBaaKK...",
    ".KKKKBSSSSBBBaKKK...",
    "KKKaBBSSBBBBaaKK....",
    "KKaBBBBBBBaaaKKK....",
    "KKaBSSBaaaaKKKKKK...",
    "KKaBSSSaaKKKKAASSK..",
    "KKaBBSSaKKKDACSAADK.",
    "KKaaBSSSaKDACSSDDAKK",
    "KKKaBBSSaKDCSSDKKDDK",
    ".KKaaBSSSKDSSSKKKKKK",
    ".KKKaaBSKDSSSKKKKKKK",
    "..KKaaaSKDSSSKKKKK..",
    "..KKKaaBKKKKKKaKKKK.",
    "...KKaaaBIIIKKIaaKK.",
    "...KKKaaaaaIIIIaaKK.",
    "....KKaaaaaaaaaKKKK.",
    "....KKKKKKKKKKKKKK..",
    ".....KKKKKKKKKKK...."
  ] };

  const head = { x: -3, y: -25, rows: [
    ".........KKKK.................",
    "........KKKKKKKKK.............",
    "...KKKKKKKaaKKKKKKK...........",
    "..KKKKKKKKaaBBaaKKKK..........",
    "..KKaaaaKKKSSSSBaaKKK.........",
    "..KKKaaaaaaSSSSSSSaKKK........",
    "...KKaBBBBaaaBSSSSBaKK........",
    ".KKKKKCCSBBCBSAAABBaKKKK......",
    "KKKKKKAACCCCCCAAAAABaKKKKK....",
    "KKaaaaaAAACCCAAAAAAAaaaKKKKK..",
    "KKKaaaaAAACCASSSSSSSBBaaaKKKK.",
    ".KKKaBBBACAASSSSSSSSBBBBaaaKK.",
    "..KKaBBBAAASSSSSSSSSSSSSDSaKKK",
    "..KKKaBBBASSSSSSSSSSSSSSSSaaKK",
    "...KKKBSSSSSSSSSSSSSSSSDDDIaKK",
    "....KKaBSPPPSSSSSIIDDWDIIIBKKK",
    "....KKaBBPPPSSSIDDDWWWIIIIaKK.",
    "....KKKaBBSSSIIIIIIIWIIIIaKKK.",
    ".....KKaaBBIIIIIIIIIWIaaaKKK..",
    ".....KKaaaaBIIIIIaaaKKKKKKK...",
    ".....KKKaaaaaIIKKKKKKKKKKK....",
    "......KKKKaaaKKKKKKKK.........",
    ".......KKKKKKKKK..............",
    ".........KKKKK................"
  ] };

  const open = { x: 10, y: -16, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KKKKK",
    "KOOOK",
    ".KKK."
  ] };

  const blink = { x: 10, y: -13, rows: [
    "KK..K",
    "KKKK.",
    ".KKK."
  ] };

  const arm = { x: 0, y: -2, rows: [
    "...KKKK................",
    "..KKKKKKK..............",
    "..KKAAKKKK.............",
    "..KKAAAAKKKK.KKKKK.....",
    "..KKBAAAAKKKKKKKKKKK...",
    "..KKSAAAAAaKKKaaaKKKK..",
    ".KKKSAAAAASaaaSSBaaKKK.",
    ".KKaSSSSAAASSSSBBBaaKK.",
    ".KKBBBSSSSSSSBBBBBIIKKK",
    "KKKBBBaBBBBBaaaIIaIIaKK",
    "KKaaaaBBBaaaaKKIIaKaaKK",
    "KKaaKKBaaaKKKKKaaKKKKKK",
    "KKKKKKaaaKKKKKKKaKKKKK.",
    ".KKKKKaKKKK...KKKKK....",
    "....KKKKKK.....KKK.....",
    ".....KKK..............."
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
    const t = frame % 52;
    const lean = pulse(t, 3, 17, 20, 36);
    const fold = pulse(t, 9, 20, 26, 44);
    paint(farLeg);
    paint(body);
    paint(leg);
    const x = Math.round(3 * lean);
    const y = Math.round(2 * lean);
    paint(head, x, y);
    paint(t >= 19 && t < 22 ? blink : open, x, y);
    tilt(arm, 5, 1, .47 * fold, -Math.round(fold * 2));
    return canvas;
  };
})();
return velociraptor_16bit;
},
function(){
const plesiosaurus_16bit = (() => {
  // プレシオサウルス　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#30275d", A: "#b7c7e0", C: "#dfeefa",
    W: "#fffef6", a: "#29224b", c: "#198be8", g: "#5345a4",
    h: "#7674e5", i: "#adaaff", u: "#ffced5"
  };

  const farHind = { x: -21, y: -13, rows: [
    ".KKKK............",
    "KKKKKKKK.........",
    "KKDDKKKKKK.......",
    "KKDggDDKKKK......",
    "KKKDgggDDKKK.....",
    ".KKDghhggDKKK....",
    ".KKKDhhhgDDKKK...",
    "..KKDghhhgDDKK...",
    "..KKKDghhhDDKKK..",
    "...KKDgghhgDDKKK.",
    "...KKKgggggDDDKK.",
    "....KKggggggDDKK.",
    "...KKKggggggDDKK.",
    "...KKDggggggDDKKK",
    "...KKgggggggDDDKK",
    "..KKKggggggggDDKK",
    "..KKDggggggggDDKK",
    "..KKDggggggggDDKK",
    ".KKKDDDDDDDDDKKKK",
    ".KKDDDDDDKKKKKKK.",
    ".KKDDKKKKKKKKK...",
    ".KKKKKKKKK.......",
    "..KKKK..........."
  ] };

  const farFore = { x: -16, y: -18, rows: [
    ".KKKKK.................",
    "KKKKKKKKK..............",
    "KKDDDKKKKKK............",
    "KKKDhDDDKKKK...........",
    ".KKDghDDDDKKK..........",
    ".KKKDhhhgDDKKKK........",
    "..KKDghhhggDKKKK.......",
    "..KKKDghhhggDDKKK......",
    "...KKKDhhhhgDDDKKK.....",
    "....KKDghhhggDDDKK.....",
    "....KKKDghhhggDDKKK....",
    ".....KKDgghhggDDDKK....",
    ".....KKKDgghhggDDKKK...",
    "......KKDggghgggDDKKK..",
    "......KKDggggggggDDKK..",
    "......KKKDggggggggDKKK.",
    ".......KKDggggggggDDKK.",
    ".......KKDDggggggggDKKK",
    ".......KKDDgggggggggDKK",
    ".......KKKDgggggggDKKKK",
    "........KKDDggggKKKKKK.",
    "........KKDDggKKKKKK...",
    "........KKKKKKKKK......",
    ".........KKKKKK........"
  ] };

  const body = { x: -27, y: -3, rows: [
    "......................KKKKKKK.......",
    ".................KKKKKKKKKKKKKKK....",
    "................KKKKKKKagggaKKKKK...",
    "..............KKKKahhhiiiihhhaaKKK..",
    ".............KKKKgiiiiiiihhhhhgaKK..",
    "............KKKahiiiiiiihhhhhhhgKKK.",
    ".KKKKKK...KKKKahiiiiiihghhhhhhhhaKK.",
    "KKKKKKKKKKKKKaiiiiigihggghhhhhhhgKKK",
    "KKaaaaKKKKKahiiiiiggghhghhhhhhhhgaKK",
    "KKaggggaaahhiiighggggghhhhhhhhhhgCKK",
    "KKKaggghhhhhhhggghggghhhhhhhhhhCCCKK",
    ".KKaagggggghhhhghhhghhhhhhhhhCCCCKKK",
    ".KKKaaCCCCCCCCgghhhhhhhhhhCCCCCCCKK.",
    "..KKaaaaCCCCCCCCCCgghhCCCCCCCCCCKKK.",
    "..KKKKKaaaaCCCCCCCCCCCCCCCCCCCCCKK..",
    "...KKKKKKKKKaaCCCCCCCCCCCCCCCCCKKK..",
    "......KKKKKKKKaaaCCCCCCCCCCCCKKKK...",
    "...........KKKKKaaaaaaCCCCCaKKKK....",
    ".............KKKKKKKKKKKKKKKKK......",
    "...............KKKKKKKKKKKKKK......."
  ] };

  const neck = { x: -10, y: -21, rows: [
    ".................KKKKKK........",
    "...............KKKKKKKKKKKKK...",
    ".............KKKKKaaaaKKKKKKK..",
    "............KKKKaaaggaaaaaaKK..",
    "...........KKKaaggghhhhaaaaKKK.",
    "...........KKaghiiiihhaaaaaaKK.",
    "..........KKKahiiiiihhaaaaaaKKK",
    "..........KKaghiiiihhggaaaaaaKK",
    "..........KKahiiiiihhggaaaaaaKK",
    ".........KKKhiiiiihhggggaaaaKKK",
    ".........KKagiiiiihhgggAaaKKKK.",
    ".........KKaghiiihhggAAAKKKKK..",
    ".........KKKagiiihhgAAAAKKK....",
    "..........KKagiiihhgAAAKKK.....",
    "..........KKKagiihhgAAAKK......",
    "...........KKagiiihgCAAKK......",
    "...........KKagiiihgCAAKK......",
    "...........KKagiiihgCAAKK......",
    "...........KKagiiihCCAAKK......",
    "...........KKaiiiihCCCKKK......",
    "........iiiKKaiiiihCCCKK.......",
    "....iiiiiiKhhhiiihhCCCKK.......",
    "..iiiiiiihhhhhhhihhCCCKK.......",
    "iiiiiiiihhhhhhhhihCCCCKK.......",
    "..hhhhghhhhhhhhihhCCCCKK.......",
    ".hhhhggghhhhhhhihhCCCaKK.......",
    ".hghhhghhhhhhhhhhCCCCKKK.......",
    ".gghhhhhhhhhhhhhCCCCAKK........",
    ".hghhhhhhhhhhhhACCCCaKK........",
    ".hhhhhhhhhhhhhgCCCCAKKK........",
    ".hhhhhhhhhhhhgCCCCCaKK.........",
    "..CCCChhhCCCCCCCCCaKKK.........",
    ".CCCCCCCCCCCCCCCAKKKK..........",
    ".CCCCCCCCCCCCCAAKKKK...........",
    "...CCCCCCCCCCAAKKK.............",
    "....KKaaaaaaaKKKK..............",
    "....KKKKKKKKKKKK...............",
    ".....KKKKKKKKK................."
  ] };

  const face = { x: 3, y: -24, rows: [
    "........KKKKKK............",
    "....KKKKKKKKKKKK..........",
    "...KKKKKKaahhKKKKK........",
    "...KKaahhWWiihaKKKK.......",
    "..KKKhhWWiiiiihaaKKK......",
    "..KKahhiiiiiiiihaaKKK.....",
    ".KKKahiiiiiiiiiigaKKKKK...",
    ".KKahhiiihhhhhhhhgaaKKKK..",
    "KKKahiihhhhhhhhhhhggaaKKK.",
    "KKaghhhhhhhhhhhhhhhgDggKK.",
    "KKKahhhhhhhhhhhhhCCCCggKKK",
    ".KKaahuuuhhhhCCCCCCCCCCaKK",
    ".KKKahuuuhhCCDCCCCCCCCaaKK",
    "..KKaahhCCCCCCDDDDDDCCaKKK",
    "..KKKaagCChCCCCCCCCCCaaKK.",
    "...KKKKKaaaaaaCCCCaaaaKKK.",
    "....KKKKKKKKaaaaaaKKKKKK..",
    ".......KKKKKKKKKKKKKKKK...",
    "...........KKKKKKKK......."
  ] };

  const eye = { x: 13, y: -19, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KKKKK",
    "KcccK",
    ".KKK."
  ] };

  const lid = { x: 13, y: -15, rows: [
    "KK..K",
    "KKKK.",
    ".KKK."
  ] };

  const rear = { x: -25, y: 5, rows: [
    "............KKKKK.",
    ".........KKKKKKKKK",
    "........KKKKKaaaKK",
    "......KKKKaaaggaKK",
    ".....KKKKaaiihhKKK",
    "....KKKaagiiihaKK.",
    "...KKKagiiiihgaKK.",
    "...KKaaiiiihgaaKK.",
    "..KKKaiiihhggaKKK.",
    "..KKaaiihhggaaKK..",
    ".KKKaghhhgaaaKKK..",
    ".KKaahhhgaaKKKK...",
    "KKKaghhaaaKKKK....",
    "KKaahaaaaKKK......",
    "KKaaaaaKKKK.......",
    "KKKKKKKKKK........",
    ".KKKKKKK.........."
  ] };

  const front = { x: -13, y: 5, rows: [
    ".............KKKKK.",
    "............KKKKKKK",
    ".........KKKKKhaaKK",
    ".......KKKKKKhhgaKK",
    "......KKKKahhhggaKK",
    "......KKaaiihhggaKK",
    ".....KKKaiiihhggaKK",
    ".....KKagiihhgggaKK",
    "....KKKaiiihhgggaKK",
    "....KKahiihhgggaaKK",
    "...KKKgiiihgggaaKKK",
    "...KKahiihhgggaKKK.",
    "..KKKghhhhgggaaKK..",
    "..KKahhhhgggaaKKK..",
    ".KKKahhhgggaaKKK...",
    ".KKahhhgggaaKKK....",
    "KKKahgggaaKKKK.....",
    "KKaaggaaKKKKK......",
    "KKaaaaKKKKK........",
    "KKKKKKKKK..........",
    ".KKKKKK............"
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
    const t = frame % 64;
    const wave = Math.sin(t * Math.PI / 32);
    const paddle = Math.sin((t - 7) * Math.PI / 32);
    const dy = Math.round(1.5 * wave);
    tilt(farHind, -13, 6, .24 * paddle - .17, -1, 3);
    tilt(farFore, -2, 4, .17 * wave + .16, 0, 2);
    paint(body);
    bend(neck, (_, y) => Math.max(0, -y) * .11 * paddle);
    paint(face, Math.round(2 * paddle), dy);
    paint(t >= 39 && t < 42 ? lid : eye, Math.round(2 * paddle), dy);
    tilt(rear, -13, 10, .19 * paddle, -1, 2);
    tilt(front, 0, 9, .26 * wave, 1, 1);
    return canvas;
  };
})();
return plesiosaurus_16bit;
},
function(){
const mammoth_16bit = (() => {
  // マンモス　12fps・74コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", j: "#49202a", H: "#732c20",
    J: "#a74626", O: "#cf672b", T: "#ef9845", I: "#ffda94",
    F: "#fff2cf", p: "#ff84a9"
  };

  const farLeg = { x: -18, y: -2, rows: [
    ".KKKKK............................",
    "KKKKKKKKKK........................",
    "KKjjjKKKKKKKK.....................",
    "KKjjjjjjjKKKKK....................",
    "KKjjjjjjjjjjKK....................",
    "KKjjjjjjjjjjKK....................",
    "KKjjjjjjjjjjKK....................",
    "KKjjjjjjjjjjKK.........KKKKKKK....",
    "KKjjjjjjjjjjKK...KKKKKKKKKKKKKK...",
    "KKjjjjjjjjjjKK..KKKKKKKKjjjjjKK...",
    "KKjjjjjjjjjjKK..KKjjjjjjjjjjjKK...",
    "KKjjjjjjjjjjKK..KKjjjjjjjjjjjKK...",
    "KKjjjjjjjjjjKK..KKKjjjHHHjjjjKK...",
    "KKjjjjjjHHHjKK...KKjjjHHHHHHjKK...",
    "KKjjjHHHHHHjKK...KKjjjHHHHHHjKK...",
    "KKjjjHHHHHHjKK...KKKjjjHHHHHjKK...",
    "KKKjjHHHHHHjKKK...KKjjjHHHHHjKK...",
    ".KKjHHHHHHHjjKK...KKjjjHHHHjjKKK..",
    ".KKKHHHHHHHjjKKK..KKKjjHHHHjjjKKK.",
    "..KKHHHIIIIIjjKK...KKjjjHHHjjjjKKK",
    "..KKjjjIIIIIjjKK...KKjjjHHIIIIIjKK",
    "..KKKjjIIIIIjKKK...KKKjjHjIIIIIjKK",
    "...KKjjjjjjjjKK.....KKjjjjjjjjjKKK",
    "...KKKKKKKKKKKK.....KKKKKKKKKKKKK.",
    "....KKKKKKKKKK.......KKKKKKKKKKK.."
  ] };

  const body = { x: -28, y: -19, rows: [
    "..................KKKKKKK.................",
    "................KKKKKKKKKKKKKK............",
    "..............KKKKKjjjjjKKKKKKKK..........",
    "............KKKKKjjjHHHHjjjjjKKKK.........",
    "..........KKKKKjjjHJJJJJJJJHjjjKKK........",
    ".........KKKKjjjHOOOJJJJJJJJHHjjKKKK......",
    "........KKKjjjHOOOOOOOOJJJJJJHHHjKKKK.....",
    "........KKjjHOOOOOOOOOJJJJJJJJHHHHjKKK....",
    ".......KKKjHOOTTOOOOJJJJJJJJJJJHHHHHKKK...",
    "......KKKjjOOTTTOOJJJJJJJJJJJJJJHHHHjKK...",
    "......KKjjOTTTTOOOJJJJJJJJJJJJJJHHHHjKKK..",
    ".....KKKjOTTTTOOOOOJJJJJJJJJJJJJHHHHjjKKK.",
    ".....KKjJOTTOOOOOOOJJJJJJJJJJJJJHHHHjjjKK.",
    ".....KKjJOOOOOOOOOJJJJJJJJJJJJJJHHHHjjjKKK",
    ".....KKHOOOOJJOOOJJJJHJJJJJJJJJJHHHHjjjjKK",
    "....KKKHOOOJJJOJJJJJHHJJJJJJJJJJHHHHjjjjKK",
    "....KKjHOOOJJJJJJJJJHHJJJJJJJJJJHHHHjjjjKK",
    "....KKjHOOOOJJJJJJJHHHJJJJJJJJJJJHHHjjjjKK",
    "....KKjOOJOOJJJJJJJHHHJJJJJJJJJJJHHHjjjKKK",
    "...KKKjOJOOOJJJJJJHHHJJJJJJJJJJJJHHHjjjKK.",
    "...KKjjJJOOJJJJJJJHHHJJJJJJJJJJJJHHHjjjKK.",
    "..KKKjHJOOOJJJJJJHHHHJJJJJJJJJJJJHHHjjjKK.",
    ".KKKjjHJOOJJJJJJJHHHHJJJJJJJJJJJJHHHjjjKK.",
    ".KKjjjHJOOJJJJJJHHHHHJJJJJJJJJJJJHHHjjjKK.",
    ".KKjjjHJJJJJJJJJHHHHJJJJJJJJJJJJJHHHjjKKK.",
    ".KKjjjHHHJJJJJJHHHJJJJJJJJJJJJJJHHHHjjKK..",
    "KKKjjKHHHHHJJJJHJJJJJHJJJJJJJJJHHHHHjjKK..",
    "KKjjjjHHHHHJJJHHJJJJHHJJJJJJJHHHHHHjjjKK..",
    "KKjjjjHHHHHjJJHHJJHHHJJJJJJJHHHHHHHjjKKK..",
    "KKjjjjjHHjjjJHHHJHHHHJJJJJJJHHHHHHjjKKK...",
    "KKKKKjjHjjjjHHHHjHHHHJJHJJJJHHHHHjjjKK....",
    ".KKKjjjHjjjjjHHjjHHHHHHHHJJJHHHHjjjKKK....",
    "..KKjjjHjjjjjjjjjKHHHjHJJHJJHHHHjK........",
    "..KKKKjjjjjjjjjjKKHjjjjJJHHJHHHjjK........",
    "...KKKjjjjjjjjKKKKKKKjjJJHHHHHHKKK........",
    "...KKjHjjjjjjjK......jjJJHHHHHHKKK........",
    "...KKjJJjjjjjKK......jjJJJHHHHHKKK........",
    "...KKjJJHjjjjKK......KjHJJHHHHjKKK........",
    "...KKjJJHjjjKKK......KjjJJHHHHjKKK........",
    "...KKjJJHjjjjKK......KjjJJHHHHjKKK........",
    "...KKjJJjIIIIKK......KjjJJHHIIIIKK........",
    "...KKjTTjIIIIjKK....KKKjTTTjIIIIjKK.......",
    "...KKjTTjIIIIjKK.....KKjTTTjIIIIjKK.......",
    "...KKjjjjjjjjKKK.....KKjjjjjjjjjKKK.......",
    "...KKKKKKKKKKKK......KKKKKKKKKKKKK........",
    "....KKKKKKKKKK........KKKKKKKKKKK........."
  ] };

  const farTusk = { x: 11, y: 2, rows: [
    ".............KKK.",
    "............KKKKK",
    "...........KKKOKK",
    "...........KKOOKK",
    "..........KKKIOKK",
    ".........KKKIIOKK",
    ".KKKKK..KKKIIIOKK",
    "KKKKKKKKKKKIIIOKK",
    "KKOOOKKKKOIIIOOKK",
    "KKOOIIIIIIIIIOOKK",
    "KKOOOIIIIIIIOOKKK",
    "KKKOOOIIIIIOOKKK.",
    ".KKOOOOOOOOOKKK..",
    ".KKOOOOOOOOKKK...",
    ".KKKKKKKKKKKK....",
    "..KKKKKKKKKK....."
  ] };

  const head = { x: -13, y: -27, rows: [
    "................KKK.................",
    "..............KKKKKK................",
    "............KKKKKjKKK...............",
    "......KKKKKKKKKjjOjKKKKKKKK.........",
    ".....KKKKKKKKjjjOTOjKKKKKKKK........",
    ".....KKjjjjjjjOOTTTOjjjjjjKKK.......",
    ".....KKKjjjjjOOTIITTTOOOOOjKKK......",
    "....KKKKjjOOOOIIIITTTTTTTTOjKKK.....",
    "...KKKKOTTTTTIIIITTTTTTTTTTOjKKK....",
    "..KKKjjjOTTTTIITTTTTTOOTTTTOjjKKK...",
    "..KKjjjHOOTTTTTTOOOTTOOOOOTTOjjKK...",
    ".KKKjjjHHOOOTTOOOOOTOOOOOOOOOJjKKK..",
    ".KKjjjHHHOOOOOOOOOOOOOOOOOOOOOjjKK..",
    ".KKjjjHHHHOOOOOOOOOOOOOOOOOOOOHjKK..",
    "KKKjjHHHHHJOOOOOOOOOOJJOOOJOOOOjKKK.",
    "KKjjjHHHHHJJOOJJJOOJJJJOOJJJJOOjjKK.",
    "KKjjjHHHHHJJJJJJJOJJJJJOJJJJJJJHjKK.",
    "KKjjjHHHHHJJJJJJJJJJJJJJJJJJJJJHjKKK",
    "KKKjjHHHHHJJJJJJJJJJJJJJJJJJJJJHjjKK",
    ".KKjjHHHHHJJJJJJJJJJJJJJJJJJJJJHHjKK",
    ".KKjjHHHHHJJJJJJJJJJJJJJJJJJJJHHHjKK",
    ".KKKjjHHHHJJJJJJJJJJJJJJJJJJJJHHHjKK",
    "..KKjjHHHJJJJJJJJJJJJJJJJJJJJJHHHjKK",
    "..KKjjHHHJJJJJJJJJJJJJJJJJJJJHHHHjKK",
    "..KKKjHHHJJJJJJJJJJJJJJJJJJJJHHHHjKK",
    "...KKjHHHJJJJJJJJJJJJJJJJJJJHHHHjKKK",
    "...KKjHHHJJJJJJJJJJJJJJJJJJHHHHHjKK.",
    "...KKKHHHJJJJJJJpppppJJJJJHHHHHHjKK.",
    "....KKHHHJJJJJJJpppppJJJJHHHHHHHjKK.",
    "....KKHHHJJJJJJJJJJJJJJJHHHHHHHjjKK.",
    "....KKjHHHHJJJJJJJJJJJJHHHHHHHjjjKK.",
    "....KKKHHHHHHJJJJJJJJHHHHHHHHHjjKKK.",
    ".....KKjHHHHHHHJJJHHHHHHHHHHHjjjKK..",
    ".....KKjHHHHHHHHHHHHHHHHHHHHjjjKKK..",
    ".....KKjjHHHHjjHHHHHHHHHHHjjjjjKK...",
    ".....KKKjHHjjjjHHHHHHHjjjjjjjjKKK...",
    "......KKjjjjjjjjHHHHjjjjjjjjKKKK....",
    "......KKjjjjKKKjHHjjjjjjKKKKKKK.....",
    "......KKKKKKKKKjjjjjjKKKKKKKK.......",
    ".......KKKKKKKKKjjKKKKKKK...........",
    "..............KKKKKKKK..............",
    "...............KKKK................."
  ] };

  const ear = { x: -17, y: -14, rows: [
    ".....KKKK........",
    "....KjjjjKKKK....",
    "...KjHHHHjjjjK...",
    "..KjHHHJOOOHHK...",
    "..KjHOOOOOOJJjK..",
    ".KjJJOOOOJJJJjK..",
    "KjjHJJJJJJJJJjjK.",
    "KjHHJJJJJJJJJjjK.",
    ".KHHHJJJJJJJJjjjK",
    ".KjHHHJJJJJJJHjjK",
    ".KjHHHJJJJJJJHjjK",
    ".KjjHHHJJJJJJHjjK",
    "..KjHHHJJJJJJHjK.",
    "..KjjHJJJJJJJHjK.",
    "..KjjHHJJJJJHHjK.",
    "...KjjHHHJHHHjjK.",
    "....KjjHHHHHjjK..",
    ".....KjjjHjjjjK..",
    "......KjjjjjKK...",
    ".......KjjKK.....",
    "........KK......."
  ] };

  const eye = { x: 7, y: -9, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KKKKKK",
    "KOOOOK",
    ".KKKK."
  ] };

  const blink = { x: 7, y: -5, rows: [
    "KKK..KK",
    "KKKKKKK",
    "..KKKK."
  ] };

  const trunk = { x: 13, y: -7, rows: [
    ".KKKKKK......",
    "KjjjjjjK.....",
    "KHJJJJHjK....",
    "KHOOJJHjK....",
    "KHOOJJHHjK...",
    "KjOOJJHHjK...",
    "KjOOJJHHjK...",
    "KjOHHHHHjK...",
    "KjOOJJHHjK...",
    "KjOOJJHHjK...",
    "KjOOJJHHjK...",
    "KjOOHHHHjK...",
    "KjOOOOHHjK...",
    "KjOOOOHHjK...",
    "KjjHOOHHjK...",
    ".KjHOHHHjK...",
    ".KjHOOOHjK...",
    ".KjjJOOHjK...",
    ".KjjHOOHjjK..",
    "..KjHOOJHjK..",
    "..KjHOOJHHjK.",
    "..KjjHHHHHjK.",
    "...KjjHHHHHjK",
    "....KjjHHHjjK",
    ".....KjjHjjK.",
    "......KjjjjK.",
    ".......KKKK.."
  ] };

  const nearTusk = { x: 2, y: 3, rows: [
    ".......................K.",
    "......................KFK",
    "..KK.................KFFK",
    ".KFHKK...............KFFK",
    ".KTFHHK.............KFFHK",
    ".KTFWWHK...........KHFFHK",
    "KHHTWWWHK..........KFFFHK",
    ".KHTFWWWHK.......KKFFFTHK",
    ".KHTTFWWWFKKKKKKKFFFFTHK.",
    "..KHTFFWWWFFFFFFFFFFFTK..",
    "..KHHTFFWWFFFFFFFFFFTHK..",
    "...KHHTTFFFFFFFFFFFTHK...",
    "....KHHTTTFFFFFTTTTHK....",
    ".....KKHHTTTTTTTTHHK.....",
    ".......KKHHHTTTHHKK......",
    ".........KKKHHHKK........",
    "............KKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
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
    const t = frame % 74;
    const raise = pulse(t, 2, 19, 25, 49);
    paint(farLeg);
    paint(body);
    paint(farTusk, 3, -8);
    paint(head);
    paint(ear);
    paint(t >= 43 && t < 46 ? blink : eye);
    paint(trunk);
    const dx = Math.round(raise * 4);
    const dy = Math.round(raise * 10);
    for (const [width, color] of [[8, "K"], [6, "H"], [4, "J"]]) {
      stroke(19, 12, 21, 18, width, color);
      stroke(21, 18, 23 + Math.round(dx * .42), 20 - Math.round(dy * .36), width, color);
      stroke(23 + Math.round(dx * .42), 20 - Math.round(dy * .36), 22 + dx, 20 - dy, width, color);
    }
    disk(22 + dx, 20 - dy, 3, "H");
    disk(22 + dx, 19 - dy, 2, "O");
    span(21 + dx, 18 - dy, 3, "j");
    span(21 + dx, 19 - dy, 3, "j");
    dot(20 + dx, 20 - dy, "T");
    paint(nearTusk, -2, 0);
    return canvas;
  };
})();
return mammoth_16bit;
},
function(){
const sabertooth_16bit = (() => {
  // サーベルタイガー　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", P: "#ff7f7d",
    j: "#512535", H: "#7f3b22", J: "#b85721", O: "#e2862c",
    T: "#ffbd4d", I: "#ffdf93", F: "#ffefca", s: "#ff9462"
  };

  const far = { x: -16, y: 0, rows: [
    "...............KKKKKKK..............",
    "..............KKKKKKKKKKKKKK........",
    "..............KKHHHHHKKKKKKKK.......",
    ".KKKKKKKKKK...KKHHHHHHHHHHHKK.......",
    "KKKKKKKKKKKK..KKKHHHHHHHHHHKK.......",
    "KKHHHHHHHHKK...KKHHHHHHHHHHKK.......",
    "KKHHHHHHHHKKK..KKKHHHHHHHHHKKK......",
    "KKHHHHHHHHHKK...KKHHHHHHHHHHKK......",
    "KKHHHHHHHHHKKK..KKHHHHHHHHHHKK......",
    "KKHHHHHHHHHHKK..KKKHHHHHHHHHKK......",
    "KKKHHHHHHHHHKK...KKHHHHHHHHHKK......",
    ".KKHHHHHTHHHKK...KKHHHHHHHHHKK......",
    ".KKHHHTTTHHHKK...KKKHHHHHHHHKKK.....",
    ".KKHHHTTTHHHKK....KKHHHHHHHHHKK.....",
    ".KKHHHTTHHHKKK....KKKHHHHHHHHKK.....",
    ".KKHHHTTHHHKK......KKHHHHHHHHKKKKK..",
    ".KKHHHTTTTHKKK.....KKKHHHHHHHHKKKKK.",
    ".KKKHHTTTTTHKKK.....KKKHHHHHHHHHHKK.",
    "..KKHHIIIIIIHKK......KKHHHHIIIIIIKKK",
    "..KKKHIIIIIIHKK......KKKHHHIIIIIIHKK",
    "...KKHHHHHHHHKK.......KKKHHHHHHHHHKK",
    "...KKKKKKKKKKKK........KKKKKKKKKKKKK",
    "....KKKKKKKKKK..........KKKKKKKKKKK."
  ] };

  const stance = { x: -27, y: -11, rows: [
    ".......................KKKKKKKKKKK.......",
    "......................KKKKKKKKKKKKK......",
    ".....................KKKjjjjjjjjjKK......",
    ".....................KKjjJJOJJJJJKKK.....",
    "...KKK............KKKKKjJJOOTOJJJJKK.....",
    ".KKKKKK......KKKKKKKKKjJJOOTTTTOJJKKK....",
    "KKKKjKKK....KKKKKKKjjjJOOOTTTTTTOOJKK....",
    "KKjjjjKKK..KKKJJJjjjjJOHHTTTTTTOOOJKKK...",
    "KKjjjjjKKKKKKOOOIIIHHOOHHTTTTTOOOOJJKK...",
    "KKjjjjjKKKKKOHHIIIIHHOOHHTTTTOOOOOJJKK...",
    "KKjjTTjjjjOIIHHIIIIHHTTHHTTOOOOOOOJJKKK..",
    "KKjjTTTTjOOTTHHIITHHHTTHHTOOOOOOOOJJjKK..",
    "KKKjjTTTTOTTTHHTTTHHTTTOOOOOOOOOOOJJjKK..",
    ".KKjjjjTTTTTTTTTTTHHOOOOOOOOOOOOOOJJjKK..",
    ".KKKjjKjJTTTTTTTOOOOOOOOOOOOOOOOOOJjjKK..",
    "..KKKKKJTTTTTTTOOOOOOOOOOOOOOOOOOOJjjKK..",
    "...KKKKJTTTTTTOOOOOOOOOOOOOOOOOOOJJjjKK..",
    "....KKjJJOTTTOOOOOIIIIIOOOOOOOOOJJJjKKK..",
    "....KKjjJJTTTTOIIIIIIIIIIIIOOOOJJJJjKK...",
    "....KKjjTTTTTTTIIIIIIIIIIIIJOOJTTTJjKK...",
    "....KKKjTTTTTTIIIIIIIIIIIIjTIITTTTJjKK...",
    ".....KKjTTTTTjjjIIIIIIIIIIjTIITTTJjjKK...",
    ".....KKKTTTTjjjKKKIIIIIKKjjTIIITTJjjKK...",
    ".....KKKTTTjjjjKKKKKKKKKKjjTTIITTJjjKK...",
    ".....KKjTTTjjjKKKKKKKKKKKKjTTIITJjjjKK...",
    ".....KKTTTjjjjKK.....KKKKKKjTIITJjjKKK...",
    "....KKKTTTjjjKKK.....KKKKKKjTIIIjjjKK....",
    "....KKjTTjjjjKKK.....KKKKKKjTTIITjjKKK...",
    "....KKjTTjjjKKKK.....KKKKKKjTTIIFjjjKK...",
    "....KKjFFFFjjKKK.....KKKKKjjTTFFFFFjjjKK.",
    "....KKjFFFFFFjKK........KKjjFFFFFFFFFjKKK",
    "....KKjFFFFFFFjK........KKjjFFFFFFFHFFjKK",
    "....KKjFFFHFFFjK........KKKjjFFFHFFHFFjKK",
    "....KKjFFFHFFFjKK........KKjjFFFHFFHjjKKK",
    "....KKjjjjjjjjjKK........KKKjjjjjjjjjKKK.",
    "....KKKKKKKKKKKKK.........KKKKKKKKKKKKK..",
    ".....KKKKKKKKKKK...........KKKKKKKKKKK..."
  ] };

  const backEar = { x: 9, y: -24, rows: [
    ".....KKKKK.....",
    "..KKKKKKKKKK...",
    ".KKKKKJJJKKKK..",
    ".KKOOOOOOOJKKK.",
    "KKKOIIHHHOJJKK.",
    "KKOOIHHHHHOJKKK",
    "KKOOHHHHHHHJHKK",
    "KKOOHHHHHHHJHKK",
    "KKHOHHHHHHHJHKK",
    "KKKOOHHHHHJHKKK",
    ".KKHHHHHHHHHKK.",
    ".KKKHHHHHHHKKK.",
    "..KKKKHHHKKKK..",
    "...KKKKKKKKK...",
    ".....KKKKK....."
  ] };

  const face = { x: -11, y: -22, rows: [
    "..................KKKKKK...............",
    ".............KKKKKKKKKKKKK.............",
    "...........KKKKKKKKjjjjKKKKK...........",
    "..........KKKKjjjjjjJJjjjKKKKK.........",
    "........KKKKjjjjjJHHIITTjjjKKKK........",
    ".......KKKKjjjIIHHHHIIIHHJjjjKKK.......",
    "......KKKjjOOIIIIHHHIIIHHHHJjjKKK......",
    "......KKjjOOTIIIIIHHHITTHHTTJjjKK......",
    ".....KKKjjTTIIIIIIHHHTTTHHTTTJjKKK.....",
    ".....KKjjTTIIIIIITTHHTTTHTTTTOJjKKK....",
    ".....KKjTTTTTIIITTTTHTTTTTTTOOOJjKK....",
    "....KKKJOTTTTTTTTTTTTTTTTTTTOOOJjKK....",
    "....KKJOOOTHHHTTTTTTTTTTTTTOOOJjKKK....",
    "...KKKJOOOOHHHHHTTTTTTTTTTTOOOJjKKKK...",
    "...KKJJOOOOOOHHHHHTTTTTTTTTOOOjjjKKKK..",
    "..KKKJJOOOOOOOOHHHTTTTTTTTIITTJJDDDKKK.",
    "..KKjJOOOOOOOOOOTTTTTTTTIIFFIIIDHHHDKKK",
    ".KKKJJOOOOHHHOOOTTTTTTIIFFFFFFDDDDDDDKK",
    ".KKjJJOOOOHHHHHOPPPTIIFFFFFFFFFDDDDDjKK",
    "KKKjjjOOOOOOHHHOPPPIFFFFFFFFFFFFDDDIjKK",
    "KKjjjjJOOOOOJJJIIIFFFFFFFFFFFFFFFFIIjKK",
    "KKKKKjJOOOOJJJJIIIIFFFFFFFFFFHHHFFIIjKK",
    ".KKKjJOOOOJTTJJIIIIFFFFFFFFHHFFFHHIIjKK",
    ".KKKJJOOjJTTTJIIIIIIFFFIIIFFFFIIIIIjKKK",
    ".KKjjjjjjJTTJIIIIIIIIIIIIIIIIIIIIIjKKK.",
    ".KKKKKKjJTTTJIIIIIJJIIIIIjjjjIIIjKKKK..",
    "..KKKKKjJTTJjjJIJJJjjjjjjjjjjjjjKKKK...",
    ".....KKjJJjjjjjJJjjjjjjjjjKKKKKKKK.....",
    ".....KKjjKKjjjjjKKKjjjjKKKKKKKKKK......",
    ".....KKKKKKKKjjKKKKKKKKKKKK............",
    "......KKKKKKKKKKK.KKKKKK...............",
    "............KKKK......................."
  ] };

  const ear = { x: -10, y: -24, rows: [
    "......KKKKK......",
    "....KKKKKKKKK....",
    "...KKKKTTTKKKK...",
    "..KKKTTTIIITKKK..",
    ".KKKTIIIIIITTKKK.",
    ".KKHTIIIIHHTTHKK.",
    "KKKTTHHHHHsHTTKKK",
    "KKHTHHHHHsssHTHKK",
    "KKHTHHHsssssHTHKK",
    "KKHHHsssssssHHHKK",
    "KKKHTHsssssHTHKKK",
    ".KKHHTHsssHTHHKK.",
    ".KKKHHHHHHHHHKKK.",
    "..KKKHHHHHHHKKK..",
    "...KKKKHHHKKKK...",
    "....KKKKKKKKK....",
    "......KKKKK......"
  ] };

  const teeth = { x: 9, y: 0, rows: [
    ".KKKKKKK..KKKKK.",
    "KIWWWWWIKKIFFFIK",
    "KIWWWWWIKKIFFFIK",
    "KIWWWWWIKKIFFFIK",
    "KIWWWWWIK.KFFFIK",
    ".KIWWWWIK.KIFFIK",
    ".KIWWWWIK.KIFFIK",
    ".KIWWWWIK.KIFFIK",
    ".KIWWWWIK..KFIK.",
    ".KIIWWWIK..KIIK.",
    "..KIWWIIK..KIK..",
    "...KIWIK....K...",
    "...KIIIK........",
    "....KIK.........",
    ".....K.........."
  ] };

  const open = { x: 9, y: -11, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KKKKKK",
    "KJJJJK",
    ".KKKK."
  ] };

  const shut = { x: 9, y: -6, rows: [
    "KK..KK",
    "KKKK..",
    ".KKK.."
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
    const t = frame % 66;
    const crouch = pulse(t, 3, 18, 23, 43);
    const lower = Math.round(3 * crouch);
    paint(far);
    stretch(stance, 0, 22, 1, 1 - .085 * crouch);
    const tip = pulse(t, 10, 18, 27, 39);
    paint(backEar, Math.round(2 * tip), lower + Math.round(2 * tip));
    paint(face, 0, lower);
    tilt(ear, 1, -13, -.74 * tip, 0, lower);
    paint(teeth, 0, lower);
    paint(t >= 20 && t < 23 ? shut : open, 0, lower);
    return canvas;
  };
})();
return sabertooth_16bit;
}
]);
