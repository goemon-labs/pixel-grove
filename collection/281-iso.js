window.pixelBatch("281-iso",[
function(){
const mariner_iso = (() => {
  // 舵取りの水兵　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", s: "#f39964",
    a: "#202e63", c: "#258ee8", t: "#ffdab3", T: "#ea9647",
    J: "#aa5128"
  };
  const sailor = { x: -10, y: -9, rows: [
    "................KKKKKKKKKKKKKKK....................",
    ".............KKKWWWWWWWWWWWWWWCKKK.................",
    "..........KKKWWWWWWWWWWWWWWWWWWWCCKKK..............",
    "........KKWWWWWWWWWWWWWWWWWWWWWWWWCCCKK............",
    ".......KWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAK...........",
    "......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAK..........",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAK.........",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAK........",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAASK.......",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAASK.......",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAASSK.......",
    "...KCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAAASSK.......",
    "...KCCWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAAAASSSK.......",
    "....KCCCWWWCCWWWWWWWWWCCCCCCCCCCCAAAAASSSSK........",
    ".....KCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAASSSScK........",
    "......KACCCCCCCCCCCCCCCCCCCAAOOAAAASSSSScaK........",
    "......KbAAACCCCCCCCCCCCCCCCCCGGASSSSSSScaaK........",
    "......KbbcAAAAAAAAAAAAAAAAGGGGGGGGSSSaaaaaK........",
    "......KabccccSSAAAAAAAASSSSSSOOSSSbbaaaaaaK........",
    "......KaacccccccSSSSSSSSSSYSSGObbYbbaaaaaaK........",
    "......KOaabbcccccccccccccccYYGGYYbbbaaaaasK........",
    "......KOOabbbbbccccccccccccccOObbbaaaaaasssK.......",
    "......KOOaaabbbbbbbbbbbbbbbbbbaaaaaaatKKsssK.......",
    "......KJaaabaaabbbbbbbbbbbbbbbaaaatttKKWKssK.......",
    "......KaaaabaaattsHHHHtttKKWWKtttttttKKKKssK.......",
    "......KaaabaaaattsHHHttttKKWWKtttttttKBBKssK.......",
    ".....KaaabaaaaattssHHttttKKKKKttttttssKKsssK.......",
    "....KaaabaaaaaatssHHtttttKBBBKtttttsssPPPPPK.......",
    "....KaaabaaaaatsssHtttttttKKKtttttssssPPPPPK.......",
    "...KaaabaaaaassssHHtPPPPPtttttttssssssPPPPPK.......",
    "...KaaaaaaaaJsssHHtPPPPPPPttttsHssssHsssssKCKK.....",
    "..KaaaaaaaaJJJHHHsttPPPPPtttssssHsHHssssssKCCCK....",
    ".KaaaKaaaaaJJJJJsssssssssssssssssHsssssssKCCCCCK...",
    ".KaKKKaaaaKKJJJJJsssssssssssssssssssssssKWCCCCCbK..",
    "KaK.KaaaaKCWKHJJJJsssssssssssssssssssssKWWCCCCCCK..",
    ".K..KaaaKKCaaKKHJJJssKKKssssssssssssssKWWWCCCCCCbK.",
    "....KaaKKCCWaabKKHHHKRRRKKKKKsssssssKKWWWCCCCCCCbK.",
    "....KaK.KCCWaaabbKKHHKPPRRRRMKKKssKKbaaWWCCCCCCCbaK",
    ".....K..KCCWWaabbbbKKKMRPPRRRRRMKKbbaaaCCCCCCCCCbaK",
    ".......KCCCCWWaabCbbRRKMRRPPRRRMKbbRaaCCCCCCCCCbbaK",
    ".......KCCCCCWWaabCCbRRKRRRPRRMMKRRaaaCCCCCCCCbbbaK",
    ".......KCCCCCCCaaaabCCRKMRRPRRMMKRRaaCCCCCCCCCbbaaK",
    ".......KACCCCCCCaaaaabCRKMRRRMMKRRaaCCCCCCCCCbbbaK.",
    ".......KACCCCCCCCaaaaaaKMRRRRMMKRRaCCCCCCCCCbbbaaK.",
    "........KACCCCCCCCCaaaKMRRRRMMMKRaaCCCCCCCbbbbaaK..",
    "........KAACCCCCCCCCCKRRRRMMMMKRRabCCCCCbbbbaaaaK..",
    "........KAAAAACCCCCCKRRRRMMMMKRRabbbbbbbbbbaaaaK...",
    ".........KAAAAAAAAAKRRRRMMMMKRRRbbbaabbbaaaaaaK....",
    ".........KbAAAAAAAKMRRMMMMMKRRRRRbaaaaaaaaaaKK.....",
    ".........KbbbAAAAAKRRMMMMMKRRRRRRaaaaabKKKKK.......",
    ".........KbbbbbbAKMRRMMMMKbRRRRRRaaaabbK...........",
    ".........KbbbbbbbKMRMMMMMKbbRRRRRaaabbbK...........",
    ".........KbbbbbbbKRRMMMMMMKaaaRRRRbbbbaK...........",
    ".........KbbbbbbaKRMMKMMMMKaaaaRRRbbaaaK...........",
    ".........KbbbbbbKMMMKaKKMMKaaabbbRaaaaaK...........",
    ".........KbbbbbbKMKKbbbbKKbbbbbbbbaaaaaKK..........",
    ".........KabbbbbbKbbbbbbbbbbbbbbbbaaaaaKBK.........",
    ".........KaabbbbbbbbbbbbbbbbbbbbbbaaaaaKBK.........",
    "..........KabbbbbbbbbbbbbbbbbbbbbbaaaaKBBDK........",
    "...........KKbbbbbbbbbbbbbbbbbbaaaaaKKBBDDK........",
    "...........KDKKbbbbbbbbbbbbbbaaaaaKKBBBDDDK........",
    "...........KDDBKKKbbbbbbbbbbbaaKKKDDDDDDDK.........",
    "...........KDDDBBBKKKKKKKKKKKKKDDDDDDDDDDK.........",
    "............KDDDDBBBBBBBBBBDDKKDDDDDDDDKK..........",
    "............KDDDDDDBBBBBBBDDDK.KKKKKKKK............",
    ".............KDDDDDDDDDDDDDDK......................",
    "..............KKDDDDDDDDDDDDK......................",
    "................KKDDDDDDDDKK.......................",
    "..................KKKKKKKK........................."
  ] };
  const helm = { x: -21, y: -21, rows: [
    "....................KKK....................",
    "...................KTTOK...................",
    "..................KTTTOJK..................",
    "..................KOTOOJK..................",
    "..................KOOOJHK..................",
    ".......KKK.......KKKJJHKKK.......KKK.......",
    "......KTTOK....KKOOOOOOOOOKK....KTTOK......",
    ".....KTTTOJK.KKOOOTTTTTTTOOOKK.KTTTOJK.....",
    ".....KOTOOJKKOOOTTTTTTTTTTTOOOKKOTOOJK.....",
    ".....KOOOJHJOOTTTTTTTTTTTTTTTOOJOOOJHK.....",
    "......KJJHJOOTTTTHHHHHHHHHTTTTOOJJJHK......",
    ".......KKHOOTTTHHHKKJJJKKHHHTTTOOHKK.......",
    "........KHOTTTHHKK.KJJJK.KKHHTTTOHK........",
    ".......KHOTTTHHJK..KJJJK..KJHHTTTOHK.......",
    ".......KOOTTHHJJJK.KJJJK.KJJJHHTTOOK.......",
    "......KHOTTHHHHJJJKKJJJKKJJJHHHHTTOHK......",
    "......KHOTTHKKHHJJJYYYYGJJJHHKKHTTOHK......",
    "......KHTTHHK.KHHYYYYYYGGOHHK.KHHTTHK......",
    "..KKKKHOTTHKKKKKHYYYOOOGGGHKKKKKHTTOHKKKK..",
    ".KTTOJHOTTHJJJJJYYYOOYOJGGOJJJJJHTTOHJTTOK.",
    "KTTTOJHOTTHJJJJJYYOOYOYJHOOJJJJJHTTOHTTTOJK",
    "KOTOOJHOTTHJJJJJGYOOYOJYHOOJJJJJHTTOHOTOOJK",
    "KOOOJHHOTTHHHHHHGGJYJJJJHOHHHHHHHTTOHOOOJHK",
    ".KJJHKHHTTHKKKKKGGGJJJHHOHHKKKKKHTTHHKJJHK.",
    "..KKKKHHOTHK...KJOGGHHHOHHJK...KHTOHHKKKK..",
    "......KHOTHHK.KJJHOOOOOHHHJJK.KHHTOHK......",
    "......KHOOTHKKJJJHHHHHHHHHJJJKKHTOOHK......",
    "......KHHOTHHJJJHHKKJJJKKHHJJJHHTOHHK......",
    ".......KHHOTHHJHHK.KJJJK.KHHJHHTOHHK.......",
    ".......KHHOOTHHHK..KJJJK..KHHHTOOHHK.......",
    "........KHHOOTHHKK.KJJJK.KKHHTOOHHK........",
    ".......KKJHHOOTHHHKKJJJKKHHHTOOHHJKK.......",
    "......KTTOJHHOOOTHHHHHHHHHTOOOHHJTTOK......",
    ".....KTTTOJHHHHOOOTTTTTTTOOOHHHHTTTOJK.....",
    ".....KOTOOJKKHHHHOOOOOOOOOHHHHKKOTOOJK.....",
    ".....KOOOJHK.KKHHHHHHHHHHHHHKK.KOOOJHK.....",
    "......KJJHK....KKKHHHHHHHKKK....KJJHK......",
    ".......KKK........KKTTOKK........KKK.......",
    "..................KTTTOJK..................",
    "..................KOTOOJK..................",
    "..................KOOOJHK..................",
    "...................KJJHK...................",
    "....................KKK...................."
  ] };
  const hand = { x: -5, y: -5, rows: [
    "...KKKKK...",
    "..KtttttK..",
    ".KtttttttK.",
    "KttttttttsK",
    "KttttttttsK",
    "KtttttttssK",
    "KtttsssssHK",
    "KsttttssHHK",
    ".KsssssHHK.",
    "..KHHHHHK..",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 17, 1, 1);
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
    const t = frame % 52;
    const angle=Math.sin(t*Math.PI/26)*0.6;
    const cs=Math.cos(angle),sn=Math.sin(angle);
    const hands=[];
    paint(sailor);
    for(const [x,y,sx,sy] of [[-13,-3,3,31],[13,3,34,31]]){
      const u=35+Math.round(x*cs-y*sn),v=38+Math.round(x*sn+y*cs);
      hands.push([u,v]);
      for(const r of [5,4,3]){
        for(let i=0;i<=18;i++){
          disc(r===5?"a":r===4?"A":"C",sx+Math.round((u-sx)*i/18),sy+Math.round((v-sy)*i/18),r);
        }
      }
    }
    turn(helm,0,0,angle*180/Math.PI,35,38,true);
    for(const [x,y] of hands) paint(hand,x,y);
    return canvas;
  };
})();
return mariner_iso;
},
function(){
const phoenix_iso = (() => {
  // 太陽の不死鳥　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    e: "#9d2037", o: "#ff6b22"
  };
  const firetails = { x: -4, y: 25, rows: [
    "..................................KK.......",
    "................................KKMMK......",
    "..............................KKMMMMMK.....",
    "............................KKMMMMMMMMK....",
    "..........................KKMMMMMMMRRMK....",
    "........................KKMMMMMMMRooRMMK...",
    "......................KKMMMMMMMMoYooRMMMK..",
    "....................KKMMMMMMRMMMYYooRRMMMK.",
    "..................KKMMMMMRRMMoRMMYoRRRMMMK.",
    "................KKMMMMMRRoMMGoRMMYoRRRMMMMK",
    "..............KKMMMMRRRooMMGoRRMMYoRRRMMMK.",
    ".......KKKKKKKMMMMRRRoooMMRGoRMMMYoRRMMMK..",
    ".KKKKKKMMMMMMRRRRRooooYMMRGoRRMMYoRRMMMMK..",
    "KMMMMMMRRRRRRRRRoooooYMMRoGoRRMoooRRMMMK...",
    ".KMRRRRRRRRRRooooooooRMRRGoRRMoooRRMMMK....",
    "..KKMRRRRRRooooRRRRRMMRRoGoRMoooRRMMMK.....",
    "....KKMMMRRRRRMMKKKKMRooGoMMooRRRMMMMK.....",
    "......KKMMMKKKKKKMMRooGGRMMooRRRMMMMK......",
    "........KKK..KMMMMooGGoRMMooRRRRMMMK.......",
    "............KMMMooGGooMMMooRRRRMMMK........",
    "..........KKMMRoGGooRMMMooRRRRMMMK.........",
    ".........KMMRRoGooRMMMMoRRRRRMMKK..........",
    "........KMRRooooRMMMMRoRRRRMMMK............",
    ".......KMRRoooRMMMMMMRRRRRMMMK.............",
    ".......KMRooRMMMKKKMRRRRRMMKK..............",
    "......KMRRRMMMKK.KMMRRRMMMK................",
    "......KMRRMMKK...KMMRRMMMK.................",
    ".....KMRRMMK....KMMRRRMMK..................",
    ".....KMRMKK.....KMMRRMMK...................",
    "....KMRMK.......KMMRMMK....................",
    "....KMKK........KMRRMMK....................",
    ".....K..........KMRMMK.....................",
    "................KMMMK......................",
    "................KMMK.......................",
    "................KMK........................",
    ".................K........................."
  ] };
  const farWing = { x: 29, y: -7, rows: [
    "....................K..........",
    "...................KMK.........",
    "..................KMMK.........",
    "..................KMMK.........",
    ".................KMRMK.........",
    "................KMRRMK.........",
    "................KMRRMK.........",
    "...............KMRRMMK.........",
    "..............KMMRRMMK.........",
    "..............KMRRRMMK.........",
    ".............KMMRRRMMK.....K...",
    "............KMMRRoRMK....KKMK..",
    "............KMMRooRMK...KMMMK..",
    "...........KMMRRoRMMK..KMMMK...",
    "..........KMMMRooRMK.KKMMRMK...",
    "..........KMMRooRRMKKMMRRRMK...",
    "........KKMMRRooRMMKMRRRRMMK...",
    ".......KMMMRRoooRMMMRRRRRMK....",
    "......KMMRRRoooRMMRRRRoRMMK....",
    "....KKMMRRGooooMRRRRooRRMK.....",
    "...KMMMRRGGoooRRRRoooRRMK...KK.",
    "..KMMMMRoGGoooRRooooRRMMKKKKMMK",
    "..KMMMRRGGGooRoooooRRMMKKMMMMK.",
    "..KMMMRGGGoooooGGooRMMMMMRRMK..",
    "..KMMMRGGGoGGGGGooRMMMRRRRMMK..",
    ".KMMMMGGGGGGGGGGoMMRRRRRRMMK...",
    ".KMMMRGGGGGGGGGoRRRRRRRRMMK....",
    ".KMMMGGGGGGGGGoRRooooRRMMK.....",
    ".KMMGGGGGGGGGoooooooRMMMMK.....",
    ".KMMGGGGGGGGGoooooRRMMMMK......",
    ".KMGGGGGGGGGooooRRRMMMMK.......",
    ".KMMMoooooooooMMMMMMMKK........",
    ".KMMMoooooMMMMMMMMMKK..........",
    "KMMMMMMMMMMMMMMMKKK............",
    "KMMMMMMMMMMMMMKK...............",
    "KMMMMMMMMMKKKK.................",
    "KMMMKKKKKK.....................",
    ".KKK..........................."
  ] };
  const body = { x: 15, y: -2, rows: [
    ".................K.............................",
    "................KMKK........K..................",
    ".................KMMK......KMK.................",
    "...........KK....KMRMK.....KMK.................",
    "..........KMMKKK..KMRMKK...KMMK................",
    "...........KMMMMKKKMRRRMK..KMRK................",
    "............KMMMMMMKMRRRMKKMMRK................",
    "............KMMRRMMMMMRRRMMMMRRK...............",
    ".............KMMRRRMMMRRGRMMMRRK...............",
    "..............KMMRRRRMMRRGRRMRGK...............",
    "...............KMMGGRRRRRGGRRRGMK..............",
    "...............KMMMGGGGGRRGGGRGRK..............",
    "................KMMMMYYGGGGGGGGGKK.............",
    ".................KMMMMGYYGGGGGGGMRK............",
    "..................KKMMMGGYYYYYYGMRRK...........",
    "..................KoooMMMGGGGGGGRRRRK..........",
    ".................KRYYoooMMMRooRRRRRReK.........",
    ".................KoooYYYYooooYYMMRRReK.........",
    "................KRMMMMMooYYYYMMMMRRReeK........",
    "................KRRMMMMMMKKWWKMMRRMMMeKK.......",
    "................KRRoMMMMMKKWWKMMRMOOOMMMK......",
    "..............KKMRRRRMMMMKKKKKMMRMOGGOOOMK.....",
    "............KKRMGRRRRRRMMKoooKMRMOGGYYGGOMK....",
    "..........KKRRRMMGRRRRRRMMKKKMMRMGYYGHYYGOMK...",
    ".........KRRRRMMRRGGRRRRRMMMRRRMGGGGGGGGYGOMK..",
    "........KRRRRMMRRRRRGGGGGRRRRRReMOGGGGGGGGGMK..",
    ".......KRRRRMMRRRReRRRGGRRRRRReeeMOOOOOOOGGGMK.",
    "......KRRRRMMRRRRRReGGRRRRReeeeeMMOOOOOOOOOOOMK",
    ".....KRRRRMMRRRRRRRReeeeeeeeeeeMMMMOOOMMOOOOMK.",
    "....KRRRRRRMMRRRRRRRRMeeeeeeMMMMMMKMMMKKMOOOMK.",
    "...KMRRRRRRMMMRRRRRRRRRMMMMMMMMMMK.KKK..KMOMK..",
    "..KMRRRRRRRRMMMRRRRRRRooGYYYYYGMMK.......KMK...",
    "..KMRRRRRRRRRMMMRRRRRRoGYYYYYYGMK.........K....",
    ".KMRRRRRRRRRRMMMMMoooooYYYYYYGMK...............",
    ".KMRRRRRRRRRoooooooooGGYYYYYGMK................",
    "KMMRRRRRooooooooooGGGGYYYYGGoMK................",
    "KMMRRRRRRoooooGGGGGGGYYYGGGoMK.................",
    "KMMRRRRRRRooGGGGGGGGGGGGGoMMK..................",
    "KMMMRRRRRRRooGGGGGGGGGGooMMK...................",
    "KMMMMRRRRRRRoooGGGGGGoooMMK....................",
    ".KMMMMRRRRRRRooooGGoooMMMK.....................",
    ".KMMMMMRRRRRRRooooooMMMKK......................",
    "..KMMMMMMMMMMMMooMMMMMK........................",
    "...KMMMMMMMMMMMMMMMMKK.........................",
    "....KKMMMMMMMMMMMKKK...........................",
    "......KKKKKKKKKKK.............................."
  ] };
  const wing = { x: -1, y: -7, rows: [
    "......K............................",
    ".....KMK...........................",
    ".....KMMK..........................",
    ".....KMMMK.........................",
    ".....KMRMMK........................",
    ".....KMRRMMK.......................",
    ".....KMMRRMK.......................",
    "......KMRRRMK......................",
    "......KMRRRRMK.....................",
    "......KMRRRRRMKK...................",
    "......KMMRRRRRMMK..................",
    "......KMMRoRRRRMMKK................",
    "......KMMRoooRRRRMMKK..............",
    "......KMMRRoooRRRRMMMK.............",
    ".......KMMRoooooRRRMMMKK...........",
    ".......KMMRRoooooRRRRMMMK..........",
    ".K......KMRRoooooooRRRMMMK.........",
    "KMKK....KMMRRoGooooooRRRMMK........",
    "KMMMKK...KMRRooGGoooooRRRMMK.......",
    ".KMMMMKK.KMMRRoGGGGoooooRRMK.......",
    ".KMRMMMMKKKMMRooGGGGGooooRMMK......",
    ".KMMRRMMMMKMMRRoGGGGGGGoooRMMK.....",
    "..KMRRRRMMMMMMRRoGGGGGGGYooMMMK....",
    "..KMMRRoRRMMMMRRRoGGGGGGGYGRMMK....",
    "...KMMRRooRRMMMRRRoGGYGGGYYGMMMK...",
    "....KMMRRoooRRMMRRRGGGYYGGYYoMMMK..",
    "....KMMRRRooooRRRRRRGGGYYYYYYoMMK..",
    ".....KMMRRooooooRRRRRGGYYYYYYYMMK..",
    "......KMMRRoooGGooooRRGGYYYYYYYMK..",
    ".......KMMRRoooGGGGoooGGGYYYYYYMK..",
    "........KMMMRoooGGGGGGGGGGYYYYYMK..",
    "...KKKKK.KMMMRRooGGGGGGGGGYYYYYYRK.",
    "..KMMMMMKKKMMMRRRooGGGGGGGGYYYYRRK.",
    "...KMMMMMMMMMMMRRRRoGGGGGGGGGYRoRK.",
    "....KMRRRRRRMMMMMRRRooRRRooooRooRRK",
    ".....KKRRRRRRRoooooooooRRRRRRoRRoRK",
    ".......KMRRoooooooooooooRRRRRRRRoRK",
    "........KMMRRRooooooRRRRRRRRRRRRRK.",
    ".........KKMMRRRRRRRRRRRRRRRRRRRRK.",
    "...........KKMMRRRRRMMMMMMMMMMRRMK.",
    ".............KKKMMMMMMMMMMMMMMKKK..",
    "................KKKMMMMMKKKKKK.....",
    "...................KKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 21, 1, 1);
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
    const t = frame % 36;
    const phase=t*Math.PI/18, flap=Math.sin(2*phase);
    const y=Math.round(2*Math.cos(phase*2));
    each(firetails,(x,v,c,i,j)=>dot(x+Math.round(j*Math.sin(2*phase-j/5)/6),v+y,c));
    turn(farWing,34,26,0.16*flap*180/Math.PI,-17,y-3,true);
    paint(body,0,y);
    turn(wing,28,29,(-0.26+0.36*flap)*180/Math.PI,0,y,true);
    for(const i of [0,1,2]){
      const age=(t+6*i)%18;
      if(age<14){
        const u=14+i*7-Math.floor(age/2),v=39+age;
        disc("G",u,v,1); dot(u,v,"Y");
      }
    }
    return canvas;
  };
})();
return phoenix_iso;
},
function(){
const frog_iso = (() => {
  // 雨宿りのカエル　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", u: "#59cafa",
    F: "#fff2ce", I: "#ffdf9e", n: "#bcf4ff", Q: "#0b5263"
  };
  const frog = { x: 4, y: 14, rows: [
    "...............KKKKK...............KKKKKKK...........",
    ".............KKUUUUUKK............KULLUUUUK..........",
    "...........KKLLLLLUUUUKK........KKLLLLLLUUUKK........",
    "..........KLLLLLLLLUUUUUK......KULLLLLLLUUUUNK.......",
    ".........KLLLLLLLLLUUUUUUK.....KLLLLLLLLUUUUUK.......",
    "........KULLLLLLLLLLUUUUUNK...KLLLLLLLLLUUUUUNK......",
    "........KLLLLLLLLLLUUUUUUUKKKKULLLLLLLLLUUUUUNVK.....",
    ".......KULLLLLLLLLLUUUUUUUNUUUULLLLLLLLUUUUUUNNK.....",
    ".......KULLLLLLLLLUUUUUUUUNLUUUULLLLLLUUUUUUUNVK.....",
    "......KUULLLLLLLLUUUUUUUUNNVLLUUUUUUUUUUUUUUUNVK.....",
    "......KUUULLLLLLUUUUUUUUUNNVLLUUUUUUUUUUUUUUNNVK.....",
    "......KUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVK.....",
    "......KUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVVK.....",
    "......KUUUUUUUUUUUUUUUUUULLLLLLLUUUUUUUUUUNNVVK......",
    "......KUUUUUUUUUUUUUUUUULLLLLLLLLUUUUUUUUUUUVNK......",
    ".....KUUUUUUUUUUUUUUUUUUULLLLLLLUUUUUUUUUUUUUNVK.....",
    ".....KUULLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUPPPVK.....",
    ".....KUULNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUPPPPPK.....",
    ".....KUUUUNUUUUUUUUUUUUUUUUVUUVUUUUUUUUUUUUPPPVK.....",
    ".....KUUUUUPPPPPUUUUUUUUUUUUUUUUUUUUUUUUUUUFVVVK.....",
    ".....KUUUUPPPPPPPUUUUUUUUUUUUUUUUUUUUUUUUFVVVVVK.....",
    ".....KUUUUUPPPPPUVVUUUUUUUUUUUUUUUUUUFFVVVFFVVVK.....",
    "......KUUUUUUUUUFFFVVVVVVVUUUUUFFFFVVVVFFFFVVVK......",
    "......KKUUUUUUUUUFFFFFFFFFVVVVVVVVVFFKKKFFFVVKK......",
    "......KUKNUUUUUUUFFFFFFFFFFFFFFFFFFFKNNNKFVVKUNK.....",
    ".....KUUUKNNNUUUUUFFFFFFFFFFFFFFFFFKULUNNKVKKUNK.....",
    ".....KUUUUKVNNNNNNNFFFFFFFFFFFFFFFFKULUNNKKUUKNNK....",
    ".....KUUUUUKKKNNNNNNNFFFFFFFFFFFFFKULUUNNVKUUUKNK....",
    ".....KUUUUUUUUKKVVVVVVVFFFFFFFFFFFKULUUNNVKUUUNKK....",
    ".....KUUUUUUUUUWKKKKKVVVVVVVVVVVKKVULUNNVKUUUUNNK....",
    ".....KKKKKKKKUUWWWWWWKKKKKKKKKKKUKVULUNNVKUUUUNNK....",
    "....KKLLLLUUUKKFWWWWWWWWWWWWWWKUUKULUUNNVKUUUUNVK....",
    "...KLLLLLLLUUUUKFWWWWWWWWWWWWWKUUKULUUNNVKUUUNNVK....",
    "..KLLLLLLLLUUUUUKFWWWWWWWWWWFFKUKVULUNNVKUUUNNVVKK...",
    ".KLLLLLLLLLUUUUUNKFFFWWWFFFFFFFKKULLLUUVKUNNNVVLLUKK.",
    "KULLLLLLLLUUUUUUNNKFFFFFFFFFFFFKULLLLUUUNKNVLULLLUUNK",
    "KUULLLLLLUUUUUUUNNKFFFFFFFFFFFIKLLLLLUUUUKULLUUUUUUNK",
    "KUUUUUUUUUUUUUUUNVKIFFFFFFFIIIKUUUUUUUUUNVKNUUNUUUNVK",
    "KUUUUUUUUUUUUUUNNVKIIIIIIIIIIIIKUUVUUVUNVKUVUUVVVVKK.",
    "KUUUUUUUUUUUUUNNVVKKIIIIIIIIIINKNVUUVNNVVKVUVVVKKK...",
    ".KUUUUUUUUUUNNNVVLLUKKNNNNNNNNNNKKNNVVVKKVVVKKK......",
    "..KNUUUUUNNNNVLULLLUUNKVNNNNNNNNNKKKKKK..KKK.........",
    "...KNNNNNNNLULLUUUUUUNKVVVVVKKKKK....................",
    "....KKVVVULLUNUUNUUUNVKKKKKK.........................",
    "......KKKUUUUVUUVVVVKK...............................",
    "........KUUUVUVVVKKK.................................",
    ".........KKVVVKKK....................................",
    "...........KKK......................................."
  ] };
  const eyes = { x: 14, y: 17, rows: [
    "..........................WWWWW....",
    ".....WWWWW..............WWWWWWWWW..",
    "...WWWWWWWWW...........WWWWWWWWWWW.",
    "..WWWWWWWWWWW..........WWWWWWKKKWW.",
    ".WWWWWWKKKKKWW........WWWWWKKKWWWKW",
    "WWWWWWKKKKKKKWW.......WWWWWKKKWWWKW",
    "WWWWWKKKKWWWKKW.......WWWWKKKKWWWKK",
    "WWWWKKKKKWWWKKK.......WWWWKKKKKKKKV",
    "WWWWKKKKKWWWKKK.......WWWWKKKKKKKKV",
    "WWWWKKKKKKKKKKV........WWWWKLKKKKV.",
    "WWWWKKKKKKKKKKV........WWWWKKKKKVV.",
    "WWWWKKKLKKKKKVV.........WWWWWVVVW..",
    ".WWWWKKKKKKKVV............WWWWW....",
    "..WWWWKKKKKVV......................",
    "...WWWWVVVVV.......................",
    ".....WWWWW........................."
  ] };
  const closed = { x: 16, y: 23, rows: [
    "......................V........V",
    ".....................V.VVVVVVVV.",
    ".V........V...........VVVVVVV...",
    "V.VVVVVVVV......................",
    ".VVVVVVV........................"
  ] };
  const leaf = { x: -3, y: -8, rows: [
    ".............................KKKKKK..............................",
    "........................KKKKKVVVVVVKKKK..........................",
    "......................KKVVVVUUUUVVVVVVVKKKK......................",
    "....................KKVVVVUUUULLLUUUVVVVVVVKK....................",
    "..................KKVVVUUUUULLLLLLLLLUUUNVVVVKK..................",
    "................KKVVVUUUULLLLLLLLLLLLLLLUUUUNVVKK................",
    "..............KKVVUUUULLLLLLLLLLLLLLLLLLLLLLUUNVVKK..............",
    "............KKVVUUUULLLLLLLLLLLLLLLLLLLLLLLLLLUUNVVKK............",
    "..........KKVVUUUULLLLLLLLLLLUUUUUUUULLLLLLLLUUUUUUNVKK..........",
    ".........KVVUUUULLLWWLLLLLLULLLLLLLLLUUUUUUUULLLUUUUUNVKK........",
    ".......KKVUUUULLLWWLLLLLUULLNNULLNNNNNUUUUUUUUUULLUUUUUNVK.......",
    "......KVVUUULLLLLLLLLUUULLNNULUUUULLUUNNNNNUUUUUUULLLUUUNVK......",
    ".....KVUUULLLLLLLLLUUULLNNUUUULUUUUULLLUUUUNNUUUUUUUULLLUNNK.....",
    "...KKVUULLLLLLLLLUUULLNNUUUUUULUUUNUUUULLLUUUNUNNNNUUUUULLUNKK...",
    "..KVUULLLLLLLLLUUULLNNUUUUUUUULUUNNNNNUUUULLUUNNNNNNNNNUUUUUNVK..",
    ".KUULLLLLLLLLUUULLUNUNNUUUUUUULUUNNNNNNNNUUULLLUNNNNNVVVNNNUUNNK.",
    "KUUUULLLLLLUUULLUUNNNNNNUUUUUUULUNNNNNNNNNNNUUULLNNVVVVVVVVVVNNNK",
    ".KUUUUULLUUULLUNNNNNNNNNNNUUUUULNNNNNNNNNNNNNNNUUNVVVVKKKKKKKKKK.",
    "..KVUUUUUUUNNNNNVVVVVNNNNNNUUUULNNNNVVVVVVNNNNNNVVVVVK...........",
    "...KVVUUNNVVVVVVVVVVVVVVNNNNUUUNNNVVVVVVVVVVVVVVVVVVK............",
    "....KKVVVVVVVVVVVKKKKVVVVVNNNNUNNVVVVVVVVVVVVVVVVVKK.............",
    ".....KKVVVVKKKKKK....KKKVVVVVNNVVVVVVKKKKKKVVVVVVK...............",
    ".....KVKKKKK............KKVVVVVVVVVKK......KKKKKK................",
    "......KVLNNVK.............KKKVVVKKK..............................",
    "......KVLNNVK................KKK.................................",
    "......KVLNNVK....................................................",
    "......KVLNNVK....................................................",
    "......KVLNNVK....................................................",
    "......KVLNNVK....................................................",
    "......KVVLNNK....................................................",
    ".......KVLNNVK...................................................",
    ".......KVLNNVK...................................................",
    ".......KVLNNVK...................................................",
    ".......KVLNNVK...................................................",
    ".......KVLNNVK...................................................",
    ".......KVLNNVK...................................................",
    ".......KVVLNNK...................................................",
    "........KVLNNVK..................................................",
    "........KVLNNVK..................................................",
    "........KVLNNVK..................................................",
    "........KVLNNVK..................................................",
    "........KVLNNVK..................................................",
    "........KVLNNVK..................................................",
    "........KVVLNNK..................................................",
    ".........KVLNNVK.................................................",
    ".........KVLNNVKKKKK.............................................",
    ".........KVLNNKNUNNNK............................................",
    ".........KKKKKNUUUNNVK...........................................",
    "........KULUUUUUUUUNVK...........................................",
    ".......KLLLLUUUUUUNNVK...........................................",
    "......KLLLLLUUUNUNNNVK...........................................",
    "......KLLLLLUUUNNNNVVK...........................................",
    ".....KUUUNNNNNNNVNVVK............................................",
    "......KUUUUUUUNNNVVK.............................................",
    "......KUUUUUUNNVVVK..............................................",
    ".......KNNNNNVVVVK...............................................",
    "........KVVVVVVVK................................................",
    ".........KKKKKKK................................................."
  ] };
  const drip = { x: 53, y: 11, rows: [
    ".....K.....",
    "....KQK....",
    "....KQQK...",
    "...KQQQK...",
    "...KQnQQK..",
    "..KnnnnnK..",
    ".KnnnnnnuK.",
    ".KnnWnnnnK.",
    "KnnWWnnnuuK",
    "KnnWnnnnuQK",
    "KnnnnnnuuQK",
    ".KnnnnuuQK.",
    ".KuuuuuQQK.",
    "..KQQQQQK..",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 17, 1, 1);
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
    const k=t%24;
    paint(frog);
    paint(k>=14&&k<=16?closed:eyes);
    paint(leaf);
    if(k<19)paint(drip,0,-4+Math.floor(Math.max(0,k-7)**2/4));
    return canvas;
  };
})();
return frog_iso;
},
function(){
const quiver_iso = (() => {
  // 矢筒と矢　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", a: "#202e63",
    c: "#258ee8", h: "#512531", o: "#ff6b22", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", X: "#2c4fb0",
    d: "#64ceff", I: "#ffdf9e", J: "#aa5128"
  };
  const strap = { x: -3, y: 16, rows: [
    ".............KKKKKKKK...............................",
    "...........KKUUUUUUNNKKKKKK.........................",
    ".........KKUUUUUUUUUUUUUUNNKK.......................",
    ".......KKUUUUUUUUUUUUUUUUUUNNK......................",
    "......KUUUUUUUUUUUUUUUUUUUUUNNKK....................",
    ".....KUUUUUUUUUUUUUUUUUUUUUUUUNNK...................",
    "....KUUUUUUUUNNVVVVUUUUUUUUUUUUNNKK.................",
    "....KUUUUUUNNVVVVVVVVVVVVUUUUUUUUNNK................",
    "...KUUUUUNNVVVVKKKKVVVVVVVVUUUUUUUNNK...............",
    "...KUUUUUNVVVKK....KKKKKKVVVUUUUUUUNNKK.............",
    "..KUUUUULNVKK............KKVVVUUUUUUUNNK............",
    "..KUUUUULVVK...............KVVVUUUUUUUNNKK..........",
    ".KUUUUULNVK.................KKVVVUUUUUUUNNK.........",
    ".KUUUUULVVK...................KVVVUUUUUUUNNKK.......",
    "KUUUUULNVK.....................KKVVUUUUUUUUNNK......",
    "KUUUUULVVK.......................KVVVUUUUUUUNNK.....",
    "KUUUULNVK.........................KVVVUUUUUUUNNK....",
    "KUUUULNVK..........................KKVVVUUUUUUNVK...",
    "KUUUULNVK............................KVVVUUUUUNNK...",
    "KUUUULNVK.............................KKVVUUUUUNVK..",
    "KUUUUULVK...............................KVUUUUUNNK..",
    "KUUUUULVKK...............................KVUUUUUNVK.",
    "KUUUUUGGGGK..............................KVUUUUUNVK.",
    "KVUUGGGGYGGK..............................KUUUUUNNK.",
    "KVUGGGYYJGGHK.............................KVUUUUUNVK",
    ".KGGYYJJGGGHK.............................KVUUUUUNVK",
    ".KYYJJGGGGHK...............................KUUUUUNVK",
    "KHGGGGGGGHHK..............................KUUUUUNNVK",
    "KHHGGGGHHHNNKK............................KUUUUUNVVK",
    ".KHHHHHHHLLUNNKK..........................KUUUUUNVK.",
    "..KHHHUUUUULLUNNKK......................KKUUUUUNNVK.",
    "...KKVVUUUUUULLUNNK...................KKUUUUUUUNVVK.",
    ".....KVVUUUUUUULLNNK.......KKKKKKKKKKKUUUUUUUUNNVK..",
    "......KVVVUUUUUUUUNVK.....KUUUUUUUUUUUUUUUUUUNNVVK..",
    ".......KVVVVUUUUUNNVK....KUUUUUUUUUUUUUUUUUUNNVVK...",
    "........KKVVVVUUNNVVK...KUUUUUUUUUUUUUUUUUNNVVVK....",
    "..........KKVVVVVVVK....KVUUUUUUUUUUUUUUNNVVVVK.....",
    "............KKVVVVK.....KVVUUUUUUUUUUUNNVVVVKK......",
    "..............KKKK.......KVVVVVVVVVVVVVVVVKK........",
    "..........................KVVVVVVVVVVVVVKK..........",
    "...........................KKKKKKKKKKKKK............"
  ] };
  const mouth = { x: 16, y: 14, rows: [
    "....KKK..........................",
    "..KKYYYKKKK......................",
    ".KYYYYYYYYYKKK...................",
    ".KYYYYYYYYYYYYKK.................",
    ".KYYhhhhhhYYYYYYKK...............",
    "KHYYhhhhhhhhhYYYYYK..............",
    "KHGYhhhhhhhhhhhYYYYKK............",
    "KHGYhhhhhhhhhhhhhYYYYK...........",
    ".KHGYhhhhhhhhhhhhhhYYYKK.........",
    ".KHGGYhhhhhhhhhhhhhhYYYYK........",
    "..KHGGYhhhhhhhhhhhhhhhYYYK.......",
    "..KHHGGYhhhhhhhhhhhhhhhYYYK......",
    "...KHHGGYhhhhhhhhhhhhhhhYYYK.....",
    "....KHHGGYhhhhhhhhhhhhhhhYYYK....",
    ".....KHHGGGhhhhhhhhhhhhhhhYYYK...",
    "......KHHHGGYhhhhhhhhhhhhhhYYYK..",
    ".......KHHHGGGhhhhhhhhhhhhhhYYK..",
    "........KHHHGGGYhhhhhhhhhhhhhYYK.",
    ".........KKHHHGGGYhhhhhhhhhhhYYK.",
    "...........KHHHHGGGYhhhhhhhhhYYHK",
    "............KKHHHHGGGGYhhhhhhYYHK",
    "..............KKHHHHGGGGGGYYYGGHK",
    "................KKHHHHHGGGGGGGHK.",
    "..................KKHHHHHHHHHHHK.",
    "....................KKKKHHHHKKK..",
    "........................KKKK....."
  ] };
  const white = { x: 17, y: -5, rows: [
    ".........K.....",
    ".....K..KJK....",
    "....KWKKJJJKK..",
    "....KWBKJJJKBK.",
    "...KWWWBWJJBCK.",
    "...KWWWBWJBCCK.",
    "..KBWWWBWBBCCBK",
    "..KWWWWWWBCCCBK",
    ".KBWWWWWBCCCCBK",
    ".KBWWBWWBCCCCBK",
    ".KBWWWBWBCCCCBK",
    ".KBWWWBWBCCCCK.",
    ".KBWWWWWBCCCBK.",
    ".KWWWWWWBCCBBK.",
    "KBWWWWWBBBBCBK.",
    "KBWWWWWBBCCCK..",
    "KBWWWWWBCCCBK..",
    "KBBWWWWBCCCBK..",
    ".KBWWWWBCCBBK..",
    ".KBBWWWBCCBK...",
    "..KBWWBBCBBK...",
    "...KBWBBBBK....",
    "...KBWBBKK.....",
    "....KBJJK......",
    "...KHHJJK......",
    "....KIHHHK.....",
    "...KJIJHK......",
    "...KJIJHK......",
    "...KIJJK.......",
    "...KIJJK.......",
    "...KIJJK.......",
    "...KIJJK.......",
    "...KIJJK.......",
    "..KIJJHK.......",
    "..KIJJHK.......",
    "..KIJJK........",
    "..KIJJK........",
    "..KIJJK........",
    "..KIJJK........",
    ".KIJJHK........",
    ".KIJJHK........",
    ".KIJJK.........",
    ".KJJJK.........",
    ".KHJHK.........",
    ".KHHHK.........",
    "..KKK.........."
  ] };
  const blue = { x: 26, y: 10, rows: [
    "...............................KK.....",
    "...........................KKKKacKK...",
    ".........................KKaaaccaKJK..",
    ".......................KKaaaccccaJJJK.",
    "......................KaaacccccaadJHK.",
    ".....................KaaccdccccddJHHK.",
    "...................KKaaccdcaccdaaaaaaK",
    "..................KaaccddcaccdaaaaXXK.",
    ".................KaaccdcccaddaaXXXXaK.",
    ".................KaacdcccadaaXXXXXaK..",
    ".................KaacdcccdaaXXXXXaaK..",
    ".................KaadccddaaXXXXXaaK...",
    "................KaacdcdaaaaaaXaaaK....",
    "................KaaccdaaXXXXXaaKK.....",
    "...............KKaaddaXXXXXXaKK.......",
    "..............KHKadaaXXXXXaaK.........",
    "..............KIHJJaaaaaaaKK..........",
    ".............KIJJHHHKKaaKK............",
    "...........KKIJJJHHK..KK..............",
    "..........KIIJJHHHHK..................",
    ".........KIJJJHHKKK...................",
    ".......KKIJJJHHK......................",
    "......KIIJJHHHK.......................",
    ".....KIJJJHHKK........................",
    "...KKIJJJHHK..........................",
    "..KIIJJHHHK...........................",
    ".KIJJJHHKK............................",
    "KJJJJHHK..............................",
    "KHJHHHK...............................",
    "KHHHKK................................",
    ".KKK.................................."
  ] };
  const red = { x: 23, y: 0, rows: [
    "...................K..K....",
    "..................KRKKJK...",
    ".................KRRKJJJK..",
    "...............KKRRRJPJHK..",
    "..............KMMRRRPJJHKK.",
    ".............KMMRRRRPJHMoMK",
    "............KMMRRRRPMMMooMK",
    "...........KMMRPRRRPMooooMK",
    "...........KMMPRMRPMooooMK.",
    "..........KMMRPRMRPoooooMK.",
    "..........KMMPRRMPMooooMMK.",
    ".........KMMRPRRMPoooooMK..",
    ".........KMMPRRRPMooooMMK..",
    "........KMMRPRRPMooMMoMK...",
    "........KMMRPRRPoMMooMK....",
    ".........KMRPRPMooooMMK....",
    ".........KMMPRPoooooMK.....",
    ".........KMMRPMooooMK......",
    ".........KMMRPoooMMK.......",
    "..........KMPMMMMMMK.......",
    ".........KKMMMMMMMK........",
    "........KHIJJHKKKK.........",
    ".........KHHJHK............",
    "........KIJJHHK............",
    ".......KJIJHHK.............",
    ".......KIJJHK..............",
    "......KJIJHK...............",
    "......KIJJHK...............",
    ".....KIJJHK................",
    ".....KIJJHK................",
    "....KIJJHK.................",
    "...KJIJHHK.................",
    "...KIJJHK..................",
    "..KJIJHK...................",
    "..KIJJHK...................",
    ".KJIJHK....................",
    ".KIJJHK....................",
    "KJJJHK.....................",
    "KHJHHK.....................",
    "KHHHK......................",
    ".KKK......................."
  ] };
  const bag = { x: 3, y: 18, rows: [
    "...............KK...........................",
    "..............KGYK..........................",
    "..............KGYK..........................",
    ".............KGGYK..........................",
    ".............KHGGK..........................",
    "............KHHGGYK.........................",
    "............KHHGGGYK........................",
    "...........KHJHGGGYYK.......................",
    "...........KHJHHGGGYYK......................",
    "..........KHJJHHGGGGYYK.....................",
    "..........KHJJJHHGGGGYYK....................",
    ".........KHJJJJJHHGGGGGYKK..................",
    ".........KHJJJJOHHHGGGGGYYK.................",
    "........KHJJJJJOOHHHGYGGGYYKK...............",
    "........KHJJJJOOOOHHYGGGHGGYYKK.............",
    ".......KHJJJJJOOOOOOYGUGGHGGGYYKK...........",
    ".......KHJJJJOOOOOOYGUUUGGGGGGGYYKKK......K.",
    "......KHJJJJJOOOOOOYGULUVGHGGGGGOYYGKKKKKKGK",
    "......KHJJJJOOOOOOYGUUUUUVGHGGGOOOOOGGGGGOOK",
    ".....KHJJJJJOOOOOHGUUUUUVGHHHHGOOOOOOOOOOOK.",
    ".....KHJJJJOOOOOOGGVUUVVVGHHHHHHOOOOOOOOOOK.",
    "....KHJJJJJOOOOOHHGGVVVVGHJJJJHHhhhhhOhhhK..",
    "....KHJJJJOOOOOOOHHGGGVGHHJJJJHHhhhhhhhhK...",
    "...KHJJJJOOOOOOOOOHHHGGGHJJJJHHHHHHHHHhhK...",
    "...KGJJJJOOOOOOOOOOHHHGHJJJJHHHHHHHHHhhK....",
    "..KGGJJJOOOOOOOOOOOOOHHHJJJHHHHHHHHHHhK.....",
    "..KGGHJJOOOOOOOOOOOOJJHJJJJHHHHHHHHHhK......",
    ".KHGGHJOOOOOOOOOOOOJJJJJJJHHHHHHHHHhK.......",
    ".KHGGGHOOOOOOOOOOOOJJJJJJHHHHHHHHHhhK.......",
    "KHJHGGHHOOOOOOOOOOJJJJJJJHHHHHHHHhhK........",
    "KHJHGGGHHOOOOOOOOJJJJJJJHHHHHHHHHhK.........",
    "KHJJHGGGHHOOOOOOOJJJJJJHHHHHHHHHhK..........",
    "KHJJHGGGGHHOOOOOJJJJJJJHHHHHHHHhhK..........",
    "KHHJOHGGGGHHOOOJJJJJJJHHHHHHHHhhK...........",
    "KHHJOOHGGGGGHHOJJJJJJHHHHHHHHHhK............",
    ".KHHOOOHGGGGGHHJJJJJJHHHHHHHHhK.............",
    "..KHHOOOHGGGGGGHHJJJHHHHHHHHhK..............",
    "..KHHHOOOHHGGGGGGHHHHHHHHHHhhK..............",
    "...KHHHOOOHHGGGGGGOOhhhhhhhhK...............",
    "....KHHHOOOOHHGGGOOOOOOOOOOK................",
    ".....KHHHHOJJJHHHOOOOOOOOOK.................",
    "......KKHHHHJJJJHHhhOOOhhhK.................",
    "........KHHHHHJJHHHHHHHHhK..................",
    ".........KKHHHHHHHHHHHHhK...................",
    "...........KKHHHhhhhhhhK....................",
    ".............KKKKhhhKKK.....................",
    ".................KKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 19, 1, 1);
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
    const lift=Math.sin(t*Math.PI/48)**2;
    const wiggle=Math.sin(t*Math.PI/6)*lift;
    paint(strap);
    paint(mouth);
    turn(white,22,23,0.13*wiggle*180/Math.PI,0,0,true);
    turn(blue,39,30,-0.15*wiggle*180/Math.PI,0,0,true);
    paint(red,Math.round(7*lift),-Math.round(10*lift));
    paint(bag);
    return canvas;
  };
})();
return quiver_iso;
},
function(){
const edamame_iso = (() => {
  // 弾ける枝豆　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };
  const pod = { x: -3, y: 4, rows: [
    "....................................................KK.........",
    "..................................................KKNNKK.......",
    "................................................KKNNNNNNKK.....",
    ".............................................KKKNLLNNNNNNNKK...",
    "...........................................KKLLLLLLLUUUNNNNNKK.",
    "..........................................KLLLLLLLLUUUUUNNNNNNK",
    "........................................KKLLLLYLLLLLVVVVVVVVVNK",
    ".......................................KNLLLYYYYYLLLLUNNVVVVUK.",
    ".....................................KKNLLLYYYYYYYLLLLUNNVVULUK",
    "...................................KKNNNLLYYYYYYYLLLLLUUNVVULUK",
    "..................................KNNNNLLLYYYYYYLLLLLLUUNVULUK.",
    "................................KKNNNNNLNLLYYYYLLLLLLUUUNNULUK.",
    "..............................KKNNNNNNNNLLLLLLLLLLLLLUUUNULUVK.",
    "............................KKNLLLLNNNLLULLLLLLLLLLLUUUNNULUVK.",
    "..........................KKLLLLLNNNLUUUULLLLLLLLLLUUUUNULUVVK.",
    ".........................KLLLLLNNNLUUUUUUULLLLLLLUUUUUNNLUUVVK.",
    "........................KLLLLNNNNNNNNNNUUUUUUUUUUUUUUNNLUUVVVK.",
    "......................KKLLLLNNNNVVVVVNNNUUNUUUUUUUUNNLLUUVVVK..",
    "....................KKNLLLNNNVVVVVVVVVVNNUNNNNNNNNNNLUUUNVVVK..",
    "...................KNNLLNNNNVVVVVVVVVVVNNUUNNNNNNNNLUUUNVVVK...",
    ".................KKNNLLNLNNVVVVVVVVVVVVVNNUUUULNNLLUUNNVVVVK...",
    "..............KKKNNNNNNLUNVVVVVVVVVVVVVVNNUUULLLLUUUNNNVVVK....",
    "...........KKKLLLLLNNLLUNNVVVVVVVVVVVVVVNNULLUUUUUUNNNVVVK.....",
    ".........KKLLLLLLLNNLUUUNVVVVVVVVVVVVVVVNULUUUUUUNNNNVVVK......",
    "........KLLLLLLLLNLLUUUNNVVVVVVVVVVVVVVNNLUUUNNNNNNNNVKK.......",
    ".......KLLLLYLLLLLUUUUUNNVVVVVVVVVVVVVVNULUVVNNNNNKKKK.........",
    "......KLLLYYYYYLLLLUNNUNNVVVVVVVVVVVVVNNLUUVNNNNKK.............",
    ".....KLLLYYYYYYYLLLLUNNUNNVVVVVVVVVVVNNLUUVVNNNK...............",
    "....KLLLYYYYYYYLLLLLUUNUNNVVVVVVVVVVNLLUUVVVNKK................",
    "....KLLLYYYYYYLLLLLLUUNUUNNNVVVVVNNLLUUUVVVNK..................",
    "...KLLLLLYYYYLLLLLLUUUNNUUNNNNNNNLLUUUUVVVNK...................",
    "...KLLLLLLLLLLLLLLLUUUNUUUUULNNLLUUUUNVVVKK....................",
    "...KLLLLLLLLLLLLLLUUUNNUUULNNLLUUUUNNVVVK......................",
    "..KLLLLLLLLLLLLLLUUUUNNLLLLLLUUUUNNNVVVK.......................",
    "..KLLLLULLLLLLLUUUUUNNLLLUUUUUUNNNNNVKK........................",
    "..KLLLVNUUUUUUUUUUUNLLUUUUUUUNNNNNNKK..........................",
    "..KNLVVNNUUUUUUUUNLLUUUUUVVNNNNNNKK............................",
    ".KNNVVVVNNNNNNNNLLUUUUNVVVNNNNNKK..............................",
    "KNNVLLLLLNNNNNLLUUUUNUVVVVNNNKK................................",
    ".KNUUUUUULLLLLUUUUNUUVVVVNNKK..................................",
    "..KKUUUUUUUUUUUUNUUNNVVVNKK....................................",
    "....KNUUUUUUUUUUUNNNVVVKK......................................",
    ".....KNUUUUUUNNNNNNVVVK........................................",
    "......KKNNNNNNNNNNNVKK.........................................",
    "........KKKKNNNNNKKK...........................................",
    "............KKKKK.............................................."
  ] };
  const husk = { x: -3, y: -1, rows: [
    ".................................................................K.",
    "................................................................KNK",
    "...............................................................KNNK",
    "...............................................KK.............KNLK.",
    "...........................................KKKKLUKKKK.........KLNK.",
    ".........................................KKLLLLLUUUUUKKKKKKKKKLNNK.",
    "........................................KLLLLLLLUUUUUNNNNNNNNLNNNK.",
    ".......................................KLLLLLLLLUUUULLLLLLLLLNNNK..",
    "......................................KLLLLLLLLUUYYUUUNNNNNNNNNNK..",
    ".....................................KLLLLLLLLYYYUUUUUUNNNNNNNNK...",
    ".....................................KLLLLLLLYLUUUUUUUUUNNNNNNK....",
    "....................................KLLLLLLYYLUUUUUUUUUUNNNNNNK....",
    "....................................KLLLLLYLLLUUUUUUUUUUNNNNNK.....",
    ".............................KKKKKKKLLLLLLLLLLUUUUUUUUUNNNNNK......",
    "..........................KKKLLLUUUULLLLLLLLLUUUUUUUUUUNNNNNK......",
    "........................KKLLLLLLUUUULLLLLLLLLUUUUUUUUUNNNNNLNK.....",
    ".......................KLLLLLLLUUUUULLLLLLLLUUUUUUUUUUNNNNLNK......",
    "......................KLLLLLLLLUUUUULLLLLLLLUUUUUUUUUUNNNLNK.......",
    ".....................KLLLLLLLLLUUYYYLLLLNLLUUUUUUUUUUNNNNLNK.......",
    "....................KLLLLLLLLYYYYUUUULLLNLUUUUUUUUUUUNKNLNK........",
    "...................KLLLLLLLLYLUUUUUUULLLLNUUUUUUUUUUNNNLNK.........",
    "...................KLLLLLLYYLUUUUUUUUULLLNUUUUUUUUUKNLLNK..........",
    "............KKKKKKKLLLLLLYLLLUUUUUUUUULLUNUUUUUUUKNNLNNK...........",
    ".........KKKLLUUUUKLLLLLYLLLUUUUUUUUUUUUNUUUUUUKNNLLNKK............",
    ".......KKLLLLLUUUULLLLLLLLLLUUUUUUUUUUNNNUUUNNNNLLNNK..............",
    "......KLLLLLLLUUUULLLLLLLLLUUUUUUUUUUUNNNNNNLLLLNNKK...............",
    ".....KLLLLLLLLUUUULLLLLLLLLUUUUUUUUUUNNNNNLLNNNNKK.................",
    "....KLLLLLLLLLUUYYLLLLLLLLUUUUUUUUUUUNNNNLNNKKKK...................",
    "...KLLLLLLLLLYYYUULLLLLLNLUUUUUUUUUUNNNNLNKK.......................",
    "..KLLLLLLLLLYUUUUULLLLLLNUUUUUUUUUUUKNLLNK.........................",
    "..KLLLLLLLYYUUUUUULLLLLLNUUUUUUUUUKKNLNNK..........................",
    ".KLLLLLLLYLLUUUUUUULLLLNUUUUUUUUUKNNLNKK...........................",
    ".KLLLLLLLLLLUUUUUUULLLUNUUUUUUUKNNLLNK.............................",
    ".KLLLLLLLLLUUUUUUUUULUNUUUUUUKNNLLNNK..............................",
    ".KLLLLLLLLUUUUUUUUUUUNUUUUNNNNLLNNKK...............................",
    "KLLLLLLLLLUUUUUUUUUUNNNNNNLLLLNNKK.................................",
    "KLLLLLLLLUUUUUUUUUUUNNLLLLNNNNKK...................................",
    ".KLLLLLLLUUUUUUUUUUNNLNNNNKKKK.....................................",
    ".KLLLLLLUUUUUUUUUUNNLNKKKK.........................................",
    ".KLLLLLUUUUUUUUUUNNLNK.............................................",
    "..KLLLLUUUUUUUNNNLLNK..............................................",
    ".KNLLLUUUUUNNNLLLNNK...............................................",
    ".KNNUUUUNNNLLLNNNKK................................................",
    "KNNNNNNNLLLNNNKKK..................................................",
    ".KNNNLLLNNNKKK.....................................................",
    ".KNLLNNNKKK........................................................",
    "..KNNKKK...........................................................",
    "...KK.............................................................."
  ] };
  const bean = { x: 19, y: 17, rows: [
    "........KKKKKKK......",
    "......KKLLLLLUUKK....",
    "....KKLLLLLLLLUUUK...",
    "...KLLLYYYLLLLLUUUK..",
    "..KLLYYYYYLLLLLUUUNK.",
    ".KLLYYYLLLLLLLLUUUUNK",
    ".KLLYYLLLLLLLLLUUUUNK",
    "KLLLLLLLLLLLLLLUUUUNK",
    "KLLLLLLLLLLLLLUNUUNNK",
    "KLLLLLLLLLLLLLUNUUNVK",
    "KLLLLLLLLLLLLUUNUUNVK",
    "KLLLLLLLLLLLUUUNUNVVK",
    "KLLLLLLLLLLUUUNUNNVK.",
    "KLLLLLLLLLUUUNUNNVVK.",
    ".KLLLLLLUUUUNUNNVVK..",
    "..KUUUUUUUUUUNNVVK...",
    "...KUUUUUUUNNNVKK....",
    "....KKUUNNNNVKK......",
    "......KKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 23, 1, 1);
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
    const k=(t+9)%48;
    const open=Math.min(1,Math.max(0,Math.min(k-4,40-k)/7));
    paint(pod);
    turn(husk,54,10,0.25*open*180/Math.PI,0,0,true);
    if(open>0.33){
      const leap=Math.round(Math.max(0,(k-10)*(28-k)/4.2));
      const bounce=[0,2,4,5,4,2,0][k-28]||0;
      paint(bean,Math.round(leap/4),-leap-bounce);
    }
    return canvas;
  };
})();
return edamame_iso;
},
function(){
const canoe_iso = (() => {
  // 川下りカヌー　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", T: "#ea9647", d: "#64ceff", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff"
  };
  const canoe = { x: -1, y: -1, rows: [
    ".K..................................................................",
    "KGKK................................................................",
    "KGGGKK..............................................................",
    "KGGGGGK.............................................................",
    "KMYGGGGKK...........................................................",
    "KMGYGGGGGKK.........................................................",
    ".KGGYGGGGGGKK.......................................................",
    ".KGGHYGGGGGGGKKKK...................................................",
    ".KGGHHYHGGGGGGGGGKKKK...............................................",
    ".KGGGHHYHHGGGGGGGGGGGKKK............................................",
    ".KMGGHHHYYYYHHGGGGGGGGGGKKK.........................................",
    ".KMGGGHHHHHHYYYYYYYGGGGGGGGKKK......................................",
    ".KMGGGHHHHHHHHHHHHHYYYYYGGGGGGKKK...................................",
    ".KMEGGGHHHHHHHHHHHHHHHHHYYYGGGGGGKKK................................",
    ".KMMGGGHHJJJHHHHHHHHHHHHHHHYYGGGGGGGKK..............................",
    "..KMEGGGHHJJJJJJHHHHHHHHHHHHHYYYGGGGGGKK............................",
    "..KMEGYGHHHJJJJJJJJJHHHHIHHHHHHHYYYGGGGGKK..........................",
    "..KMERGYGHHHJJJJJJJJJJIITIIHHHHHHHHYYGGGGGKK........................",
    "..KMEEGYGHHHJJJJJJJJIITTTOTIIHHHHHHHHYYGGGGGKK......................",
    "..KMEEPGYGHHHJJJJOIITTTOOTTTTTTHHHHHHHHYYYGGGGKK....................",
    "..KMMERGGYHHHHHJIITTTOOTTTTTTTHJHHHHHHHHHGYYGGGGKK..................",
    "...KMERPGGYHHHIITTTOOTTTTTTTHHHJJJJHHHHHHHHGYYGGGGK.................",
    "...KMEERPGYGIITTTOOTTTTTTTHHHHJJJJJJJHHHHHHHHGYYGGGKK...............",
    "...KMEERPRGYHTTTOTTTTTTTHHHHJJJJJJJJJJJHHHHHHHHGYYGGGK............K.",
    "...KMMERRPRGHHHTTTTTTTHHHHHHOOOJJJJJJJJJJJHHHHHHHGYGGGK..........KGK",
    "....KMEERPRRGHHHHTTTHHHHJJJJHHJOOJJJJJJJJJJJHHHHHHHYGGGKK.......KGGK",
    "....KMMEERPRRGGHHHHHHHJJJJJJJJHHJOOJJJJJJJJJJJHIHHHHYYGGGK......KGGK",
    "....KMMMEERPRRGGYHHHHJJJJJJJJJJJHHJOOJJJJJJJJIITIIHHHGYGGGK....KGGGK",
    "....KMMMEEERPRRGGGYGHHHJJJJJJJJJJJHHJOOJJJJIITTTOTIIHHHYYGGKK.KGGYGK",
    ".....KMMMEERRYRRGGGYYGHHHJJJJJJJJJJJHHJOOIITTTOOTTTTTTHHGYGGGKKGGYK.",
    ".....KMMMMEERRYRRGGGGYYGHHHJJJJJJJJJJJHIITTTOOTTTTTTTHHHHGGGGHHHYGK.",
    "......KMMMEEERRYRRRGGGGYYGHHHJJJJJJJJIITTTOOTTTTTTTHHHJJHHHHHHHGYGK.",
    ".......KMMMEEERRYYRRRGGGGYYGHHHJJJJIITTTOOTTTTTTTHHHHJJJJHHHHHHYGGK.",
    "........KMMMEEERRPYRRRRGGGGYYGHHHIITTTOOTTTTTTTHHHHJJJJJJJHHHHGYGMK.",
    ".........KMMMEEEERRYYRRRRGGGGYYGHHTTTOTTTTTTTHHHHHHHJJJJJJHHHGYGGMK.",
    ".........KMMMMMEEEERRYYRRRRGGGGYYHHHTTTTTTTHHHHJJJJJHHJJJJJHGGYGMK..",
    "..........KMMMMMEEEERRRYYRRRRGGGGYHHHHTTTHHHHJJJJJJJJHHHHHGGYYGMMK..",
    "...........KMMMMMEEEEERRRYYRRRRGGGGGHHHHHHHHHHHHHHHHGGGGGGYYGYEMMK..",
    "............KMMMMMEEEEERRRRYYYRRRRRGGGHHHYYYYGGGGGGGYYYYYYGYYRMMMK..",
    ".............KMMMMMEEEEEERRRRRYYRRRRRRRGGGGGGYYYYYYYGGGGGRYRREMMK...",
    "..............KMMMMMMEEEEEERRRRRYYRRRRRRRRRGGGGGGGGRRRRRYYRREMMMK...",
    "...............KKMMMMMEEEEEEERRRRRYYYYRRRRRRRRRRRRRRRYYYRREEMMMK....",
    ".................KKMMMMMEEEEEEERRRRRRRYYYYYRRRRRYYYYYRRRREEMMMK.....",
    "...................KMMMMMMEEEEEEEERRRRRRRRRYYYYYRRRRRRREEEEMMK......",
    "....................KKMMMMMMMEEEEEEEERRRRRRRRRRRRRRRRREEEEMMMK......",
    "......................KKMMMMMMMEEEEEEEERRRRRRRRRRRRREEEEEMMMK.......",
    "........................KMMMMMMMMMEEEEEEEEEEEEEEEEEEEEEEMMMK........",
    ".........................KKMMMMMMMMMEEEEEEEEEEEEEEEEEEMMMMK.........",
    "...........................KKMMMMMMMMMMMMMEEEEEEEEMMMMMMKK..........",
    ".............................KKMMMMMMMMMMMMMMMMMMMMMMMKK............",
    "...............................KKKKMMMMMMMMMMMMMMMMMKK..............",
    "...................................KKKKMMMMMMMKKKKKK................",
    ".......................................KKKKKKK......................"
  ] };
  const oar = { x: 10, y: 1, rows: [
    "........................KKK..........",
    ".......................KJJJKK........",
    "......................KHTIIJJKK......",
    "......................KHJTTIIJJKK....",
    "......................KHHJJTTIIJJKK..",
    ".......................KHHHJJTTIIJJK.",
    "........................KHHHHJJTTJJHK",
    ".........................KTHHHHJJJJHK",
    "........................KHTIOHHHHHHHK",
    "........................KTIOHHKHHHHK.",
    ".......................KHTIOHK.KKKK..",
    ".......................KTIOHHK.......",
    "......................KTOIHHK........",
    ".....................KHTIOHK.........",
    ".....................KTIOHHK.........",
    "....................KHTIOHK..........",
    "....................KTIOHHK..........",
    "...................KHTIOHK...........",
    "...................KTIOHHK...........",
    "..................KHTIOHK............",
    "..................KTIOHHK............",
    ".................KTIOHHK.............",
    "................KHTIOHK..............",
    "................KTIOHHK..............",
    "...............KHTIOHK...............",
    "...............KTIOHHK...............",
    "..............KHTIOHK................",
    "..............KTIOHHK................",
    "...........K.KTIOHHK.................",
    "..........KHKHTIOHK..................",
    ".........KHOHHIOHHK..................",
    "........KHOTOOHHHK...................",
    ".......KHOTTTTOOHHKK.................",
    "......KHHTTITTTOOOHHK................",
    ".....KHHTTITTTOOOOOHK................",
    "....KHHTTTITTTOJOOHK.................",
    "....KHTTTITTTOJOOOHK.................",
    "...KHHTTITTTTOJOOHHK.................",
    "...KHTTTITTTOJOOOHK..................",
    "..KHHTTITTTOOJOOHHK..................",
    "..KHTTTITTTOJOOOHK...................",
    "..KHTTITTTOOJOOHHK...................",
    ".KHTTITTTOOJOOHHK....................",
    ".KHTTITTTOOJOOHK.....................",
    "KHTTITTTOOJOOHHK.....................",
    "KHHTTTTTOOJOHHK......................",
    ".KHHHTTOOJOHHK.......................",
    "..KKHHHOOOOHK........................",
    "....KHHHHOHHK........................",
    ".....KKHHHHK.........................",
    ".......KKHK..........................",
    ".........K..........................."
  ] };
  const ripples = { x: -11, y: -3, rows: [
    "....dddd.......dddd....",
    ".dd..nnnnnnnnnnnnn..dd.",
    "dd..nn...........nn..dd",
    "d..nn.............nn..d",
    "dd..nn...........nn..dd",
    ".dd..nnnnnnnnnn..n..dd.",
    "....dddd.........dd...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const phase=t*Math.PI/18;
    const angle=Math.sin(phase)*0.58-0.46;
    const y=Math.round(3*Math.cos(phase));
    paint(canoe,0,Math.round(Math.cos(phase)));
    turn(oar,29,24,angle*180/Math.PI,0,y,true);
    if(t<17){
      const x=Math.round(29-12*Math.cos(angle)-21*Math.sin(angle));
      paint(ripples,x,44+y);
    }
    return canvas;
  };
})();
return canoe_iso;
},
function(){
const lavender_iso = (() => {
  // ラベンダーの花束　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#7341bb", i: "#cbb7ff",
    h: "#9c6cfa", V: "#154336", N: "#237942", U: "#4db349",
    f: "#49266a"
  };
  const sprig0 = { x: -2, y: 7, rows: [
    "..KKKK................................",
    ".KhiihK...............................",
    ".KiihhhKK.............................",
    "KfhhhhhbbK............................",
    "KfhhhhhfbK............................",
    ".KfhhhhfbfK...........................",
    ".KffihhbbfK...........................",
    "..KfhhhbfKKKK.........................",
    "..KffffffhhbbK........................",
    "..KfhffhhhiibK........................",
    "...KfhhihhhbbfKK...........K..........",
    "...KfffhhhbbbfbbK........KKUK.........",
    "....KKffbbbbfiibK.......KVUVK.........",
    "......KffffffhbbfK....KKVUNK..........",
    "......KffffhhbbbfK...KVNUNVK..........",
    ".......KKfhhhbbfKKKKKVNUNVK...........",
    ".......KfhhfffffhhbbKNNUVVK...........",
    ".......KfhhhffhhhiibNNUNVK............",
    "........KfhhhihhbhbbfUNVVK............",
    "........KffffhhhbbbbfbbVK.............",
    ".........KKffhfbbbbfiibK..............",
    ".......KK..KfhhfffffhbbfK.............",
    "......KNUKKKffffffhbbbbfK.............",
    ".......KNUUNVKffhhhbbbfK..............",
    "........KNNUUNNVKVfffffK..............",
    ".........KNNNUUNNKVffUVK..............",
    ".........KVVNNNUUNNVVVNVK.............",
    "..........KVVNNNNUUNVUVNVK............",
    "...........KVVNNNNNUUNUVNVK...........",
    "............KVVVVNNNNUUNNVK...........",
    ".............KKKVVVVVVNNNNVK..........",
    "................KKKKKKVVVVNVK.........",
    "......................KKVUVNVK........",
    "........................KVUNVK........",
    ".........................KVUNVK.......",
    ".........................KVUVNVK......",
    "..........................KVUNVK......",
    "...........................KVVNVK.....",
    "...........................KVVNVK.....",
    "............................KVVNVK....",
    "............................KVVNVK....",
    ".............................KVVNVK...",
    ".............................KVVNVK...",
    "..............................KVNVK...",
    "..............................KVVNVK..",
    "..............................KVVNVK..",
    "...............................KVVNVK.",
    "...............................KVVNVK.",
    "................................KVVNVK",
    "................................KVVNVK",
    ".................................KVVVK",
    ".................................KVVVK",
    "..................................KKK."
  ] };
  const sprig1 = { x: 19, y: 6, rows: [
    ".............................KKKK.....",
    "............................KhiihK....",
    "............................KiihhhKK..",
    ".........................KKKfhhhhhbbK.",
    "........................KhiifhhhhhfbK.",
    "........................KiihhfhihhfbfK",
    "...........K...........KfhhhhffhhhbbfK",
    "..........KUKK.........KfhhhhhfffbbfK.",
    "...........KUNKK......KKKfhhhhhfffffK.",
    "............KUNVKK...KhiifffihhbfffK..",
    "............KVUNNVKK.KiihhhfhhhbbfK...",
    ".............KVUNNNVKfhhhhhhhfffffK...",
    "..............KVUUhiifhhhhhhiiffKK....",
    "...............KVNiihhfhhihhhbbfK.....",
    "...............KVfhhhhfffhhhbbbfK.....",
    "................KfhhhhhfffbbbbfK......",
    "...............KKKfhhhhhhbfffffK......",
    "..............KhiiffffihhbbfffK.......",
    "..............KiihhhffhhhbbbfK........",
    ".............KfhhhhhVUhhfffffK........",
    ".............KfhhhhhhhhiiffKK.........",
    "..............KfhhhihhbhbbfK..........",
    "..............KffffhhhbbbbfKKK........",
    "...............KVffNfbbbbfKKUNK.......",
    "...............KVNUNVfffffUUNK........",
    "..............KVNUNVVVffUUNNK.........",
    ".............KVUUNVVNNUUNNNK..........",
    ".............KVNVVNNUUNNNVVK..........",
    "............KVUVVNUUNNNNVVK...........",
    "...........KVUVNUUNNNNNVVK............",
    "..........KVUNUUNNNNVVVVK.............",
    "..........KVNNNVVVVVVKKK..............",
    ".........KVUVVVKKKKKK.................",
    "........KVUVVVK.......................",
    ".......KVUVVVK........................",
    ".......KVUVVK.........................",
    "......KVUVVK..........................",
    "......KUNVVK..........................",
    ".....KVNVVK...........................",
    ".....KVNVVK...........................",
    "....KVNVVK............................",
    "....KVNVVK............................",
    "...KVNVVK.............................",
    "...KVNVVK.............................",
    "..KVNVVK..............................",
    "..KVNVVK..............................",
    ".KVNVVK...............................",
    ".KVNVVK...............................",
    "KVNVVK................................",
    "KVNVVK................................",
    "KVVVK.................................",
    "KVVVK.................................",
    ".KKK.................................."
  ] };
  const sprig2 = { x: 8, y: 0, rows: [
    "..KKKK.....................",
    ".KhiihK....................",
    ".KiihhhKK..................",
    "KfhhhhhbbK.................",
    "KfhhhhhfbK.................",
    ".KfhhhhfbfK................",
    ".KffihhbbfK................",
    ".KifhhhbfKK................",
    "KfhhfffffbbK...............",
    "KfhhhffhiibK...............",
    ".KfhhihhhbbfK..............",
    ".KfffhhhbbbfbK.............",
    "..KfffbbbbfibK.............",
    "...KfhfffffbbfK............",
    "...KfffffhbbbfK............",
    "...KiifhhhbbfKK............",
    "..KfhhhhfffffbbK...........",
    "..KfhhhhhffhiibK...........",
    "...KfhhhihhbhbbfK..........",
    "...KffffhhhbbbbfbK.........",
    "....KfffhfbbbbfibK.........",
    ".....KfhhhfffffbbfK........",
    ".....KffffiffbbbbfK......K.",
    "......KVffhhhbbbfK.....KKUK",
    ".......KVNUNfffffK....KVUVK",
    ".......KVVNUNffKK...KKVUNK.",
    "........KVVNUNVK...KVNUNVK.",
    ".........KVVNUVK..KVNUNVK..",
    "..........KKVVNVK.KNNUVVK..",
    "...........KVUVVKKNNUNVK...",
    "............KVUNVKNUNVVK...",
    "............KVUNVNUNVVK....",
    ".............KUNVUNVVK.....",
    ".............KVUNVVKK......",
    ".............KVUVVK........",
    "..............KUNVK........",
    "..............KVUNVK.......",
    "..............KVUNVK.......",
    "...............KUVNVK......",
    "...............KVUNVK......",
    "................KUNVK......",
    "................KUVNVK.....",
    "................KVUNVK.....",
    ".................KUNVK.....",
    ".................KVVNVK....",
    ".................KVVNVK....",
    "..................KVNVK....",
    "..................KVNVK....",
    "..................KVVNVK...",
    "..................KVVNVK...",
    "...................KVNVK...",
    "...................KVNVK...",
    "...................KVVNVK..",
    "...................KVVNVK..",
    "....................KVNVK..",
    "....................KVVVK..",
    "....................KVVVK..",
    ".....................KKK..."
  ] };
  const sprig3 = { x: 19, y: -1, rows: [
    ".................KKKK.....",
    "................KhiihK....",
    "................KiihhhKK..",
    "...............KfhhhhhbbK.",
    "..............KhfhhhhhfbK.",
    "..............KiifhihhfbfK",
    ".............KfhhffhhhbbfK",
    ".............KfhhhfffbbfK.",
    "..............KfhhhffffffK",
    ".............KhfffihffbbfK",
    ".............KiihfhhhbbfK.",
    "...........KKfhhhhhfffffK.",
    "..........KhifhhhhhhffbK..",
    "..........KiihfhhihhhbbfK.",
    ".........KfhhhfffhhhbbbfK.",
    ".........KfhhhhhffbbbbfK..",
    "..........KfhhhhhhfffffK..",
    ".........KhffffihhbffbfK..",
    ".K.......KiihffhhhbbbfK...",
    "KUKK....KfhhhhhUVfffffK...",
    ".KUNKK..KfhhhhhhhhffbK....",
    "..KUNVKK.KfhhhihhbhbbfK...",
    "..KVUNNVKKffffhhhbbbbfK...",
    "...KVUNNNVKKffUfbbbbfK....",
    "....KVUUNNK.KVNVfffffUK...",
    ".....KVNUNNKVUVVKffNUK....",
    ".....KVVNUNKVUVVKVNUVK....",
    "......KVVNUNVUVVVNUVK.....",
    ".......KVVNUUNVNNUNVK.....",
    "........KKVVNVNNUNVK......",
    "..........KVVNNUNVK.......",
    "..........KUNNUNVVK.......",
    ".........KVUNUNVVK........",
    ".........KVUUNVVK.........",
    ".........KUNVVKK..........",
    "........KVUVVK............",
    "........KVUVVK............",
    "........KUNVK.............",
    "........KUNVK.............",
    ".......KVUVVK.............",
    ".......KUNVVK.............",
    ".......KUNVK..............",
    "......KVUVVK..............",
    "......KUNVVK..............",
    "......KUNVK...............",
    "......KVNVK...............",
    ".....KVNVVK...............",
    ".....KVNVVK...............",
    ".....KVNVK................",
    ".....KVNVK................",
    ".....KVNVK................",
    "....KVNVVK................",
    "....KVNVVK................",
    "....KVNVK.................",
    "....KVNVK.................",
    "...KVNVVK.................",
    "...KVNVVK.................",
    "...KVNVK..................",
    "...KVVVK..................",
    "...KVVVK..................",
    "....KKK..................."
  ] };
  const sprig4 = { x: 16, y: -6, rows: [
    "......KKKK...........",
    ".....KhiihK..........",
    ".....KiihhhKK........",
    "....KfhhhhhbbK.......",
    "....KfhhhhhfbK.......",
    ".....KfhhhhfbfK......",
    "....KhffihhbbfK......",
    "....KiifhhhbfK.......",
    "...KfhhhfffffbK......",
    "...KfhhhhffiibK......",
    "....KfhhihhhbbfK.....",
    "...KffffhhhbbbfK.....",
    "...KfhhffbbbbfK......",
    "....KfhhhffffffK.....",
    "....KfffihffbbfK.....",
    "....KiifhhhbbfKK.....",
    "...KfhhhhfffffbbK....",
    "...KfhhhhhffhiibK....",
    "....KfhhhihhbhbbfK.K.",
    "...KfffffhhhbbbbfKKUK",
    "...KfhhffhfbbbbfKVUVK",
    "....KfhhhhhffffffUNK.",
    "....KffffihhffbbfNVK.",
    "..K..KKffhhhbbbfNVK..",
    ".KUK...KKUNfffffVVK..",
    ".KVUKK..KUNVffUNVK...",
    "..KNUVK.KUNVNUNVVK...",
    "..KVUNVKKVUNUNVVK....",
    ".K.KNUNVKVUUNVVK.....",
    "KUKKVNUNKVNVVKK......",
    ".KUNVNNUNVVVK........",
    ".KVUNVNUNVUVK........",
    "..KVUNVVUNUVK........",
    "...KNUNNVUUVK........",
    "...KVNUNNVNVK........",
    "....KVNUNNVVK........",
    "....KVVNUNUVK........",
    ".....KVVNUNNVK.......",
    "......KVVNUNVK.......",
    ".......KKVVNVK.......",
    ".........KUVVK.......",
    ".........KUNVK.......",
    ".........KUNVK.......",
    ".........KUNVK.......",
    ".........KUNVK.......",
    ".........KUNVK.......",
    ".........KUNVK.......",
    ".........KUNVK.......",
    ".........KUNVK.......",
    ".........KUNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVNVK.......",
    ".........KVVVK.......",
    ".........KVVVK.......",
    "..........KKK........"
  ] };
  const bow = { x: 6, y: 34, rows: [
    "......KK.........................KKKKKKKK...",
    "....KKBBKK.....................KKBBBBBBBBK..",
    "..KKBBBBBBKK..................KBBBCCCWWWBK..",
    ".KBBBBBWWWBBKK......KKK......KBBCWWWWWWWBK..",
    ".KBCWWWWWWWWBBKK..KKBBBKK..KKBBCWWWWWWWWCBK.",
    ".KBCWWWWWWWWWWBBKKBBWWWBBKKBBCWWWWWWWWWWWBK.",
    ".KBWWWWWWWWWWWWBBBCCWWWWABBCCWWWWWWCCWWWWBK.",
    ".KBWWWWWWWWWWWWWBCCWCCCWAABCWWWWCCCCCCCWWBK.",
    "KBCWWWWWWWWWWWWWBCWCCCWWAABWWWCCCCCCCCCCCCBK",
    "KBWWWCCCCCCCWWWBWCCCCWWWAABBSSSSSSSSCCCCCCBK",
    "KBWCCCCSSSSSSSSBWWWWWWWAASBBCCCCCCCCSSCCCCBK",
    "KBCCCCSSSSSSSSSBAWWWWWAAASBBCCCCCCCCCCSCCBK.",
    "KBBCCSSSSSSSCCCCBAWWAAAASBBBBBBCCCCCCCCCCBK.",
    ".KBCSSSSCCCCCCCBBSAAAASSBBBCCBBBBBBBCCCCBK..",
    ".KBBCCCCCCCCCBBBCBSSSSBBBBCCCCWBBBBBBBBBBK..",
    "..KBCCCCCBBBBBBCCCBBBBBBBSSCCCCWCBBBBBBBK...",
    "..KBBBBBBBBBBBCCCSSSBBBKKSSCCCCCWWCSKKKK....",
    "...KBBBBBKWWCCCCSSSSKKK.KSSSCCCCCCWCCKK.....",
    "....KKKKKWWCCCCSSSSK.....KSSSSCCCCCWCCSK....",
    ".......KWCCCCSSSSSSK.....KSSSSSSSSSCCCCSK...",
    ".......KCCCCSSSSSSK.......KSSSSSSSSSSSSSSK..",
    "......KCCCSSSSSSSSK.......KSSSSSSKKKKKKKK...",
    ".....KCCSSKSSSSSSK.........KSSSSK...........",
    "....KSSSKK.KSSSSK..........KSSSSK...........",
    "...KSSKK...KSSSSK...........KSSK............",
    "....KK.....KSSSK............KSK.............",
    "............KSSK.............K..............",
    "............KSK.............................",
    ".............K.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 14, 1, 1);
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
    const t = frame % 60;
    const phase=t*Math.PI/30;
    [sprig0,sprig1,sprig2,sprig3,sprig4].forEach((stem,i)=>{
      const angle=Math.sin(phase+i*0.46)*0.085;
      turn(stem,27,43,angle*180/Math.PI,0,0,true);
    });
    each(bow,(x,y,c)=>{
      const shift=Math.max(0,y-44)*Math.sin(phase*2-(y-5)/3)*0.16;
      dot(x+Math.round(shift),y,c);
    });
    return canvas;
  };
})();
return lavender_iso;
},
function(){
const sewingmachine_iso = (() => {
  // 足踏みミシン　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", Z: "#10959a",
    X: "#3bd7bf", T: "#ea9647", I: "#ffdaac", J: "#aa5128",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const machine = { x: -2, y: -6, rows: [
    "...........................KKKKKKKKK...............................",
    ".........................KKIITWCWTIIKK.............................",
    "........................KITTTTCCCTTTTIK............................",
    ".......................KITTTTTCCCTTTTTIK...........................",
    ".......................KTTTTTTAABTTTTTTK...........................",
    ".......................KTTTTTTAABTTTTTTK....KKK....................",
    ".......................KJTTTTTTTTTTTTTHKKKKKBBBKKK.................",
    ".......................KJORTTTTTTTTTHHHKBBBBBBBBBqKK...............",
    "........................RROOOOOOOOJJHHKBBBBBSSSSBBBqK..............",
    ".......................RKREOOOOOOOJJEMKBSSSSBBBBSSBBBK.............",
    "......................R.KRREERRRREEEEMKSBBBBBBBBBBBBBBKK...........",
    "....................RR..KRRRREEEERREEMKBBBBBBBBBBBBBBqqqK..........",
    "...................R...KIERRRRRRRRREEMIKBBBBBBBBBBBDqqqqqK.........",
    ".................RR....KTERRRRRRRRREMMTKBBBBBBBBBDDDDqqqqK.........",
    "...........KKK..R......KTTRRRRRRREEMMTTKBBBBBBBDDDDDDqqqqK.........",
    "..........KCACKR......KKJTTRRRRRREEMTTHKBBBBBDDDDDDDDqqqqK.........",
    "..........KAARR.....KKBKJOTTTTTTTTTTTHHKBBBDDDDDDDDDDqqqqK.........",
    "..........KARAK...KKBBBBKOOOOOOOOOJJHHKBBDDGDDDDDDDDDqqqqK.........",
    "..........KARAK.KKBBBBSSBKOOOOOOOOJJHKBDDGGOODDDDDDDDqqqqK.........",
    "..........KARAKKBBBBSSBBBBKKKKKKKKKKKDDGGOODDOOODDDDDqqqqK.........",
    "..........KARAKBBBSSBBBBBBBBBBBBBBBDDGGOODDDDDDDDDDDDqqqqK.........",
    "..........KARAKBSSBBBBBBBBBBBBBBBDDGGOODDGDDDDDDDDDDDqqqqK.........",
    ".........KKARSKBBBBBBBBBBBBBBBBDDGGOOqqqDDGDDDDDDDDqqqqqqK.........",
    "........KBKARSKSSSBBBBBBBBBBBDYGGOOqGGqqqGDDDDDDqqqqqqqqqK.........",
    ".......KBBBKRKBBBBBBBBBBBBBDYYGOOqqGqqGGGqqDDqqqqqqqqqqqqK.........",
    "......KSBSSBRBBBBBBBBBBSBDYYGOOqqqGqKKKKqqqqqqqqqqqqqDDqK..........",
    "......KDBBBBRBBBBBBBBBBDDYGOOqqYqqGK....KDqqqqGGGBBDDDDqK..........",
    "......KDDBBBRBBBBBBBBBDDGOOqqqGGGGK.....KDBBBBYGBBBDDDDqK..........",
    "......KDDDDBRBBBBBBBDDDqOqqqqqKOGK......KDBBBBOOBBBDDDDqK..........",
    "......KDDDDDRDDDDDDDDDDqqGGqKKGGK.......KDBBBBOBBBBDDDDqK..........",
    "......KDDDDDRDDYDDDDDDDGqqKGGGKK.......KKDBBBBOBBBODDDDqK..........",
    "......KDGDDDRDGGGDDDDGGqqqKKKK.......KKKYDBBBBOBBBODDDDqYK.........",
    "......KDDGGDRDDODDDGGDDqqK.........KKBKYYDBBBBOBBBODDDDqYYK........",
    "......KDDDDGRAAAAACDDDDqK........KKBBBKGGDBBBBBOBOBDDDDqGGK........",
    "......KDDDCARAAAAAAACDDqK......KKBBBBKSGGDDDBBBBOBBDDqqqGGSK.......",
    "......KDDDAARAAAAAAAADDqK....KKBBBBOOKBOGGDDDDDDDDDDDqqGGHBKKK.....",
    "......KDDDAARAAAAAAAADqqK..KKBBBBOOBBKBOOGGGDDDDDDDDDGGHHHBKBBKK...",
    ".......KDDAAAAAAAAASBqqK.KKBBBBOOBBBBKDBOGGGGGGGGGGGOOHHHBqKBBBBKK.",
    "........KDAAAAAAAAASBqqKKBBBBOOBBBBBBKDBBBGGGGGGGGGOOOHBBDqKOOBBBSK",
    ".........KSAAAAAAAABBKKBBBBOOBBBBBBBBKDDBBBBBGGGGGGOBBBDDqqKOBBSSDK",
    ".........KSAAAAAASSBBKBBBOOBBBBBBBBBBBKDDDBBBBBBBBBBDDDqqqKBBSSDDDK",
    "..........KKAAAAASSKKBBOOBBBBBBBBBBBBBBKDDDDDDDDDDDDDDDqqKBSSDDDODK",
    "............KKKKKKKBBOOBBBBBBBBBBBBBBBBBKKDDDDDDDDDDDDDKKSSDDDOODDK",
    ".............KKBBBBOOBBBBBBBBBBBBBBBBBBBBBKKKKKKKKKKKKKSSDDDOODDDDK",
    "...........KKBBBBOOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBOOBBSSDDDOODDDDDK.",
    ".........KKBBBBOOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBOOBBSSDDDOODDDDDKK..",
    ".......KKBBBBOOBBSSSSSSSBBBBBBBBBBBBBBBBBBBBBOOBBSSDDDOODDDDDKK....",
    ".....KKBBBBOOBSSSSAAAAASSSBBBBBBBBBBBBBBBBBOOBBSSDDDOODDDDDKK......",
    "...KKBBBBOOBSSAAAAAAAAAAASSBBBBBBBBBBBBBBOOBBSSDDDOODDDDDKK........",
    ".KKBBBBOOBBSAAAAAADDDDAAASSBBBBBBBBBBBBOOBBSSDDDOODDDDDKK..........",
    "KSBBBOOBBBSAAAADDDDDDAAASSSBBBBBBBBBBOOBBSSDDDOODDDDDKK............",
    "KDSSBBOOBAAAADDDDDDDAAAASSBBBBBBBBBOOBBSSDDDOODDDDDKK..............",
    "KDGDSSBBSAAADDDDDDAAAASSSBBBBBBBBOOBBSSDDDOODDDDDKK................",
    "KDDGGDSSAAADDDDAAAAAASSSBBBBBBBOOBBSSDDDOODDDDDKK..................",
    "KDDDDGGDAAAAAAAAAAASSSSBBBBBBOOBBSSDDDOODDDDDKK....................",
    "KDDDDDDGGSAAAAASSSSSSBBBBBBOOBBSSDDYOODDDDDKK......................",
    ".KDDDDDDDGGSSSSSSSBBBBBBBOOBBSSDDYYODDDDDKK........................",
    "..KKDDDDDDDGGDSSBBOOBBBOOBBSSDDYYODDDDDKK..........................",
    "....KKDDDDDDDGGDSSBBOOOBBSSDDYYODDDDDKK............................",
    "......KKDDDDDDDGGDSSBBBSSDDYYODDDDDKK..............................",
    "........KKDDDDDDDGGDSSSDDYYODDDDDKK................................",
    "..........KKDDDDDDDGDBDYYODDDDDKK..................................",
    "............KKDDDDDDDBOODDDDDKK....................................",
    "..............KKDDDDDBDDDDDKK......................................",
    "................KKDDDDDDDKK........................................",
    "..................KKDDDKK..........................................",
    "....................KKK............................................"
  ] };
  const wheel = { x: 42, y: 3, rows: [
    ".......KKKKKKKKK.......",
    ".....KKACCCAAAASKK.....",
    "....KACCCCCCCAAASSK....",
    "...KACCACCqqqAAAAASK...",
    "..KACCSSADDDDDAAAAASK..",
    ".KACCCqSASDDDSAAAASCBK.",
    ".KACCqDSSADDDASSSSSCBK.",
    "KACCqDDDSYYYGGSDCCCSBqK",
    "KACCqDDDYYYYYGODDDqSBBK",
    "KAACDDDGYYYWYGGHDDDSBBK",
    "KAAAAAAYYYWWSGOOAAAABBK",
    "KASSSSSGYSWSSDOHSSSSSqK",
    "KAASSSSGGGSSSOOHSSSSBqK",
    "KSAADDDOGGGDOOHHDDDBBqK",
    "KSSAqDDDOOOOOHHDDDqBqqK",
    "KBSSqDDDAHHHHHADDDqqqqK",
    ".KSSSqDSASDDDSASDqqqqK.",
    ".KBSSSqASSDDDSSAqqqqqK.",
    "..KBBBSSSDDDDDSSSqqqK..",
    "...KBBBSBBqqqBqSqqqK...",
    "....KqqBBBBqqqqqqqK....",
    ".....KKqqqqqqqqqKK.....",
    ".......KKKKKKKKK......."
  ] };
  const cloth = { x: -1, y: 35, rows: [
    "...................KK..............",
    ".................KKXXKK............",
    "...............KKXXXZXXKK..........",
    ".............KKXXXZZXXXXXKK........",
    "...........KKXXXZZXXXXXXXXXKK......",
    ".........KKXXXZZXXXXXXXXXXXXXKK....",
    ".......KKXXXZZXXXXXXXXXXXXXXXXXKK..",
    ".....KKXXXZZXXXXXXXXXXXXXXXXXXXnXK.",
    "...KKXXXZZXXXXXXXXXXXXXXXXXXXnnXQQK",
    ".KKXXXZZXXXXXXXXXXXXXXXXXXXnnXQQQK.",
    "KnnXXXXXXXXXXXXXXXXXXXXXXnnXQQQKK..",
    "KZZnnXXXXXXXXXXXXXXXXXXnnXQQQKK....",
    "KZZZZnnXXXXXXXXXXXXXXnnXQQQKK......",
    "KZZZZQZnnXXXXXXXXXXnnXQQQKK........",
    "KZZZZQZZZnnXXXXXXnnXQQQKK..........",
    "KZZZZQZZXZZnnXXnnXQQQKK............",
    "KZZZQZZZXZZZZnnXQQQKK..............",
    "KZZZQZZZXZZZQZZZQKK................",
    "KZZZQZZZXZZZQZZZK..................",
    "KQQZZZZZXZZZQZZZK..................",
    "KQQQQZZZXZZZQZZZK..................",
    ".KKQQQQZZZZZQZZQK..................",
    "...KKQQQQZZZQZZQK..................",
    ".....KKQQQQZZZZQK..................",
    ".......KKKQQQZZQK..................",
    "..........KKQQQQK..................",
    "............KKQQK..................",
    "..............KK..................."
  ] };
  const needle = { x: 10, y: 29, rows: [
    "..KKK..",
    ".KBBBK.",
    ".KBWBK.",
    "KSACCBK",
    "KSAAABK",
    "KBBSSBK",
    ".KBWMK.",
    ".KBWMK.",
    ".KBWMK.",
    ".KBWMK.",
    ".KBWMK.",
    ".KBWMK.",
    "..KWMK.",
    "..KWMK.",
    "..KWK..",
    "...K..."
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
    const t = frame % 36;
    const angle=t*Math.PI/9;
    paint(machine);
    turn(wheel,53,14,angle*180/Math.PI,0,0,true);
    const length=Math.floor(t/6);
    paint(cloth,length);
    for(let i=0;i<length;i++)line("R",14+3*i,44,15+3*i,44);
    paint(needle,0,Math.round(Math.cos(angle*3)*3)+1);
    return canvas;
  };
})();
return sewingmachine_iso;
},
function(){
const healthpack_iso = (() => {
  // 救急ポーチ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", H: "#733828"
  };
  const lining = { x: -2, y: -5, rows: [
    ".............................................KKKK...............",
    "...........................................KKEEEEKKK............",
    ".........................................KKEEEPPPPPEKK..........",
    ".......................................KKEEEPPHHHRRRREKK........",
    ".....................................KKEEEPPHHHHHHHHRRREKK......",
    "...................................KKEEEPPHHHHKKKKHHHHRRREKK....",
    ".................................KKEEEPPHHHHKKKKKKKKKHHRRRREK...",
    "...............................KKEEEPPHHHHKKKKKKKKKKKKHHRRRREK..",
    ".............................KKEEEPPHHHHKKKKKKKKKKKKKKKKHHRREEK.",
    "...........................KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKHHREEK.",
    ".........................KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKHREEEK",
    ".......................KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKHREEEEK",
    ".....................KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKHHREEEMK",
    "...................KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKHRREEEMK",
    ".................KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEMK",
    "...............KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEMK",
    ".............KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEMMK",
    "...........KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEMMK",
    ".........KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEMMK",
    ".......KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEMMK",
    ".....KKEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEEMMMK",
    "....KEEEPPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMK",
    "...KEERPHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMMMK",
    "...KEPPRHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMMMMMK",
    "..KEPRRHHKKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMMMMMMMK",
    ".KEERRHHKKKKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMMMMMMMMMK",
    ".KERRRRHHKKKKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMMMMMMMMMMMK",
    ".KMERRRHHHKKKKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMMMMMMMMMMMMMK",
    ".KMEERRRHHHKKKKKKKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMK",
    ".KEMEERRHHHHKKKKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMK",
    ".KMEEERRRHHHHKKKKKKKKKKKHHRREEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMEEERRHHHHHHHHKKKKKHHRREEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMMEEERRRRHHHHHHHHHHRREEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMMEEEERRRRRRRHHHHRREEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMMMEEEEEEEERRRRRREEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMMMMEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMMMMEMMMEEEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMMMMEMMMMMEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    ".KMMMMMEMMMMMMMMEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    "KMMMMMMEMMMMMMMMMMMEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.....",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.......",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.........",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...........",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.............",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...............",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.................",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...................",
    "KMMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.....................",
    ".KMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.......................",
    ".KMMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.........................",
    "..KMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...........................",
    "..KMMMMEMMMMMMMMMMMMMMMMMMMMMMMMMKK.............................",
    "...KMMMEMMMMMMMMMMMMMMMMMMMMMMMKK...............................",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMKK.................................",
    "....KMMMMMMMMMMMMMMMMMMMMMMKK...................................",
    ".....KKMMMMMMMMMMMMMMMMMMKK.....................................",
    ".......KKMMMMMMMMMMMMMMKK.......................................",
    ".........KKMMMMMMMMMMKK.........................................",
    "...........KKMMMMKKKK...........................................",
    ".............KKKK..............................................."
  ] };
  const roll = { x: 19, y: -7, rows: [
    ".......KKKKKKKKKKK.......",
    "....KKKWWWWWWWWWWWKKK....",
    "..KKWWCWWWWWWWWWWWCWWKK..",
    ".KWWWWWSSSCCCCCSSSWWWWWK.",
    "KWWWWSSCCBBBBBBBCCSSWWWWK",
    "KWWWSCCBBBBBBBBBBBCCSWWWK",
    "KCWWSCCBBDDDDDDDBBCCSWWCK",
    "KCWWSCCDDDDDDDDDDDCCSWWCK",
    "KCCWWSSCCDDDDDDDCCSSWWCCK",
    "KACCWWWSSSCCCCCSSSWWWCCBK",
    "KACCCCCWWWWWWWWWWWCCCSSBK",
    "KAWCCCCCCCCCCCCCCCCCSSSBK",
    "KACWCCCCCCCCCCCCCSCCSSSBK",
    "KACCWCCCCCCCCCCCCSCCSSSBK",
    "KACCCWCCCCCCCCCCCSCCCSSBK",
    "KACCCWCCCCCCCCCCCCSCCSSBK",
    "KACCCWCCCCCCCCCCCCSCCSSBK",
    "KACCCWCCCCCCCCCCCCSCCSSBK",
    "KACCCWCCCCCCCCCCCCSCCSSBK",
    "KACCCWCCCCCCCCCCCCSCCSSBK",
    "KACCCCWCCCCCCCCCCCSCCCSBK",
    "KACCCCWCCCCCCCCCCCSCCCSBK",
    "KACCCCWCCCCCCCCCCCCSCCSBK",
    "KACCCCWCCCCCCCCCCCCSCCSBK",
    "KACCCCWCCCCCCCCCCCCSCSSBK",
    "KACCCCWCCCCCCCCCCCCSSSSBK",
    "KACCCCCCCCCCCCCCCAASSSSBK",
    "KACCCCCCCCCCCCCCAAAASSSBK",
    "KACCCCCCCCCCCCCCAAAASSSBK",
    "KACCCCCCCCCCCCCCAAAASSSBK",
    "KACCCCCCCCCCCCCCAAAASSSBK",
    "KSCCCCCCCCCCCCCCAAAASSSBK",
    "KSSACCCCCCCCCCCCAAAASBBBK",
    ".KSAAAACCCCCCCCCAASSBBBK.",
    "..KKAAAAAAAAAAAASSSSBKK..",
    "....KKKAAAAAAAAASSKKK....",
    ".......KKKKKKKKKKK......."
  ] };
  const front = { x: -2, y: 5, rows: [
    "..........................................................KKK...",
    "........................................................KKAAMKK.",
    "......................................................KKAASSEMMK",
    "....................................................KKAASCSSEMMK",
    "..................................................KKAACSSWBBEEMK",
    "................................................KKAASSWSBBMMEEMK",
    "..............................................KKAASCSSBBMMREEEMK",
    "............................................KKAACSSWBBMMRRRREEMK",
    "..........................................KKAASSWSBBMMRRRRRREEMK",
    "........................................KKAASCSSBBMMRRRRRRRREEMK",
    "......................................KKAACSSWBBMMRRRRRRRRRREEMK",
    "....................................KKAASSWSBBMMRRRRRRRRRRRREEMK",
    "..................................KKAASCSSBBMMRRRRRRRRRRRRRREEMK",
    "................................KKAACSSWBBMMRRRRRRRRRRRRRRRREEMK",
    "..............................KKAASSWSBBMMRRRRRRRRRRRRRRRRRREEMK",
    "..KK........................KKAASCSSBBMMRRRRRRRRRRRRRRRRRRRREEMK",
    ".KMMKK....................KKAACSSWBBMMRRMMMRRRRRRRRRRRRRRRRREEMK",
    ".KEEMMKKK...............KKAASSWSBBMMRRMMWWMRRRRRRRRRRRRRRRREEMMK",
    ".KEEEEMMMKKK..........KKAASCSSBBMMRRMMWWWWMRRRRRRRRRRRRRRRREEMMK",
    ".KEEMEEEMMMMKK......KKAACSSWBBMMRRRMWWWWWWMRRRRRMRRRRRRRRRREEMMK",
    ".KEEMEEEEEMMMMKK..KKAASSWSBBMMRRRRMWWWWWWWMRRRMMWMRRRRRRRRREEMMK",
    ".KEEMEEEEEEEMMMMKKAASCSSBBMMRRPPRRMWWWWWWWMRMMWWWMRRRRRRRRREEMMK",
    ".KEEMEEEEEEEEEMMMBCSSWBBMMRRPPRRRRMWWWWWWWMMWWWWWMRRRRRRRRREEMMK",
    ".KEEMEEREEEEEEMMMSWSBBMMRRPPRRRRRRMWWWWWWWWWWWWWWMRRRRRRRRREEMMK",
    ".KEEMEEEREEEEEMMMSBBMMRRPPRRRRRRRRMWWWWWWWWWWWWWWMRRRRRRRRREEMMK",
    ".KEEMEEEEREEEEMMMBMMRRRPRRRRRRRRRRMWWWWWWWWWWWWWWMRRRRRRRRREEMMK",
    ".KEEMEEEEEREEEMMMMRRRRPRRRRRRRRRRRMWWWWWWWWWWWWWCMRRRRRRRREEEMMK",
    ".KEEMEEEEEREEEMMEERRRRRRRRRRRRRRMMWWWWWWWWWWWWCCCMRRRRRRRREEEMMK",
    ".KEEMEEEEEREEEMMEERRRPRRRRRRRRMMWWWWWWWWWWWWCCCCMRRRRRRRRREEMMMK",
    "KMEEMEEEEEREEEMMEERRRRRRRRRRMMWWWWWWWWWWWWCCCCMMRRRRRRRRRMEEMMK.",
    "KMMEMEEEEEREEEMMEERRRRRRRRRRWWWWWWWWWWWWWWCCMMRRRRRRRRRRMEEEMMK.",
    "KMMEMEEEEEREEEMMEERRRRRRRRRMWWWWWWWWWWWWWWMMRRRRRRRRRRRMEEEMMMK.",
    "KMMEEMEEEEREEEMMEERRRRRRRRRMWWWWWWWWWWWWWWMRRRRRRRRRRRMEEEMMMK..",
    "KMMEEMEEEEREEEMMEERRRRRRRRRMWWWWWWCWWWWWWWMRRRRRRRRRRMEEEEMMK...",
    "KMMEEMEEEEREEEMMEERRRRRRRRRMWWWWCCCWWWWWWWMRRRRRRRRRMEEEMMMMK...",
    "KMMEEMEEEEEREEMMERRRRRRRRRRMWWCCCCMWWWWWWWMRRRRRRREMEEEEMMMK....",
    "KMMEEMEEEEEREEMMERRRRRRRRRRMCCCCMMMWWWWWWWMRRRRREEMEEEMMMMK.....",
    "KMMEEMEEEEEREEEMERRRRRRRRRRMCCMMRRMWWWWWCCRRRREEEEEEMMMMMK......",
    "KMMEEMEEEEEREEEMERRRRRRRRRRMMMRRRRMWWWCCMMRREEEEEEMMMMMMK.......",
    "KMMEEMEEEEEREEEMERRRRRRRRRRRRRRRRRMWCCMMRREEEEEEMMMMMMKK........",
    "KMMEEMEEEEEREEEMERRRRRRRRRRRRRRRRRMCMMRREEEEEEMMMMMMKK..........",
    "KMMEEMEEEEEREEEMERRRRRRRRRRRRRRRRRRMRREEEEEEMMMMMMKK............",
    "KMMEEMEEEEEREEEMERRRRRRRRRRRRRRRRRRREEEEEEMMMMMMKK..............",
    ".KMEEMEEEEEREEEMERRRRRRRRRRRRRRRRREEEEEEMMMMMMKK................",
    ".KMMEMEEEEEREEEMERRRERRRRRERRRRREEEEEEMMMMMMKK..................",
    ".KMMMEMEEEEEEEEMERRRREEEEERRRREEEEEEMMMMMMKK....................",
    "..KMMMEMEEEEEEEMEERRRRRRRRRREEEEEEMMMMMMKK......................",
    "...KMMEMEEEEEEEMEERRRRRRRREEEEEEMMMMMMKK........................",
    "....KMMEMEEEEEEMEEERRRRREEEEEEMMMMMMKK..........................",
    ".....KKMEEEEEEEMEEEEEREEEEEEMMMMMMKK............................",
    ".......KMEEEEEEMMEEEEEEEEEMMMMMMKK..............................",
    "........KKMEEEEMMEEEEEEEMMMMMMKK................................",
    "..........KKMEEMMMEEEEMMMMMMKK..................................",
    "............KKKMMMMEMMMMMMKK....................................",
    "...............KKMMMMMMMKK......................................",
    "................KMMMMMKK........................................",
    ".................KKKKK.........................................."
  ] };
  const zip = { x: -1, y: -1, rows: [
    "..KKKKKK..",
    ".KDDDDDDK.",
    "KDBACCABDK",
    "KDBAAAABDK",
    "KDBBBBBBDK",
    ".KDSCSBDK.",
    "..KDBBDK..",
    ".KBDKDDBK.",
    "KBCSKKDBBK",
    "KBCSKKDBBK",
    "KBCSKKDBBK",
    "KBASKKDBBK",
    "KBASKKDBBK",
    ".KBSKKBBK.",
    ".KBSSBBK..",
    "..KBBBK...",
    "...KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const t = frame % 56;
    const age=(t+28)%56;
    const zipX=Math.round(Math.min(1,Math.max(0,Math.min(age-3,52-age)/13))*33);
    const pull=Math.round(Math.min(1,Math.max(0,Math.min(age-11,43-age)/9))*20);
    paint(lining);
    if(pull)paint(roll,0,20-pull);
    paint(front);
    paint(zip,16+zipX,23-Math.floor(zipX/2));
    return canvas;
  };
})();
return healthpack_iso;
},
function(){
const cloudserver_iso = (() => {
  // 稼働中のサーバー　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    V: "#154336", U: "#4db349", L: "#adec55", Z: "#10959a",
    z: "#9cffe7", n: "#bcf4ff", Q: "#0b5263"
  };
  const housing = { x: 8, y: 39, rows: [
    ".....................KKKKKK.....................",
    "....................KDDDDDDK....................",
    "....................KDDDDDDK....................",
    "....................KDDDDDDK....................",
    "....................KDDDDDDK....................",
    "....................KDDDDDDK....................",
    "....................KDDDDDDK....................",
    "....................KDBBBBDK....................",
    "....................KDBBBBDK....................",
    "....................KDBBBBDK....................",
    "....................KDBBBBDK....................",
    "....................KDSSBBDK....................",
    "....................KDSSBBDK....................",
    "....................KDSSBBDK....................",
    "....................KDSSBBDK....................",
    "....................KDSAAADK....................",
    "....................KCCCCAASK...................",
    "...................KACCCZCASBK..................",
    ".KKKKKKKKKKKKKKKKKKKCCZZZZQSSKKKKKKKKKKKKKKKKKK.",
    "KAAAAAAAAAAAAAAAAAAACCZZZZQSBAAAAAAAAAAAAAAAAAAK",
    "KSSSSSSSSSSSSSSSSSSSAQZZZQQDBDSSSSSSSSSSSSSSSSSK",
    "KDDDDDDDDDDDDDDDDDDDAAQQQQDBBDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDSSDQQDDBDDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKKKBSSSDBBDDKKKKKKKKKKKKKKKKKK.",
    "....................KBBBBDDDK...................",
    ".....................KKDDDKK....................",
    ".......................KKK......................"
  ] };
  const rack = { x: -1, y: -8, rows: [
    "...............................KKKKKKK..............",
    ".............................KKSAAAAADKK............",
    "...........................KKSAAWWWWWAADKK..........",
    ".........................KKSAAWWCCCCCCCAADKK........",
    ".......................KKSAAWWCCCCCCCCCCCAADKK......",
    ".....................KKSAAWWCCCCCCCCCCCCCCCAADKK....",
    "...................KKSAAWWCCCCCCCCCCCCCCCCCCCAADKK..",
    ".................KKSAAWWCCCCCCCCCCCCCCCCCCCCCCAASDK.",
    "...............KKSAAWWCCCCCCCCCCCCCCCCCCCCCCCAACBBK.",
    ".............KKSAAWWCCCCCCCCCCCCCCCCCCCCCCCAACCABBDK",
    "...........KKSAAWWCCCCCCCCCCCCCCCCCCCCCCCAACCAASSBDK",
    ".........KKSAAWWCCCCCCCCCCCCCCCCCCCCCCCAACCKKKKKSBDK",
    ".......KKSAAWWCCCCCCCCCCCCCCCCCCCCCCCAACCAKBBBKKSBDK",
    ".....KKSAAWWCCCCCCCCCCCCCCCCCCCCCCCAACCAAKBBBBBKSBDK",
    "...KKSAAWWCCCCCCCCCCCCCCCCCCCCCCCAACCAASKBBBBBDKSBDK",
    ".KKSAAWWCCCCCCCCCCCCCCCCCCCCCCCAACCAASSKKBBBBBDKSBDK",
    "KSSAWWCCCCCCCCCCCCCCCCCCCCCCCAACCAASSSSKBBBBBDKASBDK",
    "KSSACCCCCCCCCCCCCCCCCCCCCCCAACCAASSSSSSKBBBBDKKSBDDK",
    "KBAAACCCCCCCCCCCCCCCCCCCCAACCAASSSSSSSSKBBBDDAABBDDK",
    "KBSAAAACCCCCCCCCCCCCCCCAACCAASSSSSSSSSSKKKDKKBBDDDK.",
    "KBSSAAAAACCCCCCCCCCCCAACCAASSBASSSSBBSSAKAKAADDDDK..",
    "KBBSSSAAAAACCCCCCCCAACCAASSADDASSBBBBSSSABADDDDDK...",
    "KBBBBSSSAAAAACCCCAACCAASSDBADDASBBBAASSBBDDDDDDK....",
    "KBBBBBBSSSAAAAAAAACAASSBADDADDASBAASSBBDDDDDDKK.....",
    "KBBBBBBBBSSSAAAAABASSADDADDADDASASSBBDDDDDDKK.......",
    "KBBBBBBBBBBSSSSSBSSDBADDADDADBASSBBDDDDDDKK.........",
    "KBBBBBBBBBBBBSBBSSSDDADDADDABSSBBDDDDDDKK...........",
    "KBBDBBBBBBBBBSBDSSSDDADDABBSSBBDDDDDDKK.............",
    "KDBBDDBBBBBBBSBDSSSDDADBASSBBDDDDDDKK...............",
    ".KDBBBDDBBBBBSBDSSSDDABSSBBDDDDDDKK.................",
    ".KDDDBBBDDBBBSBDSSSBBSSBBDDDDDDKK...................",
    "..KDDDDBBBDDBSBDSSSSSBBDDDDDDKK.....................",
    "...KKDDDDBBBBSBDSSSBBDDDDDDKK.......................",
    ".....KKDDDDDBSBDDBBDDDDDDKK.........................",
    ".......KKDDDDDBBDDDDDDDKK...........................",
    ".........KKDDDDDDDDDDKK.............................",
    "...........KKDDDDDDKK...............................",
    ".............KKKKKK................................."
  ] };
  const led = { x: 39, y: 4, rows: [
    "..LLL..",
    ".LYYLU.",
    "LYYLLUU",
    "LLLLLUU",
    "ULLUUUV",
    ".UUUUV.",
    "..VVV.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 17, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(housing,-7,-3);
    for(let i=2;i>=0;i--){
      const dy=12*i;
      paint(rack,0,dy);
      const age=(t+36-7*i)%36;
      if(age<18)paint(led,0,dy);
      if(age<5)line("n",31,15+dy,35,13+dy);
    }
    if(t>=16){
      const x=4+(t-16)*2;
      disc("Z",x,56,2);
      line("z",x-1,56,x+1,56);
    }
    return canvas;
  };
})();
return cloudserver_iso;
}
]);
