window.pixelBatch("881-iso",[
function(){
const car_iso = (() => {
  // 乗用車　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#82badf", C: "#b5eaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", q: "#363047",
    b: "#1243a0", a: "#182560", c: "#126be1", d: "#44baff",
    F: "#fff2ce"
  };
  const carBody = { x: -1, y: -1, rows: [
    "......................KKKKKKK...................................",
    "....................KKdddddddKK.................................",
    "..................KKddCCCCCCdddKK...............................",
    "................KKddCCdddddddddddKK.............................",
    "..............KKddWWdddddAAddddddddKK...........................",
    "............KKddWWddddAAAddddddddddddKK.........................",
    "..........KKddWWddddAAdddddddddddddddddKK.......................",
    "........KKddWWddddAAdddddddddddddddddcdddKK.....................",
    ".......KbdCCddddAAdddddddddddddddddccccdddbK....................",
    "......KbddaadddddddddddddddddddddcccccdddabbK...................",
    "......KbdaaaaacddddddddddddddddcccccddcaaaabK...................",
    ".....KbddaaBaaaaccdddddddddddcccccddcaaaCCabbK..................",
    "....KbddaaBCABaaaaccccdddddcccccddcaaaCCCCCabbK.................",
    "....KddaaBCCCWABaaaaccccccccccddcaaaCCCCCCWAabK.................",
    "...KbdaaaACCWCCCABbaaacddcccddcaaSCCCCCCCWCCAabK................",
    "..KbddaaBCWWCCCAABbaaaaacdddcaaSCCCCCCCCWCCAAabbK...............",
    ".KKddaaBAWCCCCAAABbaBBaaaacaaSCCCCCCCCCWCCAAAAabK...............",
    "KbbbaaBAWCCCCAAAABbaCABBaaadaaSCCCCCCCWCCAAAAAAabK..............",
    "KcdMabaaBACCAAAAABbaCCCAABadaaSCCCCCCCWCAAAACAAAbbK.............",
    "KcMPPaabaaBAAAAAABbaCCCCWABabaaSCCCCCWCAAAACAAASabK.............",
    "KMPPPRMaabaaBAAAABbaACCWCCBabaaSCCCCWCAAAACAAASSSabK............",
    "KMRRRRMddaabaaBAABbaACWCCCABabaaSCCWCAAAACAASSSSSaabK...........",
    "KMMRRMMddddaabaaBBbaAWCCCCCABabaSCWCAAAAACASSSSSSSabKK..........",
    "KMMMMMccdddddaabaabaBAAAAAAABabaaSCAAAAACASSSSSSSaabbbKK........",
    "KaMMMccbbbbbbbdaabaaaBBAAAAAABabaSAAAAACASSSSSSaabbbdcccKK......",
    "KaccccbbKKKKbbbddaabbaaBBAAAAAabaaSAAACASSSSSaabbbCCddddcbK.....",
    "KabbcbKKKKKKKKbbddababbaaBBAAABabaSAAASSSSSaabbbCdddCCCddcbK....",
    "KaSbbKKKKKKKKKKbbdabdCCAbaaBBAABabaSASSSSaabbbbddddddddddddcK...",
    "KabbKKKKKKKKKKKKbbabdBBBCbbaaBBaaaaSSSSaabbbbdddddddddddddddcK..",
    "KBabKKKKKKKKKKKKKbabcddaaaabbaaACCaaSaabbbbddddddddddddddddcccK.",
    ".KBbKKKKKKKKKKKKKbabccccdddaabaSSBaaabbbbddddddddddddddddcaaabaK",
    ".KabKKKKKKKKKKKKKbabccccccdddaaaaabbbbbbdddddddddddddddccaWWFbaK",
    "..KbKKKKKKKKKKKKKbabccccccccddaaabbbbbdddddddddddddddccccaWWFbaK",
    "..KbKKKKKKKKKKKKKbabccccccccccaddaabddccdddddddddddccccbbaFFAbaK",
    "..KbKKKKKKKKKKKKKbabbbbcccccccacdddddddccddddddddccccbbbbaGAbbaK",
    "...KKKKKKKKKKKKKKSabbbbbbcccccbbbbbbbddddcdddddccccbbbbaaabbbbaK",
    "....KKKKKKKKKKKKKaaSSbbbbbbbcbbKKKKbbbddddccdccccbbbbaaaBabbbbaK",
    ".....KKKKKKKKKKKBBaaaSSbbbbbbKKKKKKKKbbddddccccbbbbaaaBBaabbbbaK",
    "......KKKKKKKKKaaaaaaaaSSbbbKKKKKKKKKKbbcddaaabbbaaaBBaaBabbASaK",
    ".......KKKKKKKKKaaaaaaaaaabKKKKKKKKKKKKbbcaCWWWaaaBBaaBBaaAASSaK",
    ".........KKKK...KKaaaaaaaabKKKKKKKKKKKKKbcaWWWWaaBaaBBaaAASSSSaK",
    "..................KKaaaaaabKKKKKKKKKKKKKbcaFFWWaaaBBaaAASSSSSaK.",
    "....................KKaaaabKKKKKKKKKKKKKbbaGGFabaBaaAASSSSSaaK..",
    "......................KKKabKKKKKKKKKKKKKbbbbaabbaaAASSSSSaaaK...",
    ".........................KbKKKKKKKKKKKKKbbbbbbbbAASSSSSaaaaK....",
    ".........................KbKKKKKKKKKKKKKbbbbbbAASSSSSaaaaKK.....",
    "..........................KKKKKKKKKKKKKKaaabAASSSSSaaaaKK.......",
    "...........................KKKKKKKKKKKKKaaSSSSSSSaaaaKK.........",
    "............................KKKKKKKKKKKaaSSSSSSaaaaKK...........",
    ".............................KKKKKKKKKaaaaaSSaaaaKK.............",
    "..............................KKKKKKKKKKaaaaaaaKK...............",
    "................................KKKK....KKaaaKK.................",
    "..........................................KKK..................."
  ] };
  const wheel = { x: -7, y: -9, rows: [
    ".......KKK.......",
    ".....KKKKKKK.....",
    "...KKDDDKKKKK....",
    "..KqqqqqDDKKKK...",
    ".KqqqSSqqDDKKKK..",
    ".KqSSAASSqDDKKKK.",
    "KqqAAAAAAqqDDKKK.",
    "KqSAAADAAAqDDKKK.",
    "KqSAADCDAAqqDKKKK",
    "KqSADCCCDASqDDKKK",
    "KqqAADCDAASqDDKKK",
    ".KqAAADAAASqDDKK.",
    ".KqqAAAAAAqqDKKK.",
    "..KqSSAASSqDDKKK.",
    "...KqqSSqqqDDKK..",
    "....KqqqqqDDKK...",
    ".....KKDDDKKK....",
    ".......KKKK......"
  ] };
  const spokes = { x: -3, y: -4, rows: [
    "..WW...",
    "..WW...",
    ".......",
    "BB.....",
    "BB...CC",
    ".....CC",
    ".......",
    "..BB...",
    "..BB..."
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
    const t = frame % 24;
    const y=Math.round(.78*Math.sin(t*Math.PI/3));
    paint(carBody,0,y);
    for(const [x,v] of [[9,32],[32,43]]){
      paint(wheel,x,v);
      turn(spokes,0,0,t*30,x-1,v);
    }
    return canvas;
  };
})();
return car_iso;
},
function(){
const truck_iso = (() => {
  // トラック　30コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#586078", S: "#8795b1",
    A: "#acc4dc", C: "#dfebf5", W: "#fffefd", R: "#fa3035",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", Y: "#fff28a",
    H: "#733828", q: "#363047"
  };
  const chassis = { x: 0, y: 24, rows: [
    "..................KKK.........................................",
    "..............KKKKDDDKK.......................................",
    "...........KKKDDDDDDDDDKK.....................................",
    ".......KKKKDDDDDDDDDDDDDDKK...................................",
    "...KKKKDDDDDDDDDDDDDDDDDDDDKKK................................",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..............................",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK............................",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.........................",
    "KBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......................",
    "KBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....................",
    "KBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...................",
    "KBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK................",
    "KDDBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..............",
    ".KKDDBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK............",
    "...KKDDBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.........",
    ".....KKDDBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    ".......KKDDBBBBDSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    ".........KKDDDBDDDSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "...........KKDDDASDDSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".............KKDSAASDDSBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "..............KDBSSAASDDSBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "..............KSDBBSSAASDDSBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "..............KSSSDBBSSAADSBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "...............KKSSSDBBSSDSBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDBBDDK",
    ".................KKSSSDBBDSDDBBBBBBBDDDDDDDDDDDDDDDDDDDBBBBDDK",
    "...................KKSSSDDSKDDDBBBBBBBDDDDDDDDDDDDDDDBBBBBBDDK",
    ".....................KKSSSSKKKDDDBBBBBBBDDDDDDDDDDDBBBBBBDDDK.",
    ".......................KKSSK..KKDDDDBBBBBBDDDDDDDBBBBBBDDDKK..",
    ".........................KK.....KKDDDDBBBBBBDDDBBBBBBDDDKK....",
    "..................................KKDDDDBBBBBBBBBBBDDDKK......",
    "....................................KKDDDDBBBBBBBDDDKK........",
    "......................................KKDDDDBBBDDDKK..........",
    "........................................KKDDDDDDKK............",
    "..........................................KKDDKK..............",
    "............................................KK................"
  ] };
  const box = { x: -1, y: -1, rows: [
    ".................KK...........................",
    "...............KKCCKK.........................",
    ".............KKCCCWWCKK.......................",
    "...........KKCCCWWCCWWCKK.....................",
    ".........KKCCCWWCCCCCCWWCKK...................",
    ".......KKCCCWWCCCAACCCCCWWCKK.................",
    ".....KKCCCWWCCCCCCCAACCCCCWWCKK...............",
    "...KKCCCWWCCCCCCCCCCCAACCCCCWWCKK.............",
    ".KKCCCWWCCCCCCCCCCCCCCCAACCCCCWWCKK...........",
    "KWWWWWCACCCCCCCCCCCCCCCCCAACCCCCWWCKK.........",
    "KAAAWWCCAACCCCCCCCCCCCCCCCCAACCCCCWWCKK.......",
    "KAAAAAWWCCAACCCCCCCCCCCCCCCCCAACCCCCWWCKK.....",
    "KAAAAAAAWWCCAACCCCCCCCCCCCCCCCCAACCCCCWWCKK...",
    "KABCAAAAAAWWCCAACCCCCCCCCCCCCCCCCAACCCCCWWCKK.",
    "KABCWWAAAAAAWWCCAACCCCCCCCCCCCCCCCCAACCCCCCCWK",
    "KABCWWAWAAAAAAWWCCAACCCCCCCCCCCCCCCCCCCCCCWWAK",
    "KABCWWAWWCAAAAAAWWCCAACCCCCCCCCCCCCCCCCCWWAAAK",
    "KABCWWAWWAWWAAAAAAWWCCAACCCCCCCCCCCCCCWWAAAAAK",
    "KABCWWAWWAWWAWAAAAAAWWCCAACCCCCCCCCCWWAAAAAAAK",
    "KABCWWAWWAWWAWWCAAAAAAWWCCCCCCCCCCWWAAAAAAAAAK",
    "KABCWWAWWAWWAWWAWWAAAAAAWWCCCCCCWWAAAAAAAAAAAK",
    "KABCWWAWWAWWAWWAWWAWAAAAAAWWCCWWAAAAAAAAAAAAAK",
    "KABCWWAWWAWWAWWAWWAWWCAAAAAACWAAAAAAAAAAAAAAAK",
    "KABCWWAWWAWWAWWAWWAWWAWWAAAACAAAAAAAAAAAAAAAAK",
    "KABCWWAWWAWWAWWAWWAWWAWWAWAACAAAAAAAAAAAAAAAAK",
    "KABCWWAWWAWWAWWAWWAWWAWWAWWBCAAAAAAAAAAAAAAAAK",
    "KABCWWAWWAWWAWWAWWAWWAWWAWWACAAAAAAAAAAAAAAAAK",
    "KABCWWAWWAWWAWWAWWAWWAWWAWWACAAAAAAAAAAAAAAAAK",
    "KABCWWAWWAWWAWWAWWAWWAWWAWWACAAAAAAAAAAAAAAAAK",
    "KEPPWWAWWAWWAWWAWWAWWAWWAWWACAAAAAAAAAAAAAAAAK",
    "KEPPWWAWWAWWAWWAWWAWWAWWAWWACAAAAAAAAAAAAAAAAK",
    "KEEEESAWWAWWAWWAWWAWWAWWAWWACAAAAAAAAAAAAAAAAK",
    "KEMMMSSSWAWWAWWAWWAWWAWWAWWACAAAAAAAAAAAAAAAAK",
    "KBBBBSSSSSWWAWWAWWAWWAWWAWWACAAAAAAAAAAAAAAAAK",
    "KBBBBBSSSSSSAWWAWWAWWAWWAWWACAAAAAAAAAAAAAAAAK",
    ".KKBBBBBSSSSSSWAWWAWWAWWAWWACAAAAAAAAAAAAAAASK",
    "...KKBBBBBSSSSSSWWAWWAWWAWWACAAAAAAAAAAAAASSAK",
    ".....KKBBBBBSSSSSSAWWAWWAWWACAAAAAAAAAAASSAABK",
    ".......KKBBBBBSSSSSSWAWWAWWACAAAAAAAAASSAABBBK",
    ".........KKBBBBBSSSSSSWWAWWACAAAAAAASSAABBBBBK",
    "...........KKBBBBBSSSSSSAWWACAAAAASSAABBBBBBK.",
    ".............KKBBBBBSSSSSSWACAAASSAABBBBBBKK..",
    "...............KKBBBBBSSSSSSCASSAABBBBBBKK....",
    ".................KKBBBBBSSSSCSAABBBBBBKK......",
    "...................KKBBBBBSSCABBBBBBKK........",
    ".....................KKBBBBBBBBBBBKK..........",
    ".......................KKBBBBBBBKK............",
    ".........................KKBBBKK..............",
    "...........................KKK................"
  ] };
  const cab = { x: 27, y: 14, rows: [
    ".................K..................",
    "...............KKMKK................",
    ".............KKMPEMMKK..............",
    "...........KKMPWWPPEMMKK............",
    ".........KKMPWWPPWWPPEMMKK..........",
    ".......KKMPWWPPPPPPWWPPEMMKK........",
    ".....KKMPWWPPPPPPPPPPPPPPEMMKK......",
    "...KKMPWWPPPPPPPPPPPPPPPPPPEMMK.....",
    "..KMPWWPPPPPPPPPPPPPPPPPRPPPPMK.....",
    ".KPWWPPPPPPPPPPPPPPPPPRRPPPPDMMK....",
    ".KMPPPPPPPPPPPPPPPPPRRPPPPDDDEMK....",
    ".KMDRPPPPPPPPPPPPPRRPPPPDDCCDDMK....",
    ".KMDDDRPPPPPPPPPRRPPPPDDCCWCCDMMK...",
    ".KMDCDDDRPPPPPRRPPPPDDCCCWCCCDEMK...",
    ".KMDCCCDDDRPPPPPPPDDCCCCWCCCADDMK...",
    ".KMDCCCCCDDDRPPPDDCCCCCCWCCAAADMMK..",
    ".KMDCCCCCCWDDDRDCCCCCCCWCCAACADEMK..",
    ".KMDCCCCCWCCCDRDCCCCCCWCCAACAADEMK..",
    ".KMDCCCWWCCCADDDDCCCCWCCAACAAAADMK..",
    ".KMDCCWCCCCAAADRDCCCWCAAAACAAAADEMK.",
    ".KMDBWCCCCAAAADRDCCCWAAAACAAAABBEMK.",
    ".KMDDBBCCAAAAADRDBCWAAAACAAABBBBDMK.",
    ".KMRRDDBBAAAAADDDDWAAAACAABBBBBDDEMK",
    ".KMPPRRDDBBAAAADAAAAAAAABBBBBDDDPPMK",
    "KMMRRPPRRDDBBAADBSSAAABBBBBDDDPPEEMK",
    "KMMRMMRPPRRDDBBDDDBABBBBBDDDPPHHHHMK",
    "KMMRRRMMRPPRRDDDDDDBBBBDDDPPEEHWWYMK",
    "KMMRRRRRRRRPPRRDDRDBBDDDPPEEEMHWYYMK",
    "KMMRRRRMMMMRRPPRRRDDDDPPEEEMMMHHHEMK",
    "KMMRRMMMMMMMMRRPPRDDPPEEEMMMDMEEEEMK",
    "KMMRMMKKKKKKMMRRRPPPEEEMMMDDSMEEEEMK",
    "KMMMMKKKKKKKKKMRRHHHHMMMDDSSDMEEEESK",
    "KMMMKKKKKKKKKKMMRHWWWMDDSSDDDMEECCSK",
    "KMMKKKKKKKKKKKKMRHYWWMSSDDDDDMCCSSSK",
    "KMMKKKKKKKKKKKKKMHYYHMDDDDDDCCSSSSSK",
    "KMMKKKKKKKKKKKKKMHHHEMDDDDCCSSSSSSSK",
    "KMKKKKKKKKKKKKKKMREEEMDDCCSSSSSSSBK.",
    "KMKKKKKKKKKKKKKKKREEEMCCSSSSSSSBKK..",
    ".KMKKKKKKKKKKKKKKREECCSSSSSSSBKK....",
    "..KKKKKKKKKKKKKKMSCCSSSASSSBKK......",
    "..KKKKKKKKKKKKKKSSSSSAASBBKK........",
    "...KKKKKKKKKKKKKSSSAASBBKK..........",
    "....KKKKKKKKKKKBBSASBBKK............",
    "....KKKKKKKKKKKBBBBBKK..............",
    ".....KKKKKKKKK.KKKKK................",
    ".......KKKKKK......................."
  ] };
  const tire = { x: -7, y: -9, rows: [
    ".......KKK.......",
    ".....KKKKKKK.....",
    "...KKDDqKKKKKK...",
    "..KDDDDDDqKKKKK..",
    ".KDDDBBDDDqqKKK..",
    ".KDBSSSSBDDqKKKK.",
    "KDDSSSSSSBDqqKKK.",
    "KDBSSDDDSSDDqKKKK",
    "KDBSDAADDSBDqqKKK",
    "KDBSDAADDSBDqqKKK",
    "KqBSDDDDDSBDqqKKK",
    ".KDSSDDDSSBqqqKKK",
    ".KqBSSSSSSDqqqKK.",
    "..KqBSSSSBqqqKKK.",
    "..KqqqBBqqqqqKK..",
    "...KKqqqqqqqKK...",
    ".....KKqqqKKK....",
    ".......KKKK......"
  ] };
  const lug = { x: -3, y: -4, rows: [
    "..WW...",
    "..WW...",
    ".......",
    ".......",
    ".......",
    "BB...AA",
    "BB...AA"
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 30;
    paint(chassis);
    paint(box,0,Math.round(Math.sin((t-1)*Math.PI/5)));
    paint(cab,0,Math.round(Math.sin((t+1)*Math.PI/5)));
    for(const [x,y] of [[8,37],[36,52]]){
      paint(tire,x,y);
      turn(lug,0,0,t*36,x-1,y);
    }
    return canvas;
  };
})();
return truck_iso;
},
function(){
const train_iso = (() => {
  // 電車　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", Y: "#fff28a", H: "#733828", b: "#1d4880",
    c: "#3776b4", N: "#13724a", U: "#1caf68", L: "#73e968",
    d: "#6eb6db", F: "#fff2ce", Q: "#0b5263"
  };
  const wheel = { x: -5, y: -5, rows: [
    "...KKKK....",
    "..KDDDDKK..",
    ".KBBBBDDDK.",
    "KBBSSSBDDK.",
    "KBSSDSSBDDK",
    "KBSDDDSBDDK",
    "KBSSDSSBDDK",
    ".KBSSSBBDDK",
    ".KDBBBBDDK.",
    "..KKDDDDK..",
    "....KKKK..."
  ] };
  const rim = { x: 0, y: -2, rows: [
    "C.",
    "C.",
    "..",
    "BB",
    "BB"
  ] };
  const coach = { x: -1, y: 0, rows: [
    "................KK.............................................",
    "..............KKACKK...........................................",
    "............KKACCACCKK.........................................",
    "..........KKACCABBAACCKK.......................................",
    "........KKACCABBAABBAACCKK.....................................",
    "......KKACCABBAAAAAABBAACCKK...................................",
    "....KKACCABBAAAAAAAAAABBAACCKK.................................",
    "..KKACCABBAAASAAAAAAAAAABBAACCKK...............................",
    ".KACCAABCCAAAASSAAAAAAAAACBAAACCKK.............................",
    "KCWAAAABBBCCAAAASSAAAAACCSBAAAAACCKK...........................",
    "KWWWWAABDDBBCCAAAASSACCSSDBAAAAAAACCKK.........................",
    "KCCWWWWBDDDDBBCCAAACCSSDDDBAAAAAAAAACCKK.......................",
    "KBBCCWWWBBDDDDBBCCCSSDDDDBAAAAAAAAAAAACCKK.....................",
    "KCCBBCCWWWBBDDDDBASDDDDBBAAAAAAAAAAAAAAACCKK...................",
    "KCCCCBBCCWWWBBDDDDDDDBBAAAAAAAAAAAAAAAAAAACCKK.................",
    "KCCQQCCBBCCWWWBBDDDBBAAAAAAAAAAAAAAAAAAAAAAACCKK...............",
    "KCCQdQQCCBBCCWWWBBBAAAAAAAAAAAAAAAAAAAAAAAAAAACCKK.............",
    "KCCQdddQQCCBBCCWWWWAAAAAAAAAAAAAAAAAAAAAAAAABBAACCKK...........",
    "KCCQddCCWQCSSBBCCWWWWAAAAAAAAAAAAAAAAAAAAABBAABBAACCKK.........",
    "KCCQddWWdQCDDBSBBCCWWWWAAAAAAAAAAAAAAAAABBAAAAAABBAACCKK.......",
    "KCCQCCWddQCccBDSSBBCCWWWWAAAAAAAAAAAAABBAAAAAAAAAABBAACCKK.....",
    "KCCQWWcddQCccBdDDCCBBCCWWWWAAAAAAAAABBAAASAAAAAAAAAABBAACCKKK..",
    "KCCQcccccQCccBddDCQCCBBCCWWWWAAAAAABCCAAAASSAAAAAAAAACBAAACCSK.",
    "KSSQQccccQCccBddDCQQQCCBBCCWWWWAAAABBBCCAAAASSAAAAACCSBAAASSCSK",
    "KLLSSQQccQCccBddDCQddQQCCBBCCWWWWAABDDBBCCAAAASSACCSSDBASSSSSSK",
    "KUULLSSQQQCbbBddDCQdddCQQCCBBCCWWWWBDDDDBBCCAAACCSSDDDBSSSSDSSK",
    "KUUUULLSSQCbbBcdDCQddCWWdQQCCBBCCWWWBBDDDDBBCCCSSDDDDBSSSDDDQSK",
    "KRRUUUULLSSDDBccDCQdCWdddddQCSSBBCCWWWBBDDDDBASDDDDBBSSDDDQQQSK",
    "KRMNNUUUULLSABDcDCQCWWdddddQCDDBSBBCCWWWBBDDDDDDDBBSSDDDQQQdQDK",
    "KMMNNNNUUUUUUBADDCQWcccddddQCccBDSSBBCCWWWBBDDDBBSSDDDQQQdddQDK",
    "KAAAANNNNUUUUBNAACQccccccddQCccBdDDCCBBCCWWWBBBSSDDDQQQWddddQDK",
    "KSSAAAANNNNUUBNNNSSQQccccccQCccBddDCQCCBBCCWWBSDDDQQQdWdddddQDK",
    "KSSSSAAAANNUUBNNNLLSSQQccccQCccBddDCQQQCCBBCCDDDQQQddWdddddcQDK",
    "KDDSSSSAAAAUUBNNNUULLSSQQccQCccBddDCQddQQCCBBDQQQddddWdddcCcQDK",
    "KDDDDSSSSAASSBNNNUUUULLSSQQQCbbBddDCQdddCQQCCDQdddddWdddcCccQDK",
    ".KKDDDDSSSSSSBSNNNNUUUULLSSQCbbBcdDCQddCWWdQCDQddddWdddcCcccQDK",
    "...KKDDDDSSSSBSSSNNNNUUUULLSSDDBccDCQdCWdddQCDQdddWddcccCcccQDK",
    ".....KKDDDDSSBSSSAANNNNUUUULLSABDcDCQCWWdddQCDQcddWdcccCcccQQDK",
    ".......KKDDDDSSSSAAAANNNNUUUUUUBADDCQWcccddQCDQcdWdcccCccQQQQUK",
    ".........KKDDDDSSSSAAAANNNNUUUUBNAACQccccccQCDQcWccccCcQQQQUUUK",
    "...........KKDDDDSSSSAAAANNNNUUBNNNSSQQccccQCDQccccccQQQQUUUUUK",
    ".............KKDDDDSSSSAAAANNUUBNNNLLSSQQccQCDQccccQQQQUUHHHUUK",
    "...............KKDBDDSSSSAAAAUUBNNNUULLSSQQQCDQccQQQQUUUUHYFUNK",
    "................KDDBBDDSSSSAASSBNNNUUUULLSSQCDQQQQQUUUUUUHYYNAK",
    "................KDDSSBBDDSSSSSSBSNNNNUUUULLSSDQQQUUUUUUUUHHHABK",
    "................KDDDDSSBBDDSSSSBSSSNNNNUUUULLDQUUUUUUUUNNAABBBK",
    ".................KDDDDDSSBBDDSSBSSSAANNNNUUUUUUHHHUUUNNAABBBBBK",
    "..................KKDDDDDSSBBDDSSSSAAAANNNNUUUUHYFUNNAABBBBBBK.",
    "....................KKDDDDDDDDDDDSSSSAAAANNNNUUHYYNAABBBBBBKK..",
    "......................KKDDDDDDKDDDDSSSSAAAANNUUHHHABBBBBBKK....",
    "........................KKDDDDKKKDDDDSSSSAAAANNAABBBBBBKK......",
    "..........................KKDDK..KKDDDDSSSSAAAABBBBBBKK........",
    "............................KK.....KKDDDDSSSSBBBBBBKK..........",
    ".....................................KKDDDDSSBBBBKK............",
    ".......................................KKDDDDBBKK..............",
    ".........................................KKDDDK................",
    "...........................................KKDK................",
    ".............................................K................."
  ] };
  const wire = { x: 19, y: -3, rows: [
    "...KK.................",
    "..KSSKK...............",
    ".KDDDSSKK.............",
    "..KDDDDSSKK...........",
    "...KKDDDDSSKK.........",
    ".....KKDDDDSSKK.......",
    "....KKDDDDDDDSSKK.....",
    "..KKDDDAADKDDDDSSKK...",
    ".KDDDAADKK.KADDDDSSK..",
    "KDDAADKK....KAADDDDDK.",
    ".KDDBK.......KDADDDK..",
    "..KDDBK.......KKADDK..",
    "...KDDBK.......KKADDK.",
    "....KDDBK.....KAADDDDK",
    "....KDDBK...KKADDDDDK.",
    ".....KDDBK.KAADDDDDK..",
    "......KDDBKADDDDDKK...",
    ".......KDDBDDDDKK.....",
    "........KDDDDKK.......",
    ".........KDKK.........",
    "..........K..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const dy=Math.round(.83*Math.sin(t*Math.PI/6));
    for(const [x,y] of [[6,38],[15,42],[32,51],[41,55]]){
      paint(wheel,x,y);
      turn(rim,0,0,t*30,x-1,y);
    }
    paint(coach,0,dy);
    paint(wire,0,dy);
    return canvas;
  };
})();
return train_iso;
},
function(){
const smartphone_iso = (() => {
  // スマートフォン　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#282536", B: "#50506a", S: "#858499",
    A: "#acbfe0", C: "#c5f2ff", W: "#fffefd", b: "#1552bf",
    a: "#113c85", c: "#197fe9", d: "#53baff", n: "#89dcff"
  };
  const phone = { x: -6, y: -13, rows: [
    ".........................KKKKKKKK.....",
    ".......................KKSSSSSAAAKK...",
    "....................KKKSSSSAAAASBBBK..",
    "..................KKSSSSSAAASBBBDBDBK.",
    "...............KKKSSSSAAAASBBDDDDDDBBK",
    ".............KKSSSSSAAASBBBDDKKKKKDDBK",
    "..........KKKSSSSAAAASBBDDDKKKKKKKKDBK",
    "........KKSSSSSAAASBBBSDKKKKKKKKKKKDBK",
    ".....KKKSSSSAAAAAABSSSKKKKKKKKKKKKKDBK",
    "....KSSSSSAAASAABSSKKKKKKKKKKKKKKKKDBK",
    "....KSSAAAASAASSSKKKKKKKKKKKKKKKKKKDBK",
    "...KSSSASBAASSKKKKKKKKKKKKKKKKKKKKKDBK",
    "..KSSSAAAASSKKKKKKKKKKKKKKKKKKKKKKKDBK",
    "..KSSAAABSDKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSSSASBDKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSSAASBSKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KBSASBSDKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KBABSBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    "KADBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    "KSDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    "KSDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    "KSDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    "KSDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    "KDDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    "KDDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSBK",
    "KADBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    "KSDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    "KSDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    "KSDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    "KDDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    "KDDBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKDBK",
    ".KSBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKDBBK",
    ".KBBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKBBBK",
    ".KBBBDBDKKKKKKKKKKKKKKKKKKKKKKKKKKDBK.",
    ".KBBBDBDKKKKKKKKKKKKKKKKKKKKKKKKBBBK..",
    ".KBBBDBDKKKKKKKKKKKKKKKKKKKKKKKKDBK...",
    ".KBBBDBDKKKKKKKKKKKKKKKKKKKKKBBBBBK...",
    ".KBBBDBDKKKKKKKKKKKKKKKKKKKBBBBBKK....",
    ".KBBBDBDKKKKKKKKKKKKKKKKBBBBBKKK......",
    ".KBBBDBDKKKKKKKKKKKKKKBBBBBKK.........",
    ".KBBBDBDKKKKKKKKKKKBBBBBKKK...........",
    ".KBBBDBDKKKKKKKKKBBBBBKK..............",
    ".KBBBDBDDKKKKKBBBBBKKK................",
    "..KBBDBBDDDKBBBBBKK...................",
    "...KKDBBDBDBBBKKK.....................",
    ".....KKDBBBBKK........................",
    ".......KKKKK.........................."
  ] };
  const screen = { x: 3, y: 4, rows: [
    "..bbbbbbbbbbbbbbbbbbbbb..",
    ".nnnnnnnnnnnnnndddddddcc.",
    "bnnnnnnnnnnnnndddddddcccb",
    "bnnWWWnnnnnnndddddddccccb",
    "bnWWWnnnnnnndddddddcccccb",
    "bWWWnnnnnnndddddddccccccb",
    "bWWnnnnnnndddddddcccccccb",
    "bWnnnnnnndddddddcccccccdb",
    "bnnnnnnndddddddcccccccddb",
    "bnWnnnndddddddcccccccdddb",
    "bnWnnndddddddcccccccddddb",
    "bnnnndddddddcccccccddddcb",
    "bnnndddddddcccccccddddccb",
    "bnndddddddcccccccddddcccb",
    "bndddddddcccccccddddccccb",
    "bdddddddcccccccddddcccccb",
    "bddddddcccccccddddccccccb",
    "bdddddcccccccddddcccccccb",
    "bddddcccccccddddccccccccb",
    "bdddcccccccddddcccccccccb",
    "bddcccccccddddcccccccccbb",
    "bdcccccccddddcccccccccbbb",
    "bcccccccddddcccccccccbbbb",
    "bccccccddddcccccccccbbbbb",
    "bcccccddddcccccccccbbbbbb",
    "bccccddddcccccccccbbbbbbb",
    "bcccddddcccccccccbbbbbbcb",
    "bccddddcccccccccbbbbbbccb",
    "bcddddcccccccccbbbbbbcccb",
    "bddddcccccccccbbbbbbccccb",
    "bdddcccccccccbbbbbbcccccb",
    "bddcccccccccbbbbbbccccccb",
    "bdcccccccccbbbbbbccccccbb",
    "bcccccccccbbbbbbccccccbbb",
    "bccccccccbbbbbbccccccbbbb",
    "bcccccccbbbbbbccccccbbbbb",
    "bccccccbbbbbbccccccbbbbbb",
    "bcccccbbbbbbccccccbbbbbcb",
    "bccccbbbbbbccccccbbbbbccb",
    "bcccbbbbbbccccccbbbbbcccb",
    "bccbbbbbbccccccbbbbbcccbb",
    ".cbbbbbbccccccbbbbbcccbb.",
    "..bbbbbbbbbbbbbbbbbbbbb.."
  ] };
  const camera = { x: 10, y: 2, rows: [
    ".KKKKKKKKKK.",
    "KDDDDDDKBAKK",
    "KDDDDDDKBBKK",
    "KKKKKKKKKKKK",
    ".KKKKKKKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 21, 1, 1);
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(phone);
    const glow=pulse(t,4,12,38,49);
    const tones=glow>.72?{b:"c",c:"d",d:"n",n:"C"}:glow<.3?{b:"a",c:"b",d:"c",n:"d"}:{};
    each(screen,(x,y,c)=>{
      const d=x+Math.round(y/2)-1-(t-12)*2;
      const color=t>=12&&t<39&&d>=0&&d<=2?(d===2?"C":"W"):tones[c]||c;
      dot(x,y+Math.floor(-.40*x),color);
    });
    each(camera,(x,y,c)=>dot(x,y+Math.floor(-.40*x),c));
    return canvas;
  };
})();
return smartphone_iso;
},
function(){
const laptop_iso = (() => {
  // ノートパソコン　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", b: "#1c60be",
    c: "#1a91e5", d: "#53c6ff", n: "#87e0ff", Q: "#162f62"
  };
  const lid = { x: -1, y: -28, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK.",
    "KBDDDDDDDDDDDDDDDDDDDADDDDDDDDDDDDDDDDDDCBK",
    "KBDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDBK",
    "KBDQCCCCCCCCCCCnnnnWWnnndddddCCddddddddQDBK",
    "KBDQCCCCCCCCCCnnnnWWnnndddddCCdddddddddQDBK",
    "KBDQCCCCCCCCCnnnnWWnnndddddCCddddddddddQDBK",
    "KBDQCCCCCCCCnnnnWWnnndddddCCdddddddddddQDBK",
    "KBDQCCCCCCCnnnnWWnnndddddCCddddddddddddQDBK",
    "KBDQCCCCCCnnnnWWnnndddddCCdddddddddddddQDBK",
    "KBDQCCCCCnnnnWWnnndddddCCdddddddddddddcQDBK",
    "KBDQCCCCnnnnWWnnndddddCCdddddddddddddccQDBK",
    "KBDQCCCnnnnWWnnndddddCCdddddddddddddcccQDBK",
    "KBDQCCnnnnWWnnndddddCCdddddddddddddccccQDBK",
    "KBDQCnnnnWWnnndddddCCdddddddddddddcccccQDBK",
    "KBDQnnnnWWnnndddddCCdddddddddddddccccccQDBK",
    "KBDQnnnWWnnndddddCCdddddddddddddcccccccQDBK",
    "KBDQnnWWnnndddddCCdddddddddddddcccccccbQDBK",
    "KBDQnWWnnndddddCCdddddddddddddcccccccbbQDBK",
    "KBDQWWnnndddddCCdddddddddddddcccccccbbbQDBK",
    "KBDQWnnndddddCCdddddddddddddcccccccbbbbQDBK",
    "KBDQnnndddddCCdddddddddddddcccccccbbbbbQDBK",
    "KBDQnndddddCCdddddddddddddcccccccbbbbbbQDBK",
    "KBDQndddddCCdddddddddddddcccccccbbbbbbbQDBK",
    "KBDQdddddCCdddddddddddddcccccccbbbbbbbbQDBK",
    "KBDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };
  const keyboard = { x: -1, y: -17, rows: [
    "........................................KK.....................",
    "......................................KKCCKK...................",
    "...................................KKKCCCCCCKK.................",
    ".................................KKCCCSSSCCCCCKK...............",
    "..............................KKKCCCSSSSSSSCCCCCKK.............",
    "............................KKCCCSSSBSSSSSSSSCCCCCKK...........",
    ".........................KKKCCCSBSBDDSSBSSSSSSSCCCCCKK.........",
    ".......................KKCCCSSBDDSSDDBDDSSSSSSSSSCCCCCKK.......",
    "....................KKKCCCSSBSSDDSSBSSDDSSBSSSSSSSSCCCCCKK.....",
    "..................KKCCCSSSBDDSSSSBDDSSBSBDDSSBSSSSSSSCCCCCKK...",
    "...............KKKCCCSSSBSSDDSSBSSDDBDDSSDDBDDSSSSSCCCCCCCCCKK.",
    ".............KKCCCSSBSBDDSSBSBDDSSBSSDDSSBSSDDSSSCCCCCCCCCCCWWK",
    "..........KKKCCCSSBDDSSDDBDDSSDDBDDSSSSBDDSSSSCCCCCCCCCCCCWWAAK",
    "........KKCCCSSSBSSDDSSBSSDDSSBSSDDSSBSSDDSSCCCCCCCCCCCWWWAAAAK",
    ".....KKKCCCSBSBDDSSBSBDDSSBSBDDSSDDBDDSSSCCCCCCCCCCCCWWAAAAAAAK",
    "...KKCCCSSBDDSSDDBDDSSDDBDDSSDDDDDDDSSSCCCCCCCCCCCWWWAAAAAAAAAK",
    ".KKCCCSSBSSDDSSBSSDDSSBSSDDSDDDDDSSSAAASSCCCCCCCWWAAAAAAAAAAKK.",
    "KWCCSSBDDSSSSBDDSSBSBDDSSDDDDDDSSAAAAAAAWWSCCWWWAAAAAAAAAAKK...",
    "KSWWCCSDDSSBSSDDBDDSSDDDDDDDSSAAAAAAAAWWSCCWWAAAAAAAAAAKKK.....",
    "KSSSWWCCSBDDSSBSSDDSSBSSDDSSAAAAAAAWWWCCWWWAAAAAAAAAAKK........",
    "KSSSSSWWCCDDBDDSSSSBDDSSSSCCSSAAAWWSCCWWAAAAAAAAAAKKK..........",
    "KSSSSBBSWWCCSDDSSBSSDDSSCCCCCCSWWCCWWWAAAAAAAAAAKK.............",
    ".KSSSSSDDSWWCCSBDDSSSCCCCCCCCCCCCWWAAAAAAAAAAKKK...............",
    "..KKSSSSSDDSWWCCDDSCCCCCCCCCCCWWWAAAAAAAAAAKK..................",
    "....KKSSSSSBBSWWCCCCCCCCCCCCWWAAAAABBAAAKKK....................",
    "......KKSSSSSSSSWWCCCCCCCWWWAAAAABBAAAKK.......................",
    "........KKSSSSSSSSWWCCCWWAAAAABBBAAKKK.........................",
    "..........KKSSSSSSSSWWWAAAAABBAAAKK............................",
    "............KKSSSSSSSAAAAABBAAKKK..............................",
    "..............KKSSSSSAAAAAAAKK.................................",
    "................KKSSSAAAAKKK...................................",
    "..................KKSAAKK......................................",
    "....................KKK........................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 55, 1, 1);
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
    const t = frame % 64;
    const angle=pulse(t,3,17,42,58);
    const open=.72+.28*Math.sin(angle*Math.PI/2);
    const h=Math.round(30*open);
    for(let i=0;i<h;i++){
      const row=lid.rows[Math.floor((i+.5)*lid.rows.length/h)];
      const y=i-h+1,lean=Math.round(y*(.078+.088*(1-open)));
      for(let j=0;j<row.length;j++){
        if(row[j]===".")continue;
        const x=lid.x+j;
        dot(x+lean,y+Math.round(-.4*(x+lean)),row[j]);
      }
    }
    paint(keyboard);
    return canvas;
  };
})();
return laptop_iso;
},
function(){
const pencil_iso = (() => {
  // 鉛筆　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#ef6480",
    M: "#8a3a48", P: "#ffabb8", G: "#ffca14", Y: "#ffed73",
    O: "#cd7814", H: "#733828", T: "#ef961a", F: "#fff2ce",
    I: "#ffdfa4", J: "#aa5128"
  };
  const pencil = { x: -1, y: -1, rows: [
    "..........KKK...............................................",
    "........KKMMMKKK............................................",
    ".......KMMMRRRRRK...........................................",
    ".....KKMMMRRPPPRRK..........................................",
    "....KMMMRPPPPPPPRRK.........................................",
    "...KMMMRPPPPPPPPPRRKK.......................................",
    "..KMMMRPPPPPPPPPPPDBTK......................................",
    "..KMMRPPPFPPPPPPDBBBBTK.....................................",
    ".KMMMPPFFFPPPPDBBBBBABTK....................................",
    ".KMMPPFFFFPPPDBBBBAAAABTK...................................",
    "KMMRPFFFFFPPDBCBAAAAAASSTK..................................",
    "KMMPPFFFFPPDBCWCAAASSSAAATK.................................",
    "KMRPPFFFPPDDCWCCCSSAAAAAAATK................................",
    ".KPPPFPPPDDBWCCCSCWAAAAADDDTK...............................",
    ".KPPPPPPDDBCWCCSCWCAADDDBBTTTK..............................",
    ".KMPPPPPDBCWCCCSWCCCDABBGTTTTTK.............................",
    "..KRPPPPDCWCCCSCWCCDABBTTGTTTTTK............................",
    "...KRRPDBBCCCSCWCCDBBGTOTTGTTTTTK...........................",
    "....KMRBBBACSCWCCDBYGYGTOTTGTTTTTK..........................",
    ".....KMDBBBCSWCCDBDYYGYGTOTTGTTTTTK.........................",
    "......KHDBBBSCCDABYYYYGYGTOTTGTTTTTK........................",
    ".......KHDBSBCADBDYYYYYGYGTOTTGTTTTTK.......................",
    "........KHDSBBADDWYYYYYYGYGTOTTGTTTTTK......................",
    ".........KHDDBDBDOWYYYYYYGYGTOTTGTTTTTK.....................",
    "..........KHDDDDOOOWYYYYYYGYGTOTTGTTTTTK....................",
    "...........KHDDDOOOOWYYYYYYGYGTOTTGTTTTTK...................",
    "............KKDOOOOOOWYYYYYYGYGTOTTGTTTTTK..................",
    "..............KHOOOOOOWYYYYYYGYGGOTTGTTTTTK.................",
    "...............KHOOOOOOWYYYYYYGYGGOTTGTTTTTK................",
    "................KHOOOOOOWYYYYYYGYGGOTTGTTTTTK...............",
    ".................KHOOOOOOWYYYYYYGYGGOTTGTTTTTK..............",
    "..................KHOOOOOOWGYYYYYGYGGOTTGTTTTTK.............",
    "...................KHOOOOOOWGYYYYYGYGGOTTGTTTTTK............",
    "....................KHOOOOOOWGYYYYYGYGGOTTGTTTTTK...........",
    ".....................KHOOOOOOWGYYYYYGYGGOTTGTTTJTK..........",
    "......................KHOOOOOOWGYYYYYGYGGOTTGTJJJTK.........",
    ".......................KKOOOOOOWGYYYYYGYGGOTTTJJJIJK........",
    ".........................KOOOOOOOGYYYYYGYGGOJJJTIIJJK.......",
    "..........................KOOOOOOOGYYYYYGJJJJTTIIIIJK.......",
    "...........................KOOOOOOOGYYYYYJJJTIIIIIIJJK......",
    "............................KOOOOOOOGYYYYJIIIIIIIIIIJK......",
    ".............................KOOOOOOOGYYYJIIIFFIIIIIJK......",
    "..............................KHOOOOOOGYJIIFFFFFIIIITJK.....",
    "...............................KHOOOOJJJTIFFFFFFFIIIIJK.....",
    "................................KHOOOJJIFFFFFFFFFIIIIJK.....",
    ".................................KKOOJIFFFFFFFFFFFIIITJK....",
    "...................................KOTTYYFFFFFFFFFFIDDJK....",
    "....................................KJTTTYYFFFFFFFFDDBDDK...",
    ".....................................KOTTTTYYFFFFFDBBBDDK...",
    "......................................KHTTTTTYYFFDBBBBBDDK..",
    ".......................................KKHTTTTTYYDBABBBDDK..",
    ".........................................KKKHTTTTDBBABBBDK..",
    "............................................KKKHTDDBBABBDDK.",
    "...............................................KKKDDDBBBBDK.",
    "..................................................KKDDDBBDK.",
    "....................................................KDDDDDDK",
    ".....................................................KDDDDDK",
    "......................................................KKDDK.",
    "........................................................KK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const t = frame % 48;
    const pen=t*Math.PI/24;
    const mark=pulse(t,3,22,24,39);
    const x=Math.round(4*mark-2);
    const y=t<27?Math.round(1.2*Math.sin(pen*6)):-Math.round(2*pulse(t,27,33,38,47));
    turn(pencil,56,54,.03*Math.sin(2*pen)*180/Math.PI,x,y,true);
    return canvas;
  };
})();
return pencil_iso;
},
function(){
const notebook_iso = (() => {
  // ノート　62コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", b: "#18469d",
    a: "#152963", c: "#1a81e4", d: "#56bcff", n: "#abe9ff"
  };
  const pages = { x: -1, y: 0, rows: [
    "...........................KK..............................",
    ".........................KKWWKK............................",
    ".......................KKWWWWWWKK..........................",
    ".....................KKWWWWWWWWWWKK........................",
    "...................KKWWWWWWWWWWWWWWKK......................",
    ".................KKWWWWWWWWWWWWWWWWWWKK....................",
    "...............KKWWWWWWWWWWWWWWWWWWWWWWKK..................",
    ".............KKWWWWWWWWWWWWWWWWWWWWWWWWWWKK................",
    "...........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK..............",
    ".........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK............",
    ".......KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK..........",
    ".....KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK........",
    "...KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK......",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK....",
    ".KAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK..",
    ".KAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".KAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSK",
    ".KACCAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSK",
    ".KAAACCAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCWSK",
    "KdAAAAACCAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCWWCSK",
    "KbAAASAAACCAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCWWCCCSK",
    "KbbAAASSAAACCAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWCCCSCSK",
    "KabbbAAASSAAACCAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWCCCSSCCSK",
    "KaaabbbAAASSAAACCAAAAWWWWWWWWWWWWWWWWWWWWWWCCCWWCCCSSCCCSdK",
    ".KaaaabbbAAASSAAACCAAAAWWWWWWWWWWWWWWWWWWCCCWWCCCSSCCCSddaK",
    "..KKaaaabbbAAASSAAACCAAAAWWWWWWWWWWWWWWWCCWWCCCSSCCCSddaaaK",
    "....KKaaaabbbAAASSAAACCAAAAWWWWWWWWWWWCCWWCCCSSCCCSddaaaaK.",
    "......KKaaaabbbAAASSAAACCAAAAWWWWWWWCCWWCCCSSCCCSddaaaaKK..",
    "........KKaaaabbbAAASSAAACCAAAAWWWCCWWCCCSSCCCSddaaaaKK....",
    "..........KKaaaabbbAAASSAAACCAAACCWWCCCSSCCCSddaaaaKK......",
    "............KKaaaabbbAAASSAAACCAWWCCCSSCCCSddaaaaKK........",
    "..............KKaaaabbbAAASSAAAWCCCSSCCCSddaaaaKK..........",
    "................KKaaaabbbAAASSAACSSCCCSddaaaaKK............",
    "..................KKaaaabbbAAASACCCCSddaaaaKK..............",
    "....................KKaaaabbbAAACCSddaaaaKK................",
    "......................KKaaaabbbASddaaaaKK..................",
    "........................KKaaaabddaaaaKK....................",
    "..........................KKaaaaaaaKK......................",
    "............................KKaaaKK........................",
    "..............................KKK.........................."
  ] };
  const cover = { x: -1, y: -1, rows: [
    "...........................a...............................",
    ".........................aabaa.............................",
    ".......................aabbdbbaa...........................",
    ".....................aabbdddddbbaa.........................",
    "...................aabbdnnndddddbbaa.......................",
    ".................aabbWnnnnnnnnnnddbbaa.....................",
    "...............aabbWWnnnnnnnnnnnndddbbaa...................",
    ".............aabbWWnnnnnnnnnndddddddddbbaa.................",
    "...........aabbWWnnnnnnnnnddddddddddddddbbaa...............",
    ".........aabbWWnnnnnnndddddddddddddddddcccbbaa.............",
    ".......aadbdnnnnnnnddddddddddddddddddcccAAccbbaa...........",
    ".....aaandddnnnddddddddddddddddddddcccccccAAccbbaa.........",
    "...aabbbannndddddddddddddddddddddcccccccccccAAccbbaa.......",
    ".aabbbbbbbannndddddddddddddddddcccccccccccccccAAccbbaa.....",
    "aabbbbbbbbbbanndddddddddddddddccccccccccccccccccAAccbbaa...",
    "aaabbbbbbbbbbbanndddddddddddccccccccccccccccccccccccccbbaa.",
    "aaaaabbbbbbbbbbbanndddddddccccccccccccccccccccccccccccccbaa",
    ".aaaaaabbbbbbbbbbbanndddccccccccccccccccccccccccccccccdbaaa",
    "..aaaaaaabbbbbbbbbbbanncddccccccccccccccccccccccccccddaaaaa",
    "....aaaaaaabbbbbbbbbbbanncddccccccccccccccccccccccddaaaaaa.",
    "......aaaaaaabbbbbbbbbbbanncddccccccccccccccccccddaaaaaaa..",
    "........aaaaaaabbbbbbbbbbbanncddccccccccccccccddaaaaaaa....",
    "..........aaaaaaabbbbbbbbbbbanncddccccccccccddaaaaaaa......",
    "............aaaaaaabbbbbbbbbbbanncddccccccddaaaaaaa........",
    "..............aaaaaaabbbbbbbbbbbanncddccddaaaaaaa..........",
    "................aaaaaaabbbbbbbbbbbanncddaaaaaaa............",
    "..................aaaaaaabbbbbbbbbbbddnaaaaaa..............",
    "....................aaaaaaabbbbbbbddaaaaaaa................",
    "......................aaaaaaabbbddaaaaaaa..................",
    "........................aaaaaaabaaaaaaa....................",
    "..........................aaaaaaaaaaa......................",
    "............................aaaaaaa........................",
    "..............................aaa.........................."
  ] };
  const binding = { x: -3, y: 7, rows: [
    "....KKK............................",
    "...KDDDK...........................",
    "..KDWCSDK..........................",
    ".KDWCDSSDKKK.......................",
    "KDWSDKDBKDDDK......................",
    "KDSDKKDKDWCSDKKKK..................",
    "KSBDKKKDWCDSSKDDDK.................",
    "KDBDKKDWSDKDKDWCSDK................",
    ".KDDKKDSDKKKDWCDSSDKKK.............",
    "..KK.KSBDKKDWSDKDBKDDDK............",
    ".....KDBDKKDSDKKDKDWCSDKKKK........",
    "......KDDKKSBDKKKDWCDSSKDDDK.......",
    ".......KK.KDBDKKDWSDKDKDWCSDK......",
    "...........KDDKKDSDKKKDWCDSSDKKK...",
    "............KK.KSBDKKDWSDKDBKDDDK..",
    "...............KDBDKKDSDKKDKDWCSDK.",
    "................KDDKKSBDKKKDWCDSSDK",
    ".................KK.KDBDKKDWSDKDBDK",
    ".....................KDDKKDSDKKDDBK",
    "......................KK.KSBDKKDDDK",
    ".........................KDBDK.KKK.",
    "..........................KDDK.....",
    "...........................KK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 20, 1, 1);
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
    const t = frame % 62;
    const lift=pulse(t,6,22,25,44);
    paint(pages);
    // 表紙はリングの軸を残して開き、自由端に厚みを付ける
    const width=Math.round(26*(1-.19*lift));
    const rise=13+Math.round(4*lift);
    const slope=rise/width;
    for(let x=0;x<=30+width;x++){
      const first=Math.max(0,x-width),last=Math.min(30,x);
      const top=13+Math.floor(first*.5-(x-first)*slope);
      const bottom=13+Math.floor(last*.5-(x-last)*slope);
      for(let y=top;y<=bottom;y++){
        const u=Math.max(0,Math.min(width,(13+x*.5-y)/(.5+slope)));
        const sx=Math.round(x-u+u*26/width),sy=Math.floor(13+(x-u)*.5-u*13/width);
        let color=cover.rows[sy-cover.y]?.[sx-cover.x]||".";
        if(color===".")color="c";
        if(y===top)color="a";
        else if(x>=width&&y<=top+2)color=y===top+1&&lift>.25&&x<width+10?"n":"d";
        else if(x>=30&&y===bottom)color="b";
        else if(x>30&&y===bottom-1)color="c";
        dot(x,y,color);
      }
      dot(x,bottom+1,"b");
      dot(x,bottom+2,"a");
    }
    paint(binding);
    return canvas;
  };
})();
return notebook_iso;
},
function(){
const book_iso = (() => {
  // 本　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#cf3632", E: "#a62329", M: "#76162c",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#b54e27",
    H: "#651c1c", T: "#cd8d3a", F: "#ffeec4", I: "#ffd586",
    J: "#9c3425", j: "#401824"
  };
  const block = { x: -1, y: -1, rows: [
    "...........................K.................................",
    ".........................KKHKK...............................",
    ".......................KKHHHHHKK.............................",
    ".....................KKHHHHTFHHHKK...........................",
    "....................KHHHHTFFFFFHHHKK.........................",
    "..................KKHHHHFFFFFFFFFHHHKK.......................",
    "................KKHHHHFFFFFFFFFFFFFHHHKK.....................",
    "...............KHHHHTFFFFFFFFFFFFFFFFHHHKK...................",
    ".............KKHHHHFFFFFFFFFFFFFFFFFFFFHHHKK.................",
    "...........KKHHHHFFFFFFFFFFFFFFFFFFFFFFFFHHHKK...............",
    ".........KKHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHKK.............",
    "......K.KHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHKK...........",
    ".....KHKHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHKK.........",
    "...KKHHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHKK.......",
    "..KHHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHKK.....",
    ".KHHHJHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHKK...",
    "KHHJJJJJHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHKK.",
    "KHJJJJJJJJHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIHHK",
    "KHOOJJJJJJJJHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHK",
    "KHOOOOJGJJJJJJHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIHHK",
    "KHOOOOOYYGJJJJJJHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIHHK",
    "KHOOOOOYYYYGJJJJJJHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIHHK",
    "KHJOOOOYYYYGJJJJJJJJHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFFIIIIIFIHHK",
    "KHHJJOOGGYYGOOJJJJJJJJHHHHHHHFFFFFFFFFFFFFFFFFFFFIIIIIFFIIHHK",
    "KHHJJJJGGGGGOOOOJJJJJJJJHHHHHHHFFFFFFFFFFFFFFFFIIIIIFFIITIHHK",
    "KHHHJJJGGGGGOOOOOOJJJJJJJJHHHHHHHFFFFFFFFFFFFIIIIIFFIITTIIHHK",
    "KHHJHHJGGGGGOOOOOOOOJJJJJJJJHHHHHHHFFFFFFFFIIIIIFFIITTIIIIHHK",
    "KHMJJJHTGGGGJOOOOOOOOOJJGJJJJJHHHHHHHFFFFIIIIIFFIITTIIIIFIHHK",
    "KHHMMJJTTTGGJJJOOOOOOOOOYYGJJJJJHHHHHFFIIIIIFFIITTMIIIFFIIEEK",
    "KHHJJMMTTTTTJJJJJOOOOOOOYYYYGJJJJJHHHIIIIIFFIITTMMMIFFIIITEEK",
    ".KHHHJJMTTTTHHJJJJJOOOOOYYYYGJJJJJHHHIIIFFIITTMMMRMFIIITTEEEK",
    "..KHHHHJJMTTJJHHJJJJJOOOGGYYGOJJJJHHHIFFIITTMMMRRRMIITTEEEEEK",
    "...KHHHHHJJMMJJJHHJJJJJOGGGGGOOOJJHHHFIITTMMMRRRREMTTEEEEEHHK",
    "....KHHHHHHJJMMJJJHHJJJJGGGGGOOOJJHHHITTIIMRRRRRREMEEEEEHHHK.",
    ".....KKHHHHHHJJMMJJJHHJJGGGGGOOOOJHHHTIIIIMRPRRRREMEEEHHHKK..",
    ".......KKHHHHHHJJMMJJJHHTGGGGOOOOJHHHIIIFFMRPRRRREMEHHHKK....",
    ".........KKHHHHHHJJMMJJJTTTGGJJOOJHHHIFFIIMRPRRRREMHHKK......",
    "...........KKHHHHHHHJMMJTTTTTJJJJJHHHFIIITMRPRRRRERMK........",
    ".............KKHHHHHHHJMMTTTTHJJJJHHHIITTEMRPRRRRERMK........",
    "...............KKHHHHHHHJMMTTJHHJJHHHTTEEEMRPRRRRERMK........",
    ".................KKHHHHHHHJMMJJJJJHHHEEEEEMRPRRRRERMK........",
    "...................KKHHHHHHHJMMJJJHHHEEEHHMRPRRRRERMK........",
    ".....................KKHHHHHHHJJJJHHEEHHHKMRRRRRRRRMK........",
    ".......................KKHHHHHHHJJHEHHHKKKMRRRMRRRRMK........",
    ".........................KKHHHHHHHHHHKK..KMRRRMMMRRMK........",
    "...........................KKHHHHHHKK....KMRRMKKMMMMK........",
    ".............................KKHHKK......KMRRMK.KKMMK........",
    "...............................KK........KMRMK....KK.........",
    ".........................................KMMK................",
    ".........................................KMMK................",
    ".........................................KMK.................",
    "..........................................K.................."
  ] };
  const cover = { x: -1, y: -1, rows: [
    "...........................j.................................",
    ".........................jjHjj...............................",
    ".......................jjHHEEHjj.............................",
    ".....................jjHHIOOEEEHjj...........................",
    "...................jjHHIIEEMOOEEEHjj.........................",
    ".................jjHHIIEEMMMMMOOEEEHjj.......................",
    "...............jjHHIIEEMMMMRRMMMOOEEEHjj.....................",
    ".............jjHHIIEEMMMMRRRRRRMMMOOEEEHjj...................",
    "...........jjHHIIEEEMMMRRRRRRRRRRMMMOOEEEHjj.................",
    ".........jjHHIIEEEMMMRRRRRRRRRRRRRRMMMOOEEEHjj...............",
    ".......jjHHIIEEEMMMRRRRRRRRRRRRRRRRRRMMMOOEEEHjj.............",
    ".....jjHHIIEEEEMMRRRRRRRRRRRRRRRRRRRRRRMMMOOEEEHjj...........",
    "...jjOJJJHHEEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRMMOOEEEHjj.........",
    "..jOOOOOJJJHHRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMOOEEEHjj.......",
    ".jOOOOOOOOJJJGHRRRRRRRRRRRRRRRRRRRRRRRRRRREEERMMOOEEEHjj.....",
    "jJJOOOOOOOOGGYGGHRRRRRRRRRRRRRRRRRRRRREEEEEEEEERMMOOEEEHjj...",
    "jJJJJOOOOOGYYGGYGGHRRRRRRRRRRRRRRREEEEEEEEEEEEEEEEMMOOEEEHjj.",
    "jJJMJJJOGYYGGYYGGJJHHRRRRRRRRRREEEEEEEEEEEEEEEEEEEEEMMOOEEEHj",
    ".jHJMMJGYGGYYGGTOOJJJHHRRRREEEEEEEEEEEEEEEEEEEEEEEEMMMEETEHHj",
    "..jHHJMTGGYGGGTOOOOOJJJHHEEEEEEEEEEEEEEEEEEEEEEEEMMMEETTHHHHj",
    "...jjHHTGTGGTTTOOOOOOOJJJHHEEEEEEEEEEEEEEEEEEEEMMMEETTHHHHHj.",
    ".....jjTTGGTTTJOOOOOOOOOJJJHHEEEEEEEEEEEEEEEEMMMEETTHHHHHjj..",
    ".......jTTTTTMJJJOOOOOOOOOJJJHHEEEEEEEEEEEEEMMMETTHHHHHjj....",
    "........jjTTHJMMJJJOOOOOOOOOJJGHHEEEEEEEEEMMMETTHHHHHjj......",
    "..........jjjHHJMMJJJOOOOOOOGGYGGHHEEEEEMMMETTHHHHHjj........",
    ".............jjHHJMMJJJOOOOGYYGGYGGHHEMMMMTTHHHHHjj..........",
    "...............jjHHHMMJJJGYYGGYYGGJJJHHMTTHHHHHjj............",
    ".................jjHHHMMGYGGYYGGTOOOJJHTHHHHHjj..............",
    "...................jjHHHTGGYGGGTOOOJJTHHHHHjj................",
    ".....................jjHTGTGGTTTOJJJJHHHHjj..................",
    ".......................jTTGGTTTJJJJJHHHjj....................",
    "........................jTTTTTMMJJJHHjj......................",
    ".........................jjTTHHHJJHjj........................",
    "...........................jjjjHHjj..........................",
    "...............................jj............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const lift=pulse(t,9,23,28,47);
    paint(block);
    turn(cover,10,20,-.079*lift*180/Math.PI,-Math.round(lift),-Math.round(lift));
    return canvas;
  };
})();
return book_iso;
},
function(){
const mug_iso = (() => {
  // マグカップ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#514968", S: "#8180a0", A: "#a7b5d3",
    C: "#dce9fb", W: "#fffcf6"
  };
  const cup = { x: -1, y: -2, rows: [
    "...................KKKKKKK......................................",
    ".............KKKKKKCCCCCCCKKKKKK................................",
    "..........KKKCCCCCWWWWWWWWWCCCCCKKK.............................",
    ".......KKKCCWWWWWWWWWWWWWWWWWWWWWCCKKK..........................",
    "......KCCWWWWWWWWBBBBBBBBBBBWWWWWWWWCCK.........................",
    "....KKCWWWWWBBBBBBBBBBBBBBBBBBBBBWWWWWCKK.......................",
    "...KCCWWWWBBBBBBSSSSSSSSSSSSSBBBBBBWWWWCCK......................",
    "..KCWWWWBBBBSSSSSSSSSSSSSSSSSSSSSBBBBWWWWCK.....................",
    ".KCWWWBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBWWWCK....................",
    ".KCWWBBSSSSSSSAAASSSSSSSSSSSSSSSSSSSSSBBWWCK.....KKKKKKK........",
    "KCWWBBSSSSSAAAAAAAAAAAAAAAAAAAASSSSSSSSBBWWCKKKKKCCCCCSSK.......",
    "KCWWBSSSSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBWWCKCCCCWWWWWCSSKK.....",
    "KCWWSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSWWCCWWWWWWWWWWCCSSK....",
    "KCWWSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASASSWWCWWWWWWWWWWWWWCSSK...",
    "KCWWSSAAAAAAAAAAACCCCCCCCCCCCCAAAAAAASASSWWCWWWWWWWCWWWWWWCSSK..",
    "KSCWWAAAAAAAACCCCCCCCCCCCCCCCCCCCCAAAAAAWWCSWWWCCCCACWWWWWCSSBK.",
    "KACWWWAAAAAACCCCCCCCCCCCCCCCCCCCCCCAAAAWWWCAWWCAAAAAACCWWWCASBK.",
    "KASCWWAAAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAWWCSACCAAAASSAACWWWWCSSK.",
    "KAASCCWWAAAACCCCCCCCCCCCCCCCCCCCCCCAAWWCCSAAAAASSBAABACWWWWCSSBK",
    "KAACSSCWWWAAACCCCCCCCCCCCCCCCCCCCCAWWWCSSAAAASSSBBBBAAACWWWCASBK",
    "KAACCSSCCWWWWWAAACCCCCCCCCCCCCAWWWWWCCSSAAAASSBBBKKKKAACWWWCASBK",
    "KAACCCCSSSCCWWWWWWWWWWWWWWWWWWWWCCCSSSAAAAAASBBBK...KAACWWWCASBK",
    "KAACCCCCCSSSCCCCCCWWWWWWWWWCCCCCSSSSAAAAAAAABBKK....KAACWWWCASBK",
    "KAACCCCCCCCCSSSCCCCCCCCCCCCCCSSSSCCCAAAAAAAABK......KACWWWWCASBK",
    "KAACCCCCCCCCCCCWSSSSSSSSSSSSSWWCCCCCAAAAAAAAK.......KBCWWWWCASBK",
    "KAACCCCCCCCCCCCWWWWWWWWWWWWWWWWCCCCCAAAAAAAAK.......KACWWWCASSBK",
    "KAACCCCCCCCCCCCWWWWWWWWWWWWWWWWWCCCCAAAAAAAAK.......KACWWWCASSBK",
    "KAACCCCCCCCCCCWWWWWWWWWWWWWWWWWWCCCCAAAAAAAAK.......KCWWWWCASBBK",
    "KAACCCCCCCCCCCWWWWWWWWWWWWWWWWWWCCCCAAAAAAAAK......KBCWWCWCASBK.",
    "KAACCCCCCCCCCCWWWWWWWWWWWWWWWWWWCCCCAAAAAAAK.......KCWWCWCASSBK.",
    ".KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCAAAAAAAK......KCWWCWWCASSBK.",
    ".KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCAAAAAAAK.....KBCWWCWCASSBBK.",
    ".KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCAAAAAAAK....KCCWWCWCAASSBK..",
    ".KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCAAAAAAAK..KKCWWWCWWCASSBBK..",
    ".KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCAAAAAAAKKKCCWWCCWWCASSBBK...",
    ".KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWCCCCAAAAAAACCCWWWCWWWCAASSBK....",
    ".KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWCCCCAAAAAAAWWWWCCWWCCAASSBBK....",
    ".KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWCCCCAAAAAAAWWWCWWWCAAASSBBK.....",
    ".KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWCCCCAAAAAAAWWWWWCCAASSSBBK......",
    "..KACCCCCCCCCCCWWWWWWWWWWWWWWWWWCCCCAAAAAAWWCCCCAAASSBBBK.......",
    "..KACCCCCCCCCCCWWWWWWWWWWWWWWWWCCCCCAAAAASCCAAAAASSSBBBK........",
    "..KACCCCCCCCCCCWWWWWWWWWWWWWWWWCCCCCAAAAASAAAAASSSBBBKK.........",
    "..KACCCCCCCCCCCCWWWWWWWWWWWWWWWCCCCAAAAAABASSSBBBBBBK...........",
    "..KAACCCCCCCCCCCWWWWWWWWWWWWWCCCCCCAAAAAABBBBBBBBBKK............",
    "..KAAAACCCCCCCCCCWWWWWWWWWWWWCCCCCCAAAAAASBBBBKKKK..............",
    "..KAAAAAACCCCCCCCCWWWWWWWWWWWCCCCCCAAAAASSKKKK..................",
    "...KAAAAACCCCCCCCCCWWWWWWWWWCCCCCCAAAASSSK......................",
    "....KAAAACCCCCCCCCCCWWWWWWCCCAAAAAAAAASSK.......................",
    ".....KKAAAACCCCCCCCCCCCCCCCCCAAAAAAAAAKK........................",
    ".......KBAAAAAAACCCCCCCCCCCCCAAAAAAABK..........................",
    "........KBBAAAAAAAAAAAAAAAAAAAAAAABBK...........................",
    ".........KKBBSSSAAAAAAAAAAAAASSSBBKK............................",
    "...........KKKBBBBSSSSSSSSSBBBBKKK..............................",
    "..............KKKKBBBBBBBBBKKKK.................................",
    "..................KKKKKKKKK....................................."
  ] };
  const gloss = { x: 4, y: 22, rows: [
    "W..............................",
    "WW.............................",
    "WWW.........................C..",
    "WWW.........................C..",
    "WWW.........................C..",
    "WWW.........................C..",
    "WWWW........................C..",
    "WWWW........................C..",
    "WWWW........................C..",
    "WWWW........................C..",
    "WWWW........................C..",
    "WWWW........................C..",
    "WWWW........................C..",
    "WWWW...........................",
    ".WWW...........................",
    ".WWW..........................A",
    ".WWW..........................A",
    ".WWW..........................A",
    ".WW..........................A.",
    "..W..........................A.",
    ".............................A.",
    "............................A..",
    "...........................A..."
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
    paint(cup);
    paint(gloss,Math.round(2*Math.cos(a)+1));
    const x=Math.round(3*Math.sin(a));
    line("W",15+x,18,25+x,18);
    line("W",17+x,19,23+x,19);
    return canvas;
  };
})();
return mug_iso;
},
function(){
const glass_iso = (() => {
  // コップ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#415174", S: "#719bc6", A: "#97ceeddc",
    C: "#cef5ffe9", W: "#efffff", x: "#96d9fc48"
  };
  const wall = { x: -26, y: -2, rows: [
    ".....................KKKKKKKKKKK.....................",
    "...............KKKKKKCCCCCCCCCCCKKKKKK...............",
    "...........KKKKCCCCCWWWWWWWWWWWWWCCCCCKKKK...........",
    ".........KKCCCWWWWWWWWSSSSSSSSSWWWWWWWWCCCKK.........",
    ".......KKCCWWWWSSSSSAAAAAAAAAAAAASSSSSWWWWCCKK.......",
    ".....KKCWWWWSSAAAACCAAAAAAAAAAAAAAAAAAASSWWWWCKK.....",
    "....KCWWWSSAAACCCCAxxxxxxxxxxxxxxxCCAAAAAASSWWWCK....",
    "...KCWWSSAACCCxxxxxxxxxxxxxxxxxxxxxxCCCCAAAASSWWCK...",
    "..KCWWSAACCxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAAASWWCK..",
    ".KCWWSACCxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCxAASWWCK.",
    ".KWWSCCxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCxAASWWK.",
    "KCWWAAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxAAWWCK",
    "KCWWAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxAWWCK",
    "KCWWAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxAWWCK",
    "KBWWSxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSWWBK",
    "KBCWWSxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSWWCBK",
    "KBBCAWSxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSWWCBBK",
    ".KBBCAASxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSWWSBBK.",
    ".KBBBCWAASSxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSSWWSSBBBK.",
    ".KBSABBCWAAWSSxxxxxxxxxxxxxxxxxxxxxxxxxSSWWWSSBBASBK.",
    ".KBSAABBBCCAAAWSSSSxxxxxxxxxxxxxxxSSSSWWWSSSBBBAASBK.",
    ".KBSAAACBBBCCCAAWWWWWWSSSSSSSSSWWWWWWWWSSCBBBCAAASBK.",
    ".KBSAAACCCBBBBBCCCCCWWWWWWWWWWWWWCCCCCBBBBBxCCAAASBK.",
    ".KBSAAACCCCAxBBBBBBBBCCCCCCCCCCCBBBBBBBBxxxxCCAAASBK.",
    "..KBSAAACCCCAxxxxBBBBBBBBBBBBBBBBBBBxxxxxxxCCAAASBK..",
    "..KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK..",
    "..KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK..",
    "..KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK..",
    "..KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK..",
    "..KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK..",
    "..KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK..",
    "...KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK...",
    "...KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK...",
    "...KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK...",
    "...KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK...",
    "...KBSAAAACCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK...",
    "...KBSAAAACCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK...",
    "...KBSAAAACCCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK...",
    "....KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK....",
    "....KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK....",
    "....KBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxxCCAAASBK....",
    "....KBSAAACCCCAxxxxAAAAAAAAAAAAAAAxxxxxxxCCAAASBK....",
    "....KBSAAACCCCAxAAAxxxxxxxxxxxxxxxAAAxxxxCCAAASBK....",
    "....KBSAAACCCCAAxxxCCCCCCCCCCCCCCCxxxAACxCCAAASBK....",
    "....KBSAAACCAAxxCCCxxxxxxxxxxxxxxxCCCxxAACCAAASBK....",
    "....KBSAAACAxxCCxxxxxxxxxxxxxxxxxxxxxCCxxACAAASBK....",
    ".....KBSACAxxCxxxxxxxxxxxxxxxxxxxxxxxxxCxxACASBK.....",
    ".....KBSACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxCASBK.....",
    ".....KBSCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxACSBK.....",
    ".....KBSCAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxACSBK.....",
    ".....KBSCAAxxCxxxxxxxxxxxxxxxxxxxxxxxxxCxxAACSBK.....",
    ".....KBSACAxxxCxxxxxxxxxxxxxxxxxxxxxxxCxxxACASBK.....",
    ".....KBSACCAAxxCCCxxxxxxxxxxxxxxxxxCCCxxAACCASBK.....",
    "......KSSACCAAxxxCCCCCxxxxxxxxxCCCCCxxxAAWCASSK......",
    "......KBSAAWWCAAAxxxCCCCCCCCCCCCCxxxAAAWWAASSBK......",
    ".......KBSSAAWWCCAAAAAxxxxxxxxxAAAAACCWCAASSBK.......",
    ".......KBBSSAAAWWCCCCAAAAAAAAAAACCCCCAAASSSBBK.......",
    "........KBBSSSAAAWWWWCCCCCCCCCCCCAAAAAASSSBBK........",
    ".........KBBBSSSAAAAAWWWWWWWWWWAAAAAASSSBBBK.........",
    "..........KKBBBSSSSSSAAAAAAAAAAASSSSSSBBBKK..........",
    "............KKBBBBBSSSSSSSSSSSSSSSBBBBBKK............",
    "..............KKKBBBBBBBBBBBBBBBBBBBKKK..............",
    ".................KKKKKBBBBBBBBBKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };
  const shineGlass = { x: -20, y: 18, rows: [
    "W.......................................",
    "WWW.....................................",
    "WWWW....................................",
    "WWWW......C.............................",
    ".WWW.....CCCC...........................",
    ".WWW....CCCC...........................C",
    ".WWWW..CCCCC..........................CC",
    ".WWWW.CCCCC...........................CC",
    ".WWWWCCCCC...........................CCC",
    ".WWWWCCCC............................CC.",
    ".WWWW.CCC............................CC.",
    ".WWWW.CC............................CCC.",
    "..WWWWC.............................CCW.",
    "..WWWW..............................CCW.",
    "..WWWW..............................CCW.",
    "..WWWW.............................CCWC.",
    "..WWWW.............................CCWC.",
    "..WWWW.............................CCW..",
    "..WWWWW............................CCW..",
    "..WWWWW...........................CCCW..",
    "...WWWW...........................CCCW..",
    "...WWWW...........................CCWC..",
    "...WWWW...........................CCW...",
    "...WWWW............................CW...",
    "...WWWW............................W....",
    "....WW.............................W....",
    "....WW.............................W....",
    ".....W.................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 10, 1, 1);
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
    paint(wall);
    const x=Math.round(2*Math.sin(t*Math.PI/30));
    paint(shineGlass,x);
    line("W",-5+2*x,21,3+2*x,21);
    line("C",-4+2*x,51,1+2*x,51);
    return canvas;
  };
})();
return glass_iso;
}
]);
