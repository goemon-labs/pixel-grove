window.pixelBatch("191-iso",[
function(){
const queen_iso = (() => {
  // ティアラの女王　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    s: "#f39964", a: "#202e63", t: "#ffdab3", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", d: "#64ceff", J: "#aa5128",
    n: "#bcf4ff", f: "#49266a"
  };
  const skirt = { x: 4, y: 32, rows: [
    "................................KKKK...........",
    "........................KKKKKKKKffffK..........",
    "................KKKKKKKKffffgggggffffK.........",
    "...........KKKKKffggggggggggggggggfffK.........",
    "..........KfgggggghhhhggggggggiiggffffK........",
    "..........KfgghhhhhhhhggggiiiiiigggfffK........",
    ".........KfggghhhhhhhhggiiiiiCiiiggffffK.......",
    ".........KfgghhhhhhhhgggiiiiCCiiigggfffK.......",
    "........KfggghhhhhhhhgggiiiGGCCiigggffffK......",
    "........KfgghhhhhhhhhggiiGGCCGCiiigggfffK......",
    ".......KfggghhhhfhhhhggiiGCCCGCiiigfgffffK.....",
    ".......KfgghhhhhfhhhhggiiGCCCCGCiiggfgfffK.....",
    "......KfggghhhhfhhhhgggiGiCCCCGCiiigfgffffK....",
    "......KfggghhhhfhhhhgggiGiCCCCCGiiiggfgfffK....",
    ".....KfggghhhhfhhhhhgggiGCCCCCCGCiiigfgffffK...",
    ".....KfggghhhhfhhhhhggiiGCCCCCCCGiiiggfgfffK...",
    "....KfggghhhhhfhhhhhggiiGCCCCCCCCGiigggfffffK..",
    "....KfggghhhhfhhhhhhggiGiCCCCCCCCGiiiggfgfffK..",
    "..KKfggghhhhhfhhhhhgggiGiCCCCCCCCCGiigggfffffK.",
    ".KWWfggghhhhfhhhhhhgggiGiCCCCGCCCCGiigggfgffGK.",
    ".KWfggghhhhhfhhhhhhggiiGiCCCGYGCCCCGiigggfGGffK",
    "KWWfggghhhhfhhhhhhhggiGiiCCGYYYGCCCGiigggGfffK.",
    "KWGGgggghhhfhhhhhhhggiGiCCCCGYGCCCCiGiggGfffCCK",
    "KWffGYYgghhhhhhhhhgggiGiCCCCCGCCCCCCGiGGfffWCCK",
    "KfffffGYYgghhhhhhhgggiGiCCCCCCCCCCCCiGifffWCCCK",
    ".KWffffgGYYggghhhhgggiGiCCCCCCCCCCCiiifffWWCCK.",
    ".KCCWffffgGYYYYYggggiGiiCCCCCCCCCiiiffffWCCCCK.",
    "..KCCWWffffgGGGGYYYYiGiiiCCCCCCiiifffffWCCCCK..",
    "...KKCCWWfffffgggGGGGGiiiiiCCiiiiffffWCCCCKK...",
    ".....KCCCCWfffffffffggiiiiiiiiifffWCCCCCCK.....",
    "......KKCCCCCfffffffffffffiiifffCCCCCCCKK......",
    "........KKKKCCCCCCCCCffffffffCCCCCCKKKK........",
    "............KKKKKCCCCCCCCCCCCCKKKKK............",
    ".................KKKKKKKKKKKKK................."
  ] };
  const bodice = { x: 14, y: 25, rows: [
    ".......KKKKKKKKKKKKK........",
    "....KKKiiiiiiiiiiiiiKKK.....",
    "...KiiiiiiiiiiiiiiiiiiiK.K..",
    "..KiiiiiiiiiiiiiiiiiiiiiKYK.",
    ".KiiiiiiiiiiiiiiiiiiiiiiYK..",
    "KiiiiiiiiiiiiiiiiiiiiiiYYiK.",
    "KYYiiiiiiiiiiiiiiiiiiiYYiiK.",
    "KiYYYiiiiiiiiiiiiiiiiYYYiiK.",
    "KhiiYYYYiiiiiiiiiiiiYYYiifK.",
    "KhhiiYYYYYiiiiiiiiiYYYiiffK.",
    "KhhiiiYYYYYYYiiiiiYYYYigffK.",
    "KhhiiiiiYYYYYYYdddYYYgggffK.",
    "KhhiiiiiiYYYYYdnndbYYgggffK.",
    "KhhiiiiiiiiYYddnndbahgggffK.",
    "KgGGGGiiiiiiYddddbbahggGGGGK",
    "KgGGGGGGGiiiibbbbbaahGGGGGGK",
    ".KGGGGGGGGGGiibbbaaGGGGGGGGK",
    "..KhGGGGGGGGGGGaaaGGGGGGGKK.",
    "...KhhhGGGGGGGGGGGGGGGGKK...",
    "....KKKhhhGGGGGGGGGGKKK.....",
    ".......KKKKKKGGGGGKK........",
    ".............KKKKK.........."
  ] };
  const lArm = { x: 5, y: 26, rows: [
    "........KKKKK......",
    "......KKhhhhhKK....",
    ".....KiiiiiihhgK...",
    "....KiiiiiiihhhgK..",
    "...KiiiiiiiihhhggK.",
    "..KhiiiiiiihhhhgggK",
    "..KhiiiiiihhhhggggK",
    "..KhhhhhhhhhhgggggK",
    "..KhhhhhhhhhgggggfK",
    "..KggiiiiiiiggggffK",
    "..KBiiiiiiiiiggffK.",
    ".KBiiiiiiiiiiiffK..",
    ".KCgiiiiiiiiiffK...",
    "KBCghiiiiiiiffK....",
    "KBCChhhhhhggfK.....",
    "KBCCChhhhhggK......",
    "KBCCCCCAABKK.......",
    "KBCCCCCAABK........",
    "KBCWWWWCABK........",
    "KBWWWWWWCBK........",
    "KBWWWWWWCBK........",
    "KWWWWWWWCAK........",
    "KWWWWWWCCBK........",
    "KCWWWWCCABK........",
    ".KCCCCCABK.........",
    ".KACAACBBK.........",
    "..KBBBBBK..........",
    "...KKKKK..........."
  ] };
  const rArm = { x: 32, y: 23, rows: [
    "......KKK..........",
    "....KKhhhKK........",
    "..KKiiiihhhKK......",
    ".KhiiiiiihhggK.....",
    ".KiiiiiiihhggK.....",
    "KhiiiiiihhhgggK....",
    "KhiiiiihhhhgggK....",
    "KhhhhhhhhhggggK....",
    "KhhhhhhhhggggfK....",
    "KghhhhhgiiiiiiiK...",
    ".KgggggiiiiiiiiiK..",
    ".KggggiiiiiiiiiiiK.",
    "..KKgggiiiiiiiiifK.",
    "....KKghiiiiiiiffK.",
    "......KhhhhhhggfBK.",
    ".......KhhhhhggAAK.",
    ".......KBCCCCCCAABK",
    ".......KBBCCWWWAABK",
    "........KBWWWWWWCBK",
    "........KBWWWWWWCBK",
    "........KWWWWWWWCAK",
    "........KWWWWWWCCBK",
    "........KCWWWWCCABK",
    ".........KCCCCCABK.",
    ".........KAAAAABBK.",
    "..........KKBBBKK..",
    "............KKK...."
  ] };
  const head = { x: 1, y: -6, rows: [
    "..............................K..................",
    ".............................KHK.................",
    "............................KHOHK................",
    "............................KHGOHK...............",
    "...........................KHOYGHK.......K.......",
    "...........................KHGaYOHK.....KHK......",
    "..................KKKKKKKKKHOadaGOHK...KHOHK.....",
    "...............KKKHGGGGGGGGHadddaGHK..KHOOHK.....",
    "..............KGYHOHHYYYYGHadWWddaOHKKHOGOHK.....",
    "............KKYYYHOGOHHYYYHanWWddaGOHHOGGOHK.....",
    "........KK.KGYYYHOOGGOOHHHadnnndddaGHOGGGOHK.....",
    ".......KHHKYYYYYHOGGGGOOOaddnnnddddaOGGGGOHK.....",
    "......KHOOHHYYYYHOGGYGGGaddddddddbaGGGGGGOHK.....",
    ".......KHGGOHHHYHOGGGYYGGabddddbbaaGGGGYYOHK.....",
    ".......KHOGGGOOHOOGGGGGYYYabbbbbbaGYYYYGGOHK.....",
    "......KGYHOGGGGGOGGGGGGGGYGaabbbaYYGGGGOOOHK.....",
    "......KGYYHOGGYYYYYYGGGGGGGGaabaGGGOOOOOOOHK.....",
    ".....KGGYYYHOOGGGGGGYYYYYYYYGaaaOOOOOOOHHHHK.....",
    ".....KGGYYYHOOOGGGGGGGGOOOOOOOaOOOHHHHHGGGJK.....",
    ".....KGGYYYYHOOOOOOOOOOOOOOOOHHHHHtGGGGGGGOK.....",
    "....KGGGGYYYYHHHHHHHHHHHHHHHHGGOOttOGGGGGGOHK....",
    "....KGGGGYYYYYYGGGGGGGYGGGGGGGOOttttOGGGGGOHK....",
    "....KGGYYGGYYYYOGGGGGYGGGGGGOOOOttttOOOGGGGHK....",
    "....KYYYYYGGGGGOGGGYYGGGGGOOOOOttttttOOOOGGHK....",
    "...KYYYYYYGGGGGOGGYGGGGOOtttOOtttttttttOOOOOK....",
    "..KYYYYYYYGGGOsOGYGGGOOOttttOttttttttttttOOOGK...",
    ".KGYYYYYYYGGGOYYGGGGOOtttttttttttttttttttttOGGK..",
    ".KGYYYYYYGGGGYYYYGOOtttttttttttttttttttttttGGGOK.",
    ".KGYYYYYGYGGYYYYYGGttttttttttttttttttttttttGGGOHK",
    ".KGGYYYYYGYYYYYYYGGttttttttttttttttttttttttGGGOHK",
    ".KOYYYYYYGGYYYYYYGGOtttttttttttttttttttttttGGOOHK",
    ".KYYYYYYYGGGYYYYGGGOtttttttttttttttttPPPPtsGOOOHK",
    "KGYYYYYYYGGGYYYGGGOOtttttttttttttttttPPPPtGGOOHHK",
    "KGYYYYYYGGGYGGGGGGOPPPPPttttttttttttttttttGGOHHK.",
    "KGYYYYYGGYYYGnndGOOPPPPPttttttttttHttttttGGGOHK..",
    "KGGGGGGGYYYYYnndOOtttttttttttHttHHtttttttGGOOHK..",
    "KOGGGGGYYYYYdnddasstttttttttttHHttttttttGGOOOHK..",
    ".KOGGGGYYYYYYddbGOsstttttttttttttttttttGGOOOHHK..",
    "..KOOOGYYYYYYaaaGOHssstttttttttttttttsGOOOOHHK...",
    "...KHOGYYYYYGGGGOOHHHsstttttttttttttOOOOOOHHK....",
    "....KKGGGGGGGGGOOOHKKKKKsstttttttKKKHOOHHHHK.....",
    ".....KOGGGGGGGOOOHHK....KKKKKKKKK...KKHHHKK......",
    "......KOGGGGOOOOHHK...................KKK........",
    ".......KOOOOOOOHHK...............................",
    "........KHOOHHHHK................................",
    ".........KKHHHKK.................................",
    "...........KKK..................................."
  ] };
  const eyes = { x: 22, y: 17, rows: [
    "...................K",
    ".................KK.",
    "...............KK...",
    "KK............KKWK..",
    "..KKKK........KKKK..",
    "..KKWWK.......KbbK..",
    "..KKWWK........KK...",
    "..KKKKK.............",
    "..KbbbK.............",
    "...KKK.............."
  ] };
  const closed = { x: 22, y: 21, rows: [
    ".................DDD",
    ".............DDDDDD.",
    "DD....DD.....DDDDD..",
    "DDDDDDDD............",
    "..DDDD.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 14, 1, 1);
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
    const t = frame % 60;
    const bow = Math.min(1,Math.max(0,Math.min(t-7,51-t)/14));
    const reach = Math.min(1,Math.max(0,Math.min(t-4,54-t)/12));
    skirt.rows.forEach((row,j)=>{
      const swell = Math.round(5*reach*j/skirt.rows.length);
      const width = row.length+2*swell;
      for (let x=0;x<width;x++) {
        const c = row[Math.floor(x*row.length/width)];
        if (c!==".") dot(skirt.x+x-swell,skirt.y+j,c);
      }
    });
    paint(bodice,0,Math.round(bow));
    turn(lArm,15,33,reach*0.35*180/Math.PI,0,0,true);
    turn(rArm,39,30,-reach*0.35*180/Math.PI,0,0,true);
    const dx = Math.round(2*bow), dy = Math.round(3*bow);
    turn(head,25,27,0.13*bow*180/Math.PI,dx,dy,true);
    turn(bow>0.4 ? closed : eyes,25,27,0.13*bow*180/Math.PI,dx,dy);
    if (t>50 && t<58) star(31,5,4-Math.abs(t-54),"W");
    return canvas;
  };
})();
return queen_iso;
},
function(){
const armadillo_iso = (() => {
  // 丸まるアルマジロ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", m: "#981859", p: "#ff90b5",
    h: "#512531", T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const tail = { x: -4, y: 12, rows: [
    ".K..........................",
    "KHKK........................",
    ".KHHKK......................",
    ".KHHHHKK....................",
    "..KHHHHHKKK.................",
    "..KHTTHHHHHKKK......KKKKK...",
    "...KHTTTHHHHHHKKKKKKHHHHHK..",
    "...KHHTTTTJHHHHHHHHJTTHHHK..",
    "....KHHTTJTTTHHJTTTJTTTHHHK.",
    ".....KHHJTTTTTTJTTTJTTTTHHK.",
    "......KHHHTTTTTJTTTJTTTTTHK.",
    ".......KHHHTTTJTTTTJTTTTTTK.",
    "........KKHHHTJTTTTJTTTTTTTK",
    "..........KHHHHHHTTJTTTHHHHK",
    "...........KKHHHHHHHHHHHHHHK",
    ".............KKKKHHHHHHKKKK.",
    ".................KKKKKK....."
  ] };
  const feet = { x: 11, y: 23, rows: [
    ".............KKKKK.............................",
    "............KJTJJJK............................",
    "...........KOTTTOJJK...........................",
    "...KKKKK...KTTTTTJJK...........................",
    "..KJTJJJK.KHTTTTTJJHK..........................",
    ".KOTTTOJJKKHTTTTTOJJK..........................",
    ".KTTTTTJJKKHOTTTTTJJK..............KKKKK.......",
    "KHTTTTTJJHKHOTTTTTJJHK............KJTJJJK......",
    "KHTTTTTOJJKHOTTTTTTOOKK..........KOTTTOJJK.....",
    "KHOTTTTTJJKKTTTTTTTOOOJK.........KTTTTTJJK.....",
    "KHOTTTTTJJHKTTTTTTTOOOJKKKKK....KHTTTTTJJHK....",
    "KHOTTTTTTOOKKTTTTOOOOJKJTJJJK...KHTTTTTOJJK....",
    ".KTTTTTTTOOOJKOOOOIJIKOTTTOJJK..KHOTTTTTJJK....",
    ".KTTTTTTTOOOJKJJJJIJIKTTTTTJJK..KHOTTTTTJJHK...",
    "KOOTTTTOOOOJJHKHHHHHKHTTTTTJJHK.KHOTTTTTTOOKK..",
    ".KOOOOOOIJIJIKKKKKKKKHTTTTTOJJK..KTTTTTTTOOOJK.",
    ".KJJJJJJIJIHIK......KHOTTTTTJJK..KTTTTTTTOOOJK.",
    "..KKHHHHHHHKK.......KHOTTTTTJJHKKOOTTTTOOOOJJHK",
    "....KKKKKKK.........KHOTTTTTTOOKKKOOOOOOIJIJIK.",
    ".....................KTTTTTTTOOOJKJJJJJJIJIHIK.",
    ".....................KTTTTTTTOOOJKKKHHHHHHHKK..",
    "....................KOOTTTTOOOOJJHK.KKKKKKK....",
    ".....................KOOOOOOIJIJIK.............",
    ".....................KJJJJJJIJIHIK.............",
    "......................KKHHHHHHHKK..............",
    "........................KKKKKKK................"
  ] };
  const back = { x: 6, y: 3, rows: [
    ".............KKKKKKKKKK..........................",
    "..........KKKHHHHHHHHHHKKKK......................",
    "........KKHHHTHHJTTTTTHHHHHKKK...................",
    "......KKHHTTTHHJTTTTTTHJTTOHHHKK.................",
    ".....KHHTTTTTHJTTTTIIHJJTTTTTHHHKK...............",
    "....KHJTTTTIHHJTTTIIHHJTTTTTHHJOHHK..............",
    "...KHJTTTTIIHJTTTIIIHJTTTITTHJTTOTHKK............",
    "..KHHJTTTIIHHJTTTIIHJJTTTIIHJJTTTTTHHK...........",
    "..KHJJTTTIIHJTTTIIHHJTTTIIHHJTTTTTHHJHK..........",
    ".KHHJTTTIIHHJTTTIIHJJTTTIIHJTTTTTTHJOOHK.........",
    ".KHHJTTTIIHJTTTIIIHJTTTIIHHJTTTTTHHJOOOHK........",
    "KHHJJTTTIIHJTTTIIHHJTTTIIHJTTTTTTHJTTOTTHK.......",
    "KHHJTTTTIHHJTTTIIHJTTTIIHHJTTTTTHJJTTTTTHHK......",
    "KHHJTTTTTHJJTTIIHHJTTTIIHJJTTITTHJTTTTTHHJHK.....",
    "KHHJTTTTTHJTTTIIHHJTTTIIHJTTTITHHJTTTTTHJJJHK....",
    "KHHJTTTTTHJTTTIIHJTTTIIHHJTTTTTHJTTTTTHHJOJJHK...",
    "KHHJTTTTTHJTTTIIHJTTTIIHJJTTITTHJTTTTTHJJOJJHK...",
    "KHHJOTTTHHJTTTIIHJTTTIIHJTTTTTHHJTTTTTHJOOOOOHK..",
    "KHHJOOTTHHJTTTTHHJTTTIIHJTTTTTHJJTTTTHHJOOOOOHHK.",
    "KHHJOOTTHHJTTTTHHJTTTTTHJTTTTTHJTTTTTHHJOOTOOHHK.",
    ".KHJOOTTHHJTTTTHHJTTTTHHJTTTTTHJTTTTTHJOOOOOHHHK.",
    ".KHJOOTTHHJTTTTHHJTTTTHHJTTTTTHJTTTTTHJOOOOOHJJHK",
    "..KHJOTTHHJTTTTHHJTTTTHHJTTTTHHJTTTTTHJOOOOOHJJHK",
    "..KJHJOTHHJOTTTHHJTTTTHHJTTTTHHJTTTTHHJOOOOOHJJHK",
    "..KJJHJTTHHOOTTHHJTTTTHHJTTTTHHJTOTTHHJOOOOOHJJHK",
    "...KJHJOHTTHOOTTHJTTTTHHJTTTTHHJOOTTHHJOJOOHHJJHK",
    "...KJJHHTTTHOOTHIHOOOTHHJOOTTHHJOOTTHHJJJOOHHJJHK",
    "....KJJTTTTIHHHIIHOOOHHHJOOTTHHJOOTTHHJJJOOHHJJHK",
    "....KHJJTTTIIIIIIIHOHIIHJOOOHHHJOOTTHHJJJOOHHJHHK",
    ".....KJJJTTTIIIIIIIHIIIIHOOHIHHJOOOOHHJJJOJHHJHHK",
    "......KJJJJTTIIIIIIIIIIIIHHIIIHJJJHHOHJJJJJHHJHK.",
    ".......KJJJJTTIIIIIIIIIIIIIIIIIHJHIIHHJJJHJHHJHK.",
    "........KJJJJTTIIIIIIIIIIIIIIIIIHIIIIHJJHJHJHHK..",
    ".........KHJJJJTTIIIIIIIIIIIIIIIIIIIIIHHJHHHHHK..",
    "..........KHJJJJJTIIIIIIIIIIIIIIIIIIIIJJHHKKHK...",
    "...........KKHJJJJJTIIIIIIIIIIIIIIIIIIHHHK..K....",
    ".............KHHJJJJJTIIIIIIIIIIIIIIIIHKK........",
    "..............KKHHHJJJJJJIIIIIIIIIIIIHK..........",
    "................KKKHHHHJJJJJJJHIIHHKKK...........",
    "...................KKKKHHHHHHHHKKKK..............",
    ".......................KKKKKKKK.................."
  ] };
  const snout = { x: 33, y: 7, rows: [
    "................KK...................",
    "..............KKHHK..................",
    ".............KHHHHHK.................",
    "..KKKKK.....KHHPPPHHK................",
    ".KJTTTTKK...KHPPPPPHK................",
    ".KJTTTTTTK.KHPPPPPPHK................",
    "KJTTTTTTTTKKHPPPPPPPHK...............",
    "KJTTTPPPPTKHPPPPPPPPHK...............",
    "KJTTTPPPPPTHPPPPPPPPHK...............",
    "KJTTTPPPPPTJPPPPPPPHK................",
    ".KTTTPPPPPPTPPPPPPPHK................",
    ".KJTTPPPPPPPJPPPPPPHK................",
    ".KJTTPPPPPPPTTTTTTTTKKK..............",
    ".KJJTPPPPPPPTTTTTTTTTTOK.............",
    "..KJTTPPPPPPTTTTTTTTTTTOK............",
    "..KJJTTPPPPPTJTTTTTTTTTOOK...........",
    "...KJTTPPPPPTJTTTTTTTTTOOOK..........",
    "....KJTTPPPPJJTTTTTTTTTOOOJK.........",
    "....KTJJTTTTJJTTTTTTTTTOOOJHK........",
    "....KTTJJJJJJTTTTTTTTTTOOOJJK........",
    "....KTTTJJJJJTTTTTTTTTOOOOJJK........",
    "...KTTTTTTTTTTTTTTTKKKOOOOJJHK.......",
    "...KTTTTTTTTTTTTTTKKWWKOOOOJHK.......",
    "...KTTTTTTTTTTTTTTKKWWKTTOOOOK.......",
    "...KOTTTTTTTTTTTOOKKKKKTTTTOOOK......",
    "...KOTTTTTTTTTTOOOKBBBKTTTTTTOOKKK...",
    "....KOTTTTTTTTOOOOTKKKTTTTTTTpppPPK..",
    "....KOOOTTTTOOPPPPTTTTTTTTTTpppppPPK.",
    "....KJOOOOOOOIPPPPTTTTTTTTTpppppmPPpK",
    ".....KJOOOOOOIIITTTTTTTTTTTPpppPPPmmK",
    "......KJJOOOOOIIIITTTTTHHTTPHHPPPppmK",
    ".......KJJJJJJIIIIIIIIIIIHHHpppppmmK.",
    "........KJJJJJOIIIIIIIIIIIIIImmmmmK..",
    ".........KHHHHHIIIIIIIIIIIIOOOKKKK...",
    "..........KKKHHHOIIIIIIIIIOOKK.......",
    ".............KKKKKKKOIIIOOKK.........",
    "....................KKKKKK..........."
  ] };
  const curled = { x: 8, y: 2, rows: [
    "..................KKKKKKKKKKK..................",
    "...............KKKTTTJJHHOOOOKKK...............",
    ".............KKTTTTTTTJJHTTTOOJHKK.............",
    "...........KKHHHTTTTTTTJJHTTTOOJHOKK...........",
    "..........KJJJJHHTTTTTTTJHHTTTTJJHOJK..........",
    ".........KTTTTJJHHTTTTTTJJHTTTTOJHOOJK.........",
    "........KTTTTTTJJHHTTTTTTJHTTTTTJHOOOJK........",
    ".......KTTTTTTTTJJHHTTTTTJJHTTTTJHOOOJJK.......",
    "......KTTTTTTTTTTJJHHTTTTTJHTTTTJHOOOOJHK......",
    ".....KHHHTTTTTTTTTJJHTTTTTJHTTTTJHOOOOJHJK.....",
    "....KHHHHHHTTTTTTTTJHHTTTTJHHTTTJHOOOOJHJJK....",
    "...KJJJJJJHHHTTTTTTTJHTTTTTJHTTTJHOOOOJHJJJK...",
    "...KTTTTTJJJHHTTTTTTJJHTTTTJHTTTJHOOOOJHJJJK...",
    "..KTTTTTTTTJJHHTTTTTTJHTTTTJHTTTJHOOOOJHJJJJK..",
    "..KTTTTTTTTTTJJHHTTTTTJHTTTJHTTTJHOOOJHJJJJJK..",
    "..KTTTTTTTTTTTJJHHTTTTJHTTTTJTTTJHOOOJHJJJJHK..",
    ".KTTTTTTTTTTTTTJJHHTTTTJHTTTJTTTJHOOOJHJJJJHJK.",
    ".KTTTTTTTTTTTTTTTJHTTTTJHTTTJHTTJHOOJHOJJJHJJK.",
    ".KHHHHHHHTTTTTTTTTJHTTTTJHTTJHTTJOOOJHOJJJHJJK.",
    "KHHJJJJHHHHHTTTTTTTJHTTTTHTTTHTTJOOOHOOJJHJJJJK",
    "KJJJJJJJJJJHHHTTTTTTJHTTTJTTHHHHHOOJHOJJHJJJJJK",
    "KJTTTTTTTTJJJHHHTTTTTJHTTHHHJJJOOOOOOOJJHJJJJHK",
    "KOTTTTTTTTTTTJJHHTTTTTJHHHJJOOOOOOOOOHJHJJJJHHK",
    "KOOTTTTTTTTTTTTJJHHTTTHHJJJOOOOOOTTOOOHJJJJHJHK",
    "KOOTTTTTTTTTTTTTTTJHHHHJJJOOOOTTTOOOOOOHJJHJJHK",
    "KOOTTTTTTTTTTTTTTTTTJHJJJOOOTTOOOOOOOOOHJHJJHHK",
    "KOOOTHHHHHHTTTTTTTTTHHJJOOOTOOOOOOOOOOOOHJJJHJK",
    "KJOHHHHHHHHHHHHHHTTTHJJJOOTOOOOOOOOOOOOOHJJJHHK",
    ".KHHJJJJJJJJJJJJJJHHHJJJOTOOOOOOOOOOOOOJHJHHHK.",
    ".KHJJOOTTTTTTTTTTTTHHJJOOOOOOOOOOOOOOOOJHHJHHK.",
    ".KJOOOOOOTTTTTTTTTTHHJHOOOOOOOOOOOOOOOOJHHHHHK.",
    "..KOOOOOOOOOOOOOOOOHHJJHOOOOOOOOOOOOOOHJHHJJK..",
    "..KJOOOOOOOOOHHHHHHJHJJJHHOOOOOOOOOOOHJJHHHHK..",
    "..KJJOOOOHHHHHJJJOOOHJJJJOHOOOOOOOOOHJJJHHHHK..",
    "...KJJOHHHJJJJOOOOOOHHJJJJOHHHHOOOOHJJJHHHHK...",
    "...KJJHHJJJOOOOOOOOOHHJJJJJOOOOHHHHJJJJHHHHK...",
    "....KHHJJJOOOOOOOOHJJHHJJJJJJJJJJJJJJJHHHHK....",
    ".....KJJJJJJJJJJHHJJJJHHJJJJJJJJJJJJJHHHHK.....",
    "......KJJJJJJJHHJJJJJJHHHHJJJJJJJJJHHHHHK......",
    ".......KJJJJJHHJJJJJJHJJHHHHJJJJJHHHHHHK.......",
    "........KJJJHHJJJJJJHJJJJHHHHHHHHhhHJHK........",
    ".........KJJHJJJJJJJHJJJJJJJJJJHHHHHHK.........",
    "..........KHHJJJJJJHJJJJHJJJJJHHHJHHK..........",
    "...........KKJJJJJHJJJJJHJJHHJHHHHKK...........",
    ".............KKHHHHJJJHHHJHHHHHHKK.............",
    "...............KKKHJHHHHHJHHHKKK...............",
    "..................KKKKKKKKKKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 20, 1, 1);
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
    const t = frame % 56;
    const roll = Math.min(1,Math.max(0,Math.min(t-11,48-t)/10));
    const tuck = Math.round(roll*19);
    if (roll>=0.9) paint(curled);
    else {
      paint(tail,Math.round(roll*15),-Math.round(4*roll));
      paint(feet,0,-Math.round(roll*10));
      const angle = 0.63*roll*180/Math.PI;
      if (roll>0.25) turn(snout,43,28,angle,-tuck,0);
      paint(back);
      if (roll<=0.25) turn(snout,43,28,angle,-tuck,0);
    }
    return canvas;
  };
})();
return armadillo_iso;
},
function(){
const stingraykite_iso = (() => {
  // 風に乗る凧　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", I: "#ffdf9e"
  };
  const tail = { x: -4, y: 36, rows: [
    ".............................KKK....",
    "............................KHHHK...",
    "............................KHGHK...",
    "..............K............KHGHHK...",
    ".............KMKK..........KHGHHK...",
    ".............KRMMKK.......KHGHHK....",
    ".............KRRRMMKK.....KHGHHK....",
    "............KMMRRRRMMKKKKKHGHHKKKK..",
    "............KMMRRRRRRPPPMMMMMMMMMMK.",
    "............KMMMRRRRPPPPRRRRRRRRRMK.",
    ".............KKMMMRRPPPRRRRRRRRRRMK.",
    "...............KKKMMRRRRHRRRRRRRRRMK",
    "...............KKHHHGHHHRRRRRRRRRRMK",
    "..............KHHHGGHHHKKMMMMMRRRRMK",
    ".............KHHGGHHHKK..KKKKKKMMMMK",
    ".............KHGHHHKK..........KKKK.",
    "............KHHGHKK.................",
    "...KK......KHHGHHK..................",
    "..KHHKKK..KHHGHHK...................",
    "..KGGHHHKKYYGHHK....................",
    ".KHGGGGGGYYYYGKKK...................",
    ".KHGGGGGGYYYGGHHHKKKKK..............",
    ".KGGGGGGGGGGGOGGGGHHHHK.............",
    "KHGGGHHHKKOOOHGGGGGGGK..............",
    "KHHHKKKK.KHGHHHGGGGGHK..............",
    ".KKK.....KHGHKHHHGHHK...............",
    ".........KHGHKKKHHHHK...............",
    ".........KHGHK..KKHK................",
    ".........KHHHK....K.................",
    "..........KKK......................."
  ] };
  const kite = { x: 4, y: -1, rows: [
    ".............................KK.......................",
    "...........................KKMMK......................",
    ".........................KKMMHIMK.....................",
    "......................KKKMMMHHIMMK....................",
    "....................KKMMMMIIHHIRMMK...................",
    "..................KKMMMMIIYYHIHPRMMK..................",
    "...............KKKMMMIIIYYYHHIRRPRMMK.................",
    ".............KKMMMMIIYYYYYYHHIRRRPRMMK................",
    "...........KKMMMIIIYYYYYYYYHHIRRRRPRMK................",
    "........KKKMMMIIYYYYYYYYYYYHIHRRRRRPMMK...............",
    "......KKMMMIIIYYYYYYYYYYYYHHIRRRRRRRPMMK..............",
    "...KKKMMMIIYYYYYYYYYYYYYYYHHIRRRRRRRRPMMK.............",
    "..KHHMMIIYYYYYYYYYYYYYYYYYHHIRRRRRRRRRPMMK............",
    ".KHHHHHHHYYYYYYYYYYYYYYYYYHIHRRRRRRRRRRPMMK...........",
    ".KMHHHHHHHHHHYYYYYYYYYYYYHHIRRRRRRRRRRRPRMMK..........",
    "KMMMMHHHHHHHHHHHHYYYYYYYYHHIRRRRRRRRRRRRPRMMK.........",
    ".KMMMMREEHHHHHHHHHHHHYYYYHHIRRRRRRRRRRRRRPRMMK........",
    ".KMMMMMREEERRHHHHHHHHHHHHYYGRRRRRRRRRRRRRRPRMMK.......",
    "..KMMMMMEEEEEERRRHHHHHHHYYYYGRRRRRRRRRRRRRRPRMMK......",
    "...KMMMMREEEEEEEERRRRHHHYYYGHHHHMRRRRRRRRRRRPMMMK.....",
    "...KMMMMMEEEEEEEEEERRRRRGGGGHHHHHHHHMRRRRRRRRPMMK.....",
    "....KMMMMREEEEEEEEEEERRRHHHHHHHHHHHHHHHHMRRRRRPMMK....",
    ".....KMMMMREEEEEEEEEERRHHIGGYYYYHHHHHHHHHHHHMRRPMMK...",
    ".....KMMMMMEEEEEEEEEERRHHIGGYYYYYYYYHHHHHHHHHHHHMMMK..",
    "......KMMMMREEEEEEEEERRHHIGYYYYYYYYYYYYYHHHHHHHHHHHMK.",
    ".......KMMMMEEEEEEEEERRHHIGYYYYYYYYYYYYYYYYYHHHHHHHHMK",
    ".......KMMMMMEEEEEEEEERHHIGYYYYYYYYYYYYYYYYYYYYGHHHMMK",
    "........KMMMMREEEEEEEERHHIGYYYYYYYYYYYYYYYYYYGGMMMMMK.",
    ".........KMMMMEEEEEEEEHHIGGYYYYYYYYYYYYYYYYGGMMMMMMK..",
    ".........KMMMMREEEEEEEHHIGGYYYYYYYYYYYYYYGGGMMMMMKK...",
    "..........KMMMMEEEEEEEHHIGYYYYYYYYYYYYYGGGMMMMMKK.....",
    "...........KMMMMEEEEEEHHIGYYYYYYYYYYYGGGMMMMMMK.......",
    "...........KMMMMREEEEEHHIGYYYYYYYYYYGGGMMMMMKK........",
    "............KMMMMEEEEEHHIGYYYYYYYYGGGMMMMMKK..........",
    ".............KMMMMEEEHHIGGYYYYYYGGGMMMMMMK............",
    ".............KMMMMEEEHHIGYYYYYGGGMMMMMMKK.............",
    "..............KMMMMEEHHIGYYYGGGGMMMMMKK...............",
    "...............KMMMREHHIGYGGGGMMMMMMK.................",
    "...............KMMMMEHHIGGGGMMMMMMKK..................",
    "................KMMMMHHIGGGMMMMMKK....................",
    ".................KMMHHIGGMMMMMMK......................",
    ".................KMMHHIMMMMMMKK.......................",
    "..................KMHHIMMMMKK.........................",
    "..................KMMHMMMMK...........................",
    "..................KMMMMMKK............................",
    "...................KMMKK..............................",
    "....................KK................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 12, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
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
    const wind = Math.sin(t*Math.PI/24);
    const x = Math.round(4*wind);
    const y = -Math.round(3*wind);
    each(tail,(u,v,c,i,j)=>{
      const dx = x*(1-j/25)+4*Math.sin(t*Math.PI/12-j/4)*j/21;
      dot(u+Math.round(dx),v+y,c);
    });
    turn(kite,26,40,0.085*wind*180/Math.PI,x,y,true);
    return canvas;
  };
})();
return stingraykite_iso;
},
function(){
const matches_iso = (() => {
  // マッチ箱　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", o: "#ff6b22", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const tray = { x: 1, y: 23, rows: [
    ".................KKK.............................",
    "...............KKIIIKK...........................",
    ".............KKIIIIIIIKK.........................",
    "...........KKIITITHHIIIIKK.......................",
    ".........KKIIIITTIITHHIIIIKK.....................",
    ".......KKIIITITTTTTIITHHIIIIKK...................",
    ".....KKIITITTTIITTTTTIITHHIIIIKK.................",
    "...KKIIIITTITTTTIITTTTTIITHHIIIIKK...............",
    ".KKIIITITTTTTTTTTTIITTTTTIITHHIIIIKK.............",
    "KTTIIHTTIITTTTTTTTTTIITTTTTIITHHIIIIKK...........",
    "KJIITITTTTIITTTTTTTTTTIITTTTTIITHHIIIIKK.........",
    "KJJJIITTTTTTIITTTTTTTTTTIITTTTTIITHHIIIIKK.......",
    "KJJJJJIITTTTTTIITTTTTTTTTTIITTTTTIITPHIIIIKK.....",
    "KJJJJJJJIITTTTTTIITTTTTTTTTTIITTTTTPPRHHIIIIKK...",
    "KJJJJJJJJJIITTTTTTIITTTTTTTTTTIITTRPRRMHHHIIIIKK.",
    "KJJJJJJJJJJJIITTTTTTIITTTTTTTTTTPPTREEHHHHHHIIIIK",
    "KJJJJJJJJJJJJJIITTTTTTIITTTTTTTRPRRMMHHHHHHIIIOOK",
    "KJJJJJJJJJJJJJJJIIITTTTTIITTRPRTREEHHHHHHIIIOOOOK",
    "KHHJJJJJJJJJJJJJJJJIITTTTTPPTREEHMHHHHHIIIOOOOOOK",
    "KHHHHJJJJJJJJJJJJJJJJIITTRPRRMMHHHHHHIIIOOOOOOOOK",
    ".KKHHHHJJJJJJJJJJJJJJJJIITREEHHHHHHIIIOOOOOOOOOOK",
    "...KKHHHHJJJJJJJJJJJJJJJJIIMHHHHHIIIOOOOOOOOOOOOK",
    ".....KKHHHHJJJJJJJJJJJJJJJJIIIHIIIOOOOOOOOOOOOOOK",
    ".......KKHHHHJJJJJJJJJJJJJJJJIIIOOOOOOOOOOOOOOOOK",
    ".........KKHHHHJJJJJJJJJJJJJJJIOOOOOOOOOOOOOOOHHK",
    "...........KKHHHHJJJJJJJJJJJJJIOOOOOOOOOOOOOHHHHK",
    ".............KKHHHHJJJJJJJJJJJIOOOOOOOOOOOHHHHKK.",
    "...............KKHHHHJJJJJJJJJIOOOOOOOOOHHHHKK...",
    ".................KKHHHHJJJJJJJIOOOOOOOHHHHKK.....",
    "...................KKHHHHJJJJJIOOOOOHHHHKK.......",
    ".....................KKHHHHJJJIOOOHHHHKK.........",
    ".......................KKHHHHJIOHHHHKK...........",
    ".........................KKHHHHHHHKK.............",
    "...........................KKHHHKK...............",
    ".............................KKK................."
  ] };
  const cover = { x: -1, y: 20, rows: [
    "...................KK.................................",
    ".................KKRRKK...............................",
    "...............KKRRRRRRKK.............................",
    ".............KKRRRRPPPRRRKK...........................",
    "...........KKRRRRPPRRRPPRRRKK.........................",
    ".........KKRRRRPPRRRRRRRPPRRRKKKK.....................",
    ".......KKRRRRPPRRRRRRRWWWRPPRRWWWKK...................",
    ".....KKRRRRPPRRRRRRRWWWWWWWRWWWWWWWK..................",
    "...KKRRRRPPRRRRRRRRWWWWWWWWWWWWWWWWWK.................",
    ".KKRRRRPPRRRRRRRRRRFWWWWWWWFWWWWWWWFRKK...............",
    "KRRRRPPRERRRRRRRRRWFFFWWWYYYGGWWWFFFWRRKK.............",
    "KEPPRRRRREERRRRRWWWWFFFYYYYYYYGGFFFWWWWRRKK...........",
    "KEMEPPRRRRREERRWWWWWWWOGGYYYGGGGOWWWWWWWRRRKK.........",
    "KEMMMEPPRRRRREEFWWWWWWOGGGGGGGGGOWWWWWWFPPRRRKK.......",
    "KEMMMMMEPPRRRRRFFFWWWFOOOGGGGGOOOFWWWFFFRRPPRRRKK.....",
    "KEMHHMMMMEPPRRRRFFFFFFFOOOOOOOOOWWWFFFFRRRRRPPRRRKK...",
    "KEMHJJHMMMMEPPRRRRRWWWWWWOOOOOWWWWWWRRRRRRRRRRPPRRRKK.",
    "KEMHJJJJHMMMMEPPRRRFWWWWWWWFWWWWWWWFRRRRRRRRREERRRRPPK",
    "KEMHJJOOJJHMMMMEPPRFFFWWWFFFFFWWWFFFRRRRRRREERRRRPPEEK",
    "KEMHJJJJOOJJHMMMMEPPFFFFFFFRFFFFFFFRRRRRREERRRRPPEEKK.",
    "KEMHJJJJJJJJJJHMMMMEPPRRRRREERRRRRRRRRREERRRRPPEEKK...",
    "KEMHJJJJJJJJJJJJHMMMMEPPRRRRREERRRRRREERRRRPPEEKK.....",
    "KEMHJJJJJJJJJJJJJJHMMMMEPPRRRRREERREERRRRPPEEKK.......",
    "KMMHHHJJJJJJJJJJJJJJHMMMMEPPRRRRREERRRRPPEEKK.........",
    "KMMMMHHHJJJJJJJJJJJJJJHMMMMEPPRRRRRRRPPEEKK...........",
    ".KMMMMMHHHJJJJJHJJJJJJJJHMMMMEPPRRRPPEEKK.............",
    "..KKMMMMMHHHJJJJHHJJJJJJJJHMMMMEPPPEEKK...............",
    "....KKMMMMMHHHJJJJHHJJJJJJJJHMMMMREKK.................",
    "......KKMMMMMHHHJJJJJJJJJJJJJJHMMRK...................",
    "........KKMMMMMHHHJJJJJOOJJJJJHMMRK...................",
    "..........KKMMMMMHHHJJJJJOOJJJHMMRK...................",
    "............KKMMMMMHHHJJJJJJJJHMMRK...................",
    "..............KKMMMMMHHHJJJJJJHMMRK...................",
    "................KKMMMMMHHHJJJJHMMRK...................",
    "..................KKMMMMMHHHJJHMMRK...................",
    "....................KKMMMMMHHHHMMRK...................",
    "......................KKMMMMMHHMMRK...................",
    "........................KKMMMMMMMRK...................",
    "..........................KKMMMMMRK...................",
    "............................KKMMMMK...................",
    "..............................KKMMK...................",
    "................................KK...................."
  ] };
  const match = { x: 45, y: 14, rows: [
    "....KKK....",
    "...KPPRK...",
    "..KPPPPRK..",
    ".KPPPPPREK.",
    "KRPPPPPRRMK",
    "KRPPPPRREMK",
    "KRPPPRRREMK",
    "KRRRRRREEMK",
    "KERRRREEMMK",
    ".KEEEEEMMK.",
    "..KEEEMMK..",
    "...KMMMOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KFIIOK..",
    "...KOOOOK..",
    "....KKKK..."
  ] };
  const flame = { x: 41, y: 1, rows: [
    "........K..........",
    ".......KMK.........",
    ".......KMMK........",
    ".......KoMK........",
    "......KMoMMK.......",
    "......KMooMMK......",
    "......KMooMMK......",
    "......KooooMMK.K...",
    ".....KMooooMMKKMK..",
    ".....KMoGooMMMMMK..",
    "....KKMoGGooMMMMMK.",
    "...KMKMoGGooMMoMMK.",
    "..KMMMMoGGGooooMMK.",
    "..KMMoooGGGGooooMK.",
    ".KMMoooGGYGGooooMMK",
    ".KMMoooGGYYGGoooMMK",
    "KMMooGoGYYYGGGoooMK",
    "KMoooGGGYWYYGGoooMK",
    ".KMooGGYYWYYGGGoMK.",
    ".KMoGGGYWYYYYGooMK.",
    ".KMMGGYYYYYYGGoMK..",
    "..KMoGGYYYYYGoMMK..",
    "..KMMMGGGYYGoMMK...",
    "...KMMMMGGoMMKK....",
    "....KKMMMMMMK......",
    "......KKMMKK.......",
    "........KK........."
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const age = (t+27)%60;
    const offset = Math.round(Math.min(17,Math.max(0,Math.min(age-1,57-age)*2)));
    const lift = Math.min(1,Math.max(0,Math.min(age-10,49-age)/9));
    const depth = Math.round(offset/2);
    paint(tray,offset,depth);
    turn(match,50,47,-1.57*(1-lift)*180/Math.PI,offset-17,depth-9,true);
    paint(cover);
    if (age>=21 && age<43) {
      each(flame,(x,y,c,i,j)=>{
        const dx = (1-j/24)*Math.sin(age*Math.PI/3)*2;
        dot(x+Math.round(dx),y+(age%3 ? 0 : -1),c);
      });
      disc("H",50,20,1);
    }
    return canvas;
  };
})();
return matches_iso;
},
function(){
const macaron_iso = (() => {
  // 三色マカロン　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    m: "#981859", p: "#ff90b5", Z: "#10959a", X: "#3bd7bf",
    T: "#ea9647", u: "#ffcedc", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", z: "#9cffe7", r: "#de4180", Q: "#0b5263"
  };
  const mint = { x: -23, y: -5, rows: [
    "..................KKKKKKKKKKK..................",
    ".............KKKKKWWWWWWWWWWWKKKKK.............",
    "..........KKKWWWWWWWWWWWWWWWWWWWWWKKK..........",
    ".......KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.......",
    ".....KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK.....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK....",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK...",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK..",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    "KXWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWXK",
    "KXFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIXK",
    "KXIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFIXK",
    "KQIIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFIIQK",
    ".KQIIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFIIZQK.",
    "..KQIZFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFWIIZQK..",
    "...KQFFFFFWWWWWWWWWWWWWWWWWWWWWWWWFFWIIZZIQK...",
    "....KQQFZFFZFWWWWWWWWWWWWWWWWWWWWWIIZZIIQQK....",
    ".....KKQQQFFFFZZFZZWWWWWWWWWWFZIIZIIIQQQKK.....",
    ".......KKKQQQQQFFFFFZZFFZFFZFFIIQQQQQKKK.......",
    "..........KKKQQQQQQQQQQQQQQQQQQQQQKKK..........",
    ".............KKKKKKQQQQQQQQQKKKKKK.............",
    "...................KKKKKKKKK..................."
  ] };
  const mintTop = { x: -23, y: -12, rows: [
    "...................KKKKKKKKK...................",
    ".............KKKKKKXXXXXXXXXKKKKKK.............",
    "..........KKKzzzzzzzzzzzzzzXXXXXXXKKK..........",
    "........KKzzzzzzzzXXXXXXXXXXXXXXXXXXZKK........",
    "......KKzzzzXXzzzzzzzzzzzzzzzzXXXXXXXXZKK......",
    "....KKzzzXzzzzzzWzzzzzzzzzzzzzzzzXXXXXXZZKK....",
    "...KXzzXzzzWWWWWWWWWWWzzzzzzzzzzzzXXXXXXZZZK...",
    "..KXzXzzzWWWWWWWWWzzzzzzzzzzzzzzzzzXXXXXXXZQK..",
    ".KXzXzzzWWWWWWWWzzzzzzzzzzzzzzzzzzzXXXXXXXXZQK.",
    ".KXXzzzzzzWzzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXQK.",
    "KXXXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXXXQK",
    "KXXXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXXXXQK",
    "KXXXXzzzzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXXXXXXQK",
    "KXXXXXzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXXXXXXXXQK",
    "KXXXXXXXXzzzzzzzzzzzzzzzzXXXXXXXXXXXXXXXXXXXXXK",
    "KXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXK",
    "KXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXK",
    ".KXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXzXK.",
    ".KZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXzzXQK.",
    "..KKZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXzzXXKK..",
    "....KZZZXXzXZXXXXXXXXXXXXXXXXXXXXXZzXzzXXQK....",
    ".....KKZZZXZZzXzzzzXXXXZXXXXXXXXzXZXZXXQKK.....",
    ".......KKKZXZXZXXXXzzXzZXzXXZZZZXZZZQKKK.......",
    "..........KKKKKXXXXXXZXZZXZZZZZZKKKKK..........",
    "...............KKKKKKKKKKKKKKKKK..............."
  ] };
  const lemon = { x: -23, y: -5, rows: [
    "..................KKKKKKKKKKK..................",
    ".............KKKKKWWWWWWWWWWWKKKKK.............",
    "..........KKKWWWWWWWWWWWWWWWWWWWWWKKK..........",
    ".......KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.......",
    ".....KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK.....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK....",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK...",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK..",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    "KGWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWGK",
    "KGFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIGK",
    "KGIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFIGK",
    "KJIIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFIIJK",
    ".KJTIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFIIIJK.",
    "..KJTFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFWITIJK..",
    "...KJFTTFFWWWWWWWWWWWWWWWWWWWWWWWWFFWIIIIIJK...",
    "....KJJFFFTFFWWWWWWWWWWWWWWWWWWWWWITIITIJJK....",
    ".....KKJJJFFFTFFTFWWWWWWWWWWTTIITIIIIJJJKK.....",
    ".......KKKJJJJJFFFFTFFTFFTTFFFIIJJJJJKKK.......",
    "..........KKKJJJJJJJJJJJJJJJJJJJJJKKK..........",
    ".............KKKKKKJJJJJJJJJKKKKKK.............",
    "...................KKKKKKKKK..................."
  ] };
  const lemonTop = { x: -23, y: -12, rows: [
    "...................KKKKKKKKK...................",
    ".............KKKKKKGGGGGGGGGKKKKKK.............",
    "..........KKKYYYYYYYYYYYYYYGGGGGGGKKK..........",
    "........KKYYYYYYYYGGGGGGGGGGGGGGGGGGTKK........",
    "......KKYYYYGGYYYYYYYYYYYYYYYYGGGGGGGGTKK......",
    "....KKYYYGYYYYYYWYYYYYYYYYYYYYYYYGGGGGGTTKK....",
    "...KGYYGYYYWWWWWWWWWWWYYYYYYYYYYYYGGGGGGTTTK...",
    "..KGYGYYYWWWWWWWWWYYYYYYYYYYYYYYYYYGGGGGGGTJK..",
    ".KGYGYYYWWWWWWWWYYYYYYYYYYYYYYYYYYYGGGGGGGGTJK.",
    ".KGGYYYYYYWYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGJK.",
    "KGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGJK",
    "KGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGJK",
    "KGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGJK",
    "KGGGGGYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGJK",
    "KGGGGGGGGYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGK",
    "KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK",
    "KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK",
    ".KGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTYGK.",
    ".KTGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTGJK.",
    "..KKGGYYGTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTKK..",
    "....KTGGYTGYTGGGGGGGGGGGGGGGGGGTGGTGGGGTTJK....",
    ".....KKTGTTGTGGGGGGGTGGTGGGGYYYTGYTTTTTJKK.....",
    ".......KKKTGTTTTTTTGTYGTYYYYGGGTTGTTJKKK.......",
    "..........KKKKKGGGGTTGTTGGGGTTTTKKKKK..........",
    "...............KKKKKKKKKKKKKKKKK..............."
  ] };
  const berry = { x: -23, y: -5, rows: [
    "..................KKKKKKKKKKK..................",
    ".............KKKKKWWWWWWWWWWWKKKKK.............",
    "..........KKKWWWWWWWWWWWWWWWWWWWWWKKK..........",
    ".......KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.......",
    ".....KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK.....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK....",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK...",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK..",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    "KpWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWpK",
    "KpFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIpK",
    "KpIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFIpK",
    "KmIIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFIImK",
    ".KmrIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFIIrmK.",
    "..KmIrFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFWIIImK..",
    "...KmFrFFFWWWWWWWWWWWWWWWWWWWWWWWWFFWIIIrImK...",
    "....KmmFFrFFFWWWWWWWWWWWWWWWWWWWWWIIIrIImmK....",
    ".....KKmmmFFrFFrFFrWWWWWWWWWrFIrIIrIImmmKK.....",
    ".......KKKmmmmmFFFFFFrFFrrFrFFIImmmmmKKK.......",
    "..........KKKmmmmmmmmmmmmmmmmmmmmmKKK..........",
    ".............KKKKKKmmmmmmmmmKKKKKK.............",
    "...................KKKKKKKKK..................."
  ] };
  const berryTop = { x: -23, y: -12, rows: [
    "...................KKKKKKKKK...................",
    ".............KKKKKKpppppppppKKKKKK.............",
    "..........KKKuuuuuuuuuuuuuupppppppKKK..........",
    "........KKuuuuuuuupppppppppppppppppprKK........",
    "......KKuuuuppuuuuuuuuuuuuuuuupppppppprKK......",
    "....KKuuupuuuuuuWuuuuuuuuuuuuuuuupppppprrKK....",
    "...KpuupuuuWWWWWWWWWWWuuuuuuuuuuuupppppprrrK...",
    "..KpupuuuWWWWWWWWWuuuuuuuuuuuuuuuuuppppppprmK..",
    ".KpupuuuWWWWWWWWuuuuuuuuuuuuuuuuuuupppppppprmK.",
    ".KppuuuuuuWuuuuuuuuuuuuuuuuuuuuuuuupppppppppmK.",
    "KpppuuuuuuuuuuuuuuuuuuuuuuuuuuuuuupppppppppppmK",
    "KpppuuuuuuuuuuuuuuuuuuuuuuuuuuuuuppppppppppppmK",
    "KppppuuuuuuuuuuuuuuuuuuuuuuuuuuppppppppppppppmK",
    "KpppppuuuuuuuuuuuuuuuuuuuuuuuppppppppppppppppmK",
    "KppppppppuuuuuuuuuuuuuuuupppppppppppppppppppppK",
    "KpppppppppppppppppppppppppppppppppppppppppppppK",
    "KpppppppppppppppppppppppppppppppppppppppppppppK",
    ".KpuppppppppppppppppppppppppppppppppppppprpppK.",
    ".KrpuuppppppppppppppppppppppppppppppppppprurmK.",
    "..KKppuurpprppppppppppppppppppppppppppppprpKK..",
    "....KrpprpurpppppppppppppppppprpprppppprrmK....",
    ".....KKrrrprppppppprpprpppppuurpurprrrrmKK.....",
    ".......KKKrprrrrrrrrupruuuuupprrprrrmKKK.......",
    "..........KKKKKpppprprrppppprrrrKKKKK..........",
    "...............KKKKKKKKKKKKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 45, y + 29, 1, 1);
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
    const air = Math.max(0,1-((t-11)/8)**2);
    const press = [1,2,2,1][t-19] || 0;
    paint(mint,1,34);
    paint(mintTop,1,34);
    paint(lemon,-1,17);
    paint(lemonTop,-1,17+Math.min(1,press));
    const y = -Math.round(8*air)+Math.min(1,press);
    paint(berry,0,y);
    paint(berryTop,0,y+press);
    return canvas;
  };
})();
return macaron_iso;
},
function(){
const cablecar_iso = (() => {
  // 山のロープウェイ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", H: "#733828", Z: "#10959a",
    X: "#3bd7bf", F: "#fff2ce", n: "#bcf4ff", Q: "#0b5263"
  };
  const rope = { x: -32, y: -1, rows: [
    "..............................................................SSDD",
    "..........................................................SSSSDDDD",
    "......................................................SSSSDDDDDDDD",
    "..................................................SSSSDDDDDDDDDD..",
    "..............................................SSSSDDDDDDDDDD......",
    "..........................................SSSSDDDDDDDDDD..........",
    "......................................SSSSDDDDDDDDDD..............",
    "..................................SSSSDDDDDDDDDD..................",
    "..............................DSSSDDDDDDDDDD......................",
    "..........................DSSSSDDDDDDDDD..........................",
    "......................DSSSSDDDDDDDDD..............................",
    "..................DSSSSDDDDDDDDD..................................",
    "..............DSSSSDDDDDDDDD......................................",
    "..........DSSSSDDDDDDDDD..........................................",
    "......DSSSSDDDDDDDDD..............................................",
    "..DSSSSDDDDDDDDD..................................................",
    "DSSDDDDDDDDD......................................................",
    "DDDDDDDD..........................................................",
    "DDDD.............................................................."
  ] };
  const hook = { x: -10, y: 2, rows: [
    "...............KKK...",
    "..............KCCSK..",
    ".............KCCCCSK.",
    "...KKK....KKKCCCCSSBK",
    "..KCCSKKKKBBBSCDDSBDK",
    ".KCCCCSBBBBBBSSDDBBDK",
    "KCCCCSSBBBBBBBBBBBDK.",
    "KSCDDSBDBBBBBBBDDDK..",
    "KSSDDBBDBBBBBBBBKK...",
    ".KBBBBDBBBBBBDKK.....",
    "..KDDDBBDSSSBDK......",
    "...KKKDDDSSSBDK......",
    "......KKKSSSBDK......",
    "........KSSSBDK......",
    "........KSSSBDK......",
    "........KSSSBDK......",
    "........KSSSBDK......",
    "........KSSSBDK......",
    "........KSSSBDK......",
    "........KDSBBDK......",
    "........KDDDDDK......",
    ".........KDDDK.......",
    "..........KKK........"
  ] };
  const cab = { x: -23, y: 18, rows: [
    ".........................KKK.................",
    ".......................KKPPPKK...............",
    ".....................KKPPPSPPPKK.............",
    "...................KKPPPSCCWSPPPKK...........",
    ".................KKPPPSCCWWCCSSPPPKK.........",
    "...............KKPPPSCCWWSSCCCCSSPPPKK.......",
    ".............KKPPPSCCWWSSSSSSCCCCSSPPPKK.....",
    "...........KKPPPSCCWWSSSSSSSSSSCCCCSSPPPKK...",
    ".........KKPPPCCCWWSSSSSSSSSSSSSSCCCCSSPPPKK.",
    ".......KKPPPCCCWWSSSSSSSSSSSSSSSCCCCCCCSSPPPK",
    ".....KKPPPCCCWWSSSSSSSSSSSSSSSCCCCCCCCSSMPRRK",
    "...KKPPPCCCWWSSSSSSSSSSSSSSSCCCCCCCCSSMMQMRRK",
    ".KKPPPCCCWWCSSSSSSSSSSSSSSCCCCCCCCSSMMQQQMRRK",
    "KPPPSSSWWCCCCCSSSSSSSSSSCCCCCCCCSSMMQQnXQMRRK",
    "KEEPPSSSSCCCCCCCSSSSSSCCCCCCCCSSMMQQnnXXQMRRK",
    "KEEMMPPSSSSCCCCCCCSSCCCCCCCCSSPMQQCCnnXXQMRRK",
    "KEMQQMMPPSSSCCCCCCCCCCCCCCSSPPMQnCCnnnXXQMRRK",
    "KEMQnQQMMPPSSSCCCCCCCCCCSSPMMRMQnnCnnXXXQMRRK",
    "KEMQnCCQQMMPPSSSCCCCCCSSPMMQQMMQnnnnXXXXQMRRK",
    "KEMQnnCCnQQMMPPSSSCCSSPMMQQXQMMQnCnnXXXXQMRRK",
    "KEMQnnCnnnnQQMMPPSSSPMMQQnnXQMMQnnnXXXZZQMRRK",
    "KEMQnCnnnnnnnQQMEPPPMQQCCnXXQMMQnnnXZZZZQMRRK",
    "KEMQnnnnnnnnnnXQMEEMQnCCnnXXQMMQnnZZZZZZQMRMK",
    "KEMQnnnnnnnnXXXQMEEMQnnCnXXXQMMQnnZZZZQQQMRMK",
    "KEMQnnnnXnXXXXXQMEEMQnnnnXXXQMMQZZZZQQQQMFRRK",
    "KEMQZnZXXXXXXXXQMEEMQnCnnXXXQMMQZZQQQQMMFFMRK",
    "KMMQZZZZZXXXXXXQMEEMQnnnXXXZQMMQQQQQMMFFFRMRK",
    "KMMQQZZZZZZXXXXQMEEMQnnnXZZZQMMQQQMMFFFRRRMRK",
    "KEMQQQQZZZZZZXXQMEEMQnnZZZZZQMMQMMFFFRRRRMMRK",
    "KEMMMQQQQZZZZZZQMEEMQnnZZZZQQMRFFFFRRRRRRMRRK",
    "KEMEFMMQQQQZZZZQMEEMQZZZZQQQQMFFFRRRRRRRMMRRK",
    "KEMMEEFMMQQQQZZQMEEMQZZQQQQMMMFRRRRRRHMMMMDDK",
    "KEMMEEEEFMMQQQQQMEEMQQQQQMMFFMRRRRRHHMMMMDDDK",
    "KEEMEEEEEEFMMQQQMEEMQQQMMFFRRMRRRHHHMMMDDDKK.",
    "KEEMMMEEEEEEFMMQMEEMQMMFFRRRRMRHHHHMMDDDKK...",
    "KDDMMMMHHEEEEEFMFFEFMFFRRRRRRHHHHHMDDDKK.....",
    "KDDDMMMMHHHEEEEEFFFFFRRRRRRHHHHHHDDDKK.......",
    ".KKDDDMMMMHHHEEEEEFERRRRRHHHHHHDDDKK.........",
    "...KKDDDMMMMHHHHEEEERRRHHHHHHMDDKK...........",
    ".....KKDDDMMMHHHHHEERHHHHHHMDDKK.............",
    ".......KKDDDMMMHHHHHHHHHHMDDKK...............",
    ".........KKDDDMMMHHHHHHMDDKK.................",
    "...........KKDDDMMMHHMDDKK...................",
    ".............KKDDDMMDDKK.....................",
    "...............KKDDDKK.......................",
    ".................KKK........................."
  ] };
  const glint = { x: -1, y: 39, rows: [
    "....CCWW",
    "...CCWW.",
    "..CCWW..",
    ".CCWW...",
    "CCWW....",
    "CWW....C",
    "WW....CC",
    "W....CC.",
    "....CC.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 10, 1, 1);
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
    const t = frame % 60;
    const phase = Math.PI*t/30;
    const x = -Math.round(9*Math.cos(phase));
    const y = -Math.round(x/4);
    const sway = 0.085*Math.sin(phase*3)*180/Math.PI;
    paint(rope);
    paint(hook,x,y);
    turn(cab,0,20,sway,x,y,true);
    if (t%30>12 && t%30<17) turn(glint,0,20,sway,x,y);
    return canvas;
  };
})();
return cablecar_iso;
},
function(){
const bonsai_iso = (() => {
  // 松の盆栽　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", h: "#512531", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    d: "#64ceff", J: "#aa5128", n: "#bcf4ff"
  };
  const pot = { x: 6, y: 39, rows: [
    "...............KKKKKKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKddJJJJJJJJJJJJJJJJJddddKKKK...........",
    ".......KKKKdJJJJJJJJJJJJJJJJJJJJJJJJJJJdddKKKK.......",
    ".....KKddJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJddddKK.....",
    "....KddJJJJJJJJJJJJJJJJJJJJJJJJJJJUUUUUNNJJJddddK....",
    "..KKddJJJJJJJJJJJJJJJJJJJJJJJJJJUUUUUUUNNNNJJadddKK..",
    ".KdddJJJJJJJJJJJJJJJJJJJJJJJJJJNUUUUUNNNNNNVJJHadddK.",
    "KdddaJJJUUUUUNNJJJJJJJJJJJJJJJJJNNNNNNNUUUUNJJHHadddK",
    "KdddHJUUUUUUUNNNNJJJJJJJJJJJJJJJJJVVVUUUUUUNNNHHHdddK",
    "KddaHNUUUUUNNNNNNVJJJJJJJJJJJJJJJJJJNUUUUNNNNNVHHaddK",
    "KdddHHNNNNNNNNNVUUUUNJJJJJJJJJJJJJJJJNNNNNNNNVHHHdddK",
    "KdndaHHHVVVVVVUUUUUUNNNJJJJJJJJJJJJJJJJVVVVVHHHHadddK",
    "KcdnnaHHHHHHJNUUUUNNNNNVJJJJJJJJJJJJJJJHHHHHHHHadddaK",
    "KcccdnnaHHHHHHNNNNNNNNVJJJJJJJJJJJHHHHHHHHHHHadddaaaK",
    "KbcccddnnaHHHHHHVVVVVHHHHHHHHHHHHHHHHHHHHHHaddddbaaaK",
    "KbbbcddddnndaaHHHHHHHHHHHHHHHHHHHHHHHHHaadddddbbbaaaK",
    ".KbbbddddddnnnndddaaaHHHHHHHHHHHaaadddddddcbbbbbaaaK.",
    "..KKbccddddddddnnnnnnnddddddddddddddddcccccbbbaaaKK..",
    "....KccccccdddddddddddnnnnndddddddccccccccaaaaaaaK...",
    "....KaaccccccccdddddddddddddddddddccccbbbbaaaaaaK....",
    "....KaabbbbcccccccccccccccccccccccbbbbbbbbbbaaaaK....",
    ".....KaaabbbbbbcccccccccccccccccccbbbbbbbaaaaaKK.....",
    ".....KaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaKK.......",
    "......KKaaaaaaaaabbbbbbbbbbbbbbbbbbaaaaaaaKK.........",
    "........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...........",
    "...........KKKKaaaaaaaaaaaaaaaaaaaaaaKK..............",
    "...............KKKKKKKKKKKKKKKKKKKKKK................"
  ] };
  const trunk = { x: 8, y: 7, rows: [
    "...............KKK............................",
    "..............KJJJK...........................",
    ".............KOOOJJK..........................",
    ".............KOOOOJJK.........................",
    "............KHOOOOOJJK........................",
    ".............KHOOOOOJJK.......................",
    ".............KHHOOOOJJK.......................",
    "..............KHHOOOOJJK......................",
    "...............KHOOOOOJJK.....................",
    "................KHOOOOJJK.....................",
    "................KHOOOOJJHK................K...",
    "................KHOOOOJJHK...............KJK..",
    "...............KOHOOOJJHHKK.............KOJJK.",
    "..............KJOHOOOJJHHHHKK..........KOOOJJK",
    "..............KJOOOOOJJHOOHHHKK.......KOOOJJHK",
    ".............KhJTOOOOJJHOOOOHHHK.....KOOOJJHHK",
    ".............KhJHTTOJJHOOOOOOOHHK...KOOOJJHHK.",
    ".............KhJHOOTTJHOOOOOOOJHHK..KOOOJJHK..",
    "...K..........KhJHJJJTTTTTTJJJOHHKKKOOOJJHK...",
    "..KJKK........KhhHHHHHOOOOOOOJJJJJJOOOJJHHK...",
    ".KOJJJK........KhhhHJJOOOOOOOOOOOOOOOJJHHK....",
    "KOOOOJJKK.......KKhhhHHOOOOOOOOOOOOOJJHHK.....",
    "KHOOOOJJJKKK......KKhhHHJJJJJOOOOOOJJHHK......",
    "KHHOOOOOJJJJKKKK....KKHHHHHHHHJJJJJJHHK.......",
    ".KHHJOOOOOOJJJJJKKKKHOOOOOOOOHHHHHHHHK........",
    "..KHHHOOOOOOOOOJJJJJJOOOOOOOOOOOJHHhK.........",
    "...KKHHJOOOOOOOOOOOOJJJJOOOOOOOOJHHhK.........",
    ".....KHHHJJOOOOOOOOOOOOJJTTOOOJJJHHhK.........",
    "......KKHHHHJJJOOOOOOTTTTJOOJJJJHHhK..........",
    "........KKKHHHHHJJJTTOOJJHJJJJHHHhhK..........",
    "...........KKKKHHHTHHJJJJJJJHHHhhhK...........",
    ".............KOOOTOOHHHJHHHHHhhhKK............",
    "............KJOOOTOOOJJHHHhhhhKK..............",
    "............KJOOTOOOJJJHHhhhKK................",
    "...........KhJOTOJJJJJHHhKKK..................",
    "...........KhJJTOOOOOJJHhK....................",
    ".........KKKJOOOTHOOOOJJK.....................",
    "......KKKJOOOOOOTHOOOOOJJK....................",
    ".....KJOOOOOOOOTTHHOOOOOJJKK..................",
    "....KHOOOOOOTTTOJJHHOOOOOJJJKKK...............",
    "....KOOOOOOOOOOJJJHHHOOOOOOJJJJKK.............",
    "....KHOOOOOOOJJJHHHOHHOOOOOOOOJJJK............",
    "....KHJOOOJJJHHHHHJJJHHOOOOOOOOOJJK...........",
    "....KHHHHHHHHHHHhJJJJJHHJOOOOOOOJJHK..........",
    ".....KHHHHHHHKKKhhHHHHHHHHJJOOOOJJHK..........",
    "......KKKKKKK...KhhhhhhhHHHHHJJJJHHK..........",
    ".................KKhhhKKKKHHHHHHHHK...........",
    "...................KKK....KKKHHHHK............",
    ".............................KKKK............."
  ] };
  const crown = { x: 5, y: -3, rows: [
    "...................KKK.................",
    "...............KKKKUUUKKKK.............",
    ".............KKLLLLLLLUUUNKK...........",
    "..........KKKLLLLLLLLLUUUUNNK..........",
    "........KKULLLLUUUNUULLUUUNNNKKKK......",
    ".......KULLLLUULUUUNNUUUUUNNNNUUNKK....",
    ".....KKULLUUULLUUUUNNNUUUUNNNNVUUNNK...",
    "...KKULLLLLLLLLLUUUNNNUUUNNNNNVUUNNNK..",
    "..KULLUULLLLLLUUUUUNNNVUNNNNNNVUUNNNNK.",
    ".KULLUUUUUUUUUUUUUNNNNVNNNNNNVVUUNNNNVK",
    ".KLLLLNUUUUUUUULLLUULUUNNNNNNVVUNNNNNVK",
    "KUULLUUUUNUUUNLUUULLUUUUNNNVUUUUNNNNNVK",
    "KUUUUULLUUUNNLLLLLLLLUUUNNUUULLUUUNNVVK",
    "KNLLLLLLLUUNNLLLLLLUUUUNNLLLLLLLUUNNVVK",
    "KULLLLLLUUUNNNUUUUUUUUNNULLLLLLUUUNNNK.",
    "KUUUUUUUUUNNNVUUUUUUUNNNUUUUUUUUUNNNVK.",
    "KNUUUUUUNNNNNVNNNNNNNNNNNUUUUUUNNNNNVK.",
    ".KNNNNNNNNNNVVNNNNNNNNNVVNNNNNNNNNNVK..",
    "..KNNNNNNVVVVVVVNNNNVVVVVVNNNNNNVVVK...",
    "...KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK....",
    ".....KKKKKKKKKVVVVVVVVVVVKKKKKKKK......",
    "..............KKKKKKKKKKK.............."
  ] };
  const right = { x: 34, y: 14, rows: [
    "......KKKKKKKKKKKKKKKKKKK.......",
    "....KKULLLLUUUNNNNUUUUUUNKK.....",
    "...KULLLLUULUUUNNLLLLLLUUUNKK...",
    "..KULLUUULLUUUUNNNLLUULUUUUNNK..",
    "..KLLLLLLLLULLLLUUUNLLUUUUUNNNK.",
    ".KUULUULLULLLLUULUUUNNUUUUUNNNVK",
    ".KUUULLUULLUUULLUUUUNNNUUUNNNNVK",
    "KNLLLLLLLLLLLLLLLUUUNNNUUNNNNNVK",
    "KULLLLLUUUULLLLUUUUUNNNVNNNNNNVK",
    "KUUUUUUUULLUUUUUUUUNNNNVNNNNNVVK",
    "KNUUUULLLLLLUUNUUNNNNNNVNNNVVVK.",
    ".KNNNULLLLLUUNNNNNNNNNVNNNVVVK..",
    "..KVNUUUUUUUNNNNNNNNVVVVVVVVK...",
    "...KKNUUUUUNNNNVNNVVVVVVVVKK....",
    ".....KNNNNNNNVVVVVVVVVVVKK......",
    "......KKNNVVVVVVVVVVKKKK........",
    "........KKKKKKKKKKKK............"
  ] };
  const left = { x: -4, y: 22, rows: [
    ".............KKKKKKKKK............",
    ".........KKKKNNNNNNNNNKKKKK.......",
    ".......KKNUUULLLUULUUNLUUUNKK.....",
    "......KNUUUULUUULLUUUUNLUUUNNK....",
    ".....KUUUUULLLLLLLLUUUNNUUUNNNK...",
    "...KKLLLLLULLLLLLUUUUNNNNUUNNNK...",
    "..KLLLLLLUUUUUUUUUUUUUUNVUUNNNVK..",
    ".KULLLUUULNUUUULLLLLLLUUUNNNNNVK..",
    "KULLLLLLLLLNNLLLLLLUULUUUUUUNNVVK.",
    "KUULLLLLLUUUULLLUUULLUUUUULLUUVVK.",
    "KUUUUUUUULLUULLLLLLLLUULLLLLLUUNK.",
    "KNUUUULLLLLLUUNLLLLLUUULLLLLUUNNNK",
    "KNNUUULLLLLUUNNNUUUUUUUUUUUUUNNNNK",
    ".KNNNUUUUUUUNNNNUUUUUUNUUUUUNNNNVK",
    "..KNNNUUUUUNNNNVUUUUNNNNNNNNNNVVK.",
    "...KKNNNNNNNNVVNNNNNNNNNNNNVVVKK..",
    ".....KKVNNVVVNNNNNNNNNNNNVVVKK....",
    ".......KKKKKKVVNNNNNNNVVVVKK......",
    ".............KKKKVVVVVVVKK........",
    ".................KKKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 60;
    paint(pot);
    paint(trunk);
    const wind = delay => Math.sin((t-delay)*Math.PI/15)*(0.65+0.35*Math.cos((t-delay)*Math.PI/30));
    turn(crown,24,15,0.1*wind(0)*180/Math.PI,Math.round(2*wind(0)),0,true);
    turn(right,48,28,0.09*wind(5)*180/Math.PI,Math.round(1.5*wind(5)),0,true);
    turn(left,15,33,0.07*wind(9)*180/Math.PI,Math.round(wind(9)),0,true);
    return canvas;
  };
})();
return bonsai_iso;
},
function(){
const treasuregem_iso = (() => {
  // 宝石の残数　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    X: "#3bd7bf", d: "#64ceff", z: "#9cffe7", n: "#bcf4ff"
  };
  const jewel = { x: -1, y: -3, rows: [
    ".....................KKKK..............",
    "................KKKKKaaaaKK............",
    "...........KKKKKaaaaazzzaaaKK..........",
    "........KKKaaaaazzzzzzzzzzaaaKK........",
    ".......KaaazzzzzzWWWzzzzzzzzaaaKK......",
    "......KazzzWWWWWWWWzzzzzzzzzzzaaaK.....",
    ".....KadWWWWWWWWWWzzzzzzzzzzzzzddaK....",
    ".....KaWdWWWWWWWWWzzzzzzzzzzzdddddK....",
    "....KaWdddWWWWWWWzzzzzzzzzzdddddddaK...",
    "...KaWdddddWWWWWzzzWWWnnXXdddddddddK...",
    "..KaWddddddddddWWWWWWnnnnXXXdddddddaK..",
    "..KWdddddddddddWWWWWnnnnnXXXXXddddddK..",
    ".KWdddddddddddWWWWWnnnnnnnXXXXXXddddaK.",
    "KandddddddddddWWWWnnnnnnnnnXXXXXXXdddK.",
    ".KanndddddddddWWWnnnnnnnnnnXXXXXXdddnaK",
    "..KacnnddddddnWWnnnnnnnnnnnnXXXXddnnaK.",
    "..KacccnnddddWWnnnnnnnnnnnnnXXXdnncaK..",
    "...KaccccnndnWnnnnnnnnnnnnnnnXnnbccaK..",
    "....KacccccnnnnnnnnnnnnnnnnnnnbbbcaK...",
    ".....KacccccnnnnnnddddddddddbbbbcaK....",
    ".....KacccccnnnnnndddddddddbbbbcaK.....",
    "......KacccccnnnnndddddddddbbbcaaK.....",
    ".......KaccccnnnnnddddddddbbbbcaK......",
    "........KaccccnnnnndddddddbbbcaK.......",
    "........KaacccnnnnnddddddbbbcaK........",
    ".........KaccccnnnnddddddbbcaK.........",
    "..........KacccnnnndddddbbbaaK.........",
    "...........KacccnnndddddbbaaK..........",
    "...........KaaccnnnddddbbcaK...........",
    "............KaccdnndddcbcaK............",
    ".............KaccnndddbbaK.............",
    "..............KacdnndcbaaK.............",
    "..............KaacnndbaaK..............",
    "...............KacdnccaK...............",
    "................KacncaK................",
    ".................KacaaK................",
    ".................KaaaK.................",
    "..................KaK..................",
    "...................K..................."
  ] };
  const socket = { x: -6, y: -8, rows: [
    "......K......",
    ".....KSK.....",
    "....KSSSK....",
    "...KBSaSBK...",
    "...KSaaaSBK..",
    "..KSaaDaaSK..",
    ".KSSaDDDaSSK.",
    "KBSaDDDDDaSBK",
    "KSaDDDDDDDaSK",
    "KBSaDDDDDaSBK",
    "KDBSaDDDDSBDK",
    "KDDBaDDDaSDDK",
    ".KDDSaDaSBDK.",
    "..KDBSaSBDK..",
    "...KDBSBDDK..",
    "...KDDBDDK...",
    "....KDDDK....",
    ".....KDK.....",
    "......K......"
  ] };
  const small = { x: -4, y: -5, rows: [
    "....d....",
    "...dnd...",
    "..dnncd..",
    "..nWncc..",
    ".nWWnccc.",
    "nnnnncccc",
    ".XXXXccc.",
    "..XXXcc..",
    "..dXXcd..",
    "...dXd...",
    "....d...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 30, 1, 1);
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
    const t = frame % 60;
    paint(jewel);
    for (let i=0;i<3;i++) {
      const cx = 43+12*i, cy = 15+3*i;
      paint(socket,cx,cy);
      const k = t-15-13*i;
      if (k>=0 && t<56) paint(small,cx,cy);
      if (k>-9 && k<=0) {
        const p = (k+9)/9;
        const x = Math.round(18+(cx-18)*p);
        const y = Math.round(14+(cy-14)*p-10*Math.sin(p*Math.PI));
        disc("d",x,y,2);
        star(x,y,2,"W");
      }
      if (k>0 && k<6) star(cx,cy,4-Math.abs(k-3),"W");
    }
    if (t%13<=6) star(8,6,4-Math.abs(3-t%13),"W");
    return canvas;
  };
})();
return treasuregem_iso;
},
function(){
const videoplay_iso = (() => {
  // 動画の再生　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a"
  };
  const screen = { x: -6, y: -10, rows: [
    ".................................................KKKKKK.......",
    "..............................................KKKMEEEEEKKK....",
    "...........................................KKKMEEEEEEEMMEMK...",
    "........................................KKKMEEEEEEEMMMPPMPMK..",
    ".....................................KKKMEEEEEEEMMMPPPPPPREMK.",
    "..................................KKKMEEEEEEEMMMPPPPPPRRRREMMK",
    "...............................KKKMEEEEEEEMMMPPPPPPRRRRRRREEMK",
    ".............................KKMEEEEEEEMMMPPPPPPRRRRRRRRRREEMK",
    "..........................KKKMEEEEEEMMMPPPPPPRRRRRRRRRRRRREEMK",
    ".......................KKKMEEEEEEEMMPPPPPPRRRRRRRRRRRRRRRREEMK",
    "....................KKKMEEEEEEEMMMPPPPPRRRRRRRRRRRRRRRRRRREEMK",
    ".................KKKMEEEEEEEMMMPPPPPRRRRRRRRRRRRRRRRRRRRRREEMK",
    "..............KKKMEEEEEEEMMMPPPPPPRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "...........KKKMEEEEEEEMMMPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "........KKKMEEEEEEEMMMPPPPPPRRRPRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "......KKMEEEEEEEMMMPPPPPPRRRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    ".....KMEEEEEEMMMPPPPPPRRRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "....KMEEEEEMMPPPPPPRRRRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "...KMEEEEEMPPPPPRRRRRRRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "..KMEEEEEMPPPRRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    ".KMEEEEEMPRRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    ".KMEEEEMPRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    ".KMEEEEMPRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEEPPRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMRRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMRRRRREEMK",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMMERRRRRREEK.",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMMEEERRRRRRREMK.",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMEEERRRRRRRRRREMK.",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMEEERRRRRRRRRRRREMK..",
    "KMEEEEMPPRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMEEERRRRRRRRRRRREEEMK...",
    "KMEEEEMPPRRRRRRRRRRRRRRRRMMMMMMMMMMMEEERRRRRRRRRRRREEEEEMK....",
    "KMEEEEMPPRRRRRRRRRRRRRMMMMMMMMMMMMEERRRRRRRRRRRREEEEEEMMK.....",
    "KMEEEEMPPRRRRRRRRRRMMMMMMMMMMMMEEERRRRRRRRRRREEEEEEMMMKK......",
    "KMEEEEMPPRRRRRRRMMMMMMMMMMMMEEERRRRRRRRRRREEEEEEMMMKKK........",
    "KMEEEEMPPRRRRRRMMMMMMMMMMEEERRRRRRRRRRREEEEEEMMMKKK...........",
    "KMEEEEMPPRRRRRMMMMMMMMEEERRRRRRRRRRREEEEEEMMMKKK..............",
    "KMEEEEMPPRRRRMMMMMMEEERRRRRRRRRRRREEEEEMMMKKK.................",
    "KMEEEEMPPRRRRRMMEEERRRRRRRRRRRREEEEEMMMKKK....................",
    "KMEEEEMPPRRRRREERRRRRRRRRRRREEEEEEMMKKK.......................",
    "KMEEEEMPPRRRRRRRRRRRRRRRREEEEEEMMMKK..........................",
    "KMEEEEMPPRRRRRRRRRRRRREEEEEEMMMKKK............................",
    "KMEEEEMPPRRRRRRRRRREEEEEEMMMKKK...............................",
    "KMEEEEMPPRRRRRRREEEEEEMMMKKK..................................",
    ".KMEEEMMPRRRREEEEEEMMMKKK.....................................",
    "..KMEEEMPREEEEEEMMMKKK........................................",
    "...KMEEEMEMEEMMMKKK...........................................",
    "....KKKEEMEMMKKK..............................................",
    ".......KKKKKK................................................."
  ] };
  const play = { x: 16, y: 8, rows: [
    ".MMM......................",
    "MCCWMMMMMM................",
    "MCCWWWWWCWMMMMM...........",
    "MCCWWWWWWWWCWCWMMM........",
    "MCCWWWWWWWWWWWWWWWMMMMMM..",
    "MCCWWWWWWWWWWWWWWWWWWWCWM.",
    "MCCWWWWWWWWWWWWWWWWWWWWCWM",
    "MCCWWWWWWWWWWWWWWWWWWWWWM.",
    "MCCWWWWWWWWWWWWWWWWWWCCM..",
    "MCCWWWWWWWWWWWWWWWWWCWM...",
    "MCCWWWWWWWWWWWWWWWWCMM....",
    "MCCWWWWWWWWWWWWWWCCWM.....",
    "MCCWWWWWWWWWWWWWWWMM......",
    "MCCWWWWWWWWWWWWCCM........",
    "MCCWWWWWWWWWWWCWM.........",
    "MCCWWWWWWWWWWCMM..........",
    "MCCWWWWWWWWWCWM...........",
    "MCCWWWWWWWWCMM............",
    "MCCWWWWWWCCWM.............",
    "MCCWWWWWWWMM..............",
    "MCCWWWWCCM................",
    "MCCWWWCWM.................",
    "MCCWWCMM..................",
    "MCCCCWM...................",
    "MCCWMM....................",
    ".MMM......................"
  ] };
  const pause = { x: 14, y: 4, rows: [
    "......................MM.",
    "...................MMMWWM",
    ".................MMWWWWWM",
    "...............MMWWWWWWWM",
    "..............MCCWWWWWWWM",
    "........MM....MCCWWWWWWWM",
    ".....MMMWWM...MCCWWWWWWWM",
    "...MMWWWWWM...MCCWWWWWWWM",
    ".MMWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWWWM",
    "MCCWWWWWWWM...MCCWWWWWCM.",
    "MCCWWWWWWWM...MCCWWCCMM..",
    "MCCWWWWWWWM...MCCCMMM....",
    "MCCWWWWWWWM....MMM.......",
    "MCCWWWWWWWM..............",
    "MCCWWWWWCM...............",
    "MCCWWCCMM................",
    "MCCCMMM..................",
    ".MMM....................."
  ] };
  const knob = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "...KWWWCCK...",
    "..KWWWWWCAK..",
    ".KWWWWWWCCAK.",
    "KCWWWWWCCCABK",
    "KCWWWWCCCAABK",
    "KCCCCCCCAABBK",
    "KCCCCCCAAABDK",
    "KAACCAAAABDDK",
    ".KAAAAABBDDK.",
    "..KBBBBBDDK..",
    "...KDDDDDK...",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 18, 1, 1);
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
    const t = frame % 60;
    paint(screen);
    const playing = t>=8 && t<50;
    const press = t===7 || t===8 || t===49 || t===50;
    paint(playing ? pause : play,0,press ? 1 : 0);
    const length = Math.min(35,Math.max(0,Math.round((t-8)*35/42)));
    const progress = t<=55 ? length : 0;
    for (let i=0;i<progress;i++) {
      const y = 34+Math.floor((9+i-27)*-0.34);
      dot(9+i,y-1,"Y");
      dot(9+i,y,"G");
    }
    paint(knob,9+progress,34+Math.floor((9+progress-27)*-0.34));
    return canvas;
  };
})();
return videoplay_iso;
},
function(){
const shoppingbag_iso = (() => {
  // お買い物袋　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", m: "#981859", p: "#ff90b5",
    V: "#154336", N: "#237942", U: "#4db349", T: "#ea9647",
    u: "#ffcedc", I: "#ffdf9e", J: "#aa5128", r: "#de4180"
  };
  const back = { x: 3, y: -1, rows: [
    "...................KKKKK...........................",
    ".................KKOOOJJKKKK.......................",
    "...............KKOOOOOOOOOJJK......................",
    ".............KKOOOOOOOOOOOOJJK.....................",
    "............KOOOOOOJJHOOOOOOJJK....................",
    "...........KOOOOOJJHHHHHHHOOOJHK...................",
    "..........KOOOOJJHHHHKHHHHOOOJJK...................",
    "..........KOOOJHHHHKK.KKKKHOOOJHK..................",
    ".........KOOOJJHHKK......KHOOOJHK..................",
    ".........KOOOJHHK.........KOOOJHK..................",
    "........KOOOJJHK..........KOOOJHK..................",
    ".......KOOOJJHHK..........KOOOJHK..................",
    ".......KOOOJHHK...........KOOOJJKKKK...............",
    "......KOOOJJHK............KHOOOJHHHHKK.............",
    "......KOOOJHHK............KHOOOHHTTHHHKK...........",
    "......KOOOJHK.............KKOHHTTOOOOHHHKK.........",
    "......KOOOJHK...........KKHHJTTJJJOOOOOHHHKK.......",
    "......KOOOJHK.........KKHHTTTJJJJJOOOOOOOOHHKK.....",
    "......KOOOJHK......KKKHJTTJJJJJJJJOOOOOOOOOOHHKK...",
    "......KOOOJHK....KKHHTTTJJJJJJJJJJJOOOOOOOOOOOHHKK.",
    ".....KOOOJJHK.KKKHHTTJJJJJJJJJJJJJJOOOOOOOOOOOOOHHK",
    ".....KOOOJHHKKHHJTTJJJJJJJJJJJJJJJJOOOOOOOOOOOOHHHK",
    ".....KOOOJHKHHTTTJJJJJJJJJJJJJJJJJJJOOOOOOOOOHHHHHK",
    ".....KOOOJHJTTJJJJJJJJJJJJJJJJJJJJJJOOOOOOOHHHHHHHK",
    ".....KOHHTTTJJJJJJJJJJJJJJJJJJJJJJJJOOOOOOHHHHHHHHK",
    "...KKHJTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOHHHHHHHHHHK",
    ".KKHJTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOHHHHHHHHHHHHK",
    "KHJTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHK",
    "KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHK",
    "KHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHK",
    "KHHHHJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK......",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..........",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.............",
    "..KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK................",
    "....KKHHHHHHHHHHHHHHHHHHHHHHKKKK...................",
    "......KHHHHHHHHHHHHHHHHHHKKK.......................",
    ".......KKHHHHHHHHHHHHHKKK..........................",
    ".........KKHHHHHHHKKKK.............................",
    "...........KKHHKKK.................................",
    ".............KK...................................."
  ] };
  const paper = { x: 3, y: 3, rows: [
    "....................K....................K.........",
    "...................KmK.................KKmK........",
    "...................KrmK...............KmmrK........",
    "..................KmrrmK............KKmrrrK........",
    "..................KrrrmK...........KmrrrrrK........",
    ".................KmrprrmK........KKmrrrprrK........",
    ".................KrpurrrmK.....KKmrrrpuprmK........",
    "................KmrpurrrmmK...KmrrrrpuprrmK........",
    "................KrpuuprrrmK.KKmrrrrpuuprrK......KK.",
    ".K.............KmrpuuprrrrmKmrrrrppuuprrrK....KKmmK",
    "KmKK...........KrpuuuprrrrmrrrrrpuuuuprrrK..KKmmrmK",
    "KmrrKK........KmrpuuuprrrrrrWrppuuuupprrrKKKmmrrrK.",
    ".KrrrrKK......KrpuuuuprrrrWWrppuuuuuprrrmKmmrrrpmK.",
    ".KmprrrrKK...KmrpuuuuprrrWrpppuuuuupprrrmmrrrpppmK.",
    "..KppprrrrKK.KrpuuuuupprWrpppuuuuupprrrrrrrrpppmmK.",
    "..KmpppprrrrKmrpuuuuupWWrpppuuuuuupprrrrrrpppppmK..",
    "..KmpppppprrrrpuuuuuuWpppppuuuuuupprrrrrrppppprmK..",
    "...KrppupppprrpuuuuuppppppuuuuuuupprrrrpppppppmmK..",
    "...KmpppupppppuuuuuuppppuuuuuuuuppprrrppppppprmmK..",
    "....KrppuuupppuuuuuupppuuuuuuuuupprrppppppppprmK...",
    "....KrpppuuupuuuuuuuppuuuuuuuuuppprppppppppprmmK...",
    "....KmpppuuuuuuuuuuppuuuuuuupppppppppppppppprmmK...",
    ".....KrpppuuupuuuuupuuupppppppppppppppppppprmmK....",
    ".....KmppppuuupuuuupppppppppppppppppppppppprmmK....",
    "......KrpppuuuuuuuuppppppppppppppppppppppprrmmK....",
    "......KrppppuuupuupppppppppppppppppppppppprmmmK....",
    ".......KrpppuuuupuppppppppppppppppppppppprrmmK.....",
    ".......KrppppuuuupppppppppppppppppppppppprmmmK.....",
    ".......KrpppppuuuppppppppppppppppppppppprrmmmK.....",
    "........KrppppppuuppppppppppppppppppprrmmmmmmK.....",
    "........KrppppppppppppppppppppppprrmmmmmmmmmK......",
    ".........KrppppppppppppppppprrrmmmmmmmmmmmmmK......",
    ".........KrppppppppppppprrrmmmmmmmmmmmmmmKKK.......",
    ".........KrrppppppprrrmmmmmmmmmmmmmmKKKKK..........",
    "..........KrppprrrmmmmmmmmmmmmmKKKKK...............",
    "..........KrrrmmmmmmmmmmmKKKKKK....................",
    "...........KmmmmmmmmKKKKK..........................",
    "...........KmmmKKKKK...............................",
    "............KKK...................................."
  ] };
  const bag = { x: 0, y: 18, rows: [
    "..................................................KKK....",
    "................................................KKIITK...",
    "..............................................KKIIGGTK...",
    "...........................................KKKIIGGYYTK...",
    ".........................................KKIIIGGYYYYTK...",
    ".......................................KKIITGGYYYYYGTK...",
    "....................................KKKIIGGYYYYYYYYGTK...",
    "....K.............................KKIIIGGYYYYYYYYYGGTHK..",
    "...KHKK........................KKKIITGYYYYYYYYYYYYGGTHK..",
    "...KOHHKK....................KKIIIGGYYYYYYYYYYYYYGGGTHK..",
    "...KOTHHHKK................KKIITGGYYYYYYYYYYYYYYYGGGTTK..",
    "...KOOTHJHHKK...........KKKIITGYYYYYYYYYYYYYYYYYGGGGTTK..",
    "...KOOTHTTJHHKK.......KKIIITGYYYYYYYYYYYYYYYYYYGGGGGTTK..",
    "...KOOOTHTTTJHHKK...KKIITGYYYYYYYYYYYYYYYYYYYGGGGGGGTTK..",
    "..KHOOOTTHTTTTJHHKKKIITGYYYYYYYYYYYYYYYYYYYYGGGGGGGGTTK..",
    "..KHOOOOTTHTTTTTJHIITGYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGTTK..",
    "..KHOOOOTTHTTTTTTOTGYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGTTK..",
    "..KHOOOOOTTHTTTTOOTIIYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGTTK..",
    "..KJOOOOOTTHTTTOOOTIIYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGTTHK.",
    "..KJOOOOOOTHTTOOOOTIIIYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGTTHK.",
    "..KJOOOOOOTHTOOOOOTIIIYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGTTHK.",
    "..KJOOOOOOOHOOOOOOTIIIIYYYYYYYYYYYGGGGGGGGGGGGGGGGGGTTHK.",
    "..KJOOOOOOOHOOOOOOTIIIIGYYYYYYYYYGGGGGGGGGGGGGGGGGGGTTHK.",
    "..KJOOOOOOOHOOOOOOTIIIIGYYYYYYYGGGGGGGGGGGGGGGGGGGGGTTHK.",
    "..KJOOOOOOOHJOOOOOTIIIIGGYYYYYGGGGGGGGGGGGGGGGGGGGGGTTHK.",
    "..KOOOOOOOOHJOOOOOTIIIIGGYYYYGGGGGGGGGGGGGGGGGGGGGGGTTHK.",
    ".KHOOOOOOOOHJOOOOOTIIIIGGGYGGGGGGGGGGGGGGGGGGGGGGGGGTTTK.",
    ".KHOOOOOOOOHJOOOOOTIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTK.",
    ".KHOOOOOOOOHJOOOOOTIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTK.",
    ".KHOOOOOOOOHJOOOOOTIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTK.",
    ".KHOOOOOOOOHOJOOOOTGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTHK",
    ".KHOOOOOOOOHOJOOOJGGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTHK",
    ".KHOOOOOOOOHOJOOOTGGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOTTHK",
    ".KHOOOOOOOOHOJOOOTGGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGOOGTTTHK",
    ".KJOOOOOOOOHOJOOOTGGIIGGGGGGGGGGGGGGGGGGGGGGGGOOOGTTTTTHK",
    ".KJOOOOOOOOHOJOOOTGGIIGGGGGGGGGGGGGGGGGGGGGGOOGTTTTTTHHHK",
    ".KJOOOOOOOOTJJJOOTGGIIGGGGGGGGGGGGGGGGGGGOOOGTTTTTTHHHKK.",
    "KHJOOOOOOTTJHJJOOTGGIIGGGGGGGGGGGGGGGGGOOGTTTTTTHHHHKK...",
    "KHJOOOOOTJJJHJJOOTGGIGGGGGGGGGGGGGGGOOOTTTTTTHHHHKKK.....",
    "KHJOOOJTJJJJJHJOOTGGIGGGGGGGGGGGGOOOTTTTTTTHHHHKK........",
    "KHJOJTTJJJJJJHJOOTGGIGGGGGGGGGGOOGTTTTTTHHHHKKK..........",
    "KHJJTJJJJJJJJJHOOTGGIGGGGGGGOOOTTTTTTHHHHHKK.............",
    "KHHHJJJJJJJJJJHJOTGGIGGGGGOOTTTTTTTHHHHKKK...............",
    ".KHHHHJJJJJJJJJHOTGGGGGOOOTTTTTTHHHHHKK..................",
    "..KKHHHHJJJJJJJHOTGGGOOTTTTTTHHHHHKKK....................",
    "....KKHHHHJJJJJJHTGOOTTTTTTHHHHKKK.......................",
    "......KKHHHHJJJJHTTTTTTTHHHHHKK..........................",
    "........KKHHHHJJJTTTTHHHHHKKK............................",
    "..........KKHHHHJTTHHHHHKK...............................",
    "............KKHHHHHHHKKK.................................",
    "..............KKHHHKK....................................",
    "................KKK......................................"
  ] };
  const handle = { x: 20, y: 8, rows: [
    "............KKKKKKKKKK.........",
    "..........KKOOOOOOOOJJK........",
    "........KKOOOIIIIIIOOJJK.......",
    ".......KOOOIIOOOOOOOOOJJK......",
    "......KOOIIOJJHHHHHHOOOJHK.....",
    ".....KOIIOJJHHHHHHHHOOOJJK.....",
    "....KOIOJJHHHHKKKKKKHOOOJJK....",
    "....KOIOJHHHKK.....KHHOOOJHK...",
    "...KOIOJJHKK........KHOOOJHK...",
    "...KOIOJHHK..........KOOOJHK...",
    "..KOIOJJHK...........KOOOJJK...",
    "..KOIOJHHK...........KHOOOJHK..",
    "..KIOOJHK............KHOOOJHK..",
    "..KIOOJHK.............KOOOJHK..",
    "..KIOOJHK.............KOOOJHK..",
    "..KIOOJHK.............KOOOJHK..",
    "..KIOOJHK.............KOOOJJK..",
    "..KIOOJHK.............KHYYYGOK.",
    "..KIOOJHK.............KYYYYYGOK",
    "..KIOOJHK.............KYYYYGGOK",
    ".KOIOJJHK.............KGYYGGGOK",
    ".KOIOJHHK.............KGGGGGOHK",
    ".KOOOJHK..............KOOOOOHHK",
    ".KOOOJHK...............KHHHHHK.",
    ".KOOOJHK................KKKKK..",
    ".KOOOJHK.......................",
    ".KOYYGHK.......................",
    ".KYYYYGK.......................",
    "KYYYYGGOK......................",
    "KGYYGGOHK......................",
    "KGGGGOOHK......................",
    ".KOOOOHK.......................",
    "..KHHHK........................",
    "...KKK........................."
  ] };
  const clasp = { x: 26, y: 28, rows: [
    "........KKKKK.......",
    "......KKUUUUUKK.....",
    ".....KUUUUUUUUUK....",
    "....KUUUUUUUUUUUK...",
    "...KUUUUUUUUUUUUYK..",
    "..KUUUUUUUUUUUWYYYK.",
    "..KUUUUUUUUUUWYYYNK.",
    ".KUUUUUUUUUUWYYYNNVK",
    "KVUUUUUUUUUWUYYYNNVK",
    "KVUUWUUUUUUWYYYUNNVK",
    "KVUYYWUUUUWYYYUNNNVK",
    "KVUUYYWWUWYYYUUNNNVK",
    "KVUUUYYYWUYYYUNNNVVK",
    "KVNUUUYYYYYYUNNNVVVK",
    "KVVNUUUUYYYNNNNNVVK.",
    "KVVNNNUUNYNNNNVVVVK.",
    "KVVVNNNNNNNNNVVVVVK.",
    ".KVVVNNNNNNVVVVVVK..",
    "..KVVVVVVVVVVVVVK...",
    "..KVVVVVVVVVVVVVK...",
    "...KKVVVVVVVVVKK....",
    ".....KVVVVVVVK......",
    "......KKKKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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
    const age = (t+21)%48;
    const up = Math.min(1,Math.max(0,Math.min(age-6,43-age)/10));
    const swell = Math.min(1,Math.max(0,Math.min(age-11,40-age)/9));
    paint(back);
    paint(paper,0,Math.round(12*(1-up)));
    bag.rows.forEach((row,j)=>{
      const puff = Math.round(3*swell*Math.sin(Math.PI*j/bag.rows.length));
      const width = row.length+puff*2;
      for (let x=0;x<width;x++) {
        const c = row[Math.floor(x*row.length/width)];
        if (c!==".") dot(bag.x+x-puff,bag.y+j,c);
      }
    });
    paint(handle);
    paint(clasp,0,-Math.round(swell));
    if (age>20 && age<27) star(32,32,4-Math.abs(age-23),"W");
    return canvas;
  };
})();
return shoppingbag_iso;
}
]);
