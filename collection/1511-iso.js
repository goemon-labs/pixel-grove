window.pixelBatch("1511-iso",[
function(){
const babyrattle_iso = (() => {
  // ガラガラ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefa", R: "#fa3a48", E: "#bb1531",
    M: "#781935", P: "#ff827e", G: "#ffbf24", Y: "#fff18b",
    O: "#ca7026", H: "#773520", q: "#291426", Z: "#0d8ba0",
    X: "#17c7cc", F: "#fffacf", I: "#ffe1a0", z: "#89ffec",
    Q: "#154765"
  };
  const rattle = { x: -14, y: -43, rows: [
    "...............................KKKKKKKKK................",
    "............................KKKqqqqqqqqqKKK.............",
    "..........................KKqqqGYYYYGGGGqqqKK...........",
    "........................KKqqYYYYYYYYYYYGGGGqqKK.........",
    ".......................KqqYYYYYYYYYYYIIYGGGGGqqK........",
    "......................KqGYYYYYYYYYYYYYYIIGGGGGGqK.......",
    ".....................KqYYYYYWWWWYYYYYYYYYIIGGGGGqK......",
    "....................KqYYYYWWWWWWYYYYHHHYYYGIIGGGGqK.....",
    "...................KqHHHHWWWWWWWYYYHqqqHYYGGGIGGGGqK....",
    "..................KqFFFFFWWWWWWYYYYHqqqHYYGGGGIGGGGqK...",
    "..................KqFFFFFWWWWHHHYYYHqqqHYYGGGGGIGGGqK...",
    ".................KqFFFFFFFFFFFFHHHHYHHHYYYGGGGGGGGGGqK..",
    "................KqFFFFWWWWWWWWFFFFHHYYYYYYGGHHHGGGGGGqK.",
    "................KqHHFFWWWFFFFFFFFFFFHHYYYGGHqqqHGGGGGqK.",
    "................KqHHHHWWWHFFFFFFFFFFFFHHGGGHqqqHGGGGGqK.",
    "...............KqRRPPPPPHHHHHFFFFFFFFFFHHGGHqqqHGGGGGOqK",
    "...............KqRRPPPPPPPPPHHHHFFFFFFFFFHHYHHHYGGGGGOqK",
    "...............KqRRRPPPPPPPPPPPHHHFFFFFFFFHHYYYGGGGGGOqK",
    "...............KqRRRPPPPPPPPPPPPPHHHFFFFFFFFHHGGGGGGGOqK",
    "...............KqRRRRPPPPPPPPPPPPPPHHHFFFFFFYHHGGGGGGOqK",
    "...............KqRRRPRPPPMMMPPPPPPPRRHHFFFFFYYHHGGGGGOqK",
    "...............KqRRRPRRRMqqqMPPPRRRRRRRHHFFYYYYIHGGGOOqK",
    "...............KqRRRRPRRMqqqMRRRRRRRRRRRHHYYYYIIIHGGOOqK",
    "...............KqRRRRPRRMqqqMRRRRRRRRRRRRRHHYIIIIIHOOHqK",
    "...............KqRRRRPRRPMMMPRRRRRRRRRRRRRRHHIIIIIIHHHqK",
    "...............KqRRRRRPRRPPPRRRRRMMMRRRRRRRRRHIIIIGGHHqK",
    "................KqRRRRRPRRRRRRRRMqqqMRRRRRRRRRHHIGGOOqK.",
    "...............KQqRRRRRRRRRRRRRRMqqqMRRRRRRRRRRHHGGOOqK.",
    "...............KQqRRRRRRRRRRRRRRMqqqMRRRRRRRRRRRHHOOHqK.",
    "...............KQGqRRRRRRRRRRRRRPMMMPRRRRRRRRRREEEHOqK..",
    "...........KKKKKKGYqRRRRRRRRRRRRRPPPRRRRRRRRREEEEEMqK...",
    "........KKKXXXXXzQGqRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMqK...",
    "......KKXzzzzzzzzzQGqERRRRRRRRRRRRRRRRRRRREEEEEEMMqK....",
    ".....KXzzzzzzzzzzzzGGqERRRRRRRRRRRRRRRRREEEEEEEMMqK.....",
    "....KXzzzzzzzzzzzzzQGGqEERRRRRRRRRRRREEEEEEEEMMMqK......",
    "...KzzzWWWWzzzzXzzzXQGGqEEEEEEEEEEEEEEEEEEEMMMMqK.......",
    "..KXzWWzzzzzzzzXXXXXXQQGqqEEEEEEEEEEEEEEEMMMMqqK........",
    "..KzWzzzzzzXZZZXXXXXXXXQGGqqEEEEEEEEEEMMMMMqqKK.........",
    ".KXzWzzzzXZZQQQQXXXXXXXXQGGGqqqMMMMMMMMMqqqKK...........",
    ".KzWzzzzXZZQKKKQQXXXXXXXQQQQGGGqqqqqqqqqKKK.............",
    "KXzzzzzzZZKK...KQQXXXXXQQQQZQQQQKKKKKKKK................",
    "KXzzzzzZZK......KQQQQQQQQQZZKKKK........................",
    "KXzzzzzZK........KQQQQQQQXZZK...........................",
    "KXzzzzzK..........KKKKXzzXZZK...........................",
    "KXzzzzzK.............KXzzXZQK...........................",
    "KXzzzzzK.............KXzXXZQK...........................",
    "KXXzzzzXK...........KZXzXXZQK...........................",
    "KXXzzzzzXK.........KZXzXXZQQK...........................",
    "KZXXzzzzzXKK.....KKZXXXXZZQQK...........................",
    ".KZXXzzzzzXZKKKKKZXXXXXXZQQK............................",
    ".KZZXXzzzzzzXXXXXXXzXXXZQQQK............................",
    "..KZZXXXzzzzzzzzzzXXXZZQQQK.............................",
    "..KZZZZXXXzzzzzXXXXXZZQQQQK.............................",
    "...KZZZZZXXXXzzXXZZZZQQQQK..............................",
    "....KZZZZZZZZZZZZZQQQQQQK...............................",
    ".....KZZZZZQQQQQQQZZZQQK................................",
    "......KKZZZZZZZZZZQQQKK.................................",
    "........KKKQQQQQQQKKK...................................",
    "...........KKKKKKK......................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 55, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const shake=pulse(t,3,9,17,24);
    const angle=.18*shake*Math.sin((t-7)*Math.PI/4);
    turn(rattle,0,0,angle*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return babyrattle_iso;
},
function(){
const pacifier_iso = (() => {
  // おしゃぶり　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", W: "#fffefa", G: "#ffbf24", Y: "#fff18b",
    O: "#e67926", Z: "#198bd9", X: "#53cbfe", F: "#fff4d0",
    I: "#ffe1a0", J: "#af5126", z: "#b5f6ff", Q: "#13518c"
  };
  const shield = { x: -30, y: -29, rows: [
    "....................................................KKKK.......",
    ".................................................KKKFFIIKK.....",
    "................................................KOFFFFFIIIK....",
    "...............................................KFFWWWFFFIIIK...",
    "..............................................KFWWWWWFFFIIIIK..",
    ".............................................KFFWWWWWFFIIIIIOK.",
    "............................................KFFWWWWWFFFIIIIIIK.",
    "...............KKKKKKKKKKKKKK..............KOFWWWWWFFFIIIIIIIK.",
    "...........KKKKzzzzzzzzzzzzzzKKKK..........KFFWWWWWFFFIIIIIIIOK",
    ".........KKXXXXXzzzzzzzzzzzzzzzzzKKKK......KFFWWWFFFFIIIIIIIIOK",
    ".......KKXXXXXXXXXXXzzzzzzzzzzzzzzzzzKKK..KFFFFFFFFFIIIIFIIIOK.",
    "......KXXXXXXXXXXXXXXXXXXXXXzzzzzzzzXXXXKKIFFFFFFFFIIIIIFIIIOK.",
    "....KKXXXXXXXXXXXzzzzzzXXXXXXXXXXXXXXXXXXXKKFFFFFIIIIIIFIIIOOK.",
    "...KXXXXXXXXXXzzzXXXXXXzzzzzzzXXXXXXXXXXXXXXKKFIIIIIIFFIIIIOOK.",
    "...KXXXXXXzzzWWWWWWWZZZZZZZZZXzzzzXXXXXXXXXXXXKIIIIIFIIIIIOOK..",
    "..KXXXXXzzWWWQQQQQQQQQQQQQQQZZZZZXzzzzXXXXXXXXXKKIIIIIIIIOOK...",
    ".KXXXXXzWWQQQQQZZZZZZZZZZZZQQQQQZZZZXXzzXXXXXXXXXKIIIIIOOOK....",
    ".KXXXXzZZXXQZZZZZZZZZZZZZZZZZZZQQQQZZZZXzzXXXXXXXXKIIOOOOK.....",
    ".KXXXzZXXXXXXXZZZZZZZZZZZZZZZZZZZZQQQZZZZXzzXXXXXXXKOOOOK......",
    "KXXXzZXQQQQQQXXZZZZZZZZZZZZZZZZZZZZZZQQZZZZXzzXXXXXXKKKK.......",
    "KXXzZXQQQQZZQQXZZZZZZZZZZZZZZZZZZZZZZZZQQZZZXXzXXXXXXK.........",
    "KXXXXzQQZZKKKZXXZZZZZZZZZZZZZZZZZZZZZZZZQQQZZZXXXXXZZZK........",
    "KXXZXQQZZK...KZXZZZZZZZZZZZZZZZZZZZZZZZZZZQQZZZXXXXZZZZK.......",
    "KXXXzQQZK....KZXZZZZZZZZZZZZZZZZZZZZZZZZZZZQQZZZXXXXZZZK.......",
    "KXXXQQZK.....KZXZZZZZZZZZZZZZZZZZZZZZZZZZZZZQXXZZXXXXZZZK......",
    "KXXXQQZK.....KZXZZZZZZZZZZZZZZZZZZZZZZZZZZZXXXXXXXXXXXZZK......",
    ".KXXQQK.....KZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXQQQQQQXXXXXZZZK.....",
    ".KXXzQK.....KZzZZZZZZZZZZZZZZZZZZZZZZZZZZXQQQQZZQQXZXXXZZK.....",
    "..KXzQZK..KKZZZZZZZZZZZZZZZZZZZZZZZZZZZZXzQQZZKKKZXXXXXZZK.....",
    "..KXXzQKKKZZZzZZZZZZZZZZZZZZZZZZZZZZZZZZXQQZZK...KZXZXXXZZK....",
    "...KXXzzzZZzzZZZZZZZZZZZZZZZZZZZZZZZZZZXzQQZK....KZXZXXXZZK....",
    "....KXXzzzzQZZZZZZZZZZZZZZZZZZZZZZZZZZZXQQZK.....KZXZZXXZQK....",
    ".....KXXZZZQQZZZZZZZZZZZZZZZZZZZZZZZZZZXQQZK.....KZXZZXXQK.....",
    "......KXXZZZQQQZZZZZZZZZZZZZZZZZZZZZZZZXQQK.....KZZZXZXXQK.....",
    ".......KXXZZZZQQZZZZZZZZZZZZZZZZZZZZZZZXzQK.....KZzXZZXXQK.....",
    "........KKXZZZZZQQZZZZZZZZZZZZZZZZZZZZZZzQZK..KKZZZXZXXXK......",
    "..........KXXZZZZZQQQZZZZZZZZZZZZZZZZZZZXzQKKKZZZzXZZXXK.......",
    "...........KKXZZZZZZQQQQZZZZZZZZZZZZZZZZZXzzzZZzzXZZXXXK.......",
    ".............KXXZZZZZZZQQQQQZZZZZZZZZZZZQQQzzzzXXZZZXXK........",
    "..............KKXXZZZZZZZZZQQQQQQQQQQQQQQQZZZXXZZZZXXK.........",
    "................KKKXXZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXKK..........",
    "...................KKXXXZZZZZZzzzzZZZZZZZzzzZZZXXXK............",
    ".....................KKKKXXXZZZZZZzzzzzzzZZZXXXKKK.............",
    ".........................KKKKXXXXXXXXXXXXXXXKKK................",
    ".............................KKKKKKKKKKKKKKK..................."
  ] };
  const handle = { x: -16, y: -2, rows: [
    "...............KKK...............",
    "...........KKKKGGGKKKK...........",
    ".........KKGYYYYYYYGGGKK.........",
    ".......KKYYYYYYYYYYYYGGGKK.......",
    "......KGYYYYYYYYYYYYYYYGGOK......",
    ".....KGYYYYYYYYYYYYYYYYYGGOK.....",
    "....KGYYYYYYYYYYYYYYYYYYYGGOK....",
    "...KGYYYWYYYYYYGGGYYYYYYYYGGOK...",
    "...KYYYWYYYYGOOOOOOOGYYYYYYGOK...",
    "..KGYWWYYYYGOJJJJJJJOOGYYYYGGOK..",
    "..KYWYYYYYOOJKKKKKKKJOOGYYYYGOK..",
    ".KGYWYYYYGOOK.......KJJOGYYYGOOK.",
    ".KYWYYYYGOKK.........KKOOYYYGGOK.",
    ".KYWYYYYOOK...........KJJGYYYGOK.",
    "KGYYYYYYOK.............KJGYYYGOJK",
    "KGYYYYYGK...............KOGYYGOJK",
    "KGYYYYYGK...............KOGYYGOJK",
    "KGIYYYYGK...............KOGYYGOJK",
    "KGIYYYYGK...............KOGYGGOJK",
    "KGYIYYYGK...............KOGYYGOJK",
    "KGGIYYYGK...............KOGYYGOJK",
    "KGGIYYYYK...............KGGGYOOJK",
    "KOGIYYYYGK.............KOGGYGOJJK",
    ".KGGIYYYYOK...........KJGGGYOOJK.",
    ".KOGIYYYYGKK.........KKOGGYGOJJK.",
    ".KOGGIYYYYGOK.......KJOGGGYOOJJK.",
    "..KOGGIYYYYGOKKKKKKKOGGGGYOOJJK..",
    "..KOOGGIYYYYGGGOOOOGGGGGYGOJJJK..",
    "...KOOGGIYYYYYYGGGGGGGGGOOJJJK...",
    "...KOOOOGGGYYYYYYYYGGGGOOJJJJK...",
    "....KOOOOOGGGGGGGGGGGOOOJJJJK....",
    ".....KOOOOOOOGGGGGOOOOJJJJJK.....",
    "......KOOOOOOOOOOOOJJJOOJJK......",
    ".......KKOOOOOOJJJOOOOJJKK.......",
    ".........KKOJJJOOOJJJJKK.........",
    "...........KKKKJJJKKKK...........",
    "...............KKK..............."
  ] };
  const fastener = { x: -17, y: -11, rows: [
    ".........KKKKKKK.........",
    ".......KKYYYYYYGKK.......",
    ".....KKYYYYYYYYYGGKK.....",
    "....KYYYGGGGGGYYYGGGK....",
    "...KYYGGYYYYYYGGYYGGGK...",
    "..KYGGYWWWYYYYYGGGGGGGK..",
    ".KYYGYWWWWWYYYYYGGGGGGOK.",
    ".KYGYWWWWWYYYYYYGGGGGGOK.",
    "KGYYWWWWWYYYYYYYGGGGGGOJK",
    "KYGYYWWWYYYYYYYGGGGGGGOOK",
    "KYGYYYYYYYYYYYGGGGGGGGOJK",
    "KGGGYYYYYYYYYGGGGGGGGGOJK",
    "KGGGGYYYYYYGGGGGGGGGGOOJK",
    "KGGGGGIGGGGGGGGGGGGIGOJJK",
    "KGGGGGGIIGGGGGGGGIIGOOJJK",
    ".KGGGGOGGIIIIIIIIGGGOJJK.",
    ".KGGGGGOOGGGGGGGGGGOJJJK.",
    "..KGGGGGGOOOOOOOOOOJJJK..",
    "...KOGGGGGGGGGGGGJJJJK...",
    "....KOOOOGGGGGGJJJJJK....",
    ".....KKJOOOOJJJJJJKK.....",
    ".......KKJJJJJJJKK.......",
    ".........KKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 37, 1, 1);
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
    const t = frame % 54;
    paint(shield);
    const angle=.26*Math.sin(t*Math.PI/27)+.045*Math.sin(t*Math.PI/9);
    paint(handle,-5-Math.round(15*Math.sin(angle)),Math.round(15*(Math.cos(angle)-1)));
    paint(fastener);
    return canvas;
  };
})();
return pacifier_iso;
},
function(){
const feedingbottle_iso = (() => {
  // 哺乳瓶　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", O: "#cb6e2a", b: "#1552af",
    a: "#15295e", c: "#148cef", d: "#4dcfff", F: "#fff1ce",
    I: "#ffbe7e", n: "#a6f2ff"
  };
  const bottle = { x: -17, y: -31, rows: [
    "...............KKKKK...............",
    "..............KOOOOOK..............",
    ".............KOOIIOOOK.............",
    "............KOIIWIIIOOK............",
    "............KOIWIIIIIOOK...........",
    "...........KOIWIIIIIIOOK...........",
    "...........KOIWIIIIIIOOK...........",
    "...........KOIWIIIIIIOOK...........",
    "...........KOIIIIIIIIOOK...........",
    "...........KOIIIIIIIIOOK...........",
    "...........KOIIIIIIIIOOK...........",
    "..........KOOIIFFIIIIIOOK..........",
    ".......KKKOIIFFFFFIIIIOOOKK........",
    ".....KKnnOIIFFFFFFFIIIIOOOdKKK.....",
    "...KKnnnWWIFWFFFFFIIIIIIIOOnddK....",
    "..KnnnWWOIIWFFFFFIIIIIIIIIOOnndK...",
    "..KnWWnOIIFWFFFFIIIIIIIIIIOOnnddK..",
    ".KnWnnnOIFWFFFFIIIIIIIIIIIIOOnnddK.",
    ".KdnnnOIFFFFFFIIIIIIIIIIFIIOOndddK.",
    ".KdnnnnOOIIIIIIIIIFFFFFFIOOOnndddK.",
    ".KcddnnnOOOIIIIIIIIIIIIOOOOnddddaK.",
    ".KcnnddnnnOOOIIIIIOOOOOOOndddddaaK.",
    ".KcncdddddddOOOOOOOOOOddddddddddaK.",
    ".KcnccnndddddddddddddddddddddbdbaK.",
    ".KcnccncdnndnndnndddddddddcdbbdbaK.",
    ".KcnccncdncdncdncddccdccdbcdbbdbaK.",
    ".KccccncdncdncdncddccdccdbcdbbdbaK.",
    ".KcbccncdncdncdncddccdccdbcdbbbbaK.",
    "KWAcbbccdncdncdncddccdccdbccbbbaWWK",
    "KCASccbbbbcddcddcddccccccbbbbaaSCCK",
    "KCACScccccbbbbbbbbbbbbbbbbbbaaSACCK",
    "KCACCCSSccccccccccccccccbbbSSCAACBK",
    "KCACCCnnnnSScccccccccccSSnnnCCAASBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCAASBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCAASBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCnnnnnnnnnnnnnnnnnnnnnnCCACSBK",
    "KCACCCCCCCCCCCCCCCCCCCCCCCCCCCAASBK",
    "KCACWCCCCCCCCCCCCCCCCCCCCCCCCCAAABK",
    "KSACCWCCCCCCCCCCCCCCCCCCCCCCCCCCASK",
    "KSAACWWCCCCCCCCCCCCCCCCCCCCCCCCAASK",
    "KSSAACCWWCCCCCCCCCCCCCCCCCCCCCAASSK",
    ".KSSAACCCCCCCCCCCCCCCCCCCCCCCAASSK.",
    "..KSSAAAACCCCCCCCCCCCCCCCCAAAASSK..",
    "...KSSSSAAAAAACCCCCCCAAAAAASSSSK...",
    "....KKKSSSSSAAAAAAAAAAASSSSSKKK....",
    ".......KKKKSSSSSSSSSSSSSKKKK.......",
    "...........KKKKKKKKKKKKK..........."
  ] };
  const milk = { x: -12, y: -3, rows: [
    "........WWWWWWWWW........",
    "....WWWWWWWWWWWWWWWWW....",
    "..WWWWWWWWWWWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWWI",
    "WWWWWWWWWWWWWWWWWWWWWWWII",
    "WWWWWWWWWWWWWWWWWWWWWFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "WWWWWWWWWWWWWWWWWWWFFFFII",
    "FWWWWWWWWWWWWWWWWWWFFFFII",
    "FFWWWWWWWWWWWWWWWWWFFFFII",
    ".FFFWWWWWWWWWWWWWWWFFIII.",
    "..FFFFWWWWWWWWWWWFFIIII..",
    "....FFWWWWWWWFFFFFFII....",
    "........WWWWWFFFF........"
  ] };
  const scale = { x: -13, y: 1, rows: [
    "WW......................",
    "WW......................",
    "WW................bbbbbb",
    "WW................bbbbbb",
    "WW......................",
    "WW......................",
    "WW..................ccc.",
    "WW......................",
    "WW......................",
    "WW......................",
    "CC................bbbbbb",
    "CC................bbbbbb",
    "CC......................",
    "CC......................",
    "CC..................ccc.",
    "WW......................",
    "WW......................",
    "WW......................",
    "WW................bbbbbb",
    "..................bbbbbb",
    "........................",
    ".C......................",
    "..C.....................",
    "...CC...................",
    ".....CCC................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const angle=.14*pulse(t,2,16,21,38),deg=angle*180/Math.PI;
    const wave=Math.sin((t-8)*Math.PI/12)*pulse(t,3,12,35,48);
    turn(bottle,0,0,deg,0,0,true);
    // 乳面は容器の傾きから少し遅れて戻る
    const rows=milk.rows.map((row,j)=>Array.from(row,(c,i)=>{
      if(c===".")return c;
      const x=i+milk.x,y=j+milk.y;
      const half=4.9*Math.sqrt(1-(x/12.5)**2);
      const height=6+x*(wave/7-angle);
      if(y<height-half)return ".";
      if(y<=height+half)return y<height-half+1?"I":x< -5&&y<height?"W":"F";
      return y>20.75+half||Math.abs(x)>11?"I":x>6||y>18+half?"F":"W";
    }).join(""));
    turn({...milk,rows},0,0,deg);
    turn(scale,0,0,deg);
    return canvas;
  };
})();
return feedingbottle_iso;
},
function(){
const babybib_iso = (() => {
  // よだれかけ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", G: "#ffb42b", Y: "#ffde60", O: "#e87518",
    H: "#8e3920", T: "#f59330", F: "#fffdd3", I: "#fff19c",
    J: "#b2501e"
  };
  const bib = { x: -25, y: -30, rows: [
    "......................OOOOOOOOOO...................",
    "....................HOOJJJYYYYYOOO.................",
    "...................HOYJFFIJYYYYYYOO................",
    "..................HHOJFFFIYJYYYYYYYO...............",
    "...............HHHHHOJIIIYGJYYYYYYYYO..............",
    "..............HHJJHHHJYIYYOJYYYYYYYYO..............",
    "............HHJJOITHHHJGGOJYYYYYYYYYOHH............",
    "...........HHJOIITGGHHHJJJYYYYYYYYOOHJHH...........",
    "..........HJJOITGGGJJHHHHOOOOOOOOOOHGOJJH..........",
    ".........HJJOITGGOJJTTTHHHHHHHHHHHHGTGOJJH.........",
    "........HHJOITGYJJTTTT...HHHHHHHHJJYGGTOJHH........",
    "........HJOITGYJJTTT...........TTTJJYGGTOJH........",
    ".......HJOITGYOJTTT.............TTTJOYGGOOJH.......",
    ".......HJOIGYYJTTT...............TTTJYYGTOJH.......",
    "......HJOTIGYOJTT.................TTJOYGGTOJH......",
    "......HJOIGYYJTT...................TTJYYGTOJH......",
    ".....HJJOIGYOJTT...................TTJOYGTOJJH.....",
    ".....HJOTIYYOTTT...................TTTOYGGTOJH.....",
    ".....HJOTGYYOTT.....................TTOYYGTOJH.....",
    "....HJOTGYYYOTT.....................TTOYYGGTOJH....",
    "....HJOTGYYYOTT.....................TTOYYGGTOJH....",
    "....HJOTGYYYOTT.....................TTOYYGGTOJH....",
    "....HJOTGYYYOTT.....................TTOYYYGTOJH....",
    "...HJOTGYYYYOTTT...................TTTOYYYYGTOJH...",
    "...HJOFGYYYYOOTT...................TTOOYYYYGTOJH...",
    "...HJOFGIIIYYOTT...................TTOYYYYYGTOJH...",
    "...HJOFIIIIIIOOTT.................TTOOYYYYYGTOJH...",
    "..HJOFIIIIIIIIOTTT...............TTTOYYYYYYYGTOJH..",
    "..HJOFIIIIIIIIOOTTT.............TTTOOYYYYYYYGTOJH..",
    "..HJOFIIIFIIIIIOOTTT...........TTTOOYYYYYYYYGTOJH..",
    "..HJOFIIIFIIIIIIOOTTTT.......TTTTOOYYYYYGYYYGTOJH..",
    ".HJOFIIIFIIIIIIIIOOOTTTTTTTTTTTOOOYYYYYYYGYYYGTOJH.",
    ".HJOFIIIFIIIIIIIIIYOOOTTTTTTTOOOYYYYYYYYYGYYYGTOJH.",
    ".HJOTIIFIIIIIIIIIIYYYYOOOOOOOYYYYYYYYYYYYYGYYGTOJH.",
    ".HJOTIIFIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYYYGYYGTOJH.",
    "HJOTGIIFIIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYYYGYYGTOJH",
    "HJOTGYIFIIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYYYGYYGTOJH",
    "HJFTGYIIFIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYYYGYYGTOJH",
    "HJFTGYIIFIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYYYGYYGTOJH",
    "HJFTGYIIFIIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYYGYYGTOJH",
    "HJFTGYYIIIIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYYGYYGTOJH",
    "HJFTGYYIIIIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYGYYYGTOJH",
    "HJFTGYYIIIIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYGYYYGTOJH",
    "HJOFGYYYIIIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYYGYYYGTOJH",
    "HJOFTGYYIIFIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYYGYYGTTOJH",
    ".HJOFGYYYIIFIIIIIIIIIIYYYYYYYYYYYYYYYYYYYYGYYGTOJH.",
    ".HJOFTGYYYIIFIIIIIIIIIIYYYYYYYYYYYYYYYYYYIYYGTTOJH.",
    "..HJOFGYYYYIIFIIIIIIIIIIYYYYYYYYYYYYYYYGIYYYGTOJH..",
    "..HJJOFGYYYYIIFIIIIIIIIIYYYYYYYYYYYYYYGYIYYGTOJJH..",
    "...HJOOFGYYYYIIFFIIIIIIIIYYYYYYYYYYYYGYIYYGTOOJH...",
    "....HJOOFGGYYYIIIFFIIIIIIYYYYYYYYYYYYIIYGGTOOJH....",
    "....HHJTTTGGYYYIIIIIIIIIIYYYYYYYYYYIIYYGGTOOJHH....",
    ".....HHJOTTTGGYYIIIIIIIIYYYYYYYYYYIYYGGTTTOJHH.....",
    ".......HJJOTTTGGGYYIIIIYYYYYYYYYYYGGGTTTOJJH.......",
    "........HHJJOTTTTGGGGGYYYYYYYGGGGGTTTTOJJHH........",
    ".........HHJJJOTTTTTTTGGGGGGGTTTTTTTOJJJHH.........",
    "...........HHHJJJOOOTTTTTTTTTOOOOOJJJHHH...........",
    ".............HHHHJJJJOOOOOOOOOJJJJHHHH.............",
    "................HHHHHJJJJJJJJJHHHHH................",
    ".....................HHHHHHHHH....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 39, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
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
    const t = frame % 48;
    const a=Math.sin(t*Math.PI/24);
    for(const rim of [true,false])each(bib,(x,y,c)=>{
      const u=x+Math.round((y+25)*(.056*a+.014*Math.sin(t*Math.PI/12-y/7)));
      if(rim)disc("K",u,y,1);
      else dot(u,y,c);
    });
    return canvas;
  };
})();
return babybib_iso;
},
function(){
const diaper_iso = (() => {
  // おむつ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#7b8fb4", A: "#acc9eb",
    C: "#dbf3ff", W: "#ffffff", Z: "#1398b5", X: "#46d9cd",
    z: "#9cfcef", n: "#a6f2ff", Q: "#104a64"
  };
  const pad = { x: -28, y: -23, rows: [
    ".....................KKKKKKKKKKKKKKK.....................",
    "...............KKKKKKWWWWWWWWWWWWWWWKKKKKK...............",
    "...........KKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKK...........",
    "........KKKWWWWWWWWWWWWWBBBBBBBBBWWWWWWWWWWWWWKKK........",
    "......KKWWWWWWWWBBBBBBBBBBBBBBBBBBBBBBBBBWWWWWWWWKK......",
    "....KKWWWWWWBBBBBBSSSSSSSSSSSSSSSSSSSBBBBBBBBWWWWWWKK....",
    "...KWWWWWBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBWWWWWK...",
    "..KWWWWBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBWWWWK..",
    ".KWWWWBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBWWWWK.",
    "KWWWWBSSSSSSSSSSAASAAAAAAAAAAAAAAAAAAASSSSSSSSSSSSBBWWWWK",
    "KWWWBSSSSSSSAASAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBBBWWWK",
    "KWWWSSSSSASAAAAAAAAAAAACCCCCCCCCCCAAAAAAAAAAAASSSSSBBWWWK",
    "KWWWSSSAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAASSSBBWWWK",
    "KWAWSSAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAASSBWWWQK",
    "KQAAASAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASBWWQQZK",
    "KZQQAAAWAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABWQQXZZK",
    "KZZXQQAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAQQQXXzZZK",
    "KZZzXXQQQAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCQQQQQXXXXzzXZZK",
    "KZZXzzXXXXQQQQQWWWCCCCCCCCCCCCCCCCCCCCCQQQQXXXzzzzzXXXZZK",
    "KZZXXXzzzzzXXXQQQQWWWWWWWCCCCCCCCCAWWWWQXzzzzzXXXXXXXXZZK",
    "KZZXXXXXXXXzzzzzXQWWWWWWWWWWWWWWWWWWWWWQXXXXXWWWWXXXXXZZK",
    "KZZXXXXXWWWWXXXXXQCCCWWWWWWWWWWWWWWWCCCQXXXXXXnnnXXXXXZZK",
    "KZZXXXXXnnnXXXXXXQCCCCWWWWWWWWWWWWWWCCQZXXXnnnXXXXXXXZZZK",
    "KZZZXXXXXXXnnnXXXZQWWWWWWWWWCCCCCCCCCCQZXXXXXXXXXXXXZZZQK",
    "KQZZZXXXXXXXXXXXXZQAAAAAAAWWWWWWWWWWAAQZZXXXXXXXXXZZZQQK.",
    ".KQQZZZXXXXXXXXXZZQWWWWWWWAAAAAAAAAAWWQQZZZXXXZZSSSQQABK.",
    ".KBCQQSSSZZXXXZZZQQWWWWWWWWWWWWWWWWWWWWQQZZZQQQSCWAAAABK.",
    ".KBCAAAWCSQQQZZZQQWWWWWWWWWWWWWWWWWWWWWWWQQQWWSSAAWWAABK.",
    ".KBAAWWAASSCCQQQWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWWSAAAAWCAK.",
    ".KACWAAAASCCCSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSSAAAAACK.",
    ".KCAAAAASSSCCSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWSCWAAAAAAAK.",
    ".KAAAAAAAWCSCSSAWWWWWWWWWWWWWWWWWWWWWWWWWWSWSSAAWWAASKK..",
    ".KBBSAAWWAASSCSAWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSAAAAWCAK...",
    "..KBACWAAAASCCSAWWWWWWWWWWWWWWWWWWWWWWWWWWSWSSSAAAAACK...",
    "..KBCAAAAASSSCSACWWWWWWWWWWWWWWWWWWWWWWWWWSSCWAAAAAAAK...",
    "...KAAAAAAAWCSSAACWWWWWWWWWWWWWWWWWWWWWWWSSSAAWWAASKK....",
    "....KBSAAWWAASSSACCWWWWWWWWWWWWWWWWWWWWWWSWSAAAAWCAK.....",
    ".....KACWAAAASSSAACCWWWWWWWWWWWWWWWWWWWWSWSSSAAAAACK.....",
    ".....KCAAAAASSSSSACCCCWWWWWWWWWWWWWWWWWSCSCWAAAAAAAK.....",
    ".....KAAAAAAAWCSSSACCCCWWWWWWWWWWWWWWWWCSSAAWWAASKK......",
    "......KKSAAWWAASSSAACCCCCWWWWWWWWWWWWCCCCSAAAAWCAK.......",
    ".......KACWAAAASSSSAACWWWCCCCCCCCCCCCCSCCSSAAAAACK.......",
    ".......KCAAAAASSASSAAACCCWWWWWWWWCCCCSCCCASSAAAAAK.......",
    ".......KAAAAASSAAASSAAACCCCCCCCCCCCCCCCCAABBSSSKK........",
    "........KKSSSBBBBBASSAAAAACCCCCCCCCCCAAABBBKKKK..........",
    "..........KKKKKBBBBBBSSAAAAAAACCCAAAAABBBKK..............",
    "...............KKKBBBBBSSSAAAAAAAAASBBBKK................",
    "..................KKKKKKKKSSSSSSSKKKKKK..................",
    "..........................KKKKKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 37, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const spread=pulse(t,2,16,22,38);
    stretch(pad,0,20,1+.077*spread,1-.056*spread);
    return canvas;
  };
})();
return diaper_iso;
},
function(){
const cradle_iso = (() => {
  // ゆりかご　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", A: "#acbfdf", W: "#fffefa", O: "#cd702f",
    H: "#7e3823", q: "#401e27", T: "#ec9345", F: "#fff1c0",
    I: "#ffd588", J: "#ab4e27", j: "#51232b"
  };
  const basket = { x: -28, y: -23, rows: [
    "...........qqqq............................................",
    "........qqqJJJJqqq.........................................",
    ".......qJJJJJHHHHJqq.......................................",
    ".....qqJJJHHHHOOOHHHq......................................",
    "....qJJJJHHOOIIIOOOOHq.....................................",
    "...qJJJHHHOIITTTIIIOOHq....................................",
    "...qJJHHOIITTTTTTTTTOHHq...................................",
    "..qJJJHOITTTTTTTTTTTOOHq...................................",
    "..qJJHHITTTTTTTTTTTTOOHq...................................",
    ".qJJJHOITTTTTTTTTTTOIIOq...................................",
    ".qJJHHITTTTTTTTTTTTOOOIIO..................................",
    ".qJJHITTTTTTTTTTTTTOOOOOIIO................................",
    ".qJJHTTTTTTTTTTTTTTTHOOOOOIIO..............................",
    ".qJJHTTTTTTTTTTTTTTTHHJOOOOOIIO............................",
    ".qJJHTTITOTTTTTTTTTTHHJJJOOOOOIIO..........................",
    ".qJJHTTITOTTTTTTTTTFHHJJJJJOOOOOIIO........................",
    ".qJJOIOITOTTTTTTOFFFFFJJJJJJJOOOOOIIO......................",
    ".qJHOOIIOOTTTTTTFFFWWWWFJJJJJJJOOOOOIIO....................",
    ".qJHOOOOIIOTTTFFFWWWWFFWWFJJJJJJJOOOOOIIO..................",
    ".qJHHOOOOOIIOFFWWWWWWWWFFWWFJJJJJJJOOOOOIIO................",
    ".qJJHHHOOOOOIIOFWWWWWWWWWFFWWFJJJJJJJOOOOOIIO..............",
    ".qJJHHHHHOOOOOIIOWWWWWWWWWWFFWWFJJJJJJJOOOOqqqq............",
    ".qJJHTTHHHHOOOOOIIOIIIIIIFFFFFFWWFJJJJJJqqqJJJJqqq.........",
    ".qJJHTTjIHHHHOOOOOIIOWWFFIIFFFFFFWWFJJJqJJJJJHHHHJqq.......",
    ".qJJHOTjIOjHHHHOOOOOIIOFFFFIIFFFFFFWWqqJJJHHHHOOOHHHq......",
    ".qJJHOAjIOjFjHHHHOOOOOIIOFFFFIIFFFFFqJJJJHHOOIIIOOOOHq.....",
    ".qJJHOTjIOjAjIOHHHHOOOOOIIOFFFFIIFFqJJJHHHOIITTTIIIOOHq....",
    "..qJHOTjIOjAjIOjFHHHHOOOOOIIOFFFFIIqJJHHOIITTTTTTTTTOHHq...",
    "..qJJOTjIOjAjIOjAjIHHHHOOOOOIIOFFFqJJJHOITTTTTTTTTTTOOHq...",
    "..qJJOTjIOjTjIOjAjIOjHHHHOOOOOIIOFqJJHHITTTTTTTTTTTTOOHq...",
    "..qJOTOIIOjTjIOjAjIOjFjHHHHOOOOOIqJJJHOITTTTTTTTTTTTOOHq...",
    "..qHOOTTIIjTjIOjTjIOjAjIOHHHHOOOOqJJHHITTTTTTTTTTTTTOOHq...",
    "..qHOOOOTTIIjIOjTjIOjAjIOjFHHHHOOqJJHITTTTTTTTTTTTTTOOHq...",
    "..qHHOOOOOTTIIOjTjIOjAjIOjAjIHHHHqJJHTTTTTTTTTTTTTTTOOHq...",
    "..qJHHHOOOOOTTIITjIOjTjIOjAjIOjHHqJJHTTTTTTTTTTTTTTTOOHq...",
    "..qJJHHHHOOOOOTTIIIOjTjIOjAjIOjAjqJJHTTITOTTTTTTTTTTOOHq...",
    ".TqJJOTHHHHOOOOOTTIIjTjIOjTjIOjAjqJJHTTITOTTTTTTTTTTOOHq...",
    "OOqJJOTOHHHHHOOOOOTTIIjIOjTjIOjAjqJJHTTITTOTTTTTOTTTOOHq...",
    "jOqJJOHHHHHHHHHOOOOOTTIIOjTjIOjAjqJJHTTITTOTTTTTOTTTOOHq...",
    "jOqJTjHHHHHHHHHHHOOOOOTTIITjIOjTjqJJHTTITTOTTTTTOTTTOOHq...",
    ".jOTTjjjHHHHHHHHHHHOOOOOTTIIIOjTjqJJHOTITTOTTTTTOTTTOOHq...",
    ".jOOTTjjjjHHHHHHHHHHHOOOOOTTIIjTjqJJHOTITTOTTTTTTTTTOOHq...",
    "..jOTTTIjjjjHHHHHHHHHHHOOOOOTTIIjqJJHOTTTOTTTTTTTTTTOOHq...",
    "..jOOTTIHHjjjjHHHHHHHHHHHOOOOOTTIIqJHOTTTOTTTTTTTTTOOOHqT..",
    "...jOOTTIH..jjjjHHHHHHHHHHHOOOOOTTqJJOTTTOTTTTTTTOOOOOHqTT.",
    "...jjOOTTI....jjjjHHHHHHHHHHHOOOOOqJJOTTTOTTTTTOOOOOOHHqTOO",
    "....jjOOTTI.....jjjjHHHHHHHHHHHOOOqJJOTTTTTOTOOOOOOHHHHqOOj",
    ".....jjOOTTI......jjjjHHHHHHHHHHHOqJJOTTTOOOOOOOOHHHHHqOOjj",
    "......jjOOTTI.......jjjjHHHHHHHHHHqJJOTOOOOOOOOHHHHHqqOOjj.",
    ".......jjOOTTIT.......jjjjHHHHHHHHqJJOOOOOOOOHHHHHqqjOjjj..",
    "........jjOOTTIIT.......jjjjHHHHHHqJJOOOOOOHHHHHqqjjjjj....",
    ".........jjOOTTTIIT.......jjjjHHHHqJJOOOOHHHHHqqjj.........",
    "..........jjOOOTTTIITTT.....jjjjHHqJJOOHHHHHqqj............",
    "...........jjOOOOTTTIIIITTT...jjjjqJJHHHHHqqj..............",
    "............jjjOOOOTTTTTIIIITTTTjjqJJHHHqqj................",
    "..............jjjOOOOOOTTTTTIIITTTjqJHqqjjj................",
    "................jjjOOOOOOOOTTTTTTOOOqqjOjj.................",
    "..................jjjjjOOOOOOOOOOOOOOOjjj..................",
    "......................jjjjjOOOOOOjjjjjj....................",
    "..........................jjjjjjjj........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 33, 1, 1);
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
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const rocking=Math.sin(t*Math.PI/30);
    turn(basket,-7,32,.092*rocking*180/Math.PI,-Math.round(2*rocking),0,true);
    return canvas;
  };
})();
return cradle_iso;
},
function(){
const toybrick_iso = (() => {
  // 組み立てブロック　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefa", R: "#fa3a48", E: "#bb1531",
    M: "#781935", P: "#ff827e", t: "#ea263b", p: "#ffb6a2"
  };
  const brick = { x: -30, y: -4, rows: [
    ".....................KKKKKKK.................................",
    "..................KKKMMMMMMMKKK..............................",
    ".................KMMMpppppPPMMMK.............................",
    "................KMpppWWPPPPPPPpMK............................",
    "...............KMppWWPPPPPPPPPPpMK...........................",
    "...............KMRRPPPPPPPPPPPRRMK...........................",
    ".........KKKKKKKMPRRRPPPPPPPRRPPMKKKKKKK.....................",
    "......KKKMMMMMMMMRpRRRRRRRRRPPPMMMMMMMMMKKK..................",
    ".....KMMMpppppPPMMMPPPPPPPPPREMMMpppppPPMMMK.................",
    "....KMpppWWPPPPPPPpMPPPPPPPRRMpppWWPPPPPPPpMK................",
    "...KMppWWPPPPPPPPPPpMPPPPPPRMppWWPPPPPPPPPPpMK...............",
    "...KMRRPPPPPPPPPPPRRMPPPPPPRMRRPPPPPPPPPPPRRMK...............",
    "...KMPRRRPPPPPPPRRPPMRRRRRREMPRRRPPPPPPPRRPPMKKKKKKK.........",
    "...KMRpRRRRRRRRRPPPMMMMMMMMMMRpRRRRRRRRRPPPMMMMMMMMMKKK......",
    "..KKMRpPPPPPPPPPREMMMpppppPPMMMPPPPPPPPPREMMMpppppPPMMMK.....",
    ".KPWMRpPPPPPPPPRRMpppWWPPPPPPPpMPPPPPPPRRMpppWWPPPPPPPpMK....",
    "KWWMEEPppPPPPPPRMppWWPPPPPPPPPPpMPPPPPPRMppWWPPPPPPPPPPpMK...",
    "KppMEERRRPPPPPPRMRRPPPPPPPPPPPRRMPPPPPPRMRRPPPPPPPPPPPRRMK...",
    "KREMEERRRRRRRRREMPRRRPPPPPPPRRPPMRRRRRREMPRRRPPPPPPPRRPPMK...",
    "KRPpMEEEERRRRRREMRpRRRRRRRRRPPPMMMMMMMMMMRpRRRRRRRRRPPPMMK...",
    "KRPpRMMEEEEEEEEEMRpPPPPPPPPPREMMMpppppPPMMMPPPPPPPPPREEMMKK..",
    "KRPpRRRMMMEEEEEMMRpPPPPPPPPRRMpppWWPPPPPPPpMPPPPPPPRREEMMPPK.",
    "KRPpRRRRRRMMMMMMEEPppPPPPPPRMppWWPPPPPPPPPPpMPPPPPPRREEMEMPPK",
    "KRPpRRRRRRRREppMEERRRPPPPPPRMRRPPPPPPPPPPPRRMPPPPPPREMMMEMpEK",
    "KRPpRRRRRRRRRREMEERRRRRRRRREMPRRRPPPPPPPRRPPMRRRRRREEMMEEMREK",
    "KRPtRRRRRRRRRRRRMEEEERRRRRREMRpRRRRRRRRRPPPMMRRRRRREEEEEMRtEK",
    "KRPtttRRRRRRRRRRRMMEEEEEEEEEMRpPPPPPPPPPREEMMEEEEEEEEEMMtttEK",
    "KRPtttttRRRRRRRRRRRMMMEEEEEMMRpPPPPPPPPRREEMMMEEEEEMMMtttttEK",
    "KRPtttttttRRRRRRRRRRRRMMMMMMEEPppPPPPPPRREEMEMMMMMMRttttttEEK",
    "KRPtttttttttRRRRRRRRRRRREppMEERRRPPPPPPREMMMEMppRRttttttttEEK",
    "KRPtttttttttttRRRRRRRRRRRREMEERRRRRRRRREEMMEEMRRttttttttttEEK",
    "KRttttttttttttttRRRRRRRRRRRRMEEEERRRRRREEEEEMRtttttttttttEEEK",
    "KEttttttttttttttttRRRRRRRRRRRMMEEEEEEEEEEEMMtttttttttttEEEEEK",
    "KEEEttttttttttttttttRRRRRRRRRRRMMMEEEEEMMMttttttttttttEEEEEEK",
    "KMMEEEttttttttttttttttRRRRRRRRRRRRMMMMMRtttttttttttttEEEEEEEK",
    "KMMMMEEEttttttttttttttttRRRRRRRRRRRPPRtttttttttttttEEEEEEEEEK",
    "KMMMMMMEEEttttttttttttttttttRRRRRRRPMtttttttttttttEEEEEEEEEEK",
    ".KKMMMMMMEEEttttttttttttttttttttRRRPMttttttttttttEEEEEEEEREEK",
    "...KKMMMMMMEEEtttttttttttttttttttttPMttttttttttEEEEEEEEREEEEK",
    ".....KKMMMMMMEEEtttttttttttttttttttPMEttttttttEEEEEEEEEEEEMMK",
    ".......KKMMMMMMEEEtttttttttttttttttPMEtttttttEEEEEEEEEEEMMMMK",
    ".........KKMMMMMMEEEtttttttttttttttPMEtttttEEEEEEEEEEEMMMMKK.",
    "...........KKMMMMMMEEEtttttttttttttPMEttttEEEEEEEEEEMMMMKK...",
    ".............KKMMMMMMEEEtttttttttttPMEtttEEEEEEEEEMMMMKK.....",
    "...............KKMMMMMMEEEtttttttttPMEtEEEEEEEEEMMMMKK.......",
    ".................KKMMMMMMEEEtttttttPMEEEEEEEEEMMMMKK.........",
    "...................KKMMMMMMEEEtttttPMEEEEEEEMMMMKK...........",
    ".....................KKMMMMMMEEEtttPMEEEEEMMMMKK.............",
    ".......................KKMMMMMMEEEtPEEEEMMMMKK...............",
    ".........................KKMMMMMMEEEEEMMMMKK.................",
    "...........................KKMMMMMMEMMMMKK...................",
    ".............................KKMMMMMMMKK.....................",
    "...............................KKMMMMK.......................",
    ".................................KKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 17, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const height=pulse(t,3,8,10,15),y=-Math.round(4*height);
    paint(brick,0,y);
    for(let i=0;i<3;i++)for(const j of [1,0]){
      const age=t-(16+4*i-2*j);
      if(age>=0&&age<6){
        const u=-6+i*12-j*12+age-3,v=1+i*6+j*6+y;
        line("W",u,v,u+1,v);
      }
    }
    return canvas;
  };
})();
return toybrick_iso;
},
function(){
const pinwheel_iso = (() => {
  // かざぐるま　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#25162c", W: "#fffefa", R: "#f33743", E: "#bd1734",
    M: "#7a1536", P: "#ff7f7d", G: "#ffbf24", Y: "#fff18b",
    O: "#e67926", H: "#773520", q: "#30213d", b: "#1a54b2",
    a: "#1b2b61", c: "#198be8", V: "#124135", N: "#167341",
    U: "#43b746", L: "#b1ed58", d: "#55cdff", F: "#fff4d0",
    I: "#ffe1a0", J: "#af5126", z: "#9dffeb", n: "#bdffff"
  };
  const shaft = { x: -3, y: -2, rows: [
    "...KK...",
    "..KHHK..",
    ".KHHHJK.",
    "KHOOOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOIOJHK",
    "KHOOOJHK",
    ".KOOOOK.",
    "..KHHK..",
    "...KK..."
  ] };
  const rotor = { x: -22, y: -22, rows: [
    "..................qqqqqqqqqqqqqqqqq..........",
    "...............qqqMMMMMMMMMMMMMMMMMq.........",
    "..............qMMMMMPWWWWWWWPPPPEMq..........",
    ".............qMMMPWWWPPPPPPPRRREEMq..........",
    "............qMMPWWPPPPRRRRRRRRREMq...........",
    "...........qMMPWPPPPRRRRRRRRRREEMq...........",
    "...........qMMPPPPRRRRRRRRRRRREMq............",
    "...........qMERPPRRRRRRRRRRRREEMq............",
    "..........qMMEEPRRRRRRRRRRRREEMq.............",
    ".q........qMEEPRRRRRRRRRRRRREEq..............",
    "qJqq......qMEEEPPRRRRRRRRRREEMq..qqqq........",
    "qJJJqq....qMEMEEEPRRRRRRRRREEqqqqaaaaqqq.....",
    "qJOOJJqq...qEEEEEEPRRRRRRREEqqaabbbbaaaaq....",
    "qJYOOOJJq..qMEEEEEPRRRRRRERqabbbbabbbbaaaq...",
    "qJYGGOOOJqqqMEMEEEEPRRRRREqabaabbbbdbcddaaq..",
    "qJYGGGGOOOJqqEMMEEEEPRRREEqbaabbbbdcdddndaaq.",
    "qJYGGGGGOOOOJqqMMEEEERRREqaaabbbbbdccdddnaaq.",
    "qJFYGGGGGGOOOOJqMMEEERREqababbbbbdccccddndaq.",
    "qJFYGGGGGGGGOGOOqqMMEERRqbabbbbddccccccddnaaq",
    "qJFYGGGGGGGGGOOOOOqqMERqbaabbbdccccccccddnaaq",
    "qJFYGGGGGGGGGGGOOOOOqqqababbbdccccccccccdndaq",
    "qJFYGGGGGGGGGGGGGOGOOOqbbbbcccccccccccccddnaq",
    "qJFYGGGGGGGGGGGGGGGGOOJqqccccccccccccccccdnaq",
    "qJFYYGGGGGGGGGGGGGOOOOqNVqcbcccccccccccccdnaq",
    "qJYFYGGGGGGGGGGYOOOJOJqNNNqqbbcccccccccccdnaq",
    "qJJFYYGGGGGGGGYOOOJJOqUNVVNVqbbbcccccccccdnaq",
    "qJJFYYGGGGGGYYOOOOJOqUUNNVVNVqqcbccccccccdnaq",
    ".qJYFYYGGGGYOOOOOJOJqNUUNNNVVNVqbbbccccccdnaq",
    ".qJJFYYYGGYOOOOOJJJqNUUUNNNNVVNVqbbbbcccccdaq",
    ".qJJYFYYYGYOOOOJJOqNNUUULNNNNVVNqqabbbccccdaq",
    "..qJJYYGOYOOOOJJOJqNUUUUULNNNNVNVqqqabbbccdaq",
    "...qJJJOOOOJOOOOJqUNUUUUUULNNNNNVq..qaabbbdaq",
    "....qJJJJOOOOJJqqNNUUUUUUULNNNNNNq...qqaabbaq",
    ".....qqqJJJJqqqqNNUUUUUUUUULNNNVNVq....qqaaaq",
    "........qqqq..qVNNUUUUUUUUUULLNNNVq......qqaq",
    "..............qNNUUUUUUUUUUUUULNNVq........q.",
    ".............qVNNUUUUUUUUUUUULNNVVq..........",
    "............qVNNUUUUUUUUUUUULLUNVq...........",
    "............qVNUUUUUUUUUUUULLLLVVq...........",
    "...........qVNNUUUUUUUUUULLLLzLVVq...........",
    "...........qVNUUUUUUUUULLLLzzLVVq............",
    "..........qVNNUUULLLLLLLzzzLVVVq.............",
    "..........qVNLLLLzzzzzzzLVVVVVq..............",
    ".........qVVVVVVVVVVVVVVVVVqqq...............",
    "..........qqqqqqqqqqqqqqqqq.................."
  ] };
  const cap = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "...KYFYYGK...",
    "..KFFFFYYGK..",
    ".KFWWWFFYGGK.",
    ".KFWWWFYYGGK.",
    "KYFWWWYYYGGHK",
    "KYYYYYYYGGOHK",
    "KGYYYYYGGGOHK",
    ".KGYYGGGGOHK.",
    ".KOGGGGOOHHK.",
    "..KOOOOOHHK..",
    "...KHHHHHK...",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 34, 1, 1);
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
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(shaft);
    const w=t*Math.PI/32;
    turn(rotor,0,0,(w+.52*Math.sin(w))*180/Math.PI,0,0,true);
    paint(cap);
    return canvas;
  };
})();
return pinwheel_iso;
},
function(){
const rockinghorse_iso = (() => {
  // 木馬　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", R: "#f33743", M: "#7a1536",
    P: "#ff7f7d", G: "#ffbf55", Y: "#fff393", O: "#cd702f",
    H: "#7e3823", q: "#301524", T: "#ec9345", F: "#fff1c0",
    I: "#ffd588", J: "#ab4e27", j: "#541f25"
  };
  const horse = { x: -26, y: -27, rows: [
    "...........................................q...............",
    "..........................................qHqq.............",
    ".............................qqqq........qHHHHq............",
    "............................qHHTHqq......qHHTHHq...........",
    "............................qHHOTHHqqqqqqHHTTHHq...........",
    "............................qHHOTOHHHjjjqHHTTHHq...........",
    "............................qHHOOTjjjHHjjjjTTTHq...........",
    "............................qHHOOOjHHjjHHjjjOTHq...........",
    "............................qHHOOOjjjjjjjjjjOOHq...........",
    "............................qHHHOOjjjjjjjTjjjOJq...........",
    "............................qHHHHHjjHTjjTITTOOOq...........",
    "............................qHHHHHHHHTTTTTIITOOJq..........",
    "............................qTTTTTTTTTTTTTTTTTOOq..........",
    "...........................qTTTTTTTTTqqqTTTTTTTOHq.........",
    "..........................jqTTTTTTTTqqWWqTTTTTTTOq.........",
    "...........................qTTTTTTTTqqWWqTTTTTTTOOq........",
    "...........................qOTTTTTTTqqqqqTTTIIIFIIIqq......",
    "..........................jqOTTTTTTTqHHHqTJIIIFFFFFIIq.....",
    "..................jj......jjqOTTTTTTTqqqTJIIIIFFFFFFIIq....",
    ".................jMMjj...jjJqOOOOOOOOTTTTJIIIIFFFFFFFIq....",
    "...............jjMRMMMjjjjjJjjjOOOOOOOOTJJIIIIIFFHHHFIIq...",
    ".............IjMRRRRRMMMMjjjjMMjOOOOOOOOJJIIIIIIFHHHFIIq...",
    "......HHHH.IIjMRPRRRRRRMMMMMMRRMjJJJJJOOJJIIIIIIIHHHIIIq...",
    "..HHHHOOOHTIIjMRRPPRRRRRRMMRRPRMjJJJJJJJOJJIIJIIIIIIIIIq...",
    ".jHOOOHHHTTTIjMMRRRPPRRRRRRRPRRMMjHHHHHHHJJIIIJJJJIIIIIq...",
    ".jHHHHHHHTTTTTjMRRRRRHHHPPPPRRRMMjqqqHHHqqJJIIIIIIIIIIq....",
    ".jjjjjjjOOTTTTjMMRRRHFFYHRRRRRMMjTTTTqqqHqJJJJIIIIIIIJq....",
    "..jjjjjjOOOTTTjMMRRHFFFYGHRRRRMMjTTTTOOOHHqqJJJJJJJJJq.....",
    "........OOOOOTjMMRRHYFYYGHRRRRMjTTTTOOOOH...qJJJJJJqq......",
    ".........OOOOOjMMMRHYYYGOHRRRMMjTTTTOOOHH....qqqqqq........",
    ".........OOOOOOjMGRRHGOOHRRRRMjOTTTOOOOHH..................",
    ".........JOOOOOjMMGGRHHHRRRRGMjOOOTOOOHHOO.................",
    "..........JOOOOjMMMMGGRRRRRGMjOOOOOOOOHHOOq................",
    "..qqq......JOOOOjjMMMMGGGGGMMjOOOOOOOOHHOOJq...............",
    ".qOIOq......JJOOOOjjMMMMMMMMjOOOOOOOOHHOOOOq...............",
    "qjOIOjq.....OJJJJOOOjjjMMMjjHHHOOOOOOHHOOOOJq..............",
    "qjOOIOq.....OOHJJJJJOOOjjjOOHHHHOOOHHHHOOOOJq..............",
    "qjOOIOjq...OOTOHHJJJJJJJJOOOOOHHHHHHHHOOOJJJq..............",
    "qjjOIOjq..OOOTOOOHHHJJJJJJJJJJJHHHHHHHJJJJJJJ..............",
    ".qjOIOjq..OOTOOOOqqHHHHHJJJJJJJJHHHHHJJJJJJJJq.............",
    ".qjOOIOq.OOOTOOOOqqqqHHHHHHHHHHJJJHJJJHHJJJJJq.............",
    ".qjOOFOjqOOTOOOOqqqqOq.jjHHHHHHHHHHHHHqqJJJJJq........qqq..",
    ".qjjOOFOqOTOOOOqqqqOFFqq....jjjjjjjOOqqqJJJJJJq......qOIOq.",
    "..qjOOOFOqqOOOOqqqOOOIFFqq....qqTOOOOOqqJJJJJJq....qqOIOOjq",
    "..qjjOOOFFOqOOqq..jOOOOIFFqq...qOTOOOOqqqJJJJJq...qOIIOOOjq",
    "...qjjOOOOFOqOqq..jjOOOOOIIOqqqqqTOOOOqqqJJJJJJ.qqOIOOOOjjq",
    "....qjjOOOOFOqq...qjjjOOOOOIIIOqqTOOOOO.qJJJJJqqqIIOOOOjjq.",
    ".....qjjjOOOFFqq...qjjjjOOOOOOIIqOTOOOOqqqJJJqOIOqOOOjjjq..",
    "......qjjjOOOIFFqq..qqjjjjOOOOOOqqTOOOOOqqJqqOIOOjqOjjjq...",
    ".......qqjjOOOOIFFqq..qqjjjjjOOOqqOTOOOOqqqOIIOOOjqjjqq....",
    ".........qjjOOOOOIIOqqq.qqjjjjjjqqqTOOOOqqOIOOOOjjqjq......",
    "..........qjjjOOOOOIIIOqqqqqqjjjjqqOOqqqOIIOOOOjjqqq.......",
    "...........qjjjjOOOOOOIIIIOqqqqqqqqqqOIIIOOOOjjjqq.........",
    "............qqjjjjOOOOOOOOIIIIIIIIIIIIOOOOOOjjjq...........",
    "..............qqjjjjjOOOOOOOOOOOOOOOOOOOOOjjjqq............",
    "................qqjjjjjjjOOOOOOOOOOOOOOjjjjjq..............",
    "..................qqqjjjjjjjjjjjjjjjjjjjjjqq...............",
    ".....................qqqqjjjjjjjjjjjjjjqqq.................",
    ".........................qqqqqqqqqqqqqq...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 39, 1, 1);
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
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const rocking=Math.sin(t*Math.PI/30);
    turn(horse,0,23,.106*rocking*180/Math.PI,Math.round(rocking),-Math.round(rocking*rocking),true);
    return canvas;
  };
})();
return rockinghorse_iso;
},
function(){
const trampoline_iso = (() => {
  // トランポリン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#28233e", B: "#424264", S: "#848ab3",
    A: "#abc7ea", W: "#ffffff", b: "#1552af", a: "#15295e",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };
  const legs = { x: -28, y: -9, rows: [
    "....KKKKK.......................................KKKKK....",
    "...KBBBBBK.....................................KBBBBBK...",
    "...KBAAABK.....................................KBAAABK...",
    "...KBAAABK.....................................KBAAABK...",
    "...KBWAABK.....................................KBWAABK...",
    "...KBWAABK.....................................KBWAABK...",
    "...KBWAABK.....................................KBWAABK...",
    "...KBWAABK.....................................KBWAABK...",
    "...KBWAABK.....................................KBWAABK...",
    "...KBWAABK.....................................KBWAABK...",
    "...KBWAABK.....................................KBWAABK...",
    "...KBWAABK.....................................KBWAABK...",
    "..KDSSSSDDK...................................KDSSSSDDK..",
    "..KDDDDDDDK...................................KDDDDDDDK..",
    "..KDDDDDDDK...................................KDDDDDDDK..",
    "..KKKKKKKK.....................................KKKKKKKK..",
    ".KBBBBBK.........................................KBBBBBK.",
    ".KBAAABK.........................................KBAAABK.",
    ".KBAAABK.........................................KBAAABK.",
    ".KBWAABK.........................................KBWAABK.",
    ".KBWAABK.........................................KBWAABK.",
    ".KBWAABK..................KKKKK..................KBWAABK.",
    ".KBWAABK.................KBBBBBK.................KBWAABK.",
    ".KBWAABK.................KBAAABK.................KBWAABK.",
    ".KBWAABK.................KBAAABK.................KBWAABK.",
    ".KBWAABK.................KBWAABK.................KBWAABK.",
    ".KBWAABK.................KBWAABK.................KBWAABK.",
    "KDSSSSDDK................KBWAABK................KDSSSSDDK",
    "KDDDDDDDK................KBWAABK................KDDDDDDDK",
    "KDDDDDDDK................KBWAABK................KDDDDDDDK",
    ".KKKKKKK.................KBWAABK.................KKKKKKK.",
    ".........................KBWAABK.........................",
    ".........................KBWAABK.........................",
    "........................KDSSSSDDK........................",
    "........................KDDDDDDDK........................",
    "........................KDDDDDDDK........................",
    ".........................KKKKKKK........................."
  ] };
  const rim = { x: -32, y: -18, rows: [
    "........................KKKKKKKKKKKKKKKKK........................",
    "...................KKKKKdddddddddddddddccKKKKK...................",
    "................KKKdddddddddddddddddddddddddccKKK................",
    ".............KKKdddddnnnnnnnnnnnnnnnnnnndddddddccKKK.............",
    "...........KKddddnnnnWWWWWWWnnnnnnnnnnnnnnnnddddddccKK...........",
    "..........KdddnnnWWWWnnnnddddddddddddddddddnnnndddddccK..........",
    "........KKddnnWWWnnnddddBBABDDDBABDDDBABBcddddddddddddcKK........",
    ".......KddnnWWnnndddABBDDBWBDDDBWBDDDBWBDDBBAcdddddddddccK.......",
    "......KddnWWnndddDDBBWBBDBABBDDBSBDDBBABDBBWBBDDccdddddddcK......",
    ".....KdnWWnnddcABBBDBSABBBDDDDDDDDDDDDDBBBASBDBBBAbcddddddcK.....",
    "....KdWWnnndcDBBAWBBDBDDDDDDDDDDDDDDDDDDDDDBDBBAWBBDbcdddddcK....",
    "...KdnnnnddcBBDBBSADDDDDDDDDDDDDDDDDDDDDDDDDDDASBBDBBbbdddddcK...",
    "..KddnnndccAABBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBAAbbcdddcbK..",
    ".KddnnndccBBBWABDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBAAWBBbbcdddcbK.",
    ".KdnnnddcBBBBSBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBabddddbK.",
    ".KdnnndcBAAWABDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBAWAABbcdddcK.",
    "KddnnddcBBBBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBBBBabcddcbK",
    "KddnndcbBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBabcddcbK",
    "KddnndcbAAWAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAWAAaacddcbK",
    "KddnndbBBBBSBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBSBBBBacddcbK",
    "KcdnndcDDBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBDDacddcaK",
    "KcdnnddBBBAWAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAWABBBbddcbbK",
    "KcddnndcAABBSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBAAacddcbaK",
    "KccddnddBBBBBAABDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBAABBBBBcddcbaaK",
    "KbccddnddBBAASBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBSWABBcdddcabaK",
    ".KccdddnddcBBBDBBBADDDDDDDDDDDDDDDDDDDDDDDDDDDABBBDBBBacdddcbbaK.",
    ".KcccdddnnddDDBBAWBBDBDDDDDDDDDDDDDDDDDDDDDBDBBAWBBDDbcddcdbbaaK.",
    ".KbcccddddnndcBABSBDBBABBBDDDDDDDDDDDDDBBBABBDBSBABbccddddbbaaaK.",
    "..KbccccddddnndcbDDBBWBBDBABBDDBABDDBBABDBBWBBDDabccddddbabaaaK..",
    "...KbcccccddddnnddcbASBDDBSBDDDBABDDDBSBDDBSAabccdddddcbabaaaK...",
    "....KbbccccdddddnnnnnccbBBABDDDBSBDDDBABBbbcccddddddcbabbaaaK....",
    ".....KbbcccbccdddddddnnnndcccccccccccccccddddddddccbaabbaaaK.....",
    "......KbbbcccbbccddddddddddddddddddddddddddddcccbbaabbbaaaK......",
    ".......KbbbcccccbbcccdddddddddddddddddddccccbbbaabbbbbaaaK.......",
    "........KKbbbccccccbbbbccccccccccccccccbbbbaaabbbbbbaaaKK........",
    "..........KbbbbbbbbcccccabbbbbbbbbbbbaaaabbbbbbbbaaaaaK..........",
    "...........KKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaKK...........",
    ".............KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaKKK.............",
    "................KKKbbbbbbbbbbbbbbbbbbbbbbaaaaaKKK................",
    "...................KKKKKbbbbbbbaaaaaaaaaaKKKKK...................",
    "........................KKKKKKKKKKKKKKKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 36, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    paint(legs);
    paint(rim);
    const spring=6*pulse(t,4,14,16,20)-4*pulse(t,19,23,24,29)
      +2*pulse(t,28,32,33,37)-pulse(t,36,38,40,43);
    const depth=Math.round(spring);
    for(let y=-9;y<=9;y++)for(let x=-18;x<=18;x++){
      const k=(x/18.7)**2+(y/9.22)**2;
      if(k>1)continue;
      const d=(x/14)**2+((y+2-depth*.72)/5.4)**2;
      const c=k>.9?"D":d>.8&&d<1.37?"S":d<.8?"D":"B";
      dot(x,y,c);
    }
    return canvas;
  };
})();
return trampoline_iso;
}
]);
