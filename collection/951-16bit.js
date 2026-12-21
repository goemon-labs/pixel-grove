window.pixelBatch("951-16bit",[
function(){
const broccoli_16bit = (() => {
  // ブロッコリー　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#52b33b", T: "#9bda51", G: "#258e3c",
    Y: "#ecf7a7", V: "#0e4029", N: "#146132", U: "#77b643",
    L: "#b3dc63"
  };

  const stalk = { x: 4, y: 14, rows: [
    "...............KKKKKKKKKKK....................",
    "..............KKKKKKKKKKKKK...................",
    "..............KKVVVVVVVVVKK...................",
    "..............KKVVVVVVVVVKK...................",
    "..............KKVVVVVVVVVKK..........KKK......",
    "..............KKVVVVVVVNVKKK........KKKKK.....",
    "...KKK........KKVVVVVNNNVVKK.......KKKVKKK....",
    "..KKKKKK......KKVVVNNNNNVVKK......KKKVVVKKK...",
    "..KKVKKKK.....KKVNNNNNNNVVKK.....KKKVVVNVKKK..",
    ".KKKVVVKKKK...KKVNNNNUUNNVKK....KKKVVVNNNVKK..",
    ".KKVVNVVKKKK..KKVNUUUUUNNVKK..KKKKVVNNNNNNKKK.",
    ".KKVVNNNVVKKKKKKVNUUUUUNNVKK.KKKKVVNNNNNNNVKKK",
    ".KKVNNNNNVVKKKKKVNUUUUUNNVKKKKKVVVNNNUNNNNNVKK",
    "KKKVNNNNNNNVVKKKVNUUUUUUNVKKKKVVVNNNUUNNNNVKKK",
    "KKVNNNNNNNNNVVKKVNUUUUUUNVVKKVVNNNUUUNNNNVVKK.",
    "KKVVNNNUUUNNNNVVVNUUUUUUNVVKVVNNNUUUUNNNNVKKK.",
    "KKKVVVNNUUUUUNNVVNNUUUUUNNVVVNNNUUUUNNNNVKKK..",
    ".KKKKVVNNUULUUUNNNNUULUUNNVNNNUUUUUUNNNVVKK...",
    "..KKKKVVNNUULLUUNNNUULUUNNNNNUUUUUUNNNVVKKK...",
    "....KKKKVVNUULLLUNNUULLUUNNNUUUUUNNNVVKKKK....",
    ".....KKKKKVNUULLLLUUULLUUNUULUUNNVVVKKKKK.....",
    ".......KKKKVNUULLLLULLLUUULLUNNVVVKKKKK.......",
    ".........KKVNNUULLLLLLLLLLLUUNNVKKKKK.........",
    ".........KKKVNNULLLLLLLLLLUUNNVKKKK...........",
    "..........KKVVNULLLLLLLLLLUUNVVKK.............",
    "..........KKKVNLLYYLLLLLLUUNNVKKK.............",
    "...........KKVNLLYYLLLLLUUUNVKKK..............",
    "...........KKVNLLYYLLLLUUUNNVKK...............",
    "...........KKVNLLYYLLLLUUUNNVKK...............",
    "...........KKVULYYYLLLYUUUNNVKK...............",
    "..........KKKNULYYLLLLYUUUNNVKK...............",
    "..........KKVNLLYYLLLLYUUUNNVKK...............",
    "..........KKVNLLYYVVVVVUUUNNVKK...............",
    "..........KKVNVVVLLLLLLLVVVNVKK...............",
    "..........KKVVLLYYYYYYYLLLLVVKK...............",
    "..........KKVLYYYYYYYYYYYLLLVKK...............",
    "..........KKKVLLYYYYYYYLLLLVKKK...............",
    "...........KKKVVVLLLLLLLVVVKKK................",
    "............KKKKKKVVVVVKKKKKK.................",
    ".............KKKKKKKKKKKKKKK..................",
    ".................KKKKKKK......................"
  ] };

  const top = { x: 9, y: -2, rows: [
    ".............KKKK.............",
    "............KOOOGKK...........",
    ".......KKKKKOTTOOGNKKKK.......",
    "......KOOOGOOTTOOOGOOOGKK.....",
    ".....KOTTOOOOOOOOTOTTOOGNK....",
    "....KOOTTOOOOOOOOOOTTOOOGNK...",
    "...KGOOOOOOGOOOOOOOOOOOOGGVK..",
    "...KGOOOOOOOTTTGGOOOOOOOGGNK..",
    "..KVGGOOOGOOTTTOGGOOOOOGGGNVK.",
    "..KVGOTTOOOOOOOOOGGOOOGGGNNVK.",
    "..KGOOTTOOGOOOOOGGGGGOOGNGNVK.",
    ".KGGOOOOOOGGOOOGGGGNGOOGGGNNK.",
    ".KGGOOOOOOOGGGGGGGGNNGGGNGNNVK",
    "KVGGGOOOOOGGGGGGOOGGNNGNGNNNVK",
    "KVNGGGOOOGGGOGNNOOGGGNNNNNNVVK",
    "KVVNGGGGGGGOOGGNNGGGNNNNNNNVK.",
    ".KVNNGGGGGNGGGNNNNGNNNNNNNVVK.",
    ".KVVNNNNNNNNGNNNNNNNNNNNVVVK..",
    "..KVVVNNNNNNNNNNNNNNNNNVVVK...",
    "...KVVVVNNNNNNNNNNNNNNVVKK....",
    "....KKVVVNNNNNNNVNNNVVVK......",
    "......KKVVVNNNVVVVVVVVK.......",
    "........KVVVVVVVVVVVKK........",
    ".........KKVVVKKKKKK..........",
    "...........KKK................"
  ] };

  const leftBack = { x: -1, y: 3, rows: [
    "..........KKKK...........",
    ".........KTTGGKK.........",
    ".......KKGTTOGGVKKK......",
    ".....KKVGOOOOOTTTGGKK....",
    "....KTTGGGOOOGTTTOGGVK...",
    "...KGTTOGGGOGGOOOOOGGVK..",
    "..KGOOOOOOOOGGGOOOGGGNK..",
    "..KGGOOOOOOOOGGGOGGGGNVK.",
    ".KVGTTGOOOOOOOGGGGGGNNVK.",
    ".KVGTTOGOOOOOGGGGOOGGNVK.",
    ".KGOOOOGGOOOGGGGGOOGGNNK.",
    ".KGGOOOGGGGGGGGGNGGGGNNVK",
    "KVGGGOGGGGGGGOOGNNGGNNNVK",
    "KVNGGGGGGOGGGOOGGNNNNNVVK",
    "KVVNGGGGGGGNNGGGNNNNNVVK.",
    ".KVVNNNNNGNNNNGNNNNNVVVK.",
    ".KVVVNNNNNNNNNNNNNNVVVK..",
    "..KVVVNNNNNNNNNNNNVVKK...",
    "...KKVVNNNNNVVNNNVVVK....",
    "....KVVVNNNVVVVVVVVK.....",
    ".....KVVVVVVVVVVVKK......",
    "......KKVVVKKKKKK........",
    "........KKK.............."
  ] };

  const rightBack = { x: 25, y: 3, rows: [
    "...........KKKKK...........",
    "........KKKOOGGVKKK........",
    ".....KKKVVGOOOGGVVVKK......",
    "....KOOGGGOOOOOTOOGGNKK....",
    "...KGOOOGGGOOOGTOOOGGNVK...",
    "..KGOOOOOGGGOGGOOOOOGGNVK..",
    "..KGGOOOGGOOOGGGOOOGGGNNK..",
    ".KVGGGOGGOOOOOGGGOGGGGNNVK.",
    ".KVNOOGGOOOOOOOGGGGGGGNNVK.",
    ".KVGOOOGGOOOOOGGGGOOGNGNVK.",
    ".KGOOOOOGGOOOGGGGGOOGGGNNK.",
    ".KGGOOOGGGGGGGGGGNGGGNGNNVK",
    "KVGGGOGGGGGGGGOOGGNGNGNNNVK",
    "KVNGGGGGGOOGNNOOGGGNNNNNVVK",
    "KVVNGGGGGOOGGNNGGGNNNNNVVK.",
    ".KVVNNNNNGGGNNNNGNNNNNVVVK.",
    ".KVVVNNNNNGNNNNNNNNNVVVVK..",
    "..KVVVVNNNNNNNNNNNNVVVVK...",
    "...KKVVVNNNNNVVNNNVVVVK....",
    ".....KVVVNNNVVVVVVVVKK.....",
    "......KVVVVVVVVVVVVK.......",
    ".......KKVVVVVVVKKK........",
    ".........KKKKKKK..........."
  ] };

  const left = { x: -3, y: 9, rows: [
    "..........KKKK...........",
    ".........KTTGGKKKKK......",
    ".....KKKKGTTOGGGGGNKK....",
    "....KTTGGOOOOOTTTGGNVK...",
    "...KGTTOGGOOOGTTTOGGNVK..",
    "..KGOOOOOOOOGGOOOOOGGNK..",
    "..KGGOOOOOOOOGGOOOGGGNVK.",
    ".KVGTTGOOOOOOOGGOGGGGNVK.",
    ".KVGTTOGOOOOOGGGGOOGGNVK.",
    ".KGOOOOGGOOOGGGGGOOGGNNK.",
    ".KGGOOOGGGGGGGGGNGGGGNNVK",
    "KVGGGOGGGGGGGOOGGNGGNNNVK",
    "KVNGGGGGGOGGNOOGNNNNNNVVK",
    "KVVNGGGGGGGNNNGNNNNNNVVK.",
    ".KVVNNNNNGNNNNNNNNNNVVVK.",
    ".KVVVNNNNNNNNNNNNNNVVVK..",
    "..KVVVVNNNNNVNNNNNVVKK...",
    "...KKVVVNNNVVVNNNVVVK....",
    ".....KVVVVVVVVVVVVVK.....",
    "......KKVVVKKKVVVKK......",
    "........KKK...KKK........"
  ] };

  const right = { x: 30, y: 9, rows: [
    "..........KKKK...........",
    ".........KOOGGKKKKK......",
    ".....KKKKGOOOGGGGGNKK....",
    "....KOOGGOOOOOTOOGGNVK...",
    "...KGOOOGGOOOGTOOOGGNVK..",
    "..KGOOOOOOOOGGOOOOOGGNK..",
    "..KGGOOOOOOOOGGOOOGGGNVK.",
    ".KVGOOGOOOOOOOGGOGGGGNVK.",
    ".KVGOOOGOOOOOGGGGOOGGNVK.",
    ".KGOOOOGGOOOGGGGGOOGGNNK.",
    ".KGGOOOGGGGGGGGGNGGGGNNVK",
    "KVGGGOGGGGGGGOOGGNGGNNNVK",
    "KVNGGGGGGOGGNOOGNNNNNNVVK",
    "KVVNGGGGGGGNNNGNNNNNNVVK.",
    ".KVVNNNNNGNNNNNNNNNNVVVK.",
    ".KVVVNNNNNNNNNNNNNNVVVK..",
    "..KVVVVNNNNNVNNNNNVVKK...",
    "...KKVVVNNNVVVNNNVVVK....",
    ".....KVVVVVVVVVVVVVK.....",
    "......KKVVVKKKVVVKK......",
    "........KKK...KKK........"
  ] };

  const middle = { x: 11, y: 6, rows: [
    ".............KKKK..............",
    "............KOOOGKK............",
    "...........KOTTOOGNKKKKK.......",
    "......KKKKKOOTTOOOGOOOGNKK.....",
    ".....KOOOGGOOOOOOTOTTOOGNNK....",
    "....KOTTOOGOOOOOOOOTTOOOGNNK...",
    "...KOOTTOOOGOOOOOOOOOOOOGGNVK..",
    "..KGOOOOOOOGTTTGGOOOOOOOGGNNK..",
    "..KGOOOOGOOOTTTOGGOOOOOGGGNNVK.",
    ".KVGOTTOOGOOOOOOOGGOOOGGGGNNVK.",
    ".KVOOTTOOOGOOOOOGGGGGOOGNNGNVK.",
    ".KGOOOOOOOGGOOOGGGGNGOOGGNGNNK.",
    ".KGOOOOOOOGGGGGGGGGNNGGGNNGNNVK",
    "KVGGOOOOOGGGOGGGOOGGNNGNNGNNNVK",
    "KVNGGOOOGGGOOGGNOOGGGNNNGNNNVVK",
    "KVVNGGGGGGNGGGNNNGGGNNNNNNNNVK.",
    ".KVNNGGGGNNNGNNNNNGNNNNNNNNVVK.",
    ".KVVNNNNNNNNNNNNNNNNNNNNNVVVK..",
    "..KVVVNNNNNNNNNNNNNNNNNVVVVK...",
    "...KVVVNNNNNNNNNNNNNNNVVVKK....",
    "....KKVVNNNNNNNVVNNNVVVKK......",
    "......KVVVNNNVVVVVVVVVK........",
    ".......KVVVVVVVKKVVVKK.........",
    "........KKVVVKK..KKK...........",
    "..........KKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const weight = (y, phase) => (40 - y) * .067 * Math.sin(a + phase);
    bend(stalk, (i, y) => Math.max(0, 40 - y) * .045 * Math.sin(a));
    bend(top, (i, y) => weight(y, -.32));
    bend(leftBack, (i, y) => weight(y, .25));
    bend(rightBack, (i, y) => weight(y, -.2));
    bend(left, (i, y) => weight(y, .5));
    bend(right, (i, y) => weight(y, 0));
    bend(middle, (i, y) => weight(y, .2), Math.round(.62 * Math.cos(a)));
    return canvas;
  };
})();
return broccoli_16bit;
},
function(){
const pumpkin_16bit = (() => {
  // かぼちゃ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#543720", O: "#95712e", T: "#daa44e",
    Y: "#c4e862", I: "#ffe083", V: "#092d27", N: "#105132",
    U: "#2d9b46", L: "#7dd150", Z: "#15704b"
  };

  const pumpkin = { x: -3, y: -2, rows: [
    "..............................KKKK.........................",
    "............................KKKKKKKK.......................",
    "..........................KKKKKHHKKKKK.....................",
    ".........................KKKKHHIIIHKKKK....................",
    "........................KKKHHIIIIIOHHKK....................",
    "........................KKHHOIIIOOHHKKK....................",
    "........................KKHOOTTOOOHHKK.....................",
    "........................KKHOOTTOOHHKKK.....................",
    ".......................KKKHOOTTOHHKKK......................",
    ".................KKKKKKKKHHOOTTOHHKKKKKKK..................",
    "..........KKKKKKKKKKKKKKKHHOTTTOHHKKKKKKKKKKKKKK...........",
    "........KKKKKKKKKKZZZNZZZHHOTTOOOHZZZZZNKKKKKKKKKKK........",
    "......KKKKKZZZNZZUUUZZZVVHHOTTOOOHVVUUZZZZNZZZNKKKKK.......",
    ".....KKKKZUUUZUUUUYLLVVVHHOOTTOOOHHVVVLUUZZNUZZZNNKKK......",
    "....KKKUUUUYLUUUUYLLUVHHOOOOTTOOOOOHVVLLUUZZNLUUZZNKKK.....",
    "...KKKUUUUYLUUUUUYLLVHHOOOOOOOOOOOOOHVVLUUUZZNLUUZZNKKK....",
    "...KKUUUUULUUUYYULLUHHHHHHHHOOOHHHHHHHULLUUUZNNLUUZNNKKK...",
    "..KKKUUUUYLUUYYYYLLUUVVVYYVHHOHHVVVVVVYLLUUUZZNVUUZZNVKK...",
    "..KKUUUUYLUUYYYYLLUUUUYYYYVVHHHVVVVVVUUYLLUUUZNNLUUZNNKKK..",
    ".KKKUULUYLUYYYUYLLUUUYYYYUUVVHVVUUZNNUUYLLUUUZZNVUUZZNVKK..",
    ".KKUULUYLUUYYUYLUUUUUYYUUUUYLUUUUUZZNVLUYLUUUZZNVUUUZNNKKK.",
    ".KKUULUULUUULUULUUUUUUUUUUUULUUUUUZZNVLUULUUUUZNNUUUZNNVKK.",
    ".KKUULUULUULUYLLUUUUUUUUULUYLLUUUUZZNNULUYLLUUZNNVUUZNNVKK.",
    ".KKUUUULLUUUUULLUUUUUUUUUUUYLLUUUUUZNNVUUULLUUZZNVLUZZNVKK.",
    "KKKUUUULLUUUUULLUUUUUUUUUUUYLLUUUUUZNNVUUULLUUZZNVLUZZNNKKK",
    "KKVZUUULLUUUULLUUUUUUUUUUUUULLUUUUUZZNVUUUULLUZZNNLZZZNNVKK",
    "KKVZLUULVZLUULLUUUUUUUUUULUULLUUUUUZZNVULUULLZZZNNVZZZNNVKK",
    "KKVZLUULVZLUULLUUUUUUUUUULUULLUUUUUZZNNULUULLZZZNNVZZZNNVKK",
    "KKVNLUULVZLUULLUUUUVZUUUULUULLUUUUZZZNNVLUULLZZZNNVLZNNNVKK",
    "KKVNLZULVZLUULUUUUUVZUUUULUULUUUUUZZZNNVLUULZZZZNNVZZNNNVKK",
    "KKVNLZZUVNLUULUUUUUVZUUUULUULUUUUUZZZNNVLUULZZZNNNVZZNNNVKK",
    "KKVVZZZLVNZZUUUUUUUVZUUUUUUULLUUUUZZZNNVUUUZZZZNNNVZZNNVVKK",
    "KKKVNZZUVVZZZLLUUUUVNZUUUUUULLUUUZZZNNNVUUZLLZZNNVVZNNNVKKK",
    ".KKVNZZUUVZZZUUUUUUVNZUUUUUUUUUUUZZZNNNVUZZUUZZNNVUZNNNVKK.",
    ".KKVNLZZUVNLZZUUZUUVVZZUULUULLUUZZZZNNVVZZUUZZNNNVZNNNNVKK.",
    ".KKVVNZZUVNLZZUUZZZZVZZZULUUUUUZZZZZNNVLZZUUZZNNNVZNNNVVKK.",
    ".KKKVNNZUVVNZZUUZZZZVZZZZLUUUUZZZZZZNNVZZZUUZNNNVVNNNNVKKK.",
    "..KKVVNNNUVNZZZUUZZZVNZZZLZZUUZZZZZNNNVZZUUZZNNNVNNNNVVKK..",
    "..KKKVNNNUVNNZZUZZZZVNZZZZZZUZZZZZZNNNVZZUZZNNNNVNNNNVKKK..",
    "...KKVVNNNVVNNZZUZZZVVNZZZZZUZZZZZNNNVVZUZZNNNNVVNNNVVKK...",
    "...KKKVVNNNVNNNZUUZZZVNZZZZZUUZZZZNNNVZZUUNNNNNVNNNVVKKK...",
    "....KKKVVNNVVNNNNUUZZVNNZZZZUUZZZNNNNVZUUNNNNNVVNNVVKKK....",
    ".....KKKVVVVVVNNNNNNNVVNNZZZUUZZNNNNVVNNNNNNNVVVVVVKKK.....",
    "......KKKVVVVVVNNNNNNNVNNNNZUUNNNNNNVNNNNNNNVVVVVVKKK......",
    ".......KKKKKVVVVNNNNNNVVNNNNNNNNNNNVVNNNNNNVVVVKKKKK.......",
    "........KKKKKKKVVVVNNNVVVNNNNNNNNNVVVNNNVVVVKKKKKKK........",
    "...........KKKKKVVVVVVVVVVNNNNNNNVVVVVVVVVVKKKKK...........",
    "..............KKKKKVVVKKKVVVNNNVVVKKKVVVKKKKK..............",
    "...............KKKKKKKKKKKVVVVVVVKKKKKKKKKKK...............",
    "..................KKKKK.KKKKVVVKKKK.KKKKK..................",
    ".........................KKKKKKKKK.........................",
    "...........................KKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const roll = pulse(t, 4, 12, 15, 22) - .8 * pulse(t, 17, 25, 27, 35) + .36 * pulse(t, 31, 38, 39, 46);
    for (let v = -5; v <= 51; v++) {
      const shift = Math.round((46 - v) * .085 * roll);
      for (let u = -6; u <= 59; u++) {
        const x = u - shift;
        const y = v - Math.round((x - 26) * .08 * roll);
        const c = pumpkin.rows[y - pumpkin.y]?.[x - pumpkin.x];
        if (c) dot(u, v, c);
      }
    }
    return canvas;
  };
})();
return pumpkin_16bit;
},
function(){
const corn_16bit = (() => {
  // とうもろこし　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#87391b", O: "#b9580a",
    T: "#ef8708", G: "#ffb608", Y: "#ffdf30", F: "#fff39b",
    V: "#0b4429", N: "#208336", U: "#59b62f", L: "#99dc40"
  };

  const kernels = { x: 8, y: -2, rows: [
    "..............KKKKKK..............",
    "...........KKKKKKKKKKKK...........",
    "..........KKKKKHHHHKKKKKK.........",
    "........KKKKHHHGYYOOHHKKKK........",
    ".......KKKKHHOGFFYGOOOHHKKK.......",
    "......KKKHHGYYGGGGGTYYOOHKKK......",
    ".....KKKHHGGYYOGGGTFFYTOOHKKK.....",
    ".....KKHHOGGGGOOOOTTTTTOOOHKK.....",
    "....KKKHOOOGGGOOOOOTTTOOOOHKKK....",
    "....KKHHOOOOOGYYOGYYOOOOOOOHKKK...",
    "...KKKHOGYYOGFFYGFFYGOTGGOOOHKK...",
    "...KKHHGGYYGGGGGGGGGGTTGGTOOHKKK..",
    "..KKKHOGGGGGOGGGOGGGOTTTTTOOOHKK..",
    "..KKHHOOGGGOOOOGYYOOOOTTTOOOOHKK..",
    ".KKKHOOOOOGYYOGFFYGOGGGOOOOOOHKKK.",
    ".KKHHGYYOGFFYGGGGGGGGGGGOTGGOOHKK.",
    ".KKHGGYYGGGGGGOGGGOGGGGGTTGGTOHKK.",
    ".KKHGGGGGOGGGOOOOOOOGGGOTTTTTOHKK.",
    ".KKHOGGGOOGYYOOGYYOOGGGOOTTTOOHKKK",
    ".KKHOOOOOGFFYGGFFYGGGGGGOOOOOOOHKK",
    ".KKHGYYOOGGGGGGGGGGGGGGGOOTGGOOHKK",
    ".KKGGYYGOOGGGOOGGGOOGGGOOTTGGTOHKK",
    ".KKGGGGGOOOOOOOGYYOOOOOOOTTTTTOHKK",
    "KKKOGGGOOGYYOOGFFYGOOGGGOOTTTOOHKK",
    "KKHOOOOOGFFYGOGGGGGOGGGGGOOOOOOHKK",
    "KKHOGYYOGGGGGOOGGGOOGGGGGOTGGOOHKK",
    "KKHGGYYGOGGGOOOOOOOOOGGGOTTGGTOHKK",
    "KKHGGGGGOOOOOOOGYYOOOOOOOTTTTTOHKK",
    "KKHOGGGOOGYYOOGFFYGOOGGGOOTTTOOHKK",
    "KKHGYYOOGFFYGOGGGGGOGGGGGOOTGGOHKK",
    "KKGGYYGOGGGGGOOGGGOOGGGGGOTTGGTOKK",
    "KKGGGGGOOGGGOOOOOOOOOGGGOOTTTTTOKK",
    "KKOGGGOOOGYYOOOGYYOOOGGGOOOTTTOOKK",
    "KKOOOOOOGFFYGOGFFYGOGGGGGOOOOOOOKK",
    "KKKKKKKOGGGGGOGGGGGOGGGGGOTGKKKKKK",
    ".KKKKKKKOGGGOOOGGGOOOGGGOTTKKKKKK.",
    "......KKKOOOOOOGYYOOOOOOOTKKK.....",
    ".......KKKGYYOGFFYGOGGGOOKKK......",
    "........KKKFYGGGGGGGGGGGKKK.......",
    ".........KKKGGOGGGOGGGGKKK........",
    "..........KKKOOOOOOOGGKKK.........",
    "...........KKKOGYYOOGKKK..........",
    "............KKKFFYGGKKK...........",
    ".............KKKGGGKKK............",
    "..............KKKGKKK.............",
    "...............KKKKK..............",
    "................KKK..............."
  ] };

  const leftLeaf = { x: -1, y: 13, rows: [
    ".K...............................",
    "KVKK.............................",
    "KVVVKK...........................",
    ".KVNVVKK.........................",
    ".KVVNNVVKK.......................",
    "..KVNUNNVVKK.....................",
    "..KVVNLUNNVVK....................",
    "...KVNULUUNNVK...................",
    "...KVVNLLLUUNVK..................",
    "....KVNULLLUUNVK.................",
    "....KVVNFLLLUUVVK................",
    ".....KVNUFLLLUNVK................",
    ".....KVVNFLLLUUNVK...............",
    "......KVNUFLLLUUNVK..............",
    "......KVNUFLLLLUNVVK.............",
    "......KVNNUFLLLUUNVVK............",
    "......KVVNUFLLLLUUNVK............",
    ".......KVNNLFLLLUUNVVK...........",
    ".......KVNNULLLLLUUNVVK..........",
    ".......KVNNULLLLLLUUNVK..........",
    ".......KVVNNLLLLLLUUUNVK.........",
    "........KVNNULLLLLLUUNVK.........",
    "........KVNNNLLLLLLUUUNVK........",
    "........KVVNNULLLLLLUUUNVK.......",
    ".........KVVNNULLLLLUUUUNVK......",
    "..........KVNNNULLLLLUUUNVVK.....",
    "...........KVNNUULLLLUUUUNVK.....",
    "............KVNNUULLLLUUUUNVK....",
    "............KVVNNUULLLUUUNNVVK...",
    ".............KVNNNUULLLUUNNNVK...",
    "..............KVNNNUULLLNNNNVVK..",
    "...............KVNNUUULLLNNNNVK..",
    "................KVVNUUULLNNNNVVK.",
    ".................KVVNUNNNNNNNNVK.",
    "..................KVVNNNNNNNNNVK.",
    "...................KKVVNNNNVVVVVK",
    ".....................KVVVVVVVVVVK",
    "......................KVVVVVKKKK.",
    ".......................KKKKK....."
  ] };

  const rightLeaf = { x: 20, y: 6, rows: [
    "..........................K..",
    ".........................KVK.",
    ".........................KVK.",
    "........................KVVK.",
    "........................KVNK.",
    ".......................KVVNK.",
    ".......................KVNNK.",
    "......................KVVNNK.",
    "......................KVNNNVK",
    "......................KVNNNVK",
    ".....................KVNNNNVK",
    ".....................KVNUNNVK",
    "....................KVNNUNNVK",
    "....................KVNUUNNVK",
    "...................KVNNUNNNVK",
    "...................KVNUUNNNVK",
    ".................KKVNNUUNNVK.",
    "................KVVVNUUUNNVK.",
    "...............KVVNNUUUUNNVK.",
    ".............KKVVNUUUUUNNNVK.",
    "............KVVNNUULUUUNNVK..",
    "...........KVVNNUULUUUUNNVK..",
    "..........KVVNUULFLUUUNNNVK..",
    ".........KVVNUULFLUUUUNNVK...",
    ".........KVNUULFLUUUUNNNVK...",
    "........KVNUULFLUUUNUNNVVK...",
    ".......KVVUUFFLLUUNUNNNVK....",
    "......KVVULFLLLUUNUUNNVVK....",
    ".....KVVNLFLLLUUUNUNNNVK.....",
    ".....KVNLFLLLUUUNUUNNVVK.....",
    "....KVNUFLLLLUUNUUNNNVK......",
    "...KVVULLLLLUUNUUNNNVVK......",
    "...KVNULLLLUUUNUNNNNVK.......",
    "..KVVNULLLUUUNNNNNNVVK.......",
    "..KVVULLLUUUNNNNNNVVK........",
    "..KVNULLUUUUNNNNNVVK.........",
    "..KVNLLUUUNNNNNNVVK..........",
    ".KVNNLUUUNNNNNNVVK...........",
    ".KVNUUUNNNNNNNVVK............",
    ".KVNUNNNNNNNVVVK.............",
    ".KNNNNNNNNNVVKK..............",
    "KVNNNNNNNNVVK................",
    "KVVVVNNNNVVK.................",
    ".KKKKVVVVVK..................",
    ".....KKKKK..................."
  ] };

  const end = { x: 16, y: 42, rows: [
    ".................K.",
    ".KKK...........KKVK",
    "KVVVKKKKK....KKNNVK",
    "KVVVVVVVVKKKKNNNNK.",
    ".KVNUUVVVVVNNNUNVK.",
    ".KVVNLLUUNNNUUNNK..",
    "..KVNLLLUUUUUUNVK..",
    "..KVVNLLLUUUUNNK...",
    "...KVNULLLUUNNVK...",
    "...KVVNULLNNNNVK...",
    "....KVNNNNNNNVVK...",
    "....KVVVVVVVVVVK...",
    ".....KKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    paint(kernels);
    if (t < 29) {
      const y = Math.round(t * 1.5);
      kernels.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; ++i) {
          const x = kernels.x + i, v = kernels.y + j;
          if (row[i] === "Y" && Math.abs(y - v - Math.round((x - 25) * .3)) <= 1) dot(x, v, "W");
        }
      });
    }
    bend(leftLeaf, (i, y) => (46 - y) * .077 * Math.sin(phase));
    bend(rightLeaf, (i, y) => (46 - y) * .067 * Math.sin(phase - 1.4));
    paint(end);
    return canvas;
  };
})();
return corn_16bit;
},
function(){
const cheese_16bit = (() => {
  // チーズ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#994021", O: "#db7011", T: "#f99c10",
    G: "#ffbe14", Y: "#ffdf39", I: "#ffec73", F: "#fffab7"
  };

  const wedge = { x: -2, y: -2, rows: [
    ".................KKKKK....................................",
    ".............KKKKKKKKKKK..................................",
    "...........KKKKKKKHHHKKKKK................................",
    "..........KKKKHHHHYYYHHKKKKK..............................",
    ".........KKKHHHYYYFFYYYHHKKKKKK...........................",
    ".......KKKKHHYYYFFFFFFYYYHHKKKKKK.........................",
    "......KKKKHYYYFFFFFFYYYYYYYYHHKKKKK.......................",
    ".....KKKHHYYFFFFFFYYYYYYYYYYYYHHKKKKK.....................",
    "....KKKHYYYFFFFFYYYYYYYYYYYYYYYYHHKKKKKK..................",
    "....KKHYYFFFFFYYYYOOOOOYYYYYYYYYYYYHKKKKKK................",
    "...KKKHYFFFFFYYYOOHHHHHOOYYYYYYYYYYYYHHKKKKK..............",
    "...KKHYYFFFFYYYOHHHHHHHHHOYYYYYYYYYYYYYHHKKKKK............",
    "..KKKHYFFFFYYYTTOOHHHHHOOTTYYYYYYYYTTTYYYYHKKKKKK.........",
    "..KKHYYFFFFYYYFTTTOOOOOTTTFYYYYYYYTOOOTYYYYYHKKKKKK.......",
    ".KKKHYFFFFYYYYYFTTTTTTTTTFYYYYYYYTOOOOOTYYYYYYHHKKKKK.....",
    ".KKHYYFFFFTTTYYYFFTTTTTFFYYYYYYYYFTOOOTFYYYYYYYYYHKKKKK...",
    "KKKHYFFFFTTTTTYYYYFFFFFYYYYYYYYYYYFTTTFYYYYYYYYYYYYHKKKKK.",
    "KKHYYYYYYFTTTFYYYYYYYYYYYYYYYYYYYYYFFFYYYYYYYYYYYYYYYHKKKK",
    "KKHYYYYYYYFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYHKK",
    "KKHOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYHKK",
    "KKHOYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHKK",
    "KKHOTIFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIHHHIIIIIIIIIIIIIHKK",
    "KKHOTGGGGGGGGGGGGGGGGGGGOGGGGGGGGGGGGOHHHHHOGGGGGGGGGTOHKK",
    "KKHOTGIGGGGGGHHHGGGGGGGOHOGGGGGGGGGGOHHHHHHHOGGGGGGGGTOHKK",
    "KKHOTGIGGGGGHHHHHGGGGGOHHHOGGGGGGGGGHHHHHHHHHGGGGGGGGTOHKK",
    "KKHOTGIGGGGOHHHHHOGGGGYOHOYGGGGGGGGOHHHHHHHHHOGGGGGGGTOHKK",
    "KKHOTGIGGGGHHHHHHHGGGGGYOYGGGGGGGGGOHHHHTTTHHOGGGGGGGTOHKK",
    "KKHOTGIGGGOHHHHHHHOGGGGGYGGGGGGGGGGOOHTTTTTTTOGGGGGGGTOHKK",
    "KKHOTGIGGGOHHHTTTHOGGGGGGGGGGGGGGGGYOTTTTTTTTTGGGGGGGTOHKK",
    "KKHOTGIGGGOOHTTTTTOGGGGGGGGGGOHOGGGGOOTTTTTTTGGGGGGGGTOHKK",
    "KKHOTGIGGGYOTTTTTTTGGGGGGGGGOHHHOGGGYOOOTTTOYGGGGGGGGTOHKK",
    "KKHOTGIGGGGOOTTTTTGGGGGGGGGOHHHHHOGGGYYOOOYYGGGGGHGGGTOHKK",
    "KKHOTGGGGGGYOOTTTYGGGGGGGGGOOHTTTOGGGGGYYYGGGGGGHHHGGTOHKK",
    "KKHOTGGGGGGGYOOOYGGGGGGGGGGOOTTTTTGGGGGGGGGGGGGOOHOOGTOHKK",
    "KKHOTTGGGGGGGYYYGGGGGGGGGGGYOOTTTYGGGGGGGGGGGGGYOOOYGTOHKK",
    "KKHOTTTGGGGGGGGGGGGGGGGGGGGGYOOOYGGGGGGGGGGGGGGGYOYGTTOHKK",
    "KKHOOTTTGGGGGGGGGYYYYYGGGGGGGYYYGGGGGGGGGGGGGGGGGYGTTTOHKK",
    "KKHHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKK",
    "KKKHHOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKKK",
    ".KKKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK.",
    "..KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 20, 1, 1);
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
    const squash = pulse(t, 0, 4, 5, 8) - .5 * pulse(t, 6, 8, 10, 12) + 1.15 * pulse(t, 14, 16, 17, 20) - .35 * pulse(t, 18, 21, 22, 27);
    const jump = t >= 6 && t <= 16 ? Math.round(4 * Math.sin((t - 6) * Math.PI / 10)) : 0;
    stretch(wedge, 27, 38, 1 + .04 * squash, 1 - .105 * squash, 0, -jump);
    return canvas;
  };
})();
return cheese_16bit;
},
function(){
const rawmeat_16bit = (() => {
  // 生肉　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#741432", E: "#ad1233",
    R: "#f33249", P: "#ff8791", I: "#ffd2b7", F: "#fff1d8"
  };

  const cut = { x: -2, y: -2, rows: [
    "..................................KKKKKK...................",
    "..............................KKKKKKKKKKKKKK...............",
    "...........................KKKKKKKKMIIIKKKKKKKKK...........",
    "..........................KKKKKMIIIIFFFFIIPKKKKKKK.........",
    "........................KKKKMIIIFFFFFFFFFFFFIIPKKKK........",
    ".......................KKKKMIFFFFFFFFFFFFFFFFFFIPKKK.......",
    "......................KKKMIIFFFFFEEEEEEEEEEFFFFFIPKKK......",
    "....................KKKKMIIFFFFEEERRRRRRRRREEFFFFIKKKK.....",
    "..................KKKKKMIFFFFERRRRRRRRRRRRRRREEFFIIMKKK....",
    "..............KKKKKKKMIIFFFFRRRRRPRRRRRRRRRRRRREEFIPMKKK...",
    "...........KKKKKKKKMIIIFFFERRRRIRRPRRRRERRRRRRRREEFIPMKK...",
    ".........KKKKKKMIIIIIFFFFRRRRRRRIRRPRRRREERRRRRRREIIIMKKK..",
    "........KKKKMIIIIFFFFFFERRRRPRRRRIRRPRRRRREERRRRREEIIPMKK..",
    ".......KKKMIIIFFFFFFIIIIRRRRRPRRRRIRIIIPRRRRRRRRRREIIIMKKK.",
    ".....KKKKMIIFFFFFFFEIIIIIRRRRRPRRRRRRRRRPPPRRRRRRREEIIPMKK.",
    "....KKKKMIFFFFFFERRRIIIIIRRRRRPRRRRRRRRRRRRRRRRRRREEIIPMKK.",
    "...KKKMIFFFFERRRRRRRIIIIIIRRRRRPRRRRRRRRRRRRRRRRREEEIIPMKKK",
    "...KKMIFFFERRRRRRRRRIIIIIIIPRRRRPRRRRRRPPRRRRRRRREEEIIIMMKK",
    "..KKKMIFFERRRRRRRRRRRIIIIIIIIRRRRPPRRRRRRPPPRRRPREEEIIIPMKK",
    "..KKMIFFERRRRRRRRPPPPPIIPIIIIIIRRRRPPRRRRRRRPPPRREEIIIIPMKK",
    "..KKMIFFERRRRRRPPPPRRIIIPPIIIIIIIIPRRRRRRRRRRRRREEEIIIPPMKK",
    ".KKKIFFERRRRRPPPPPRRRIIPRRPPIIIIIIIIIIIIIIRRRRRREEEIIIPEMKK",
    ".KKMIFERRRRRPPPPRRRRPIPPRRRRPPIIIIIIIIIIPPPRRRREEEEIIIPEMKK",
    "KKKIFFFRRRRRPPRRRRRRPPPRRRRRRRRRRRRPPPPPPPPPPREEEEIIIPPEMKK",
    "KKMIIFFERRRRRRREERRPPPRRRRRRRRRRRRRRRRPPPPPPPPEEEIIIIPEEMKK",
    "KKMPIFFFRRRRREERRRPPRRREERRRRRRRRRRRRRRRRRREEEEEIIIIPPEEMKK",
    "KKMPIIFFERRRRRRRRRRRRREEEEEERRRRRRRRRRRRREEEEEEIIIPPPEEEMKK",
    "KKMEPIFFFEERRRRRRRRREEEFFEEEEEEEERRRRRREEEEEEIIIIPPPREEEMKK",
    "KKMEPIIFFFEEEEERRRREEEFFFFFIIEEEEEEEEEEEEEEIIIIIPPPREEEMKKK",
    "KKMEPPIIIFFFEEEEEEEEEFFFFIIIIIIIIIEEEEEEIIIIIIPPPRPEEEEMKK.",
    "KKKMRPPPIIIFFFFFEEEEFFFIIIIIIIIIIIIIIIIIIIIIPPPPPPEEEEMKKK.",
    ".KKMRRRPPIIIIIIFFFFFFIIIPPPPIIIIIIIIIIIIIIPPMMPPREEEEEMKK..",
    ".KKMERRRPPPIIIIIIIIIIIPPPPMMPPPPPPIIIIIPPPPMMMRREEEEEMKKK..",
    ".KKMEERRRRPPPPPIIIIIPPPPRRMMPPPPPPPPPPPPPPRMMRREEEEEEMKK...",
    ".KKMMERRRRPPPPPPPPPPPPRRRMMMRRRRRRPPPPPRRRMMMEEEEEEEMKKK...",
    ".KKKMMERRRPPPPPPPPPPRREEEMMRRRRRRRMRRRRREEMMEEEEEEEMKKK....",
    "..KKKMEERRRRRPPPPRRREEEEEMMEEEERRMRREEEEEEEEEEEEEMKKKK.....",
    "...KKKMEEEEERRRRRREEEEEEMMMEEEEEEMEEEEEEEEEEEEEMMKKKK......",
    "....KKKMEEEEEEEEEEEEEEEEMMEEEEEEMEEEEEEEEEEEEMMKKKK........",
    ".....KKKMMEEEEEEEEEEEEEEMMEEEEEEEEEEEEEEEEEMMMKKKK.........",
    "......KKKKMMEEEEEEEEEEEMMMMEEEEEEEEEEEEEMMMMKKKK...........",
    ".......KKKKKMMMEEEEMMMMKKKKMMMMEEEEEMMMMMKKKKKK............",
    ".........KKKKKKMMMMKKKKKKKKKKKKMMMMMKKKKKKKKK..............",
    "...........KKKKKKKKKKKKK..KKKKKKKKKKKKKKKK.................",
    "..............KKKKKK..........KKKKKKK......................"
  ] };

  const glaze = { x: 9, y: 7, rows: [
    ".......................WWWWW...",
    ".......................WWWWWFFF",
    "............................FFF",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "......FF.......................",
    "....FFFF.......................",
    "..FFFFF........................",
    ".FFFF..........................",
    ".FF............................",
    "WWW............................",
    "...................IIII........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    paint(cut);
    paint(glaze, Math.round(2.1 * Math.sin(phase)), Math.round(1.5 * Math.cos(phase)));
    return canvas;
  };
})();
return rawmeat_16bit;
},
function(){
const milk_16bit = (() => {
  // 牛乳　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#42557c", S: "#7795be",
    A: "#aec7e8", C: "#dfeef7", W: "#fffefd", a: "#142d61",
    b: "#134ca3", c: "#1980eb", d: "#4dbaf9"
  };

  const carton = { x: -2, y: 2, rows: [
    ".......KKKKKKKKKKKKKKK.....................",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKbbbbbbbbbbbbbKKKKKKKKKKKKKKK.......",
    ".....KKbbcccccccccccbbbbbbbbbbbbbbKKK......",
    "....KKKbcddddddddddcccccccccccccbbBKKK.....",
    "....KKbbdCCdddddddddddddddddddccbBBBKKK....",
    "...KKKbcCCCdddddddddddddddddddcbbBBBBKKK...",
    "..KKKbbdCCdddddddddddddddddddccbBBBBBBKKK..",
    "..KKbbdCCCdddddddddddddddddddcbbBBBBBBBKKK.",
    ".KKKbcdCCdddddddddddddddddddccbbBBBBBBBBKKK",
    ".KKbbdCCCdddddddddddddddddddcbbBBBBBBBBBBKK",
    "KKKbccCCcccddddddddddddddddccbbBBBBBBBBBBKK",
    "KKbbbbbbbbcccccccccccddddddcbbBBBBBBBBSABKK",
    "KKbbbbbbbbbbbbbbbbbbbbccccccbbBBBBBBSAAABKK",
    "KKBCWWWWWWbbbbbbbbbbbbbbbbbbbBBBBBSAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWBBbbbbbbbBBBAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWBBBBAAAAAAAAAABKK",
    "KKBAAAAAAAAAAAAWWWWWWWWWWWCCBSAAAAAAAAAABKK",
    "KKBCWWWWWWWWWWWAAAAAAAAAAAAABSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAAAAaaKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCBSACAAAAaaaaaKK",
    "KKbbbbbbbWWWWWWWWWWWWWWWWWCCBSACAaaaaabbaKK",
    "KKbcddddddbbbbbbbbbbbbWWWWCCBSaaaaabbccbaKK",
    "KKbcCCCCCCCddddddddddcbbbbbbaaabbccccbbbaKK",
    "KKbcCCCCCCCCCCCCCCCCCddddddcabbccbbbbbbbaKK",
    "KKbcddddddCCCCCCCCCCCCCCCCCcabbbbbbbbbbbaKK",
    "KKbcddddddddddddddddCCCCCCCcabbbbbbbbbbbaKK",
    "KKbcdddddddddddddddddddddddcabbbbbbbbbbbaKK",
    "KKbcdddddddddddddddddddddddcabbbbbbbbbbbaKK",
    "KKbcdddddddddddddddddddddddccbbbbbbbbbbbaKK",
    "KKbcdddddddddddddddddddddddccbbbbbbbbbbbaKK",
    "KKbccccccccccccddddddddddddccbbbbbbbbbaaaKK",
    "KKbccccccccccccccccccccccccccbbbbbbaaaaKKKK",
    "KKbbbbbbbbcccccccccccccccccccbbaaaaabKKKKK.",
    "KKbbbbbbbbbbbbbbbbbbbbcccccccaaaaabKKKKK...",
    "KKKKKKKKKbbbbbbbbbbbbbbbbbbbbaabbKKKKK.....",
    ".KKKKKKKKKKKKKKKKKKKKKKbbbbbbbbKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "......................KKKKKKKKKK..........."
  ] };

  const seal = { x: 5, y: -1, rows: [
    ".KKKKKKKKKKKKK..............",
    "KBCCCCCCCCCCCCKKKKKKKKKKKKK.",
    "KBCWWWWWWWWWWCCCCCCCCCCCCCBK",
    "KBCWWWWWWWWWWWWWWWWWWWCCCCBK",
    "KBCCCCCCCCCCWWWWWWWWWWCCCCBK",
    "KBCAAAAAAAAAAACCCCCCCCCCCCBK",
    "KBBBBBBBBBBBBBAAAAAAAAAAACBK",
    ".KKKKKKKKKKKKKBBBBBBBBBBBBBK",
    "..............KKKKKKKKKKKKK."
  ] };

  const closed = { x: 25, y: 4, rows: [
    "......K........",
    ".....KBK.......",
    ".....KCBK......",
    "....KBWCBK.....",
    "....KAWCCBK....",
    "...KBWSACCBK...",
    "...KAWSSCCCBK..",
    "..KBWSSSSCCCBK.",
    "..KBWSSSSCCCCBK",
    ".KBWSSSSSSSAABK",
    ".KBWSSSSSAAAABK",
    "KBASSSSAAAABKK.",
    "KBASSAAABKKK...",
    "KBAABBKKK......",
    "KBBKKK.........",
    ".KK............"
  ] };

  const open = { x: 25, y: 2, rows: [
    ".............KKK......",
    ".........KKKKBBBKK....",
    "......KKKBBBCDDDBBKK..",
    ".....KBCCDDDDDBBDDBBK.",
    ".....KDDDDBBBBBBBCCCBK",
    "....KBDBBBBBBBBCCCCCK.",
    "....KDBBBBBBBCCCCCBK..",
    "...KBDBBBBBCCCCCCBK...",
    "...KDBBBBWWCCCSCBK....",
    "...KDDDWWWWWSSCBBK....",
    "..KBCWWWWWSSSCBBK.....",
    "..KWWWWWSSSSCBBK......",
    ".KBWWWSSSSCCBBK.......",
    ".KCCSSCCCBBBBK........",
    "KBCCCBBBBBKKK.........",
    "KBBBKKKKKK............",
    ".KKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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
    const t = frame % 64;
    const unfolding = pulse(t, 7, 16, 32, 43);
    paint(carton);
    paint(seal);
    if (unfolding < .45) {
      stretch(closed, 26, 15, 1 + .36 * unfolding, 1);
    } else {
      stretch(open, 26, 15, .51 + .49 * unfolding, .69 + .31 * unfolding);
    }
    return canvas;
  };
})();
return milk_16bit;
},
function(){
const rice_16bit = (() => {
  // ご飯　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#384266", S: "#6c80a4", A: "#a7bfd9",
    C: "#dae7f9", W: "#fffef6", I: "#8da2c297", F: "#f9f8f4db",
    a: "#1d2b64", b: "#1d50af", c: "#2081e6", d: "#44b9ff"
  };

  const bowl = { x: -2, y: 13, rows: [
    "....................KKKKKKKKKKKKKKK....................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".......KKKKKKKKKKKKKKWWWWWWWWWWWWWKKKKKKKKKKKKKK.......",
    "....KKKKKKKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKKKKKKK....",
    "...KKKKKWWWWWWWWWWWWSSSSSSSSSSSSSSSWWWWWWWWWWWWKKKKK...",
    "..KKKCWWWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWWWWWWCKKK..",
    ".KKKCWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWWWCKKK.",
    "KKKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWWCKKK",
    "KKCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCCKK",
    "KKBCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCCBKK",
    "KKBBCCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCCCBBKK",
    "KKBBBCCCCCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCCCCCCBBBKK",
    "KKKBCBBBCCCCCCCCCCCCSSSSSSSSSSSSSSSCCCCCCCCCCCCBBBAAKKK",
    ".KKBCWBBBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBBAAAKK.",
    ".KKBAWWWWBBBBBBBBBBBBCCCCCCCCCCCCCBBBBBBBBBBBBAAAAAAKK.",
    ".KKBaCWWWWWWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCAAAAABKK.",
    ".KKBBCWWWWWWWWWWWWWWWBBBBBBBBBBBBBWWWWCCCCCCCAAAAAAKKK.",
    ".KKKBAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAAAAKK..",
    "..KKBabAAAACCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAAAAbaBKK..",
    "..KKKBbccddWWAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAccbbbaKKK..",
    "...KKBacccdWWWWAAAAAAAAAAAAAAAAAAAAAAAAAcccccbbbaBKK...",
    "...KKKBacccdWWWWdddddddddddddddddddddddccccccbbaaKKK...",
    "....KKBabcccdCWWCdddddddddddddddddddddccccccbbbaBKK....",
    "....KKKBabccccCCCCdddddddddddddddddddccccccbbbaBKKK....",
    ".....KKBaabbcccdCCCdddddddddddddddddccccccbAbaaBKK.....",
    ".....KKKBaaabccccCCdddddddddddddddcccccccbAbaaBKKK.....",
    "......KKKBaaabccccccdddddddddddccccccccbAAbaaBKKK......",
    ".......KKKBBaabbccccccccdddccccccccccbbAbaaaBKKK.......",
    "........KKKBBaaabbbccccccccccccccccbbbbbaaBBKKK........",
    ".........KKKBBaaaabbbbbcccccccbbbbbbbaaaBBKKKK.........",
    "..........KKKBBBaaaaabbbbbbbbbbbbaaaaaBBBKKKK..........",
    "...........KKKKBBBBaaaaaabbbbaaaaaaBBBBBKKK............",
    "............KKKacBBBBBBBBaaaaaBBBBBBBBbaKK.............",
    ".............KKaccccBBBBBBBBBBBBBBccccbaKK.............",
    ".............KKabccccccccccccccccccccbbaKK.............",
    ".............KKKabbbbbbbbbbbbbbbbbbbbbaKKK.............",
    "..............KKKaaaaaaaaaaaaaaaaaaaaaKKK..............",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "................KKKKKKKKKKKKKKKKKKKKKKK................"
  ] };

  const rice = { x: 1, y: 3, rows: [
    "...................KKKKKKKKK.....................",
    "..............KKKKKKKKKKKKKKKKKK.................",
    ".............KKKKKKKWCCKWCCKKKKKKKKK.............",
    "..........KKKKKWCCKWWWCWWWCCWCCKKKKKK............",
    ".........KKKKKWWWCWWWWWWWWWWWWCCWCCKKKKK.........",
    "........KKKWCWWWWWAWWWWWWWWWWWWWWWCCKKKKK........",
    "......KKKKWWWAWWWWWWWWWWWWWWWWWWWWWCWCCKKK.......",
    ".....KKKKWWWWAWWWWWWWCWWWWWWWWWWWWCWWWCCKKK......",
    "....KKKWCAWWWWWWWWWWCWCWWWWWWWWWWWWWWWWCCKKK.....",
    "...KKKWWWWWWWWWWWWWWWCCWWWWWWWWCWWWWWWCWCCKKK....",
    "..KKKWWWWWWWWWCWWWWWWWWWWWWWWWCWCWWWWWWWWCCKKK...",
    ".KKKWAWWWWWWWCWCWWWWWWWWWWWWWWWCCWWWWWWWWWCCKKK..",
    "KKKWWAAWWWWWWWCCWWWWWWWWWWCWWWWWWWWWWWWWWCWCCKKK.",
    "KKWWWWAWWWWWWWWWWWWWWWWWWCWCWWWWWWWWWWWWCWWWCCKKK",
    "KKAWWWCAWCWWWWWWWWCWWWWWWWCCWWWWWWWWWCWAWWWWWCCKK",
    "SSAAWCCACWCWWWWWWCWCWWWWWWWWWWWWWWWWCWCAAWWWCCASS",
    "SSSAACCCWCCWWWWWWWCCWWWWWWWWWWCWWWWWWCCCAAWCCAASS",
    "SSBBACCCCCWWWCWWWWWWWWWCWWWWWCWCWWWCCCCWCAAAAABSS",
    "SSSBBBACCCCCCWCWWWWWWWCWCWWWWWCCCCCAAAAAWCAAABSSS",
    ".SSSBBBBACCCACCCCCCCWWWCCWWCCCCAAAAAAAAACCBBBSSS.",
    "..SSSSBBBBBBAAAAAAAACCCCCCCCCAAAAAAAABBBBBBSSSS..",
    "...SSSSSSSBBBBBBBBBAAAAAAAAAAABBBBBBBBBSSSSSSS...",
    ".....SSSSSSSSSSSSSBBBBBBBBBBBBBSSSSSSSSSSSSS.....",
    ".........SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS.........",
    ".................SSSSSSSSSSSSSSS................."
  ] };

  const vapor = { x: -1, y: -8, rows: [
    "..II",
    "..II",
    "..II",
    ".FII",
    ".FF.",
    "FFF.",
    "FF..",
    "FFF.",
    ".FF.",
    ".FF."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    for (const [x, delay] of [[15, 0], [25, 14], [35, 25]]) {
      const p = (t + delay) % 32;
      if (p >= 22) continue;
      const y = 9 - Math.round(p * .47);
      const length = Math.min(8, p, 22 - p);
      vapor.rows.forEach((row, j) => {
        const v = vapor.y + j;
        if (-v > length || v > 0) return;
        const sway = Math.round(1.1 * Math.sin(p * .24 + v * .45));
        for (let i = 0; i < row.length; i++) dot(x + vapor.x + i + sway, y + v, row[i]);
      });
    }
    paint(bowl);
    paint(rice);
    return canvas;
  };
})();
return rice_16bit;
},
function(){
const baguette_16bit = (() => {
  // フランスパン　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#742b1c", J: "#9f4319", O: "#d2691c",
    T: "#ec9328", G: "#ffb442", I: "#ffcf75", F: "#fff5bb"
  };

  const loaf = { x: -2, y: -2, rows: [
    "............................................KKKKKK.........",
    ".........................................KKKKKKKKKKKKK.....",
    "......................................KKKKKKKHHHHKKKKKK....",
    "....................................KKKKKKHHHJJOOHHHHKKK...",
    "...................................KKKKHHHJJOOOOOOOJJHKKK..",
    ".................................KKKKHHJOOOOTTGGOOOOOJHKKK.",
    "................................KKKKHJOOOOGGGGGGGGTTOOJHKKK",
    "...............................KKKHJJJJJJJJJGGGGGGGTOOJHHKK",
    ".............................KKKKHJOOIIFFIIJJGGGGGTTTOJJHKK",
    "............................KKKKHJOOGIIFFFFIJJGGGTTTTOOJHKK",
    "...........................KKKHJJOTIIIIIFFFFIIJGGTTTTOOJHKK",
    ".........................KKKKHJJOGIIIIIIIIFFFFIJTTTTOOOJHKK",
    "........................KKKKHJOOIIIIIIIGGGIFFFFIJTTTOOJJHKK",
    ".......................KKKHJJOOIIIIIIIGGGGGIIFFIJTTOOOJJHKK",
    "......................KKKHJJJJJJJIIIGGGGGGGGIIIIJTOOOJJHHKK",
    ".....................KKKHJIIFFIIIJIGGGGGGGGTTIIIITOOOJJHKKK",
    "....................KKKHJOIIFFFFIIJGGGGGGGTTTTJIIJOOJJHHKK.",
    "...................KKKHJOIIIIFFFFFIIJGGGGTTTTTTJIJOOJJHKKK.",
    "..................KKKHJOIIIIIIIFFFFFIJGGTTTTTTTTJJOJJHHKK..",
    ".................KKKHJOIIIIIGGIIIFFFFIJTTTTTTTTOOJOJJHKKK..",
    "................KKKHJIIIIIIGGGGGIIIFFIJJTTTTTTOOOOJJHHKK...",
    "...............KKKHHIIIIIIGGGGGGGIIIIIIJTTTTTOOOOJJJHKKK...",
    "..............KKKHHJJJIIIGGGGGGGGGIIIIIJJTTTOOOOJJJHKKK....",
    ".............KKKJJJIIIJJGGGGGGGGGTTTIIIIJTTOOOOJJJHKKK.....",
    "............KKKHIIIFFIIIJGGGGGGGTTTTTIIIJJOOOOJJJHKKK......",
    "...........KKKHHOIIFFFFIIJGGGGGTTTTTTTIIIJOOOOJJHHKK.......",
    "..........KKKHHJIIIIFFFFIIIJGGTTTTTTTTJJIJOOOJJHHKKK.......",
    "..........KKHHJIIIIIIIFFFFIIJTTTTTTTTTOJJOOOJJHHKKK........",
    ".........KKKHJIIIIIIGIIFFFFIJJTTTTTTTOOOJOOJJJHKKK.........",
    "........KKKHJGIIIIIGGGIIIFFIIJTTTTTTOOOOOOJJJHKKK..........",
    ".......KKKHHGIIIIIGGGGGIIIIIIJJTTTTOOOOOOJJJHKKK...........",
    "......KKKHHJJJIIIGGGGGGGTIIIIIJTTTOOOOOOJJJHKKK............",
    "......KKJJJIIIJJGGGGGGGGTTIIIIJJTOOOOOOJJJHKKK.............",
    ".....KKKIIFFIIIJJGGGGGGTTTTIIIIJOOOJJOJJJHKKK..............",
    "....KKKHOIFFFFIIIJJGGGTTTTTTJIIJOOOJJJJJHKKK...............",
    "....KKHHTIIFFFFIIIJJGTTTTTTTJJJJOOOOJJJHKKK................",
    "...KKKHOGGGGIFFFFIIJTTTTTTTTOJJOOOOJJJKKKK.................",
    "...KKHHTGGGGGIFFFFIJJTTTTTTOOOJOOOJJHKKKK..................",
    "..KKKHTGGGGGGGIIFFIIJTTTTTOOOOOOJJJHKKK....................",
    "..KKHHTGGGGGGGGIIIIIJJTTTOOOOOOJJJHKKK.....................",
    "..KKHTGGGGGGGGGGJIIIIJTTOOOOOOJJJHKKK......................",
    ".KKKHTGGGIIGGGGGTJIIIJJOOOOOOJJHHKKK.......................",
    ".KKHTTTGGIIGGGTTTTJIIIJOOOOOJJHHKKK........................",
    "KKKHTTTGGGGGGTTTTTTJJIJOOOOJJHKKKK.........................",
    "KKHJOTTTGGGTTTTTTTOOJJOOOOJJHKKKK..........................",
    "KKHJOTTTGTTTTTTTOOOOOJOOJJHHKKK............................",
    "KKHJOOTTTTTTTTTOOOOOOOJJJHHKKK.............................",
    "KKHJOOTTTTTTTOOOOOOOJJJJHHKKK..............................",
    "KKHJOOOOOOOOTTOOOOJJJJHHKKKK...............................",
    "KKHJJOOOOOOOOOOOJJJJHHHKKKK................................",
    "KKKHJJJOOOOJJJJJJJHHHKKKK..................................",
    ".KKKHJJJJJJJJJJJHHHKKKKK...................................",
    "..KKKHHJJJJJJJHHHKKKKK.....................................",
    "...KKKHHHHHHHHHKKKKK.......................................",
    "....KKKKKKKKKKKKKK.........................................",
    ".....KKKKKKKKKKK..........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const hit = pulse(t, 1, 7, 9, 15) - .4 * pulse(t, 11, 16, 17, 23);
    const tail = pulse(t, 5, 11, 13, 19) - .4 * pulse(t, 15, 20, 21, 27);
    loaf.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; ++i) {
        const x = loaf.x + i;
        const spring = Math.round((x < 27 ? hit : tail) * 3 * ((x - 27) / 27) ** 2);
        dot(x, loaf.y + j - spring, row[i]);
      }
    });
    return canvas;
  };
})();
return baguette_16bit;
},
function(){
const cookie_16bit = (() => {
  // クッキー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#361723", H: "#632826", J: "#934025",
    O: "#bf5f20", T: "#de8828", G: "#f8b042", I: "#ffce6b",
    F: "#ffecae"
  };

  const biscuit = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKK......................",
    ".................KKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKGGGGGGGTKKKKKKKK...............",
    ".............KKKKKGGGGGGGGGGGGGGGTKKKKKK.............",
    "...........KKKKKGGGGIIIIIIIGGGGGGGGTTKKKKK...........",
    "..........KKKKGGIIIIIIIIIIIIIIIGGGGGGTTKKKK..........",
    ".........KKKGGIIIIIIIIIIIIIIIIIIIGGGGGGTTKKK.........",
    "........KKKGIIIIIIIIIFFFIIHHHIIIIIIGGGGGTTKKK........",
    ".......KKKGIIIIIIIIFFFFFIHJJHHIIIIIIGGGGGTTKKK.......",
    "......KKKGIIIIIIFFFFFFIIIHJJjHIIIIIIIIGGGGTTKKK......",
    ".....KKKGIIIIIIFFFFFIIIIIHJJjjTIIIIIIIIGGGGTTKKK.....",
    "....KKKGIIIIIIFFFIIIIIIGGHjjjjTIIIIIHHHGGGGGTTKKK....",
    "...KKKGIIIIIIHHHIIOOIGGGGGHjjTGGGGGHJJHHGGGGGTTKKK...",
    "...KKTIIIIIIHJJHHIIIGGGGGGGTTGGGGGHHJJjjHGGGGTTTKK...",
    "..KKKGIIIIIHHJJjjHGGGGGGGGGGGGGGOOHJJJjjjTGGGGTTKKK..",
    "..KKTIIIIIFHJJJjjjTGGGGGGGGGGGGGIIHJJjjjjTGGGGTTTKK..",
    ".KKKTIIIIIFHJJjjjjTGGOOGGGGGGGGGGGHjjjjjjTGGGGTTTKKK.",
    ".KKTGIIIIIIHjjjjjjTGGIIGGGGGGGGGGGTjjjjjjTGGGGGTTTKK.",
    ".KKTGIIIIIITjjjjjjTGGGHHHHHGGGGGGGGTjjjjTIGGGGGTTTKK.",
    ".KKTIIIIIIIITjjjjTGGGHHJJHHHGGGOOGGGTTTTIIIGGGGTTTKK.",
    "KKKGIIIIIIIIITTTTGGGHHJJJjjjHGGIIGGGGGGGGIOOGGGGTTKKK",
    "KKTGIIIIIIIIOOGGGGGGHjJJjjjjjTGGGGGGGGGGGIIIGGGGTTTKK",
    "KKTGIIIIIIIIIIGGGGGGHJJJjjjjjTGGGGGGGGGGGHHHGGGGTTTKK",
    "KKTGIIIIOOIIGGGGGGGGHJJjjjjjjTGGGGGGGGGGHJJHHGGGTTTKK",
    "KKTGGIIIIIHHGGGGGGGGHjjjjjjjjTGGGGGGGGGGHJJjHGGGTTTKK",
    "KKTGGIIIHJJHHGGGGGGGHjjjjjjjjTGGGGGGGGGGHJJjjTGGTTTKK",
    "KKTGGIIIHJJjHGGGGGGGTjjjjjjjjTGGGGGGGGGGHjjjjTGGTTTKK",
    "KKTTGIIIHJJjjTGGGGOOGTjjjjjjTOOGHHHGGGGGIHjjTGGTTTTKK",
    "KKOTGGIIHjjjjTGGGGIIGGTTTTTTGIIHJJHHGGGIIGTTGGGTTTOKK",
    "KKOTGGIIIHjjTGGGGGGGGGGGGGGGGGGHJJjHGGGIIGGGGGGTTTOKK",
    "KKJTTGGIIITTGGGGGGGGGGGGGGGGGGGHJJjjTGIIGGGGGGTTTTJKK",
    "KKHTTGGGIIIIGOOGGGGGGGGGGGGGGGGHjjjjTIIOOGGGGGTTTTHKK",
    "KKKOTGGGGIIIIIIGHHHGGGGGGGOOGGGGHjjTIIGIIGGGGGTTTOKKK",
    ".KKOTTGGGGIIIIGHJJHHGGGGGGIIGGGGGTTIIGGGTTGGGTTTTOKK.",
    ".KKJOTGGGGGIIIHHJJjjHGGGGGGGGGGGGIIIGGGTTTGGGTTTOJKK.",
    ".KKHOTTGGGGGIIHJJJjjjTGGGGGGGGGIIIIGGTTTTGGGTTTTOHKK.",
    ".KKKJOTTGGGGGGHJJjjjjTGGGGGIIHHHIGGGTTTTGGGTTTTOJKKK.",
    "..KKHOOTTGGGGGHjjjjjjTIIIIIIHJJHHGGTTTGGGGTTTTOOHKK..",
    "..KKKJOOTTGGGGTjjjjjjTIIIIIGHJJjHGGTTGGGGTTTTOOJKKK..",
    "...KKHJOOTTGGGGTjjjjTTTTGGGGHJJjjTGGGGGGTTTTOOJHKK...",
    "...KKKHJOOTTGGGGTTTTTTTTTTTGHjjjjTGGGGGTTTTOOJHKKK...",
    "....KKHHJOOTTTGGGGGGGGGTOOTTTHjjTGGGGTTTTTOOJHHKK....",
    "....KKKHHJOOTTTTGGGGGGGGIITTTGTTGGGTTTTTTOOJHHKKK....",
    ".....KKKHHJOOOTTTTGGGGGGGGGGGGGGGTTTTTTOOOJHHKKK.....",
    "......KKKHHJOOOOTTTTTTGGGGGGGTTTTTTTTOOOOJHHKKK......",
    ".......KKKHHJJOOOOOTTTTTTTTTTTTTTTOOOOOJJHHKKK.......",
    "........KKKHHHJJOOOOOOOTTTTTTTOOOOOOOJJHHHKKK........",
    ".........KKKKHHHJJJOOOOOOOOOOOOOOOJJJHHHKKKK.........",
    "..........KKKKHHHHHJJJJOOOOOOOJJJJHHHHHKKKK..........",
    "............KKKKHHHHHHHJJJJJJJHHHHHHHKKKK............",
    ".............KKKKKKHHHHHHHHHHHHHHHKKKKKK.............",
    "...............KKKKKKKKHHHHHHHKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const amount = pulse(t, 1, 12, 15, 21) - .6 * pulse(t, 17, 24, 25, 34) + .28 * pulse(t, 30, 36, 37, 44);
    const c = Math.cos(amount * .18), s = Math.sin(amount * .18);
    const dx = Math.round(amount * 1.5);
    paint(biscuit, dx);
    for (let y = -20; y <= 20; y++) {
      for (let x = -21; x <= 21; x++) {
        if (x * x + y * y > 415) continue;
        const row = biscuit.rows[22 + Math.round(y * c - x * s) - biscuit.y];
        dot(24 + x + dx, 22 + y, row[24 + Math.round(x * c + y * s) - biscuit.x]);
      }
    }
    return canvas;
  };
})();
return cookie_16bit;
},
function(){
const butter_16bit = (() => {
  // バター　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", J: "#965923", O: "#dc872b",
    T: "#eca939", G: "#ffc04a", Y: "#ffea91", I: "#ffda6a",
    F: "#fff3b0"
  };

  const block = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKK...........................",
    "..................KKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "................KKKKKKJJJJJJJJJKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...............KKKKJYYYYYYYYYYYYYYYYJJJJJJJJJKKKKKKKKKK....",
    ".............KKKKJYYYFFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYJKKKK..",
    "............KKKKJYYFWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYOKKKK.",
    "..........KKKKJYYYWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYJKKK",
    "........KKKKKJYYFWWWWFFFFFFFIWFFFFFFFFFFFFFFFFFFFFFFFFYYJKK",
    ".......KKKKJYYFWWWWFFFFFFFIWWFFFFFFFFIWFFFFFFFFFFFFFFYYOJKK",
    ".....KKKKJYYYFWWWWFFFFFFFIWFFFFFFFFIWWFFFFFFFFIWFFFYYTTOJKK",
    "....KKKKJYYFWWWWFFFFFFFIWWFFFFFFFFIWFFFFFFFFIWWFFFYYTTTOJKK",
    "...KKKJYYYWWWWWFFFFFFIWWFFFFFFFFIWWFFFFFFFFIWFFFYYTTTTTOJKK",
    "..KKKJYYFWWWWFFFFFFFIWFFFFFFFFIWWFFFFFFFFIWWFFYYYTTTIITOJKK",
    ".KKKYYFWWWWFFFFFFFIWWFFFFFFFFIWFFFFFFFFIWWFFFYYYTTIIIITOJKK",
    "KKKYYFWWWWFFFFFFFIWFFFFFFFFIWWFFFFFFFFIWFFFYYYTTTIIIITTOJKK",
    "KKJJYYWWFFFFFFFFFFFFFFFFFFIWFFFFFFFFIWWFFFYYYTTIIIITTTTOJKK",
    "KKJGYWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFIWFFFYYYTTTIIIITTTTTOJKK",
    "KKJGIWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFYYYYTTIIIITTTTTTTOJKK",
    "KKJGIIIIIIIIIWWWWWWWWWWWWWWWWWWWWWWWYYYYTTTIIIITTTTTTTTOJKK",
    "KKJGIIYYIIIIIIIIIIIIIIIIIIIWWWWWWWWWYYYTTIIIITTTTTTTTTTOJKK",
    "KKJGIIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTIIIITTTTTTTTTTTOJKK",
    "KKJGIIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTIITTTTTTTTTTTTTOJKK",
    "KKJGIIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTTTTTTTTTTTTTTTOJKK",
    "KKJGIIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTTTTTTTTTTTTTTTOJKK",
    "KKJGIIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTTTTTTTTTTTTTTTOJKK",
    "KKJGGIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTTTTTTTTTTTTTTTOJKK",
    "KKJGGIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTTTTTTTTTTTTTTTOJKK",
    "KKJGGIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTTTTTTTTTTTGTTOJJKK",
    "KKJGGIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTTTTTTTTTGGTTOOJKKK",
    "KKJGGIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTTTTTTTGGTTTOOJKKK.",
    "KKJGGIYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTTTTTTGTTTTOOJKKK..",
    "KKJGGIYYIIIYYYYYIIIIIIIIIIIIIIIIIIIIIGGTTTTTGGTTTOOOJKKK...",
    "KKJGGIYYIIIIIIIIYYYYYYIIIIIIIIIIIIIIIGGTTTGGTTTOOOJJKKK....",
    "KKJOGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGTTGTTTOOOJJKKKK.....",
    "KKJJOGGGGGGGGGGGGGGGGIIIIIIIIIIIIIIIIGGTTTTTOOJJKKKKK......",
    "KKKJJTTTTTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJKKKKK........",
    ".KKKJJOOOOOOOTTTTTTTTTTTTTTTTGGGGGGGGGTTOOJJJKKKK..........",
    "..KKKJJJJJJJJJOOOOOOOOOOOOOOOTTTTTTTTTOOJJJKKKK............",
    "...KKKKKKKKKKKJJJJJJJJJJJJJJJJOOOOOOOOJJJKKKKK.............",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKJJJJJJJJJKKKKK...............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.................",
    ".............................KKKKKKKKKKK..................."
  ] };

  const glint = { x: 0, y: 0, rows: [
    "WWWWWWWWW",
    "WWWWWWWWW",
    ".WWW....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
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
    const t = frame % 52;
    const press = pulse(t, 3, 12, 14, 22) - .38 * pulse(t, 18, 23, 24, 31);
    const sy = 1 - .092 * press;
    stretch(block, 27, 37, 1 + .043 * press, sy);
    if (t < 30) {
      const x = 3 + Math.round(t * .88);
      const y = 14 + Math.round(x / 13);
      paint(glint, x, Math.round(37 + (y - 37) * sy));
    }
    return canvas;
  };
})();
return butter_16bit;
}
]);
