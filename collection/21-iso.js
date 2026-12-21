window.pixelBatch("21-iso",[
function(){
const barista_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#9090ac",
    A: "#c9d0e0", C: "#dddbe6", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#f79c6c", G: "#ffbf2f", Y: "#fff28a",
    O: "#ae5531", H: "#4b2427", h: "#512531", J: "#7b3d2c",
    V: "#7b2622", T: "#a93e27", L: "#dd5e37", F: "#efa174",
    I: "#ffdaae", N: "#126053", U: "#269c70", Q: "#8fe4ae",
    X: "#ce7040", Z: "#301926", n: "#133e3a", u: "#57c78d",
    l: "#ff987c", f: "#ffedc8", j: "#a64929"
  };

  const uniform = { x: 15, y: 34, rows: [
    "......................KKK...........",
    "................KKKKKKSSSKK.........",
    ".............KKKSSSSMMMMMMSKK.......",
    "...........KKMMMMMMMMMMMMMMHSK......",
    ".........KKSHHRRRRRRRRRRRHHVHSK.....",
    "......KKKSHHVVHlRRRRRRRRHVVVHSSK....",
    "....KKCCSKKVVVVHllRRRRRRHVTVVHSSK...",
    "...KCWWWCSSKTTVHRRllRRRlHVTVVHCSSK..",
    "..KCWWWWWWCSKTTVHRRRlllHVTTVVHWSSK..",
    ".KCWWWWWWWCSSKTVVHRRRHHHhYhTVHWCSSK.",
    ".KCWWWWWWCCASKYYhHHHHVVVhGhTVHWWSSSK",
    "KCWWWWWCCCASSKGOhVVVVLLLLLLTVHWCCSSK",
    "KCWCCCCAASSBKLLLLLLLLLLLLLLTVHWCCSSK",
    "KCSAAAAASSBjKLLLLLLLLLLLLLLLVHCCCCSK",
    "KSSCCCSSSBBKjLLLLLLLLLLLLLLLVHCCCCSK",
    ".KBSBBBBBDKLLjLLLLLLLLLLLLLLTHCCSSSK",
    ".KBFFIIIIFKjjjjjjjjjjLLLLVVVTVHSSSSK",
    "..KFIfIIIFKVPPVjLLLVVVPPPPPVVVHSSSSK",
    "..KFIIfIFJKVVVPPPPPPPPVVVVVVVVHSSSK.",
    "..KFIIIIFHKVVVVVVVVVVVVVVVTTTVVHSK..",
    "...KjFFFJKjjjjjVVVVVTLLLLVTTTTVHK...",
    "....KHHHKjjjjjjjTLLLLVJJJVTTTTVH....",
    ".....KKKjjjjjjjjTVJJJJJJJVTTTTVVH...",
    ".....HVVjjjjjjjTTTJJJJJJJVTTTTTVH...",
    ".....HVVjjjjjjjTTTJJJJJJJVTTTLTVH...",
    ".....HVVjjjjjjjTTTVVJJJVVTTLLVVVH...",
    "....HVVVjjjjjjjTTTTTVVVTTLLVVVVH....",
    "....HVVVVVjjjjjTTTTTLLLLLVVVVHHK....",
    ".....HHVVVVVTjjTLLLLTTTVVVVHHJHHK...",
    ".......HHVVVVVVTTTTVVVVVVHHJJHHHHK..",
    "........KHHVVVVVVVVVVVVHHHHHHHHHHK..",
    "........KHHHHVVVVVVHHHHDHHHHHHHDK...",
    "........KDJJOHHHHHH....KKKKKKKKK....",
    ".......KDHJPPPOOJHK.................",
    ".......KDHOOOOOJJJHK................",
    ".......KDHHJJJJJJHHK................",
    "........KDHHHHHHHDK.................",
    ".........KKKKKKKKK.................."
  ] };

  const bun = { x: 8, y: 13, rows: [
    "......KKKKKKK......",
    "....KKOOOOOOOKK....",
    "...KOOOXXPXXOJJK...",
    "..KOOOXPPOOOOJJJK..",
    ".KJOXPPOOOOJJJJJJK.",
    ".KJXOPOOJJJOOJJJJK.",
    "KJJXPOOJOOOOOJJJJJK",
    "KJJXPOOJOOOOOJJJJJK",
    "KJXPOOJOOOOOVVJJJJK",
    "KJXJJJJJJJJLLVVVJJK",
    "KJJJJJJJJLLVVVVJJJK",
    ".KJJJJJJLVRVVVVJJK.",
    ".KHHHHHLVRVVVVHHHK.",
    "..KHHHLVRVVVVHHHK..",
    "...KHLVRVVVVHHHK...",
    "....KVRVVVVVHHK....",
    ".....KVVVVVJHHK....",
    ".....KJVVJJJHHK....",
    "...KKOOJJJJHHHK....",
    ".KKJOJJJJJJHHHK....",
    "KHJJJJJJJJHHHK.....",
    ".KHHJJJJHHHHK......",
    "..KHHHHHHHHK.......",
    "...KHHHHHHK........",
    "....KKKKKK........."
  ] };

  const face = { x: 16, y: 8, rows: [
    "...............ZZZZZ...............",
    "............ZZZJJJJHZZZ............",
    "..........ZZFJJJJOOOJJJZZ..........",
    "........ZZJJJOOOOOOOOOOOJZZ........",
    ".......ZJJJOOOOXXXXXXXOOOOHZ.......",
    ".....ZZJJOOOOXXPPPPPXOOOOOOJZ......",
    "....ZHJOOOOXPPPXXXXXOOOOOXOOJZ.....",
    "...ZHJOOOXPPXXXXXXOOOOOOOOXOOJZ....",
    "..ZHJOOOYYYXXXXXXOOOOOOOJOOPOOHZ...",
    "..ZJJOOPPXXXXXXOOOJOOOJJHJOOPOJHZ..",
    ".ZHJOOPXXXXXXOOOOJOOOJJJHHOOPXOJZ..",
    "ZHJOOPXXXXXOOOOJJOOOJJJHHHJOOPOJHZ.",
    "ZHJOXPPPOOOOOOJOOOOJJJJHIHHJOOXOJZ.",
    "ZHOOOOOOOOOOJJOOOOJJJJHHIIHHJJXOJZ.",
    "ZJJOOOOOOOJJOOOOJJJJHHHIIIHHHJJJJHZ",
    "ZJJJOOOOOOOOOOJJJJHHHHIIIIIHHHHJJHZ",
    "ZJJJJOOOOOHHHJJHHHHHHIIIIIIIKHHHJHZ",
    "ZHJJOOHHHHJJJHHHHHHIIIIIIIIKKKKHHHZ",
    "ZHJJJJHJJJJHHHHHHKKIIIIIIIIKWWKKHHZ",
    "ZHjjjJHJJJJHHHIKKKKKIIIIIIIKWWKKIHZ",
    "ZjFIFjHJJJHHIIIKWWKKIIIIIIIKKKKKIIZ",
    "ZjFFPFHJJJHIIIIKWWKKIIIIIIIKHHKfIZ.",
    "ZjFPFFHJJHHIIIIKKKKKIIIIIIIIJJIffZ.",
    ".ZjFFFjHHHIIIIIKHHHKIIIIIIIIllllfZ.",
    ".ZFjYYHHHHIIIIIIJJJIIIIIIIIIIPPffZ.",
    "..ZFGGHHIIIIIlllllIIIHHHHHIIIIfffZ.",
    "...ZHHFFIIIIIIllllIIIIHRRHIIIffffZ.",
    "....ZFFFIIIIIIIIIIIIIIIRRIIIffffZ..",
    "....ZFFFFIIIIIIIIIIIIIIIIIIfffffZ..",
    ".....ZZFFFFIIIIIIIIIIIIIIIfffffZ...",
    ".......ZFFFFIIIIIIIIIIfffffffZZ....",
    "........ZZFFFFFIIIIIIIIIZZZZZ......",
    "..........ZZFFFFFFFFFFZZ...........",
    "............ZZZZZZZZZZ............."
  ] };

  const hand = { x: 41, y: 44, rows: [
    "...KKKK.............",
    "..KACCAKK...........",
    ".KCWWWCCAK..........",
    "KCWWWWWWCCKKK.......",
    "KCWWWWWWCCjjjKKKKKK.",
    "KCWWWWWWCCFFFFFFjjjK",
    "KACWWWCCCSIIIIIIIIFK",
    "KSCCCCAASSfIIIIIIIFK",
    "KSSAAAASBBIIIIIIFJK.",
    ".KBSSSSBBjFFFFFJKK..",
    "..KBBBBHjjFFFFFjK...",
    "...KKKKKKhhjjjKK....",
    ".........KKKKK......"
  ] };

  const cup = { x: 49, y: 35, rows: [
    ".......nnn..............",
    "....nnnWWQnnnnn.........",
    "..nnWWWQQQQQQQQnn.......",
    ".nQWQHHHHHHHHHQQQn......",
    "nUWHHHOOOOOOHHHHQUnnn...",
    "nUQHOPPPHHHHHHHHQUNNNn..",
    "nUQQQHHHHHHHHHQQQUQQuNn.",
    "nNUUQQQQQQQQQQQUUNNNUUNn",
    "nNuuUUUUUQUUUUUUNNnnnUUn",
    ".nUuWWQuuUUUUUUUNNn..nUn",
    ".nNuWWQuuUUUUUUUNn...nUn",
    ".nNuWQuuuUUUUUUNNn..nUUn",
    ".nNUuQuuuUUUUUuNNnnnUUNn",
    ".nNNuuuuuUUUUuUNNUUUUNn.",
    "..nNNUuuuuuuuUNNNNNNNn..",
    "..nNNNUUUUUUNNNNnnnnn...",
    "...nnNNNNNNNNNnn........",
    ".....nnnnNnnnn..........",
    ".........n.............."
  ] };

  const steam = { x: 55, y: 27, rows: [
    "..CW",
    ".CW.",
    "CW..",
    "CW..",
    ".CW.",
    "..CW",
    "..CW",
    ".CW."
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
    const t = (frame + 6) % 36;
    const reach = [0,1,2,3,3,3,3,3,3,3,3,3,2,1][t] || 0;
    const x = reach - 3, y = reach < 2 ? 0 : -1;
    paint(uniform);
    paint(bun);
    paint(face);
    paint(hand, x, y + 1);
    const heat = t % 18;
    const length = Math.min(8, 2 + heat, 18 - heat);
    const drift = Math.round(Math.sin(heat * Math.PI / 9));
    const rise = Math.min(8, heat + 1) + Math.floor(heat / 3);
    for (let j = 0; j < length; j++) {
      const row = steam.rows[j + 8 - length];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== "." && (heat < 14 || row[i] === "W")) {
          dot(steam.x + x + i + drift, cup.y + y - rise + j + 2, row[i]);
        }
      }
    }
    paint(cup, x, y);
    return canvas;
  };
})();
return barista_iso;
},
function(){
const jelly_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#302750", A: "#3bcaf6e6", C: "#c9feff",
    W: "#fffefd", P: "#ff9cad", N: "#185cae", U: "#178decf2",
    T: "#26b9f2ec", L: "#53d7ffe0", Q: "#97f6ffef", V: "#1364c8",
    X: "#146fd8f6", j: "#70eafcec", Z: "#143464"
  };

  const drop = { x: 13, y: 15, rows: [
    "...........ZZZZ........................................",
    "..........ZNVVNZZZZ....................................",
    "..........ZNVVUUVVNZZZ.................................",
    "...........ZNVQQQUUVVNZZZ..............................",
    "............ZZNQCQQQUUVVNZZ............................",
    "..............ZNQCCQQLUULVNZZ..........................",
    "...............ZZNQCCQQLULVVNZZ........................",
    ".................ZNQQCQQQLLLVVNZZ......................",
    "..................ZNQQCQQQLLLUVVNZ.....................",
    "..................ZNVQCQQQQLLLUVVNZ....................",
    "..................ZNVVQCQQQLLLLUVVNZ...................",
    ".................ZNVVUTQQQQLLLLLUVVNZ..................",
    ".................ZNVVUTQQQQQLLLLUUVVNZ.................",
    "................ZNVVUTQQQQQQLLLLLUUVVNZ................",
    "...............ZNVVUTQQCQQQQLLLLLTUUVVNZ...............",
    "..............ZNVVUjQQQCQQLLLLLLLAAUUVVNZZ.............",
    ".............ZNVVUjQQQCQQQLLLLLLLLAAAUUVVNZ............",
    "...........ZZNVVUjQQQQCQLLLLLLLLLLLAAAUUVVNZ...........",
    "..........ZNVVUjjQQQQCQQLLLLLLLLLLLAQQQUUVVNZ..........",
    ".........ZNVVUTQQQQQCQQQLLLLLLLLLLLQWWLQUUVVNZ.........",
    "........ZNVVUTQQQQCCQQQLLLLLLLLLLLQWWTLQAUUVVNZ........",
    ".......ZNVVUTQQQCCCCQQLLLLLLLLLLLLQLTTLQAAUUVVNZ.......",
    "......ZNVVUQQQCCCWCQQLLLLLLLLLLLLLQLTTTQAATUUVVNZ......",
    ".....ZNVVUQQQCCWWCQQLLLLLLLLLQQLLLLQTTCQQQATUUVVNZ.....",
    "....ZNVVUTQQCWWWWCQLLLLLLLLLQWCLLLLLQQQAAAQATUUVVNZ....",
    "....ZNVVUQQCWWWWCQjLLLLLLLLLLQQLLLLLLLAAAAAQTUUVVNZ....",
    "...ZNVVUTQCWWWWCQQLLLLLLLLLLLLLLLLLLLLAAAAAQATUUVVNZ...",
    "...ZNVVUQQCWWWWQQjLLLLLLLLLLLLLLLLLLLLAAAAAAQTUUVVNZ...",
    "..ZNVVUTQCWWWWQQjjLLLLLLLLLLLLLLLLLLLLLAAAAAQTTUUVVNZ..",
    "..ZNVVUQQCWWWWQjjjLLLLLLLLLLLLLLLLLLLLLAKKKAAQTUUVVNZ..",
    ".ZNVVUTQCWWWWQQjjLLLLLLLLLLLLLLLLLLLLLLKKKKKAATTUUVVNZ.",
    ".ZNVVUQQCWWWWQjjjLLLLLLKKKLLLLLLLLLLLLLKWWKKAATTUUVVNZ.",
    ".ZNVVUQCWWWWQQjjjLLLLLKKKKKLLLLLLLLLLLLKWWKKAATCCUVVNZ.",
    ".ZNVVQQQCCCCQQjjjLLLLLKWWKKLLLLLLLLLLLLKKKKKAACWWUVVNZ.",
    "ZNVVUQQQQCCQQjjjjLLLLLKWWKKLLLLLLLLLLLLKDDDKAALQQUUVVNZ",
    "ZNVVUTQQQQCQQjjjjLLLLLKKKKKLLLLLLLLLLLLAKKKAAAATTUUVVNZ",
    "ZNVVUTQQWWCQjNNNjLLLLLKDDDKLLLLLLLLLLLLAAAPPPPPTTUUVVNZ",
    "ZNVVUTTWWWCQNWWTNNLLLLLKKKLLLLLLLLLLLLLAAAAPPPATTUUVVNZ",
    "ZNVVUATCWWjNWWLTTNLPPPPPLLLLLKKLLLLKKLLAAAAAAAATTUUVVNZ",
    "ZNVVUAAAjjjNQTTTTNLLPPPLLLLLLLKKKKKKLLLAAAAAAAAAjUUVVNZ",
    "ZNVVUAAAAAjNQTTTLNLLLLLLLLLLLLLDDDDLLLLAAAAAAAjjQUUVVNZ",
    ".ZNVVUAAAAAANTTQQNLLLLLLLLLLLLLLLLLLLLLAAAAAAjQQUUVVNZ.",
    ".ZNVVUTTAAAAANNNNLLLLLLLLLLLLLLLLLLLLLLAAAAjjCATUUVVNZ.",
    ".ZNVVUTTTjjAAAAAAAALLLLLLLLLLLLLLLLLAAAAAjjQCTTTUUVVNZ.",
    "..ZNVVUTTTQQjAAAAAAAAAAAAAALAAAAAAAAAAjjjQCCTTTUUVVNZ..",
    "..ZNVVUUTTTTQQjAAAAAAAAAAAAAAAAAAAAjjjAQCCTTTTTUUVVNZ..",
    "...ZNVVUUUTTTTQQjjjjjAAAAAAAAAjjjjjACCCCTTTTTUUUVVNZ...",
    "...ZNVVUUUUUTTTTQQQQQjjjjjjjjjQQQQCCTTTTTTTUUUUUVVNZ...",
    "....ZNVVUUUUUULLTTTTTQQQQQQQQQTTTTTTTTTTUUUUUUUVVNZ....",
    ".....ZNVVUUUUUUULLTTTTTTTTTTTTTTTTTTTUUUUUUUUUVVNZ.....",
    "......ZNVVUUUUUUUULLLLTTTTTTTTTTTUUUUUUUUUUUUVVNZ......",
    ".......ZNVVUUUUUUUUUUULLLLUUUUUUUUUUUUUUUUUUVVNZ.......",
    "........ZZNVVUXUUUUUUUUUUUUUUUUUUUUUUUUUUUVVNZZ........",
    "..........ZNVVUXXXXUUUUUUUUUUUUUUUUUXXXUUVVNZ..........",
    "...........ZZNVVUXXTTTTXXXXUXXXTTTTXXUUVVNZZ...........",
    ".............ZZNVVVXXXXTTTTTTTTXXXXUVVVNZZ.............",
    "...............ZZZNVVVVVVVVXVVVVVVVVNZZZ...............",
    "..................ZZZZNNNNNNNNNNNZZZZ..................",
    "......................ZZZZZZZZZZZ......................"
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const squash = [0,1,3,4,3,1,-1,-2,-2,-1,0,0,-1,-2,1,4,3,1,0,0,0,0,0,0][t];
    const lift = [0,0,0,0,0,0,1,3,4,5,5,4,3,1][t] || 0;
    const stretch = squash > 0 ? squash - 1 : Math.round(1.5 * squash);
    const width = drop.rows[0].length + 2 * squash;
    const height = drop.rows.length - stretch;
    for (let y = 0; y < height; y++) {
      const row = drop.rows[Math.floor((y + 0.5) * drop.rows.length / height)];
      const bend = Math.round((1 - y / height) ** 3 * Math.sin(t * Math.PI / 12) * 2);
      for (let x = 0; x < width; x++) {
        const color = row[Math.floor((x + 0.5) * row.length / width)];
        if (color !== ".") dot(drop.x + x - squash + bend, drop.y + y + stretch - lift, color);
      }
    }
    return canvas;
  };
})();
return jelly_iso;
},
function(){
const puffin_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#343348", B: "#535975", S: "#a0a7c1",
    A: "#acbfe0", C: "#ced9ee", W: "#fffefd", R: "#df481d",
    P: "#ff9d69", G: "#ffba28", Y: "#fff28a", O: "#ae431c",
    H: "#733828", s: "#74829f", a: "#8a97b2", h: "#512531",
    V: "#232133", I: "#edf0fa", T: "#ff7a1a", n: "#42455e",
    J: "#ef5815", N: "#202033", F: "#ffdb64"
  };

  const feet = { x: 22, y: 52, rows: [
    ".......................hhhhhhh...........",
    "......................hOOOOOOOh..........",
    "......................hOOOOOOOOh.........",
    "......................hOOOOOOOOh.........",
    "......................hOOOOOOOOOh........",
    "......................hOOOOOOOOOOhh......",
    "...hhhhhhh............hOJTTTTTTOOOOhh....",
    "..hOOOOOOOh...........hOJGGGGGGTTJOOOhh..",
    "..hOOOOOOOOh..........hOJTTTOTOGGTTJOOOh.",
    "..hOOOOOOOOh.........hOOTTTTOJJOOJOOOOOOh",
    "..hORRRRRROOh........hOJTTJJOJJJJOOOOOOOh",
    "..hORRRRRRROOhh.....hOOJJJJOOOJJJOOhhhhh.",
    "..hRTGGGGGGROOOhh....hOJJOOOOOOOOOOh.....",
    "..hRTFFFFFFGGTOOOhh..hOOOOOOOhhhhhh......",
    "..hRTGGGOGRFFGGTROOh..hhOOOhh............",
    ".hORGGGGOTTRRTRRRRROh...hhh..............",
    ".hRTGGTTOTTTTRROOOOOh....................",
    "hORTTTTORRTTTROhhhhh.....................",
    ".hOTTRROOOOOOOOh.........................",
    ".hOOROOOOhhhhhh..........................",
    "..hhOOOhh................................",
    "....hhh.................................."
  ] };

  const chest = { x: 9, y: 25, rows: [
    ".....................KKKKKKKKKKK................",
    "..................KKKVVVVVVVVVVVKKK.............",
    "................KKVVVVVVDVVVVVVVVVVKK...........",
    "..............KKVVVVVVDDDDVVVVVVVVVVVKK.........",
    ".............KVVVVVVDDDDDDDDVVVVVVVVVVVK........",
    "............KDVVVVDDDDDDDDDDDVVVVVVVVVVVK.......",
    "...........KDDVVDDDDDDDDDDDDDDVVVVVVVVVVVK......",
    "..........KDVVDDDDDDDDDDDDDDDDDDVVVVVVVVVVK.....",
    ".........KDVVDDDDDDDDDDDDDDDDDDDDVVVVVVVVVVK....",
    "........KDDVVDDDDDDDDDDDDDDDDDDDDDVVVVVVVVVVK...",
    "........KDVVDDDDDDDDDDDDDDDDDDDDDDDDVVVVVVVVK...",
    ".......KDDVVDDDDDDDDDDDDDDDDDDDDDDDDDVVVVVVVVK..",
    "......KDDDVDDDDDDDDDDDDDDDDDDDDDDDDDVVVVVVVVVVK.",
    "......KDDVVDDDDDDDDDDDDDDDDDDDDDDDDDVVVVVVVVVVK.",
    "......KDDVVDDDDDDDDDDDDDDDDDDDDDDDDVVVVVVVVVVVK.",
    ".....KDDDVDDDDDDDDDDDDDDDDDDDDDDDDDVVVVVVVVVVVVK",
    ".....KDDVVDDDDDDDDDDDDDDDDDDDDDDDDVVVVVVVVVIICCK",
    ".....KDDVDDDDDDDDDDDDDDDDDDDDDDDDVVVVVVVVVIIICCK",
    ".....KDDVDDDDDDDDDDDDDDDDDDDDDDDDVVVVVVVVIIIICCK",
    ".....KDVVVVVDDDDDDDDDDDDDDDDDDDDVVVVVVVIIIIIICCK",
    ".....KDVVVVVVVVVDDDDDDDDDVVVVVVVVVVVVIIIIIIICCCK",
    ".....KDDDDVVVVVVVVVVVVVVVVVVVVVVVVIIIIIIIWIICCCK",
    ".....KDDDDDDDDSVVVVVVVIIIIIIIIIIIIIIIIIWWIIICCCK",
    "....KVDDDDDDDDSSSSSSWWVVIIIIIIIIIIIWWWWWWIIICCCK",
    "....KVDDDDDDDDSSSSSSWWWWWWIIIIWWWWWWWWWWWIIICCCK",
    "...KVVDDDDDDDDSSSSSSWWWWWWWWWWWWWWWWWWWWWIIICCCK",
    "..KVVVVDDDDDDDSSSSSSWWWWWWWWWWWWWWWWWWWWWIIICCK.",
    "..KVVnnDDDDDDDSSSSSSWWWWWWWWWWWWWWWWWWWWWIIICCK.",
    ".KVVnVVDDDDDDDSSSSSSWWWWWWWWWWWWWWWWWWWWWIIICCK.",
    ".KVVVDDDDDDDDDSSSSSSWWWWWWWWWWWWWWWWWWWWWIIICK..",
    "KVVDDVVVVDDDDDSSSSSSWWWWWWWWWWWWWWWWWWWWWIIIK...",
    "KVVVVVVVVDDDDDSSSSSSWWWWWWWWWWWWWWWWWWWWWCIIK...",
    ".KKKVVVVVVDDDDSSSSSSIIIIIIIIIIIIIIIIIIIICIIK....",
    "....KKKKKKKDDDSSSSSSICIIIIIIIIIIIIIIIIICIIK.....",
    "...........KDDSSSSSSIICCIIIIIIIIIIIIICIIIK......",
    "............KDSSSSSSIIIICCIIIIIIICCCCIIIK.......",
    ".............KSSSSSSIIIIIICCCCCCIIIIIIIK........",
    "..............KKSSSSIIIIIIIIIIIIIIIIIKK.........",
    "................KKaaaaaaaaaaaaaaaaaKK...........",
    "..................KKKaaaaaaaaaaaKKK.............",
    ".....................KKKKKKKKKKK................"
  ] };

  const wing = { x: 10, y: 32, rows: [
    ".............NNNNNNNN......",
    "............NVVVVVVVVN.....",
    "..........NNVVVVVVVVVVN....",
    ".........NVVVVDDnnDDVVVN...",
    "........NVVVDnnBBnnDDVVVN..",
    ".......NVVDnnBBssBBnnDVVVN.",
    "......NVVDnBsSSSSssBBnDVVN.",
    "......NVDDBsBBBBBBBssBDDVN.",
    ".....NVVDBsBBBBBBBBBBBnDVN.",
    ".....NVDnsBBBBBBBBBBnnnDVVN",
    "....NVDnsBBBssBBBnnnnnnDVVN",
    "....NVDnBBsaBBBnnDnnnnDDVVN",
    "...NVDnBBaannBBnDnnnnDDDVVN",
    "...NVDnBannnnBnDnnnnDDDVVVN",
    "..NVDnBsnnnnnnDnnnnDDVDVVN.",
    "..NVDnsnnnnnDDnnnnnDVDVVVN.",
    "..NVDnnnnnDDnnnDnnDVDDVVN..",
    "..NVnnnnnDnnnDDDnDVDDVVVN..",
    ".NVDnnnnDnnnDDDDDVDDVVVN...",
    ".NVnnnnDnnnDDDDVVDVVVVN....",
    ".NVnnDDDnDDDnVVDVVVVVN.....",
    ".NDDDDDDDVnnDDVVVVVVN......",
    "NVDDDDDVnnVVVVVVVVVN.......",
    "NVVVVVVVVVVVVVVVVNN........",
    ".NVVVVVVVVVVVNNNN..........",
    "..NVVVVVNNNNN..............",
    "...NNNNN..................."
  ] };

  const head = { x: 17, y: 9, rows: [
    "...............KKKKKKKKK...............",
    "............KKKnnnnnnnnnKKK............",
    "..........KKnnnnnnnnnnnnnnnKK..........",
    "........KKnnnnnnBBBBBBnnnnnnnKK........",
    ".......KnnnnBBBBBBBBBBBBBBnnnnnK.......",
    "......KnnnBBBBBssssssBBBnnnnnnnnK......",
    ".....KnnnBBBBssSSBBBBBnnnnnnnnnnnK.....",
    "....KnnnBBBsSSSBBBBBnnWWWWnnnnnnnnK....",
    "...KVnBBBsSSBnDDDDDWWIIIIIIWWDDDDDDK...",
    "..KVVBBBsSBBnnDDDIIIIIIIIIWWWWWDDDDDK..",
    "..KVVBBsBBBBnnDCIIIIIIIIWWWWWWWWWDDDK..",
    ".KVVBBsBBBBBnnCCIIIIIIWWWWWWWWWWWWDDDK.",
    ".KVVBBBBBBBnnCCIIIIIIWWWWWWWWWWWWWWDDK.",
    ".KVBBBBBBnnnnCIIIIIKKKKWWWWWWWWWWWWDDK.",
    "KVVBBBBBnnnnSISIIIKKKKKKWWWWWWWWWWWWDDK",
    "KVBBBBnnnnnSISIIIKKWWKKKRWWWWWWWWWWWWDK",
    "KVBBVBnnnnnISIIIIKKWWKKKRWWWWWWWWWWWWDK",
    "KVVVBnnnnnnSSIIIRKKKKKKKRWWWWWWWWWWWWDK",
    "KVVBVnnnnnnSSIIIRRKKDDKKRWWWWWWWWWWWWDK",
    "KVVVVnnnnnnSSCICIRRKKKKRRWWWWWWWWWWWWDK",
    "KVVVVnnnnnnSSCCCIIIRRRRRWWWWWWWWWWWWWDK",
    ".KVVVnnnnnnSSCCCIIIWWRRWWWWWWWWWWWWWWK.",
    ".KVVVnnnnnnSSCCPPPIWWWWWWWWWWWWWWWWWWK.",
    ".KVVVnnnnnnSSCPPPPPWWWWWWWWWWWWWWWWWWK.",
    "..KVVnnnnnnnSCCPPPIWWWWWWWWWWWWWWWWWK..",
    "..KVVnVnnnnnSCCCIIIIIIIIIIIIIIIIIIIIK..",
    "...KVVVVVVVVVCCCCCCCCCCCCCCCCCCCCCCK...",
    "....KVVVVVVVVVCCCCCCCCCCCCCCCCCCCCK....",
    ".....KVVVVVVVVVCCCCCCCCCCCCCCCCCCK.....",
    "......KVVVVVVVVVSSSSSSSSSSSSSSSSK......",
    ".......KVVVVVVVVVVSSSSSSSSSSSSVK.......",
    "........KKVVVVVVVVVVSSSSSSSSVKK........",
    "..........KKVVVVVVVVVVVVVVVKK..........",
    "............KKKVVVVVVVVVKKK............",
    "...............KKKKKKKKK..............."
  ] };

  const bill = { x: 41, y: 21, rows: [
    "...........KKKK................",
    "........KKKOGGOKK..............",
    ".......KOGGGYYGGOKK............",
    "......KBBBYYYYYYGGOKK..........",
    ".....KBBAABBBYYYYYPTOK.........",
    "....KBAIIIIIABYYYYGPTOK........",
    "...KBAAAAAAAIBBYYYYGPPOK.......",
    "..KBBAAAAAAAAIBYYYYGTTPOK......",
    "..KBBAAAAAAAAABBGYYGTTTPOK.....",
    ".KOGGOAAAAAAAABBGGGGTTTTPOK....",
    "KOGYYGOAAAAAABBBGGGGTTTTPTOK...",
    "KOGGGOVVVAAAABBBGGGGGTTTTPTK...",
    ".KOOOBBBHVVVVBBBGGGGGTTTTTTOK..",
    "..KBBBBBBBBBBVVHGGGGGTTTTTTTK..",
    "...KOBBBBBBBBBBVVHHGGRTTTTTTOK.",
    "....KKOBBBBBBBBGGGGHHHRRTTTTTK.",
    "......KKOBBBBBGGGGGGRRHHRRRTTOK",
    "........KKOBBOOGJJJJRRRRHHRRRRK",
    "..........KKOOOOOOOOJJJJJRHHRRK",
    "............KKKKOOOOOOOOOJJOHOK",
    "................KKKKKKKKKOOJJOK",
    ".........................KKKKK."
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

  // 首を中心に横・縦・横の順でずらし、くちばしも同じ角度で動かします。
  function tilt(part, angle) {
    const dx = Math.tan(angle / 2), dy = Math.sin(angle);
    const cx = head.x + 20, cy = head.y + 24;
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const x = part.x + i - Math.round((y - cy) * dx);
        const ry = y + Math.round((x - cx) * dy);
        dot(x - Math.round((ry - cy) * dx), ry, row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const degrees = [0,0,0,0,0,0,0,0,0,2,5,8,11,12,12,12,12,11,8,5,2,0,-2,-2][t] || 0;
    const angle = degrees * Math.PI / 180;
    paint(feet);
    paint(chest);
    paint(wing);
    tilt(head, angle);
    tilt(bill, angle);
    return canvas;
  };
})();
return puffin_iso;
},
function(){
const bow_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#afc3e2",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#db7122", H: "#733828", b: "#4b5575", s: "#7988ac",
    h: "#512531", V: "#11393a", N: "#175244", U: "#249468",
    Q: "#85e8a1", J: "#9f451c", T: "#ff9a30", I: "#ffdc6b",
    L: "#45c685"
  };

  const limbs = { x: 19, y: 11, rows: [
    "...VVV..........................",
    "..VUUUV.........................",
    ".VUQQQUVK.......................",
    "VUQQLUUNVK......................",
    "VULUUUUNVHK.....................",
    "VNUUUNNVJJJK....................",
    ".VNNNVVJYOGJK...................",
    "..VVVVYYOGGGJKK.................",
    ".....YHJGGGYGOHKK...............",
    ".....KHHGGYGGGOOHKK.............",
    "......KGGYGGOGYYOOHK............",
    ".....KGGYGGOTIGGYYOHK...........",
    "......KGGGOGTGIIGGYGJKK.........",
    ".......KGOGJJJGGIIGYYJHK........",
    "........KGHJJTJGGGIGGYJHK.......",
    ".........KKHJJOJJTGIGGYJHK......",
    "...........KHJJOOJTGIGGYHHK.....",
    "............KHJOOOJTGGGYOHK.....",
    ".............KJJOOOJTGGGYJHK....",
    "..............KJJOOJOTGGYOJK....",
    "...............KJOJOJTTGGGJHK...",
    "...............KHJOJOJTTTGOJK...",
    "................KHJOJOJTTTTJHK..",
    ".................KHJOOJOTTTOHK..",
    ".................KHJOJOJOTTOJK..",
    "..................KHJOOOOOhGGOK.",
    "...................KHOJhGGYYGGOK",
    "...................KHhGYYGGGOOHK",
    "...................KhGYYGGOOHNK.",
    "...................KhGGOOHUUNVHK",
    "....................KhOHUUUUNVNK",
    ".....................KNUUUUUQVNK",
    ".....................KNUUUQQUVNK",
    ".....................KNUQQUUUVNK",
    ".....................KNQUUUUUVNK",
    ".....................KNUUUUUQVNK",
    ".....................KNUUUQQUVNK",
    ".....................KNUQQUUUVNK",
    ".....................KNQUUUUUVNK",
    ".....................KNUUUUUQVNK",
    ".....................KNUUUQQUVNK",
    ".....................KNUQQUUUVNK",
    "....................KhYYGGUUUVNK",
    "....................KhGYYGGGGONK",
    "....................KHhGGGGOOHHK",
    "..................KKHHThOOOHNJHK",
    ".................KHHHTGYGTNNJHK.",
    "..............KKKHHTGYYGTTOJJHK.",
    "........KKKKKKHHHTGYYGGTTOJJHK..",
    "....KKKKHOHHHHGYYYIIGGTTOOJJHK..",
    "...KHHHYGGOYYYYGIIGGGTJJOOJHK...",
    "...VYVGGYGGOGGIIGGGTJJOOOJHHK...",
    "..VUUYYGGYGOTGGTTTJJOOOJJHHK....",
    ".VUQQQUYGYGGOTJJJJOOOJJHHKK.....",
    "VUQQLUUNVGYGGOOOOOJJJJHHK.......",
    "VULUUUUNVGGGGOJJJJJJHHKK........",
    "VNUUUNNVJJGJJJJJHHHHKK..........",
    ".VNNNVVKKKKHHHHHKKKK............",
    "..VVVV.....KKKKK................"
  ] };

  const arrow = { x: 12, y: 27, rows: [
    ".KK..........................................................",
    "KWWKK........................................................",
    ".KWWWKK......................................................",
    ".KWWWSWKK....................................................",
    "..KWWWSWWK...................................................",
    "..KWWWSWWWK..................................................",
    ".KKKWWWSWsCK.................................................",
    "KTYKCWWSWWsK.................................................",
    "KGGYYCCWSWWsK................................................",
    "KJHHGYYCCWWsCK...............................................",
    ".KKJHHGYYCCWsCK..............................................",
    "...KKJHHGYYCCVKK.............................................",
    "..KKWWWWHHGYYVQVKK...........................................",
    ".KWWWWWWWAHHGVUQQVK..........................................",
    "KSSSWWWAAWWWHVUUUVK..........................................",
    ".KSSSAAWWWWWWVUUUVYKK........................................",
    "..KKSSSSSWWSSVUUUVGYYKK......................................",
    "....KKSSSSSSSKVUUVJGGYYKK....................................",
    "......KKSSSKK.KKVVKJJGGYYKK..................................",
    "........KKK.....KK.KKJJGGYYKK................................",
    ".....................KKJJGGYYKK..............................",
    ".......................KKJJGGYYKK............................",
    ".........................KKJJGGYYKK...........K..............",
    "...........................KKJJGGYYKK........KCK.............",
    ".............................KKJJGGYYKK......KCWKK...........",
    "...............................KKJJGGYYKK....KBWWBK..........",
    ".................................KKJJGGYYKK.K.KCWWCK.........",
    "...................................KKJJGGYYKHKKCWWWWKK.......",
    ".....................................KKJJGGYHIHCCWWWWBK......",
    ".......................................KKJJGHOIBCWWWWWBK.....",
    ".........................................KKJHOOOCCWWWWWBK....",
    "...........................................KHOOsCCWWWWWCBK...",
    "...........................................KHOOOssCWWWWWBK...",
    "............................................KHOAAAssCWWWCBK..",
    ".............................................KBAAAAAssAWWCK..",
    ".............................................KAAAAbbBBssACCK.",
    "............................................KAAbbbKKKBBBssAK.",
    "...........................................KBbbKKK...KKKKBBCK",
    "............................................KKK..........KKK."
  ] };

  const ribbon = { x: 29, y: 43, rows: [
    "............VVV...",
    "...........VNNNV..",
    "..........VUQQLUV.",
    ".........VUQWQQUNV",
    "........VUQQLUUUNV",
    "........VNUUUUUNNV",
    ".......VNNNNUUNNV.",
    ".......VNQLVVVVV..",
    "......VNQLLUUVNV..",
    "......VQLLUUVNV...",
    "....VVQLLLUVNNV...",
    "...VUQLLLUVNNV....",
    "..VUULLUUUVNNV....",
    ".VUUUNNUUVNNV.....",
    "VNNNVVNNUVNNV.....",
    ".VVV.VNNVNNV......",
    ".....VNNVNV.......",
    ".....VNNVV........",
    ".....VNV..........",
    "......V..........."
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
    const t = frame % 40;
    const pull = [0,0,1,1,2,3,3,4,4,4,4,4,4,4,4,3,2,1,0,0,0][t] || 0;
    const bend = Math.round(pull * 0.35);
    const nock = 15 - pull, middle = 36 - Math.round(pull / 2);
    // 弦は上下の緑の結びから、矢の後端までを結びます。
    for (const end of [15, 66]) {
      const length = Math.abs(end - middle);
      for (let j = 0; j <= length; j++) {
        const x = nock + Math.round((23 - bend - nock) * j / length);
        const y = middle + Math.sign(end - middle) * j;
        dot(x, y, "K");
        dot(x + 1, y, "B");
      }
    }
    limbs.rows.forEach((row, j) => {
      const flex = Math.abs(j - 29) / 29;
      const shift = Math.round(bend * flex * flex);
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(limbs.x + i - shift, limbs.y + j, row[i]);
      }
    });
    paint(arrow, -pull, -Math.round(pull / 2));
    paint(ribbon, 0, pull >= 4 ? -1 : 0);
    return canvas;
  };
})();
return bow_iso;
},
function(){
const sushi_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#514057", B: "#88859e", A: "#c2bad1", C: "#efe0d0",
    W: "#fffefd", R: "#f53649", E: "#cd1537", M: "#84203a",
    P: "#ff9290", h: "#512531", I: "#fff6dc", L: "#ff6368",
    T: "#ffb299", J: "#df4761", V: "#a91a37", U: "#e52c45",
    Q: "#ffd4b9", Z: "#6d2139"
  };

  const rice = { x: 11, y: 26, rows: [
    ".............................................DDDDDDD......",
    "......................................DDDDDDDBBBBBBBDDD...",
    "..................................DDDDBBBBBBBBBBBBBBBBBD..",
    "...............................DDDBBBBBBBBBBBBBBBBBBBBBBD.",
    "...........................DDDDBBBBBBBBBBBBBBBBBBBBBBBBBBD",
    ".........................DDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBD",
    "......................DDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBD",
    "....................DDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBD",
    ".................DDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBID",
    "...............DDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBID",
    ".............DDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBIID",
    "............DBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBIID",
    "..........DDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBIIID",
    "........DDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAACCCABIIIID",
    ".......DBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAACIICAIIIIBD",
    "......DBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAWIIIAIICCCIBD",
    "....DDBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAWWWWWWWICABIICIICAAD",
    "...DBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAWWWWWWWWWWIWICIIIIIAIAAD",
    "..DBBBBBBBBBBBBBBBBBBBBBBAAAAAAWWWWWWWWWWWWWWWAIIIIABIABD.",
    "..DBBBBBBBBBBBBBBBBBBBAAAAAWWWWWWWWWWWWWIIIWCAIIIIIIIAABD.",
    ".DBBBBBBBBBBBBBBBBBBAAAAAWWWWWWWWWWWWWWIWWIWWWIIIIIICCCD..",
    "DBBBBBBBBBBBBBBBBAAAAAWWWWWWWWWWWWWWWWWWWCWWWWIIIIICIICD..",
    "DBBBBBBBBBBBBBBAAAAAWWWWWWWWWWWWIIIWWWWCAWWWWICCCIAIIAD...",
    "DBBBBBBBBBBBBAAAAWWWWWWWWWWWWWWIWWIWWWWWWWWWIWICCAAABD....",
    "DBBBBBBBBBBBAAAWWWWWWWWWWWWWWWWWWCWIIIWWWWWWWWACAABBD.....",
    "DBBBCCCBBBAAAWWWWWWWWWWWWWWIIIWCAWIWWIWWWWWWCAAAACCD......",
    "DBBCIICBAAAAWWWWWWWWWWWWWWIWWIWWWWWWCWWWWWIIICAACID.......",
    "DBBIIABAAAWWWWWWWWWWWWWWWWWWCWWWWWCAWWWWIIWWICBBID........",
    "DBBABBAAWWWWWWWWWWWIIIWWWWCAWIIIWWWWWIIIIWWCCABBD.........",
    "DBBBAAAIIIWWWIIIWWIWWIIIWWWWIWWIWWWWIWWICCACAADD..........",
    "DBBAAACWWIWWIWWIWWWWIWWIWWWWWWCWWWIIWWCCCCAAAD............",
    "DBBACCCWCWWWWWCWWWCAWWCWWWWWCAWIIIIICACCAAAAD.............",
    "DBACIICAWWWWCAWWWWIICAWWWWWWIIIIIIICCCAAAADD..............",
    "DAAIIAWWWWWWWWWWWIWWIWWWIIIIIIIIWWICAAIIDD................",
    "DABABAIIIIIIIWWWWWWCIIIIIIWWICCWWCAAAIDD..................",
    ".DBBAAIIIIWWIIIIICAIIIIICWWCCCCCAAAADD....................",
    ".DBBBBCCCWWCIIIIIIICCCCCCCACAAAAAADD......................",
    "..DBBBCCCCACCCIWWICCCCIIIAAAAAADDD........................",
    "...DBBAAAACCCCWWCCCAAIWWIAAADDD...........................",
    "....DDAAAAAAAACAAAAAAWWCDDDD..............................",
    "......DDDDAAAAAAAAADDDDD..................................",
    "..........DDDDDDDDD......................................."
  ] };

  const tuna = { x: 8, y: 13, rows: [
    "..............................................hhhhhhhhhhhhhh....",
    "..........................................hhhhEEEEEEEEERRRRRhh..",
    "......................................hhhhEEEERRRRRRRRPTRRRRREh.",
    "...................................hhhEEEERRPTTLLLLLLLLPTRRRREh.",
    ".................................hhEEERRRRLLLPTLLLLLLLLPTRRRREEh",
    "..............................hhhEERRRLLLLLLLPTLLLLLLLLPTRRRREEh",
    "............................hhEEEPTTLLLLLLLLLPPTLLLLLLLRPTLRREEh",
    "..........................hhEERRRLPTLLLLLLLLLLPTLLLLLLLRPTLUUEEh",
    "........................hhEERRLLLLPTLLLPPPPQQPPTLLLLLLLUPTLUUEEh",
    "......................hhEERRLLLLLLPPTPPLLQQLLLLPTLLLLLLUPTLUUEEh",
    "....................hhEETRLLLLLLLLLPPLLLLLLLLLLPTLLLLLLUUPTLUEEh",
    "..................hhEERPPTLLLLLLLPPLPTLLLLLLLLLPTLLLLRRUUPTLUEMh",
    ".................hEERRLLPTLLLLLLLLLTTTTLLLLLLLLLPTLRRRRUUPTLUMMh",
    "...............hhERRLLLLPTTLLLLLLLLLPTTLLLLLLLLRPTLRRRRUUUPTUMMh",
    "..............hEERLLLLLLLPTLPLLLLLLLLPTLLLLLLRRRPTLRRRRUUUPTEMMh",
    "............hhERRLLLLLLLLPPPLLLLLLLLLPTLLLRRRRRRRPTLRRRUUUPJEMMh",
    "...........hEETTLLLLLLLLPPTTLLLLLLLLLPPTLRRRRRRRRPTLRRRUUEJJEMh.",
    "..........hERPPTLLLLLLPPTTTTLLLLLLLLLRPTLRRRRRRRRPTLRUUUEEJEMh..",
    ".........hERLLPTLLLLPPTTTTPTTLLLLLRRRRRPTLRRRRRRRRPTLUUEEEJMZh..",
    "........hERLLLPPTLPPTTWWTLLPTLLLRRRRRRRPTLRRRRRRRRPTUEEEEVVZh...",
    ".......hERLLLLLPPPTTWWWTLLLPTLLRRRRRRRRPTLLRRRRRUUPTEEEEMVZh....",
    "......hERLLLLPPPTWWWWWTLLLRPPTLRRRRRRRRRPTLRRRRUUUJJEEEMZhh.....",
    ".....hERLLLLPLLWWWWWWTLLRRRRPTLRRRRRRRRRPTLRRUUUEEJJEMMZh.......",
    ".....hRLLLLPLLWWQQWWLLRRRRRRPTTLRRRRRRRRPTTLUUUEEEJJMZZh........",
    "....hETLLLPLLQQQWWWLRRRRRRRRRPTLRRRRRRRRRPTUUEEEMMVMZhh.........",
    "...hETTLLPLLQWWWWPTLLRRRRRRRRPTLRRRRRRRUUPPEEEEMZZVZh...........",
    "..hEPPTTPLLQWWWWRPPTLRRRRRRRRPPTLRRRRUUUUJJEEMMZhhhh............",
    "..hELPPPLLQWWWRRRRPTLRRRRRRRRRPTLRUUUUUEEJJMMZZh................",
    ".hEELPPTTQLRRRRRRRPTTLRRRRRRRRPTLLUUUEEEEVVZZhh.................",
    ".hEELLPPTLLRRRRRRRRPTLRRRRRRRUUPTUEEEEEMMVZhh...................",
    ".hEELLRPWWWWRRRRRRRPTLLRRRUUUUUPJEEEEMMZVhh.....................",
    "hEEELRRPPTTRRRRRRRRPPTLUUUUUUEEJEEMMMZZhh.......................",
    "hEEERRRRPTLLRRRRRRRRPTLUUUEEEEEJMMZZZhh.........................",
    "hEEERRRRPTTLRRRRUUUUPTTEEEEEEMVVZZhhh...........................",
    "hEEERRRRPPTLLUUUUUUUJJJEEEMMMVVVhh..............................",
    "hMEERRRRRPTTUUUUEEEEJJJMMMZZZhhh................................",
    "hMMMUUUUUPPJEEEEEEEEVVMZZZhhh...................................",
    "hMMMEEEEEJJEEEEEMMMMVZZhhh......................................",
    "hMMMEEEEEJJEEEMMZZZVhhh.........................................",
    "hMMMEEEEJJJMMMZZhhhh............................................",
    ".hMMMMMMVVVZZZhh................................................",
    "..hhZZZVVVZhhh..................................................",
    "....hhhhhhh....................................................."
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
    paint(rice);
    const t = frame % 36;
    const settle = [0,0,1,2,2,2,1,1,0,-1,-1,0][t] || 0;
    const shine = (t - 4) * 4;
    for (let i = 0; i < tuna.rows[0].length; i++) {
      const depth = Math.round(settle * Math.sin(Math.PI * i / tuna.rows[0].length));
      tuna.rows.forEach((row, j) => {
        let color = row[i];
        if (color === ".") return;
        const d = Math.abs(i + Math.floor(j / 2) - shine);
        if (d <= 4 && "RLPT".includes(color)) color = d <= 1 ? "W" : "T";
        dot(tuna.x + i, tuna.y + j + depth, color);
      });
    }
    return canvas;
  };
})();
return sushi_iso;
},
function(){
const clock_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#392338", B: "#55405a", A: "#dec6ae",
    W: "#fffefd", G: "#ffc044", Y: "#fff28a", O: "#e28a3a",
    H: "#562829", t: "#c0733e", p: "#efae63", h: "#512531",
    V: "#251628", J: "#833e29", T: "#ac5932", I: "#fff2d0",
    j: "#93492e", Z: "#40202b", N: "#62404a", Q: "#f6dec5"
  };

  const casework = { x: 16, y: 17, rows: [
    "...................................KK...........",
    "...............................KKKKHHK..........",
    "............................KKKHHHHHHHK.........",
    ".........................KKKHHHHHHHHHHHKK.......",
    ".....................KKKKHHHHHHHHHHHHHHHHK......",
    "..................KKKHHHHHHHHHHHHHHHHHHHHHK.....",
    "..............KKKKHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    "...........KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "........KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "....KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "..KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJK...",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDHJJK...",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDDJJJJK...",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDDDDJJJJJK...",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDDDDDDJTTJJK...",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHDDDDDDDDDDJTTJJK...",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHDDDDDDDDDDDDDJTTJJK...",
    ".KHHHHHHHHHHHHHHHHHHHHHHDDDDDDDDDDDDDVVJTTJJK...",
    ".KHHHHHHHHHHHHHHHHHHHDDDDDDDDDDDDDDVVVVJOTJJK...",
    ".KHHHHHHHHHHHHHHHHHDDDDDDDDDDDDDDVVVVVVJOTJJK...",
    ".KHHJJHHHHHHHHHHHDDDDDDDDDDDDDDVVVVVVVVJOTJJK...",
    ".KHHTJJJJHHHHHHHHDDDDDDDDDDDDVVVDVVVVVVJOTJJK...",
    ".KHHTJJJJJJJJHHHHDDDDDDDDDDVVVDDVVVVVVVJOTJJK...",
    ".KHHTZJJJJJJJTJHHDDDDDDDDVVVVDNDVVVVVVVJOTJJK...",
    ".KHHTZZZJJJJJTTTHDDDDDDVBBVDDNDVVVVVVVBJOTJJK...",
    "..KHTZHZZZJJJOTTTJDDDBBBBBDDDNDVVVVVVVBJOTJJK...",
    "..KHTZHHHZZZJOTTTJJBBBBBBDDDNDVVVVVVVBBJOTJJK...",
    "..KHTZHHHHHZJOTTTJJBBBBBBDDDNDVVVVVVBBBJOTJJK...",
    "..KHTZHHHHHZJOTTTJJBBBBBDDDNDVVVVVVVBBBJOTJJK...",
    "..KHTZHHHHHZJOTTTJJBBBBBDDNDDVVVVVVBBBBJOTJJK...",
    "..KHTZHHHHHZJOTTTJJBBBBDDDNDVVVVVVBBBBVJOTJJK...",
    "..KHTZHHHHHZJOTTTJJBBBBDDNDDVVVVVVBBBBVJOTJJK...",
    "..KHTZHHHHHZJOTTTJJBBBDDDNDVVVVVVBBBBVVJOTJJK...",
    "..KHTZHHHHHZJOTTTJJBBBDDNDDVVVVVBBBBBVVJOTJJK...",
    "..KHTZHHHHHZJOTTTJJBBDDNDDVVVVVBBBBBVVVJOTJJK...",
    "..KHTZHHHHHZJOTTTJJBBDDNDDVVVVVBBBBVVVVJTTJGK...",
    "..KHTZHHHHHZJOTTTJJBDDNDDVVVVVBBBBBVVVVJTGGTTK..",
    "..KHTZHHHHHZJOTTTJJVDDNDDVVVVBBBBBVVVVDGTTTTTTK.",
    "..KHTZHHHHHZJOTTTJJDDNDDVVVVVBBBBBVVDDTTTTTTOOTK",
    "..KHTZHHHHHZJOTTTJJDDDDDVVVVBBBBBVDTTTTTTOOOTJK.",
    "..KHTZHHHHHZJOTTTJJDDDDVVVVVVVVDTTTTTTOOOTTJJJJK",
    ".KKHTZZHHHHZJOTTTJJDDDDVVVVVVDTTTTTTOOTTJJJJHHJK",
    "KTTHJTTZZHHZJOTTTJJDDDVVVVVTTTTTTOOOTJJJJHHHJJJK",
    "KOppTJJTTZZZGGTTTJJDDVVVTTTTTTOOOTTJJJHHHJJJZZJK",
    "KTTOppTTJTTZJTGGTJJVVTTTTTTOOOTTJJJHHHJJZZZZJJJK",
    "KTTTTOpppTTTJTTTGGJTTTTTOOOTTJJJHHHJJZZZJJJJJHK.",
    "KHHTTTTOOppTTJJJTTTTTTOOTTTJHHHHJZZZZJJJJHHHKK..",
    "KJJHHTTTTOOppTTTTTTOOOTTJHHHJJZZZJJJJJHHKKKK....",
    ".KKJJHHHTTTOOTTTOOOTTJHHHJZZZZJJJJHHKKKK........",
    "...KKJJJHHHTTOOOTTTHHHZZZZJJJJJHKKKK............",
    ".....KKJJJJHHTTTHHHZZZJJJJJJHKKK................",
    ".......KKHJJJHHZZZZJJJJJHKKKK...................",
    ".........KKKJZZJJJJJJKKKK.......................",
    "............KKJJJKKKK...........................",
    "..............KKK..............................."
  ] };

  const pendulum = { x: 39, y: 48, rows: [
    "....KKK....",
    "...KYGGKK..",
    "..KYWWGGOK.",
    ".KYWWWGGGOK",
    "KGYWWGGGGOK",
    "KGYGGGGGGOK",
    "KGGGGGGGGOK",
    "KOGGGGGGOOK",
    ".KOGGGGOOK.",
    "..KOOOOhK..",
    "...KhhhK...",
    "....KKK...."
  ] };

  const crown = { x: 16, y: 8, rows: [
    ".....................KKKKKKKKKK.................",
    "..................KKKJJJJJJJJJJKKK..............",
    "................KKTTTJJJJJJJJJJJJHKK............",
    "..............KKTTTTOOTJJJJJJJJJJJJHKK..........",
    ".............KTTTTOOTTTTTJJJJJJJJJJJJHKK........",
    "...........KKTTTOOTTTJJJTTTJVVVVVVVVVHHHKK......",
    "..........KtttOOTTJJJTTTTTVVYYYYYYOOOVVHHHK.....",
    ".........KttOOttJJTTTTTTVVYYYGGGGGGGOOOVVTHK....",
    "........KttOtttJttTTTTTVYYYYGGAAAAGGGGOOOVTHK...",
    ".......KtOOtttJtttttTVVYYYYAAAWWWWAAAGGGOOVTHK..",
    "......KtOtttJJttttttVYYYYQAWHHHWWWWWWAAGGOVJTHK.",
    ".....KTOtttJtttttttVYYYYQWWWHHHWWJJWWWAAGOOVJTK.",
    "....KTTOTTJtttttttVYYYQQWWWWHHHWWJJWWWWAGGOVJJK.",
    "....KTOTTTJTtttttHVYYQQJJWWWWWWWWWWWWWWWAGOOVJHK",
    "...KTOTTTJTTTTttHVWYYQQJJWWWWWWWWWVVWJJWAGGOVJTK",
    "..KTTOTTJTTTTTTHVWWYQQWWWWWWWWWWWVVVWJJWWAGOVJJK",
    "..KTOTTJTTTTTTHTVWYQQWWWWWWWWWWWVVVWWWWWWAGOOVJK",
    ".KHHTTTJTTTTTTHVWWYQWWWWVWWWWWWVVVWWWWWWWAGOOVJK",
    ".KHHHJJTTTTTTHJVWYQJJWWVVVWWWWVWVWWWWWHHHAGOOVJK",
    ".KHHHJJJTTTTHHVWWYQJJWWWVVVVWHWVWWWWWWHHHAGOOVJK",
    ".KHHHJJJJJTTHJVWWQWWWWWWWVVVHGHWWWWWWWHHHAGOVJJK",
    "KHHHHJJJJJJHHJVWYAWWWWWWWWWHYGGHWWWWWWWWWAGOVJJK",
    "KHHHJJJJJJJHJJVYYAHHHWWWWWWWHOHWWWWWWWWWWAGOVJJK",
    "KHHHJJJJJJJHJVYYGAHHHWWWWWWWWHWWWWWWWWWWAGOOVJJK",
    "KHHJJJJJJJJHJVYYGAHHHWWWWWWWWWWWWWWWWJJIAGOVJJTK",
    "KHHJJJJJJJHHJVYYGAWWWWWWWWWWWWWWWWWWWJJIGGOVTTOK",
    "KHHHJJJJJJHJJVYYGAWWWWWWWWWWWWWWWWWWWIIAGOVOOOJK",
    "KHHHJJJJJJHJJJVYGAWWWWWWWWWWWWWWWWWWIIAGGOVJJJHK",
    "KHHHJJJJJJHJJJVYGGAJJWWWWWWWWWWWWWWIIAGGOVJHHHHK",
    "KHHJJJJJJJJJJJVOOGAJJIWWWWWWWWWWWJJIAAGOVHHHHHHK",
    "KHHHJJJJJJJJJJJVOGGAIIIWWWWWWWWWIJJAAGOOVHHHHHK.",
    "KHHHHJJJJJJJJJJVOOGAAIIJJWWWHHHIIIAGGOOVHHHKKK..",
    "KHHHHHHJJJJJJJJjVOGGAAIJJIIIHHHIAAGGOOVHHKK.....",
    "KHOHHHHHHJJJJJJjVOOGGGAAAIIIHHHAGGOOVVKKK.......",
    "KHHOOHHHHHHJJJJjjVOOOGGGGAAAAGGGGOOVKK..........",
    "KHHHHOOHHHHJJJJjTTVVOOOGGGGGGGOOOVV.............",
    "KHHJHHHOOHHJJJTTOOOjVVOOOOOOOOOVV...............",
    "KHHHJJHHHOOTTTOOjjjHHHVVVVVVVVV.................",
    "KHHHHHJJHHHOOOJjHHHHHHHHKKK.....................",
    "KHHHHHHHJJHJJJHHHHHHHHKK........................",
    ".KKHJHHHHHHHHHHHHHHKKK..........................",
    "...KKJJHHHHHHHHHKKK.............................",
    ".....KKJJHHHHHKK................................",
    ".......KKJHKKK..................................",
    ".........KK....................................."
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
    paint(casework);
    const swing = Math.cos(frame % 24 * Math.PI / 12);
    const rise = Math.round(swing * swing);
    const dx = Math.round(3.3 * swing);
    const dy = 1 - rise - Math.round(dx * 0.37);
    for (let i = 0; i <= 14 + dy; i++) {
      const x = 44 + Math.round(dx * i / (14 + dy));
      dot(x - 1, 40 + i, "O");
      dot(x, 40 + i, "Y");
      dot(x + 1, 40 + i, "G");
    }
    paint(pendulum, dx, dy);
    paint(crown);
    return canvas;
  };
})();
return clock_iso;
},
function(){
const balloon_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f04432", E: "#c22229", M: "#801f34",
    P: "#ff8b6d", G: "#ffcb2c", Y: "#fff091", O: "#de8022",
    H: "#753c29", b: "#18969c", a: "#64dfd0", c: "#ffb58c",
    e: "#a91e2c", t: "#fb5e4b", v: "#196472", J: "#9e4929",
    T: "#ff9032", U: "#22bdb7", Q: "#84eee0", N: "#107c88",
    V: "#245263", u: "#a4f6e2", Z: "#432333", F: "#ffae26",
    L: "#ffdd59", j: "#bd5a26", d: "#5a2f29"
  };

  const rigging = { x: 28, y: 42, rows: [
    ".d.......................d.",
    "dJd.....................dHd",
    "dJd.....................dHd",
    "dJd.....................dHd",
    ".dJd...d...........d...dHd.",
    ".dJd..dHd.........dJd..dHd.",
    ".dJd..dHd.........dJd..dHd.",
    ".dJd..dHd.........dJd..dHd.",
    ".dJd...dHd.......dJd...dHd.",
    "..dJd..dHd.......dJd..dHd..",
    "..dJd..dHd.......dJd..dHd..",
    "..dJd..dHd.......dJd..dHd..",
    "..dJd..dHd.......dJd..dHd..",
    "...dJd..dHd......dJd.dHd...",
    "...dJd..dHd.....dJd..dHd...",
    "...dJd..dHd.....dJd..dHd...",
    "...dJd..dHd.....dJd..dHd...",
    "...dJd..dHd.....dJd..dHd...",
    "....dJd.dHd.....dJd.dHd....",
    "....dJd..dHd...dJd..dHd....",
    "....dJd..dHd...dJd..dHd....",
    ".....d...dHd...dJd...d.....",
    "..........d.....d.........."
  ] };

  const envelope = { x: 16, y: 10, rows: [
    ".....................ZZZZZZZZZ.....................",
    ".................ZZZZtPPPPtttRZZZZ.................",
    "..............ZZZLPPPPPPPtttttttRGZZZ..............",
    "............VZaaYYYPttPPPPPPPPtRLLGbbZV............",
    "..........VVaaQQQYYPPPRRRRRRRRttLGaaUbbVV..........",
    ".........VaaQQQQQQettRRRRRRRRRtteaaaUUUbbV.........",
    ".......VVaaQQQQQQYYetttRRRRRttteLGaUUUUUbbVV.......",
    "......VaaQQQQQQQaGLLLeeeeteeeeLLLGaUUUUUUUbbV......",
    ".....VUUUaaQQQaaGLLLLRPtttttttLLLLFUUUUUUUbbbV.....",
    "....VUUUaQQaaaaGLYYLPccttttttttLGGGFUUUUUUUbbbV....",
    "...VUUUQQaaaaaGYYWYLcPtttttttttGGGGGFUUUUUUUbbbV...",
    "...VUUQaaauuaYYWWYLPcPtttttttRRtGGGGFUUUUQUUbbbV...",
    "..VUUUaauuaaaYWYYYLcPPPtttttRRRtGGGGGFUUUUQQUbNNV..",
    "..VUUUauaaaaYWYYYLPcPPPtttRRRRRRtGGGGGFUUUUQQNNNV..",
    ".VUUUaauaaaaYWYYYLcPPPtRRRRRRRRRtGGGGGFUUUUUQbNNNV.",
    ".VUUUauaaaaWWWYYLPcPPPRRRRRRRRRRRtGLGGGFUUUbbQNNNV.",
    ".VbbbuaaaaaWWYYYGPPPPPRRRRRRRRRRRtGLGGGFUUbbbQNNNV.",
    "VbbbUUUUUUYWYYYGGPPPPPRRRRRRRRRRRtGGLGGGFbbbbbQNNNV",
    "VbbbUUUUUUFYYYYGGPPPPPRRRRRRRRRRRtGGLGGGObbbbbQNNvV",
    "VbbbUUUUUUFYYYGGGPPPPRRRRRRRRRRRRRtGGLGFObbbbbbNvvV",
    "VbbbUUUUUFYWWYGGGPPPPRRRRRRRRRRRRRtGGLFFFObbbUbvvvV",
    "VbbbUUUUUFGWWGGGGPPPPRRRRRRRRRRRRRtGFLFFFObbbUNvvvV",
    "VbbbUUUUUFGGGGGGGPPPRRRRRRRRRRRRRRtFFLFFFObbUNNvvvV",
    "VbNbUUUUUFGGGGGGGPPPRRRRRRRRRRRRREFFFLFFFObbUNNvvvV",
    ".VNbbUUUUFGGGGGGGPPRRRRRRRRRRRRRREFFFLFFFONUNNvvvV.",
    ".VbNbUUUUFGGGGGGGPRRRRRRRRRRRRRRREFFFFFFFJUNNNvvvV.",
    "..VNbbUUUFGGGGGGGRRRRRRRRRRRRRRRREFFFFFTOUNNNvvvV..",
    "..VbNbUUUUFGGGGGGRRRRRRRRRRRRRRRREFFFFOTUNNNNvvvV..",
    "...VNbbUUUFGGGGGGRRRRRRRRRRRRRRRREFFFOOUJNNNvvvV...",
    "...VbNbUUUFGGGGGGRRtRRRRRRRRRRRRREFOOOTOJNNvvvvV...",
    "....VbNbUUUFGGGGGERRtRRRRRRRRRRRREOOOOTJNvvvvvV....",
    "......VbNbbbOFFFFFERRtRRRRRRRREEeOOOTOJvvvvvV......",
    ".......VNNbbOFFFFFERRRttRRRRREEEeOOTOJJvvvvV.......",
    "........VNNbbOFFFFERRRRRtttEEEEEeOOJJJvvvvV........",
    ".........VNNbbOFFFFERRRRREEEEEEeOJJJJvvvvV.........",
    "...........VNNbOFFFERREEEEEEEEeeJJJJvvvV...........",
    "............VNNbOFFFEEEEEEEEEeeJJJJvvvV............",
    ".............ZNMMOFFeEEEEEEEeeeJJJMMvZ.............",
    "..............ZZMMMMMMMMMMMMMMMMMMMZZ..............",
    ".................ZMHHHHHHHHHHHHHMZ.................",
    "..................ZMMMMMMMMMMMMMZ..................",
    "...................ZZZZZZZZZZZZZ..................."
  ] };

  const basket = { x: 30, y: 54, rows: [
    "...........Z...........",
    ".........ZZGZZ.........",
    ".......ZZGYGGGZZ.......",
    ".....ZZGYYHHHGGGZZ.....",
    "...ZZGYYHHZZZHHGGGZZ...",
    ".ZZGYYHHZZHHHZZHHGGGZZ.",
    "ZGYYHHZZHHHHHHHZZHHGYOZ",
    "ZGGYYHHHHHHHHHHHHHYYOOZ",
    "ZGGGGYYHHHHHHHHHYYOOOOZ",
    "ZHGGGGGYYHHHHHYYOOOOOHZ",
    ".ZOOGGGGGYYHYYOOOOOjHHZ",
    ".ZHTJOGGGGGYOOOOOjJHHZ.",
    ".ZHHJTTJGGGOOOOJjHJOHZ.",
    ".ZHTHHTJTJGOOjjJHOJHHZ.",
    "..ZZJTHHTJTOHHHJOHJZZ..",
    "....ZZJJHHTJHOOJHZZ....",
    "......ZZJTTJHHHZZ......",
    "........ZZJJHZZ........",
    "..........ZZZ.........."
  ] };

  const flame = { x: 39, y: 54, rows: [
    "..R..",
    ".RT..",
    ".RGTR",
    ".TYGR",
    "RTWYT",
    "RTYTR"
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
    const t = (frame + 8) % 48;
    const phase = t * Math.PI / 24;
    const y = Math.round(3 * Math.cos(phase));
    const drift = Math.round(Math.sin(phase));
    paint(rigging, drift, y);
    paint(envelope, drift, y);
    paint(basket, drift, y);
    if (t >= 2 && t <= 19) {
      const height = [2,3,4,5,6,5,4,5,6,5,6,5,4,5,4,3,2,1][t - 2];
      for (let j = 0; j < height; j++) {
        const row = flame.rows[Math.floor(j * flame.rows.length / height)];
        const flicker = j < 2 ? Math.round(Math.sin(t * 1.5)) : 0;
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== ".") dot(flame.x + i + drift + flicker, flame.y + j + y + 6 - height, row[i]);
        }
      }
    }
    return canvas;
  };
})();
return balloon_iso;
},
function(){
const campfire_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#4f1922", C: "#fff597", W: "#fffacb", R: "#fc3b1e",
    E: "#dc291d", M: "#a91e23", G: "#ffbd1f", Y: "#ffec67",
    O: "#cd5b20", H: "#622d29", o: "#e87625", J: "#983d21",
    T: "#ffac52", F: "#ff7e14", Z: "#451e28", L: "#ffcf39",
    j: "#ac4a25", X: "#ff5421"
  };

  const rearLog = { x: 10, y: 35, rows: [
    "..................................................ZZZZZ.....",
    ".................................................ZJJJJJZ....",
    "...............................................ZZJJJTTJJZ...",
    ".............................................ZZJJJTTJTTTJZ..",
    "...........................................ZZJJTTTJTTJJJJJZ.",
    ".........................................ZZJJTTJJTTJJJOOOOZ.",
    ".......................................ZZJJTTOJJTJJJOOJJJJJZ",
    ".....................................ZZJJTTOOOJJJJOOJJJJJOJZ",
    "...................................ZZJJTTOOOOjJJOOJJJJJJJOJZ",
    ".................................ZZJJTTOOOOjjjOOJJJJJJJHJOJZ",
    "...............................ZZJJTTOOOOjjjjjJJJJJJJHHJOJJZ",
    ".............................ZZJJTTOOOOjjjjjjJJJJJJHHJJJOJZ.",
    "...........................ZZJJTTOOOOjjjjjjJJJJJJHHJJJOOJJZ.",
    ".........................ZZJJTTOOOOjjjjjjJJJJJJHHJJJOOJJJZ..",
    ".......................ZZJJTTOOOOjjjjjjJJJJJJJJHHJOOJJJJZ...",
    ".....................ZZJJTTOOOOjjjjjjJJJJJJJJHHHOOJJJJJZ....",
    "...................ZZJJTTOOOOjjjjjjJJJJJJJJHHHOOHHHZZZZ.....",
    ".................ZZJJTTOOOOjjjjjjJJJJJJJJHHHHHHHHZZ.........",
    "...............ZZJJTTOOOOjjjjjjJJJJJJJJHHHHHHHHZZ...........",
    ".............ZZJJTTOOOOjjjjjjJJJJJJJHHHHHHHHHZZ.............",
    "...........ZZJJTTOOOOjjjjjjJJJooJJHHHHHHHHHZZ...............",
    ".......ZZZZJJTTOOOOjjjjjjJJJooJHHHHHHHHHHZZ.................",
    ".....ZZHHHJooOOOOjjjjjjJJJooJHHHHHHHHHHZZ...................",
    "....ZHHOOOHHOOOjjjjjjJJJooJHHHHHHHHHHZZ.....................",
    "...ZHOYYCCYOHjjjjjjJJJooJHHHHHHHHHHZZ.......................",
    "..ZHOYCCYYYYOHjjjJJJooJJHHHHHHHHHZZ.........................",
    ".ZHOYCOOOOOYYOHJJJooJJHHHHHHHHHZZ...........................",
    ".ZHTCOOTTTOOYTHJooJJHHHHHHHHHZZ.............................",
    ".ZOYYOTTJTTOYYOJJJHHHHHHHHHZZ...............................",
    "ZHOYOTTJJJTTOYOHJHHHHHHHHZZ.................................",
    "ZHOYOTTHHJTTOYOHHHHHHHHZZ...................................",
    "ZHOTOTTJJJTTOTOHHHHHHZZ.....................................",
    ".ZOTYOTTJTTOYTOHHHHZZ.......................................",
    ".ZHTTOOTTTOjTTHHHZZ.........................................",
    ".ZHOTTOOOOOTjOHZZ...........................................",
    "..ZHOTTTTTTTOjZ.............................................",
    "...ZHOTTTTTOHZ..............................................",
    "....ZHHOOOHHZ...............................................",
    ".....ZZHHHZZ................................................",
    ".......ZZZ.................................................."
  ] };

  const frontLog = { x: 12, y: 35, rows: [
    ".....ZZZZZ..................................................",
    "....ZJJJJJZ.................................................",
    "...ZJJJJJJJZZ...............................................",
    "..ZJJTTJJJJJJZZ.............................................",
    ".ZJTTJJTTJJJJJJZZ...........................................",
    ".ZTJJJJJJTTJJooJJZZ.........................................",
    "ZJJooJJJJJJTTJOooJJZZ.......................................",
    "ZOOJJooJJJJJJTTOOooJJZZ.....................................",
    "ZJJOOJJooJJJJJjTTOOooJJZZ...................................",
    "ZJJJJOOHJooJJJjjjTTOOooJJZZ.................................",
    "ZJHJJJJJHHJooJjjjjjOOOOooJJZZ...............................",
    ".ZJHHJJJJJHHJoojjjjjjOOOOooJJZZ.............................",
    ".ZJJJHHJJJJJHHJoojjjjjjOOOOooJJZZ...........................",
    "..ZJJJJHHJJJJJHHJoojjjjjjOOOOooJJZZ.........................",
    "...ZJJJJJHHHJJJJHHJoojjjjjjOOOOooJJZZ.......................",
    "....ZJJJJJHHHOHJJJHJJoHjjjjjjOOOOooJJZZ.....................",
    ".....ZZZZHJJHHHHHJJHHJJHHjjjjjjOOOOooJJZZ...................",
    ".........ZZHJJHHHHHJJHHJJHHjjjjjjOOOOooJJZZ.................",
    "...........ZZHJJHHHHHJJHJJJHHjjjjjjOOOOooJJZZ...............",
    ".............ZZHJJHHHHHJJJJJJHHjjjjjjOOOOooJJZZ.............",
    "...............ZZHJJHHHHHJJJJJJHHjjjjjjOOOOooJJZZ...........",
    ".................ZZHJJHHHHHJJJJJJHHHjjjjjOOOOooJJZZZZ.......",
    "...................ZZHJJHHHHHJJJJJJoHHHjjjjOOOOooJHHHZZ.....",
    ".....................ZZHJJHHHHHJJJJJJooHHjjjjOOOHHOOOHHZ....",
    ".......................ZZHJJHHHHHJJJJJJooHjjjjjHOYYCCYOHZ...",
    ".........................ZZHJJHHHHHJJJJJJJHHjjHOYCCYYYYOHZ..",
    "...........................ZZHJHHHHHHJJJJJJJHHOYCOOOOOYYOHZ.",
    ".............................ZZHHHHHHHHJJJJJJHTCOOTTTOOYTHZ.",
    "...............................ZZHHHHHHHHJJJJOYYOTTJTTOYYOZ.",
    ".................................ZZHHHHHHHHJHOYOTTJJJTTOYOHZ",
    "...................................ZZHHHHHHHHOYOTTHHJTTOYOHZ",
    ".....................................ZZHHHHHHOTOTTJJJTTOTOHZ",
    ".......................................ZZHHHHOTYOTTJTTOYTOZ.",
    ".........................................ZZHHHTTOOTTTOjTTHZ.",
    "...........................................ZZHOTTOOOOOTjOHZ.",
    ".............................................ZHOTTTTTTTOjZ..",
    "..............................................ZHOTTTTTOHZ...",
    "...............................................ZHHOOOHHZ....",
    "................................................ZZHHHZZ.....",
    "..................................................ZZZ......."
  ] };

  const blaze = { x: 19, y: 11, rows: [
    "...............DDD...........................",
    "..............DMMMDDD........................",
    "...............DMEMMMD.......................",
    "...............DMEEMMMD......................",
    "................DMERMMMD.....................",
    "................DMEEREMMD....................",
    "................DMMEEREMD....................",
    "................DMMEEEREMD...................",
    "...............DMMEEREEREMD..................",
    "...............DMMEERREERMMD.................",
    "...............DMEEERRREREMMD................",
    "..............DMMEERRFRRERMMD................",
    "..............DMEEERRFFRRREMMD...............",
    ".............DMMEEERFFFRRRRMMD......D........",
    ".............DMEEEERFFFFRRREMMD....DMD.......",
    "............DMMEEERRFFFFRRREMMD....DMMD......",
    ".....D.....DMMEEEERFFFFFFRREMMD...DMMMD......",
    "....DMD....DMMEEERRGGFFFFRRRMMD...DMMEMD.....",
    "....DMMD..DMMMEEERFGGFFFFRRREMMD..DMEEEMD....",
    "....DMMMD.DMMEEERFFGGGFFFRRREMMD.DMMEXEMMD...",
    "....DMEMD.DMMEEERFGGGGFFFRREEMMD.DMEEXEEMD...",
    "....DMEMMDDMMEERFFGGGGGFFXREEMMDDMMEERXEMMD..",
    "....DMEEMMDMMEEFFGFGGGGFFXREEMMDMMEERRXEEMD..",
    "....DEREMMMMEEFFFGGGGGGFFXREEMMDMMEERFRXEMMD.",
    "...DMEFEEMMMEEFFGFGGGGGFFXEEEMDMMEERRFRXEEMD.",
    "...DMRFREMMMEFFFGGGGGGGFXXEEEMMMEEERFFRRREMD.",
    "..DMMFFREEMEFFFGGGGGYGFFGXEEMMMEEERRFFRRREMD.",
    ".DMMEFFREEMEFFFGGGGGYGFGGXREMEEERRRFFFFRREMMD",
    ".DMMFFFXREEFFFFGGGGYYGGGGGREEEERRFFFFFFRREMMD",
    ".DMERFFXXEEFFFGGGGGYYYGGGGREEERFFFFLFFFRREMMD",
    ".DMERFGFXRRFFFGGGGYYYYGGGGGRRRFFFFLFFFFRREMMD",
    "DMERRXGFXXFFFFGGGGYYYYGGGGGRRFFFFGLFFFRREEMD.",
    "DMERXXFGFXFFFFGGGGYYYWYGGGGGFFFFGLFFFFRREEMD.",
    "DMEERFXGFXFFFFGGGGYYYWYYGGGGFFGGLGFFFRRREEMD.",
    "DMMERFFFXFFFFFGGGGYYWWWYYGGGGGGLGGFFFRRREMMD.",
    "DMMEERFFFFFFFFGGGGYYWWWYYYGGGGLYGGFFXRREEMD..",
    ".DMEERFFGGGFFFGGGYYWWWWYYYGGGYYGGFFFRREEMMD..",
    ".DMMEERFFGGGYYGGYYYWWWWWYYYYYYYGGFFRRREEMD...",
    ".DMMEERFFFGGGYYYYYWWWWWWYYYYYYGGFFXRREEMMD...",
    "..DMMEERFFFGGGYYYWWWWWWWWYYYYGGFFXRREEMMD....",
    "...DMEERFFFGGGGYWWWWWWWWWWYYGGFFXRREEMMD.....",
    "...DMMEERFFFGGGYYWWWWWWWWYYGGFXXRREEMMMD.....",
    "....DMMEERRFFGGGYYWWWWWYYGGFFXRREEEMMMD......",
    ".....DMMMMMRRFFGGYYYYYYYGFFRRREMMEMMMD.......",
    "......DMMMMMMRRFFFFGGGGFFRRREMMEMMMDD........",
    ".......DDMMMMMMRRRRFFFEEEEMMMMMMMDD..........",
    ".........DDMMMMMMMMMMMMMMMMMMMMDD............",
    "...........DDMMMMMMMMMMMMMMMMDD..............",
    ".............DDDDDMMMMMMMDDDD................",
    "..................DDDDDDD...................."
  ] };

  const ember = { x: 10, y: 10, rows: [
    "..M..",
    ".MOM.",
    "MOYOM",
    ".MRM.",
    "..M.."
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
    paint(rearLog);
    paint(frontLog);
    for (const [x, start] of [[5,6], [54,2], [14,14]]) {
      const t = (frame + start) % 24;
      if (t >= 13) continue;
      const y = (x === 14 ? 10 : 22) - Math.round(t * (x === 14 ? 0.8 : 1.7));
      const drift = Math.round(Math.sin(t / 2));
      if (t < 10) paint(ember, x + drift, y);
      else {
        dot(ember.x + x + drift + 2, ember.y + y + 2, "R");
        dot(ember.x + x + drift + 2, ember.y + y + 1, "O");
      }
    }
    const angle = frame % 24 * Math.PI / 12;
    const height = blaze.rows.length - 4 + Math.round(1.5 * Math.sin(angle * 3));
    for (let j = 0; j < height; j++) {
      const row = blaze.rows[Math.floor((j + 0.5) * blaze.rows.length / height)];
      const flex = 1 - j / height;
      const bend = Math.round(3 * flex * Math.sin(angle * 2 - 3 * flex));
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const x = i + bend;
        const offset = x < 13 ? Math.round(Math.sin(angle * 3)) : x > 33 ? Math.round(Math.cos(angle * 3)) : 0;
        dot(blaze.x + x, blaze.y + blaze.rows.length - height + j + offset - 4, row[i]);
      }
    }
    return canvas;
  };
})();
return campfire_iso;
},
function(){
const calendar_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#38273c", B: "#5a536f", S: "#9093ac",
    A: "#adb9d3", C: "#dee6f8", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#fb8885", q: "#423750",
    t: "#ff6260", I: "#edf2ff", U: "#78a8e7", T: "#aedaff",
    L: "#ffb2a5"
  };

  const back = { x: 8, y: 9, rows: [
    "................................................KK.............",
    "..............................................KKBBKK...........",
    "............................................KKBBBBBBK..........",
    "..........................................KKBBBBBBBBK..........",
    "........................................KKBBBBBBBBBSBK.........",
    "......................................KKBBBBBBBBBSSSBK.........",
    "....................................KKBBBBBBBBBSSSSSSK.........",
    "..................................KKBBBBBBBBBSSSSSSSSK.........",
    "................................KKBBBBBBBBBSSSSSSSSSSBK........",
    "..............................KKBBBBBBBBBSSSSSSSSSSSSSK........",
    "............................KKBBBBBBBBBSSSSSSSSSSSSSSSK........",
    "..........................KKBBBBBBBBBSSSSSSSSSSSSSSSSSBK.......",
    "........................KKBBBBBBBBBSSSSSSSSSSSSSSSSSSSSK.......",
    "......................KKBBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSK.......",
    "....................KKBBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSBK......",
    "..................KKBBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSBK......",
    "................KKBBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK......",
    "..............KKBBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK......",
    "............KKBBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.....",
    "..........KKBBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.....",
    ".........KBBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.....",
    ".........KBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK....",
    "........KBSSBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK....",
    "........KBSBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSASSSK....",
    "........KSBBqBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAASSK....",
    ".......KBSBqqBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAASSSK...",
    ".......KBSBqqBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAASSK...",
    ".......KABBqqBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAASSK...",
    ".......KABBqqqBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAASSK..",
    "......KASBqqqqBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAASSK..",
    "......KABBqqqqBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAASK..",
    "......KABBqqqqBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAASBK.",
    ".....KASBqqqqqqBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAASK.",
    ".....KABBqqBqqqBBSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAAASK.",
    ".....KABBqqBBqqBBSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAAAAAK.",
    "....KASBBqqBBqqBBSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAAAAAASK",
    "....KABBqqBBBBqqBSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAAAAAASSK",
    "....KABBqqBBBBqqBBSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAAASSSBK",
    "...KASBBqqBBBBBqBBSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAASSSCBK.",
    "...KABBqqqBBBBBqBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAASSCCBBK.",
    "...KABBqqBBBBBqqqBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAASSCCBBBK..",
    "..KASBBqqBBBBBqqqBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSASSCCBBBKK...",
    "..KABBqqqBBBBBqqqBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCBBBKK.....",
    "..KSBBqqqBBBBqqqqBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCBBBKK.......",
    "..KSBBqqBBBBBqqqqBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCBBBKK.........",
    ".KSBBBqqBBBBBqqqqqBSSSSSSSSSSSSSSSSSSSSSSSSSSCCBBBKK...........",
    ".KSBBqqqqBBBqqqqqqBSSSSSSSSSSSSSSSSSSSSSSSSCCBBBKK.............",
    ".KABSSSqqqqBqqqqqqBSSSSSSSSSSSSSSSSSSSSSSCCBBBKK...............",
    "KBSAASSSSqqqqqqqqqBSSSSSSSSSSSSSSSSSSSSCCBBBKK.................",
    "KSSSSAASSSSqqqqqqqqBSSSSSSSSSSSSSSSSSCCBBBKK...................",
    ".KBSSSSAASSSSqqqqqqBSSSSSSSSSSSSSSSCCBBBKK.....................",
    "..KKBSSSSAASSSSqqqqBSSSSSSSSSSSSSCCBBBKK.......................",
    "....KKBSSSSAASSSSqqBSSSSSSSSSSSCCBBBKK.........................",
    "......KKBSSSSAASSSSqSSSSSSSSSCCBBBKK...........................",
    "........KKBSSSSAASSSSSSSSSSCCBBBKK.............................",
    "..........KKBSSSSAASBSSSSCCBBBKK...............................",
    "............KKBSSSSABSSCCBBBKK.................................",
    "..............KKBSSSSCCBBBKK...................................",
    "................KKBSSBBBKK.....................................",
    "..................KKBBSK.......................................",
    "....................KKK........................................"
  ] };

  const page = { x: 21, y: 18, rows: [
    "........................................S........",
    "......................................ACS........",
    "....................................AAACCS.......",
    "..................................AAAAAACS.......",
    "................................AAAAAAIICS.......",
    "..............................AAAAAAIIIICSS......",
    "............................AAAAAAIIIIWWWCS......",
    "..........................AAAAAAIIIIWWTWWCS......",
    "........................AAAAAAIIIIWWTTTWWCS......",
    "......................AAAAAAIIIIWWTTTTTWWCCS.....",
    "....................AAAAAAIIIIWWWWTTTTUWWWCS.....",
    "..................AAAAAAIIIIWWCCWWTTUUUUWWCS.....",
    "................AAAAAAIIIIWWCCCCWWUUUUWWWWCSS....",
    "..............AAAAAAIIIIWWWCCCCCWWWUWWWWWWWCS....",
    "............AAAAAAIIIIWWCWWCCCAAAWWWWWTTTWWCS....",
    "..........AAAAAAIIIIWWCCCWWCAAAAWWWWTTTTTWWCS....",
    "........AAAAAAIIIIWWCCCCCWWAAAWWWWWTTTTTUWWCCS...",
    "......AAAAAAIIIIWWWWCCCCAWWWWWWWCWWWTTUUUWWWCS...",
    "....AAAAAAIIIIWWCCWWCCAAAAWWWWCCCCWWUUUUWWWWCS...",
    "..CAAAAAIIIIWWCCCCWWAAAAWWWWCCCCCCWWUUWWWWWWCSS..",
    "SCCAAAIIIIWWWCCCCCWWWAWWWWWWWCCCAAWWWWWWTTWWWCS..",
    "SCCCIIIIWWLWWCCCAAAWWWWWRRRWWCAAAAWWWWTTTTTWWCS..",
    ".SCCIIWWLLLWWCAAAAWWWWPPRRRWWAAAWWWWWTTTTTUWWCS..",
    ".SCCWWLLLLLWWAAAWWWWWPRRRRRWWAWWWWCWWTTTUUUWWCCS.",
    ".SCCCWLLLLPWWWWWWWCWWWRRRREWWWWWCCCWWWUUUUWWWWCS.",
    ".SSCCWLLPPPPWWWWCCCCWWRREEWWWWCCCCCCWWUUWWWWWWCS.",
    "..SCCWPPPPWWWWCCCCCCWWEEWWWWWWCCCCAAWWWWWWWWWWCCS",
    "..SCCWWPWWWWWWWCCCAAWWWWWWCCWWWCAAAAWWWWWWWWCCSS.",
    "..SCCCWWWWLLLWWCAAAAWWWWCCCCCWWAAAWWWWWWWWCCSS...",
    "...SCCWWLLLLLWWAAAWWWWWCCCCCAWWAWWWWWWWWCCSS.....",
    "...SCCWLLLLLPWWAWWWWCWWCCCAAAWWWWWWWWWCCSS.......",
    "...SCCCWLLPPPWWWWWCCCWWWAAAAWWWWWWWWCCSS.........",
    "...SSCCWPPPPWWWWCCCCCCWWAAWWWWWWWWCCSS...........",
    "....SCCWPPWWWWWWCCCCAAWWWWWWWWWWCCSS.............",
    "....SCCWWWWWLLWWWCAAAAWWWWWWWWCCSS...............",
    "....SCCCWWLLLLLWWAAAWWWWWWWWCCSS.................",
    ".....SCCWLLLLLPWWAWWWWWWWWCCSS...................",
    ".....SCCWLLLPPPWWWWWWWWWCCSS.....................",
    ".....SCCCWPPPPWWWWWWWWCCSS.......................",
    ".....SSCCWPPWWWWWWWWCCSS.........................",
    "......SCCWWWWWWWWWCCSS...........................",
    "......SCCWWWWWWWCCSS.............................",
    "......SCCCWWWWCCSS...............................",
    ".......SCCWWCCSS.................................",
    ".......SCCCCSS...................................",
    ".......SCCSS.....................................",
    ".......CSS......................................."
  ] };

  const header = { x: 18, y: 9, rows: [
    ".......................................D.....",
    ".....................................DDPDD...",
    "...................................DDPPtEED..",
    ".................................DDPPttREED..",
    "...............................DDPPttRRREEED.",
    ".............................DDPPttRRRRRREED.",
    "...........................DDPPttRRRRRRRREED.",
    ".........................DDPPttRRttRRRRRREEMD",
    ".......................DDPPttRRttRRRRRRRREMMD",
    ".....................DDPPttRRttRRRRRRRREEEMMD",
    "...................DDPPttRRttRRRRRRRREEEEMMMD",
    ".................DDPPttRRttRRRRRRRREEEEMMMMD.",
    "...............DDPPttRRRRRRRRRRRREEEEMMMMDD..",
    ".............DDPPttRRRRRRRRRRRREEEEMMMMDD....",
    "...........DDPPLLRRRRRRRRRRRREEEEMMMMDD......",
    ".........DDPPLLRRRRRRRRRRRREEEEMMMMDD........",
    ".......DDPPLLRRRRRRRRRRRREEEEMMMMDD..........",
    ".....DDPPLLRRRRRRRRRRRREEEEMMMMDD............",
    "...DDPPLLWRRRRRRRRRRREEEEMMMMDD..............",
    "..DPPLLWWRRRRRRRRRREEEEMMMMDD................",
    ".DDtLWWRRRRRRRRRREEEEMMMMDD..................",
    "DEERWRRRRRRRRRREEEEMMMMDD....................",
    "DEERRRRRRRRRREEEEMMMMDD......................",
    "DEEERRRRRRREEEEMMMMDD........................",
    ".DEERRRRREEEEMMMMDD..........................",
    ".DEERRREEEEMMMMDD............................",
    ".DEEREEEEMMMMDD..............................",
    ".DEMMEEMMMMDD................................",
    "..DMMMMMMDD..................................",
    "..DMMMMDD....................................",
    "..DMMDD......................................",
    "...DD........................................"
  ] };

  const rings = { x: 22, y: 9, rows: [
    ".......................qqqq.....",
    "......................qBBBSq....",
    ".....................qBAWCCBq...",
    ".....................qSCWWCCBq..",
    ".....................qASqqAWCBq.",
    ".....................qBSq.qCCBq.",
    "......................qq..qCABq.",
    "..........................qAABq.",
    "..........................qAABq.",
    ".........................qMSBSMq",
    "..qqqq...................qMBBBMq",
    ".qBBBSq...................qMMMq.",
    "qBAWCCBq...................qqq..",
    "qSCWWCCBq.......................",
    "qASqqAWCBq......................",
    "qBSq.qCCBq......................",
    ".qq..qCABq......................",
    ".....qAABq......................",
    ".....qAABq......................",
    "....qMSBSMq.....................",
    "....qMBBBMq.....................",
    ".....qMMMq......................",
    "......qqq......................."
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
    const curl = [0,1,2,4,7,10,12,13,13,12,10,7,4,2,1][frame % 36] || 0;
    paint(back);
    page.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if (color === ".") continue;
        const x = page.x + i, y = page.y + j;
        // 紙の傾きに沿って右下からの距離を測ります。
        const v = y - 29 + Math.floor((x - 19) / 2);
        const dx = 59 + Math.floor(v / 4) - x, dy = 40 - v;
        if (dx + dy < curl) continue;
        if (curl && dx <= curl && dy <= curl) {
          if (dx + dy <= curl + 1) color = "K";
          else if (dx === curl || dy === curl) color = "B";
          else color = dy > curl - 4 ? "W" : "A";
        }
        dot(x, y, color);
      }
    });
    paint(header);
    paint(rings);
    return canvas;
  };
})();
return calendar_iso;
},
function(){
const pin_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#bcf3ff", W: "#fffefd", R: "#ff3e4c", E: "#ce1839",
    M: "#951637", P: "#ff8c88", G: "#ff7473", Y: "#ffcebc",
    N: "#3078b6", U: "#6ecbff", F: "#ffac96", Z: "#531535",
    V: "#75213a", n: "#479bd9", L: "#96e5ff", X: "#b9163b",
    J: "#ef2a43", T: "#ff555b"
  };

  const marker = { x: 17, y: 11, rows: [
    ".................ZZZZZZZZZZ.....................",
    "..............ZZZRRRRRRRRRRZZZ..................",
    "............ZZRRRRRTTTTTTTTTTRZZ................",
    "..........ZZRRRRTTTTTTJJGGTTTEMTZZ..............",
    ".........ZRRRRTTTTTJJGGGGTTTTTTTEMZZ............",
    "........ZRRRTTTTTJJGGGGPPPPPPPTTTTEMZZ..........",
    ".......ZRRRTTTTJJGGPPPPPPPPPPPPPPPTTEMZ.........",
    "......ZJJJTTTTJJGPPPPFFFPPPPPPPPPPPPTEMZ........",
    ".....ZJJJJJJTJJGPPFFFFFTTTTTTTPPPPPPPPEMZ.......",
    "....ZJJJJJJJJJGPFFFWWTTTTTTTTTTTTTTTTTPEMZ......",
    "...ZJJJJJJJJJPPFWWWWTTTTTTTTTTTTTTTTRRRREMZ.....",
    "...ZJJJJJJJJPFFWWWWTTTTTEEEEETTTTTRRRRRRREMZ....",
    "..ZJJJJJJJJPFWWWWTTTTEEEEMMMEEEERRRRRRRRRREMZ...",
    "..ZEEJJJJJJFWWWWFTTEEMMZZZZZZJMMEERRRRRRRREMZ...",
    ".ZEEEEEJJJPFWWWWTEEMMZZ......ZEJMMEERRRRRRREMZ..",
    ".ZEEEEEEJJFWWWWTEEMZZ.........ZEEEMEERRRRRREMZ..",
    ".ZEEEEEJJPFWWWFEEMZ............ZEEEMEERRRRRREMZ.",
    "ZEEEEEEJJFWWWWTEMZ.............ZEEEEMERRRRRREMZ.",
    "ZEEEEEEJPPWWWTEEZ..............ZEEEEEPPRRRRREMZ.",
    "ZEEEEEJJPPPPPTEMZ...............ZEEEERPRRRRRREMZ",
    "ZXXEEEJJGPPPPTEMZ...............ZMMEERPRRRRRREMZ",
    "ZXXXXEJJGWWWTEEZ................ZMMMMEPPRRRRREMZ",
    "ZXXXXXJJGWWFREMZ................ZMMMMMRPRRRRREMZ",
    "ZXXXXXJJGYFGREMZ................ZMMMMMRPRRRRJEMZ",
    "ZXXXXXJJRRRRREMZ...............ZMMMMMMRPRRJJJEMZ",
    "ZXXXXXJJRRRRREEZ...............ZXXMMMMPPJJJJJEMZ",
    ".ZXXXXJJRRRRRREMZ..............ZXXXXMRPJJJJJJEMZ",
    "..ZXXXJJRRRRRREMZ.............ZXXXXXXRPJJJJJJEMZ",
    "..ZXXXXJJRRRRREEZ............ZXXXXXXXPPJJJJJEMZ.",
    "...ZVXXXJJRRRRRPRZ.........ZZXXXXXXXRPJJJJJEMZ..",
    "...ZVVMXJJRRRRRPPRZ......ZZXXXXXXXXRPPJJJJJEMZ..",
    "....ZVMMMJJRRTRRPPRZZZZZZXXXXXXXXXRPPJJJJJEMZ...",
    ".....ZVMMJJRRRTRRPPRRVVVVVVXXXXXRRPPJJJJEEEMZ...",
    ".....ZVVMMJJRRRTRRRPPRRMMMMMMXRRPPJJJJEEEEMZ....",
    "......ZVMMMRRRRRTRRRGGGPPRRRPPGGGJJEEEEEEMZ.....",
    "......ZVVMMRRRRRRTTJJJJGGGGGGGJJJEEEEEEEEMZ.....",
    ".......ZVMMMRRRJJJJTTJJJJJJJJJJEEEEEEEEEMZ......",
    "........ZVMMRRRJJJJJJTTJJJJJJEEEEEEEEEEEMZ......",
    "........ZVVMMRRRJJJJJJJTTJEEEEEEEEEEEXXXZ.......",
    ".........ZVMMMRRRJJJJJJJEEEEEEEEEEEEXXXZ........",
    "..........ZVMMRRRJJJJJEEEEEEEEEEEEEEXXXZ........",
    "..........ZVVMMRRRJJEEEEEEEEEEEEEEEXXXZ.........",
    "...........ZVMMMRRREEEEEEEEEEEEEEEXXXZ..........",
    "............ZVMMRRREEEEEEEEEEEEEEEXXXZ..........",
    "............ZVVMMRRREEEEEEEEEEEEEXXXZ...........",
    ".............ZVMMMRRREEEEEEEEEEEXXXZ............",
    "..............ZVMMRRREEEEEEEEEEEXXXZ............",
    "...............ZVMMRRREEEEEEEMMMMMZ.............",
    "...............ZVVMMRRREEEEEEMMMMZ..............",
    "................ZVMMMRRREEEEEMMMZ...............",
    ".................ZVMMRRREEEEEMMMZ...............",
    "..................ZVMMRRREEEXMMZ................",
    "...................ZVMMEEEMMMMZ.................",
    "....................ZVMMEEMMMZ..................",
    ".....................ZZMMEMMZ...................",
    ".......................ZZMMZ....................",
    ".........................ZZ....................."
  ] };

  const ripple = { x: 23, y: 57, rows: [
    ".............UUUUUUUUUUU.............",
    "........UUULLCCCCCCCCCCCLLUUU........",
    "......UWWCCCCCCCCCCCCCCCCCCCLLU......",
    "....UWWWWCC...............CCCCCLU....",
    "..UUWWW.......................CCLUU..",
    ".UUWW...........................CLUU.",
    ".UWW.............................CLU.",
    "UWW...............................CUU",
    "NUL...............................LUN",
    "NNL...............................LNN",
    ".NUL.............................LUN.",
    ".NNUL...........................LUNN.",
    "..NNnLL.......................WLnNN..",
    "....NnLLLLL...............WWWWWnN....",
    "......NnnLLLLLLLLLLLLLLLLWWWWWN......",
    "........NNNnnLLLLLLLLLLLnWNNN........",
    ".............NNNNNNNNNNN............."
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
    const lift = [0,0,-1,0,1,2,3,3,3,2,0,-1,0,1,0][t] || 0;
    const wave = (t + 22) % 32;
    const spread = [0,2,4,6,8,10,12,12,12,10,8,6,4,2][wave] || 0;
    const width = ripple.rows[0].length + spread;
    ripple.rows.forEach((row, j) => {
      for (let i = 0; i < width; i++) {
        let color = row[Math.floor((i + 0.5) * row.length / width)];
        if (color === ".") continue;
        if (wave > 6 && wave < 11 && color === "N") color = "U";
        dot(ripple.x - spread / 2 + i, ripple.y + j, color);
      }
    });
    paint(marker, 0, -lift);
    return canvas;
  };
})();
return pin_iso;
}
]);
