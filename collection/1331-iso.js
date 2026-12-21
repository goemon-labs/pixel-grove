window.pixelBatch("1331-iso",[
function(){
const hoe_iso = (() => {
  // 鍬　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", O: "#c36b32",
    H: "#703422", q: "#363047", b: "#455173", T: "#e99147",
    F: "#ffe6a9", I: "#ffc779", J: "#9c4926"
  };
  const head = { x: -1, y: -3, rows: [
    ".........................................KKKKK................",
    "........................................KHOHHHK...............",
    ".......................................KJTTOJHHK..............",
    "......................................KJTTTTTHHK..............",
    "....................................KKJITIIITTHHK.............",
    "...................................KqqqqTTTTTTTHK.............",
    "..................................KqSSSDqqqqTTTHK.............",
    ".................................KqSCCCCCSSDqqTK..............",
    "................................KqSCAAAAAAASSDqqKK............",
    "................................KqCAAWAAAAAAASSDqqKK..........",
    "...............................KqCAAWDAAAAAAAAASSDqqKK........",
    "..............................KqSCAWAADDAACCAAAASSSDqqK.......",
    ".............................KqSCAAWAAAADDAACCASSSSSSDqK......",
    "............................KqDCAADDDAAAAADDASCCCSSSDqBqK.....",
    "............................KqCAADWWSDAAAAASDSSSSCCDqSBqK.....",
    "...........................KqSSSWDWSBDAAASSSDSSSSBBBqSSBqK....",
    "..........................KqDDDBBDBBDDSSSSSSSDBBBBBqSSSBqK....",
    "...........................KqDDDBBDDDSSSSSSSBDBBBDqSSSSSBqK...",
    "...........................KJqqDDBBBBBBSSSBBBBDDDqASSSSSBqK...",
    "..........................KJITTqDDDBBBBBBBBBBBDDqAASSSSSBqK...",
    ".........................KJITTTOqDDDBBBBBBBBDDqqSAASSSSSBBqK..",
    ".........................KOITTOJJqqDDBBBBBDqqqSSSSASSSSSSBqK..",
    "........................KJITTTOJJqDqDDDBDqqCASSSSSASSSSSSBqK..",
    ".......................KJITTTOJJHqDDqqDqqAbACASSSSASSSSSSBqK..",
    "......................KJITTTOJJHHqDDBSqAAAAbCASSSSSASSSSSSqK..",
    "......................KOITTOJJJHHqDDBSSAAAAbCASSSSSASSSSSSBqK.",
    ".....................KJITTTOJJHHHqDDDSSAAAAbCASSSSSASSSSSSBqK.",
    "....................KJITTTOJJHHHHqDDDBSAAAAbACSSSSSSSSSSSSBqK.",
    "...................KJITTTOJJJHHHKKqDDBSSAAAbACASSSSSSSSSSBCqK.",
    "..................KJITTTOJJJHHHK.KqDDBSSAAAAbCASSSSSSSSBBCCqK.",
    "..................KOITTOJJJHHHK..KqDDBSSAAAAbAASSSSSSBBCCCCCqK",
    ".................KJITTTOJJHHHHK..KqDDBSSAAAAbAASSSSBBCCCCCCCqK",
    "................KJIFTOOJJJHHHK...KqDDBSSAAAAAAAASBBWWCCCCCWCqK",
    "...............KJIFTOOJJJHHHK....KqDDDSSAAAAAAABBWWWWWCCWWCBqK",
    "...............KOIFTOJJJHHHK.....KqDDDSSAAAAABBWWWWWWWWWCBBqK.",
    "..............KJIFTOOJJHHHK.......KqDDBSSAABBWWWWWWWWWCBBDqK..",
    ".............KJIFTOOJJHHHHK.......KqDDBSSBBCCCWWWWWWCBBDDqK...",
    "............KJIITOOJJHHHHK........KqDDBBBCCCCCWWWWCBBDDqqK....",
    "............KOITTOJJJHHHK.........KqDDBCCCCCCCWWCBBDDqqKK.....",
    "...........KJIITOOJJHHHK..........KqDDBCCCCCWWCBBDDqqKK.......",
    "..........KJIITOOJJHHHHK..........KqDDDCCCWWCBBDDqqKK.........",
    ".........KJIITTOJJHHHHK...........KqDDDCWWCBBDDqqKK...........",
    ".........KOITTOJJJHHHK.............KqDDCCBBDDqqKK.............",
    "........KJIITTOJJHHHK..............KqDDBBDDqqKK...............",
    ".......KJIITTOJJHHHHK..............KqDDDDqqKK.................",
    "......KJITTTOJJHHHHK...............KqDDqqKK...................",
    "......KOITTOJJJHHHK.................KqqKK.....................",
    ".....KJITTTOJJHHHK...................KK.......................",
    "....KJITTTOJJHHHHK............................................",
    "...KJITTTOJJHHHHK.............................................",
    "...KOITTOJJJHHHK..............................................",
    "..KJITTTOJJHHHK...............................................",
    ".KHHHHHOJJHHHHK...............................................",
    ".KHJJJHHJHHHHK................................................",
    "KHJTJJJJHHHHK.................................................",
    "KHHJTTJJHHHK..................................................",
    "KHHJJJTJJHHK..................................................",
    ".KHHHJJJHHK...................................................",
    ".KHHHHHHHK....................................................",
    "..KKHHHKK.....................................................",
    "....KKK......................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const swing=pulse(t,9,17,18,38)-.23*pulse(t,1,5,6,10)-.32*pulse(t,18,20,21,25);
    const pose=Math.round(7*swing);
    turn(head,6,50,pose*1.65,0,0,true);
    return canvas;
  };
})();
return hoe_iso;
},
function(){
const rake_iso = (() => {
  // 熊手　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", R: "#f43c49", M: "#7e1933", G: "#ffbc44",
    O: "#c36b32", H: "#703422", T: "#e99147", F: "#ffe6a9",
    I: "#ffc779", J: "#9c4926"
  };
  const shaft = { x: 1, y: 27, rows: [
    "........................KKK....",
    ".......................KJJJK...",
    "......................KTITJJK..",
    ".....................KTIIIOJJK.",
    "....................KTIIITOJJK.",
    "...................KTIIITOOJJHK",
    "..................KTIIITOOJJHK.",
    ".................KTIIITOOJJHHK.",
    "................KTIIITOOJJHHK..",
    "...............KTIIITOOJJHHK...",
    "..............KTIIITOOJJHHK....",
    ".............KTIIITOOJJHHK.....",
    "............KTIIITOOJJHHK......",
    "...........KOIIITOOOJHHK.......",
    "...........KTIIIOOOJHHK........",
    "..........KTIIITOOJHHK.........",
    ".........KTFIITOOJJHK..........",
    "........KTFIITOOOJHK...........",
    ".......KTFIITOOOJHHK...........",
    "......KTFIITOOOJHHK............",
    ".....KTFIITOOOJHHK.............",
    "....KTFIITOOJJHHK..............",
    "...KTIIITOOJJHHK...............",
    "..KHHIITOOJJHHK................",
    ".KHJJJHOOJJHHK.................",
    ".KHJTJJHJJHHK..................",
    "KHHJJTTJHHHK...................",
    ".KHHJJJJHHK....................",
    ".KHHHJJJHK.....................",
    "..KHHHHHK......................",
    "...KKHKK.......................",
    ".....K........................."
  ] };
  const teeth0 = { x: 16, y: -2, rows: [
    ".KKK......KKK................................",
    "KJJJK....KJJJK...............................",
    "KJFJK....KJFJK.....KKK.......................",
    "KJJTK....KJJTK....KJJJK......................",
    "KJJTJK...KJJTJK...KJFJK......................",
    "KJJJTK...KJJJTK..KJJJTK......................",
    "KJJJJJK.KJJIJJJK.KJIJTJK.....................",
    ".KJJJJK.KJIJJJJKKJJIJJTK...KKK...............",
    ".KJJJJK.KJIJJJJKKJIJJJJJK.KJJJK..............",
    ".KJIJK..KJIJKKKKJJIJKJJJKKJJFJK..............",
    ".KJIJK..KJIJK..KJIJJKJJJKJJJJTK..............",
    ".KJIJK..KJIJK..KJIJK.KKKJJIJJTJK.............",
    ".KJIJK..KJIJK.KJJIJK...KJIJJJJTK.............",
    ".KJIJJK.KJIJK.KJIJJK..KJJIJKKJJJK............",
    ".KJJIJKKJJIJKKJJIJK..KJJIJJKKJJJK.KKK........",
    "..KJIJKKJIJJKKJIJJK.KJJIJJK.KJJJKKJJJK.......",
    "..KJIJKKJIJKKJJIJK.KJJIJJK...KKKJJJFJK.......",
    "..KJIJKKJIJKKJIJJKKJJIJJK.....KJJIJJTK.......",
    "..KJOOKKJOOKJJIJK.KJIJJK....KKJJIJJJTJK......",
    "..KJIJKKJIJKJIJJKKJJIJK....KJJJIJJKJJTK......",
    "..KJIJKJJIKJJOOKKJJIJJK..KKJJIIJJK.KJJJK.....",
    "..KJIJKJIJKJIJJKJJIJJK..KJJJIJJJK..KJJJK.....",
    "..KJIJKJIKJJIJKJJOOJK..KJJIIJJKK...KJJJK.....",
    "..KJIJKJIKJIJKJJIJJK.KKJJIJJJK......KKKKK....",
    "..KJJKJJKJJIKJJIJJK.KJJJIJJKK.....KKKJJJJK...",
    "...KJKJIKJIKJJIJJKKKJJIIJJK....KKKJJJJJFJK...",
    "...KJKJKJJIKJIJJKKJJJOOJJK.KKKKJJJJIIIJJTK...",
    "...KJKJKJIKJJIJKJJJIIJJKKKKJJJJJIIIJJJJJTJK..",
    "...KKJKJJKJJIKKJJIIJJKKKJJJJIIIIJJJJKKKJJTK..",
    "...KKJKJKJJKKJJJIJKKKJJJJIIIJJJJJKKK...KJJJK.",
    "...KKKJKJKKJJJKKKKJJJJIOOJJJJKKKK......KJJJK.",
    "....KKKJKJJKKKJJJJJIIIJJJJKKK..........KJJJK.",
    ".....KKKJKKJJJJIIIIJJJJKKK..............KKK..",
    "......KKKJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".......KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK..",
    "........KKJIIIIIIIIIIIIIOOIIIIIIIIIIIIIJFJK..",
    ".........KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJTK..",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJTJK.",
    ".......................................KJJTK.",
    "........................................KJJJK",
    "........................................KJJJK",
    "........................................KJJJK",
    ".........................................KKK."
  ] };
  const teeth1 = { x: 17, y: -1, rows: [
    ".KKK......KKK................................",
    "KJJJK....KJJJK...............................",
    "KJFJK....KJFJK.....KKK.......................",
    "KJJTK....KJJTK....KJJJK......................",
    "KJJTJK..KJJJTJK..KJJFJK......................",
    "KJJJTK..KJIJJTK..KJJJTK......................",
    "KJIJJJK.KJIJJJJKKJJIJTJK.....................",
    "KJIJJJK.KJIJJJJKKJIJJJTK...KKK...............",
    "KJIJJJK.KJIJJJJKJJIJKJJJK.KJJJK..............",
    "KJIJJK.KJJIJKKKKJIJJKJJJKKJJFJK..............",
    "KJJIJK.KJIJJK.KJJIJKKJJJKJJJJTK..............",
    ".KJIJK.KJIJK..KJIJJK.KKKJJIJJTJK.............",
    ".KJIJK.KJIJK.KJJIJK...KJJIJJJJTK.............",
    ".KJIJK.KJIJK.KJIJJK..KJJIJJKKJJJK............",
    ".KJIJKKJJIJKKJJIJK..KJJIJJK.KJJJK.KKK........",
    ".KJIJKKJIJJKKJIJJK.KJJIJJK..KJJJKKJJJK.......",
    ".KJIJKKJIJKKJJIJK.KJJIJJK....KKKJJJFJK.......",
    ".KJOOKKJOOKKJIJJKKJJIJJK.....KJJJIJJTK.......",
    ".KJIJKKJIJKJJIJKKJJIJJK....KKJJIIJJJTJK......",
    ".KJIJKJJIKJJOOJKJJIJJK...KKJJJIJJJKJJTK......",
    ".KJIJKJIJKJIJJKJJIJJK...KJJJIIJJKK.KJJJK.....",
    ".KJIJKJIKJJIJKJJOOJK..KKJJIIJJJK...KJJJK.....",
    ".KJIJKJIKJIJKJJIJJK.KKJJJIJJJKK....KJJJK.....",
    ".KJJKJJKJJIKJJIJJK.KJJJIIJJKK.......KKKKK....",
    "..KJKJIKJIKJJIJJKKKJJIIJJJK.....KKKKJJJJJK...",
    "..KJKJKJJIKJIJJKKJJJOOJJKK..KKKKJJJJJIJFJK...",
    "..KJKJKJIKJJIJKJJJIIJJKKKKKKJJJJJIIIIJJJTK...",
    "..KKJKJJKJJIKKJJIIJJKKKKJJJJJIIIIJJJJJKJTJK..",
    "..KKJKJKJJKKJJJIJKKKJJJJJIIIIJJJJJKKKKKJJTK..",
    "..KKKJKJKKJJJKKKKJJJJIOOIJJJJJKKKK.....KJJJK.",
    "...KKKJKJJKKKJJJJJIIIJJJJJKKKK.........KJJJK.",
    "....KKKJKKJJJJIIIIJJJJKKKK.............KJJJK.",
    ".....KKKJKKKKKKKKKKKKKKKKKKKKKKKK.......KKK..",
    "......KKKJJJJJJJJJJJJJJJJJJJJJJJJKKKKKKKKK...",
    ".......KKJIIIIIIIIIIIIIOOIIIIIIIJJJJJJJJJJK..",
    "........KJJJJJJJJJJJJJJJJJJJJJJJIIIIIIIJFJK..",
    ".........KKKKKKKKKKKKKKKKKKKKKKJJJJJJJJJJTK..",
    "...............................KKKKKKKKKJTJK.",
    ".......................................KJJTK.",
    "........................................KJJJK",
    "........................................KJJJK",
    "........................................KJJJK",
    ".........................................KKK."
  ] };
  const teeth2 = { x: 18, y: 0, rows: [
    ".KKK......KKK................................",
    "KJJJK....KJJJK...............................",
    "KJFJK....KJFJK.....KKK.......................",
    "KJJTK...KJJJTK....KJJJK......................",
    "KJJTJK..KJIJTJK..KJJFJK......................",
    "KJJJTK..KJIJJTK..KJJJTK......................",
    "KJIJJJK.KJIJJJJKKJJIJTJK.....................",
    "KJIJJJKKJJIJJJJKJJIJJJTK...KKK...............",
    "KJIJJJKKJIJJJJJKJIJJKJJJK.KJJJK..............",
    "KJIJKK.KJIJKKKKJJIJKKJJJKKJJFJK..............",
    "KJIJK.KJJIJK..KJIJJKKJJKKJJJJTK..............",
    "KJIJK.KJIJJK.KJJIJK..KKJJJIJJTJK.............",
    "KJIJK.KJIJK.KJJIJJK..KJJIIJJJJTK.............",
    "KJIJK.KJIJK.KJIJJK..KJJIJJJKKJJJK............",
    "KJIJKKJJIJKKJJIJK..KJJIJJKK.KJJJK.KKK........",
    "KJIJKKJIJJKJJIJJKKKJJIJJK...KJJJKKJJJK.......",
    "KJOOKKJOOKKJIJJKKJJJIJJK.....KKKJJJFJK.......",
    "KJIJKKJIJKJJIJKKJJIIJJK.....KKJJJIJJTK.......",
    "KJIJKJJIKJJOOJKJJIJJJK....KKJJJIIJJJTJK......",
    "KJIJKJIJKJIJJKJJIJJKK...KKJJJIIJJJKJJTK......",
    "KJIJKJIKJJIJKJJOOJK...KKJJJIIJJJKK.KJJJK.....",
    "KJIJKJIKJIJKJJIJJK..KKJJJIIJJJKK...KJJJK.....",
    "KJJKJJKJJIKJJIJJK.KKJJJIIJJJKK.....KJJJK.....",
    ".KJKJIKJIKJJIJJKKKJJJIIJJJKK........KKKKK....",
    ".KJKJKJJIKJIJJKKJJJOOJJJKK....KKKKKKJJJJJK...",
    ".KJKJKJIKJJIJKJJJIIJJJKKKKKKKKJJJJJJJIJFJK...",
    ".KKJKJJKJJIKKJJIIJJKKKKKJJJJJJJIIIIIIJJJTK...",
    ".KKJKJKJJKKJJJIJKKKJJJJJJIIIIIIJJJJJJJKJTJK..",
    ".KKKJKJKKJJJKKKKJJJJIOOIIJJJJJJJKKKKKKKJJTK..",
    "..KKKJKJJKKKJJJJJIIIJJJJJJKKKKKK.......KJJJK.",
    "...KKKJKKJJJJIIIIJJJJKKKKK.............KJJJK.",
    "....KKKJKKKKKKKKKKKKKKKKKKKK...........KJJJK.",
    ".....KKKJJJJJJJJJJJJJJJJJJJJKKKKKKKKK...KKK..",
    "......KKJIIIIIIIIIIIIIOOIIIJJJJJJJJJJKKKKK...",
    ".......KJJJJJJJJJJJJJJJJJJJIIIIIIIIIJJJJJJK..",
    "........KKKKKKKKKKKKKKKKKKJJJJJJJJJJIIIJFJK..",
    "..........................KKKKKKKKKJJJJJJTK..",
    "...................................KKKKKJTJK.",
    ".......................................KJJTK.",
    "........................................KJJJK",
    "........................................KJJJK",
    "........................................KJJJK",
    ".........................................KKK."
  ] };
  const teeth3 = { x: 18, y: 1, rows: [
    "..KKK......KKK................................",
    ".KJJJK....KJJJK...............................",
    ".KJFJK....KJFJK.....KKK.......................",
    ".KJJTK...KJJJTK....KJJJK......................",
    ".KJJTJK..KJIJTJK..KJJFJK......................",
    ".KJJJTK.KJJIJJTK.KJJJJTK......................",
    ".KJIJJJKKJIJJJJJKKJIJJTJK.....................",
    ".KJIJJJKKJIJKJJJKJJIJJJTK...KKK...............",
    "KJJIJJJKJJIJKJJKJJIJJKJJJKKKJJJK..............",
    "KJIJJKKKJIJJKKKJJIJJKKJJJKJJJFJK..............",
    "KJIJK..KJIJK..KJIJJK.KJJKJJIJJTK..............",
    "KJIJK.KJJIJK.KJJIJK...KKJJIJJJTJK.............",
    "KJIJK.KJIJJKKJJIJJK..KJJJIJJKJJTK.............",
    "KJIJKKJJIJKKJJIJJK.KKJJIIJJK.KJJJK............",
    "KJIJKKJIJJKKJIJJK.KJJJIJJJK..KJJJKKKKK........",
    "KJOOKKJOOKKJJIJK.KJJIIJJKK...KJJKKJJJJK.......",
    "KJIJKKJIJKJJIJJKKJJIJJJK.....KKKJJJJFJK.......",
    "KJIJKJJIKJJOOJKJJJIJJKK....KKJJJJIIJJTK.......",
    "KJIJKJIJKJIJJKJJIIJJK....KKJJJIIIJJJJTJK......",
    "KJIJKJIKJJIJKJJOOJJK..KKKJJJIIJJJJKKJJTK......",
    "KJIJKJIKJIJKJJIJJKK.KKJJJJIIJJJKKK..KJJJK.....",
    "KJJKJJKJJIKJJIJJK.KKJJJIIIJJJKK.....KJJJK.....",
    ".KJKJIKJIKJJIJJKKKJJJIIJJJJKK.......KJJJK.....",
    ".KJKJKJJIKJIJJKKJJJOOJJJKKK........KKKKKKK....",
    ".KJKJKJIKJJIJKJJJIIJJJKK.KKKKKKKKKKJJJJJJJK...",
    ".KKJKJJKJJIKKJJIIJJKKKKKKJJJJJJJJJJJIIIJFJK...",
    ".KKJKJKJJKKJJJIJKKKJJJJJJJIIIIIIIIIIJJJJJTK...",
    ".KKKJKJKKJJJKKKKJJJJIOOIIIJJJJJJJJJJJKKKJTJK..",
    "..KKKJKJJKKKJJJJJIIIJJJJJJJKKKKKKKKKK..KJJTK..",
    "...KKKJKKJJJJIIIIJJJJKKKKKK.............KJJJK.",
    "....KKKJKKKKKKKKKKKKKKKKKKK.............KJJJK.",
    ".....KKKJJJJJJJJJJJJJJJJJJJKKKKKK.......KJJJK.",
    "......KKJIIIIIIIIIIIIIOOIIJJJJJJJKKKKKK..KKK..",
    ".......KJJJJJJJJJJJJJJJJJJIIIIIIJJJJJJJKKKK...",
    "........KKKKKKKKKKKKKKKKKJJJJJJJIIIIIIJJJJJK..",
    ".........................KKKKKKJJJJJJJIIJFJK..",
    "...............................KKKKKKJJJJJTK..",
    ".....................................KKKKJTJK.",
    "........................................KJJTK.",
    ".........................................KJJJK",
    ".........................................KJJJK",
    ".........................................KJJJK",
    "..........................................KKK."
  ] };
  const teeth4 = { x: 18, y: 2, rows: [
    "...KKK......KKK................................",
    "..KJJJK....KJJJK...............................",
    "..KJFJK....KJFJK.....KKK.......................",
    "..KJJTK...KJJJTK....KJJJK......................",
    "..KJJTJK..KJIJTJK..KJJFJK......................",
    ".KJJJJTK.KJJIJJTK.KJJJJTK......................",
    ".KJIJJJJKKJIJJJJJKJJIJJTJK.....................",
    ".KJIJJJJKJJIJKJJKJJIJJJJTK...KKK...............",
    ".KJIJJJJKJIJJKJKJJIJJKKJJJKKKJJJK..............",
    ".KJIJKKKJJIJK.KKJIJJK.KJJKKJJJFJK..............",
    ".KJIJK.KJIJJK.KJJIJK..KJKJJJIJJTK..............",
    "KJJIJKKJJIJK.KJJIJJK..KKJJIIJJJTJK.............",
    "KJIJJKKJIJJKKJJIJJK.KKJJJIJJJKJJTK.............",
    "KJIJKKJJIJKKJJIJJK.KJJJIIJJKK.KJJJK............",
    "KJOOKKJOOJKJJIJJKKKJJIIJJJK...KJJJKKKKK........",
    "KJIJKKJIJKJJIJJKKJJJIJJJKK....KJKKKJJJJK.......",
    "KJIJKJJIKJJOOJKJJJIIJJKK.....KKKJJJJJFJK.......",
    "KJIJKJIJKJIJJKJJIIJJJK....KKKJJJJIIIJJTK.......",
    "KJIJKJIKJJIJKJJOOJJKK..KKKJJJJIIIJJJJJTJK......",
    "KJIJKJIKJIJKJJIJJKK.KKKJJJJIIIJJJJKKKJJTK......",
    "KJJKJJKJJIKJJIJJK.KKJJJJIIIJJJJKKK...KJJJK.....",
    ".KJKJIKJIKJJIJJKKKJJJIIIJJJJKKK......KJJJK.....",
    ".KJKJKJJIKJIJJKKJJJOOJJJJKKK.........KJJJK.....",
    ".KJKJKJIKJJIJKJJJIIJJJKKK......KKKKKKKKKKKK....",
    ".KKJKJJKJJIKKJJIIJJKKKKKKKKKKKKJJJJJJJJJJJJK...",
    ".KKJKJKJJKKJJJIJKKKJJJJJJJJJJJJJIIIIIIIIJFJK...",
    ".KKKJKJKKJJJKKKKJJJJIOOIIIIIIIIIJJJJJJJJJJTK...",
    "..KKKJKJJKKKJJJJJIIIJJJJJJJJJJJJJKKKKKKKKJTJK..",
    "...KKKJKKJJJJIIIIJJJJKKKKKKKKKKKK.......KJJTK..",
    "....KKKJKKKKKKKKKKKKKKKKKK...............KJJJK.",
    ".....KKKJJJJJJJJJJJJJJJJJJKKKKK..........KJJJK.",
    "......KKJIIIIIIIIIIIIIOOIJJJJJJKKKKK.....KJJJK.",
    ".......KJJJJJJJJJJJJJJJJJIIIIIJJJJJJKKKKK.KKK..",
    "........KKKKKKKKKKKKKKKKJJJJJJIIIIIJJJJJJKKK...",
    "........................KKKKKJJJJJJIIIIIJJJJK..",
    ".............................KKKKKJJJJJJIJFJK..",
    "..................................KKKKKJJJJTK..",
    ".......................................KKKJTJK.",
    ".........................................KJJTK.",
    "..........................................KJJJK",
    "..........................................KJJJK",
    "..........................................KJJJK",
    "...........................................KKK."
  ] };
  const teeth5 = { x: 18, y: 3, rows: [
    "...KKK......KKK................................",
    "..KJJJK....KJJJK...............................",
    "..KJFJK...KJJFJK.....KKK.......................",
    "..KJJTK...KJJJTK....KJJJK......................",
    ".KJJJTJK.KJJIJTJK..KJJFJK......................",
    ".KJIJJTK.KJIJJJTK.KJJJJTK......................",
    ".KJIJJJJKJJIJKJJJKJJIJJTJK.....................",
    ".KJIJJJJKJIJJKJJKJJIJJJJTK...KKK...............",
    ".KJIJJJKJJIJKKJKJJIJJKKJJJKKKJJJK..............",
    ".KJIJKKKJIJJK.KJJIJJK.KJJKKJJJFJK..............",
    "KJJIJKKJJIJK.KJJIJJK..KKKJJJIJJTK..............",
    "KJIJJKKJIJJKKJJIJJK..KKJJJIIJJJTJK.............",
    "KJIJKKJJIJKKJJIJJK.KKJJJIIJJJKJJTK.............",
    "KJOOKKJOOJKJJIJJKKKJJJIIJJJKK.KJJJK............",
    "KJIJKKJIJKJJIJJKKJJJIIJJJKK...KJJJKKKKK........",
    "KJIJKJJIKJJOOJKJJJIIJJJKK.....KKKKKJJJJK.......",
    "KJIJKJIJKJIJJKJJIIJJJKK.....KKKJJJJJJFJK.......",
    "KJIJKJIKJJIJKJJOOJJKK...KKKKJJJJIIIIJJTK.......",
    "KJIJKJIKJIJKJJIJJKK.KKKKJJJJJIIIJJJJJJTJK......",
    "KJJKJJKJJIKJJIJJK.KKJJJJJIIIIJJJJKKKKJJTK......",
    ".KJKJIKJIKJJIJJKKKJJJIIIIJJJJJKKK....KJJJK.....",
    ".KJKJKJJIKJIJJKKJJJOOJJJJJKKKK.......KJJJK.....",
    ".KJKJKJIKJJIJKJJJIIJJJKKKK...........KJJJK.....",
    ".KKJKJJKJJIKKJJIIJJKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".KKJKJKJJKKJJJIJKKKJJJJJJJJJJJJJJJJJJJJJJJJK...",
    ".KKKJKJKKJJJKKKKJJJJIOOIIIIIIIIIIIIIIIIIJFJK...",
    "..KKKJKJJKKKJJJJJIIIJJJJJJJJJJJJJJJJJJJJJJTK...",
    "...KKKJKKJJJJIIIIJJJJKKKKKKKKKKKKKKKKKKKKJTJK..",
    "....KKKJKKKKKKKKKKKKKKKKK...............KJJTK..",
    ".....KKKJJJJJJJJJJJJJJJJJKKKK............KJJJK.",
    "......KKJIIIIIIIIIIIIIOOJJJJJKKKK........KJJJK.",
    ".......KJJJJJJJJJJJJJJJJIIIIJJJJJKKKK....KJJJK.",
    "........KKKKKKKKKKKKKKKJJJJJIIIIJJJJJKKKK.KKK..",
    ".......................KKKKJJJJJIIIIJJJJJKKK...",
    "...........................KKKKJJJJJIIIIJJJJK..",
    "...............................KKKKJJJJJIJFJK..",
    "...................................KKKKJJJJTK..",
    ".......................................KKKJTJK.",
    ".........................................KJJTK.",
    "..........................................KJJJK",
    "..........................................KJJJK",
    "..........................................KJJJK",
    "...........................................KKK."
  ] };
  const teeth6 = { x: 17, y: -1, rows: [
    ".KKK.........................................",
    "KJJJK......KKK...............................",
    "KJFJK.....KJJJK..............................",
    "KJJTK.....KJFJK..............................",
    "KJJTJK...KJJJTK......KKK.....................",
    "KJJJTK...KJIJTJK....KJJJK....................",
    "KJIJJJK..KJIJJTK...KJJFJK....................",
    "KJIJJJK..KJIJJJJK.KJJJJTK....................",
    "KJIJJJK.KJJIJJJJK.KJIJJTJK...................",
    "KJIJJK..KJIJJJJJKKJJIJJJTK...................",
    "KJJIJK..KJIJKKKKKJJIJJKJJJK...KKK............",
    ".KJIJK.KJJIJK..KJJIJJKKJJJK.KKJJJK...........",
    ".KJIJK.KJIJJK..KJIJJK.KJJJKKJJJFJK...........",
    ".KJIJK.KJIJK..KJJIJK...KKKJJJIJJTK...........",
    ".KJIJK.KJIJK.KJJIJJK...KKJJIIJJJTJK..........",
    ".KJIJKKJJIJKKJJIJJK..KKJJJIJJJKJJTK..........",
    ".KJIJKKJIJJKKJIJJK..KJJJIIJJKK.KJJJKKKK......",
    ".KJOOKKJOOKKJJIJK.KKJJIIJJJK...KJKKJJJJK.....",
    ".KJIJKKJIJKJJIJJKKJJJIJJJKK...KKKJJJJFJK.....",
    ".KJIJKJJIKJJOOJKJJJIIJJKK...KKJJJJIIJJTK.....",
    ".KJIJKJIJKJIJJKJJIIJJJK...KKJJJIIIJJJJTJK....",
    ".KJIJKJIKJJIJKJJOOJJKK.KKKJJJIIJJJJKKJJTK....",
    ".KJIJKJIKJIJKJJIJJKK.KKJJJJIIJJJKKK..KJJJK...",
    ".KJJKJJKJJIKJJIJJK.KKJJJIIIJJJKK.....KJJJK...",
    "..KJKJIKJIKJJIJJKKKJJJIIJJJJKK.......KKKKK...",
    "..KJKJKJJIKJIJJKKJJJOOJJJKKK...KKKKKKJJJJJK..",
    "..KJKJKJIKJJIJKJJJIIJJJKKKKKKKKJJJJJJJIJFJK..",
    "..KKJKJJKJJIKKJJIIJJKKKKKJJJJJJJIIIIIIJJJTK..",
    "..KKJKJKJJKKJJJIJKKKJJJJJJIIIIIIJJJJJJJKJTJK.",
    "..KKKJKJKKJJJKKKKJJJJIOOIIJJJJJJJKKKKKKKJJTK.",
    "...KKKJKJJKKKJJJJJIIIJJJJJJKKKKKK.......KJJJK",
    "....KKKJKKJJJJIIIIJJJJKKKKK.............KJJJK",
    ".....KKKJKKKKKKKKKKKKKKKKKKKKKKKK.......KJJJK",
    "......KKKJJJJJJJJJJJJJJJJJJJJJJJJKKKKKKKKKKK.",
    ".......KKJIIIIIIIIIIIIIOOIIIIIIIJJJJJJJJJJK..",
    "........KJJJJJJJJJJJJJJJJJJJJJJJIIIIIIIJFJK..",
    ".........KKKKKKKKKKKKKKKKKKKKKKJJJJJJJJJJTK..",
    "...............................KKKKKKKKKJTJK.",
    ".......................................KJJTK.",
    "........................................KJJJK",
    "........................................KJJJK",
    "........................................KJJJK",
    ".........................................KKK."
  ] };
  const teeth7 = { x: 17, y: -1, rows: [
    ".KKK......KKK................................",
    "KJJJK....KJJJK...............................",
    "KJFJK....KJFJK...............................",
    "KJJTK....KJJTK......KKK......................",
    "KJJTJK..KJJJTJK....KJJJK.....................",
    "KJJJTK..KJIJJTK...KJJFJK.....................",
    "KJIJJJK.KJIJJJJK..KJJJTK.....................",
    "KJIJJJK.KJIJJJJK.KJJIJTJK....................",
    "KJIJJJK.KJIJJJJKKJJIJJJTK....................",
    "KJIJJK.KJJIJKKK.KJIJJKJJJK...KKK.............",
    "KJJIJK.KJIJJK..KJJIJKKJJJK.KKJJJK............",
    ".KJIJK.KJIJK...KJIJJKKJJJKKJJJFJK............",
    ".KJIJK.KJIJK..KJJIJK..KKKKJJIJJTK............",
    ".KJIJK.KJIJK.KJJIJJK...KKJJIJJJTJK...........",
    ".KJIJKKJJIJK.KJIJJK...KJJJIJJKJJTK...........",
    ".KJIJKKJIJJKKJJIJK..KKJJIIJJK.KJJJKKKK.......",
    ".KJIJKKJIJKKJJIJJK.KJJJIJJJK..KJJKKJJJK......",
    ".KJOOKKJOOKKJIJJK.KJJIIJJKK...KKKJJJFJK......",
    ".KJIJKKJIJKJJIJKKKJJIJJJK....KKJJJIJJTK......",
    ".KJIJKJJIKJJOOJKJJJIJJKK...KKJJJIIJJJTJK.....",
    ".KJIJKJIJKJIJJKJJIIJJK...KKJJJIIJJJKJJTK.....",
    ".KJIJKJIKJJIJKJJOOJJK..KKJJJIIJJJKK.KJJJK....",
    ".KJIJKJIKJIJKJJIJJKK.KKJJJIIJJJKK...KJJJK....",
    ".KJJKJJKJJIKJJIJJK.KKJJJIIJJJKK.....KKKKK....",
    "..KJKJIKJIKJJIJJKKKJJJIIJJJKK...KKKKJJJJJK...",
    "..KJKJKJJIKJIJJKKJJJOOJJJKK.KKKKJJJJJIJFJK...",
    "..KJKJKJIKJJIJKJJJIIJJJKKKKKJJJJJIIIIJJJTK...",
    "..KKJKJJKJJIKKJJIIJJKKKKJJJJJIIIIJJJJJKJTJK..",
    "..KKJKJKJJKKJJJIJKKKJJJJJIIIIJJJJJKKKKKJJTK..",
    "..KKKJKJKKJJJKKKKJJJJIOOIJJJJJKKKK.....KJJJK.",
    "...KKKJKJJKKKJJJJJIIIJJJJJKKKK.........KJJJK.",
    "....KKKJKKJJJJIIIIJJJJKKKK.............KJJJK.",
    ".....KKKJKKKKKKKKKKKKKKKKKKKKKKKK.......KKK..",
    "......KKKJJJJJJJJJJJJJJJJJJJJJJJJKKKKKKKKK...",
    ".......KKJIIIIIIIIIIIIIOOIIIIIIIJJJJJJJJJJK..",
    "........KJJJJJJJJJJJJJJJJJJJJJJJIIIIIIIJFJK..",
    ".........KKKKKKKKKKKKKKKKKKKKKKJJJJJJJJJJTK..",
    "...............................KKKKKKKKKJTJK.",
    ".......................................KJJTK.",
    "........................................KJJJK",
    "........................................KJJJK",
    "........................................KJJJK",
    ".........................................KKK."
  ] };
  const brace = { x: 16, y: 10, rows: [
    "..KK..............................",
    ".KFFKKKK..........................",
    "KGGGFFFFKKKK......................",
    "KHGGGGGGFFFFKK....................",
    "KHHHGGGGGGGGFFKK..................",
    ".KKHHHHHGGGGGGFFKK................",
    "...KKKKHHHHHGGGGFFKK..............",
    ".......KKKKHHHGGGGFFKK............",
    "...........KKHHHGGGGFFKK..........",
    ".............KKHHHGGGGFFK.........",
    "...............KKHHHGGGGFK........",
    ".................KKHHHGGGFK.......",
    "...................KKHHHGGFK......",
    ".....................KKHHGGFK.....",
    ".......................KHHGFGK....",
    "........................KHGGFK....",
    ".........................KHGGFK...",
    ".........................KHHGGGK..",
    "..........................KHGGGK..",
    "...........................KGGGK..",
    "...........................KHGGGK.",
    "...........................KHGGGK.",
    "............................KGGGK.",
    "............................KGGGK.",
    "............................KHGGGK",
    "............................KHGGGK",
    ".............................KGGGK",
    ".............................KHGHK",
    ".............................KHHHK",
    "..............................KKK."
  ] };
  const tie = { x: 14, y: 23, rows: [
    "....KKKKK.............",
    "...KIIJJMKK...........",
    "..KIIIIIJJMKK.........",
    ".KHOIIIIIHJJMKK.......",
    ".KHOOOIFFIIJJMMKK.....",
    ".KHHJOOHIFFIJJMMMK....",
    "..KHHHHOOOIFIIHJMMK...",
    "..KMHHHHJOOIFHIJJMK...",
    ".KMRRRHHHHOOHFIIJJMK..",
    "KMRRRRRRHHHHOOFIIJJK..",
    ".KMMRRRRRRHHJOIIIJJHK.",
    ".KMMMMRRRRRHHHOIIIJJK.",
    "..KMMMMMRRRRHHOIIIJJHK",
    "..KMMMMMMMRRRHHOIOJJHK",
    "...KMMMMMMMMRRHOOOJJHK",
    "...KMMMMMMMMMRHHJJJHHK",
    "....KKMMMMMMMRRHHHHHK.",
    "......KKMMMMMMRMHHHK..",
    "........KKMMMMMKKKK...",
    "..........KKMMK.......",
    "............KK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 12, 1, 1);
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
    paint(shaft);
    const draw=pulse(t,7,16,20,34);
    const spring=pulse(t,29,35,36,44);
    let pose=1+Math.round(4*draw-spring);
    if(t>=25&&t<33)pose=t<29?6:7;
    paint([teeth0,teeth1,teeth2,teeth3,teeth4,teeth5,teeth6,teeth7][pose]);
    paint(brace);
    paint(tie);
    return canvas;
  };
})();
return rake_iso;
},
function(){
const sickle_iso = (() => {
  // 草刈り鎌　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", O: "#c36b32",
    H: "#703422", T: "#e99147", F: "#ffe6a9", I: "#ffc779",
    J: "#9c4926"
  };
  const hook0 = { x: -1, y: -2, rows: [
    ".................................KKKKK.....................",
    ".............................KKKKBBBBBKKKKKK...............",
    "...........................KKBBBBBBBBSSSBBBBKK.............",
    "..........................KBBBBAAAAAAAAAAASSBBKK...........",
    ".........................KBBBAAAAAACCCAAAAAASSBBKK.........",
    "........................KBBAAAAACCCAAAAAAAAAAASSBBK........",
    ".......................KBSAAAACWAAAAAAAAAAAAAAAASBBKK......",
    "......................KBSAAACWWAAAAAAAAAAAAAAAAAAABBBK.....",
    ".....................KBSAACWWAAAAASSSSAAAAAAAAAAAAASBBK....",
    "....................KBBAACWAAAAASSSSSSSSSSAAAAAAAAAASBBK...",
    "...................KBBAACWAAASSSSSSSSSSSSSSSAAAAAAAAASBK...",
    "...................KBAAAWAASSSSSSSSSSSSSSSSSSSAAAAAAASBBK..",
    "..................KBSAAWAAASSSSSSSSSSSSSSSSSSSSSAAAAAASBK..",
    ".................KBBAACAAASSSSCCCCCCSSSSSSSSSSSSAAAAAAABBK.",
    ".................KBSACADDSCCCCCCCCCCCCCCSSSSSSSSSAAAAAASBK.",
    ".................KBAADDDDDCCCCCCCCCCCCCCCCSSSSSSSSAAAAASBBK",
    "................KBBDDDSSSDDDCCCCCCCCCCCCCCCSSSSSSSAAAAASBBK",
    "................KBDSSSAASSDDDWWWWWWWCCCCCCCCCSSSSSSAAAAABBK",
    "................KDSSACAAASSDDDCCCCCCWWCCCCCCCCSSSSSAAAAASBK",
    "................KDSACAAAAASSSDDDDDDDCCWWCCCCCCCSSSSAAAAASBK",
    "...............KDSSACAWAASSSSSDDDDDDDDCCWWCCCCCSSSSAAAAASBK",
    "...............KDSACAWAAASSSSSSDDDKKDDDDCCWCCCCCSSSSAAAASBK",
    "..............KDSACAAWAASSSSSSSSDDDKKKDDDCCWCCCCSSSSAAAASBK",
    "..............KDACAAWAAWWSSSSSBDDDK...KKDCCWWCCCCSSSAAASSBK",
    ".............KDSACAWAAAWSBSSSBSDDDK.....KDCCWWWCCSSSAAASBBK",
    ".............KDACAAWAASBBDSSSBDDDK......KDCCWWWWCSSSAAASBBK",
    "............KDACAAWAASSSSSSSBDDDK........KDCWWWWCSSAAAASBDK",
    ".............KDSAAAAASSSSSSBDDDDK........KDCWWWWCSSAAASSBDK",
    "..............KDDSAASSSSSSSBDDDK..........KCWWWWCSSAAASBBK.",
    "..............KTDDDSSSSSSSBDDDK...........KCWWWWCSSAASSBBK.",
    ".............KJTIDDDDDSSSSDDDK............KCWWWWCSAAASSBDK.",
    ".............KTIIIIDDDDDDDDDDK............KCWWWCCSAASSBBDK.",
    "............KTIIIIITDDDDDDDDK.............KCWWCCCSASSSBBK..",
    "...........KJTIIIITOOOJDDDDK..............KWWCCCSAACSBBDK..",
    "...........KTIIIITOOOJJHHHHK..............KWCCCCSACSSBBDK..",
    "..........KJTIFIITOOJJJHHHK...............KCCCCCSSCSBBDK...",
    "..........KTIFIITOOOJJHHHK...............KCCCCCCSCSSBBDK...",
    ".........KTIIFIITOOJJHHHHK...............KCCCCCSSCSBBDK....",
    "........KJTIFIITOOOJJHHHK................KCCCCCSCSSBBDK....",
    "........KTIFIITOOOJJJHHK................KCCCCCCCSSBBDK.....",
    ".......KTIIFIITOOJJJHHHK................KCCCCCSSBBBDDK.....",
    "......KJTIFIITOOOJJJHHK................KCCCCCSSBBDDDK......",
    "......KTIIIITOOOJJJHHHK................KCCCSSBBBDDDK.......",
    ".....KTIIIIITOOJJJHHHK.................KCCSBBBDDDKK........",
    "....KJTIIIITOOOJJHHHK.................KCCSBBDDDDK..........",
    "....KTIIIITOOOJJJHHHK.................KCBBDDDDKK...........",
    "...KTIIIIITOOJJJHHHK.................KBBDDDDKK.............",
    "..KJTHIIITOOOJJHHHK..................KDDDDKK...............",
    "..KHHHHHHOOOJJHHHHK..................KDDKK.................",
    ".KHJJJJJHHHJJJHHHK....................KK...................",
    ".KHJTJJJJHHHJHHHK..........................................",
    "KHHJJTTJJJJHHHHHK..........................................",
    "KHHHJJJTTJJHHHHK...........................................",
    "KHJHJJJJJTJJHHK............................................",
    ".KHHHHJJJJJJHHK............................................",
    ".KHHHHHJJJJJHK.............................................",
    "..KHHHHHHHHHK..............................................",
    "...KHHHHHHHK...............................................",
    "....KKHHHKK................................................",
    "......KKK.................................................."
  ] };
  const hook1 = { x: -1, y: -1, rows: [
    "...................................KKKKK....................",
    "...............................KKKKBBBBBKKKKK...............",
    ".............................KKBBBBBBBSSSSBBBKK.............",
    "...........................KKBBBBAAAAAAAAAAASSBKK...........",
    "..........................KBBBAAAAAAACCCAAAAAASSBKK.........",
    "........................KKBBAAAAACCCCAAAAAAAAAAASBBK........",
    ".......................KBBSAAAACWAAAAAAAAAAAAAAAAABBK.......",
    "......................KBBSAAACWWAAAAAAAAAAAAAAAAAAASBK......",
    ".....................KBBAAACWWAAAAASSSSAAAAAAAAAAAAASBK.....",
    "....................KBBAAACWAAAAASSSSSSSSSSAAAAAAAAASSBK....",
    "....................KBAAACWAAASSSSSSSSSSSSSSSAAAAAAAASSBK...",
    "...................KBSAACWAASSSSSSSSSSSSSSSSSSSAAAAAAASBK...",
    "..................KBBAACWAASSSSSSSSSSSSSSSSSSSSSSAAAAAASBK..",
    "..................KBSACAAASSSSSCCCCCCSSSSSSSSSSSSAAAAAASBK..",
    "..................KBAAADDDSCCCCCCCCCCCCCCSSSSSSSSSAAAAAASBK.",
    ".................KBBDDDDDDDCCCCCCCCCCCCCCCCSSSSSSSSAAAAASBK.",
    ".................KBDSSSSSSDDDCCCCCCCCCCCCCCCSSSSSSSAAAAASBBK",
    ".................KDSSACAASSDDDWWWWWWWCCCCCCCCCSSSSSSAAAASBBK",
    ".................KDSACAAAASSDDDCCCCCCWWCCCCCCCCSSSSSAAAAABBK",
    "................KDSSACAWAAASSSDDDDDDDCCWWCCCCCCCSSSSAAAAASBK",
    "................KDSACAWAAASSSSSDDDDDDDDCCWWCCCCCSSSSAAAAASBK",
    "...............KDSACAAWAAASSSSSSDDDKKDDDDCCWCCCCCSSSSAAAASBK",
    "...............KDACAAWAAASSSSSSSSDDDKKKDDDCCWCCCCSSSSAAAASBK",
    "..............KDSACAWAAAWWSSSSSBDDDK...KKDCCWWCCCCSSSAAAASBK",
    "..............KDACAAWAASWSBSSSBSDDDK.....KDCCWWWCCSSSAAASSBK",
    ".............KDACAAWAAASBBDSSSBDDDK......KDCCWWWWCSSSAAASBBK",
    "..............KDSAAAAASSSSSSSBDDDK........KDCWWWWCSSAAAASBBK",
    "...............KDDSAASSSSSSSBDDDDK........KDCWWWWCSSAAAASBDK",
    "...............KJDDDSSSSSSSSBDDDK..........KCWWWWCSSAAASSBDK",
    "...............KTIDDDDSSSSSBDDDK...........KCWWWWCSSAAASBBK.",
    "..............KTIIIIDDDDDSSDDDK............KCWWWWCSAAASSBBK.",
    ".............KTIIIIITDDDDDDDDDK............KCWWWCCSAASSBBDK.",
    "............KJTIIIITOOODDDDDDK.............KCWWCCCSAASSBBDK.",
    "............KTIIIITOOOJJJHDDK..............KWWCCCSAACSBBDK..",
    "...........KTIFIIITOOJJJHHHK...............KWCCCCSACSSBBDK..",
    "..........KJTFIIITOOOJJHHHHK...............KCCCCSSCSSBBDK...",
    "..........KTIFIITOOOJJHHHHK...............KCCCCCSSCSBBDDK...",
    ".........KTIFIIITOOJJJHHHK................KCCCCSSCSSBBDK....",
    "........KTIFIIITOOOJJHHHK................KCCCCCSCSSBBDK.....",
    ".......KJTIFIITOOOJJHHHHK................KCCCCCCSSBBDDK.....",
    ".......KTIFIITOOOJJJHHHK................KCCCCCSSBBBDDK......",
    "......KTIIIIITOOJJJHHHK.................KCCCCSSBBDDDK.......",
    ".....KJTIIIITOOOJJHHHHK................KCCCSSBBBDDDK........",
    ".....KTIIIITOOOJJHHHHK.................KCCSBBBDDDKK.........",
    "....KTIIIIITOOJJJHHHK.................KCCSBBDDDDK...........",
    "...KTIIIIITOOOJJHHHK..................KCBBDDDDKK............",
    "..KJHHIIITOOOJJHHHHK.................KBBDDDDKK..............",
    "..KHHHHHHOOOJJJHHHK..................KDDDDKK................",
    ".KHJJJJJHHHJJJHHHK...................KDDKK..................",
    ".KHJTJJJJHHHJHHHHK....................KK....................",
    "KHHJJTTJJJJHHHHHK...........................................",
    "KHHHJJJTTJJHHHHK............................................",
    "KHJHJJJJJTJJHHK.............................................",
    ".KHHHHJJJJJJHHK.............................................",
    ".KHHHHHJJJJJHK..............................................",
    "..KHHHHHHHHHK...............................................",
    "...KHHHHHHHK................................................",
    "....KKHHHKK.................................................",
    "......KKK..................................................."
  ] };
  const hook2 = { x: -1, y: 0, rows: [
    ".....................................KKKKK...................",
    ".................................KKKKBBBBBKKKKK..............",
    "...............................KKBBBBBBBSSSSBBBKK............",
    ".............................KKBBBBAAAAAAAAAASSBBKK..........",
    "...........................KKBBAAAAAAACCCAAAAAASSBBK.........",
    ".........................KKBBAAAAACCCCAAAAAAAAAAASBBK........",
    "........................KBBAAAAACWAAAAAAAAAAAAAAAAABBK.......",
    ".......................KBBAAAACWWAAAAAAAAAAAAAAAAAAABBK......",
    "......................KBAAAACWWAAAAASSSSAAAAAAAAAAAAABBK.....",
    ".....................KBAAAACWAAAAASSSSSSSSSSAAAAAAAAASBK.....",
    "....................KBSAACCWAAASSSSSSSSSSSSSSSAAAAAAAASBK....",
    "...................KBBAACAWAASSSSSSSSSSSSSSSSSSSAAAAAAASBK...",
    "...................KBSACAWAASSSSSSSSSSSSSSSSSSSSSSAAAAASBK...",
    "...................KBAAAAAASSSSSCCCCCCSSSSSSSSSSSSAAAAAASBK..",
    "..................KBBDDDDDDSCCCCCCCCCCCCCCSSSSSSSSSAAAAASBK..",
    "..................KBDSSSDDDDCCCCCCCCCCCCCCCCSSSSSSSSAAAAASBK.",
    "..................KDSSACSSSDDDCCCCCCCCCCCCCCCSSSSSSSAAAAASBK.",
    "..................KDSACAAASSDDDWWWWWWWCCCCCCCCCSSSSSSAAAASBBK",
    ".................KDSSACAAAASSDDDCCCCCCWWCCCCCCCCSSSSSAAAASBBK",
    ".................KDSACAAWAAASSSDDDDDDDCCWWCCCCCCCSSSSAAAAABBK",
    "................KDSACAAWAAASSSSSDDDDDDDDCCWWCCCCCSSSSAAAAASBK",
    "................KDACAAWAAASSSSSSSDDDKKDDDDCCWCCCCCSSSSAAAASBK",
    "...............KDSACAAWAASSSSSSSSSDDDKKKDDDCCWCCCCSSSSAAAASBK",
    "...............KDACAAWAAAWWSSSSSBDDDK...KKDCCWWCCCCSSSAAAASBK",
    "..............KDACAAWAAASWSBSSSBSDDDK.....KDCCWWWCCSSSAAAASBK",
    "...............KDSAAAAASSBBDSSSBDDDK......KDCCWWWWCSSSAAASSBK",
    "................KDDSAASSSSSSSSBDDDK........KDCWWWWCSSAAAASBBK",
    ".................KDDDSSSSSSSSBDDDDK........KDCWWWWCSSAAAASBBK",
    "................KTIDDDSSSSSSSBDDDK..........KCWWWWCSAAAAASBDK",
    "...............KTIIIIDDDSSSSBDDDK...........KCWWWWCSAAAASSBDK",
    "..............KTIIIIITDDDDSSDDDK............KCWWWWCSAAAASBBK.",
    ".............KJTIIIITOODDDDDDDDK...........KCCWWWCCAAAASSBBK.",
    ".............KTIIIITOOOJJDDDDDK............KCWWWCCSAAASSBBDK.",
    "............KTFIIIITOJJJJHHDDK.............KCWCCCCAASCSBBBDK.",
    "...........KTFIIIITOOJJJHHHHK..............KWCCCCSASCSBBBDK..",
    "..........KJTFIIITOOOJJHHHHK...............KCCCCCSSCSSBBDDK..",
    "..........KTFIIITOOOJJJHHHK...............KCCCCCSSCSSBBDDK...",
    ".........KTFIIIITOOJJJHHHK................KCCCCCSCSSBBDDK....",
    "........KTIFIIITOOOJJHHHHK...............KCCCCCSCSSBBDDK.....",
    ".......KTIFIIITOOOJJHHHHK................KCCCCCCSSBBDDK......",
    "......KJTIIIITOOOJJJHHHK................KCCCCCSSBBBDDK.......",
    "......KTIIIITOOOJJJHHHK.................KCCCCSSBBDDDK........",
    ".....KTIIIIITOOJJJHHHHK................KCCCSSBBBDDDK.........",
    "....KTIIIIITOOOJJHHHHK.................KCCSBBBDDDKK..........",
    "...KJTIIIITOOOJJHHHHK.................KCCSBBDDDDK............",
    "...KHHHIITOOOJJJHHHK..................KCBBDDDDKK.............",
    "..KHHHHHHTOOJJJHHHK..................KBBDDDDKK...............",
    ".KHJJJJJHHHOJJHHHHK..................KDDDDKK.................",
    ".KHJTJJJJHHHJHHHHK...................KDDKK...................",
    "KHHJJTTJJJJHJHHHK.....................KK.....................",
    "KHHHJJJTTJJHHHHK.............................................",
    "KHJHJJJJJTJJHHHK.............................................",
    ".KHHHHJJJJJJHHK..............................................",
    ".KHHHHHJJJJJHK...............................................",
    "..KHHHHHHHHHK................................................",
    "...KHHHHHHHK.................................................",
    "....KKHHHKK..................................................",
    "......KKK...................................................."
  ] };
  const hook3 = { x: -1, y: 1, rows: [
    "....................................KKKKKKK...................",
    "................................KKKKBBBBBBBKKKKK..............",
    "..............................KKBBBBBBBBBSSSSBBBKK............",
    ".............................KBBBBBAAAAAAAAAAAABBBK...........",
    "...........................KKBBAAAAAAAAACCCAAAAAABBKK.........",
    "..........................KBBSAAAAACCCCCAAAAAAAAAASBBK........",
    ".........................KBBSAAACCWWAAAAAAAAAAAAAAASBBK.......",
    "........................KBBAAACWWWAAAAAAAAAAAAAAAAAAABBK......",
    ".......................KBSAAACWAAAAAAASSSSAAAAAAAAAAAASBK.....",
    "......................KBSAAAWWAAAASSSSSSSSSSSSAAAAAAAAASK.....",
    ".....................KBSAACWAAASSSSSSSSSSSSSSSSAAAAAAAASSK....",
    "....................KBBSACWAAASSSSSSSSSSSSSSSSSSSAAAAAAASBK...",
    "....................KBSACAAAASSSSSSSSSSSSSSSSSSSSSAAAAAASSK...",
    "....................KBAAADDDSCCCCCCCCCCSSSSSSSSSSSSAAAAAASBK..",
    "...................KBBDDDDDDDCCCCCCCCCCCCCCSSSSSSSSAAAAAASBK..",
    "...................KBDSSSSSSDDCCCCCCCCCCCCCCSSSSSSSSAAAAAASBK.",
    "...................KDSSACAASSDDCCCCCCCCCCCCCCSSSSSSSSAAAAASBK.",
    "...................KDSACAAAASSDDDWWWWWWCCCCCCCCSSSSSSAAAAASBBK",
    "..................KDSSACAWAAASSDDDCCCCCWWCCCCCCCSSSSSSAAAASBBK",
    "..................KDSACAWAAASSSSDDDDDDDCCWWCCCCCCSSSSSAAAAABBK",
    ".................KDSACAAWAASSSSSSDDDDDDDDCCWWCCCCCSSSSAAAAASBK",
    ".................KDACAAWAASSSSSSSSDDDKKDDDDCCWCCCCSSSSAAAAASBK",
    "................KDSACAWAAAWWSSSSSSSDDDKKKDDCCCWCCCCSSSSAAAASBK",
    "................KDACAAWAASWSBSSSSBDDDK...KKDCCWWCCCSSSSAAAASDK",
    "...............KDACAAWAASSBBDSSSBDDDK.....KDCCCWWCCCSSSAAASSDK",
    "................KDAAAAASSSSSSSSBDDDK.......KDCCWWCCCSSSAAASBK.",
    ".................KDSAASSSSSSSSBDDDK........KDCCWWWCCSSSAAASBK.",
    "................KJTDDSSSSSSSSBDDDDK.........KCWWWWCCSSAAASSBK.",
    "................KTIIDDDSSSSSBDDDDK..........KCWWWWCCSSAAASBDK.",
    "...............KTIIIIDDDDDSSDDDDK...........KCWWWWCSSAAASSBDK.",
    "..............KTIIIIITDDDDDDDDDK............KCWWWWCSSAAASBBK..",
    ".............KTIIIIITOOODDDDDDK.............KCWWWWCSSAASSBBK..",
    "............KJTFIIITOOOJJJHDDK..............KCWWWCCSAASSBBDK..",
    "............KTFIIITOOOJJJHHHK...............KWWWCCCSAASSBBDK..",
    "...........KTIFIIITOOJJJHHHHK...............KWCCCCSAACSBBDK...",
    "..........KTIFIIITOOOJJHHHHK...............KCCCCCCSACSSBBDK...",
    ".........KTIFIIITOOOJJHHHHK................KCCCCCSSCSSBBDK....",
    "........KJTIFIITOOOJJJHHHK................KCCCCCCSSCSBBDDK....",
    "........KTIFIITOOOJJJHHHK.................KCCCCCSSCSSBBDK.....",
    ".......KTIIIIITOOJJJHHHHK................KCCCCCCCCSSBBDK......",
    "......KTIIIIITOOOJJHHHHK.................KCCCCCCSSSBBDDK......",
    ".....KTIIIIITOOOJJHHHHK.................KCCCCCSSSBBDDDK.......",
    "....KTIIIIITOOOJJJHHHK..................KCCCSSSBBBDDDK........",
    "...KJTIIIITOOOJJJHHHK..................KCCCSSBBBDDDKK.........",
    "...KHHHIITOOOJJJHHHHK..................KCCSBBBDDDDK...........",
    "..KHJHHHHTOOJJJHHHHK..................KCSBBDDDDDKK............",
    ".KHJJJJJHHHOJJHHHHK..................KBBDDDDDDKK..............",
    ".KHJTJJJJHHHJHHHHK...................KDDDDDKKK................",
    "KHHJJTTJJJHHJHHHK....................KDDKKK...................",
    "KHHHJJJTTJJHHHHK......................KK......................",
    "KHJHHJJJJTJJHHHK..............................................",
    ".KHHHHJJJJJJHHK...............................................",
    ".KHHHHHJJJJJHK................................................",
    "..KHHHHHHHJHK.................................................",
    "...KHHHHHHHK..................................................",
    "....KKHHHKK...................................................",
    "......KKK....................................................."
  ] };
  const hook4 = { x: -1, y: 2, rows: [
    "......................................KKKKK....................",
    ".................................KKKKKBBBBBKKKK................",
    "...............................KKBBBBBBBSSSSSSBKK..............",
    "..............................KBBBSSAAAAAAASSSSSBKK............",
    "............................KKBBAAAAAAAAACCCAAAASSBKK..........",
    "...........................KBBSAAAAACCCCCAAAAAAAAASSBKK........",
    "..........................KBBSAAACCWWAAAAAAAAAAAAAAASBBK.......",
    ".........................KBSAAACWWWAAAAAAAAAAAAAAAAAAABBK......",
    "........................KBSAAACWAAAAAAASSSAAAAAAAAAAAAABBK.....",
    ".......................KBSAAACWAAAASSSSSSSSSSAAAAAAAAAAABBK....",
    "......................KBBAACCWAASSSSSSSSSSSSSSSAAAAAAAAASBK....",
    "......................KBAACAWAASSSSSSSSSSSSSSSSSSAAAAAAAASBK...",
    ".....................KBBACAAAASSSSSSSSSSSSSSSSSSSSSAAAAAASBBK..",
    ".....................KBDDDDDDSCCCCCCCCCCSSSSSSSSSSSSAAAAAASBK..",
    ".....................KDSSSDDDDCCCCCCCCCCCCCCSSSSSSSSSAAAAASBBK.",
    "....................KDSSAASSSDDCCCCCCCCCCCCCCSSSSSSSSAAAAAABBK.",
    "....................KDSAACAASSDDWWWWCCCCCCCCCCSSSSSSSSAAAAASBK.",
    "...................KDSAACAAAASSDDDCCWWWWCCCCCCCCSSSSSSAAAAASBK.",
    "..................KDSAACAAWAAASSDDDDCCCCWWCCCCCCCSSSSSSAAAASBBK",
    "..................KDSACAAWAAASSSSDDDDDDDCCWCCCCCCCSSSSSAAAASBBK",
    ".................KDSACAAWAAASSSSSSDDDDDDDDCWWCCCCCSSSSSAAAAABBK",
    "................KDSACAAWAAASSSSSSSSDDDKKDDDDCWCCCCCSSSSAAAAABBK",
    "................KDACAAWAAAWWSSSSSBSSDDDKKKDDCCWCCCCSSSSAAAAABBK",
    "...............KDACAAWAAASWSBSSSBSSDDDK...KKDCWCCCCSSSSAAAAABBK",
    "................KDSAAAAASSBBDSSSBSDDDK.....KDCCWCCCCSSSAAAAABDK",
    ".................KDDSAASSSSSSSSBSDDDK.......KCCWWWCCSSSAAAASBDK",
    ".................KTDDDSSSSSSSSBSDDDK........KDCWWWWCSSSAAAASBK.",
    "................KTIIDDDSSSSSSSBDDDDK........KDCWWWWCSSSAAAABBK.",
    "...............KJTIIIIDDDSSSSBDDDDK..........KCWWWWCSSAAAASBBK.",
    "...............KTIIIITODDDDSSDDDDK...........KCWWWWCSSAAAASBDK.",
    "..............KTIIIIITOODDDDDDDDK............KCWWWWCSAAAASSBDK.",
    ".............KTIIIIITOOOJJDDDDDK.............KCWWWWCSAAAASBDK..",
    "............KTIFIIITOOJJJHHHDDK.............KCCWWWCCAAAASSBDK..",
    "...........KTIFIIITOOOJJJHHHKK..............KCWWWCCSAAASSBDK...",
    "..........KTIFIIITOOOJJJHHHK................KCWCCCCAACSSBBDK...",
    ".........KJTIFIITOOOJJJHHHHK................KWCCCCSACSSBBDK....",
    ".........KTIFIITOOOJJJHHHHK................KCCCCCCSCSSSBDDK....",
    "........KTIFIIITOOJJJHHHHK.................KCCCCCSSCSSBBDK.....",
    ".......KTIIIIITOOOJJHHHHK.................KCCCCCCSCSSBBDK......",
    "......KTIIIIITOOOJJHHHHK..................KCCCCCCCSSBBDDK......",
    ".....KTIIIIITOOOJJJHHHK..................KCCCCCCSSSBBDDK.......",
    "....KJTIIIITOOOJJJHHHK..................KCCCCCSSSBBBDDK........",
    "....KTIIIITOOOJJJHHHHK..................KCCCSSSBBBDDDK.........",
    "...KHHHIIITOOJJJHHHHK..................KCCCSSBBBBDDDK..........",
    "..KHJJHHHTOOOJJHHHHK...................KCCSBBBBDDDKK...........",
    ".KHJJJJJHHHOJJHHHHK...................KCSBBBDDDDDK.............",
    ".KHJTJJJJHHHJJHHHK...................KBBDDDDDDDKK..............",
    "KHHJJTTJJJHHJHHHK....................KDDDDDDKKK................",
    "KHHHJJJTTJJHHHHHK....................KDDKKKK...................",
    "KHJHHJJJJTJJHHHK......................KK.......................",
    ".KHHHHJJJJJJHHK................................................",
    ".KHHHHHJJJJJHK.................................................",
    "..KHHHHHHJJHK..................................................",
    "...KHHHHHHHK...................................................",
    "....KKHHHKK....................................................",
    "......KKK......................................................"
  ] };
  const hook5 = { x: -1, y: 3, rows: [
    ".......................................KKKKK....................",
    "..................................KKKKKBBBBBKKKK................",
    "................................KKBBBBBBBBBBBBBBKKK.............",
    "..............................KKBBBBSSAAAAAAASSSBBBK............",
    "............................KKBBBBAAAAAAAAACCCAAAABBKK..........",
    "...........................KBBBBAAAAAACCCCCAAAAAAAASBBK.........",
    "..........................KBBBAAAACCWWAAAAAAAAAAAAAASSBK........",
    ".........................KBBAAAACWWWAAAAAAAAAAAAAAAAAASBK.......",
    ".........................KBAAAACWAAAAAAASSSAAAAAAAAAAAASBK......",
    "........................KBAAACWWAAAASSSSSSSSSSAAAAAAAAAASBK.....",
    ".......................KBBAACWAAASSSSSSSSSSSSSSSAAAAAAAAASBK....",
    ".......................KBAACAAAASSSSSSSSSSSSSSSSSSAAAAAAASSK....",
    "......................KBAAAAAAASSSSSSSSSSSSSSSSSSSSAAAAAAASBK...",
    "......................KBDDDDDDSCCCCCCCCCCSSSSSSSSSSSSAAAAASSBK..",
    ".....................KBDSSSDDDDCCCCCCCCCCCCSSSSSSSSSSSAAAAASBK..",
    ".....................KDSSACAASDDCCCCCCCCCCCCCSSSSSSSSSAAAAASBBK.",
    "....................KBDSACAAAASDDWWWWCCCCCCCCCCSSSSSSSSAAAAABBK.",
    "....................KDSACAAWAASSDDCCCWWWWCCCCCCCSSSSSSSAAAAASBK.",
    "...................KDSACAAWAAAASSDDDDCCCCWWCCCCCCCSSSSSSAAAASBK.",
    "..................KDSACAAWAAAASSSSDDDDDDDCCWCCCCCCCSSSSSAAAASBBK",
    "..................KDACAAAWAAASSSSSSDDDDDDDCCWWCCCCCSSSSSAAAASBBK",
    ".................KDACAAAWAAWWSSSSSSSDDKKKDDCCCWCCCCCSSSSAAAASBBK",
    "................KDACAAAWAAAWSBSSSSBDDDDK.KDDCCCWCCCCSSSSAAAASBBK",
    ".................KDAAAWAAASBBDSSSBDDDDK...KDDCCWCCCCSSSSAAAASBBK",
    "..................KDSAAAASSSSSSSBDDDDK.....KDCCCWCCCSSSSAAAASBBK",
    "..................KJDDSASSSSSSSSBDDDK.......KDCCWWWCCSSSAAAASBDK",
    "..................KTDDDSSSSSSSSBDDDK........KDCCWWWWCSSSAAASSBDK",
    ".................KTIIDDDSSSSSSBDDDDK.........KDCWWWWCSSSAAASBBK.",
    "................KTIIIIDDDDSSSBDDDDK..........KDWWWWWCSSAAASSBBK.",
    "...............KTIIIIITDDDDDSDDDDK............KWWWWCCSSAAASBBBK.",
    "..............KTIIIIITOODDDDDDDDK.............KWWWWCSSAAASSBBDK.",
    ".............KTIFIIITOOOJJDDDDDK..............KWWWWCSSAAASBBBDK.",
    "............KTIFIIITOOOJJJHHDDK..............KCWWWCCSSAASSBBDK..",
    "...........KTIFIIITOOOJJJHHHHK...............KCWWCCCSAASSBBBDK..",
    "..........KTIFIIITOOOJJJHHHHK................KWWCCCSSAASSBBDK...",
    ".........KTIFIIITOOOJJJHHHHK.................KWCCCCSAACSBBDDK...",
    "........KTIFIIITOOOJJJHHHHK.................KCCCCCSSACSBBDDK....",
    ".......KJTIIIITOOOJJJHHHHK..................KCCCCSSCCSBBBDK.....",
    ".......KTIIIITOOOJJJHHHHK..................KCCCCCSCSSSBBDK......",
    "......KTIIIIITOOJJJHHHHK..................KCCCCCSCSSSBBDDK......",
    ".....KTIIIIITOOOJJHHHHK...................KCCCCCCSSSBBDDK.......",
    "....KTIIIIITOOOJJHHHHK...................KCCCCCSSSBBBDDK........",
    "...KHHHIIITOOOJJJHHHK...................KCCCCSSSBBBDDDK.........",
    "..KHJJHHHTOOOJJJHHHK...................KCCCSSSBBBDDDDK..........",
    ".KHJTJJJHHHOJJJHHHHK...................KCCSBBBBDDDDKK...........",
    ".KHJJTJJJHHJJJHHHHK...................KCSBBBDDDDDKK.............",
    "KHHJJJTTJJHHJHHHHK...................KBBDDDDDDDKK...............",
    "KHHHJJJJTJJHHHHHK....................KDDDDDDKKK.................",
    "KHJHHJJJJTJJHHHK.....................KDDKKKK....................",
    ".KHJHHJJJJJJHHK.......................KK........................",
    ".KHHHHHJJJJJHK..................................................",
    "..KHHHHHHJJHK...................................................",
    "...KHHHHHHHK....................................................",
    "....KKHHHKK.....................................................",
    "......KKK......................................................."
  ] };
  const hook6 = { x: -1, y: 4, rows: [
    ".........................................KKKKK...................",
    "....................................KKKKKBBBBBKK.................",
    "..................................KKBBBBBBBBBBBBKK...............",
    "................................KKBBBSSAAAAAAASSSBKK.............",
    "..............................KKBBBAAAAAAAAAAAAAAAABKK...........",
    ".............................KBBBAAAAAACCCCCCCCAAAAASBKK.........",
    "...........................KKBBAAAACCWWWAAAAAAAAAAAAASSBKK.......",
    "..........................KBBAAAACWWWAAAAAAAAAAAAAAAAAASBBK......",
    ".........................KBBAAAACWAAAAAAASSSSAAAAAAAAAAASBBK.....",
    "........................KBBAAACWWAAAASSSSSSSSSSAAAAAAAAAASBK.....",
    "........................KBAAACWAAASSSSSSSSSSSSSSSAAAAAAAAABBK....",
    ".......................KBBAACAAAASSSSSSSSSSSSSSSSSSAAAAAAASBBK...",
    ".......................KBDDDDDDASSSSSSSSSSSSSSSSSSSSAAAAAAASBK...",
    ".......................KDSSSDDDDCCCCCCCCCCSSSSSSSSSSSSAAAAASBBK..",
    "......................KDSSSSSSSDDCCCCCCCCCCCSSSSSSSSSSAAAAAASBK..",
    "......................KDSSACAASSDDCCCCCCCCCCCCSSSSSSSSSAAAAASBBK.",
    ".....................KDSSACAAAASSDDWWWCCCCCCCCCSSSSSSSSAAAAAABBK.",
    "....................KDSSACAAWAAASSDDCCWWWWCCCCCCSSSSSSSSAAAAASBK.",
    "...................KDSAACAAWAAASSSDDDDCCCCWCCCCCCCSSSSSSAAAAASBK.",
    "...................KDAACAAWAAASSSSSDDDDDDDCWWCCCCCCSSSSSSAAAASBBK",
    "..................KDAACAAWAAASSSSSSSDDDDDDDCCWCCCCCCSSSSSAAAASBBK",
    ".................KDAACAAWAAAWWSSSSSSSDDKKKDDCCWCCCCCSSSSSAAAASBBK",
    "..................KDCAAWAASSWSBSSSSBDDDDK.KDDCCWCCCCCSSSSAAAASBBK",
    "...................KDAAAASSSBBDSSSBDDDDK...KDCCCWCCCCSSSSAAAASBBK",
    "...................KTDSASSSSSSSSSBDDDDK.....KDCCWWCCCSSSAAAAASBDK",
    "..................KTIDDSSSSSSSSSBDDDDK......KDCCCWWCCCSSAAAAASBDK",
    ".................KTIIIDDSSSSSSSBDDDDK........KDCCWWCCCSSAAAASSBK.",
    "................KTIIIIIDDDSSSSBDDDDK.........KDCCWWWCCSSAAAASBBK.",
    "...............KTIIIIITODDDDSSDDDDK...........KCWWWWCSSSAAAASBDK.",
    "..............KTIIIIITOOODDDDDDDDK............KCWWWWCSSAAAASBBDK.",
    ".............KJTFIIITOOOJJJDDDDDK.............KCWWWWCSSAAAASBBK..",
    ".............KTFIIITOOOJJJHHHDDK..............KCWWWWCSAAAASBBDK..",
    "............KTFIIIITOOJJJHHHHKK..............KCCWWWWSSAAAASBBDK..",
    "...........KTFIIIITOOOJJHHHHK................KCWWWWCSAAAASBBDK...",
    "..........KTFIIIITOOOJJHHHHK.................KCWWCCSSAAASBBBDK...",
    ".........KTFIIIITOOOJJJHHHK..................KWCCCCSAACSBBBDK....",
    "........KTIIIIITOOOJJJHHHK..................KCCCCCSSACSBBBDDK....",
    ".......KTIIIIITOOOJJJHHHHK..................KCCCCSSSCSSBBDDK.....",
    "......KTIIIIITOOOJJJHHHHK..................KCCCCCSSCSSBBDDK......",
    ".....KTIIIIITOOOJJJHHHHK..................KCCCCCSSCSSBBDDK.......",
    "....KTIIIIITOOOJJJHHHHK...................KCCCCSCCSSBBDDK........",
    "...KHHHHIITOOOJJJHHHHK...................KCCCCCCSSBBBDDK.........",
    "..KHJJHHHTOOOJJJHHHHK...................KCCCCCSSBBBBDDK..........",
    ".KHJTJJJHHHOJJJHHHHK...................KCCCSSSBBBBDDDK...........",
    ".KHJJTJJJHHJJJHHHHK....................KCCSBBBBBBDDDK............",
    "KHHHJJTJJJHHJHHHHK....................KCSBBBBBDDDDKK.............",
    "KHHHJJJTJJJHHHHHK....................KBBBDDDDDDDDK...............",
    "KHJHHJJJTJJHHHHK.....................KDDDDDDDDKKK................",
    ".KHJHHJJJJJJHHK......................KDDDKKKKK...................",
    ".KHHHHHJJJJJHK........................KKK........................",
    "..KHHHHHHJJHK....................................................",
    "...KHHHHHHHK.....................................................",
    "....KKHHHKK......................................................",
    "......KKK........................................................"
  ] };
  const hook7 = { x: -1, y: 5, rows: [
    "..........................................KKKKK..................",
    ".....................................KKKKKBBBBBKK................",
    "...................................KKBBBBBBBBBBBBKKK.............",
    ".................................KKBBSSSAAAAASSSSSBBKK...........",
    "...............................KKBSSAAAAAAAAAAAAASSSBBK..........",
    "..............................KBSSAAAAAACCCCCCCCAAAASBBKK........",
    "............................KKBSAAAAACCWWAAAAAAAAAAAASSBBK.......",
    "...........................KBSAAAAACWWWAAAAAAAAAAAAAAASSBBK......",
    "..........................KBSAAAACWWAAAAAASSSSAAAAAAAAAASBBK.....",
    ".........................KBBAAACWWAAAASSSSSSSSSSAAAAAAAAASBBK....",
    ".........................KBAACCWAAASSSSSSSSSSSSSSSAAAAAAAASBK....",
    "........................KBBAAAAAASSSSSSSSSSSSSSSSSSAAAAAAAABBK...",
    "........................KBDDDDDDSCCCCCSSSSSSSSSSSSSSAAAAAAASBBK..",
    ".......................KBDSSSDDDDCCCCCCCCCCSSSSSSSSSSSAAAAAASBK..",
    ".......................KDSSACSSSDDCCCCCCCCCCCSSSSSSSSSSAAAAASBBK.",
    "......................KBDSACAAASSDDCCCCCCCCCCCCSSSSSSSSAAAAAASBK.",
    "......................KDSACAAAAASSDDWWWCCCCCCCCCSSSSSSSSAAAAASBK.",
    ".....................KDSACAAAWAAASSDDCCWWWWCCCCCCSSSSSSSAAAAAABK.",
    "....................KDSACAAAWAAASSSDDDDCCCCWCCCCCCSSSSSSAAAAAASBK",
    "....................KDACAAAWAAASSSSSDDDDDDDCWWCCCCCSSSSSSAAAAASBK",
    "...................KDACAAAWAAASSSSSSSDDDDDDDCCWCCCCCSSSSSAAAAASBK",
    "..................KDACAAAWAAAWWSSSSSSSDDKKKDDCCWCCCCSSSSSAAAAASBK",
    "...................KDAAAWAASSWSBSSSSBDDDDK.KDDCWCCCCCSSSSAAAAASBK",
    "...................KDDAAAASSSBBDSSSBDDDDK...KDCCWCCCCSSSSAAAAABBK",
    "....................KDDSASSSSSSSSSBDDDDK.....KDCWCCCCSSSSAAAAABBK",
    "...................KTIDDSSSSSSSSSBDDDDK......KDCCWCCCSSSSAAAAABBK",
    ".................KKTIIDDDSSSSSSSBDDDDK........KCCWWWCCSSSAAAASBDK",
    "................KHTIIIIDDDDSSSSBDDDDK.........KDCWWWWCSSSAAAASBDK",
    "...............KTTIIIIITDDDDDSDDDDKK..........KDCWWWWCSSSAAASBBK.",
    "..............KTIFIIIITOODDDDDDDDK.............KWWWWWCSSAAAASBBK.",
    ".............KTIFIIIITOOOJJDDDDDK.............KCWWWWCCSSAAASSBDK.",
    "............KTIFIIIITOOOJJJHHDDK..............KCWWWWCSSAAAASBBDK.",
    "...........KTIIFIITTOOOJJJHHHHK...............KCWWWWCSSAAASSBDK..",
    "..........KTIIFIITOOOOJJJHHHHK................KWWWWCCSAAASSBBDK..",
    ".........KTIIFIITOOOOJJJHHHHK................KCWWCCCSSAASSSBDK...",
    "........KTIIFIITOOOJJJJHHHHK.................KWCCCCCSAASSSBBDK...",
    ".......KTIIIIITOOOJJJJHHHHK.................KCCCCCCSSACSSBBDK....",
    "......KTIIIIITOOOJJJJHHHHK..................KCCCCCSSACSSBBDDK....",
    ".....KTIIIIITOOOJJJJHHHHK..................KCCCCCSSCCSBBBDDK.....",
    "....KTIIIIITOOOJJJHHHHKK..................KCCCCCCSCSSBBBDDK......",
    "...KHHHHIITOOOJJJHHHHK....................KCCCCCCCSSBBBDDK.......",
    "..KHJJJHHTOOOJJJHHHHK....................KCCCCCCSSBBBBDDK........",
    ".KHJTJJJHHHOJJJHHHHK....................KCCCCCSSBBBBBDDK.........",
    ".KHJJTJJJHHJJJHHHHK....................KCCCCSSBBBBBDDDK..........",
    "KHHHJJTJJJHHJHHHHK.....................KCCSBBBBBBDDDDK...........",
    "KHJHJJJTJJJHHHHHK.....................KCSBBBBBDDDDDKK............",
    "KHJHHJJJTJJHHHHK.....................KBBBDDDDDDDDKK..............",
    ".KHJHHJJJJJJHHK......................KDDDDDDDDKKK................",
    ".KHHHHHJJJJJHK.......................KDDDKKKKK...................",
    "..KHHHHHJJJHK.........................KKK........................",
    "...KHHHHHHHK.....................................................",
    "....KKHHHKK......................................................",
    "......KKK........................................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const t = frame % 52;
    const sweep=pulse(t,6,13,15,34)-.22*pulse(t,31,37,39,45);
    const hook=[hook0,hook1,hook2,hook3,hook4,hook5,hook6,hook7][1+Math.round(6*sweep)];
    paint(hook);
    if(t>=6&&t<25){
      const stripe=Math.round((2*t+16)*1.17);
      each(hook,(x,y,c)=>{
        const d=x+Math.round(y/2)-stripe;
        if(c!=="K"&&c!=="D"&&d>=0&&d<=2)dot(x,y,d===2?"C":"W");
      });
    }
    return canvas;
  };
})();
return sickle_iso;
},
function(){
const pruners_iso = (() => {
  // 剪定ばさみ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478", q: "#363047",
    I: "#ffdf9e"
  };
  const anvil = { x: -31, y: -17, rows: [
    "..........................................................K..",
    ".........................................................KDK.",
    ".........................................................KDK.",
    "........................................................KDDK.",
    "........................................................KDSDK",
    ".......................................................KDDSDK",
    ".......................................................KDCSDK",
    "......................................................KDCSDDK",
    "......................................................KDCADDK",
    "........................KKK..........................KDCAADDK",
    ".....................KKKDDDKKK.......................KDCASDDK",
    ".......KKKKKKKKKKKKKKDDDDDDDDDKKKK.................KKDCAADDqK",
    ".....KKEEEEEEEEEEMMMDDDSSSSDDDDDDDKKK............KKDSCAASDDqK",
    "....KERPPPPPPPPRREMMDSSSSSSSSSSSSDDDDKKK.....KKKKDDCCAAASDDK.",
    "...KRPPPWWWWWWPPRREMMSSSSSSSSSSSSSSSSDDDKKKKKDDDDCWSAAASDDqK.",
    "..KRPPPPPPPPPPPRRREMMMSSSSSSSSSSSSSSSSSSSDDDDSSCWWAAAAADDDqK.",
    ".KEPPPPPRRRRRRRRRREEMMSSSSSSSSSSSSSSSSCCWWWWWWWWAAAAAASDDqK..",
    "KMERPPRRRRRRRRRRREEMMMSSSSSSSSSSSSSSSSSSAAAAAAAAAAAASSDBDqK..",
    "KEERRRRRREEEEEEEEEEMMMSSSSSSSSSSSSSSSSSSAAAAAAAAAAASSBBDqK...",
    "KMEERRREEEEEEEEEEEMMMMSSSSSSSSSSSSSSSSSSSAAAAAAAASSBBBDqqK...",
    "KMEEEEEEEEEEEEEEMMMMMSSSSSSSSSSSSSSSSSSSSAAAASSSBBBBDDqqK....",
    "KMMEEEEEMMMMMMMMMMMMDDDSSSSSSSSSSSSSSSSSSSSBBBBBBBBDqqqK.....",
    "KMMMMEMMMMMMMMMMMMMMDDDDDDDDDSSSSSSSSSSDBBBBBBBBDDDqqqK......",
    "KMMMMMMMMMMMMMMDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDDDDDqqqKK.......",
    ".KMMMMMMMMMMMMMDDDDDqqqqqDDDDDDDDDDDDDDDDDDDDqqqqqqK.........",
    "..KMMMMMMMMKKKKDDDDqqqqqqqqqqqqqqqqDDDDDDqqqqqqqqKK..........",
    "...KMMMMMKK...KDDqqqKKKKKqqqqqqqqqqqqqqqqqqqqKKKK............",
    "....KKKKK.....KDqqqK.....KKKKKKKKKKqqqqqqKKKK................",
    "..............KqqKK................KKKKKK....................",
    "..............KqK............................................",
    "...............K............................................."
  ] };
  const edge = { x: -17, y: -28, rows: [
    ".......................................KKKK.",
    "..............................KKKK.KKKKAAABK",
    "............................KKBBBBKAAAAAABCK",
    "...........................KBBBBBAAAAAAACCDK",
    ".........................KKBBBSAAAAAAASCCDDK",
    ".......................KKBBBSAACCAAAASCCDDK.",
    "......................KBBBSAACCAAAASCWCDDK..",
    ".....................KBBBAAWCAAAASSCWCDDK...",
    "....................KBBBACWAAAASSSCWCDDK....",
    "...................KBBSAWWAAASSSSSCWDDK.....",
    "..................KBBAAWAAAASSSSSCWDDK......",
    ".................KBBACWAAAASSSSSSWCDK.......",
    "................KBBACAAAAASSSSSSCWDK........",
    "...............KBBACAAAAASSSSSSSWCDK........",
    "..............KBBACAAAAASSSSSSSCWCK.........",
    "..............KBSCAAAAASSSSSSSCCWCK.........",
    ".............KBBACAAAASSSSSSSCCWCDK.........",
    "............KBBACAAAAASSSSSSCCCWCDK.........",
    "............KBACAAAAASSSSSSCCCWCDK..........",
    "...........KBSACAAAAASSSSSCCCCWCDK..........",
    "...........KBACAAAAASSSSCCCCCWCDK...........",
    "..........KBSAAAAAAASSCCCCCCWCDDK...........",
    "..........KBSAAAAAASSCCCCCCWCBDK............",
    "..........KBAAAAAAASSCCCCCCWCDK.............",
    ".........KBSAAAAAASSCCCCCCWCDDK.............",
    ".........KBSAAAAASSSSSSSSSBBDK..............",
    ".........KSAAAASSSSSSSSSSBBDK...............",
    "........KBSAASSSSSSSSSSSBBDDK...............",
    "........KBSSSSSSSSSSSSSBBDDK................",
    "........KBSSSSSSSSSSSSBBDDK.................",
    "........KBBSSSSSSSSSSBBBDK..................",
    "........KBBSSSSSSSSSSBBDK...................",
    "........KBDDSSSSSSSSBBDDK...................",
    "........KBDDDDSSSSSSBBDK....................",
    "........KDDDDDDDDSSSBDK.....................",
    "........KDDDDDDDDDDSBDK.....................",
    "........KDDDDDDDDDDDDK......................",
    "........KDDDDDDDDDDDDK......................",
    ".......KDDDEEEMMDDDDDK......................",
    ".......KMMRPRREMMDDDDK......................",
    ".......KDEMMMMMEMMDDDK......................",
    "......KDERPPPRRMMMMDDK......................",
    "......KDEPPPRRREEMMDDK......................",
    "......KEEPPPRRREEMMDK.......................",
    "......KERPIPRREEEMMDK.......................",
    "......KEPPIRRREEMMMDK.......................",
    ".....KERPIPRRREEMEMDK.......................",
    ".....KRPPIPRREEEEMMK........................",
    "....KEPPIPRRREEMEMMK........................",
    "...KERPPIPRREEEEMMK.........................",
    "...KRPPPPRREEEMEMMK.........................",
    "..KRPPPPRRREEMEMMMK.........................",
    ".KEPPPRPRREEEEMMMK..........................",
    "KEERPRPRREEEMEMMMK..........................",
    "KEERRPRREEEMEMMMK...........................",
    "KEEEPRREEEMMEMMK............................",
    "KMEEEEEEEMMEMMMK............................",
    "KMMEEEEEMMMMMMK.............................",
    "KMMMEEEMMMMMMK..............................",
    "KMMMMMMMMMMMK...............................",
    ".KMMMMMMMMMK................................",
    "..KMMMMMMMK.................................",
    "...KMMMMMK..................................",
    "....KKKKK..................................."
  ] };
  const bolt = { x: -9, y: -8, rows: [
    "......KKKKKKK......",
    "....KKAAAASSSKK....",
    "...KAACWWWWCASBK...",
    "..KAAWWWWWWCCASBK..",
    ".KAAWWWWWWCCDASBBK.",
    ".KAACWWWWWDDBASBBK.",
    "KSADCCCCCDBBASSDBDK",
    "KSADACCDDBAAASBDBDK",
    "KSSDAADBBAASSBBDBDK",
    "KSSSDSBAASSSBBDBDDK",
    "KSSSDDBSSBBBBDDBDDK",
    ".KSSSDDDDDDDDDBDDK.",
    ".KBBBSSDDDDDBBDDDK.",
    "..KBBBBBBBBBDDDDK..",
    "...KDBBBBDDDDDDK...",
    "....KKDDDDDDDKK....",
    "......KKKKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 36, 1, 1);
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
    const t = frame % 52;
    const close=pulse(t,9,16,19,29)+.6*pulse(t,31,35,36,42);
    const step=Math.round(6*close), pinch=Math.round(3*close);
    for(let j=0;j<5;j++){
      const a=Math.round((10-2*pinch)*j/4)+pinch;
      stroke(-21+a,7+a,-16+a,2+a,3,"D");
      }
    for(let j=0;j<5;j++){
      const a=Math.round((10-2*pinch)*j/4)+pinch;
      stroke(-21+a,7+a,-16+a,2+a,1,j%2?"S":"C");
    }
    turn(anvil,0,0,-step*2.45,0,0,true);
    if(close<.6)for(let i=0;i<3;i++){
      const x=-20+i+pinch,y=7+i+pinch;
      stroke(x,y,x+3,y-2,1,"A");
    }
    turn(edge,0,0,step*2.45,0,0,true);
    paint(bolt);
    return canvas;
  };
})();
return pruners_iso;
},
function(){
const wheelbarrow_iso = (() => {
  // 手押し一輪車　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", W: "#fffef9", G: "#ffbf2f", Y: "#f1fb80",
    O: "#ca7026", H: "#733828", q: "#363047", V: "#12482e",
    N: "#18733a", U: "#39ad32", L: "#91df38", J: "#aa5128",
    Q: "#0b5263"
  };
  const cart = { x: -3, y: -3, rows: [
    ".................KKK...........................................",
    "................KqqqKK..........K..............................",
    "...............KqDDDqqKK......KKqKK............................",
    "..............KqBABDDDqqKK..KKqqLqqKK..........................",
    "..............KqBBAABDDDqqKKqqLLLLLqqKK........................",
    ".............KqqBBBBAABDDDqqLLLLYLLLLqqKK......................",
    "..............KqqBBBBBAAqqLLLLYYVYYLLLLqqKK....................",
    "..............KqqqDBBBqqLLLLYYVQQVVYYLLLLqqKK..................",
    "...............KqqqqqqLLLLYYVQQQQNNVVYYLLLLqqKK................",
    "................KqqqLLLLYYVQQQQQQNNNNVVYYLLLLqqKK..............",
    "..............KKqqLLLLYYVQQQQQQQQNNNNNNVVYYLLLLqqKK............",
    "....KKK......KqqLLLLLLVQQQQQQQQQQNNNNNNNNVVVLLLLLqqKK..........",
    "...KqqqKK...KqLLLLLLVQQQQQQQQQQQQNNNNNNNNNNVVVVLLLLqqKK........",
    "..KqDDDqqKKKqLYLLLVQQQQQQQQQQQQQQNNNNNNNNNNNNVVVVLLLLqqKK......",
    ".KqBABDDDqqKqULYYLVLQQQQQQQQQQQQQQNUUNNNNNNNNNNVVVVLLLLqqKK....",
    ".KqBBAABDDDqqUUULYYVVLQQQQQQQQQQQUUUUUUNNNNNNNNNNVVVVLLLLqqKK..",
    "KqqBBBBAABDDqUUUUULYYVVLQQQQQQQUUUUUUUUUUNNNNNNNNNNVVVVLLLLqqK.",
    ".KqqBBBBBAABDqUUUUUULYYVVLQQQUUUUUUUUUUUUUUNNNNNNNNNNVVVVLLLYqK",
    ".KqqqDBBBBBAABqqUUUUUULYYVVLUUUUUUUUUUUUUUUUUNNNNNNNNNNLLLYYUqK",
    "..KqqqqDBBBBBBDqVVUUUUUULYYVVLUUUUUUUUUUUUUUUUUNNNNNNLLLYYUUUqK",
    "...KqqqqqDBBBBqDqUVVUUUUUULYYVVLUUUUUUUUUUUUUUUUUNNLLLYYUUUUUqK",
    "....KKqqqqqDDDqqqNULVVUUUUUULYYVVLUUUUUUUUUUUUUUNLLLYYUUUUUUqK.",
    "......KKqqqqqqqqqVULLLVVUUUUUULYYVVLUUUUUUUUUUNLLLYYUUUUUUqqK..",
    "........KKqqqqDBBqUUULLLVVUUUUUULYYVVLUUUUUUNLLLYYUUUUUUVqKK...",
    "..........KKqqDDDqNUUUULLNVVUUUUUULYYVVLUUNLLLYYUUUUUUVVNqK....",
    "............KKqDDqVUUUUULNLLVVUUUUUULYYVVLLLYYUUUUUUVVNNqK.....",
    "..............KqqDqNUUUULNULLLVVUUUUUULYYLYYUUUUUUVVNNNqK......",
    "...............KKqqNUUUUULNUUNLLVVUUUUUUYYUUUUUUVVNNNNVqK......",
    ".................KqqqNUUULNUUNULLNVVUUUUYUUUUUVVNNNNNVqK.......",
    ".................KqBBqqNULNUUNUULNLLVVUUYUUUVVNNNNNNVqK........",
    "................KqSSBBBqqNNNUNUULNULLLVVUUVVNNNNNNNNVqK........",
    "...............KqDDBSSBBBqqNNNUUULNUNLLLVVNNNNNNNNNVqqK........",
    "................KqDDDBSSBBBqqNUUULNUNUULVNNNNNNNNNVqBqK........",
    ".................KqDDDDBSSBBBqqNULNUNUULVNNNNNNNNVqBBDqK.......",
    ".................KqqqDDDDBSSBBBqqNNUNUULVNNNNNNNVVqBBBqK.......",
    ".................KqDAqqDDDDBSSBBBqqNNULVNNNNNNVVVqBSBBDqK......",
    ".................KqADDDqqDDDDBSSBWBqqNLVNNNNVVVVqDDSBBDqK......",
    "................KqDADDDBqqqDDDDBSSWWBqqVNNVVVVqqKqDSBBBqK......",
    "................KqDADDDBqKKqqDDDDBSSWWBqqVVVqqqKKqDBSBBDqK.....",
    "................KqDADDDBqKqBAqqDDDDBSSWWBqqqBBBqKqDDSBBBqK.....",
    "................KqDADDDBqKqBADDqqDDDDBSSWBBqqBBBqKqDBSBBDqK....",
    "................KqDADDDBqqBADDDqKqqDDDDBSSBBBqqBBqqDDSBBDqK....",
    "................KqDADDDBqqBDDDDqKKKqqDDDDBSSBBBqqBBqDBBBDqK....",
    "................KqDADDDqBBADDDqK...KKqqDDDDBSSBBBqBBqDDDDqK....",
    "................KqDDAADDDADDDDqK.....KKqqDDDDBSSBBqBDqDDqK.....",
    ".................KqDDDAADADDDqK........KKqqDDDDBSBBqDqqqK......",
    "..................KqDDDDADDDDqK..........KKqqDDDDBDDqqKK.......",
    "...................KqDDDDDDDqK.............KKqqDDDDqqK.........",
    "....................KqqDDDDqK................KKqqDqqK..........",
    ".....................KKqqDqK...................KKqKK...........",
    ".......................KKqK......................K.............",
    ".........................K....................................."
  ] };
  const tire = { x: 36, y: 29, rows: [
    ".............KK........",
    "..........KKKBBKKK.....",
    "........KKBBBBBBBBK....",
    ".......KBDDDBBBBBBBK...",
    ".....KKDDDDDDDDBBBBBK..",
    "....KDDDqqqqqDDDBBBBDK.",
    "...KDDqqSSSSqqqDDBBBBDK",
    "..KDDqqSWSSSSSqqDBBBBDK",
    "..KDqqSWSBBBSSqqqDBBBDK",
    ".KDqqSWBBBBBBSSqqDBBBDK",
    ".KDqqWBBBBBBBBSqqDBBBDK",
    "KDqqSSBBBBBBBBSqqqBBBDK",
    "KDqqSBBBBBBBBBSqqqBBBDK",
    "KDqqSBBBBBBBBBSqqqBBBDK",
    "KqqqSBBBBBBBBBAqqqBBDDK",
    "KqqqSBBBBBBBBSAqqDBBDK.",
    "KqqqABBBBBBBBAqqqBBDDK.",
    "KqqqASBBBBBBAAqqqBBDK..",
    "KDqqqAABBBSAAqqqBBDDK..",
    ".KqqqAAAAAAAqqqqBDDK...",
    ".KqqqqqAAAqqqqqDDDK....",
    "..KqqqqqqqqqqqDDDK.....",
    "...KqqqqqqqqqDDKK......",
    "....KKqqqqqKKKK........",
    "......KKKKK............"
  ] };
  const hub = { x: 41, y: 38, rows: [
    "...KKK...",
    "..KYYGK..",
    ".KYYYGOK.",
    ".KYYYGOK.",
    "KGGGGGOHK",
    ".KGGOOJK.",
    ".KOOOJHK.",
    "..KHHHK..",
    "...KKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    const lift=pulse(t,5,17,29,47);
    const angle=2.5*pulse(t,12,28,38,50);
    turn(cart,45,42,.98*Math.round(6*lift),0,0,true);
    paint(tire);
    for(let i=0;i<6;i++){
      const x=Math.cos(angle+i*Math.PI/3),y=Math.sin(angle+i*Math.PI/3);
      stroke(45+Math.round(6*x-1.6*y),42+Math.round(8*y),
             45+Math.round(7*x-1.9*y),42+Math.round(9*y),1,"B");
    }
    paint(hub);
    return canvas;
  };
})();
return wheelbarrow_iso;
},
function(){
const crowbar_iso = (() => {
  // バール　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478", q: "#363047",
    I: "#ffdf9e"
  };
  const bar = { x: 0, y: 0, rows: [
    ".............................................KKKKKKKK..........",
    "..........................................KKKEEEEEEMMKK........",
    ".........................................KEERPPPPRREEMMKK......",
    ".......................................KKRPPPPPPPPPRREEMMK.....",
    "......................................KERPPPWWWWWWPPPRREMMK....",
    ".....................................KRPPPWWPRRRRPPPPPPREMMK...",
    "....................................KRPPWWRRRRRRRRRPPPRREMMMK..",
    "...................................KRPPPPRRRRRREERRRPPPRREMMK..",
    "..................................KRPPPRRRRREEEEEEERPPIRREMMMK.",
    ".................................KRPPPRRRRREEEEEEEEERPPIRREMMK.",
    "................................KEPPPRRRREEEEEEEEEEERPPIRREMMMK",
    "...............................KMRPPPRRREEEEEMMMMMMEEPPPIREEMMK",
    "...............................KRPPPRRREEEEMMMMMMMMERPPPRREEMMK",
    "..............................KRPPPRRRREEMMMMMKKKKMEPPPRRREEMMK",
    ".............................KRPPPRRRREEMMMMMK...KMEPPPRRREEMMK",
    "............................KEPIPRRRREEEMMMKK....KqqPPPRREEMMMK",
    "...........................KMRIPPRRREEEMMMMK....KqAAqqqqREEMMMK",
    "...........................KRIPPRRREEEMMMMK....KqAAWWASBqqEMMMK",
    "..........................KRIPPRRRREEMMMMK.....KqAWWAAASSBqMMK.",
    ".........................KRPIPRRRREEMMMMK.....KqAWWAAAAASSBqMK.",
    "........................KRPIPRRRREEEMMMK.....KqAWAWAAAAAASBBqK.",
    ".......................KEPIPRRRREEEMMMMK....KqSWAWAAAAAASSSBqK.",
    "......................KMRIPPRRREEEMMMMK.....KqAWWAAAAAASCSSBBqK",
    "......................KRIPPRRREEEMMMMK.....KqSWAAAAAASSCCSBBBqK",
    ".....................KRIPPRRRREEMMMMK.....KqSAWAAAAASSCCCSBBDqK",
    "....................KRIPPRRRREEMMMMK......KqAWAAAAASSSCCSSBBqK.",
    "...................KEPIPRRRREEEMMMK......KqSWAAAAAqSDCCCSSBBqK.",
    "..................KMRIPPRRREEEMMMMK......KqAWAAAASqDDCCCSBBDqK.",
    "..................KRIPPRRREEEMMMMK......KqAWAAAASqDDCCCCSBBqK..",
    ".................KRIPPRRRREEMMMMK......KqSAWAAASqqSDCCCSSBDqK..",
    "................KRPPPRRRREEMMMMK.......KqAWAAASqKqDCCCCSBBqK...",
    "...............KEPPPRRRREEEMMMK.......KqCCSSSSqKqBDCCCSSBBqK...",
    "..............KMRPPPRRREEEMMMMK.......KqBBCCCqKKqDCCCSSBBDqK...",
    "..............KRPPPRRREEEMMMMK........KqDDBBqK..KqCCCSBBBqK....",
    ".............KRPPPRRRREEMMMMK..........KqqDqK..KqBCCSBBBDqK....",
    "............KRPPPRRRREEMMMMK............KKqK...KqCCSBBBDqK.....",
    "...........KRPPPRRRREEEMMMK...............K....KqCSBBBDqK......",
    ".........KKEPPPRRRREEEMMMMK...................KqBSBBBDqK.......",
    "........KBSDPPPRRREEEMMMMK....................KqBBBBDqK........",
    ".......KSSBBSSRRREEEMMMMK.....................KqDBBDqK.........",
    ".......KSCAABBSSREEMMMMK.......................KqDDqK..........",
    "......KSACAWASBBSDMMMMK.........................KqqK...........",
    ".....KSSCAWAASSSBDMMMK...........................KK............",
    ".....KSCAAWASSSSBSDMMK.........................................",
    "....KSCAAWAASSSSSBDMK..........................................",
    "...KSACAWAASSSSSSDDK...........................................",
    "...KACAWAASSSSSSDDK............................................",
    "..KACAWAAASSSSSDDK.............................................",
    ".KSCAAWAASSSSSDDK..............................................",
    ".KACAWAAASSSDDDK...............................................",
    "KCCAWAAASSSDDDDK...............................................",
    ".KDCCCCSSSDDDDK................................................",
    "..KDDDDCCDDDDK.................................................",
    "...KDDDDDDDDK..................................................",
    "....KDDDDDDK...................................................",
    ".....KKDDDK....................................................",
    ".......KKK....................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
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
    const load=pulse(t,5,19,24,31)-.27*pulse(t,30,33,34,42);
    turn(bar,50,7,-1.73*Math.round(5*load),0,0,true);
    return canvas;
  };
})();
return crowbar_iso;
},
function(){
const powerdrill_iso = (() => {
  // 電動ドリル　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbd19",
    Y: "#ffeb67", O: "#ca7026", H: "#78311a", q: "#363047",
    L: "#adec55", J: "#b44b15"
  };
  const battery = { x: -1, y: 33, rows: [
    "...............KKK.................",
    ".............KKSSSKK...............",
    "...........KKSSSSSSSKK.............",
    ".........KKSSSSDDDSSSSKK...........",
    ".......KKSSSSDDSSSDDSSSSKK.........",
    ".....KKSSSSDDSSSSSSSDDSSSSKK.......",
    "...KKSSSSDDSSSSSSSSSSSDDSSSSKK.....",
    ".KKSSSSDDSSSSSSSSSSSSSSSDDSSSSKK...",
    "KHYSSSSSSSSSSSSSSSSSSSSSSSDDSSSSKK.",
    "KHGYYSSSSSSSSSSSSSSSSSSSSSSSSSSSGHK",
    "KHGGGYYSSSSSSSSSSSSSSSSSSSSSSqqGGHK",
    "KHGGGGGYYSSSSSSSSSSSSSSSSSSqqDDqGHK",
    "KHHGGGGGGYYSSSSSSSSSSSSSSqqDDDDqGHK",
    "KDSHHGGGGGGYYSSSSSSSSSSqqDDDLDDqHHK",
    "KDDSSHHGGGGGGYYSSSSSSSqDDDLLDDDqBBK",
    "KDBDDSSHHGGGGGGYYSSSGGqDLLDDDqqBBBK",
    "KDDBBDDSSHHGGGGGGYYGOOqDDDDqqBBBBBK",
    "KqqDDBBDDSSHHGGGGGOOGGqDDqqBBBBBBBK",
    "KqqqqDDBBDDSSHHGGGGGGGHqqBBBBBBBqqK",
    ".KKqqqqDDBBDDSSHHGGGHHBBBBBBBBqqqqK",
    "...KKqqqqDDBBDDSSHqHBBBBBBBBqqqqKK.",
    ".....KKqqqqDDBBDDSqBBBBBBBqqqqKK...",
    ".......KKqqqqDDBBDqBBBBBqqqqKK.....",
    ".........KKqqqqDDBqBBBqqqqKK.......",
    "...........KKqqqqDqBqqqqKK.........",
    ".............KKqqqqqqqKK...........",
    "...............KKqqqKK.............",
    ".................KKK..............."
  ] };
  const grip = { x: 5, y: 10, rows: [
    "......KK................",
    ".....KqqKK..............",
    ".....KqqqqKK............",
    ".....KqqqqqqKK..........",
    ".....KqqqqqqqqKKK.......",
    ".....KqqqqqqqqqqqKK.....",
    ".....KqqqqqqqqqqqqqKK...",
    ".....KqqqqqqqqqqqqqqqKK.",
    "....KqGqqqqqqqqqqqqqqqqK",
    "....KqGGqqqqqqqqqqqqqqqK",
    "....KqGGJqBqqqqqqqqqqqqK",
    "....KGYGGJBBqqqqqqqqqqqK",
    "....KGYGGGJJBqqqqqqqqqqK",
    "....KGYGGGJJJBqqqqqqqqK.",
    "....KGYGGGGJJBBBqqqqqqK.",
    "....KGYGGGGJBBBBBqqqqqK.",
    "....KYGGGGJJBBBBBBqqqqK.",
    "...KGYGGGGJHBBBBBBBqqqK.",
    "...KGYGGGGJHBBBBBBBqqqK.",
    "...KGYGGGGHBBBBBBBqqqK..",
    "...KGYGGGJHBBBBBBBqqqK..",
    "...KGYGGGHJBDDBBBqqqK...",
    "..KGGYGGGHJBBBDDBqqqK...",
    "..KGGYGGJHBBBBBBBqqK....",
    "..KGYGGGHJBDDBBBqqqK....",
    "..KGYGGGHJBSBDDBqqK.....",
    "..KGYGGGHJBBSSBqqqK.....",
    "..KGYGGHJBBBBBBqqK......",
    ".KGGYGGHJBBBBBqqqK......",
    ".KGGGGHGJBBBBBqqK.......",
    ".KGGGGHGJJBBBBqqK.......",
    ".KJJGGGGGJBBBBqqqK......",
    "KqqqJJGGGJJBBBqqqqK.....",
    ".KqqqqJJGGJBBBqqqqqK....",
    "..KKqqqqJJJJBBqqqqK.....",
    "....KKqqqqJJBBqqKK......",
    "......KKqqqqqqKK........",
    "........KKqqKK..........",
    "..........KK............"
  ] };
  const motor = { x: 1, y: 0, rows: [
    "..........KK.....................................",
    ".......KKKAAKKK..................................",
    ".....KKAAAAAAAAKKKK..............................",
    "....KAAAAAAAAAYYYYYKK............................",
    "...KAAAAAAADYYYYYYYYYKK..........................",
    "..KAAAAAADYYYYYYYYYYYYYKK........................",
    "..KAAAAADYYYYYYYYYYYYYYYYKK......................",
    ".KSSAAADYYYYYWYYYYYYYYYYYYYKK....................",
    ".KSSSSAGGGYYYYWWYYYYYYYYYYYYYKK..................",
    "KSSSSSDGGGGYYYYYWWYYYYYYYYYYYYYKK................",
    "KSSSSSGGGGGGGYYYYYWWYYYYYYYYYYYYYKK..............",
    "KBSSSDGGGGGGGGGYYYYYYYYYYYYYYYYYYYYKK............",
    "KBBBSGGGGGGGGGGGGYYYYYYYYYYYYYYYHHHHYKK..........",
    "KBBBBGGGGGGGGGGGGGGYYYYYYYYYYYHHHHCCHHYK.........",
    "KBBBBOOGGGGHGGGGGGGGGYYYYYYYHHHCCCCCCCCHK........",
    "KDBBBOOOOGHGGGGGGGGGGGGYYYYHHHWCCCCCCDDCCK.......",
    "KDDDBOOOOOHGGGHGGGGGGGGGGYHHCCCWWCDDDDDDDDK......",
    ".KDDDJJOOHGGGHGGGHGGGGGGGHHHCCCCCWWDDDDDDDDK.....",
    ".KDDDJJJJOOOGHGGHGGGGGGGGHHAACCDDDDDSSSSSDDDK....",
    "..KDDJJJJJJOHOGGHGGGGGGGHHAAAAADDDSSSSSSSSSDK....",
    "...KDHHJJJJJJOOHGGGGGGGGHHAAAADDDSSSSSSDDDDDSK...",
    "....KDHHHJJJJJJOOOGGGGGGHSSAADDDSSSCSDDDDDDDDDK..",
    ".....KKHHHHJJJJJJOOOGGGGHSSSSDDDBSSSCCDDDWWWDDK..",
    "......KHHHHHHJJJJJJOOOGGHSSSDDDBBBBDDDCCWWWWWWDK.",
    ".......KKHHHHHHJJJJJJOOHHBSSDDDBBBBDDDWWWWWWWWWK.",
    ".........KKHHHHHHJJJJJJHHBBBDDDDBBDDDDAWWWWDDDDWK",
    "...........KKHHHHHHJJJJHHBBBDDDDBDDDDAAAAADDqqDDK",
    ".............KKHHHHHHJJHHBBBDDDDDBBDDSAAADDqqqqDK",
    "...............KKHHHHHHHHDBBDDDqDDDBBSSSSDqqqqqDK",
    ".................KKHHHHHHHDDDDDqqqDDDBSSSDqqqqqDK",
    "...................KKHHHHHDDDDDDqqqqDBBBSDqqqqqDK",
    ".....................KKHHHHDDDDDqqDDqDBBBDqqqqDDK",
    ".......................KKHHHDDDDDqqDDDDBBDDqqDDK.",
    ".........................KKHHDDDDDDDDDDDBBDDDDK..",
    "...........................KKHHDDDDDDDDDDDKKKK...",
    ".............................KKKKKDDKKKKKK.......",
    "..................................KK............."
  ] };
  const bit = { x: 44, y: 26, rows: [
    ".K.................",
    "KBKK...............",
    "KCBBKK.............",
    "KACCBBKK...........",
    "KBAACCBBKK.........",
    "KBBBAACCBBKK.......",
    ".KBBBBAACCBBKK.....",
    "..KKBBBBAACCBBK....",
    "....KKBBBBAACCBK...",
    "......KKBBBBAABBK..",
    "........KKBBBBAAK..",
    "..........KKBBBBBK.",
    "............KKKBBBK",
    "...............KKK."
  ] };
  const trigger = { x: 20, y: 22, rows: [
    "...K.........",
    "..KMKK.......",
    "..KMRMKK.....",
    "..KMPPRMKK...",
    ".KMMRRPPRMKK.",
    ".KMMRRRRPPRMK",
    ".KMRRRRRRRMMK",
    ".KMERRRRRRMK.",
    "KMMREERRRMMK.",
    "KMMMRREERMK..",
    ".KKMMMRRMMK..",
    "...KKMMMMK...",
    ".....KKMMK...",
    ".......KK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 48;
    const pull=pulse(t,3,9,32,38);
    const phase=Math.floor(t*1.25)%4;
    paint(battery);
    paint(grip);
    paint(trigger,-Math.round(3*pull),4-Math.round(1.5*pull));
    paint(motor);
    paint(bit);
    for(let i=0;i<13;i++){
      const k=(i+39+(pull>.5?phase:0))%4;
      const y=27+Math.round(i/2);
      dot(45+i,y+k,"D");
      dot(45+i,y+(k+2)%4,"C");
    }
    if(pull>.5)line("A",36,21+phase*2,39,23+phase*2);
    return canvas;
  };
})();
return powerdrill_iso;
},
function(){
const tapemeasure_iso = (() => {
  // 巻き尺　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", G: "#ffbd19",
    Y: "#ffeb67", O: "#db7510", H: "#78311a", q: "#363047",
    J: "#b44b15"
  };
  const housing = { x: -2, y: -3, rows: [
    "........................K.....................",
    "...................KKKKKYKKK..................",
    ".................KKYYYYYYYYYKK................",
    "...............KKYYYYYYYYYYYYYKKK.............",
    ".............KKYYYYYYWWYYYYYYYYYYK............",
    "...........KKYYYYYYWWYYWWWYYYYYYYKK...........",
    ".......KKKKYDYYYYWWYYYYYYYWWYYYYYYYK..........",
    "......KDDDDDYDDDWYYYYYYYYYYYWWWYYYYGK.........",
    "....KKDYYYYYYYYYDDYYYYYYYYYYYYYWWGGGGK........",
    "...KDDYYYYYYYYYYYYDDDYYYYYYYYYYGGGGGGOK.......",
    "..KDYYYYYWYWWYYYYYYYYDYYYYYYYGGGGGGOOOOK......",
    "..KDYYYWWGWYSYSSYYYYYDDYYYYGGGGGGOOOOOOOK.....",
    ".KDYYYYWGGGSSSSSSSYYYYYDYGGGGGGOOOOOOOOOJK....",
    ".KDYYYWYGSSSSSSSSSSBYYYYDGGGGOOOOOOOOOJJJK....",
    "KDYYYWYYGSSCCCSSSSSSSYYYYDGOOOOOOOOOJJJJJJK...",
    "KDYYYYYYSSCSSSqqqqSSSBYYYYDOOOOOOOJJJJJJJJK...",
    "KDYYYYYDSCCSqqYYYGqSSSBBYYYDOOOOJJJJJJJJJJJK..",
    "KDYYYYYDSSSqYYYYYYGqqSSBGGYYDOJJJJJJJJJJJJJK..",
    "KDYYYYYDSSSqYYWWWYYGGSSSBGGGODJJJJJJJJJJJJJHK.",
    "KDYYYYYDSSqqYYYYYYYYGqSSBDGGODJJJJJJJJJJJHOOK.",
    "KDDYYYYDSSqJGYYYYYYYYGqSBBGGOODJJJJJJJJHOOJJK.",
    "KDDDGYYDSSqJGYYYYYYYYGJqSBGGOODJJJJJJHOOJJJJJK",
    "KDDDDGGDBSqJGGYYYYYYYGGqSBBGOOODJJJHOOJJJJJJJK",
    "KDDDDGGHBSqqJGGGYYYYGGGqSBBGOOODJJHJJJJJJJJJJK",
    "KDDDDDGGDBSqJGGGYGYGGGGJqBBDOOOODJJJJJJJJJJJJK",
    "KDDDDDGGDDSqJGGGGGGGGGGJqBBDOOOODJJJJJJJJJJJJK",
    "KDDDDDDGHDBSqJGGGGGGGGGJqBBDOOOODJJJJJJJJJJJJK",
    "KDDDDDDGHDBBSJJJGGGGGGJqqBBDOOOOODJJJJJJJJJJJK",
    "KDDDDDDGGHDBBqJJGGGGGGJqqBBDOOOOODJJJJJJJJJJJK",
    "KDDDDDDDGGDDDBqqJJGJJJJqBBBDOOOOODJJJJJJJJJJJK",
    "KDDDBDDDOOHDDBBBJJJJJJqBBBBDOOOOODJJJJJJJJDDJK",
    "KDDDDDDDOOOHHDDBqqJqqqBBBDDHOOOOODJJJJJJDDDDJK",
    "KDDDDBDDDDOOHDDDBBqBBBBBBDDGOOOOODJJJJDDDDBDJK",
    "KDDDDDBDDDOOOHHDDDBBDBDDDDHGOODOODJJDDDDBBDDJK",
    "KDDDDDDBDDDDDOHHDDDDDDDDDHHGOODOODDDDDBBDDDDJK",
    "KDDDDDDDBBDDDDDDHHDDHDHHHGGGODDOODDDBBDDDDSDDK",
    ".KDDDDDBDDBBBDDDDDHHHHHOOOGGDDDODDBBDDDDSSDqDK",
    "..KDDDDDBBDDDBBBDDDDDOOOOOODDDDDDDDDDDDSDqqqDK",
    "...KDDDDDDBBBDDDBBDDDDDDOOODDDDDDDDDDSSqqqqqDK",
    "....KDDDDDDDDBBBDDBBBDDDDDDDDDDDDDDSSqqqqqqqDK",
    ".....KDDDDDDDDDDBBDDDBBBDDDDDDBDDDSqqqqqqqqqDK",
    "......KKDDDDDDDDDDBBBDDDBBDBBBDDDDqqqqqqqqqDDK",
    "........KKDDDDDDDDDDDBBBDDBDDDDDDDqqqqqqqDDDK.",
    "..........KKKDDDDDDDDDDDBBDDDDDDDDqqqqqDDDDK..",
    ".............KKKDDDDDDDDDDDDDDDDDDqqqDDDDKK...",
    "................KKDDDDDDDDDDDDDDDDqDDDDKK.....",
    "..................KKKDDDDDDDDDDDDDDDDKK.......",
    ".....................KKKDDDDDDDDDDDKK.........",
    "........................KKDDDDDDDKK...........",
    "..........................KKKDDDK.............",
    ".............................KKK.............."
  ] };
  const button = { x: 10, y: -3, rows: [
    ".........K...............",
    ".......KKSKK.............",
    ".....KKSDDDSKK...........",
    "...KKSDDCCCSDDKK.........",
    ".KKSDDCCSSDDCCSSKK.......",
    "KASDCCSSDDCCSSDDDSKK.....",
    "KDACSSDDCCSSDDCCCSDDKK...",
    "KDDDAACCSSDDCCSSDDCCSSKK.",
    "KqDDDDAASDCCSSDDCCSSSSSAK",
    "KqqqDDDDACSSDDCCSSSSSAABK",
    ".KqqqqDDDDAACCSSSSSAABBBK",
    "..KKqqqqDDDDAASSSAABBBBqK",
    "....KKqqqqDDDDAAABBBBqqqK",
    "......KKqqqqDDDSBBBqqqqK.",
    "........KKqqqqDSBqqqqKK..",
    "..........KKqqqqqqqKK....",
    "............KKqqqKK......",
    "..............KKK........"
  ] };
  const hook = { x: -2, y: -6, rows: [
    "...........K..",
    ".........KKCK.",
    ".......KKCCABK",
    ".....KKCCAAABK",
    "...KKCCAAAAABK",
    "..KCCAAAAAAABK",
    ".KCAAAAAAAAABK",
    ".KAWAAABBAAABK",
    ".KAWAABBBAAABK",
    ".KAWAABDAAAABK",
    ".KAWAASAAAAABK",
    ".KBWAAAAAAAABK",
    "KBBWAAAAAAASBK",
    "KBBWAAAAASSBBK",
    "KBBWAAASSBBBK.",
    "KBBWASSBBBKK..",
    "KBBASBBBKK....",
    "KBBBBBKK......",
    ".KBBKK........",
    "..KK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 60;
    const cycle=(t+23)%60;
    const first=pulse(cycle,1,8,40,47),second=pulse(cycle,14,23,37,44);
    const length=Math.round(6*first+8*second);
    const end=35+length, press=pulse(cycle,25,28,34,39);
    for(let x=27;x<=end+9;x++){
      const y=39+Math.floor((x-31)/2);
      for(let h=-2;h<=11;h++){
        const delta=end-x+Math.max(0,Math.min(h,9));
        if(delta<0)continue;
        const color=h>=10||h===-2?"K":h===-1?"O":h>=6?"Y":"G";
        dot(x,y-h,color);
      }
    }
    for(let x=end-2;x>=29;x-=3){
      const y=39+Math.floor((x-31)/2),n=(end-x)%6===2?5:2;
      line("D",x+9,y-5,x+9-n,y-5+Math.round(n/2));
    }
    paint(hook,end,39+Math.floor((end-31)/2));
    paint(housing);
    paint(button,0,Math.round(2*press));
    return canvas;
  };
})();
return tapemeasure_iso;
},
function(){
const airpump_iso = (() => {
  // 空気入れ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478", G: "#ffb91d",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    I: "#ffdf9e"
  };
  const hose = { x: 17, y: 7, rows: [
    "....................KKK..........",
    ".................KKKDDDKKK.......",
    "................KDDBBBDDDDK......",
    "...............KBBBDDDBBBDDK.....",
    "..............KBDDDDqqqDDBDDK....",
    ".............KBDDqqqqqqqqqBDDK...",
    "............KBDDqqqqKKKqqqqBDDK..",
    "...........KqBDDqKKK...KKKqBDDqK.",
    "...........KBDDqqK.......KqBDDqK.",
    "..........KqBDDqK........KqqBDDK.",
    "..........KDDDDDK.........KqBDDqK",
    ".........KDAAAAADK........KqBDDqK",
    "........KDAYYIYYADK.......KqBDDqK",
    "........KDIIIIIIIDK.......KqBDDqK",
    ".......KDIIIIIIIIIDK......KqBDDqK",
    ".......KDGIIIIIIIHDK......KqBDDqK",
    ".......KDGIIIIIIOHDK......KqBDDqK",
    ".......KDOIAAAAAOHDK......KqBDDqK",
    ".......KDOAAAAAAAHDK......KqBDDqK",
    "........KDSAAAAADDK.......KqBDDqK",
    "........KDBAAqASDDK.......KqBDDqK",
    "........KDBqqqqqDDK.......KqBDDqK",
    ".........KDSSqBBDK........KqBDDqK",
    "..........KDDDDDK.........KqBDDqK",
    "...........KKKKK..........KqBDDqK",
    "..........................KqBDDqK",
    "..........................KqBDDqK",
    "..........................KqBDDqK",
    "..........................KBDDqqK",
    ".........................KqBDDqK.",
    ".........................KqBDDqK.",
    ".........................KBDDqqK.",
    "........................KqBDDqK..",
    "........................KBDDqqK..",
    ".......................KBDDqqK...",
    ".....................KKBDDqqK....",
    ".................KKKKDBDDqqK.....",
    "...KKKKKKKKKKKKKKDDDBBDDqqK......",
    "..KDDDDDDDDDDDDDBBBBDDDqqK.......",
    ".KBBBBBBBBBBBBBBDDDDDqqqK........",
    "KqqDDDDDDDDDDDDDDqqqqqqK.........",
    ".KqqqqqqqqqqqqqqqqqqqKK..........",
    "..KqqqqqqqqqqqqqqKKKK............",
    "...KKKKKKKKKKKKKK................"
  ] };
  const shaft = { x: -2, y: -5, rows: [
    "....KKKK.............................",
    "...KDDDDKK...........................",
    "..KSAASDDDKK.........................",
    ".KBAAAAASDDDKK.......................",
    ".KBSAAAAAASDDDKK.....................",
    "KqBBBSAAAAAASDDDKK...................",
    ".KqBBBBSAAACAASDDDKKK................",
    ".KqqDBBBBSAACCADSDDDDKK..............",
    "..KqqqDBBBBSAACDAAASDDDKK............",
    "...KKqqqDBBBBSDAAAAAASDDDKK..........",
    ".....KKqqqDBBDBSAAAAAAADDDDKK........",
    ".......KKqqqDDBBBBSAAADAASDDDKK......",
    ".........KKqDqDBBBBBSADAAAASDDDKK....",
    "...........KKqqqDDBBBDSAAAAAASDBBK...",
    ".............KKqqqqDBDBBSAAAABBBBBK..",
    "...............KKqqqDDBBBBSAABBBBBDK.",
    ".................KKKqqqDBBBBDBBBBBDK.",
    "....................KKqqqDBBDBBBBBDqK",
    "......................KKqqqDDBBBBBDK.",
    "........................KKqqDDBBDDqK.",
    "..........................KKqDDDDDK..",
    "............................KKDDKK...",
    "..............................KK....."
  ] };
  const rod = { x: 12, y: 6, rows: [
    ".KKKKKKK.",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    "KBWAAABBK",
    ".KKKKKKK."
  ] };
  const base = { x: -4, y: 14, rows: [
    "..................KKKKK....................",
    "..............KKKKDDDDDKKKK................",
    ".............KDDDDWWWWWDDDDK...............",
    "............KDWWWWWWWWWCCWWDK..............",
    "...........KDWCWWWWDDDWWCCCWDK.............",
    "..........KDWCWWWDDDDDDDWCCCWDK............",
    "..........KDACCWDDDDDDDDDCCCADK............",
    "..........KDACCCWDDDDDDDCCCCADK............",
    "..........KDSACCCCCDDDCCCCCADDK............",
    "..........KDSAAACCCCCCCCCAABDDK............",
    "..........KDBAAAAAAAAAASSSBBDDK............",
    "..........KDBSAAAAAAAAASSSBDDDK............",
    "...........KDSSSSSAAAAABBBDDDK.............",
    "...........KDRSSSSSSSSSBBBDMDK.............",
    "...........KDRRPWRSSSSSREEMMDK.............",
    "...........KDRRPWRRRRRRREEMMDK.............",
    "...........KDRRPWRRRRRRREEMMDK.............",
    "...........KDRRPWRRRRRRREEMMDK.............",
    "...........KDRRPWRRRRRRREEMMDK.............",
    "...........KDRRPWRRRRRRREEMMDK.............",
    ".........KKSDRRPWRRRRRRREEMMDK.............",
    ".......KKSSSDRRPWRRRRRRREEMMDK.............",
    ".....KKSSSCCDRRPWRRRRRRREEMMDK.............",
    "...KKSSSCCDDWRRPWRRRRRRREEMMWDK............",
    ".KKSSSCCDDSDWRRPIRRRRRRREEMMWDK............",
    "KASSCCDDSCDAARRPIRRRRRRREEMMAADK...........",
    "KDAADDSCCDDSAERRRRRRRRRREEMMADDK...........",
    "KDDDAASDDSDSAEEERRRRRRRREMMMADDK...........",
    "KqDDDDAASSDSSAEERRRRREEEMMMBDDDK...........",
    "KqqqDDDDAADBSAAARRRRREEEMSBBDDDK...........",
    ".KqqqqDDDDDBSAAAAAAAAAASSSBBDDDSKK.........",
    "..KKqqqqDDDDBSAAAAAAAAASSSBDDDSSSCKK.......",
    "....KKqqqqDDBSSSAAAAAAASSBDDDDSCCDSSKK.....",
    "......KKqqqqDDSSSSSSSSSBBBDDDCCDDSSSCSKK...",
    "........KKqqqqDDSSSSSSSBBDDCCDDSSSCCDSSCKK.",
    "..........KKqqqqDDDDDDDDDCCDDSSSCCDDSCCDSAK",
    "............KKqqqqDDDDAASDDSSSCCDDSCCDDAABK",
    "..............KKqqqqDDDDAASSCCDDSCCDDAABBBK",
    "................KKqqqqDDDDAADDSCCDDAABBBBqK",
    "..................KKqqqqDDDDAASDDAABBBBqqqK",
    "....................KKqqqqDDDDAAABBBBqqqqK.",
    "......................KKqqqqDDDSBBBqqqqKK..",
    "........................KKqqqqDSBqqqqKK....",
    "..........................KKqqqqqqqKK......",
    "............................KKqqqKK........",
    "..............................KKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 13, 1, 1);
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const press=pulse(t,3,10,12,21)+pulse(t,23,30,32,44);
    const flex=pulse(t,8,12,13,19)+pulse(t,27,31,33,40);
    bend(hose,(j,y)=>1.7*flex*Math.sin(Math.max(0,47-y)*.083));
    paint(base);
    each(rod,(x,y,c)=>{if(y>=6+Math.round(10*press))dot(x,y,c);});
    paint(shaft,0,Math.round(10*press));
    return canvas;
  };
})();
return airpump_iso;
},
function(){
const clamp_iso = (() => {
  // クランプ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", q: "#363047",
    b: "#1959be", a: "#143478", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
  };
  const jaws = { x: -2, y: -4, rows: [
    ".................K.KKKKKK...........................",
    "...............KKcKccccccKKKKKKK....................",
    ".............KKcccccccccccccccccK...................",
    "...........KKdddddddddccccccccccKKK..KKK............",
    ".........KKddddddddddddddddddccccccKKaaaKK..........",
    ".......KKadaaaaaaddddddddddddccccccaadddaaKKKK......",
    ".....KKaabaabbbbbaaaaaaaddddddddcaadddddddaacaK.....",
    "....KaabbbbbbbbbbbbbbbbbdddddddaadddddddddddaaaK....",
    "...KaabbbbbbcccccbbbbbbbaaaddaadddddddddddddddaaKK..",
    "...KabbbcccccnnndcccccccbbbbannnddddddddddddddddaaK.",
    "..KabbccdnnnnccccdddddddbbbbabbnnnddddddddddddddnnaK",
    ".KabbbcdWcccccccccccccccdccbabbbbnnnddddddddddnnccaK",
    ".KbbbccWccccccccbccccccccdddabbbbbbnnnddddddnnccccaK",
    ".KbbbcnWcccccccbbbbbbbbbccccabbbbbbbbnnnddnnccccccaK",
    ".KbbccWccccccbbbbbbbbbbbbcccaaabbbbbbbbnnnccccccccaK",
    ".KbbcdncccccbbbbbbaaaaaabbbbaaaaabbbbbbbdcccccccaaaK",
    ".KbbcdncccccbbbbaaaaaaaaaaaabaaaaaabbbbbdcccccaaaaaK",
    ".KbbcdncccccbbbaaaadddccaaaaaqDaaaaaabbbdcccaaaaaaK.",
    ".KbbcdncccccbbaaaddddcccKKKKKKqDDaaaaaabdcaaaaaaDqK.",
    "KabbcdccccccbbaaaddddcccK.....KqqDDaaaaaaaaaaaDDqK..",
    "KabbbdccccccbbaadddddcccK......KKqqDDaaaaaaaDDqqK...",
    "KabbbdccccccbbaadddddcccK........KKqqDDaaaDDqqKK....",
    "KaabbdccccccbbaadddddcccK..........KKqqDDDqqKK......",
    "KaabbdccccccbbaadddddcccK............KKqqqKK........",
    "KaabbdcccccbbbaadddddcccK..............KKK..........",
    "KaabbdcccccbbaaadddddcccK...........................",
    "KaabbdcccccbbaaadddddcccK...........................",
    "KaabbdcccccbbaaadddddccccK..........................",
    "KaabbccccccbbaaadddddcccaK..........................",
    ".KabbbcccccbbaaaddddddaaaKKKK.......................",
    ".KabbbcccccbbaaaddddaaaaaaaaaKKK..K.........KK......",
    ".KabbbcccccbbbaaadaaaaaaaaaaacccKKc.........caK.....",
    ".Kabbbccccccbbbaaaaaaaaaaaacccccccd.........aaaK....",
    ".Kabbbccdcccbbbaaaaaaaaaaddddcddddd.........aaaK....",
    ".Kaabbbccdcccbbbaaaaaaadddddddadddd.........aaaK....",
    "..Kabbbbccccccbbbaaaaaaaddaaaaaaaaa.........aaaK....",
    "..Kaabbbbcddccbbbbbbbbbbaaaabbbaaaa.........aaaK....",
    "..Kaabbbbbccdddccbbbbbbbbbbbbbbbbbb.........aaaK....",
    "...Kaabbbbcccccddcccccccbbbbbbcbbaa.........aaaK....",
    "....Kaaabbbbbccccdddddddccccccccann.........nnaK....",
    ".....Kaaaabbbbbbbcccccccdccccccandd.........ddnaK...",
    "......Kaaabbbbbbbcccccbbccccbbanddd.........dddnaK..",
    ".......KKaaaaaabbbbbbbbbbbbbbbaddda.........adddaK..",
    ".........KaaaaaaabbbbbbbbbbbbbaddddbaabaaaaaddddaK..",
    "..........KKaaaaaaaaaaaaaaaaaaacddddaaaaaaaddddaaK..",
    "............KKKKKaaaaKKKaaaaaaacddddddddddddddbaaK..",
    ".................KKKK...KKKKKKacdddddddddddccbbaaK..",
    ".............................KacddddddddddcccbbaaK..",
    ".............................KabddddddddddcccbbaaK..",
    ".............................KabcdddddddddcccbaaaK..",
    "..............................KaccccddddddcbbaaaK...",
    "...............................KacccccccccbbbaaK....",
    "................................KaaaccccccbaaaK.....",
    ".................................KKKaaaaaaaKKK......",
    "....................................KKKKKKK........."
  ] };
  const rod = { x: 32, y: 26, rows: [
    "...KKKKK...",
    "..KAAAAAK..",
    ".KAAAAAAAK.",
    ".KSAAAAABK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSAAAASBK.",
    ".KSWAAAWBK.",
    ".KAAAAAAAK.",
    "KAAAAAAAAAK",
    "KSAAAAAAADK",
    "KSAAAAAABDK",
    "KBAAAAASBDK",
    "KBSAAAASDDK",
    ".KSSSSSBDK.",
    "..KSSSSBK..",
    "...KKKKK..."
  ] };
  const pad = { x: 29, y: 25, rows: [
    "...KKKKKKKKKKK...",
    "..KWWWWWWWAACCK..",
    ".KWWWWWWWWWAAACK.",
    "KAAWWWWWWWAAAAAAK",
    "KSAAAAAAAAAAAAADK",
    "KBAAAAAAAAAAAABDK",
    "KBSAAAAAAAASSBDDK",
    ".KSSSSSSSSSBBDDK.",
    "..KSSSSSSSSBBDK..",
    "...KKKKKKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 12, 1, 1);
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
    const twist=pulse(t,3,25,32,57);
    const rise=Math.round(7*twist);
    paint(rod,0,-rise);
    for(let y=29;y<53;y++)if(y%3===0)line("C",34,y+1-rise,40,y-1-rise);
    paint(jaws);
    paint(pad,0,-rise);
    const end=54-rise;
    const w=Math.round(12*Math.cos(Math.PI*4*twist));
    const h=Math.round(4*Math.sin(Math.PI*4*twist));
    stroke(37-w,end-h,37+w,end+h,4,"D");
    stroke(37-w,end-h,37+w,end+h,2,"A");
    for(const sign of [-1,1]){
      const x=37+w*sign,y=end+h*sign;
      disc("K",x,y,3);
      disc("S",x,y,2);
      dot(x-1,y-1,"W");
    }
    return canvas;
  };
})();
return clamp_iso;
}
]);
