window.pixelBatch("81-iso",[
function(){
const ninja_iso = (() => {
  // 風走りの忍者　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", b: "#2a56ae",
    s: "#f39964", a: "#202e63", t: "#ffdab3"
  };
  const scarf = { x: -1, y: 9, rows: [
    "..KK..............................",
    ".KMMKKK...........................",
    "..KMRRMKK.........................",
    "...KMRRRMKKK......................",
    "....KMRRRRRMKK....................",
    ".....KMRRRRRRMK...................",
    "......KMRRRRRRRK..................",
    "......KMMRRRRRRRKK................",
    ".......KMMMRRRRRRMK...............",
    "........KMMMRRRRRRMK..............",
    ".KKKKK...KMMMRRRRRRMK.............",
    "KMMMMMKKKKKMMMRRRRRMMK............",
    "KMMPPPPPPPPPMMMRRRRRMMKK..........",
    ".KMMRRRRRRRRPPMMRRRRRMMMK.........",
    ".KMMMMRRRRRRRRPPMMRRRRMMMK........",
    "..KMMMMMRRRRRRRRRMMMRRRMMMK.......",
    "...KKMMMMMRRRRRRRRMMMRRMMMMK......",
    ".....KKMMMMMRRRRRRRRMMMMMMMMK.....",
    ".......KKMMMMMRRRRRRRRMMMMMMMK....",
    ".........KKMMMMMMRRRRRRRMMMRMMK...",
    "...........KKMMMMMMMMMMRRMMMMMMK..",
    ".............KKMMMMMMMMMMMMMMMMMK.",
    "...............KKKMMEEEEEEMMKMMMMK",
    "........KKKK.....KMEEREEEKKK.KKKK.",
    "......KKMMMMKKKKKMERREEEK.........",
    "....KKMMRRRRMMMMMRREEEMK..........",
    "..KKMMRREEEERRRRREEEEMMK..........",
    ".KMMRREEEEEEEEEEEEEEMMK...........",
    "KMMEEEEEEEEEEEEEEEMMMK............",
    ".KKMMMMMEEEEEEEEMMMMK.............",
    "...KKKMMMMMMMMMMMMMK..............",
    "......KKKMMMMMMKKKK...............",
    ".........KKKKKK..................."
  ] };
  const boots = { x: 7, y: 38, rows: [
    "................KKKKKKKKKKKKK......................",
    "...............KqqqqqqqqqqqqqKK....................",
    "..............KqqqqqqqqqqqqqqqqKK..................",
    ".............KqqqqaaaqqqqqqqqqqqqKKK...............",
    "............KqqqaaaaaaaaaqqqqqqaaaaaK..............",
    "...........KqqaaaaaaaaaaaaaaaaaaaaaaaK.............",
    "..........KqaaabbaaaaaaaaaqaabbbbbbaaqK..KK........",
    ".........KqaaabbbbbbaaaaaqqqaaaaaaabaKKKKqqK.......",
    "........KqaaabbbbbbaaaaqqqqqqaaaaaaKKqqaaaqqK......",
    "........KaaabbbbbbaaaaqqqqqqqqaaaaKaBaCaaaaqK......",
    ".......KaabbbbbbbaaaaqqKqqqqqqaaaaKaaBBCCaaaqK.....",
    "......KqKKbbbbbbaaaqqqK.KKqqqqqaaaKaaaaBBCCaqK.....",
    "....KKKKqqKbbbaaaaqqqK....KqqqqqaaKaaaaaaBBaaqKK...",
    "..KKqqaaaqqKbaaaaqqKK......KKqqqqKqaaaaaaaaaaaqqKK.",
    ".KaBaCaaaaqKaaaqqqK..........KKqqKqqqaaaaBBBBBqqqqK",
    ".KaaBBCCaaaqKaqqqK.............KqKqqqqqaaaqqqqqqqqK",
    ".KaaaaBBCCaqKqqqK...............KKqqqqqqqqqqqqqqqK.",
    "KKaaaaaaBBaaqKKK..................KKqqqqqqqqqqqqqK.",
    "KqaaaaaaaaaaaqqKK...................KKKqqqqqqKKKK..",
    "KqqqaaaaBBBBBqqqqK.....................KKKKKK......",
    "KqqqqqaaaqqqqqqqqK.................................",
    "KqqqqqqqqqqqqqqqK..................................",
    ".KKqqqqqqqqqqqqqK..................................",
    "...KKKqqqqqqKKKK...................................",
    "......KKKKKK......................................."
  ] };
  const torso = { x: 3, y: 22, rows: [
    ".............KKK.............................",
    "............KMMMKKKKK...........KKKKKKKKK....",
    "............KMMMMMMMMKKKKKKKKKKKMMMMMMMMMK...",
    "...........KMMMMMMMMMMMMMMMMMMMMMMMMMEEMMK...",
    "..........KEEEMMMMMMMMMMMMMMMMMMMMEEEEEMMK...",
    "..........KRREEEEEEMMMMMMMMMMMMMEEEEEEMMK....",
    "..........KMMRREEEEEEEEEEMMMMEEEEEEEEEMMK....",
    ".........KMMMRERREEEEEEEEEEEEEEEEERREEMMK....",
    ".........KMMRRPRERREEEEEEEEEEEERRRERRMMMK....",
    ".........KKMMRRPPRERRRREEEEERRREERRRRRMKaKK..",
    "........KbbKMMRRRPPREEERRRRREERRRRRRRMMKaaaK.",
    ".......KBbbbKMMMRRRPPRRRRRRRRRRRRRRMMKKaaaaaK",
    "......KBCBbbbKKMMMRRRRRRRRRRRRRRRMMKKqqaaaaaK",
    "....KKBBBCBbbbbKMMMMRRRRRRRRRRMMMKKBqqqaaaaaK",
    "..KKBBBBDBCBbbbbKKKMMMMMMMMMMMKKKBqqqqaaaaaaK",
    ".KBBBBSSBDDCBbbaaqqKKKKKMMMMKKqqBqqqqaaaaaaaK",
    ".KBSSSBBBDDBCaaaqqKqqqqqKKKKqqBBqqqaaaaaaaaaK",
    "KBBBBBBBBDDqBBqqqKMMqqqqqqqqBBqqqqaaMMaaaaaaK",
    "KBBBBBBBDDDqBBBqKMEEMMMqqqqqqqqqqMMMEEMaaaaaK",
    "KDDBBBDDDDqqBBKKMMMMEEEMMMMqYYYGOEEEMMMMaaaaK",
    ".KDDDDDDDqqKBKaaaMMMMMMEEEEYYYYGGOMMMMMaaaaK.",
    ".KqDDDqqqqqKKKKKaaMMMMMMMMMGYYGGOHMMMMaaaKK..",
    "..KKqqqqqKK.....KKaaMMMMMMMOGGGOOHMMaaaKK....",
    "....KKKKK.........KaaaaMMMMMHOHHHaaaaKK......",
    "...................KKaaaaaaMMMaaaaaKK........",
    ".....................KKKKKKKKKKKKKK.........."
  ] };
  const hood = { x: 11, y: -1, rows: [
    "...............KKKKKKKKK................",
    "............KKKbbbbbbbbbKKK.............",
    "..........KKbbbbbbbbbbbbbbbKK...........",
    "........KKbbbBBBBbbbbbbbbbbbaKK.........",
    ".......KbbBBBBBBBbbbbbbbbbbbbaaK........",
    "......KbbBBBBbbbbbbbbbbbbbbbbbaaK.......",
    ".....KbbBBbbbbbBSSSbbbbbbbbbbbaaaK......",
    "....KbbBBbbbBSSSbbbbbbbbbbbbbKKKKaKK....",
    "...KbbBBbbBBSbbbbbBBbbbbbKKKKKSSSKKKK...",
    "..KbbbBbbBSSbbbbBBBBbKKKKKSSSSSSSSSKK...",
    "..KbbbbbBSbbbbBBBKKKKKSSCCSSSSSBBSSKK...",
    ".KbbbbbBbbbbBBBKKKSSWWCCCSSSSSSSSSSKKK..",
    ".KbbbbBbbbBBKKSSWWWWCCCCSSSSSSSSSSSKKKK.",
    ".KbbbBbbbKKKSCWWCCCCCCCSSSSSSSSSSKKKKKK.",
    ".KbbBbbKKKKKSCBBCCCCCSSSSSSSSKKKKKKtsKK.",
    "KbbbKKKKKKKKSCBBCCCCSSSSSSKKKKttKKKtsKK.",
    "KbKKKKKKKKKKKCCCCCSSSSKKKKtttttKKWKtssK.",
    "KbKKKKKKKKKKKCCSSSSKKKttttttttKKKWKttsKK",
    "KaKKKKKKKKKKKSSKKKKKKKtttttttttKBKKttsKK",
    "KaKKKKKKKKKKKKKKKKKKKKKKttttttttKKtttsKK",
    ".KKKKKKKKKKKKtttttKKWWKKKttttttttttttsKK",
    ".KKKKKKKKKKKKsttttKKWWKKtttttttttaaassKK",
    ".KaabKKaaaBBKKstttKBBKKtttttaaBBBBBaaKKK",
    ".KaaaabaaaaBBBKsstKKKKKaBBBBBBBBBaaaaKK.",
    "..KaaaaaaaaaaBBBssaaBBBBBBBBBBBaaaaaaaK.",
    "..KaaaaaaaaaaaBBBBBBBBBBBBBBaaaaaaaaaaK.",
    "...KaaaaaaaaaaaBBBBBBBBBaaaaaaabbaaaaK..",
    "....KaaaaaaaaaaaaBBBaaaaaaaabbbaaaaaK...",
    ".....KaaaaaaaaaaaaaaaaaaabbbaaaaaaaK....",
    "......KaaaaaaabbbbbbbbbbbaaaaaaaaaK.....",
    ".......KaaaaaaaaaaaaaaaaaaaaaaaaaK......",
    "........KKaaaaaaaaaaaaaaaaaaaaaKK.......",
    "..........KKqqqqaaaaaaaaaaaaKKK.........",
    "............KKKqqqqqaaaaKKKK............",
    "...............KKKKKKKKK................"
  ] };
  const kunai = { x: 36, y: 15, rows: [
    "..........................K.",
    ".........................KCK",
    "........................KCCK",
    ".......................KCWBK",
    "......................KCWCBK",
    ".....................KCWWBBK",
    "....................KCWWCBK.",
    "...................KCWWCBBK.",
    "...................KWWWCBSK.",
    "..................KWWWCBBSK.",
    ".................KWWWWCBBSK.",
    "................KWWWWCCBBSK.",
    "...............KWWWWCCBBSBK.",
    "...........K..KWWWWWCCBBSBK.",
    "..........KGKKWWWWWCCBBBSBK.",
    ".........KGGYWWWWWCCCBBBSK..",
    "..........KGGYYWWWCCBBBSBK..",
    "........KKKKGGGYWCCCBBSBBK..",
    "......KKqqqKHGGGYYCBBSBBBK..",
    ".....KqqBBqqqOOGGGYBSBBBBK..",
    "....KqqBSSSBBqHKGGGGBBBBK...",
    "...KqBSSBBBSSBBKBGGGGBKK....",
    "...KBBBBBBBBBBBKKBBGGGK.....",
    "..KqqBBBBBBBBDBqKBKKGK......",
    "...KqqBBBBBBDBBK.K..K.......",
    "...KqqqBBBBDBBqK............",
    "..KHOqqqqBDBBqK.............",
    ".KHOOOqqqqBqqK..............",
    "KHOOOHKKqqqKK...............",
    "KHHOHK..KKK.................",
    "KHHHK.......................",
    ".KKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const wind = t*Math.PI/16;
    const crouch = Math.round(1.5-1.5*Math.cos(wind));
    each(scarf,(x,y,c,i) => {
      const dy = Math.round(3*(1-i/scarf.rows[0].length)*Math.sin(2*wind+i/6));
      dot(x,y+dy+crouch,c);
    });
    paint(boots);
    paint(torso,0,crouch);
    paint(hood,0,crouch);
    paint(kunai,0,crouch);
    return canvas;
  };
})();
return ninja_iso;
},
function(){
const scorpion_iso = (() => {
  // 砂漠のサソリ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#281638", i: "#cbb7ff", h: "#9c6cfa",
    o: "#ff6b22", g: "#7241b1", z: "#331945", f: "#49266a"
  };
  const tail = { x: -1, y: -2, rows: [
    ".................KKK.KKKKK.............",
    "...............KKqqqKqqqqqKK...........",
    "..............KqqhhgqhhhggqqKKK........",
    ".............KqhiihqhiihhqMMqqqKK......",
    "............KqhiiiqhiiiiiqRRRMMqqK.....",
    ".......KKKKKqhiiWqhiiWihqMPWWRRRMqK....",
    "......KqqqqqqhiiiqhiiiihqRRRPPPRRMqK...",
    ".....KqhhhhhqhhhhqhhhhhqMRRRRRRPRRqK...",
    "....KqhiiiiiqhhhhqhhhhhhqMRRRRRRPRMqK..",
    "...KqhiiWiihqgghhqgghhgggqMRRRRRRRRMqK.",
    "...KqhiiiihhqggghqggghhhhqMMMRRRRRRMqK.",
    "..KqghhihhhhqggggqggggggggqMMMMMRRRMMqK",
    "..KqghhhhhhggqggggqggggggffqqMMMMMRRMqK",
    "..KqggghhgggghqffffqfffffzzqKqqqMMRRMqK",
    "...KqggghhhhhgfqqzzzqzzzzzqK.KKKqqMRMqK",
    "..KqqggggggggfzzqqqqKqqqqqK.....KqMMqK.",
    ".KqhiqgggggffzzqKKKK.KKKKK.......KqMqK.",
    ".KqiiWqzfffzzzqK.................KqMqK.",
    "KqhiiiiqqqqqqqK...................KqK..",
    "KqhhihhhhggggqK....................K...",
    "KqhhhhhhggggfqK........................",
    "KqgghggggghgfqK........................",
    "KqggghhhhhgfzqK........................",
    ".KqgggggggfzqqqK.......................",
    ".KqfggggffzzqggqKKKK...................",
    "..KqqzzzzzqqhggqqqqqK..................",
    "...KqqqqqqhhggggqhggqK.................",
    "...KqhhihhhhggggqhhhgqK................",
    "...KqhhhhhhggggfqiihggqK...............",
    "...KqgghhgggghgfqhhhgggqK..............",
    "...KqggghhhhhgfzqhhggggqK..............",
    "....KqgggggggfzqhhhggggzqK.............",
    "....KqfggggffzzqhhgggggzqK.............",
    ".....KqqzzzzzqqhgggghgfzqK.............",
    "......KKqqqqqgghhhhhgfzqK..............",
    "........KKKqggggggggffzqK..............",
    "...........KqggggggffzqK...............",
    "............KqfffffzzqK................",
    ".............KqzzzzzqK.................",
    "..............KqqqqqK..................",
    "...............KKKKK..................."
  ] };
  const legs = { x: 6, y: 15, rows: [
    ".....................KKKKK.......................",
    ".................KKKKKKKKKK......................",
    "................KKKKKfhhhfKK.....................",
    "...............KKfhhhhfffffKKKKK.................",
    "............KKKKfhfffffffffKKKKKK....KKK.........",
    "..........KKgggKKhfffffKKKKfhhhfKK..KfffK........",
    ".........KhhhhhggKKKKKKfhhhhfffffKKKffhffK.......",
    "........KiiiiihKKgggKKfhfffffffffKKffhhhffK......",
    ".......KhiiiiiKhhhhhggKKKffffKKKKKffhhhfffK......",
    "......KhiiiiiKiiiiihKKgggKKKKKKgggKKKKffffKK.....",
    "......KhiiiiKhiiiiiKhhhhhKKhhhhhhhhgggKKfKKKK....",
    ".....KhhiiiKhiiiiiKiiiiiKhhhhhhiiihhggggKhhfKK...",
    ".....KhihiiKhiiiiKhiiiiKhhhhiiihhhhhhggggKfffKK..",
    ".....KhhhhKKKKiiKhiiiiKhhhhihhhhhhhhhgghhfKKfKK..",
    ".....KghhKKgggKiKhiiiKhhhhihhhhhhhhhhhhKKKKKKfKK.",
    ".....KgKKghgggzKhhiiiKhhhihhhhhhhhhKKKKKKKKKKfKK.",
    ".....KKghhggggzzKKKKKghhihhhhhhhhKKKKKWYoKKKKffKK",
    "...KKgghgggggzzKKgggKhhhhhhhhhhKKKKKKKYYoKKKKffKK",
    "..KgghhggggzzKKghgggKghhhhhhhKKKKKKKKKGGoKKKKffKK",
    "..KghggggzzKKghhggggKghhhhhKKKKKKKKKKKoooKKKKKKK.",
    ".KgihggzzKKgghgggggzKgghhKKKKKWYoKKKKKKKKKKKKKK..",
    ".KgihgzzKgghhggggzzKKgggKKKKKKYYoKKKKKKKKKKKK....",
    "KggigzzKKghggggzzKKgKgggKKfKKKGGoKKKKKKKKKKzK....",
    "KgghgfzKgihggzzKKgghgKgKfffffKoooKKKKKKKKKgK.....",
    "KgggffKKgihgzzKgghhggKKgggfffKKKKKKKKKKKKgzK.....",
    ".KfgffKggigzzKKghggggzKhggffffKKKKKKKKKggzK......",
    ".KfgffKgghgfzKgihggzzKKhggffffKKKKKKKggzzK.......",
    ".KffgfKgggffKKgihgzzKgKghggfffKKKggggzzzK........",
    "..KffffKfgffKggigzzKKgKghggfffKggzzzzzKK.........",
    "...KKffKfgffKgghgfzKgiKfhggffffKzzKKKK...........",
    ".....KKKffgfKgggffKKgiKfghgggfffKK...............",
    "........KffffKfgffKggigKgghhggfffKK..............",
    ".........KKffKfgffKgghgKfggghgggfffK.............",
    "...........KKKffgfKgggffKffgghgggfffK............",
    "..............KffffKfgffKKKfgggggfffK............",
    "...............KKffKfgfffK.KffgggffffK...........",
    ".................KKKffgffK..KfffffffK............",
    "....................KffffK...KKfffffK............",
    ".....................KKffK.....KKfKK.............",
    ".......................KK........K..............."
  ] };
  const claw = { x: 33, y: 45, rows: [
    "........K..................",
    "......KKHKK................",
    "....KKHHOHHKK..............",
    "..KKHHOGGOOHHKK............",
    ".KHHOGGGGGGOOHHKKK.........",
    "KHOGGGGGGGGGGOOHHOK........",
    "KHOGGYYGGGGGGGGOOOHKKK..KK.",
    ".KHOGGGYYYGGGOOOOOOGGOKKHHK",
    ".KHOGGGGGGYYYYYYOOOGGGGGOHK",
    ".KHOOOGGGGGGGGGGGGGGGGOOHK.",
    "..KHHOOOOGGGGGGGGGGOOOHHHK.",
    "..KHHHHOOOOOOOOOOOOOOHHHK..",
    "...KHHHHHOOOOOOOOOOHHHHK...",
    "....KKHHHHHHHHHHHHHHHKK....",
    "......KKHHHHHHHHHHHKK......",
    "........KKKKKKKKKKK........"
  ] };
  const pincer = { x: 33, y: 41, rows: [
    "........KKKKKKK............",
    "......KKGGGGGGGKK..........",
    "....KKOGGYYYYYYGGKK........",
    "...KOGGYWWWWYYYYGGOKK......",
    "..KOGYWWYYYYYYYYYGGGOK.....",
    ".KHOYYYYYYYYGGGGGGGGGOK....",
    ".KOGYYYGGGGOOOOOGGGGGGOK...",
    ".KOYYGGOOOOOOOOOOOOOGGOOK..",
    "KOGGGGOOOHHHOOOOOOHHOOOOK..",
    "KOOGGOHHHHKKHHOOHHKKHHHOOK.",
    "KHOOOOHKKK..KKHHKK..KKKKHHK",
    ".KHHOHHK......KK........KK.",
    "..KKHHK....................",
    "....KK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const t = frame % 40;
    const alert = (1 - Math.cos(t * Math.PI / 20)) / 2;
    const snap = [0,0.12,0.22,0.27,0.16,0][t % 10] || 0;
    turn(tail,16,30,(0.11-0.29*alert)*180/Math.PI,0,0,true);
    paint(claw,6,-27);
    turn(pincer,37,50,-snap*180/Math.PI,6,-27,true);
    paint(legs);
    paint(claw);
    turn(pincer,37,50,-snap*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return scorpion_iso;
},
function(){
const rabbit_iso = (() => {
  // にんじんウサギ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", p: "#ff90b5", o: "#ff6b22", N: "#237942",
    U: "#4db349", L: "#adec55", u: "#ffcedc", I: "#ffdaac",
    J: "#aa5128"
  };
  const ears = { x: 2, y: -1, rows: [
    "................................KK......",
    "..............................KKWWKKK...",
    "......KK....................KKAWWWWWWK..",
    "...KKKAWKK.................KACWWWWWWWAK.",
    "..KAAWWWWWKK..............KACWWWWWWWWWK.",
    ".KACWWWWWWWWK.............KACWWWWpWWWWAK",
    "KAACWWWWWWWWWK...........KACWWWppppWWWAK",
    "KAACWWWpppWWWWK..........KACWWWpuuppWWAK",
    "KACCWWWppppWWWK.........KACWWWppupppWCAK",
    "KACCWWpppuppWWWK........KACWWWpuppppWCAK",
    "KAACCWppppuppWWWK......KACWWWppupppWWAK.",
    ".KACCWWppppuppWWK......KACWWWpuppppWWAK.",
    ".KAACCWpppppupWWWK.....KACWWppuppppWCAK.",
    "..KACCWWppppuppWWK.....KACWWpuppppWWCAK.",
    "..KAACCWpppppupWWK.....KACWWpuppppWCAK..",
    "...KACCWWppppuppWWK....KACCWpppppWWCAK..",
    "...KAACCWpppppupWWK.....KACWpppppWCAK...",
    "....KACCCWppppuppWK.....KACWppppWCCAK...",
    "....KAACCCWppppupWWK....KACWppppCCAK....",
    ".....KAACCCWpppuppWK....KACWWppWCAK.....",
    "......KAACCCWpppppWK....KACWWWWCCAK.....",
    ".......KAACCWWppppWWK...KACCCCCCAK......",
    "........KAACCWWppWWWK...KAAAAAAAAK......",
    ".........KAACCWWpWWK.....KKKAAAAK.......",
    "..........KAACCWWKK.........KKKK........",
    "...........KAACAK.......................",
    "............KAKK........................",
    ".............K.........................."
  ] };
  const bunny = { x: 0, y: 9, rows: [
    "........................K........................",
    "..................K....KWK.......................",
    ".................KWK..KWWWKKKKKK.................",
    ".................KWWKKKWWWWWWWWWKKK..............",
    ".................KWWWCWWWWWWWWWWWWWKK............",
    "...............KKCWWWWWWWWWWWWWWWWWWWKK..........",
    "..............KCCWWWWWWWWWWWWWWWWWWWWWWK.........",
    ".............KCCCWWWWWWWWWWWWWWWWWWWWWWWK........",
    "............KCCCWWWWWWWWWWWWWWWWWWWWWWWWWK.......",
    "...........KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWK......",
    "..........KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.....",
    ".........KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.....",
    ".........KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK....",
    "........KCCWCWWWWWWWWWWWWWWWWWWWWWWWWWKKWWWWK....",
    "........KCCWCWWWWWWWWWWWWWWWWWWWWWWWWKKWKWWWK....",
    "........KCCWCWWWWWWWWWWWWWWWWWWWWWWWWKKKKWWWK....",
    "........KCWCCWWWWWWWWWWWWWWWWWWWWWWWWKHHKWWWK....",
    ".......KACWCCWWWWWWWWWWWKKKWWWWWWWWWWWKKWWWWAK...",
    ".......KACWCCWWWWWWWWWWKKWWKWWWWWWWWWWWWWWWWAK...",
    ".......KACCCCWWWWWWWWWWKKWWKWWWWWWWWWWWuppuWAK...",
    ".......KACCCCWWWWWWWWWWKKKKKWWWWWWWWWWWuppuWAK...",
    ".......KACCCCCWWWWWWWWWKHHHKWWWPPPPWWWWWWWWCAK...",
    "........KACCCCWWWWWWWWWWKKKWWWWWPPWWWWWWWWWAK....",
    "........KACCCCCCWWWWWWWWWWWWWWWWHWWWWWWWWWWAK....",
    "........KAACCCCCCWupppuWWWWWWWWHWHWWWWWWWWWAK....",
    "....KKKKKKAACCCCCCupppuWWWWWWWHWWWHWWWWWWWWK.....",
    "...KWWWWWKAAACCCCCCWWWWWWWWWWWWuuuWWWWWWWWAK.....",
    "..KWWWWWKWKAAACCCCCCWWWWWWWWWWWWWWWWWWWWWAK......",
    ".KWWWCCKWWWKAAACCCCCCCWWWWWWWWWWWWWWWWWWAK.......",
    "KWWCCWWKWWWWKAAAACCCCCCCCWWWWWWWWWWWCCAAK........",
    "KWWCWWKWWWWWBKKAAACCCCCCCCCCCCCCCCCCCAKK.........",
    "KWCWWWKWWWBBWWWKAAAACCCCCCCCCCCCCCCCAK...........",
    "KWWWWWKWWBWWWWWWKKAAAACCCCCCCCAAAAAKK............",
    "KWWWWWKWBWWWWWWWWWKKKKAAAAAAAAAKKKKBK............",
    "KWWWWWKBWWWWWWWWWWWWWWKKKKKKKKKCAAABK............",
    "KCWWWWKBWWWWWWWWWWWWWWWCCBWWCCCCAABBKKKKKKK......",
    ".KCCCCBWWWWWWWWWWWWWWWWCCABCCCCAABKKWWWWWWCKK....",
    "..KAAABWWWWWWWWWWWWWWWCCAABCCCAAKKWWWWWWWWWWCKK..",
    "...KBBBWWWWWWWWWWWKKKKKKKABCAAAKWWWWWWWWWWWWWCAK.",
    "....KKBWWWWWWWWKKKWWWWWWWKKKAAAKWWWWWWWWWWWWWWAK.",
    "......BCWWWWWWKWWWWWWWWWWWWCKBKWWWWWWWWWWWWWWWWAK",
    ".......BWWWWWKWWWWWWWWWWWWWWCKKWWWWWWWWWWWuppWABK",
    ".......BCCWWKWWWWWWWWWWWWWWWWAKCWWWWWWWWWWuuuAABK",
    "........BACKWWWWWWWWWWWWWWWWWABKCWWWWWWWWWWAAABK.",
    ".........BAKWWWWWWWWWWWWuppuWABKAACCCCCAAAAAABBK.",
    "..........BKCWWWWWWWWWWWuuuuABBKKKAAAAAAAABBBKK..",
    "............KCWWWWWWWWWWWWAABBK...KKBBBBBBBKK....",
    ".............KCCCCCCCCCCAAABBK......KKKKKKK......",
    "..............KAAAAAAAAABBBBK....................",
    "...............KKKBBBBBBBKKK.....................",
    "..................KKKKKKK........................"
  ] };
  const carrot = { x: 24, y: 19, rows: [
    "...............................K......",
    "..............................KNK.....",
    "............................KKNNK.....",
    "...........................KNNNUK.....",
    "..........................KNNNUUNK....",
    ".....................K....KNNUUUNK....",
    "....................KNK..KNNULUUNK....",
    "....................KNNK.KNNLLLNNK....",
    "...................KNNNNKKNULLLNNK....",
    "...................KNUNNKKNLLLUNK..KK.",
    "..................KNNLUNNNULLLNNKKKNNK",
    "..................KNNLUNNNLLLUNKKNNNNK",
    "..................KNNULUNULLLNNNNNUNK.",
    "..................KKKULUNLLLUNNNUUNNK.",
    ".................KKJJKKKULLLNNUUUNNNK.",
    "................KJJooJJJKLLUUUULUNNK..",
    "...............KJOoooooJJKLUULLUNNNK..",
    "..............KJooOOGGGooJKLLUUNNNK...",
    "..............KJoGGGOGoKKKKKUUNNKK....",
    ".....KKKKK...KJoGGIIGoKWWWWWKNNK......",
    "...KKWWWWWKKKJoGGIGGoKWWWWWWCKK.......",
    "..KWWWWWWWWCKJoGIGGooKWWWWWWWK........",
    ".KWWWWWWWWWWCKGGIGooKWWWWWWWWBK.......",
    "KWWWWWWWWWWWWAKIGoooKWWWWWWWWBK.......",
    "KWWWWWWWWWWWWAKGooooKCWWWWWWABK.......",
    "KWWWWWWWWWWWWAKGoooooKWWWWWABK........",
    "KWWWWWWWWWCWABKooooooKACCCABBK........",
    "KCCWWWWWWWACCBKoooooooKBABBBK.........",
    ".KACCCCAAAABBKooooooooJKKKKK..........",
    "..KAAAAAAABBKooooooooJJK..............",
    "...KKBBBBBKKoooJJoooJJK...............",
    ".....KKKKKGooooooJJJJK................",
    "......KJoGoooooooJJKK.................",
    "......KJGGoooooJJKK...................",
    "......KJGooooJJKK.....................",
    "......KooooJJKK.......................",
    ".....KJooJJKK.........................",
    ".....KJJJKK...........................",
    "......KKK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 19, 1, 1);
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
    const t = frame % 36;
    const jump = [0,0,1,2,1,-1,-4,-6,-7,-7,-6,-4,-1,1,2,1][t] || 0;
    const bendEar = [0,0,0,0,0.09,0.16,0.21,0.16,0.08,0,-0.1,-0.16,-0.14,-0.09,0,0.09,0.05][t] || 0;
    turn(ears,23,20,bendEar*180/Math.PI,0,jump-3,true);
    paint(bunny,0,jump);
    paint(carrot,0,jump+(t===13 ? 1 : 0));
    return canvas;
  };
})();
return rabbit_iso;
},
function(){
const spellbook_iso = (() => {
  // 風の魔導書　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#87df73", Z: "#10959a", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", j: "#482333", Q: "#0b5263"
  };
  const cover = { x: -32, y: -3, rows: [
    "........KKK...........................................KKK........",
    ".......KGYYKKKKK.................................KKKKKYYGK.......",
    ".......KGGGYYYGNKKKK.........................KKKKNGYYYGGGK.......",
    "......KGGGGGGGGNNNNNKKKKK...............KKKKKNNNNNGGGGGGGGK......",
    "......KGGGGGGGGNNNNNNNNNNKKKKK.....KKKKKNNNNNNNNNNGGGGGGGGK......",
    "......KGGGGGGGGNNNNNNNNNNNNNNNKKKKKNNNNNNNNNNNNNNNGGGGGGGGK......",
    "......KOOOOGGGGNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGGGGOOOOK......",
    ".....KOOOOOOOONNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNOOOOOOOOK.....",
    ".....KOOOOOOONNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNOOOOOOOK.....",
    ".....KOOOOOOONNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNOOOOOOOK.....",
    ".....KUUNOOOONNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNOOOONUUK.....",
    "....KNUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUNK....",
    "....KNUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUNK....",
    "....KNUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUNK....",
    "...KNUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUNK...",
    "...KNUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUNK...",
    "...KNUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUNK...",
    "...KNUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUNK...",
    "..KNUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUNK..",
    "..KNUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUNK..",
    "..KNUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUNK..",
    "..KNUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUNK..",
    ".KNUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUNK.",
    ".KNUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUNK.",
    ".KNUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUNK.",
    ".KNUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUNK.",
    "KHHUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUHHK",
    "KOOHHUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUHHOOK",
    "KGGOOOOHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHOOOOGGK",
    "KGGGGGGOOHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHOOGGGGGGK",
    "KGYYYGGGGHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHGGGGYYYGK",
    "KOGGGYYYYHUNNNNNNNNNNNNNNNNNQQQQQQQQQNNNNNNNNNNNNNNNNNUHYYYYGGGOK",
    "KOGGGYWGGHUUUUUNNNNNNNNNNNNNQQQQQQQQQNNNNNNNNNNNNNUUUUUHGGWYGGGOK",
    "KOGGGOYGGHUUUUUUUUUNNNNNNNNNQZZZZZZQQNNNNNNNNNUUUUUUUUUHGGYOGGGOK",
    "KOOOOOOOOHUUUUUUUUUUUUUNNNNNQZUUZZZQQNNNNNUUUUUUUUUUUUUHOOOOOOOOK",
    "KOOOOOOOOHVVVVVVVVVVVUUUUNNNQZUUZZZQQNNNUUUUVVVVVVVVVVVHOOOOOOOOK",
    "KOOOOHHHHHVVVVVVVVVUUVVVVVUNQZUUZZZQQNUVVVVVUUVVVVVVVVVHHHHHOOOOK",
    "KHHHHHKKKKKKKKKKKKKVVVVVVUVVQZUUZZZQQVVUVVVVVVKKKKKKKKKKKKKHHHHHK",
    ".KKKKK.............KKKVVVVVVQZUUZZZQQVVVVVVKKK.............KKKKK.",
    "......................KKKVVVQZUUZZZQQVVVKKK......................",
    ".........................KKKQZZZZZZQQKKK.........................",
    "............................KKKKKKKKK............................"
  ] };
  const pages = { x: -27, y: -4, rows: [
    "........KKKKKKKKK.....................KKKKKKKKK........",
    ".....KKKFFWWWWWFFKK.................KKFFWWWWWFFKKK.....",
    "....KWWWWWWWWWWWWWFKK.............KKFWWWWWWWWWWWWWK....",
    "....KWWWWWWWWWWWWWWWFKK.........KKFWWWWWWWWWWWWWWWK....",
    "....KWWWWFFFWWWWWWWWWFFKK.....KKFFWWWWWWWWWFFFWWWWK....",
    "...KFWWWFFFFFFFWWWWWWWFIFKK.KKFIFWWWWWWWFFFFFFFWWWFK...",
    "...KWWWWTTTTTTTTTWWWWWWIIIFKFIIIWWWWWWTTTTTTTTTWWWWK...",
    "...KWWWWFFFFFFFFFTTFWWWIIIIjIIIIWWWFTTFFFFFFFFFWWWWK...",
    "...KWWWWFFFFFFGFFFFTTTFIIIOjOIIIFTTTFFFFGFFFFFFWWWWK...",
    "...KWWWWGGFFFGGGFFFFFFTTIIOjOIITTFFFFFFGGGFFFGGWWWWK...",
    "...KWWWWFGFFGGYGGFFFFFFFIIOjOIIFFFFFFFGGYGGFFGFWWWWK...",
    "..KFWWWFFFTTGYUYGTTFFFFFIIOjOIIFFFFFTTGYUYGTTFFFWWWFK..",
    "..KFWWWFFGFGGUULGGFGFFFFIIOjOIIFFFFGFGGLUUGGFGFFWWWFK..",
    "..KWWWWFFTGGNUUULGGFGFFFIIOjOIIFFFGFGGLUUUNGGTFFWWWWK..",
    "..KWWWWGGGGGNNUUUUGGGGFFIIOjOIIFFGGGGUUUUNNGGGGGWWWWK..",
    "..KWWWWFFTFGGNUUUGGFTFFFIIOjOIIFFFTFGGUUUNGGFTFFWWWWK..",
    ".KIWWWWFFFTFGNUUGGFTFFFFIIOjOIIFFFFTFGGUUNGFTFFFWWWWIK.",
    ".KFWWWFFFFFTOGNGGTTFFFFFIIOjOIIFFFFFTTGGNGOTFFFFFWWWFK.",
    ".KFWWWFFFFFFFOGGTFFGGFFFFIOjOIFFFFGGFFTGGOFFFFFFFWWWFK.",
    ".KFWWWFFFFFFFFOGFFFGGFFFFIOjOIFFFFGGFFFGOFFFFFFFFWWWFK.",
    ".KWWWWFFOOOOOFOFFFFFFFFFFIOjOIFFFFFFFFFFOFOOOOOFFWWWWK.",
    "KIWWWOOOFFFFFOOOOFFFFFFFFIOjOIFFFFFFFFOOOOFFFFFOOOWWWIK",
    "KIWWFFFFFFFFFFFFFOOFFFFFFIOjOIFFFFFFOOFFFFFFFFFFFFFWWIK",
    "KFWFFFFFFFFFFFFFFFFOOFFFFIOjOIFFFFOOFFFFFFFFFFFFFFFFWFK",
    "KFFFFFFFFOOOOFFFFFFFFOOFIIOjOIIFOOFFFFFFFFOOOOFFFFFFFFK",
    "KFFFIIIIIIIIIIOOOFFFFFFFIIOjOIIFFFFFFFOOOIIIIIIIIIIFFFK",
    "KIIITTTTTTTTTTIIIOOFFFFFIIOjOIIFFFFFOOIIITTTTTTTTTTIIIK",
    "KTTTIIIIIIIIIITTTIIIOFFFIIOjOIIFFFOIIITTTIIIIIIIIIITTTK",
    "KIIITTTTTTTTTTIIITTTIIOFFIOjOIFFOIITTTIIITTTTTTTTTTIIIK",
    "KTTTOOOOOOOOOOTTTIIITTIOOFOjOFOOITTIIITTTOOOOOOOOOOTTTK",
    "KOOOHHHHHHHHHHOOOTTTIITIIOOjOOIITIITTTOOOHHHHHHHHHHOOOK",
    "KHHHKKKKKKKKKKHHHOOOTTITTIIjIITTITTOOOHHHKKKKKKKKKKHHHK",
    ".KKK..........KKKHHHOOTIITTjTTIITOOHHHKKK..........KKK.",
    ".................KKKHHOTTIIjIITTOHHKKK.................",
    "....................KKHOOTTjTTOOHKK....................",
    "......................KHHOOjOOHHK......................",
    ".......................KKHHjHHKK.......................",
    ".........................KKHKK.........................",
    "...........................K..........................."
  ] };
  const lift = { x: -1, y: -9, rows: [
    "..................KKKK....",
    "..............KKKKWWWIK...",
    "............KKIWWWWWWTK...",
    "...........KIWWWWWWWWTK...",
    ".........KKIWWWWWWWWWTK...",
    ".......KKIWFWWWWWWWWWTIK..",
    "......KIWWFFWWWWWWWWWWTK..",
    ".....KIWWWFFWWWWWWWWWWTK..",
    "....KIWWWFFFWWWWWWWWWWTK..",
    "...KIWWWFFFWWWWWWWWWWWTK..",
    "..KWWWWFFFFWWWWWWWWWWWTK..",
    ".KWWWWWFFFFWWWWWWWWWWWTK..",
    "KWWWWWFFFFFWWWWWWWWWWWWTK.",
    "KWWWWFFFFFFWWWWWWWWWWWWTK.",
    "KWWWFFFFFFFWWWWWWWWWWWWTK.",
    "KWWWFFFFFFWWWWWWWWWWWWWTK.",
    "KWWFFFFFFFWWWWWWWWWWWWWTK.",
    "KWWFFFFFFFWWWWWWWWWWWWWTK.",
    "KWWFFFFFFFWWWWWWWWWWWWWTK.",
    "KWWFFFFFFFWWWWWWWWWWWWWWTK",
    "KWFFFFFFFFWWWWWWWWWWWWWWTK",
    "KWFFFFFFFWWWWWWWWWWWWWWWTK",
    "KWFFFFFFFWWWWWWWWWWWWIIITK",
    "KWFFFFFFFWWWWWWWWIIIIIIIIK",
    "KWFFFFFFWWWWWWIIIIIIIIKKK.",
    "KWFFFFFFWWWWIIIIIKKKKK....",
    "KWFFFFFWWWWIIIKKK.........",
    "KFFFFFFWWIIIKK............",
    "KFFFFFWWIIIK..............",
    "KFFFFFWIIKK...............",
    "KFFFFWIIK.................",
    "KFFFWWIK..................",
    "KFFFWIK...................",
    "KFFWIK....................",
    "KFFIK.....................",
    "KFIK......................",
    "KIK.......................",
    ".K........................"
  ] };
  const arch = { x: -1, y: -13, rows: [
    "..........KKKK...",
    ".........KTTITK..",
    "........KTTWITK..",
    ".......KTIWWITK..",
    ".......KWWWWITK..",
    "......KWWWWWITK..",
    ".....KIWWWWWITK..",
    "....KTWWWWWWWITK.",
    "....KIWWWWWWWITK.",
    "...KTWFWWWWWWITK.",
    "...KIFFWWWWWWITK.",
    "..KTWFFWWWWWWITK.",
    "..KIFFFWWWWWWITK.",
    ".KTWFFWWWWWWWITK.",
    ".KIFFFWWWWWWWITK.",
    "KTFFFFWWWWWWWITK.",
    "KIFFFFWWWWWWWITK.",
    "KFFFFFWWWWWWWWTK.",
    "KFFFFFWWWWWWWWITK",
    "KFFFFFWWWWWWWWITK",
    "KFFFFWWWWWWWWWITK",
    "KFFFFWWWWWWWWWITK",
    "KFFFFWWWWWWWIIITK",
    "KFFFFWWWWWIIIIITK",
    "KFFFFWWWWIIIITTK.",
    "KFFFFWWWIITTTKK..",
    "KFFFWWWWITTKK....",
    "KFFFWWWITKK......",
    "KFFFWWWITK.......",
    "KFFFWWITK........",
    "KFFFWWITK........",
    "KFFWWWTK.........",
    "KFFWWITK.........",
    "KFFWWTK..........",
    "KFFWIK...........",
    "KFWWTK...........",
    "KFWIK............",
    "KIWTK............",
    "KIIK.............",
    "KITK.............",
    "KTK..............",
    ".K..............."
  ] };
  const vertical = { x: -1, y: -15, rows: [
    "...K...",
    "..KTK..",
    "..KWTK.",
    ".KTWTK.",
    ".KWWTK.",
    ".KWWTK.",
    "KTWWTK.",
    "KWWWTK.",
    "KWWWTK.",
    "KWWWTK.",
    "KWWWTK.",
    "KWWWTK.",
    "KWWWTK.",
    "KWWWTK.",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTTK",
    "KWWWTK.",
    "KWWWTK.",
    "KWWTTK.",
    "KWWTTK.",
    "KWWTK..",
    "KWWTK..",
    "KWWTK..",
    "KWWTK..",
    "KWTK...",
    "KWTK...",
    "KWTK...",
    "KWTK...",
    "KTK....",
    "KTK....",
    ".K....."
  ] };
  const ribbon = { x: -4, y: 23, rows: [
    ".KKKKKK..",
    "KMMMMMMK.",
    "KRRRRRMK.",
    "KRPRRRRMK",
    "KRPRRRRMK",
    "KRRPRRRMK",
    "KRRPRRRMK",
    "KRRPRRRMK",
    "KRRPRRRMK",
    "KRRPRRRMK",
    "KMRPRRRMK",
    "KMRPRRRMK",
    "KMRPRRRMK",
    "KMRPRRRMK",
    "KMRPRRRMK",
    "KMRRRRRMK",
    "KMRRRRRMK",
    "KMRRMRRMK",
    "KMRMKMRMK",
    "KMMMKKMMK",
    "KMMK.KMMK",
    "KMK...KMK",
    ".K.....K."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 25, 1, 1);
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
    paint(cover);
    paint(pages);
    const index = [0,0,1,1,2,2,1,1,0,0][t-5];
    if (index !== undefined) {
      const side = t<10 ? 1 : -1;
      each([lift,arch,vertical][index],(x,y,c) => dot(side*x,y,c));
    }
    paint(ribbon);
    return canvas;
  };
})();
return spellbook_iso;
},
function(){
const taiyaki_iso = (() => {
  // あんこのたい焼き　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128"
  };
  const waffle = { x: -1, y: -1, rows: [
    "..............................K..................................",
    ".............................KHK.................................",
    "...K.........................KOHKK...............................",
    "..KOK.......................KHOOHHK....KKKK......................",
    ".KHOOKK.....................KOGOOOHKKKKHHHHK.....................",
    ".KOOGOOK...................KHOGGGOOHHHHOOOHK.....................",
    "KHOOGGOOK..................KOGOOOOOOOOOTTOHK.....................",
    "KHOOOTGOOKK...............KHOGOOOOOJOTTOOOHK.....................",
    ".KHOOGTGGOOK..............KOGOOOOOJOTOOOOOHHK....................",
    ".KHOOYGTGGOOK..........KKKHOTTTTTTTTOOOOOOHHK....................",
    ".KHHJOYGTGGOOK.......KKTTTTGGGGGGGTTTTTTTOHHKKK..................",
    "..KHOJGYGTGGOHK.....KTGGGGGYYYYYYYYYYYGGTTTTTHHKKKK..............",
    "..KHOOJGYGTGGOK...KKTGGYYYYGIIIIIIGGGGYYYYGGGTTHHHHK.............",
    "...KHOOJGYGTGOHKKKTGGYYGIIIIGGIGGGOGGGIIIGYYYGGTTHHK.............",
    "...KHOOJGYGGTGOKTTGGYGIIGGGOGIGGGGTOGIGGGOGGGGGGGTTKK............",
    "...KHOOOJGYGGTGTTGGYIIIGGGGTOGTGGTOGIGGGGTOGGGGOGGGTTKK..........",
    "....KHOOGJGYGTTGGYIIIGGTGGTOGGGOOOGGGTGGTOGGGGJOOGGGGTTK.........",
    "....KHOOOGJGYHGGYIGGGOGGOOOGGGGGGGGGGGOOOGGGGJOOGGGGGGGTK........",
    "....KHHJOGGJGTGYIGGGGTOGGGGGGIIIGGGGIIIGGGGGGJOOGGGGGGGGTK.......",
    ".....KHOJJGGTTYGGTGGTOGGGGGGIGGGOGGIGGGOGGGGJOOGGGOOOOOGGTK......",
    ".....KOOOGJHTTGGGGOOOGIIIGGIGGGGTOIGGGGTOGGJOOGGOOIIIIIOOGTK.....",
    ".....KOOOGGHTGGGGGGGGIGGGOGGTGGTOGGTGGTOGGGJOOGOIIYYHHIIIOGTK....",
    "....KOOOGGGHTGGGGGGGIGGGGTOGGOOOGGGGOOOGGGJOOGGOIIYYTHHIIOGGTK...",
    "....KOOOGGGHTGGGGIIIGTGGTOGGGGGGGGGGGGGGGGJOOGGIIHTOHHHHIIGGGTK..",
    "...KOOOGGGJHTTOGIGGGOGOOOGGGGGGIIIGGGGIIIGJOOGOIIHHHHHHHIIOGGTK..",
    "...KOOGGJJGHTTTIGGGGTOGGGGGGGGIGGGOGGIGGGJOOOGGIIHHHHHJHIIGGGGTK.",
    "..KOOOJJGIIHHTTTTGGTOGGGIIIGGIGGGGTOIGGGGJOOGGGOIIHJJJHIIOGGGGTK.",
    "..KOJJGGIGGHHTTTGOOOGGGIGGGOGGTGGTOGGTGGTJOOGGGOIIIHHHIIIOGGGGTK.",
    ".KOJOGIIGGJHHHTTTGOGGGIGGGGTOGGOOOGGGGOOOOJOGGGGOOIIIIIOOGGGGGJTK",
    ".KOOIIGGGJGHHHTTTTGOGGGTGGTOGGGGGGGGGGGGGGJOOGGGGGOOOOOGGGGGGJJJK",
    "KOOIOOOOJOOHHHHTTTTGOOGGOOOGGGIIIGGGGIIIGGOJOGGGGGGGGGGGGGGGJJHJK",
    "KHOOOOJJOOOOHHHHTTTTTGOOGGGGGIGGGOGGIGGGOGGJOOGGGGGJJJGGGGJJJHJK.",
    ".KOOOJOOOOHHHHHHOOTTTTTGOOGGIGGGGTOIGGGGTOGOJOGGGGJJJJJJJJJHHJTK.",
    ".KHHHHHHHHHHHHHHOOOOTTTTTGOOGTGGTOGGTGGTOGGGJOOGGGGJJJHHHHHJITJK.",
    ".KHHHHHHHHHKKHHHJOOOOTTTTTTGOOOOOGGGGOOOGGGGOOOGGGGGGGJJJJIITTJK.",
    "..KKHHHKKKK..KHHJJJOOOOTTTTTTGOOOGGGGGGGGGGGGOGGGGGGGIIIIITTTJHK.",
    "....KKK.......KHHJJJOOOOOTTTTTTTGOOOOGGGGGGGGGGGGGGGGGGGTTTTOJK..",
    "...............KKHHJJJOOOOOTTTTTTTTTGOOOOGGGGGGGGOOOOOTTTTOOJHK..",
    ".................KKHJJJJOOOOOOOTTTTTTTTTGOOOOOOOOTTTTTTTOOOJJK...",
    "...................KHHJJJJOOOOOOOOOTTTTTTTTTTTTTTTTTTTOOOJJJHK...",
    "....................KKHHJJJJJJOOOOOOOOOTTTTTTTTOOOOOOOOJJJJHK....",
    ".....................KHOHHJJJJJJJJOOOOOOOOOOOOOOOOOOOJJJJHHK.....",
    ".....................KHOOOHHHHJJJJJJJJOOOOOOOOJJJJJJJJJHHKK......",
    ".....................KHOOOOOOHHHHHJJJJJJJJJJJJJJJJJJJHHKK........",
    ".....................KHOOHHHHHHHOOHHHHJJJJJJJJHHHHHHHKK..........",
    ".....................KHHHHHHHKKHHOOTOOHHHHHHHHKKKKKKK............",
    ".....................KHHHKKKK..KHHHOTOOOHHHKKK...................",
    "......................KKK.......KHHHOTOHHHK......................",
    ".................................KKHHOHHKK.......................",
    "...................................KHHHK.........................",
    "....................................KHK..........................",
    ".....................................K..........................."
  ] };
  const curl = { x: 0, y: 0, rows: [
    "...CC",
    "..CW.",
    ".CWW.",
    "WWW..",
    "WW...",
    "CWW..",
    ".CWW.",
    "..WW.",
    "..CW.",
    ".CW..",
    ".W..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 20, 1, 1);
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
    const t = frame % 40;
    paint(waffle);
    for (let i=0;i<2;i++) {
      const age = (t+i*19)%40;
      if (age>=32) continue;
      each(curl,(x,y,c)=>{
        if (y<7-age || y>31-age) return;
        const wave = Math.round(Math.sin((y+age)/3));
        dot(x+16+i*22+wave,y+2-6*i-Math.floor(age/4),c);
      });
    }
    return canvas;
  };
})();
return taiyaki_iso;
},
function(){
const torii_iso = (() => {
  // 竹林の鳥居　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };
  const bamboo = { x: -36, y: -5, rows: [
    "..................................................................VV...",
    "................................................................VVNNV..",
    "...............................................................VNNUNV..",
    "..............................................................VNUUNV...",
    ".........................................................KKK..VNUNNV...",
    "........................................................KVVVKVNUUNVV...",
    ".......................................................KVUUUVVNUNNNNVV.",
    ".......................................................KVVVVVNUNNLLLNNV",
    ".......................................................KVLUVVNLLLNNNNV.",
    ".......................................................KLLLVVNNNNNNVV..",
    ".................................................VV....KVVVVVUNVVVV....",
    "................................................VNNVV..KVVVVVVUNV......",
    "................................................VNUNNV.KVLVNVVUNUV.....",
    ".................................................VNUUNVKVLUNVVUUNUV....",
    ".................................................VNNUNVKVLUNVKVUUNV....",
    ".................................................VVNUUNVVLUNVK.VUUUV...",
    "...............................................VVNNNNUNVVLUNVK..VVUV...",
    "..............................................VNNLLLNNUNVLUNVK....VV...",
    "...............................................VNNNNLLLNVVLLVK..VVNNV..",
    "...VV...........................................VVNNNNNNVVVVVK.VNNUNV..",
    "..VNNVV...........................................VVVVNUVVVNVKVNUUNV...",
    "..VNUNNV............................................VNUVVVVVVKVNUNNV...",
    "...VNUUNV..........................................VUNUVVLVNVVNUUNVV...",
    "...VNNUNV..KKK....................................VUNUUVVLUNVVNUNNNNVV.",
    "...VVNUUNVKVVVK...................................VNUUVKVLUNVNUNNLLLNNV",
    ".VVNNNNUNVVUUUVK.................................VUUUV.KVLUVVNLLLNNNNV.",
    "VNNLLLNNUNVVVVVK.................................VUVV..KVLUVVNNNNNNVV..",
    ".VNNNNLLLNVVUNVK..................................V....KLLVVVUNVVVV....",
    "..VVNNNNNNVVLLVK.......................................KVVVVVVUNV......",
    "....VVVVNUVVVVVK....VV.................................KVLVNVVUNUV.....",
    "......VNUVVVVVVK..VVNNV................................KVLUNVVUUNUV....",
    ".....VUNUVVLVNVK.VNNUNV................................KVLUNVKVUUNV....",
    "....VUNUUVVLUNVKVNUUNV.................................KVLUNVK.VUUUV...",
    "....VNUUVKVLUNVKVNUNNV.................................KVUUNVK..VVUV...",
    "...VUUUV.KVLUNVVNUUNVV.................................KVVVVVK....V....",
    "...VUVV..KVLUNVVNUNNNNVV................................KKKKK..........",
    "...VV....KVLUNVNUNNLLLNNV..............................................",
    "..VNNVV..KLLLVVNLLLNNNNV...............................................",
    "..VNUNNV.KVVVVVNNNNNNVV................................................",
    "...VNUUNVKVLVVVUNVVVV..................................................",
    "...VNNUNVKVVVVVVUNV....................................................",
    "...VVNUUNVVLVNVVUNUV...................................................",
    ".VVNNNNUNVVLUNVVUUNUV..................................................",
    "VNNLLLNNUNVLUNVKVUUNV..................................................",
    ".VNNNNLLLNVVUNVK.VUUUV.................................................",
    "..VVNNNNNNVVUNVK..VVUV.................................................",
    "....VVVVNUVVVLVK....V..................................................",
    "......VNUVVVVVVK.......................................................",
    ".....VUNUVVLVNVK.......................................................",
    "....VUNUUVVLUNVK.......................................................",
    "....VNUUVKVLUNVK.......................................................",
    "...VUUUV.KVLUNVK.......................................................",
    "...VUVV..KVUUNVK.......................................................",
    "....V....KVVVVVK.......................................................",
    "..........KKKKK........................................................"
  ] };
  const gate = { x: -35, y: -22, rows: [
    ".......................................................KK.......",
    "......................................................KDBKK.....",
    ".....................................................KDBBBBKK...",
    "...................................................KKDBBBBBBDKK.",
    "..................................................KDBBBBBBBDDDBK",
    ".................................................KKDBBBBBBDDDBDK",
    "................................................KDBBBBBBDDDDBDDK",
    "...............................................KDBBBBBBBDDBBDDKK",
    ".............................................KKDBBBBBBDDDDBDDKK.",
    "...........................................KKDBBBBBBBDDDBBDDKK..",
    ".........................................KKDBBBBBBBBDDDBBBKKK...",
    ".......................................KKDBBBBBBBBDDDDBBDDKK....",
    ".....................................KKDBBBBBBBBDDDDBBBDKKKRK...",
    "...................................KKDBBBBBBBBDDDDBBBBDKKKRRK...",
    ".................................KKDBBBBBBBBDDDDBBBBDDKKRRRRK...",
    "...............................KKDBBBBBBBBDDDDBBBBDDKKKRRRRMK...",
    ".............................KKDBBBBBBBBDDDDBBBBDDKKKKRRRMMMK...",
    "...........................KKDBBBBBBBBDDDDBBBBDDKKKKRRRMMMMK....",
    ".........................KKDBBBBBBBBDDDDBBBBDDKKKKRRRMMMMKK.....",
    ".......................KKDBBBBBBBBDDDDBBBBDDKKKKRRRMMMMKK.......",
    ".....................KKDBBBBBBBBDDDDBBBBDDKKKKRRRMMMMKKMK.......",
    "...................KKDBBBBBBBBDDDDBBBBDDKKKKRRRMMMMKKRKKK.......",
    ".................KKDBBBBBBBBDDDDBBBBDDKKKKRRRMMMMKKRRRRRPK......",
    "...............KKDBBBBBBBBDDDDBBBBDDKKKKHKRMMMMKKRRRRRPPRRK.....",
    ".............KKDBBBBBBBBDDDDBBBBDDKKKKGGHKMMMKKRRRRRPPRRRRK.....",
    "...........KKDBBBBBBBBDDDDBBBBDDKKKKGGMGHKMKKRRRRRPPRRRRRRK.....",
    ".....KKKKKKDBBBBBBBBDDDDBBBBDDKKKKGGMMMGHKKRRRRRPPRRRRRRRMK.....",
    ".KKKKDBDBBBBBBBBBBDDDDBBBBDDKKKKGGMMMMMGHKRRRRPPRRRRRRRMMMK.....",
    "KDBBBBBBBBBBBBBBDDDDBBBBDDKKKKHYMMMYYMMGHKRRPPRRRRRRRMMMMK......",
    "KDBBBBBBBBDBDDDDDDBBBBDDKKKKRKHYMMYYYMMGHKPPRRRRRRRMMMMKK.......",
    "KDBBBBDDDDDDBDBBBBBBDDKKKKRRRKHYMMYYYYMGHKRRRRRRRMMMMKKMK.......",
    "KDBBBBDDBBBBBBBBBBDDKKKKRRRMMKHYMMYWYMMGHKRRRRRMMMMKKEMMK.......",
    ".KKBBBDDDDDDDBDDDDKKKKRRRMMMMKHYMYYYYMMGHKRRRMMMMKKEEEMMK.......",
    "...KKBDDDDDDKDKKKKKKRRRMMMMKKKHYMMYYMMMGHKRMMMMKKRREEEMMK.......",
    ".....KKDKKKKDKKKKKRRRMMMMKKRRKHYMMMYMMGGHKMMMKKEPRREEEMMK.......",
    ".....KEKKKKKKKRRRRRMMMMKKRRRRKHGMMMMGGHHKMMKK.KEPRREEEMMK.......",
    ".....KEEEERRRRRRRMMMMKKRRRRRPKHGMMGGHHKKMKK...KEPRREEEMMK.......",
    ".....KEEEEEERRRMMMMKKRRRRRPPRKHGGGHHKKMKK.....KEPRREEEMMK.......",
    ".....KEEEEEERMMMMKKRRRRRPPRRRKHGHHKKMKK.......KEPRREEEMMK.......",
    "......KKEEEEMMMKKRRRRRPPRRRRRKHHKKMKK.........KEPRREEEMMK.......",
    "........KKEEMKKRRRRRPPRRRRRRRKKKMKK...........KEPRREEEMMK.......",
    "..........KKKRRRRRPPRRRRRRRMMMMKK.............KEPRREEEMMK.......",
    ".........KKRRRRRPPRRRRRRRMMMMKK...............KEPRREEEMMK.......",
    "........KRRRRRPPRRRRRRRMMMMKK.................KEPRREEEMMK.......",
    "........KERRRPRRRRRRRMMMMKK...................KEPRREEEMMK.......",
    "........KEEERRRRRRRMMMMKK.....................KEPRREEEMMK.......",
    "........KEEEEERRRMMMMKKMK.....................KMRRREEEMMK.......",
    "........KEEEEERMMMMKKEMMK.....................KMEERRRMMMK.......",
    ".........KEEEEMMMKKEEEMMK....................KBGEEEEEMMGBK......",
    "..........KKEEMKKRREEEMMK....................KDOGGEEEOHHKK......",
    "............KKKEPRREEEMMK....................KDOGGGGGOHHKK......",
    "..............KEPRREEEMMK....................KDSBBGGGDDDKK......",
    "..............KEPRREEEMMK....................KDSBBBBBDDDKK......",
    "..............KEPRREEEMMK....................KDSBBBBBDDDKK......",
    "..............KEPRREEEMMK....................KDBBBBBBDDKKK......",
    "..............KEPRREEEMMK.....................KDDDDDDDDKK.......",
    "..............KEPRREEEMMK......................KDDDDDDDK........",
    "..............KEPRREEEMMK.......................KKKKKKK.........",
    "..............KEPRREEEMMK.......................................",
    "..............KEPRREEEMMK.......................................",
    "..............KEPRREEEMMK.......................................",
    "..............KEPRREEEMMK.......................................",
    "..............KMRRREEEMMK.......................................",
    "..............KMEERRRMMMK.......................................",
    ".............KBGEEEEEMMGBK......................................",
    ".............KDOGGEEEOHHKK......................................",
    ".............KDOGGGGGOHHKK......................................",
    ".............KDSBBGGGDDDKK......................................",
    ".............KDSBBBBBDDDKK......................................",
    ".............KDSBBBBBDDDKK......................................",
    ".............KDBBBBBBDDKKK......................................",
    "..............KDDDDDDDDKK.......................................",
    "...............KDDDDDDDK........................................",
    "................KKKKKKK........................................."
  ] };
  const rope = { x: -16, y: 9, rows: [
    "...............................K.",
    "..............................KYK",
    ".............................KKGK",
    "............................KOYHK",
    "...........................KKGGHK",
    "..........................KYYOOK.",
    ".........................KKGOHHK.",
    "........................KOYHOKK..",
    ".......................KKGGHHK...",
    ".....................KKYYOOKK....",
    "....................KOYGOHHK.....",
    "...................KKGGHOKK......",
    ".................KKYYOOHHK.......",
    "...............KKOYGOHHKK........",
    "...........K.KKYYGGHOKK..........",
    ".K.K.K.K.KKYKOYGOOOHHK...........",
    "KOKYKOKYKOYGYGGHOHHKK............",
    "KGYGYGYGYGGHOOOHHKK..............",
    "KOGHOOGHOOOHOHHKK................",
    "KHOHOHOHOHHKHKK..................",
    ".KHKHKHKHKK.K....................",
    "..K.K.K.K........................"
  ] };
  const paper = { x: -3, y: -1, rows: [
    "..KKK..",
    ".KWWCK.",
    ".KWWCK.",
    "KWWCK..",
    "KWWAK..",
    ".KCCAK.",
    "..KWWCK",
    "..KWWCK",
    ".KCCAK.",
    "KWWCK..",
    "KWCCK..",
    ".KCAK..",
    "..KK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 47, y + 31, 1, 1);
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
    const t = frame % 48;
    paint(bamboo);
    paint(gate);
    for (const [x,y,offset] of [[-8,27,16],[0,25,24],[8,19,32]]) {
      const phase = t*Math.PI/24 + offset/7;
      turn(paper,0,0,0.24*Math.sin(phase)*180/Math.PI,x,y,true);
    }
    paint(rope);
    return canvas;
  };
})();
return torii_iso;
},
function(){
const cactus_iso = (() => {
  // 花咲くサボテン　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    m: "#981859", p: "#ff90b5", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", u: "#ffcedc",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", j: "#472125",
    r: "#de4180"
  };
  const plant = { x: -26, y: 0, rows: [
    "......................KKKKKKKKK......................",
    "....................KKVULNUUNNVKK...........KKKKK....",
    "...................KVNULLNUUNNNVVK........KKNNNVVKK..",
    "..................KVNULLLLLUNVNNVVK......KNULLLNNVVK.",
    ".................KVNULLLLUUUNVNNUVVK....KNUULLLNVNVK.",
    ".................KNUULLLNUUUUVNUNUVK....KUULLLLUVNVVK",
    "................KVNULLLLNULUUNVUNUVVK..KNUULLLLUNVNVK",
    "................KVNULLLLNULUUNVNUNVVK..KNULLLWIUNVNVK",
    "...............KVNUWLLLLNULUWNVNUNUVVK.KNULLLIFUNVNVK",
    "...............KVNUUFILLNUULUFINNUUVVK.KNULLLUUUNVNVK",
    "....KKKKK......KVNUUINLLNUULUINNNUUVVKKKNLLLLUUUNVNVK",
    "..KKVVNNNKK....KVNUULLLLNUULUNVNNWUVVKNNNWILLUUUNVNVK",
    ".KVVNNLLLUNK...KVNUULLWLNUULUNVNNUFIVKULLILLUUUUNVNVK",
    ".KVNVNLLLUUNK..KVNUULLLFIUULUNVNNUINVKLLLLLLUUUUWNNVK",
    "KVVNVULLLLUUK..KWNUULLLINUULUNVNNUUVVKLLLLLLUUUIINNVK",
    "KVNVNULLLLUUNK.KVFIULLLLNUULUNVNNUUVVKLLLUUUUUNVNNVVK",
    "KVNVNUIWLLLUNK.KVINULLLLNUULWNVNNUUVVKUUUUUUUNNNNNVVK",
    "KVNVNUFILLLUNK.KVNUULLLLNUULUFINNNUVVKUUUUWUNNNNNVVK.",
    "KVNVNUUULLLUNK.KVNUULLLLNUULUINNNNUVVKUUUUINNNNNVVVK.",
    "KVNVNUUULLLLNKKKVNUULLLLNUULUNVNNWUVVKNNNNNNNNNVVVK..",
    "KVNVNUUULLIWNNNKVNUULLWLNUULUNVNNNFIVKNNNNNNNVVVVK...",
    "KVNVNUUUULLILLUKVNUULLLFIUULUNVNNNINVKNNNNNVVVVVK....",
    "KVNNWUUUULLLLLLKVNUULLLINUUUUNVNNNUVVKVVVVVVVVVK.....",
    "KVNNIIUUULLLLLLKVWUULLLLNUUUWNVNNNUVVKVVVVVVVKK......",
    "KVVNNVNUUUUULLLKVNFILLLLNUUUUFINNNUVVKKKKKKKK........",
    "KVVNNNNNUUUUUUUKVNINLLLLNUUUUINNNNUVVKTKKK...........",
    ".KVVNNNNNUWUUUUKVNUULLLLNUUUUNVNNWUVVKTTITKK.........",
    ".KVVVNNNNNIUUUUKVNUULLWLNUUUUNVNNNFIVKHTTTITK........",
    "..KVVVNNNNNNNNNKVNUULLLFIUUUUNVNNNINVKHHHTTTTK.......",
    "...KVVVVNNNNNNNKVNUULLLINUUUUNVNNNUVVKjHHHTTTTK......",
    "....KVVVVVNNNNNNKWUULLLLNUUUWNVNNNUVKjjjjHHTTTTK.....",
    ".....KVVVVVVVVVVKVFILLLLNUUUUFINNUVVKJjjjjHTTTOK.....",
    ".....KKKVVVVVVVVVKKKNNUNNUUUNINNNKKKJJjjjjHTTTOK.....",
    ".....KOOKKKKKKKKKKKKKKKNNUUUNVKKKjjHJjjjjjTTTOHK.....",
    ".....KOOOIITjjjjjjjjjjjKKKKKKKjjjjjjjjjjjTTTOHHK.....",
    ".....KOOOOIIITjjjjjjjjjjjjjjjjjjjjjjjjjTTTIOHHHK.....",
    ".....KJOOTOOIIITTTjjjjjjjjjjjjjjjjjTTTTTIOJJHHHK.....",
    ".....KJJOOTTOOOIIIITTTTTTTTTTTTTTTTTIIOJJJJJHHHK.....",
    "......KJJOOOIITOOOOOIIIIIIIIIIIIIOOOOOOJJJJJHHK......",
    ".......KJJOOIIOTTTTOOOOOOOOOOOOOOOOOOOOJJJHHHK.......",
    "........KJOOOOOOOOOTTTTTTTTTOOOOOOOOOOOHHHHHK........",
    ".........KKOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHHKK.........",
    "..........KKKKOOOOOOOOOOOOOOOOOOJJJJJJJKKKK..........",
    "..........KRHHKKKKOOOOOOOOOOOOOOJJJKKKKHHEK..........",
    "..........KRTTHHJOKKKKKKKKKKKKKKKKKOJHHTTEK..........",
    "..........KHRTTFHHHHHTTTTTTTOOOOHHHHHTTTEHK..........",
    "..........KHHTTFFRRRFHHHHHHHHHHHIRRRTTTTHHK..........",
    "...........KHHTFFRRRRIIIIRRRIIIIRRRRTTTHHK...........",
    "...........KHJHHHRRRFIIIRRRRRIIIIRRRHHHJHK...........",
    "...........KHJJJJHHHHIIIIRRRIIIIHHHHJJJJHK...........",
    "...........KHHJJJOOTTHHHHHHHHHHHOOOOJJJHHK...........",
    "............KHJJJOOTTTTTTTTTOOOOOOOOJJJHK............",
    ".............KHJJJOOTTTTTTTTOOOOOOOJJJHK.............",
    "..............KHHJJJJTTTTTTOOOOOJJJJHHK..............",
    "...............KKHHHHJJJJJJJJJJJHHHHKK...............",
    ".................KKKKHHHHHHHHHHHKKKK.................",
    ".....................KKKKKKKKKKK....................."
  ] };
  const bud = { x: -6, y: -9, rows: [
    ".....KKK.....",
    "...KKpppKK...",
    "..KpuuppprK..",
    "..KuuuupppK..",
    ".KpuuupppprK.",
    ".KpuuupppprK.",
    "KpupppppprmmK",
    "KppppppprmrmK",
    "KrrpppprmrmmK",
    ".KprrprmrrmK.",
    ".KrrrrrmrmmK.",
    "..KrrrmrmmK..",
    "..KmmmmmmmK..",
    "...KKmmmKK...",
    ".....KKK....."
  ] };
  const petal = { x: -9, y: -12, rows: [
    "...KK......",
    "..KmmKK....",
    ".KmppmmK...",
    "KmpupppK...",
    "KmppuppmK..",
    "KmrppuprK..",
    "KmrpppprmK.",
    "KmrpppprmK.",
    "KmmrppprmK.",
    ".KmrrpprmK.",
    "..KmrpprrK.",
    "..KmrrprrmK",
    "...KmrrrrmK",
    "....KmmrrmK",
    ".....KKmmmK",
    ".......KKK."
  ] };
  const center = { x: -7, y: -3, rows: [
    "....mmmmmmm....",
    "..mmYYYYYYGmm..",
    ".mYYWWYYYYGGOm.",
    ".mYYWWYYYYGGOm.",
    "mGYYYYYYYYGOrmm",
    ".mGGYGGGGOOrrm.",
    ".mOOOOOOOrrmmm.",
    "..mmmrrrmmmmm..",
    "...mmmmmmmm....",
    ".....mmmm......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 20, 1, 1);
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
    const open = Math.pow(Math.sin(t*Math.PI/64),2);
    paint(plant);
    paint(bud);
    if (open > 0.15) {
      const degrees = 180/Math.PI;
      turn(petal,0,0,-1.1*open*degrees,0,0,true);
      turn(petal,0,0,(0.98+1.1*open)*degrees,0,0,true);
      if (open > 0.4) {
        turn(petal,0,0,-0.34*open*degrees,0,0,true);
        turn(petal,0,0,(0.98+0.34*open)*degrees,0,0,true);
        paint(center,0,Math.round(2-open*2));
      }
    }
    return canvas;
  };
})();
return cactus_iso;
},
function(){
const hourglass_iso = (() => {
  // 時の砂時計　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", a: "#202e63", c: "#258ee8",
    d: "#64ceff", I: "#ffe378", n: "#bcf4ff"
  };
  const gold = { x: -24, y: -34, rows: [
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "..........KKKKKYYYYYYYYYYYYYYYYYYYKKKKK..........",
    "......KKKKYYYYYWWWWWWWWWWYYYYYYYYYYYYYYKKKK......",
    "....KKYYYWWWWWWYOOOOOOOOOOOOOOOOOYYYYYYYYYYKK....",
    "..KKYYYWWYYOOOOOOOOOOOOOOOOOOOOOOOOOOOYYYYYYYKK..",
    ".KYYYWWYOOOOOOOGGGIIIIIIIIIIIGGGGGOOOOOOOYYYYYYK.",
    "KYYYYYYOOOGGGGGIIIGGGGGGGGGGGGGGGGGGGGGOOOYYYYYYK",
    "KGYYYYOGGGGGGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGOYYYYGK",
    "KGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYGK",
    "KGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGHK",
    "KGGGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYGHHHK",
    "KGGGGGGYYYYYYYYGGGGGGGGGGGGGGGGGGGYYYYYYYYGOOHHHK",
    "KOGHHGGYYYGYYYYYYYYYYYYYYYYYYYYYYYYYYYGOOOOOOHHHK",
    "KOOOGHHYYYGYYGGGGGGGYYYYYYYYYGGGGGGGGGGOOOOHHHHHK",
    ".KOOOGGHHHHYYGGGGGGGGGGGGGGGGGGGGGGGGGGOOHHHHHHK.",
    ".KKKOGGGGGGHHHHHGGGGGGGGGGGGGGGGGGGGHHHHHHHHHKKK.",
    ".KYYKKGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHOOOHHHHKKGOK.",
    ".KHHHHKKKKGGGGGGGGGGGGGGGGGGGGGOOOOOOOOKKKKHHHHK.",
    ".KGGGGGOHKKKKKKGGGGGGGGGGGGGGGGOOOKKKKKKGGGGGOHK.",
    "..KGGGGOKKaaWWdKKKKKKKKKKKKKKKKKKKdccaaKKGGGGOK..",
    "..KGYGOHK.KaWWdddnnnnnnnnnnnnnnddddccaK.KGYGOHK..",
    "..KGYGOHK..KWWcddnnnnnnnnnnnnnndddccaK..KGYGOHK..",
    "..KGYGOHK..KWWccddnnnnnnnnnnnndddccaK...KGYGOHK..",
    "..KGYGOHK...KWWcddnnnnnnnnnnnndddccaK...KGYGOHK..",
    "..KGYGOHK....KWccdnnnnnnnnnnnnddccnK....KGYGOHK..",
    "..KGYGOHK....KWWcddnnnnnnnnnndddcnK.....KGYGOHK..",
    "..KGYGOHK.....KWccdnnnnnnnnnnddcnK......KGYGOHK..",
    "..KGYGOHK......KWccdnnnnnnnnddccnK......KGYGOHK..",
    "..KGYGOHK.......KaWWnnnnnnnnddcnK.......KGYGOHK..",
    "..KGYGOHK........KWWdnnnnnnndcnK........KGYGOHK..",
    "..KGYGOHK.........KcdnnnnnnddcK.........KGYGOHK..",
    "..KGYGOHK..........KcdddddddcK..........KGYGOHK..",
    "..KGYGOHK..........KadddddddaK..........KGYGOHK..",
    "..KGYGOHK...........KcdddddcK...........KGYGOHK..",
    "..KGYGOHK............KcdddcK............KGYGOHK..",
    "..KGYGOHK...........KcdddddcK...........KGYGOHK..",
    "..KGYGOHK..........KadddddddaK..........KGYGOHK..",
    "..KGYGOHK..........KcdddddddcK..........KGYGOHK..",
    "..KGYGOHK.........KcdnnnnnnddcK.........KGYGOHK..",
    "..KGYGOHK........KacdnnnnnnndcaK........KGYGOHK..",
    "..KGYGOHK.......KWcdnnnnnnnnddcaK.......KGYGOHK..",
    "..KGYGOHK......KWcWdnnnnnnnnddccK.......KGYGOHK..",
    "..KGYGOHK......KWWdnnnnnnnnnnddccK......KGYGOHK..",
    "..KGYGOHK.....KWcWdnnnnnnnnnndddcaK.....KGYGOHK..",
    "..KGYGOHK....KWcWdnnnnnnnnnnnnddccaK....KGYGOHK..",
    "..KGYGOHK...KaWWddnnnnnnnnnnnndddccaK...KGYGOHK..",
    "..KGYGOHK...KWcWddnnnnnnnnnnnndddccnK...KGYGOHK..",
    "..KGYGOHK..KaWWddnnnnnnnnnnnnnndddcnaK..KGYGOHK..",
    "..KGYGOHK.KacWdddnnnnnnnnnnnnnnddddcnaK.KGYGOHK..",
    "..KYYYYYKKaaccddnnnnnnnnnnnnnnnndddcnaaKKYYYYYK..",
    ".KYYYYYYYKacWWddnnnnnnnnnnnnnnnnddddncaKYYYYYYYK.",
    ".KYYYYYYOKacWWddnnnnnnnnnnnnnnnnddddccaKYYYYYYOK.",
    ".KYYYYYGOKcccdddnnnnnnnnnnnnnnnnddddcccKYYYYYGOK.",
    ".KYYYYYGOKacccccdddddddddddddddddcccccaKYYYYYGOK.",
    "KKHHHHHHHKKaccccdddddddddddddddddccccaKKHHHHHHHKK",
    "KKGGGGGOHKGKKKcccccccccccccccccccccKKKGKGGGGGOHKK",
    "KGKGGGGOKGGGGGKKKKKKKKKKKKKKKKKKKKKGGGGGKGGGGOKGK",
    "KGGKKKKKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKKKKKGHK",
    "KGGGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYGHHHK",
    "KGGGGGGYYYYYYYYGGGGGGGGGGGGGGGGGGGYYYYYYYYGOOHHHK",
    "KOGHHGGYYYGYYYYYYYYYYYYYYYYYYYYYYYYYYYGOOOOOOHHHK",
    "KOOOGHHYYYGYYGGGGGGGYYYYYYYYYGGGGGGGGGGOOOOHHHHHK",
    ".KOOOGGHHHHYYGGGGGGGGGGGGGGGGGGGGGGGGGGOOHHHHHHK.",
    "..KKOGGGGGGHHHHHGGGGGGGGGGGGGGGGGGGGHHHHHHHHHKK..",
    "....KKGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHOOOHHHHKK....",
    "......KKKKGGGGGGGGGGGGGGGGGGGGGOOOOOOOOKKKK......",
    "..........KKKKKGGGGGGGGGGGGGGGGOOOKKKKK..........",
    "...............KKKKKKKKKKKKKKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 46, y + 47, 1, 1);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const flip = Math.max(0,(t-56)/16);
    // 横を向いた時点で上下を入れ替え、回り終わると上面が再び見えます。
    const inverted = t>=64;
    const angle = Math.PI*((1-Math.cos(flip*Math.PI))/2 - (inverted ? 1 : 0));
    const c = Math.cos(angle), s = Math.sin(angle);
    const level = inverted ? 0 : Math.min(t/55,1);
    const surface = Math.ceil(-13*Math.sqrt(1-level));
    const shell = [];
    for (let y=-38;y<=38;y++) {
      for (let x=-38;x<=38;x++) {
        const u = Math.round(c*x+s*y), v = Math.round(c*y-s*x);
        let color = gold.rows[v-gold.y]?.[u-gold.x];
        if (!color || color===".") continue;
        const d = Math.abs(u);
        const width = Math.min(11,Math.abs(v)*0.8);
        const heap = 20-Math.round(19*level+(1-d/11)*5*Math.sin(Math.PI*level));
        if (d<=width && v>=-13 && v<=19-Math.floor(d*d/55) && color!=="W") {
          if ((v<0 && v>=surface) || v>=heap) {
            const top = v<0 ? surface : heap;
            color = d>width-1.6 || v===19-Math.floor(d*d/55) ? "O" : v<=top+1 ? "Y" : "G";
            if (u<0 && v===top+2 && d<width-2) color="I";
          }
        }
        if (t<55 && u===t%2 && v>=-1 && v<=19 && (t-v)%3!==0) color="G";
        if (t>56) shell[(y+39)*79+x+39] = color;
        else dot(x,y,color);
      }
    }
    if (t>56) {
      for (let k=79;k<79*78;k++) {
        const edge = [shell[k-1],shell[k+1],shell[k-79],shell[k+79]];
        const color = shell[k];
        if (color && color!=="K") dot(k%79-39,Math.floor(k/79)-39,color);
        else if (edge.some(c => c && c!=="K")) dot(k%79-39,Math.floor(k/79)-39,"K");
      }
    }
    return canvas;
  };
})();
return hourglass_iso;
},
function(){
const camera_iso = (() => {
  // シャッターカメラ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", Y: "#fff28a", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const body = { x: -33, y: -12, rows: [
    "...........................................KKKKK................",
    ".........................................KKCCCCCKK..............",
    ".......................................KKCCCCCCCCCKK............",
    "..............................KKKKKKKKKCCCCCCCKKKKKKKK..........",
    "............................KKCCCCCCCKKCCCCCKKWAAAAAWKKK........",
    "..........................KKCCWWWWWWCCCKKWWKWAAAAAAAAAWKKK......",
    "........................KKCCWWCCCCCCCCCCCKKAAAAAAAAAAAAAKCKK....",
    "......................KKCCWWCCCCCCCCCCCCAKKBAAAAAAAAAAADKCCCKK..",
    "....................KKCCWWCCCCCCCCCCCCAAAKKBSSAAAAAAADDDKCCCCCK.",
    "..................KKCCWWCCCCCCCCCCCCAAKAAKCKSSSSSSSBBDDKCCCCWCAK",
    "................KKCCWWCCCCCCCCCCCCAAKKKAAKCCKKSSSSSBBKKCCCWWCCAK",
    "...............KCCWWCCCCCCCCCCCCAAKKKbKAAAKCCCKKKKKKKCCCWWKKKAAK",
    "................KCCCCCCCCCCCCCAAKKKbbbKAAAKCCCCCCCCCCCWWKKRMKAAK",
    "................KCCCCCCCCCCCAAKKKbnbbbKAAAKCCCCCCCCCWWCCPRRMKAAK",
    "...............KKKKBBCCCCWAAKKKbnnbbbbKAAAKCCCCCCCWWCCCKRRRMKAAK",
    ".............KKCCCKBBBBBBWAKKbnnbbbbbKKAAAKCCCCCWWCCCAAKRRMMAAAK",
    "...........KKCCCWKBBBBBBBWAKbnbbbbbKKKAAAAKCCCWWCCCAAAAKMMKKAAAK",
    ".........KKCCCWWWKBBBBBBBWAKbbbbbKKKAAAAAKCCWWCCCAAAAAAKKKAAAAAK",
    ".......KKCCCWWWWKBBBBBBBBWAKbbbKKKAAAAAKKCWWCCCAAAAAAAAAAAAAAKaK",
    ".....KKCCCWWWWWWKBBBBBBBBWAKbKKKAAAAAKKCWWCCCAAAAAAAAAAAAAAKKaaK",
    "...KKCCCWWWWWWWKBBBBBBBBBWAKKKAAAAAKKCWWCCCAAAAAAAAAAAAAAKKaDaaK",
    "..KCCCWWWWWWWWWCKBBBBBBBBWAKAAAAAKKCWWCCCAAAAAAAAAAAAAAKKaDDDaaK",
    ".KCCWWWWWWWWWCCCCKKBBBBBBAAAAAAKKCWWCCCAAAAAAAAAAAAAAKKaDDDDDaaK",
    ".KCWWWWWWWWCCCCCCCCKKBBBBAAAAKKCWWCCCAAAAAAAAAAAAAAKKaDDDDDDDaaK",
    "KBCCWWWWWCCCCCCCCCCCCKKBBAAKKCWWCCCAAAAAAAAAAAAAAKKaDDDDDDDDDaaK",
    "KBCCCCWCCCCCCCCCCCCCCCCKKKKCWWCCCAAAAAAAAAAAAAAKKaDDDDDDDDDDDaaK",
    "KSBBCCCCCCCCCCCCCCCCCCCCCCWWCCCAAAAAAAAAAAAAAKKaDDDDDDDDDDDDDaaK",
    "KBSSBBCCCCCCCCCCCCCCCCCCWWCCCAAAAAAAAAAAAAAKKaDDDDDDDDDDDDDDDaaK",
    "KBBBSSBBCCCCCCCCCCCCCCWWCKCAAAAAAAAAAAAAAKKaDDDDDDDDDDDDDDDDDaaK",
    "KBBBBBSSBBCCCCCCCCCCWWCKKBKAAAAAAAAAAAAKKaDDDDDDDDDDDDDDDDDDDaaK",
    "KBBBBBBBSSBBCCCCCCWWCKKBBBKAAAAAAAAAAKKaDDDDDDDDDDDDDDDDDDDDDaaK",
    "KBBBBBBBBBSSBBCCWWCKKBBYYBKAAAAAAAAKKaDDDDDDDDDDDDDDDDDDDDDDDaaK",
    "KBBBBBBBBBBBSSBBBAKBBWWYYBKAAAAAAKKaDDDDDDDDDDDDDDDDDDDDDDDDDaaK",
    "KDKKBBBBBBBBBBSSSKBYWWWYYBKAAAAKKaDDDDDDDDDDDDDDDDDDDDDDDDDDDaaK",
    "KDDaKKBBBBBBBBBBBKBYWWWYYBKAAKKaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaK",
    "KDDaaaKKBBBBBBBBBKBYWWWCCBKKKaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaK",
    "KDDaaaaaKKBBBBBBBKBYWCCBBKKaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaK",
    "KDBBaaaaaaKKBBBBBKBCCBBKKaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKaK",
    "KDDaBBaaaaaaKKBBBKBBBKKaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKAAK",
    "KDDaaaBBaaaaaaKKBKBKKaDDaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKWAAAK",
    "KDBBaaaaBBaaaaaaKKKaDDaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKWWAAAAK",
    "KDDaBBaaaaBBaaaaaaaDaaaKaDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKWWCCAAASK",
    "KDDaaaBBaaaaBBaaaaaaKBaKaDDDDDDDDDDDDDDDDDDDDDDDDDDKKWWCCAAAASK.",
    "KDBBaaaaBBaaaaBBaaaaKBaKaDDDDDDDDDDDDDDDDDDDDDDDDKKWWCCAAAASSSK.",
    "KDDaBBaaaaBBaaaaaaaaKBaKaDDDDDDDDDDDDDDDDDDDDDDKKWWCCAAAASSSSK..",
    "KDDaaaBBaaaaBBaaaaaaKBaKaDDDDDDDDDDDDDDDDDDDDKKWWCCAAAASSSSKK...",
    "KDBBaaaaBBaaaaBBaaaaKBaKaDDDDDDDDDDDDDDDDDDKKWWCCAAAASSSSKK.....",
    "KDDaBBaaaaBBaaaaaaaaKBaKaDDDDDDDDDDDDDDDDKKWWCCAAAASSSSKK.......",
    "KDDaaaBBaaaaBBaaaaaaKBaKaDDDDDDDDDDDDDDKKWWCCAAAASSSSKK.........",
    "KDDaaaaaBBaaaaBBaaaaKBaKaDDDDDDDDDDDDKKWWCCAAAASSSSKK...........",
    "KDDaaaaaaaBBaaaaaaaaKBaKaDDDDDDDDDDKKWWCCAAAASSSSKK.............",
    "KBDaaaaaaaaaBBaaaaaaKBaKaDDDDDDDDKKWWCCAAAASSSSKK...............",
    "KBKKaaaaaaaaaaBBaaaaKBaaaDDDDDDKKWWCCAAAASSSSKK.................",
    "KBBBKKaaaaaaaaaaaaaaaaaaDDDDDKKWWCCAAAASSSSKK...................",
    "KBSBBBKKaaaaaaaaaaaaaaDDDDDKKWWCCAAAASSSSKK.....................",
    "KSBASBBBKKaaaaaaaaaaDDDDDKKWWCCAAAASSSSKK.......................",
    ".KBBAASBBBKKaaaaaaaDDDDKKWWCCAAAASSSSKK.........................",
    ".KSBBBAASBBBKKaaaaaDDKKWWCCAAAASSSSKK...........................",
    "..KSBBBBAASBBBKKaaaKKWWCCAAAASSSSKK.............................",
    "...KKSBBBBAASBBBKKKWWCCAAAASSSSKK...............................",
    ".....KKSBBBBAASBBWWCCAAAASSSSKK.................................",
    ".......KKSBBBBASSCCAAAASSSSKK...................................",
    ".........KKSBBBBBAAAASSSSKK.....................................",
    "...........KKSBBBAASSSSKK.......................................",
    ".............KKSBBSSSKK.........................................",
    "...............KKKKKK..........................................."
  ] };
  const button = { x: 10, y: -13, rows: [
    ".....KKK.....",
    "..KKKPPPKKK..",
    ".KPPWWWWPPPK.",
    "KPWWPPPPPPPPK",
    "KRPPPPPPPPPMK",
    "KRPPPPPPRRRMK",
    "KRPPPPPPRRRMK",
    "KRRRRPPPRRMMK",
    ".KRRRRRRRRMK.",
    "..KKKRRRKKK..",
    ".....KKK....."
  ] };
  const lens = { x: -9, y: 2, rows: [
    ".................KKKK....................",
    ".............KKKKWWWWKKK.................",
    "...........KKWWWWWWSSSSWKK...............",
    "..........KWWWWSSSSSSCBBBSKK.............",
    "........KKWWWSSSSCBBBBBSBBBBKK...........",
    ".......KWWWWSSSCBBBSBBBBBSBBBBKK.........",
    "......KWWWSSSSCBBSBBBSBBBBBSSSBBKK.......",
    ".....KWWWSSSCBBBSBBSBBBKKKKKKKKKKBK......",
    "....KWWWSSSCBBSBBBSBBKKKWWWWWWWWKKKK.....",
    "....KWWSSSCBBSBBSBBBKKWWWaaaaaaCCCKKK....",
    "...KWWWSSCBBSBBSBBKKWWWaaaccccaaaCCKKK...",
    "..KWWWSSSCBSBBSBBKKWWaacccccccccaaCCKKK..",
    "..KWWSSSCBBSBSBBKKWWacccbbbbbbbcccaCCKK..",
    ".KWWWSSCBBSBBSBKKWWaccbbbbbbbbbbcccaCCKK.",
    ".KWWSSSCBSBBSBBKWWaccbbbbbbbbbcccccaaCKK.",
    ".KSSSSCBBSBSBBKWWaccbbbbccccccccccccaCKKK",
    "KSSSBBCBSBBSBKKWaccbbbccccccccccccbcaCCKK",
    "KSSBBBCBSBSBBKWCacbbbcccccccccccccccaaAKK",
    "KSSBBCBBBBSBSKCaccbbcccccccccccccccccaAKK",
    "KSSBBCBBBBBBKCCabbbbcccccccccccccccbbaAKK",
    "KSSBBCBBBBBBKCabbbcccccccccccccccddbbaAKK",
    "KSSBBCBBBBBKCCabbccccccccccccccccddbbaAKK",
    "KAABBCBBBBBKCCabcccccccccccccccccddbbaAKK",
    "KAADDCBBBBBKCabbcccccccccccccccccddbbaSKK",
    "KAADDSDBBBBKCabbcccccccccccccccccnnbaSSKK",
    "KAADDSDDDBBKCabbccccccccccccccccnnbbaSSKK",
    "KAADDSDDDDDKCabbccccccccccccccccnnbbaSKK.",
    ".KADDSDDDDDKCabbcccccccccccccccnnnbaSSKK.",
    ".KBBDSDDDDDKCabbcdcccccccccccccnnbbaSKKK.",
    "..KBKKSDDDDKCaabdddcccccccccccnnnbaSSKK..",
    "..KBBKBDDDDKAAabbdddcccccccccnnnbbaSKKK..",
    "...KBKKBDDDKKAabbddnnccccccnnWWbbaBBKK...",
    "....KBKBDDDDKAaabbnnnnnnnnnnnnbbaBBKK....",
    ".....KDKBDDDKAAabbbnnnnnnnnnbbbaBBKKK....",
    "......KKKBDDDKAAabbbbnnnnnbbbbaBBKKK.....",
    "........KKKDDKKSSaabbbbbbbbbaaBBKKK......",
    "..........KKKDKKSSaaabbbbaaaBBBKKK.......",
    "............KKKKKSSSaaaaaaBBBKKKK........",
    "..............KKKKKSBBBBBBBKKKK..........",
    "................KKKKKKKKKKKKKK...........",
    "..................KKKKKKKKKK.............",
    ".....................KKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 21, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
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
    const t = frame % 40;
    const click = t>=7 && t<=13;
    paint(body);
    each(button,(x,y,c)=>{
      const h = y + (click ? 3 : 0);
      if (h<=-4) dot(x,h,c);
    });
    paint(lens);
    const aperture = [7,6,4,2,1,2,5,7][t-7] || 8;
    for (let y=-10;y<=10;y++) {
      for (let x=-9;x<=9;x++) {
        const d = Math.hypot((2*x+y)/2,(2*y-x)/2.7);
        if (d<=aperture) dot(16+x,25+y,d<=Math.max(0,aperture-2) ? "K" : "a");
      }
    }
    disc("n",12,20,3,3);
    disc("W",12,20,2,2);
    dot(20,28,"W");
    if (t>=9 && t<=14) {
      const radius = [3,7,10,7,3,1][t-9];
      const half = Math.floor(radius/2);
      disc("Y",-11,21,half);
      star(-11,21,radius,"W");
      line("W",-11-half,21-half,-11+half,21+half);
      line("W",-11+half,21-half,-11-half,21+half);
    }
    return canvas;
  };
})();
return camera_iso;
},
function(){
const wifi_iso = (() => {
  // 無線の接続　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const signal = { x: -7, y: -8, rows: [
    "....KKKKKKK....",
    "...KdnnddddK...",
    "..KnnnnnddddK..",
    ".KnWWWnnndddcK.",
    "KdnWWWnnndddccK",
    "KdnnnnnnndddccK",
    "KdddnnnddddcccK",
    "KdddddddddcccbK",
    "KcdddddddccccbK",
    "KdccddcccccbbdK",
    "KcccccccccbbcaK",
    "KbdcbbbbbbbcbaK",
    "KbcdccccccccaaK",
    ".KcccdddddbbaK.",
    "..KccccccbbbK..",
    "...KKccccbKK...",
    ".....KKKKK....."
  ] };
  const near = { x: -15, y: -22, rows: [
    "...........KKKKKKKKK...........",
    "........KKKCCCCCCCCCKKK........",
    "......KKCCCCCCCCCCCCCCCKK......",
    "....KKCCCCAAAAAAAAAAACCCCKK....",
    "..KKCCCCAAAAAAAAAAAAAAAACCCKK..",
    ".KCCCCCAAAAAAAAAAAAAAAAAACCCCK.",
    "KCCCCAAAAAAAAAAAAAAAAAAAAAACCCK",
    "KACCAAAAAASSSSSSSSSSSAAAAAAACBK",
    "KACAAAAASSSSSSSSSSSSSSSAAAAAABK",
    "KAAAAASSSSSSSSSSSSSSSSSSSAAABBK",
    "KBAAASSSSSSSSSSSSSSSSSSBSSABBBK",
    ".KAASSSSSSBBBBBBBBBBBSSBBBBBBK.",
    ".KBASSSSBBKKKKKKKKKKKBBBBBBBBK.",
    "..KBSSSBKK...........KKBBBBBK..",
    "...KBBBK...............KBBBK...",
    "....KKK.................KKK...."
  ] };
  const middle = { x: -24, y: -37, rows: [
    "...................KKKKKKKKKKK...................",
    "..............KKKKKCCCCCCCCCCCKKKKK..............",
    "...........KKKCCCCCCCCCCCCCCCCCCCCCKKK...........",
    ".........KKCCCCCCCAAAAAAAAAAAAACCCCCCCKK.........",
    ".......KKCCCCCAAAAAAAAAAAAAAAAAAAAACCCCCKK.......",
    ".....KKCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAACCCCKK.....",
    "....KCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCK....",
    "..KKCCCCCAAAAAAAASSSSSSSSSSSSSSSAAAAAAAAAACCCKK..",
    ".KCCCCCAAAAAAASSSSSSSSSSSSSSSSSSSSSAAAAAAAAACCCK.",
    "KCCCCAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAACCCK",
    "KACCAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSBSSAAAAAACBK",
    "KAAAAAAASSSSSSSSSBBBBBBBBBBBBBBBSSSSSBBSSAAAAABBK",
    "KAAAAASSSSSSSSBBBKKKKKKKKKKKKKKKBBBSSBBBBSSAABBBK",
    "KBAAASSSSSSBBBKKK...............KKKBBBBBBBSSBBBBK",
    ".KBAASSSSSBKKK.....................KKKBBBBBBBBBK.",
    "..KBASSSBBK...........................KBBBBBBBK..",
    "...KBSSBKK.............................KKBBBBK...",
    "....KBBK.................................KBBK....",
    ".....KK...................................KK....."
  ] };
  const far = { x: -32, y: -52, rows: [
    "..........................KKKKKKKKKKKKK..........................",
    "....................KKKKKKCCCCCCCCCCCCCKKKKKK....................",
    ".................KKKCCCCCCCCCCCCCCCCCCCCCCCCCKKK.................",
    "..............KKKCCCCCCCAAAAAAAAAAAAAAAAACCCCCCCKKK..............",
    "............KKCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAACCCCCCKK............",
    ".........KKKCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCKKK.........",
    "........KCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCCK........",
    "......KKCCCCCAAAAAAAAAASSSSSSSSSSSSSSSSSSSAAAAAAAAAAAACCCKK......",
    "....KKCCCCCAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAACCCKK....",
    "...KCCCCCAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAACCCCK...",
    ".KKCCCCAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAACCCKK.",
    "KCCCCCAAAAAASSSSSSSSSSSBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSAAAAAAAACCCK",
    "KACCAAAAAASSSSSSSSSBBBBKKKKKKKKKKKKKKKKKKKBBBBSSSSSBBSSAAAAAAACBK",
    "KAAAAAAASSSSSSSSBBBKKKK...................KKKKBBBSSBBBBSSAAAAABBK",
    "KAAAAAASSSSSSSBBKKK...........................KKKBBBBBBBBSAAAABBK",
    "KBAAASSSSSSSBBKK.................................KKBBBBBBBSSABBBK",
    ".KBAASSSSSBBKK.....................................KKBBBBBBSBBBK.",
    "..KAASSSBBKK.........................................KKBBBBBBBK..",
    "..KBASSBKK.............................................KKBBBBBK..",
    "...KBSBK.................................................KBBBK...",
    "....KBK...................................................KBK....",
    ".....K.....................................................K....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 61, 1, 1);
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
    const t = frame % 48;
    paint(signal,0,2);
    const stage = (t+24)%48;
    const active = { B:"b", S:"c", A:"d", C:"n", K:"K" };
    [near,middle,far].forEach((part,i)=>{
      const delay = stage - (i+1)*7;
      each(part,(x,y,color)=>{
        const lit = delay<0 ? color : delay<3 && color==="C" ? "W" : active[color];
        dot(x,y,lit);
      });
    });
    return canvas;
  };
})();
return wifi_iso;
}
]);
