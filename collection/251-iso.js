window.pixelBatch("251-iso",[
function(){
const matador_iso = (() => {
  // 赤布の闘牛士　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", s: "#f39964", t: "#ffdab3",
    T: "#ea9647", F: "#fff2ce", J: "#a84d2f"
  };
  const bullfighter = { x: -6, y: -8, rows: [
    "...............................KKKKKKK....................",
    "..............................KBBBBBBDK...................",
    ".................KKKKKKKKK...KBBBBBBBBDK..................",
    ".......KKKKKKKKKKBBBBBBBBDKKKBBBBBBBBBDDK.................",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBBBSSSSBBDDDK................",
    "....KBBBBBBBBBBBBBBBBBBBBBBBBBSSBBBBBBDDDK................",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDqK...............",
    "..KBBBBBBSSSSBBDBBBBBBBBBBBBBBBBBBBBBDDDDqK...............",
    ".KBBBBBSSBBBBBBDDBBBBBBBBBBBBBBBBBBBDDDDqqK...............",
    ".KBBBSSBBBBBBBBDBBBBBBBBBBBDBBBBBBBDDDDDqqK...............",
    "KBBBBBBBBBBBBBBDDqBBBBBBBBBDDDBBDDDDDDDqqqK...............",
    "KBBBBBBBBBBBBBBDDqBBBBBBBDDDDDDDDDDDDDqqqK................",
    "KBBBBBBBBBBBBBDDDqBBBBDDDDDDDDDDDDDDDqqqqK................",
    "KBBBBBBBBBBBBDDDqqDDDDDDDDDDDDDDDDDqqqqqK.................",
    "KDBBBBBBBBBBDDDDqqDDDDDDDDDDDDqqqqqqqqqK..................",
    ".KBBBBBBBBBDDDDqqDDDDDDDDDDDqqqqqqqqqqK...................",
    ".KDDBBBBBDDDDDqqqDDDDDDDDqqqqqqqqqqttssK..................",
    "..KDDDDDDDDDDqqqDDDqqqqqqqqqqqqqqqqqtssK..................",
    "...KDDDDDDDqqqqqqqqqqqqqqqqqqqqqqttttsssK.................",
    "....KqqqqqqqqqqqDqqqqqqqqqqqqttttttttsssK.................",
    "....KDDqqqqqDDDDqqqqqqqqqtttttttttKKssssK.................",
    ".....KDDDDTtDDDDHHHttttKKKtttttttKKWKsssK.................",
    ".....KDDDDttttDDHHHtttKKWWKttttttKKKKsssK.................",
    ".....KDDDDTttTTDHHttttKKWWKttttttKBBKsssK.................",
    "......KDDDTTTTTsHHttttKKKKKtttttttKKssssKKKKKKKK..........",
    ".......KDDsTTssHHtttttKBBBKtttttsssssssKBBBBBBDDKKKK......",
    ".......KDDDsssHHtPPPPPtKKKtttttssssssssKBGGGGGGBBBDDKKK...",
    ".......KKqDDHHHtPPPPPPPttttttsssssssssKGGGGGGGGGGGGBBDDK..",
    "......KFYKqDDDDDsPPPPPtttttsHHHHsssssKGGGGGGGGGGGGGGBBDDK.",
    ".....KFYYYKKqqqqDsssssssssssssssssssKGGGGBBBBBBGYGGBBBBDqK",
    "....KFYYYYYYKKqqqqsssssssssssssssssKGBBBBBBBBBBYBBBBBBBDqK",
    "....KYYYYYYYYYKKKqqsssssssssssssssKBBBBBBBBBBYYBBBBBBBBDqK",
    "....KYYYYYYYYYYYYKKKKsssssssssssKKBBBBBDDqqqYBBBBBBBBBDDqK",
    "....KGYYYYYYYYYYYYYHKKKKKKKKKKKKGDDqqqqqqqqYqqqqBBBBBDDqqK",
    "....KGYYYYYYYYYYYYOBBBDDKMMMMMFGGDDqqqqqqKKKqqqqqqqqqqqqK.",
    "....KOYGYYGYYGYYGBBGBBBDDKMMMMFGGDDKKKKKK...KKKKqqqqqqqK..",
    "....KOGGYYGYYGYBBGGGGBBBDqKMMMFGGDDK............KKKKKKK...",
    ".....KGOGYOGYBBGGGGYBBBBDqKMMMFGGGDK......................",
    "......KGGGGGBGGGGGGBYBBBDqKPMFYGGGK.......................",
    ".......KqGGGGGGYGBBBBYBDDqKRRRPPGGK.......................",
    ".......KqGGGGGGBGYBBBYDDqqKRRRRRPGK.......................",
    ".......KqGBGGBBOGBBBBDYqqKRRRRRRRRK.......................",
    "........KqBBBBBBBBBDDGqqKRRRRRRRRMK.......................",
    "........KqqBBBBBBDDGGqqKRRRRRRRRMMK.......................",
    ".........KqqBBBDDGGqqKKRRRRREEEEMMDK......................",
    "..........KqqqqqGqqqKRRRRRRREEEEMMDqK.....................",
    "...........KqqqqqqqqKRRRRRRREMMMMBDDK.....................",
    "...........KKKKqqqKKRRREEEEEEMMMBBBDDK....................",
    "...........KBGYKKKRRRRREEEEEBBBBBBBBDDKK..................",
    "...........KBGYBBBBBBDDqKqBBBBBqqBBBBBBBKK................",
    "...........KBGYBBBBBBDDqKqqBBBqqqBBBBBBBBBK...............",
    "...........KBGYBBBBBBDDK.KqqBqqqBBBBBBBBBBK...............",
    "..........KqGYBBBBBBBDDK..KqqqqqBBBBBBBBBBBK..............",
    "..........KBGYBBBBBBBDDK...KqqqqqBBBBBBBBBBqK.............",
    "..........KBGYBBBBBBBDDK....KqqqqBBBBBBBBBqqK.............",
    "..........KBGYBDDDDDDDqK.....KqqqqqBBBBBBBqqK.............",
    "..........KBGDDDDDDDDDqK......KqqqqqqqqqqqqK..............",
    "..........KBqDDDDBBBBBDK.......KKKqqqqqqqqK...............",
    "..........KqDDDDDBBBBBBDK.........KKKKKKKK................",
    "..........KqqDDDDBBBBBBBqK................................",
    "..........KqqDDDDDBBBBBBDK................................",
    "..........KqqqDDDDDBBBBBqqK...............................",
    "...........KqqqDDDDDDDDDqqK...............................",
    "............KqqqDDDDDDqqqK................................",
    ".............KKqqqqqqqqqK.................................",
    "...............KKKqqqqKK..................................",
    "..................KKKK...................................."
  ] };
  const cape = { x: 13, y: 17, rows: [
    "................................KKK...............",
    "..............................KKtttKK...KKKK......",
    ".............................KttttttsKKKHJJHK.....",
    ".............................KttttstsJJJJHHHK.....",
    "............................KtttssttsHHHHHHHK.....",
    "........................KKKKHtttttttsHHHHHKK......",
    "....................KKKKHJJJJttttttssHREKK........",
    ".....KKK........KKKKHJJJJHHHHHttttssHPRRK.........",
    "...KKtttKK..KKKKHJJJJHHHHHHHHHsssssHHRRREK........",
    "..KttttttsKKHJJJJHHHHHHHHHPPPPPPHHHPRRRRREK.......",
    "..KttttstsJJJHHHHHHHHHPPPPPPPPPPPPRRRRRRRREK......",
    ".KtttssttsHHHHHHHHPPPPPPPPPPPPPPRRRRRRRRRREK......",
    "KHtttttttsHHHHPPPPPPPPPPPPPPPPRRRRRRRRRRRRREK.....",
    "KHttttttssHPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRREK.....",
    "KHHtttsssHPPPPPPPPPPPPPPRRRRMRRRRRRRRRRMRRRRMK....",
    ".KKssssHHHPPPPPPPPPPPPRRERRRMMRRRRRRRRRMRRRREK....",
    "...KKHHHPPPPPMPPPPPRRRRRERRRMMMRRRRRRRRRMRREEK....",
    "....KMRRRPPPPMMPRRRRRRRREERRMMMRRREERRRRMRREEK....",
    "....KMRRRRPPRMMMRRRPRRRREERRMMMMRREEERRRMRREEMK...",
    "....KMERRRRRRRMMRRRRPRRREERRMMMMREEEEEERRMREEEK...",
    ".....KERRRRRRRMMMRRRPRREEEERMMMMREEEEEEERMEEEEK...",
    ".....KERRRRRRRMMMRRRRPREEEERMMMMREEEEREEEMEEEEMK..",
    ".....KMRRRRRRRMMMMRRRRPEEEEEMMMMMEEEEREEEMEEEEMK..",
    ".....KMERRRRRRRMMMRRRRPEEEEEMMMMMEEEEREEEEMEEEMK..",
    ".....KMERRRRRRRMMMERRRRPEEEERMMMMEEEEEREEEMEEEEMK.",
    ".....KMERRRRRRRMMMMRRRREEEEEEMMMMEEEEEREEMMEEEEMK.",
    ".....KMEERRRRRRMMMMERRREEEEEEMMMMEEEEEREMMMMMEEMK.",
    ".....KMMERRRRRRRMMMERRREEEEEEMMMMEEEEEEMMMMMMMMMK.",
    ".....KMMEERRRRRRMMMMEREEEEEEEMMMMMEEEEMMMMMKKMMMMK",
    ".....KMMMERRRRRRMMMMEEEEEEEEEMMMMMEEEMMMMMK..KKMMK",
    "......KMMEERRRRRMMMMEEEEEEEEEMMMMMEEMMMMMK.....KK.",
    "......KMMEERRRREMMMMEEEEEEEEEMMMMMEMMMMKK.........",
    ".......KMMEERRREMMMMMEEEEEEEEMMMMMMMMMK...........",
    ".......KMMEERREEMMMMMEEEEEEEMMMMMMMMMK............",
    ".......KMMEEEREEEMMMMEEEEMMMMMMMMMMMK.............",
    "........KMMEEEEEEMMMMMEMKKMMMMMMMMKK..............",
    "........KMMEEEEEEMMMMMMK..KKKMMMKK................",
    "........KMMMEEEEEMMMMMMK.....KKK..................",
    ".........KMMEEMMMMMMMMK...........................",
    ".........KMMMMMMMMMMMK............................",
    "..........KMMMMMMMKKK.............................",
    "..........KMMMKKKK................................",
    "...........KKK...................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 17, 1, 1);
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
    const phase=t*Math.PI/24;
    paint(bullfighter);
    each(cape,(x,y,c,i,j)=>{
      const lift=Math.round((4+j/13)*Math.sin(phase-i/12));
      const last=Math.round((4+(j-1)/13)*Math.sin(phase-i/12));
      if(lift>last && j>0 && cape.rows[j-1][i]!==".") dot(x,y+lift-1,c);
      dot(x,y+lift,c);
    });
    return canvas;
  };
})();
return matador_iso;
},
function(){
const basilisk_iso = (() => {
  // 毒冠の蛇　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", H: "#733828",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", r: "#de4180", f: "#49266a"
  };
  const coils = { x: -1, y: 26, rows: [
    ".K.................................................",
    "KVK................KKKKKKK.........................",
    "KVVK........KKKKKKKUUUUUNNKKKKK....................",
    "KVVVK....KKKNUUUUUUUUUUUUUUUNNNKKK.................",
    "KVUVVKKKKUUUUUUUUUUUUUUUUUUUUUNNNNKK...............",
    "KVUUVVUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNKK.............",
    "KVULUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVNKK...........",
    "KVVUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNVVNNK..........",
    "KVVUUUNUUUUUUUUUUUUUUUUUUUUUNNNNNNNNVVVNNKK........",
    "KVUUUUNUUUUUUUUUUUUUUUUUUUNNNNNNNNNVVVVUUNNK.......",
    "KVULUUNNNUUUUUUUUUUUUUUNNNNNNNNNNNVVVVVUUUNNK......",
    "KUULUUUNNNNNNNUUNNNNNNNNNNNNNNNNVVVVVVNUUUUUNK.....",
    "KUULUUUUNNNNNNNNNNNNNNNNNNNNNNVVVVVVVNNVUUUUUNK....",
    "KUUULUUUVNNNNNNNNNNNNNNNNNNVVVVVVVVVNNNNVUUUUUNK...",
    "KVUULUUUUVVVVNNNNNNNNVVVVVVVVVVVVVNNNNNNVUUUUUNNK..",
    "KVUULUUUUUVVVVVVVVVVVVVVVVVVVVVNNNNNNNNVVVUUUUUNK..",
    "KVNUULUUUUUUVVVVVVVVVVVVVVNNNNNNNNNNNNVVVVUUUUUNNK.",
    ".KVUUULUUUUUUUVVVVVVVVNNNNNNNNNNNNNNVVVVVLUUUUUUNK.",
    ".KVNUULUUUUUUUUUVVVVVVVVVVVVVVVVVVVVVVVVVULUUUUUNK.",
    ".KVVNUULLUUNUUUNUUUVVVVVVVVVVVVVVVVVVVVUUUULUUUUNK.",
    "..KVVNNUULLUNUNUUUUUUUUVVVVVVVVVVVVVVUUUUUUULUUNNVK",
    "...KVVNNUUULLNUUUNUUUNUUUUUUUUUUUUUUUUUUUUUULUUNNVK",
    "...KVVVNVVUUULLLLUNUNUUUUUUUUUUUUUUUUUUUUUUULUNNNVK",
    "....KVVVNNVVUUUUULLNLUUUUUUUUUUUUUUUUUUUUUUULUNNVK.",
    ".....KVVVVNNVVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVK.",
    "......KKVVVNNNNVVUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVK.",
    "........KVVVVNNNNVVVVVVUUUUUUUUUUVVVVVUUNNNNNVVVK..",
    ".........KKVVVVVNNNNNNNVVVVVVVVVVUUUNNNNNNNNVVVK...",
    "...........KKVVVVVVNNNNNNNNNNNNNNNNNNNNNNNVVVVK....",
    ".............KKVVVVVVVVNNNNNNNNNNNNNNNNVVVVVVK.....",
    "...............KKKVVVVVVVVVVVVVVVVVVVVVVVVVKK......",
    "..................KKKVVVVVVVVVVVVVVVVVVVKKK........",
    ".....................KKKKKKVVVVVVVVKKKKK...........",
    "...........................KKKKKKKK................"
  ] };
  const cobra = { x: -1, y: -4, rows: [
    ".....................................K.................",
    "...............KKKKKKKKKKKK.KKKKKKKKKHK................",
    "...........KKKKhhhhhhhgggKKKUUUUUUUUHGHKK..............",
    ".........KKhhhhhhhhhhhhKKULLLLLLLUUUGGGHHK.............",
    "........KhhhhhhhhhhhhKKULLLLLLLLLLLPPPRRHHKK...........",
    "......KKhhhhhhhhhhhhKULLLLLLLLLLLLHPPPPRGHHUK..........",
    ".....KhhhhhhhhhhhhhKULLLLLLLLLLLLHPWWPPRRGHUUK.........",
    "....KhhhhhiiiiihhhKULLLLLLLLLLLLLHPWWPRRRGHLUNK........",
    "....KhhhiiiiifffiKULLLLLLLLLLLLLHGPPPRRRRGHLLUNK.......",
    "...KhhhiiiiffffffKLLLLLLLLLLLLLLLHRRRRRRMGHLLUNK.......",
    "..KhhhiiiifffffgKULLLLLLLLLLLLLLLLRRRRRRMGHLLLNNK......",
    "..KhhiiiiifffggKUULLLLLLNLLLLLLLLLHRRRRMGGHLLLNNVK.....",
    ".KghhiiiifffgggKUULLLLNNNNLLLLLLLLLMMMMMGHLLLNNNVK.....",
    ".KhhhiiiifffgggKUULLLNNNNNNNLLLLLLLLHGGGHLLLNLNVVK.....",
    ".KhhiiiiiffgggKUUULLNNUUNNNNNLLLLLLLLHGHHLLNLLVVYVK....",
    ".KhhiiiifffgggKUULNNNVVNUUNNNNLLLLLLLHHHLLNLLVVYYVK....",
    "KghhiiiifffgggKUUNNNNVVVVVUUUNNNLLLLLLHLLNLLVVKYYVK....",
    "KghhiiiifffgggKUUUNNNVVGYYVVVUUNNLLLLLLLLLLVVYKYYVK....",
    "KgghiiiifffgggKUUUNNNVVGYYYYKVVUUNLLLLLLLLLVYYKYYVK....",
    ".KghiiiifffgggKUUUUNNVVGGYYKKYYVVVLLLLLLLUUVYYKYVVKK...",
    ".KghiiiiiffgggKUUUUNNVVVGYYKKYYYYVLLLLLUUUUVYYKYVNNVK..",
    ".KgghiiiiffggggKUUUUNNVVGYYKKYYYGNUUUUUUUUUVYYYVNNNNVK.",
    ".KgghiiiiffffgfKUUUUUNNVGGYYKYYYGNUUUUUUUUUVVYVVNNNNVK.",
    ".KfggiiiiifffffKNUUUUNNVVGYYKYYGVNUUUUUUUUUUVVVNNNNNVVK",
    ".KfgghiiiiffffffKUUUUUNNVVGGGGGGVNUUUUUUNVUUUVNNNNNNVVK",
    "..KfgghiiiiffffffKUUUUNNNVVVVVVVNNUUUUUUUNUNNNNNNNNVVVK",
    "..KfggghiiiiifffiKNNUUUNNNNNVVVVNNUUUUUUUNNNNNNNNNVVVVK",
    "..KffggghhiiiifhhhKNNNNUUUUNNNNNNNUUUUNNNNNNNNNNNKKKVVK",
    "...KffgggghhffhffhhKNNNNNNNNNNNNNKKFFNNNNNNKKKKKFFKVVK.",
    "...KfffgggffhhhhhfhhKVNNNNNNVNNNNNNFFFFKKKKNNKFFFFVVVK.",
    "....KfffgfggghhhhhffhKKVVNNNNVNNNNNNFFFNKKKKKVVFFFVVK..",
    ".....KfffghhggghhhhhffhKKVVVVVVVVNNNFFFNVVVVVVVFFVKK...",
    "......KfffgghhhhggghhhfhhKKKVVVVVVVVVFVVVVVVVVVVFK.....",
    "......KfffffgggghhhggggfggggKKKKKKKKVFVVVVVVVKKKK......",
    ".......KfffffgggggghhgggfggggggggggfKKKKKKKKK..........",
    "........KKffffffggggghhhgfgggggggfffffffKTK............",
    "..........KffffffffggggghhfgggfffffffffKYTK............",
    "...........KfffffffffffffffffffffffffKKYYTK............",
    "............KKffffffffffffffffffffffKYYYTVK............",
    "..............KKKfffffffffffffffffKKYYYYTK.............",
    ".................KKKffffffffffKKKKYYYYYYTK.............",
    "................KUUUKKKKKKKKKKYYYTTTTYYYTK.............",
    "...............KUUUUUUUUUUUUUTYYYYYYYTTTTK.............",
    "...............KUUUUUUUUUUUUUTYYYYYYYYTTK..............",
    "..............KVUUUUUUUUUUUUUYYYYYYYYYTVK..............",
    "..............KVUUUUUUUUUUUTTYYYYYYYYTTK...............",
    "..............KVUUUUUUUUUUYYYTTTTYYYTTVK...............",
    "..............KVUUUUUUUUUYYYYYYYYTTTTVK................",
    "..............KVUUUUUUUUYYYYYYYYYYTTVK.................",
    "...............KVUUUUUUYYYYYYYYYTTVVK..................",
    "...............KVVUUUUTTTTTTTTTNVVVK...................",
    "................KVVUUUUUUUUNNNVVVKK....................",
    ".................KVVNNNNNNNNVVVKK......................",
    "..................KVVVVVVVVVVKK........................",
    "...................KKVVVVVVKK..........................",
    ".....................KKKKKK............................"
  ] };
  const tongue = { x: 38, y: 23, rows: [
    "..KK......................",
    ".KMMKK...............KKKK.",
    "KMRRMMKKK..........KKrrrrK",
    ".KMMRRRRMKKKK....KKrrKKKK.",
    "..KKMMMMRRRRRKKKKrrKK.....",
    "....KKMMMMMMMRRrrKK.......",
    "......KKKMMMMMMrMMK.......",
    ".........KKKKMMMrrKK......",
    ".............KKKKKrrKK....",
    "..................KKrrK...",
    "....................KKRK..",
    "......................K..."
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
    const wave=Math.cos(t*Math.PI/20);
    const rise=Math.round(3-3*wave);
    paint(coils);
    paint(cobra,0,rise);
    if(t<9 || t>34){
      const wag=Math.sin(t*Math.PI/2);
      turn(tongue,40,25,0.11*wag*180/Math.PI,0,rise);
    }
    return canvas;
  };
})();
return basilisk_iso;
},
function(){
const walrus_iso = (() => {
  // 牙のセイウチ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", P: "#ff8980", O: "#ca7026", H: "#733828",
    q: "#363047", h: "#512531", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const walrus = { x: -5, y: -4, rows: [
    "................................KKKKKKKKK.........................",
    "............................KKKKOOOOOOOOOKKKK.....................",
    "..........................KKOOOOOOOOOOOOOOOOOKK...................",
    "........................KKOOTTTTTTTTOOOOOOOOOOOKK.................",
    ".......................KOOTTTTTTTTTTTOOOOOOOOOOOJK................",
    "......................KOTTTTTTTTTTTTTTOOOOOOOOOOOJK...............",
    ".....................KOTTTTTTTTTTTTTTTOOOOOOOOOOOOJK..............",
    "....................KOTTTTTTTTTTTTTTTTTOOOOOOOOOOOJJK.............",
    "...................KOTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOJJK............",
    "..................KOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJK...........",
    ".................KOOTTTTTTTTOOOJJJOTTTTTTTTOOOOOOOOJJJJK..........",
    ".................KOOTTTTTJJJJJOJJJOOOTTTTTTTOOOOOOOJJJJK..........",
    "................KOOOTTTTTJJJJJOJJJOOOOTTTTTTOOOOOKKKJJJJK.........",
    "................KOOOTTTTOJJJJJOOOOOOOOOTTTTTOOOOKKWWKJJJK.........",
    "...............KKOOOTTTOOOOOOOKKKOOOOOOOTTTTOOOOKKWWKJJJK.........",
    ".............KKKOOOOOTTOOOOOOKKWWKOOOOOOTTTTOOOOKKKKKJJJHK........",
    "............KOOKOOOOOOTOOOOOOKKWWKOOOOOOTTTOOOOOKHHHKJJJHK........",
    "...........KOOOKOOOOOOOTOOOOOKKKKKOOOOOTTTOOOOOOOKKKJJJJHK........",
    ".........KKOOOOKOOOOOOOOTOOOOKHHHKOOOOTTTOOOOOOOOJJPPPPPHK........",
    "........KOOOOOOKOOOOOOOOOOOOOOKKKOOOOTTOOOOOOOOOJJJPPPPPHK........",
    ".......KOOOOOOOKOOOOOPPPPPPPOOOOOOOTOOOOOOOOOOOJJJJPPPPPHK........",
    ".......KOOOOOOOKOOOOOPPPPPPPOOOOOOOOOOOOOOOOOOJJJJJJJJJHHK........",
    "......KOOOOOOOOKOOOOOPPPPPPPOOOOOOOOOOOOOOOOOJJJJJJJJJJHHK........",
    ".....KOOOOOOOOOKJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJHHHK........",
    ".....KOOOOOOOOOOKOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJHHHK.........",
    "....KOOOOOOOOOOOKJOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJJHHHK.........",
    "....KOOOOOOOOOOOKJJOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJKKKKHHK.........",
    "...KOOOOOOOOOOOOOKJJOOOOOOOOOOOOOOOOOJJJJJJJJJKKKKBBBBKK..........",
    "...KOOOOOOOOOOOOOKJJJJOOOOOOOOOOOOOJJJJJJJJJJKBBBBFFFBKK..........",
    "...KOOOOOOOOOOOOOOKJJJJOJJJJJJJJKKKKJJJJJJJJJKBFFFFFFBK...........",
    "..KJOOOOOOOOOOOOOOOKJJJJOOJJJJJKBBBBKKKKKJJJJKBFFFWFFBK...........",
    "..KOOOOOOOOOOOOOOOOOKJJJJJOJJJJKBBFFFBBBBKJJJKBFSFWFFBK...........",
    "..KJOOOOOOOOOOOOOOOOTKJJJJJOOJJKBBFFFFFFBKJJHKBBSFWFFBK...........",
    "..KJOOOOOOOOOOOOOOOOTTKJJJJJJOJJKBFFWFFFBKHHHHKBSFWFFFBK..........",
    "..KJOOOOOOOOOOOOOOOOTTTKHJJJJJJJKBFFWFSFBKHHHHKBSFFWFFBK..........",
    "..KJOOOOOOOOOOOOOOOOTTTTKKHHHJJJKBFFWFSFBKHHHHKBFSFWFFBK..........",
    "..KJJOOOOOOOOOOOOOOOTTTTTTKKHHHHKBBFWFSFBKHHHKKBBSFWFFBK..........",
    "...KJJOOOOOOOOOOOOOOTTTTTTTTKKKKKBBFWFSFBKKKKOKBBSFWFFBK..........",
    "...KJJJOOOOOOOOOOOOOOTTTTTTTTTTTKBBFWFFSBKOHJJJKBSFWFFBKKK........",
    "...KJJJJOOOOOOOOOOOOOOTTTTTTTTTTTKBFWFFSBKHJJJOKBBSFWFBKOJKK......",
    "....KJJJJJOOOOOOOOOOOOOTTTTTTTTTTKBFWFFSBKHJJOOOKBSFWFBKOOOJK.....",
    "....KJJJJJJJJJOOOOOOOOOOOOOTTOOOOKBFWFFSBKJJJOOOKBBSFWFBKOOOOK....",
    "...KHHJJJJJJJJJJJJJOOOOOOOOOOOOOOKBFWFFSBKJJJOOOOKBSFWFBKOOOOOK...",
    "..KHHHHJJJJJJJJJJJJOOOOOOOOOOOOOOKBFWFSBBKHJJJOOJKBBSWFBKOOOOOOK..",
    "..KHJJJHJJJJJJJJJJJOOOOOOOOOOOOOOKBFWFSBKHHJJJJOOOKBSFWBKOOOOOOOK.",
    ".KHJJJJJHHJJJJJJJJJJOOOOOOOOOOOOOKBWFSBBKHHHJJJJOOOKBSWFKHOOOOOOK.",
    "KHHHHHHHHHHHHJJJJJJJJOOOOOOOOOOOOKFWFSBBKJHHHJJJJJOOKBFFKJHHHOOOJK",
    ".KKKKKHHHhHHHHHHHHHHJJJOOOOOOOOOOKFWSBBKJJHHHHJJJJJJOKBFBKOOOHHJJK",
    "......KKKKHHHHHHHHHHHJJJJOOOOOOOOKFWSBKJJJJHHHHJJJJJJJKBBKOOOOJJHK",
    "........KHHHhHHHHHHHHJJJTJJJJJJJJKFFBBKJJJJJHHHHHJJJJJJKBKHJJJJJHK",
    ".......KHHHHHhhhHHHHHHJJJTTJJJJJJKFBBKJJJJJHHHHHHHHJJJJJKJJHJJJHK.",
    "......KHHHHHOJJhhhhhhhhHJJJTTJJJJKBBKJJJJHHHHHHHHHHHHHHJJJJJHHHK..",
    ".....KHHHHHOJJJJJJhhhhhhHJJJJTTTTKBKTTTTTHHHHHHHHKHHHHHHHHHHHHK...",
    "....KHHHHOOJJJJJJHHHHhhhhHHHHJJJJJKHHHHHHHHHHHHHK.KKKKKHHHKKKK....",
    "....KHHHOJJJJJJHHHHKKKKKKKKHHHHHHHHHHHHHHHHHHHKK.......KKK........",
    "...KHHHJJJJHHHHHHHK........KKHHHHHHHHHHHHHHHKK....................",
    "...KHHHHHHHHHHHHKK...........KKKHHHHHHHHHKKK......................",
    "..KHHHHHHHHHHHKK................KKKKKKKKK.........................",
    "..KHHHHHHKKKKK....................................................",
    "...KKKKKK........................................................."
  ] };
  const flipper = { x: 3, y: 25, rows: [
    ".......KK......................",
    "....KKKHHKKKK..................",
    "...KJJJJOOOOHKKKK..............",
    "..KJJJOOTTOOOOOHHKK............",
    ".KJJJOOOOOTTTOOOOHHK...........",
    ".KJJJOOOOOOOOTTOOOHHK..........",
    "KJJJJOOOOOOOOOOTOOOOHK.........",
    "KJJJJOOOOOOOOOOOTOOOOHK........",
    ".KJJJOOOOOOOOOOOOTOOOOHK.......",
    ".KJJJJOOOOOOOOOJOOTTOOOK.......",
    ".KJJJJOOOOOOOOOOJOOOTOOHK......",
    ".KJJJJJOOOOOOOOOOJOOOTOOHK.....",
    "..KJJJJJOOOOOOOOOOJOOOTOOHK....",
    "..KJJJJJOOOOOOOOOOOJOOOOOJHK...",
    "...KJJJJJOOOHOOOOOOOJOOOOOHK...",
    "...KHJJJJJOOOHOOOOOHOJOOOOJHK..",
    "....KHJJJJJOOOHOOOOOHOOOOOJHK..",
    ".....KJJJJJJJOOHOOOOOHOOOOJHHK.",
    "......KJJJJJJJOOHOOOOOHOOOJHHK.",
    ".......KJJJJJJJJHOOOOOOHOJJJHHK",
    "........KKJJJJJJJHJOOOOHJJJJHHK",
    "..........KJJJJJJJHJJJJJHJJHHHK",
    "...........KKJJJJJJHJJJJJHJHHK.",
    ".............KKJJJJJHJJJJJHHHK.",
    "...............KKJJJJJJJJHHHK..",
    ".................KKKKHHHHKKK...",
    ".....................KKKK......"
  ] };
  const snout = { x: 14, y: 14, rows: [
    "...................KKKKKKKKKKKK..............",
    "...............KKKKSSSSSBBFFIIIKKK...........",
    "...........KKKKFFSSSSSSSSBBDFFFIIIK..........",
    ".........KKIFFFFFSSSSSSSSBBDFFFFFIIKK........",
    ".......KKIFFFFFFSSSSSSSSBBBDDFFFFFFIIK.......",
    "......KIFFFFFFFFSSSSSSSBBDDDDFFFFFFFIIK......",
    ".....KIFFFFFFFFFBSDDSSBBBBDDqFFFFFFFFIIK.....",
    "....KIFFFFFTFFFFBBBBBBBBBDDDqFFFFFTFFIIK.....",
    "...KIIFFFFFFFFFFBBBBBBBBDDDqqFFFFFFFFIIIK....",
    "...KIFFFFTFFFTFFFDBBBDDDDDqqFFFFTFFFFIIIK....",
    "..KIIFFFFFFFFFFFFqDDDDDDqqqqFFFFFFFFFIIIK....",
    "..KIIFFFFFHHFFFFFFFqqqqqqqIIIIIFFHHIIIIIK....",
    "..KIIFFHHHFFFFFFFFFIIIIIIOIIIIIIIIIHHHHIK....",
    "..KIIHHFFFFFHHFFFIIIIIIIOOIIIIIHIIIIIIIHHK...",
    "..KOHIIFFFHHFFIIIJIIIIIOOOOIIIIIHHIIIIIKKHK..",
    "..KHIIIIHHIIIIIIJIIIIIOOKKOOOOIIIIHHIOOK.KHK.",
    ".KHOOIIHIIIIIIIJIIIIOOOOK.KOOOOOOOOOHHK...KHK",
    "KHKKOOHIIIIIIIJIIIOOOOOK...KKKKOOOOKKKHK...K.",
    ".K..KHOOOOOIIJOOOOOOOKK........KKKK...KHK....",
    ".....KOOOOOOOOOOOOOKK..................K.....",
    "......KKOOOOOOOOOKK..........................",
    "........KKKKKKKKK............................"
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
    const beat=Math.max(0,Math.sin(t*Math.PI/6))*(t<24?1:0);
    paint(walrus);
    turn(flipper,11,30,0.47*beat*180/Math.PI,-4,0,true);
    turn(snout,36,21,0.065*Math.sin(t*Math.PI/3)*180/Math.PI,0,-Math.round(beat),true);
    return canvas;
  };
})();
return walrus_iso;
},
function(){
const divingmask_iso = (() => {
  // 海中探検マスク　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", Z: "#10959a", X: "#3bd7bf", T: "#ea9647",
    d: "#64ceff", I: "#ffdaac", J: "#aa5128", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const mask = { x: -7, y: -4, rows: [
    ".............................................................KKKK.....",
    "...........................................................KKMMMMKK...",
    "..........................................................KMMMBBBDMK..",
    ".........................................................KMMDBSSSBBK..",
    "......................................................KKKMMMBSSSSSBDK.",
    ".....................................................KPPPMMDSSSSSSSBDK",
    "....................................................KPPPMMDBSSSSSSSBDK",
    "...................................................KPPPPMMDBSSSSSSSBDK",
    "..................................................KRPPPPMMDBBSSSSSBBDK",
    ".......................................KKKKKKKKK..KPPPPPMMDBBBSSSBBDDK",
    "..................................KKKKKJJJJJJHHHKKRPPPPPMMDDBBBBBBBDDK",
    ".............................KKKKKJJOJJOOJOOJOJJJJKPPPPPMMDDBBBBBBDDK.",
    "........................KKKKKJJJJOOOOOOOOOGOOOOJOJOKPPPPRMMDDDBBBDDMK.",
    "...............K...KKKKKHHJJJJOOOOOOOOOGGGYYGYGGGOOKPPPRREMMDDDDDDDK..",
    "..............KHKKKHHHHJJJJJOOOOOOOOGGGYYYGGYGYYGOOKPPPREEMMMDDDDMK...",
    "...........KKKHHHHHHJJJJJOOOOOGGOGGGYYYGGGGGGGGGGOOKPPPREMMKMMMMKK....",
    "..........KHHHHHHHJJJJOOOOOOGGYYYYYYGGGQQQQQGGGGGOOKPPPREMK.KKKK......",
    "........KKKHHHHHHJJJOOOOOGGGYYGGGGGGGQQXXXnXQQGGGOOKPPPREMK...........",
    ".......KHHHHHHJJJJJOOOGGGYYYGGGGGGGGQXXnnnnnXXQGGOOKPPPREMK...........",
    "......KKHHHHHHJJOOOGGGYYYGGGGGGGGGGQnnnnnnnnnXQGGOOKPPPREMK...........",
    ".....KHHHHHJJJJJOOGYYYGGGGGGGGGGGGQXnnnnnnnnnXXQGOOKPPPREMKKK.........",
    "....KHHHHHHJJOOOGGGGGGGGGGGGGGGGGQnnnnnnnnnnnXXQQOOKPPPREMKJJKK.......",
    "....KHHHHJJJJGGGYYYGGGGGGGGGGGGGGnnnnnnnnnnnnXXZQGOOKPPREMKGGJJK......",
    "...KHHHHJJJOGYYYGGGQQGQGGGGGGGGGQnnnnnnnnnnnnXXZQGOOKYPREMKGGOJHK.....",
    "..KHHHHHJJOGGGGGQQQXXQXQGGGGGGGGQnnnnnnnnnnnXXXZQGOOKYYYEMKGGOJJK.....",
    ".KHHHHHJJJGGYGGGXXXnnnnXQQGGGGGQnnnnnnnnnnnnXXXZQGOOKYYYYYKKGOJJK.....",
    "KHHHHHJJJGGYGGQQnnnnnnnnXQGGGGGQnnnnnnnnnnnXXXXZQGOOKYYYYYIIKGJJK.....",
    "KHHHHJJJOGYGGQXnnnnnnnnnXXQGGGQZnnnnnnnnnnXXXXXZQGOOKYYYIIGGKGOJHK....",
    "KHHHJJJJOGGGGnnnnnnnnnnnXXQGGGQZnnnnnnnnnXXXXXXZQGOOKIIIGGGGKGOJJK....",
    "KHHHJJOOGYGGQnnnnnnnnnnnXXZQGGQZnnnnnnnXXXXXXXZQQGOOKOYGGGGGKGOJJK....",
    "KHHHJJOOYGGQnnnnnnnnnnnnXXZQGGQZXXnnXXXXXXXXXXZQGGOOKOYGGGHHKGOJJK....",
    "KHHHJJOGGGGQnnnnnnnnnnnXXXZQJGQZXXXXXXXXXXddXZQQGGOOKOYGHHHHKGOJJK....",
    "KHHHJJOGGGQnnnnnnnnnnnnXXXZQJGQZXXXXXXXXXdXXXZQQGOOOKHHHHHKKGGOJJK....",
    "KHHHJJOGGGQnnnnnnnnnnnXXXXZQJJQZXXdXdXXddXXXZQQGGOOKPHHHEMKGGOOJHK....",
    "KHHHJJOGGGZnnnnnnnnnnnXXXXZJTJJQZXXdXddXXXZZZQQGOOOKPPPREMKGGOJJHK....",
    "KHHHJJOGGQZnnnnnnnnnXXXXXXZJTJJQZZXXXXXXXXZZQQGGOOOKPPPREMKGOOJHHK....",
    "KHHHJJOGGQZnnnnnnnnXXXXXXZQJGTJJQZZXZXXZZZQQQGGGOOKPPPPREMKGOJJHK.....",
    "KHHHJJOGGQZXnnnnXXXXXXXXXZJTGTJJQQZZZZZZZZQQQGGOHOKPPPPREMKOOJHHK.....",
    "KHHHJJOGGQZXXXXXXXXXXXdXXQJTGTTJJQQZQZZQQQQQGGOOOKPPPPPREMKOJJHK......",
    "KHHHJJOGGQZXXXXXXXXXddXXZQJTTTTJJJQQQQQQQQGGGOOHJKPPPPPREMKOJHHK......",
    "KHHHJJOGGQZXXdXXXXXdXXXZZJJGTTTJJJQQQQQQQQOOOOOHJKPPPPPREMKJJHK.......",
    "KHHHJJOGGQQZXXdddddXXXZZQJTGTTTTJJJQGQQOOOOOOOHOKRRPPPRREMKJHHK.......",
    "KHHHJJOGGQQZXXXXXXXXXZZQQJTGTTTTJJJGOOOOOOOOOOOKKMRRRRREEMKJHK........",
    "KHHHJJOGGQQQZZXXXXXZZZQQQJTGTTTTJJJJOOOOOOOOOKKGKMMRRREEMMKHHK........",
    "KHHHJJOGGGQQZZZZZZZZZQQQJTTGTTTTTJJJOOOOOOOOKGGGGKMMMMMMMKHHK.........",
    "KHHHJJOGGGGQQQZZZZZQQQQGJTGTTTTTTJJOOOOOOOKKGGGOOOKMMMMMKHHK..........",
    "KHHHJJOOOGGQQQQQQQQQQQGGJTGTTTTTJJJOOOOKKKOOOOOOOOJKKKKKHKK...........",
    "KHHHJJOOOGGGQQQQQQQQQGOJJTGTTTTJJJOOOOK..KHOOOOJJJHHHHKKK.............",
    "KHHHJJOOOGGGGGQQQQQOOOOJJTTTTTJJJOOOKK...KHHHJJHHHHHKK................",
    ".KHHJJOOOGOOGGGGOOOOOOOJTTTTTTJJJKKK......KHHHHHHKKK..................",
    ".KHHJJOOOOOOOOOOOOOOOOJJTTTTTJJKK..........KKKKKK.....................",
    ".KHHHJOOHOOOOOOOOOOOOOJJJJJTJJK.......................................",
    ".KHHHJJJOHHOOOOOOOOHHOOJJJJJKK........................................",
    "..KHHJJJOOOHOHHHHHHOOOKKKKJJK.........................................",
    "...KKJJJOOOOHOOOOOOKKK....KK..........................................",
    ".....KKKKKKKKKKKKKK..................................................."
  ] };
  const bubble = { x: -4, y: -4, rows: [
    "..QQQQQ..",
    ".QnnnddQ.",
    "QnWW..ddQ",
    "QnW....dQ",
    "Qd.....dQ",
    "Qd.....dQ",
    "Qdd...ddQ",
    ".QdddddQ.",
    "..QQQQQ.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 25, 1, 1);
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
    paint(mask);
    for(const shift of [0,21]){
      const k=t-shift/3;
      if(k<0 || k>17) continue;
      for(let y=28;y<39;y++){
        const x=4+k-Math.floor((y-28)/2);
        if(x>=7 && x<=15){
          for(let i=0;i<2;i++){
            const u=x+shift+i;
            dot(u,y+Math.floor(-u*0.35),"W");
          }
        }
      }
    }
    const age=t%24;
    if(age<14) paint(bubble,56+Math.round(Math.sin(age/3)),2-age);
    return canvas;
  };
})();
return divingmask_iso;
},
function(){
const popcorn_iso = (() => {
  // はじけるポップコーン　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e"
  };
  const corn = { x: -24, y: 2, rows: [
    "......................HHH........................",
    "....................HHWWFHH......................",
    "...................HWWWWWFFH.....................",
    "..............HHH.HWWWWWWFFFH.....HHH............",
    "............HHWWFHFWWWWWFFFFYH..HHWWFHH..........",
    "...........HWWWWWHTWWWWFFFFFYFHHWWWWWFFH.........",
    ".........HHWWWWWHFFTFFFFFFFYHHHWWWWWWFFFH........",
    "........HIFWWWWWHFHHHFFFFFYHIIFWWWWWFFFFYH.......",
    ".......HTIFWWWWFHHWWFHHYFFHTIIFHHHWFFFFFYH.......",
    "......HFITFFFFFHWWWWWFFHYHFITHHWWFHHFFFYYH.......",
    "......HHHITFFFHWWWWWWFFFHHFIHWWWWWFFHFYYIH.......",
    "....HHWWFHHTTHFWWWWWFFFFYHHHWWWWWWFFFHYFHHH......",
    "...HWWWWWFFHHTFWWWWFFFFFHIIFWWWWWFFFFYHHWWFHH....",
    "..HWWWWWWFFHFITFFFFFFFFHTIIFWWWWFFFFFHWWWWWFFH...",
    ".HFWWWWWFFFHHHITFFFFFFHHHHIFFFFFFFFHHWWWWWWFFFH..",
    ".HTWWWWFFHHWWFHHTTYFFHHWWFHHFFFFFFHHHHWWWWFFFFYH.",
    "HFFTFFFFHWWWWWFFHYYYHWWWWWFFHYFFFHHWWFHHWFFFFFYH.",
    "HFIFTFFHWWWWWWFFFHYHWWWWWWFFFHYGHWWWWWFFHFFFFYYH.",
    "HFFFFTHFWWWWWFFFFYHFWWWWWFFFFYHHWWWWWWFFFHFFYYFIH",
    "HFFFFYHTWWWWFFFFFHTFWWWWFFFFFHIFWWWWWFFFFYHYYFFIH",
    "HIIIIHFFTFFFFFFFHFITFFFFFFFFHTIFWWWWFFFFFYHFFFFIH",
    "KHTITHFIFTFFFFFYHFIITFFFFFFHFITFFFFFFFFFYYHFFFIGH",
    "KHHOOHFFFFTTYFFYHFFFFTTYFFYHFIITFFFFFFFYYFIHFIIGH",
    "KHTHHHFFFFYYYYGFHFFFFYYYYGFHFFFFTTYFFYYYFFIHIGGHK",
    ".KHTTHIIIIYYYGGFHIIIIYYYGGFHFFFFYYYYGFFFFFIHGGHK.",
    ".KHHHTHTITGGGGOFFHTITGGGGOFHIIIIYYYGGFFFFIGHHHHK.",
    "..KKHHTHOOOOOOFFIIHOOOOOOFFIHTITGGGGOFFFIIGHHKK..",
    "....KHHHHHHHHHGGGGGHHHHHHGGGGHOOOOOOFFIIGGHHK....",
    ".....KKKHHHHTTHHHHHTTTTTTHHHHHHHHHHHGGGGGHKK.....",
    "........KKKHHHHHHHHTTTTTTTTTTTHHHHHHHHHHH........",
    "...........KKKKKHHHHHHHHHHHHHHHHHKKKKK...........",
    "................KKKKKKKKKKKKKKKKK................"
  ] };
  const kernel = { x: -8, y: -8, rows: [
    "......HHH........",
    "....HHWWFHH......",
    "...HWWWWWFFH.....",
    "..HWWWWWWFFFH....",
    ".HFWWWWWFFFFYH...",
    ".HTWWWWFFFFFYFH..",
    "HFFTFFFFFFFYYFFH.",
    "HFIFTFFFFFYYFFFIH",
    "HFFFFTTYFFYWFFFIH",
    "HFFFFYYYYGFFFFFIH",
    "HIIIIYYYGGFFFFIGH",
    ".HTITGGGGOFFFIIGH",
    "..HOOOOOOFFIIGGH.",
    "...HHHHHHGGGGGH..",
    ".........HHHHH..."
  ] };
  const cup = { x: -24, y: 22, rows: [
    ".KK...........................................KK.",
    "KRPK.........................................KPMK",
    "KRPPKK.....................................KKPPMK",
    "KERRPPKKKK.............................KKKKPPMMMK",
    "KERRPPPPPPKKKKK...................KKKKKPPPPPEMMMK",
    ".KEEPPPPPPPPPPPKKKKKKKKKKKKKKKKKKKPPPPPPPEEEEMMK.",
    ".KEEEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPREEEEEMMMK.",
    "..KKERRRPPPPPPPPPPPPPPPPPPPPPPPPRRRRRRREEMMMMKK..",
    "...KFRRRRRRPPPPPPPPPPPPPPPPPPPPPRRRRRREMMMMMCK...",
    "...KEFFRRRRRRRRRRPPPPPPPPPPHHPPPEEEEEEEMMMCCMK...",
    "...KEFFRRRFRRRRRRRRRRRRRHHHOOHHEHEEEEECMMMCCMK...",
    "....KFFERRRFFFFWRRRRRRHHOGOGOOOHOHCCCCMMMMCCK....",
    "....KFFERRRFFFFWRRRRRHGGGFGGGOOOOOHCCCMMMMCCK....",
    "....KFFERRRFFFFWRRRRHGGGGFFGGOOOOOOHCCMMMMCCK....",
    "....KEFFRRRFFFFWRRRHGGGGFWFFGGOOOOOHCCMMMCCMK....",
    "....KEFFRRRFFFFWRRHGGGGGWFWWGOOOFFFHHCMMMCCMK....",
    ".....KFFRRRFFFFWRHGGGGGFWFFWFFFFWFOHHCMMMCCK.....",
    ".....KFFERRRFFFWRHGGGFFWFFFFWWWWFOOHHMMMMCCK.....",
    ".....KEFERRRFFFFHOGGGFWFFFFFFFFFOOOHHMMMMCMK.....",
    ".....KEFFRRRFFFFHOFFFFFFFFFFFFFFOOHHHMMMCCMK.....",
    "......KFFRRRFFFFHOGFFFFFFFFFFFFOOOHHHMMMCCK......",
    "......KFFRRRFFFFHOOGFGFFFFFFFFFOOHHHHMMMCCK......",
    "......KFFERRFFFFHOOOOOFFFFFFFFFOHHHHCMMMCCK......",
    "......KEFERRRFFFHOOOOOFFFFFFFFFFHHHHMMMMCMK......",
    ".......KFFRRRFFFHOOOOOFFFFOOOFFFHHHCMMMCCK.......",
    ".......KFFRRRFFFWHOOOFFFFOOOOHHFHHCCMMMCCK.......",
    ".......KFFRRRFFFFHOOOFFOOOOHHHHHHCCCMMMCCK.......",
    ".......KMFERRFFFFRHOOFOOOOOHHHHHCCCCMMMCMK.......",
    "........KCERRFFFFRRHHHHHHHHHHHHECCCCMMMCK........",
    "........KMMRRFFFFRRRHRHHHHHHHRRECCCCMMMMK........",
    ".........KKMMRCFFRRRRRWWHHHRRRRECCCMMMKK.........",
    "...........KKMMMMMMMMMMMMMMMMMMMMMMMKK...........",
    ".............KKKMMMMMMMMMMMMMMMMMKKK.............",
    "................KKKKKKKKKKKKKKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 10, 1, 1);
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
    paint(corn);
    for(let i=0;i<3;i++){
      const k=(t+30-i*7)%36;
      const h=Math.round(Math.max(0,k*(14-k)/3.6));
      turn(kernel,0,0,h?k*180/7:0,-12+i*12+Math.round((i-1)*h/4),17-h);
    }
    paint(cup);
    return canvas;
  };
})();
return popcorn_iso;
},
function(){
const drawbridge_iso = (() => {
  // 城門の跳ね橋　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    J: "#aa5128", j: "#482333"
  };
  const gate = { x: -3, y: -5, rows: [
    "............................................K................",
    "..........................................KKBKK..............",
    "........................................KKBBCBBKK............",
    "......................................KKBBCCCCCBBKK..........",
    ".....................................KBBCCCCCCCCCBBKK........",
    "....................................KBCCCCCCCCCCCCCBBKK......",
    "................................K...KBSCCCCCCCCCCCCCCBBK.....",
    "..............................KKBKK.KBSSSCCCCCCCCCCCCCCBK....",
    "............................KKBBCBBKKBSSSSSCCCCCCCCCCCABK....",
    "..........................KKBBCCCCCBBBSSSSSSSCCCCCCCAAABK....",
    ".........................KBBCCCCCCCCCBBSSSSSSSSCCCAAAAABK....",
    "........................KBCCCCCCCCCCCCCBBSSSSSSSCAAAAAABK....",
    "....................K...KBSCCCCCCCCCCCCCCBBSSSSSCAAAAAABK....",
    "..................KKBKK.KBSSSCCCCCCCCCCCCCCBSSSSCAAAAAABK....",
    "................KKBBCBBKKBSSSSSCCCCCCCCCCCABSSSSCAAAAABBKK...",
    "..............KKBBCCCCCBBBSSSSSSSCCCCCCCAAABBSSSCAAABBBBAAKK.",
    ".............KBBCCCCCCCCCBBSSSSSSSSCCCAAAAABBBBSCABBBBBAAAACK",
    "............KBCCCCCCCCCCCCCBBSSSSSSSCAAAAAABBBBBBBBBBBAAACCSK",
    "........K...KBSCCCCCCCCCCCCCCBBSSSSSCAAAAAABABBBBBBBAAACCSSSK",
    "......KKBKK.KBSSSCCCCCCCCCCCCCCBSSSSCAAAAAABAAABBBAAACCSSASSK",
    "....KKBBCBBKKBSSSSSCCCCCCCCCCCABSSSSCAAAAABBAAAAAAACCSSAASSDK",
    "..KKBBCCCCCBBBSSSSSSSCCCCCCCAAABBSSSCAAABBBBAAAAACCSSAASSDDDK",
    ".KBBCCCCCCCCCBBSSSSSSSSCCCAAAAABBBBSCABBBBBAAAACCSSAASSDDDDK.",
    "KBCCCCCCCCCCCCCBBSSSSSSSCAAAAAABBBBBBBBBBBAAACCSSAASSDDDDKK..",
    "KBSCCCCCCCCCCCCCCBBSSSSSCAAAAAABABBBBBBBAAACCSSAASSDDDDSSK...",
    "KBSSSCCCCCCCCCCCCCCBSSSSCAAAAAABAAABBBAAACCSSAASSDDDDSSBBK...",
    "KBSSSSSCCCCCCCCCCCABSSSSCAAAAABBAAAAAAACCSSAASSDDDDSSBBDDK...",
    "KBSSSSSSSCCCCCCCAAABBSSSCAAABBBBAAAAACCSSAASSDDDDSSBBDDAAK...",
    "KBSSSSSSSSSCCCAAAAABBBBSCABBBBBAAAACCSSAASSDDDDBBBSDDAASSK...",
    "KBSSSSSSSSSSCAAAAAABBBBBBBBBBBAAACCSSAASSDDDDKKKBBSDASSSSK...",
    "KBBSSSSSSSSSCAAAAAABABBBBBBBAAACCSSAASSDDDDKKKKKBBSDSSSSSK...",
    "KBBBBSSSSSSSCAAAAAABAAABBBAAACCSSAASSDDDDKKKKKKKBBSSSSSBBK...",
    ".KBBBBBSSSSSCAAAAABBAAAAAAACCSSAASSDDDDKKKKKKKKKKBBSSBBDDK...",
    "..KBBBBBBSSSCAAABBBBAAAAACCSSAASSDDDDKKKKKKKKKKKKBBSBDDSSK...",
    "..KDBBBBBBBSCABBBBBAAAACCSSAASSDDDDKKMMMMMKKKKKKKBBDDAASSK...",
    "..KDDDBBBBBBBBBBBBAAACCSSAASSDDDDKKMMMMMMMMMKKKKKDDDASSSSK...",
    "...KDDDDBBBBBBBBAAACCSSAASSDDDDKKKMMMMMMMMMMMKKKKDDDSSSSSK...",
    "...KBBDDDDBBBBBBCCCSSAASSDDDDKKKKMMMMMMMMMMMMKKKKDDDSSSBBK...",
    "...KBBBBDDDDBBBBBASAASSDDDDKKKKKMMMMMOMOMMMMMMKKKDDDSBBDDK...",
    "...KBBBBBBDDDDBBBAASSDDDDBKKKKKMMMMOOOOOOOMMMMKKKDDDBDDAAK...",
    "...KDDBBBBDBDDDDBASDDDDSBKKKKKKMMMMOOOOOOOOMMMKKKDDDDAASSK...",
    "...KSSDDBBDBBBDDDDDDDDSBBKKKKKMMMOOOOGGGOOOMMMKKKDDDASSSSK...",
    "...KBBDSDDDBBBBBDDDSSDSBBKKKKMMMMOOGGGGGOOOOMMKKKDDDSSSSSK...",
    "...KBBDBSSDDBBBBSSSBBDSBBKKKKMMMOOGGGYGGGOOOMMKKKDDDSSSBBK...",
    "...KBBDBBBSSDDBBSBBDDASBKKKKMMMOOGGYYYYGGOOOMMKKKDDDSBBDDK...",
    "...KBBDBBBBBSSDDBDDAADSBKKKKMMMOOGGYYYYGGGOOMMKKKDDDBDDSSK...",
    "...KDDDBBBBBBBSSDAASSSBBKKKKMMOOOGYYYYYYGGOOMMKKKDDDDAAKK....",
    "...KSSDDBBBBBBBBASSSSSBDKKKMMMOOGGYYYYYYGGOOMMKKKDDDAKK......",
    "...KBBSSDDBBBBBBSSSSSDDDKKKMMMOOGGYYYYYYGGOOMMKKKDDKK........",
    "...KBBBBSSDDBBBBSSSBBDDDKKKMMOOOGYYYYYYYGGOOMMKKKKK..........",
    "...KBBBBBBDSDDBBSBBDDDDDKKKMMOOGGYYYYYYYGGOOMMKKK............",
    "...KBBBBBBDBSSDDBDDSSDDDKKKMMOOGGYYYYYYYGGOOMKK..............",
    "...KDDBBBBDBBBSSDAASSDDDKKKMMOOGGYYYYYYYGOOKK................",
    "...KSSDDBBDBBBBBASSSSDDDKKKMMOOGGYYYYYYYGKK..................",
    "...KBBDSDDDBBBBBSSSSSDDDKKKMMOOGGYYYYYYKK....................",
    "...KBBDBSSDDBBBBSSSBBDDDKKKMMOOGGYYYYKK......................",
    "...KBBDBBBSSDDBBSBBDDDDDKKKMMOOGGYYKK........................",
    "...KBBDBBBBBSSDDBDDAADDDKKKMMOOOGKK..........................",
    "...KDDDBBBBBBBSSDAASSDDDKKKMMOOKK............................",
    "...KSSDDBBBBBBBBASSSSDDDKKKMMKK..............................",
    "....KKSSDDBBBBBBSSSSSDDDKKKKK................................",
    "......KKSSDDBBBBSSSBBDDDKKK..................................",
    "........KKDSDDBBSBBDDDDKK....................................",
    "..........KKBBDDBDDSSKK......................................",
    "............KKBBDAAKK........................................",
    "..............KKAKK..........................................",
    "................K............................................"
  ] };
  const deck = { x: 0, y: 0, rows: [
    "jjjjjjjjjjjjjjjjjjjjjjjjj",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "HJJJJJJJJJJJJJJJJJJJJJJJH",
    "HHAHHHHAHHHHAHHHHAHHHHAHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHH",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "HJJJJJJJJJJJJJJJJJJJJJJJH",
    "HHAHHHHAHHHHAHHHHAHHHHAHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHH",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jTOOJjTOOJjTOOJjTOOJjTOOJ",
    "jjjjjjjjjjjjjjjjjjjjjjjjj"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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
    const t = frame % 56;
    const u=(1-Math.cos(t*Math.PI/28))/2;
    paint(gate);
    const forward=Math.round(21*u), rise=Math.round(36*u)-26;
    for(let j=0;j<=26;j++){
      const x=21+Math.round(forward*j/26);
      const y=55+Math.round(rise*j/26);
      const row=deck.rows[Math.min(25,j)];
      for(let i=0;i<=24;i++){
        const h=y-Math.floor(i/2);
        if (j===26) line("j",x+i,h,x+i,h+1);
        else line(row[i],x+i,h-1,x+i,h+1);
      }
      dot(x,y,"K");
      dot(x+24,y-12,"K");
    }
    for(const i of [1,23]){
      const x=21+i, y=55-Math.floor(i/2);
      const height=29+rise;
      const steps=Math.max(forward,height);
      line("D",x-1,y-30,x+forward-1,y+rise-1,3);
      for(let j=0;j<=steps;j++){
        const xx=x+Math.round(forward*j/steps);
        const yy=y-29+Math.round(height*j/steps);
        dot(xx,yy,j%4<2?"C":"S");
      }
      disc("B",x+forward,y+rise,2);
      dot(x+forward,y+rise,"C");
    }
    return canvas;
  };
})();
return drawbridge_iso;
},
function(){
const firelily_iso = (() => {
  // ホタル草　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", F: "#fff2ce", n: "#bcf4ff"
  };
  const leaves = { x: -1, y: -1, rows: [
    "...............................KKKK................",
    ".............................KKNNNNKK..............",
    "...........................KKNNUUNNNNKK............",
    ".........................KKNNUUNNUUNNNNK...........",
    "........................KNNUUNNNNNNUUNNNK..........",
    ".......................KVUUUNNNVVVVNNUNNVK.........",
    ".......................KVUNNNVVVVVVVVUNNNK.........",
    ".......................KNUNNVVVKKKKVVNUNNVK........",
    "......................KVUUNNVKK....KVVUNNNK........",
    "......................KVUUNVVK......KVNUNNVK.......",
    "......................KVUUNVK.......KVVUNNVK.......",
    "...............KKKK...KNUNNVK........KVNNNVK.......",
    "...........KKKKNNNNKKKVUUNNVK........KVVVVVK.......",
    ".........KKNNUUUUUUNNKVUUNVVK.........KVVVK........",
    "........KUUUUUULLLUUUNVUUNVK...........KKK.........",
    ".......KUUULLLLUUULLUUVUNNVK.......................",
    ".......KUULUUUUNNUUULLVUNNVK.......................",
    "......KUULUNNNNVVVVUUUVUNNVVK......................",
    "......KULUUNVVVVVVVVVUVUNNNNK......................",
    ".....KULUUNNVKKKKKKVVVVNUNNVK......................",
    ".....KUUUUNVVK.....KKVVVUNNVK......................",
    ".....KUUUNVVK........KKVUNNVVK.....................",
    ".....KVVNVVVK.........KVUNNVNK.....................",
    ".....KVVVVVK..........KVUNNVNK.....................",
    "......KKKKK...........KVUNNVNKKKKKKKKKK............",
    "......................KVNNNVNKNNNNNNNNNK...........",
    "......................KVVVVVNNLLLLLLLNNNK..........",
    "......................KUVVVNNLNNNNNNNLNNNK.........",
    "......................KUUUNNLNNNVVVVVNLNNVK........",
    "......................KUUNLLNNNVVVVVVVLNNNK........",
    "......................KUNLNNNNVVKKKKKVNLNNNK.......",
    ".....................KUVLNNNVVVK....KVVNLNNVK......",
    "....................KNKVLNNVVVK......KVVNNNVK......",
    "...................KNNNKLNNVKK........KVVVVVK......",
    "..................KNNNNKNNNVK..........KVVVK.......",
    ".................KNNULNNKNVVK...........KKK........",
    ".................KNNULNNKNVK.......................",
    ".KK..............KNNNLUNNKVK....................KK.",
    "KVVKKK...........KNNNULUNKVK.................KKKVVK",
    "KVNNVVKKK........KNNNULUNNKK..............KKKVVNNVK",
    ".KNNUUVVVKKKKK...KNNNULUUNKK.........KKKKKVVVUUNNK.",
    ".KVNLUUUUUVVVVKKKKNNNNLUUNNK.....KKKKVVVVUUUUULNVK.",
    ".KVNNLLUUUUUUUVVVKNNNNLUUNNK....KVVVVUUUUUUULLNNVK.",
    ".KVVNNNLNUUUUUUUUKNNNNULUUNK...KVVUUUUUUUUNLNNNVVK.",
    "..KVNNNNLLNUUUUUUKNNNNULUUNK..KVVUUUUUUUNLLNNNNVK..",
    "..KVVNNNNNLLNUUUUKNNNNNLUUNNKKVVUUUUUUNLLNNNNNVVK..",
    "...KVNNNNNNNLLUUUKNNNNNUUUNNKKVUUUUUULLNNNNNNNVK...",
    "....KVNNNNNNNNLLUUKNNNNUUUNNKVUUUUULLNNNNNNNNVK....",
    "....KVNNNNNNNNNNLUUKNNNUUNNNKVUUUULNNNNNNNNNNVK....",
    ".....KVNNVNNNNNKKKLUKNNNUNNNKUKKKKNNNNNNNVNNVK.....",
    "......KNNNVNNKKNNNKKKKKKUNNKKKVVVVKKKKKKVNNNK......",
    ".......KNNVKKNNNNNNNNNNNKKKKVVVUUUUUVVVVKKKK.......",
    ".......KVKKNNNNNNUUUNNNNNNNKVUUULLLLLUUUVVVVKK.....",
    "........KNNNNNNUUNNNUUNNNNNKLLLLUUUUULLLLUVVVVKK...",
    ".......KNNNNUUUNNNNNNNUUNNNKUUUUUUUUUUUUULLLVVVVK..",
    "......KNNNUUNNNNNNNNNNNNNNKVVVUUUUUVVVVVVVVVVVVVVK.",
    "......KNNNNNNNNNNNNNNNNNNNKKVVVVUVVVVVKKKKKKKKKKK..",
    ".....KNNNNNKKKKKNNNNNNNNKKVKKKVVVVVVKK.............",
    "......KKKKK.....KKKNNNKKKKK...KKVVKK...............",
    "...................KKK..........KK................."
  ] };
  const flower = { x: -11, y: -2, rows: [
    "...........KK...........",
    "........KKKVVK..........",
    ".......KVUUUUVKK........",
    "......KVUUUUUUVVK.......",
    "......KVUUUUUUUVVK......",
    ".....KVUVUUUVVUUVK......",
    ".....KUVVVUVVVVVVVK.....",
    "....KVVYYVVVVGGVVVHK....",
    "....KGGYYYFVYGGGGGOHK...",
    "....KGYYFFYYYGGGGGOHK...",
    "...KGGYYFYYYYGGGGGOHK...",
    "...KGGYFYYYYYGGGGGOHK...",
    "..KGGGYFYYYYYGGGGGGOK...",
    "..KGGGYYYYYYYGGGGGGOK...",
    ".KHOOGYYYYYYGGGGOGGOK...",
    "KHOOOOGYYYYYGGGOOOOOHK..",
    ".KHHOOGGYYGGGGGOOOOOOHK.",
    "..KKHOGGGOOGGGOOHHOOOOK.",
    "...KHOGOOOOOOOOHHHHHHHHK",
    "....KOOOHHHHOOOHKKKKKKK.",
    "....KHHHKKKHHHHHK.......",
    ".....KKK...KKHHK........",
    ".............KK........."
  ] };
  const lit = { x: -6, y: 5, rows: [
    "....FFFFF....",
    "..FWWWFFFFY..",
    ".FWWWWWFFFYY.",
    ".FWWWWWFFFYY.",
    "FFWWWWWFFFYYG",
    "FFFWWWFFFFYYG",
    "YFFFFFFFFFYYG",
    ".YFFFFFFFYYG.",
    ".YYYFFFYYYGG.",
    "..YYYYYYGGG..",
    "..Y.GGYGG....",
    ".Y.....YY...."
  ] };
  const bug = { x: -6, y: -6, rows: [
    "..KKK....KKK.",
    ".KnnnKK.KnnnK",
    "KnnnnnnKnnnnK",
    "KnnnnnnnnnnnK",
    ".KnnnnnHHHnK.",
    "..KKWWnHHHK..",
    "..KYWWYHHHK..",
    "..KYYYYGGHK..",
    "..KGGGGGGHK..",
    "...KGGGHHK...",
    "....KHHHK....",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    paint(leaves);
    for(const [x,y,delay] of [[7,19,0],[40,29,10],[39,8,20]]){
      paint(flower,x,y);
      if(t>=delay && t<delay+19) paint(lit,x,y);
    }
    if(t>=23 && t<51){
      const k=t-23;
      paint(bug,35+Math.round(k*0.68),18-Math.round(k*0.57+3*Math.sin(k/3)));
    }
    return canvas;
  };
})();
return firelily_iso;
},
function(){
const binoculars_iso = (() => {
  // 野鳥の双眼鏡　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", Z: "#10959a", X: "#3bd7bf", I: "#ffdaac",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const body = { x: -4, y: -9, rows: [
    ".................................KK................................",
    "..............................KKKSSKKK.............................",
    ".............................KBSSSSSBBKK...........................",
    "............................KBSBSSSSBBBBK..........................",
    "...........................KBBBBSSSSSBBBBK.........................",
    "..........................KBBBBSBSSSSSBBBDK........................",
    "..........................KBBBBBSBBSbbbbbbKK.......................",
    "..........................KBBBBBDBbbbbbbbbbaKK.....................",
    "..........................KBBBBDabbbbbbbbbbbaaK....................",
    "..........................KBBBDaaabbbbbbbbbbbaaK...................",
    "..........................KBBBDaaaabbbbbbbbbbaaaK..................",
    "...........................KBBaaaaabbbbbSbbbbbbbaK.................",
    "...........................KBBaaaaaabbSSbbbbbbbbbaKK...............",
    ".......KK...................KKaaaaaaSSbbbbbbbbbbbbaaK..............",
    "....KKKSSKKK..............KKaaKKaaaSaabbbbbbbbbbbbbaaK.............",
    "...KBSSSSSBBKK..........KKaaaaaKKKaSaaabbbbbbbbbbbbaaaK............",
    "..KBSBSSSSBBBBK.......KKaaaaKKKIIIKKKaabbbbbbbbbbbbbaaaK...........",
    ".KBBBBSSSSSBBBBK....KKaaaaaKIYYYYYYYIKaabbbbbbbbbbbbbaaaK..........",
    "KBBBBSBSSSSSBBBDK.KKaaaaaaKIYYYYYYYYYIKaabbbbbbbbbbbbaaaDK.........",
    "KBBBBBSBBSbbbbbbKKaaaaaaaKIYYYYYYYYYYYIKabbbbbbbbbbbbbaaaK.........",
    "KBBBBBDBbbbbbbbbbaKKaaaaaKYYYYYYYYYYYYYKabbbbbBBSSSSSSBaaaK........",
    "KBBBBDabbbbbbbbbbbaaKaaaaKYYYYYYYYYYYYYKKbabBBBBSSSSSBBBBaDK.......",
    "KBBBDaaabbbbbbbbbbbaaKaaaKGYYYYYYYYYYYHACKDDBBSSBBXXXXXBBBBK.......",
    "KBBBDaaaabbbbbbbbbbaaaKaKKGYYYYYYYYYYOHCSKDDSSBXXXXXXXXXXXBBK......",
    ".KBBaaaaabbbbbSbbbbbbbaKCAGYYYYYYYYGGOHSSKDSBBXXXZZZZZZZZXXBBK.....",
    ".KBBaaaaaabbSSbbbbbbbbbKBCGYYYYYYYYGGOHSSKSBBXXXZZZZZZZZZZZXQBK....",
    "..KBaaaaaaSSbbbbbbbbbbbKBBGYYYYYYYYGGOHSSKSBXXZZZZZZZZZZZZZZXQBK...",
    "..KaaaaaaSaabbbbbbbbbbbKBBGYYYYYYYYGGOHSSKBXXZZZZZZZZZZZZZZZZXQBK..",
    "..KaaaaaaSaaabbbbbbbbbbKBBGYYYYYYYYGGOHSSKBXXZZZZZZZZZZZZZZZZZQBK..",
    "...KaaaaSaaaabbbbbbbbbbKBBOYYYYYYYYGGOHSSKXXZZZZZZZZZZZZZZZZZZZQDK.",
    "...KaaaaaaaaaabbbbbbbbbKBBOGYYYYYYYGGHHSSKXXZZZZZZZZZZZZZZZZZZZQBK.",
    "...KbaaaaaaaaaabbbbbbbbKBBBGGGGYYYOOOHSSDKXXZZZZZZZZZZZZZZZZZZZQQDK",
    "....KaaaaaaaaaabbbbbbbbKBBBBGGGGGGOOOSDDDKXZZZZZZZZZZZZZZZZZZZZZQDK",
    "....KbaaaaaaaaabbbbbBBSKDBBBBBAGGGSSDDDDKBXZZZZZZZZZZZZZZZZZZZZZQDK",
    ".....KaaaaaaaaababBBBBSKDDDBBBASSSDDDDKKBBXZZZZZZZZZZZZZZZZZZZZZQDK",
    ".....KaaaaaaaabaDDBBSSBBKDDDDBASDDDDKKKDDBXXZZZZZZZZZZZZZZZZZZZQQDK",
    ".....KaaaaaaabaDDDSSBXXXXKKDDDDDDDKK...KDBBXZZZZZZZZZZZZZZZZZZZQQK.",
    ".....KaaaaaaaaDDDSBBXXXZZZZKKDDDKKBK...KDBBXZZZZZZZZZZZZZZZZZZZQDK.",
    ".....KKaaaaaaaDDSBBXXXZZZZZZZKKKZXQBK...KDBBXZZZZZZZZZZZZZZZZZQQDK.",
    ".....KKbaaaaaDDBSBXXZZZZZZZZZZZZZZXQBK..KDDBQXZZZZZZZZZZZZZZZZBDK..",
    ".....KDKaaaaaDDSBXXZZZZZZZZZZZZZZZZXQBK..KDDBQXZZZZZZZZZZZZZZBDDK..",
    ".....KDKbaaaDDBSBXXZZZZZZZZZZZZZZZZZQBK...KDDBQXZZZZZZZZZZZBBDDK...",
    "......KDKbaaDDSBXXZZZZZZZZZZZZZZZZZZZQDK...KDDBBQQZZZZZZZZBQDDK....",
    ".......KKKaaDDBBXXZZZZZZZZZZZZZZZZZZZQBK....KDDDDBQQQQQQQBDDDK.....",
    ".........KbaDDBBXXZZZZZZZZZZZZZZZZZZZQQDK....KDDDDDDDDDDDDDKK......",
    "..........KbDDBBXZZZZZZZZZZZZZZZZZZZZZQDK.....KKKDDDDDDDDKK........",
    "...........KDDBBXZZZZZZZZZZZZZZZZZZZZZQDK........KKKKKKKK..........",
    "...........KbDBBXZZZZZZZZZZZZZZZZZZZZZQDK..........................",
    "............KDDBXXZZZZZZZZZZZZZZZZZZZQQDK..........................",
    ".............KDBBXZZZZZZZZZZZZZZZZZZZQQK...........................",
    ".............KDBBXZZZZZZZZZZZZZZZZZZZQDK...........................",
    "..............KDBBXZZZZZZZZZZZZZZZZZQQDK...........................",
    "..............KDDBQXZZZZZZZZZZZZZZZZBDK............................",
    "...............KDDBQXZZZZZZZZZZZZZZBDDK............................",
    "................KDDBQXZZZZZZZZZZZBBDDK.............................",
    ".................KDDBBQQZZZZZZZZBQDDK..............................",
    "..................KDDDDBQQQQQQQBDDDK...............................",
    "...................KDDDDDDDDDDDDDKK................................",
    "....................KKKDDDDDDDDKK..................................",
    ".......................KKKKKKKK...................................."
  ] };
  const glint = { x: -8, y: -8, rows: [
    ".....nnn.........",
    "...nnWWnn.nn.....",
    "..nWWWWn..nn.....",
    ".nWWWWWn.........",
    ".nWWWWn..........",
    "nnWWnn...........",
    ".nnn.............",
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    "................X",
    "...............X.",
    "..............X..",
    "............XX...",
    ".........XXX....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 21, 1, 1);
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
    const t = frame % 40;
    paint(body);
    const k=Math.round((1-Math.cos(t*Math.PI/20))*2);
    for(const [x,y] of [[22,37],[48,24]]){
      disc("Q",x,y,8-k);
      disc("a",x,y,6-k);
      disc("b",x,y,4-k);
      paint(glint,x,y);
    }
    for(let x=23;x<=33;x++){
      if((x+Math.floor(t/2))%4<2){
        const y=15-Math.round((x-28)**2/12);
        line("H",x,y,x,y+7);
      }
    }
    return canvas;
  };
})();
return binoculars_iso;
},
function(){
const stamina_iso = (() => {
  // 走力ゲージ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", E: "#bf1c39", a: "#202e63",
    c: "#258ee8", V: "#154336", U: "#4db349", L: "#adec55"
  };
  const meter = { x: 25, y: -20, rows: [
    "..................................KK...",
    "...............................KKKAAK..",
    ".............................KKAAABaDK.",
    "...........................KKAABBBBaDK.",
    ".........................KKAABBBBBaDDDK",
    ".......................KKAABBBBBBBaDDDK",
    "....................KKKAABDBBBBBBBaDDDK",
    "..................KKAAABBBDBBBBBBBaDDK.",
    "................KKAABBBBBDBBBBBBBBDDDK.",
    "..............KKAABBBBBBBDBBBBBBBaDDDK.",
    "...........KKKAABDBBBBBBBDBBBBBBBaDDDK.",
    ".........KKAAABBBDBBBBBBBBBBBBBBBaDDK..",
    "........KAABBBBBDBBBBBBBDBBBBBBBBaDDK..",
    ".......KaBBBBBBBDBBBBBBBDBBBBBBBaDDDK..",
    ".......KaBBBBBBBDBBBBBBBDBBBBBBBaDDDK..",
    "......KaaBBBBBBBBBBBBBBDBBBBBBBBaDDDK..",
    "......KaBBBBBBBDBBBBBBBDBBBBBBBaaDDK...",
    "......KaBBBBBBBDBBBBBBBBBBBBBBBaDDDK...",
    "......KaBBBBBBBDBBBBBBDBBBBBBBBaDDDK...",
    ".....KaBBBBBBBDBBBBBBBDBBBBBBBBaDDDK...",
    ".....KaBBBBBBBDBBBBBBBDBBBBBBBBaDDK....",
    ".....KaBBBBBBBBBBBBBBDBBBBBBBBaDDDK....",
    "....KaaBBBBBBDBBBBBBBDBBBBBBBBaDDDK....",
    "....KaBBBBBBBDBBBBBBBDBBBBBBBaaDDDK....",
    "....KaBBBBBBBDBBBBBBDBBBBBBaaDDDDK.....",
    "....KaBBBBBBDBBBBBBBDBBBBaaDDDDDDK.....",
    "...KaBBBBBBBDBBBBBBBBBBaaaDDDDDDDK.....",
    "...KaBBBBBBBDBBBBBBBaaaaaDDDDDDKK......",
    "...KaBBBBBBDBBBBBBaaaaaDDDDDDKK........",
    "..KaaBBBBBBDBBBBaaaaDDDDDDDDK..........",
    "..KaBBBBBBBBBBaaaaDDDDDDDDDK...........",
    "..KaBBBBBBBaaaaaDDDDDDDDDKK............",
    "..KaBBBBBaaaaaaaDDDDDDKKK..............",
    ".KaBBBBaaaaaaaDDDDDDKK.................",
    ".KaBBaaaaaaDDDDDDDKK...................",
    ".KaaaaaaaDDDDDDDDDK....................",
    ".KaaaaaDDDDDDDDDKK.....................",
    "KaaaaaDDDDDDDKKK.......................",
    "KaaaaDDDDDDKK..........................",
    "KaaDDDDDDKK............................",
    ".KDDDDDDK..............................",
    ".KDDDDDK...............................",
    "..KDDKK................................",
    "...KK.................................."
  ] };
  const cell = { x: 0, y: -7, rows: [
    "............V",
    ".........UUUV",
    ".......UULLU.",
    ".....UULLUUV.",
    ".....LLUUUUV.",
    ".....LUUUUUV.",
    "....ULUUUUV..",
    "....UUUUUUV..",
    "....LUUUUUV..",
    "...VLUUUUV...",
    "...ULUUUUV...",
    "...LUUUUUV...",
    "...LUUUUV....",
    "..VLUUUUV....",
    "..UUUUUUV....",
    "..LUUUUVV....",
    ".VLUUUUV.....",
    ".VUUUUUV.....",
    ".UUUUVV......",
    ".UUVV........",
    "VVV..........",
    "V............"
  ] };
  const shoe = { x: -1, y: 7, rows: [
    ".....KKK.....................................",
    "....KDDAKKK..................................",
    "...KDDABBDDK.................................",
    "...KDABBBBBDK.......KK.......................",
    "..KABBBBBBBBBKK....KBBKKK....................",
    ".KABBBBDDDDBBBBK.KKBBBBBBK...................",
    "KABBDDDDDDDDDBBBKAABBBCBBK...................",
    "KACCCDDDDDDDDDDDBABBBBCBBK...................",
    "KACCCCCDDDDDDDDDDDBBBCBCABK..................",
    "KAECCCBCCDDDDDDDDDDDBCCABBKK.................",
    "KAEEEWWWBCCDDDDDDDDCCCABBCKAK................",
    "KAEEEEEWWWBCCBBDDDCCAABBCCABBKK..............",
    "KAEEEEcWWWWWBCCBCCBABBBCCABBCKAK.............",
    "KAEEEEccWWWWWWBCBBABBBCAABBCCABBK............",
    "KACEEEcccWWWWWWWBBBBCCABBBCCABBK.............",
    "KACEEEcccWWWWWWWWWBWCABBBCAABBCCK............",
    "KACEEEccccWWWWWWWWWWBBBCCABBBCCCCK...........",
    "KACEEEccccccWWWWWWWWWBCCABBBCWWCCAKK.........",
    "KACEEEccccccccWWWWWWWCCBBBCCCCCWWWCAKK.......",
    "KAACCEEcccccccccWWWWWWWCBCCCCCCcWWWWCAKK.....",
    "KDAACCCCCcccccccccWWWWWccccCCCcWWWWWWWCAKK...",
    "KDDAAAACCCCccccccccccccccccccWWWWWWWWWWWCAK..",
    "KDDDAAAAACCCCccccccccccccccWWWWWWWWWWWWWCAK..",
    ".KDDDAAAAAAACCCccccccccccWWWWWWWWWWWWWWWCAK..",
    "..KDDBBAAAAAAACCCCCccccWWWWWWWWWWWWWWWWWCCAK.",
    "...KKDDBBAAAAAAAACCCCCCWWWWWWWWWWWWWWWWWCCAK.",
    ".....KKDDBBBAAAAAAACCCCCCWWWWWWWWWWWWWCCCCADK",
    ".......KKDDDBBAAAAAAAACCCCCCCCWWWWWWCCCCCAADK",
    ".........KKKDDBBBAAAAAAAACCCCCCCCCCCCAAAAADK.",
    "............KKKDDBBBAAAAAAAAACCCCAAAACAAADK..",
    "...............KKDDDBBAAAAAAAAAAACAAAAADDDK..",
    ".................KKKDDBBBBAAAAAAAAAADDDDDK...",
    "....................KKKDDDBBBBBBDDDDDDDDK....",
    ".......................KKDDDDDDDBBBDDKKK.....",
    ".........................KKKDDDDKKKKK........",
    "............................KKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 29, 1, 1);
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
    const step=(t+4)%48;
    const beat=Math.max(0,Math.sin(step*Math.PI/6));
    paint(meter);
    for(let i=0;i<3;i++){
      if(step<8+(2-i)*12 || step>41+i) paint(cell,29+i*9,-2-i*4);
    }
    turn(shoe,34,31,0.24*beat*180/Math.PI,0,-Math.round(2*beat),true);
    return canvas;
  };
})();
return stamina_iso;
},
function(){
const hourly_iso = (() => {
  // 履歴をさかのぼる　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    b: "#2a56ae", V: "#154336", U: "#4db349", L: "#adec55"
  };
  const dial = { x: -19, y: -15, rows: [
    "..............KKKKKKKKKKK..............",
    "...........KKKCCCCCCCCCCCKKK...........",
    ".........KKCCCCCCCCCCCCCCCCCKK.........",
    ".......KKCCCCCCCSSSSSSSCCCCCCCKK.......",
    "......KCCCCCSSWWWWWWWWWWWSSCCCCCK......",
    ".....KCCCCSWWWWWWWBBBWWWWWWWSCCCCK.....",
    "....KCCCSWWWWWWWWWBBBWWWWWWWWWSCCCK....",
    "...KCCCSWWWWAWWWWWBBBWWWWWAWWWWSCCCK...",
    "..KCCCSWWWWWWWWWWWWWWWWWWWWWWWWWSCCCK..",
    ".KCCCSWWWWWWWWWWWWWWWWWWWWWWWWWWWSCCCK.",
    ".KCCSWWWWWWWWWWWWWWWWWWWWWWWWWAWWWSCCK.",
    "KCCCSWWWAWWWWWWWWWWWWWWWWWWWWWWWWWSCCCK",
    "KCCSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSCCK",
    "KCCSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSCCK",
    "KCCSWBBBWWWWWWWWWWWWWWWWWWWWWWWBBBWSCCK",
    "KCCSWBBBWWWWWWWWWWWWWWWWWWWWWWWBBBWSCCK",
    "KCCSWBBBWWWWWWWWWWWWWWWWWWWWWWWBBBWSCCK",
    "KCCSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSCCK",
    "KACSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSCAK",
    "KACCSWWWAWWWWWWWWWWWWWWWWWWWWWAWWWSCCAK",
    "KSACSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSCADK",
    "KSAACSWWWWWWWWWWWWWWWWWWWWWWWWWWWSCAADK",
    "KSSAACSWWWWWWWWWWWWWWWWWWWWWWWWWSCAADDK",
    "KSSAAACSWWWWWAWWWWBBBWWWWWAWWWWSCAABDDK",
    "KBSAAAACSWWWWWWWWWBBBWWWWWWWWWSCAABBDDK",
    "KBSAAAAAACSWWWWWWWBBBWWWWWWWSCAAABBBDDK",
    ".KBAAAAAAAACSSWWWWWWWWWWWSSCAAABBBBBDK.",
    ".KBBAAAAAAAAAACCSSSSSSSCCAAAASSBBBBDDK.",
    "..KBSAAAAAAAAAAAAAAAAAAAAAASSSSBBBDDK..",
    "...KSSAAAAAAAAAAAAAAAAAAASSSSSSBBDDK...",
    "....KSSSAAAAAAAAAAAAAAAAASSSSSSDDDK....",
    ".....KSSSSAAAAAAAAAAAAAAASSSSBBDDK.....",
    "......KKSSSSAAAAAAAAAAAAASSBBBBKK......",
    "........KKSSSSSSSAAAAASSSBBBBKK........",
    "..........KKSSSSSSSSSSSSSBBKK..........",
    "............KKKKKSSSSSKKKKK............",
    ".................KKKKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 44, y + 43, 1, 1);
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
    const t = frame % 48;
    paint(dial);
    const angle=-t*Math.PI/24;
    const cs=Math.cos(angle),sn=Math.sin(angle);
    line("D",-1,-1,Math.round(sn*11)-1,-Math.round(cs*8)-1,3);
    line("B",0,0,Math.round(sn*11),-Math.round(cs*8));
    line("b",-1,-1,Math.round(Math.cos(angle+0.46)*8)-1,Math.round(Math.sin(angle+0.46)*6)-1,3);
    disc("D",0,0,3);
    disc("G",0,0,2);
    const sample=(x,y)=>{
      const u=x*cs+y*sn/0.76, v=y*cs/0.76-x*sn;
      const a=Math.atan2(v,u), r=Math.hypot(u,v);
      const w=Math.abs(u+26);
      if(v>=-7 && v<=8 && w<=(8.5-v)*0.57) return v<-6||w>(6-v)*0.57?"V":"U";
      if(a>2.3 || a<-2.96 || r<23 || r>30.45) return ".";
      if(r<24.4 || r>29.5) return "V";
      return r>27.4 && y<5 ? "L":"U";
    };
    for(let y=-28;y<=31;y++){
      for(let x=-36;x<=36;x++){
        const c=sample(x,y);
        if(c!==".") dot(x,y,c);
        else if(sample(x,y-1)!=="." || sample(x,y-2)!==".") dot(x,y,"V");
        else if(sample(x-1,y)!=="." || sample(x+1,y)!=="." || sample(x,y+1)!=="." || sample(x,y-3)!==".") dot(x,y,"K");
      }
    }
    return canvas;
  };
})();
return hourly_iso;
}
]);
