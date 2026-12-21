window.pixelBatch("91-iso",[
function(){
const miko_iso = (() => {
  // 鈴を鳴らす巫女　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#342539",
    s: "#f39964", t: "#ffdab3", h: "#9c6cfa", g: "#7241b1",
    X: "#3bd7bf", T: "#ea9647", j: "#482333"
  };
  const hair = { x: 0, y: 14, rows: [
    ".................K...........",
    "................KAK..........",
    "...K...........KAAK..........",
    "..KAK.........KAWAKKKK.......",
    "..KWAK......KKAWWAAKKKK......",
    ".KAWWWKKKKKKAWWWWAAKKKK......",
    ".KACWWWRPREEWWWWAAAKKKKK.....",
    "KAAWCCWRPREEWWWWAAAKKKKK.....",
    "KAWWWWCRRREEWWWWAAAKKKKKK....",
    "KAWWCCWRRREEAAAAAAAKKKKKK....",
    "KAWWWWWEEEEEAAAAAAAAKKKKK....",
    "KAWWWAAAAAKKKAAAAAAAKKKKKK...",
    "KAAAAAAAKKBBBKKKKAAAKKKKKK...",
    ".KAAAAKKBBBBBBDDDKKKDKKKKK...",
    ".KAAAKKDBBBBDDDDDBDDDKKKKKK..",
    ".KAAAKKDBBBBDDDDBDDDDKKKKKK..",
    ".KAAKKDDBBBBDDDDBDDDDKKKKKKK.",
    ".KAKKKDDBBBDBDDDBDDDDKKKKKKK.",
    "..K.KKDDBBBDBDDDBDDDDDKKKKKK.",
    "....KKDDBBBDBDDBDDDDDDKKKKKKK",
    "....KKDDBBBDDDDBDDDDDDKKKKKKK",
    "....KKKDBBBDDDDBDDDDDDKKKKKK.",
    "....KKKDBBDBDDDBDDDDDKKKKKK..",
    "....KKKDBBDBDDBDDDDDKKKKKK...",
    "....KKKBBBDDDDBDDDDKKKKKKK...",
    "....KKKBBBBDDBDDDDKKKKKKK....",
    "....KKKBBBDDDBDDDKKKKKKK.....",
    "....KKDBBBDDBDDDKKKKKKK......",
    "....KKDBBDDDBDDKKKKKKK.......",
    "....KKBBDDDBDDKKKKKKK........",
    "....KKBBDDDDDKKKKKKKK........",
    "...KKDBDDDDKKKKKKKKK.........",
    "...KKDDDDDKKKKKKKKK..........",
    "..KKKDDDKKKKKKKKKK...........",
    "..KKDDDKKKKKKKKKK............",
    ".KKKDKKKKKKKKKKK.............",
    ".KKKKKKKKKKKKKK..............",
    "KKKKKKKKKKKKK................",
    "KKKKKK.KKKKK.................",
    ".KK....KKKK..................",
    "........K...................."
  ] };
  const garb = { x: 6, y: 22, rows: [
    ".................KKKKKKK.........................",
    "................KAAAAAAAKKKKKKK..................",
    "...............KAAAAAAAAAAAAAAAK.................",
    "..............KAAAWWWWWWAAAAAAEK.................",
    "............KKAAAWWWWWWWWWWWWEEEK................",
    "...........KAKAAWRWWWWWWWWWWEEEAK................",
    ".........KKCAAKWRRRWWWWWWWWWEEEWKKKKKKKKKKK......",
    "........KACCCAKWWRRRWWWWWWWEEEWWAKAAAAAAAAAK.....",
    ".......KACWCCAAKWWRRRWWWWWEEEWWWAKWWWWWWWWWAKK...",
    ".....KKCCWWWCCAKWWWRRRRWWWEEEWWWAKWWWWWWWWWWRAK..",
    "....KACWWWWWWCAAKWWWRRRRWEEEWWWWWKWWWWWWWWWWRWAK.",
    "...KACWWWWWWWCCAKWWWWRRRREEEWWWWWAKWWWWWWWWWRWWAK",
    "..KACWWWWWWWWWCAAKWWWWWREEEWWWWMMAKWWWWWWWWWRWWAK",
    "..KACWWWWWWRRWWCAAKWWWWEEERWWMRRMKWWWWWWWWWWRWWAK",
    "..KCWWWWWWWWWEEEEEKWWWWYYYMMRRMMMKWWWWWWWWWWWRWAK",
    ".KACWWWWWWWWWEEEtttKRRYYYYGRMMMMMKWWWWWWWWWWWRWAK",
    ".KACWWWWWWWWWEEtttttKMYYYGOMMMMMMKKWWWWWWWWWWRWAK",
    ".KAWWWWWWWWWWEttttttsKGGGOHMMMMMMKKWWWWWWWWWWRWAK",
    ".KCWWWWWWWWWWEtttttssKMHHHMMMMMKKMKWWWWWWWWWWRWAK",
    "KACPWWWWWWWWWEsttsssHKMMMMMMKKKRREMKWWWWWWWRRWWAK",
    "KAACPPWWWWWWWEEssssHKKMMMKKKRRRRREMKWWWWWRRWWAAAK",
    ".KAAACPPWWWPPPEEHHHKERKKKRMRRRRRREEMKWWRRWWAAAAAK",
    "..KKAACCPPPCCAAAEEKEERRRRRMERRRRREEMKWWWAAAAAAAAK",
    "....KAAACCAAAAKKKKRERRRRRRMERRRRRREEMKAAAAAAAAAK.",
    ".....KAAAAAAKKRRRRRERRRRRRMERRRRRREEMKAAAAAAAKK..",
    "......KKAAKKRRRRRRRERRRRRRMERRRRRREEEKAAAAAKK....",
    "......KMKKRMRRRRRRREPRRRRRMERRRRRREEEMKAAKK......",
    "......KMEEMRRRRRRRERPRRRRRMERRRRRRREEEKKK........",
    ".....KMEERMRRRRRRRERPRRRRRMERRRRRRREEEMK.........",
    ".....KMEEMRRRRRRRRERPRRRRRMERRRRRRREMMMK.........",
    "....KMEERRRRRRRRRREPRRRPPRMERRRREEMMMMK..........",
    "....KMEEEERRRRRRREEPRPPRRMEEEEEEMMMMMK...........",
    "...KMMMMEEEERRRRRERPPRRRMMMMMMMMMMMKKK...........",
    "....KMMMMMEEEEERRERRRRMMMMMMMMMMMMKEtK...........",
    ".....KKMMMMMMEEEEERRMMMMMMMKKKKKKKCCtK...........",
    ".......KKMMMMMMEEEMMMMMMMKKCECCCCCCtjK...........",
    ".........KKMMMMMMMMMMMMKKHHtCCCCCtjjjK...........",
    "..........KKKKKKMMMMMKKtKHHHHHHHHHjjK............",
    "..........KtCCCCKKKKKCCtKKKHHHHHHHKK.............",
    "..........KHtCCECCCCCCtjK..KKKKKKK...............",
    "..........KHHHtCCCCCtjjjK........................",
    "...........KHHHHHHHHHjjK.........................",
    "............KKHHHHHHHKK..........................",
    "..............KKKKKKK............................"
  ] };
  const head = { x: 7, y: -1, rows: [
    "..............KKKKKKKKKKK...............",
    "...........KKKDDDDDDDDDDDKKK............",
    ".........KKDDDBBBDDDDDDDDDDDKK..........",
    "........KDDBBBBDDDDDDDDDDDDDDqK.........",
    "......KKDBBBBDDDDDDDDDDDDDDDDDqKK.......",
    ".....KDBBBBDDDDBBBBBBBBBBDDDDDDqqK......",
    "....KDBBBDDDDBBBBSSBBBBBDDDDDDDDDqK.....",
    "...KDDBDDDDBBBSSSBBBDDDDBBDDDDDDDDKK....",
    "...KDBDDDBBBSSBBBDDDDDDDDDBDDDDDDDDKK...",
    "..KDDBDBBBSSBBBDDDDBDDDDDDBDDDKDDDDKK...",
    ".KDDDDDBBSBBBBDDDDBDDDDDDDDBDDKKDDDDKK..",
    ".KDDqDBBBBBBBBDDDBDDDKDDDDDBDKKKKKDDDK..",
    ".KDDDDBSDDBBBDDDBDDDDKKDDDDDDKKsKKKKKKK.",
    "KDDDWWDDWWDBDDDBDDDDKKKDDDDDDKKtKKKKKKK.",
    "KDDDWCWWCWDDDDDDDDDKKKKKDDDKKKKttKKKKKKK",
    "KDRRWWYYWWRRDDDDDDDKKtKKKKKKKKKttttsKKKK",
    "KDDRRYYGYRRDDDDDDDKKKttKKKKtttttKKttsKKK",
    "KDDDCCYYCCDDDDDKKKKKtttttttttttKKWKttsKK",
    "KDDWWWDDWWWDDKKKKKKttttttttttttKKKKttsKK",
    "KqDWWDDDDWWDDKKKKtttKKKttttttttKHHKtttK.",
    ".KDDDDDDDDDDKKKKtttKKWWKttttttttKKttttK.",
    ".KqDDDDDDDDDKKKKtttKKWWKttttttttttttttK.",
    ".KqqDDDDDDDDKKKKtttKKKKKttttttttPPPPttK.",
    "..KqqDDDDDDDKKKKtttKHHHKttttttttPPPPttK.",
    "...KqqKKDDDKKKKKttttKKKttttttttttttttK..",
    "...KKqqKKKDKKKKstPPPPPtttttttttttttttK..",
    "....KKqKKKKKKKKssPPPPPttttHHHtttttttK...",
    ".....KKKKKKKKKKKsstttttttttttttttttK....",
    "......KKKKKKKKKKKsstttttttttttttttK.....",
    ".......KKKKKKKKKKKKsstttttttttttKK......",
    ".......KKKKKKKKKKKKKKssstttttsKK........",
    "........KKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKKKKKKKKKKKK............",
    "...........KKKKKKKKKKKKK................",
    ".............KKKK......................."
  ] };
  const bells = { x: 38, y: 7, rows: [
    "..........jjjjj..........",
    ".........jYYYYGj.........",
    "........jYWWYYGGj........",
    "........jYYYYYGGj........",
    "........jYYYYYYOj........",
    "........jGHjjjHOj........",
    "........jGGGHGGHj........",
    "......jjjjjOOHjjjjj......",
    ".....jYYYYGjjjYYYYGj.....",
    "....jYWWYYGGjYWWYYGGj....",
    "....jYYYYYGGjYYYYYGGj....",
    "....jYYYYYYOjYYYYYYOj....",
    "....jGHjjjHOjGHjjjHOj....",
    "....jGGGHGGHjGGGHGGHj....",
    "..jjjjjOOHHjTjOOOHjjjjj..",
    ".jYYYYGjjjjGTHjjjjYYYYGj.",
    "jYWWYYGGjKjjjjj.jYWWYYGGj",
    "jYYYYYGGjjYYYYGjjYYYYYGGj",
    "jYYYYYYOjYWWYYGGjYYYYYYOj",
    "jGHjjjHOjYYYYYGGjGHjjjHOj",
    "jGGGHGGHjYYYYYYOjGGGHGGHj",
    ".jOOOHHjjGHjjjHOjjOOOHHj.",
    "..jjjjj.jGGGHGGHj.jjjjj..",
    ".........jOOOHHj.........",
    ".........KjKjjj..........",
    ".........KKtKKK..........",
    "........KtttttK..........",
    ".......KttttttsK.........",
    "......KtttttttssK........",
    "......KtttssssssK........",
    "......KstttttttHK........",
    ".......KssssssHK.........",
    "........KssssHK..........",
    ".........KKHKKK..........",
    ".........KHKHHK..........",
    ".........KHHHHK..........",
    "..........KKKK..........."
  ] };
  const silk = { x: 41, y: 39, rows: [
    "........KKKK..........",
    ".......KXGhgKK........",
    ".......KXGhgggK.......",
    ".......KXGhhgggK......",
    "......KRXGGhggggK.....",
    "......KRXGGhggggK.....",
    "......KXXGGhhggggK....",
    "......KXXXGhhggggK....",
    ".....KRXXXGhhgggggK...",
    ".....KRXXXGGhhggggK...",
    "....KRRXXXGGhhgggggK..",
    "...KRRRXXXGGhhgggggK..",
    "...KRRRXXXGGhhhgggggK.",
    "..KRRRRXXXGGhhhgggggK.",
    ".KRRRRXXXXXGGhhhKggggK",
    "KRRKRRXXXXXKGhhhhKKggK",
    ".KK.KRXXXKXKKhhhhK.KK.",
    "....KRXKK.K..KhhhK....",
    ".....KK.......KKhK....",
    "................K....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const shake = t<19 ? Math.sin(t*Math.PI/3) : 0;
    const lean = 0.14+0.17*shake;
    paint(hair);
    paint(garb);
    paint(head);
    each(silk,(x,y,c,i,j)=>{
      const dx = Math.round(j*0.32*Math.sin(t*Math.PI/6-j/6));
      dot(x+dx+4,y,c);
    });
    turn(bells,50,36,lean*180/Math.PI,4,0,true);
    return canvas;
  };
})();
return miko_iso;
},
function(){
const hermit_iso = (() => {
  // 貝殻の宿屋　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", O: "#ca7026", H: "#733828", a: "#202e63",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const cottage = { x: -1, y: 0, rows: [
    "............KKKKKKK...............................",
    "..........KKPPPPPPPKK.............................",
    ".........KPRRjjjjjRRPK............................",
    "........KRRjjjjjjjjjRRK...........................",
    "........KRRPPjjjjjRRRMK...........................",
    "........KERPPRRRRRRREMK...........................",
    "........KERRRRRRRRRMMMKKK.........................",
    ".........KRRRRRRREEMMKGGGKKKKK....................",
    "..........KTRRRRREEHKIIIIGGGGOKK..................",
    "..........KTHHJHJJHHKJJJGIIIGGGOKK................",
    ".........KKTTTJHJJHHKOOOJJJIIGGGGOKK..............",
    "........KGKHHHHHHHHHKGGGOOJJJIGGGGOJK.............",
    ".......KIGJKKKKKKKKKIIIIGGOOJJGGGGGOJK............",
    "......KIGJOOGFFFIIIGGGGGIIGOOOJGIGGOOJK...........",
    ".....KIGJOGFFIGGJJJJJJJJJGIIOOOJGIGGOOJK..........",
    "....KGGJOGFIGGJJIIIIIIIIGJJGOOOOJGIGOOJJK.........",
    "...KGGJOFFGGJIIHHHHGGGGGIIGJJOOOOJIGGOJJJK........",
    "...KGGOFGGGJIHHTTTHHHHGGGGIIOJOOOJJIGOOJJK........",
    "..KGGJOIGGJHHTTIHHOTHHHGGGGGIJOOOOJGIGOJJJK.......",
    "..KGGOIGGJHTTIIOHHaOOTHHGGGOIOJOOOOJIOGJJJK.......",
    ".KGGJOIGJIHTIOaaHHaaaOHHHGGOOIJOOOOJIIOJJJHK......",
    ".KOGOIIGJHTTIaaaHHnaaaOHHGGOOIJOOOOJJIJJHJHK......",
    ".KGGOIGGJHTIaadnHHdddaaOHHOOOIJOOOKKKKKKKJHK......",
    "KGGGOIGJHTTIOOnWHHddddaOHHOOOIJOKKTTTTTTTKKHK.....",
    "KGGGOIGJHTIHHHOOOHddddaaOHHOJJOKGGGGGIIITTOKK.....",
    "KGOGOIGGHTOHHHHHHOOOOddaOHHOJJKGGGIIIHHHHHTOK.....",
    "KGOGOIGGHTOanHHHHHHHHOOaOHHOJKGGGIHHHjjjjjHHOK....",
    "KGOGOIGGHTOadnddHHHHHHHHOHHOKGGIIHHjjjjjjjjjHOK...",
    "KGOOOIGGHHOaddddHHdHHHHHHHHKTGIHHHjjjjjjjjjjjHJK..",
    "KGOOOIIGGHTOddddHHddddHHHHOKGGIHHjjjjjjjjjjjjjHK..",
    "KOOOOJIGGHHOadddHHddddaOHHKTGIHHjjjjjjjjjjjjjjjJK.",
    "KOOOOOIIOOHTOdddHHddddOHHOKTGIHHjjjjjjjjjjjjjjjHK.",
    ".KOOOOJIOOHHHOddHHdddOHHHOKTIHHjjjjjjjjjjjjjjjjjK.",
    ".KOOOOOOIOOHHHOOHHdOOHHHOKTTIHHjjjjjjjjjjjjjjjjjHK",
    ".KJOOOOJOIOOHHHHOOOHHHHOOKTIHHHjjjjjjjjjjjjjjjjjHK",
    "..KOOOOOJOIIOHHHHHHHHHOOOKTTHHjjjjjjjjjjjjjjjjjjjK",
    "..KJOOOOOOJIIOOOHHHOOOOIIKTTHHjjjjjjjjjjjjjjjjjjjK",
    "...KJJJOOOOJOIIIOOOOOIIIJKOTHHjjjjjjjjjjjjjjjjjjjK",
    "...KJJJJJOOOJJJIIIIIIJJOOKOTHHjjjjjjjjjjjjjjjjjjjK",
    "....KJJJJJJJOOOJJJJJOOOJJKOOHHjjjjjjjjjjjjjjjjjjjK",
    ".....KJJJJJJJJOOOOOOJJHHHHKOHHHjjjjjjjjjjjjjjjjjHK",
    "......KJJJHHJJJJJJJHHHHHHHKOOHHjjjjjjjjjjjjjjjjjK.",
    ".......KHJJJHHHHHHHHHHHHHHKJOHHjjjjjjjjjjjjjjjjjK.",
    "........KHHJJJJHHHHHHHHHJJJKOHHHjjjjjjjjjjjjjjjHK.",
    ".........KKHHHHHHHHJJJJJJJJKJOHHjjjjjjjjjjjjjjjK..",
    "...........KKHHHHHHHHJJJJJHHKJHHHjjjjjjjjjjjjjHK..",
    ".............KKHHHHHHHHJJHHHHKJHHHjjjjjjjjjjjHK...",
    "...............KKKKKHHHHHHHHHHKJHHHjjjjjjjjjHK....",
    "....................KKKKKKKKHHHKHHHHHjjjjjHHK.....",
    "............................KKHHKKHHHHHHHHKK......",
    "..............................KKKHKKKKKKKK........",
    ".................................KKKKK............"
  ] };
  const smoke = { x: 6, y: -7, rows: [
    "..WWWWW.......",
    ".WWWWWWW.WWW..",
    "WWWWWWWWWWWWWC",
    "WWWWWWWWWWWWWC",
    "WWWWWWWWWWWWCC",
    ".WWWWCCCWCCCS.",
    "..CCCCCCCCCCS.",
    "...CCCCCCCSS..",
    ".....SSSSS...."
  ] };
  const eyes = { x: 32, y: 19, rows: [
    ".................KKKKK....",
    "...............KKFFFFFKK..",
    "..............KMFFFFKKKMK.",
    "..............KFFFFKWWKKK.",
    ".............KMFFFKKWWKKKK",
    "....KKKKK....KMFFFKKKKKKKK",
    "..KKFFFFFKK..KMFFFKKKKWKKK",
    ".KMFFFFKKKMK.KMFFFFKKKKKMK",
    ".KFFFFKWWKKK.KMMFFFFKKKMMK",
    "KMFFFKKWWKKKK.KMMFFFFFMMK.",
    "KMFFFKKKKKKKK.KMMMMMMMMMK.",
    "KMFFFKKKKWKKK..KKMMMMMKK..",
    "KMFFFFKKKKKMK...KEPEEEK...",
    "KMMFFFFKKKMMK...KEPEEEK...",
    ".KMMFFFFFMMK....KEPEEEK...",
    ".KMMMMMMMMMK....KEPEEEK...",
    "..KKMMMMMKK.....KEPEEEK...",
    "...KEPEEEK......KEPEEEK...",
    "...KEPEEEK......KEPEEEK...",
    "...KEPEEEK......KEPEEEK...",
    "...KEPEEEK......KEPEEEK...",
    "...KEPEEEK......KEEEEEK...",
    "...KEPEEEK.......KKKKK....",
    "...KEPEEEK................",
    "...KEPEEEK................",
    "...KEPEEEK................",
    "...KEEEEEK................",
    "....KKKKK................."
  ] };
  const crab = { x: 14, y: 29, rows: [
    "......................................KKKK..........",
    "....................................KKMMMMKKKK......",
    "..................................KKMMMRRRRMMMKK....",
    ".................................KMMERRRRPPPRREMKK..",
    ".................................KERRPPPPPPRRRRREMK.",
    "................................KMERPPPPPRRRRRRRREMK",
    "......................KKKKKKKKKKKERPPPPREEEEEEMMMKK.",
    "...................KKKRRRRRRRRRKMEPPPPRREMMMMKKKK...",
    "...........KKKK.KKKRRRRRRRRRRRRKMRRPPRREEMKKK.......",
    ".........KKRPRRKRRRRRRRRRRRRRRKMERRRRREEMKKKKKKKKKK.",
    ".......KKRPPRRKRRRRRRRRRRRRRRRKMRRRRRREMMMMMMMMMMMMK",
    ".....KKRPPRRRKRRRRRRRPPPPPPPRRRKMRRRRRREEMMMMMERREMK",
    "....KRPPRRRRKRRRRRRPKKKKRRRRRRRKMRRRRRRRREEEERRREMK.",
    "....KPRRRRRKRRRRRPKKMMMMKKKKRRRKMMRRRRRPPRRRRPPREMK.",
    "...KRPRRRMMKRRRRKKMMMRRRRMMMKKRRKMMRRRRRRPPPPRREMK..",
    "...KPRRRMKKKRRRKMMERRRRPPPRREMKKKMMEERRRRRREEEMMK...",
    "..KRPRRMK..KRRRKERRPPPPPPRRRRREMKKMMEEEEEEEEMMMK....",
    ".KMPRRRK...KERKMERPPPPPRRRRRRRREMKKMMMMMMMMMMKK.....",
    ".KRRRRMK..KRKEKERPPPPREEEEEEMMMKKEEKKMMMMMMMK.......",
    ".KRRRRMK..KPRKMEPPPPRREMMMMKKKKEEEEMMKKKKKKK........",
    "KMRRRMK..KRPRKMRRPPRREEMKKKEEEEEEMMMMMMMK...........",
    "KMMMMMK.KMPRKMERRRRREEMKKKKKKKKKKMMMMMMK............",
    ".KMMMK..KRRRKMRRRRRREMMMMMMMMMMMMKMMKKK.............",
    "..KMK...KRRRRKMRRRRRREEMMMMMERREMKKK................",
    "...K...KMRRRMKMRRRRRRRREEEERRREMK...................",
    ".......KMMMMMKMMRRRRRPPRRRRPPREMK...................",
    "........KMMMK.KMMRRRRRRPPPPRREMK....................",
    ".........KMK.KKMMEERRRRRREEEMMK.....................",
    "..........K..KMKMMEEEEEEEEMMMK......................",
    "..............KMKMMMMMMMMMMKK.......................",
    "...............KMKKMMMMMMMK.........................",
    "................K..KKKKKKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 22, 1, 1);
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
    const t = frame % 48;
    const stretch = Math.min(1,Math.max(0,(t-5)/7),Math.max(0,(31-t)/6));
    paint(cottage);
    if (t>=9 && t<=25) {
      const age = t-9;
      if (age<13) paint(smoke,-Math.floor(age/3),1-Math.floor(age*0.64));
      else disc("C",8,-1-Math.floor(age*0.64),age<15 ? 2 : 1);
    }
    paint(eyes,0,-Math.round(stretch*5));
    paint(crab);
    return canvas;
  };
})();
return hermit_iso;
},
function(){
const whale_iso = (() => {
  // 潮吹きクジラ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", W: "#fffefd", P: "#ff8980",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };
  const tail = { x: -1, y: 0, rows: [
    ".......................K..",
    "......................KaK.",
    "....................KKaaK.",
    "...................KaabaK.",
    "..................KaabdaK.",
    ".KKKKKKKK.........KabdcaK.",
    "KaaaaaaaaKK......KabbdcaK.",
    "KabbbbbbbbaKK....KabdccaK.",
    "KaabddnnddbaaKK.KabdccbaK.",
    ".KabbcccnndcbaaKKbbdccbaK.",
    ".KaabbcccccddbaaabdcccbaK.",
    ".KaaabbccccccdcaabdccbbaK.",
    "..KaabbcccccccdcadcccbaaK.",
    "..KaaabbaaccccdcbdccbbaK..",
    "...KaabbbcaacccdcccbbaaK..",
    "....KaabbbccaacccccbbaK...",
    "....KaaabbbbccccccbbaaK...",
    ".....KaaaabbbbccccbaaK....",
    "......KaaaaabbbbccbaK.....",
    ".......KKaaaaabbbcbbK.....",
    ".........KKaaaabbcbbaK....",
    "...........KKaabbbcbaK....",
    "............KaaabbbcaaK...",
    "............KaaabbbccaK...",
    ".............KaabbbbcaaK..",
    ".............KaaabbbbcaK..",
    ".............KaaaabbbaaaK.",
    "..............KaaaabbbaaK.",
    "...............KaaaabbaaaK",
    "................KaaaabaaaK",
    "................KaaaaaaaK.",
    ".................KaaaaKK..",
    "..................KaKK....",
    "...................K......"
  ] };
  const whale = { x: 12, y: 12, rows: [
    "........................KKKKKKKKKKK..................",
    "....................KKKKcccccccccccKKKK..............",
    "..................KKccccccccddddddcccccKK............",
    "................KKcccccddddaaddddaadcccccKK..........",
    "...............KcccccddddddddaaaandddddccccK.........",
    ".............KKccccdddddnnnnnnnnnndddddddcccKK.......",
    "............KccccddddnnnddddddddddddddddddcccbK......",
    "...........KcccdddWWWWdccccccccccccddddddddcccbK.....",
    "..........KcccddddWWWWcccccccccccccccccccdddcccbK....",
    ".KKKKKK...KccddddndccdccccccccccccccccccccccccccK....",
    "KcccbbbKKKcccdddWWcddcccccccccccccccccccccccccccbK...",
    "KbccccccccccdddnWWdccccccccccccccccccccccccccccccbK..",
    "KbcccccccccdddnddccccccccccccccccccccccccccccccccbK..",
    "KbbccccccccdccdcccccccccccccccccccccccccccccccccccaK.",
    "KbbcccccccdccdcccccccccccccccccccKKKccccccccccccccbK.",
    "KbbbccccccccdcccccccccccccccccccKKKKKcccccccccccccbK.",
    "KbbbcccccccccccccccccccccccccccKKWWWKKccccccccccccbaK",
    ".KbbbccccccccccccccccccccccccccKKWWWKKccccccccccccbaK",
    "..KbbbcccccccccccccccccccccccccKKWWWKKccccccccccccaaK",
    "..KbbbbccccccccccccccccccccccccKKKKKKKccccccccccccaaK",
    "...KbbbcccccccccccccKKKccccccccKKKKKKKcccccccccccbaaK",
    "....KbbcccccccccKKKKccaKccccccccKbbbKccccccccccccaKaK",
    ".....KbccccccKKKacddddaKcPPPPPPccKKKccccccccccccaKaaK",
    ".....KbbccccKaccddcccbaaKPPPPPPccccccccccccccccaKaAK.",
    "......KbcccKccddcccccbaaKcPPPPcccccaccccccccccKKaaAK.",
    ".......KbcKcddccccccbbaaKccccccccccKKKccccKKKKaaaAaK.",
    "........KKcccccccccbbaaKccccccccccaaaaKKKKaaaaaaWAK..",
    ".......KaccccccccbbbaaaKWWWWWWWWWWWaaaaaaaaaaaWWAaK..",
    "......KacccccccbbbbaaaKWWWWWAWWWWWWAWWaaaaaAWWWWAK...",
    ".....KaccccccbbbbbaaaKWWWWWWAWWWWWWAWWWWWWWAWWWAK....",
    "....KacccccbbbbbbaaaaKWWWWWWAWWWWWWWAWWWWWWWAWAAK....",
    "...KaccbbbbbbbbaaaaaKWAWWWWWWAWWWWWWAWWWWWWWAAAK.....",
    "..KabbbbbbbbaaaaaaKKWWAWWWWWWAWWWWWWAWWWWWWAAAK......",
    ".KaaaaaaaaaaaaaaKKWWWWAWWWWWWAWWWWWWWAWWWWAAAK.......",
    "..KKKKKaaaaaaaKKAAAAWWWAWWWWWWAWWWWWWWAWWAAAK........",
    ".......KKKKKKK..KAAAAAAWAWWWWWWAWWWWWWWAAAAK.........",
    ".................KKAAAAAAAAAWWWWAWWAAAAAAKK..........",
    "...................KKAAAAAAAAAAAAAAAAAAKK............",
    ".....................KKAAAAAAAAAAAAAAKK..............",
    ".......................KKKKKKKKKKKKKK................"
  ] };
  const spout = { x: -16, y: -1, rows: [
    ".........................bbb......",
    "......................bbbcccb.....",
    ".....bbbbbb..........bccWWWWcbb...",
    "....bccdddcb........bcddWWWWnccb..",
    "...bddWWWddcb......bcddndddddndcb.",
    "..bcnndddnndcbb...bcdnndddddddndb.",
    ".bcddccddddnddcb.bcdndddcccccdddb.",
    ".bcdccccccddnddcbcdndddcccccccdddb",
    ".bdcccbbcccddnddcdndddcccbbbbcccdb",
    "bccccb..bbcdddnddWWddcccb....bcccb",
    "bccbb.....bcdddddWWdcccb......bbcb",
    "bcb.......bccddddnddccb.........b.",
    ".b.........bcdddnddccb............",
    "...........bcddddddccb............",
    "............bcdddddccb............",
    "............bcddddccb.............",
    "............bcddddccb.............",
    ".............bcccccb..............",
    "..............bbcbb...............",
    "................b................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 18, 1, 1);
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
    const t = frame % 40;
    turn(tail,18,26,0.26*Math.sin(t*Math.PI/20)*180/Math.PI,-1,0,true);
    paint(whale);
    const spray = (t+9)%40;
    if (spray<20) {
      const h = Math.min(16,(spray+1)*3,(20-spray)*3);
      const width = Math.round(h*0.95);
      for (let y=0;y<h;y++) {
        const row = spout.rows[Math.floor(y*spout.rows.length/h)];
        for (let x=-width;x<=width;x++) {
          const k = Math.floor((x+width)*(row.length-1)/(2*width));
          if (row[k]!==".") dot(43+x,17-h+y,row[k]);
        }
      }
    }
    if (spray>=7 && spray<19) {
      const y = 8+Math.floor((spray-7)**2/12);
      disc("d",28,y,1);
      disc("d",59,y,2);
      dot(59,y-1,"W");
    }
    return canvas;
  };
})();
return whale_iso;
},
function(){
const shuriken_iso = (() => {
  // 紅芯の手裏剣　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828"
  };
  const ruby = { x: -14, y: -13, rows: [
    "...........KKKKKKK...........",
    "........KKKRRRRRRRKKK........",
    "......KKWRPPPPRRRRREWKK......",
    "....KKWYRWWWPPRRRRRREYWKK....",
    "...KWWYRPWWWPPPRRRRREEYWWK...",
    "..KWWYHRRPPPPPRRRRRREEHYAWK..",
    "..KWCYRRRRPPPRRRRRRREEMYAAK..",
    ".KWCYYRRRRRRRRRRRRREEEMYYAWK.",
    ".KCCYYRRRRRRRRRRRREEEMMYYASK.",
    "KWCCYYHRRRRRRRRRREEPMMHYYSSWK",
    "KACCGYHERRRRRRREEPPMMMGYHSSAK",
    "KACCOYHHEEEEEEEEEEMMMGHYHSSAK",
    "KSCCOGYHHMEEEEEMMMMMGHYHHSSDK",
    "KSACCOYYYHHMMMMMMMHHYYOHSSADK",
    "KSSCCOGYYYYHHHHHHHYYGOHHSBDDK",
    "KBSACCGGGYYYYYYYYYGGOHHSBADDK",
    "KBSAAAAGGGGGYYYYYOOOOHBAABDDK",
    ".KBAAAAAAGGGGGGGGOOOSBABBBDK.",
    ".KBAAAAAAAASGGGGGSSAASSBBBDK.",
    "..KBAAAAAAAAAAAAAAASSSSBBDK..",
    "..KBSSAAAAAAAAAAAAASSSSDDDK..",
    "...KSSSSAAAAAAAAAAASSBBDDK...",
    "....KKSSSSSAAAAAAABBBBBKK....",
    "......KKSSSSSSSSSSBBBKK......",
    "........KKKSSSSSSSKKK........",
    "...........KKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
    const t = frame % 32;
    const spin = t*Math.PI/16;
    const c = Math.cos(spin), s = Math.sin(spin);
    const front = [], pitch = 0.67;
    for (let y=-22;y<=22;y++) {
      for (let x=-32;x<=32;x++) {
        // 四枚の刃の反りと研ぎ面を、回転前の座標で求めます。
        let u = c*x+s*y/pitch, v = c*y/pitch-s*x;
        for (let blade=0;blade<4;blade++) {
          const h = 31.5+v;
          if (h>=0 && h<=23) {
            const left = -7 + h*(0.47-0.031*h);
            const right = -7 + h*(1.32-0.024*h);
            if (u>=left && u<=right) {
              const edge = (u-left)/(right-left);
              const color = u-left<0.65 || right-u<0.8 ? "B" :
                edge<0.25 ? "W" : edge<0.43 ? "C" : edge<0.65 || h<7 ? "A" : "S";
              front[(y+24)*69+x+34] = color;
              break;
            }
          }
          [u,v] = [v,-u];
        }
      }
    }
    const solid = front.slice();
    for (let k=69;k<69*51;k++) {
      if (solid[k]) continue;
      if (front[k-69] || front[k-138] || front[k-207]) solid[k] = front[k-69] ? "B" : "D";
    }
    for (let k=69;k<69*51;k++) {
      const x = k%69-34, y = Math.floor(k/69)-24;
      if (solid[k]) dot(x,y,solid[k]);
      else if (solid[k-1] || solid[k+1] || solid[k-69] || solid[k+69]) dot(x,y,"K");
    }
    paint(ruby);
    const phase = t%8;
    if (phase>=1 && phase<=5) {
      const angle = phase*Math.PI/16-0.24;
      star(Math.round(26*Math.sin(angle)),-Math.round(26*pitch*Math.cos(angle)),4-Math.abs(phase-3),"W");
    }
    return canvas;
  };
})();
return shuriken_iso;
},
function(){
const melonsoda_iso = (() => {
  // メロンクリームソーダ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    H: "#733828", b: "#2a56ae", w: "#dec0a1", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", X: "#3bd7bf",
    d: "#64ceff", F: "#fff2ce", I: "#ffdf9e", z: "#9cffe7",
    n: "#bcf4ff"
  };
  const glass = { x: -23, y: -9, rows: [
    ".................KKKKKKKKKKKKK.................",
    "...........KKKKKKbbbbbbbbbbbbbKKKKKK...........",
    "........KKKbbbbbnnnnnnnnnnnnnnnbbbbbKKK........",
    "......KKbbbnnnVVVVVXXXXXXXXXVVVVVnnnbbbKK......",
    "....KKbnnnVVXXXXLLLLLLLLLLLLLLLXXXXVVnnnbKK....",
    "...KbnnVVXXXLLLLLLLLLLLLLLLLLLLLLLLXXXVVnnbK...",
    "..KbnVXXXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXXVnbK..",
    ".KbnVXXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXVnbK.",
    "KbnVXXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXVnbK",
    "KbnVXXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXVnbK",
    "KbnVXXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXVnbK",
    ".KbWVXXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXVnbK.",
    ".KbbWVXXXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXXVnbbK.",
    ".KbdbWWVVXXXLLLLLLLLLLLLLLLLLLLLLLLXXXVVnnbdbK.",
    ".KbdnUbWWWVVXXXXLLLLLLLLLLLLLLLXXXXVVnnnbzzdbK.",
    ".KbddUUWbbWWWnVVVVVXXXXXXXXXVVVVVnWWWWbUUzzdbK.",
    ".KbddUWWWLLbbbbbnnnnnnnnnnnnnnWWWWbbUUUUUzzdbK.",
    "..KbdUWWWLLLLLLLLbbbbbbbbbbbbbLUUUUUUUUUUzzbK..",
    "..KbdNWWWLLLLLLLLLLLLLLLLLLLLLLUUUUUUUWWUzzbK..",
    "..KbdNUWWWLLLLLLLLLLLLLLLLLLLLLUUUUUUUWWnzdbK..",
    "..KbdNUWWWLLLLLLLLLLLLLLLLLLLLLUUUUUUUWWnzdbK..",
    "...KbdUUWWWLLLLLLLLLLLLLLLLLLLLUUUUUUUUnzzbK...",
    "...KbdNUWWWLLLLLLLLLLLLLLLLLLLLUUUUUUUnzzdbK...",
    "...KbdNUWWWLLLLLLLLLLLLLLLLLLLLUUUUUUUnzndbK...",
    "....KddUUWWWLLLLLLLLLLLLLLLLLLLUUUUUUnUzndK....",
    "....KbdNUWWWLLLLLLLLLLLLLLLLLLLUUUUUUnzndbK....",
    "....KbdNUUWWWLLLLLLLLLLLLLLLLLLUUUUUnUzndbK....",
    ".....KbdNUWWWLLLLLLLLLLLLLLLLLLUUUUUnUndbK.....",
    ".....KbdnNWWUULLLLLLLLLLLLLLLLLUUUUnUNndbK.....",
    "......KbdNWWUUUULLLLLLLLLLLLLLLUUUUUNndbK......",
    "......KbdnNNUWUUUULLLLLLLLLLLUUUUUUznddbK......",
    ".......KbdnnNUWWUUUUULLLLLUUUUUUUzznddbK.......",
    "........KbdnnNNUWUUUUUUUUUUUUUUzzNnddbK........",
    "........KbddnnnNNUUUUUUUUUUUUUNNdndddbK........",
    ".........KbddnnnnNNNNUUUUUNNNNddddddbK.........",
    "..........KKbdnnnnnnnnnnddddddddddbKK..........",
    "............KbdnnnnnnnnndddddddddbK............",
    ".............KKbdddddddddddddddbKK.............",
    "...............KKbbbbbbbbbbbbbKK...............",
    ".................KKKKKKbKKKKKK.................",
    "................KKKSnWWKnnbSKKK................",
    "............KKKKWWWSnWWnnnbSWWWKKKK............",
    "..........KKWWWCCSSnnWWnnnbSSSCCWWWKK..........",
    "........KKWWCddSSSnnWWWnnnnbSSSdddCWWKK........",
    ".......KWWWCdSSSSnnWWWWnnnnnbbSSSddCWWWK.......",
    ".......KCCCdSSSSnnWWWnnnnnnnnnbSSSddCCCK.......",
    ".......KCCCWWSSSSSSSSSSSSSSSSSSSSddCCCCK.......",
    ".......KSSCCCWWSSSSSSSSSSSSSSSSdddCCCbbK.......",
    ".......KSSSdCCCCCdddddndddddddCCCCCbbbbK.......",
    "........KKSdddddCCCCCCCCCCCCCCCSSbbbbKK........",
    "..........KKddddddddddddddddSSSSSbbKK..........",
    "............KKKKddddddddddddSSSKKKK............",
    "................KKKKKKKKKKKKKKK................"
  ] };
  const straw = { x: 8, y: -25, rows: [
    ".............KKK..",
    "............KMRMK.",
    "...........KRRMRRK",
    "...........KRMMMMK",
    "...........KWPRRMK",
    "..........KWWRRMK.",
    "..........KWWWWMK.",
    ".........KWWWWCK..",
    ".........KRWWWCK..",
    "........KRPWWCK...",
    "........KRPRRCK...",
    ".......KRPRRMK....",
    ".......KWPRRMK....",
    "......KWWRRMK.....",
    "......KWWWWMK.....",
    "......KWWWWCK.....",
    ".....KRWWWCK......",
    ".....KRPWWCK......",
    "....KRPRRCK.......",
    "....KRPRRMK.......",
    "...KWPRRMK........",
    "...KWWRRMK........",
    "..KWWWWMK.........",
    "..KWWWWCK.........",
    ".KRWWWCK..........",
    ".KRPWWCK..........",
    "KRPRRCK...........",
    ".KKKKK............"
  ] };
  const scoop = { x: -19, y: -26, rows: [
    "...............................K..",
    ".............................KKHK.",
    "...........................KKHwHHK",
    "..........................KHHwHHK.",
    "....................KKKKKKHwwHHK..",
    "...................KRRRRRHwHHKK...",
    "..................KPPPRRRRHHK.....",
    "............KKKKKKPWWPPRRRRK......",
    "..........KKWWWWKRPWWPPRRRREK.....",
    "........KKWWWWWKRPPWWPPPRRREMK....",
    ".......KWWWWWWWKRRPPPPPRRRREMK....",
    "......KWWWWWWWWKRRRPPPRRRRREMK....",
    ".....KWWWWWWWWWKRRRRRRRRRREMMK....",
    "....KWWWWWWWWWWKRRRRRRRRREEMMK....",
    "...KWWWWWWWWWWWWKRRRRRRREERMKK....",
    "..KWWWWWWWWWWWWWWKEEEEEERRMKFIK...",
    "..KWWWWWWFFWWWWWWWKMMMRRMMKFFIK...",
    "..KWWWWWWFFWWWWWWWWKMMMMMKFFFIK...",
    ".KWWWWWFFFWWWWWWWWWWKKKKKFFFFIIK..",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWFFFIIK..",
    ".KWWWFFFWWWWWWWWWWWWWWWWWWFIIIIK..",
    ".KWWWWWWWWWWWWWWWWWWWFFWWWFFIIIK..",
    ".KWWWWWWWWWWWWWWWWWWWWWFFWFFIFFK..",
    ".KWWWFWWWWWWWWWWWWWWWWWWWWFFFIFFK.",
    ".KWWWWFFWWWWWWWWWWWWWWWWWFFFFIFFK.",
    "KFWWWWWWFFFFFWWWWWWWWWWWWFFFFIFFIK",
    "KFFFFFWWWWWWWWWWWWWWWWWWFFFFFIFFwK",
    "KFFFFFWWWWWWWWWWWWWWWWWFFFFFFFFIwK",
    ".KFFFFFWWWWWWWWWWWWWWWFFFFFFFFIIK.",
    ".KFFFFFFFFWWWWWWWWWFFFFFFFFFFIIwK.",
    "..KIIFFFIFFFWWIWWFFFFFFFFFIIIwwK..",
    "...KKKFFFIIIIIFFFFFFFIIFFFIwKKK...",
    ".....KIFFFFFFFFFFFFIFIIFIIwK......",
    "......KKIIIwFFFFFIIwwIIIwwK.......",
    "........KKKKwwIIIwwwwKKKKK........",
    "............KKKKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 37, 1, 1);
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
    const t = frame % 48;
    paint(glass);
    for (let i=0;i<9;i++) {
      const y = 38-(t+i*7)%24;
      const x = 16+i*7%18+Math.round(Math.sin((t+i*8)*Math.PI/12));
      if (y<21 || Math.abs(x-24)+y>43) continue;
      disc("z",x-24,y-14,i%3 ? 1 : 2);
      dot(x-24,y-15,"W");
    }
    paint(straw);
    paint(scoop,0,-1+Math.round(Math.sin(t*Math.PI/24)));
    return canvas;
  };
})();
return melonsoda_iso;
},
function(){
const excavator_iso = (() => {
  // 小さなショベルカー　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", R: "#f43c49", E: "#bf1c39",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", a: "#202e63", c: "#258ee8", d: "#64ceff",
    j: "#482333", n: "#bcf4ff"
  };
  const machine = { x: -1, y: 3, rows: [
    "......................K............................",
    "....................KKYKK..........................",
    "..................KKYYYYYKK........................",
    "................KKYYYGGYYYYKK......................",
    "..............KKYYYGGGGGGYYYYKK....................",
    "............KKYYYGGGGGGGGGGYYYYKK..................",
    "..........KKYYYGGGGGGGGGGGGGGYYYYKK................",
    ".........KYYYGGGGGGGGGGGGGGGGGGYYYYKK..............",
    ".........KGYYYYGGGGGGGGGGGGGGGYYYYYYYK.............",
    ".........KHGGYYYYGGGGGGGGGGGYYYYYYYYOK.............",
    ".........KHHHGGYYYYGGGGGGGYYYYYYYYOOHK.............",
    "..........KHHHHGGYYYYGGGYYYYYYYYOOHHHK.............",
    "........KKKKKHHHHGGYYYYYYYYYYYOOHHHHKK.............",
    "......KKYYKGaKKHHHHGGYYYYYYYOOHHHHKKOK.............",
    "....KKYYYYKGannKKHHHHGGYYYOOHHHHKKdaOK.............",
    "..KKYYYYYYKGannnnKKHHHHGYOHHHHKKddcaOK.............",
    ".KYYYYYYYYKGannddanKKHHHHHHHKKdddcccaOK............",
    ".KGYYYYYYYKGaccnnadddKKHHHKKddddccccaOK............",
    ".KGGGYYYYYKGaccccadddddKKKnddddcccccaOK............",
    ".KGGGjGYYYKGaccccacddddaYaddddccccccaOK............",
    ".KGGGjGjGYKGaaaccacccddaYadddcccccccaOK............",
    ".KRRRjGjGjKGOOaaaacccccaYaddccccccccaOKK...........",
    ".KERRjGjGjKGGGOOaaaccccaYadcccccccaaaOKGKK.........",
    ".KEEEjGjGjGKGGGGOOaaaccaYaccccccaaaOOOKGGGKK.......",
    ".KHEEOOjGjGGKKGGGGOOaaaaYaccccaaaOOOOKGGGGGYK......",
    ".KKOOOOOOjGGYOKKGGGGOOaaYaccaaaOOOOKKGGGGYYOK......",
    ".KHKKOOOOOOGYOOOKKGHHGOOYaaaaOOOOKKGGGGYYOOOK......",
    "..KKHKKOOOOOOOHHHHKKGHHGGaaOOOOKKGGGGYYOOOOHK......",
    "..KKKKHKKOOOOHHHKKYYKKGGGGOOOKKGGGGYYOOOOHHOKKK....",
    ".KKDDDKKHKKOOHKKGGGGYYKKGGOKKGGGGYYOOOOHHOOHKqqK...",
    ".KDDAAAAKKHKKKOOGGGGGGYYKKKGGGGYYOOOOHHOOHHHKBBqK..",
    "KKDAAAqASKKKHHHHOOGGGGGGYYGGGYYOOOOHHOOHHHHKBBBBqK.",
    "KKDAASqqSKDDKKHHHHOOGGGGGGYYYOOOOHHOOHHHHKKBBBBBBqK",
    "KKDAAqqqSKDAAAKKHHHHOOGGGGGGOOOHHOOHHHHKKKKBBBBBBDK",
    "KKDSAqqqSKAAAqASKKHHHHOOGGGGOHHOOHHHHKKBBKDBBBBDDqK",
    "KKKSSSqSBKAASqqSKDKKHHHHOOGHHOOHHHHKKBBBBKDKBDDBqBK",
    ".KKKBBBDDKAAqqqSKDDDKKHHHHOGOHHHHKKBqKBBBKDKDBBBBqK",
    ".KKKKKDDDDSAqqqSKDAAAAKKHHHHHHHKKBBBBqKBBKDKBBBqqqK",
    "..KKKKKKDDSSSqSBKAAAqASKKKHHHKKBBBBBBBqKBKDKBqqqBK.",
    "....KKKKKKDBBBDDKAASqqSKDDKKKDDKBBBBBBDKDKKKqqBBK..",
    "......KKKKKKDDDDDAAqqqSKDAAAASDDBBBBDDqKDKKqBBqK...",
    "........KKKKKKDDDSAqqqSKAAAqASKDKBDDBqBKKKKBqqK....",
    "..........KKKKKKDSSSqSBKAASqqSKDKDBBBBqKKBqqqK.....",
    "............KKKKKKBBBDDKAAqqqSKDKBBBqqqKqqKKK......",
    "..............KKKKKKDDDDSAqqqSKDKBqqqBKKKK.........",
    "................KKKKKKDDSSSqSBKKKqqBBK.............",
    "..................KKKKKKDBBBDDKKqBBqK..............",
    "....................KKKKKKKKKKKKBqqK...............",
    "......................KKKKKKKKBqqqK................",
    "........................KKKqqqqKKK.................",
    "...........................KKKK...................."
  ] };
  const boom = { x: 27, y: 1, rows: [
    ".....................KKK...",
    "..................KKKHHHK..",
    ".................KYYOOOOK..",
    "................KYGGYYOOHK.",
    "...............KYGGGGOOOHK.",
    ".............KKYGGGGGOOOHHK",
    "............KHYGGGGGOOOOHHK",
    "...........KHYGGYGGGOOOOHK.",
    "..........KHYGGYGGGOOOOHHK.",
    ".........KHYGYYGGGGOOOOHSK.",
    "........KHYGYGGGGGOOOOHSSK.",
    "........KYGYGGGGGOOOOHHSSK.",
    ".......KHYGYGGGGGOOOOHSSK..",
    ".......KYGYGGGGGOOOqqqSSK..",
    "......KHYGYGGGGGOOqqCqSK...",
    "......KYGYGGGGGOOOqCqqK....",
    "......KYGYGGGGOOOqqCqSK....",
    ".....KYGYGGGGGOOOqCqqK.....",
    ".....KYGYGGGGOOOqqCqK......",
    ".....KYYGGGGGOOOqCqqK......",
    "....KYGYGGGGOOOqqCqK.......",
    "....KYYGGGGGOOqqCqqK.......",
    "...KYGYGGGGOOOqCqqK........",
    "...KYGGGGGGOOqqCqK.........",
    "..KYjjjjjGOOOqCqqK.........",
    "..KjjYYGjjOOqqCqK..........",
    ".KjYYYYGGOjOqCqqK..........",
    ".KjYYYYGGOjqqCqK...........",
    "KjGYYYYGGOHjCqqK...........",
    "KjGYYYGOOOHjqqK............",
    "KjOGGGOOOOHjKK.............",
    ".KjOOOOOOHjSK..............",
    ".KjOOOOOHHjK...............",
    "..KjjHHHjjK................",
    "...KjjjjjK.................",
    "....KKKKK.................."
  ] };
  const arm = { x: 41, y: 0, rows: [
    "........KKK..............",
    ".....KKKHHHK.............",
    "...KKHHHGOOHK............",
    "..KHHGGGHHOOHK...........",
    ".KHGYYYGGGHGOHK..........",
    ".KHYYYSGGGHYGOHK.........",
    ".KGYYSSSGGOGYOHK.........",
    "KHGGSSSSjGOHYGOHK........",
    ".KGGGSDDGOHGGYOHK........",
    ".KHGGGjGOHHGGYOHK........",
    ".KHOGGOOHHHGGYGOHK.......",
    "..KHHHHHHHGGGGYOHK.......",
    "...KKHHHGGGGGGYOHK.......",
    ".....KHGGGGGGGYOOHK......",
    ".....KHHGGGGGGGYOHK......",
    "......KHGGGGGGGYOHK......",
    "......KHCGGGGGGYOOHK.....",
    "......KDCGGGGGGGYOHK.....",
    ".......KSCGGGGGGYOHHK....",
    ".......KDCGGGGGGYOOHK....",
    ".......KDSCGGGGGGYOHK....",
    "........KDCHGGGGGYOHHK...",
    "........KDSCGGGGGYOOHK...",
    ".........KSCHGGGGGYOHK...",
    ".........KDSHGGGGGYOHHK..",
    ".........KDSHHGGGGYOOHK..",
    "..........KSHHGGGGGYOHK..",
    "..........KDSHHGGGGYOHHK.",
    "..........KDSHHGGGGGOOHK.",
    "...........KDSHHGGGGOOHK.",
    "...........KDSHHGGGGGOHHK",
    "............KDSHHGGGGOOHK",
    "............KDSHHGGGOOOK.",
    ".............KDSHHGOOOHK.",
    "..............KDHHHOHHK..",
    "...............KKHHHHHK..",
    "................KHHHHK...",
    ".................KKKK...."
  ] };
  const bucket = { x: 40, y: 30, rows: [
    "..................KKKKKK...",
    ".................KDDDDDSK..",
    "................KDDCCADDK..",
    "...............KDDCCCAADDK.",
    "...............KDDAAAASDDK.",
    "...............KDDAAASBDDK.",
    "...............KADDBBBDDSqK",
    "..............KSCCDDDDDBSqK",
    ".........KKKKKKSCSBBBBBBSqK",
    ".......KKqBBBqqSCSBBBBBBSqK",
    "..K..KKqBDDDBBBSCSBBBBBBSqK",
    ".KSKKqBDDDDDDDDCSSBBBBABqqK",
    ".KCSDADDDDDDDDDCSBBBAABqqqK",
    "KqSSSCADCDDDDDSCSBBABqqqqK.",
    ".KqSSSCADCDDDDSCBAABqqqqK..",
    "..KqqSSSCCCCCCSBABSqqqqK...",
    "...KKqSSSSSSSSSBBSqqqKK....",
    ".....KqqSSSSSSBSqqqqK......",
    "......KKqqqSSSSqqqKK.......",
    "........KKKqqqqqKK.........",
    "...........KKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const lift = Math.pow(Math.sin(t*Math.PI/56),2);
    const curl = Math.max(0,Math.sin((t+2)*Math.PI/56));
    const a = -0.18*lift, b = 0.18*lift;
    const dx = Math.round(14*(Math.cos(a)-1)+23*Math.sin(a));
    const dy = Math.round(14*Math.sin(a)-23*(Math.cos(a)-1));
    const wristX = dx+Math.round(13*(Math.cos(b)-1)-27*Math.sin(b));
    const wristY = dy+Math.round(13*Math.sin(b)+27*(Math.cos(b)-1));
    const degrees = 180/Math.PI;
    paint(machine);
    turn(boom,33,30,a*degrees,0,0,true);
    turn(arm,47,7,b*degrees,dx,dy,true);
    turn(bucket,60,34,0.93*curl*degrees,wristX,wristY,true);
    return canvas;
  };
})();
return excavator_iso;
},
function(){
const gramophone_iso = (() => {
  // 真鍮の蓄音機　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const player = { x: -1, y: 14, rows: [
    ".....................KKKKKK...................................",
    "................KKKKKOOOOOOKK.................................",
    "...............KOOOOOOOOOOOOHK................................",
    "..............KOGGGGGGGGGGOOOHK...............................",
    ".............KOGGYGGGGGGGGOOOHK...............................",
    "............KOGYYGGGGGGGGGOOOHHK..............................",
    "...........KOYYGGGOOOOOOOOOOHHK...............................",
    "..........KOYGGGGOOOOOOOOOOHHHK...............................",
    ".........KOGYGGGOOOOOOOHHHHHHK................................",
    "........KOGYGGGOOOHHHHHHHHHKK.................................",
    "........KOYGGGOOOHHHHHKKKKKK..................................",
    "........KOYGGOOOHHKKKK...KKTKK................................",
    "........KOYGGOOOHHK....KKTTTTTKK..............................",
    "........KOYGGOOOHHK..KKTTTTTTTTTKK............................",
    "........KOYGGOOOHHKKKKKKKKKKKKKKTTKK..........................",
    "........KOYGGOOKKKKBBBBBBBBBBBBBKKKKKK........................",
    "........KOYGKKKBBBBKKKKKKKKKKKKKBBBBKKKK......................",
    "........KOYKBBBKKKKKKKKKKKKKKKKKKKKKBBBKKK....................",
    "........KKKBBKKKKKKDDDDKKKKKDDDDKKKKKKBBKKKK..................",
    "........KBBKKKKKDDKKKKKKKKKKKKKKKDDKKKKKBBKTKK................",
    ".......KBBKKKKDDKKKKKKERRYRREKKKKKKDDKKKKBBKTTKK..............",
    ".....KKKBBKKKDDKKKKKERRRYYYRRREKKKKKDDKKKBBKTTTTKK............",
    "...KKTKBBKKKDDKKKKKERRRRYYORRRREKKKKKDDKKKBBKTTTTTKK..........",
    ".KKTTTKDDKKKDDKKKKKEERRRGGORRREEKKKKKDDKKKDDKTTTTTTTKK........",
    "KYTTTTKDDKKKDDKKKKKEEEERRGRREEEEKKKKKDDKKKDDKTTTTTTTTIK.......",
    "KJYYTTKDDDKKKDDKKKKKEEEEEEEEEEEKKKKKDDKKKDDjKTTTTTTIIHK.......",
    "KJJJYYKDDDKKKKDDKKKKKKEEEEEEEKKKKKKDDKKKKDDjKTTTTIIHHHK.......",
    "KjJJJJYKDDDKKKKKDDKKKKKKKKKKKKKKKDDKKKKKDDjKTTTIIHHHHjK.......",
    "KjjjJJJKDDDDDKKKKKKDDDDKKKKKDDDDKKKKKKDDjjjKTIIHHHHjjjK.......",
    ".KjjjjJJKDDDDDDKKKKKKKKKKKKKKKKKKKKKDDDjjjKIIHHHHjjjjK........",
    "..KKjjjjJKKDDDDDDDDKKKKKKKKKKKKKDDDDDjjjKKIHHHHjjjjKK.........",
    "..KHKKjjjjJKDDDDDDDDDDDDDDDDDDDDDDDDDjjKIHHHHjjjjKKjK.........",
    ".KKHHYKKjjjjKKKDDDDDDDDDDDDDDDDDDDDDKKKHHHHjjjjKKGOjKK...KKK..",
    ".KKHHGGOKKjjjjJKKKKDDDDDDDDDDDDDKKKKIHHHHjKKKKKHGGOjKKK.KHHHK.",
    ".KKHHGGOjjKKjjjjJJJKKKKKKKKKKKKKTIIHHHHjjKHYYHKKGGOKHYHKKTJHK.",
    ".KKHHOOOJJjjKKjjjjJJJJYYTTTTTTTIIHHHHjjjjKHHHYYHKKKHYHYYHJJHHK",
    ".KKjHHHHJJJjGHKKjjjjJJJJYYTTTIIHHHHjjjjKKKHHHHHYYHHYHHHHHJJHHK",
    ".KKjjjHHOOJjOGGGKKjjjjJJJJYYIHHHHjjjjKKjHHKKHHHHHYYHHHHHHJJHHK",
    ".KjKjjjjHHOOjOOGGGKKjjjjJJJTHHHjjjjKKjHHHHjOKKHHHHHHHKKHHJJHHK",
    "..KKKKjjjjHHOjjOOGGGKKjjjjJTHjjjjKKjHHHHjOOjjjKKHHHHK..KHHHHHK",
    "...HKKKKjjjjHHOjjOOGOjKKjjjjjjjKKjHHHHjOOjjjjjjKKKKK....KHHHK.",
    "...HHHKKKKjjjjHHOjjOOjjjKKjjjKKOHHHHjOOjjjjjjKKKKHjj....KHHHK.",
    "........KKKKjjjjHHOjjjJJHYKKKYGOHHjOOjjjjjjKKKK..........KKK..",
    "..........KKKKjjjjHHOOJJHGGOHGGOjOOjjjjjjKKKK.................",
    "............KKKKjjjjHHOOHGGOHGGOOjjjjjjKKKK...................",
    "..............KKKKjjjjHHHOOOHOOOjjjjjKKKK.....................",
    "................KKKKjjjjHHHHHHHHjjjKKKK.......................",
    "..................KKKKjjjjHJjjjjjKKKK.........................",
    "....................KKKKjjjjjjjKKKK...........................",
    "......................KKKKjjjKKKK.............................",
    "........................KKKKKKK...............................",
    "........................HHKKKjj..............................."
  ] };
  const horn = { x: 16, y: -3, rows: [
    "...................KKKK............................",
    "..................KGGGGKK..........................",
    ".................KGGYWYGGKKKKKKKKK.................",
    ".................KGWWWWWWGGGGGGGGGK................",
    "............KKKKKGGWWYYYWWWYWWYYYGGK...............",
    "...........KGGGGGGWWYOOOOYWWWWYYYGGGK..............",
    "..........KGGYWWWWWWOOOOOOOYYOOOYGGGK..............",
    "..........KGYWWWWWWYOJOOOOHJJOTTTOGGGK.............",
    "..........KGYWWOOOOHHJJOOJJHHOTTTTGGGGKKK..........",
    "...........KYWYOOOJJHHJJOOJHHJOOTTOGGIGGGKK........",
    "...........KGWYOOOOJJHHJOOJHHJOOOOOOGIIIIGGK.......",
    "...........KGWWOJOJJJHHHJJJHHJOOOOJJJOGIIIGGK......",
    "..........KGGWWOJJJJJHHHHJJHHJOOJHHJOTTOGIIGGK.....",
    "..........KGYYYOHHHHJHHHHHHHHJJOJHHJOTTTTGIIGK.....",
    ".........KGYYYYOHHHjHHHHHHHHjHJJHHJJOOTTTOIIGK.....",
    "........KGGYYYOJJHHHHHHHHHHHHHJHHJJOOOTTTOIIGK.....",
    ".......KKGGYYYOJJJHHHHjjjjjjHHHHHJOOOOOOTOIIGK.....",
    "..K.KKKGIKGYYYOJJJHHHjjjjjjjjHHHJJJJJJHJJOIIGGK....",
    ".KJKHGIIYYKGYYOJJJHHHjjjjjjjjjHHHHHHHHHHJJOIIGK....",
    "KYJGIIYYYYYKGYYOJHHHHjjjjjjjjjjHHHHJJJJOOOTOIIGK...",
    "KYJYYYYYYYGGKGYYOHHHHjjjjjjjjjjHHHJJOOOOOTTTOIIGK..",
    "KYJYYYYYGGGGKGGGGOHjHHjjjjjjjjjHHHHHJOOOOTTTTGIIGK.",
    ".KYJYGGGGGGGGKGGGOHHHHHjjjjjjjjHHHHHHHJJOTTTTGIIGGK",
    ".KYJGGGGGGGGGKGGGOJJHHHHjjjjjjjHHHJJJHHHJOOTOGGGGGK",
    ".KYJGGGGGGGGGKOGGOJJJHHHHjjjjjjHHjHJJJJHHJJOGGGGOK.",
    ".KYJOOGGGGGGGKOGGGOJJJHHHHHHHHHHHHHHJOOJJJJOGGGOK..",
    ".KOYJOOOOOOOGKOGGGGOJJHHjHHHHHHHHJHHJJOOOOOOGGOOK..",
    "..KHYJOOOOOOOOKOGGGGGOHHHHHHHHjHHJJHHJJOOTTOGGOK...",
    "..KHHHJHOOOOOOOKOOGGGGGOJJJJJHHHJJJJHHJOOTTOGGOK...",
    "...KKHHHHHHHOOOOKKOOGGGGOJJJJJHHJOOJJHHOOTTOGGGK...",
    ".....KKKKHHHHHHHOOKKKOGGGJOOOJHHJJOOJJHHOOOOGGGOK..",
    ".........KKKKHHHHHHOOKOGGOOOOJHHHJOOOOOGGGGGGGGOK..",
    ".............KKKKHHHHHKOGGGOOOGGOJOOOOOGGGGGGGOOK..",
    ".................KKKHHKOGGGGGGGGGGOOOOGGGOOOOOOK...",
    "....................KKHKOOGGGGGGGGGGGGGGOOKKKKK....",
    "......................KKKOOOOOOOOOGGGGGGOK.........",
    ".........................KKKKKKKKKOOGGGOOK.........",
    "...........................KKKKKKKKKOOOOK..........",
    "....................................KKKK..........."
  ] };
  const needle = { x: 38, y: 34, rows: [
    "..KKKKK..",
    ".KYGGGYK.",
    "KYWWYYYYK",
    "KYYYYYYYK",
    "KGYYYYYGK",
    "KGGGGGOOK",
    "KGGGGGOOK",
    "KGGGGGOOK",
    "KGGGGGOHK",
    ".KGGGGOK.",
    "..KKKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 64;
    paint(player);
    const phase = t*Math.PI/8;
    for (let i=0;i<2;i++) {
      for (let k=8;k<16;k++) {
        const angle = phase+i*Math.PI+k/50;
        const x = 24+Math.round(k*Math.cos(angle));
        const y = 37+Math.round(k*0.44*Math.sin(angle));
        dot(x,y,k<13 ? "B" : "S");
      }
    }
    const inward = Math.min(t/54,(64-t)/10);
    const x = 37-Math.round(8*inward);
    const y = 40-(t>54 ? 2 : 0);
    line("H",x,y+1,42,39);
    line("O",x,y,42,38);
    line("Y",x,y-1,42,37);
    disc("B",x,y,2);
    dot(x,y-1,"W");
    paint(needle);
    paint(horn);
    return canvas;
  };
})();
return gramophone_iso;
},
function(){
const rating_iso = (() => {
  // 三つ星の評価　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", a: "#202e63", I: "#ffdf9e"
  };
  const hollow = { x: -11, y: -10, rows: [
    "..........KKK..........",
    ".........KSASK.........",
    "........KSASASK........",
    "........KSCSASK........",
    ".......KSASSSASK.......",
    ".....KKKSASaSSSKKK.....",
    "..KKKSSAASSaaSSSSSKKK..",
    ".KSSAACCSSaaaSSSAASSSK.",
    "KBACCCSSSSaBaaSSSSAAABK",
    "KBSSSaaaaaaBBaaaaaSASBK",
    "KBBCSSaBBBBBBBBBaAASBaK",
    "KBBBCCSaBBBBBBBaASSBaaK",
    "KaBBBSCSaBBBBBaASSBaaaK",
    ".KaBBBCSaBBBBBaBSBaaaK.",
    "..KaBBCSaBBaBBaBBBaaK..",
    "...KaBCSaaSBBaaBBBaK...",
    "....KBCSSSSBBBBBBBK....",
    "....KBCSSBBBBBBBBBK....",
    "....KBSBBBBaaBBBBBK....",
    "....KBBBBBBaaaaBBaK....",
    "....KBBBBBaaaaaaaaK....",
    "....KaBBaaKKKaaaaaK....",
    ".....KaaKK...KKaaK.....",
    "......KK.......KK......"
  ] };
  const filled = { x: -11, y: -10, rows: [
    "..........KKK..........",
    ".........KGYGK.........",
    "........KGYYYGK........",
    "........KGIYYGK........",
    ".......KGYWYGYGK.......",
    ".....KKKGIWIGGGKKK.....",
    "..KKKGGYYIIIGGGGGGKKK..",
    ".KGGYYYWWWIIGGGGYYGGGK.",
    "KOYYIIIWWWIYGGGGYYGGYOK",
    "KOGYYIIIIIIYGGYYGGGYGOK",
    "KOOIYYYIIYYGYYGGGGYGOHK",
    "KOOOIIYYYYYGGGGGGGGOHHK",
    "KHOOOGIYYYGGGGGGGGOHHHK",
    ".KHOOOIYYYGGGGGGGOHHHK.",
    "..KHOOIYYGGGGGGGOOHHK..",
    "...KHOYYGGGOOOGGOOHK...",
    "....KOYGGGGOOOOOOOK....",
    "....KOIGGOOOOOOOOOK....",
    "....KOGOOOOHHOOOOOK....",
    "....KOOOOOOHHHHOOHK....",
    "....KOOOOOHHHHHHHHK....",
    "....KHOOHHKKKHHHHHK....",
    ".....KHHKK...KKHHK.....",
    "......KK.......KK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 42, 1, 1);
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
    const t = frame % 60;
    const stage = (t+38)%60;
    for (let i=0;i<3;i++) {
      const age = stage-(6+i*10);
      const hop = [0,-2,-4,-5,-4,-2,0,1,0][age] || 0;
      const x = 24*i, y = (i===1 ? 0 : 5)+hop;
      paint(age>=0 ? filled : hollow,x,y);
      if (age>2 && age<9) {
        const radius = 3-Math.abs(5-age);
        line("W",x+5-radius,y-6,x+5+radius,y-6);
        line("W",x+5,y-6-radius,x+5,y-6+radius);
      }
    }
    return canvas;
  };
})();
return rating_iso;
},
function(){
const paintbrush_iso = (() => {
  // 色を塗る筆　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", O: "#ca7026",
    H: "#733828", Z: "#10959a", X: "#3bd7bf", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", j: "#482333", z: "#9cffe7",
    Q: "#0b5263"
  };
  const brush = { x: -1, y: -3, rows: [
    "........................................KK....",
    ".....................................KKKJJKK..",
    "....................................KJJJOOJjK.",
    "...................................KJOOOOOOJjK",
    "..................................KJOOTIOOOJjK",
    ".................................KJOTIIOOOJJjK",
    "................................KJOTITTOOOJJjK",
    "...............................KJOTITTOOOJHJjK",
    "..............................KJOTITTOOOJHJjK.",
    ".............................KjOTITTTOOJJHJjK.",
    "............................KjOTITTTOOOJHJjK..",
    "...........................KjOOITTTOOOJJHjK...",
    "..........................KjOOITTTTOOJJHJjK...",
    ".........................KjOOITTTTOOJJJHjK....",
    "........................KjOOITTTTOJOJJHJjK....",
    ".......................KjOOITTTTOJOJJHJjK.....",
    "......................KjOOITTTTTJOJJHJjK......",
    ".....................KjOOITTTTTOJJJJHJjK......",
    "....................KjOOTITTTTOJJJJHJjK.......",
    "...................KjOOOITTTTOJOJJHJjK........",
    ".................KKKJBBDTTTTOOOJJHJJjK........",
    "................KDDAABBBDTTTOOJJHJJjK.........",
    "...............KDBCDDDAABDTOOJJHJJjK..........",
    "..............KDACCWWCDDABDOJJJHJjjK..........",
    "..............KDAAWWWWWCDABDJJHJJjK...........",
    ".............KDACWAWWWCCCDABDHJJjK............",
    "............KDBCCWWAAWCCCCDBBDJjK.............",
    "...........KDBCCWWWWWACCCCADSBDjK.............",
    "...........KBACWWWWWWCACCCASDBDDK.............",
    "..........KDCBWWWWWWCCCAAASSSDDDK.............",
    ".........KDACCBWWWWCCCCCAAASSDDK..............",
    ".........KHDACWBBWWCCCCAASSAASDK..............",
    "........KHJTDBCWCBCCCCCASSSSSBDK..............",
    ".......KHJTTIDBAWWBCCCASSSSSBBK...............",
    ".......KHJTITTDDBAWBBASSSSSSBDK...............",
    ".......KHTTITTODDBBCCBBBBBBBDK................",
    "......KHJTITTOQTDDBBBCCCCCBDK.................",
    "......KQJTITTQZQTJDDBBBBBDDK..................",
    "......KZQQTQQZXZQTTJDDBBDKK...................",
    "......KZXZQZZzzXZQJJHQDDK.....................",
    ".....KQZXXZXXXXXXQQZZQQK......................",
    ".....KQXXXXzzXXXZZZZQQK.......................",
    "....KHZXzzzXXXXZZZZZQQK.......................",
    "....KHXzXXXXXXZZZZZQQK........................",
    "...KHQXzXXXXXZZZZZQQQK........................",
    "...KHXzXXXXZZZZZQQQQK.........................",
    "..KHXzXXXZZZZZQQQQQK..........................",
    "..KZXXXZZZZZQQQQQKK...........................",
    ".KZXXZZQQQQQQQQKK.............................",
    "KQQQQQQQQQQKKKK...............................",
    ".KKKKKKKKKK..................................."
  ] };
  const ribbon = { x: -1, y: 37, rows: [
    "..........KKKKKK................",
    "........KKZXXXZZKK..............",
    "......KKZXXXXXXXXZK.............",
    ".....KZXXzzzzzXXXXXKK...........",
    "....KZXzzXXXXXXXXXXXXKK.........",
    "...KZzzXXXXXXXXXXXXzXXXKK.......",
    "..KZXXXXXZZZXXXXXXXXzzXXXKK.....",
    ".KZXXZZZZZZZZZZXXXXXXXzzXXXKK...",
    "KZZZZZZZZZZZZZZZZXXXXXXXzzXXXK..",
    ".KZZQQQQQQQQQQZZZZZXXXXXXXzzXZK.",
    ".KQQQQKKKKKQQQQQZZZZZXXXXXXXXZK.",
    "..KKKK.....KKQQQQQZZZZZZZXXXXZQK",
    ".............KKQQQQQZZZZZZZZZZQK",
    "...............KKQQQQQQZZZZZQQK.",
    ".................KKQQQQQQQQQQQK.",
    "...................KKQQQQQQQQK..",
    ".....................KKKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 21, 1, 1);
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
    const phase = (t+23)%48;
    const draw = Math.min(1,phase/23);
    const lift = Math.max(0,Math.min(1,(phase-23)/6,(48-phase)/7));
    const retreat = Math.max(0,Math.min(1,(phase-32)/12));
    const x = Math.round(21*(draw-retreat));
    const limit = Math.round(draw*31);
    const erase = Math.max(0,(phase-37)*3);
    function cap(i,y) {
      const center = 45-3*Math.sin(i/6);
      return Math.max(0,Math.abs(y-Math.round(center))-1);
    }
    each(ribbon,(u,v,c,i)=>{
      const first = erase>0 ? erase+cap(erase,v) : 0;
      const last = limit<31 ? limit-1-cap(limit,v) : 30;
      if (i>=first && i<=last) dot(u,v,i===first || i===last ? "K" : c);
    });
    const curve = (-2*Math.sin((x+3)/6)+x*0.048)*(1-lift);
    paint(brush,x,Math.round(curve-9*lift-Math.sin(draw*Math.PI)));
    return canvas;
  };
})();
return paintbrush_iso;
},
function(){
const paperplane_iso = (() => {
  // 紙飛行機で送信　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };
  const plane = { x: -1, y: -1, rows: [
    ".......................................................KKKK.",
    "....................................................KKKnnCaK",
    ".................................................KKKaCnccWaK",
    "..............................................KKKaCCWncWWaK.",
    "...........................................KKKaCCWWnncWWWaK.",
    "........................................KKKaCWWWWWnccWWWaaK.",
    ".....................................KKKCCWWWnnWnncdWWWWaK..",
    "..................................KKKCCWWWnnnWWnccdWWWWWaK..",
    "...............................KKKCCWWWnnnnWWnncddWWWWWaaK..",
    "...........................KKKKCCWWnnnnnWWWWnccdWWWWWWWaaK..",
    "........................KKKaCCWWnnnnnnWWWWWncddWWWWWWWnaK...",
    ".....................KKKaCWWWnnnnnnWWWWWWnncdddWWWWWWWnaK...",
    "..................KKKaCWWWnnnnnnnWWWWWWWnccddWWWWWWWWWaaK...",
    "...............KKKaCWWWnnnnnnnWWWWWWWWnncdddWWWWWWWWWnaK....",
    "............KKKaCWWWnnnnnnnnWWWWWWWWWnccdddWWWWWWWWWWnaK....",
    ".........KKKCCWWWnnnnnnnnWWWWWWWWWWnncdddWWWWWWWWWWWnaaK....",
    "......KKKCWWWnnnnnnnnnWWWWWWWWWWWWnccdddWWWWWWWWWWWWnaK.....",
    "...KKKCWWWnnnnnnnnnWWWWWWWWWWWWWnncdddWWWWWWWWWWWWWnnaK.....",
    ".KKCWWWnnnnnnnnnWWWWWWWWWWWWWWWnncdddWWWWWWWWWWWWWWnaaK.....",
    "KCWWWnnnnnnnnWWWWWWWWWWWWWWWWnnccdddWWWWWWWWWWWWWWnnaaK.....",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWWCnncdddWWWWWWWWWWWWWWWWnnaK......",
    "KaaCCWWWWWWWWWWWWWWWWWWWWWnnccdddWWWWWWWWWWWWWWWWWndaK......",
    ".KaaaCCWWWWWWWWWWWWWWWWWnnncbdddWWWWWWWWWWWWWWWWWnnaaK......",
    "..KKaaaCCWWWWWWWWWWWWWCnnccbdddWWWWWWWWWWWWWWWWWWnnaK.......",
    "....KKaaaCCWWWWWWWWWWnnncbbddWWWWWWWWWWWWWWWWWWWnndaK.......",
    "......KKaaaCCWWWWWWCnnncbdddWWWWWWWWWWWWWWWWWWWWnnaaK.......",
    "........KKaaaCCWWCnnnccbdddWWWWWWWWWWWWWWWWWWWWnnnaK........",
    "..........KKaaaCCnnncbbdddWWWWWWWWWWWWWWWWWWWWWnndaK........",
    "............KKaaanccbdddWWWWWWWWWWWWWWWWWWWWWWnnnaaK........",
    "..............KKacbbdddWWWWWWWWWWWWWWWWWWWWWWWnnnaK.........",
    "...............KabbdddWWWWWWWWWWWWWWWWWWWWWWWnnndaK.........",
    "...............KaabddCCWWWWWWWWWWWWWWWWWWWWWWnnndaK.........",
    "...............KaabddbCCCWWWWWWWWWWWWWWWWWWWWnnnaaK.........",
    "...............KaabddCbbCCCWWWWWWWWWWWWWWWWWnnndaK..........",
    "...............KaabdddCabbCCCWWWWWWWWWWWWWWWnnndaK..........",
    "...............KaabddddACabbCCCCWWWWWWWWWWWnnndaaK..........",
    "...............KaaddddaACCCabbCCCCWWWWWWWWWnnndaK...........",
    "...............KaaddddAACCCCaabbCCCCCWWWWWnnnndaK...........",
    "...............KaadddaACCAAAAdaabCCCCCCCWWnnndaaK...........",
    "...............KaadddaAAAAAAaaadabbCCCCCCCnnndaK............",
    "...............KaaddbAAAAaaKKaaaaaabbCCCCCCCndaK............",
    "...............KaaddaAAaKKK..KKaaaaaabbCCCCCddaK............",
    "...............KaadbaaaK.......KKaaaaaabbCCCdaaK............",
    "...............KaabbaKK..........KKaaadaCbbCdaK.............",
    "...............KaabaK..............KKaaaaaCbdaK.............",
    "................KaaK.................KKaaaaaaaK.............",
    ".................KK....................KKaaaaK..............",
    ".........................................KKaaK..............",
    "...........................................KK..............."
  ] };
  const speed = { x: -7, y: 28, rows: [
    ".............a.....",
    "...........aana....",
    ".........aanndba...",
    ".......aannddba....",
    ".....aannddbba.....",
    "...aannddbbaa......",
    "..annddbbaa.....a..",
    ".abddbbaa.....aana.",
    "..abbaa.....aanndba",
    "...aa.....aannddba.",
    "........aannddbba..",
    "......aannddbbaa...",
    "....aannddbbaa.....",
    "..aannddbbaa.......",
    ".annddbbaa......a..",
    "abddbbaa......aana.",
    ".abbaa......aannnba",
    "..aa......aannnnba.",
    "........aannnnbba..",
    "......aannnnbbaa...",
    ".....annnnbbaa.....",
    "....abnnbbaa.......",
    ".....abbaa.........",
    "......aa..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 21, 1, 1);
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
    const arc = t*Math.PI/20;
    const rush = Math.max(0,Math.sin(arc));
    const x = Math.round(4*rush*rush-1);
    const y = Math.round(-4*rush*rush+1.5*Math.sin(arc*2));
    if (t<22 || t>34) paint(speed,-Math.round(2*rush),-Math.round(rush));
    paint(plane,x,y);
    return canvas;
  };
})();
return paperplane_iso;
}
]);
