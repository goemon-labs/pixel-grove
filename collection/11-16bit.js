window.pixelBatch("11-16bit",[
function(){
const witch_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", V: "#3b2366", N: "#5340a6",
    U: "#8460df", L: "#bc96ff", J: "#914831", F: "#ef9d76",
    I: "#ffdbad"
  };

  const boots = { x: 22, y: 52, rows: [
    ".KKKKKKKKKKKKKKKKKKKK...",
    "KKKKKKKKKKKKKKKKKKKKKK..",
    "KKDDDDDDKKKKKKDDDDDDKK..",
    "KKDDDDDDKKKKKKDDDDDDKK..",
    "KKDDDDDDKKKKKKDDDDDDKK..",
    "KKDDDDDDKKKKKKDDDDDDKK..",
    "KKDDDDDDKKKKKKDDDDDDKK..",
    "KKHHHHHHKKKKKKHHHHHHKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKK",
    "KKDJJOOOJDKKKKDJJOOOJDKK",
    "KKDJJJJJJDKKKKDJJJJJJDKK",
    "KKDDDDDDDDKKKKDDDDDDDDKK",
    "KKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKK..KKKKKKKKKK."
  ] };

  const skirt = { x: 14, y: 41, rows: [
    "............KKKKKKKKKKKKK.......",
    "...........KKKKKKKKKKKKKKK......",
    "..........KKKVVVVVVVVVVVKK......",
    "..........KKVVVVVVVVVVVVKKK.....",
    ".........KKKVNNNNNNNNNNVVKK.....",
    "........KKKVNNUNNNNNNNNVVKK.....",
    "........KKVVNNULUNNNNNNNVKKK....",
    ".......KKKVNNUULLUUVNNNNVVKK....",
    ".......KKVVNNULLLUUVVUNNVVKK....",
    "......KKKVNNUULLUUNVVNUUVVKKK...",
    ".....KKKVVNNULLLUUNVVVUUUVVKK...",
    ".....KKVVNNUULLUUNNVVVNUUUVKKK..",
    "....KKKVNNNULLUUUNVVVVNUUUVVKK..",
    "..KKKKVVNNUULLUUNNVVVVVNUUUVKKK.",
    ".KKKKVVNNUULLUUUNNVVVVVNUUUVVKK.",
    "KKKVVVVNUUUUUUUNNNGGVVVVNNNNVKKK",
    "KKVOOGGGGYYYUUUGGGNNVVVGGGGGGVKK",
    "KKKKVOOOOGGGGGGNNNVVVVVVVVVVVVKK",
    ".KKKKKKVVOOONNNVVVKKKKVVVVVKKKKK",
    "...KKKKKKKKVVVKKKKKKKKKKKKKKKKK.",
    "......KKKKKKKKKKKKK..KKKKKKK....",
    "..........KKKKK................."
  ] };

  const locks = { x: 10, y: 26, rows: [
    "........KKKKKKKKKK..............",
    ".......KKKKKKKKKKKKKKKKKKKK.....",
    ".......KKSSSSSSSSKKKKKKKKKKK....",
    ".......KKSSSSSSSSSSSSSSSSSKK....",
    "......KKKSAAASSSSSSSSSSSSSKKK...",
    "......KKSSAAAAAAAAASSSSSSSSKK...",
    "......KKSSCCCCCAAAAAAASSSSSKK...",
    "......KKSACCCCCAAAAAAASSSSSKKK..",
    ".....KKKSACCCCCAAAAAAASSSSSSKK..",
    ".....KKSSCCCCCAAAAAAASSSSSSSKK..",
    ".....KKSSWWCCCAAAAAAASSSSSSSKKK.",
    "....KKKSAWWCCCAAAAAAASSSSSSSSKK.",
    "....KKSSACCCCCAAAAAAASSSSSSSSKK.",
    "....KKSSCCCCCAAAAAAASSSSSSSSSKKK",
    "...KKKSSCCWCCAAAAAAASSSSSSSSSSKK",
    "...KKSSWWCCCCAAAAAAASSSSSSSSSSKK",
    "..KKKSCWWCCCAABAAAAASSSSSSSSSKKK",
    ".KKKSSCCCCAAABAAAAASSSSSSSSSSKK.",
    "KKKSSSAAAAAAABAAAAASSSSSSSSSKKK.",
    "KKSSSAAASSSSBAAAASSSSSSSSSSKKK..",
    "KKKKSAAAAASBAAASSSSSSSSSSSKKK...",
    ".KKKKKKKKKKKKSSSSSSSSSSSSSKK....",
    "....KKKKKKKKKSSSSSSSSSSSSKKK....",
    ".....KKKKKKKSSSSSSSSSSSSKKK.....",
    "...........KKKKKKKKKKKKKKK......",
    "...........KKKKKKKKKKKKKK......."
  ] };

  const coat = { x: 17, y: 37, rows: [
    ".........KKKKKKKK................",
    "........KKKKKKKKKKKKKKKK.........",
    ".......KKKVVVVVVKKKKKKKKK........",
    "......KKKVVVVVVVVVVVVVVKK........",
    ".....KKKDDDDDDDDDDDDDDVKKK.......",
    "....KKKVVDDDDDDDDDDDDDDDKKK......",
    "...KKKVUNNDLLLDDDDDDDDDDDKKKKK...",
    "...KKVUUUUDLLLNNNNNNNNDDVKKKKKKK.",
    "..KKKVLLLUUDDLNNNNNNNNNNNVVGGKKKK",
    ".KKKKULLLUUKNUNLLLLLLLNNNNNGGVVKK",
    "KKKKKUUUUUKKUUNNNNNNNNVNNNNGGVVKK",
    "KKKKGGUUUUKKKKKJJJJJKKVNNNNGGVVKK",
    "KKKKKKGGGKKKJJJJJJJJKKVVVNNGGVKKK",
    ".KKKKFIIIKKKKKKKKKKKKKVVVVVVVVKK.",
    ".KKKKFIIIKKKKKKKKKKKKKKKKKVVVVKK.",
    "..KKKFFFKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKK..............KKKKKK..",
    "...KKKKKKK......................."
  ] };

  const face = { x: 17, y: 22, rows: [
    "................KKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKSSSSSSSSSKKK...",
    "....KKKSSSSSSSSSSSSSSSSSSSSKK...",
    "...KKKSSSSSSSSSSAAAAAAAAASSKKK..",
    "..KKKSAAAAAAAAAAAAAAAAAAAASSKK..",
    ".KKKSAAAAAAAACCCAAAAAASAAAASKKK.",
    "KKKAAAACCCCCCCCAAAAASISSSAASSKK.",
    "KKAACCCWWCCCCAASAAASIIIISSSASKKK",
    "KKAACWWCCCCAAASSASSIIIIIKKKKSSKK",
    "KKKACCCCCASAKKKKKIIIIIIKKKKISSKK",
    ".KKACCCCAASIIKKKKKIIIIIKWWKIIKKK",
    ".KKSCCCCASIIIKWWKKIIIIIKWWKIIKK.",
    ".KKSACCAASIIIKWWKKIIIIIKVVKIIKK.",
    ".KKKSAAASSIIIKVVVKIIIIIIUUIIIKK.",
    ".KKFSSSASSIIIIUUUIIIIIIIIPPPIKK.",
    ".KKKFSSSSIIPPPPIIIIIIIIIIPPPKKK.",
    "..KKFFSSSIIPPPPIIIIHHHIIIIIKKK..",
    "..KKKFFFSFIIIIIIIIIIRRIIIIFKK...",
    "...KKKKKFFFIIIIIIIIIIIIIIKKKK...",
    "....KKKKKFFFFIIIIIIIIIIFKKKK....",
    ".......KKKKKFFFFFFFFFKKKKK......",
    "........KKKKKKKKKKKKKKKKK.......",
    "...........KKKKKKKKKKK.........."
  ] };

  const hat = { x: 8, y: 8, rows: [
    "................KKKKKKKK.................",
    "...........KKKKKKKKKKKKKKKK..............",
    "..........KKKKKKKVNUUNNKKKKK.............",
    ".........KKKVVNNNUUUUUUNNVKKK............",
    "........KKKVVNNUUUUUUUUUUNNKKK...........",
    ".......KKKVNNNNNNNNUUUUUUNNVKK...........",
    "......KKKVNNNNKKVNUULLLUUUNNKKK..........",
    "......KKVNNKKKKKVNULLLLUUUNNVKKK.........",
    "......KKKKKKKKKKNULLLLUUUUUNNVKKK........",
    ".......KKKKKKKKGKLLLLLUUUUUUNVVKKK.......",
    "...........KKKKYKLLLLUUUUUUUNNVVKKK......",
    "..........KKKKGYGKKKKUUUUUGGGGGGVKK......",
    "..........KYYYYGGGGGKGYYYYYGGGGGGKKKKK...",
    "......KKKKKKWYYGGGOKGGGGGGGGGGGGGJKKKKKK.",
    "...KKKKKKKKUKGGGGOKGGGGGGNNNNUUUUUNNNKKKK",
    ".KKKKKKVVVJGKGGGGOKNNNNUUUUUUNNNNNNNNNNKK",
    "KKKKVVVVVVJKGGKKKOGKNNNNNNNNNNNNNNNNNNNKK",
    "KKVVVVVVNNNKKKNNNKKKNNNNNNNVVVVVVVVVVVVKK",
    "KKVVNNNUUUUNNNNNNNNVVVVVVVVVVVVKKKKKKKKKK",
    "KKNNUUUNNNNNNVVVVVVVKKKKKKKKKKKKKKKKKKKK.",
    "KKKVNNNNNKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".KKKKKKKKKKKKKKKKKKKK....................",
    "..KKKKKKKK..............................."
  ] };

  const wand = { x: 45, y: 24, rows: [
    "......KKK............",
    ".....KKKKK...........",
    "....KKKYKK...........",
    "...KKKYWKK...........",
    "..KKKYWGKK...........",
    "..KKYYWGKK...........",
    "..KKYWGGKK...........",
    "..KKYYGGKK...........",
    "..KKYYGGKKK..........",
    "..KKYYYGGKKK.....KKK.",
    "..KKYYYGGGKKKKKKKKKKK",
    "..KKOYYGGGGKKKKKKKOKK",
    "..KKKGYYGGGGGGGGGGKKK",
    "...KKOGYYYGGGGGGGOKK.",
    "...KKKOOGYYYGGGOOKKK.",
    "....KKKOOOOGOOOOKKK..",
    ".....KKKKGGGGOKKKK...",
    "......KKKGGGGKKKK....",
    ".......KKJJJJKK......",
    ".KKKKKKKKOJKKKK......",
    "KKKKKKKKKOJKKK.......",
    "KKKKKKKKKKJKK........",
    "KKKFIIIIFKJKK........",
    "KKKFIIIIFKKKK........",
    "KKKFIIIIFKKK.........",
    "KKKFFFFFFKKK.........",
    "KKKKKKKKKKKK.........",
    "KKKKKKKOJKKK.........",
    ".KKKKKKOJKK..........",
    "....KKKOJKK..........",
    "....KKOJJKK..........",
    "....KKOJKKK..........",
    "....KKOJKK...........",
    "...KKKOJKK...........",
    "..KKKGGJKK...........",
    "..KKGGGGKK...........",
    "..KKGGGGKK...........",
    "..KKKGGKKK...........",
    "...KKKKKK............",
    "....KKKK............."
  ] };

  const brooch = { x: 33, y: 44, rows: [
    ".KKK.",
    "KGGGK",
    "KYRRK",
    "KYEGK",
    ".KOK."
  ] };

  const star = { x: 56, y: 25, rows: [
    "...K...",
    "..KGK..",
    ".KKYKK.",
    "KGYWYGK",
    ".KKYKK.",
    "..KGK..",
    "...K..."
  ] };

  const flare = { x: 55, y: 23, rows: [
    ".....K.....",
    "....KGK....",
    "....KYK....",
    "....KYK....",
    ".KKKYWYKKK.",
    "KGYYWWWYYGK",
    ".KKKYWYKKK.",
    "....KYK....",
    "....KYK....",
    "....KGK....",
    ".....K....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wave = (frame % 32) * Math.PI / 16;
    paint(boots);
    skirt.rows.forEach((row, j) => {
      const drift = Math.round(Math.sin(wave) * 1.35 * j / skirt.rows.length);
      for (let i = 0; i < row.length; i++) {
        const lift = Math.round(Math.sin(wave - (i + drift) * 0.12) * 1.6 * (1 - (i + drift) / row.length));
        dot(skirt.x + i + drift, skirt.y + j + lift - 1, row[i]);
      }
    });
    paint(locks);
    paint(coat);
    paint(face);
    paint(hat, -1);
    paint(brooch);
    paint(wand, 1);
    const t = frame % 32;
    if (t === 2 || t === 3) {
      paint(flare);
    } else {
      paint(star, 1);
      if (t === 1 || t === 4) {
        for (const d of [-1, 1]) {
          dot(star.x + 4 + d, star.y + 3, "W");
          dot(star.x + 4, star.y + 3 + d, "W");
        }
      }
    }
    return canvas;
  };
})();
return witch_16bit;
},
function(){
const bat_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#7154a4", W: "#fffefd", R: "#b84c8e",
    P: "#ff8dab", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    V: "#33224d", N: "#513978", Q: "#9682db", U: "#ab6fe3",
    L: "#dfaffd"
  };

  const farWing = { x: 42, y: 23, rows: [
    ".................KKKKKKKK....",
    "................KKKKKKKKKK...",
    "...............KKKNNNNNNKKK..",
    "..............KKKKBBBBBBKKKK.",
    ".............KKKVNBBQQQBVVKK.",
    "............KKKVNNBBBBBBVVKK.",
    "...........KKKNNUVVVLUUNNVKK.",
    "..........KKKNNNUVVVLLLUNNKKK",
    ".........KKKNNNUUVVVLLLLUNVKK",
    "........KKKNNUNLLVVVLLLLUNVKK",
    ".......KKKVNUNLLLVVVLLLLUNVKK",
    "......KKKVNUUNLLLVVVLLLLLNVKK",
    ".....KKKVNUUNLLLLVVVUULLLUNKK",
    "....KKKVNNUUNLLLLVVVUUUULUNKK",
    "...KKKVVNUUNLLLLLVVVUUUUUUNKK",
    "..KKKVVNNUUNLLLLVVVNNVVNUUNKK",
    ".KKKVVVNUUNULLLLVVNVVVVVVNNKK",
    "KKKVVVNNUUNUUULVVNVVVVVVVVVKK",
    "KKVVVVNUUNUUUUUVNVVVKKVVVVVKK",
    "KKVVVVNUUNNNNUUUNVKKKKKKVVVKK",
    "KKVVVNNNNNNNNUUNVKKKKKKKKVVKK",
    "KKKVVNNNNVVVVNUNKKK....KKKVKK",
    ".KKVVVVVVVVVVNNVKK......KKKKK",
    ".KKVVVVVVVKKVVNVKK.......KKK.",
    ".KKVVVVKKKKKKVVKKK...........",
    ".KKVVVVKKKKKKKVKK............",
    ".KKKVVKKK...KKKKK............",
    "..KKVVKK.....KKK.............",
    "..KKVKKK.....................",
    "..KKKKK......................",
    "...KKK......................."
  ] };

  const nearWing = { x: 7, y: 22, rows: [
    "....KKKKKKKK.................",
    "...KKKKKKKKKK................",
    "..KKKNNNNNNKKK...............",
    ".KKKKBBBBBBKKKK..............",
    ".KKVVBQQQBBNVKKK.............",
    ".KKVVBBBBBBNNVKKK............",
    ".KKVNNUULVVVUNNKKK...........",
    "KKKNNULLLVVVUNNNKKK..........",
    "KKVNULLLLVVVUUNNNKKK.........",
    "KKVNULLLLVVVLLNUNNKKK........",
    "KKVNULLLLVVVLLLNUNVKKK.......",
    "KKVNLLLLLVVVLLLNUUNVKKK......",
    "KKNULLLUUVVVLLLLNUUNVKKK.....",
    "KKNULUUUUVVVLLLLNUUNNVKKK....",
    "KKNUUUUUUVVVLLLLLNUUNVVKKK...",
    "KKNUUNVVNNVVVLLLLNUUNNVVKKK..",
    "KKNNVVVVVVNVVLLLLUNUUNVVVKKK.",
    "KKVVVVVVVVVNVVLUUUNUUNNVVVKKK",
    "KKVVVVVKKVVVNVUUUUUNUUNVVVVKK",
    "KKVVVKKKKKKVNUUUNNNNUUNVVVVKK",
    "KKVVKKKKKKKKVNUUNNNNNNNNVVVKK",
    "KKVKKK....KKKNUNVVVVNNNNVVKKK",
    "KKKKK......KKVNNVVVVVVVVVVKK.",
    ".KKK.......KKVNVVKKVVVVVVVKK.",
    "...........KKKVVKKKKKKVVVVKK.",
    "............KKVKKKKKKKVVVVKK.",
    "............KKKKK...KKKVVKKK.",
    ".............KKK.....KKVVKK..",
    ".....................KKKVKK..",
    "......................KKKKK..",
    ".......................KKK..."
  ] };

  const body = { x: 22, y: 34, rows: [
    "............KKKKKKKKK........",
    "..........KKKKKKKKKKKKK......",
    ".........KKKKVVVVVVVKKKK.....",
    "........KKKVVVVVVVVVVVKKK....",
    ".......KKKVVVVVVVVVVVVVKKK...",
    "......KKKVVVVNNNNNNVVVVVKKK..",
    ".....KKKVVVNNNNNNNNNNVVVVKKK.",
    ".....KKVVVNNNNNNNNNNNNVVVVKK.",
    "....KKKVVNNNNNNNNNNNNNNVVVKKK",
    "....KKVVNNNNNNNNNNNNNNNNVVVKK",
    "....KKVVNNNNNNNBBBBBBNNNVVVKK",
    "....KKVNNNNNNBBBBBBBBBBNNVVKK",
    "...KKKVNNNNNBBBBBBBBBBBBNVVKK",
    "..KKKKVNNNNNBBBBBBBBBBBBNVVKK",
    ".KKKVVVNNNNNBBBBBBBBBBBBNVVKK",
    "KKKVVVVNNNNBBBBBBBBBBBBBBVVKK",
    "KKVVVVVVNNNNBBUBBBBBBBUBVVKKK",
    "KKKVVVVVNNNNBBBUUBBBUUBBVVKK.",
    ".KKKKVVVVNNNBBBBUUUUUUBBVKKK.",
    "..KKKKKVVVNNNBBBUUUUUBBVKKK..",
    "....KKKVVVVNNNNBBUUBBVVVVKK..",
    "....KKKVVVVVVVVNNNNVVVBBBKK..",
    "....KKVVVVVVBBBVVVVVKVVVVKK..",
    "....KKKKKKKVVVVKKKKKKVVVVKK..",
    ".....KKKKKKVVVVKKKKKKKKKKKK..",
    ".........KKKKKKKK...KKKKKK...",
    "..........KKKKKK............."
  ] };

  const head = { x: 24, y: 17, rows: [
    "...KKK...........................",
    "..KKKKK..........................",
    "..KKNKKKK...................KKK..",
    ".KKKNNKKKK................KKKKKK.",
    ".KKNNBNNKKK.............KKKKKVKK.",
    ".KKBBBBNNKKK...........KKKKVVVKKK",
    ".KKBBBBBNNKKK.........KKKVVVVVNKK",
    ".KKBVBBBBNNKK.........KKVVVVNNNKK",
    ".KKBVVVBBBNKKKKK..KKKKKKVVVNNNNKK",
    "KKKBVRVVVBNNKKKKKKKKKKKVVVNNNRNKK",
    "KKNBVRRVVVBNNKBKKKKBKKVVVNNNRRNKK",
    "KKNBVPRRVVBBNNBBKKBBKVVVVNNRRRVKK",
    "KKNVRPPRVVVBNBBBNBBBBVVVNNNRRRVKK",
    "KKNVRPPPRVVBBBBBBBBBBBNNVNRRRNVKK",
    "KKNVRPPPRRVVNBBBBQQQQBBBBVVRRNVKK",
    "KKNVRRPPPRVVBBBQQQQBBBBBBBVVRNVKK",
    "KKNNVRPPRRRVBQQQQQBBBBBBBBBVVVVKK",
    "KKNNNRRRRRRVNQQQBBBBBBBBBKKKKVVKK",
    "KKKNNVRRRNVKKKKKBBBBBBBBKKKKKKKKK",
    "KKKNNNRRVNKKKKKKKBBBBBBBKWWYYKVKK",
    "KKNNNNNVNNKWYYYGKBBBBBBBKYYYGKVKK",
    "KKNNNNNNNNKWYYYGKBBBBBBBKYGGGKVKK",
    "KKKNNNNNNNKYYGGGKBBBBBBBKGGGOKVKK",
    ".KKVVNNNNNKGGGGOKBBBBBBBBKOOKVVKK",
    ".KKNVVVVNNNKOOOKBBBBBBBBBNKKVVVKK",
    ".KKKVVVVNNNNKKKBBBBBKKNNNNNNPPVKK",
    "..KKKVVVVPPPNNNNNNKKKKKKNNNVVVKKK",
    "...KKVVVVVVVNNNNNKKKKKKKKNVVVVKK.",
    "...KKKVVVVVVNNNNKKWWRRWWKKVVVKKK.",
    "....KKKVVVVVVNNNNKWWPPWWKVVVKKK..",
    ".....KKKVVVVVNNNNNWKRRKWVVVKKK...",
    "......KKKKVVVVVVVVVVVVVVVKKKK....",
    ".......KKKKKVVVVVVVVVVVKKKKK.....",
    ".........KKKKKKKKKKKKKKKKK.......",
    "...........KKKKKKKKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function flap(wing, side, sweep, dy) {
    const length = wing.rows[0].length;
    const span = length - Math.round(1.45 * sweep);
    for (let x = 0; x < span; x++) {
      const i = Math.floor((x + 0.5) * length / span);
      const u = (side < 0 ? span - x - 1 : x) / span;
      const drop = Math.round(sweep * u * 18 + 2 * u);
      const left = wing.x + (side < 0 ? length - span : 0);
      wing.rows.forEach((row, j) => dot(left + x, wing.y + j + drop + dy, row[i]));
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const angle = (frame % 12 + 1) * Math.PI / 6;
    const dy = Math.round(2 * Math.cos(angle + 0.7));
    const sweep = (1 - Math.cos(angle)) * 0.5;
    flap(farWing, 1, sweep, dy);
    paint(body, 0, dy);
    flap(nearWing, -1, sweep, dy);
    paint(head, 0, dy);
    return canvas;
  };
})();
return bat_16bit;
},
function(){
const calico_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#373044", B: "#57526a", S: "#bdafbb",
    A: "#acbfe0", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    P: "#ff9a91", G: "#ffad37", Y: "#fff28a", O: "#ca7026",
    H: "#733828", I: "#fff0da", T: "#de712a"
  };

  const tail = { x: 14, y: 32, rows: [
    "......KKKKKKK..............",
    ".....KKKKKKKKK.............",
    "....KKKDDDDDKKK............",
    "...KKKDDBBBBDKKK...........",
    "..KKKDBAAABBBDKK...........",
    "..KKDBBBBBBBBDKK...........",
    ".KKKDBBBBBBDDDKK...........",
    ".KKDBBBBDDDDDDKK...........",
    "KKKDBBBBDDDDDDKK...........",
    "KKDBBBBDDDDDDKKK...........",
    "KKDDDDDDDDDKKKK............",
    "KKDDDDDDDDKKKK.............",
    "KKDDDDDDDKKK...............",
    "KKDDDDDDDKK................",
    "KKIIIIIIDKK................",
    "KKIWWWIIIKK................",
    "KKSWWWIIIKKK...............",
    "KKSWWWIIIIKK...............",
    "KKSSIIIIIIKKK..............",
    "KKSSIIIIITOKKK.............",
    "KKKSSIITTTTOKKK............",
    ".KKSSTTGGGGTOKKKKKKKKKKKKK.",
    ".KKKOOTGGGGTTOKKKKKKKKKKKKK",
    "..KKSOOOGGGTTOIIIIIIIIISSKK",
    "..KKKSOOOTTTOOIIIIIIIIISSKK",
    "...KKKSOOOOTOOIIIIIIIIISSKK",
    "....KKKKOOOOOIIIIIIIIIISSKK",
    ".....KKKKOOOOOSSSSIIIIISSKK",
    ".......KKKKOOSSSSSIIIIISSKK",
    "........KKKKKSSSSSSSSSSSSKK",
    "..........KKKKKKKKKKKKKKKKK",
    "............KKKKKKKKKKKKKK."
  ] };

  const body = { x: 28, y: 36, rows: [
    "..............KKK..KKKKKKKKKK......",
    "...........KKKKKKKKKKKKKKKKKKK.....",
    "..........KKKKKDKKKKSSSSSSSSKK.....",
    ".........KKKDDDDDDDSSSSSSSSSKKK....",
    ".......KKKKDDBBBBDDDSSSSSSSSSKK....",
    ".....KKKKKDDBBBBBBDDDSSSSSSSSKK....",
    "....KKKKSSDBBBBBBBBDDIIIISSSSKK....",
    "...KKKSSSDDBBBBBBBBDDDIIIISSSKKK...",
    "..KKKSSSIIDBBBBBBBBDDIIIIIIISSKK...",
    ".KKKSSSIIIDDBBBBBBDDDIIIIWWIISKK...",
    ".KKSSSGGGGGDDBBBBDDDIWWWWWWIISKK...",
    "KKKSSGGGGGGGDDDDDDWWWWWWWWIIISKK...",
    "KKSSGGGGGGGGGGTDIIWWWWWWWWIISSKK...",
    "KKSGGGGGGGSSSGGTTIWWWWWWWWIISKKK...",
    "KKSGGGGGGGSSSSSSSIWWWWWWWIIISKK....",
    "KKSGGGGGIWWWWWSSSSWWWWWWWIIISKK....",
    "KKTGGGIWWWWWWWWWSSWWWWWWIIIISKK....",
    "KKSGGIWWWWWWWWWWWSWWWWWWIIIISKK....",
    "KKSTIIWWWWWWWWWWWSWWWWWWBIIIKKK....",
    "KKSIIIWWWWWWWWWWWIWWWWWWBSSSKK.....",
    "KKSIIWWWWWWWWWWWWWWWWWWWBSSSKKK....",
    "KKKIIIWWWWWWWWWWWSWWWWWBBSSSSKKK...",
    ".KKIIIWWWWWWWWWWWSWWWWWBKSSSISKKK..",
    ".KKIIIWIIISSSIIKKSWWWWWBKSSSIISKKK.",
    ".KKKIIISSSSSSIIKKSWWWWWBKSWWWWWSKKK",
    "..KKKIISSSWWWWWKKWWWWWWWWKWWWWWSSKK",
    "...KKKIIIIWWWWWKKWWWSWWWWKWWSWWSSKK",
    "....KKKKIIWWWWWKKWWWSWWWWKWWSWWSKKK",
    ".....KKKKKSSSSSKKWWWSWWWWKBBBSSSKK.",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const collar = { x: 36, y: 38, rows: [
    ".............KKKKKKKKKK.",
    "..KKKKKKKKKKKEEEEEEEEEEK",
    ".KEEEEEEEEEERRRRRRRRREEK",
    ".KERRRRRRRRRRRRRRRRRREK.",
    "KEERRRRRRRRRRRRRRRRRREK.",
    "KEEERRRRRRRRRRKKKRRRREK.",
    ".KEERRRRRRRRKKGGOKKRRK..",
    "..KKEEEEERRRKYYGGOKEEK..",
    "....KKKEEEEKGYYGGGOKK...",
    ".......KKKKKGGGGGGOK....",
    "...........KOOGDDOOK....",
    "............KOGDDOK.....",
    "............KKODDKK.....",
    "..............KKK......."
  ] };

  const head = { x: 25, y: 12, rows: [
    ".......KKKK..................................",
    "......KKKKKKK.....................KKKK.......",
    ".....KKKTTKKKK..................KKKKKKK......",
    ".....KKTTGTTKKK................KKKKDDKKK.....",
    "....KKKTGGGTTKKKK............KKKKDDDBDKK.....",
    "....KKTGGGGGGTKKKKK........KKKKKDDDBBDKK.....",
    "....KKTGHGGGGGTTKKKKKKKKKKKKKKDDDDBBBDKK.....",
    "....KKTGHHGGGGGTTTKKKKKKKKKKDDDDBBBPBDKK.....",
    "....KKTGHPHGGGGGGTTTTWWWWWISDDDBBBPPBDKK.....",
    "...KKKTGHPPHGGGGGGGTTTTWWWWDDDBBBBPPBDKK.....",
    "...KKTTGHPPPHGGGYYYYGTTWWWDDDBBBBPPPBDKK.....",
    "...KKTTGHPPPPHGGYYYYGTTWWWDDDAABPPPPBDKK.....",
    "...KKTGGHPPPPPHGGGGGTTWWWWWDDAABBPPPDDKK.....",
    "...KKTGGHPPPHGGGGGGGTTWWWWWDDDDBBBBPDDKK.....",
    "...KKTGGHHGGGGGGGGGTTTWWWWWWDDDDBBBDDDKKK....",
    "...KKTGGGGGGGGGGGGGTTWWWWWWWDDDDDDDDDDDKK....",
    "...KKTGGGGGGGGGGTTTTWWWWWWWWWWWDDDDDDDDKKK...",
    "...KKTGGGGTTTTTTTTTWWWWWWWWWWWWWWWDDDDDDKK...",
    "...KKTTTTTTTTTTTTTWWWWWWWWWWWWWWWWWWDDDDKK...",
    "...KKTTTTTTWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK...",
    "KKKKKTTTTTTWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK.KK",
    "...KKKKTTTWWWWWWWWWWWWWWWWPPHWWWWWWWWWWKKKK..",
    "...KKIIKKKWWWWWWWWWWWWWWWWWHWWWWWWWWWKKSKK...",
    "...KKIIIIIWWWWWWWWWWWWWWKWWKWWKWWWPPPPWSKK...",
    "...KKIIIKKWWPPPPPWWWWWWWWKKWKKWWWWPPPPKKKK...",
    "...KKKKKIIWWPPPPPWWWWWWWWWWWWWWWWWWWWSSKKKK..",
    "..KKKKKSSIIWWWWWWWWWWWWWWWWWWWWWWWWWSSKKK..KK",
    ".....KKKSSIIWWWWWWWWWWWWWWWWWWWWWWWSSKKK.....",
    "......KKKSSSIIWWWWWWWWWWWWWWWWWWWSSSKKK......",
    ".......KKKKSSSIIWWWWWWWWWWWWWWWSSSKKKK.......",
    "........KKKKKSSSSSIIIWWWWWISSSSSKKKKK........",
    "..........KKKKKKSSSSSSSSSSSSSKKKKKK..........",
    "............KKKKKKKKKKKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKK..............."
  ] };

  const eyes = { x: 40, y: 27, rows: [
    ".................KKK.",
    "..KKK...........KKKKK",
    ".KKKKK..........KWWKK",
    "KKWWKK..........KWWKK",
    "KKWWKK..........KKKKK",
    "KKKKKK..........KHHHK",
    "KHHHHK...........KGK.",
    ".KGGK.............K..",
    "..KK................."
  ] };

  const blink = { x: 39, y: 30, rows: [
    "..................KKK.",
    ".KKKKK...........KK.KK",
    "KK...KK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const swing = frame % 36 * Math.PI / 18;
    tail.rows.forEach((row, j) => {
      const bend = j < 10 ? 1 : j < 13 ? 0.65 : j < 17 ? 0.35 : 0;
      const dx = Math.round(-5 * Math.min(1, (31 - j) / 11) + 2.4 * bend * Math.sin(swing - 1));
      for (let i = 0; i < row.length; i++) {
        dot(tail.x + i + dx, tail.y + j, row[i]);
      }
    });
    paint(body);
    paint(collar, 0, 2);
    paint(head, 1);
    const t = frame % 48;
    paint(t === 25 || t === 26 ? blink : eyes, 1);
    return canvas;
  };
})();
return calico_16bit;
},
function(){
const moonshield_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#171837", B: "#385aa5", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", N: "#294385",
    V: "#1d275e", F: "#f4a22a", Q: "#00858e", T: "#17d5c2",
    L: "#85ffeb"
  };

  const shield = { x: 9, y: 6, rows: [
    ".....................KKKKK.....................",
    "..................KKKKKKKKKKK..................",
    "..............KKKKKKKKYYYKKKKKK................",
    "............KKKKKKKYYYYYYYYYKKKKKK.............",
    ".........KKKKKKWWWYYYYGGGYYYYYKKKKKKK..........",
    "......KKKKKKKWWWWWYGGGGGGGGGYYYYYKKKKKKKK......",
    "..KKKKKKKKWWWWWWYGGGGGOOOFFFGGYYYYYYKKKKKKKKK..",
    ".KKKKKKYWWWWWWGGGGGOOOOOOOOOFFGGGYYYYYYYKKKKKK.",
    "KKKYYYYYWWWGGGGGGOOKKKDDDKKKOOFFFGGGYYYYYYYYKKK",
    "KKYYYYYGGGGGGGOOOKKDDDBNNDDDKKOOOFFFGGGGYYYYYKK",
    "KKOYGGGGGGGOOOKKKDDBBBBNNNNNDDKKKOOOFFFFGGGYOKK",
    "KKOYWWGOOOOKKKDDDBBBBBBNNNNNNNDDDKKKOOOOFFGGOKK",
    "KKOYWWOKKKKDDDBBBBBBBBBNNNNNNNNNNDDDKKKKOFFGOKK",
    "KKOYWWOKDDDBBBBBBBBBBBBNNNNNNNNNNNNNDDDKOFFGOKK",
    "KKOYWWOKDBBBBBBBBBBBBBBNNNNNNNNNNVVVVVDKOFFGOKK",
    "KKOYWWOKDBBBBBBBBBBBBBBNNNNNNNVVVVVVVVDKOFFGOKK",
    "KKOYWWOKDBBBBBBBBBBBBBBNNNNVVVVVVVVVVVDKOFFGOKK",
    "KKOYGYOKDBBBBBBBBBBBBBBNVVVVVVVVVVVVVVDKOFFGOKK",
    "KKOYGYOKDBBBBBBBBBBBBNNVVVVVVVVVVVVVVVDKOFFGOKK",
    "KKOYGYOKDBBBBBBBBBNNNNNVVVVVVVVVVVVVVVDKOFFGOKK",
    "KKOYGGOKDBBBBBBNNNNNNNNVVVVVVVVVVVVVVVDKOGFGOKK",
    "KKOYYYGKDBBBNNNNNNNNNNNVVVVVVVVVVVVVVVDKYYGGOKK",
    "KKOYGGGKDNNNNNNNNNNNNNNVVVVVVVVVVVVVVVDKGGGGOKK",
    "KKOYHGHKDNNNNNNNNNNNNNNVVVVVVVVVVVVVVVDKHGHGOKK",
    "KKOYGGOKDNNNNNNNNNNNNNNVVVVVVVVVVVVVVVDKOFFGOKK",
    "KKKOYGGOKDNNNNNNNNNNNNNVVVVVVVVVVVVVVDKOFFGOKKK",
    ".KKOYGGOKDNNNNNNNNNNNNNVVVVVVVVVVVVVVDKOFFGOKK.",
    ".KKOYGGOKDNNNNNNNNNNNNNVVVVVVVVVVVVVVDKOFFGOKK.",
    ".KKKOYGGOKDNNNNNNNNNNNNVVVVVVVVVVVVVDKOFFGOKKK.",
    "..KKOYGGOKDNNNNNNNNNNNNVVVVVVVVVVVVVDKOFFGOKK..",
    "..KKKOYGGOKDNNNNNNNNNNNVVVVVVVVVVVVDKOFFGOKKK..",
    "...KKFFFGOKDNNNNNNNNNNNVVVVVVVVVVVVDKOFOOOKK...",
    "...KKKFFFGOKDNNNNNNNNNNVVVVVVVVVVVDKOFOOOKKK...",
    "....KKFFFGOKDNNNNNNNNNNVVVVVVVVVVVDKOFOOOKK....",
    "....KKKFFFGOKGNNNNNNNNNVVVVVVVVVVGKOFOOOKKK....",
    ".....KKKFFFGYYGNNNNNNNNVVVVVVVVVYYGFOOOKKK.....",
    "......KKKFFFGGGDNNNNNNNVVVVVVVVDGGGOOOKKK......",
    ".......KKKFFHGHKDNNNNNNVVVVVVVDKHGHOOKKK.......",
    "........KKKFFFGOKDNNNNNVVVVVVDKOFOOOKKK........",
    ".........KKKFFFGOKDNNNNVVVVVDKOFOOOKKK.........",
    "..........KKKFFFGOKDNNNVVVVDKOFOOOKKK..........",
    "...........KKKFFFGOKDNNVVVDKOFOOOKKK...........",
    "............KKKFFFGOKDNVVDKOFOOOKKK............",
    ".............KKKFFFGOKDVDKOFOOOKKK.............",
    "..............KKKFFFGOKDKOFOOOKKK..............",
    "...............KKKFFFGOKOFOOOKKK...............",
    "................KKKFFFGOFOOOKKK................",
    ".................KKKFFFFOOOKKK.................",
    "..................KKKFFOOOKKK..................",
    "...................KKKFOOKKK...................",
    "....................KKKKKKK....................",
    ".....................KKKKK....................."
  ] };

  const moon = { x: 21, y: 15, rows: [
    ".......DDDDD.........",
    ".....DDWWWCCD........",
    "....DWWCCCCD.........",
    "...DWWCCCDD..........",
    "..DWWCCCD............",
    ".DWWCCCCD............",
    "DWWCCCCD........C....",
    "DWWCCCCD........W....",
    "DWWCCCCD......CWWWC..",
    "DWWCCCCD........W....",
    "DWWCCCCD........C....",
    "DWWCCCCD.............",
    "DWWCCCCD.............",
    "DWWWCCCD.............",
    "DWWWWCCCD............",
    "DAWWWWCCD............",
    "DSAWWWWCCDD..........",
    ".DSAWWWWWWCD.........",
    "..DAAWWWWWWWDDDDDDDD.",
    "..DSSAAWWWWWCCSSSSSSD",
    "...DSSAAAAAAAAASSSSD.",
    "....DDSSSSASSSSSSDD..",
    "......DDSSSSSSSDD....",
    "........DDDDDDD......"
  ] };

  const jewel = { x: 24, y: 37, rows: [
    "........K........",
    ".......KGK.......",
    "......KGGGK......",
    "....KKGYVGGKK....",
    "...KGGYVLVGGGK...",
    "..KGYVVLLTVVGGK..",
    ".KGYVLWWLTTQVGGK.",
    "KGGVLLWWLTTTQVGGK",
    ".KGGVTTTTTTQVGGK.",
    "..KGGVQTTQQVGGK..",
    "...KGGVQQQVGGK...",
    "....KGGVQVGGHK...",
    "....KHGGVGGHK....",
    ".....KHGGGHK.....",
    "......KHGHK......",
    ".......KHK.......",
    "........K........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase = (frame + 36) % 48;
    const angle = phase * Math.PI / 16;
    shield.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if (phase < 32 && "OGYF".includes(color)) {
          const light = Math.cos(Math.atan2(i - 23, 23 - j) - angle);
          if (light > 0.98) color = light > 0.995 ? "W" : "Y";
        }
        dot(shield.x + i, shield.y + j, color);
      }
    });
    paint(moon);
    const glow = frame % 24;
    jewel.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if (glow >= 8 && glow <= 17) {
          if (color === "L") color = "W";
          else if (color === "T") color = "L";
          else if (color === "Q") color = "T";
        }
        dot(jewel.x + i, jewel.y + j, color);
      }
    });
    return canvas;
  };
})();
return moonshield_16bit;
},
function(){
const croissant_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#bbb2c1", C: "#fffdf7", W: "#fff4c6",
    G: "#ffb635", Y: "#ffe084", O: "#df7023", H: "#6d3124",
    J: "#aa481e", T: "#f68d25"
  };

  const pastry = { x: 7, y: 19, rows: [
    ".......................KKKKKKKKKKKK.....................",
    "...................KKKKKKKKKKKKKKKKKKK..................",
    ".................KKKKKKKOOOTTTHHHHKKKKKK................",
    "................KKKKHHOGGGGGYYYYTOOHHKKKK...............",
    "...............KKKHHOOGYWWWWWYYYYGTOJHHKKK..............",
    "............KKKKKHHOGGYWWWWWYYYYYYGGOOJHKKKK............",
    "...........KKKKKKHJGGYWWWWWYYYGGGGGGOOOJKKKKK...........",
    "..........KKKHHHHHGGYWWWWWGGGGGGGGGGTOOJHHHKKK..........",
    "........KKKKHHJOHOTYYYWWYGGGGGGGGGGGTOOJJJHHKKKK........",
    ".......KKKKHJOOHJOOTGYYGGGGGGGGGGGGTTOOJJHOJHKKKK.......",
    "......KKKHHJGYYYHJOTTGGGGGGGGGGGGTTTOOOJHHYGJHHKKK......",
    ".....KKKHJOGYWWYHJOOTTGGGGGGGGGTTTTTOOJJHWWYGOJHKKK.....",
    ".....KKHJOGWWWYGGHJOTTTTTTTTTTYYYTTOOJJHHYWWWGOJHKK.....",
    "....KKKHJOWWWWYGGHJOOTTTTTYYYYYYYTTOOJJHGGWWWWOOHKKK....",
    "....KKHHOGYWWYGGGGHJOTTYYYYYYYTTTTOOJJHHGGYWWYGOHHKK....",
    "...KKKHJGYYYYGGGGGHJOOTYYYYTTTTTTOOJJHHGGGGYYYYGOHKKK...",
    "..KKKHHOOGYYGGGGGGGHJOOTTTTTTTTTOOJJJHGGYYGGYYGOOHHKKK..",
    "..KKHHHJOOOGGGYYYGOHJOOTTTTTTTTTOOJJHHGGYYGGGOOOJHHHKK..",
    ".KKKHJHHJJOOGGGGGOOHHJOOTTTTTTTOOJJJHOOGGGGGOOJJHHJHKKK.",
    ".KKHJJOHHHJJOOGGOOOOHJJOOGGGGGGOOJJHOOOOGGOOJJHHHOOJHKK.",
    ".KKHJOGYYHHJJJOOOOOJHHJJOOOOOOOOJJJHJOOOOOJJJHHYYGOJHKK.",
    ".KKHJOYYYGGHHJJJOOJJJHJJJOOOOJJJJJHHJJOOJJJHHGGYYYGOJKK.",
    ".KKJOYYYYGGGHHHJJJJJJJHJJJJJJJJJJJHJJJJJJHHHGGGGYYYOJKK.",
    "KKKJGGYYGGGOOOHHHHJJJHHHHHJJJJHHHHHJJJHHHHOOOGGGYYYGOKKK",
    "KKHOGGYYOOOOOOJHHHHHHHHHHHHHHHHHHHHHHHHHHJOOOOOYYYGGOHKK",
    "KKHOGGYYOOOOJJJJJJHHHHKKKKHHHHHKKKHHHHJJJJJJOOOYYGGGOJKK",
    "KKJJGOOOOOJJJJJJJHHKKKKKKKKKKKKKKKKKKHHJJJJJJJOOOOOGOJKK",
    "KKJJOOOOJJHHHHHHHHHKKKK..KKKKKKK.KKKKHHHHHHHHHJJOOOOJJKK",
    "KKHJOOJJHHHHHHHHHHKKK..............KKKHHHHHHHHHHJJOOJHKK",
    "KKHHJJHHHHGOJHHKKKKK................KKKKKHHJOGHHHHJJHHKK",
    "KKKHHHHHGYYYJJHKKKK..................KKKKHJJYYYYHHHHHKKK",
    ".KKHHHOOGYYGOJHHKKK..................KKKHHJOGYYGOOHHHKK.",
    ".KKKHJOOGGGGGJJHHKKK................KKKHHJJGGGGGOOJHKKK.",
    "..KKKJJOOOOOOOJJHHKKK..............KKKHHJJOOOOOOOJJHKK..",
    "...KKHJJJOOOOOOJJHHKKK............KKKHHJJOOOOOOJJJHKKK..",
    "...KKKHHJJJJJOOOJJHHKK............KKHHJJOOOJJJJJHHKKK...",
    "....KKKHHHJJJJJJJJJKKK............KKKJJJJJJJJJHHHKKK....",
    ".....KKKKHHHHJJJJJHKK..............KKHJJJJJHHHHKKKK.....",
    "......KKKKKHHHHHHHKKK..............KKKHHHHHHHKKKKK......",
    "........KKKKKKKKKKKK................KKKKKKKKKKKK........",
    "..........KKKKKKKKK..................KKKKKKKKK.........."
  ] };

  const steam = { x: 8, y: 9, rows: [
    ".SC..",
    "SC...",
    "SC...",
    ".SC..",
    "..SC.",
    "...SC",
    "...SC",
    "..SC.",
    ".SC..",
    ".SC.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function curl(x, t) {
    if (t > 22) return;
    const rise = Math.min(10, t + 2) + Math.floor(t / 4);
    const length = Math.min(10, t + 2, 23 - t);
    for (let j = 0; j < length; j++) {
      const row = steam.rows[10 - length + j];
      for (let i = 0; i < row.length; i++) {
        if (t < 17 || row[i] !== "S") dot(pastry.x + x + i, pastry.y - rise + j + 2, row[i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    curl(16, (frame + 9) % 32);
    curl(32, (frame + 19) % 32);
    paint(pastry);
    return canvas;
  };
})();
return croissant_16bit;
},
function(){
const windmill_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#836465", S: "#785356", A: "#ab9391",
    C: "#dfc4aa", W: "#fff3cd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#9a4d2b", H: "#552c24", I: "#ffdf9e", J: "#dfab73",
    T: "#b47b59", V: "#c77d45", U: "#3a89c5", L: "#87d8fb"
  };

  const tower = { x: 18, y: 25, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "......KKJJJJJJJJJJJJJJJJJJJJJJJJJJJKK......",
    "......KKJJJJJJJJJJJJJJJJJJJJJJJJJJJKK......",
    ".....KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.....",
    ".....KKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK.....",
    ".....KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK.....",
    "....KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK....",
    "....KKTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSTKK....",
    "....KKTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSTKK....",
    "....KKTTTTTSSSSSSSSSSSSSSSSSSSSSSTTTTKK....",
    "....KKSTTTTTTTTTTTTSSSSSSSSTTTTTTTTTTKK....",
    "....KKJIWTTTTTTTTTTTTTTTTTTTTTTTTTJJSKK....",
    "....KKJWHHHHHHHHWWJJJJJTTTTTTIIIJJJJSKK....",
    "....KKJWHHHHHHHHWWJJJJJIIIIIIIIIJJJJSKK....",
    "....KKJWKUUHHUUKWWWIIIIIIIIIIIIIJJJJJKK....",
    "...KKKIWKLLHHLUKWWIIIIIIIIIIIIIIJJJJJKKK...",
    "...KKSIWKHHHHHHKWWIIIIIIIIIIIITTTTTTJSKK...",
    "...KKSIWKLLHHLUKWWIIIIIIIIIIIITTTTTTJSKK...",
    "...KKJIWKUUHHUUKWWIIIIIIIIIIIIIIJJJJJSKK...",
    "...KKJJJKUUHHUUKWWIIIIIIIKIIIIIIJJJJJSKK...",
    "..KKKJJJKKKKKKKKWWIIIIKKKKKKKIIIIJJJJSKKK..",
    "..KKSJWWWWWWJJJJWWIIIKKHHHHHKKIIIJJJJSSKK..",
    "..KKSJWWWWWWJJJJWWIIIKHOOOOOHKIIIJJJJJSKK..",
    "..KKSIWWWWWWWWWWWWIIKHHOOHOVVHKIIJJJJJSKK..",
    "..KKSIWWWWWWWWWWWWIIKHOVVHOVVHKIIJJJJJSKK..",
    "..KKJIWWWWWWWWWWWWIIKHOVVHOVVHKIIJJJJJSKK..",
    ".KKKJIWWWWWWWWWWWWIKHHOVVHOVVHHKTTTTTJSKKK.",
    ".KKSJIWWWWWIIIIIWWIKHHOVVHOVVHHKTTTTTJSSKK.",
    ".KKSJIWWWWWIIIIIWIIKHHOVVHOVVHHKIJJJJJSSKK.",
    ".KKSJIWWWWWWWWWWWIIKHHOVVHOVVHHKJJJJJJSSKK.",
    ".KKSIWWWWWWWWWWWWIIKHHOVVHOYYHHKJJJJJJJSKK.",
    "KKKJIWWWWWWWWWWWWIIKHHOVVHOYYHHKIIJJJJJSKK.",
    "KKSSSSWWWWWWWWWWWIIKHHOVVHOVVHHKIIJJJJSSKKK",
    "KKSCCCCAASCCCCAASCCKHHOVVHOVVHHKCCCABAABSKK",
    "KKSAAAAAASAAAAAASAAKHHOVVHOVVHHKAAAABAABSKK",
    "KKSAAAAAASAAAAAASAAKHHOVVHOVVHHKAAAABBBBSKK",
    "KKSSSSSSSSSSSSSSSSSKHHOVVHOVVHHKSSSSBBBBSKK",
    "KKKKSSSSSSSSSSSSSSSKHHOOOOOOOHHKSSSSSSKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const roof = { x: 18, y: 10, rows: [
    "....................KKKK..................",
    "..................KKKKKKKKK...............",
    ".................KKKKRMKKKKKK.............",
    "...............KKKKRRRPEMHKKKK............",
    "..............KKKKRRPPRRREMHKKKK..........",
    ".............KKKHRPPPPRMRREEMKKKK.........",
    "...........KKKKRPPPPPRRRMRREEMMKKK........",
    "..........KKKKPPPPPPRRRRMRREEMMMKK........",
    ".........KKKRPPPPPPPRRRRRMRREEMMKKK.......",
    "........KKKRPPPPPPPRRRRRRMRREEEMMKKK......",
    ".......KKKRRPWWPPPRRRRRRRRMREEEMMMKKK.....",
    "......KKKERPPWWPPRRRRRREEEMRREEEMMHKK.....",
    ".....KKKMRRPPPPPREEEEEERRRRMREEEEMMKKK....",
    ".....KKHRRPPPEEEERRRRRRRRRRMRREEEMMMKKK...",
    "....KKKERPPPPPRRRRRRRRRRRRRRMREEEEMMMKK...",
    "...KKKMRRPPPPRRRRRRRRRRRRRRRMREEEEEMMKKK..",
    "..KKKMRRPPPPRRRRRRRRRRRRRREEEMREEEEMMMKKK.",
    "..KKMRRRRRRRRRRRRRRREEEEEERRRMREEEEEMMMKK.",
    ".KKKERRRRRRRRRRREEEERRRRRRRREEMEEEEEMMMKKK",
    "KKKMRRRRRRRRRRRRRRRRRREEEEEEEEEEEEEMMMMMKK",
    "KKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMKK",
    "KKHHMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKHHHHMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMHHHHKK",
    "KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK",
    ".KKKKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKK.",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const hub = { x: 28, y: 26, rows: [
    "...KKKKK...",
    "..KKHHHKK..",
    ".KKHGGOHKK.",
    "KKHYYGGOHKK",
    "KHGYYGGGOHK",
    "KHGGGKKGOHK",
    "KHOGGKKOOHK",
    "KKHOGGOOHKK",
    ".KKHOOOHKK.",
    "..KKHHHKK..",
    "...KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(tower);
    paint(roof);
    const angle = ((frame + 12) % 24) * Math.PI / 48;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const cx = hub.x + 3, cy = hub.y + 3;
    for (let y = -24; y <= 24; y++) {
      for (let x = -24; x <= 24; x++) {
        const u = x * cos + y * sin;
        const v = y * cos - x * sin;
        const across = Math.abs(u) > Math.abs(v) ? v : u;
        const depth = Math.max(Math.abs(u), Math.abs(v));
        const side = Math.abs(across);
        if (side > 5.0 || depth > 23.5 || side + depth > 27.3 || depth < 4) continue;
        const col = (Math.abs(u) > Math.abs(v) ? Math.sign(u) : -Math.sign(v)) * across;
        let color = "K";
        if (depth < 6.5) {
          if (side > 2.6) continue;
          color = side > 1.5 ? "K" : "O";
        } else if (depth < 22 && side < 3.65 && depth > 7.5) {
          if (Math.abs(depth - 12) < 1 || Math.abs(depth - 17) < 1) color = "H";
          else if (side > 2.95 || side < 0.76) color = "O";
          else color = col < 0 ? "W" : "I";
        }
        dot(cx + x, cy + y, color);
      }
    }
    paint(hub, -2, -2);
    return canvas;
  };
})();
return windmill_16bit;
},
function(){
const lantern_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#479686", S: "#8893b6", C: "#daeaff",
    W: "#fffada", R: "#f75218", E: "#c12d18", G: "#ffbf2f",
    Y: "#ffe466", O: "#be631b", H: "#80371c", V: "#23313a",
    N: "#256062", L: "#9cdac2", Q: "#ffbd5d", J: "#f48a25",
    T: "#ff8e17"
  };

  const glass = { x: 20, y: 25, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK",
    "KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK",
    "KKVSSSSSSSSSSSSSSSSSSSSSSSSSSSVKK",
    "KKVSLLQQOHHHHHHHHHHHHHHHOQQLLSVKK",
    "KKVSLLQQOHHHHHHHHHHHHHHHOQQLLSVKK",
    "KKVSLLQQOHHHHHHHHHHHHHHHOQQLLSVKK",
    "KKVSLLQQOHHHHHHHHHHHHHHHOQQLLSVKK",
    "KKVSLWWWOHHHHHHHHHHHHHHHOQQLLSVKK",
    "KKVSLWWWOHHHHHHHHHHHHHHHOQQLLSVKK",
    "KKVSLWWWOHHHHHHHHHHHHHHHOQQLLSVKK",
    "KKVSLWWQOJJJJJJJJJJJJJJJOQQLLSVKK",
    "KKVSLWWQOJJJJJGGGGGJJJJJOQQLLSVKK",
    "KKVSLWWQOJJJGGGGGGGGGJJJOQQLLSVKK",
    "KKVSLWWQOJJGGYYYYYYYGGJJOQQLLSVKK",
    "KKVSLLQQOJGYYYYYYYYYYYGJOQQLLSVKK",
    "KKVSLLQQOGGYYYYYYYYYYYGGOQCCLSVKK",
    "KKVSLWWQOGYYYYYYYYYYYYYGOQCCLSVKK",
    "KKVSLWWQGYYYYYYYYYYYYYYYGQWWLSVKK",
    "KKVSLWWQGYYYYYYYYYYYYYYYGQWWLSVKK",
    "KKVSLLQQGYYYYYYYYYYYYYYYGQWWLSVKK",
    "KKVSLLQQGYYYYYYYYYYYYYYYGQWWLSVKK",
    "KKVSLLQQGYYYYYYYYYYYYYYYGQQLLSVKK",
    "KKVSLLQQGYYYYYYYYYYYYYYYGQQLLSVKK",
    "KKVSLLQQGYYYYYYYYYYYYYYYGQQLLSVKK",
    "KKVSLLQQOGYYYYYYYYYYYYYGOQQLLSVKK",
    "KKVVVVQQOGGYYYYYYYYYYYGGOQQVVVVKK",
    "KKVVVVVVVVGYYYYYYYYYYYGVVVVVVVVKK",
    "KKKKKKKKKKKGGYYYYYYYGGKKKKKKKKKKK",
    ".KKKKKKKKKKKGGGGGGGGGKKKKKKKKKKK.",
    "..........KKKKGGGGGKKKK..........",
    "...........KKKKKKKKKKK...........",
    ".............KKKKKKK............."
  ] };

  const loop = { x: 26, y: 7, rows: [
    "......KKKKKKKKK......",
    "....KKKKKKKKKKKKK....",
    "...KKKKYYYYYGOKKKK...",
    "..KKKYYYYYYGGGGOKKK..",
    ".KKKYYWYYYYGGGYGGKKK.",
    ".KKYYWWKKKKKKKGGGOKK.",
    "KKKYWWWK.....KGGGGKKK",
    "KKOYGKK.......KKGGOKK",
    "KKOYGKK.......KKGGOKK",
    "KKOYGKK.......KKGGOKK",
    "KKOYGKKK.....KKKGGOKK",
    "KKOYGHKKKKKKKKKHGGOKK",
    "KKKOYGHKKKKKKKHGGOKKK",
    ".KKOYYHHHHKHHHHGGOKK.",
    ".KKKOOYGHHHHHGGOOKKK.",
    "..KKKOOOYGGGGOOOKKK..",
    "...KKKKOOOOOOOKKKK...",
    "....KKKKKKKKKKKKK....",
    "......KKKKKKKKK......"
  ] };

  const lid = { x: 16, y: 17, rows: [
    ".............KKKKKKKKKKKKKKK.............",
    "............KKKKKKKKKKKKKKKKK............",
    "...........KKKNLLLLBBNNNNNNKKK...........",
    "...........KKVNBBBBBBNNNNNNVKK...........",
    "...........KKVNNKKNNKKNNKKNVKK...........",
    "...........KKVNNKKNNKKNNKKNVKK...........",
    ".........KKKKVNNNNNNNNNNNNVVKKKK.........",
    "......KKKKKKNNBBBBBBBBNNNNNNVKKKKK.......",
    "....KKKKKKNNWWWBBBBBBNNNNNNNNVVKKKKK.....",
    "...KKKKVNNBLWWWBBBBBNNNNNNNNNNVVVKKKKK...",
    "..KKKVNNBLLBBBBBBBBNNNNNNNNNNNNNVVVKKKKK.",
    ".KKKNNBBBBBBBBBBBBNNNNNNNNNNNNNNNVVVVKKKK",
    "KKKNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVKK",
    "KKVOGGGGYYYYYYYYYGGGGGGGGGGGGGGGGOOOOOVKK",
    "KKVOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOVKK",
    "KKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const posts = { x: 17, y: 31, rows: [
    ".KKKKKK.........................KKKKKK.",
    "KKKKKKKK.......................KKKKKKKK",
    "KKNNVVKK.......................KKNNVVKK",
    "KKGGOVKK.......................KKGGOVKK",
    "KKOOOVKK.......................KKOOOVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKBNVVKK.......................KKBNVVKK",
    "KKNNVVKK.......................KKNNVVKK",
    "KKNNVVKK.......................KKNNVVKK",
    "KKGGOVKK.......................KKGGOVKK",
    "KKOOOVKK.......................KKOOOVKK",
    "KKVVVVKK.......................KKVVVVKK",
    "KKVVVVKK.......................KKVVVVKK",
    "KKVVVVKK.......................KKVVVVKK",
    "KKKKKKKK.......................KKKKKKKK",
    ".KKKKKK.........................KKKKKK."
  ] };

  const baseplate = { x: 18, y: 49, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKVVVVVVVVVVVVVVVVVVVVVVVVVKKKK..",
    ".KKKOGGGYYYYYYYGGGGGGGGGGGGGGGOOOKKK.",
    "KKKVOGGGYYYYYYYGGGGGGGGGGGGGGGOOOVKKK",
    "KKVVOOOOOOOOOOOOOHHHOOOOOOOOOOOOOVVKK",
    "KKVNNNBLLLLLBBBBHYYGHNNNNNNNNNVVVVVKK",
    "KKVNNNBLLLLLBBBBHYYGHNNNNNNNNNVVVVVKK",
    "KKVNNNBBBBBBBBBBHGGGHNNNNNNNNNVVVVVKK",
    "KKVNNNBBBBBBBBBBVHHHNNNNNNNNNNVVVVVKK",
    "KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK",
    ".KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const fire = { x: 30, y: 34, rows: [
    "......R......",
    "......RR.....",
    ".....ERR.....",
    ".....ERRR....",
    "....ERTRR....",
    "....ERTTR.R..",
    "...ERTTTR.RR.",
    ".R.ERTYYTTRR.",
    ".RRRTYYYTTRR.",
    ".ERTYYWYTYTRR",
    "ERTTYYWWYYTRR",
    "ERTYYWWWYYTRE",
    "EETYYWWWWYTT.",
    ".ETYYYWWYYTR.",
    "..ETYYYYYTR..",
    "...ETTTTTR...",
    "....ERRRR...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const pulse = [1,1,2,2,1,1,0,0,1,2,1,0,0,1,1,2,2,2,1,0,1,1,0,1][t];
    paint(loop);
    glass.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if (pulse === 2 && color === "G") color = "Y";
        if (pulse === 2 && color === "J") color = "G";
        if (!pulse && color === "Y") color = "G";
        dot(glass.x + i, glass.y + j, color);
      }
    });
    const height = fire.rows.length - 2 + pulse;
    for (let j = 0; j < height; j++) {
      const row = fire.rows[Math.floor(j * fire.rows.length / height)];
      const bend = 1 - j / height;
      const sway = Math.round(2.25 * bend * Math.sin(t * Math.PI / 4 - 1.9 * bend));
      for (let i = 0; i < row.length; i++) {
        dot(fire.x + i + sway, fire.y + j + 4 - pulse, row[i]);
      }
    }
    paint(posts);
    paint(lid);
    paint(baseplate, 0, 2);
    return canvas;
  };
})();
return lantern_16bit;
},
function(){
const crystal_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#462b70", B: "#5d32ac", S: "#baa1df",
    C: "#e3efff", W: "#fffefd", V: "#2e1757", N: "#883bec",
    U: "#b17aff", L: "#da9aff", Q: "#f3ceff", F: "#6a4a93"
  };

  const center = { x: 24, y: 7, rows: [
    "..........KKK..........",
    ".........KKKKK.........",
    "........KKKUKKK........",
    ".......KKKQUUKKK.......",
    "......KKKWWLUUKKK......",
    ".....KKKWWWLUUUKKK.....",
    "....KKKWWWLLUUUUKKK....",
    "....KKWWWQLLLUUUUKKK...",
    "...KKKWWWQLLLUUUUUKKK..",
    "..KKKWWWQQLLLUUUUUUKKK.",
    ".KKKWWWQQLLLLUUUUUUUKKK",
    "KKKWWWQQQLLLLLUUUUUULKK",
    "KKCWWQQQQLLLLLUUUUULBKK",
    "KKUCQQQQQLLLLLUUULLBBKK",
    "KKUUCCQQLLLLLLLULBBBBKK",
    "KKUQQUCQLLLLLLLLBBBBBKK",
    "KKUQQUUWWWQQQQQBNNBBBKK",
    "KKUCQUUWWWQQQNNBNNBBBKK",
    "KKUCQUUWWWNNNNNBNNBBBKK",
    "KKUCQUULLNNNNNNBNNBBBKK",
    "KKUCQUULLNNNNNUBNNBBBKK",
    "KKUCQUULLNNNNUUBNNBBBKK",
    "KKUCQUULLNNNUUUBNNBBBKK",
    "KKUQQUULLNNNUUUBNNBBBKK",
    "KKUQQUULLNNUUUUBNNVVVKK",
    "KKUQQUULLNUUUUUBNNVVVKK",
    "KKUUUUULLUUUUUUBNNVVVKK",
    "KKUUUUULLUUUUUUBNNVVVKK",
    "KKUUUUULLUUUUUNBBBVVVKK",
    "KKUUUUULLUUUUNNBBBVVVKK",
    "KKUUUUULLUUUUNNBBBVVVKK",
    "KKUUUUULLUUUNNBBBBVVVKK",
    "KKUUUUULLUUNNBBBBBVVVKK",
    "KKUUUUULLUNBBBBBBBVVVKK",
    "KKUUUUULLNBBBBBBBBVVVKK",
    "KKUUUUULLBBBBBBBBBVVVKK",
    "KKUUUUULLBBBBBBBBBVVVKK",
    "KKUUUUULLBBBBBBBBBVVVKK",
    "KKUUUUULLBBBBBBBBBVVVKK",
    "KKUUUUUUNBBBBBBBBBVVVKK",
    "KKUUUUUUNBBBBBBBBBVVVKK",
    "KKUUUUUUNBBBBBBBBBVVVKK",
    "KKVVUUUUNBBBBBBBBVVVVKK",
    "KKVVVVUUNNNNNNNBVVVVKKK",
    "KKKVVVVVNNNNNNNNVVVKKK.",
    ".KKKKVVVNNNNNNNNVVKKK..",
    "..KKKKKVVVVVVVVVVKKK...",
    "....KKKKKVVVVVVVKKK....",
    "......KKKKKVVVVKKK.....",
    "........KKKKKVKKK......",
    "..........KKKKKK.......",
    "............KKK........"
  ] };

  const left = { x: 9, y: 22, rows: [
    "...KKK....................",
    "..KKKKKK..................",
    "..KKUKKKKK................",
    "..KKQUUKKKKK..............",
    ".KKKLQUUUKKKKK............",
    ".KKLWWQUUUUKKKKK..........",
    ".KKLWWQQUUUUUKKKK.........",
    ".KKLWWWQQUUUUUUKK.........",
    ".KKLLWWQQQUUUUVKKK........",
    "KKKLLWWQQQQUUUVVKK........",
    "KKLLLWWQQQQQUVVVKKK.......",
    "KKLLLLQQQQQQVVVVVKK.......",
    "KKLLLLLWWQUUULVVVKKK......",
    "KKNQNLLWWUUULLVVVVKK......",
    "KKKQNNNLUUUULLLVVVKKK.....",
    ".KKNQNNLUUULLLLVVVVKK.....",
    ".KKKQNNNLULLLLUVVVVKKK....",
    "..KKNQNNLULLLLUVVVVVKK....",
    "..KKKQNNNLULLUUUVVVVKK....",
    "...KKNQNNLULUUUUVVVVKKK...",
    "...KKNQNNNLUUUUUUVVVVKK...",
    "...KKKNNNNLUUUUUUVVVVKKK..",
    "....KKNNNNNLUUUUUUVVVVKK..",
    "....KKKNNNNLUUUUUUVVVVKKK.",
    ".....KKNNNNNLUUUUUUVVVVKK.",
    ".....KKNNNNNLUUUUUUVVVVKKK",
    ".....KKKNNNNNNUUUUUUVVVVKK",
    "......KKNNNNNNUUUUUUVVVVKK",
    "......KKKNNNNNNUUUBBBBBKKK",
    ".......KKNNNNNNUBBBBBBKKK.",
    ".......KKKNNNNBBBBBBBBKK..",
    "........KKNNBBBBBBBBBKKK..",
    "........KKKBBBBBBBBBKKK...",
    ".........KKBBBBBBBBKKK....",
    ".........KKKKKKKKKKKK.....",
    "..........KKKKKKKKKK......"
  ] };

  const right = { x: 36, y: 19, rows: [
    ".....................KKK...",
    "...................KKKKKK..",
    ".................KKKKKUKK..",
    "...............KKKKKLQUKK..",
    ".............KKKKKLLWQUKKK.",
    "...........KKKKKLLLWQUUUKK.",
    "..........KKKKLLLLWQQUUUKK.",
    ".........KKKLLLLLLWQQUUUKK.",
    ".........KKCLLLLLWQQQUUUKK.",
    "........KKKUCLLLWQQQUUUUKK.",
    "........KKUUUCLLQQQQUUUUKKK",
    ".......KKKUUUWWWQQQQUUUUUKK",
    ".......KKUQQUWWWQQQQUUUUUKK",
    ".......KKUQQUWWWQQQUUUULUKK",
    "......KKKQQQUNNNNQQUULLBBKK",
    "......KKUQQUUNNNNNNLLBBBKKK",
    ".....KKKQQQUUNNNNNNBBBBBKK.",
    ".....KKUQQUUNNNNNNBBBBBKKK.",
    ".....KKUQQUUNNNNNUBBBBBKK..",
    "....KKKQQQUUNNNNUUBBBBVKK..",
    "....KKUQQUUNNNUUUUBBBBKKK..",
    "....KKUQQUUNNUUUUBBBBBKK...",
    "...KKKQQQUUNUUUUUBBBBKKK...",
    "...KKUQQUUNNUUUUBBBBBKK....",
    "..KKKQQQUUNUUUUNBBBBVKK....",
    "..KKUQQUUUNUUUNBBBBBKKK....",
    "..KKUQQUUNUUNNNBBBBBKK.....",
    ".KKKUUUUUNUNNNNBBBBKKK.....",
    ".KKUUUUUUNNNNNBBBBBKK......",
    "KKKUUUUUNNNNNNBBBBKKK......",
    "KKUUUUUUNNNNNBBBBBKK.......",
    "KKUUUUUUNNNNNBBBBVKK.......",
    "KKKUUUUNNNNNNBBBBKKK.......",
    ".KKKVUUNNNNNBBBBVKK........",
    "..KKKVVVVVNNBBVVKKK........",
    "...KKKKVVVVVVVVVKK.........",
    "....KKKKVVVVKKKKKK.........",
    "......KKKKKKKKKKK..........",
    ".......KKKKKK.............."
  ] };

  const rock = { x: 11, y: 42, rows: [
    "................KKK.................................",
    "...............KKKKKK......................KKK......",
    "..............KKKFKKKKK..................KKKKKK.....",
    "......KKKKK..KKKFUFFKKKKK.......KKKKK..KKKKKFKKK....",
    ".....KKKKKKKKKKVUQUUFFKKKK....KKKKKKKKKKKKVFUFKKK...",
    "....KKKVVVKKKKVFQUUUUUFFKKK..KKKKFFFKKKKVVFUUUUKKK..",
    "....KKVFFFFFFVFQUUUUUFFVVKKKKKKVVSSSSFFDVFUUUUUUKKK.",
    "...KKKVSSSSSFFFUUUUUFFFDVVKKKKVVDFFFFFFFFUUUUUUFFKK.",
    "...KKVFFFFFFFFUUUFFFFFDDVVVKVVVVFFFFFFFFDFFUUFFFFKK.",
    "..KKKVFFFFFFFFFFFFFFFDDDVVSVVVVVFFFFFFFFFFFFFFFFVKK.",
    ".KKKVFFFFFFFDDDDDDDDDDDDDSSSFVVDDFFFFFFFFDFFFFFFVKKK",
    ".KKVDFFFFFFDDDDDDDDDDDDFSSSSSSFDDDDFFFFFDDFFFVVVVVKK",
    "KKKVDDDFFFDDDDDDDDDDDDFSSSSSSSSDDDDDDFDDDDVDDDDDVVKK",
    "KKVDDDDDDDDDDDDDDDDDDDSSSSSSSSFDDDDDDDDDDDDDDDDDVVKK",
    "KKKVDDDDDDDDDDDDDDDDDDFFSSSSFFFFDDDDDDDDDDDDDDDDVVKK",
    ".KKKVVDDDDDDDDDDDDDDDFFFFFFFFFFVDDDDDDDDDDVVVVVVVKKK",
    "..KKKKVVDDDDDDFFFFVDDFFFFFFFFFFVDDDDDDDDVVVVVVVKKKK.",
    "...KKKKVVVDDDDFFFFVVVFFFFFFFFFFVVVVDDDVVVVVVVKKKKK..",
    ".....KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKKKKKK....",
    "......KKKKKKVVVVVVVVVVVVVVVVVVVVKKKKKKKKKKKKKK......",
    "........KKKKKKKKKKKKVVVVVVVVKKKKKKKKKKKK............",
    "...........KKKKKKKKKKKKKKKKKKKKKK...................",
    "...................KKKKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  const glints = { V: "B", B: "N", N: "U", U: "L", L: "Q", Q: "W", C: "W" };
  function shine(part, step) {
    const facets = { V: 3, B: 3, N: 2, U: 1, L: 1, Q: 0, C: 0 };
    const peak = step - 2;
    part.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        let color = row[x];
        const d = peak - facets[color] * 2;
        if (Math.abs(d) < 2 && glints[color]) {
          color = glints[color];
          if (d === 0 && y < part.rows.length / 2 && glints[color]) color = glints[color];
        }
        dot(part.x + x, part.y + y, color);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    shine(center, t - 10);
    shine(left, t);
    shine(right, t - 20);
    paint(rock);
    return canvas;
  };
})();
return crystal_16bit;
},
function(){
const folder_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#593545", B: "#637296", S: "#8d9fc4",
    A: "#84b2ed", C: "#daeaff", W: "#fffefd", G: "#ffb828",
    Y: "#ffec7f", O: "#cf641a", H: "#9c4621", F: "#f7941e",
    T: "#ffd141", U: "#5584cf"
  };

  const back = { x: 7, y: 13, rows: [
    "....KKKKKKKKKKKKKKK...............................",
    "...KKKKKKKKKKKKKKKKK..............................",
    "..KKKGGGGGGGGGGGGGKKK.............................",
    ".KKKGYWWWWWWWYYYYGGKKK............................",
    "KKKGGYYYYYYYYYYYYGGGKKK...........................",
    "KKGGGGGGGGGGGGGGGGGGGKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "KKGGGGGGGGGGGGGGGGGGGGKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "KKGGGGGGGGGGGGGGGGGGGFFFFFFFFFFFFFFFFFFFFFFFFKKK..",
    "KKGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOOOOOOOOOOOOOKKK.",
    "KKGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK",
    "KKGGGGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK",
    "KKGGGGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHKK",
    "KKGGGGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHKK",
    "KKGGGGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGGOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGGOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKGOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const paper = { x: 14, y: 18, rows: [
    "...DDDDDDDDDDDDDDDDDDDDDDDDDDD.......",
    "..DCWWWWWWWWWWWWWWWWWWWWWWWWBSD......",
    ".DCWWWWWWWWWWWWWWWWWWWWWWWWWBCSD.....",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWBCCSD....",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWBCCCSD...",
    "DCWWWWUUUUUUUUUUUUUUUWWWWWWWBCCCCSD..",
    "DCWWWWUUUUUUUUUUUUUUUWWWWWWWBCCCCCSD.",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWBCCCCCCSD",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWBBBBBBBBD",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSD",
    "DCWWWWAAAAAAAAAAAAAAAAAAAAAAAAWWWCSSD",
    "DCWWWWAAAAAAAAAAAAAAAAAAAAAAAAWWWCSSD",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSD",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSD",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSD",
    "DCWWWWAAAAAAAAAAAAAAAAAWWWWWWWWWWCSSD",
    "DCWWWWAAAAAAAAAAAAAAAAAWWWWWWWWWWCSSD",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSD",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSD",
    "DCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    "DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSD",
    ".DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD."
  ] };

  const cover = { x: 9, y: 9, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFKKK..",
    ".KKKGYWWWWWWWWWWWWYYYYYYYYYYYYYYYYYYYYYYYYGGFKKK.",
    "KKKGTYWWWWWWWWWWWWYYYYYYYYYYYYYYYYYYYYYYYYGGFFKKK",
    "KKGTWWWWWWWWWWWWWWTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGTWWWWWWTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGTYYTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGTYYTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGTYYTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGTYYTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGTYYTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGFFKK",
    "KKGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTFFFFGFFKK",
    "KKFGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTFFFFGFFKK",
    "KKFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGFFFFFFFKK",
    "KKOFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGFFFFOKK",
    "KKKOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOKKK",
    ".KKKOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOKKK.",
    "..KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (frame + 3) % 40;
    const open = [0, 1, 2, 4, 6, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 6, 4, 2, 1][t] || 0;
    const lift = [0, 0, 1, 2, 4, 6, 8, 9, 8, 7, 7, 7, 7, 7, 7, 7, 6, 4, 2, 1][t] || 0;
    paint(back);
    paint(paper, 2, -lift);
    const height = cover.rows.length - open;
    for (let j = 0; j < height; j++) {
      const source = j < 6 ? j : j >= height - 6 ? j + open : Math.floor(j * cover.rows.length / height);
      const row = cover.rows[source];
      const shift = Math.round(open * 0.54 * (1 - j / height));
      for (let i = 0; i < row.length; i++) {
        dot(cover.x + i + shift, cover.y + 18 + open + j, row[i]);
      }
    }
    return canvas;
  };
})();
return folder_16bit;
},
function(){
const chat_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211a34", D: "#233760", B: "#466191", C: "#dcf8ff",
    W: "#fffefd", L: "#b9eeff", T: "#8ed6ff", U: "#5eafea",
    N: "#4775b7"
  };

  const bubble = { x: 6, y: 8, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKKLLLLLLLLLLLLLLLLLLLLLLLTTTTTTTKKKKKK.....",
    "....KKKKLCCCCCCCCCCCCCCCCCCCCCCCCCCCCTTTTTTTKKKK....",
    "...KKKLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCTTTTTTTKKK...",
    "..KKKLCCCCCWWWWWWWWWWWWCCCCCCCCCCCCCCCCCTTTTTTTKKK..",
    "..KKLCCCCCCWWWWWWWWWWWWLLLLLLLLLLLLLLLLLLTTTTTTTKK..",
    ".KKKLCCCWWWWWWWWWWWWWWWLLLLLLLLLLLLLLLLLLTTTTTTTKKK.",
    ".KKLCCCCWWWWWWWCCCCLLLLLLLLLLLLLLLLLLLLLLLTTTTTUUKK.",
    ".KKLCCCCWWWWWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLTTTTTUUKK.",
    "KKKLCCCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLTTTTTUUKKK",
    "KKLCCCWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLTTTTTUUKK",
    "KKLCCCWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUNNKK",
    "KKLCCCWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTLLTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTCCCLLTTUUUNNKK",
    "KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTCCCLLTTUUUNNKK",
    "KKKLCCCTTTTTTTTTTTTTTTTTTTTLLLLLLLLLLLCCCTTTUUUNNKKK",
    ".KKLCCCTTTTTTTTTTTTTTTTTTTTLLLLLLLLLLLLTTTTTUUUNNKK.",
    ".KKLCCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTUUUNNKK.",
    ".KKKUUUUULLLLLTTTTTTTTUUUUUUUUUUUUUUUUUUUUUUUUNNKKK.",
    "..KKUUUUUULLLLTTTTTTTUUUUUUUUUUUUUUUUUUUUUUUUUNNKK..",
    "..KKKUUUUNULLLLTTTTTTUUUUUUUUUUUUUUUUUUUUUUUUNNKKK..",
    "...KKKNNNNNTLLLTTTTTUUUUNNNNNNNNNNNNNNNNNNNNNNKKK...",
    "....KKKKNNNTLLLTTTTUUUUNNNNNNNNNNNNNNNNNNNNNKKKK....",
    ".....KKKKNNULLTTTTTUUUNNNNNNNNNNNNNNNNNNNKKKKKK.....",
    ".......KKNNLLLTTTTUUUUNNKKKKKKKKKKKKKKKKKKKKK.......",
    ".......KKNNLLTTTTUUUUNNKKKKKKKKKKKKKKKKKKK..........",
    ".......KKNUTTTTUUUUUNNKKK...........................",
    "......KKKNUTTUUUUUNNNKKK............................",
    "......KKNUTUUUUUNNNNKKK.............................",
    ".....KKKNUUUUUNNNNKKKK..............................",
    ".....KKNUUNNNNNNKKKKK...............................",
    "....KKKNNNNNNKKKKKK.................................",
    "....KKNNNKKKKKKKK...................................",
    "....KKKKKKKKKK......................................",
    ".....KKKKK.........................................."
  ] };

  const dotMark = { x: 5, y: 8, rows: [
    "..NNNN..",
    ".NDDDDN.",
    "NDBBDDDN",
    "NDBBDDDN",
    "NDDDDDDN",
    "NDDDDDDN",
    ".NKKKKN.",
    "..NNNN.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(bubble);
    const bounce = [0, 1, 3, 5, 5, 3, 1, 0, -1, 0];
    for (let i = 0; i < 3; i++) {
      const t = (frame + 30 - i * 5) % 30;
      const lift = bounce[t] || 0;
      paint(dotMark, 10 + i * 13, 16 - lift);
    }
    return canvas;
  };
})();
return chat_16bit;
}
]);
