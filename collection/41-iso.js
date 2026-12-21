window.pixelBatch("41-iso",[
function(){
const alchemist_iso = (() => {
  // 調合師　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", s: "#f39964",
    a: "#202e63", c: "#c5d8ee", t: "#ffdab3", N: "#237942",
    U: "#4db349", L: "#adec55", Z: "#10959a", X: "#3bd7bf",
    T: "#ea9647", J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const coat = { x: 0, y: 22, rows: [
    ".......................KKKKK..........",
    "..............KKKKKKKKKaaaaaK.........",
    ".........KKKKKaaaaaaaaaaaaaaaK........",
    "........KaaaaaaaaaaaaaaaaCCCaaKK......",
    "........KaaaaaaaaaaaaCCCCCCCCCCCKK....",
    "........KaaaaaaaZCCCCCCCCCWWWCCCCCK...",
    ".......KaZZZZCCCCCCCCWWWWWWWWCCCCK....",
    "....KKKXKKKCCCCWWWWWWWWWWWWWCCjCCK....",
    "...KnnnnXXZKWWWWjWWWWWWWWWWWCjjjaaK...",
    "..KnnnnnnXXZKWjjjjWWWWWWWWWCjjjjjaK...",
    ".KnnnnnnnXXZZKjjjjjjWWWWWWWjjjJjjjK...",
    ".KnnnnnnnXXZZKJjjjjjjWWWWWCjjJJJjjaK..",
    "KXnnnnnnXXXZZZKOJjjjjjWWWWjjJJJJjjaK..",
    "KXnnnnnXXXXZZZKOOOJjjjjjWjjJJJJJJjjK..",
    "KZZZZZZZZZZZZaKOOOOOJjjjjjJJJJJJHHHHK.",
    "KZZZZZZZZZZZZaKOOOOOOOJjjJJJJJHHHHHHK.",
    "KZZZZZZZZZZZZaKHOOOOOOJJJJJJHHHHHHHHK.",
    "KGYYYYGGGGGGaKHHHHHOOOJJYGGGOHHHHjjaK.",
    "KGGGGGGJGGGGaKHHHHHHHHJYGHJGOHHjjJjaK.",
    "KaaaTTTTJJJaaKjHHHHHHHHGGHHGOjjJJJjjK.",
    ".KKTTTTOOJJJKJOjjjHHHHHOGGGGOJJJJJjjK.",
    ".KTTTTTTJOOJHKOOOOjjjHHHjjJJJJJJJJjjK.",
    ".KJTOTTJJJJJHKOOOOOOOjjjJJJJHHHJJJjjaK",
    "KJTJJJJJJJHJHjKOOOOOOJHHHHHTTTHJJJJjaK",
    ".KTJJJJJJJHHjKOOOOOHHHHTTTTJJJHJJJJjaK",
    ".KJJJHHHJJHHjKOOOOOHTTTJJJJJJJHJJJJjjK",
    "..KJJJJHHHjjKOOOOOOHJJJJGGJJJJHJJJJjjK",
    ".KaKHHHHjjjKJOOOOOOHJJJJJJJJJJHJJjjjjK",
    ".KaaKKKjKKKjJOOOOOOHJJJJJJJJHHHjjjjKK.",
    "KaaaZZaKaajjJOOOOJJHHHJJJJHHHHjjjKKHjK",
    "KaaaaaaaaajjJJJJJJJHHHHHHHHHjjjKKHHjK.",
    ".KKKKaaaaajjjjjJJJJJJJHHHHjjjKKHHjjK..",
    ".....KKKKKKKjjjjjjjJJJJjjjjKKHjjjjK...",
    "......KjOOOOKKKKjjjjjjjjjKKKKKKKKK....",
    "......KJOOOOOOJJKKKKjjjKK.............",
    ".....KJJJJJJJJJJJJHHKKK...............",
    "......KJJJJJJJJJJHHjK.................",
    ".......KJJJJJJJHHjjK..................",
    "........KjHHHHjjjjK...................",
    ".........KKKKKKKKK...................."
  ] };
  const arm = { x: 23, y: 26, rows: [
    ".......KK.................",
    "....KKKaaKKKK.............",
    "...KaaaaaZZaaKKKK.........",
    "..KaaaaZZZXXZZaaaKKK......",
    ".KaaaaZZZXXXXXZZZZaaKK....",
    ".KaaaaZZXXXXnnnXXZZZaaK...",
    ".KaaaZZZZXXXXXXnnnXZZZaK..",
    "KaaaaaZZZZXXXXXXXXXXZZZaK.",
    ".KaaaaZZZZZZXXXXXXXXXZZaK.",
    ".KaaaaaZZZZZZZXXXXXXZZZZK.",
    ".KaaaaaaaZZZZZZZZXXZZZZaaK",
    "..KaaaaaaaaZZZZZZZZZZZZaK.",
    "...KaaaaaaaaaaZZZZZZZZaaK.",
    "....KKaaaaaaaaaaaaZZaaaaK.",
    "......KKKaaaaaaaaaaaaaaK..",
    ".........KKKKaaaaaaaaaK...",
    ".............KKKKaaKKK....",
    ".................KK......."
  ] };
  const head = { x: -4, y: -3, rows: [
    ".........................KK................",
    ".................KKKKKKKKHHKKK.............",
    "..............KKKJOOOOJJHHHHHHKKKK.........",
    "............KKOOOOOOOOOHHHJJJJHHHHKK.......",
    "..........KKOOOOOOJJJJHHHJJJJJJJJJHHK......",
    ".........KOOOOOOJJJJJJJJJJJJJJOOJHHK.......",
    "........KOOOHHJJJJHJOOOJJJJOOOOJHHHKKKK....",
    ".......KOOOHJJJJHHOOOOOOOOOOOOJHHHHHHHHK...",
    "......KOOOOJJJHHOOOTTTOOOOOOOJJTTJJJJJK....",
    ".....KOOOOHJHHOOTGGGGOOOTTOOJTTOOJJJJHK....",
    "....KOOOOHJJOOOGGOOTTTTTOOOTTOOOJJOJHjK....",
    ".KKKKOOOHJJJOOGOOOTTOOOOOOOOOOJJOOJHHHK....",
    "KHHHOOOOJJJOOTOOOOOOJJJJJOOOJJOOJHHsHHjK...",
    "KHJJJHHHJJOOTOOOOOOJOOOOOOJJOOJJHHHsHHHK...",
    ".KHJJJJJJOOTOOOOOOJJJJJHJJOOJHHHHKKKKKHHK..",
    ".KHHJJJJOOTOOOOOOJJJJHHJJHHHHHHKYYYYGGKKK..",
    ".KHHHJJOOTOOOOOOJJJHHJHHHHHHHHKKGnnnnnGKKK.",
    "..KHHHOOTOOOOOJJJHHJHKKKKKHHHHKGWWnKKKnGKK.",
    "..KHJHHHJOOOOJJHHJJKYYYYGGKKtKKWWnKWWKnGKKK",
    "..KJHJJHHHHHHHHJJJKGGnnnnnGGKKGWWnKWWKnnGKK",
    "..KHJJJJHHJJJJJJHKGnWWnKKKnnGKGWWnKKKKnnGKK",
    "..KHJJHHHHHHHHHHKKGWWnKWWKnnGKKnnnKbbKnnGKK",
    "..KHHJJHHHHHHHGGKGnWWnKWWKnnnGKGnnnKKnnGKKK",
    "...KHHJJJJJJHKKKKGnWWnKKKKnnnGKGnnnnnnnGKK.",
    "...KHHHHJJJHHsKKKGnnnnKbbKnnnGKKGnnnnnGKKK.",
    "....KHHHHHHJssssKKGnnnnKKnnnGKKKKGOOOGKKK..",
    "....KHHHHHHssssssKGnnnnnnnnnGKtttKKKKKsK...",
    ".....KHHHHHssssssHKGGnnnnnGGKtttttttttsK...",
    "......KHHHHssssssPPKKGOOOGKKttttttttttsK...",
    ".......KHHHHHssssPPPPKKKKKttttttttttttsK...",
    "........KjjHHHHHsssstttttttttHHHHttttsK....",
    ".........KjjjjjjjsssstttttttttttttttsK.....",
    "..........KKjjjjjssssssttttttttttttsK......",
    "............KKjjjjssssssstttttttttsK.......",
    "..............KKKjjjsssssssssssssKK........",
    ".................KKKKKKKsssssKKKK..........",
    "........................KKKKK.............."
  ] };
  const flask = { x: 39, y: 14, rows: [
    "........KKKKKKK........",
    "......KKWWnnnWWKK......",
    ".....KWnAAAAAAAnWK.....",
    "....KnWWAAAAAAAAnnK....",
    "....KcWWAAAAAAAnnSK....",
    "....KAnnnnnnnnnAASK....",
    "....KAccnnnnnccSSSK....",
    ".....KcccccccAASSK.....",
    "......KAcccccAAAK......",
    "......KAAWWnnnnAK......",
    ".....KKAnWWnnnnAKK.....",
    "....KAnnnWWnnnnnnAK....",
    "...KAnnWnnnnnnnnnnAK...",
    "..KAnnWWWnnnnnnnnnnAK..",
    ".KAnnWWWnnnnnnnnnnnnAK.",
    ".KnnnWWWLLLLLLLLnnnnnK.",
    ".KnnWWWUUUUUUUUULLLnnK.",
    "KAnLWWWUUUUUUUUYYULLnAK",
    "KALLWWWUUUUUUUYYUULLLAK",
    "KAULWWWUUUUUUUUULLLLUAK",
    "KAUULWLUUUUUUUUULLLUUAK",
    "KAUUUnnLLLLLLLLLUUUUUAK",
    ".KNUUnnUUUUUUUUUUUUUNK.",
    ".KANUUUUUUUUYYUUUUUNAK.",
    ".KANNNUUUUUUUUUUUNNNAK.",
    "..KANNNNNUUUUUNNNNNAK..",
    "...KANNNNNNNNNNNNNAK...",
    "....KAANNNNNNNNNAAK....",
    ".....KKAAAAAAAAAKK.....",
    ".......KKKKKKKKK......."
  ] };
  const glove = { x: 32, y: 34, rows: [
    "..K....KKKKKK...",
    ".KGKKKKOOOOOOK..",
    "KGGGOTTTTTTTOOK.",
    "KYYGTTOOOOOOOHHK",
    "KYYGTHHOOOHHHHjK",
    ".KGGGTHHHHHHHHHK",
    ".KGGGOOHHHHHHJHK",
    ".KGGGOOOJJJJJHHK",
    ".KGGGJJJJJHHHjjK",
    "..KGJJJJJJHHjjK.",
    "...KHHHHHHjjjK..",
    "....KKKjjjKKK...",
    ".......KKK......"
  ] };
  const bubble = { x: 48, y: 7, rows: [
    ".NNN.",
    "NLWWN",
    "NLUUN",
    "NUUUN",
    ".NNN."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const lift = [0,0,0,1,2,3,4,5,5,5,5,5,5,5,5,5,5,5,5,4,3,2,1][t] || 0;
    paint(coat);
    paint(arm,0,-Math.round(lift/2));
    paint(head);
    paint(flask,0,-lift);
    paint(glove,0,-lift);
    for (const [start,dx] of [[7,-1],[12,3],[17,-2]]) {
      const age = t-start;
      if (age>=0 && age<11) {
        const x = dx+Math.round(1.5*Math.sin(age/2));
        if (age<8) paint(bubble,x,-age);
        else disc("U",50+x,9-age,1);
      }
    }
    return canvas;
  };
})();
return alchemist_iso;
},
function(){
const wisp_iso = (() => {
  // 鬼火　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", d: "#64ceff",
    n: "#bcf4ff", f: "#49266a"
  };
  const flame = { x: 0, y: -3, rows: [
    "..............a....................................",
    ".............afa...................................",
    ".............affa..................................",
    "............afffa..................................",
    "............affffa.................................",
    "............afgffa.................................",
    "...........affggffa..........................a.....",
    "...........affggffa.........................afa....",
    "..........afffgggffa........................afa....",
    "..........affggggffaa......................affa....",
    "..........affgggggfffaa....................affa....",
    "..........affgghggfffffaa.................afffa....",
    "..........affgghhggffffffaa...............afgffa...",
    "..........affgghhggggffffffaa............affgffa...",
    "..........affgghhhgggggffffffaa..........afggffa...",
    ".a........afgghhhhhggggggffffffa........affggffa...",
    "afa.......afgghhihhggggggggfffffa.......afgggffa...",
    "affa......afgghhhihhhggggggggfffa......affgggffa...",
    "afffa.....afggghhhihhhhggggggggffa....affgggffa....",
    "affffaa....afgghhhihhhhchhggggggffa..affggggffa....",
    "affffffa...afggghhhiihhcchhhgggggffaafffggggffa....",
    "affgffffa...afgghhhhhiiicchhhgggggggfffgghggffa....",
    ".afgggfffaa.aaggghhhhhhhccccccccgggggggghhggfa.....",
    ".affgggffffafgggghhhhhhcccccccccccccggghhhggfa.....",
    ".affggggfffggggggghhccccccdcccccccccccchhhgffa.....",
    ".affgggggggggggggghcccccccddcccccccccccchggfa......",
    ".affgghggggggggggcccccccccddccccccccccccccgga......",
    ".afffghhggggggggccccccccccdddccdcccccccccccgga.....",
    "..affghhhggggggccccccccccddddddddddddccccccccga....",
    "..affghhhggggbcccccccccdddddddddddddddddcccccgfa...",
    "...affhihhgghcccccccccdddddddddddddddddddcccccgfa..",
    "...affhiihhhbcccccccdddddddddddddddddddddddcccbfa..",
    "...afghiiihhcccccccddnddddddddddddddddddddddcccgfa.",
    "...afghiiihbccccccdnnddddddddddddddddddddddddccbfa.",
    "...afhhiiiibccccccnddddddddddddddddddddddddddccbfa.",
    "..afghhiiiiccccccdndddddddddddddddddddddddddddccgfa",
    "..afghiiiibccccccnddddddddddddddddddddddddddddccbfa",
    "..afghiiiibcccccdndddddddddddddddndddddddddddddcbfa",
    "..afghiiiibcccccnddddddddddddddddnnddddddddddddcbfa",
    "..afghiiiibcccccddddddddddddddddnnnddddddddddddcbfa",
    "..afghiiiibcccccddddddddddddddddnnnndddddddddddcbfa",
    "..afgghiiibcccccdddddddddddnnnnnnnnndddddddddddcbfa",
    "..affghiiibbccccddddddddnnnnnnnnnnnnnnnddddddddbbfa",
    "..affgghiiibccccdddddddnnnnnnnnnnnnnnnnndddddddbffa",
    "...afgghiiibcccccdddddnnnnnnnnnnnnnnnnnnndddddcbfa.",
    "...affgghiibbccccddddnnnnnnnnnnnnnnnnnnnnnddddbbfa.",
    "...affgghhiibcccccdddnnnnnnnnnnnnnnnnnnnnndddcbffa.",
    "....affgghiibbccccdddnnnnnnnnnnnnnnnnnnnnndddbbfa..",
    "....affgghhiibbccccdddnnnnnnnnnnnnnnnnnnndddbbffa..",
    ".....affgghiiibbccccdddnnnnnnnnnnnnnnnnndddbbffa...",
    "......affgggiiibbcccccddnnnnnnnnnnnnnnnddcbbffa....",
    ".......affggggiibbbccccddddnnnnnnnnnddddbbbffa.....",
    "........affggggginnbccccccdddddddddddcciibffa......",
    ".........afffggggiinnnbccccccccdccccbiibfffa.......",
    "..........affffggggiibnnbbbcccccbbbiibffffa........",
    "...........afffffggggiiibbbbbbiiiiigfffffa.........",
    "............aaffffffggggiiiiiigggffffffaa..........",
    "..............aafffffffffffffffffffffaa............",
    "................aaafffffffffffffffaaa..............",
    "...................aaaaaaaaaaaaaaa................."
  ] };
  const eyes = { x: 22, y: 26, rows: [
    "..................a...",
    "................aaaaa.",
    "................aWWWa.",
    "...............aaWWWaa",
    "...aaa.........aWWWWWa",
    "..aaWaa........aWWWWWa",
    ".aaWWWaa.......aWWWWWa",
    ".aWWWWWa.......aannWaa",
    "aaWWWWWaa.......annWa.",
    "aaWWWWWaa.......aaaaa.",
    "aaWWWWWaa.........a...",
    ".annnWWa..............",
    ".annnWaa..............",
    "..aaWaa...............",
    "...aaa................"
  ] };
  const ember = { x: -1, y: 24, rows: [
    "..f...",
    "..gf..",
    ".fhgf.",
    "fhihhf",
    "fhihgf",
    ".fggf.",
    "..ff.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 14, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const phase = t*Math.PI/18;
    const dx = Math.round(2*Math.cos(phase)), dy = Math.round(2*Math.sin(phase));
    each(flame,(x,y,c) => {
      const drift = Math.max(0,30-y)/6*Math.sin(y/7-2*phase);
      dot(x+dx+Math.round(drift),y+dy,c);
    });
    paint(eyes,dx,dy);
    paint(ember,dx-5,Math.round(4*Math.cos(phase)));
    paint(ember,dx+51,dy-10+Math.round(3*Math.sin(2*phase)));
    return canvas;
  };
})();
return wisp_iso;
},
function(){
const turtle_iso = (() => {
  // アオウミガメ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    b: "#2a56ae", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", l: "#cef58a", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", Q: "#0b5263"
  };
  const far = { x: 29, y: 4, rows: [
    ".................KKKK.......",
    "............KKKKKVVVVKK.....",
    "..........KKVVVVVVVVVVVKK...",
    ".........KVVVVVNUUNNNNNNVKK.",
    ".......KKVVVVUUUNNNNNNVVVVVK",
    ".....KKVVVVUUNNNNNNVVVVVKKK.",
    "....KVVVVUUNNNNNVVVVKKKK....",
    "...KVVVNUNNNNNVVVKKK........",
    "...KVVNNNNNNNNVVK...........",
    "..KVVNNNNNNNNVVVK...........",
    "..KVVNNNNNNNVVVK............",
    "..KVNNNNNNNVVVK.............",
    ".KVNNNNNNNNVVVK.............",
    ".KNNNNNNNNVVVK..............",
    "KVVVVVVVVVVVVK..............",
    "KVVVVVVVVVVVK...............",
    ".KKKKKVVVVVVK...............",
    "......KKKKKK................"
  ] };
  const body = { x: -1, y: 0, rows: [
    "...KK.................................................",
    "..KVVKKK..............................................",
    ".KUUVVVVKKK...........................................",
    "KVVUUUUVVVVKK.........................................",
    ".KVVUUUUUUVVVK........................................",
    ".KVVUUUUUUUUVVK.......................................",
    "..KVVUUUUUUUUVK.......................................",
    "..KVVVUUUUUUUUVK......................................",
    "...KVVVVUUUUUUVVK.....................................",
    "....KVVVVVVVUUUVVK.KKKKKKKKKKKKK......................",
    ".....KVVVVVVVVVVVKKHHHHHHHHHHHHHKKK...................",
    "......KKVVVVVVVVHHHHTTTTTTTTTTTTTHHKK.................",
    "........KVVVVVHHHTTTTTTTTTTTTTTTTTTTHKK...............",
    ".........KVVHHTTTTTTTTTTTTTTTTTTTTTTTTTK..............",
    "..........KHHTTTTTTTTTTTTTTTTTTTTTTTTTTTK.............",
    ".........KHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK...........",
    "........KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK..........",
    ".......KHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK..........",
    ".......KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK.........",
    "......KHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTNNTTTTK.........",
    ".....KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTNNNUUNNNTTK........",
    "...KKVVHTTTTTTTTTTTTTTTTTTTTTTTTTTNNUUUUUUUNNNKKK.....",
    "..KVVVNHTTTTTTTTTTTTTTTTTTTTTTTTTTNNUUUUUUUUUUNNNKK...",
    ".KVVNNNHTTTTTTTTTTTTTTTTTTTTTTTTTTNUUUUUUUUUUUUUNNNK..",
    ".KNNNNNHTTTTTTTTTTTTTTTTTTTTTTTTTNNNUUUUUUUUUUUUUUNNK.",
    "KVVVVVVHHTTTTTTTTTTTTTTTTTTTTTTIIINNUUUUUUUUUUUUUUNNK.",
    ".KKVVVVVHTTTTTTTTTTTTTTTTTTTTIIIIINNNNUUUUUUUUUUUUUNK.",
    "...KKKVVHHTTTTTIIIIIIIIIIIIIIIIIIINNNNNNUUUUUUUUUUNNNK",
    "......KKKHTTTTTTIIIIIIIIIIIIIIIIIIINNNNNNNNUUUUUUUNNK.",
    ".........KHHTTTTTIIIIIIIIIIIIIIIIIIIINNNNNNNNNUUNNNNK.",
    "..........KHHTTTTTIIIIIIIIIIIIIIIIIIIIIINNNNNNNNNNNNK.",
    "...........KHHTTTTTTIIIIIIIIIIIIIIIIIIIKKKKNNNNNNNNK..",
    "............KKHHHTTTTIIIIIIIIIIIIIIIIIK....KKKNNKKK...",
    "..............KKHHHHTTTTIIIIIIIITHHKKK........KK......",
    "................KKKHHHHHHHHHHHHHKKK...................",
    "...................KKKKKKKKKKKKK......................"
  ] };
  const shell = { x: 1, y: 0, rows: [
    "...............KKKKKKKKKKKKK...............",
    "............KKKQULUUUUUUUUUQKKK............",
    "..........KKQUQVLUUUUUUUUUUVQVQKK..........",
    "........KKQUUUVUUUUUUUUUUNNNVULUQKK........",
    ".......KVUUUUUUVUUUUUUUNNNNVVLUUUUVK.......",
    "......KVUUUUUUUVVNUUNNNNNNNVULUUUUUVK......",
    ".....KUUUllllNNNVVVVVVVVVNVVLUUUUUUULK.....",
    "....KUUUlUUNNNNVLLLLLLUUUVVUUUUUUUUUULK....",
    "..KKUNUlNNNNNNNVLUUUUUUUUNQVUUUUUUUNNNLKK..",
    ".KVUVNNlNNNNNNVLUUUUUUUUUUVVVNUUNNNNNNNLVK.",
    ".KVVQVlNNNNNNVVLUUUUUUUUUUNQVNNNNNNNNNVVVK.",
    ".KUUQlVVVVVVVVLUUUUUUUUUUUUVQVNNNNNNNVQLLK.",
    "KVUQQQVVVVVVVVLUUUUUUUUUUUUNQVVVVVVVVVQQLVK",
    "KVUQQVLLLLLUVUUUUUUUUUUUUNNNVQVVVVVVVQQQLVK",
    "KVUQQULUUUUUUVUUUUUUUUNNNNNVVVVVVVVVQQQQLVK",
    "KVVQVLUUUUUUUVNNUUUNNNNNNNNVLLLLLUUUVQQQVVK",
    "KVUVULUUUUUUUUVNNNNNNNNNNNVLUUUUUUUUUQQQLVK",
    "KVUULUUUUUUUUUVNNNNNNNNNNNVUUUUUUUUUUVQLLVK",
    "KVUUUUUUUUUUUNNVNNNNNNNNNVLUUUUUUUUUUUVLLVK",
    "KVUUUUUUUUUNNNNVVVVVVVVVVVUUUUUUUUUUUUVLLVK",
    "KVVVVNUUNNNNNNNVVVVVVVVVVVUUUUUUUUUUNNVVVVK",
    ".KVUUUNNNNNNNNVULUUUUUUUUUVUUUUUUNNNNLLLVK.",
    ".KVVUUUNNNNNNVVLUUUUUUUUUUVUUUNNNNNNLLLVVK.",
    "..KVVUULVVVVVVUUUUUUUUUUNNNVNNNNNNNLLLVVK..",
    "...KVVULVVVVVQVUUUUUUUNNNNVNNNNNNNVLLVVK...",
    "....KVVVLLQQQQVVNUUNNNNNNNVVVVVVQLLVVVK....",
    ".....KVVVLLLQQQVNNNNNNNNNVQVVVQLLLVVVK.....",
    "......KVVVVLLLVQVNNNNNNNVQQQVLLLVVVVK......",
    ".......KVVVVVVNNNNNNNVNNNNNNNVVVVVVK.......",
    "........KKVVVVVVVNNNNVNNNNVVVVVVVKK........",
    "..........KKVVVVVVVVVVVVVVVVVVVKK..........",
    "............KKKVVVVVVVVVVVVVKKK............",
    "...............KKKKKKKKKKKKK..............."
  ] };
  const head = { x: 37, y: 15, rows: [
    "..........KKKKK...........",
    ".......KKKUUUUUKKK........",
    ".....KKULLLLLLLUUUKK......",
    "....KULLLLLLLLULLNUUK.....",
    "...KULLLLLLLLLLUNNNUUK....",
    "..KULNNULLLLLLLUUNUUUNK...",
    "..KLNNNULLKKKLLUUUUUKKK...",
    ".KULUNULLKKWWKUUUUUKKWKK..",
    ".KULLLLLLKKWWKUUUUUKKKKK..",
    "KUULLLLLLKKKKKUNNUUKVVKVK.",
    "KUUULLLLLKbbbKNNNNNNKKNVK.",
    "KUUUUUUUUUKKKNNVNNVNNNNNK.",
    "KUUUUUUPPPPIIINNNNNNNIIIK.",
    "KUUUUIIIIIIIIIIIIIIIIIIIK.",
    ".KUUUUIFFFFFFFHHFFIIHHHINK",
    ".KUUUUUIFFFFFFFFHHHHFFIINK",
    "..KUUUNIIIFFFFFFFFFFFIIINK",
    "..KNNNNNIIIFFFFFFFFFFIINK.",
    "...KNNNNNNIIIFFFFFFFIINK..",
    "....KVNNNNNNIIIIIIIIINK...",
    ".....KKVVVNNNNIIIINNNK....",
    ".......KKKVVNNNNNKKKK.....",
    "..........KKKKKKK........."
  ] };
  const paddle = { x: 12, y: 24, rows: [
    ".....................KKK......",
    "...................KKVVVKK....",
    ".................KKVVNUVVVKK..",
    "...............KKVVNUUUUVVVVK.",
    "..............KVVNUULLUUUNVVK.",
    "..............KVULLLUUUUUUNVVK",
    ".............KVVULUUUUVUUNNVVK",
    ".............KVUNUUUUUNNNNNVVK",
    ".............KVULNNUNNVNNNNVVK",
    "............KVNLUUUNUVNNNNNVK.",
    "............KVULVUUUUVVNNNVVK.",
    "...........KVVLUUVVUNNNVVVVK..",
    "...........KVUUUUUUVVNNNNVVK..",
    "..........KVVUUUUUUNVNNNVVK...",
    "..........KVUUUUUNNNVNNVVVK...",
    ".........KVVUUUNNNNVNNNVVK....",
    "........KVVUUNNNNNNVNNVVVK....",
    ".......KVVUUNNNNNVVNNVVVK.....",
    ".......KVUUNNNNVVNNNVVKK......",
    ".....KKVNUNNNVVNNNVVVK........",
    "....KVVNUNNNNNNNVVVKK.........",
    "..KKVVNNNNNNNNVVVVK...........",
    ".KVVNNNNNNVVVVVVKK............",
    "KVVNNNVVVVVVVKKK..............",
    ".KVVVVVKKKKKK.................",
    "..KKKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const solid = (a,b) => !".K".includes(sample(a,b));
    for (let b = v-ry; b <= v+ry; b++) {
      for (let a = u-rx; a <= u+rx; a++) {
        let color = sample(a,b);
        if (outline && (color === "." || color === "K")) {
          color = solid(a+1,b)||solid(a-1,b)||solid(a,b-1)||solid(a,b+1) ? "K" : ".";
        }
        if (color !== ".") dot(cx+a+dx,cy+b+dy,color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const phase = t*Math.PI/20;
    const dx = Math.round(1.5*Math.sin(phase)), dy = Math.round(Math.cos(phase));
    turn(far,34,17,-.36*Math.sin(phase+.6)*180/Math.PI,dx,dy,true);
    paint(body,dx,dy);
    paint(shell,dx,dy);
    paint(head,dx,dy);
    turn(paddle,33,30,(.48*Math.sin(phase)-.08)*180/Math.PI,dx,dy,true);
    return canvas;
  };
})();
return turtle_iso;
},
function(){
const gauntlet_iso = (() => {
  // 鋼のこて　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    J: "#aa5128", j: "#482333"
  };
  const cuff = { x: -1, y: 28, rows: [
    ".........KKK...........................",
    "........KjjJKK.........................",
    "........KjJJJJKK.......................",
    ".......KjjJJJJJJKKK....................",
    ".......KjJJOJJJJJJjKKK.................",
    "......KjjJOOOJJJJJJJjjKKK..............",
    "......KjJJOOOOJJJJJJJJjjjKK............",
    ".....KjjJOOOOOOJJJJJJJJHjjjKKK.........",
    ".....KjJJOOOOOOOJJJJJJJJHHjjjjKK.......",
    "....KjjJOOOOOOOJJJJJJJJJJHHHjjjjK......",
    "....KjJOOOOOOOOJJJJJJJJJJJHHHHjjjK.....",
    "...KOOJOOOYOOOJJJJJJJJJJJJJJHHHHjK.....",
    "..KjjjOOOOYYYJJJJJJJJJJJJJJJJHHHjjK....",
    "..KjjjjjOYOOOYYJJJJJJJJJJJJJJJHHHjK....",
    ".KjjjjjjjYOHOOOYYJJJJJJJJJJJJJJHHjjK...",
    ".KjjjjjjYOGHHHOOOYYJJJJJJJJJJJJJHHjK...",
    "KjjjjjjjYOHGGHHHOOOYYJJJJJJJJJJJHHjjK..",
    "KjjjjjjYOOHHHGGHHHOYJJJJJJJJJJJHHHHjK..",
    "KjJJjjjYOHHHHHHHHOOYJJJJJJJJJJJHHHHjjK.",
    "KHGGJJYYOOHHHHHHHOYjOOJJJJJJJJHHHHHHjK.",
    "KjjHGGJOYYOOHHHHOOYjjjOOJJJJJJHHHGHHjjK",
    "KjjjjHGGJOYYYOHOOYjjjjjjOOJJJHHHGHHjjjK",
    "KjjjjjjHGGJOOYYOOYjjjjjjjjOOJHHGHHjjjK.",
    ".KKjjjjjjHGGJOOYYjjjjjjjjjjjOOHGHHjjK..",
    "...KKjjjjjjHGGJOjjjjjjjjjjjjjHGHHjjK...",
    ".....KKjjjjjjHGGJJjjjjjjjjjjHGHHjjjK...",
    ".......KKjjjjjjHGGJJjjjjjjjjGHHjjjK....",
    ".........KKjjjjjjHGGJJjjjjjGHHjjjK.....",
    "...........KKjjjjjjHGGJJjjHGHjjjK......",
    ".............KKjjjjjjHGGJHGHHjjK.......",
    "...............KKjjjjjjHGHHHjjK........",
    ".................KKjjjjjjHHjjjK........",
    "...................KKjjjjHjjjK.........",
    ".....................KKjjHjjK..........",
    ".......................KKjjK...........",
    ".........................KK............"
  ] };
  const palm = { x: 5, y: 12, rows: [
    "...........KK..............................",
    "..........KDDKKK...........................",
    ".........KDDDDDDKKK........................",
    ".........KDDDDDDDDDKK......................",
    "........KDDBAASDDDDDDKKK...................",
    "........KDBAAAAASDDDDDDDKKK................",
    ".......KDDBAAAAAAASSDDDDDDDKKK.............",
    "......KDDBAACAAAAAAAASDDDDDDDDKK...........",
    "......KDBAACCCCAAAAAAAASSDDDDDDDK..........",
    ".....KDDBACWWCCCCAAAAAAAAASSDDDDDK.........",
    ".....KDBACWCCWWCCCCAAAAAAAAASSDDDDK........",
    "....KDDACWCCCCCWWCAAAAAAAAAAAASSDDDK.......",
    "....KDAAWCCCCCCCCAAAAAAAAAAAAAAABDDDK......",
    "...KDBAWCCCCCCCCCAAAAAAAAAAAAAAASDDDDK.....",
    "..KDDAWCCCCCCCCCAAAAAAAAAAAAAAAAABDDDK.....",
    "..KDAWCCCCCCCCCAAAAAAAAAAAAAAAAAABBDDDK....",
    ".KDBWCCCCCCCCCAAAAAAAAAAAAAAAAAAAABBDDDK...",
    ".KDAACCCYGOCCCAAAAAAAAAAAAAAAAAAAABBDDDDK..",
    "KDSSAAAYGGHCCAAAADGDAAAAAAAAAAAAAABBBDDDDK.",
    "KDDSSAAAOHCCCAAADGYYDAAAAAAAAAAAAAABBBDDDDK",
    ".KCSSAAAAACCCCCDGbbGGDAAAAAAAAAAAAABBBDDDDK",
    ".KDCDSAAAAACCCDGGbbGODAAAAAAAAAAAASBBBBDDK.",
    "..KDCCSSAAAACCCDOGGOOAAAAAAAAAAASSBBBBBDDK.",
    "..KDDSCSSSSAAACCDOODCAAAAAAAAAASSSBDBBDDK..",
    "..KDDSSCCSSSSSACCDDCCCCAAAAAASSSSBDBBBDDK..",
    "...KDDBSSCCSSSSSACCCCCCCCAASSSSSBDBBBDDK...",
    "...KDDBBBSSCCSSSSSCCCCCCAASSSSSBDBBBBDDK...",
    "....KDDBBBBBSCCSSSSSCCAASSSSSSSDBBBBDDK....",
    "....KDDDDBBBBBBCCSSSSSSSSSSSSCDBBBBDDDK....",
    ".....KDDDDDBBBBBDCCSSSSSSSSSCBBBBBDDDK.....",
    "......KKDDDDDBBBBBDCCSSSSSCCBBBBBDDDK......",
    "........KKDDDDDBBBBBDCCSSCDSBBBBDDDK.......",
    "..........KKDDDDDBBBBBDCCDSBBBBDDDK........",
    "............KKDDDDDBBBBBDBBBBDDDDK.........",
    "..............KKDDDDDBBBBBBBDDDDK..........",
    "................KKDDDDDBBBBDDDDK...........",
    "..................KKDDDDDBDDDDK............",
    "....................KKDDDDDDDK.............",
    "......................KKDDDDK..............",
    "........................KKDK...............",
    "..........................K................"
  ] };
  const open = { x: 10, y: -1, rows: [
    "......................KKK.................",
    "............KKK......KBBBK................",
    "...........KBBBK....KCWWWBK...............",
    "..........KCWWWBK..KCWCAABBK..............",
    ".........KCWCAABBKKACCCAABBK..............",
    "........KCCCAAABBKKCCCAAABBK..KKK.........",
    ".......KACCCAAABBKACCCAABBDK.KBBBK........",
    ".......KKKKAAABBDKCCCAAABBDKKCWWWBK.......",
    "......KKBBBKABBDKAKKKAABBDKKCWCAABBK......",
    ".....KKCWWWBKBBDKKBBBKABBDKCCCAAABBK......",
    ".....KCWCAABBKDKKCWWWBKBDKKCCCAAABBK......",
    "....KDCCCAABBDKKCWCAABBKDKCCCAAABBDK......",
    "....KKKKKKABBDKACCCAABBDKACCCAAABBDK......",
    "...KKBBBBBKBBKDCCCAAABBKAKKKAAABBDK.KKK...",
    "...KACWWWBBKDKACCCAABBDKKBBBKABBDDKKBBBK..",
    "..KACWCAABBKKDCCCAAABBKKCWWWBKBDDKKCWWWBK.",
    ".KACCCAAABBDKKKKKKABBDKCWCAABBKDKKCWCAABBK",
    ".KACCCAAABBKKBBBBBKBBKDCCCAABBDKKCCCAAABBK",
    "KDCCCAAAABBKACWWWBBKDKCCCAAABBDKACCCAAABBK",
    "KDASAAAABBKACWCAABBKKDCCCAAABBDKKKKAAABBDK",
    "KDAASSABBKACCCAAABBDKKKKKKABBDKKBBBKABBDDK",
    ".KDBBBSSDKACCCAAABBKKBBBBBKBBKKCWWWBKBBDK.",
    ".KDDDDDDKDCCCAAAABBKACWWWBBKDKCWCAABBKDK..",
    "..KKDDDKKDASAAAABBKACWCAABBKKDCCCAABBDKK..",
    "....KKK.KDAASSABBKACCCAAABBDKKKKKKABBDK...",
    ".........KDBBBSSDKACCCAAABBKKBBBBBKBBDK...",
    ".........KDDDDDDKDCCCAAAABBKACWWWBBKDDK...",
    "..........KKDDDKKDASAAAABBKACWCAABBKDK....",
    "............KKK.KDAASSABBKACCCAAABBDKK....",
    ".................KDBBBSSDKACCCAAABBDK.....",
    ".................KDDDDDDKDCCCAAAABBDK.....",
    "..................KKDDDKKDASAAAABBDK......",
    "....................KKK.KDAASSABBDDK......",
    ".........................KDBBBSSDDK.......",
    ".........................KDDDDDDDK........",
    "..........................KKDDDKK.........",
    "............................KKK..........."
  ] };
  const bend = { x: 10, y: 5, rows: [
    "......................KKK.................",
    "........KKKKKK......KKBBBK................",
    ".......KBBBBBBK...KKBCWWWBK...............",
    "......KAKKKWWWBK.KBACWCAABBK..............",
    ".....KAKBBBKAABBKAKKKCAAABBK..............",
    ".....KKCWWWBKABKAKBBBKAAABBDKKKK..........",
    "....KKKKKKABBKBKKCWWWBKABBDKKBBBK.........",
    "....KBBBBBKBBDKKCWCAABBKBKKBCWWWBK........",
    "...KACWWWBBKBDKCCCAAABBDKBACWCAABBK.......",
    "..KACWCAABBKDKDCCCAAABBKAKKKCAAABBK.......",
    ".KACCCAAABBDKKKKKKAABBKAKBBBKAAABBDK......",
    ".KACCCAAABBDKBBBBBKABBKKCWWWBKABBDK.......",
    "KDCCCAAAABBKACWWWBBKBKKCWCAABBKBDDK.......",
    "KDASAAAABBKACWCAABBKDKCCCAAABBDKKKKKKK....",
    "KDAASSABBKACCCAAABBDKKKKKKAABBDKBBBBBBK...",
    ".KDBBBSSDKACCCAAABBDKBBBBBKBBDKAKKKWWWBK..",
    ".KDDDDDDKDCCCAAAABBKACWWWBBKBKAKBBBKAABBK.",
    "..KKDDDKKDASAAAABBKACWCAABBKDKKCWWWBKABBK.",
    "....KKK.KDAASSABBKACCCAAABBDKKKKKKABBKBBDK",
    ".........KDBBBSSDKACCCAAABBDKBBBBBKBBDKDK.",
    ".........KDDDDDDKDCCCAAAABBKACWWWBBKBDKDK.",
    "..........KKDDDKKDASAAAABBKACWCAABBKDDKK..",
    "............KKK.KDAASSABBKACCCAAABBDKKK...",
    ".................KDBBBSSDKACCCAAABBDKK....",
    ".................KDDDDDDKDCCCAAAABBDK.....",
    "..................KKDDDKKDASAAAABBDK......",
    "....................KKK.KDAASSABBDDK......",
    ".........................KDBBBSSDDK.......",
    ".........................KDDDDDDDK........",
    "..........................KKDDDKK.........",
    "............................KKK..........."
  ] };
  const closed = { x: 10, y: 9, rows: [
    "..........KKK...........................",
    "........KKKBBK..........................",
    ".....KKKKKBKWBK...KKK...................",
    "....KBBBBBKBKBBK.KBBBK..................",
    "...KACWWWBBKBKBKKCWWWBK.................",
    "..KACWCAABBKBDKKCWCAABBK................",
    ".KACCCAAABBDKKKKKKAAABBDK...............",
    ".KACCCAAABBDKBBBBBKAABBDKKKK............",
    "KDCCCAAAABBKACWWWBBKBBDDKBBBK...........",
    "KDASAAAABBKACWCAABBKBDDKCWWWBK..........",
    "KDAASSABBKACCCAAABBDKKKKKKAABBK.........",
    ".KDBBBSSDKACCCAAABBDKBBBBBKABBDK........",
    ".KDDDDDDKDCCCAAAABBKACWWWBBKBBDK..KKK...",
    "..KKDDDKKDASAAAABBKACWCAABBKBDDKKKKBBK..",
    "....KKK.KDAASSABBKACCCAAABBDKKKKKKBKWBK.",
    ".........KDBBBSSDKACCCAAABBDKBBBBBKBKBBK",
    ".........KDDDDDDKDCCCAAAABBKACWWWBBKBKBK",
    "..........KKDDDKKDASAAAABBKACWCAABBKBDKK",
    "............KKK.KDAASSABBKACCCAAABBDKDKK",
    ".................KDBBBSSDKACCCAAABBDKDKK",
    ".................KDDDDDDKDCCCAAAABBDKKK.",
    "..................KKDDDKKDASAAAABBDKKK..",
    "....................KKK.KDAASSABBDDKK...",
    ".........................KDBBBSSDDK.....",
    ".........................KDDDDDDDK......",
    "..........................KKDDDKK.......",
    "............................KKK........."
  ] };
  const thumb = { x: 29, y: 24, rows: [
    ".........................KKK....",
    ".......................KKBBBK...",
    "......................KBAAABBK..",
    ".....................KAACWWWBBK.",
    "...................KKAACWCAAABBK",
    "..................KBACCCCAAAABBK",
    "..............KKKKAACCCCAAAAABBK",
    "............KKBBBBKKCCCAAAAABBDK",
    ".........KKKBAAAABBBKAAAAAABBDDK",
    ".......KKBBAAAAAAABBBKAAAABBDDK.",
    ".....KKBAAAAAWCWWWABBKAABBBDDK..",
    "...KKBAAAAAWWCWCAAAABBKBBDDDK...",
    "..KBAAAAAWWCCCCAAAAABBKBDDKK....",
    ".KBAAAAWWCCCCCAAAAAABBKDDK......",
    ".KAAAACCCCCCAAAAAAABBDKDK.......",
    "KAAACCCCCCAAAAAAAABBBDKK........",
    "KAACCCCCAAAAAAAAABBBDK..........",
    "KAAASCAAAAAAASABBBDDDK..........",
    "KDAAASSAAAASSBBBDDDKK...........",
    "KDBASSASSSSBBBDDDKK.............",
    ".KDBAASSSBBDDDDKK...............",
    ".KDDDBBBBDDDKKK.................",
    "..KKDDDDDDKK....................",
    "....KKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 36;
    const grip = [0,0,0,0,0,1,1,2,2,2,2,2,2,2,2,2,2,2,1,1][t] || 0;
    paint(cuff);
    paint(palm);
    paint([open,bend,closed][grip]);
    paint(thumb,-3*grip,grip);
    return canvas;
  };
})();
return gauntlet_iso;
},
function(){
const coffee_iso = (() => {
  // カプチーノ　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#ca7026", H: "#733828",
    c: "#c5d8ee", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const handle = { x: 35, y: 15, rows: [
    "...............K.............",
    "..........KKKKKAKKKKK........",
    "........KKAAAWWWWWWWAK.......",
    "......KKSAAWWWWWWWWWWWKK.....",
    ".....KSAAWWWWWWWWWWWWWWWK....",
    "....KSAAWWWWWWWWWWWWWWWWWK...",
    "...KSAAWWWWWWWSSSSSWWWWWWWK..",
    "..KSSACWWWWWSSSSAAASSWWWWWCK.",
    "..KSAAWWWWWSSSKKKKKAASWWWWWK.",
    ".KSSACWWWWSSKK.....KKAAWWWWCK",
    ".KSAACWWWWSK.........KAWWWWCK",
    "KSSAACWWWSSK.........KAAWWWCK",
    "KSSAACWWWSK...........KAWWWCK",
    "KSSAACWWWSK...........KAWWWCK",
    "KSSAACWWWSK...........KAAWWCK",
    "KSSAACCWWSK...........KAWWCCK",
    "KSSAAACWWWK...........KAWWCAK",
    "KSSSAACCWWSK.........KAAWCCSK",
    ".KSSAAACCWWK.........KAWCCAK.",
    ".KSSSAAACCCWKK.....KKAACCASK.",
    "..KSSAAAACCCCWKKKKKAACCCAAK..",
    "..KSSSAAAAACCCCCAAACCCAAASK..",
    "...KSSSAAAAAACCCCCCCAAAASK...",
    "....KSSSSAAAAAAAAAAAAASSK....",
    ".....KSSSSAAAAAAAAAAASSK.....",
    "......KKSSSSSSSASSSSSKK......",
    "........KKSSSSSSSSSKK........",
    "..........KKKKKKKKK.........."
  ] };
  const cup = { x: -1, y: 4, rows: [
    ".....................KKKKKKKKK.....................",
    "...............KKKKKKWWWWWWWWWKKKKKK...............",
    "............KKKWWWWWWWWWWWWWWWWWWWWWKKK............",
    "..........KKWWWWWWWWAAAAAAAAAAAWWWWWWWWKK..........",
    "........KKWWWWWAAAAAAAAAAAAAAAAAAAAAWWWWWKK........",
    "......KKWWWWAAAAAAHHHHHHHHHHHHHHHAAAAAAWWWWKK......",
    ".....KWWWWAAAAHHHHHHHHHHHHHHHHHHHHHHHAAAAWWWWK.....",
    "....KWWWAAAHHHHHHHJJJOOOOOOOOOJJJHHHHHHHAAAWWWK....",
    "...KWWAAAHHHHHJJOOIIOOOOOOOOOOOOOOOJJHHHHHAAAWWK...",
    "..KWWAAAHHHJJOOIIIOOOOOOOOOOOOOOOOOOOOJJHHHAAAWWK..",
    ".KWWAAAHHJJOIIIOOIIIIIOOOOOOOIIIIIOOOOOOJJHHAAAWWK.",
    ".KWWAAHHJJIIOOIIIFFFFFFIOOOIFFFFFFIIIOOOOJJHHAAWWK.",
    "KWWAAHHJTIOOOIIFFFTTTTFFOOOFFTTTTTFFIIOOOOTJHHAAWWK",
    "KWWAAHJTOIOOIIFFTTFFFFTFOOOFFFFFFFTFFIIOOOOTJHAAWWK",
    "KWWAHJJTIOOOIIFFFFFFFFFTFOOFFFFFFFFTFIIOOOOTJJHAWWK",
    "KWWAHJTIOOOOIIFFFWFFFFFFFOFFFFFFWFFFFIIOOOOTTJHAWWK",
    "KWWAHJTTOOOOOIIFFFWWFFFFFOFFFFWWFFFFIIOOOOOTTJHAWWK",
    "KCWWAJTTOOOOOOIIIFFFWWFFFOFFWWFFFFIIIOOOOOOTTJAWWCK",
    "KSWWAJJTTOOOOOOOOIIIFFWWFOWWFFFFIIIOOOOOOOTTJJAWWSK",
    ".KCWWAJTTTOOOOOOOOOIIFFFWWFFFFFIIIOOOOOOITTTJAWWCK.",
    ".KSCWWAJTTTOOOOOOOOOOIIFFFFFFFIIOOOOOOIITTTJAWWCSK.",
    ".KCSCWWWJJTTTIIOOOOOOOIIFFFFIIIOOOOOIITTTJJWWWCSBK.",
    ".KCCSCWWWJJJTTTIIIOOOOOOIIFIIOOOOIIITTTJJJWWWCSBBK.",
    ".KCCcSCCWWWJJJTTTTIIIIIOOOIOOIIIITTTTJJJWWWCCSBBBK.",
    ".KCCccSSCCWWWWJJJJTTTTTIIIIIITTTTJJJJWWWWCCSSBBBBK.",
    ".KCCcccSSSCCWWWWWWJJJJJJJJJJJJJJJWWWWWWCCSSSSBBBBK.",
    ".KACCcccWSSSCWWWWWWWWWWWWWWWWWWWWWWWCCCSSSSSBBBBBK.",
    "..KCCccccWWWSSSCWWWWWWWWWWWWWWWWWCCCSSSAAASSBBBBK..",
    "..KCCccccWWWWWWSSSSSSWWWWWWWCCSSSSSSCCAAASSSBBBBK..",
    "..KACCcccWWWWWWWWWWWSSSSSSSSSSScccCCCCAAASSBBBBBK..",
    "..KACCccccWWWWWWWWWWWWWWWWWWWcccccCCCCAAASSBBBBBK..",
    "...KCCCcWWWWWWWWWWWWWWWWWWWWWcccccCCCCAAASSBBBBK...",
    "...KCCCcWWcWWWWWWWWWWWWWWWWWccccccCCCCAASSBBBBBK...",
    "...KACCcWWcWWWWWWWWWWWWWWWWWcccccCCCCAAASSBBBBBK...",
    "....KCCCWWccWWWWWWWWWWWWWWWccccccCCCAAASSCBBBBK....",
    "....KACCWWcccWWWWWWWWWWWWWWcccccCCCCAAASSCBBBBK....",
    ".....KCCCWcccWWWWWWWWWWWWcccccccCCCCAAASCBBBBK.....",
    ".....KACCcWcccWWWWWWWWWWWcccccccCCCCAAASCBBBAK.....",
    "......KCCCcWcccWWWWWWWWWWccccccCCCCCAASCSBBAK......",
    "......KACCCWccccWWWWWWcWWccccccCCCCAAACSBBABK......",
    ".......KACCcWccccWWWWWccccccccCCCCAAACSBBBAK.......",
    ".......KACCCcWcccccWWWccccccccCCCCACCSSBBABK.......",
    "........KACCccWWcccccWccccccccCCCCCASSBBABK........",
    ".........KACCcccWWccccccccccCCCCCCAASSBABK.........",
    "..........KCCcccccccccccccccCCCCCAASSBBBK..........",
    "..........KACCccccccccccccccCCCCAAASSBBBK..........",
    "..........KCACccccccccccccccCCCAAASSBBBCK..........",
    "..........KACCCcccccccccccCCCCCAASSSBCCBK..........",
    "..........KSASSCccccccccccCCCCCAASSCSSBBK..........",
    "..........KSSCCCSSCCCcccccCCCCCCSSSCCSBBK..........",
    "...........KSACCCCCSSSSSSSSSSSSSCCCSSBBK...........",
    "............KAAACCCCCCCCCCCCCCCCAAABBBK............",
    ".............KAAAAAACCCCCCCCCCASSSBBBK.............",
    "..............KKAAAAAAAAAAAAAASSSSBKK..............",
    "................KKKKAAAAAAAAAASKKKK................",
    "....................KKKKKKKKKKK...................."
  ] };
  const steam = { x: 16, y: 0, rows: [
    "..CC",
    ".CW.",
    "CW..",
    "WW..",
    "CW..",
    ".WC.",
    "..WW",
    "..WW",
    ".WC.",
    "WW.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    paint(handle);
    paint(cup);
    for (const [x,delay] of [[0,0],[11,16]]) {
      const age = (t+delay)%32;
      each(steam,(u,y,c,i,j) => {
        if (j<8-age || j>30-age) return;
        const wave = Math.round(1.6*Math.sin((age+j*2)*Math.PI/16));
        dot(u+x+wave,j+4-Math.floor(age/3),c);
      });
    }
    return canvas;
  };
})();
return coffee_iso;
},
function(){
const piano_iso = (() => {
  // アップライトピアノ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", J: "#aa5128",
    j: "#482333"
  };
  const cabinet = { x: 2, y: -3, rows: [
    "................................................K................",
    "..............................................KKjKK..............",
    "............................................KKjjJjjKK............",
    "..........................................KKjjJJJJJjjKK..........",
    "........................................KKjjJJJJJJJJJjjKK........",
    "......................................KKjjJJJJOJJJJJJJJjjKK......",
    "....................................KKjjJJJJOOJJJJJJJJJJJjjK.....",
    "..................................KKjjJJJJOOJJJJJJJJJJJJJJOjK....",
    "................................KKjjJJJJOOJJJJJJJJJJJJJJOOHjK....",
    "..............................KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjK....",
    "............................KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjK....",
    "..........................KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjK.....",
    "........................KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjjK.....",
    "......................KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjOjjK.....",
    "....................KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjJJOjjK.....",
    "..................KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjHHJJOjjK.....",
    "................KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHJJOjjK.....",
    "..............KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHHJJOjjK.....",
    "............KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHHHHJJOjjK.....",
    "..........KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHHHHHHJJHHjK.....",
    "........KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHHHHHHHOHOHHHHKK...",
    "......KKjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHHHHHHHOOHHHOOHHHHK..",
    ".....KjjJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHHHHHHHOOHHHHHHHOOHHHK.",
    ".....jJJJJOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHHHHHHHOOHHHJJjHHHHHOOHHK",
    ".....JJJOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHHHHHHHOOHHHJJjjjjjHHHHHOJK",
    ".....JOOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHGOHHHHOOHHHJJjjjjjjjjjHHHJJK",
    "....KOJJJJJJJJJHHJJJOOHHjjjjjjHjjHHGGOOHHOOHHHJJjjjjjjjjjjJKOJjjK",
    "..KKjJJJJJJJJHHJJJOOHHjjjjjjHjjHHYYOOHHOOHHHJJjjjjjjjjjjJKOJJjjjK",
    ".KjjJJJJJJJHHJJJOOHHjjjjjjHjjHHYYOOHHOOHHHJJjjjjjjjjjjJKOJJjjjjK.",
    "KjOJJJJJJJJJJJOOHHjjjjjjHjjHHGGOOHHOOHHHJJjjjjjjjjjjJKOJJjjjjJjK.",
    "KjHOOJJJJJJJOOHHjjjjjjHjjHHOGOOHHOOHHHJJjjjjjjjjjjJKOJJjjjjjOJjK.",
    "KjjHHOOJJJOOHHjjjjjjHjjHHHHOOHHOOHHHJJjjjjjjjjjjJKOJJjjjjjjjOJjK.",
    "KjjjjHHOOOHHjjjjjjHjjHHHHHHHHOOHHHJJjjjjjjjjjjJKOJJjjjjJOjjjOJjK.",
    ".KjjjjjHJHjjjjjjHjjHHHHHHHHOOHHHJJjjjjjjjjjjJKOJJjjjjjJJOjjjOJjK.",
    ".KjjjjjjjjjjjjHjjHHHHHHHHOOHHHJJjjjjjjjjjjJKOJJjjjjHHjJJOjjjOJjK.",
    ".KjjHjjjjjjjJHjHHHHHHHHOOHHHJJjjjjjjjjjjJKOJJjjjjHHHHjJJOjjjOJjK.",
    ".KjjHHHjjjJOJHHHHHHHHOOHHHJJjjjjjjjjjjJKOJJjjjjHHHHHHjJJjjjjOJjK.",
    ".KjjJHHjjJJOJHHHHHHOOHHHJJjjjjjjjjjjJKOJJjjjjHHHHHHHHJJJjHHHHHHHK",
    ".KjjJHHjjJJOJHHHHOOHHHJJjjjjjjjjjjJKOJJjjjjHHHHHHHHJJJJHHHHOOOOHK",
    ".KjjJHHjjJJOJHHOOHHHJJjjjjjjjjjjJKOJJjjjjHHHHHHHHJJJJHHHHjHHHHHHK",
    ".KjjJHHjjJJOJJOHHHJJjjjjjjjjjjJKOJJjjjjHHHHHHHHJJJJHHHHjKKHHHHHHK",
    ".KjjJHHjjJJOJHHHJJjjjjjjjjjjJKOJJjjjjHHHHHHHHJJJJHHHHjKK.KjjjjjjK",
    ".KjjJHHjjJJOHHJJjjjjjjjjjjJKOJJjjjjHHHHjHHHJJJJHHHHjKK...KjjjjjjK",
    ".KjjJHHjHTHHJJjjjjjjjjjjJKOJJjjjjHHHHHjGjjJJJHHHHjKK......KKKKKK.",
    ".KjjJHHjHHTTHHjjjjjjjjJKOJJjjjjHHHjHHjOOGGjjHHHjKK...............",
    ".KjjJHHjHHHHTTHjjjjjJKOJJjjjjHHHHjGjjJjOOOYYjjKK.................",
    ".KjjJHHjHHHHHHTTHjJKOJJjjjjHHHHHjOOGGjjjOOOOGjK..................",
    ".KjjJHHjHHHHHHHHTHOJJjjjjHHHHjHHHjOOOYYjjjOOOOjK.................",
    ".KjjJHHjHHHHHHHHOJJjjjjHHHHHjGjjJJjOOOOGjKjjOjK..................",
    ".KjjJHHjHHHHHHHJJjjjjHHHHHHjOOGGjjHjjOOOOjKKjK...................",
    ".KjjJHHjjjHHjjjjjjjHHHHHHHHJjOOOYYjjKjjOjK..K....................",
    ".KjjJHHjjjJOjjjjjjHHHHHHHJJJJjOOOOGjKKKjK........................",
    ".KjjJHHjjJJOjjOJJjHHHHHJJJJHHHjjOOOOjK.K.........................",
    ".KjjJHHjjJJOjjOJJjHHHJJJJHHHHjKKjjOjK............................",
    ".KjjJHHjjJJOjjOJJjHJJJJHHHHjKK..KKjK.............................",
    ".KjjJHHjjJJOjjOJJjJJJHHHHjKK......K..............................",
    ".KjjJHHjjJJOjjOJJjJHHHHjKK.......................................",
    ".KjjJHHjjJJOjjOJJjHHHjKK.........................................",
    ".KjjHJHjjJJOJjOJJjHjKK...........................................",
    ".KjjjHHjjJJJJjOJJjKK.............................................",
    ".KjjjjjjjJJHHHHHHHHK.............................................",
    "..KjjjjjjHHHHOOOOOHK.............................................",
    "...KKjjjHHHjHHHHHHHK.............................................",
    ".....KKjHjKKHHHHHHHK.............................................",
    ".......KKK.KjjjjjjjK.............................................",
    "...........KjjjjjjjK.............................................",
    "............KKKKKKK.............................................."
  ] };
  const white = { x: 13, y: 39, rows: [
    "..CSS....",
    "CCCSSSS..",
    "CCCWWSSSS",
    "..WWWWWSS",
    "....WWWAB",
    ".....AAAB",
    ".....AA.."
  ] };
  const black = { x: 16, y: 37, rows: [
    "BKK...",
    "KBBKK.",
    "KKKBKK",
    ".KKKKK",
    "...KKK"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 11, 1, 1);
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
    const t = frame % 48;
    paint(cabinet);
    const notes = [2,4,6,9,8,6,4,5];
    for (let i=10;i>=0;i--) {
      const down = notes[Math.floor(t/6)]===i && t%6<4;
      paint(white,4*i,-2*i+(down?2:0));
    }
    for (const i of [0,1,3,4,5,7,8]) paint(black,4*i,-2*i);
    return canvas;
  };
})();
return piano_iso;
},
function(){
const scooter_iso = (() => {
  // レトロスクーター　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    p: "#ff635d", T: "#ea9647", J: "#aa5128", j: "#482333"
  };
  const wheel = { x: -10, y: -13, rows: [
    "..........KKKKKKK.......",
    "........KKqqqqqqqK......",
    "......KKDDDDDDDqqqKK....",
    ".....KDDqqqqqDDDDqqqK...",
    "....KDqqqqqqqqqDDDqqqK..",
    "...KDqqqBBBBBqqqDDDqqK..",
    "...KqqBBAAAAABBqqDDqqqK.",
    "..KqqBBACCCAAABBqqDDqqK.",
    ".KqqBBCCCCCCCAABBqqDqqK.",
    ".KqqBCCCCCCCCCAABqqDDqqK",
    ".KqBBCCCCCSCCCAABBqDDqqK",
    "KqqBCCCCWWBSCCCAABqqDqqK",
    "KqqBCCCCSBBBSCCAABqqDqqK",
    "KqqBCCCCSBBBSCCAABqqDqqK",
    "KqqBCCCCSBBBSCCAABqqDqK.",
    "KqqBCCCCCSBSCCCAABqqDqK.",
    ".KSBBCCCCCSCCCAABBqDqqK.",
    ".KSqBCCCCCCCCCAABqqDqK..",
    ".KqSBBCCCCCCCAABBqqqqK..",
    "..KSqBBACCCAAABBqqDqK...",
    "...KSSBBAAAAABBqqDKK....",
    "....KqSqBBBBBqqqDK......",
    ".....KqqqqqqqqqKK.......",
    "......KKqqqqqKK.........",
    "........KKKKK..........."
  ] };
  const bike = { x: -1, y: 11, rows: [
    "..........................................K......................",
    "...........KKKKKKKKK.....................KMKK....................",
    "........KKKpppppppRRKKK..................KMMMKK..................",
    "......KKppPPPPppppppRRRKK...............KMMMRRMKKK...............",
    ".....KppPPPPPPPpppppRRRRRK..............KMMRRRppRRKKKK...........",
    "....KpPPPPPPPPPPRRpppRRRRRK.............KMRRRpppppppRRKK.........",
    "...KpPPPPPPPPPPPRRRRpRRRRREK............KREPWWWPPpppppRRK........",
    "..KppPPWWWWWWRRRPPPPRRRRRRREK..........KREpppppWWWppppRRK........",
    ".KpppWWWRRRRRRRRRRRRPPRRRRREEK........KEEEEpppppppPppppRK........",
    ".KpppPRRRRRRRRRRRRRRRRRRRREEEK.......KEEEEEEEppppppPpppRRK.......",
    "KRppPRRRRRRRRRRRRRRRRRRRRREEEMK......KEEEMEEERRpppppPppRRK.......",
    "KRpPRRRRRRRRRRRRRRRRRRRRRREEEMK.......KEEMEEEERRRpppPpppRK.......",
    "KRRRRRRRMMRRRRRRRRRRRRRRRRREEMK.......KEEMEEEERRRRRpPpppRK.......",
    "KRRRRRRWWSSMRRRRRRRRRRRRRRREEMMK.....KMEEEMEEEERRRRppPppRK.......",
    "KRRRRRMSSWWWSMMRRRRRRRRRRRREMMMMK....KMREEMEEEERRRRRpPpRRRK......",
    "KMRRRRRSSSSSWWSSMMRRRRRRRREMMMMMMK...KMMEEMEEEERRRRRpPpRRRK......",
    ".KRRRRRRMSSSSSWWWSSMRRRRREEMMMMMMK...KMMEEMEEEERRRRRRpRRRRK......",
    ".KMERRRRRRMSSSSSSWWWSMREEMMMMMMMMMK.KMMMEEMEEEERRRRRRRRRRRK......",
    ".KMMEERRRRRRMMSSSSSSWWSEMMMMMSSMMMMKKMMMREEMEEERRRRRRRRRRK.......",
    "..KMMEEEEEEEEEEMMSSSSSSMMMMMSSSSSMMMKMMMMEEMEEERRRRRRRRRRK.......",
    "...KMMEEEPPEEEEEEEMSSSSMMMMCCCCCSSSMMMMMMEEMEEERRRRRRRRRMK.......",
    "....KMMMMEEPPPEEEMMMMMMMMMCCCCCCCCCSSMMMEEMEEEERRRRRRRRRMK.......",
    ".....KKMMMMMMMPPPPPPPPMMSSCCCCCCCCCCCCSEEEMEEEERRRRRRRRMK........",
    ".......KKMMMMMMMMMMMMMSSSSWWCCCCCCCCCCCEEMEEBBBRRRMMMRRKK........",
    ".........KKKMMMMMMMESSSSSSSSWWCCCCCCCCCEEMEBBBMMMRRRRRMMMKK......",
    "............KKMMMMMEEESSSSSSSSWWCCCCCCEEMEEBMRRRPPWWPPPRRMMK.....",
    "..............KKMMMMMEEESSSSSSSSWWCCCREEERRMRRPPWWRRRRRPPRRMK....",
    "................KKMMMMMEEESSSSSSSCWWWEEERRRRPPWWRRRRRRRRRPPRK....",
    "..................KKMMMMMEEESSSSSSSCRERRRRPPRRRRRRRRRRRRRRRRMK...",
    "....................KKMMMMMEEESSSSSSRRRRRMRRRRMMMMRRRRRRRRRRRMK..",
    "......................KKMMMMMEEESSSRRRRRMRRRMMMMMMMMMMMRRRRRRMMK.",
    "........................KKMMMMMEEESRRRRRRRMMMCCCBBBKKMMMRRRRRRMK.",
    "..........................KKMMMMMEEERRRMMMMMMBCCCBBK.KMMMMRRRRMMK",
    "............................KKMMMMMERMMMMMMMMMCCCBBK..KMMMMRRRRMK",
    "..............................KKMMMMMMMMMMKKKKCCCBBBK..KKMMMRRRMK",
    "................................KKMMMMKKKK...KBCCCBBK....KMMMMRMK",
    "..................................KKKK........KCCCBBBK....KKMMMMK",
    "..............................................KBCCCBBK......KKMMK",
    "...............................................KCCCBBK........KK.",
    "...............................................KBCBBBK...........",
    "................................................KBBBK............",
    ".................................................KKK............."
  ] };
  const seat = { x: 3, y: 3, rows: [
    "........KKKK.............",
    "....KKKKjjjjKK...........",
    "...KjJJOOOJJJjKK.........",
    "..KjJJOOTTTOOOJjKK.......",
    "..KJOTTTOOOTTTTOJjKK.....",
    ".KJTTOOOOOOOOOOTTOJjKK...",
    "KJOOOOOOOOOOOOOOOOOOJjKK.",
    "KjJOOOOOOOOOOOOOOOOOOOJjK",
    ".KJJOOOOOOOOOOOOOOOOOJJjK",
    ".KjJJJJOOOOOOOOOOOOJJJJjK",
    ".KHHHJJJJJJJJOOOOJJJJJJjK",
    "..KHHHHHJJJJJJJJJJJJJJJjK",
    "..KjjHHHHHJJJJJJJJJJJJJjK",
    "...KKjjjHHHHHJJJJJJJJHHHK",
    ".....KKKjjHHHHHHJJJHHHHK.",
    "........KKKjjHHHHHHHHjK..",
    "...........KKKjjHHHjKK...",
    "..............KKKjjK.....",
    ".................KK......"
  ] };
  const bars = { x: 29, y: 1, rows: [
    "............KKKKKKK.........KK......",
    "..........KKpPPppppKKKKK..KKCCKKK...",
    "........KKPPPPPPPppKKBBBKKCCCCCCCK..",
    ".......KpPPPPPPPPPKBBCCCCCKKCCCCCCK.",
    "......KpPPPPPPPPPKBCCCSSSSSCKBCCCBBK",
    "......KPPPPPPPPPKBCCCSYYYYYSCKBBBBK.",
    ".....KpPPPPPPSSKBBCCSYWWWYYYSKBBBK..",
    ".....KppPPPPWSSKBCCSYWWWWWYYYSKKK...",
    "..KKKKpppppWSSKBBCCSYWWWWWYYYSK.....",
    ".KSSSSRppSWSSSKBBCCGYWWWWWYYYGK.....",
    "KDBBBSSSSWSSSSKBBCCGYYWWWYYYYGK.....",
    "KDBBBBBSSSSSSDKBBCCGYYYYYYYYYGK.....",
    "KDBBBBBBBSSDDDKBBCCSGYYYYYYYGSK.....",
    ".KDBBBBBBSDDDEEKBCCSGGYYYYYGGSK.....",
    "..KKDBBBBDDEEEEKBBCCSGGGGGGGSK......",
    "....KKDDDDKKMMMMKBCCCSGGGGGSCK......",
    "......KKKK..KKBBBKBCCCSSSSSCK.......",
    ".............KBBBBKBBCCCCCKK........",
    "..............KBBBBKKBBBKK..........",
    "..............KBBBBBKKKK............",
    "...............KKBKK................",
    ".................K.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    for (const [x,y] of [[11,34],[49,51]]) {
      paint(wheel,x,y);
      for (let k=0;k<3;k++) {
        const angle = (t+8*k)*Math.PI/12;
        disc("B",x+Math.round(4*Math.cos(angle)),y+Math.round(4*Math.sin(angle)),1);
      }
    }
    const bounce = [0,0,1,1,0,0,-1,-1][t%8];
    paint(bike,0,bounce);
    paint(seat,-2,bounce);
    paint(bars,0,bounce);
    return canvas;
  };
})();
return scooter_iso;
},
function(){
const portal_iso = (() => {
  // 星の転移門　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", h: "#9c6cfa", g: "#7241b1", d: "#64ceff",
    z: "#9cffe7", n: "#bcf4ff", f: "#49266a"
  };
  const ring = { x: -28, y: -34, rows: [
    "......................KKKKKK.......................",
    "...................KKKccccccKKK....................",
    ".................KKbccccccddddbKK..................",
    "...............KKbbbbbddddccccccbKK................",
    "..............KcbbbbddbbccccbbbbbbbKK..............",
    "............KKccccddbnbbbbbbbnnnnbbbbKK............",
    "...........KccccddcnnbbbbnnnnnnnnnnnnbbKK..........",
    "..........KbbccdcnnccbbnnnnnnnnnzzWWnnnbbK.........",
    ".........KbbbbdcncccbnnnnnnnnnnnzzzWWWnnbbK........",
    ".........KbbbbdnbcbbnnnznnddbbbbbdddWWWWnbbK.......",
    "........KbbbbdbnbbbnnzzzdbgggggggggbddWWWnbbK......",
    ".......KcbbbbdnbbbnnWzdbggaaaaaaaagggbdWWWnbK......",
    "......KccccbdnbbbnnWWdggaaaaaaaaaaaaagbdWWWnbK.....",
    "......KccccdnbbbnnWWbggaaaaaaaaaaaaaaaggdWWnnbK....",
    ".....KcccccdccbnnWWbgaaaaaaaaaaaaaaaaaagbdzWnbK....",
    ".....KccccdccbbnWWbgaaaaaaaaaaaaaaaaaaaagbdzWnbK...",
    "....KccccccccbnnWdgaaaaaaaaaaaaaaaaaaaaaagdzznbK...",
    "....KcccccccbnnWdgaaaaaaaaaaaaaaaaaaaaaaaagdnnnbK..",
    "...KccccccccbnWdbgaaaaaaaaaaaaaaaaaaaaaaaagbnnnbK..",
    "...KcccccccbnnzbgaaaaaaaaaaaaaaaaaaaaaaaaaagdnnbK..",
    "..KbcccccccbnzdgaaaaaaaaaaaaaaaaaaaaaaaaaaagdnnnbK.",
    "..KbbbccccbczzbgaaaaaaaaaaaaaaaaaaaaaaaaaaaabdddbK.",
    "..KbbbbbccbnndgaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdddbK.",
    ".KbbbbbbbbcnnbgaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdddbK.",
    ".KbbbbbbbbnndgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabddcbK",
    ".KabbbbbbbnndgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagddcbK",
    ".KaaabbbbcddbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagddnbK",
    ".KaaaaabbcddgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdnnbK",
    "KaaaaaaabdddgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdnnbK",
    "KbaaaaaabddbgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdnnbK",
    "KbbbaaaabddbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdnnbK",
    "KbbbbbabcddgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdnnbK",
    "KbbbbbbbcddgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdzzbK",
    "KbbbbbbbdddgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdzzbK",
    "KbbcbbbbdddgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdzzbK",
    "KbbcbbbbdddgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdzzbK",
    "KbbcbbbbnndgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdzcbK",
    "KbbcbbbbnndgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagzzcbK",
    "KbbcbbbbnndgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabzzbK.",
    "KbbbcbbbnndgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagbzzbK.",
    "KbbbcbbbnndgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdzzbK.",
    "KabbcbbbzzdgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdzcbK.",
    ".KaacbbbzzdgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabzzcbK.",
    ".KaacabbzzzgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdzzbK..",
    ".KaacaabzzzbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdnzbK..",
    ".KaaacaazzzdgaaaaaaaaaaaaaaaaaaaaaaaaaaaaagbnncbK..",
    "..KaacaabzzdgaaaaaaaaaaaaaaaaaaaaaaaaaaaaagdnnbK...",
    "..KaaacabzzzbaaaaaaaaaaaaaaaaaaaaaaaaaaaagbdncbK...",
    "..KaaacabzzzdgaaaaaaaaaaaaaaaaaaaaaaaaaaagdddbK....",
    "...KaaaaazzzdgaaaaaaaaaaaaaaaaaaaaaaaaaagbddcbK....",
    "...KaaaaabznnbgaaaaaaaaaaaaaaaaaaaaaaaagbdddbK.....",
    "....KaaaabznndgaaaaaaaaaaaaaaaaaaaaaaaagdcccbK.....",
    "....KaaaaabznndgaaaaaaaaaaaaaaaaaaaaaagdcccbK......",
    ".....KaaaabznddbgaaaaaaaaaaaaaaaaaaaagbcccbbK......",
    "......KaaaabzdddbgaaaaaaaaaaaaaaaaaagbccccbK.......",
    "......KaaaabzddcdggaaaaaaaaaaaaaaaggbccccbK........",
    ".......KaaaabccccdbgaaaaaaaaaaaaaggddcccbK.........",
    "........KaaaabccccdbgggaaaaaaaaggbdddccbbK.........",
    ".........KaaabbccccddbgggggggggbdndddcbbK..........",
    "..........KfaabbcccccdddbbbbbddnnnddcbbK...........",
    "...........KKfabbccWWWddnnnnzWWWWndbbKK............",
    ".............KKfbbbccdWWWWWWWnnnncbbK..............",
    "...............KKfbbbcddnnnnnncbbbKK...............",
    ".................KKfbbbbbbbbbbbbKK.................",
    "...................KKKabbbbbbKKK...................",
    "......................KKKKKKK......................"
  ] };
  const flare = { x: -2, y: -2, rows: [
    "..n..",
    ".nWn.",
    "nWWWn",
    ".nWn.",
    "..n.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 44, y + 42, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(ring);
    const phase = t*Math.PI/24;
    const tones = "afghgfaaa";
    for (let y=-23;y<=23;y++) {
      for (let x=-18;x<=18;x++) {
        const u = (x+y*.085)/16.1, v = y/22.8;
        const r = Math.hypot(u,v);
        if (r>1) continue;
        const wave = (Math.atan2(v,u)+r*5-phase)*3;
        const k = Math.floor((1+Math.cos(wave))*4.49);
        dot(x,y,r<.15?"K":tones[k]);
      }
    }
    for (let i=0;i<7;i++) {
      const r = 1-((t+i*7)%48)/48;
      const angle = phase+i*2.4-r*3;
      const y = Math.round(21*r*Math.sin(angle));
      const x = Math.round(15*r*Math.cos(angle)-y*.085);
      if (r>.12) star(x,y,r>.65?1:0,i%2?"W":"n",i%2?"W":"n");
    }
    const drift = Math.round(2*Math.sin(phase));
    paint(flare,-20,-21+drift);
    paint(flare,16,20-drift);
    return canvas;
  };
})();
return portal_iso;
},
function(){
const snowglobe_iso = (() => {
  // 雪のドーム　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", p: "#ff635d", V: "#154336",
    N: "#237942", X: "#3bd7bf", d: "#64ceff", j: "#482333",
    n: "#bcf4ff"
  };
  const glass = { x: -25, y: -25, rows: [
    "....................KKKKKKKKKKK....................",
    ".................KKKnnnnnnnnnddKKK.................",
    "...............KKnnnnnnnnbnnnnndddKK...............",
    ".............KKnnnnbbbbbbbbbbbbbndddKK.............",
    "...........KKnnnbbbbbbbbbbbbbbbdbbbdddKK...........",
    "..........KnnnbbbbbbbbaaaaaaaaabddbbbddcK..........",
    ".........KnnnbbbbbbaaaaaaXNaaaaaaaddbbddcK.........",
    "........KnnbbbbbbaaaaaaaNYNNaaaaaaaaddbbdcK........",
    ".......KnnbbbbbaaaaaaaNNYGYNaaaaaaaaaaddbccK.......",
    "......KnnbbbbbaaaaaaaYYYYWGGGGaaaaaaaaabdbccK......",
    ".....KnnbbbbbaaaaaaaaaGYGGGGONaaaaaaaaaabdbccK.....",
    "....KnnbbbbaaaaaaaaaaNNGGGGOXNaaaaaaaaaaaadbcbK....",
    "....KnnbbbbaaaaaaaaaaNXGGOGONXNaaaaaaaaaaadbccK....",
    "...KnnbbbbaaaaaaaaaaXNOGXNNOONXaaaaaaaaaaaadbcbK...",
    "...KnnbbbaaaaaaaaaaaXXXXNNNNNNXaaaaaaaaaaaaadcbK...",
    "..KnnbbbbaaaaaaaaaaXXXNNNNNNNNNXaaaaaaaaaaaadbbbK..",
    "..KnnbbbaaaaaaaaaaaXXnnnNNNNNNNaaaaaaaaaaaaaadbbK..",
    ".KnnbbbbaaaaaaaaaaaaXVNNNNNNNNNaaaaaaaaaaaaaadbbbK.",
    ".KnnbbbaaaaaaaaaaaaaVNNNNVVVNNNVVaaaaaaaaaaaadbbbK.",
    ".KnnbbbaaaaaaaaaaaaNVNNVVVVVVVVVaaaaaaaaaaaaadbbbK.",
    ".KnbbbaaaaaaaaaaaaaXVVVXNNVVVVXNaaaaaaaaaaaaaadbbK.",
    "KdnbbbaaaaaaaaaaaaXXXXNNNNNNNNNXNaaaaaaaaaaaaadbbaK",
    "KdnbbbaaaaaaaaaaaannnVNNNNNNNNNNNaaaaaaaaaaaaaabbaK",
    "KdnbbbaaaaaaaaaaaXNVVVNNNNNNNNVVNNaaaaaaaaaaaaabbaK",
    "KdnbbbaaaaaaaaaaaaVVVNNNNVVVNNNVVaaaaaaaaaaaaaabbaK",
    "KddbbbaaaaaaaaaaaaNVVNNVVVVVVVVVaaaaaaaaaaaaaaabaaK",
    "KddbbbaaaaaaaaaaaNXXVVVXNNVVVVXNNaaaaaaaaaaaaaabaaK",
    "KddbbbcaaaaaaaaaaXXXXXNNNNNNNNNXNNaaaaaaaaaaaadbaaK",
    "KddbbbcaaaaaaaaannnXNVNNNNNNNNNNNNNaaaaaaaaaaadbaaK",
    "KcddbbacaaaaaaaXNVVVVVNNNNNNNNVVVVNNaaaaaaaaadaaaaK",
    ".KddbbacaaaaaaaaVVVVVNNNNVVVNNNVVVaaaaaaaaaaadaaaK.",
    ".KddbbbcaaaaaaaaNXVVVNNVVVVVVVVVNaaaaaaaaaaaadbaaK.",
    ".KccdbbacaaaaaaXXXXXVVVXNNVVVVXNNNVaaaaaaaaadaaaaK.",
    ".KcdcbbbcaaaaaXXXXNXXXNNNNNNNNNXNNNNaaaaaaaadbaaaK.",
    "..KccdbbacaaannnNNNXVVNNNNNNNNVNNNNNNNaaaaaadaaaK..",
    "..KcccbbbacaXXNVVVVVVVNNNNNNNNVVVVVVNNNaaaadbaaaK..",
    "...KcccbbacaWWVVVVVVVNNNNVVVNNNVVVVVWAAaaaadaaaK...",
    "...KcccbbbWWWWWWVVVVVNNVVVVVVVVVnnnnWWWAaadbaaaK...",
    "....KcccbWWWWWWWnnnVVVVHOOVVVVnnnnnnnWWWAabaaaK....",
    "....KbcccWWWWWWnnnnnnnnHHHHHnnnnnnnnnnWWAAaaaaK....",
    ".....KbccWWWWWWWnnnnnnnnnnnnnnnnnnnnnWWWAAaaaK.....",
    "......KbccWWWWWWWnnnnnnnnnnnnnnnnnnnWWWAAAaaK......",
    ".......KbbcAWWWWWWWWWnnnnnnnnnnnWWWWWAAAAaaK.......",
    "........KbbccAWWWWWWWWWWWWWWWWWWWWWAAAAAaaK........",
    ".........KbbAccAAAAWWWWWWWWWWWAAAAAAAAAaaK.........",
    "..........KabbbcccAAAAAAAAAAAAAAAAAAaaaaK..........",
    "...........KKaabbbccAAAAAAAAAAAAaaaaaaKK...........",
    ".............KKaaaaaaaaaaaaaaaaaaaaaKK.............",
    "...............KKaaaaaaaaaaaaaaaaaKK...............",
    ".................KKKaaaaaaaaaaaKKK.................",
    "....................KKKKKKKKKKK...................."
  ] };
  const glint = { x: -22, y: -22, rows: [
    ".................WWWWWWWW...................",
    "...............WW...........................",
    ".............WWnn...........................",
    "...........nnnnn............................",
    ".........nnnnnn.............................",
    "........nnnnn...............................",
    ".......nWnn.................................",
    "......nWWW..................................",
    ".....nWWW...................................",
    ".....WWW....................................",
    "....WWW.....................................",
    "...WWW......................................",
    "..nWWW......................................",
    "..WWW.WW....................................",
    ".nWWWWW.....................................",
    ".nWWWWW.....................................",
    ".WWW........................................",
    ".WWW........................................",
    "nnW.........................................",
    "nnn.........................................",
    ".n..........................................",
    "............................................",
    ".WW.........................................",
    ".WW........................................n",
    ".WW........................................n",
    "...........................................n",
    "...........................................n",
    "..........................................n.",
    "..........................................n.",
    "..........................................n.",
    "........................................WW..",
    "........................................WW..",
    "........................................WW..",
    "........................................n...",
    ".......................................n...."
  ] };
  const base = { x: -21, y: 19, rows: [
    "....K.................................K....",
    "...KEK...............................KMK...",
    "...KEEKK............................KEMK...",
    "...KEREEKK........................KKEMMK...",
    "...KERRREEKK....................KKEEMMMK...",
    "...KERRRRpEEKKKK...........KKKKKEEEMMMMK...",
    "..KERRRRRpppEEEjKKKKKKKKKKKjjEEEEEEMMMMMK..",
    ".KMERRRRRpPPpppjjjjjjjjjjjjjERRREEEMMMMMMK.",
    ".KGERRRRRpppPPpjGYYYYYYYYYGjRRRREEEMMMMMGK.",
    "KMMGRRRRRpppppPjGYYYYYYYYYGjRRRREEEMMMMGMMK",
    "KMMGRRRRRppppppjGHYGGGGGGHGjRRRREEEMMMMGMMK",
    "KMMMGRRRRppppppjGYYGGGGGGGGjRRRREEEMMMGMMMK",
    ".KMMMGGRpppppppjGGGGGGGGGGGjRRRREEEEGGMMMK.",
    ".KMMMMGGGppppppjOOOOOOOOOOOjRRRRREGGGMMMMK.",
    "..KMMMMMGGYppppjjjjjjjjjjjjjRRRRYGGMMMMMK..",
    "...KKMMMMMMYYYYYpppppppppppYYYYYMMMMMMKK...",
    ".....KKMMMMMMMMYYYYYYYYYYYYYMMMMMMMMKK.....",
    ".......KKKMMMMMMMMMMMMMMMMMMMMMMMKKK.......",
    "..........KKKKKMMMMMMMMMMMMMKKKKK..........",
    "...............KKKKKKKKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 33, 1, 1);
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
    const t = frame % 72;
    paint(glass);
    for (let i=0;i<17;i++) {
      const fall = (t+i*17)%72;
      const y = -19+Math.floor(fall*.48);
      const x = -16+i*13%33+Math.round(1.5*Math.sin((fall+i*4)*Math.PI/18));
      if (x*x+y*y>373) continue;
      dot(x,y,"W");
      if (i%3===0) dot(x+1,y,"n");
      if (i%5===0) dot(x,y+1,"W");
    }
    paint(glint);
    paint(base);
    return canvas;
  };
})();
return snowglobe_iso;
},
function(){
const settings_iso = (() => {
  // 設定の歯車　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", q: "#363047"
  };
  const hub = { x: -14, y: -15, rows: [
    "............WWWWWWWWW........",
    "..........WWWWWWWWWWWWW......",
    "........WWWWWWCCCCWWWCWW.....",
    ".......WWWWCCCCCCCCCCCAWW....",
    "......WWWCCCBBBBBBBCCAAAWW...",
    ".....WWWCCBBB......BBAAAABB..",
    "....WWWCCBB..........BAAAAB..",
    "...WWWCCB.............BAAABB.",
    "...WWCCB..............WWAAAB.",
    "..WWWCB................WAAAB.",
    "..WWCCB................WWAABB",
    ".WWWCB..................WAAAB",
    ".WWCCB..................WAAAB",
    ".WWCB...................WAAAB",
    "WWWCB...................WAAAB",
    "WWWCB...................WAAAB",
    "WWCCB...................WAABB",
    "WWCCB...................WAAB.",
    "WWWCB..................WAAAB.",
    "WWWCB..................WAAAB.",
    "WWWCBB................WAAAB..",
    ".WCCAB................WAAAB..",
    ".WCAABB..............WAAAB...",
    ".WWAAAB.............WAAABB...",
    "..WAAAAW..........WWAAAAB....",
    "..WWAAAAWW......WWWAAAAB.....",
    "...WBAAAAAWWWWWWWAAAAAB......",
    "....BBAAAAAAAAAAAAAABB.......",
    ".....BBAAAAAAAAAAAABB........",
    "......BBBAAAAAAABBB..........",
    "........BBBBBBBBB............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 41, 1, 1);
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
    // 歯を傾いた面に投影し、奥から順に金属の厚みを重ねます。
    const angle = t*Math.PI/96;
    const co = Math.cos(angle), si = Math.sin(angle);
    const width = 60, height = 66;
    const shape = new Uint8Array(width*height);
    for (let y=-31;y<=31;y++) {
      for (let x=-28;x<=28;x++) {
        const u = (x+.12*y)/.88;
        const a = Math.abs(u*co+y*si), b = Math.abs(y*co-u*si);
        const radius = Math.hypot(a,b);
        const across = Math.max(a,b,(a+b)*Math.SQRT1_2);
        const along = Math.min(a,b,Math.abs(a-b)*Math.SQRT1_2);
        const tooth = across<=29.4 && along<=6.3 && across+along<34;
        if (radius>=11 && (radius<=22 || tooth)) shape[(y+33)*width+x+30] = 1;
      }
    }
    const metal = new Array(80*76);
    for (let z=7;z>=0;z--) {
      const dy = Math.floor(z/2);
      for (let y=-32;y<=32;y++) {
        for (let x=-29;x<=29;x++) {
          const k = (y+33)*width+x+30;
          if (!shape[k]) continue;
          let c;
          if (z) c = y<-10 ? (z===6?"A":"S") : y<5 ? (z===6?"S":"B"):z<3?"B":"q";
          else if (!shape[k-width]||!shape[k-1]) c = "W";
          else if (!shape[k+width]||!shape[k+1]) c = "B";
          else if (!shape[k-width*2-1]) c = "C";
          else c = x+y<-10 ? "C" : x+y<14 ? "A":"S";
          metal[(y-dy+38)*80+x-z+40] = c;
        }
      }
    }
    for (let k=0;k<metal.length;k++) {
      const x = k%80-40, y = Math.floor(k/80)-38;
      if (metal[k]) dot(x,y,metal[k]);
      else if (metal[k-1]||metal[k+1]||metal[k-80]||metal[k+80]) dot(x,y,"K");
    }
    paint(hub);
    return canvas;
  };
})();
return settings_iso;
}
]);
