window.pixelBatch("1571-iso",[
function(){
const loquat_iso = (() => {
  // びわ　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", G: "#ffaf21", Y: "#ffd449", O: "#e56a0d",
    H: "#79351b", q: "#431519", T: "#ff8b12", F: "#fff6c3",
    I: "#ffe88a", J: "#a44411", j: "#5e2223"
  };
  const fruit = { x: -22, y: -27, rows: [
    "..........................KKKK...................",
    ".......................KKKGGGTKKKK...............",
    ".....................KKYYGGGGGGTTOK..............",
    "...................KKYYYGGGGGGGGTTTKK............",
    "..................KGYYYYGGGGGGGGGTTTOK...........",
    ".................KYYYYOOOHHHHOOGGGTTTOK..........",
    "..............KKKYYYYOOHHHHHHHHHOGTTTTOK.........",
    "............KKYYYYYYOOHHHHHHHHHHHOGTTTTOK........",
    "...........KYYYIIIIYOOOHHHHHHHHHOOOTTTTOOK.......",
    "..........KYYYIIFFIIGOOOOOHHHHOOOOOGTTTTOK.......",
    ".........KYYIIFFFFIIYGGOOOOOOOOOOOGYYTTTOOK......",
    "........KYYIIFFFFFIIYYYGGGGGGOOOOGGGTYTTTOOK.....",
    "........KYIIFFFFFFIYYYYGGGGGGGGGGGGGTTYTTOOK.....",
    ".......KYYIFFFFFFFIYYYGGGGGGGGGGGGGGTTYTTOOOK....",
    ".......KYIIFFFFFFIYYYYGGGGGGGGGGGGGGTTTYTTOOK....",
    "......KYIIIFFFFFIYYYYYGGGGGGGGGGGGGGTTTTTTOOOK...",
    "......KYIIIFFFFIIYYYYGGGGGGGGGGGGGGGTTTTGTOOOK...",
    "......KIIIIFFIIIYYYYYGGGGGGGGGGGGGGGTTTTGTOOOJK..",
    ".....KYIIIIIIIIYYYYYGGGGGGGGGGGGGGGGTTTTTGOOOJK..",
    ".....KYIIIIIIYYYYYYYGGGGGGGGGGGGGGGTTTTTTGOOOJK..",
    ".....KGYIIIIYYYYYYYGGGGGGGGGGGGGGGGTTTTTTTGOOOK..",
    "....KGGYYYYYYYYYYYGGGGGGGGGGGGGGGGTTTTTTTOGOOOJK.",
    "....KGGIIIYYYYYYYGGGGGGGGGGGGGGGGGTTTTTTTOOOOOJK.",
    "...KGGGIIIYYYYYGGGGGGGGGGGGGGGGGGTTTTTTTTOOOOOJK.",
    "...KGGGIIIGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTOOOOJJK.",
    "...KGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTOOOOOJJK.",
    "..KTGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTOOOOOJJK.",
    "..KGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTOOOOOOJHHK",
    ".KTGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTOOOOOJJHHK",
    ".KTGGGGGYGGGGGGGGGGGGGGGGGGGTTTTTTTTTTOOOOOOJJHHK",
    ".KTGGGGYYYGGGGGGGGGGGGGGGGGTTTTTTTTTTOOOOOOOJJHK.",
    ".KTGGGGYYYGGGGGGGGGGGGGGGTTTTTTTTTTTTOOOOOOJJHHK.",
    "KTTTGGGYYYGGGGGGGGGGGGGGTTTTTTTTTTTTOOOOOOOJJHHK.",
    "KTTTGGGGYGGGGGGGGGGGGGTTTTTTTTTTTTTOOOOOOOJJHHHK.",
    "KTTTTGGGGGGGGGGGGGGGTTTTTTTTTTTTTTOOOOOOOJJJHHHK.",
    "KTTTTTGGGGGGGGGGGGTTTTTTTTTTTTTTTOOOOOOOJJJHHHHK.",
    "KTTTTTTTTGGGGGTTTTTTTTTTTTTTTTTOOOOOOOOOJJJHHHK..",
    "KTTTTTTTTTTTTTTTTTTTTHTTTTTTTTOOOOOOOOOJJJHHHHK..",
    "KTTTTTTTTTTTTTTTTTTOJHOOOTTTTOOOOOOOOOJJJHHHHHK..",
    "KTTTTTTTTTTTTHTTTOOJHHOOOOOOHJOOOOOOOJJJHHHHHK...",
    "KTTTTTTTTTTTJJHHOOOJHHHOJJHHJOOOOOOJJJJHHHHHHK...",
    "KOTTTTTTTTTTTJJHHJJJHqHJJHHHJOOOOOJJJJHHHHHHK....",
    "KOTTTTTTTTTTTOJHHHHqqqqqHHHJOOOOOJJJJHHHHHHHK....",
    "KOOTTTTTTTTTTOGJHHqqqqqqqHHJOOOJJJJHHHHHHHHK.....",
    ".KOOTTTTTTTTGGOOJHjqqqqqqHJOOOJJJJHHHHHHHHK......",
    ".KOOOOOTTTTTOOOJHHjqqqqqjHHJOOJJHHHHHHHHHHK......",
    ".KOOOOOOOOOOOOOHHHHjqqjjHHHHHOJHHHHHHHHHHK.......",
    "..KOOOOOOOOOOOHHHHJJHHHJJJHTTHHHHHHHHHHHK........",
    "...KOOOOOOOOOHHJJOOOHHHJOTTOHHHHHHHHHHHK.........",
    "...KOOOOOOOOOOOOOOOOOHJOOOHHHHHHHHHHHKK..........",
    "....KOOOOOOOOOOOOJOOOHJOHHHHHHHHHHHHK............",
    ".....KJOOOOOOOOOOJJJJHHHHHHHHHHHHHKK.............",
    "......KKJOOOJJJJJJJHHHHHHHHHHHHHHK...............",
    "........KJJJJJJJHHHHHHHHHHHHHHKKK................",
    ".........KKKJJJHHHHHHHHHHHHHKK...................",
    "............KKKKHHHHHHHKKKKK.....................",
    "................KKKKKKK.........................."
  ] };
  const stem = { x: 1, y: -34, rows: [
    ".......KK...",
    ".....KKHHK..",
    "...KKIIIIIK.",
    "..KHIIIITHK.",
    "..KIIITTJHHK",
    "..KHJOJJJHHK",
    "..KHHOJJJHHK",
    "..KHHOJJHHK.",
    "..KHHOJJHHK.",
    "..KHJOJJHHK.",
    ".KHHOJJJHHK.",
    ".KHJOJJHHK..",
    ".KHOJJJHHK..",
    "KHJJJJHHK...",
    "KHJJJJHHK...",
    ".KKKHHHK....",
    "....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 42, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 58;
    const rock=pulse(t,4,15,19,31)-.45*pulse(t,30,36,38,47);
    const drag=Math.sin((t-3)*Math.PI/29);
    turn(fruit,-1,23,-.147*rock*180/Math.PI,Math.round(2*rock),0,true);
    const x=-Math.round(4*rock);
    bend(stem,(_,y)=>x+drag*.18*(y+19),1-Math.round(rock));
    return canvas;
  };
})();
return loquat_iso;
},
function(){
const lychee_iso = (() => {
  // ライチ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", S: "#bb877b", A: "#f0cfba", C: "#ffe9d6",
    W: "#fffefa", R: "#f03348", E: "#be1839", M: "#861432",
    P: "#ff7082", m: "#681331", p: "#ff80a2", u: "#ffbdbe",
    F: "#fff5e7", I: "#fff8ce"
  };
  const flesh = { x: -23, y: -28, rows: [
    "...................KKKKKKKKK...................",
    "................KKKFFFFFCCCCKKK................",
    ".............KKKFFFFFFFFFFFFCCCKKK.............",
    "...........KKFFFFFFFFFFFFFFFFFCCCCKK...........",
    "..........KFFFFFFFFFFFFFFFFFFFFFCCCCK..........",
    ".........KFFFFFFWWWWFFFFFFFFFFFFFCCCCK.........",
    "........KFFFFWWWWWWWWWFFFFFFFFFFFFCCCCK........",
    ".......KFFFWWWWWWWWWWWFFFFFFFFFFFFFCCCCK.......",
    "......KFFFWWWWWWWWWWWWFFFFFFFFFFIIFFCCCCK......",
    ".....KFFFWWWWWWWWWWWWFFFFFFFFFFIIIWWFCCCAK.....",
    "....KFFFWWWWWWWWWWWWWFFFFFFFFFFIIIWWWCCCCAK....",
    "...KFFFFWWWWWWWWWWWWFFFFFFFFFFFIIIWWWWCCCAAK...",
    "...KFFFWWWWWWWWWWWWFFFFFFFFFFFFIIIIWWWCCCAAK...",
    "..KFFFFWWWWWWWWWWWFFFFFFFFFFFFFIIIIWWWWCCCAAK..",
    "..KFFFWWWWWWWWWWFFFFFFFFFFFFFFFIIIIIWWWCCCAAK..",
    ".KFFFWWWWWWWWFFFFFFFFFFFFFFFFFFIIIIIIWWICCAAAK.",
    ".KFFWWWWWFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIICCAAAK.",
    ".KFFWWWWWFFFFFFFFFWWWFFFFWWFFFFFIIIIIIIICCAAAK.",
    "KCFFWWWWWFFFFFFFFFFFFWWWWFFFFFFFFIIIIIIICAFAASK",
    "KCFFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIWWWAFAASK",
    "KCFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIWWWAFAASK",
    "KCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIWWWAFAASK",
    "KCCFFFFFFFFFCCCCFFFFFFFFFFFFFFFFFFFFFIICAAFASSK",
    "KCCFFFFFFFFFCCCCCFFFFFFFFFFFFFFFFFFFFCCAAAFASSK",
    "KCCFFFFFFFFFFCCCCFFFFFFFFFFFFFFFFFFFFCCAAAFASSK",
    "KCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCAAAFASSSK",
    "KCCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAAFASSSK",
    "KCCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCAAAFAASSSK",
    "KCCCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCAAAAFASSSSK",
    ".KCCCCFFFFFFFFFFFFFFFFFFFFFFFFFFFCCAAAAFASSSSK.",
    ".KCCCCuFFFFFFFFFFFFFFFFFFFFFFFFCCCAAAAFAASSSSK.",
    ".KCCCCCuFFFFFFFFFFFFFFFFFFFFFFCCCAAAAFAASSSSSK.",
    "..KCCCCCuFFFFFFFFFFFFFFFFFFFFCCCAAAAAAASSSSSK..",
    "..KACCCCCuuFFFFFFFFFFFFFFFCCCCAAAAAAAASSSSSSK..",
    "...KACCCCCCuCCFFFFFFFFFCCCCCCAAAAAAAASSSSSSK...",
    "...KAACCCCCCuuuCCCCCCCCCCCCAAAAAAAAASSSSSSSK...",
    "....KAACCCCCCCCuuuuCCCCCCAAAAAAAAAASSSSSSSK....",
    ".....KAAAACCCCCCCCCCCAAAAAAAAAAAASSSSSSSSK.....",
    "......KAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSK......",
    ".......KAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSK.......",
    "........KAAAAAAAAAAAAAAAAAAASSSSSSSSSSK........",
    ".........KSAAAAAAAAAAAAAASSSSSSSSSSSSK.........",
    "..........KSSSSSAAAASSSSSSSSSSSSSSSSK..........",
    "...........KKSSSSSSSSSSSSSSSSSSSSSKK...........",
    ".............KKKSSSSSSSSSSSSSSSKKK.............",
    "................KKKSSSSSSSSSKKK................",
    "...................KKKKKKKKK..................."
  ] };
  const skin = { x: -30, y: -9, rows: [
    "......................................................KK....",
    "...........K.......................................KKKMMK...",
    ".........KKMK.....................................KMMMMMK...",
    "........KMMMMK...................................KMMMMMMK...",
    "......KKMMMMMMK.................................KMMMMMMMK...",
    ".....KMMMMEMMMMKKK..............................KMMMMEMMK...",
    "....KMMMMEEEEMMMMMKKKK.........................KMMMEEEMMMK..",
    "....KMMMEEEERREMMMMMMMK......................KKppEEEEEMMMK..",
    "....KMMEPRRRRRRREMMMMMMK...................KKppEEEMMEEEMMK..",
    "....KMEPPuPRERRRRREMMMMMKK...............KKppEEEEMMEMMmMMK..",
    "....KEPuuPPPRRRPRpppppMMMMKK.....KKKKKKKKppEMEERMEEMMMMMMK..",
    "...KMEEPPPPRREPPuPRERRuupppMKKKKKMpppppppEEEREMmmMMMMMMmMK..",
    "...KPRERRPRREPuuPPPRRRPRuuupMPRMMpMEPRRRRERREEEmmMMMMMMmMK..",
    "..KPPuPRERRREEPPPPRREPPuPREuupuppERPPuPRMMEEEEMMmmMMMMEMMmK.",
    ".KPuuPPPREEPRERRPRREPuuPPPRPuupPPRPuuPPPMMMMEMMMmmmMEEMMMMK.",
    "KEEPPPPRREPPuPRERRREEPPPPREEPPPPREEPPPPRRMMMMMMMEEmmMMMMMMmK",
    "KEERRPRREPuuPPPREEPRERRPRREERRPRREERRPREMMMMMMMEMMmmMMMMMmmK",
    ".KEERRRREEPPPPRREPPuPRERRPREERRRPREERREEREMMMEEMMMMmmMMMMmK.",
    ".KEEEEEEPRRRPRREPuuPPPREPPuPREEPPuPREERREEEmmMMMMMMMmmmmmK..",
    "..KKEEEPPuPRERREEPPPPRRPuuPPPRPuuPPPMMEEEEMmmMMMMMMEMMmmK...",
    "....KKPuuPPPREEPRRRPRREEPPPPREEPPPPRMMMMEMMEMmMMMEEMMMMK....",
    "....KEEPPPPRREPPuPRERREERRPRREERRPRREMMMMMEEREMmmMMMMMMmK...",
    "....KEERRPRREPuuPPPREEREERRRRREERRRRREMMMERREEEmmMMMMMmmK...",
    ".....KEERRRREEPPPPRRERRPREMERRPREMERRPREMMEEEEMMmmMMMMmK....",
    ".....KEEEEEEMERRPRRERPPRRRERPPRRRERPPRRRMMMMEMMMmmmmmmK.....",
    "......KKEEEEREMMRRRMMRRRREMMRRRREMMRRRREEMMMMMMMEEmmmK......",
    ".......KMERREEEMEEEMMEEREEMMEEREEMMEEREEMMMMMMMEMMmMK.......",
    ".......KMMEEEEMMMEEREMMEEEMMMEEEEMMMEEEEREMMMEEMMMMK........",
    ".......KMMMMEMMMERREEEMMEEREMMMEEREMMERREEEmmMMMMMMmK.......",
    "........KMMMMMMMMEEEEMMERREEEMERREEEMMEEEEMmmMMMMMmmK.......",
    "........KMMMMMMMMMMEMMMMEEEEMMMEEEEMMMMMEMMMmmMMMMmK........",
    ".........KKMMMMEMMMMMMMEMMmMMMMMMEMMMEMMmMMMmmmmmmK.........",
    "...........KKKMMMMMMMEEMMMMMMMEMMmMEEMMMMMMMMMmmmK..........",
    "..............KMMMMmmMMMMMMMEEMMMmmMMMMMMmMMKKKKK...........",
    "...............KKMMmmMMMMMmmMMMMMmmMMMMMmmKK................",
    ".................KKMmmMMMMmmMMMMMmmmMMMMmK..................",
    "...................KmmmmmmMmmMMMMmmmmmmmK...................",
    "....................KKmmmKKmmmmmmKKKmmmK....................",
    "......................KKK..KKmmmK...KKK.....................",
    ".............................KKK............................"
  ] };
  const edgeSkin = { x: -26, y: -10, rows: [
    "......K..............................................",
    ".....KMK...........................................K.",
    "....KMMMK....................................K....KMK",
    "....KMMMMK.....K............................KMKK.KMMK",
    "...KMuMMMMK..KKMK...........................KMMMKMMMK",
    "..KMppupMMMKKMMMMK.........................KMMRMMMRMK",
    ".KMMpppuupMMMMMMMK.........................KMPuRRRRMK",
    ".KMpppuppupppuuuMMK.......................KMPuPPRRRMK",
    "KMpppppuupuuupppuMMK......................KPuPPPPRRMK",
    ".KMppppppuuppppppuMK....................KKMuPPPPRRMMK",
    "..KPPppppppuuupppuMMK..................KMMuPPPpRRRMMK",
    "...MMPPPppppppppppuMMM................MMMuPPPpPRRRMMM",
    "....MMMMPpppppppppppMMM..............MMMPPPPpPRRRMMM.",
    ".....MMMMPpppppppppppMMM.............MMRRPPPPRRRMMMM.",
    "......MMMMPppMMpppppppMMM...........MMMMRRRPRRRMMMMM.",
    ".......MMMMMMMMMMpppppMMM...........MMMMMMRRRRMMMMM..",
    "........MMMMMMMMMMMppMMM.............MMMMMMMRMMMMMM..",
    ".........MMMMMMMMMMMMMMM...................MMMMMMM...",
    ".................MMMMMM.....................MMMMM....",
    "....................MM.......................MM......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
    const rise=pulse(t,3,15,18,30)-.18*pulse(t,29,33,34,40);
    paint(flesh,0,-Math.round(4*rise));
    stretch(skin,0,17,1+.055*rise,1);
    stretch(edgeSkin,0,0,1+.12*rise,1,0,Math.round(rise));
    return canvas;
  };
})();
return lychee_iso;
},
function(){
const olive_iso = (() => {
  // オリーブ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", Y: "#dbf275", V: "#233620",
    N: "#466226", U: "#779c2c", L: "#b0cd39", T: "#f59330",
    F: "#fffab7", J: "#b2501e"
  };
  const olive = { x: -32, y: -26, rows: [
    ".........................................KKKK.................",
    "....................................KKKKKNNNVKKKKK............",
    ".................................KKKNNNNNNNNNNNNNVKK..........",
    "..............................KKKNNUUUUUUNNNNNNNNNNVKK........",
    "............................KKNUUUUUUUUUUUUUNNNNNNNNVVK.......",
    "...........................KNUUUUUUUUUUUUUUUUNUUUUNNNVVK......",
    ".........................KKUUUUUUUUUUUUUUUUUUUUNNVNUNNVVK.....",
    "........................KUUUUUUUUUUUUUUUUUUUUNNVVVVVVNNVVK....",
    "......................KKUUUUUUUUUUUUUUUUUUUUNNVVJJTVVVNVVVK...",
    ".....................KUUUUUUUUUUUUUUUUUUUUUNNVVJTTJTVVNNVVVK..",
    "....................KUUUUUUUUUUUUUUUUUUUUUUNNVVJJJJJVVNNVVVK..",
    "...................KUUUUUYYYYYYYLLUUUUUUUUUNNVVJJJJJVVNNVVVVK.",
    "..................KUUUYYYYYYYYYYYLLUUUUUUUUNNVVVJJJVVNNNVVVVK.",
    ".................KUUYYYYYYWWWYYYYLLLUUUUUUUNNNVVVVVVNNNNVVVVK.",
    "................KUUYYYYFWWWWWYYYYLLLUUUUUUUUNNNNNVNNNLNNVVVVVK",
    "...............KUYYYYFFWWWWWFYYYYLLLUUUUUYUUULLNNNNLLNNNVVVVVK",
    "..............KUYYYYFFWWWWWFYYYYLLLLUUUUUUUUUUNLLLLNNNNNVVVVVK",
    ".............KUYYYFFFFWWWFFYYYYLLLLLUUUUUUUUUUUUUNNNNNNNVVVVVK",
    "............KUYYYFFFFFFFFYYYYYYLLLLLUUUUUUUUUUUUUNNNNNNNVVVVVK",
    "...........KUUYYFFFFFFFFYYYYYYLLLLLLUUUUUUUUUUUUNNNNNNNNVVVVVK",
    "...........KUYYYFFFFFFYYYYYYYLLLLLLLUUUUUUUUUUUUNNNNNLNNVVVVVK",
    "..........KUYYYYYFFYYYYYYYYYLLLLLLLYYYUUUUUUUUUUNNNNLNNVVVVVVK",
    ".........KUUYYYYYYYYYYYYYYLLLLLLLYYYYUUUUUUUUUUNNNNNLNUVVVVVVK",
    ".........KUUYYYYYYYYYYYYYLLLLLLYYYYYUUUUUUUUUUUNNNNLNNUVVVVVK.",
    "........KUUUYYYYYYYYYYYLLLLLLLYYYYUUUUUUUUUUUUNNNNNLNUVVVVVVK.",
    "........KUUULYYYYYYYLLLLLLLLLYYYLUUUUUUUUUUUUUNNNNLNNUVVVVVVK.",
    ".......KUUULYYYYYLLLLLLLLLLLLLLLUUUUUUUUUUUUUNNNNLNNUVVVVVVK..",
    ".......KUUULYYYYLLLLLLLLLLLLLLLUUUUUUUUUUUUUNNNNLNNNUVVVVVVK..",
    "......KUUUULLYYLLLLLLLLLLLLLLLUUUUUUUUUUUUUNNNNLNNNUVVVVVVK...",
    "......KUUUULLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNNLLNNNUVVVVVVVK...",
    ".....KUUUUULLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNNLNNNNUVVVVVVVK....",
    ".....KUUUUULLLLLLLLLLLLLLLUUUUUUUUUUUUUUUNNLNNNUUVVVVVVVK.....",
    ".....KUUUUULLLLLLLLLLLLLUUUUUUUUUUUUUUUUNNLNNNUNVVVVVVVVK.....",
    "....KNUUUUUULLLLLLLLLLUUUUUUUUUUUUUUUUUNNNNNNUNVVVVVVVVK......",
    "....KUUUUUUUUULLLLLUUUUUUUUUUUUUUUUUUUNNNNNNUNVVVVVVVVK.......",
    "....KUUUUUUUUULUUUUUUUUUUUUUUUUUUUUUNNNNNNNUNVVVVVVVVK........",
    "....KUUVNUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNUUNVVVVVVVVK.........",
    "....KUVNUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNUUNNVVVVVVVVK..........",
    "....KVVUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNUUNNNVVVVVVVVK...........",
    "....KVNUUUUUUUUUUUUUUUUUUUUUUUNNNNNNUNNNVVVVVVVVVK............",
    "...KVNUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNVVVVVVVVKK.............",
    "..KVNNUUUUUUUUNNUUUUUUUUUUNNNNNNNNNNNVVVVVVVVVK...............",
    "..KVNUUUUUUUUNNNNUUUUUUNNNNNNNNNNNNNVVVVVVVVKK................",
    ".KVNNUUUUUUUNNNNUUUUNNNNNNNNNNNNNNVVVVVVVVKK..................",
    ".KVNNNNNNNNNNNNNVNNNNNNNNUUNNNNVVVVVVVVVKK....................",
    "KVNNNNNNNNNNNNNVVVNUUUUUUNNNNVVVVVVVVVKK......................",
    "KVNNNNNNNNNNNVVUUUUNNNNNNNVVVVVVVVVKKK........................",
    ".KVVVVVVVVVVVVVVVVVVNNVVVVVVVVVVKKK...........................",
    "..KKKKKKVVVVVVVVVVVVVVVVVVVVVKKK..............................",
    "........KKKKKKKKKKKKKKKKKKKKK................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 42, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    const t = frame % 54;
    const roll=pulse(t,2,14,17,31)-.42*pulse(t,29,36,38,46);
    turn(olive,-9,16,.138*roll*180/Math.PI,-Math.round(2*roll),-Math.round(roll),true);
    if(t>=12&&t<35){
      const u=(t-12)/22;
      const x=Math.round(-14+22*u),y=Math.round(8-15*u);
      shine(x,y,t>=16&&t<29?2:1,"Y");
    }
    return canvas;
  };
})();
return olive_iso;
},
function(){
const broadbean_iso = (() => {
  // そら豆　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", Y: "#dff788", y: "#ba7746", V: "#294424",
    N: "#468536", U: "#7abc47", L: "#afe85f", F: "#fcffe0",
    I: "#efff9f"
  };
  const bean = { x: -31, y: -23, rows: [
    "........................................KKKKKKKK...............",
    "......................................KKIIIIIIIYKK.............",
    "....................................KKIFFFFIIIIYYUKK...........",
    "...................................KIIFFFFFIIIIYYYLUKK.........",
    "...................................KIIFFFFIIIYYYYLLLLUK........",
    "..................................KYIIIIIIIYYYYYLLILLLUKK......",
    "..................................KUYYYYYYYYYYYLLLLIILUUUK.....",
    ".................................KUULYYYYYYYLLLLLLLLLILUUUK....",
    ".................................KULLLLLLLLLLLLLLLLLLLIUUUNK...",
    "............KKKKKK..............KUULLLLLLLLLLLLLLLLLLLIUUUUK...",
    "..........KKLLLLLLKKK...........KUULLLLLLLLLLLLLLLLLLLLUUUUNK..",
    ".........KYYFFYYYYLLLKK........KUUULLLLLLLLLLLLLLLLLLLLUUUUNNK.",
    "........KYFFFFFYYYYYLLLKKK....KUUUULLLLLLLLLLLLLLLLLLLLUUUUUNK.",
    ".......KYFFFFFYYYYYYYLLLLUKKKKUUUULLLLLLLLLLLLLLLLLLLLLUUUUUNK.",
    "......KYFFFFFYYLLLLYYLLLLLLUUUUUULLLLLLLLLLLLLLLLLLLLLLUUUUUNNK",
    ".....KYFFFFFLLLLLLLLLYLLLLLLLLULLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNK",
    "....KLFFFFFLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNK",
    "....KYIIFYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUNNNK",
    "...KLIIIYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUYUUUUUUUUNNNK",
    "..KLLIIIYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUYUUUUUUUUUNNNK",
    "..KLLIIIYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUYUUUUUUUUNNNVK",
    ".KLLLIIYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUYUUUUUUUUNNNNVK",
    ".KLLLLYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUYYUUUUUUUUUNNNNVK",
    ".KLLLLYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUYYUUUUUUUUUUNNNNVK.",
    "KLLLLLLYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUYUUUUUUUUUUNNNNNNVK.",
    "KLLLLLLLLYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNNNNNNNVVK.",
    "KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUNNNNNNNNNVK..",
    "KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUNNNNNNNNNNVVK..",
    "KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUNNNNNNNNNNVVK...",
    "KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUNNNNNNNNNNVVVK....",
    "KLLLLLLLLLYLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNNNNNNNVVVVVK....",
    "KLLLLLLLLLLYLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNNNNNNVVVVVK.....",
    "KLLLLLLLLLLYLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNNNNNVVVVVVK......",
    ".KLLLLLLLLLLYLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNNNNNVVVVVVVK.......",
    ".KLLLLLLLLLLLYYLLLLLLLLLLLLLLLLLLLLLUUUUUNNNNNNVVVVVVVK........",
    ".KLLLLLLLLLLLLLYYLLLLLLLLLLLLLLLLLLUUUUUUNNNNNVVVVVVVK.........",
    "..KLLLLLLLLLLLLLLYLLLLLLLLLLLLLLLLUUUUUUNNNNNVVVVVVVK..........",
    "...KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNNNVVVVVVVK...........",
    "...KULLLLLLLLUUUUUUUUUUULLLLLLUUUUUUUUNNNNNVVVVVVKK............",
    "....KUULLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVVVVVVK..............",
    ".....KUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVVVVVKK...............",
    "......KKUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVVVVKK.................",
    "........KUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVVVVKK...................",
    ".........KKNNNNNNNNNNNNNNNNNNNNNNNNNNVVVKK.....................",
    "...........KKNNNNNNNNNNNNNNNNNNNNNVVVKKK.......................",
    ".............KKKKVVNNNNNNNNNNNVVVKKKK..........................",
    ".................KKKKKKKKKKKKKKKK.............................."
  ] };
  const hilum = { x: -16, y: -7, rows: [
    "..............................NNN",
    ".............................NNVN",
    ".............................NVVN",
    "............................NVVV.",
    "...........................NNyVN.",
    "...........................NyVVN.",
    ".........................UNVyVVN.",
    ".......................UNNVyVVN..",
    "......................NNVyyVVNN..",
    "....................NNVVyVVVVN...",
    "NNN.............NNNNVVyyVVVVN....",
    "NVVNNNN.....NNNNNNVVVyVVVVVN.....",
    "NNVVVVVNNNNNNVVVVVVVVVVVVVN......",
    "NNVVVVVVVVVVVVVVVVVVVVVVVNU......",
    "NNNVVVVVVVVVVVVVVVVVVVVNNU.......",
    "NNNVVVVVVVVVVVLLLVVVVNNNU........",
    "UNNNVVVVVVVLLLVVVVVNNNU..........",
    ".UUNNNVVVVVVVVVVNNNNU............",
    "...UUNNNNVVVNNNNNUU..............",
    "....YYYUUNNNNNYYY................",
    ".......YYYYYYY..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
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
    const lift=pulse(t,5,15,18,30);
    const a=.136*lift-.04*pulse(t,29,34,36,44);
    turn(bean,16,10,a*180/Math.PI,0,0,true);
    stretch(hilum,0,4,1-.165*lift,1,Math.round(lift),-Math.round(2*lift)-8);
    return canvas;
  };
})();
return broadbean_iso;
},
function(){
const myoga_iso = (() => {
  // みょうが　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", E: "#ab163c", H: "#8e3920", s: "#f99286",
    m: "#841c43", t: "#ffdab7", p: "#ff7091", T: "#f59330",
    u: "#ffc2bc", F: "#fff8e4", I: "#ffe0bb", r: "#ba2759",
    f: "#521637"
  };
  const core = { x: -25, y: -28, rows: [
    "..................................................KKK...",
    ".............................................KKKKKfffK..",
    ".........................................KKKKffffmmfKKK.",
    ".....................................KKKKffffmmmmmffKffK",
    "..................................KKKffffmmmmrrmmffffffK",
    "..............................KKKKfffmmmmmrrrrmmfffmffK.",
    "............................KKfffmmmmmrrpprrrmmffmmmffK.",
    "..........................KKfmmmmmmrppppprrfmmffmmmfffK.",
    "........................KKfmmmmmrppppppprrfmmffEEmmffK..",
    "......................KKfmmmrpppppppspprrrfmfEEErmfffK..",
    "....................KKfmmmrppppppussprrrmfmEEEErmmffK...",
    "..................KKfmmmrppppppuussprrrmfEEEEErEmfffK...",
    "................KKfmmmrrpppppuusssprrrEfEEEEErEmmffK....",
    "...............KfmmmmrpppppuussssprrrEEfEEEErEEmfffK....",
    "..............KfmmmrrpppppusssspprrrEEfEEEErEEEmffK.....",
    ".............KfmmrrppppppusssspprrrEEfEEEErEEEmfffK.....",
    "............KfmmrrppppppusssspprrrEEfEEEErEEEEmffK......",
    "...........KfmmmrrpppppusssssprrrEffEEErrEEEEmffK.......",
    "..........KfmmmmrpppppsusssspprrEfEEEErEEEEEEmffK.......",
    ".........KfmmmmrrppppsusssssprrEfEEEErEEEEEEmffK........",
    "........KfmmmmmrrpppsussssspprEEEEErrEEEEEEEfffK........",
    ".......KfmmmmmmrrppsusssssspEEEEEErEEEEEEEEfffK.........",
    "......KfmmmmmmmrppsussssssppEEEEEEEEEEEEEEmffK..........",
    "......KfmmmmmmmrppussssssspEEEEEEEEEEEEEEmffK...........",
    ".....KfmmmmmmmrrpssssssssppEEEEEEEEEEEEEEffK............",
    ".....KfmmmmmmmrppsssssssppEEEEEEEEEEEEEEfffK............",
    ".....KfmmmmmmmrpssssssspppEEEEEEEEEEEEEmffK.............",
    "....KffmmmmmmmrssssssspppEEEEEEEEEEEEEmffK..............",
    "....KfmmmmmmmrpssssssppEEEEEEEEEEEEEEmffK...............",
    "....KfmmmmmmmrsssssspEEEEEEEEEEEEEEEmffK................",
    "...KffmmmmmmmrssssspEEEEEEEEEEEEEEEEmfK.................",
    "...KffmmmmmmmsssssEEEEEEEEEEEEEEEEEmfK..................",
    "...KfmmmmmmmmsssEEEEEEEEEEEEEEEEEEmfK...................",
    "...KfmmmmmmmsssEEEEEEEEEEEEEEEEEEmffK...................",
    "..KffmmmmmmsssEEEEEEEEEEEEEEEEEEmmfK....................",
    "..KffmmmmmmssEEEEEEEEEEEEEEEEEmmmfK.....................",
    "..KfmmmmmmssEEEEEEEEEEEEEEEEEmmmfK......................",
    ".KffmmmmmmsEEEEEEEEEEEEEEEEEmmmfK.......................",
    ".KffmmmmmsEEEEEEEEEEEEEEEEmmmmfK........................",
    ".KffmmmmmEEEEEEEEEEEEEEEEmmmffK.........................",
    "KffmmmmmEEEEEEEEEEEEEEEEmmmffK..........................",
    "KffmmmmEEEEEEEEEEEEEEEmmmmfKK...........................",
    ".KffmmmEEEEEEEEEEEEEEmmmffK.............................",
    ".KffffEEEEEEEEEEEEEmmmmffK..............................",
    "..KffffmEEEEEEEEEEmmmmffK...............................",
    "...KffffmmEEEEEEEmmmfffK................................",
    "....KfffffmmmEEmmmmfffK.................................",
    "....KffffffmmmmmmmfffK..................................",
    ".....KffffffmmmmfffKK...................................",
    "......KfffffffmfffK.....................................",
    "......KffffffffffK......................................",
    ".......KfffffKKKK.......................................",
    "........KKKKK..........................................."
  ] };
  const back = { x: -26, y: -28, rows: [
    "..................................KK.",
    "................................KKmmK",
    ".............................KKKmmmmK",
    "...........................KKmmrrmmK.",
    "........................KKKmmrrrmmmK.",
    "......................KKmmmrrrrmmmK..",
    "....................KKmmmrrrrrrmmmK..",
    "..................KKmmmrrrrrrrmmmK...",
    "................KKmmmrrrprrrpmmmmK...",
    "..............KKmmmrrrpprrrpmmmmK....",
    "............KKmmmrrrsppprpprmmmmK....",
    "...........KmmmmrrssppprprrmmmmK.....",
    "..........KmmmmrrspupprprrmmmmK......",
    ".........KmmmmrssuupprprrmmmmK.......",
    "........KmmmrsspuupppprrrmmmmK.......",
    "........KmmrspuuuppprprrmmmmK........",
    ".......KmmrspuuuupprprrmmmmK.........",
    "......KmmrsuuuuupppprrrmmmmK.........",
    ".....KmmrsuuuuupppprrrmmmmK..........",
    ".....KmrpsuuuuppppprrrmmmmK..........",
    "....KmmrsuuuuppppprrrrmmmK...........",
    "....KmrsuuuuuppppprrrmmmmK...........",
    "...KmmspuuuuppppprrrrmmmK............",
    "...KmppuuuupppppprrrrmmmK............",
    "..KmmpuuuuuppppprrrrmmmK.............",
    "..KmrpuuuupppppprrrrmmmK.............",
    ".KmmpuuuuuppppprrrrrmmK..............",
    ".KmmpuuuuppppprrrrrmmmK..............",
    ".KmmpuuuupppprrrrrrmmmK..............",
    ".KmrpuuuupppprrrrrrmmmK..............",
    ".KmrpuuuuppprrrrrrmmmK...............",
    ".KmrppuupppprrrrrrmmmK...............",
    ".KmpppuuppprrrrrrrmmK................",
    ".KmpppuuppprrrrrrmmmK................",
    "KmmpppuppprrrrrrrmmK.................",
    "KmmpppuppprrrrrrmmmK.................",
    "KmmpppppprrrrrrmmmK..................",
    "KmppppppprrrrrrmmK...................",
    "KmpppppprrrrrrmmmK...................",
    "KmppprrrrrrrrmmmK....................",
    "KmrrrrrrrrrrmmmmK....................",
    ".KmmrrrrrrrrmmmK.....................",
    "..KmmmrrrrrmmmK......................",
    "...KmmmmrrmmmK.......................",
    "...KmmmmmmmmK........................",
    "....KmmmmmKK.........................",
    ".....KmmmK...........................",
    "......KmK............................",
    ".......K............................."
  ] };
  const fold = { x: -17, y: -19, rows: [
    ".............................................K.",
    "...........................................KKfK",
    "..........................................KfffK",
    ".........................................KffmfK",
    ".......................................KKfmrmfK",
    "....................................KKKfmrrmffK",
    "...............................KKKKKffmrrrrmfK.",
    ".............................KKfffffmrrrrrmffK.",
    "..........................KKKffffmmrrrrrrmmffK.",
    ".......................KKKfffffmrrrrrrprrmmffK.",
    ".....................KKfffffmmpprrrrrprEmmffK..",
    "...................KKffffmmmppprrrrrprEmmmffK..",
    "..................KffffmmrpppprrrrrprErmmffK...",
    ".................KfffmmrppppprrrrrprErmmmffK...",
    "................KfffmrppppprrrrrrprrEmmmffK....",
    "..............KKffmrpppppprrrrrrprrEmmmmffK....",
    ".............KfffmppppspprrrrrrprrEmmmmffK.....",
    "............KfffrppppsprrrrrrrprrEmmmmfffK.....",
    "...........KffrrpppsssrrrrrrpprrEmmmmfffK......",
    "..........KffrppppsssrrrrrrprrrEmmmmmffK.......",
    "..........KfmppppsssrrrrrrprrEEmmmmmffK........",
    ".........KffppppssssrrrrpprrErmmmmmffK.........",
    ".........KfmppsssssrrrrprrrErmmmmmffK..........",
    "........KffppsssssrrrpprrrErmmmrmffK...........",
    "........KfmpssssssrrprrrrEmmmmrmfffK...........",
    ".......KffpssssssrrrrrrEEmmmmrffffK............",
    ".......KfmpsssssrtrrrrErmmmrrffffK.............",
    "......KffrsssssstrrrrErmmmrmffffK..............",
    "......KfmpsssssttrrrrrmmmrmffffK...............",
    ".....KffrsssssttrrrrmmmmrmffffK................",
    ".....KfmpssstttrrrrmmmrrmffffK.................",
    "....KffrsssttttrrrmmmrmffffKK..................",
    "....KfmsssttttrrmmmrrmfffKK....................",
    "...KffrssttttrrmmmrmmfffK......................",
    "...KfmssttttrrmmrrmmffKK.......................",
    "..KffrssttttmmmrmmffKK.........................",
    "..KfmssttttmmmmmmffK...........................",
    ".KffrsstttmmmmmmfKK............................",
    ".KfmsstttmmmmmfKK..............................",
    "KffmmmtmmmmmffK................................",
    ".KffmtmmmmffKK.................................",
    "..KfmmmmffKK...................................",
    "..KfmmffKK.....................................",
    "...KffKK.......................................",
    "....KK........................................."
  ] };
  const base = { x: -31, y: -15, rows: [
    "..................................K..",
    "................................KKHK.",
    "..............................KKHHK..",
    "............................KKHuHK...",
    "..........................KKHHuuHK...",
    "..............K..........KHHuuuHK....",
    ".............KHK........KHHuuuuK.....",
    "............KHHK.......KHHuuIuHK.....",
    "...........KHHHK......KHHuupIuK......",
    "..........KHHuHK.....KHHupppuHK......",
    "..........KHuuHK.....KuupppIuHK......",
    ".........KHuuuHK....KuuppppuHK.......",
    ".........KuuuuHK...KuuppppIuHK.......",
    "........KHuuuuHK..KHupppppuHHK.......",
    "........KuuuuuHK..KuuppppIuHK........",
    ".......KHuuuuuHK.KHupppppIuHK........",
    ".......KuuuuuIHK.KHpppppIuHK.........",
    "......KHuuuuIIHHKKppppppIuHK.........",
    "......KuuuuuIIHHHHpppppIuHK..........",
    ".....KHuuuuIIIHHHppppppIuHK..........",
    ".....KuuuuIIIIHHHpppppIuHK...........",
    "....KHuuuIIIIIuHHppppFIuHK...........",
    "....KHuuuIIIFIuuuppFFIuHK............",
    "....KHuuIIIFFIuuppFFFIuHK............",
    "....KuuIIIFFFIuupFFFIuHK.............",
    "...KHuuIIFFFFIIFFFFIIHK...........KK.",
    "...KHuIIIFFFIIFFFFFIuHK.........KKHHK",
    "...KHuIIFFFFFFFFFFIuHK........KKHHHK.",
    "...KHuIIFFFFFFFFFFIHHK......KKHHHHK..",
    "...KHuIIFFFFFFFFFIuHK..KKKKKHHHuuK...",
    "...KuIIFFFFFFFFuIIHHKKKHHHHHHIIuHK...",
    "..KHHHHFFFFFFFuFIHHHHHHHHIIIIIuHK....",
    ".KTTTTTHHFFFFuFIuHHHHHIIIIIIuHHK.....",
    "KTFFFIITHHFFuFIIuHHHIIIIIIIuHHK......",
    "KTFFFFFIITHFFFIuuuIIIIIIIuuHHK.......",
    "KTFFFuFFIIHHFIuuIIIIIIIIuHHKK........",
    "KTIFFFuFIITHHIIIIIIIIIuuHKK..........",
    "KTIFFFFuFIITHIIIIIIIuuuKK............",
    ".KTIFFFFuIITHIIIIIuuuKK..............",
    "..KIIIFFFIITHHIIuuuKK................",
    "..KTIIIIIIITHHuuHKK..................",
    "...KKTIIIIITHuHKK....................",
    ".....KTTTTTHHKK......................",
    "......KKHHHKK........................",
    "........KKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 41, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    paint(core);
    const wave=Math.sin(t*Math.PI/30),out=pulse(t,4,16,21,34);
    turn(back,-16,9,-.116*out*180/Math.PI,0,0,true);
    turn(fold,-12,16,.12*pulse(t,11,23,27,42)*180/Math.PI,0,0,true);
    bend(base,(_,y)=>Math.max(0,12-y)*wave*.05);
    return canvas;
  };
})();
return myoga_iso;
},
function(){
const kingoyster_iso = (() => {
  // エリンギ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", O: "#d68e53", H: "#683822",
    w: "#edd0a3", y: "#b97d5c", T: "#cd9058", F: "#fffbeb",
    I: "#fff1cd", J: "#94562e"
  };
  const stem = { x: -21, y: -15, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKK..",
    "............KwwwIIIIIIIIIwwwwwyyyyK.",
    "...........KwwwwIIIIIIIIIIwwwwyyyyK.",
    "...........KwwwIIIIIIIIIIIwwwwwyyyyK",
    "...........KwwwIIIIIIIIIIIIwwwwyyyyK",
    "...........KwwIIIIIIIIIIIIIwwwwyyyyK",
    "...........KwwIIIIIIIIIIIIIIwwwyyyyK",
    "...........KwIIIIIIIIIIIIIIIwwwwyyyK",
    "...........KwIIIIwIIIIIIIIIIwwwwyyyK",
    "..........KwIIIIIwIIIIIIIIIIIwwwyyyK",
    "..........KIIIIIIwIFFFIIIIIIIwwwyyyK",
    "..........KIIIIWIwFFFFFIIIIIIwwwwyyK",
    ".........KIIIIIWwFFFFFFFIIIIIwwwwyyK",
    ".........KIIIIIWwFFFFFFFIIIIIIwwwyyK",
    ".........KIIIIWFwFFFFIFFFwIIIIwwwyyK",
    "........KIIIIFWFwFFFFIFFFwIIIIwwwwyK",
    "........KIIIIFWFwFFFIFFFFwIIIIwwwwyK",
    "........KIIIIFWwFFFFIFFFFwIIIIwwwwyK",
    ".......KIIIIFWFwFFFFIFFFFwIIIIwwwyyK",
    ".......KIIIIFWFwFFFFIFFFIwIIIIwwwyyK",
    "......KIIIIIWFwFFFFIFFFFIwIIIIwwwyyK",
    "......KIIIIFWFwFFFFIFFFFIwIIIIwwwyyK",
    ".....KIIIIIWFFFFFFFFFFFFIwIIIIwwwyyK",
    ".....KIIIIIWFFFFFFIFFFFFIwIIIIwwwyyK",
    "....KIIIIIFWFFFFFFIFFFFIIwIIIwIwwyyK",
    "....KIIIIIFWFFFFFIFFFFFIIwIIIwIwwyyK",
    "...KIIIIIIFWFFFFFIFFFFFIIIwIIwIwwyyK",
    "...KIIIIFIWFFFFFIFFFFFFIIIwIIwIwwyyK",
    "..KIIIIIFIWFFFFFIFFFFFFIIIwIIwIwwyyK",
    ".KIIIIIFIFWFFFFFIFFFFFIIIIIIIwIwwyyK",
    ".KIIIIIFIFWFFFFFIFFFFFIIIIIIIwwIwyyK",
    "KIIIIIIFIFFFFFFFIFFFFFIIIIIIIwwIwyyK",
    "KIIIIIFFFFFFFFFFIFFFFFIIIIIIIwwIwyyK",
    "KIIIIIFFFFFFFFFFFFFFFFIIIIIIIwwwwyyK",
    "KIIIIIIFFFFFFFFFFFFFFIIIIIIIwwwwyyyK",
    "KIIIIIIIFFFFFFFFFFFIIIIIIIIwwwwyyyyK",
    "KIIIIIIIIIIFFFFFFIIIIIIIIIwwwyyyyyK.",
    "KwIIIIIIIwIIIIIIIIIIIIIIIwwwywyyyyK.",
    ".KwIIIIIIIwwIIIIIIIIIIIIwwwwwyyyyK..",
    "..KwwIIIIIIIwwwIIIIIIIIwwwwwyyyyK...",
    "...KwwIIIIIIIIIwwwwIIIwwwwwyyyyK....",
    "....KwwwIIIIIIIIIIIIwwwwwyyyyKK.....",
    ".....KKwwwwIIIIIIIIwwwwyyyyKK.......",
    ".......KKKKwwwIIIIwwwyyKKKK.........",
    "...........KKKKKKKKKKKK............."
  ] };
  const cap = { x: -24, y: -29, rows: [
    "....................HHJJJJJHHH.......................",
    "..............HHJJJJTTTTTTTJJJJJJHHHH................",
    "............HJTOOOOwwwwwOOOOTTTTTJJJJHH..............",
    ".........HHJOOOwwwwwwwwwwwOOwwOOTTTTJJJHHH...........",
    ".......HHJTOwwwFFFIIwwwwwwwOOOwwwOTTTTJJJJHH.........",
    "......HHTTOwFFFFFFFIwwwwwwwOOOOOOwwwTTTTJJJJHH.......",
    ".....HTTTwIIIFFFIIIwwwwwwwOOOOOOOOOOwwTTTTJJJJH......",
    "....JTTTwIIIIIIIIwwwwwwwOOOOOOOOOOOOOOwwTTTTJJJH.....",
    "...JJTTTwIIIIIwwwwwwwwwOOOOOOOOOOOOOOOOTwTTTTJJJH....",
    "..JJTTTwTwwwwwwwwwwwOOOOOOOOOOOOOOOOOOOTTTTTTTJJJH...",
    ".HJTTTwTTTTwwwwwOOOOOOOOOOOOOOOOOOOJOOOTTTTTTTTJJJH..",
    ".JTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOJOOOJJOTTTTTTTTTJJJ..",
    "HJTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOTTTTTTTTTTJJJH.",
    "JTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOTTTTTTTTTTTTJJH.",
    "HJJOOOOOOJJJTTTTTTTTTOOOOOOOOOOOOOTTTTTTTTTTTTTTTJJJH",
    ".JJJJJJJJJJJJJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJH",
    ".HJJJJJJJJJJJJJJJJJJJJJJJJJJTTTTTTTTTTTTTTTTTTTJJJJJH",
    "..HHHHHHHHJJJJJJJJJJJJJJJJJJJJJTTTTJJJJJTTTTTJJJJJJJH",
    "...HHHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHH",
    "....wwwFFFFFHHHHHHHHHHHHHHHHHHHJJJJJJJJJJJJJJJJJJJHH.",
    ".....wwwyyywwFFFHHHHHHHHHHHHHHHHHHHJJJJJJHHHHHJJJHHH.",
    ".......wwwwyyyywFFFFwFwFFFwFwHHHHHHHHHHHHHHHHHHHHHH..",
    ".........wwwFFwyyFFwFFwFFFwFwwFFwHHHHHHwwwwwFHHHHw...",
    "...........wwwwFFyywFFwFFFwFFwFFwFFFwwwwwwwFFFFFw....",
    "..............wwwwwyFFwFFFwFFwwFFwFFFFwFFFFFFFw......",
    ".................HwwwwwFFFwFFwwFFFwFFFFFFFww.........",
    "......................HwwwwwwwwwwwwwwwwwH............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 42, 1, 1);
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
    const t = frame % 56;
    const rise=pulse(t,4,17,25,40);
    stretch(stem,0,25,1-.04*rise,1+.11*rise);
    const spring=pulse(t,9,22,28,45);
    for(const edge of [true,false]){
      each(cap,(x,y,c)=>{
        const v=y-Math.round(4*rise-4*(rise-spring)*((x-2)/26)**2);
        const seam=y>-9&&Math.abs(x-1)<=11;
        if(edge)disc(seam?"y":"K",x,v,1);
        else dot(x,v,c);
      });
    }
    return canvas;
  };
})();
return kingoyster_iso;
},
function(){
const almond_iso = (() => {
  // アーモンド　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", G: "#ffb257", O: "#ca6225", H: "#612722",
    T: "#ef8d3a", I: "#ffd488", J: "#973f1c"
  };
  const nut = { x: -32, y: -22, rows: [
    ".........................................KKKKKKKKKKKKKKKKKKKKK.",
    ".....................................KKKKOOOOOOOOOOOJJHHOTTTOOK",
    ".................................KKKKOOOOOOOOOOOOOHHHTTTTTTOOJK",
    "..............................KKKOOOOOOOOOOOOOOHHTTTTTTTTOOOJHK",
    "...........................KKKOOTTTTTTTOOOOOOOGGGTTTTTTOOOOJHHK",
    ".........................KKOTTTTTTTTTTTTOOOGGGTTTTTTTOOOOOOJHK.",
    "......................KKKTTTTTTTTTTTTTTTTGGTTTTTTTTOOOOOOOJHHK.",
    "....................KKOTTTTTTTTTTTTTTTTGGOOTOTTTTOOOOOOOOJHHHK.",
    "..................KKOTTTTTTTTTTTTTTTTTTTOOOOTTTOOOOOOOOOJOHHHK.",
    "................KKOTTTTTTTTTTTTTTTTTTTTTOOOTTOOOOOOOJOOOOHHHK..",
    "...............KOTTTTTTTOOTTTTTTTTTOOTGGOOOOOOOOOOOJTOOHHHHHK..",
    ".............KKOTTTTTTOOTTTGGTTTTOOGGGTOOOOOOOOJOOTJHHHHHHHHK..",
    "............KOOTTTTTOOTTGGGTTTOOOGGTTOOOOOOOOJJOTTJJJHHHHHHK...",
    "...........KOTTTTTOOTTGGTTTTOOTTGTTTOOOOOOOJJOTTJJJJJHHHHHHK...",
    "..........KOOTTTTOTTGGTTTTTOOTTGTTTOTOOOOOJOOTOJJJJJJHHHHHK....",
    "........KKOOTTTOOTTGTITTTOOTTGGTTTOTOOOOOJOOTOJJJJJJJHHHHHK....",
    ".......KOOOTTTOTTGGIITTOOOTTGTTTTOTOOOOOJOOTOOJJJJJJHHHHHHK....",
    "......KOOOOTTOTTGTITTOOOOTTGTTTTOTOOOOOJOOTOOJJJJJHHHHHHHK.....",
    "......KOOOOOOTGGIITOOOOTJTGTTTOOTOOOOOJOOTOOJJJJJHJHHHHHK......",
    ".....KOOOOOTTGTIITOOOTJJTTTTTOTTOOOOOJOOTOJJJJJJHJHHHHHHK......",
    "....KOOOOOOTGIITTOOTTJTTTTTTOTTOOOOOJOOTJJJJJJJJHHHHHHHK.......",
    "...KOOOOOOOGITTTOGGJJTTTTTOOTOOOOOJJOOTJJOJJOJJHHHHHHHHK.......",
    "...KOOOOOOGIOTGGGTJTTTTTGOOOOOOOJJOOTTJOOJJOJJHJHHHHHHK........",
    "..KOOOOOOOIOOGOTTJTTTTGGOOOOOOOJOOTTJJOOJJOJJHJHHHHHHHK........",
    "..KOOOOOOGOOGOOJJOOOGGOOOOOOOOJOOTOOOOOJJOJJJHHJHHHHHK.........",
    ".KJOOOOOGOOGOOJOOOOGOOOOOOOOOJOTTOOOOOJOOJJJHHJHHHHHK..........",
    ".KJOOOOGOOGOOJOOOOGOOOOOOOOJJOTOOOOOOOOJJJJHJJHHHHHHK..........",
    ".KJOOOOOOOGOOJOOOGOOOOOOOOJOOTOOOOOOOJJJJHHJJHHHHHHK...........",
    ".KJOOOOOOGOOJOOOGOOOOOOOOJOTTOOOOOOJJJJHHJJJHHHHHHK............",
    "KJJOOOOOGOOOJOGGOOOOOOOJJOTOOOOOOOHJJHHJJJJHHHHHHHK............",
    "KJJOOOOGOOOJOGOOOOOOOJJOOTOOOOOJOHJJHJJJJJHHHHHHHK.............",
    "KJJJOOGOOOJOGOOOOOOJJOOTTOOOOJJOJHJHJJJJJHHHHHHHK..............",
    "KJJJJOOOOJOGOOOOOJJOOTTOOOOJJJOJHJHJJJJJHHHHHHHK...............",
    "KJJJJJOOJOOOOOOOJOOTTOOOOJJJJOHHJHJJJJJHHHHHHHHK...............",
    "KJJJJJJJOOOOOOOJOOTOOJJJJJJOHHJHHJJJJHHHHHHHHHK................",
    "KJJJJJJJJJJJJJJOJTJJJJJTJJHHJHHJJJJJHHHHHHHHHK.................",
    ".KJJJJJJJJJJJJJTTJJJJTTJOHJHHJJJJJJHHHHHHHHHK..................",
    ".KJJJJJJJJJJJJTJJJJTTJOHHJHJJJJJJHHHHHHHHHHK...................",
    ".KHJJJJJJJJJTTJJJJTJJOHJJHJJJJJJHHHHHHHHHHK....................",
    "..KJJJJJJJJTJJJJJJJJHHJHHJJJJJHHHHHHHHHHHK.....................",
    "..KHJJJJJJJJJJJJJHHHJJHJJJJHHHHHHHHHHHHHK......................",
    "...KHHJJJJJJJJJHHJJHHHJJHHHHHHHHHHHHHHHK.......................",
    "...KHHHHJJJJJJHHHHHJJHHHHHHHHHHHHHHHHHK........................",
    "....KHHHHHHHHHJJJHHHHHHHHHHHHHHHHHHHHK.........................",
    ".....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK..........................",
    "......KHHHHHHHHHHHHHHHHHHHHHHHHHHHK............................",
    ".......KHHHHHHHHHHHHHHHHHHHHHHHHKK.............................",
    "........KKHHHHHHHHHHHHHHHHHHHHKK...............................",
    "..........KKKKKKKKKKKKKKKKKKKK................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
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
    const t = frame % 58;
    const tip=pulse(t,3,16,17,34);
    const angle=-.143*tip+.039*pulse(t,34,39,40,48);
    turn(nut,-10,17,angle*180/Math.PI,Math.round(tip),-Math.round(1.5*tip),true);
    if(t>11&&t<=30){
      const x=-16+Math.round((t-12)*1.18);
      const y=Math.round(-1-(t-12)*.94);
      stroke(x,y,x+3,y-3,1,"I");
    }
    return canvas;
  };
})();
return almond_iso;
},
function(){
const cashew_iso = (() => {
  // カシューナッツ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", G: "#f5bc5c", H: "#8c4528",
    w: "#fff8dc", T: "#efad5b", F: "#fff2c7", I: "#ffdc8d",
    J: "#bd6f35"
  };
  const kernel = { x: -29, y: -30, rows: [
    ".......................KKKKKKKKKKKKKK...................",
    "...................KKKKIIIIIIIIIIIIIIKKKK...............",
    "................KKKIIIIIIIIIIIIIIIIIIIIITKK.............",
    "..............KKIIIIIIIIIIIIIIIIIIIIIIIIIITKK...........",
    "............KKIIIIIIFFFFFFFIIIIIIIIIIIIIIIITTKK.........",
    "...........KIIIFFFFFFFFFFFFFIIIIIIIIIIIIIIIIITTK........",
    "..........KIIFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIITKK......",
    ".........KIIFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIITJK.....",
    "........KIIIFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIITTJK....",
    "........KIIFFFFwwFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIITTK....",
    ".......KIIFFFwwwwFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIITITTK...",
    "......KIIFFFwwwwwFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIITTTK..",
    ".....KIIFFFwwwwwFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIITTJK.",
    ".....KIFFFwwwwwFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIITTTJK",
    "....KIIFFwwwwwFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIITTJK",
    "...KIIFFwwwwwFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIITTTJK",
    "...KIIFFwwwwFFFFFFFFFFFIIIIITTTTTTTTTTTIIIIIIIIIIITTTJJK",
    "...KIIFFwwFFFFFFFFFFFFIITTTTIITTTTTTTTTTTTIIIIIIIITTTJJK",
    "..KIIIFFFFFFFFFFFFFFFFTTIIIITTTTTTTTTTTTTTTTIIIIITTTTJJK",
    "..KIIIFFFFFFFFFFFFFFFTIIIIITTTTTTTTTTTTTTTTTTTTTTTTGJJHK",
    "..KIIIFFFFFFFFFFFFFFTIIIIITTTTTTTTTJJTTTTTTTTTTTTTGJJJHK",
    ".KIIIFFFFFFFFFFFFFFTIIIIITTTTTJJJJJJJJJJJTTGGGTTTGJJJHHK",
    ".KIIIFFFFFFFFFFFFITIIIIIITTTJJJJJJJJJJJJJJTTTTGGGJJJHHK.",
    ".KIIIFwwFFFFFFFFITIIIIIITTTTJJJHHHHHHHHHJJJJTJJJJJJHHK..",
    ".KIIIwwwFFFFFFIITIIIIIIITTTJJHHKKKKKKKKKHJJJJJJJJHHHK...",
    "KIIIFwwwFFFFFFIITIIIIIIITTTJJHK.........KKHHHHHHHHHK....",
    "KIIIFwwwFFFFFFITIIIIIIIITTTJJK............KKKKKKKKK.....",
    "KIIIIwwFFFFFFIITIIIIIIITTTTJJK..........................",
    "KIIIIIIFFFFFIIGTIIIIIIITTTTJHK..........................",
    "KIIIIIIIIIIIIIGTIIIIIIITTTJJK...........................",
    "KIIIIIIIIIIIIIGIIIIIIIIITTTJK...........................",
    "KTIIIIIIIIIIIIGIIIIIIIIITTTJK...........................",
    ".KIIIIIIIIIIIIGIIIIIIIIITTTJK...........................",
    ".KIIIIIIIIIIIIIGIIIIIIIITTTJK...........................",
    ".KIIIIIIIIIIIIIGIIIIIIIIITTTJK..........................",
    ".KIIIIIIIIIIIIIIGIIIIIIIIITTJK..........................",
    ".KTIIIIIIIIIIIIIGIIIIIIIIITTTK.................KKKKKK...",
    "..KIIIIIIIIIIIIIIIIIIIIIIITTTTKK..............KTIIIITK..",
    "..KIIIIIIIIIIIIIIIIIIIIIIITIITITKK..........KKIIIITITTK.",
    "..KTIIIIIIIIIIIIIIIIIIIIIIIIIIIITTKKKKKKKKKKIIIIITITTTJK",
    "...KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITIIITTJK",
    "...KTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITIIITJTJK",
    "....KTIIIIIIIIIIIIIFIIIIIIIIIIIIIIIIIIIIIIIIIIIIGITTJJJK",
    "....KTTIIIIIIIIIIIIIFIIIIIIIIIIIIIIIIIIIIIIIIIGGIITJJJHK",
    ".....KTIIIIIIIIIIIIIIFFIIIIIIIIIIIIIIIIIIIIIGGIIITTJJHHK",
    ".....KTTIIIIIIIIIIIIIIIFIIIIIIIIIIIIIIIIIIGGIIIITTJJJHK.",
    "......KTTIIIIIIIIIIIIIIIFFIIIIIIIIIIIIIGGGIIIIITTJJJHK..",
    ".......KTIIIIIIIIIIIIIIIIIFFIIIIIIIGGGGIIIIIIITTJTJJHK..",
    ".......KTTIIIIIIIIIIIIIIIIIIFFFIIGGIIIIIIIIITTTJTJJHK...",
    "........KTTTTTIIIIIIIIIIIIIIIIIFFFFFFFFFIIITTTTTJJHHK...",
    ".........KTTTTTTTIIIIIIIIIIIIIIIIIIIIIIIITTTTTJJJHHK....",
    "..........KJTTTTTTTTIIIIIIIIIIIIIIIIIIIITTTTTJJJHHK.....",
    "...........KJJTTTTTTTTTTIIIIIIIIIIITTTTTTTTTJJJHHK......",
    "............KKJJTTTTTTTTTTTTIIITTTTTTTTTTTTJJJHHK.......",
    "..............KJJJTTTTTTTTTTTTTTTTTTTTTTTJJJJHHK........",
    "...............KKJJJJJTTTTTTTTTTTTTTTTJJJJJHHHK.........",
    ".................KKJJJJJJJTTTTTTJJJJJJJJJJHHKK..........",
    "...................KKKHJJJJJJJJJJJJJJJHHHHHK............",
    "......................KKKHJJJJJJHHHHHHHHKKK.............",
    ".........................KKKHHHHHKKKKKKK................",
    "............................KKKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    const t = frame % 52;
    const sway=.088*Math.sin(t*Math.PI/26),angle=-.34+sway;
    turn(kernel,0,0,angle*180/Math.PI,Math.round(12*sway),0,true);
    const shineAt=pulse(t,5,18,20,35);
    if(shineAt){
      const a=3.19+1.1*shineAt+angle;
      const x=Math.round(16*Math.cos(a)+13*sway);
      const y=Math.round(18*Math.sin(a));
      shine(x,y,t<10?1:2);
    }
    return canvas;
  };
})();
return cashew_iso;
},
function(){
const prune_iso = (() => {
  // プルーン　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211225", D: "#29152b", B: "#633851", W: "#f6c3da",
    i: "#dd91b3", h: "#a45384", g: "#77385f", f: "#542348"
  };
  const plum = { x: -29, y: -29, rows: [
    "...........................................KKK.............",
    ".........................................KKDDDKK...........",
    ".........................KKKKKKKKKK....KKDDDDDDDKK.........",
    ".......................KKDDDDDDDDDDKKKKDDDDDDDDDDDK........",
    ".....................KKDDDDDDDDDDDDDDDDDDffffffffDDKK......",
    "...................KKDDDDDDggggfDDDDDDDDffffffffffDDDK.....",
    "..................KDDDDgffffffgggfffDDfffffhhffffffDDDK....",
    ".................KDDggffgfggggfggggffDffffhgghhhffDfDDDK...",
    ".................KDDggghhihhggfgggffDffffhgggggghgDffDDK...",
    "................KDDggghiifgggggggffDffffhggggggghgDfffDK...",
    "...............KDDDghiigfgghgggggfDfffghgggggggfgDffffDK...",
    "...............KDDghgiggfghgggggfDfffgggghggggfggDgfffDDK..",
    ".............KKDDfghgiggfhgggggfDfffggghhggggfgggDgfffDDK..",
    "............KDDDDggiWhhhhgggggffDfffghhggigfBgggDggfffDDK..",
    "..........KKDDDDfgiWihggggggggfDfffghggiigfgBgDDgggfDfDDK..",
    "........KKDDDDDfggiiihgggggggffDfffghiiggfggBDggggDDffDDK..",
    ".......KDDDDDfffggiiiggggggggffDffghhigggfgBggggDDffffDDDK.",
    "......KDDDDfffggggiihggDDDggfffDffhhhgggfgBgggDDfffffDDDDK.",
    ".....KDDDffffgggghgfhgghggggffDffghhhgggfBgggDgfffBfffDDDDK",
    ".....KDDffffgggggigfghhgDggfffDffghWhgggfggggDfffBffffDDDDK",
    "....KDDDffggggggiggfggggDgffDDffgihhgggfggggDffffBfffffDDDK",
    "...KDDDffggggghhigfgggDDfffDDffhiggggggfgggDffffBffffffDDK.",
    "...KDDfffgghiiiigfgggDgffDDDfhhggggggffggffDfffBfffffffDDK.",
    "..KDDDffgghiggggfgggggfDDfDfhggggggffggffDDffBBffffffffDDK.",
    "..KDDfffggiWWggfggggDDDfffDhgggggffggffDDffBBffffDffffffDK.",
    "..KDDffgghWggffggggDfffffDhggggggfgffDDfffBffffffDffDfffK..",
    "..KDDffggiWgfggggDDffffgghggggggfgffDffifBffffffDfDDfffDK..",
    "..KDDfggiWggfgggDgfffggghDggggggfgffDffifBgggfffDDfffffDK..",
    "..KDffgghgggfgggDgffghhhDgggggggfffDffigBggggfDDffffffDDK..",
    "..KDfgghgggfgggDgghWiiggDggggggffffDggiBgggggDDhffffffDDDK.",
    "..KDfgghgggfgggDgWWiggggggggggffffDggiBggggDDhhffffffDDDDK.",
    "..KDgghffggfgggDhigggggDgggffffffgDgigBggggghfffgggfffDDDK.",
    ".KDDgghfgffgggDhiggDDDDDgffgfffDDDiigBgggggDfgggfBfffffDK..",
    ".KDDggfgfggggghiggDggggffggfDDDggigBBgggggDfgffBBfffffDDK..",
    ".KDDghfgfgggghgggDggggfgggffDfggigBggggggfDfgfBffffffDDK...",
    "KDDDgfggfggggDggDggggfggggffDggiBBggggggfDfgfBfffffDDDDK...",
    "KDDfgfggfgggDfgDgggggfggffffDgiBggggggfDDffgBfffffDDDDK....",
    "KDDfgggfgggDfggDggggggfffffDDigBgggggggggggBfffffDDDDK.....",
    ".KDffggfggDifggDgggggffffDDfggBggggfDDfffffBfffDDDDDK......",
    ".KDffggfgDfifggDggggfffDDfDDDgBgffDDffffffBffffDDDDK.......",
    "..KDfggggDihfggDgggffffDffDfffBffDffffffBBffffDDDDDK.......",
    "..KDDggggDfhgggDggffffDfffDffBfffDfffBBBffBfDDfDDDDK.......",
    "...KDggggDfhgggDggffffDffDfffBffDfffBfffffBDffDDDDK........",
    "...KDgggfDfhggDffgfffDfffDffBfffDffBfffffDBfffDDDDK........",
    "...KDgggDfhfggDffgffDDDDDDfBfffDfffBfffffBffffDDDDK........",
    "...KDDggDhfggDfggfDDfgffffBfffDfffBfffffBBffffDDDK.........",
    "...KDDgfDffgfggffDffgffffBfffDfffBffffBBDfffDDDKK..........",
    "...KDDgDDfffgffffffgfffBBfffDffBBfffBBDDDDDDDKK............",
    "....KDDDffggDffffggffBBffffDffBfffBBDDDDDDDKK..............",
    ".....KDDDffDgggggffBBfffffDffBffBBDDDDDDDDDK...............",
    ".....KDDDDDDffffffffffffDDfBBfDDDDDDDDDDDDK................",
    "......KDDDDfDDDDffffDBBBBBBfDDDDDDDDDDDDDK.................",
    ".......KDDDDDfffDDDDffffffDDDDDDDDDDDDKKK..................",
    "........KDDDDDDDDfffffffDDDDDDDDDKKKKK.....................",
    ".........KDDDDDDDDDDDDDDDDDDDDKKK..........................",
    "..........KKDDDDDDDDDDDDDDDDKK.............................",
    "............KDDDDDDDDDDDDDKK...............................",
    ".............KKKKKDDDDDDKK.................................",
    "..................KKKKKK..................................."
  ] };
  const groove = { x: -14, y: -15, rows: [
    ".................DfD",
    ".................DfD",
    "................DfDD",
    "................DfDD",
    "...............DDfD.",
    "...............DfDD.",
    "..............DDfD..",
    ".............DDfDD..",
    "............DDfDD...",
    "...........DDfDD....",
    "..........DDfDD.....",
    "..........DDfD......",
    ".........DDfD.D.....",
    ".........DDfD.D.....",
    ".........DfD.D......",
    "........DDfD.D......",
    "........DfDDD.......",
    ".......DDfD.D.......",
    "......DDfDDD........",
    ".....DDfDDDD........",
    "....DDfDDD..........",
    "...DffDD............",
    "..DfDDD.............",
    "..fDDD..............",
    ".DfDD...............",
    ".DfDD...............",
    "DDfD................",
    "DfDD................",
    "DfD.................",
    "DfD................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const t = frame % 50;
    const squeeze=pulse(t,5,15,22,32);
    const squash=1-.096*squeeze;
    stretch(plum,0,15,1+.066*squeeze,squash);
    if(squeeze>.1)stretch(groove,0,15,1+squeeze*.34,squash);
    if(squeeze>.48)line("i",-11,2,-9,2);
    return canvas;
  };
})();
return prune_iso;
},
function(){
const kombu_iso = (() => {
  // 昆布　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1a2a", V: "#133732", N: "#205442", U: "#387d48",
    L: "#86ac50"
  };
  const kelp = { x: -28, y: -30, rows: [
    ".................VVV..............NNN......................",
    "................NVVVVVVV.........NNNNN..............V......",
    "...............NNVVVVVVNNN.......NNNNNN...........VVVVN....",
    "...............NNNNNNVVNNNNN....NNLUUNVN........VVVVVNNN...",
    "..............NNUNNNNNNUUNNNNNNUULUUUNNNNNNNNNNVVVVNNNNN...",
    ".......VV....NNUUNNNNNUUUUUNNNNULLUUUNUNNNNNNNVVVVNNNNUVV..",
    "......VVVVNNNNUUUNNNNNUUUUUUNNULLUUUNNUUNNNNNNNNNNNNNNVVVVV",
    ".....VVVVNNNNNUUNNNNNNUUUUUUULLLLUUNNUUUUUUUUNNNNNNNNNVVVVV",
    "....VVVNNUNNNUUUNNNNNUUUUUUUULLLNNNNNUUUUUUUNNNNNNNNNVVVVVV",
    "...VVVNNUUUUUUUNNNLNNUUUUUUNLLLNNNNNUUUUUUUUNNNNNNNNVVVVVVV",
    "...VVVNNUUUUUUUNNNNLNUUUUNNLLLLNNNNNUUUUUUUNNNVVNNNNVVVVVV.",
    "..VVVVNUUUUUUUNNNNNLNUUUNNNLLLNNNNNUUUUUUUNNNVVVNNNVVVVV...",
    ".VVVVNNUUUUUUUNNNNNNLLUUNNLLLLNNNNNUUUUUUUNNNVVVNNVVVV.....",
    "VVNNNNNUUUUUUUNNNNNNNNLLNNLLLNNNNNUUUUUUUNNNVVVVVNNNN......",
    "VNNNVNUUUUUUUUNNNNNNNNNNNNLLLNNNNNUUUUUUUNNNVVVVVNNN.......",
    "NNNNVNUUUUUUUUNNNNNNNNNNNLLLLNNNNUUUUUUUNNNVVVVVVNN........",
    "NNNNVNUUUUUUUUNNNNNNNNNNNLLLNNNNNUUUUUUUNNNVVVVVNNN........",
    ".NNNVNUUUUUUUUNNNNNNNNNNNLLLNNNNNUUUUUUUNNVVVVVVNNNN.......",
    "..VVVNUUUUUUUUNNNVVNNNNNNLLLNNNNNUUUUUUUNNVVVVVVVVVV.......",
    "...VVNUUUUUUUUNNNVVVNNNNNLLLNNNUNUUUUUUUNNVVVVVVVVVVV......",
    "...VVNUUUUUUUUNNNVVLNNNNNLLLNNNUUUUUUUUUNNVVVVVVVVVVVV.....",
    "...VVNUUUUUUUUNNNVVLVNUNNUUUNNNUUUUUUUUUNNVVVVVVVVVVVV.....",
    "..VVVNNUUUUUUUUNNVLVVVUUUUUUNNNUUUUUUUUNNNVVVVVVVVVVVV.....",
    ".VVVVNNUUUUUUUUNNVLVVVUUUUUUUUUUNUUUUUUNNNVVVVVVVVVVV......",
    ".VVVVVNNUUUUUUUNNVVLVVVUUUUUUUUUNUUUUUUNNNVVVVVVVVVV.......",
    ".VVVVVNNUUUUUUUUNNVLVVVUUUUUUUUNUUUUUUUNNNVVVVVVVVV........",
    ".VVVVVVNNUUUUUUUNNVVVVVUUUUUUUUUUUUUUUUNNNVVVVVVVV.........",
    "..VVVVVVNUUUUUUUUNNVVVVVUULLLUUUUUUUUUUNNNVVVVVVV..........",
    "...NNNNNNNUUUUUUUNNVVVVVUULLLUUUUUUUUUUNNNVVVVVN...........",
    ".....NNNNNNUUUUUUUNNVVVVUUULLLUUUUUUUUUNNNVVVVVN...........",
    ".......NNNNUUUUUUUNNVVVVVUULLLUUUUUUUUUUNNVVVVVNN..........",
    ".........NNNUUUUUUUNNVVVVUULLLUUUUUUUUUUNNVVVVVNN..........",
    "..........NNNUUUUUUNNVVVVVUULLLUUUUNUUUUNNNVVVVNNN.........",
    "...........VNUUUUUUUNNVVVVUULLLUUUUNNUUUNNNVVVVVVVV........",
    "............VNUUUUUUNNVVVVUULLLUUUUNNNUUNNNVVVVVVVVV.......",
    "............VNNUUUUUNNNVVVVULLLLUUUNNNNUNNNVVVVVVVVV.......",
    "...........VVVNUUUUUNNNNVVVUUULLUUUNNNNUNNNVVVVVVVVV.......",
    "...........VVVUNUNUUUNNNVVVUUULLUUUUNNNNNNNVVVVVVVVV.......",
    "...........VVVVUUNNUUNNNNVVVULULNNUUNNNNNNNVVVVVVV.........",
    "...........VVVVVNUNNUUNNNVVVULULNNUNNNNNNNNVVVVVV..........",
    "...........VVVVVUUNNNUNNNNVVNLLUNNUNNNNVNNNVVVV............",
    "............VVVVVNNNNNNNNNVVNLLUNNUNNNNVNNNVVV.............",
    ".............VVVVUUNNNNNNNVVNLLLUUUNNNNNNNNV...............",
    "...............NNUNNNNNNNNNVNLLLUUUNNNVNNNV................",
    "................NNUNNNNNNNNVNLLLUUNNVNVNNNN................",
    "..................UUNNNNNNNNLLLUUUNVNVNNNNN................",
    "...................UNNNNNNNNLLLUUNNVVNNNNNN................",
    "...................UNNNNNNNNUUUUUNVNVNNNNNN................",
    "...................UNNNNNNNUUUUUNVVVNNNVVVV................",
    "..................VNNNVNUNNUUUUUNVVNNNVVVV.................",
    ".................VVNNNVNUNUUUUUNVVNNNVVVV..................",
    "................VVVNNVNNUNUUUUNVVNUVVVVV...................",
    "................VVVNNNNUUUUUUNVVNUVVVV.....................",
    "...............VVVVNNNNUUUUUNVVNUVV........................",
    "...............VVVVNNNUUUUUUNVNUV..........................",
    "................VVVNNVUUUUUNVU.............................",
    ".................VVNNNUUUUNV...............................",
    "...................NNNUUUN.................................",
    "....................NUUUN..................................",
    ".....................UUN...................................",
    "......................U...................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const phase=t*Math.PI/32;
    for(const edge of [true,false]){
      kelp.rows.forEach((row,j)=>{
        const y=kelp.y+j;
        const drift=Math.round((25-y)*.094*Math.sin(phase+y*.18));
        const scale=1.43+.13*Math.cos(phase+y*.28);
        for(let x=-22;x<=24;x++){
          const c=row[Math.round(x*scale)-kelp.x];
          if(!c||c===".")continue;
          if(edge)disc("K",x+drift,y,1);
          else dot(x+drift,y,c);
        }
      });
    }
    return canvas;
  };
})();
return kombu_iso;
}
]);
