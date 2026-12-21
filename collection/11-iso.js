window.pixelBatch("11-iso",[
function(){
const witch_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", b: "#455173",
    s: "#7182a5", w: "#f1f9ff", h: "#512531", o: "#ee9627",
    g: "#ffdb56", y: "#fff8bb", V: "#3b2366", N: "#5340a6",
    U: "#8460df", L: "#bc96ff", J: "#914831", F: "#ef9d76",
    I: "#ffdbad", Z: "#2b194a", n: "#433087", u: "#6f4ed0",
    l: "#a67cff", T: "#ffd0a0", j: "#cb684a", Q: "#ffebc7",
    X: "#553a78"
  };

  const boots = { x: 26, y: 56, rows: [
    "...............KKKKKKK...",
    "..............KDDDDDDDK..",
    "..............KDDDDDDDK..",
    "..KKKKKKK.....KDDDDDDDK..",
    ".KDDDDDDDK....KDDDDDDDK..",
    ".KBBBBBBDK....KHHHHHHHK..",
    ".KDDDDDDDK....KDHHHHHDK..",
    ".KDDDDDDDK...KDHHHJJJHHK.",
    ".KHHHJJJHK...KDHOJJJJHHHK",
    ".KDHHHHHDKKK.KDHHHHHHHHDK",
    "KDJJJOOOJJK..KDDHHHHHDDDK",
    "KDJFOOOOJJHK..KDDDDDDDDK.",
    "KDHJJJJJHHDK...KKKKKKKK..",
    "KDDHHHHHDDDK.............",
    ".KDDDDDDDDK..............",
    "..KKKKKKKK..............."
  ] };

  const skirt = { x: 14, y: 46, rows: [
    "..............KKKKKKKKKKKKKK..........",
    ".............KZZZZZZZZZZZZZZK.........",
    "............KZZZZNNZZVVVVVVVZK........",
    "...........KZVVNNNNNNNVVVVVNNZK.......",
    "...........KVVNuuuuuNNVVNNNNNNK.......",
    "..........KVVNuuuUuuNNnnNNNNNNZK......",
    ".........KVNNuuuUUuNNVnnnNuuuNNZK.....",
    ".......KKVNNuuuUUuuNNnnnnNUuuuNZZK....",
    "......KVVNNuuuUUUuuNNnnnnNNUuuNNZK....",
    ".....KVNNNuuuUULUuNNnnnnnVNUuuuNVZK...",
    "....KVNNNuuUUULUUuNNnnnnVVNNUuuuNZZK..",
    "..KKVNNNuuUUULUUuuNNnnnnVVNNUuuuuVZZK.",
    ".KZNNNNuuUUULUUUuNNnnnnnVVNNNUUuuNVZK.",
    "KZOGGNuuUULLUUUuuNNnnnnnVVVNNNuuuGGZZK",
    ".KZOOGGUULUUUUuuNNnnnnnnGGGNNNNGGOOVK.",
    "..KZZOOYYGUUUuuNNNnnnnGGOOOGGGGOOVZZK.",
    "...KZZZOOYyyyNNNNnnnGGOOZVVOOOOVZZZK..",
    "....KZZZZOONYYYYYYGGOOZZZZZVVVZZZKK...",
    ".....KKZZZZOOOOOOOOOZZZZKKKZZZZKK.....",
    ".......KKKZZZZVVVVZZZZKK...KKKK.......",
    "..........KKKZZZZZZZKK................",
    ".............KKKKKKK.................."
  ] };

  const locks = { x: 11, y: 26, rows: [
    ".........qqqqqqqqqqqqqqqqqqqqqqqqq.......",
    "........qBBBBBBBBBBBBBBBBBBBBBBBBBq......",
    "........qBBBBBBBBBBBBBBBBBBBBBBBBBq......",
    "........qBBBBBBBBBBBBBBBBBBBBBBBBBBq.....",
    "........qBBBBBBBBBBBBBBBBBBBBBBBBBBq.....",
    ".......qSSSSBBBBBBBBBBBBBBBBBBBBBBBq.....",
    ".......qSSSSSSSSSSBBBBBBBBBBBBBBBBBq.....",
    ".......qSAAAASSSSSSSSSBBBBBBBBBBBBBBq....",
    ".......qSACCAAAAAASSSSBBBBBBBBBBBBBBq....",
    ".......qSACCWCCAAASSSSBBBBBBBBBBBBBBq....",
    ".......qAAWWCCCAAASSSSBBBBBBBBBBBBBBq....",
    "......qBAAWCCCAAASSSSSBBBBBBBBBBBBBBq....",
    "......qBAAWCCCAAASSSSSBBBBBBBBBBBBBBq....",
    "......qSAWCCCCAAASSSSSBBBBBBBBBBBBBBBq...",
    "......qSAWCCCCAAASSSSSBBBBBBBBBBBBBBBq...",
    ".....qBSAWCCCAAAsSSSSBBBBBBBBBBBBBBBBq...",
    ".....qBAACCCCAAAsSSSSBBBBBBBBBBBBBBABq...",
    ".....qBAACCCCAAsSSSSSBBBBBBBBBBBBBBABq...",
    "....qBBACCwCCAAsSSSSSBBBBBBBBBBBBBBABq...",
    "....qBAACwCCAAsASSSSSBBBBBBBBBBBBBBBABq..",
    "....qBAACwCCAAsSSSSSSBBBBBBBBBBBBBBBABq..",
    "...qBAAAwCCAAsSSSSSSSBBBBBBBBBBBBBBBABBq.",
    "...qBAAwCCAAsSSSSSSSBBBBBBBBBBBBBBBBBABq.",
    "..qBAAACAAAAsSSSSSSBBBBBBBBBBBBBBBBBBBAq.",
    "..qSAAAAAAAsSSSSSSBBBBBBBBBBBBBBBBBBBBBBq",
    ".qBASSAAAAsSSSSSSBBBBBBBBBBBBBBBBqqqqBBBq",
    "qBSSSAAACCSSSSSSBBBBBBBBBBBBBBBqq....qqq.",
    ".qBSSACCSSSSSSSBBBBBBBBBBBBBqqq..........",
    "..qBBSSSSSSSSSBBBBBBBBBBqqqq.............",
    "...qqBBSSSSBBBBBBBBBBqqq.................",
    ".....qBBBBBBBBBBBBBqq....................",
    "......qqqqqBBBBBBqq......................",
    "...........qqqqqq........................"
  ] };

  const coat = { x: 18, y: 40, rows: [
    "....................KKKK...........",
    "............KKKKKKKKVVVVK..........",
    "........KKKKVVVVVVVVVVVVVKK........",
    ".......KVDDDDDDDDDDDDDDDDVVK.......",
    "......KVVVDDDDDDDDDDDDDDDVVVK......",
    "......KVVVDDDDDDDDDDDDDDDDVVVK.....",
    ".....KVVVVNDDDDDDDDDDDDDDDVVVVKK...",
    ".....KVuuuVXXDDDDDDDDDDXXNNNVVVVK..",
    "....KVuUUuuuDXXXXDDDDXXUUNNNNNNGVK.",
    "....KVUULLLUuuDDDXXXXDNNNUUUNNNNGNK",
    "...KVuULUUUuKKNNNNDDNNNKKNNNUNNNGNK",
    "..KVVULUUUUuKKKKKKNNNKKKKNNNNNNNGN.",
    "..KVuLUUUUuuKJJKKKKKKKKJKVNNNNNGNN.",
    ".KVVUUUUUUuuKKKJJJKKKJJKKVVVNNNGNN.",
    ".KGuuuUUUuuVVKKKKKJJJKKKKVVVVGNGNN.",
    "KVVGYVVuuuuVVKKKKKKKKKK..KKVKKNNKK.",
    ".KVhFFFVVVGGVK...KKK.......KKKKKK..",
    "..KhIIIFYGVVK......................",
    "..KjITIFVVKK.......................",
    "...KjFFVKK.........................",
    "....KKKK..........................."
  ] };

  const face = { x: 19, y: 24, rows: [
    "...........KKKKKKKKKK...........",
    ".........KKFFFFFFFFFFKK.........",
    ".......KKFFFFFFFFFFSSSSKK.......",
    "......KFFFFFFFSSSSSSSSSSSKK.....",
    "....KKFFFSSSSSSSSSSSSSSSSSSKK...",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSK..",
    "KSSSSSSSSSSSSSAAAAAAAAASSSSSSK..",
    "KSSSSSAAAAAAAAAAAAAAAASSSSSSSSK.",
    "KSAAAAAACCCCAAACAAAAASQISSSSSSK.",
    "KSACCCCCCCWCAAssAAAASSIISSISSSK.",
    ".KAbCCCCWWCAssAAASASSIIIIKKKSSSK",
    ".KAbCCWWCCssAAAAISSSIIIIKKKKKFSK",
    ".KAbCWCwCCsASASKKISIIIIIKWWKIFK.",
    ".KSbCWCwCsSSSKKKKKIIIIIIKWWKIIK.",
    ".KSbWCwCCASSKKWWKIIIIIIIKVVKQFK.",
    ".KSbACwCASIIKKWWKIIIIIIIIUUQQK..",
    "..KbACCAAIIIKVVVKIIIIIIIQPPPQK..",
    "..KAbCAASIIIINUUIIIIIIQQQQQQIK..",
    "..KSbAAASIIPPPIIIIIIIIQQQQQQK...",
    "..KSSbASFIPPPPIIIIIHHHHQQQQK....",
    "...KSSSFFFIIIIIIIIIIRRQQQQK.....",
    "....KSKFFFFIIIIIIIIIQQQQIK......",
    ".....K.KKFFFFIIIIIIIIIIKK.......",
    ".........KKFFFFFIIIIFKK.........",
    "...........KKKKKKKKKK..........."
  ] };

  const hat = { x: 7, y: 8, rows: [
    "....................ZZZZ.......................",
    "................ZZZZVVVVZZZ....................",
    ".............ZZZNNuuuuuuNVVZZ..................",
    "...........ZZVNNllllllUuuuNVVZZ................",
    ".........ZZVNNlluuuuuUUUUUuuNVVZ...............",
    "........ZVNNlluuuuuuuuuUUUUuuNVVZ..............",
    ".......ZVNuuuuuNNNnnnnUUUUUuuuNVVZ.............",
    ".......ZVNNNNNnnnnNUUUUlLUUUunNVVZ.............",
    "......ZVNNNNnnVVNNUUUlLLlUUUuunNVVZ............",
    "......ZVNNnnZZVNNUUUlLllUUUUUuunNVVZ...........",
    ".....ZVNNVZZZVVNUUUlLlllUUUUUuunNNVZ...........",
    ".....ZVVZZ..ZVNNhUULllllUUUUUUuunNVVZZZZZ......",
    "......ZZ...ZVNNhGhLllllUUUUUUUuuunNhuNNNNZZ....",
    "..........ZVVNhYYGhllllUUUUUUUuNNhOGhNNNNNNZZ..",
    ".......ZZZUVNUhYWGhlUUUUUUUUUNNhOGGGGVNNNNNNNZ.",
    ".....ZZuUUVhhhGYYGohhhUUUUUNNOOGGGGOOhNNNNNNNNZ",
    "....ZuuuUOhYYYYWWGGGGohOOOOOOGGGGOOhhVVNNNNnNNZ",
    "...ZuuuuUOGhYYWyYGGGohOGGGYYYGGOOhhVVVNNNNnNNnZ",
    "..ZuuullVOGGhGYGGGGohYYYYYGGGOOhhhVVVNNNnnNNnVZ",
    ".ZuuuluuUhhOhGGGoGGohGGOOOOOOhhhVVVVunnnNNNnVZZ",
    "ZuulluuuUUUhhGGohoGohOhhhhhhhhVVVVnnnNNNNnnVZZ.",
    "ZuluuuuuUUUhoohhhhhohhhVVVVVVVnnnNNNNNnnnVVZZ..",
    "ZnuuuuuuUUUUhhUUUUUhUUUUNNNNNNUUUNNnnnVVVZZZ...",
    "ZVnnnuuuUUUUUUNNNNNNNNNNNNUUUUNnnnnVVVZZZZZ....",
    "ZZVVVUUUUUNNNNNNNNNUUUUUUUnnnnnVVVVZZZZZZ......",
    ".ZZZZVVVVnUUUUUUUUUnnnnnVVVVVVVZZZZZZZ.........",
    "..ZZZZZZZVVVVVVVVVVVVVVVZZZZZZZZZZZ............",
    ".....ZZZZZZZZZZZZZZZZZZZZZZZZZZ................",
    ".........ZZZZZZZZZZZZZZZ......................."
  ] };

  const brooch = { x: 35, y: 46, rows: [
    "..hh..",
    ".hYYh.",
    "hYPRGh",
    "hGREGh",
    ".hOOh.",
    "..hh.."
  ] };

  const wand = { x: 50, y: 25, rows: [
    "...........KK.........",
    ".........KKoYK........",
    "........KoYYGK........",
    ".......KGYYWGK........",
    "......KGYWWKK.........",
    ".....KGYWWGK..........",
    "....KoYWWYGK..........",
    "....KGYWYGGK..........",
    "....KGYYGGGK..........",
    "...KoGYYGGGGK.........",
    "...KoGYYGGGGGKKKKKKKK.",
    "...KoGYYGGGGGGGoooGGGK",
    "....KoGYYGGGGGGGGGGGoK",
    "....KoGGYYGGGGGGGGooK.",
    ".....KoGGYYYYGGGGooK..",
    "......KooGGGGGGoooK...",
    ".......KooooooooKK....",
    "........KOGGOKKK......",
    "........KHHHHK........",
    "........KgGGOK........",
    "........KOJHK.........",
    ".......KOJHK..........",
    ".......KOJHK..........",
    ".......KOJHK..........",
    "...KKKKKOJHK..........",
    "..KjFFFjKHK...........",
    ".KjQIIIFKHK...........",
    ".KjIIITFKHK...........",
    "..KFFFjKJHK...........",
    "...KKKKJHK............",
    ".....KOJHK............",
    ".....KOJHK............",
    ".....KOJHK............",
    "....KOJHK.............",
    "....KOJHK.............",
    "....KOJHK.............",
    "....KOJHK.............",
    "...KOJHK..............",
    "...KOJHK..............",
    "..KOOOHK..............",
    ".KgYYGoK..............",
    "KGyyGGoK..............",
    "KoGGGoK...............",
    ".KoOOK................",
    "..KKK................."
  ] };

  const star = { x: 63, y: 26, rows: [
    "...h...",
    "..hGh..",
    ".hhYhh.",
    "hGYWYGh",
    ".hhYhh.",
    "..hGh..",
    "...h..."
  ] };

  const flare = { x: 61, y: 24, rows: [
    ".....h.....",
    "....hGh....",
    "....hYh....",
    "....hYh....",
    ".hhhYWYhhh.",
    "hGYYWWWYYGh",
    ".hhhYWYhhh.",
    "....hYh....",
    "....hYh....",
    "....hGh....",
    ".....h....."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const wave = t * Math.PI / 16;
    paint(boots);
    skirt.rows.forEach((row, j) => {
      const drift = Math.round(Math.sin(wave) * 1.35 * j / skirt.rows.length);
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const x = i + drift;
        const lift = Math.round(Math.sin(wave - x * 0.12) * 1.6 * (1 - x / row.length));
        dot(skirt.x + x, skirt.y + j + lift, row[i]);
      }
    });
    paint(locks);
    paint(coat);
    paint(face);
    paint(hat);
    paint(brooch);
    paint(wand);
    if (t === 2 || t === 3) {
      paint(flare);
    } else {
      paint(star);
      if (t === 1 || t === 4) {
        for (const d of [-1, 1]) {
          dot(66 + d, 29, "W");
          dot(66, 29 + d, "W");
        }
      }
    }
    return canvas;
  };
})();
return witch_iso;
},
function(){
const bat_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#7154a4", W: "#fffefd", R: "#b84c8e",
    P: "#ff8dab", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    q: "#856dbe", b: "#654594", V: "#33224d", N: "#513978",
    Q: "#9682db", U: "#ab6fe3", L: "#dfaffd", Z: "#221832",
    u: "#c490ee", F: "#efcaff", X: "#953974"
  };

  const farWing = { x: 44, y: 16, rows: [
    "....................ZZZZZ....",
    "..................ZZVVVVVZ...",
    "................ZZVVVVVNNVZ..",
    "..............ZZVVVVNNBBBNZ..",
    ".............ZVVVVNNBQQQQBVZ.",
    "............ZVVVVNBQQVNNNBNZ.",
    "...........ZVVVVBQQNVVbNNNBZ.",
    "..........ZVVVNBNNNNVbuuNNNVZ",
    "..........ZVVNBNNNUVbuLuUNNVZ",
    ".........ZVVNBNNUUVbVuLuuUNVZ",
    "........ZVVNBNNUUUVbVuuLuUNVZ",
    ".......ZVVVBNNUUUVbVuuuLuuNVZ",
    "......ZVVVBNNUUULVbVuuuLuuNVZ",
    ".....ZVVVBNNUUULVVbuuuuuLuNVZ",
    "....ZVVVBNNUULLLVbVuuUUuLuUVZ",
    "....ZVVBNNUULLLVVbUUUUUUuuuVZ",
    "...ZVVNNNUULLLLVbVNNNNNUUUuVZ",
    "..ZVVVNNUULLLLLVbUNNNVVNUUUVZ",
    ".ZVVVNNUULLLLLVVVNNVVVVVVNUVZ",
    "ZVVVNNNUUUULLLVVVVVZZVVVVVVVZ",
    "ZVVVVVNUUUUUUVVVVVZ..ZZZVVVVZ",
    ".ZVVVVVUUUVUUVVVVZ......ZVVVZ",
    ".ZVVVVVUUVVVVUVVVZ.......ZVVZ",
    "..ZVVVVUVVVVVVVVVZ........ZVZ",
    "..ZVVVVVVVVZZVVVZ..........Z.",
    "..ZVVVVVZZZ..ZZVZ............",
    "...ZVVVVZ......Z.............",
    "...ZVVVZ.....................",
    "....ZVVZ.....................",
    "....ZVZ......................",
    ".....Z......................."
  ] };

  const body = { x: 21, y: 38, rows: [
    "................KKKKKKK..........",
    "..............KKNNNNNNNKKKK......",
    "............KKNNNNNNNNNNNVVK.....",
    "...........KNNNNNNNNNNNNNNNVK....",
    "..........KNNNNNNNNNNNNNNNNNK....",
    ".........KNNNNNNNNNNNNNNNNNNNK...",
    "........KNNNNNNNNNNNBBBBBNNNNNK..",
    ".......KVNNNNNNNNNBBBBBBBBBNNNVK.",
    ".......KVNNNNNNNNBBBBBBBBBBBNNVK.",
    "......KVNNNNNNNNBBBBBBBBBBBBBNNVK",
    "......KVNNNNNNNNBBBBBBBBBBBBBNNVK",
    ".....KVVNNNNNNNBBBBBBBBBBBBBBBNVK",
    ".....KVVVNNNNNNBBBBBBBBBBBBBBBVVK",
    "....KVVVNNNNNNNBBBBBBBBBBBQUBBVK.",
    "...KKVNNVNNNNNNNBBUBQBBBBQUBBNVK.",
    ".KKVNNVVVVNNNNNNBBBUBQQBQVVNNNVK.",
    "KVVNVVVVVVVNNNNNNBBBUUBQVBBBNBK..",
    ".KVVVVVVVVVVVVVNNNNBBBUBNNNVVVVK.",
    "..KKKKKVVVVVVNBBBVVNBBBBVVVVVVK..",
    ".......KKKKVNNBBBNNNNNNVVVVKVVK..",
    "...........KVNNNVVVVVVVVVKK.KK...",
    "...........KVVVVVVVVVVKKK........",
    "............KVVKVVVKKK...........",
    ".............KK.KKK.............."
  ] };

  const nearWing = { x: 8, y: 23, rows: [
    "......KKKKKK..................",
    ".....KVVVVVVKK................",
    "....KVVVVNNVVVKK..............",
    "....KVVNNBBNNVVVK.............",
    "...KVNBQQQQBBNNVVK............",
    "..KVVNQNVVUQQBBNVVK...........",
    "..KVNBQUbBVVUQQBNVVK..........",
    ".KVVNQUbUVBVUUNNBVVVK.........",
    ".KVNBNbULVVBVUUNqBVVVK........",
    ".KVNBbULLFVBVUUUNqNVVVK.......",
    ".KVBbUUFFLVVBVuUUNqNVVVK......",
    "KVVNbULFLLVVBVLuUUqBNVVVK.....",
    "KVVNbLFLLLLVVBLuuUNqBNVVK.....",
    "KVVbULFLLLLVVBVLuUUNqBVVVK....",
    "KVVbLFLLLLLLVBVLLuUUNBNVVVK...",
    "KVVbLFLLLLLLVBVVLLuUNNBNVVVK..",
    "KVNbLLLLLLLLVVBVLLuUUNBNVVVK..",
    "KVbLLLLLLLLLLVBVLLLuUUNBNVVK..",
    "KVbLLUUUUULLLVBVLLLLuUNBNVVVK.",
    "KVbUUUUUUUUULVBVLLLLuUUNBNVVK.",
    "KVUUUNNNNUUUUVVBLLuLLuUNNNVVK.",
    "KVNNVVVVVNNNUUVBUuuuuuuUNNNVK.",
    "KVVVVVVVVVVNUUVBVuuUuuuUNNNVK.",
    "KVVVVVKKKVVVVUVBVUUUUUuuUNNVK.",
    "KVVVKK...KKKVNUVVUUbbbbUUNNVVK",
    "KVKK........KVUVVNbbbbbbUUNVVK",
    ".K...........KVUVbbVVVbbbUNVVK",
    ".............KVNbNVVVVVVNNNVVK",
    "..............KVNVVVVVVVVVNVK.",
    "..............KVVVVKKKKVVVVVK.",
    "...............KVVK....KVVVK..",
    "...............KVK......KKVK..",
    "................K.........K..."
  ] };

  const head = { x: 26, y: 18, rows: [
    "...............................K..",
    "...Z..........................KVK.",
    "..ZVZZ......................KKVVVK",
    ".ZVVVVZ....................KVVVNVK",
    "ZVBVNVVZZ.................KVVVbNVK",
    "ZVBQBNVVVZ..............KKVVbbNNVK",
    "ZVBBQQBNVVZ............KVVVbNNXNVK",
    "ZVqBBBQQNVVZ..........KVVVbNNXXNVK",
    "ZVqBBBBBQNVVZK.......KVVVbNNNXXNVK",
    "ZVBqBBBBBQNVZBK....K.KVVbNNNXXXNVK",
    "ZVBqVNBBBQBVVZBKKKKBKKVbNNNXXRXNVK",
    "ZVNVRVVBBBQBVVZBqBBBBqKKKNXXRRXNVK",
    "KVVVRRVVBBBBVVZBBBBBBBBqqKKXRRXNVK",
    "KVVVRRRVVBBBNVZBBBBBBBBBqqqKXRXNVK",
    "KVVNRPRRVVBBBVZBBQQQQQBBBqqqKRXNVK",
    "KVVNVPPRRVNBBVVZQBQQQQQBBBqqqKNVK.",
    "KVVNVPPPRVVNBVVZQQBBBBBBBBBqqqKVK.",
    "KVVNVPPPRRVNNVVZBBBBBBBBBKKKBBNKK.",
    "KVVNVPPPPRVVNVVZBBBBBBBBKKKKKBNKK.",
    "KZVVVRPPRRRVKKKKBBBBBBBBKWYYKBNNK.",
    "..ZVVVRRRRVKKKKKKBBBBBBBKYYGKBNNK.",
    "..ZVVVVVRVVKWYYYKBBBBBBBKYGOKBNNK.",
    "..ZVVVVVVNNKWYGGKBBBBBBBKGGOKBNNK.",
    "..KZNNVNNNNKYYGGKBBBBBBBBKOKBBNNK.",
    "..KNZNNNNNNKGGGOKBBBBBBBBBKBBBNNK.",
    "..KNNZNNNNNNKOOKBBBBBKKBBBBPPPNNK.",
    "...KNNZNNNNNNKKNNNNNKKKKNNNNNNNK..",
    "...KNNNZNPPPNNNNNNKKKKKKKKNNNNNK..",
    "....KNNNNNNNNNNNNKWWKRRKWWKNNNK...",
    ".....KNNNNNNNNNNNNWWKPPKWWNNNK....",
    "......KVVNNNNNNNNNWVKRRKVWVVK.....",
    ".......KVVVNNNNNNNNNNKKVVVVK......",
    "........KKVVVNNNNNNNNNNVVKK.......",
    "..........KKKVVVVVVVVVKKK.........",
    ".............KKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  function flap(wing, side, sweep, dy) {
    const width = wing.rows[0].length;
    const span = width - Math.round(1.45 * sweep);
    const left = wing.x + (side < 0 ? width - span : 0);
    for (let x = 0; x < span; x++) {
      const i = Math.floor((x + 0.5) * width / span);
      const reach = (side < 0 ? span - x - 1 : x) / span;
      const drop = Math.round((18 * sweep + 2) * reach);
      wing.rows.forEach((row, j) => {
        if (row[i] !== ".") dot(left + x, wing.y + j + dy + drop, row[i]);
      });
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
return bat_iso;
},
function(){
const calico_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#373044", B: "#57526a", S: "#bdafbb",
    A: "#acbfe0", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff9a91", G: "#ffad37", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#766d84", c: "#e6d4cd",
    h: "#512531", o: "#ee9627", I: "#fff0da", T: "#de712a",
    L: "#ffca5f", X: "#db5e5d", u: "#fff8ed"
  };

  const tail = { x: 10, y: 37, rows: [
    "........KKKKKK...................",
    ".......KDDDDDDKK.................",
    ".....KKDDBBBBBDDK................",
    "....KDDBAAAAbBBDDK...............",
    "...KDBBbbbBBBbbBDK...............",
    "..KDBBbBBBBBBBBBDK...............",
    "..KDBBbBBBBBBBBDDK...............",
    ".KDBBbBBBBBBBDDDDK...............",
    ".KDBbBBBBBDDDDDDK................",
    "KDBBBBBBBDDDDDDDK................",
    "KDDDDBBBDDDDDKKK.................",
    "KDDDDDDDDDDKK....................",
    "KDDIWWWDDDDK.....................",
    "KSIIWWWWWDK......................",
    "KSIIWWWWTSK......................",
    "KSSIWWWTTSK......................",
    "KSSIWWTTGTK......................",
    "KSSIWTTGGGK......................",
    ".KSITGGGLGGKK....................",
    ".KSTGGLLGLGTTK...................",
    ".KSTTGGGGGLLGTKKKKKK.............",
    "..KSTTGGGGGGLLGTSSSSKKKKKK.......",
    "..KSTTTGGGGGGGLLGTTSSSSSSSK......",
    "...KSOTTGGGGGGGGTTSSSSSSSSSK.....",
    "....KSOTTTGGGGGGTTIIIIIIISSSK....",
    ".....KSOOTTTTGGTTIIIIIIIISSSSK...",
    "......KSTOOTTTTTIIIIIIIIISSSSK...",
    ".......KSSTOOOTTIIIIIIIIISSSSSK..",
    "........KKSSSTTSIIIIIIIIISSSSSSK.",
    "..........KKSSSSSSSSSIIIISSSSSSSK",
    "............KKKSSSSSSSSSSSSSSSKK.",
    "...............KKKKKKSSSSSSKKK...",
    ".....................KKKKKK......"
  ] };

  const body = { x: 26, y: 35, rows: [
    ".................DD.......................",
    "...............DDSSDDD....................",
    "..............DSSSSSSSDDD.................",
    ".............DSSSSSSSSSSSDDD..............",
    "...........DDSSSSSSSSSSSSSSSDD............",
    "..........DSSSDDSSSSSccSSSSSSSD...........",
    ".........DSSSDDDBDDDcIIccSSSSSSDDDDD......",
    "........DSSSDDDBBBDDDDDIIccSSSSDSSSSD.....",
    "........DSDDBBDDBBBBDDDIIIIccSSSDSSSD.....",
    ".......DSDBBBBBBDbBBBDDIIIIIIccSSDSSD.....",
    "......DDDDBBBBBBBDbbBBDWIIIIIIIccDSSD.....",
    ".....DIDDDDDBBBBBDDBbBDDWIIIIIIIccDSD.....",
    "....DIDDDDDDDDDBBBDBBBDDWIIIIIIIccDSD.....",
    "...DOGGLDDDDGGGDDDDBBDDDWWIIIIIIccSDD.....",
    "..DOGGLGGGGGGGGGGSODBDDDWWWIIIIIIcSDD.....",
    "..DOGLGGGGGGGOOOOISIDDDWWWWIIIIIISDSD.....",
    ".DOGLGGGGGGOOOWIIISIIDDWWWWWIIIIISDSD.....",
    "DOOGGGGGGOOOOWWIIIISIDWWWWWWIIIIISDSD.....",
    "DOGGGGOOOOOWWWWIIIISIIDWWWWIIIIIcDISD.....",
    "DOGGOOOWWWWWWWWIIIIISIDWWWWIIIIcSDISD.....",
    "DOOOOOWWWWWWWWWIIIIISIDWWWWIIIccDIISDD....",
    "DOOOOOWWWWWWWWWIIIIISIDWWWIIIccSDIISSSDD..",
    "DOOOOWWWWWWIIIIIIIIISIDWWWIIccSDIWWWWSSSD.",
    "DcccWWWWWIIWWWWIIIIISIDWWWIIcSSDIIIIIWISSD",
    "DcccWWWIIWWWWWWIIIIISIDWWWIIcSDcIIIIIIWbSD",
    ".DccWWIWWWcccccccccISDSWWWWIISDccccIbSSbSD",
    ".DcccccccccccccccccScDWWWWWIISSDccSSbSbSSD",
    "..DcccccccccIuWWWWSccDWWWWWIISSDSSSbSSSDD.",
    "...DcccccccIWWWWWWWIcDIWWWWWIcSSDDSSSDD...",
    "....DccccccIIIcWWcWIDScWWWWWWWIcSDDDD.....",
    ".....DSSSSSSSSSSSSScDScWWWWWWISIcSD.......",
    "......DDSSSSSccccDDDSSSIIWWbIIScSD........",
    "........DDDDDDDDD..DSSSSSSIbIcSSSD........",
    "....................DDSSSSSbSSSSD.........",
    "......................DDDSSSSDDD..........",
    ".........................DDDD............."
  ] };

  const collar = { x: 37, y: 37, rows: [
    "..KKKKKK...................",
    ".KMMMMMMKKKKKKKKKKKK.......",
    ".KMMMMMMMMMMMMMMMMMMKKKKKK.",
    ".KEEEEEEEEEEEMMMMMMMMMMMMMK",
    ".KRRRRRRRRRRREEEEEEEEEEEEMK",
    "KMMPPRRRRRRRRRRRRRRRRRRREMK",
    "KMMRRPPRRRRRRRRRRRRRRRRREMK",
    "KMMMRRRPPRRRRRRRRRRRRRRREMK",
    ".KMMEERRRPPPPPPRhhhRRRREEMK",
    "..KMMMEERRRRRRRhOGGhREEEMK.",
    "...KMMMMEERRRRhGYYGohEMMK..",
    "....KKMMMMEEEhGWWYGGohKK...",
    "......KKKMMMhGYYYGGGoh.....",
    ".........KKKhGGYGGoOOh.....",
    "............hoOGDDOOOh.....",
    ".............hoODDOOh......",
    "..............hOODOh.......",
    "...............hhhh........"
  ] };

  const head = { x: 27, y: 10, rows: [
    "....................................KK........",
    "...................................KDDKK......",
    ".................................KKDDDDDK.....",
    "......DD........................KDDDBBBDK.....",
    ".....DTTDDD....................KDDDbBBBDK.....",
    "....DTTGGTTD..................KDDDbBBXBDK.....",
    "....DTGYYGGTDD...KKKKKKKKKKKKKDDBbBBXPBDK.....",
    "...DTGGLLYYGGTDKKTTGGGTTTWWWDDDKKBBXPPBDK.....",
    "...DTGLGGGLLGGTDTGGGGLLGGTWDDDDDDDDPPPBDK.....",
    "...DTGGHGGGGLGGTDDGLYYYLLTWWDBBBDDDDKXBDDK....",
    "...DTGGHHHGGGLGGTTDGGGGGGTTWDDbDBBDDDKBDDK....",
    "...DTGGHXHHGGGLGGTTGGGGGGTTWWDBBDDBDDDKDDK....",
    "...DTGGHXXHHHGGLGGGGGGGGGTTWWWDBBDDDDDWKDK....",
    "...DTGGHXPXXHHGGLGGGGGGGTTWWWWDDBBBDDDDWKK....",
    "...DTGGHXPPPXHHGGGGGGGGGTTWWWWWDBBBBDDBDWK....",
    "...DTGGHXPPPPXHGGGGGGGGTTWWWWWWWDBBBBDDDWcK...",
    "...DTGGHXPPPHHHGGGGTDGTTWWWWWWWWDDDBBBBDDcK...",
    "...DTGGHXPHHHHHGGGTDTTTWWWWWWWWWWDDDDDBBDcK...",
    "...DTGGHXHHGGGGGGTDTTWWWWWWWWWWWWWDDDDDDDDcK..",
    "...DTTTGHHGGGGGGTDTTWWWWWWWWWWWWWWWWDDDDDDcK.D",
    "...DTTTTHGGGTTGTDWWWWWWWWWWWWWWWWWWWWWWDDDcDD.",
    "DD.KDTTGGGTTTGTDWWWWWWWWWWWWWWWWWWWWWWWWWDDK..",
    "..DDDDGTTTTTTTDWWWWWWWWWWWWWWWWWWWWWWWWWDccK..",
    "...KTDDDTTTTDDWWWWWWWWWWWWWWWWWWWWWWWPPPPccK..",
    "...KTTTTDDTTIWWWWWWWWWWWWWWPPHWWWWWWWWWWWcK...",
    "...KTTTTTTDDIWWPPPPWWWWWWWWWHWWWWWWWWWWWDDDDDD",
    "....KSTTIIIIIWPPPPWWWWWWWHWWHWWHWWWWWWWWWcK...",
    ".....DDDDDDDIWWWWWWWWWWWWWHHWHHWWWWWWWWWWK....",
    "...DD.KIIIIIIWWWWWWWWWWWWWWWWWWWWWWWWWWWK.....",
    ".......KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIK......",
    "........KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIK.......",
    ".........KcccccccccccccccccccccccccccK........",
    "..........KKcccccccccccccccccccccccKK.........",
    "............KKSSSSSSSSSSSSSSSSSSSKK...........",
    "..............KKKSSSSSSSSSSSSSKKK.............",
    ".................KKKKKKKKKKKKK................"
  ] };

  const eyes = { x: 43, y: 27, rows: [
    ".................KKK.",
    "................KKKKK",
    "..KKK...........KWWKK",
    ".KKKKK..........KWWKK",
    "KKWWKK..........KKKKK",
    "KKWWKK..........KHHK.",
    "KKKKKK...........KGK.",
    ".KHHHK............K..",
    ".KGGK................",
    "..KK................."
  ] };

  const blink = { x: 43, y: 30, rows: [
    ".................KKK.",
    "................KK.KK",
    ".KKKK................",
    "KK..KK..............."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const swing = frame % 36 * Math.PI / 18;
    tail.rows.forEach((row, j) => {
      const bend = j < 8 ? 1 : Math.max(0, (19 - j) / 11);
      const dx = Math.round(2.4 * bend * Math.sin(swing - 1));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(tail.x + i + dx, tail.y + j, row[i]);
      }
    });
    paint(body);
    paint(collar);
    paint(head);
    const t = frame % 48;
    paint(t === 25 || t === 26 ? blink : eyes);
    return canvas;
  };
})();
return calico_iso;
},
function(){
const moonshield_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#171837", B: "#385aa5", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", h: "#512531", o: "#ee9627",
    g: "#ffdb56", y: "#fff8bb", N: "#294385", V: "#1d275e",
    F: "#f4a22a", Q: "#00858e", T: "#17d5c2", L: "#85ffeb",
    n: "#244082", J: "#944624"
  };

  const shield = { x: 10, y: 7, rows: [
    ".........................hhh.............................",
    ".......................hhOOOhh...........................",
    ".....................hhOOOOGGGhh.........................",
    "...................hhOOOOGGGGyyyhh.......................",
    ".................hhOOOOGGGGyyYYgyyhh.....................",
    "..............hhhOOOOGGGGyyYYOYOggyyhhh..................",
    "............hhOOOOOGGGGyyYYYYYGHggggyyOhh................",
    "........hhhhOOOOGGGGGyyYWWYGGOHHFFggggyyOhhhh............",
    "....hhhhOOOOOOGGGGyyyYWWYGGOOOJJJJFFggggyyyOOhhhh........",
    ".hhhOOOOOOGGGGGGyyYYWWYGGOOOODDDJJJJFFgggggYYOOOOhhh.....",
    "hOOOOOGGGGGGyyyyYYWWYGGOOOODDVVVDDJJJJFFgggggYYYYOOOhh...",
    "hHOGGGGGyyyyYYYYWWWGGOOOODDVVBnNVVDDJJJJFFFggggggYYYYOhh.",
    "hHHJGOyyYYYYYYWWWWOOOOODDVVBBBnNNNVVDDJJJJJFFggggggggYYJh",
    "hHHJJOYYYYYYWWWWOOOOODDVVBBBBBnNNNNNVVDDJJJJJFFFFggggggJh",
    "hHHJJOYYGGWWWWOOOODDDVVBBBBBBBnNNNNNNNVVDDDJJJJJJFFFFggJh",
    "hHHJJOYYOOOOOOOODDVVVBBBBBBBBBnNNNNNNNNNVVVDDJJJJJJJJOOJh",
    "hHHJJOOOOOOODDDDVVBBBBBBBBBBBBnNNNNNNNNNNNNVVDDDDJJJJJJJh",
    "hHHJJOOOOODDVVVVBBBBBBBBBBBBBBnNNNNNNNNNNNNNNVVVVDDJJJJJh",
    "hHHJJOOOGJDVBBBBBBBBBBBBBBBBBBnNNNNNNNNNNNNNNVVVVVDJFJJJh",
    "hHHJJOYyGJDVBBBBBBBBBBBBBBBBBBnNNNNNNNNNNNVVVVVVVVDJFOOJh",
    "hHHJJOYyGJDVBBBBBBBBBBBBBBBBBBnNNNNNNNNVVVVVVVVVVVDJFOOJh",
    "hHHJJOYyGJDVBBBBBBBBBBBBBBBBBBnNNNNNVVVVVVVVVVVVVVDJFOOJh",
    "hHHJJOOYOJDVBBBBBBBBBBBBBBBBBBnNNVVVVVVVVVVVVVVVVVDJOYOJh",
    "hHHJJOYGHJDVBBBBBBBBBBBBBBBBBNnVVVVVVVVVVVVVVVVVVVDJYGHJh",
    ".hHJJOOHHJDVBBBBBBBBBBBBBBBNNNnVVVVVVVVVVVVVVVVVVVDJOHHJh",
    ".hJJJOYyGJDVBBBBBBBBBBBBBNNNNNnVVVVVVVVVVVVVVVVVVVDJFOOJh",
    ".hJJOOYyGJDVBBBBBBBBBBBNNNNNNNnVVVVVVVVVVVVVVVVVVVDJFOOh.",
    ".hJJOOYyGJDVBBBBBBBBNNNNNNNNNNnVVVVVVVVVVVVVVVVVVVDJFOOh.",
    ".hJJOOYyGJDVBBBBBBNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVVVDJGOOh.",
    ".hJJOOFYYJDVBBBBNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVDDDJGOOh.",
    "..hJOOOYYJDVBBNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVDDDGFOJh.",
    "..hJJOHYGYDVNNNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVDDDGFOHh.",
    "..hJJOOYGYDVNNNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVDDDGFOh..",
    "..hJJOOFGYgVNNNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVDDgGFOh..",
    "...hJOOOGGYVNNNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVDDGFFJh..",
    "...hJJOHGGYDNNNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVDDGFFHh..",
    "...hJJOOFGGYNNNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVDGFFOh...",
    "....hJOOOGGYDNNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVVDGFFJh...",
    "....hHHOHGGGYDNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVDGFFFHh...",
    "....hHHHHFGGGYNNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVVGFFFOh....",
    ".....hHHHOFGGYDNNNNNNNNNNNNNNNnVVVVVVVVVVVVVVVDGFFOJh....",
    "......hHHHOGGGYDNNNNNNNNNNNNNNnVVVVVVVVVVVVVVDGFFFJHh....",
    "......hHHHHFGGGgDNNNNNNNNNNNNNnVVVVVVVVVVVVVDgFFFOHh.....",
    ".......hHHHOGGGGgNNNNNNNNNNNNNnVVVVVVVVVVVVVgFFFFJh......",
    ".......hHHHHFGGGGDNNNNNNNNNNNNnVVVVVVVVVVVVDFFFFOHh......",
    "........hHHHOFGGGgDNNNNNNNNNNNnVVVVVVVVVVVDgFFFOJh.......",
    ".........hHHHOFOYOgDNNNNNNNNNNnVVVVVVVVVVDgOYOOJHh.......",
    "..........hHHHOYGHGgDNNNNNNNNNnVVVVVVVVVDgFYGHJHh........",
    "...........hHHHOHHGGgDNNNNNNNNnVVVVVVVVDgFFOHHHh.........",
    "............hHHHOGGGGgDNNNNNNNnVVVVVVVDgFFFFJHh..........",
    "............hHHHHFFGGGgNNNNNNNnVVVVVVVgFFFOOHh...........",
    ".............hHHHOOFGGGDDNNNNNnVVVVVDDFFFOJJh............",
    "..............hhHHHOFGGggDNNNNnVVVVDggFFOJHHh............",
    "................hHHHOFGGGgDDNNnVVDDgFFFOJHhh.............",
    ".................hHHHOFGGGggDDnDDggFFFOJHh...............",
    "..................hHHHOFFGGGggDggFFFOOJHh................",
    "...................hHHHOOFGGGGgFFFFOJJHh.................",
    "....................hhHHHOFFGGGFFOOJHHh..................",
    "......................hHHHOOFFGOOJJHhh...................",
    ".......................hhHHHOOOJJHHh.....................",
    ".........................hhHHHJHHhh......................",
    "...........................hhHHhh........................",
    ".............................hh.........................."
  ] };

  const moon = { x: 28, y: 20, rows: [
    "..........D............",
    ".......DDDWD...........",
    ".....DDWWWSD...........",
    "....DWWWWSD............",
    "...DWWWWSD.............",
    "..DWWWWWD.......C......",
    "..DWCCCCD.......W......",
    ".DWWCCCSD......CWC.....",
    ".DWWCCCD.....CWWWWWC...",
    "DWWWCCCD.......CWC.....",
    "DWWWCCCD........W......",
    "DWWWCCCD........C......",
    "DWWWCCCCD..............",
    "DWWWCCCCD..............",
    "DWWWCCCCD..............",
    "DWWWCCCCCD.............",
    "DSWWCCCCCCD............",
    ".DWWWCCCCCCD...........",
    ".DSWWCCCCCCCDDD.....DD.",
    "..DWCWWCCCCCCCCDDDDDSSD",
    "..DSCCCWWCCCAAAAAAWWSSD",
    "...DSCCCCWWWWWWWWWAASD.",
    "....DSSSSSSSSSSSSSSSD..",
    ".....DDSSSSSSSSSSSDD...",
    ".......DDDSSSSSDDD.....",
    "..........DDDDD........"
  ] };

  const jewel = { x: 31, y: 45, rows: [
    ".........D.........",
    "........DGD........",
    ".......DYGGD.......",
    "......DYYTGGD......",
    "....DDYYNLNGGDD....",
    "...DYYYVLLTNGGoD...",
    "..DGYVLLLTTTQNGGD..",
    ".DGYVLWWWLTTTQNGOD.",
    "DGYVLWWWLLTTTTQNGOD",
    "DOGGVLLLTTTTTQNGOOD",
    "DHOGGVTTTTTTQNGOOHD",
    ".DHOGGVTTQQQNGOOHD.",
    "..DHOoGVQQQNGOOHD..",
    "...DHOoGVQNGOOHD...",
    "....DHOoGNGOOHD....",
    ".....DHOoGOOHD.....",
    "......DHOOOHD......",
    ".......DHOHD.......",
    "........DHD........",
    ".........D........."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase = (frame + 36) % 48;
    const angle = phase * Math.PI / 16;
    shield.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if (color === ".") continue;
        const x = shield.x + i, y = shield.y + j;
        if (phase < 32 && "OGYFgy".includes(color)) {
          const light = Math.cos(Math.atan2(x - 40, 35 - y) - angle);
          if (light > 0.98) color = light > 0.995 ? "W" : "Y";
        }
        dot(x, y, color);
      }
    });
    paint(moon);
    const glow = frame % 24;
    jewel.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if (color === ".") continue;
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
return moonshield_iso;
},
function(){
const croissant_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#bbb2c1", C: "#fffdf7", W: "#fff4c6", R: "#d55b1b",
    G: "#ffb635", Y: "#ffe084", O: "#df7023", H: "#6d3124",
    i: "#f99c34", g: "#ffc858", J: "#aa481e", T: "#f68d25"
  };

  const pastry = { x: 8, y: 24, rows: [
    "............................HHHHHH.............................",
    "........................HHHHJJJJJJHHHH.........................",
    "......................HHJJJJJJRRRRJJJJHH.......................",
    "....................HHJJJJRTTggggGTTRJJJHH.....................",
    "..................HHJJJOTgggYYYYYggGTTRRJJHH...................",
    ".................HJJJOTTYYYYWWWYYYWWgGTORRJJH..................",
    "................HHJJOTTYYWCCWWYYYYYgYgGGTORJJH.................",
    "..............HHHJJRTgYYCCWWWYYYYYgggYYGTTORJHHHH..............",
    "............HHJJHJRTgYCCWWWWYYYYgggggGGYGTORJJHJJHH............",
    "..........HHJJJHJRTgYWWWWWYYYYYggggggGGGYTOORJHOJJJH...........",
    ".........HJJJOOHJRTGgYWWYYYYYgggggggGGGGYGOOORJHOOJJH..........",
    "........HJJOOGYHJJTGGYYYYYYYggggggGGGGGGGGTOORJHTTOJJH.........",
    ".......HJJOGYYYHJJOTGggYYYggggggGGGGYGGGGGTOOOJHGTTOJJH........",
    "......HJJOGYYWWHJJRTiGggggggggGGGGYYGGGGGiTOOOJHYGGTOOJH.......",
    "......HJOGYYWYYHJJRTGiYYGGGGGGYYYYGGGGGiiTTOOJJHWYGGTOOJH......",
    ".....HJJTGWWYYYHJJJOTGiiYYYYYYGGGGGGGiiGTTTOOJJHYWYGGOOOJH.....",
    "....HJJOGWYWYYYHJJJOTTTGiiiGGGGGGiiiiGTGTTOORJJHYYYYGTOOJH.....",
    "...HJJJGYYWYYYYGHJJROTTTTGGiiiiiiGGggGGTTTOORJJHGGGGgTTOJJH....",
    "....HOTJGWYYYGGGHJJJOOGGTTTTTGGGgggGGTTTTOORJJHGGGGgGTOJJJH....",
    "...HHJOTRJGGGGGGiHJJROTTggggggggGGGTTTTTOOOJJJHGGggTTJJOJJHH...",
    "..HJOHJJORRJJJiiTHJJJROOTTTGGGGTTTTTTTOOOOJJJHgggTTJJOOOJHJH...",
    "..HJOHJJJOORRYYJJJHJJROOOOTTTTTTTTTTOOTOORJJJHTJJJJTOOOJHTOJH..",
    ".HJOTGHJJJOOORRRYYHJJJROOTOOOOOOOOOOTGGORJJJHJJOOTTOOJJJHTTOH..",
    ".HJOTGYHJJJJOOOTRRRHJJRROOGGGTTTTTGGGOOORJJHOTTTTOOJJJJHYGTOJH.",
    ".HJTGGWGHHJJJJOGGOOHJJJRROOOTGGGGGTTOOORJJHTTOOOOJJJJJHGGGTOJH.",
    "HJJTGYWGGGHHJJJJOGGGHJJJRROOOOOOOOOOOOTJJJHOOJJJJJJJHHGGGGTTOJH",
    "HJOGGWGGGJJTHHJJJJJOOHJJJRROOOOOOOOOTJJJJHJJJJJJJJHHJOOTGGTTOJH",
    "HJOGYGGJJTGGGOHHJJJJJHJJJJRRRTTTTTTTJJJJHJJJJJJJHHOOOJJJTTTTOJH",
    "HJOOGGJTTGOOOJGGHHJJJJHJJJJRRRRRRRRRJJJHHHHHHHHHJJJJJOOOJTTTOJH",
    ".HJOTJTGGOOJJHGGGOHHHHHHHJJJJJRRRRJJJHH....HHJJTTJJJJJJOOJOTJH.",
    ".HJOJTGOOOJOHYYYYOJHH....HHJJJJJJJJHH.......HJTTGGTTJJJJOOJOJH.",
    ".HJJTGOOOJOYHGGGGOJH.......HHHHHHHH.........HJTTGGGGGGJJJOOJJH.",
    ".HJJOOOJJYOHGGGGGOJHH.......................HJTGOGYYYJGJJJOJH..",
    "..HJJOJJJOGGHGGGJGJHH......................HJJTYOYGGJYYTJJJHH..",
    "...HJJJJOOOGHTGGJGGJHH.....................HJTGGOGGGJTTTJJHH...",
    "...HHHJHOOOOOHTTJGGOJH....................HHJTGOGGGJTTTJJJH....",
    "....HHHHHJOOOHOOJTTGJHH...................HHJGGOTTTJTTJJJHH....",
    ".....HHHHHJJOOHOOJOTOJH..................HHJTOOTTTJTTJJJHH.....",
    "......HHHHHJJJJHOOJOOOJH.................HHJOTTTJJJJJJHHH......",
    "........HHHHHHJJJJJJHHHH................HHHJJJJJJJJJHHHH.......",
    ".........HHHHHHHHHHHHHH..................HHJJJJJHHHHHH.........",
    "...........HHHHHHHHHHH....................HHHHHHHHHH...........",
    "................HHHHH......................HHHHH..............."
  ] };

  const steam = { x: 16, y: 14, rows: [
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
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  function curl(x, t) {
    if (t > 22) return;
    const rise = Math.min(10, t + 2) + Math.floor(t / 4);
    const length = Math.min(10, t + 2, 23 - t);
    for (let j = 0; j < length; j++) {
      const row = steam.rows[10 - length + j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] === "." || (t >= 17 && t < 22 && row[i] === "S")) continue;
        dot(pastry.x + x + i, pastry.y - rise + j + 2, t === 22 ? "C" : row[i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    curl(18, (frame + 9) % 32);
    curl(37, (frame + 19) % 32);
    paint(pastry);
    return canvas;
  };
})();
return croissant_iso;
},
function(){
const windmill_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#49242a", B: "#836465", S: "#785356",
    A: "#ab9391", C: "#dfc4aa", W: "#fff3cd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#9a4d2b", H: "#552c24", t: "#93303c",
    p: "#ff635d", i: "#ffb198", v: "#ae6033", I: "#ffdf9e",
    J: "#dfab73", T: "#b47b59", V: "#c77d45", U: "#3a89c5",
    L: "#87d8fb", l: "#e8be92", j: "#da9a59", k: "#3c262b"
  };

  const tower = { x: 12, y: 22, rows: [
    "......kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk......",
    ".....kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk.....",
    ".....kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk.....",
    ".....kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk.....",
    "....kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk....",
    "....kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk....",
    "....kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk....",
    "....kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk....",
    "....kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk....",
    "....kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk....",
    "....kTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBk....",
    "....kTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBk....",
    "...kJTTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBTk...",
    "...kJJTTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBTTk...",
    "...klJTTTSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBTTk...",
    "...klJJTTTTSSSSSSSSSSSSSSSSSSSSSSSBBBBTTTk...",
    "...kSlJJTTTTTTSSSSSSSSSSSSSSSSSBBBBBBTTTSk...",
    "...kSlJJJJTTTTTTTTTTTTTTTTTTTTTBBBBJTTTTSk...",
    "...kllWJDDDDDTTTTTTTTTTTTTTTTTTBBJJJTTTTTk...",
    "...kllWDHHHHHDDTTTTTTTTTTTTTTTJJJJJJTTTTTk...",
    "..kSllDHOOOOOHHDJJJJJJJJJJJJJJJJJJJJJTTTTSk..",
    "..kSllDHUULHLLOHDJJJJJJJJJJJJJJJJJJJJTTTTSk..",
    "..kSllDHLLLHLLUHDWWWWWIIIIIIIIIJJJJJJTTTTSk..",
    "..kSIIDHLLLHLUUHDWWWWWIIIIIIIIIJJJJJJTTTTSk..",
    "..kSlWDHHHHHHHHHDWWWWWIIIIIIIIIJJJJJJTTTTSk..",
    "..kSlWDHUUUHLUUHDWWWWWIIIIIIIIIIIIJJJTTTTSk..",
    "..kSlWDHLLLHLUUHDWWWWWIIIIIIIIIJDDDDJTTTTSk..",
    "..kllWDHOOOHHHHHDJJJWWIIIIIIIIDDHHHHDTTTTTk..",
    "..kllWWDTVVVVVOODWWWJJJJJIIIDDHSSSSSHDTTTTk..",
    ".kSllWWWDDDTTTTTDWWWWIIIIIIDHSSHHOOHSHDTTTSk.",
    ".kSllWWWWWWDDDDDWWWWWIIIIIIDSHOjjjOOSHHDTTSk.",
    ".kSllWWWWWWWWWWWWWWWWIIIIIDHSOjHVVjOHSHDTTSk.",
    ".kSlJJWWWWWWWWWWWWWWCCCCIIDSHOjHVVOjOHHDTTSk.",
    ".kSlWWJJJJJJJIWWWWWWWIIIIDHHOjVHVVOVOHHDTTSk.",
    ".kSlWWWIIIIIIWWWWWWWWIIIIDHHOVVHVVOVOHHDTTSk.",
    ".kllWWWWWWWWWWIIIIWWWIIIIDHHOVVHVVOVOHHDTTTk.",
    ".kllIWWWWWWWWWWWWJJJJJIIIDHHOVVHVVHVOHHDTTTk.",
    "kSClWIIWWWWWWWWWWWWWWIIIIDHHOVVHVHYGHHHDTTASk",
    "kSBCWJWIIWWWWWWWWWWWWIIIIDHHOVVHVHGOHHHDTABSk",
    "kSBBCCJJWIIIIIWWWWWWWIIIIDHHOVVHVVHHOHHDASBSk",
    "kSBBSCCCJJWWWWWWWWWWWIIIIDHHOVVHVVOVOHHDBSBSk",
    ".kSBSBBACCCWWWWWWWWWWIIIIDHHOVVHVVOVOHHDBSSk.",
    ".kSSSBBAAACCCCCWIIIWWIIIIDHHOVVHVVOVOHkDBSSk.",
    "..kkSBBAAASAAAACCCCIIIIIIDHHOVVHVVOOkkvDSkk..",
    "....kSSAAASAAAAAASAAAAAASDHHOVVHOOkkvvHDk....",
    ".....kkSSSSAAAAAASAAAAAASDHHOOkvvvvvHDDk.....",
    ".......kkkSSSSSAASAAAAAASDkvvvvHHHHDDk.......",
    "..........kkkkkSSSSSSSSSSSDHHHHDDDD..........",
    "...............kkkkkkkkkkkkDDDD.............."
  ] };

  const roof = { x: 10, y: 8, rows: [
    "........................D........................",
    ".......................DMD.......................",
    "......................DRRMD......................",
    ".....................DRPRtMD.....................",
    "....................DRPpREtMD....................",
    "..................DDRPPpREttMDD..................",
    ".................DRRPPpRREttMMMD.................",
    "................DRtRPPpRREtttMMMD................",
    "...............DRtRPEPpRREEttMMMMD...............",
    "..............DRtRPPEppRREEtttMMMMD..............",
    ".............DRtRRPEPpRRREEtttMMMMMD.............",
    "............DEERRPPEPpRRREEttttMMMMMD............",
    "...........DRtREEPEPppRRREEEtttMMMMMMD...........",
    "..........DRtRRPPEEEEpRRRREEMMMtMMMMMMD..........",
    "........DDRtRRPPPiPppMMMMMMMtttttMMMMMMDD........",
    ".......DRRERpPPWWPPppRRRRREtEttttMMMMMMMMD.......",
    "......DRtEppRPiPPPPppRRRRREtEtttttMMMMMMMMD......",
    ".....DEtppRRPPiPPPpppRRRRREEttttttMMMMMMMMMD.....",
    "....DRtpEEEPPiPPPPpppRRRRREEtttttttMMMMMMMMMD....",
    "...DRpptRRRPEEEPPPpppRRRRREEtEttttMMMMMMMMMMMD...",
    "..DRpttRRRPPPPPEEEppRRRRRREEEEtMMtttMMMMMMMMMMD..",
    ".DRtttRRRRPPPPPPPRRREMMMRRMMMMMttttttMMMMMMMMMMD.",
    "DMEtEERRRPPPPPPPppppRRRRRREEEEEtttMMMMMMMMMMMMEMD",
    "DHMEEREEPPPPPPPPppppRRERRREEEEEtttttttMMMMMMEEMHD",
    ".DHMMEEREEPPPPPpppppRRERRREEEEEttttttttMMMEEMMHD.",
    "..DHHMMEEEEEEEEppppRRERRRREEEEEtttttttEEEEMMHHD..",
    "...DDHHMMMMEEEEEEEERRERRRRREEEEEtEEEEEMMMMHHDD...",
    ".....DDHHHHMMMMMEEEEEEEEEEEEEEEEEMMMMMHHHHDD.....",
    ".......DDDDHHHHHMMMMMMMMMMMMMMMMMHHHHHDDDD.......",
    "...........DDDDDHHHHHHHHHHHHHHHHHDDDDD...........",
    "................DDDDDDDDDDDDDDDDD................"
  ] };

  const hub = { x: 41, y: 28, rows: [
    "...kkkk...",
    "..kHHHHk..",
    ".kHYYGGOk.",
    "kHYWGGGOHk",
    "kHYGGKGOHk",
    "kHGGKKOOHk",
    "kHOGGOOOHk",
    ".kHOOOHHk.",
    "..kHHHHk..",
    "...kkkk..."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(tower);
    paint(roof);
    const angle = ((frame + 12) % 24) * Math.PI / 48;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    // 右前面に沿う傾きを戻して、同じ軸から四枚の格子を描きます。
    for (let y = -24; y <= 24; y++) {
      for (let x = -21; x <= 21; x++) {
        const a = x / 0.89, b = (y + x * 0.5) / 0.88;
        const u = a * cos + b * sin;
        const v = b * cos - a * sin;
        const across = Math.abs(u) > Math.abs(v) ? v * Math.sign(u) : -u * Math.sign(v);
        const side = Math.abs(across);
        const depth = Math.max(Math.abs(u), Math.abs(v));
        if (depth < 2 || depth > 23.5 || side > 5.35 || side + depth > 28.2) continue;
        let color = "k";
        if (depth < 6.5) {
          if (side > 2.4) continue;
          if (side < 1.5) color = across < 0 ? "V" : "O";
        } else if (side < 4.15 && depth < 22.3 && depth > 7.5) {
          if (Math.abs(depth - 12) < 0.76 || Math.abs(depth - 17) < 0.76) color = "H";
          else if (side > 3.55 || side < 0.7) color = "O";
          else color = across < 0 ? "W" : "I";
        }
        dot(46 + x, 33 + y, color);
      }
    }
    paint(hub);
    return canvas;
  };
})();
return windmill_iso;
},
function(){
const lantern_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#182432", B: "#479686", S: "#8893b6", C: "#daeaff",
    W: "#fffada", R: "#f75218", E: "#c12d18", G: "#ffbf2f",
    Y: "#ffe466", O: "#be631b", H: "#80371c", b: "#39837a",
    a: "#799e9c", v: "#984229", o: "#ee9627", V: "#23313a",
    N: "#256062", L: "#9cdac2", Q: "#ffbd5d", J: "#f48a25",
    T: "#ff8e17", n: "#19464c", l: "#6cb5a0", u: "#c0f5d3",
    X: "#a9481c", k: "#44202a"
  };

  const loop = { x: 28, y: 7, rows: [
    ".......kkkkkk.......",
    ".....kkOGGGGOkk.....",
    "....kOGYYYGGGGOk....",
    "...kOGYWWYYGGGGOk...",
    "..kOGWWYGOOOOGGGOk..",
    ".kOGWWGOHHHHHOGGOOk.",
    "kOGYWGOkkkkkkkHGGGOk",
    "kOYYGOk.......kOGGOk",
    "kOYGOHk.......kHGGOk",
    "kOYGOHk.......kHGGOk",
    "kOGGOHk.......kHGGOk",
    "kOGGOHk.......kOGGOk",
    ".kOGGGOkkkkkkkOGGOk.",
    ".kHOGGGOHHHHHOGGOHk.",
    "..kHOGGGGGGGGGGOHk..",
    "...kkHOOOOOOOHHkk...",
    ".....kkkkkkkkkk....."
  ] };

  const glass = { x: 20, y: 32, rows: [
    ".VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV.",
    "VSSSHHHHHHHHHHHHHHHHHHHHHHHHHHHHHSSSV",
    "VSSSHHHHHHHHHHHHHHHHHHHHHHHHHHHHHSSSV",
    "VSSSHHHHHHHHHHHHHHHHHHHHHHHHHHHHHSSSV",
    "VSLQHXXXXXXXXXXXXXXXXXXXXXXXXXXXHSSSV",
    "VSLLLQXXXXXXXXXXXXXXXXXXXXXXXXXXQaaSV",
    "VSLLLLQQXXXXXXXXXXXXXXXXXXXXXQQaaaaSV",
    "VSLLLLQQXXXXXXXXXXXXXXXXXXXXXQQaaaaSV",
    "VSLLLLQQXXXXXXXXXXJXXXXXXXXXXQQaaaaSV",
    "VSLLLLQQXXXXXJJJJJJJJJJJXXXXXQQaaaaSV",
    "VSLLWLQQXXXJJJJJJJJJJJJJJJXXXQQaaaaSV",
    "VSLLWLWQXJJJJJJJGGGGGJJJJJJJXQQaaaaSV",
    "VSLuWLWQJJJJJGGGGGGGGGGGJJJJJQQCaaaSV",
    "VSLuWLQWJJJGGGGGGGGGGGGGGGJJJQQCaaaSV",
    "VSLLuWQWQJGGGGGYYYYYYYGGGGGJJQQCaaaSV",
    "VSLLuWQQQGGGGYYYYYYYYYYYGGGGJQQCaaaSV",
    "VSLLuWLQQGGYYYYYYYYYYYYYYYGGGQQCWaaSV",
    "VSLLLWWQQGGYYYYYYYYYYYYYYYGGGQQCWaaSV",
    "VSLLLLWQQGYYYYYYYYYYYYYYYYYGGQQCWaaSV",
    "VSLLLLLQQYYYYYYYYYYYYYYYYYYYGQWaWaaSV",
    "VSLLLWLYQYYYYYYYYYYYYYYYYYYYYYWaWaaSV",
    "VSLLLYYYYYYYYYYYYYYYYYYYYYYYYYWYaaaSV",
    "VSLLYYYYYYYYYYYYYYYYYYYYYYYYYYWYYaaSV",
    "VSLLLYYYYYYYYYYYYYYYYYYYYYYYYYYYaaaSV",
    "VSSLLLLYYYYYYYYYYYYYYYYYYYYYYYQaaaSSV",
    "VSSSQLLQQYYYYYYYYYYYYYYYYYYYGQQaQSSSV",
    ".VSSSHQQQGYYYYYYYYYYYYYYYYYGGQQQSSSV.",
    "..VVSSSJQGGYYYYYYYYYYYYYYYGGJQHSSVV..",
    "....VVSSJJGYYYYYYYYYYYYYYYGJJSSVV....",
    "......VVSJJGGYYYYYYYYYYYGGJJSVV......",
    "........VVSJJGGYYYYYYYGGJJSVV........",
    "..........VVVJJJGGGGGJJJVVV..........",
    ".............VVVVVJVVVVV.............",
    "..................V.................."
  ] };

  const posts = { x: 17, y: 33, rows: [
    ".DDDDDD.............................DDDDDD.",
    "DVVVVVVD...........................DVVVVVVD",
    "DVNNNVVD...........................DVNNNVVD",
    "DVGGGGVD...........................DVGGGGVD",
    "DOYYGGoD...........................DOGGGGoD",
    "DvOOOHHD...........................DvOOOHHD",
    "DVBNNVVD...........................DVbNNVVD",
    "DVLNnVVD...........................DVBNnVVD",
    "DVLNnVVD...........................DVBNnVVD",
    "DVLNnVVD...........................DVBNnVVD",
    "DVLNnVVD...........................DVBNnVVD",
    "DVLNnVVD...........................DVBNnVVD",
    "DVLNnVVD...........................DVBNnVVD",
    "DVBNnVVD...........................DVbNnVVD",
    "DVBNnVVD...........................DVbNnVVD",
    "DVBNnVVD...........................DVbNnVVD",
    "DVBNnVVD...........................DVbNnVVD",
    "DVBNnVVD...........................DVbNnVVD",
    "DVNNNNVD...........................DVNNNNVD",
    "DGYGGGOD...........................DGGGGGOD",
    "DOGOOOHD...........................DOGOOOHD",
    "DVNNNNVD...........................DVNNNNVD",
    "DVBNNVVD...........................DVbNNVVD",
    "DVVVVVVD...........................DVVVVVVD",
    ".DDDDDD.............................DDDDDD."
  ] };

  const lid = { x: 14, y: 18, rows: [
    "...................VVVVVVVVVVV...................",
    "................HOGBBBBBBBBBBBOH.................",
    "...............VHOGGOLLLLLLLOGOHVV...............",
    "..............VBBHOGGOOOOOOGGOHBBBV..............",
    ".............VBLLLHHOGGGGGGOHHBBBBBV.............",
    "...........DDVNLLLLLHHHHHHHHBBBBBBnVD............",
    "..........DBBVNbLLBBBBBBBBBBBBBBnnnVNDD..........",
    "........DDBBBVNbDDLLLLLLLLLBBBnnDnnVnnNDD........",
    "......DDBBBBLVNbDDbbDDNNDDNNDDnnDnnVnnnnNDD......",
    "....DDNBBBLWWVNbbbbbDDNNDDNNDDnnnnnVnnnnnnNDD....",
    "..DDNBBBLWWLLLVNbbbbDDNNDDNNDDnnnnVnnnnnnnnnNDD..",
    ".DNBBBLLWLLLLLBVVNbbNNNNNNNNNNnnVVnnnnnnnnnnnnND.",
    "DNVBBLLLLLLLLBBBbVVNNNNNNNNNNNVVNNnnnnnnnnnnnnVND",
    "DVYVVBBLLLLLBBBBblbVVVVVVVVVVVNNNNnnnnnnnnnnVVNVD",
    "DVGYYVVBBLLBBBBblbbbbbbbbbNNNNNNNNNnnnnnnnVVNGGVD",
    "DVOGGYYVVBBBBBblbbbbbbbbbbNNNNNNNNNnnnnnVVNGGOOVD",
    "DVVOOGGYYVVBBBlbbbbbbbbbbbNNNNNNNNNNnnVVNGGOOOVVD",
    ".DVVVOOGGYYVVbbbbbbbbbbbbbNNNNNNNNNNVVNGGOOOVVVD.",
    "..DDVVVOOGGYYVVVVVVVVVVVVVVVVVVVVVVVNGGOOOVVVDD..",
    "....DDVVVOOGGYYYYYYYYYYYYYYYYYGGGGGGGOOOVVVDD....",
    "......DDVVVOOGGGGGGGGGGGGGGGGGGGGGGOOOVVVDD......",
    "........DDVVVOOOOOOOOOOOOOOOOOOOOOOOVVVDD........",
    "..........DDVVVVVVVVVVVVVVVVVVVVVVVVVDD..........",
    "............DDDDDDDDDDDDDDDDDDDDDDDDD............"
  ] };

  const baseplate = { x: 16, y: 52, rows: [
    ".......D.............................D.......",
    ".....DDV.............................VDD.....",
    "...DDVVV.............................VGVDD...",
    ".DDOGVVVO...........................OVVVGODD.",
    "DOYGGGVVVOOO.....................OOOVVVGGGGOD",
    "DOOYYGGGVVVOOYYYYYYYYYYYYYYYYYYOOOVVVGGGGGOVD",
    "DOOOOYYGGGVVVOOYYYYYYYYYYYYYYYOOVVVGGGGGOnnVD",
    "DVBOOOOYYGGGVVVOOOOOOOOOOOOOOOVVVGGGGGOnnnnVD",
    "DVBLLOOOOYYGGGVVVVVVVVVVVVVVVVVGGGGGOOnnnnnVD",
    "DVBBBLLOOOOYYGGGGGGGGHHHGGGGGGGGGGOOnnnnnnnVD",
    "DVVNNBBLLBOOOYYYYYYYHYYGHGGGGGGGOOnnnnnnnnnVD",
    ".DVVVNNBBLLBOOOOOOOHGWWGOHOOOOOOnbbbnnnnnVVD.",
    "..DDVVVNNBBLLLLLLLLHGYYGOHNNNbbbbnnnnnnVVDD..",
    "....DDVVVNNBBbbbbbbbHOOOHbbbbNNnnnnnnVVDD....",
    "......DDVVVNNBNNNNNNNHHHNNNNNNNnnnnVVDD......",
    "........DDVVVNNNNNNNNNNNNNNNNNNnnVVDD........",
    "..........DDVVVVVVVVVVVVVVVVVVVVVDD..........",
    "............DDDDDDDDDDDDDDDDDDDDD............"
  ] };

  const fire = { x: 31, y: 38, rows: [
    "......R.......",
    "......RR......",
    "......ERR.....",
    ".....ETRR.....",
    ".....ERTTR....",
    "....ERTTTR..R.",
    "....ERTYTR..R.",
    ".R..ERTYTR.RR.",
    ".RRERTYYTTRTR.",
    ".RTTYYWYYTTTR.",
    "ERTTYYWWYYYTTR",
    "ERYTYWWWWYYTRE",
    "ERTYYWWWWYYTRE",
    "ERTYYWWWYYTTRE",
    ".ERYYYYYYTTRE.",
    "..ERTTTTTTRE..",
    "...ERRRRRRE...",
    ".....EEEE....."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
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
        if (color === ".") continue;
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
        if (row[i] !== ".") dot(fire.x + i + sway, fire.y + j + 4 - pulse, row[i]);
      }
    }
    paint(posts);
    paint(lid);
    paint(baseplate);
    return canvas;
  };
})();
return lantern_iso;
},
function(){
const crystal_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#462b70", B: "#5d32ac", S: "#baa1df", A: "#8365b0",
    C: "#e3efff", W: "#fffefd", M: "#25134a", b: "#573887",
    V: "#2e1757", N: "#883bec", U: "#b17aff", L: "#da9aff",
    Q: "#f3ceff", F: "#6a4a93", Z: "#23153e", X: "#432479",
    T: "#9468bc"
  };

  const center = { x: 25, y: 7, rows: [
    "............M..............",
    "...........MUMM............",
    "..........MQUUUMM..........",
    ".........MQWLUUUUM.........",
    "........MQWWQUUUNUM........",
    ".......MQWWLQUUUNNUM.......",
    "......MQWWWQLQUUUNNUM......",
    "......MWWWLQLQUUUNNNUM.....",
    ".....MQWWWLQLQUUUUNNNNM....",
    "....MQWWWWQLLLQUUUNNNNNM...",
    "...MQWWWWLQLLLQUUUUNNNNNM..",
    "..MQWWWWWLQLLLQUUUUNNNNNNM.",
    ".MQWWWWWQQLLLLLQUUUUNNNNNNM",
    "MQCQWWWWLQLLLLLQUUUUNNNUUVM",
    "MLQCWWWQLQLLLLLLUUUUUUUUBVM",
    "MLLQCCQQQLLLLLLLUUUUUUNBBVM",
    "MLLLQQCQQLLLLLLLLUUUUNNBBVM",
    "MLLQLLQCCCCLLLLLCCUNNNNBBVM",
    "MLLWLLLLLLLCCCCCLVNNNNNBBVM",
    "MLLWLLLULLLLLLLUUVNNNNNBBVM",
    "MLLWLLLULCCCLUUUUVNNNNNBBVM",
    "MLLWLLLULLCLUUUUUVNNNNNBBVM",
    "MLLWLLLULCLUUUUUUVNNNNNBBVM",
    "MLLQLLLULLUUUUUUUVNNNNNBBVM",
    "MLLQLLLUULUUUUUUUVNNNNBBBVM",
    "MLLQLLLUULUUUUUUUVNNNBBBBVM",
    "MLLQLLLUNLUUUUUUUVNNBBBBBVM",
    "MLLLLLLUNLUUUUUUUVNBBBBBBVM",
    "MLLLLLLUNLUUUUUUUVBBBBBBBVM",
    "MLLLQLLUNLUUUUUNUVBBBBBBBVM",
    "MLLLQLUUNLUUUUNNUVBBBBBBVVM",
    "MLLLQUUUNLUUNNNNUVBBBBBVVVM",
    "MLLLUUUUNLUNNNNNNVBBBBVVVVM",
    "MLLUUUUUNLNNNNNNNVBBBVVVVVM",
    "MLUUUUUNNLNNNNNNBVBBVVVVVVM",
    "MUUUUUNNNLNNNNNBBVBVVVVVVVM",
    "MUUUUNNNNLNNNNNBBVVVVVVVVVM",
    "MUUNNNNNNLNNNNBBBVVVVVVVVVM",
    "MUNNNNNNNLNNNBBBBVVVVVVVVVM",
    "MNNNNNNNNLNNBBBBBVVVVVVVVVM",
    "MNNNNNNNNNNBBBBBBVVVVVVVVVM",
    "MNNNNNNNNNNBBBBBBVVVVVVVVVM",
    "MNNNNNNNNNBBBBBBBVVVVVVVVVM",
    "MNNNNNNNNBBBBBBBBVVVVVVVVVM",
    "MNNNNNNNNBBBBBBBBVVVVVVVVVM",
    "MNNNNNNNNBBBBBBBBVVVVVVVVVM",
    "MNNNNNNNNBBBBBBBBBVVVVVVVVM",
    "MNNNNBBNBBBBBBBBBBVVVVVVVBM",
    "MBBBBBBBBBBBBBBBBVVVVVVBBM.",
    ".MBBBBBBBBBBBBBBBVVVVBBMM..",
    "..MMBBBBBBBBBBBBBVVBBBM....",
    "....MMBBBBBBBBBBBBBBMM.....",
    "......MMMBBBBBBBBBBM.......",
    ".........MMMMMBBBMM........",
    "..............MMM.........."
  ] };

  const left = { x: 8, y: 23, rows: [
    "....ZZZ.........................",
    "...ZLUUZZZ......................",
    "...ZWLUUUUZZZ...................",
    "..ZQWQLUUUUUUZZZ................",
    "..ZQWWQLUUUUUUUUZZ..............",
    "..ZQWWQQQUUUUUUUUUZ.............",
    ".ZQQWWWQQQUUUUUUUUUZ............",
    ".ZQQQWWQQQQLUUUUUUUZ............",
    ".ZQQQWWWQQQQLUUUUUUUZ...........",
    "ZQQQQWWWLQQQQQUUUUUUZ...........",
    "ZQQQQWWWLQQQQQQUUULVBZ..........",
    "ZBCQQWWWWLQQQQQQLLLNVZ..........",
    ".ZNCCQWWWLQQQQQLLLNNVBZ.........",
    ".ZBNNCCWWWLQQLLCCNNNNVZ.........",
    ".ZBNNNNCCWLCCCCLLNNNNVBZ........",
    "..ZNNQNNNCCLLLLLLNNNNNVZ........",
    "..ZBNQNNNLLLLLLLLLNNNNVZ........",
    "..ZBNNQNNNLLCLLLLLNNNNVVZ.......",
    "...ZBBQNNNLLLCLLLLNNNNNVZ.......",
    "...ZBBQBBBLLLCLLLLLNNNNVVZ......",
    "...ZBBBQBBBLLLCLLLLNNNNVVZ......",
    "....ZBBQBBBLLLCLLLLUNNNNVVZ.....",
    "....ZBBQBBBBLLLLLLUUNNNNVVZ.....",
    ".....ZBBQBBBLLLLLUUUUNNNNVVZ....",
    ".....ZBBQBBBLLLLUUUUUNNVNVVZ....",
    ".....ZBBBBBBBLLUUUUUUUNVVVVVZ...",
    "......ZBBBBBBLLUUUUUUUVVVVVVZ...",
    "......ZBBBBBBBLUUUUUUUUVVVVVVZ..",
    "......ZBBBBBBBLUUUUUUUUVVVVVVZ..",
    ".......ZBBBBBBBLUUUUUUUUVVVVVVZ.",
    ".......ZBBBBBBBLUUUUUUUUVVVVVVZ.",
    ".......ZBBBBBBBLUUUUUUUUUVVVVVVZ",
    "........ZBNNNBBBLUUUUUUUUVVVVVVZ",
    "........ZBNNNNNNLUUUUUUVVVVVVVBZ",
    "........ZBBBNNNNNUUBBBBVVVVVBBBZ",
    ".........ZBBBBNNNNNBBBBBVVVBBBZ.",
    ".........ZBBBBBBBNNBBBBBVBBBZZ..",
    "..........ZBBBBBBBBBBBBBBBBZ....",
    "...........ZZBBBBBBBBBBBBZZ.....",
    ".............ZZBBBBBBBBZZ.......",
    "...............ZZBBBBBZ.........",
    ".................ZZBZZ..........",
    "...................Z............"
  ] };

  const right = { x: 42, y: 21, rows: [
    "..........................ZZ.",
    "........................ZZLLZ",
    "......................ZZLQUNZ",
    "....................ZZLQQUUNZ",
    "..................ZZLQQWQUNNZ",
    "................ZZLQQQWQUUNNZ",
    "..............ZZLQQQWWWLUUNNZ",
    "............ZZLQQQQWWWLUUUNNZ",
    "...........ZLQQQQQWWWLUUUNNNZ",
    "..........ZLQQQQWWWWQLUUUNNNZ",
    ".........ZVQQQQWWWWWLUUUUNNNZ",
    ".........ZQQQQWWWWWLUUUUUNNNZ",
    "........ZLQQQQWWWWLLUUUUNNNNZ",
    "........ZULQQQWWWLLUUUUUNNNNZ",
    "........ZUULQQWQLLLUUUUUNNNBZ",
    ".......ZVUQULQQLLLUUUUUUNNBBZ",
    ".......ZUUQCUUQLLUUUUUUNNBBZ.",
    "......ZVUQUCUUUCCCCCCQQQBBBZ.",
    "......ZUUQCUUUUULQQQUUUBBBBZ.",
    "......ZUUQCUUUUULUUUUUBBBBZ..",
    ".....ZVUQCUUUUULUUUUUUBBBBZ..",
    ".....ZUUQCUUUUULUUUUUUBBBZ...",
    ".....ZUUQUUUUUULUUUUUBBBBZ...",
    "....ZVUUQUUQUULUUUUUBBBBBZ...",
    "....ZUUQUUUQUULUUUNBBBBBZ....",
    "...ZVUUQUUQUUNLUNBBBBBBBZ....",
    "...ZVUUQUUQUULNNBBBBBBBZ.....",
    "...ZUUQUUQUUULNBBBBBBBVZ.....",
    "..ZVUUQUUUUUULNBBBBBBBZ......",
    "..ZUUUUUUUUULNBBBBBBBVZ......",
    "..ZUUUUUUUUULNBBBBBBVZ.......",
    ".ZVUUUUUUUULNNBBBBBVVZ.......",
    ".ZUUUUUUUUULNBBBBNVVVZ.......",
    "ZVUUUUUUUUULNBBBNNVVZ........",
    "ZVVUUUUUUULNNBBNVVVVZ........",
    ".ZVVVUUUUULNBBVVVVVZ.........",
    "..ZVVVVUUULNBVVVVVVZ.........",
    "...ZVVVVVLVVVVVVVVZ..........",
    "....ZVVVVLVVVVVVZZ...........",
    ".....ZZVVVVVVVZZ.............",
    ".......ZVVVVZZ...............",
    "........ZVZZ.................",
    ".........Z..................."
  ] };

  const rock = { x: 11, y: 48, rows: [
    ".....................ZZ....................................",
    "....................ZbVZ.........................ZZZ.......",
    ".........ZZZ......ZZbUbbZ......................ZZVVbZ......",
    ".....ZZZZVVVZ....ZbbUQTbbZZ........Z........ZZZVVbUbbZZ....",
    "....ZVVFFFDDDZZ.ZbUUQUUTbFVZ....ZZZFZZ....ZZVVVbTULUbbVZ...",
    "...ZVDFAAAAAAFDZbUUQUUUFFFFbZZZZVFFAFFZZZZVVVbbULLUUTbbVZ..",
    "..ZVVFAASSSSFFbbUUQUUUFFFFFFbDVFFAASSAFFVVVbbbLLUUUTTTbVZ..",
    ".ZVVFASSAAAFFbTTTUUUUUFFFFFFFDFFASSAASSAFbbbTUUUUTTTTbbbVZ.",
    "ZVVFAAAAAFFFbTTTTTTUTTFFFFFDDDDFFFAAAAAAbbbTTTTTTTTTbbbbVZ.",
    "ZVFAAAFFFFFFFbbbbTTTTTFFFFDAAAFDDDDFAAAAFbbbbbTTTTbbbbbbDVZ",
    ".ZVFFFFFFFFXXXbbbbbbbbFFFDASSAAAAAFDFFFFFFFbbbbbbbbbXXXDVVZ",
    ".ZDDDFFFFXXXXXFFbbbbbbbbDASSSSSSAFFDFFFFFVVVDbbbXXXXXXVVVVZ",
    ".ZVDDDDDDXXXFFXbFFFbbbbVASSSSSSAAFDDDFVVVVVDXXXXXXXXXVVVVZ.",
    ".ZVVDDDDDXXFXXXDDbbVVVVASSSSSAAAFFDDDVVVVVVXXXXXXFFXVVVVVZ.",
    "..ZVVDDDDXXXXXXDVVVVVVAAAAAAAAAFFFDDDDVVVVXXXXXFFXXVVVVVZ..",
    "..ZVVVVDDXXXXDDDDVVVVFFFAAAAFFFFFFDDDVVVVVXXXXXXXVVVVVVVZ..",
    "...ZVVVVDXTTTTTDDVVVDDFFFFFFFFFFFDDDDVVVVVXXXVVVVVVVVVZZ...",
    "....ZZVVVVVVVVVTTDVVVDDFFFFFFFFFFDDDVVVVVVVVVVVVVVZZZZ.....",
    "......ZZVVVVVVVVVVVVVVDDDFFFFFFDDDDDVVVVVVVVVVZZZZ.........",
    "........ZZVVVVVVVVVVVVVDDDFFDDDDDDDVVVVVVVZZZZ.............",
    "..........ZZZVVVVVVVVVVDDDDDDDDDDVVVVVVZZZ.................",
    ".............ZZZZVVVVVVVVVDDDVVVVVVVZZZ....................",
    ".................ZZZZVVVVVVVVVVVVZZZ.......................",
    ".....................ZZZZZZZZZZZZ.........................."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  const glints = { V: "B", B: "N", N: "U", U: "L", L: "Q", Q: "W", C: "W" };
  const facets = { V: 3, B: 3, N: 2, U: 1, L: 1, Q: 0, C: 0 };
  function shine(part, step) {
    part.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        let color = row[x];
        if (color === ".") continue;
        const d = step - 2 - facets[color] * 2;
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
return crystal_iso;
},
function(){
const folder_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#593545", B: "#637296", S: "#8d9fc4", A: "#84b2ed",
    C: "#daeaff", W: "#fffefd", G: "#ffb828", Y: "#ffec7f",
    O: "#cf641a", H: "#9c4621", F: "#f7941e", T: "#ffd141",
    U: "#5584cf", Z: "#5e2e26", Q: "#ffdf5a", n: "#ffc035",
    j: "#e77d17", L: "#fff9bf", l: "#fff2ad", V: "#b6501a",
    u: "#adc7ed"
  };

  const back = { x: 7, y: 9, rows: [
    ".............................................ZZZ..",
    "...........................................ZZYYYZ.",
    ".........................................ZZYYFFFYZ",
    ".......................................ZZYYFFFFFFZ",
    ".....................................ZZYYFFFFFFFFZ",
    "...................................ZZYYFFFFFFFFFFZ",
    "...............ZZ................ZZYYFFFFFFFFFFFFZ",
    ".............ZZYYZ.............ZZYYFFFFFFFFFFFFFFZ",
    "...........ZZYYTTYZ..........ZZYYFFFFFFFFFFFFFFFFZ",
    ".........ZZYYWTTTTZ........ZZYYFFFFFFFFFFFFFFHHHFZ",
    ".......ZZYYWWTTTTTZ......ZZYYFFFFFFFFFFFFFFHHHHHHZ",
    ".....ZZYYWWTTTTTTTYZ...ZZYYFFFFFFFFFFFFFFHHHHHHHHZ",
    "...ZZYYWWTTTTTTGGTTYZZZYYFFFFFFFFFFFFFFHHHHHHHHHHZ",
    "..ZYYWWTTTTTTGGGGGTTZYYFFFFFFFFFFFFFFHHHHHHHHHHHHZ",
    "..ZTWTTTTTTGGGGGGGTTYFFFFFFFFFFFFFFHHHHHHHHHHHHHHZ",
    ".ZOTTTTTTGGGGGGOOGTTGFFFFFFFFFFFFHHHHHHHHHHHHHHHHZ",
    "ZOOTTTTGGGGGGOOOOOGTGFFFFFFFFFFHHHHHHHHHHHHHHHHHHZ",
    "ZOOTTGGGGGGOOOOOOOGGGFFFFFFFFOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOGGGGGGjjOOOOOOOGGGFFFFFFOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOGGGGjjjjOOOOOOOOGGFFFFOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOGGGGjjjjOOOOOOOOOGFFOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGGGjjjjOOOOOOOOOGOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHZ",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHZZ.",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHZZ...",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHZZ.....",
    "ZOOFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHZZ.......",
    "ZOVFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHHHZZ.........",
    "ZOVFGjGjjjjOOOOOOOOOOOOOOOOOOOHHHHHHHZZ...........",
    "ZOVFGjGjjjjOOOOOOOOOOOOOOOOOOHHHHHHZZ.............",
    "ZOVFGjGjjjjOOOOOOOOOOOOOOOOHHHHHHZZ...............",
    "ZOVFGjGjjjjOOOOOOOOOOOOOOHHHHHHZZ.................",
    "ZOOVGjGjjjjOOOOOOOOOOOOHHHHHHZZ...................",
    "ZOOVGjGjjjjOOOOOOOOOOHHHHHHZZ.....................",
    "ZOOVGjOjjjjOOOOOOOOHHHHHHZZ.......................",
    "ZOOVOjOOOOjOOOOOOHHHHHHZZ.........................",
    "ZOOVOjOOOOOOOOOHHHHHHZZ...........................",
    "ZOOVOjOOOOOOOHHHHHHZZ.............................",
    "ZOOVOjOOOOOOHHHHHZZ...............................",
    "ZOOFVjOOOOOOHHHZZ.................................",
    "ZOOFVOjOOOOOHZZ...................................",
    "ZHOFOVjOOOOOZ.....................................",
    "ZHOOFVjOOOOOOZ....................................",
    "ZHOOFVOjOOOOOZ....................................",
    ".ZOOFOVjOOOOOZ....................................",
    "..ZOOFVOOOOOOZ....................................",
    "..ZOOOFFOOOOOZ....................................",
    "...ZZOOOFOOOOZ....................................",
    ".....ZZOOOOZZ.....................................",
    ".......ZZZZ......................................."
  ] };

  const paper = { x: 16, y: 18, rows: [
    "...............................D.........",
    ".............................DDBDD.......",
    "...........................DDWWBuCDD.....",
    ".........................DDWWWWBuCCCDD...",
    ".......................DDWWWWWWBuCCCCCDD.",
    ".....................DDWWWWWWWWBuCCCCuuBD",
    "...................DDWWWWWWWWWWBuCCuuBBSD",
    ".................DDWWWWWWWWWWWWBuuuBBCCSD",
    "...............DDWWWWWWWWWWWWWWBuBBWWCCSD",
    ".............DDWWWWWWWWWWWWWWWWBBAWWWCCSD",
    "...........DDWWWWWWWWUWWWWWWWWWAAAWWWCCSD",
    ".........DDWWWWWWWWUUUWWWWWWWAAAAWWWWCCSD",
    ".......DDWWWWWWWWUUUUWWWWWWAAAAWWWWWWCCSD",
    ".....DDWWWWWWWWUUUUWWWWWWAAAAWWWWWWWWCCSD",
    "...DDWWWWWWWWUUUUWWWWWWAAAAWWWWWWWWWWCCSD",
    "..DCWWWWWWWUUUUWWWWWWAAAAWWWWWWWWWWWWCCSD",
    "..DCWWWWWUUUUWWWWWWAAAAWWWWWWWWWWWWWWCCSD",
    ".DCCWWWUUUUWWWWWWAAAAWWWWWWWWWWWWWWWWCCSD",
    "DuCCWWUUUWWWWWWAAAAWWWWWWAAWWWWWWWWWWCCSD",
    "DuCCWWUWWWWWWAAAAWWWWWWAAAAWWWWWWWWWWCCSD",
    "DuCCWWWWWWWAAAAWWWWWWAAAAWWWWWWWWWWCCCCSD",
    "DuCCWWWWWAAAAWWWWWWAAAAWWWWWWWWWWCCCCCCSD",
    "DuCCWWWAAAAWWWWWWAAAAWWWWWWWWWWCCCCCCCCSD",
    "DuCCWWAAAWWWWWWAAAAWWWWWWWWWWCCCCCCCCCCSD",
    "DuCCWWAWWWWWWAAAAWWWWWWWWWWCCCCCCCCCCCCSD",
    "DuCCWWWWWWWAAAAWWWWWWWWWWCCCCCCCCCCCCCCSD",
    "DuCCWWWWWAAAAWWWWWWWWWWCCCCCCCCCCCCCCCCSD",
    "DuCCWWWAAAAWWWWWWWWWWCCCCCCCCCCCCCCCCCCD.",
    "DuCCWWAAAWWWWWWWWWWCCCCCCCCCCCCCCCCCCDD..",
    "DuCCWWAWWWWWWWWWWCCCCCCCCCCCCCCCCCCDD....",
    "DuCCWWWWWWWWWWWCCCCCCCCCCCCCCCCCCDD......",
    "DuCCWWWWWWWWWCCCCCCCCCCCCCCCCCCDD........",
    "DuCCWWWWWWWCCCCCCCCCCCCCCCCCCDD..........",
    "DuCCWWWWWCCCCCCCCCCCCCCCCCCDD............",
    "DuCCWWWCCCCCCCCCCCCCCCCCCDD..............",
    "DuCCWCCCCCCCCCCCCCCCCCCDD................",
    "DuCCCCCCCCCCCCCCCCCCCDD..................",
    "DuCCCCCCCCCCCCCCCCCDD....................",
    "DuCCCCCCCCCCCCCCCDD......................",
    "DuCCCCCCCCCCCCCDD........................",
    "DuCCCCCCCCCCCDD..........................",
    "DuCCCCCCCCCDD............................",
    "DuCCCCCCCDD..............................",
    "DuCCCCCDD................................",
    "DuCCCDD..................................",
    "DuCDD....................................",
    ".DD......................................"
  ] };

  const cover = { x: 15, y: 40, rows: [
    "...ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ...",
    "..ZYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYZ..",
    ".ZWWWWWWWWWWWWWWWWWllllllllllllllllllllllllllllZ.",
    "ZjQQLWWWWWWLLLYYLTTTTTTTTTTTTTTTTTTTTTTTTTTTTFFjZ",
    "ZjQYQYYYYYYYYYQQQTTTTTTTTTTTTTTTTTTTTTTTTTTTTFFjZ",
    "ZjQYYQQQQQQQQQQQQTTTTTTTTTTTTTTTTTTTTTTTTTTTTFFjZ",
    "ZjQYYQQQQQQQQQQTTTTTTTTTTTTTTTTTTTTTTTTTTTnGGFFjZ",
    "ZjQYYQQQQQQQQTTTTTTTTTTTTTTTTTTTTTTTTTTnnnnGGFFjZ",
    "ZjQYYQQQQQQTTTTTTTTTTTTTTTTTTTTTTTTTnnnnnnnGGFFjZ",
    "ZjQYYQQQQTTTTTTTTTTTTTTTTTTTTTTTTnnnnnnnnnnGGFFjZ",
    "ZjQYQQQTTTTTTTTTTTTTTTTTTTTTTTnnnnnnnnnnnnnGGFFjZ",
    "ZjQYQTTTTTTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjQYTTTTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjGYTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjGGTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjGGTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjGGTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjGGTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjGGTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjGGTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjGGTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnnnnnGGFFjZ",
    "ZjGGTTTTTTTTTTTGGGGGGGGGGGGGGGnnnnnnnnnnnnnGGFFjZ",
    "ZjGGTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnnnnnGGGGGGFFjZ",
    "ZjGGTTTTTTTTTTTTTTTTnnnnnnnnnnnnnnnGGGGGFFFFFFFjZ",
    "ZGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGFFjZ",
    "ZFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFZ",
    ".ZjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjZ.",
    "..ZOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOZ..",
    "...ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ..."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (frame + 3) % 40;
    const open = [0,1,2,4,6,7,8,8,8,8,8,8,8,8,8,8,7,6,4,2,1][t] || 0;
    const lift = [0,0,1,2,4,6,8,9,8,7,7,7,7,7,7,7,6,4,2,1][t] || 0;
    paint(back);
    paint(paper, 0, -lift);
    // 表紙の底辺を固定し、上辺だけ手前へ倒します。
    const height = cover.rows.length - open;
    for (let j = 0; j < height; j++) {
      const source = j < 6 ? j : j >= height - 6 ? j + open : Math.floor(j * cover.rows.length / height);
      const row = cover.rows[source];
      const shift = Math.round((2 + open * 0.63) * (1 - j / height));
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const x = i + shift;
        dot(cover.x + x, cover.y + j + open - Math.floor((x - 1) / 2), row[i]);
      }
    }
    return canvas;
  };
})();
return folder_iso;
},
function(){
const chat_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211a34", D: "#233760", B: "#466191", C: "#dcf8ff",
    W: "#fffefd", E: "#e8fcff", b: "#2c5687", s: "#71bef1",
    L: "#b9eeff", T: "#8ed6ff", U: "#5eafea", N: "#4775b7",
    F: "#a4e3ff", V: "#477fc0"
  };

  const bubble = { x: 9, y: 8, rows: [
    ".............................................DDDD............",
    "...........................................DDFCFCDD..........",
    ".........................................DDFCCCCCCCDD........",
    ".......................................DDFCCCCCCCCLCLDD......",
    ".....................................DDFCCCCCCCCLLLLLLLDD....",
    "...................................DDFCCCCCCCCLLLLFFLLLLLD...",
    ".................................DDFCCCCCCCCLLLLFFCCLLLLLLD..",
    "...............................DDFCCCCCCCCLLLLFFCCCCLLLLLLFD.",
    ".............................DDFCCCCCCCCLLLLFFCCCCCCLLLLsUCD.",
    "...........................DDFCCCCCCCCLLLLFFCCCCCCLLLLLLsUUD.",
    ".........................DDFCCCCCCCCLLLLFFCCCCCCLLLLLLLLsUUD.",
    ".......................DDFCCCCCCCCLLLLFFCCCCCCLLLLLLLLLLsUUFD",
    ".....................DDFCCCCCCCCLLLLFFCCCCCCLLLLLLLLLLLLsUUCD",
    "...................DDFCCCCCCCCLLLLFFCCCCCCLLLLLLLLLLLLFFsUUND",
    ".................DDFCCCCCCCCLLLLFFCCCCCCLLLLLLLLLLLLFFFFsUUND",
    "...............DDFCCCCCCCCLLLLFFCCCCCCLLLLLLLLLLLLFFFFFFsUUND",
    ".............DDFCCCCCCCCLLLLFFCCCCCCLLLLLLLLLLLLFFFFFFFFsUUND",
    "...........DDFCCCCCCCCLLLLFFCCCCCCLLLLLLLLLLLLFFFFFFFFFFsUUND",
    ".........DDFCCCCCCCCLLLLFFCCCCCCLLLLLLLLLLLLFFFFFFFFFFTTsUUND",
    "........DFCCCCCCCCLLLLFFCCCCCCLLLLLLLLLLLLFFFFFFFFFFTTTTsUUND",
    ".......DFCCCCCCCLLLLFFCCCCCCLLWLLLLLLLLLFFFFFFFFFFTTTTTTsUUND",
    "......DFCCCCCCLLLLFFCCCCCCLLWWLLLLLLLLFFFFFFFFFFTTTTTTTTsUUND",
    ".....DFCCCCCCLLLFFCCCCCCLLWWEWLLLLLLFFFFFFFFFFTTTTTTTTTTsUUUD",
    "....DFFCCCCCLLLFCCCCCCLLWWEELLLLLLFFFFFFFFFFTTTTTTTTTTTTsUUVD",
    "....DFFFFCCLLLFCCCCCLLWWEELLLLLLFFFFFFFFFFTTTTTTTTTTTTTTsUUD.",
    "...DFFFFFFFLLFCCCCCLWWEELLLLLLFFFFFFFFFFTTTTTTTTTTTTTTTTsUUD.",
    "..DFFFFFFFFFFCCCCLWWEELLLLLLFFFFFFFFFFTTTTTTTTTTTTTTTTTTsUUD.",
    "..DFFFFFFFFFCCCLWWEELLLLLLFFFFFFFFFFTTTTTTTTTTTTTTTTTTTTsUVD.",
    "..DNNFFFFFFFLCWWEELLLLLLFFFFFFFFFFTTTTTTTTTTTTTTTTTTCLTTsUD..",
    ".DNNNUUFFFFCLWLWWLLLLLFFFFFFFFFFTTTTTTTTTTTTTTTTTTTCWTTTsUD..",
    ".DNNUUUUsFCLCWWLLLLLFFFFFFFFFFTTTTTTTTTTTTTTTTTTTTCWLTTTUVD..",
    ".DNNUUUsssLCLWWLLLFFFFFFFFFFTTTTTTTTTTTTTTTTTTTTTCWLTTTTVD...",
    ".DNNUUUssFLCWLWLFFFFFFFFFFTTTTTTTTTTTTTTTTTTTTTCCLLTTTsUD....",
    "DNNNUUUssCLCWWFFFFFFFFFFTTTTTTTTTTTTTTTTTTTTTTCTLTTTssUVD....",
    "DNNUUUUssLCLFWFFFFFFFFTTTTTTTTTTTTTTTTTTTTTTTCLLTTsssUVD.....",
    "DNNUUUsssLCLFFFFFFFFTTTTTTTTTTTTTTTTTTTTTTTTTLTTssssUVD......",
    "DNNUUUssFLLLFFFFFFTTTTTTTTTTTTTTTTTTTTTTTTTLLTssssUUVD.......",
    "DNNUUUssCLLLWWFFTTTTTTTTTTTTTTTTTTTTTTTTTLLTssssUUVVD........",
    "DNNUUUssULLLWWTTTTTTTTTTTTTTTTTTTTTTTTTLLTssssUUVVDD.........",
    "DNNUUUssULLLTTTTTTTTTTTTTTTTTTTTTTTTTLLTssssUUVVDD...........",
    "DNNUUUssULLLTTTTTTTTTTTTTTTTTTTTTTTLLTssssUUVVDD.............",
    "DNNUUUssULLLTTTTTTTTTTTTTTTTTTTTTTTTssssUUVVDD...............",
    "DNNUUUssULLLTTTTTTTTTTTTTTTTTTTTTTssssUUVVDD.................",
    "DNNUUUssULLLTTTTTTTTTTTTTTTTTTTTssssUUVVDD...................",
    "DNNUUUssULLLTTTTTTTTTTTTTTTTTTsUNsUUVVDD.....................",
    "DNNUUUssULLLTTTTTTTTTTTTTTTTTTUUNUVVDD.......................",
    ".DNUUUssULLLTTTTTTTTTTTTTTTTTTUNNVDD.........................",
    ".DNNUUssULLLTTTTTTTTTTTTTTTTTTUNDD...........................",
    ".DNNUUUsVLLLTTTTTTTTTTTTTTTTTUUND............................",
    ".DNNUUUssLLLTTTTTTTTTTTTTTTTTUUND............................",
    "..DNUUUssLLLTTTTsTTTTTTTTTTTUUNND............................",
    "...DbUUssULLTTsssLTTTTTTTTTUUUND.............................",
    "....DDNUsVULsssssULTTTTTTTTUUNND.............................",
    "......DDNsVUUsUsUULTTTTTTTUUNND..............................",
    "........DDNVVUVUVNULTTTTTUUNND...............................",
    "........DbbbNVNVNNLTTTTTUNNND................................",
    ".......DbbbNNNNNNNLTTTUUNNDD.................................",
    "......DbbbNNNNNNNLTTTUUNND...................................",
    ".....DbbbNNNNNNNLTTUUNNND....................................",
    "....DbbbNNNNNNNNTUUNNNDD.....................................",
    ".....DDNNNNNNNNUUNNNDD.......................................",
    ".......DDNNNNNUNNNDD.........................................",
    ".........DDNNNNDDD...........................................",
    "...........DDDD.............................................."
  ] };

  const mark = { x: 26, y: 40, rows: [
    "...NNNN..",
    "..NBBBDN.",
    ".NBBBDDDN",
    ".NBDDDDDN",
    "NDDDDDDDN",
    "NDDDDDDKN",
    ".NDDDDKN.",
    ".NKKKKN..",
    "..NNNN..."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(bubble);
    const bounce = [0,1,3,5,5,3,1,0,-1,0];
    for (let i = 0; i < 3; i++) {
      const t = (frame + 30 - i * 5) % 30;
      const lift = bounce[t] || 0;
      paint(mark, 13 * i, -Math.round(6.5 * i) - lift);
    }
    return canvas;
  };
})();
return chat_iso;
}
]);
