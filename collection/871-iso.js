window.pixelBatch("871-iso",[
function(){
const apple_iso = (() => {
  // りんご　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f62e36", E: "#b70a2b",
    M: "#770f2d", P: "#ff7572", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#59bc2e",
    L: "#b6eb44", F: "#fff2ce", I: "#ffdf9e"
  };
  const apple = { x: -1, y: 0, rows: [
    "....................KK...................................",
    "...................KMMKK.................................",
    "...................KMHMMKK...............................",
    "..................KMIOOIIMK..............................",
    "..................KOOIIIHMMK.............................",
    ".................KIIIIIHHHMK.............................",
    ".................KMMHHOHHHMMK............................",
    "..................KMHHHOHHHMK............................",
    "...................KKHHHOHHHMK...........................",
    ".....................KHHHOHHMK......KKKKKKK..............",
    "..............KKKKKKKKKHHOHHHMK..KKKRRRRRRRKKK...........",
    "..........KKKKRRRRRRRRRRRHOHHMRKKRRRRRRRRRRRRRKK.........",
    "........KKRRRRRRRRRRRRPPPMOHHHMRRRRRRRRRRRRRRRRRKK.......",
    ".......KRRRRRRRRRRRRRPPPPPMOHHMPRRRPPPPPPPPPRRRRRRK......",
    "......KRRRRRRRRRRRPPPPPPPPMOHHMMRRRPPPPPPPPPPPRRRRRK.....",
    ".....KRRRRRRRRRRPPPPPPPPPPPMOHMMPRRRRPPPPPPPPPRRRREEK....",
    "....KRRRRRRRRRRPPPPPPPPPPPPMOHMMRRRRRRRRPPPRRRRRREEEEK...",
    "...KRRRRRRRRRRPPPEEPPPPPPPPMOHMMRRRRRRRRRRRPPRRRRREEEEK..",
    "..KRRRRRRRRRPPPPPPEMMEEPPPPMOHMMRRRRRREEEEERRRRRRRREEEK..",
    ".KRRRRRRRRPPPPPPPPPPMMMMMEEEOHMMMMMMMEEEEERRRRRRRRREEEEK.",
    ".KRRRRRRPPPPPPPPPPPPPEMMMMMMOMMMMMMMEEEERRRRRRRRRRRREEEK.",
    "KRRRRRRRPPPPPPPPPPPPPPEEMMMMMMMMMMMEEEERRRRRRRRRRRRREEEEK",
    "KRRRRRRRPPPPPPPPPPPPPPPPEMMMMMMMMEEEERRRRRRRRRRRRRRRREEEK",
    "KRRRRRRPPPPPPPPPPPPPPPPPPEEMMMMEEEERRRRRRRRRRRRRRRRREEEEK",
    "KRRRRRPPPPPPPPPPPPPPPPPRRPPPPPPEERRRRRRRRRRRRRRRRRRRREEEK",
    "KRRRRRPPPPPPPPPPPPPPPPRRRRRRREERRRRRRRRRRRRRRRRRRRRRREEEK",
    "KRRRRPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "KRRRRPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "KRRRRPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "KRRRPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "KRRRRPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEK",
    "KRRRRPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEK",
    ".KRRRPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEK",
    ".KRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEK",
    "..KRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEK",
    "..KRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEK",
    "..KRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEK",
    "..KRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEPREEEMK",
    "...KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEPREEEMK",
    "...KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEPREEEEK.",
    "...KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEERPREEEEK.",
    "....KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEPRREEEMK.",
    "....KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEPRREEEMK..",
    ".....KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEPRRREEMMK..",
    ".....KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEERPRREEMMK...",
    "......KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEERPRREEMMK....",
    "......KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEERPRREEMMK.....",
    ".......KRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEREERRRREEMMK......",
    ".......KERRRRRRRRRRRRRRRRRRRRRRRRRRREERERRRRREEMMK.......",
    "........KRRRRRRRRRRRRRRRRRRRRRRRREEEERERRRRREEMMK........",
    ".........KRRRRRRRRRRRRRRRREEEEEEEEERRERRRREEEEMK.........",
    ".........KERRRRRRRRRREEEEEEEEEEEERREERREEEEEMMK..........",
    "..........KEERRRRREEERREEEEEEEERREEEEEEEEEEMMK...........",
    "...........KEERREEEEEEEEEEEEEEEEEEEEEEEEEEMMK............",
    "............KEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK............",
    ".............KEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK.............",
    "..............KKEEEEEEEEEEEEEEEEEEEEEEEEMMK..............",
    "................KKKKKKKKKMMMMEEEEEEEEEMMMK...............",
    ".........................KKKMMMMEEEEMMMKK................",
    "............................KKKMMMMMMMK..................",
    "...............................KKKKKKK..................."
  ] };
  const leaf = { x: 26, y: -1, rows: [
    "...........................KK.",
    ".........................KKVVK",
    "...............KKKKKKKKKKVVVVK",
    ".............KKVVVVVVVVVVVUUVK",
    "..........KKKVVVVVVUUUUUUUUVK.",
    "........KKVVVUULLLLLLLLLLVVVK.",
    ".......KVVVUULYYYLLLLLLUNVVVK.",
    ".....KKVVVUYYYLLLLLUUUVVNVVVK.",
    "....KVVVULYLLLLLUUUUVVNUNNVK..",
    "...KVVUUYYLNLLUUUVVVNUUNNNVK..",
    "..KVVUUYLLLNLUUVVNNUUNUNNNVK..",
    "..KVUULLLLLNUVVNNNNNNUNNNVK...",
    ".KVVULLLLUUNVNUNNNNNNUNNVVK...",
    ".KVULLUUUVVNUUUNNNNNUNNNVK....",
    ".KVUUUUVVUUUNNUNNNNNNNNVK.....",
    ".KUUUVVUNUNNNUNNNNNNNNVVK.....",
    "KVVVVNNNNNNNNUNNNNNNNVVK......",
    "KVVVVVVVNNNNUNNNNNVVVVK.......",
    ".KKKVVVVVVNNNNVVVVVVKK........",
    "....KKKVVVVVVVVVVVKK..........",
    ".......KKKKKKKKKKK............"
  ] };
  const shineSkin = { x: 6, y: 19, rows: [
    "........FFW.",
    "......FWWWWF",
    ".....WWWWWWF",
    "....FWWWWWF.",
    "....WWWWWF..",
    "...WWWWFF...",
    "...WWWF.....",
    "...FF.......",
    "............",
    "............",
    "FWF.........",
    "FFF.........",
    "FFF........."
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
    const sway=Math.sin(t*Math.PI/30);
    paint(apple);
    turn(leaf,28,16,sway*.13*180/Math.PI,0,0,true);
    paint(shineSkin,Math.round(sway),Math.round(.65*Math.sin(t*Math.PI/15)));
    return canvas;
  };
})();
return apple_iso;
},
function(){
const banana_iso = (() => {
  // バナナ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffcf25", Y: "#ffeb68",
    O: "#b56111", H: "#5c3023", T: "#e48d10", F: "#fff4b3",
    I: "#ffdf9e", J: "#98431b"
  };
  const fruit = { x: -1, y: -1, rows: [
    "...................................................KKKKKK.....",
    "..................................................KHJJHHHK....",
    ".................................................KHJJJTTJHK...",
    "................................................KHJTTIIIITHK..",
    "...............................................KHTTIITTTTJHHK.",
    "..............................................KHTIITTTTTTJJHHK",
    ".............................................KHJTTTTTTTTJJHHHK",
    ".............................................KHTTTTTTTJJJHHHK.",
    ".............................................KJJJTTJJJJJHHHHK.",
    "............................................KHJJJJJJJJJHHHHK..",
    "............................................KHJJJJJHHHHHHHHK..",
    "............................................KJJJJJHHHHHHHHK...",
    "............................................KJJJOJYGHHHTHK....",
    "...........................................KHHJJOJYGGTTTHK....",
    "...........................................KHGYOJYYGGTTTHHK...",
    "...........................................KOYYOJYYGJTTTHHK...",
    "..........................................KOYYOYYYYGJTTTHHHK..",
    "..........................................KOYYOYYYYGGJTTTHHK..",
    ".........................................KOYFYYYYYYGGJGTTOHHK.",
    ".........................................KYFFFFYYYYGGGGGTTOHK.",
    "........................................KOFFFFYYYYYGGGGGGTOOK.",
    "........................................KYFFFFYYYYGGGGGGGTTOK.",
    ".......................................KYFFFFYYYYYGGGGGGGTTOHK",
    ".......................................KFFFFFYYYYYGGGGGGGTTOHK",
    "......................................KFFFFFYYYYYGGGGGGGGTOOHK",
    ".....................................KFFFFFYYYYYYGGGGGGGTTOOHK",
    "....................................KKFFFFFYYYYYGGGGGGGGTTOHHK",
    "...................................KOFFFFFYYYYYGGGGGGYGGTTOHHK",
    ".................................KKOFFFFFYYYYYYGGGGGGYGGTTOHK.",
    "................................KOFFFFFFYYYYYYGGGGGGYGGGTOOHK.",
    "...............................KOFFFFFYYYYYYYGGGGGGGYGGTTOOHK.",
    ".............................KKFFFFFFYYYYYYYGGGGGGGYGGGTTOOHK.",
    "............................KOFFFFFFYYYYYYYGGGGGGGGYGGTTOOOK..",
    "..........................KKFFFFFFYYYYYYYYGGGGGGGGYGGGTTOOHK..",
    ".......................KKKFFFFFFFYYYYYYYGGGGGGGGGYGGGTGOOOHK..",
    "....................KKKFFFFFFFFFYYYYYYYGGGGGGGGGYGGOTGTOOHK...",
    ".................KKKOFFFFFFFFFYYYYYYYYGGGGGGGGGOGGOTGTOOOHK...",
    ".............KKKKOFFFFFFFFFFYYYYYYYYGGGGGGGGGGOGGOTGTTOOHK....",
    "........KKKKKOOFFFFFFFFFFFYYYYYYYYYGGGGGGGGGGYGGOTGTTOOOHK....",
    "....KKKKHHOOYFFFFFFFFFFYYYYYYYYYYGGGGGGGGGGGYGGOTGTTOOOHK.....",
    "...KHHHHYYFFFFFFFFFFYYYYYYYYYYYGGGGGGGGGGGYYGGOTGTTOOOOK......",
    "..KHJJJJHFFFFFFFFYYYYYYYYYYYYGGGGGGGGGGGYYGGGOTGTTOOOOHK......",
    ".KHJJIIJHFFFFFYYYYYYYYYYYYYGGGGGGGGGGYYYGGGOOTGTOOOOOHK.......",
    "KHJIIJJJHHYYYYYYYYYYYYYGGGGGGGGGGGGYYGGGGOOTTGTOOOOHHK........",
    "KJJJJJJHHHYYYYYYYYYGGGGGGGGGGGGGGYYGGGGOOTTGGTOOOOHHK.........",
    "KJJJJJJHHHGGGGGGGGGGGGGGGGGGGGGGGGGGTOOTTGGTTOOOOHKK..........",
    "KHJJJJJHHHGGGGGGGGGGGGGGGGGGGGGGGOOOOTTGGTTOOOOHHK............",
    "KHJJJHHHHTTGOOOGGGGGGGGGGGGGGOOOOTTTTGGTTOOOOOHHK.............",
    "KHHHHHHHHTTTTTTOOOOOGGGGGOOOOTTTTTGGGTTOOOOOOHKK..............",
    ".KHHHHHHHTTTTTGGGTTTOOOOOTTTTTGGGGTTTOOOOOOHHK................",
    "..KHHHHOOOTTTTTTTGGGGTTTTTGGGGTOOTTOOOOOOHHKK.................",
    "...KKHHHOOOOTTTTTTTTTGGGGGTTTTTTOOOOOOOHHKK...................",
    ".....KKHHHOOOOTTTTTTTTTTTTTTOOOOOOOOOHKKK.....................",
    ".......KKHHHHHOOOOOOOOOOOOOOOOOOOHHHKK........................",
    ".........KKKKHHHHHHHOOOOOOOHHHHKKKKK..........................",
    ".............KKKKKKHHHHHHKKKKKK...............................",
    "...................KKKKKK....................................."
  ] };
  const gloss = { x: 22, y: 23, rows: [
    "....................F",
    ".................W.F.",
    "................WWF..",
    "...............WWWF..",
    "..............WWWF...",
    ".............WWWF....",
    "............WWWF.....",
    "...........WWWF......",
    ".........WWWWF.......",
    "........WWWW.........",
    ".......WWWW..........",
    "........WF...........",
    "....WWFF.............",
    "..WWFF...............",
    "..FF.................",
    "FF..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const s=Math.sin(t*Math.PI/30);
    turn(fruit,29,29,.052*s*180/Math.PI,0,0,true);
    paint(gloss,Math.round(2*s),-Math.round(1.5*s));
    return canvas;
  };
})();
return banana_iso;
},
function(){
const mandarin_iso = (() => {
  // みかん　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffb61f", Y: "#ffdb61", O: "#c94f0f",
    o: "#ef650a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ff9211", F: "#fff1ad", J: "#8e391d"
  };
  const rind = { x: -29, y: 5, rows: [
    "...................KK...K.........K...KK...................",
    "................KKKGGKKKGKKKKKKKKKTKKKTTKKK................",
    ".............KKKGGGGGGGGGGGGGGGGGGGGTTTTTTTKKK.............",
    "...........KKGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTKK...........",
    "..........KGGGGGGGGGGGGGGGGGGoGGGGGGGGGGGTTTTTTTK..........",
    "........KKGGGGGTTYYYYYYoooooooooooooGGGGTTTTTTTTTKK........",
    ".......KGGGGGYYYTTTTYoooooooooooooooooTTTTTGTTTTTTTK.......",
    "......KGGGGGYYYFYYTTToooooooooooooooooTTTTGGTTTTTTTTK......",
    ".....KGGGGYYFFFFFFYYToooooooooooooooooTTTGGGTTTTTTTTTK.....",
    "....KGGGGYYFFFFFFFYYYYToooooooooooooTTTGGGGGTTTTTTTTTTK....",
    "....KGGGGYFFFFFFFYYYGYGYTTTTToTTTTTTTTGGGGGGTTTTTTTTTTK....",
    "...KGGGGYFFFFFFFYGGGGGYYGGTTTTTTTTTTGGGGGGGGTTTTTTTTTToK...",
    "..KGGGGYYFFFFFFGGGGGGGGGYYYYYYYTGGGGGGGGGGGTTTTTTTTTTTToK..",
    "..KGGGYYYYYFYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTToK..",
    ".KTGGGYFFFYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTToK.",
    ".KGGGYGFFFYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTToK.",
    ".KGGGYGFFFYYYGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTToK.",
    "KTGGGGGGYYYYYGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTooK",
    "KTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTooK",
    "KTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTooK",
    "KTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTToooK",
    "KTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTToooK",
    "KTTTTTTTGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTooooK",
    "KTTTTTTTTGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTooooK",
    "KTTTTTTTTTGGGGGGGGGTTTTTGGGGGTTTTTTTTTTTTTTTTTTTTTTTTooooOK",
    "KTTTTTTTTTTGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooooOK",
    "KTTTTTTTTTTTGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooooooOK",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooooooooOOK",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooooooooOOK",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooooooooOOJK",
    ".KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooooGoooOOOK.",
    ".KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooooGoooOOOJK.",
    ".KoTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooooGooooOOOJK.",
    "..KoTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooooGoooOOOOJK..",
    "..KooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooooGGooOOOOOJJK..",
    "...KooTToTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooooGGooOTOOOOOJK...",
    "....KoooToTTTTTTTTTTTTTTTTTTTTTooooooooooGGooOTTOOOOOJK....",
    "....KooooToTTTTTTTTTTTTTTTTTTooooooooooooooTTTOOOOOOJJK....",
    ".....KooooToTTTTooooTTTTTTTooooooooooooooTTOOOOOOOJJJK.....",
    "......KOooooooooooooooTTTooooooooooooooTTOOOOOOOOJJJK......",
    ".......KOOoooooooooooooooooooooooooooTTOOOOOOOJJJJJK.......",
    "........KKOooooooooooooooooooooooooooOOOOOOOJJJJJKK........",
    "..........KOOOOOOooooooooooooOOOOOOOOOOOOOJJJJJJK..........",
    "...........KKOOOOOOOOoooooOOOOOOOOOOOOOOJJJJJJKK...........",
    ".............KKKJOOOOOOOOOOOOOOOOOOOOOJJJJJKKK.............",
    "................KKKJOOOOOOOOOOJJJJJJJJJJKKK................",
    "...................KKKKKJJJJJJJJJJJKKKKK...................",
    "........................KKKKKKKKKKK........................"
  ] };
  const pores = { x: -23, y: 19, rows: [
    "....................o.........................",
    "............o.......Y.........................",
    "............Y.................o...............",
    "..............................Y...............",
    "...............o..............................",
    ".....o.........Y.........................o....",
    ".....Y.................o.................Y....",
    ".......................G......................",
    ".............................................o",
    "o............................................G",
    "G................o.....................o......",
    ".................G.....................G......",
    "..............O....................O..........",
    "..............G....................G..........",
    "....O.........................................",
    "....G.........................................",
    ".......O...................O..................",
    ".......G...................G..O...............",
    "..............................G...............",
    "..............................................",
    "..............................................",
    "............O.................................",
    "............G.......O...............O.........",
    "....................G...............G.........",
    "........................O.....................",
    "........................G....................."
  ] };
  const calyx = { x: -11, y: 1, rows: [
    ".........KKKKK..........",
    "........KVLLLLK.........",
    "........KLYLLLK.........",
    ".......KULLLLVK.........",
    ".......KUUUUVVK.........",
    "......KVUUUUVVVK..KKK...",
    "......KVVUUUUVVKKKVVVK..",
    "....KKKVVUUUUVVVVVNNK...",
    ".KKKVVNNVUUUUVVNNNNVK...",
    "KVNNNNUUVUUUUVVUUNVK....",
    "KVVUUUNNVVVVVVUNNVVVKK..",
    "KVVNNNNNLLVVVNNNNNNVVVK.",
    "KVVVVVLLNNNNNVVVNNNNVVVK",
    ".KKKKKVVNNNVKKVVVVVVKKK.",
    ".....KVVNVKK..KKKKKK....",
    "......KVKK..............",
    ".......K................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 13, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const wave=Math.sin(t*Math.PI/36);
    const dx=Math.round(2*wave);
    paint(rind,dx);
    bend(pores,(j,y)=>dx+.12*wave*(26-y));
    paint(calyx,dx+Math.round(2*wave),-1);
    return canvas;
  };
})();
return mandarin_iso;
},
function(){
const strawberry_iso = (() => {
  // いちご　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#fb3447", E: "#c92240",
    M: "#941137", P: "#ff7782", G: "#ffa52d", Y: "#ffdc65",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    F: "#fff2ce"
  };
  const berry = { x: -26, y: 8, rows: [
    "..................KKKKKKKKKKKKKKKKK..................",
    "...............KKKRRRPPPPPPRRRRRREEKKK...............",
    "............KKKRRRRPPPPPPPPRRRRRRRRREEKKK............",
    "..........KKRRRRRPPPPPEEEEEERRRRRRRRRREEEKK..........",
    ".........KRRRRREEEEEEEEEEEEMEEEEEEEERRRREEEK.........",
    ".......KKRRREEEEEEEMMMMMMMMMMMMMMMMMEEEEREEEKK.......",
    "......KRRREEEEEEMMMMMMMMMMMMMMMMMMMMMMMEEEREEEK......",
    ".....KRRREEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMEEEEEEEK.....",
    "....KRRRREEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEEEEEK....",
    "...KRRRRREEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMEEEEEEEEEK...",
    "..KRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEK..",
    "..KRRRRRRRREEPPEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEEEK..",
    ".KRRRRRRRRPPPPPPEEEEEEEEEEEEEEEEEEEEMEEEEEEMYGREEEEK.",
    ".KRRRRRRRPPPPPPPPEMEEEEEEEEEEEEEEEEMYGEEEEEMYGREEEEK.",
    "KRRRRRRRPPPPPPPPPMYGEEEEEEEMEEEEEEEMYGEEEEEGERREEEEEK",
    "KRRRRRRPPPPPPPPPPMYGREEEEEMYGEEEERRRGEEEEERPRRREEEEEK",
    "KRRRRRPPPPPPPPPPRRGRRREEEEMYGEERRRRRPRRRRRRRRRREEEEEK",
    "KRRRRPPPPPPPPPPPRRPRRRREEEEGEERRRRRRRRRRRRRRRRREMEEEK",
    "KRRRRPPPPPPPPPPRRRRRRRREEEEPEERRRRRRRRRRRRRRRRRMYGEEK",
    "KRRRPPPPPPPPPPRRRRRRRRRREEEEERRRRRRRRRRRRMRRRREMYGEEK",
    "KRRRPPPPPPPPPRRRRRRRRRRRREEERRRRRRRRRRRRMYGRRREGEEEEK",
    "KRRRPPMPPPPPRRMRRRRRRRRRRRERRRRRMRRRRRRRMYGRRRPPEEEEK",
    "KRRRRMYGPPPRRMYGRRRRRRRMRRRRRRRMYGRRRRRRGERRRPEEEEEEK",
    ".KRRRMYGRRRRRMYGRRRRRRMYGRRRRRRMYGRRRRRRPRRREPEEEEEK.",
    ".KRRRREGRRRRRRGRRRRRRRMYGRRRRRRRGRRRRRRRRRRRPEEEEEEK.",
    ".KRRRRRPRRRRRRPRRRRRRRRGRRRRRRRRPRRRRRRRRRRRPEEEEEEK.",
    "..KRRRRRRRRRRRRRRRRRRRRPRRRRRRRRRRRRRRRRRRRPMEEEEEK..",
    "..KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMYGEEEEK..",
    "..KRRRRRPRMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMYGEEEEK..",
    "...KRRRRRMYGRRRRRRRRRRRRRRRRRRRRRRRRRMRRREEGEEEEEK...",
    "...KRRRRRMYGRRRRRRRMRRRRRRRRMRRRRRRRMYGREEEPEEEEMK...",
    "....KRRRRREGRRRRRRMYGRRRRRRMYGRRRRRRMYGEEEEEEEEMK....",
    "....KRRRRRRPRRRRRRMYGRRRRRRMYGRRRRRRRGREEEEEEEEMK....",
    ".....KRRRRRRRRRRRRRGRRRRRRRRGRRRRRRRRPEEEEEEEMMK.....",
    ".....KRRRRRRRRRRRRRPRRRRRRRRPRRRRRRRREEMEEEEEMMK.....",
    "......KRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMYGREEMMK......",
    ".......KRRRRRRRMRRRRRRRRRRRRRRRRRRREEEMYGEEMMK.......",
    ".......KRRRRRRMYGRRRRRRRRRRRRRRRRMREEEGEREEMMK.......",
    "........KRRRRRMYGRRRRRRRMRRRRRRRMYGEEERREMMMK........",
    "........KRRRRRRGRRRRRRRMYGRRRRRRMYGEEEREEMMMK........",
    ".........KEEERRRRRRRRRRMYGRRRRRRRGMEEEREMMMK.........",
    "..........KEEERRRRRRRRRRGRRRRRRREMYGEREMMMK..........",
    "..........KEEERRRRRRRRRRRRRRRRREEMYGREEMMMK..........",
    "...........KEEEERRRRRMRRRRRRRREEEEGREMMMMK...........",
    "............KEEEERRRMYGRRRRRRMEEEEREMMMMK............",
    ".............KEEEERRMYGRRRRRMYGEEREMMMMK.............",
    "..............KEEEERRGRRRRRRMYGEREMMMMK..............",
    "...............KEEEERRRRRRREEGEEEMMMMK...............",
    "................KEEEEERRRRREEREEMMMMK................",
    ".................KEEEEERRREEEEEMMMMK.................",
    "..................KKEEEEEEEEEEMMMKK..................",
    "....................KEEEEEEEEMMMK....................",
    ".....................KKKEEEEMKKK.....................",
    "........................KKKKK........................"
  ] };
  const green = { x: -25, y: 0, rows: [
    "...............................K..................",
    "..............................KVK.................",
    "............K..............KKKVVK.................",
    "...........KVK............KVVLVVK.................",
    "...........KVVKK.........KVVLUVVK.................",
    "............KVNVK.......KVVLUUVVK....KKKKKKKKK....",
    "............KVVNVK......KVLUUVVK...KKVVVVVVVVVK...",
    "............KVVNNVK....KVLUUUVVKKKKVVVVVNNNVVK....",
    ".............KVVNNVK..KVULUUVVVKVVVVNNNNNNVVK.....",
    ".............KVVNNNVKKVVLUUUVVVVVVNNNNNNVVVK......",
    ".............KVVVNNNVVVVLUUVVVVVNNNNNNNVVKK.......",
    "........KKKKKKKVVNNNNVVUUUUVVVNNNNNNNVVVK.........",
    "......KKVVVVVVUUUUUNNNVUUUVVNNNNUUUUVVVVKKK.......",
    ".....KVVVVUULLLLLLLLNUVVVVVVNUUUULLLUUNNVVVKK.....",
    "...KKVVVULLLUUUUUUUUUNUUUUUUUNNUUUUULLLUUNVVVK....",
    "..KVVVVLLUUUUUUUUUUUUNNLUUUUUUVNNNUUUUULLUUVVVK...",
    ".KVVVUUUUUUUNNNNNVNNNNNULUUUUUUVVVNNNUUUULUUVVK...",
    ".KVUUUUNNNNNNVVKVVNNNNNNLUUUUUVVVVVVNNNNUUUUUVVK..",
    ".KUUNNNVVVVVVKKVVNNNNNVVULUUUUVKVVVVVVVNNNNNUUVK..",
    "KVVVVVVVVVVKK.KVVNNNVKVVVLUUUVVKKKVVVVVVVVVNNNVVK.",
    "KVVVVVKKKKK...KVNNVVKKVVVULUUVK...KKVVVVVVKKKKVVK.",
    ".KKKKK.......KVVVVVK..KVVULUVVK.....KKKKKK....KVVK",
    ".............KVVVKK...KVVVUUVVK................KVK",
    "..............KKK......KVVUVVK..................K.",
    ".......................KVVVVK.....................",
    "........................KVVK......................",
    "........................KVK.......................",
    ".........................K........................"
  ] };
  const glint = { x: -20, y: 22, rows: [
    ".....FFWF...",
    "....FWWWF...",
    "...WWWWW..WW",
    "..WWWWW...F.",
    ".WWWWW......",
    "FWWWF.......",
    "FWFF........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 11, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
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
    const lift=pulse(t,8,13,15,25);
    paint(berry);
    stretch(green,0,14,1-.1*lift,1+.155*lift,0,-Math.round(lift));
    paint(glint,Math.round(Math.sin(t*Math.PI/27)),-Math.round(lift));
    return canvas;
  };
})();
return strawberry_iso;
},
function(){
const grapes_iso = (() => {
  // ぶどう　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#d8fc56", i: "#c78bff",
    h: "#9346d9", g: "#6525a8", V: "#154336", N: "#237942",
    L: "#a0d335", f: "#431960"
  };
  const stem = { x: 5, y: -4, rows: [
    "..............................KKKKKKK....",
    "............................KKNNNNNNNKK..",
    "....KK....................KKYYYYYVVVVNNK.",
    "..KKNNKK...............KKKYYYYYYVLYYYVNVK",
    ".KYYYYNNKKK..........KKNYYYYYYLLVLYYYVNNK",
    "KLYYYYYYNNNKKKKKKKKKKYYYYYYLLLLLVLYYYLVVK",
    "KLYYYYYYYYYNNNNNNNNYYYYYLLLYLLLLLVLLLLVVK",
    "KLLLYYYVVYYYYYYYYYYYYLLLYYLLLLNNNVLLLLVVK",
    "KVLLLLYYYVVYYYYYYYYLLYYLLLLLNNVVVVVVVVVK.",
    "KVVVLLLNNYYYYYYYYYYYYLLLLLNNVVVVKKKKKKK..",
    ".KVVVVLLLNNLLLLLLLLLLLLNNNNVVVKK.........",
    "..KKVVVVNLLNNLLLLLLLLNNNNVVVKK...........",
    "....KKVVVVVNNNNNNNNNNNNVVKKK.............",
    "......KKKVVVVVVVVVVVVVVKK................",
    ".........KKKKKKKKLLLNNK..................",
    "................KLLLLNVK.................",
    "................KLLLLNNK.................",
    "................KVLLLNNK.................",
    "................KVLLLNNK.................",
    ".................KLLLNNK.................",
    ".................KLLLNNK.................",
    ".................KLLLNVK.................",
    ".................KVVNVVK.................",
    ".................KVVVVVK.................",
    "..................KKKKK.................."
  ] };
  const bottom = { x: 15, y: 42, rows: [
    "......KKKKKKK......",
    "....KKhhhhhhgKK....",
    "...KhhhhhhhhhhgK...",
    "..KhhhhhhhhhhhggK..",
    ".KhhhhhhhhhhhhhggK.",
    ".KhhhhhhhhhhhhhggK.",
    "KhhhhhhhhhhhhhhggfK",
    "KhhhhhhhhhhhhhhggfK",
    "KhhhhhhhhhhhhhhggfK",
    "KhhhhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhggggfK",
    "KghhhhhhhhhhhgggffK",
    "KgghhhhhhhhgggggffK",
    ".KgghhhhhgggggggfK.",
    ".KgggggggggggggffK.",
    "..KfgggggggggfffK..",
    "...KffggggfffffK...",
    "....KKfffffffKK....",
    "......KKKKKKK......"
  ] };
  const lowFar = { x: 21, y: 32, rows: [
    ".......KKKKKKK.......",
    ".....KKhhhhhhgKK.....",
    "....KhhhhhhhhhhgK....",
    "...KhhhhhhhhhhhhgK...",
    "..KhhhhhhhhhhhhhggK..",
    ".KhhhhhhhhhhhhhhgggK.",
    ".KhhhhhhhhhhhhhhhggK.",
    "KhhhhhhhhhhhhhhhhggfK",
    "KhhhhhhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhggggfK",
    "KghhhhhhhhhhhhggghffK",
    "KgghhhhhhhhhhggghfffK",
    ".KgghhhhhhhggggghffK.",
    ".KggggggggggggghfffK.",
    "..KggggggggggggfffK..",
    "...KfggggggggffffK...",
    "....KfffffffffffK....",
    ".....KKfffffffKK.....",
    ".......KKKKKKK......."
  ] };
  const lowNear = { x: 6, y: 32, rows: [
    ".......KKKKKKK.......",
    ".....KKhhhhhhhKK.....",
    "....KhhhhhhhhhhgK....",
    "...KhhhhiihhhhhhgK...",
    "..KhhWWWWiiihhhhhgK..",
    ".KhhWWWWWiiihhhhhggK.",
    ".KhhWWWWiiihhhhhhggK.",
    "KhhiiiiiiihhhhhhhggfK",
    "KhhiiiWiihhhhhhhhgggK",
    "KhhiWWiihhhhhhhhhggfK",
    "KhhiiiiihhhhhhhhhggfK",
    "KhhhiihhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhgghgfK",
    "KghhhhhhhhhhhhgghgffK",
    ".KghhhhhhhhhhggghffK.",
    ".KgghhhhhhhgggghgffK.",
    "..KggggggggggggfffK..",
    "...KggggggggggfffK...",
    "....KfgggggfffffK....",
    ".....KKfffffffKK.....",
    ".......KKKKKKK......."
  ] };
  const midLeft = { x: 0, y: 20, rows: [
    "..........KKK..........",
    ".......KKKhhgKKK.......",
    ".....KKhhhhhhhhgKK.....",
    "....KhhhhhhhhhhhggK....",
    "...KhhhhhhhhhhhhhggK...",
    "..KhhhhhhhhhhhhhhhggK..",
    "..KhhhhhhhhhhhhhhhggK..",
    ".KhhhhhhhhhhhhhhhhggfK.",
    ".KhhhhhhhhhhhhhhhhgggK.",
    "KghhhhhhhhhhhhhhhhgggfK",
    "KghhhhhhhhhhhhhhhggggfK",
    "KghhhhhhhhhhhhhhhgggffK",
    "KghhhhhhhhhhhhhhggggffK",
    "KghhhhhhhhhhhhhggghgffK",
    ".KghhhhhhhhhhhggghgffK.",
    ".KgghhhhhhhhhgggghfffK.",
    "..KgggghhggggggghfffK..",
    "..KgggggggggggggffffK..",
    "...KfgggggggggfffffK...",
    "....KffggggfffffffK....",
    ".....KKfffffffffKK.....",
    ".......KKKfffKKK.......",
    "..........KKK.........."
  ] };
  const midRight = { x: 28, y: 20, rows: [
    ".........KKKKK.........",
    "......KKKhhhhhKKK......",
    ".....KhhhhhhhhhhgK.....",
    "....KhhhhhhhhhhhhgK....",
    "...KhhhhhiihhhhhhhgK...",
    "..KhhhWWWWiiihhhhhggK..",
    "..KhhWWWWWiiihhhhhggK..",
    ".KhhhWWWWiiihhhhhhhggK.",
    ".KhhiiiiiiihhhhhhhhggK.",
    ".KhhiiiWiihhhhhhhhgggK.",
    "KghhiWWiihhhhhhhhhgggfK",
    "KghhiiiiihhhhhhhhhgggfK",
    "KghhhiihhhhhhhhhhgggffK",
    ".KhhhhhhhhhhhhhhhghgfK.",
    ".KghhhhhhhhhhhhhghggfK.",
    ".KghhhhhhhhhhhhgghgffK.",
    "..KgghhhhhhhhggghgffK..",
    "..KgggghhhgggggggfffK..",
    "...KggggggggggggfffK...",
    "....KfggggggggffffK....",
    ".....KfffffffffffK.....",
    "......KKKfffffKKK......",
    ".........KKKKK........."
  ] };
  const midFront = { x: 13, y: 24, rows: [
    "........KKKKKKKKK........",
    "......KKhhhhhhhhgKK......",
    ".....KhhhhhhhhhhhhgK.....",
    "....KhhhhhhhhhhhhhhgK....",
    "...KhhhhhhiihhhhhhhhgK...",
    "..KhhhhWWWWiiihhhhhhggK..",
    ".KhhhhWWWWWiiihhhhhhggfK.",
    ".KhhhhWWWWiiihhhhhhhhggK.",
    ".KhhhiiiiiiihhhhhhhhhggK.",
    "KhhhhiiiWiihhhhhhhhhgggfK",
    "KhhhhiWWiihhhhhhhhhhgggfK",
    "KhhhhiiiiihhhhhhhhhhgggfK",
    "KhhhhhiihhhhhhhhhhhggggfK",
    "KghhhhhhhhhhhhhhhhghggffK",
    ".KhhhhhhhhhhhhhhhghgggfK.",
    ".KghhhhhhhhhhhhhgghggffK.",
    ".KgghhhhhhhhhhhgghggfffK.",
    "..KgggghhhhhgggggggfffK..",
    "...KggggggggggggggfffK...",
    "....KgggggggggggffffK....",
    ".....KffgggggffffffK.....",
    "......KKfffffffffKK......",
    "........KKKKKKKKK........"
  ] };
  const topBack = { x: 12, y: 7, rows: [
    ".......KKKKKKKKK.......",
    "......KhhhhhhhhgK......",
    "....KKhhhhhhhhhhgKK....",
    "...KhhhhhhhhhhhhhggK...",
    "..KhhhhhhhhhhhhhhhggK..",
    "..KhhhhhhhhhhhhhhhggK..",
    ".KhhhhhhhhhhhhhhhhgggK.",
    ".KhhhhhhhhhhhhhhhhgggK.",
    "KhhhhhhhhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhhhggggfK",
    "KghhhhhhhhhhhhhhggggffK",
    "KghhhhhhhhhhhhhggghgffK",
    ".KghhhhhhhhhhhggghgffK.",
    ".KgghhhhhhhhggggghfffK.",
    "..KggggggggggggghfffK..",
    "..KfggggggggggggffffK..",
    "...KfgggggggggfffffK...",
    "....KKfffffffffffKK....",
    "......KfffffffffK......",
    ".......KKKKKKKKK......."
  ] };
  const topRight = { x: 28, y: 6, rows: [
    "..........KKK..........",
    ".......KKKhhhKKK.......",
    ".....KKhhhhhhhhhKK.....",
    "....KhhhhhhhhhhhhgK....",
    "...KhhhhhiihhhhhhhgK...",
    "..KhhhWWWWiiihhhhhggK..",
    ".KhhhWWWWWiiihhhhhhgfK.",
    ".KhhhWWWWiiihhhhhhhggK.",
    ".KhhiiiiiiihhhhhhhhggK.",
    "KhhhiiiiiihhhhhhhhhggfK",
    "KhhhhhiihhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhhhggggfK",
    "KghhhhhhhhhhhhhhhghgffK",
    ".KhhhhhhhhhhhhhhghggfK.",
    ".KghhhhhhhhhhhggghgffK.",
    ".KggghhhhhhhhggghgfffK.",
    "..KggggggggggggggfffK..",
    "...KggggggggggggfffK...",
    "....KfgggggggfffffK....",
    ".....KKfffffffffKK.....",
    ".......KKKfffKKK.......",
    "..........KKK.........."
  ] };
  const topLeft = { x: -2, y: 6, rows: [
    "........KKKKKKK........",
    "......KKhhhhhhgKK......",
    ".....KhhhhhhhhhhgK.....",
    "....KhhhhhhhhhhhhgK....",
    "...KhhhhhiihhhhhhhgK...",
    "..KhhhWWWWiiihhhhhhgK..",
    ".KhhhWWWWWiiihhhhhhggK.",
    ".KhhhWWWWiiihhhhhhhggK.",
    "KhhhiiiiiiihhhhhhhhggfK",
    "KhhhiiiiiihhhhhhhhhggfK",
    "KhhhhhiihhhhhhhhhhhggfK",
    "KhhhhhhhhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhhhghggfK",
    "KghhhhhhhhhhhhhhghggffK",
    ".KghhhhhhhhhhhhgghgffK.",
    ".KgghhhhhhhhhggghgfffK.",
    "..KgggghhhgggggggfffK..",
    "...KggggggggggggfffK...",
    "....KgggggggggffffK....",
    ".....KfffffffffffK.....",
    "......KKfffffffKK......",
    "........KKKKKKK........"
  ] };
  const topFront = { x: 12, y: 9, rows: [
    ".........KKKKKKK.........",
    ".......KKhhhhhhhKK.......",
    ".....KKhhhhhhhhhhhKK.....",
    "....KhhhhhhhhhhhhhhgK....",
    "...KhhhhhhiihhhhhhhggK...",
    "..KhhhhWWWWiiihhhhhhggK..",
    "..KhhhWWWWWiiihhhhhhggK..",
    ".KhhhhWWWWiiihhhhhhhgggK.",
    ".KhhhiiiiiiihhhhhhhhgggK.",
    "KghhhiiiiiihhhhhhhhhgggfK",
    "KhhhhhhiihhhhhhhhhhhgggfK",
    "KhhhhhhhhhhhhhhhhhhhgggfK",
    "KghhhhhhhhhhhhhhhhhgggffK",
    "KghhhhhhhhhhhhhhhhghggffK",
    ".KghhhhhhhhhhhhhhghggffK.",
    ".KghhhhhhhhhhhhhgghggffK.",
    "..KgghhhhhhhhhggghggffK..",
    "..KggggghhhggggggggfffK..",
    "...KgggggggggggggffffK...",
    "....KfgggggggggfffffK....",
    ".....KKfffgfffffffKK.....",
    ".......KKfffffffKK.......",
    ".........KKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 12, 1, 1);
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
    const wave=t*Math.PI/30;
    const sway=i=>Math.round((.8+.59*i)*Math.sin(wave-i*.67));
    paint(stem);
    paint(bottom,sway(3));
    paint(lowFar,sway(2));
    paint(lowNear,sway(2),Math.round(.6*Math.sin(wave)));
    paint(midLeft,sway(1));
    paint(midRight,sway(1));
    paint(midFront,sway(1),Math.round(.6*Math.cos(wave)));
    paint(topBack);
    paint(topRight,sway(0));
    paint(topLeft,sway(0));
    paint(topFront,sway(0));
    return canvas;
  };
})();
return grapes_iso;
},
function(){
const carrot_iso = (() => {
  // にんじん　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffb932", Y: "#ffe986", O: "#d95d10",
    H: "#8c3117", o: "#f66a13", V: "#154336", N: "#237942",
    U: "#62bf29", L: "#b1e947", T: "#ff901f", J: "#c94b15"
  };
  const carrot = { x: 10, y: 10, rows: [
    "................KKKK...............................",
    "............KKKKHHHHKKKK...........................",
    "..........KKHHHHHoooooHHKKK........................",
    ".........KHHooooTTTTooooHHHK.......................",
    "........KHooooTTGGGYYGGGGoHHK......................",
    "......KKHOOOOOOGGYYYYYYYYGToHKK....................",
    ".....KHOOOOOOOOOYYYYYYYYYYYGoHHK...................",
    "....KHOOOOOOOOOOYYYYYYYYYYYYGoHHK..................",
    "...KHHOOOOOOOOOOGGGGGGGYYYYOYGoHHK.................",
    "..KHHOOOOOOOOOOOGGGGGGGGGGOYYYGGHHK................",
    "..KHHOOOOOOOOOOGGGGGGGGGGGOGGYYGGHHK...............",
    "..KHoOOOOOOOOOOGGGGGGGGGGOGGGYGGGGHK...............",
    ".KHHoOOOOOOOOOGGGGGGGGGTGOGGGGYGGGGHK..............",
    ".KHoooOOOOOOTTGGGGGGGGTGOGGGGGGYGGGTK..............",
    ".KHooTTTTTTTTTTGGGGGGTGGGGGGGGGGYGGGoK.............",
    ".KJooTTTTTTTTTTTTGGGGGGGGGGGGGGGGYGGTHK............",
    "KHJJooTTTTTTTTTTTToTTGGGGGGGGGGGGGYGOoK............",
    "KHJJooTTTTTTTTTTooTTTTTTTGGGGGGGGGYOGTHK...........",
    "KHHJJoTTTTTTTTToTTTTTTTTTTTTGGGGGGGOGGoK...........",
    "KHHJJooTTTTTTOTTTTTTTTTTTTTTTGGGGGOYGGTHK..........",
    "KHHJJooTTTTTOTTTTTTTTTTTTTTTTTTGGGOGGGGoK..........",
    ".KHJJJooTTTOJTTTTTTTTTTGTTTTTTTTGOGGGGGTHK.........",
    ".KHHJJooooOJTTTTTTTTTTGTTTTTTTTOOGGGGGGGoK.........",
    ".KHHJJJoJJoTGTTTTTTTTGTTTTTTTToTTGTGGGGGTHK........",
    ".KHHJJJJooGGoTTTTTTTGTTTTTTTooTTTTTTGGGGToK........",
    "..KHHJGGGGooooTTTTTTTTTTTTToTTTTTTTTTTGGGTK........",
    "..KHHHJJJoooooooTTTTTTTTTTTTTTTTTTTTTTTTGToK.......",
    "...KHHHJJJJoooooooTTTTTTTTTOTTTTTTTTTTTTTToK.......",
    "....KHHJJJJJooooooooTTTTTTOTTTTTTTTTTTTTTTOoK......",
    "....KHHHJJJJJoooooooooTTTOTTTTTTTTTTTTTTTOToK......",
    ".....KHHHJJJJJJoooooooooTOTTTTTTTTTTTTTTTOToK......",
    "......KHHHJJJJJJooooooooOoTTTTTTTTTTTTTTOTGooK.....",
    ".......KHHHJJJJJJooooooOJoooTTTTTTTTTTTOTGTToK.....",
    "........KKHHHJJJJJJoooJJooooooTTTTTTTOOTTGTToHK....",
    "..........KHHHJJJJJJJJooooooooooTTTTOTTTGTTToHK....",
    "...........KHHHHJJJJJJJooooooooooTTTTTTTTTTTooK....",
    "............KKHHHJJJJJJJJoooooooooTTTTTTTTTTToHK...",
    "..............KHHHHJJJJJJJJoooooooooTTTTTTTTToHK...",
    "...............KKHHHHJJJJJJJJooooooooTTTTTTTTooK...",
    ".................KKHHHHJJJJJJJJJoooooooTTTTTTToHK..",
    "...................KKKHHHJJJJJJJJJJoooooTTTTTToHK..",
    "......................KKHHHHJJJJJJJJJJJoooTOTToJHK.",
    "........................KKKHHHJJJJJJJJJJJJOTTTooHK.",
    "...........................KKHHHJJJJJJJJJOJJTTToHK.",
    ".............................KKKHHHJJJJJJJJJJJTJHHK",
    "................................KKHHHJJJJJJJJJJJJHK",
    "..................................KKHHHJJJJJJJJJJHK",
    "....................................KKKHHHJJJJJJHHK",
    ".......................................KKHHHJJHHHK.",
    ".........................................KKKKHHHHK.",
    ".............................................KKKK.."
  ] };
  const greens = { x: -1, y: -1, rows: [
    "...............K................K....",
    "..............KVK.............KKVK...",
    "..............KVVK..........KKVVVK...",
    ".............KVVUVK........KVVVNVK...",
    ".............KVUUNK.......KVVNNNVK...",
    "............KVVUUUVK...K..KVNNUNVK...",
    ".......KK...KVUULUNVKKKVKKVNNUUNVKKK.",
    "......KVVKKKVVUULUNVKVVVKKVNULUNVKVVK",
    "......KVVVVKVUUULUUVVVNVKVNNLUUNVVVVK",
    "......KVNVVVVVUUULUVVNNVVVNULUNNNNVK.",
    ".KKKKKKVNUNVVVUUULUUNNNVVNULUUNUUVVK.",
    "KVVVVVVVVNUUNVVUULUUUNNVNNULUUUUVVVK.",
    ".KVNNNVVVNUUUNVUUUUUUNNVNULUUUUVVVK..",
    "..KVNUUULNNUUUUNUUUUUNNNNUUUUVVVVVK..",
    "...KVVNUULLUUUUUNUUUUNNNUUUUVVVVVK...",
    "...KVVVNNUULLUUUVNUUUNNNUUUVVVVKK....",
    "....KVVVVNNUUUUNNNUUUNNUUUVVVKK......",
    ".....KVVVVNNNUUNNNNUUNNUUVVKK........",
    "......KVVVVVNNNNNNNUUNUUNVK..........",
    ".......KKVVVVVNNNNNNUUUNVK...........",
    ".........KKKVVVVNNNNUUNNVK...........",
    "............KKVVVVNNNUNVK............",
    "..............KKKVVVVVVVK............",
    ".................KKKVVVK.............",
    "....................KKK.............."
  ] };
  const tuft = { x: 1, y: 14, rows: [
    "...........K..........",
    "..........KVKK........",
    "..........KVVVKK......",
    ".........KVVNVVVKK....",
    "......KKKVVVNNNVVVKK..",
    "....KKVVUUUUUUUNNVVVK.",
    "...KVVVULLLLLUUUUUVVVK",
    "..KVVVLLUUUUUUNNVVVVK.",
    "..KVNLUUNNNNVVVVVVKK..",
    ".KVNNNNNNNVVVVVVKK....",
    ".KNNNNNNVVVVVKKK......",
    "KVVVVVVVVKKKK.........",
    ".KKKVVVKK.............",
    "....KKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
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
    const sway=Math.sin(t*Math.PI/28);
    turn(carrot,36,36,.047*sway*180/Math.PI,0,0,true);
    const x=Math.round(sway*.9),y=Math.round(-sway*.8);
    bend(greens,(j,v)=>x+(20-v)*Math.sin(t*Math.PI/14-.5)*.127,y);
    turn(tuft,18,20,.13*sway*180/Math.PI,x,y,true);
    return canvas;
  };
})();
return carrot_iso;
},
function(){
const potato_iso = (() => {
  // じゃがいも　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#c68948", H: "#734022", T: "#e3aa62",
    F: "#ffe0ab", I: "#f6cb84", J: "#9a582c"
  };
  const tuber = { x: -29, y: -23, rows: [
    ".................................KKKKKKKKK..................",
    "............................KKKKKTTTTTTTTTKKKK..............",
    "........................KKKKTTTTTTTTTTTTTTTOOOKK............",
    "......................KKTTTTTTTTTTTTTTTTTTTTOOOOKKK.........",
    "...................KKKTTTTTTTTTTTIIFFFFTTTTTTOOOOOOKKK......",
    ".................KKTTTTTTTTTTTIIIFFFFFFFTTTTTTTTTTOOOOKK....",
    "...............KKTTTTTTTTTTTIIIFFFFFFFFFTTTTTTTTTTTOOOOOK...",
    "..............KTTIIIITTTTTTIIIFFFFFFFFFIOTTTTTTTTTTTOOOOOK..",
    "............KKTIIIIIIIITTIIIIFFFFFFFFFITIITTTTTTTTTTTOOOOOK.",
    "...........KTTIIIIIIIIIIIIIIIFFFFFFJJJOTTTTTTTTTTTTTTTOOOOK.",
    "..........KTTTIIIIIIIIIIIIIIIIFFFFOJHHOOTTTTTTTJJJOTTTOOOOOK",
    ".........KTTTIIIIIIIIIIIIIIIIIIIIOOHJJOOTTTTTTOJHHOOTTOOOOJK",
    "........KTTTTIIIIIIIIIIIIIIOTIIIIOOOOIOTTTTTTOOHJJOOTOOOOOJK",
    ".......KTTTTIIFFFIIIIIIIIIIIIIIIIIOIIOTTTTTTTOOOOIOTTOOOOOJK",
    "......KTTTTIFFFFFIIIIIITTIIIIITTTTTTTTTTTTTTTTOIIOTTOOOOOOJK",
    ".....KTTTTTFFFFFIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOJK",
    "....KTTTTTFFFFFIIIIIIIITTTTTTTTTTTTOTTTTTTTTTTTTTTOOOOOOOOJK",
    "....KTTTTIFFFIIIIIIIIIITTTTTTTTTTTOTTTTTTTTTTTTTTOOOOOOOOJK.",
    "...KTTTTIIIIIIIIIIIIIIITTTTTTTTTTTOTTTTTTTTTTTTTOOOOOOOOOJK.",
    "...KTTTTIIIIIIIIIIIIITTTTTTTTTOTITOOTTTTTTJJJJOTOOOOOOOOOJK.",
    "..KTTTTTIIIIIIIIIIIIITTTTTTTTTTTTTTOOOOOTJJHHJOOOOOOOOOOJJK.",
    "..KTTTTTIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTOJHJJOOOOOOOOOOJJK..",
    ".KTTTTTTIIITIIIIIIIITTTTTTTTTTTTTTTTTTTOOOOOIOOOOOOJOOOJJK..",
    ".KTTTTTITTTTIIIIIIJJJJOTTTTTOTTTTTTTTTTTOOIIOOOOOOJHHOJJJK..",
    "KTTTTTTTTTTTIIIIIJJHHJOOTTTTTOTTTTTTTTTTOOOOOOOOOOHJOOJJK...",
    "KTTTTTTTTTTTTIIIOJHJJOOTTTTITTTTTTTTTTTOOOOOOOOOOOOOIOJK....",
    "KTTTTTTTTTTITTTOOOOOIOTTTTTTTTTTTTTTTTTOIOOOOOOOOTIIOJJK....",
    "KTTTTTTTTTTTOTTTOOIIOTTTTTTTTTTTTTTTTTOOOOOOOOOOTOOOJJK.....",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOTOOOJJK......",
    "KTTTTOTTJJJOTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOTOOOJJK.......",
    "KTTTTOTOJHHOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOTTOOJJJK........",
    "KTTTTOOOHJJOOTTTTTTTTTTTTTTTTTTTTTTOOOOOOOTTOJJJJJK.........",
    ".KTTTOOOOOTOTTTTTTTTTTTTTTTTTTTJJJOOOOOOTTOJJJJJJK..........",
    ".KOOOOTOTTOTTTTTTTTTTTTTTTTTTTOJHHOOOOOOOOJJJJJHK...........",
    "..KOOOOTTTTTTTTTTTTTTTTTTTTTTOOHJJOOOOOOOJJJJJHK............",
    "...KOOOOOTTTTTTTTTTTTOTOOOOTOOOOOTOOOOOOJJJJJHK.............",
    "....KOOOOOOTTTTTTTTTTOOOOTTOOOOTTOOOOOOJJJJJHK..............",
    ".....KOOOOOOTTTTTTTTTTTTTOOOOOOOOOOOOOJJJJJHK...............",
    ".....KOOOOOOTTTTTTTTOOOOOOOOOOOOOOOOOJJJJHHK................",
    "......KOOOOOOTTTTOOOOOOOOOOOOOOOOOOOJJJJHHK.................",
    "......KOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHK..................",
    ".......KOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHK...................",
    "........KOOOOOOOOOOOOOOOOOOOOOOOOJJJJJKK....................",
    ".........KOOOOOOOOOOOOOOOOOOOOOJJJJJHK......................",
    "..........KOOOOOOOOOOOOOJJJJJJJJJJJKK.......................",
    "...........KKOOOOOOOOJJJJJJJJJJJJKK.........................",
    ".............KKKJJJJJJJJJJJJJJJKK...........................",
    "................KKKKJJHHHHHKKKK.............................",
    "....................KKKKKKK................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 39, 1, 1);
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
    const t = frame % 64;
    const roll=pulse(t,6,19,23,38)-.49*pulse(t,30,39,41,53);
    turn(tuber,0,19,.107*roll*180/Math.PI,0,-Math.round(roll),true);
    return canvas;
  };
})();
return potato_iso;
},
function(){
const tomato_iso = (() => {
  // トマト　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f32a2d", E: "#c41824",
    M: "#92122a", P: "#ff8471", o: "#ff4128", V: "#0d3928",
    N: "#0f652c", U: "#3a9c31", L: "#adec55", F: "#fff2ce"
  };
  const fruit = { x: -30, y: 8, rows: [
    "..............KKKKKKK...KKKKKKKKKKKKK......K.................",
    "...........KKKRRRRRRRKKKRRRRRRRRRRRRRKKKKKKEKKKKK............",
    ".........KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEKK..........",
    "........KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPEEEEEKK........",
    "......KKRRRRRRRRRRRRRRRREEEEEEEEEEEEERRRREEPPPPPPEEEEK.......",
    ".....KRRRRRRRRRoooooooEEEEEEEEEEEEEEEEEEEERRRPPPPPEEEEK......",
    "....KRRRRRRRRooooooooooEEEEEEEEEEEEEEEEEEERRRRPPPPPPEEEK.....",
    "....KRRRRRRRooPPooooooooEEEEEEEEEEEEEEEEEEERRRRRRPPPEEEEK....",
    "...KRRRRRRRPPPPPPPooooooEEEEEEEEEEEEEEEEEEERRRRoRREEEEEEK....",
    "..KRRRRRRPPPPPPPPPPoooooEEEEEEEEEEEEEEEEEEEERRRRoRREEEEEEK...",
    "..KRRRRRPPPPPPPPPPPoooooEEEEEEEEEEEEEEEEEEERRRRRRoRREEEEEEK..",
    ".KRRRRRPPPPFFFPPPPPoooooEEEEEEEEEEEEEEEEEEERRRRRRRooREEEEEK..",
    ".KRRRRPPPWWWWWFPPPPoooooEEEEEEEEEEEEEEEEEEEERRRRRRRRoREEEEK..",
    ".KRRRPPPWWWWWWWPPPoooooEEEEEEEEEEEEEEEEEEEEEERRRRRRRRoREEEEK.",
    "KRRRRPPWWWWWWWWPPPooooEEEEEEEEEEEEEEEERRRREEEEERRRRRRRoEEEEK.",
    "KRRRRPFWWWWWWWFPPPoooEEEEEERRRRRREEEEEERRRRRRREERRRRRRoREEEK.",
    "KRRRPPWWWWWWWWPPPooooEEEEEooooooooooEEERRRRRRRRRRRRRRRRoEEEK.",
    "KRRRPPWWWWWWWPPPooooEEEEooooooooooooooEERRRRRRRRRRRRRRRoEEEK.",
    "KRRRPPFWWWWWPPPoooooEEEooooooooooooooooRRRRRRRRRRRRRRRRRoEEK.",
    "KRRRPPPFFFPPPPooooooEoooRRRooooooooooooRRRRRRRRRRRRRRRRREEEK.",
    "KRRRRPPPPPPPoooooooooooRRRRRoooooooooooRRRRRRRRRRRRRRRRREEEEK",
    "KRRRRRRPFFFooooooooooooRRRRRRoooooooooRRRRRRRRRRRRRRRRRREEEEK",
    "KRRRRRRRFFFoooooooooooRRRRRRRRooooooooRRRRRRRRRRRRRRRRRREEEEK",
    "KRRRRRRRFFFoooooooooooRRRRRRRRRooooooRRRRRRRRRRRRRRRRRRREEEEK",
    "KRRRRRRRRooooooooooooRRRRRRRRRRRoooooRRRRRRRRRRRRRRRRRRREEEEK",
    "KRRRRRRRRoooooooooooRRRRRRRRRRRRRoooRRRRRRRRRRRRRRRRRRRREEEEK",
    "KRRRRRRRRRooooooooooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEK",
    "KRRRRRRRRRoooooooooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRoREEEEEK",
    "KERRRRRRRRRoooooooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRERRRoREEEEMK",
    ".KRRRRRRRRRRoooooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRERRRPRREEEEK.",
    ".KRRRRRRRRRRRoooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREERRPoRREEEEK.",
    ".KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREERRRPRRREEEMK.",
    "..KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREERRPRRREEEEK..",
    "..KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREERRoRRREEEEMK..",
    "...KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEERoRRREEEEEK...",
    "...KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEERoRRREEEEEMK...",
    "....KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEoRRREEEEEMK....",
    ".....KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEERRREEEEEMMK.....",
    "......KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEMMMK......",
    ".......KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMMMMK.......",
    "........KERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMMMMK........",
    ".........KEERRRRRRRRRREEEEEEERRRRRRRRREEEEEEEEMMMMMK.........",
    "..........KEERRRRRRREEEEEEEEEEEERRRREEEEEEEEEMMMMMK..........",
    "...........KKEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMKK...........",
    ".............KKEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMKK.............",
    "...............KKEEEEEEEEEEEEEEEEEEEEEEEEMMMKK...............",
    ".................KKKEEEEEEEEEEEEEEEEEEEMMKKK.................",
    "....................KKKKMMMMMMEEEEEMMKKKK....................",
    "........................KKKKKKKKKKKKK........................"
  ] };
  const stem = { x: -21, y: 0, rows: [
    "...................KKKKK....................",
    "..................KVLLLVK...................",
    "..................KUUUUUK...................",
    ".................KVVUUUVK...................",
    ".................KVNUNNVK...................",
    "................KVVUNNNVK..........KK.......",
    "...KKK..........KVNUNNVVK......KKKKVVK......",
    "..KVVVKKKKK.....KVNUNNVVK...KKKVVVVVK.......",
    "...KVVVVVVVKKK..KVNUNNVVK..KVVVVNNVK........",
    "....KVNNNVVVVVKKKVNUNNVVK.KVVNNNNVK.........",
    ".....KVNLLUUNVVVKVVUNNNVVKVNNUUNVK..........",
    ".....KVVNNLLLUNVVKVUNNNVVNUUUUNVK...........",
    "......KVVNNNULLUNVVUNNNVVUUUNVVK............",
    ".......KVVNNNUULUUVNNNNNVUUNVVVVKKKK........",
    "........KVVNNNUULLVNNNNNVVUNNNNVVVVVKKK.....",
    ".........KKVVNNNUUVVVVVVVVLLLLLLNNNNNVVK....",
    ".....KKKKKVVVVNNNNVVVVVVVUUUUUUULLLNNNVVK...",
    "....KVVVVVNNNUUUUUUUVVVUVVUUUNNNNNNNNNNNVK..",
    "...KVVVNNUUUUNNNNNNNUUUNNUVVUUVVVVNNNNNNNVK.",
    "..KVVNNUUNNNNNNVVNNUUVVNNNNUVUUUVKKKKVVVVVVK",
    ".KVVNNNNVVVVVVKKVNUUVVKKVVNNNVVUUK...KKKKKK.",
    "KVVVVVKKKKKKKKKVNUUVVK..KKVVNNNVUUK.........",
    ".KKKKK.......KVNUVVVK.....KKKVVNNVVK........",
    ".............KVNVVVK.........KKVVVVK........",
    "............KVNVVVK............KKKVVK.......",
    "...........KVVVVKK................KK........",
    "..........KVVKKK............................",
    "...........KK..............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 13, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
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
    const t = frame % 52;
    const hop=pulse(t,9,15,16,22), rebound=pulse(t,19,22,23,28);
    const y=-Math.round(3*hop);
    stretch(fruit,0,55,1+.034*rebound,1-.063*rebound,0,y);
    const delay=pulse(t,15,19,21,26);
    paint(stem,0,y+Math.round(2*rebound-2*delay));
    return canvas;
  };
})();
return tomato_iso;
},
function(){
const bread_iso = (() => {
  // 食パン　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffce9", Y: "#ffcf78", O: "#d9802c",
    H: "#7f3a19", T: "#f6a33c", F: "#fff3cf", I: "#ffe29b",
    J: "#b25919"
  };
  const slice = { x: -9, y: -13, rows: [
    "...........................KKKKKKKKKKK...............",
    ".......................KKKKOOOOOOOOOOOKK.............",
    "....................KKKOOOOOOOOOOOOOOOOOKK...........",
    ".................KKKOOOOOOOOOOTTTTTTTTTTTTKK.........",
    "...............KKOOOOOOOOOTTTTTTTTTTTTTTTTTTKK.......",
    "..............KOOOOOOOOTTTTTTTTTTTYOHHOOHOOHOHKK.....",
    "............KKOOOOOOTTYYTTTTTTYOOOOTTTTTTTTOTOHOK....",
    "...........KOOOOOOTTYYTTTTTYOOOTTTTYYTYYYYYTTTTTOKK..",
    ".........KKOOOOOOYYYTTTTYOOOTTTYYYYIIYIIYIYYYYTTTOHK.",
    "........KOOOOOOYYTTTTTYHHTTTYYYWWIIWWIWFIFIIIYYYTOOK.",
    ".......KOOOOOOYTTTTTTYOTTYYYWWWWWWWWWWWWWWFIFIYYTTOHK",
    "......KOOOOOTYTTTTTYHOTTYIWWWWWWWWWWWWWWWWWFFFIYYTTOK",
    ".....KOOOOOTYTTTTTYOTTYYIWWWWWWWWWWWWWWWWWWWWFIIYTTOK",
    "....KOOOOOTYTTTTYHOTYYWWWWWWWWWWWWWFFWIFWWWWWFFIYTTOK",
    "....KOOOOTYTTTTYOOTYYIWWWWWWWWWFFFFFIIIFFFFWWFFFYTTOK",
    "...KOOOOTTTTTTYHTTYIWWWWWWWWWWFFFFFFIIIFFFFFWFFFYTTOK",
    "..KOOOOOTTTTTYHOTYYWWWWWWWWWFFFFFFFFIWFFFFFFFFFFYTOHK",
    ".KOOOOOTTTTTYOTTYIWWWWWWWWWFFFFFFFFFFFFFFFFFFFFIYTOK.",
    ".KOOOOTTTTTTYTTYIWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFITTHK.",
    ".KOOOTTTTTTYOTYYWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFYTOHK.",
    "KOOOOTTTTTYOTYYIWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFITTOK..",
    "KOOOOTTTTYHOTYIWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFITOHK..",
    "KOOOTTTTTYOTTYWWWWWWWWIFFFFFFFFFFFFFFFFIFFFFFFYTJHK..",
    "KJOOTTTTTYOTYIWWWWWWWWIFFFFFFFFFFFFFFWFFFFFFFIYTJHK..",
    "KJJOTTTTYHTTYIWWWWWWWWIFFFFFFFFFFFFFFFFFFFFFFIYTJHK..",
    "KJJOOOTTYOTTYFWWWWWWWWFFFFFFFFFFFFFFFIFFFFFFFIYTJHK..",
    "KJJOOOOOYOTTYFWWWWWWIIFFFFFFFFFFFFFFFFFFFFFFFIYTJHK..",
    ".KJOOOOOOOTTYFWWWWWIWFFFFFFFFFFFFFFFFFFFFFFFFIYTJHK..",
    "..KJOOOOOOTTYIWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFIYTJHK..",
    "..KJJOOOOOOTYIFWWWWWWFFFFFFFFFFIFFFFFFFFFFFFFIYTJHK..",
    "..KJJOOOOHOTTYIFWWWWWFFFFFFFFFFWWFFFFFFFFFFFFIYTJHK..",
    "..KJJOOOOOHOTTIFWWWWWWFFFFFFFFFFFIFFFFFFFFFFFIYTJHK..",
    "..KJJOOOOOOOTTIFWWWWWWFFFFFFFFFFFFFFFFFIFFFFFIYTJHK..",
    "..KJJOOOOOOHOTIFWWWWWFFFFFFFFFFFFFFFFFIIIWFFFIYTJHK..",
    "..KJJOOOOOOHOTIFWWWWFFFFFFFFFFFFFFFFFFWIWFFFFIYTJHK..",
    "..KTJOOOOOOHOTIFWWWWFFIFFFFFFFFFFFFFFWWWWFFFFIYTJHK..",
    "..KTJJOOOOOHOTIFWWWWFFWFFFFFFFFFFFFFFFFFFFFFFIYTJHK..",
    "..KJTJOOOOOHOTIFWWWWFIFFFFFFFFFFFFFFFFFFFFFFFIYTJHK..",
    "..KJTJOOOOOHOTIFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFIYTJHK..",
    "..KJTJOOOOOHOTIFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFIYTJHK..",
    "..KJTOJOOOOHOTIFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFIYTJHK..",
    "..KJTOJOOOOHOTIFWWWWFFFFFFWIFIFFFFFFFFFFFFFFFIYTJHK..",
    "..KJTOJOOOOHOTIFWWWWFFFFFFIIFFFFFFFFFFFFFFFFFIYTJHK..",
    "..KJTOJOOOOHOTIFWWWWFFFFFWFWFFFFFFFFFFFFFFFFIIYTJHK..",
    "..KJTJJOOOOHOTIFWWWWFFFFFFFFFFFFFFFFFFFFFIIIYYYJJHK..",
    "..KJTJJJOOOHOTIFWWWWFFFFFFFFWWWWWWFFFFIIIYYYOOOJJHK..",
    "..KJTJJJOJOHOTIFWWWWFFFFFFWWFFFFFFFIIIYYYOOOJJJHHK...",
    "..KJTJJJOJOHOTIFWWWWFFFFFWFFFFFIIIIYYYOOOJJJHHHHK....",
    "..KJTJJJOJOHOTIFWWWWFFWWWFFFIIIYYYYOOOJJJHHHHHHK.....",
    "..KJTJJJOJOHOTIFWWWFFFFFFIIIYYYOOOOJJJHHHHHHKKK......",
    "..KJTJJJOJOHOTIFWWWFFFIIIYYYOOOJJJJHHHHHHKKK.........",
    "..KJTJJJJJOHOTIFWWFIIIYYYOOOJJJHHHHHHHKKK............",
    "..KJTJJJJJOHOTIFWIIYYYOOOJJJHHHHHHHKKK...............",
    "..KJJJJJJJOHOTIIYYYOOOJJJHHHHHHKKKK..................",
    "...KJJJJJJOHOTYYOOOJJJHHHHHHKKK......................",
    "....KJJJJJOHOJOOJJJHHHHHHKKK.........................",
    ".....KKJJJOHJJJJHHHHHHKKK............................",
    ".......KKJOHJHHHHHHKKK...............................",
    ".........KKOHHHHKKK..................................",
    "...........KKKKK....................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 23, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const compress=pulse(t,5,13,15,23);
    const spring=pulse(t,15,22,24,32);
    const delta=compress*.083-spring*.032;
    stretch(slice,20,44,1+.64*delta,1-delta);
    return canvas;
  };
})();
return bread_iso;
},
function(){
const egg_iso = (() => {
  // 卵　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#716681", S: "#aaa1b8", A: "#cbc7d6",
    C: "#e9e3e6", W: "#ffffff", F: "#fff8ec"
  };
  const shell = { x: -24, y: -1, rows: [
    "......................KKKKK......................",
    "...................KKKFFFFFKKK...................",
    ".................KKFFFFFFFFFFFKK.................",
    "................KFFFFFFFFFFFFFFFK................",
    "...............KFFFFFFFFFFFFFFFFFK...............",
    "..............KFFFFFFFFFFFFFFFFFFFK..............",
    ".............KFFFFFFFFFFFFFFFFFFFFFK.............",
    "............KFFFFFFFFFFFFFFFFFFFFFFFK............",
    "...........KFFFFFFFFFFFFFFFFFFFFFFFFFK...........",
    "..........KFFFFFFFFFFFFFFFFFFFFFFFFFFFK..........",
    ".........KFFFFFFFFFWWWFFFFFFFFFFFFFFFFCK.........",
    "........KFFFFFFFFWWWWWWFFFFFFFFFFFFFFFFCK........",
    "........KFFFFFFFWWWWWWWFFFFFFFFFFFFFFFFCK........",
    ".......KFFFFFFFWWWWWWWWFFFFFFFFFFFFFFFFFCK.......",
    ".......KFFFFFFWWWWWWWWWFFFFFFFFFFFFFFFFFCK.......",
    "......KFFFFFFWWWWWWWWWWFFFFFFFFFFFFFFFFFFCK......",
    "......KFFFFFFWWWWWWWWWWFFFFFFFFFFFFFFFFFFCK......",
    ".....KFFFFFFWWWWWWWWWWWFFFFFFFFFFFFFFFFFFCCK.....",
    ".....KFFFFFFWWWWWWWWWWFFFFFFFFFFFFFFFFFFFCCK.....",
    "....KFFFFFFWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFCCK....",
    "....KFFFFFFWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFCCK....",
    "...KFFFFFFWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFCCAK...",
    "...KFFFFFFWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFCCCK...",
    "...KFFFFFFWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFCCCK...",
    "..KFFFFFFFWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFCCCAK..",
    "..KFFFFFFFWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFCCCAK..",
    "..KFFFFFFFWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFCCCAK..",
    ".KFFFFFFFFWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAK.",
    ".KFFFFFFFWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAK.",
    ".KFFFFFFFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCAK.",
    ".KFFFFFFWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCAK.",
    ".KFFFFFFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCAAK.",
    ".KFFFFFFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCAAK.",
    "KCFFFFFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCAASK",
    "KCFFFFFFFWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCAASK",
    "KCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCAASK",
    "KCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCAASK",
    "KCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCAAASK",
    "KCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCAAASK",
    "KCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCCAAASK",
    "KCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCAAAABK",
    ".KCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCCAAASK.",
    ".KCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCCAAAASK.",
    ".KCCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCCCAAAASK.",
    ".KCCCCFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCCCCAAAASBK.",
    ".KACCCCFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCCCCCAAAASBK.",
    "..KCCCCCFFFFFFFFFFFFFFFFFFFFFCCCCCCCCCCCAAAASSK..",
    "..KACCCCCCFFFFFFFFFFFFFFFFFCCCCCCCCCCCACAAAASBK..",
    "...KCCCCCCCCCFFFFFFFFFFFCCCCCCCCCCCCCACAAAASSK...",
    "...KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSBK...",
    "....KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSBK....",
    "....KAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASSBK....",
    ".....KAAACCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSBK.....",
    "......KAAAACCCCCCCCCCCCCCCCCCAAAAAAAAASSSBK......",
    "......KSAAAAACCCCCCCCCCCCCAAAAAAAAAAASSSBBK......",
    ".......KSAAAAAAAAAAAAAAAAAAAAAAAAAAASSBBBK.......",
    "........KKAAAAAAAAAAAAAAAAAAAAAAAASSSBBKK........",
    "..........KSAAAAAAAAAAAAAAAAAAAASSSBBBK..........",
    "...........KSSAAAAAAAAAAAAAAASSSSBBBBK...........",
    "............KKBSSSSSAAASSSSSSSSBBBBKK............",
    "..............KKKBSSSSSSSSSBBBBBKKK..............",
    ".................KKKBBBBBBBBBKKK.................",
    "....................KKKKKKKKK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const lean=pulse(t,3,11,12,20)-.84*pulse(t,12,21,22,29)
      +.52*pulse(t,22,29,30,37)-.34*pulse(t,30,37,38,45);
    const swing=Math.round(5*lean);
    const rows=[];
    for(let y=0;y<=60;y++){
      const v=(y-30)/30.36;
      const w=22.82*Math.sqrt(1-v*v)*(1+.19*v);
      const center=swing*Math.max(0,1-y/38);
      const left=Math.round(center-w),right=Math.round(center+w);
      rows.push({left,right,offset:Math.round(center)});
      line("K",left-1,y,right+1,y);
      line("K",left,y-1,right,y-1);
      line("K",left,y+1,right,y+1);
    }
    rows.forEach(({left,right,offset},y)=>{
      const row=shell.rows[y-shell.y];
      for(let x=left;x<=right;x++){
        const i=x-offset-shell.x;
        const c=row[i];
        dot(x,y,c==="K"||c==="."||!c?row[i+(i<23?1:-1)]:c);
      }
    });
    return canvas;
  };
})();
return egg_iso;
}
]);
