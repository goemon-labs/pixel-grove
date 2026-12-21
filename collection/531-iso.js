window.pixelBatch("531-iso",[
function(){
const puppeteer_iso = (() => {
  // 人形つかい　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", s: "#f39964", t: "#ffdab3", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", Z: "#10959a", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", f: "#49266a"
  };
  const artist = { x: -3, y: -1, rows: [
    "..............KKKKKKKKK..........................",
    "...........KKKhhhhhhhhgKKK.......................",
    ".........KKhhhhhhhhhhhhhhgKK.....................",
    "........KhhhhhhhhhhhhhhhhhggK....................",
    "......KKhhhhhhhhhhiiiihhhhhggKK..................",
    ".....KhhhhhhhiiiiihhhhhhhhhgggfK.................",
    ".....KhhhhhiihhhhhhhhhhhhhhgggfK.................",
    "....KhhhhiihhhhhhhhhhhhhhhhgggffKKKK.............",
    "...KhhhhhhhhhhhhhhhhhhhhhhggggfffgggKK...........",
    "...KhhhhhhhhhhhhhhhhhhhhhhggggfffgggggK..........",
    "...KhhhhhhhhhhhhhhhhhhhhhggggffGGggggggK.........",
    "...KhhhhhhhhhhhhhhhhhhhhgggggGGGGGgggggfK........",
    "...KhhGGYYGhhhhhhhhhhhgggggGGGGGGggggggfK........",
    "...KgGGYYYYGhhhhhhhhhggggGGGGGGffgggggfffKKKK....",
    "...KggYYYYGGOhhhhhgGGGGGGGGGGffffggggfffKIItEK...",
    "..KgggGYYGGOOGGGGGGGGGGGGGGfffffgggfffffKIIItsK..",
    ".KggggGGGGGOHGGGGGGGGGGGGffffffggffffffKIIIIttHK.",
    ".KggggfGGGGHGGGGGGGffffffffffffffffffKKIIIItttsMK",
    ".KgggggGGGGfffffffffffffffffffffffffHsKIIItttsHMK",
    ".KfgggGGGGffffffffffffffffffffffffHHHHKtttttssHMK",
    "..KffOGGGGgfffffffffffffffffffffttttHHHKttsssHHMK",
    "..KfOYOGGfffffffffffffffffffftttttKKssHKsssHHHEMK",
    "...KOYOGfffffffffffffffffttttttttKKWKsHKRHHHEEMMK",
    "..KOYYOOffffffffffffttKKKttttttttKKKKsHKRRRREEMK.",
    ".KOOYYYOJtttttssHHHttKKWWKtttttttKZZKHHKRRREEMMK.",
    ".KOYYYYOOtttttssHHtttKKWWKtttttttsKKsHHKRRREEMK..",
    "KOOYYYYOOttttsssHHtttKKKKKttttttssssHHHKRREEMMK..",
    "KOYYYYYOOOttsssHHttttKZZZKtttttssssHHHKRRREEMK...",
    "KOOOOOOOOOssssHHttttttKKKtttttssssHHHHKRREEMMK...",
    "KOOOOOKKHssssHHHPPPPPtttttttssHHsHHHHKRRREEMK....",
    ".KKKKKKKhHHHHHHsPPPPPttttsssHHssHHHHKRRREEMMK....",
    ".....KRPKhHHHHHHssssssssssssssHHHHHKRRREEMMK.....",
    ".....KRPPKhhHHHHHHsssssssssHHHHHHHKRREEEMMK......",
    ".....KRPPPKhhhhhhhhHHHHHHHHHHHHHKKREEEMMMK.......",
    ".....KRRPPPKKhhhhhhhhhHHHHHHHhKKEEEEMMMMK........",
    ".....KMRPPPPPKKhhhhhhhhhhhhhKKEEEMMMMMKK.........",
    ".....KMRRPPPPPPKKKhhhhhhhKKKMMMMMMMMKK...........",
    "......KMRPPPPPIIIIKKKKKKKYYMMMMMMMKK.............",
    "......KMRRPPPPIIIssIttsRRYYGREEMMMK..............",
    "......KMMRPPPtIIIIIssssHRRRGREEMMMMK.............",
    "......KMMRRPPtIIIItttssHRRRGREEEMMMK.............",
    "......KMMMRRPttttttttssHRRYYRREEMMMMK............",
    ".....KMMMMMRRRtttttsssHRRRYYGREEEMMMK............",
    ".....KMMEEMMRRsssssssHHRRRRRGREEEMMMMK...........",
    "....KMMMEEMMMMMssssHHHRRRRRRGEEEEEMMMK...........",
    "....KMMMEEEEMMMMHHHHHRRRREGGEEEEEEMMMMK..........",
    "....KMMEEEEEEEEEEEEERREEGGEEEEEEEMMMMMK..........",
    "...KMMMEEEEEEEEEEEEEEEEGEEEEEEEMMMMMMK...........",
    "...KMMMMMMMEEEEEEEEEEEEEEEEEEMMMMMMKK............",
    "....KKMMMMMMMMMMMMMMEEEEEEEMMMMMMKKK.............",
    "......KKKKMMMMMMMMMMMMMMMMMMMMMKKTJHK............",
    ".........KKKKKMMMMMMMMMMMMMMMKKJJJHHK............",
    ".........KgggOKKKKKKKKKKKKKKKJJJJHHHDK...........",
    ".........KOOOOOTTOJJHKKJJJJJJJJJHHHDK............",
    "........KOOOOOOOOTTTJHKHJJJJJHHHHDDDK............",
    "........KOOOOOOOOJJJHHKKHHHHHHHDDDDK.............",
    ".......KJJOOOOOJJJJHHHDKKKKDDDDDKKK..............",
    "........KJJJJJJJJJHHHDK....KKKKK.................",
    "........KHJJJJJHHHHDDDK..........................",
    ".........KHHHHHHHDDDDK...........................",
    "..........KKKDDDDDKKK............................",
    ".............KKKKK..............................."
  ] };
  const control = { x: 38, y: 8, rows: [
    ".................KKK...",
    "...............KKHJHK..",
    ".KKKK.........KHJJHHK..",
    "KHIIHKK.....KKHJHHHHK..",
    "KHHHIIHKK..KHJJHHHHK...",
    "KHHHHHIIHKKHJHHHHKK....",
    ".KKHHHHHIIHJHHHHK......",
    "...KKHHHHJIIIHKK.......",
    ".....KKHJHHHHIIHKK.....",
    "....KHJJHHHHHHHIIHKK...",
    "..KKHJHHHHKKHHHHHIIHKK.",
    ".KHJJHHHHK..KKHHHHHJJHK",
    "KHJHHHHKK.....KKHHHHHHK",
    "KHHHHHK.........KKHHHHK",
    "KHHHKK............KKKK.",
    ".KKK..................."
  ] };
  const doll = { x: 40, y: 27, rows: [
    ".....KKKKKKK.....",
    "....KIIIIIOOK....",
    "...KIIIIIIIOOK...",
    "..KIIIIIIIIOOJK..",
    ".KIIIIIIIIIOOOJK.",
    ".KIIIIIIIIOOOWqK.",
    "KOIIIIqWqOOOOqqHK",
    "KOOIIIqqqOOOOqqHK",
    "KOOOOOqqqOOOJqqHK",
    ".KOOOOqqqOJJJJHK.",
    ".KJOOOOOOJJJJHHK.",
    "..KJJJJJJJKKKHK..",
    "...KJJJJJHHHHK...",
    "....KHHHHHHHK....",
    "...KOOOOOOOJJK...",
    "...KOOOOOOOJJK...",
    "...KOOOOOOJJJK...",
    "...KOOOOOJJJHK...",
    "...KOOOOJJJJHK...",
    "...KJJJJJJJHHK...",
    "...KJJJJJJHHHK...",
    "....KJJJJHHHK....",
    ".....KHHHHHK.....",
    "......KHHHK......",
    ".......KKK......."
  ] };
  const arm = { x: 35, y: 40, rows: [
    ".........KKKK..",
    ".......KKJJJJK.",
    "....KKKJJOOJJK.",
    "..KKJJJOOJJJJHK",
    ".KIIIOOJJJJHHK.",
    "KIIIIJJJJHHHK..",
    "KIIIJJHHHHKK...",
    "KJJJJHHHKK.....",
    ".KHHHKKK.......",
    "..KKK.........."
  ] };
  const far = { x: 48, y: 36, rows: [
    "........KKK..",
    "......KKIIIK.",
    "....KKJIIIIJK",
    "..KKJJOIIIJJK",
    ".KJJOOJJJJJHK",
    ".KOOJJJJHHHK.",
    "KHJJJJHHHKK..",
    ".KHHHHHKK....",
    "..KHHKK......",
    "...KK........"
  ] };
  const leftLeg = { x: 41, y: 45, rows: [
    "....KKK..",
    "...KJJJK.",
    "...KOJJK.",
    "..KHOJJHK",
    "..KJOJJHK",
    "..KOJJJHK",
    ".KHOJJHK.",
    ".KHOJJHK.",
    ".KJOJJHK.",
    ".KOJJJHK.",
    "KHIIIHK..",
    "KIIIIJK..",
    "KIIIJJK..",
    "KJJJJHK..",
    ".KHHHK...",
    "..KKK...."
  ] };
  const rightLeg = { x: 48, y: 44, rows: [
    "..KKK.....",
    ".KJJJK....",
    ".KOJJK....",
    "KHOJJJK...",
    "KHJOJJK...",
    ".KHOJJJK..",
    ".KHJOJJK..",
    "..KHOJJHK.",
    "..KHOJJJK.",
    "..KHJIIIK.",
    "...KIIIIJK",
    "...KIIIJJK",
    "...KJJJJHK",
    "....KHHHK.",
    ".....KKK.."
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
    const t = frame % 60;
    const a=t*Math.PI/30;
    const bow=Math.max(0,Math.min(1,(t-33)/9,(57-t)/8));
    const wave=Math.sin(3*a)*(1-bow);
    const y=Math.round(1.7*wave),x=Math.round(3*bow);
    const deg=180/Math.PI;
    paint(artist,2,0);
    line("B",41,20,38+x,46+y-Math.round(6*wave));
    line("B",48,16,49+2*x,31+y);
    line("B",57,19+Math.round(2.5*wave),57+x,39+y-Math.round(4*wave));
    turn(control,39,17,.15*wave*deg,0,0,true);
    turn(far,51,42,-.72*wave*deg,x,y,true);
    turn(rightLeg,51,47,-.57*wave*deg,0,y,true);
    turn(leftLeg,46,48,.39*wave*deg,0,y,true);
    turn(doll,48,47,.48*bow*deg,0,y,true);
    turn(arm,46,43,.85*wave*deg,x,y,true);
    return canvas;
  };
})();
return puppeteer_iso;
},
function(){
const cinderhound_iso = (() => {
  // 炭火の番犬　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", o: "#ff6b22"
  };
  const body = { x: 6, y: 8, rows: [
    ".....KKK.............................................",
    "....KDDDK............................................",
    "...KBBBDDK...........................................",
    "...KBBBDDK...........................................",
    "..KBBBBDDqK..........................................",
    "..KBBBBDDqK..........................................",
    ".KqBBBDDqK...........................................",
    ".KBBBBDDqK...........................................",
    ".KBBBBDDqK...........................................",
    "KqBBBDDqK............................................",
    "KqBBBDDqK............................................",
    "KqBBBBDDK............................................",
    "KqBBBBDDK............................................",
    ".KqBBBDDqK....KKKKKKKKK..............................",
    ".KqBBBDDqK.KKKDBBBDDDDDKKK...........................",
    ".KqBBBBDDKKBBBBBBBBBBBDDDDKK.........................",
    ".KqBBBBDDBBBBBBBBBBBBBBDDDDDKK.......................",
    "..KqBBBBBBBBBBBBBBBBHHHHHDDDDDK......................",
    "..KqBBBBBBBBBBBBBBHHGGGGGGGDDDDK.....................",
    "..KqBBBBBBBBBBBBBBHGGGGGGGGGGDDDK....................",
    "...KDBBDDDDDBBBBBHHGGGGYGGGGGGHDqK...................",
    "...KDBBBBBBDDBBBBHHGGGGGYGGGGGGHDK...................",
    "..KDDBBBBBBDDEEBBHHGGGGGYGGGGGGGGqK..................",
    "..KDDBBBBBBERRoEEHHGGGGGGYGGGGGGGGK..................",
    "..KDDBBBBRRRDqBooHHGGGGGGYGGGGGGGGHK.................",
    "..KDBBBRRBBDDqDDRDHGGGGGGGYGGGGGGGGHKKKK.............",
    "..KDBBBBBBBDDqDDRDHHGGGGGGYGGGGGGGGGHDDDKK...........",
    "..KBBBBBBBDDqDDDDRDHGGGGGGGYYGGGGGGGGBBDDDKK.........",
    "..KBBBBBBBDDqDDDDRDHHGGGGGGGGYGGGGGGGHBBBDDDKK.......",
    ".KBBBBBBBDDqDDDDDRDDHHGGGGGGGGGGGGGGGGBBBBBDDDKK.....",
    ".KBBBBBBBDDqDDDDDDGRHHHGGGGGGGGGGGGGGGHBBBBBBDDDKK...",
    "KqBBBBBBBBDDDDDDDDDDRHHGGGGGGGGGGGGGGGHBBBBBBBBDDDK..",
    "KqBBBBBBBBBBDDDDDDDqKqHHGGGGGGGGGGGGGGHHBBBBBBBBBDDK.",
    "KqBBBBBBBBBBDDqqqqqqqKqHHHGGGGGGYYGGGGHHBBBBBBBBBDDK.",
    "KqBBBBBBBBBBDDqqqqqqqKqBHHHGGGYYYYYGOGHHBBBBBBBBBDDqK",
    ".KqDBBBBBBBBDDqKKKKKKKKqBHHHGGYYYYYGGGHHKBBBBBBBBDDqK",
    ".KqqqDBBBBBBDDqK.....KKqqBHHHGYYYYGGOHHHDKDBBBBBBDDqK",
    "..KKqqqDDDDDDqK.......KKqqBBHGYYYGGGOHHDDKqqDDDDDDqK.",
    "....KKqqqqqqqqK........KKqBBBGGGGGGOOHHDDqKqqqqqqqqK.",
    "......KKqqqqKK..........KKqBBBGGGOOOHBBDDqKKKqqqqKK..",
    "........KKKK............KKqqBBHOOOHHHBBDDqKK.KKKK....",
    ".........................KKqqDDBHHHBDBDDqKK..........",
    "..........................KKqqqqDDDDDDDqqKK..........",
    "...........................KKKqqqqqqDqqqKK...........",
    "............................KKKKKqqqqqKKK............",
    "..............................KKKKKKKKKK.............",
    ".................................KKKKK..............."
  ] };
  const ear = { x: 21, y: 4, rows: [
    ".KKK.................",
    "KqqqKKKK.............",
    "KqBBqqqqKKK..........",
    "KqBBBBqqqqqK.........",
    "KqBBBBBBBqqqK........",
    ".KqBBBBBBBBqK........",
    ".KqBBMBBBBBBqK.......",
    ".KqBBBMMBBBBqqK......",
    ".KqBBBMMMMBBBqK......",
    ".KqBBBBMMMMMBqqK.....",
    ".KqqBBBMRMMMMBqqK....",
    ".KqqBBBBMRMMMBBqqK...",
    ".KqqBBBBMRMMMMBqqK...",
    "..KqqBBBBMRMMMBBqqK..",
    "..KqqqBBBMRMMMMBqqqK.",
    "..KqqqqBBBMRMMMBBqqK.",
    "..KqqqqqBBMMMMMMqqqqK",
    "...KqqqqBBBMMMMMqqqK.",
    "....KqqqqBBMMMqqqqK..",
    ".....KKqqqBBBqqqKK...",
    ".......KqqqBqqqK.....",
    "........KqqqqqK......",
    ".........KKqKK.......",
    "...........K........."
  ] };
  const far = { x: 42, y: 4, rows: [
    ".............K.",
    "...........KKqK",
    ".........KKqqqK",
    ".......KKqqqBqK",
    "......KqqqqBBqK",
    ".....KqqqBBBBqK",
    ".....KqqBBBBqqK",
    "....KqqBBBEBqqK",
    "....KqqBBBEBqqK",
    "...KqqBBBEEBqqK",
    "...KqqBBBEEqqqK",
    "...KqqBBBEEqqqK",
    "..KqqqBBEEEqqqK",
    "..KqqBBBEEEqqqK",
    "..KqqBBEEEqqqqK",
    ".KqqqqqEBBqqqqK",
    ".KqqqqqqqqqqqK.",
    "KqqqqqqqqqqqK..",
    "KqqqqqqqqqqK...",
    ".KKqqqqqqqK....",
    "...KKKKqqK.....",
    ".......KK......"
  ] };
  const head = { x: 25, y: 16, rows: [
    "............KKKKKKKKKKK............",
    "..........KKBBBBBBRDDDDKK..........",
    "........KKBBBBBBBRBBBDDDDKK........",
    "......KKBBBBBBBBBRBBBBDDDDDKK......",
    ".....KBBBBBBBBBBRBBBBBDDDDDDDK.....",
    "....KBBBBBBBBBBRoBBBBBBDDDDDDDK....",
    "...KBBBBBBBBBBBBRooBBBBDDDDDDDDK...",
    "...KBBBBBBBBBBBBBBRRBBDDDDDDDDDqK..",
    "..KBBBBBBBBBBBBBBBBRBBDDDDDDDDqqK..",
    ".KDBqqBBBBBBBBBBBBBBRBDDDDDDDqqRqK.",
    ".KDBqqqqqBBBBBBBBBBBRDDDDDDqqqRRqK.",
    ".KDBqqRRqqqqBBBBBBBBRDDDDDqqqRYRqK.",
    "KDDBBqqRRRqqqqBBBBBDDDDDDqqRRYYRqqK",
    "KDDDBqqRYYYRRqqBBBDDDDDDqqRRYYYqqqK",
    "KDDDDqqqRYYYYYRqDDDDDDDDqRRYYYYqqqK",
    "KDDDDqqqRYYYYYRRqDDDDDDDDqqqRRRqqqK",
    "KDDDDqqqqRYYYYYRqqDBBBBBBDqqqqqqqqK",
    ".KDDDDqqqRRRYYYRBBBBBBKKKBDDDqqqqK.",
    ".KDDDDqqqqqqqRRBBBBBKKAAAKKDDDqqqK.",
    ".KDDDDqqqqqqqqBBBBBKKKKKKKKKDDDqqK.",
    "..KDDDDDqqqqqBBBBBBKKKKKKKKKDDDqK..",
    "...KDDDDDDqqqBBBBBBKKKKKKKKKDDDqK..",
    "...KDDDDDDDDDDBBBBBBKKKKKKKDDKqqK..",
    "....KDDDDDDDDDDBBKKBBBKKKKDKKqqqK..",
    ".....KqDDDDDDDDDDDDWWWDDDDKDqqqqK..",
    "......KKqqDDDDDDDDDDWDDDDDqqqqqK...",
    "........KKqqqqqDDDDDDDDDqqqqqqK....",
    "..........KKqqqqqqqqqqqqqqqqqK.....",
    "............KKKKKKKqqqqqqqKKK......",
    "...................KKKKKKK........."
  ] };
  const flame = { x: -1, y: 0, rows: [
    ".........M............",
    "........MMM...........",
    "........MMMM..........",
    ".......MMMMM..........",
    ".......MMMRMM.........",
    ".......MMMRMM...M.....",
    "...M...MMRRRMM.MMM....",
    "..MMM.MMMRRRMMMMMM....",
    "..MMMMMMMRRRMMMMMMM...",
    ".MMRMMMMRRoRRMMMRMM...",
    ".MMRRMMMRRooRMMRRMMM..",
    ".MMRRMMRRRooRMMRRRMM..",
    ".MMRRRMRRooooRRRRRMM..",
    "MMMRRRMRRoGooRRRoRMMM.",
    "MMMRRRRRRGGooooooRRMM.",
    ".MMRRRRRRGGGoooooRRMMM",
    ".MMRooRRGGGGoooGooRMMM",
    "..MRRoooGGYYGGGGooRRMM",
    "..MMRRoGGGYYGGGGooRRM.",
    "...MMMRoGGYYGGGoooRMM.",
    "...MMMMRGGGGGGGoRRMM..",
    "....MMMMRGGGGGGRMMMM..",
    ".....MMMMMRRRMMMMMM...",
    ".......MMMMMMMMMM.....",
    ".........MMMM........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 17, 1, 1);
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
    const t = frame % 48;
    const a=t*Math.PI/24;
    const perk=Math.max(0,Math.min(1,(t-5)/7,(38-t)/10));
    paint(body);
    turn(far,47,21,.95*(1-perk)*180/Math.PI,-2,0,true);
    turn(ear,33,22,-.94*(1-perk)*180/Math.PI,0,0,true);
    paint(head,0,Math.round(1-2*perk));
    each(flame,(x,y,c,i,j)=>dot(x+3+Math.round((22-y)*.2*Math.sin(a*3+j*.14)),y-8+Math.round(Math.cos(5*a)),c));
    if(perk&&t%12<8){
      const age=t%12;
      disc("G",18+Math.round(age/2),4-age,1);
    }
    return canvas;
  };
})();
return cinderhound_iso;
},
function(){
const mantis_iso = (() => {
  // お祈りカマキリ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", q: "#363047",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Z: "#10959a"
  };
  const insect = { x: -1, y: 14, rows: [
    "..................................KKK.......................",
    ".................................KNNNK......................",
    "................................KUUUNNK................K....",
    "...............................KUUUUUNNK..............KVK...",
    "..............................KVUUUUUNNVK............KVVK...",
    ".KKKKKKK..............K.......KUUUUUUNNVK..........KKVUVVK..",
    "KUUUUUUUKKKKKKKK.....KNK.....KVUUUUUUNNVK.........KNVUUVVK..",
    "KVUUUUUUUUUUUUUUKK..KNNNK....KUUUUUUNNVVK........KVVUUUVVK..",
    ".KVVULLLUUUUUUUUUUK.KNNNK...KUULUUUUNNVK.........KVUULUUVK..",
    ".KVVNNUULLLLLLUUUUUKKNNNK..KVULUUUUNKKKK........KVVUULUUVVK.",
    "..KVVNNNUUUUUULLLUUUUKNNK..KUULUUUNKNNNKK.......KVUULUUUVVK.",
    "..KVVVNNNNUUUUUUULLUUUKKK.KVULUUUUKVNNNNNK......KVUULUUVVVK.",
    "...KVVVNNNNNUUUUUUULUUUUK.KUULUUUNKVNNNNNNK....KVVULUUVVVVK.",
    "...KVVVVNNNNNNUUUUUULLUUUKVULUUUUNKVVNNNNNNKK..KVUULUUVKKVVK",
    "....KVVVNNNNNNNUUUUUUULUUVUULUUUNNVKVVVNNNNNNK.KVULUUVVKKVVK",
    "....KVVVVNNNNNNNNUUUUUULLVULUUUUNNVKKVVVNNNNNNKVVULUVVVK.KVK",
    ".....KVVVVNNNNNNNNNUUUUUUUULUUUNNVVKNKKVVNNNNNNVUUUVVVK...K.",
    "......KVVVVNNNNNNNNNNUUUVULUUUUNNVKNNNVKVVVNNNNVUUVVVVK.....",
    ".......KVVVVNNNNNNNNNNNUUULUUUNNVVKVVVVNKVVVNNNVUUVVVVK.....",
    "........KKVVVVVNNNNNNNNVULUUUUNNVKVVKKKNNKKVVNNUUVVVVK......",
    ".........KKVVVVVVVVVNNNUULUUUNNVVKKK..KVNNNKVVVUVVVVVK......",
    ".........KNKKKVVVVVVVVVULUUUUNNVK.....KVNNNKKVVVVVVKK.......",
    ".........KNNNKKKKKVVVVVUUUUUNNVVK......KVNNNKKKVVVK.........",
    ".........KNNNKNNNNKKKKVVUUUNNVVKK......KVNNNK..KKK..........",
    ".........KNNNKNNNNNNNNKVVNNNVVKK........KNNNK...............",
    ".........KNNNKVNNNNNNNKKVVVVVKK.........KVNNNK..............",
    ".........KNNNKVVVVNNNNKNKVVVK...........KVNNNK..............",
    ".........KNNNKKKKVVVVVKVNKKK.............KNNNKK.............",
    ".........KNNNK...KKKKKKVNNNK.............KVNNNNKKKK.........",
    "........KNNNVK.........KNNNK.............KVNNNNNNNNK........",
    "........KNNNVK.........KVNNNK.............KVNNNNNNNNK.......",
    "........KNNNK..........KVNNNK.............KVVVVNNNNVK.......",
    "........KNNNNKKKK.......KVNNNK.............KKKVVVVVVK.......",
    "........KNNNNNNNNK......KVNNNK................KKKKKK........",
    "........KVNNNNNNNNK......KNNNK..............................",
    "........KVVVVNNNNVK......KVNNNK.............................",
    ".........KKKVVVVVVK......KVNNNK.............................",
    "............KKKKKK........KNNNKK............................",
    "..........................KVNNNNKKKK........................",
    "..........................KVNNNNNNNNK.......................",
    "...........................KVNNNNNNNNK......................",
    "...........................KVVVVNNNNVK......................",
    "............................KKKVVVVVVK......................",
    "...............................KKKKKK......................."
  ] };
  const face = { x: 18, y: 0, rows: [
    "..................................K..",
    "................................KKDK.",
    "..KK..........................KKDDDDK",
    ".KDDKKK.....................KKDDDDDK.",
    "KDDDDDDKK..................KDDDDDDK..",
    ".KDDDDDDDK................KDDDDDKK...",
    "..KKDDDDDDK..............KDDDDKK.....",
    "....KKKDDDDK............KDDDKK.......",
    ".......KKDDDK...........KDDDK........",
    "........KDDDK.........KKUUUKK........",
    ".....KKKKUDDDK.......KUUUUUUUK.......",
    "....KULLLLUUUUK.....KUUUUUUUUUK......",
    "...KLLLLLLLUUUUKKKKKUUUUUUUUUUNK.....",
    "..KLWWWLLLLUUUUUVVVUUUUUUUUUUUNK.....",
    ".KULWWWLLLLUUUUUNUUUUUUUUUqqUUNVK....",
    ".KLLLLLLLLLUUUUUNLLUUUUUUqqWqNNVK....",
    "KULLLLLLLLUqqqUUNVLUUUUUUqqqqNNVK....",
    "KUULLLLLLUqqWWqUNVLUUUUUUqZZqNNVK....",
    "KUUUUUUUUUqqWWqNNVLNUUUUUUqqNNVVK....",
    "KUUUUUUUUUqqqqqNNVLLUUUUUUNNNVVK.....",
    "KUUUUUUUUUqZZZqNVVLLNNNNNNNNVVVK.....",
    ".KUUUUUUUUUqqqNVVULLLNNNNNNVVVK......",
    ".KNUUUUUUUUNNNVVVUULUUVVVVVVVK.......",
    "..KNUUUUUNNNNVVVNNUUUNUVVVVKK........",
    "...KNNNNNNNVVVVVVUNNNUVVVKK..........",
    "....KVVVVVVVVVVVVVUUUVVVK............",
    ".....KKKKVKKKVVVVVVUVVVK.............",
    ".........K...KKKVVVVVKK..............",
    "................KKVVK................",
    "..................KK................."
  ] };
  const arm = { x: 26, y: 20, rows: [
    "..................K......",
    ".................KVK.....",
    "................KVVVK....",
    "................KVUVK....",
    "...............KVUUUVK...",
    "...............KVUUUVVK..",
    "...K..........KVUULUUVK..",
    ".KKNKK.......KVUULLUUVVK.",
    "KVUNNVK......KVULLUUUUVK.",
    "KUULNNVK....KVUULLUUUUVVK",
    "KVUULNNVK...KVULLLUVVVVVK",
    "KVVUULNNK...KVULLLUVVVVK.",
    "KVVUULNNVK..KVULLUUVVVVK.",
    ".KVVUULNNVKKVUULLUVKVVVK.",
    "..KVVUULNNVKVULLLUVKVVVK.",
    "..KVVVUULNNKVULLUUVKKVK..",
    "...KVVUULNNVVULLUVVKKVK..",
    "....KVVUULNNVLLUUVK..K...",
    ".....KVVUUUNVLUUUVK......",
    ".....KVVVUUVUUUUVVK......",
    "......KVVUUVUUUUVVK......",
    ".......KVVUVUUUUVK.......",
    "........KVVVUUUVVK.......",
    "........KVVVVUUVVK.......",
    ".........KVVVVVVK........",
    "..........KVVVVVK........",
    "...........KKKKK........."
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
    const t = frame % 48;
    const a=t*Math.PI/24;
    const strike=Math.max(0,Math.min(1,(t-19)/3,(32-t)/7));
    paint(insect);
    turn(face,35,21,.17*Math.sin(a)*180/Math.PI,0,0,true);
    if(strike){
      for(let j=0;j<2;j++){
        for(let i=0;i<=Math.round(8*strike);i++)disc(j?"U":"V",29+i,32+Math.round(i*.65),3-j);
      }
    }
    turn(arm,29,30,-.86*strike*180/Math.PI,Math.round(8*strike),Math.round(5*strike)+3,true);
    return canvas;
  };
})();
return mantis_iso;
},
function(){
const frostglaive_iso = (() => {
  // 氷月の薙刀　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };
  const pole = { x: 0, y: -1, rows: [
    "............................................................K..",
    "...........................................................KKK.",
    ".........................................................KKKaKK",
    "........................................................KKKaaKK",
    ".......................................................KKaadaKK",
    ".....................................................KKKaaddKK.",
    "....................................................KKKaaddaKK.",
    "...................................................KKaaaddWaKK.",
    ".................................................KKKaaadddWaKK.",
    "...............................................KKKKaaadddWaaKK.",
    ".............................................KKKKaaaaddddWaKK..",
    "...........................................KKKKaaaaccdddWWaKK..",
    ".........................................KKKKaaaacccddddWWaKK..",
    ".......................................KKKKaaaaccccddddWWaaKK..",
    ".....................................KKKKaaacccccddddddWWaaKK..",
    "....................................KKKaaaccccccdnddddWWWaKK...",
    "...................................KKaaacccccccnnWdddWWWWaKK...",
    "..................................KKaacccccccnnWWdddWWWWaaKK...",
    ".................................KKaaccccccnndWddddWWWWWaKK....",
    "................................KKaacccccnndWWddddWWWWWaKK.....",
    ".......................KKK.....KKaaccccnncdWddddddWWWWaaKK.....",
    "......................KKKKK...KKaaccccnccddddddddWWWWaaKK......",
    ".....................KKYYGKK.KKaacccnncdddddddddWWWWWaKK.......",
    "....................KKYYYYGKKKKacccncddddddddddWWWWWaKK........",
    "...................KKGYYYGGHKKacccndddddddddddWWWWWaaKK........",
    "...................KKGYYGGOHKaccnnddddddddddWWWWWWaaKK.........",
    "...................KKOGGGOOHKccnddddddddddWWWWWWWaaKK..........",
    "....................KKOOOOHOOKKKKKKdddddWWWWWWWWaaKK...........",
    ".....................KKHHHGGOOYYYGGKKdWWWWWWWWaaaKK............",
    "......................KKHHGGYYYnndGGOKWWWWWWWaaKKK.............",
    ".......................KKHHYYannnndGGOKWWWWnaaKKK..............",
    "........................KKHYYnnnnddcGOKWWWnaaKK................",
    "......................KKKKGYadnnddcbGOHKnaaKKK.................",
    ".....................KHHHKGYYddddccbOOHKaaKKK..................",
    ".....................KHGYKGGGaccccbaaOHKKKK....................",
    ".....................KHHGYKGGGabbbaaOHKKKK.....................",
    "....................KbbHHGKOOOOaaaaaHHOKKK.....................",
    ".................KKKbbbcHHGKHOOOOHHHHGOOKKK....................",
    "................KHHHBBBDbHHGKKHHHHHHGGGYYGKK...................",
    "................KHGYHBBDDbHHGHKKKKKHHGYYYYGKK..................",
    "................KHHGYHBDDDaHHGHHKKKKHGYYYGGHKK.................",
    "...............KbBHHGYHDDDaaHHGHK..KKGYYGGOHKK.................",
    "..............KbBBBHHGYHDDaaKHHHK..KKOGGGOOHKK.................",
    ".............KbBBBBBHHGHHaaK.KKK....KKOOOOHKK..................",
    "...........KKbBBBBBDDHHGHHK..........KKHHHKK...................",
    "........KKKabBBBBBDDDDHHGHHK..........KKKKK....................",
    ".......KHHHBBBBBBDDDDDaHHGHK...........KKK.....................",
    ".......KHGYHBBBBDDDDDaaKHHHK...................................",
    ".......KHHGYHBBDDDDDaaK.KKK....................................",
    "......KbBHHGYHDDDDDaaK.........................................",
    "...KKKbBBBHHGYHDDDaaK..........................................",
    "..KHHHBBBBBHHGHHDaaK...........................................",
    "..KHGYHBBBDDHHGHHaK............................................",
    "..KYYYGGBDDDDHHGHHK............................................",
    ".KYYYYYGGDDDDaHHGHK............................................",
    "KYYYYYYGGODDaaKHHHK............................................",
    "KYYYYYGGGOHaaK.KKK.............................................",
    "KGYYYGGGOOHHK..................................................",
    "KGGGGGGOOHGHHK.................................................",
    "KOGGGGOOHHHGHK.................................................",
    ".KOOOOOHHKHHHK.................................................",
    "..KHHHHHK.KKK..................................................",
    "...KKKKK......................................................."
  ] };
  const shard = { x: -14, y: -8, rows: [
    "aaa..............",
    ".addaaaa.........",
    "..aWWdddaaa......",
    "...adWWWddaa.....",
    "....adnnWWdaa....",
    ".....adnnnndaa...",
    ".....addnnnnnd...",
    "......adddddddd..",
    ".......adddddddd.",
    "........addddaaaa",
    ".........aaaa...."
  ] };
  const snow = { x: -2, y: -2, rows: [
    "..W..",
    ".nWn.",
    "nWWWn",
    ".nWn.",
    "..W.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const k=(t+25)%60;
    for(let i=0;i<3;i++){
      const out=Math.max(0,Math.min(1,(k-4-5*i)/8,(55-k-4*i)/7));
      if(out)turn(shard,0,0,.17*(i+1)*180/Math.PI,43+4*i-Math.round(7*out),27-5*i-Math.round(6*out));
    }
    paint(pole);
    if(k>=17&&k<32)star(49,21,2,"W");
    for(let j=0;j<3;j++){
      const age=k-22-5*j;
      if(age>=0&&age<16){
        const x=55+Math.round(3*Math.sin(.34*age+j));
        paint(snow,x,6+2*age);
      }
    }
    return canvas;
  };
})();
return frostglaive_iso;
},
function(){
const tiramisu_iso = (() => {
  // ティラミスのグラス　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const cup = { x: 0, y: 8, rows: [
    ".........................KK........................",
    ".......................KKKKK.......................",
    ".....................KKKKVVKK......................",
    "...................KKKKVVVVKK......................",
    "..................KKKVVVVUVKK......................",
    ".....KKKKKKKK....KKVVVVUUUVKK......................",
    "....KKKKKKKKKK...KKVVVUULUVKKKK....................",
    "...KKVVVVVVVVKKKKKKVUUULUVVKWWWKKKKKK..............",
    "....KKNNNNVVVVKWWWKUUUULUVVKIIIIWWWWWKKK...........",
    "....KKVNUNNNNNVKKKVUUULUVVKHHHHHHIIIWWWWKK.........",
    ".....KKVNUNNNNNVVKVUULUVVKJJJJJJJJHHHIIWWWKK.......",
    ".....KKVNNUUNNNVVVVUULVVKJJJJJJJJJJJJJHIIWWWK......",
    "....KKWKVNNNUNNNVVUULUVKTTJJJJJJJJJJJJJJHIIWWKK....",
    "...KWWWKVVNNNUNNVVULUVVKJJTTTTTJJJJJJJJJJJHIWWWK...",
    "..KWWIIHKVVVNNUUNVULVVKJJJJJHHJJJJJJJJJJJJJHIIWWK..",
    ".KWWWIHJKVVVVVNNUVLVVKJJJJJJJJJJJJJJJJJJJJJJHIWWWK.",
    ".KWWIHJJJKKVVVVVNUVVKJJJJJJJJJJJJJJJJJJJJJJJJHIWWK.",
    "KWWIHJJJJJJKKVVVVVVKJJJJJJJJJJJJJJHHJJJJJJJJJJHIWWK",
    "KWWIHJJJJJJJHHKKVVKJJJJJJJHHJJJJJJJJJJJJJJJJJJHIWWK",
    "KWWIHJJJJJJJJJJJKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIWWK",
    "KWWIHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIWWK",
    "KWWIHJJJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIWWK",
    "KWWIHHJJJJJJJJJJJJJHHJJJJJJJJJJJJJJJJJJJJJJJJHHIWWK",
    "KSWIHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJJJJJHHHIWWK",
    "KASWIHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHIWWSK",
    "KASWWIHHHJJJJJJJJJHHJJJJJJJJJJJJJJJJJJJJJJHHHIWWWSK",
    "KAASWIIHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHIIWWSBK",
    "KAASWWWIHHHHHJJJJJJJJJJJJJJJJJHHJJJJJJHHHHHIWWWSSBK",
    "KAAASCWWIIHHHHHHHJJJJJJJJJJJJJJJJJHHHHHHHIIWWSSSBBK",
    "KAAASWCWWWIIHHHHHHHHHHHHHHHHHHHHHHHHHHHIIWWWSSSBBBK",
    "KAAAWSSCCWWWIIHHHHHHHHHHHHHHHHHHHHHHHIIWWWSSSJABBBK",
    "KAAAWWWSSCCWWWWIIIHHHHHHHHHHHHHHHIIIWWWWASSSJJABBBK",
    "KAAAWWWJJSSCCCWWWWWIIIIIIIIIIIIIWWWWWAASSSHJJCABBBK",
    "KAAAWWWJJJHSSSSCCCCCWWWWWWWWWWWCCAAASSSAHHHJJCABBBK",
    "KAAAWWWJJJHHHHCSSSSSSCCCCCCCCSSSSSSSAHHHHHHJICABBBK",
    "KAAAWWWIJJHHHHHHHHHHCSSSSSSSSCCHHHHHHHHHHHHIICABBBK",
    "KAAAAWWWIJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHFIICABBBK",
    "KAAAAWWWIIFHHHHHHHHHHHHHHHHHHHHHHHHHHHHHFFFIICABBBK",
    "KAAAAWWWIIFFFFHHHHHHHHHHHHHHHHHHHHHHHFFFFFFIICABBBK",
    "KAAAAWWWIIFFFFFFFFHHHHHHHHHHHHHHHFFFFFFFFFFICJABBBK",
    "KAAAAWWWIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFICJABBBK",
    "KAAAAWWWIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFJCJABBBK",
    "KAAAAJWWWIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHJCJABBBK",
    "KSAAAJWWWJHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHJCJABBBK",
    "KSAAAJJWWWHHHHFFFFFFFFFFFFFFFFFFFFFFFHHHHHHJCJSBBBK",
    ".KSAACJWWWHHHHHHHHFFFFFFFFFFFFFFFHHHHHHHHHHCJSSBBK.",
    ".KSSACCJWWWHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHCCJSSSBBK.",
    "..KSACCCJWHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHCHHSSSSBK..",
    "...KSACCCJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHCHHSSSBBK...",
    "...KSAACCCCHHHHHHHHHHHHHHHHHHHHHHHHHHHHHASSSBBBK...",
    "....KKAAACCCCCHHHHHHHHHHHHHHHHHHHHHHHAAAASBBBKK....",
    "......KAAAACCCWWCCHHHHHHHHHHHHHHHAAAAAAASBBBK......",
    ".......KKAAAAACCWWWWCCCCCCCCCCCCCAAAASSSSBKK.......",
    ".........KKAAAAAAACCWWWWWWWWWWWWCSSSSSSSKK.........",
    "...........KKKAAAAAAAAAAAAAAAAAASSSSSKKK...........",
    "..............KKKKAAAAAAAAAAAAAASKKKK..............",
    "..................KKKKKKKKKKKKKKK.................."
  ] };
  const bite = { x: 24, y: 23, rows: [
    ".......DDDDDDD.......",
    "....DDDIIIIIIIDDD....",
    "..DDIIIIIIIIIIIIIDD..",
    ".DDIIIIIIIIIIIIIIIDD.",
    ".DIIIIIIHHHHHIIIIIID.",
    "DIIIHHHHHHHHHHHHHIIID",
    "DIIHHHHHHHHHHHHHHHIID",
    "DIHHHHHHHHHHHHHHHHHID",
    ".HHHHHHHHHHHHHHHJJHH.",
    ".DHHJJJJHHHHHHJJHHHD.",
    "..DHHHHHJJJJJJHHHHD..",
    "....HHHHHHHHHHHHH....",
    ".......DHHHHHD......."
  ] };
  const scoop = { x: 22, y: 11, rows: [
    "................................K...",
    "..............................KKSK..",
    ".............................KSWSSK.",
    "............................KWWAASSK",
    "...........................KWAAASSBK",
    "..........................KWAAASSBBK",
    ".........................KAWASSSBBK.",
    ".........................KWAASSBBK..",
    "........................KWAASSBKK...",
    ".......................KWAASSBBK....",
    "......................KWAASSBBK.....",
    ".....................KAWASSBBK......",
    ".....................KWAASSBK.......",
    "....................KWAASSBK........",
    "...................KWAASSBBK........",
    "..........KKKKKKKKKWAASSBBK.........",
    ".......KKKCCAAAAAAAAASSBBK..........",
    ".....KKCCWWWWWWWWWAAACBBK...........",
    "...KKCCWWAAAAAAAAAAAAACK............",
    "..KCCWWAAAAAAAAAAAAAACCK............",
    ".KCWWAAAAAAAAAAAAAAACCCBK...........",
    ".KCCCCAAAAAAAAAAAACCCCBK............",
    "KBCCCCCCAAAAAAACCCCCBBBK............",
    ".KBCCCCCCCCCCCCCCCBBBBK.............",
    ".KBBBBCCCCCCCCCBBBBBKK..............",
    "..KBBBBBBBBBBBBBBBKK................",
    "...KKKBBBBBBBBBKKK..................",
    "......KKKKKKKKK....................."
  ] };
  const cake = { x: 25, y: 16, rows: [
    ".....HHHHHHHHH.....",
    "...HHOJJJJJJJOHH...",
    ".HHJJJJOOOOOJJJJHH.",
    "HOJJJOOJJJJJJJJJJOH",
    "HJJOOJJJJJJJJJJJJJH",
    "HJJJJJJJJJJJJJJJJJH",
    "HJJJJJJJJJJJJJJJJJH",
    "HTJJJJJJJJJJJJJJJTH",
    "HJTJJJJJJJJJJJJJJHH",
    "HJJTTTJJJJJJJTJJHHH",
    "HJJJJTTTTTTTJJJHHHH",
    "HFWJJJJJJJJJJJJHITH",
    "HFWWWJJJJJJJJJFIITH",
    "HIWWWWWWWWWWFFFIITH",
    "HIFWWWWWWWWWFFFITTH",
    "HJFFFFWWWWWWFIITTHH",
    "HJOFFFFFFFFFIIITHHH",
    ".HOOOOFFFFFFIJJHHH.",
    "..HOOOOOOOOOJJJHH..",
    "...HHHHOOOOOHHHH...",
    ".......HHHHH......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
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
    const t = frame % 66;
    const k=(t+34)%66;
    const up=Math.max(0,Math.min(1,(k-14)/15,(59-k)/14));
    const x=Math.round(3*up),y=-Math.round(11*up);
    paint(cup);
    if(up>.1)paint(bite);
    turn(scoop,34,31,.36*(1-up)*180/Math.PI,x,y,true);
    if(k>13&&k<60)paint(cake,x,y);
    if(up>.87)star(45,17,2,"W");
    return canvas;
  };
})();
return tiramisu_iso;
},
function(){
const tunnel_iso = (() => {
  // 山あいのトンネル　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", n: "#bcf4ff"
  };
  const hill = { x: 0, y: -1, rows: [
    ".............................KKK................................",
    "........................KKKKKVVVK...............................",
    ".....................KKKVVVVVNNVVKK.............................",
    "....................KVVVVVVNUUNNVVVK............................",
    "...................KVVVVUULLLUUNNVVVK...........................",
    "..................KVVVULLLLLUUUUNNVVVKK.........................",
    ".................KVVVULLLLLUUUUUUNNNVVVK........................",
    "................KVVVULLLLLUUUUKKUKKKNVVVK.......................",
    "...............KVVNULLLLLUKKKKAAKAAAKKKVVK......................",
    ".............KKVVNULLLLKKKAAAAAAAAAAAAAKKKKK....................",
    "............KVVVULLLLLKAAAAAAAAAAAASAASBAAKKKK..................",
    "...........KVVVULLLLKKAAAAAAAAABSSSSSSBSSSSAKKK.................",
    "..........KVVVULLLKKAAAAAAAASSSBSSSSSSBSSSSSSBKK................",
    ".........KVVVULLLKAAAAAAAAASSSSBSSSSSSSSSSSSBSKKK...............",
    "........KVVNULLLKAAAAAAAASSSSSSBSSSSSBSSSSSSSSSSKK..............",
    ".......KVVNULLUKKAAAAAABSSSSSSSBSSSSSBSSSSSBSSSSKK..............",
    "......KVVNUUUUKAAAAAAASSBSSSSSSBSSSDSSSSSBBSSSSSSKK.............",
    "......KVNNUUUKAAAAAAAASSBBSSSSSSDDDDDDDSSSSSSSSSSKK.............",
    "......KVNUUUKKAAAAAASSSSSBSSDDDDDDDDDDDDDDSSSSSSBBKK............",
    ".....KVNNUUKAAAAAAASSSSASSSDKKKKKKKKDDDDDDSSSSSBSSKK............",
    ".....KVNUUUKAAAAAAASSSASSDDKKKKKKKKKKDDDDDDSSBBSSSSKK...........",
    ".....KVNUUKAAAAAABSSSASSSKKKKKKKKKKKKKKDDDDDBSSSSSSKK...........",
    ".....KNUUUKBBAAAASBBASSSKKKKKKKKKKKKKKKKDDDDSSSSSSSKK...........",
    "....KVNUUKBBBBBASSSABBDKKKKKKKKKKKKKKKKKDDDDDSSSSSSKK...........",
    "....KVUUUKBBBBBBSSASSSKKKKKKKKKKKKKKKKKKKDDDDSSSSSSKK...........",
    "....KNUUKBBBBBBSSASSSDKKKKKKKKKKKKKKKKKKKDDDDSSSSSBBKK..........",
    "....KUUUKBBBBBBSASSSSKKKKKKKKKKKKKKKKKKKKDDDDSSBBBSKK...........",
    "...KVUUKBBBBBBSSASSSKKKKKKKKKKKKKKKKKKKKKKDDDBBSSSSKK...........",
    "...KUUUKBBBBBBSSSSSKKKKKKKKKKKKKKKKKKKKKKKDDDSSSSSSKK...........",
    "...KNNNKBBBBBBBABBSKKKKKKKKKKKKKKKKKKKKKKKDDDSSSSSUUUKKK........",
    "...KNNNKBBBBBSSASSBKKKKKKKKKKKKKKKKKKKKKKKDDDSSULLLLUUUUK.......",
    "..KVNNKBBBBBBSASSSKKKKKKKKKKKKKKKKKKKKKKKKDDDSLLLLLLLUUUUK......",
    "..KNNNKBBBBBBSSSSSKKKKKKKKKKKKKKKBCBKKKKKDDDDULUUULLLUUUUNK.....",
    "..KNNULLLLUUUUSSSSKKKKKKKKKKKKKKKBBCCBKKKKDDULLLLUUUUUUUUNK.....",
    "..KNLLLLLLLUUUUSSSKKKKKKKKKKKKKKKBBBBCCBKKKLLLLLLLUUUUUUUNVK....",
    ".KNLLLLLLLLUUUUUSKKKKKKKKKKKKKKKKKBBBBBCCBKKKKKLLLUUUUNUUNVK....",
    ".KULLLLLLLLUUUUUNBKKKKKKKKKKKKKKKKKKBBBBBCCBKKHKLUUUUUNUNNVK....",
    ".KLLLLLLLLUUUUUUNKKKKKKKKKKKKKKKKHTTKKBBBBBCCBKKUUUUUUNVNVK.....",
    "KUULLLLLUUUUUUUUNVKKKBCBKKKKKKKHTTHHHHKKBBBBBCCBKKKKUUNVVVK.....",
    "KUUUUUUUUUULLLLUUUUKKBBCCBKKKHTTHHHHKKHTKKBBBBBCCBKKKNNVVK......",
    "KUUULLLLLUUULLLLUUUUKBBBBCCBKKHHHHKKHTTHHHKKBBBBBCCBKKKKKVK.....",
    "KVULLLLLLUUUNLLLUUUUUKBBBBBCCBKKKKHTTHHHHHKKKKBBBBBCCBKKHKK.....",
    ".KLLLLLLUUUUULLLUUUUUKKKBBBBBCCBKKTHHHHHKKKHTTKKBBBBBCCBKKKKKK..",
    "KULLLLUUUUUUNVLLUUUUKHTTKKBBBBBCCBKKHHKKKHTTHHHHKKBBBBBCCBKKKKK.",
    "KUUUUUUUUUUUNVLUUUUUKHHHHHKKBBBBBCCBKKKHTTHHHHKKHTKKBBBBBCCBKKKK",
    "KUUUUUUUUUUNNVUUUUUUKHHHHKHTKKBBBBBCCBKKHHHHKKHTTHHHKKBBBBBCCBKK",
    ".KUUUUUUUUNNVUUUUUUUUKKKKKHHHHKKBBBBBCCBKKKKHTTHHHHHKKKKBBBBBBKK",
    ".KNUUUUUNNNVVUUUUUUUNNVVKKHHHHKKKKBBBBBCCBKKTHHHHHKKKHTTKKBBBBKK",
    "..KVNNNNNVVVUUUUUUUNNNVKKKKKKKKHTTKKBBBBBCCBKKHHKKKHTTHHHHKKKKK.",
    "...KKKVVVUUUUUUUUUNNNVVKKKKKSSKHHHHHKKBBBBBCCBKKKHTTHHHHHKKKKK..",
    ".....KKUUUUUUUUUNNNNVVKKKSSSSSKHHHHKHTKKBBBBBCCBKKHHHHHKKKK.....",
    ".....KKNNUUUUNNNNNVVVVSSSSSSSSSKKKKKHHHHKKBBBBBCCBKHHKKKK.......",
    "......KKKNNNNNNNVVVVSSSSSSSSSSSSKKKKHHHHKKKKBBBBBBKKKKK.........",
    ".......KKKVVVVVVVVVKKKKBSKBSKKKKKKKKKKKKKHTTKKBBBBKKK...........",
    ".........KKKKKKKKKKKKKKKKKKKKKKK....KKKKKHHHHHKKKKK.............",
    "...........KK..........KK.KK...........KKHHHHKKKKK..............",
    "........................................KKKKKKK.................",
    ".........................................KKKK..................."
  ] };
  const train = { x: -17, y: -28, rows: [
    ".................K...........",
    "...............KKcKK.........",
    ".............KKcccccKK.......",
    "...........KKcccccccccKK.....",
    ".........KKcccccccccccccKK...",
    ".......KKcccccccccccccccccKK.",
    ".....KKccccccccccccccccccccbK",
    "...KKccccccccccccccccccccbbbK",
    ".KKccccccccccccccccccccbbbDbK",
    "KCcccccccccccccccccccbbbDDDbK",
    "KaCCcccccccccccccccbbbDDDdDbK",
    "KaadCCcccccccccccbbbDDDdddDbK",
    "KaadddCCcccccccbbbDaDWddddDbK",
    "KaadddddCCcccbbbDDDaWdddddDbK",
    "KaadddddddCbbbDDDnnaddddddDbK",
    "KaadddddddabDDDnnnnaddddddDWK",
    "KaadddddddabDnnnnnWadddddWWbK",
    "KaaaddddddabDnnnnWdadddWWDcbK",
    "KaWaaaddddabDnnnWddadWWDcccbK",
    "KaaWWaaaddabDnnnnddWWDHHHccbK",
    "KaaaaWWaaaabDnnndWWDcHHHHHcbK",
    "KaaaaaaWWaabDnnWWDccccHHHccbK",
    "KaaaaaaaaWWbDWWDcccccccccSSBK",
    "KBaaaaaaaaaWWDHHHccccccSSBBbK",
    "KDBBaaaaaaabcHHHHHcccSSBBbbK.",
    "KDDDBaaaaaabccHHHccSSBBbbKK..",
    ".KDDDBaaaaabcccccSSBBbbKK....",
    "..KKDDBBaaabcccSSBBbbKK......",
    "....KKDDBDabcSSBBbbKK........",
    "......KKDBBSSBBbbKK..........",
    "........KKDBBbbKK............",
    "..........KbbKK..............",
    "...........KK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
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
    const t = frame % 72;
    const k=(t+36)%72;
    paint(hill);
    if(k>8&&k<63){
      const approach=Math.min(1,Math.max(0,(k-15)/20),(63-k)/16);
      const size=.36+approach*.64;
      const x=28+Math.round(18*approach),y=36+Math.round(11*approach);
      if(k>15){
        each(train,(u,v,c)=>dot(x+Math.round(u*size),y+Math.round(v*size),c));
      }
      for(const side of [-1,1]){
        const u=x+Math.round((2+4*side)*size),v=y-Math.round((6+2*side)*size);
        disc("Y",u,v,1);
        if(k<15||k>55)star(u,v,2,"F");
      }
    }
    return canvas;
  };
})();
return tunnel_iso;
},
function(){
const succulent_iso = (() => {
  // 多肉植物のロゼット　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", p: "#ff90b5", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Z: "#10959a",
    X: "#3bd7bf", T: "#ea9647", F: "#fff2ce", J: "#aa5128",
    z: "#9cffe7", Q: "#0b5263"
  };
  const rosette = { x: 0, y: 9, rows: [
    "..............................V............................",
    ".............................VpV...........................",
    "...............VV...........VXppV..........................",
    "..............VpQVVV......VVXppppVV.........VV.............",
    "..............VppZQQVVV..VZZXpXXppQV......VVZpV............",
    "..............VppppZQVVVVZZXpzXXZZZQVV.VVVZXppV............",
    ".............VZppXppVpZVVVXXzXXXZZVVQpVQZXppppQV...........",
    ".............VXpzXXVZppZZVVVXXXXVVQXppZVXppXXpQV...........",
    ".............VXpzXXVXppppZZQVVVVQXXppppVzXXXXpZV...........",
    ".........VVVVVXXzXVZppzpppZZVpVZXXppXppZVXXXXZZV...........",
    "....VVVVVQQQQQVVzXVXpzXXXZZVpppVVzXXXXpZZVXXZZZQV..........",
    "...VppppppZZZZQQVVZXXzXXXXVppzppZVXXXXZZZVXXZVVVVVVVVVVV...",
    "...VQpppZZZZZVVVVVVVVVVVXVXXzXXZZZVXXXVVVVVVVQZZZZZZXpppV..",
    "...VQXppzVVVVZZZZVpZZZZZVZXzXXXXZZVVVVZXpVZZZVVVVXpppppQV..",
    "....VQXpVpppppZZZVpppZZZZVXzXXXXZVQZZXpppVXXXppppVzzzppQV..",
    "....VQXXVZpppXXZZVXpXXZZZQVzXXXXVQZXzzXXpVzzzzpppVXXppQQV..",
    ".....VQXVQXppXXXXVXpXXXZZZQVXXXXVZXzXXXXpVXXXXXpQVXZpZQV...",
    ".....VQVVQZXpXXXXVXzXXXXZZQQVXXVZZzXXXXZZVXXXXZpQVZZZQQV...",
    ".....VVZZVQXXzXXXVZzXXXXXZZQVXVQZXzXXXXZZVXXXZZZVVVVZQV....",
    "...VVZZZZVQZXzzXXVVVzzXXXXZzzzzXZzXXXXZVVVXVVVVQVZZZVVV....",
    ".VVZppZZZZVQVVVVVVZZVVVXXXzzzzzXZXXVVVVZZVVQQQQVVXZZZZVV...",
    "VppppXXXXXVVZZZZZVpZZZZVVXzzzzXXZQVZZXzppVZZZZZQVzzXXppZVV.",
    "VQXpppXXXXVZZZZZZVQpXXZZZXzzzXXXZQZzzzXpQVXXXXXZQVXzzXppppV",
    "VQQQXppzXXVpZXXXXVQQpzXXXZXXXXXZZQzXXXpQQVzzzzppXVXXXzzppQV",
    ".VQQQZXXzVppXXXXXXVQQXzzXVZXXZZZQVXXXQQQVXXXXXzpppVXXppQQQV",
    "..VVQQQZVVQppXXXXXXVQQXXVQZZZQQQQQVZQQQVXXXXXXpppQVZpZQQQV.",
    "....VQQVZVQQppzXXXVQVQQVZZZpppppXXZVQQVVZXXXZppQQQVZQQQQV..",
    ".....VVVZZVQQQZzzVQQZVQVQQQQQQQQQQQVQVZZVVZZZQQQQVQQQQVV...",
    "....KWWVpZZVQQQZZVZZZZVVQQQQQQQQQQQVVzXXZZVQQQQVVVQQQVK....",
    "....KWVZppXXVVQQVZZZZZXVVVVVVVVVVVVVXXzXZQVQQQVzXZVQVWK....",
    "...KWWVppppzXXVQVQZZpXXXXXXzXXZVVVXXXzpZQQVQVVXzpXVVWWWK...",
    "...KWWVQQQpppzzVVQQZZppppzzXXZQQVXXXpppQQVVVXXXpppVHWWWK...",
    "...KCCVQQQQQQQQVQVQQQppXXXXZZZQQVpppppQQVVZZZpppQQVHCCCK...",
    "...KCCCVVQQQQQQVZZVQQQQQQQQQQQQVQQQQQQQVZQVQQQQQQQVHCCCK...",
    "...KCCCHHVVVVQQVQZpVVQQQQQQQQQQVQQQQQQVZQQVQQQQQVVHHCCCK...",
    "...KACCHHHHHHVVVQQZppVVVVVVVVVVVVVVVVVZQQQVVVVVVHHHHCCBK...",
    "...KSCCCHHHHHHHHVQQQpppZZQVQQQZZppppppQQQVVHHHHHHHHCCCBK...",
    "...KSACCCHHHHHHHHVQQQQQQQQVQQQQQQQpppQQQVHHHHHHHHHCCCBBK...",
    "....KSACCCHHHHHHHHVVQQQQQVVVVVQQQQQQQQVVHHHHHHHHHCCCBBK....",
    "....KSSACCCCHHHHHHHHVVVVVHHHHHVVVVQQQVHHHHHHHHHCCCSBBBK....",
    ".....KSSAWCCCCHHHHHHHHHHHHHHHHHHHHVVVHHHHHHHHCCCCSBBBK.....",
    "......KSAAWWCCCCHHHHHHHHHHHHHHHHHHHHHHHHHHHCCCCSSBBBK......",
    ".......KAAAAWWCCCCCHHHHHHHHHHHHHHHHHHHHHCCCCCSSBBBBK.......",
    "........KAAAAAWWCCCCCCCCCCHHHHHHHCCCCCCCCAAAABBBBBK........",
    ".........KAAAAAAWWWWCCCCCCCCCCCCCCCCCAAAASSSSBBBBK.........",
    "..........KSAAAAAAAAWWWCCCCCCCCCCCCCASSSSSSSSBBBK..........",
    "...........KSSAAAAAAAAAAAAAAAAAAAAAAASSSSBBBBBBK...........",
    "............KSSSSSSAAAAAAAAAAAAAAAAASBBBBBBBBBK............",
    ".............KKSSSSSSSSSSSSSSSSSSSBBBBBBBBBBKK.............",
    "...............KKBSSSSSSSSSSSSBBBBBBBBBBBBKK...............",
    ".................KKBBBBBBBBBBBBBBBBBBBBBKK.................",
    "...................KKKBBBBBBBBBBBBBBBKKK...................",
    "......................KKKKKKKKKKKKKKK......................"
  ] };
  const stem = { x: 18, y: 6, rows: [
    ".....................K.....",
    "....................KNK....",
    "..................KKNNNK...",
    ".................KNNNNVK...",
    "................KNNNNVVK...",
    "..............KKNNNNVVK....",
    ".............KNNNNVVVK.....",
    "............KNNNNVNNNNKKKK.",
    "...........KNNNNVNNNNNNNNNK",
    ".KK.......KNNNVVNNNNLLNNNK.",
    "KVVKKKK...KNNNNNNNLLNNNKK..",
    "KVUUUVVKKKNNNNNLLLNNNNK....",
    ".KVUUUUUVKNNNLLNNNNNNK.....",
    ".KVVVUUUUKNNNKKNNNNKK......",
    ".KVVVVUUUUNNVK.KKKK........",
    "..KVVVVVUUNNVK.............",
    "..KVVVVVVVUVK..............",
    "...KKVVVVVVVK..............",
    ".....KKKNVVK...............",
    ".......KNNNK...............",
    ".......KVNNNK..............",
    ".......KVNNNK..............",
    "........KNNNK..............",
    "........KNNNK..............",
    "........KNNNK..............",
    "........KVNNNK.............",
    "........KVNNNK.............",
    ".........KNNNK.............",
    ".........KVNVK.............",
    ".........KVVVK.............",
    "..........KKK.............."
  ] };
  const blossom = { x: 30, y: 1, rows: [
    ".....KKK...KKK.....",
    "....KGGTK.KGGTK....",
    "...KGGGGTKGGGGTK...",
    "..KGGGGFFFYYGTTOK..",
    "..KTGGFFFFFYGTTOK..",
    ".KGTTYFFFFYYGOOJTK.",
    "KGGGOYFFFYYYGOJTTOK",
    "KTGGTGYYYYYGOOTTTOK",
    "KTTTTTGGGGGOOGTTOJK",
    ".KOOOOJOOOOOGTTOJK.",
    "..KJJJGTTTOGTTTOK..",
    "...KTTTTTOJTTTOJK..",
    "....KOOOOJOOOOJK...",
    ".....KJJJKKJJJK....",
    "......KKK..KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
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
    const t = frame % 72;
    const k=(t+37)%72;
    const rise=Math.min(1,Math.max(0,(k-10)/18),Math.max(0,(66-k)/15));
    paint(rosette);
    if(rise>0){
      const dy=Math.round((1-rise)*18);
      each(stem,(x,y,c)=>{if(y+dy<=32)dot(x,y+dy,c);});
      if(rise>.55)paint(blossom,0,dy);
      else disc("T",39,8+dy,3);
    }
    for(const [x,y,start] of [[12,19,8],[49,28,28],[27,41,46]]){
      disc("Z",x,y,2);
      disc("z",x,y-1,1);
      if(k>start&&k<start+8)star(x,y,2,"W");
    }
    return canvas;
  };
})();
return succulent_iso;
},
function(){
const bowling_iso = (() => {
  // ボウリングの一投　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", Y: "#fff28a",
    q: "#363047", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    f: "#49266a"
  };
  const pin = { x: -8, y: -22, rows: [
    "........K........",
    ".....KKKWKKK.....",
    "....KWWWWWCBK....",
    "...KWWWWWWCABK...",
    "...KWWWWWWCABK...",
    "..KCWWWWWWCABBK..",
    "..KCWWWWWWCABBK..",
    "..KCWWWWWWCABBK..",
    "..KCWWWWWWCABBK..",
    "..KCWWWWWWCABBK..",
    "...KWWWWWWABBK...",
    "...KRRWWWWCEEK...",
    "....KRRRRREEK....",
    "....KWRRRREBK....",
    "....KWWWWWCBK....",
    "....KRWWWWCEK....",
    "....KRRRRREEK....",
    "....KWRRRREAK....",
    "...KWWWWWWCABK...",
    "...KWWWWWWCCAK...",
    "..KWWWWWWWWCABK..",
    "..KWWWWWWWWCABK..",
    ".KCWWWWWWWWCABBK.",
    ".KWWWWWWWWWCAABK.",
    ".KWWWWWWWWWCAABK.",
    "KCWWWWWWWWWCAABBK",
    "KCWWWWWWWWWCAABBK",
    "KCWWWWWWWWWCAABBK",
    "KCWWWCCCCCAAABBBK",
    "KCWCCCCCCCAABBBBK",
    ".KACCCCCCCAABBBK.",
    ".KACCCCCCCABBBBK.",
    ".KAACCCCCCABBBBK.",
    "..KACCCCCCABBBK..",
    "..KACCCCCCABBBK..",
    "...KCCCCCCABBK...",
    "....KKKCCCKKK....",
    ".......KKK......."
  ] };
  const ball = { x: 0, y: 28, rows: [
    ".........KKKKKKK.........",
    "......KKKhhhhhhhKKK......",
    ".....KhhiiiihhhhhhgK.....",
    "....KhiiiiiiihhhhhhgK....",
    "...KhiiiiiiiiihhhqqqgK...",
    "..KhiiiiiiiqqqhhhqqqggK..",
    ".KhiiiiWiiiqqqhhfqqqfgfK.",
    ".KhiiiWiiifqqqfhhfffhgfK.",
    "KhhiiiWiiiifffhhhhfhhggfK",
    "KhhiiWiiiiiifhhhhhhhgggfK",
    "KhhiiiiiiihhhhhqqqhhggffK",
    "KhhhhhhhhhhhhhhqqqhhggffK",
    "KhhhhhhhhhhhhhfqqqfgggffK",
    "KhhhhhhhhhhhhhhfffgggfffK",
    "KhhhhhhhhhhhhhhhfggggfffK",
    "KhhhhhhhhhhhhhhhggggffffK",
    "KghhhhhhhhhhhhhggggfffffK",
    ".KghhhhhhhhhhgggggfffffK.",
    ".KfgghhhhhggggggfffffffK.",
    "..KfgggggggggggfffffffK..",
    "...KfgggggggfffffffffK...",
    "....KfffffffffffffffK....",
    ".....KfffffffffffffK.....",
    "......KKKfffffffKKK......",
    ".........KKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const t = frame % 54;
    const k=(t+3)%54;
    const strike=Math.max(0,Math.min(1,(k-17)/9,(47-k)/7));
    const progress=Math.max(0,Math.min(1,(k-5)/19,(51-k)/12));
    const deg=180/Math.PI;
    turn(pin,0,0,.95*deg*strike,46-Math.round(7*strike),22-Math.round(5*strike),true);
    turn(pin,0,0,-1.6*deg*strike,29-Math.round(3*strike),29+Math.round(5*strike),true);
    turn(pin,0,0,1.65*deg*strike,43-Math.round(6*strike),36+Math.round(10*strike),true);
    turn(ball,12,40,3.9*progress*deg,Math.round(30*progress),-Math.round(5*progress),true);
    if(k===17||k===18)star(32,31,4,"Y");
    return canvas;
  };
})();
return bowling_iso;
},
function(){
const safespot_iso = (() => {
  // 安全地帯　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", Z: "#10959a", X: "#3bd7bf",
    T: "#ea9647", z: "#9cffe7", Q: "#0b5263"
  };
  const inside = { x: 10, y: 6, rows: [
    "....................DD.D.........",
    ".................DDDDDDDDDD......",
    ".............DDDDDDDDDDDDDDD.....",
    "...........DDDDDDDDDDDDDDDDDDD...",
    "..........DDDDDDDDDDDDDDDDDDDDD..",
    ".........DDDDDDDDDDDDDDDDDDDDDD..",
    ".......DDDDDDDDDDDDDDDDDDDDDDDDD.",
    ".......DDDDDDDDDDDDDDDDDDDDDDDDD.",
    "......DDDDDDDDDDDDDDDDDDDDDDDDDDD",
    ".....DDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "....DDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "....DDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "...DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "..DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "..DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    ".DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    ".DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDD....",
    "DDDDDDDDDDDDDDDDDDDDDDDDDD.......",
    "DDDDDDDDDDDDDDDDDDDDDDD..........",
    "DDDDDDDDDDDDDDDDDDDD.............",
    "DDDDDDDDDDDDDDDDD................",
    "DDDDDDDDDDDDD....................",
    "DDDDDDDDDD.......................",
    "DDDDDDD..........................",
    "DDDD............................."
  ] };
  const sunset = { x: 10, y: 6, rows: [
    "....................OO.O.........",
    ".................GOOGGOGOOO......",
    ".............OOGGGGGGGGGGOTO.....",
    "...........OOYYYYYYGGGGGGGGTOO...",
    "..........OGYYYYYYYYYGGGGGGGTOO..",
    ".........OYYYYYYYYYYYGGGGGGGTTO..",
    ".......OOYYYYYYYYYYYYYGGGGGGTTTO.",
    ".......OYYYYYYYYYYYYYYGGGGGGGTTO.",
    "......OYYYYYYYYYYYYYYYGGGGGGGTTTO",
    ".....OYYYYYYYYYYYYYYYYGGGGGGGTTTO",
    "....OYYYYYYYYYYYYYYYYYGGGGGGGTTTT",
    "....GYYYYYYYYYYYYYYYYYGGGGGGGTTTT",
    "...OYYYYYYYYYYYYYYYYYYGGGGGGGTTTT",
    "..OOYYYYYYYYYYYYOOYYYYGGGGGGGTTTT",
    "..OYYYYYYYYYYYYOWWOYYYGGGGGGGTTTT",
    ".OYYYYYYYYYYYYOWWWWOOYGGGGGGGTTTT",
    ".OYYYYYYYYYYYOWWWWWWWOGGGGGGGTTTT",
    "OYYYYYYYYYYYYWWWWWWWWWOOGGGGGTTTT",
    "OYYYYYYYYYYYOWWWWWWWWWWWOGGGGTTTT",
    "GYYYYYYYYYYOWWWWWWWWWWWWWOOGTTTTT",
    "YYYYYYYYYYOWWWWWWWWWWWWWWWWOTTTTT",
    "YYYYYYYYYYWWWWWWWWWWWWWWWWOGTTTTT",
    "YYYYYYYYYOWWWWWWWWWWWWWWOOGTTTTTO",
    "YYYYYYYYOWWWWWWWWWWWWWWWOGGTTTTTO",
    "YYYYYYYOWWWWWWWWWWWWWWWWOGTTTTTTO",
    "YYYYYYYWWWWWWWWWWOOWWWWWOGTTTTTTO",
    "YYYYYYOWWWWWWWOOOOOWWWWWOGTTTTTOO",
    "YYYYYOWOOWWWWWOOOOOWWWWWOTTTTTTOO",
    "YYYYYYOYOWWWWWOOOOOWWWWWOTTTTTOOO",
    "GYYYYYYYOWWWWWOOOOOWWWWWOTTTTTOOO",
    "GYYYYYYYOWWWWWOOOOOWWWWWOTTTTOOOO",
    "GGYYYYYYOWWWWWOOOOOWWWWOTTTTTOOOO",
    "GGGYYYYGOWWWWWOOOOOWOOOTTTTTTOOOO",
    "GGGGGGGGOWWWWWOOOOOOGTTTTTTTOOOOO",
    "GGGGGGGGOWWWWOOOOGGGTTTTTTTOOOOOO",
    "GGGGGGGGOWOOOGGGGGGGTTTTTTOOOOOOO",
    "GGGGGGGGGOGGGGGGGGGTTTTTTTOOOOOOO",
    "GGGGGGGGGGGGGGGGGTTTTTTTTTOOO....",
    "GGGGGGGGGGGGGGGGGTTTTTTTTO.......",
    "GGGGGGGGGGGGGGGTTTTTTTT..........",
    "GGGGGGGGGGGGGTTTTTTT.............",
    "TGGGGGGGGGGGGTTTT................",
    "TTGGGGGGGGTTT....................",
    "TTTGTTGTTT.......................",
    "OTTTTTT..........................",
    "OTTT............................."
  ] };
  const bars = { x: 9, y: 5, rows: [
    "..KKKKK..KKKKK..KKKKK..KKKKK..KKKKK.",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    "KXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQK",
    "KZZzZZZZZZzZZZZZZzZZZZZZzZZZZZZzZZQK",
    "KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK",
    "KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    "KXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQK",
    "KZZzZZZZZZzZZZZZZzZZZZZZzZZZZZZzZZQK",
    "KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK",
    "KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    ".KXZZQQKKXZZQQKKXZZQQKKXZZQQKKXZZQQK",
    "KXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQK",
    "KZZzZZZZZZzZZZZZZzZZZZZZzZZZZZZzZZQK",
    "KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK",
    "KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK",
    ".KQQQQQKKQQQQQKKQQQQQKKQQQQQKKQQQQQK",
    "..KQQQK..KQQQK..KQQQK..KQQQK..KQQQK.",
    "..KQQQK..KQQQK..KQQQK..KQQQK..KQQQK.",
    "...KQK....KQK....KQK....KQK....KQK..",
    "....K......K......K......K......K..."
  ] };
  const gate = { x: -5, y: -4, rows: [
    "...............................KK.KKKKK.K..................",
    "............................KKKAAKAAKKAKAKK................",
    "........................KKKKAAAAKKKKHHKAAAAKK..............",
    "......................KKAAAAAKKKHHHGGHKSAASASKK............",
    ".....................KAAAKKKKHHGGGYYGHKSBASSSSAKK..........",
    "...................KKAAKKHHGGGGYYYGGGHKSBSSSSSSSSK.........",
    "..................KAAAKHGGGYYYYGGQQGGHKBASSSSSSSBAK........",
    "................KKAAAAKHGYYGGQQXXXQGGKSBASSSSSSSASSK.......",
    "...............KAAAAAAAKHGQXXzXXXXGGHKSBASSSSSSBSSSSK......",
    "..............KAAAAAAABKHGGQXXXXXQGGHKBASSSSSSBASSSSSK.....",
    ".............KAAAAAASSBKHGGGQXXXXGGGHKBASSSSSBASSSSSSKK....",
    "...........KKAAAAAASSSSKHGGGGQQXQGGGHKSSSSSSBASSSSSSSSAK...",
    "..........KAAAAAAASSSSSBKHGGGGQQGGGHKBKASSSSSSSSSSSSSBSK...",
    "..........KAAAAAASSSSSSBKHGGGGGQGGHKKK.KAASBSSSSSSSAAASK...",
    ".........KBBAAASSSSSSSSSKHHHGGGGGHHKK...KBASSSSSSSBSSSSSK..",
    "........KBBBBBASSSSSSSSSBKHHHHGGHHKK.....KBBASSSBAASSSSSK..",
    ".......KBBBBBBSASSSSSSSSSKKKHHHHHKK......KBBBSSSASSSSSSSK..",
    ".......KBBBBBSBBASSSSSSKK.KKKKHHKK........KBBBBBSSSSSSHHHK.",
    ".......KBBBBSSSSBASSSSK.....KKKKK........KBBBBSSSSSHHHYYGK.",
    "......KBBBBBSSSSSBAASSK.......KK.........KBBBBBSHHHYYYGGGK.",
    ".....KBBBBBBSSSSSSBBSK...................KBBBBHHYYYGGGGGGK.",
    ".....KBBBBBSSSSSSSSSK....................KBBBBGYGGGGGGHHHK.",
    "....KBBBBBSSSSSSSSSK.....................KBBBBGGGGGHHHSBK..",
    "....KBBBBBSSSSSSSSSK......................KBBBGGHHHAASSBK..",
    "....KBBBBSSSSSSSSSK.......................KBBBHHAAAAASSBK..",
    "...KBBBBBBASAASASSK.......................KBBBBBAAAAASSBK..",
    "...KBBBBBSBASBABAK........................KBBBBBAAAAASSBK..",
    "..KBBBBBSSSSSSSSSK........................KBBBBBAAAAASSBK..",
    "..KBBBBBSSSSSSSSK.........................KBBBBBAAAAASSBK..",
    "..KBBBBSSSSSSSSHHK........................KBBBBBAAAAASSBK..",
    ".KBBBBBSSSSSHHHYGK........................KBBBBBAAAAASBBK..",
    ".KBBBBBSSHHHYYYGGK........................KBBBBBAAABBBSBK..",
    ".KBBBBHHHYYYGGGGGK........................KBBBBBBBBAASSBK..",
    ".KBBBBGYYGGGGGGHHK........................KBBBBBAAAAASSBK..",
    ".KBBBBGGGGGGHHHBK.........................KBBBBBAAAAASSBK..",
    "..KBBBGGGHHHASSBK.........................KBBBBBAAAAASSBK..",
    "..KBBBHHHAAAASSBK.........................KBBBBBAAAAASSBK..",
    "..KBBBBBAAAAASSBK.........................KBBBBBAAAAASSBKK.",
    "..KBBBBBAAAAASSBK.........................KBBBBBAAAAASSBBAK",
    "..KBBBBBAAAAASSBK........................KKBBBBBAAAAASAAASK",
    "..KBBBBBAAAAASSBK.......................KBBBBBBBAAAAAASSSSK",
    "..KBBBBBAAAAASSBK.......................KBBBBBBBAAASSSSSSSK",
    "..KBBBBBAAAAASSBK.......................KBBBBAAASSSSSSSSSBK",
    "..KBBBBBAAAABBBBK.......................KBBBBSSSSSSSSSBBBBK",
    "..KBBBBBABBBASSBK.......................KBBBBSSSSSSBBBBBBK.",
    "..KBBBBBBAAAASSBK.......................KBBBBSSSBBBBBBKKK..",
    "..KBBBBBAAAAASSBK........................KBBBBBBBBBKKK.....",
    "..KBBBBBAAAAASSBK.........................KKBBBBKKK........",
    "..KBBBBBAAAAASSBK...........................KKKK...........",
    "..KBBBBBAAAAASSBK..........................................",
    "..KBBBBBAAAAASSBKK.........................................",
    "..KBBBBBAAAAASSAAAK........................................",
    ".KBBBBBBAAAAAAASSSK........................................",
    "KBBBBBBBAAAASSSSSSK........................................",
    "KBBBBBAAASSSSSSSSSK........................................",
    "KBBBBASSSSSSSSSBBBK........................................",
    "KBBBBSSSSSSSBBBBBBK........................................",
    "KBBBBSSSSBBBBBBKKK.........................................",
    "KBBBBSBBBBBBKKK............................................",
    ".KBBBBBBBKKK...............................................",
    "..KKBBKKK..................................................",
    "....KK....................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 12, 1, 1);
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
    const k=(t+32)%60;
    const raised=Math.max(0,Math.min(1,(k-6)/20,(56-k)/12));
    paint(inside);
    if(raised>.17)paint(sunset);
    each(bars,(x,y,c)=>{
      const v=y-Math.round(38*raised)+Math.floor((x-26)*-.31);
      if(inside.rows[v-inside.y]?.[x-inside.x]==="D")dot(x,v,c);
    });
    line("K",10,52,42,43,2);
    line("O",10,51,42,42);
    paint(gate);
    if(k>=26&&k<=38)star(24,4,2,"W");
    return canvas;
  };
})();
return safespot_iso;
},
function(){
const nightmode_iso = (() => {
  // 夜間表示に切り替える　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    o: "#ff6b22", d: "#64ceff", n: "#bcf4ff"
  };
  const frameSky = { x: -2, y: -6, rows: [
    ".......................................KKKKKKK..................",
    "....................................KKKnnnnnnnKKK...............",
    ".................................KKKnnnnnnnnnnnnnKK.............",
    "...............................KKnnnnnnnnnnnnndddddKK...........",
    "............................KKKnnnnnnnnnnnnndddddddddK..........",
    ".........................KKKnnnnnnnnnnnnndddddddddddddK.........",
    ".......................KKnnnnnnnnnnnnndddddddddddddddddK........",
    "....................KKKnnnnnnnnnnnnnddddddddddddddddddccK.......",
    ".................KKKnnnnnnnnnnnnndddddddddddddddddddcccccK......",
    "...............KKnnnnnnnnnnnnndddddddddddddddddddccccccccbK.....",
    "............KKKnnnnnnWWnnnnnddddddddddddddddddccccccccccccbK....",
    "..........KKnnnnnnnWWnnnndddddddddddddddddddccccccccccccccbK....",
    "........KKnnnnnnWWWnnnnddddddddddddddddddccccccccccccccccccbK...",
    ".......KnnnnnnWWnnnnddddddddddddddddddcccccccccccccccccccccbK...",
    "......KnnnnnWWnnndddddddddddddddddddcccccccccccccccccccccccbbK..",
    ".....KnnnnWWnnnddddddddddddddddddcccccccccccccccccccccccccccbK..",
    "....KnnnWWnnddddddddddddddddddccccccccccccccccccccccccccccccbbK.",
    "...KnnnnndddddddddddddddddddccccccccccccccccccccccccccccccccbbK.",
    "...KnnnddddddddddddddddddcccccccccccccccccccccccccccccccccccbbK.",
    "..KndddddddddddddddddddcccccccccccccccccccccccccccccccccccccbbbK",
    "..KdddddddddddddddddccccccccccccccccccccccccccccccccccccccccbbbK",
    ".KdddddddddddddddcccccccccccccccccccccccccccccccccccccccccccbbbK",
    ".KdddddddddddddccccccccccccccccccccccccccccccccccccccccccccbbbbK",
    ".KddddddddddcccccccccccccccccccccccccccccccccccccccccccccccbbbbK",
    "KddddddddccccccccccccccccccccccccccccccccccccccccccccccccbbbbbbK",
    "KddddddcccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbbbK",
    "KdddccccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbbbbK.",
    "KdcccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbbbbbbbK.",
    "KcccccccccccccccccccccccccccccccccccccccccccccbbbbbbbbbbbbbbbbK.",
    "KcccccccccccccccccccccccccccccccccccccccccccbbbbbbbbbbbbbbbbbK..",
    "KccccccccccccccccccccccccccccccccccccccccbbbbbbbbbbbbbbbbbbbbK..",
    ".KccccccccccccccccccccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbbK...",
    ".KccccccccccccccccccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbK...",
    ".KcccccccccccccccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbK....",
    "..KccccccccccccccccccccccccccccbbbbbbbbbbbbbbbbbbaabbbbbbbK.....",
    "..KcccccccccccccccccccccccccbbbbbbbbbbbbbbbbbbaaaaaabbbbbK......",
    "...KcccccccccccccccccccccbbbbbbbbbbbbbbbbbbbaaaaaaaabbbbK.......",
    "...KcccccccccccccccccccbbbbbbbbbbbbbbbbbbaaaaaaaaaaaabKK........",
    "....KcccccccccccccccbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaKK..........",
    ".....KcccccccccccbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaKKK............",
    ".....KaccccccccbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaKK...............",
    "......KaccccbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaKKK.................",
    ".......KaabbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaKKK....................",
    "........KaaabbbbbbbbbbbbbaaaaaaaaaaaaaaKK.......................",
    ".........KaaaaabbbbbbbaaaaaaaaaaaaaaKKK.........................",
    "..........KaaaaaaaaaaaaaaaaaaaaaaKKK............................",
    "...........KKaaaaaaaaaaaaaaaaaaKK...............................",
    ".............KKaaaaaaaaaaaaaKKK.................................",
    "...............KKKaaaaaaaKKK....................................",
    "..................KKKKKKK......................................."
  ] };
  const sky = { x: 4, y: 3, rows: [
    "........d.d..d..d.d..d..d.d..d...................",
    "....ddddddddddddddddddddddddddddddd..............",
    "..dddddddddddddddddddddddddddddddddddd...........",
    "..dddddddddddddddddddddddddddddddddddddd.........",
    ".dddddddddddddddddddddddddddddddddddddddd........",
    "ddddddddddddddddddddddddddddddddddddddddddd......",
    "ddddddddddddddddddddddddddddddddddddddddddd......",
    "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn....",
    "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn...",
    "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn...",
    "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn..",
    "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn..",
    "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn.",
    "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn.",
    ".nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn.",
    ".nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    ".nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "..nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "..nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "...nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "...nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "....nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "......nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "......nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "........nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn.",
    ".........nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn..",
    "...........nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn..",
    "..............nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn....",
    "...................n..n....n..n.n..n..n.n........"
  ] };
  const sun = { x: 5, y: 5, rows: [
    ".........OOOOO.........",
    "......OOOGGGGGOOO......",
    ".....OGYYYYYYYGGOO.....",
    "....OYYYYYYYYYYYGGO....",
    "...OYYYYYYYYYYYYYYOO...",
    "..OYYYYYWWWWYYYYYYYOO..",
    ".OYYYYYWYYYYYYYYYYYOOO.",
    ".OYYYYYWYYYYYYYYYYYYOO.",
    "OGYYYYWYYYYYYYYYYYYYOoO",
    "OGYYYWYYYYYYYYYYYYYYOoO",
    "OGYYYYYYYYYYYYYYYYYYOoO",
    "OGGYYYYYYYYYYYYYYYYYOoO",
    "OGGYYYYYYYYYYYYYYYYYooO",
    "OGGYYYYYYYYYYYYYYYYYooO",
    "OOGGYYYYYYYYYYYYYYYoooO",
    ".OOGYYYYYYYYYYYYYYYooO.",
    ".OOOGYYYYYYYYYYYYYoooO.",
    "..OOOOOYYYYYYYYYooooO..",
    "...OOOOOOYYYYYoooooO...",
    "....OoOOOOOoooooooO....",
    ".....OoooooooooooO.....",
    "......OOOoooooOOO......",
    ".........OOOOO........."
  ] };
  const clouds = { x: 13, y: 15, rows: [
    "..............SSSSS.................",
    "............SSWWWWWSS...............",
    "...........SWWWWWWWWCS..............",
    "..........SWWWWWWWWWWCS.............",
    ".........SWWWWWWWWWWWCCS............",
    ".......SSSWWWWWWWWWWWWCSSS..........",
    "....SSSCWWWWWWWWWWWWWCCWWWSSS.......",
    "...SWWWWWWWWWWWWWWWWWWWWWWWWWS......",
    "..SWWWWWWWWWWWWWWWWWWWWWWWWWWCS.....",
    ".SWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSS...",
    "SCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWS..",
    "SCCWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWCS.",
    "SCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWCAS",
    ".SCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWCCAS",
    "..SAAAAAAAAAAAAAAAACCCCCCWWWWWWCCAAS",
    "...SSAAAAAASSSAAAAASACCCACWWWCCCAAS.",
    "....SSSSSSSSSSSSSSS.SSSAAACCCCAAAS..",
    ".......SSSSSSS.........SSSSSAAASS...",
    "............................SSS....."
  ] };
  const moon = { x: 26, y: 6, rows: [
    "........HHH..........",
    "......HHYYYH.........",
    "....HHYYYYH..........",
    "...HYYYWYH...........",
    "...HYWWYYH...........",
    "..HYYWYYH............",
    ".HYYWYYYH............",
    ".HYYWYYYH............",
    ".HYWYYYYH............",
    "HYYYYYYYH............",
    "HYYYYYYYYH...........",
    "HYYYYYYYYH...........",
    ".HYYYYYYYYH..........",
    ".HYYYYYYYYYH.........",
    ".HGYYYYYYYYYHH.....H.",
    "..HGGYYYYYGGGGHHHHHOH",
    "...HGGGGGGGGGGGOOOOH.",
    "...HOGGGGGGGGOOOOOOH.",
    "....HHOOOOOOOOOOOHH..",
    "......HHOOOOOOOHH....",
    "........HHHHHHH......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 21, 1, 1);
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
    const t = frame % 72;
    const night=Math.max(0,Math.min(1,(t-12)/16,(64-t)/14));
    paint(frameSky);
    const v=x=>Math.floor((x-28)*-.38);
    each(sky,(x,y,c,i,j)=>{
      const level=Math.floor(night*5-j/26);
      dot(x,y+v(x),level<1?c:level===1?"c":level===2?"b":"a");
    });
    function show(part,dx,dy){
      each(part,(x,y,c)=>{
        const u=x+dx,w=y+dy+v(part.x+Math.round(part.rows[0].length/2)+dx);
        const clip=sky.rows[w-v(u)-sky.y]?.[u-sky.x];
        if(clip&&clip!==".")dot(u,w,c);
      });
    }
    show(sun,Math.round(22*night),Math.round(30*night));
    show(clouds,Math.round(15*night),Math.round(17*night));
    show(moon,0,Math.round(45*(1-night)));
    if(night>.77){
      for(const [x,y] of [[11,13],[20,22],[24,10],[42,10]])star(x,y+v(x),Math.sin((x+t)*.3)>.5?2:1,"W");
    }
    return canvas;
  };
})();
return nightmode_iso;
}
]);
