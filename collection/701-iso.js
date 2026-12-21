window.pixelBatch("701-iso",[
function(){
const flutist_iso = (() => {
  // 森の横笛奏者　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", s: "#f39964",
    t: "#ffdab3", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", J: "#aa5128",
    j: "#482333"
  };
  const piper = { x: 0, y: -2, rows: [
    "...................KKK...................",
    "..................KUUNK..................",
    "..............KKKKUUUUVKK................",
    "..........KKKKUUUUUUUNVUUKKKK............",
    ".......KKKULLLLLLLNNNNVUUUUUUKKK.........",
    ".....KKULLLLLLLLLLLVVVLUUUUUUUUUKK.......",
    "....KULLLLLLLLLLLLLLLLLUUUUUUUUUUNK......",
    "...KULLLLLLLLLLLLLLLLLLUUUUUUUUUUUNK.....",
    "..KULLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNNK....",
    ".KULLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUNNK...",
    "KUULLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNNVK..",
    "KUUULLLLLLLLLLLLLLLUUUUUUUUUUUUUUUNNNVK..",
    "KUUUULLLLLLLLLLLLUUUUNNNNNNNNUUUUUNNNVK..",
    "KUUUUUUUUUUUNNNNNNNNNUUUUUUNNNNNNNNNNVK..",
    "KUUUUUUUNNNNNNNUUUUUUNNNNNNUUUUUNNNNVVK..",
    "KUUUNNNNNNNNUUUNNNNNNNNNNNNNNNNNNNNNNVK..",
    "KUNNNNNNNNNNNNNNNNNNNNNNNVVVVNNNNNNNNNK..",
    ".KKKNNNNNNNNNNNNNNNNNVVVVVVVVVVVVVVNNNNK.",
    "...KKKNNNNNNNNNNNVVVVVKKKKKKKKKKVVVVVVVVK",
    "...KjKVVVNNNNVVVKKKKKKHHHHHHHtHHKKKKKKKK.",
    "..KjjKVVVVKKKKKKJJHHHKKHHHHHtttHHKKttHHK.",
    "..KHHHKKKKJJJJJJJHHHKKWKHHttttttKKWKtssK.",
    "..KjHHJJOJJJJtttJHHHKKKKHtttttttKKKKsssK.",
    "..KjHHJJOJJttttttsHtKNNKttttttttKNNKssHK.",
    "..KjjHJOJJJttstttstttKKttttttttttKKtssHK.",
    "..KjjJJOJJtttssstsHttttttttttttttttsssHK.",
    ".KjjjJJOJJttsttttPPPPtttttttttttttsssHHjK",
    ".KjjjJJJOJttttttsPPPPttttttttttttssPPPHjK",
    ".KjjjJJJOJJttttssHttttttttttttttsssPPPjjK",
    "..KjjjJJJJJsssssHHtttttttttttHHHssHHHHjjK",
    "...KjjjJJJJJHHHHstttttttttttsHHHsHHHHjjjK",
    "..KRPPjjjJJJjjjjjsssttttsssssssHHHHHjjjjK",
    "..KRPPPjjjJjjjjjjjsssssssssssHHHHHHjjjjK.",
    "..KRRPPPjjjjjjjjjjjjHssssHHHHHHHHjjjjKK..",
    "..KRRRRRRRjjjjjjjjjjjjHHHHHHHHHjjjjjK....",
    "..KERRRRRRRRjjjHjjjjjjjjjjjjjjjjjjMK.....",
    "...KRRRRRRREEEjjjjjjjjjjjjjjjjjjEEMK.....",
    "...KEEEEEEEEEEMMMjjjjjjjjjRRREEEEMMK.....",
    "....KEEEEEEEMMMMPRRRRRRRRRRREEEEEMMK.....",
    ".....KMMMMMMMMMRRRRRRRRRRRREEEMMMMMK.....",
    "......KKMMMMMMMMRRRRRRRRREMMMMMMMMMMK....",
    ".......KMMMMMMMMMMMMRRMMMMMMMMMMMMMMK....",
    ".......KMMMMMMMMMMMMMHGGGHMMMMMMMMMMK....",
    ".......KVMMMMMMMMMMMMGYHHGMMMMMMMMMK.....",
    "......KVVNNMMMMMMMMMMGOOHGMMMMMMVVKK.....",
    "......KVNNNNUUMMMMMMMHGGGHMMMNNNVVVKK....",
    ".....KVNNNNNNNUUMMMMMMMMMMMUUNNNNVVOKK...",
    "....KVVVVNNNNNNNUUNNNNUUUUNNNNNNNVVVOKK..",
    ".....KKVVVVVNNNNNNUUUUNNNNNNNNVVVVVVTKK..",
    ".......KKKVVVVVNNNNNNNNNNNVVVVVVVVTTTKK..",
    "........KKHOTVVVVVNNNNVVVVVVVVJJJJTTjKK..",
    "........KKOTTTTTVVVVVVVVVVTTTTTTTTJHjKK..",
    "........KKJTTTTTTTTVVVTKHTTTTTTTTJJHjKK..",
    "........KKTJJTTTTTTTTTTKHJJTTTTTTJHjjKK..",
    "........KKJTTJJJJJJJTTjKKJJJJJJJHHHjKK...",
    "........KKJTTTTTTTTTJHjKKKKJJJJJHHKKK....",
    "........KKHTTTTTTTTJJHjKKKKKKKKKKKKK.....",
    "........KKHJJTTTTTTJHjjKK..KKKKKKK.......",
    ".........KKJJJJJJJHHHjKK.................",
    "..........KKKJJJJJHHKKK..................",
    "...........KKKKKKKKKKK...................",
    ".............KKKKKKK....................."
  ] };
  const feather = { x: -1, y: -2, rows: [
    ".KK.............",
    "KBBKK...........",
    "KWWBBKK.........",
    "KWWWWWBK........",
    "KBCWWWWBK.......",
    "KBCCWWWWBK......",
    ".KBCWWWWWBK.....",
    ".KBCSWWWWWBK....",
    ".KBWCSWWWWWBK...",
    ".KBBCCSWCCWBK...",
    ".KBBWCSCWCCBBK..",
    ".KBBBCCSCWCBBK..",
    "..KBBBCCSWCCBK..",
    "...KKBBBCSYYGK..",
    ".....KBBBYYYYGK.",
    "......KKYYYYGGOK",
    ".......KGYYGGOOK",
    ".......KGGGGGOHK",
    "........KOOOOHK.",
    ".........KHHHK..",
    "..........KKK..."
  ] };
  const pipe = { x: 7, y: 23, rows: [
    "...............KKKKK.................................",
    "..............KKKKKKKKKKK............................",
    ".............KKSSSSSKKKKKKKKKKK......................",
    "............KKBWWWSSSSSSSKKKKKKKKKKK.................",
    "............KKBSSSWWWWWWSSSSSSSKKKKKKKKKK............",
    "...KKKKK....KKBBBBSSSSSAWWWWWSSSSSSSKKKKKKKKKKKKK....",
    "..KEPEEEKK...KKBBBBBBBBSSSDDSWWWWWWSSSSSSKKKKKKKKK...",
    ".KRPPPPEEEKK..KKKKBBBBBBBBDDBSSSSSAWWWWWSSSSSSSWBKK..",
    ".KPPPPPPPEEEKKFFFFKKKKKBBBBBBBBBBBSSSSSAWWWWWWSWBBKK.",
    "KMRPPPPPPPPPPtFFFFFttttKKKKKKBBBBBBBBBBSSSSDDAWWBBBKK",
    "KMRRPPPPPPPPPtFFFFtttttsPPPPPKKKKKBBBBBBBBBDDSSWBBBKK",
    "KMRRRPPPPPPPPtttttttttssPPPPPPPPtFKKKKKBBBBBBBBWBBBKK",
    ".KMRRRRPPPPPPtttttttttsHPPPPPPPPtttttttKKKKKKBBBBBKK.",
    ".KMMERRRRPPPPttttttttsHHPPPPPPPPtttttttttsHKKKKKBKK..",
    "..KMMMERRRRRRRsttttssHHRRRRRRRRRttttttttsHHK.KKKKK...",
    "...KKMMMEEEEEEEssssHHHMRRRRRRRRRRtttttssHHK.....K....",
    ".....KKMMMMMMMMMMHHHKKMMMEEEEEEEEEsssssHHK...........",
    ".......KKMMMMMMMMMKK..KMMMMMMMMMMMMMHHHKK............",
    ".........KKKKKKKKK.....KKKKKKKKKKKKKKKK.............."
  ] };
  const finger = { x: -2, y: -2, rows: [
    "..KK..",
    ".KHHK.",
    "KHFFHK",
    "KHtFHK",
    "KHttHK",
    "KHtsHK",
    ".KHHK.",
    "..KK.."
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
    const t = frame % 48;
    const a=t*Math.PI/24,breath=Math.round(Math.sin(a*2));
    paint(piper);
    turn(feather,10,14,.21*Math.sin(a*3)*180/Math.PI,0,0,true);
    paint(pipe,0,breath);
    for(let i=0;i<4;i++){
      const lifted=Math.sin(a*4+i*2.1)>.16;
      const x=[21,26,39,44][i];
      paint(finger,x,28+Math.round((x-23)*.18)+breath-(lifted?3:0));
    }
    return canvas;
  };
})();
return flutist_iso;
},
function(){
const peapod_iso = (() => {
  // さや豆の三兄弟　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", Y: "#fff28a", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", r: "#de4180"
  };
  const shell = { x: 0, y: 9, rows: [
    "........KKKKKKKK.............................................",
    ".......KUUUUUUNNK............................................",
    ".....KKUULLLLLLNNK...........................................",
    "....KUUULUUUUUUUNVK..........................................",
    "...KUUULNNVVVUUUNNK..........................................",
    "..KUUULNNVVVVVUUUNVK.........................................",
    ".KUUULNVVVKKKVUUUNVK.........................................",
    ".KUULNVVVK..KUUUNNVK.........................................",
    ".KULUNVKK..KUUUNNVVK.........................................",
    ".KUUUNVK..KUUUNNVVK..........................................",
    ".KUUUNVK..KVUNNVVK........................................KK.",
    ".KUUUNVK..KVVVVVK.......................................KKVVK",
    "KVVUUNVK...KVVVK......................................KKVVUVK",
    "KVVVVVVKK...KKK.....................................KKVVUUVVK",
    "KVVVVVVVVKKKKKKKKKKKKKKK...........................KVVUUNNVVK",
    ".KVNNUUUUUUUUUUUUUUUUUUUKKKK.....................KKVUUNNNNVK.",
    ".KVVNNNNNNNNNNNNNNNNNNNNUUUUKKK..............KKKKVUUNNNNNVVK.",
    ".KVVVNNNNNNNNNNNNNNNNNNNNNNVUUUKKKK...KKKKKKKVUUUUNNNNNNNVVK.",
    ".KVVVVNNNNNNNNNNNNNNNNNNNNNNNNNUUUUKKKVVUUUUUUNNNNNNNNNNVVVK.",
    "..KVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNVUUUUUNNNNNNNNNNNNNNNNVVVK.",
    "..KVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVK.",
    "..KVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVK..",
    "..KVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVK..",
    "..KVVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVK..",
    "...KVVVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVK..",
    "...KVVVVVVVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVK...",
    "...KVVVVVVVVVVVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVKK....",
    "....KKVVVVVVVVVVVVVVVVVVVNNNNNNNNNNNNNNNNNNVVVVVVVVVVVK......",
    "......KKVVVVVVVVVVVVVVVVVVVVVNNNNNNNNNNNVVVVVVVVVVVVKK.......",
    "........KKVVVVVVVVVVVVVVVVVVVVVVVNNNNVVVVVVVVVVVVVVK.........",
    "..........KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK..........",
    "............KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK............",
    "..............KKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVK..............",
    "...................KKKKKKVVVVVVVVVVVVVVVVVVVKK...............",
    ".........................KKKKKKVVVVVVVVVVVVK.................",
    "...............................KKKKKKVVVVKK..................",
    ".....................................KKKK...................."
  ] };
  const eldest = { x: 2, y: 18, rows: [
    "........KKKKKKK........",
    "......KKLLLLLLLKK......",
    ".....KYYYYYYYLLLUK.....",
    "....KYYYYYYLLLLLLUK....",
    "...KYYYYYYYYLLLLLUUK...",
    "..KYYYYYYYYYLLLLLLLNK..",
    ".KLYYYYYYYYYLLLLLLLLNK.",
    ".KLYYLYYYYYLLLLLLLLLNK.",
    ".KLYLLLLLLLLLLLLLLKKLK.",
    "KLLYLLLLLLKKLLLLLKWWKVK",
    "KLLLLLLLLKKWKLLLLKKKKVK",
    "KLLLLLLLLKKKKLLLLLKKLVK",
    "KULLLLLLLKNNKLLLLLLLLVK",
    "KULLLLLLLLKKLLLLLLLLLVK",
    ".KULLLLPPPPLLLVLLVLLLK.",
    ".KUUULLLLLLLLLLVVLLLVK.",
    ".KNUULLLLLLLLLLLLLLLVK.",
    "..KNUULLLLLLLLLLLLLVK..",
    "...KNNNULLLLLLLLLVVK...",
    "....KNNNNNLLLLLVVVK....",
    ".....KVVNNVVVVVVVK.....",
    "......KKVVVVVVVKK......",
    "........KKKKKKK........"
  ] };
  const middle = { x: 18, y: 9, rows: [
    "................KKK......",
    "....KKKK......KKNNNK.....",
    "...KUUUUKKKKKKNNNNNK.....",
    "....KUUUUUUUNNNNNNNK.....",
    "....KUUUUUUUUNNNNNK......",
    ".....KUUUUUUUNNNKK.......",
    "......KKUUUUUUNK.........",
    ".......KKLLLLLLLKK.......",
    ".....KKYYYYYYLLLLUKK.....",
    "....KLYYYYYYYYLLLLUUK....",
    "...KLYYYYYYYLLLLLLLUUK...",
    "..KLYYYYYYYYYYLLLLLLUNK..",
    "..KYYYYYYYYYYYLLLLLLLNK..",
    ".KLYYYYYYYYYYYLLLLLLLLNK.",
    ".KLYYYLYYYYYLLLLLLLKKLLK.",
    "KLLYYYLLLLLKKLLLLLKKWKLVK",
    "KLLYYYLLLLKKWKLLLLKKKKLVK",
    "KLLLYLLLLLKKKKLLLLKDDKLLK",
    "KLLLLLLLLLKHHKLLLLLKKLLLK",
    "KULLLLLLLLLKKLLLLLLLLLLLK",
    "KULLLLLLPPPPLLMMMMMLLLLVK",
    "KUULLLLLPPPPLLMrrrMLLLLVK",
    ".KUULLLLLLLLLLLrrrLLLLLK.",
    ".KUUUUULLLLLLLLLLLLLLLVK.",
    "..KUUUUULLLLLLLLLLLLLVK..",
    "..KNNUUUULLLLLLLLLLLVVK..",
    "...KNNNNNNNLLLLLLLVVVK...",
    "....KVNNNNNNNNVVVVVVK....",
    ".....KKVVVVVVVVVVVKK.....",
    ".......KKVVVVVVVKK.......",
    ".........KKKKKKK........."
  ] };
  const tiny = { x: 38, y: 22, rows: [
    "........KKKKK........",
    "......KKLLLLUKK......",
    "....KKYYYYYLLLUKK....",
    "...KLYYYYYYYLLLUUK...",
    "..KLYYYYYYYLLLLLUNK..",
    "..KYYYYYYYYLLLLLLUK..",
    ".KLYYYYYYYYLLLLLLLNK.",
    ".KYYLYYYYYVLLLLLVLLK.",
    "KLLYLLLLLVLVLLLVLVLVK",
    "KLLYLLLLVLLLVLLLLLLVK",
    "KLLLLLLLLLLLLLLLLLLVK",
    "KULLLLLPPPPLLHHLLLLVK",
    "KULLLLLPPPPLLHHLLLLVK",
    ".KULLLLLLLLLLLLLLLLK.",
    ".KUUULLLLLLLLLLLLLVK.",
    "..KUUULLLLLLLLLLLVK..",
    "..KNNNUULLLLLLLVVVK..",
    "...KVNNNNNNNVVVVVK...",
    "....KKVVVVVVVVVKK....",
    "......KKVVVVVKK......",
    "........KKKKK........"
  ] };
  const lip = { x: 0, y: 22, rows: [
    "...........................................................K..",
    "..........................................................KVK.",
    ".........................................................KVLK.",
    ".K.......................................................KLVK.",
    "KVK.....................................................KVLVK.",
    "KVVK....................................................KLUNVK",
    ".KVLK..................................................KVLNNVK",
    ".KVVLK.................................................KLUNVVK",
    ".KVVVLK...............................................KVLNNVVK",
    "..KNVVLKK.............................................KLUNVVVK",
    "..KVNUVLLK...........................................KULUNVVK.",
    "..KVVNUUVLK.........................................KKLUNVVVK.",
    "...KVNNUUULKKK....................................KKLLUUNVVK..",
    "...KVVNNUUULLLKKKKKK............................KKLLUUUNVVVK..",
    "...KVVVNNUUUUUYYYLLLKKKKKK....................KKLLUUUUUNVVK...",
    "....KVVVNNUUUUUUUYYYYYYLLLKKKKKKKKKKKKKKKKKKKKLLUUUUUUNVVVK...",
    "....KVVVNNNNUUUUUUUUUUUYYYYYYYYYYYLLLLLLLLLLLLUUUUUUNNNVVK....",
    ".....KVVVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVVVK....",
    "......KVVVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVK.....",
    ".......KVVVVNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVVVK.....",
    "........KKVVVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVVVK......",
    "..........KVVVVNNNNNNUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVVVVK.......",
    "...........KVVVVVNNNNNNNNUUUUUUUUUUUUUUUUNNNNNNNVVVVKK........",
    "............KKVVVVVVNNNNNNNNNUUUUUNNNNNNNNNNNNVVVVKK..........",
    "..............KKKVVVVVVVNNNNNNNNNNNNNNNNNNNNVVVVKK............",
    ".................KKKVVVVVVVNNNNNNNNNVVVVVVVVVVKK..............",
    "....................KKKVVVVVVVVVVVVVVVVVVVVVKK................",
    ".......................KKKVVVVVVVVVKKKKKKKKK..................",
    "..........................KKKKKKKKK..........................."
  ] };
  const closedPod = { x: -1, y: 19, rows: [
    "............................................................K..",
    "..........................................................KKVK.",
    "..KKKKKKKK..............................................KKVVNVK",
    ".KVVVVVVVVKKKKKKKKKKKK................................KKVVNNNVK",
    "KVNNNNNNNNVVVVVVVVVVVVKKKKKKK......................KKKVVNNUNVK.",
    "KVNNNNNNNNNNNNNNNNNNNNVVVVVVVKKKKKK.............KKKVVVNNUUNNVK.",
    ".KVNVLUUUUUUUUUUUUUUUUNNNNNNNVVVVVVKKKKKK.....KKVVVNNNUUUUNNVK.",
    ".KVNNVVLLLUUUUUUUUUUUUUUUUUUNNNNNNNVVVVVVKKKKKVVNNNNUUUUUNNNVK.",
    ".KVNNNUVVULLLLUUUUUUUUUUUUUUUUUUUUNNNNNNNVVVVVNNNNUUUUUVUNNVK..",
    "..KVNNNUUVVUUULLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUULLLVVUNNNVK..",
    "..KVNNNNUUYYVUUUUUUUUUUUUUUUUUUULLLLLLLLUUUUUULLLLUVVUUNNNNVK..",
    "..KVNNNNNUUUYYVUUUUUUUUUUUUUUUUUUUUUUUUULLLLLLUUUVVUUUUNNNNVK..",
    "...KVNNNNUUUUUYYYVVVVVUUUUUUUUUUUUUUUUUUUUUUUUUVVUUUUUNNNNVK...",
    "...KVNNNNNUUUUUUUYYYYYYVVVVVVVVVVVVUUUUUUUUUUVVUUUUUUUNNNNVK...",
    "....KVNNNNNUUUUUUUUUUUUYYYYYUUUUUUUVVVVVVVVVVUUUUUUUUNNNNVK....",
    ".....KVVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVK.....",
    "......KKVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVKK......",
    "........KVNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVVK........",
    ".........KVVNNNNNUULLUUUUUUUUUUUUUUUUUUUUUULLLNNNNVVKK.........",
    "..........KKVVNNNNNNULLLLUUUUUUUUUUUUUULLLLNNNNNNVKK...........",
    "............KKVVVVNNNNNUULLLLUUUUULLLLLNNNNNNNNVVK.............",
    "..............KKKKVVVNNNNUUUULLLLLNNNNNNNNNNVVVKK..............",
    "..................KKKVVVNNNNNNNNNNNNNNVVVVVVKKK................",
    ".....................KKKVVVVNNNNVVVVVVKKKKKK...................",
    "........................KKKKVVVVKKKKKK.........................",
    "............................KKKK..............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const t = frame % 64;
    const k=(t+20)%64,open=pulse(k,6,14,49,58);
    paint(shell);
    if(open>0){
      const peas=[eldest,middle,tiny];
      for(let i=0;i<3;i++){
        const age=k-12-10*i;
        const hop=Math.sin(Math.PI*Math.max(0,Math.min(1,age/13)));
        const y=Math.round((1-open)*10-hop*(i===1?10:12));
        stretch(peas[i],[13,30,48][i],28,.65+open*.35,open,0,y);
      }
    }
    stretch(lip,29,46,1,1.22-.22*open);
    if(open<1) stretch(closedPod,29,33,1,1-open);
    return canvas;
  };
})();
return peapod_iso;
},
function(){
const mandrill_iso = (() => {
  // 森のマンドリル　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", w: "#bc936a", y: "#837452",
    V: "#154336", U: "#4db349", L: "#adec55", d: "#64ceff",
    F: "#fff2ce", J: "#aa5128", k: "#4a4641", n: "#bcf4ff"
  };
  const ape = { x: 0, y: -1, rows: [
    "................................K....................",
    ".....................K........KKKK...................",
    "....................KKK.....KKKKkKK...KKK............",
    "...................KKkKK..KKKKkkkKKKKKKKKK...........",
    "..................KKkkKKKKKKkkkkkKKKKKkkkKK..........",
    ".............K...KKkkkkKKKkkkkkkKKkkkkkkkKK..........",
    "............KKKKKKKkkyyyyyyyyyyykkkkkkkkKKKKKKK......",
    "...........KKkKKKyyyyyyyyyyyyyyyyykkkkkkKKKKKKKK.....",
    "...........KKkkyyyyyyyyyyyyyyyyyyyyykkkkkkkkkkkKK....",
    "..........KKKyyyyyyyyyyyyyyyyHkkkHHHHHkkkkkkkkKK.....",
    "........KKKKyyyyyyyyyyyyyykkkkkkkkkkHHHHHkkkkkKK.....",
    "...KKKKKKKyyyyyyyyyyyyyykBBkkkkkkkkkkkBBBHHkkKKK.....",
    "..KKKKKKkyyyyyyyyyyyyykBBkkBBBBkkkBBBBHHHBBBBkKKK....",
    ".KKkkkkkkyyyyyyyyyyyykBkkkkkkkkBBBkkkkkHHHHHHBBkKK...",
    "..KKkkkkyyyyyyyyyyyyBBkkkkkkkkkkkkkkkkkHHKKHHHHkkKK..",
    "...KKkkyyyyyyyyyyyyBkkkkkkKKKkkkkkkkkkkHKKWKHHHHkkKK.",
    "...KKkkyyywwwwykyyykkkkkkKKWWKkkkkkkkkHHKKKKHHHHkkKK.",
    "....KKyywwwwwwyykyHkkkkkkKKWWKkkkkMkkkHHKJJKHHHHDkKK.",
    "....KKywwwwwwwwyykkkkkkkkKKKKKkkMMRRMHHHHKaaaaaHHkKK.",
    "...KKkywwwwwHwwyyHkkkkaaaaaJJKkMRRPRRMHHaacdcccaaDKK.",
    "...KKyywwwwwwHHHyHHkaacccccaakkMRRPRRMMacddddddcbaKK.",
    "...KKyywwwHwHHHHHHHadddddddccakMRRPRRRMadddnddbbcaKK.",
    "..KKKkywwwwHHHHHHHaddddnddccccaMRRPRRRMMddndbbcccbaK.",
    ".KKkkkyyyywHHHHHHacdddndddbbccbMRRRPRRRMddnbcccddbaK.",
    "..KKkkkyyyHHHHHHHacdddndbbccccbRRRRPRRRMMnbccddccbaaK",
    ".KDyKkkkyyHHHHHHHacddndbcccddcMRRRRPRRRMMcbcdcccbaaK.",
    ".KDyyKkkkkkHHHHHaccdncbccddccbMRRRRPRRRRMMccdccbbaaK.",
    ".KyyyKkkkkkkHHHDDacccbccdccccbMRRRRRPRKKMMcdcbbbaaK..",
    "KDyyyyKkkDDDDDDDyaccbccdccccbbMKKKRRPRKKRMdbbbaaaaK..",
    "KDyyykKkkkkkkkkkkabbccdcccbbbaMKKKRRRPRRRMaaaaaaaK...",
    "KDyyyyKkkkkkkkkkkJabcdccbbbbaaMMMMRRRRRRMDaaaaaKK....",
    "KDyyyKkkkkkkkkkkkkJabbbbbaaaaaDMMMMMRRMMMDDDDDJKK....",
    "KDDyKkkkkkkkkkkkkkJJaaaaaaaaaDDDMMMMMMMMDDDDDJKK.....",
    ".KDDkKkkkkkkkkkkkkJJJJaaaaaDDDDKDDMMMMDKKDDGJJKK.....",
    "..KDDkKKkkkkkkkkkkJJJJJYGGDDDDDDKKDDDKKDDDDJJJKK.....",
    "...KDkkyKKkkkDkkkkJJJJJGYGGYGDDDDDKKKDDDDGGJJJKK.....",
    "...KkywwwwKKkkkDDDJJJJJJGGYGGGGGDDDDDDDGGGJJJKK......",
    "...KywwwwwwwKKkkkDDJJJJJGGGYGGGGGGGGGGGGGGJJJKkK.....",
    "..KywwwwwwwwwwKKkkkJJJJJGGGGYGGGGGGGGGGGGJJJKykkK....",
    "..KywwwwwwwwwwwwKKkJJJJJJGGGGYGGGYGGGGGGGJJKyykkkK...",
    ".KyywwwwwwwwwwwwyyKKKKJJJGGGGYGGYGGGGGJGJJKyyykkkDK..",
    ".KyywwwwwwwwwwyyyyyyykKKKGJJGGYGYGGGGKJJJKyyykkkkDK..",
    "KkyyywwwwwwwwyyyyyyykkkkKJJJGGGYGGGJKyKJKyyykkkkDDK..",
    "KkyyyyyyyyyyyyyyyyyykkkkKJJJKGGGGGJKyyyKyyykkkkkDDK..",
    "KkyyyyyyyyyyyyyyyykkkkkkKJKKKGGGGJJKyyyyyykkkkkDDDK..",
    "KkkyyyyyyyyyyyyyykkkkkkkkKkyyKGJJJKyyyyykkkkkkDDDK...",
    "KkkkyyyyyyyyyyykkkkkkkkkkkkkkKJJJKKKKKKKkkkkDDDDK....",
    ".KkkkkyyyyykkkkkkkkkkkkkkkkDKKKJKwwwwyyyKKKDDDDK.....",
    ".KkkkkkkkkkkkkkkkkkkkkkkkkKKwwwKwwwwwwwyyykKKDK......",
    "..KkkkkkkkkkkkkkkkkkkkkkkKwwwwwwwwwwwwwyyyykkKK......",
    "..KkkkkkkkkkkkkkKKKKKKKKKwwwwwwwwwwwwwyyyyykkkKK.....",
    "...KkkkkkkkkkKKKywwwyyyyyKKKwwwwwwwwyyDyyDyyykDKK....",
    "....KkkkkkkkKywwwwwwwwyyyyykKwwwwwwywyDyyDwyDDDKK....",
    ".....KKkkkkKwwwwwwwwwwwyyyyyyKyyyyyykyDyyDyyDDDKK....",
    ".......KDDKywwwwwwwwwwyyyyyyykKyyyyyykkkkkkDDDKK.....",
    "........KKyywwwwwwwwwyDwwyDyykDKkkkkkkkkDDDDDKK......",
    "........KKyyyyyyyyyyyyDyyyDykkDKkkkkDDDDDDDKKK.......",
    "........KKyyyyyyyyykyyDkyykDkDDKDDDDDDDDKKKKK........",
    ".........KKyyyyyyyyyyyyyykkkDDKKKKKKKKKKKKK..........",
    "..........KKkyyyyyyyyykkkkDDDKKKKKKKKKKK.............",
    "...........KKDkkkkkkkkkDDDDDKK.......................",
    "............KKKKDDDDDDDDDKKKK........................",
    ".............KKKKKKKKKKKKKKK.........................",
    "................KKKKKKKKK............................"
  ] };
  const cheeks = { x: 12, y: 15, rows: [
    "...............................aaaaa.......",
    "........aaaaa.........M......aacccccaa.....",
    "......aacccccaa.....MMRRM...adddddddcca....",
    "....aadddddddccaa..MRRPRRM.addddnddcccca...",
    "...adddddnddccccca.MRRPRRMMddddndddccccca..",
    "..acddddndddcccccbaMRRPRRRMdddnddddbbcccba.",
    "..addddnddddccccccaMRRPRRRMMddnddbbcccccba.",
    ".acddddnddddbbccccbMRRRPRRRMdnddbcccddccba.",
    ".acdddndddbbccccccbRRRRPRRRMMccbccddcccbbaa",
    ".accdnddbbcccddccbMRRRRPRRRMMbbccdccccbbaa.",
    "accdnccbcccddccccbMRRRRPRRRRMMcddcccccbbaa.",
    ".accccbccddcccccbbMRRRRRPRKKMMdcccccbbbaaa.",
    ".accbbccdccccccbbbMKKKRRPRKKRMcccccbbbaaa..",
    ".acbccddccccccbbbaMKKKRRRPRRRMbbbbbbaaaa...",
    "..accdcccccccbbbaaMMMMRRRRRRMbbbbbaaaaa....",
    "..abcccccccbbbbaaaaMMMMMRRMMMaaaaaaaaa.....",
    "...abbbbbbbbbaaaaa..MMMMMMMM...aaaaa.......",
    "....aaabbbaaaaaaa.....MMMM.................",
    "......aaaaaaaaa............................",
    "........aaaaa.............................."
  ] };
  const fruit = { x: 33, y: 28, rows: [
    "...............KKK.....",
    ".............KKVVVKKKK.",
    "...........KKVVVVUUUUVK",
    "..........KVVUUUUUUUVK.",
    "........KKVVUUULLLLVVK.",
    ".......KHHVVULLUUUVVK..",
    ".......KHHVLLUUUVVVVK..",
    ".......KHVLUVVVVVVVK...",
    "......KKHVVVVVVVVKK....",
    "....KKGYYOYGGGGKK......",
    "...KGYYYYYOYGOGGGK.....",
    "..KGYYYYYYYOOGGGGOK....",
    ".KGYYFFFFYYYGGGGGGOK...",
    ".KYYYFFFFYYYGGGGGGOK...",
    "KGYYYFFFFYYYGGGGGGOOK..",
    "KGYYYYYYYYYYGGGGGGOOK..",
    "KGGYYYYYYYYGGGGGGGOOK..",
    "KGGGGYYYYYGGGGGGGOOHK..",
    "KGGGGGGGGGGGGGGGGOOHK..",
    "KGGGGGGGGGGGGGGGOOHHK..",
    "KGGGGGGGGGGGGGGOOOHHK..",
    ".KGGGGGGGGGGGOOOOHHK...",
    ".KOGGGGGGGGOOOOOHHHK...",
    "..KOOOOOOOOOOOHHHHK....",
    "...KHOOOOOOOHHHHHK.....",
    "....KKHHHHHHHHHKK......",
    "......KKKKKKKKK........"
  ] };
  const hands = { x: 27, y: 38, rows: [
    ".......................KKKKK.....",
    "......................KyyyyyK....",
    "....................KKwwyyyyyKK..",
    "...................KywkywwwyyykK.",
    ".....KKKKK.........KwwkyyyyyykyK.",
    "....KyyyyyK.......KywwyyyDDyykykK",
    "..KKwwyyyyyKK.....KywwkyyyyDDDkkK",
    ".KywkywwwyyykK....KyyykyyyyyykkDK",
    ".KwwkyyyyyykyK....KyyyyyyDDyykkDK",
    "KywwyyyDDyykykK...KyyykyyyyDDDDDK",
    "KywwkyyyyDDDkkK....KyykkkkyyykDK.",
    "KyyykyyyyyykkDK....KkkyDDkkkkkDK.",
    "KyyyyyyDDyykkDK.....KKkkkDDDDKK..",
    "KyyykyyyyDDDDDK.......KDDDDDK....",
    ".KyykkkkyyykDK.........KKKKK.....",
    ".KkkyDDkkkkkDK...................",
    "..KKkkkDDDDKK....................",
    "....KDDDDDK......................",
    ".....KKKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 64;
    const lift=pulse(t,6,20,26,38), full=pulse(t,20,24,42,51);
    const x=-Math.round(4*lift),y=-Math.round(8*lift);
    paint(ape);
    if(full>.35){
      paint(cheeks,0,Math.round(Math.sin(t*Math.PI/4)));
      line("H",32,33,39,33);
    }
    stroke(16,37,33+x,49+y,12,"D");
    stroke(16,36,33+x,48+y,9,"k");
    stroke(16,34,32+x,46+y,4,"y");
    const bite=pulse(t,19,23,51,62);
    stretch(fruit,43,49,1-bite*.23,1-bite*.39,x,y);
    paint(hands,x,y);
    return canvas;
  };
})();
return mandrill_iso;
},
function(){
const sunfan_iso = (() => {
  // 日輪の軍配　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", p: "#ff635d", J: "#aa5128"
  };
  const fan = { x: 3, y: 0, rows: [
    ".......................................KK.............",
    ".....................................KKGGKK...........",
    "...................................KKGYYGGGKK.........",
    ".......................KKKKKK....KKGYYGGYYYGGK........",
    "...................KKKKGGGGGGKKKKGGYGGGDqGGGGGK.......",
    ".................KKGGYWWYYYYYGGGGYYGGDDDDDqGGGGKK.....",
    "................KGGWWWGGGGGGGYYYYGGGDDDDDDDDqGGGGK....",
    "..............KKGWWGGGGGDDDDDDGGGGDDDDDDDDDDDDGGGGK...",
    ".............KGGWYGGDDDDDDDDDDDDDDDDDDDDDDDDDDDGGGGK..",
    "...........KKGGWGGqDDDDDBBDDDDDDDDDDDDDDDDDDqqqqGGGGK.",
    "..........KGGWWGqqDDDBBBDDDDDDDDDDDDDDqqqqqqqqqqqGGGK.",
    ".........KGGWGqqqDDBBDDDDDDDDDDDDqqqqqqqqqqqqqqqqqGGK.",
    ".........KGYGqqDDDBDDDDDDDDRRRRRqqqqqqqqqqqqqqqqqqGGGK",
    "........KGYGqqDDDBDDDDDDRpRRRRRRRRRqqqqqqqqqqqqqqqGGGK",
    "........KGYGqDDBBDDDDDRpRRPPPRRRRRRRRqqqqqqqqqqqqqGGGK",
    ".......KGYGqDDBDDDDDDRpRPPPPPPRRRRRRRRqqqqqqqqqqqqGGGK",
    ".......KYGGDDBDDDDDDRpRPPPWPPPRRRRRRRREqqqqqqqqqqGGGJK",
    "......KGGGqqDDDDDDDqpRPPWWPPPRRRRRRRRREqqqqqqqqqqGGGJK",
    "......KOGGGqqDDDDqqRRPPWPPPPRRRRRRRRRRREqqqqqqqqGGGJJK",
    "......KOGGGqqqqDqqqRRPPPPPPRRRRRRRRRRRREqqqqqqqGOGGJHK",
    "......KOOGGGqqqqqqRRRRPPPRRRRRRRRRRRRRREMqqqqqGOGGJJK.",
    "......KHOGGGGqqqqqRRRRRRRRRRRRRRRRRRRRREMqqqGOOGGJJHK.",
    ".......KOOGGGqqqqqRRRRRRRRRRRRRRRRRRRRREMqGGOGGJJJJK..",
    ".......KHOGGGGqqqqRRRRRRRRRRRRRRRRRRRRRMMqGOGJJJJJHK..",
    "........KOOGGGqqqqRRRRRRRRRRRRRRRRRRRRRMMqGOGJJJJHK...",
    "........KHOGGGGqqqqRRRRRRRRRRRRRRRRpRRMMqqGOGJJHHK....",
    ".........KOOGGGqqqqRRRRRRRRRRRRRRRpRRMMMqqGOGHHKK.....",
    ".........KHOGGGqqqqqRRRRRRRRRRRRppRRMMMBqqGOGKK.......",
    "..........KOGYYYYYqqEERRRRRRRRppRRRMMMMBqGGOGK........",
    "..........KYYYPPRRGGqEEEEERRRRRRRMMMMMBqqGOGJK........",
    ".........KYYPWWPPREGOqMEEEEEEEEMMMMMMqBqqGOGJK........",
    "........KGYYPWWPRREGOHqqMMMMMMMMMMMqqqBqqGOGJK........",
    "........KGYRPPPRRREMOHqqqqqMMMMMqqqqqqBqqGOGHK........",
    ".......KGGYYRRRRREMOOHqqqqqqqqqqqqqqqBqqGGOGK.........",
    ".......KYGGGEEEEEMMOOHqqqqqqqqqqqqqqBqqqGOGJK.........",
    "......KHGOGGGMMMMMOOHHqqqqqqqqqqqqqBqqqGGOGJK.........",
    "......KHGYOOGOOOOOOHHqqqqqqqqqqqqqBqqqGGOGJJK.........",
    ".....KYHGGGOOOOOOHHHGqqqqqqqqqqqqBqqqqGOGGJHK.........",
    "....KYOYHGGGHHHHHHGGGGqqqqqqqqqqBqqqqGOGGJJK..........",
    "...KYYYOHHOOOHOOOOGGOOGGqqqqqqqqqqqGGGOGJJHK..........",
    "..KYYYYYOHHHHHHHOOOOGGOOGGqqqqqqqGGGOOGGJJK...........",
    ".KGYYYYYYOYHHHHHHOOOOOGGOOGGqqqGGGOOGGGJJHK...........",
    ".KGYYYYYYYOGOHHKKHOOOOOOGGOOGGGOOOGGGJJJHK............",
    "KHGYYYYYYGGOOHK..KHHOOOOOOGGOOOGGGJJJJJJK.............",
    "KHGYYYYYGGOOOHK...KKHHOOOOOOGGGJJJJJJJJHK.............",
    "KHGGGGGGGOOHHK......KKHHOOOOJJJJJJJJJHHK..............",
    ".KHGGGGGOOHHK.........KKHHOOJJJJJJHHHKK...............",
    ".KHHHOOOHHHK............KKHHJJJHHHKKK.................",
    "..KHHHHHHHK...............KKHHHKKK....................",
    "...KKHHHKK..................KKK.......................",
    ".....KKK.............................................."
  ] };
  const cord = { x: 5, y: 41, rows: [
    "...KKK.........................",
    "..KEEEK..KKK...................",
    ".KMREEMKKEEEK..................",
    ".KMREEMEEREEEKK................",
    ".KEREEERREREEEEK...............",
    "KMREERREEEERRPPRKKK............",
    "KMREEEEEEMMEPPPPRRMKKKKKKKK....",
    "KMREEEMMMMMPPPPRREPPPPRRMMMKKK.",
    "KMEREEEEEEERPPRREERRRRPPPPPMMMK",
    "KMMERREERRRRRRREEMRRRRRRRRRMMMK",
    ".KMMEERREEEEEEEEMMMRRRRRRRRMMK.",
    "..KMMMEEEEMMMMMMMMMMMRRRRMMMMK.",
    "...KMMMMMMMMMKKKKKMMMMMMRRMMK..",
    "....KKMMMMKKK.....KKKMMMMKKK...",
    "......KKKK...........KKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 6, y + 12, 1, 1);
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
    const t = frame % 56;
    const strike=pulse(t,9,17,21,37),prep=pulse(t,3,8,10,14);
    const angle=.69*strike-.14*prep,swing=pulse(t,17,24,26,41);
    turn(fan,10,43,angle*180/Math.PI,0,-Math.round(5*strike),true);
    turn(cord,10,43,(-.64*swing+.18*Math.sin(t*Math.PI/14))*180/Math.PI,0,-Math.round(5*strike),true);
    if(t>36&&t<45)star(28,15,3,"Y");
    return canvas;
  };
})();
return sunfan_iso;
},
function(){
const eggtoast_iso = (() => {
  // 卵のせトースト　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    o: "#ff6b22", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const bread = { x: 1, y: 1, rows: [
    "..........................KKKKKKKK...........................",
    "........................KKOOOOOOOOKK.........................",
    "......................KKOOTTTTTTTTOOKK.......................",
    "................KKKKKKOOTTTTTTYYYTTTOOKK.....................",
    "...........KKKKKOOOOOOOTTTYYYYTTTYYTTTOOKK...................",
    ".........KKOOOOOOOOOOTTTTIIIIIIIIITYTTTTOOK..................",
    "........KOOTTTTTTTTTTTTTIIIIIIIIIIITYYTTTOOK.................",
    "......KKOTTTTTTTYYYYTTIIITTTTTTTTTTTTTYTTOOK.................",
    "....KKOOTTTTYYYYTTTTTTTTTWWWWWWWWWWWWLLUNTOOK................",
    "...KOOOTTTYYIITTWWWWWWWWWWWWWWWWWWWWWUUVVTOOKK...............",
    "..KOOTTTYYIIITWWWWWWWWWWWWWWWWWWWWWWWVVWWWTTOOKK.............",
    "..KOTTYYIIIITWWWWLLUNWWWWWWWWWWWWWWWWWWWWWWWTOOOKK...........",
    ".KOOTYTIIIIITWWWWUUVVWWWWWWWWWWWWWWWWWWWWWWWWTOOOOK..........",
    ".KOTTTTIIIITWWWWWVVWWWWWWWWWWWWWWWWWWWWWWWWWWWTTOOOKK........",
    ".KOTTTTIIITWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTTTOOOKK......",
    "KOTTTTIIITWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTTTTOOOKK....",
    "KOTTTTIIITWWLLWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTTTTTOOOKK..",
    "KJOTTTIIITWWUUWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWLLWWWTTTTTTOOOK.",
    "KTJTJJJIITWWVVUNWWWWWWWWWWWWWWWWWWWWWWWWWWWWWUUWWWCTTTTTTTOOK",
    "KOJOTTTIITCWWWVVWWWWWWWWWWWWWWWWWWWWWWWWWWWWWVVUNCCTIITTTTTOK",
    "KOTJTTTTITACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWVVCCTIIITTTOOK",
    "KOOTJTTTTTAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCATITTTOOJOK",
    "KOOOJOOTTTTAAAWWWWLLUNWWWWWWWWWWWWWWWWWWLLUNCCCCCAATTTOOJJOTK",
    "KOOOTJOOOTTTAACWWWUUVVWWWWWWWWWWWWWWWWWWUUVVCCCCAATTOOJJOOTJK",
    "KOOOOOIJOOOTTTACWWVVWWWLLWWWWWWWWWWWWWWWVVCCCAAAATOOJJOOOOJJK",
    "KJOOOTTIIJOOOTAACCWWWWWUUWWWWWWWWWWWWWWWWCCCAAAATOJJOOOJJOJJK",
    "KJOOOOTTTIIJOOTAACCCCCCVVUNWWWWWWWWWWWWCCCCAATTTJJOOOJJOOJJJK",
    "KHJOOOOTTTTIIJOTAAACCCCCCVVCCCCCCCCCCCCCCCAATOJJOOOJJOOJJJJJK",
    "KHJJOOOTTTTTTIIJTAAAAAAAACCCCCCCCCCCCCCCAAATJJOOOJJOOJJJJJJJK",
    "KHHJOOOTTTOOTTTIITTAAAAAAAAAAAAAAAAAAAAAAATJOOOJJOOJJJJJJJJJK",
    ".KHHJOOTTTOTTTOTTIJTTTTTTAAAAAAAAAAAAAAATTOOOJJOOJJJJJJJJJJJK",
    ".KHHJOOOTTTTTTTTTTTOJJOOOTTTTTTTTTTTTTTTOOOJJJOJJJJJJJJJJJJHK",
    "..KHHJOOTTTTTTTTTTTTTOJJOOOTTTTTTTOOJJOOOJJJOOJJJJJJJJJJJHHHK",
    "...KHJJJOOTTTTIITTTTTTTOJJOOOTTTOOJJOOOJJJOOJJJJJJJJJJJHHHHHK",
    "...KHHJJJJOOTTTTTTTTTTTTTOJJOOOJJJOOOJJJOOJJJJJJJJJJJHHHHHHK.",
    "....KHHHJJJJOOTTTTTTTTTTTTTOJJJOOOOJJJOOJJJJJJJJJJJHHHHHHKK..",
    "....KHHHHHJJJJOOTTTTJJJTTTTTTTTTOJJJOOJJJJJJJJJJJHHHHHHKK....",
    ".....KHHHHHHJJJJOOTTJJJTTTTTOOJJJJOOJJJJJJJJJJJHHHHHHKK......",
    "......KKHHHHHHJJJJOOTTTTTTTTOOJJJOJJJJJJJJJJJHHHHHHKK........",
    "........KKHHHHHHJJJJOOTTTTTTOOJJJJJJJJJJJJJHHHHHHKK..........",
    "..........KKHHHHHHJJJJOOTTTTOOJJJJJJJJJJJHHHHHHKK............",
    "............KKHHHHHHJJJJOOTTOOJJJJJJJJJHHHHHHKK..............",
    "..............KKHHHHHHJJJJOOOOJJJJJJJHHHHHHKK................",
    "................KKHHHHHHJJJJJJJJJJJHHHHHHKK..................",
    "..................KKHHHHHHJJJJJJJHHHHHHKK....................",
    "....................KKHHHHHHHHHHHHHHHKK......................",
    "......................KKHHHHHHHHHHHKK........................",
    "........................KKHHHHHHHKK..........................",
    "..........................KKKKKKK............................"
  ] };
  const yolk = { x: 19, y: 9, rows: [
    "........GGGGGGGGG........",
    "......GGGGGGGGGGGGG......",
    "....GGGGGGGGGGGGGGGGO....",
    "...GGYYYWWYYWWGGGGGGGO...",
    "..GGYYWWWWWYWWGGGGGGGOO..",
    ".GGYYWWWWWYYYYGGGGGGGOOo.",
    ".GGGWWWWWYYYYGGGGGGGGOOo.",
    "GGGGGWWYYYYYGGGGGGGGGGOoJ",
    "GGGGGGGGGGGGGGGGGGGGGGOoJ",
    "GGGGGGGGGGGGGGGGGGGGGGooJ",
    "GGGGGGGGGGGGGGGGGGGGIOooJ",
    "OGGGGGGGGGGGGGGGGGGGIooJJ",
    "JGGGGGGGGGGGGGGGGGGIooJJJ",
    "JOOGGGGGGGGGGGGGGIIooJJJJ",
    ".JOOOGGGGGGGGGGGIGooJJJJ.",
    ".JJoOOOGGGGGGGGGooJJJJJJ.",
    "..JJooooooooooooJJJJJJJ..",
    "....JJJooooooJJJJJJJJ....",
    "......JJJJJJJJJJJJJ......",
    ".........JJJJJJJ........."
  ] };
  const trail = { x: 26, y: 24, rows: [
    "...JGGGGGGGGJ",
    "....JGGGGGGGJ",
    ".....JGGGGGGJ",
    "......JGYGGJJ",
    ".....JGYGGGJJ",
    "....JJGYGGOJ.",
    "...JJGYGGOJJ.",
    "...JGYGGGOJ..",
    "..JGYGGGOJ...",
    ".JJGYGGGOJ...",
    "JJGYGGGOJ....",
    "JGWWGGGOJ....",
    "JGWWGGGOJ....",
    "JGYGGGGOJ....",
    "JGYGGGGOJ....",
    "JGYGGGOJJ....",
    "JGGGGGOJ.....",
    "JGGGGGOJ.....",
    "JGGGGGOJ.....",
    "JGGGGGOJ.....",
    "JGGGGGJJ.....",
    "JJJJJJJJ....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 13, 1, 1);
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
    const t = frame % 60;
    const bounce=pulse(t,2,8,12,24)*Math.sin(t*Math.PI/6),drip=pulse(t,20,38,42,55);
    paint(bread);
    if(drip>0){
      stretch(trail,32,24,1,drip);
      const y=24+Math.round(21*drip),x=34-Math.round(5*drip);
      disc("J",x,y,4);
      disc("G",x,y,3);
      line("Y",x-2,y,x-1,y-2);
    }
    stretch(yolk,31,27,1-.08*bounce,1+.09*bounce,0,-Math.round(3*Math.max(0,bounce)));
    return canvas;
  };
})();
return eggtoast_iso;
},
function(){
const tuktuk_iso = (() => {
  // 南国の三輪タクシー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    p: "#ff635d", Z: "#10959a", X: "#3bd7bf", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", z: "#9cffe7",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const cab = { x: -1, y: -2, rows: [
    "....................KKKKKKKK..............................",
    "..................KKKKKKKKKKKK............................",
    "................KKKKZZZZZZZZKKKK..........................",
    "..............KKKKZZzzzzzzzzZZKKKK........................",
    "............KKKKZZzzXXXXXXXXzzZZKKKK......................",
    "..........KKKKZZzzXXXXXXXXXXXXzzZZKKKKK...................",
    "........KKKKZZzzXXXXXXXXXXXXXXXXzzzZKKKKK.................",
    "......KKKKZXzzXXXXXXXXXXXXXXXXXXXXXzzZZKKKK...............",
    "....KKKKZXzzXXXXXXXXXXXXXXXXXXXXXXXXXzzZZKKKK.............",
    "..KKKKZXzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZKKKK...........",
    ".KKKZXzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZKKKK.........",
    "KKZZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZKKK........",
    "KKZZZZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZKK.......",
    "KKQZXXZZZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZKK......",
    "KKQZZZXXZZZZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZZKK......",
    "KKQYYZZZXXXZZZZZZXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZKK.....",
    "KKQQGGYQZZZXXZZZZZZZXXXXXXXXXXXXXXXXXXXXZZZZZZZZXXZKK.....",
    ".KKKQQGGYYQZZXXXZZZZZZZXXXXXXXXXXXXXXXZZZZZZZZXXZQQQKK....",
    "..KKKKQQGGGYQQZZXXZZZZZZZXXXXXXXXXXXZZZZZZZZXXZQQQQQKK....",
    "....KKKKKQQGGYYQQZXXXZZZZZZZZZXXXXZZZZZZZZXXZQQQQQYYKK....",
    ".....KQIKKKKQGGYYQQZZXXXZZZZZZZZZZZZZZZZXXZQQQQQYYGGKK....",
    ".....KQKMMRRKKQGGGYYQQZZXXZZZZZZZZZZZZXXQQQQQQYYGGKKQK....",
    ".....KQKRRRPPRKKKQGGYYQQQZXXXZZZZZZZXXQQQQQQYYGGKKddQK....",
    ".....KQKRPPRRRRRRKKQGGGYYQQQZXXZZZXXQQQQQYYYGGKKddddQK....",
    ".....KQKRRRRRRRRRRRKKKQGGYYQQQQXXXQQQQQYYGGGKKWdddddQK....",
    ".....KQKMRRRRRRRRRRRRRKKQGGYYYQQQQQQQYYGGKKKndWddddddQK...",
    ".....KQKMRRRRRRRRRRRppMMKKKGGGYYQQQYYGGKKnnnnWdddddddQK...",
    ".....KQKMRRRRRRRRRppppppWADKKKGGYYYGGKKnnnnndWdddddddQK...",
    ".....KQKMRRRRRRRppppppppWADKGGKKGGGKKnnnnnnnWdddddddOOK...",
    "....KKQKMMRRRRppppppppppWADpKGGGKKKQnnnnnnndWdddddOOYYYKK.",
    "...KGGQKMMRRppppppppppppWADKGGGGGDQQnnnnnnnWddddOOYYOOOYYK",
    "..KGYYGKMMppppppppppppppWADKGGGGGDQQnnnnnnddddOOYYOOGGGGGK",
    "..KGGGYYYGGpppppppppppMMWADKGGGGGDDQnnnnnnddOOFFFIIFIGGGGK",
    "..KGGGGGGYYGGpppppppMMRRWADKGGGGDDDQdnnnndOOYFFIWWWIFIGGGK",
    "..KGPPPPGGGYYYGGppMMRRMMWADGGGGGDDDQQnnnOOYYYFFIWWWFFIGGGK",
    "..KGMMMMGGGGGGYYYGRRMMMMWADGGGGGDDDQQnOOYYGGFFFIIIFFFIGGGK",
    "..KGMMMMGGGGGGGGGYYGGMKKWADGGGGGDDDQQOYYGGGGYFIFFFFFIIGGGK",
    "..KGGGGGGGGGGGGGGGGYYYGGWADGGGGDDDDOYYOGGGGGYYYIIIIIGGHGGK",
    "..KGGGGGGGGGGGGGGGGGGGYYGADGGGGDDDOOOOOGGGGGOYYYGGGGGHHGGK",
    "...KJGGGGGGGGGGGGGGGGGGGGADGGGGDDOOOOOOGGGGGDOOOOOOHHHGGOK",
    "....KKJGGGGGGGGGGGGGGGGGGDDGGGDDDOOOOOOGGGGGGDHHHHHHHGOOOK",
    "......KKJJGGGGGGGGGGGGGGGDDYGGGGDOOOOOOOGGGGGDAAABBGOOOOK.",
    "........KKKJJGGGGGGGGGGGGGGGYYGGGOOOOOOOGGGGGGDAAABDOOKK..",
    "...........KKJJGGGGGGGGGGOOGGGYYGOOOOOOOGGGGGGDAAABBKK....",
    ".............KKJJJGGGGGGGOOOOOGGYOOOOOOOGGGGGGODAAABDK....",
    "...............KKKJJOGGGGOOOOOOOGOOOOOOOGGGGOOODAAABDK....",
    "..................KKJJJGGOOOOOOOOOOOOOOOGGOOOOKKAAABBK....",
    "....................KKKJJOOOOOOOOOOOOOOOOOOOKK.KDAAABDK...",
    ".......................KKJJOOOOOOOOOOOJOOOKK...KDAAABBK...",
    ".........................KKJJJOOOOOOJJKKKK......KDAAABDK..",
    "...........................KKKJJOOJJKK..........KDAAABBK..",
    "..............................KKJJKK.............KDAAABDK.",
    "................................KK...............KDAAABDK.",
    "..................................................KDABBDK.",
    "..................................................KDDDDDK.",
    "...................................................KDDDK..",
    "....................................................KKK..."
  ] };
  const hub = { x: -8, y: -12, rows: [
    "..........KKKKK......",
    "........KKqqqqqK.....",
    "......KKqqqqqqqqKK...",
    ".....KBBBBBqqqqqqqK..",
    "...KKBBBBBBBqqqqqqK..",
    "..KBBBDCCADBBDqqqqqK.",
    "..KBBDWWWCCDBBqqqqqK.",
    ".KBBDWWAAACADBDqqqqqK",
    ".KBDWAAAAAAAADDqqqqqK",
    "KBBDWAAAzAAAADDqqqqqK",
    "KBBCAAzzzXZAASDqqqqqK",
    "KBBCAAzzzXXAABDqqqqqK",
    "KBBCAAzzWXZAABDqqqqqK",
    "KBBAAAXXXZZAABDqqqqqK",
    "KBBDAAZZZQQAADqqqqqK.",
    "KDBDAAAAQAAABDqqqqqK.",
    ".KBDSAAAAAAABDqqqqK..",
    ".KDDDBSAAABBDqqqqqK..",
    "..KDDDDBBBDDqqqqqK...",
    "..KqDDDDDDDqqqqKK....",
    "...KKqqqqqqqqqK......",
    ".....KqqqqqqKK.......",
    "......KKKKKK........."
  ] };
  const front = { x: 39, y: 37, rows: [
    "........KKKKKKKK........",
    "......KKJJJJGGGJKK......",
    "....KKJJGYYYYYYYGJKK....",
    "...KJGGYYGGGGGGGYYGJK...",
    "..KJGYYGGGGGGGGGGGGGJK..",
    "..KJYGGGGGGGGGGGGGGGGK..",
    ".KJGGGGGJJJJJJJJJGGGGJK.",
    ".KGGGGGJJJJJJJJJJJJJGGK.",
    "KJJGGJJJKKKKKKKKKJJJJJJK",
    ".KJJJJJK.........KKKKJJK",
    "..KKJKK..............KK.",
    "....K..................."
  ] };
  const tassel = { x: -1, y: 12, rows: [
    "....K....",
    "...KHK...",
    "...KHK...",
    "...KHK...",
    "..KPPRK..",
    ".KPPPREK.",
    ".KPPRREK.",
    ".KRRREMK.",
    "..KMMMK..",
    "..KPRRK..",
    ".KMPRRMK.",
    ".KMPRRMK.",
    ".KPRRRMK.",
    ".KPRRRMK.",
    "KMRRRRMMK",
    "KMMMMMMMK",
    ".KKKKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const phase=t*Math.PI/8,bump=Math.round(Math.sin(phase)*1.3);
    paint(cab,0,bump);
    turn(tassel,3,13,(.24+.45*Math.sin(phase-1.35))*180/Math.PI,6,bump+3);
    for(const [x,y] of [[13,41],[48,50]]){
      paint(hub,x,y);
      for(let j=0;j<3;j++){
        const a=phase*2+j*Math.PI*2/3;
        disc("B",x+Math.round(4*Math.cos(a)),y+Math.round(5*Math.sin(a)),1);
      }
    }
    paint(front,-2,bump);
    return canvas;
  };
})();
return tuktuk_iso;
},
function(){
const pussywillow_iso = (() => {
  // 春のネコヤナギ　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128"
  };
  const sprig = { x: -2, y: -5, rows: [
    "...........................................KK..K.......",
    "..........................................KCCKKWK......",
    ".........................................KKCCWWAKK.....",
    "........................................KCCWWCCCAAK....",
    "................KK.KK..................KCWWCWCCCCAK....",
    ".............KKKAAKACK................KCWCWWWWCCCAAK...",
    "............KACCCAWCAKK..............KCCCWWWWWCCCAAK...",
    "...........KACCCWWCAAASKKK..........KACCCWWWWWCCCAAAK..",
    "...........KCCWWCCCCAAASSSK.........KACCCWWWWCCCCAAACK.",
    "..........KCWWCCCCCCAAAASK.........KAACCCCWWCCCCCACCK..",
    "..........KWCWWWWCCCCAAAAK.........KAACCCCCCCCCCWCASK..",
    "..........KCCWWWWCCCCAAAASK........KAACCCCCCCCWWAAASK..",
    "..........KCCWWWWCCCCCAAACBK......KAAACCCCCCWWCAAAASK..",
    "..........KCCWWWWCCCCCACCASK......KAAAACCCWWCCAAAASK...",
    "..........KCCCWWWCCCCWCAAASK......KAAAAACWCCAAAAAASK...",
    "..........KCCCCWCCCWWCAAAASBK.....KSAACCAAAAAAAAASBK...",
    "..........KACCCCCWWCCCAAAASBK.....KSCCAAAAAAAAAASSK....",
    "..........KACCCWWCCCCAAAAASBK.....KCAAAAAAAAAAASSBK....",
    "...........KACWCCCCCCAAAAASBK....KOKSAAAAAAAAASSBK.....",
    "...........KCACCCCCCAAAAAASBK....KTKSSSAAAAASSSBK......",
    "...........KAAACCCCAAAAAAASBK....KOTKSSSSSSSSBBK.......",
    "............KAAAAAAAAAAAASCBKK..KKOOTBBBSSSBBBK........",
    ".............KAAAAAAAAAACCSBKJKKHKJOOTTBBBBBKK.........",
    ".....KKKKK...KSAAAAAAACCSSBBKJHKOOKJJJJTTKKKK..........",
    "....KAAAAAKK..KSAAAACCASSBBKOJJKOHOKKHHHHHKKJK.........",
    "...KACCCAAAAKK.KSSACASSSBBBKOJHKOHHHOKKKKKOOJHK........",
    "..KCCCCCCCAAASK.KKSSSSTBBBKOJJHKOOHHHHHHOOOJJHK........",
    ".KCCCCCCCCCAAACK..KKKBBTTKJJJHHKOOJJHHHHHHHHHHK........",
    ".KCCCCCCCCCAWCASK...KKKJJTTHHHKJJOJJHKKKHHHHHK.........",
    ".KCCWWWCCCWWAAAAK....KKHHHHHKKTJJJJHHK..KKKKK..........",
    "KACCWWWWCWCCAAAASK.....KKKKKHHJTJJJHK..................",
    "KACCWWWWCCCCAAAASBKK.......KOOHJJJHHK..................",
    "KACCWWWWCCCCCAAAASBBK.....KHTOOHHHHK...................",
    "KACWWWWWCCCCCAAAASBK......KOTOOJHHHK...................",
    "KCCCCWWCCCCCCAAAASBK.....KHTOOOJJHK....................",
    ".KCCCCCCCCCCCAAAACBK.....KOTOOJJHHK....................",
    ".KACCCCCCCCCAAACCSSBK...KHOTOOJJHK.....................",
    ".KACCCCCCCCCACCAASSBK...KOTOOJJHHK.....................",
    "..KACCCCCCCCCAAAASSBK..KOOTOOJJHK....KKKKKK..KK........",
    "..KAAACCCCCAAAAAASBBK.KHOTOOJJHKKKKKKACCCAAKKAAK.......",
    "...KAAACCAAAAAAAASBBK.KOJTJJJKKTTKACCCCCCCCCCWKK.......",
    "....KACAAAAAAAAASSBKJKOHTOOOKTTTKACCCCWWWWCCWCCAKKKK...",
    "....KAAAAAAAAAASSBBKJHKHTJJKOTTKACCCCWWWWWWCCCCCAAAAK..",
    ".....KSAAAAAAAASSBBKJJKTHHHKTTKAACCCCCWWWWWWCCCCCAAK...",
    "......KSAAAAASSSBBKOJHKOHHHKOTKAACCCCWWWWWWCCCCCCAAAK..",
    ".......KKSSSSTSBBKOJJHKOJJHKOOTAAACCWCCCCCCCCCCCCAAASK.",
    ".........KKBBBTTKJJJHHKOJJHKJOKTTCCCCCCCCCCCCCCCCAAACK.",
    "...........KKKKKTTHHHKOJJHHKKJKSCTTACCCCCCCCCCCCAACCASK",
    "............KKHHHHHKKOJJHHK..KKKAAAAAAACCCCCCCAACCAAASK",
    ".............KKKKKKHOJJHHK.....KSAAAAAAAAAAAAACCAAAAASK",
    "............KOOTTJHHJJHHK.......KSSAAAAAAAAACCAAAAAASSK",
    "..........KKOOTOHHHHHHHK.........KBSAAAAAACCAAAAAAASSBK",
    ".........KJOOTOOOHJHHHK...........KBSSSACCAAAAAAASSSBK.",
    "........KOOITOOJJJHHKK.............KKBBCSSSSSSSSSSBBK..",
    "......KKOOIOOOJJHHHK.................KKBBBBSSSSBBBBK...",
    ".....KJOIIOOOJJHHHK....................KKKBBBBBBKKK....",
    "....KOOIOOOJJJHHKK........................KKKKKK.......",
    "...KOOITTTJJHHHK.......................................",
    "..KHTTTTTTJHHHK........................................",
    "..KTOJTTTJJHKK.........................................",
    "..KHHJJJJJHK...........................................",
    "...KHHHHHHK............................................",
    "....KHHHKK.............................................",
    ".....KKK..............................................."
  ] };
  const bud = { x: 33, y: 11, rows: [
    "..................K......",
    "............KKKKKKCK.....",
    "........KKKKAAAACCKKK....",
    "......KKACCCCCWCAAAASK...",
    "...KKKCCCCCCWWCCCAAAASK..",
    "..KAACCCCWCWCCCCCAAAAASK.",
    "..KACCCWWWWWCCCCCAAAAASBK",
    "..KCCCWWWWWWCCCCCAAAAASSK",
    ".KCCWWWWWWWCCCCCCAAAAASCK",
    "KACWCCWWWCCCCCCCAAAAACCBK",
    "KCCCCCCCCCCCCCCAAAACCSSBK",
    "KACCCCCCCCCCCCAAACCAASBBK",
    "KAACCCCCCCCCAAACCAAASSBK.",
    "KAAACCCCCCAAACCAAAASSBK..",
    "KAAAAAAAAAACCAAAASSSBBK..",
    ".KAAAAAAACCAAAAASSBBKK...",
    "..KAAAACCAAAASSSBBBK.....",
    "...KSSCSSSSSSSBBBKK......",
    "....KKKBBBBBBKKKK........",
    ".......KKKKKK............"
  ] };
  const scale = { x: 33, y: 13, rows: [
    ".........KKKKKKKKKKK...K.",
    ".......KKIIIOOOOOOOOKKKHK",
    ".....KKIIIIOOOIIIIIOOOHHK",
    "....KIIIIOOOIIOOOOOOJHHHK",
    "...KIIIOOOIIOOOOOOOJHTHHK",
    "..KIIOOOIIOOOOOOOJJTTHJJK",
    ".KIIOOIIOOOOOOOJJTTHJJHJK",
    "KIOOOOOOOOOOOOJTTHJJJHHJK",
    "KOOOOOOOOOOOJTTHJJJJHHHHK",
    "KOOOOOOOOTTTTJJJJJJJHHHHK",
    "KOOOOTTTTJJJJJJJJJJHHHHK.",
    "KOOTTJJJJJJJJJJJJJHHHHK..",
    "KHJJJJJJJJJJJJJJJHHHHK...",
    ".KHHJJJJJJJJJJJHHHHHK....",
    "..KJHHHJJJJHHHHHHHKK.....",
    "...KKJHHHHHHHHHHKK.......",
    ".....KKKKKKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const t = frame % 68;
    const opening=pulse(t,8,28,51,65);
    paint(sprig);
    stretch(bud,35,21,.65+.35*opening,.58+.42*opening);
    if(t<29){
      const drop=Math.max(0,t-9);
      turn(scale,45,21,.16*drop*180/Math.PI,Math.round(4*Math.sin(drop*.22)),Math.round(.075*drop**2),true);
    }else if(t>56)stretch(scale,35,21,1-opening,1);
    if(opening>.7)for(let i=0;i<8;i++){
      const a=-1.8+i*.48;
      const x=45+Math.round(Math.cos(a)*11),y=21+Math.round(Math.sin(a)*7);
      disc("G",x,y,1);
      dot(x,y-1,"Y");
    }
    return canvas;
  };
})();
return pussywillow_iso;
},
function(){
const cafemill_iso = (() => {
  // 手回しコーヒーミル　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", j: "#482333",
    k: "#b56b42"
  };
  const mill = { x: 2, y: -3, rows: [
    "........................KKKKKKK........................",
    ".......................KKKKKKKKK.......................",
    "......................KKIIYYYIIKK......................",
    "....................KKKYYYYYYYYYKKK....................",
    ".................KKKKKYYYYYYYYYYYKKKKK.................",
    "................KKKKYYGYYYYYYYYYHGGKKKK................",
    "...............KKYYYYYOYYYYYYYYOHYGGGGKK...............",
    "..............KKYYYYYYOGYYYYYGGHHYYGGGGKK..............",
    ".............KKYYYYWWWWGGGGGGOOHYYYGGGGGKK.............",
    "............KKYYYYWWWWWWGGGGGOOYYYYGGGGGGKK............",
    "...........KKYYYWWWWWWWYYYYYYYYYYYYGGGGGGOKK...........",
    "..........KKYYYWWWWWWYYYYYYYYYYYYYYGGGGGGGOKK..........",
    "..........KKYYYFFWWWYYYYYYYYYYYYYYGGGGGGGGOKK..........",
    "........KKKGYYYFFYYYYYYYYYYYYYYYYGGGGGGGGOOHKKK........",
    "......KKKKHGYYYFFYYYYYYYYYYYYYYYGGGGGGGGGOOHHKKKK......",
    "....KKKKOKYGYYYYYYYYYYYYYYYYYYYGGGGGGGGGYOOHOKOKKKK....",
    "..KKKKOOKHYGGYYYYYYYYYYYYYYYYGGGGGGGGGGGYOHHOHKOOKKKK..",
    ".KKKOOOOKHYGGGYYYYYYYYYYYYYGGGGGGGGGGGGYOOHHOHKOOOOKKK.",
    "KKIIOOOOKHYYGGGGGYYYYYYGGGGGGGGGGGGGGGOYOHHOHHKOOOOIIKK",
    "KKJJIIOOKHYYGGGGGGGGGGGGGGGGGGGGGGGGOYYOHHHOHHKOOIIHHKK",
    "KKJJJJIIKHHYYGGGGGGGGGGGGGGGGGGGGGGOYOOHHHOHHHKIIHHHHKK",
    "KKjjJJJJIKHGGYGGGGGGGGGGGGGGGGGGGOOOOHHHHOHHHKIHHHHjjKK",
    "KKjjjjJJJKHHGGGGGGGGGGGGGGGGGGOOOOOOHHHHOHHHHKHHHjjjjKK",
    ".KKKjjjjJJKKHHGGOOGGGGGGGGOOOOOOOHHHHHHHHHHKKHHjjjjKKK.",
    "..KKKKjjjjJJKHHGGHOOOOOOOOOOOOHHHHHHHHHHHHKHHjjjjKKKK..",
    "....KJKKjjjjJKKHHHGGHHHHHHHHHHHHHHHHHHHHKKHjjjjKKHK....",
    "....KJTJKKjjjjJKKKHHHOOHHHHHHHHHHHHHHKKKHjjjjKKjHHK....",
    "....KJTJjjKKjjjjJJKKKKHHHHHHHHHHHKKKKHHjjjjKKjHjHHK....",
    "....KJTJjDDjKKjjjjJJJJKKKKKKKKKKKHHHHjjjjKKjHjHjHHK....",
    "....KJOJjDDDDjKKjjjjJJJJIIOOOIIHHHHjjjjKKjHHHjHjHHK....",
    "....KJTOjDDDDDDjKKjjjjJJJJIIIHHHHjjjjKKjHHHHJjHjHHK....",
    "....KJTJjDDDDDDDDjKKjjjjJJJOHHHjjjjKKjHHHHJJHjHjHHK....",
    "....KJTJjDDDDDDDDDDjKKjjjjJOHjjjjKKjHHHHJJHHHjHjHHK....",
    "....KJTJjDDDDDDDDDDDDjKKjjjjjjjKKjHHHHJJHHHHHjHjHHK....",
    "....KJTJjDDDDDDDDDDDDDDjKKjjjKKHjHHHJJHHHHJHHjHjHHK....",
    "....KJTJjDDDDDDDDDDDDDDDjJKKKjHHjHJJHHHHJJHHjjHjHHK....",
    "....KJJTTjjDDDDDDDDDDDDDjJJOHjHHjJHHHHJJHHjjjHHjHHK....",
    "...KKjJJJTTjjDDDDDDDDDDDjJJOHjHHjHHHHJHHjjjHHjjHHjKK...",
    "..KkOjjjJJJTTjjDDDDDDDDDjJJOHjHHjHHHHHjjjHHjjHHjjjOkK..",
    "..KJkkjjjjJJJTTjjDDDDDDDjOOOHjHHjHHHjjjHHjjHHjjjjkkHK..",
    "..KJJJkkjjjjJJJTTjjDDDDDjJJOHjHHjHjjjHHjjHHjjjjkkHHHK..",
    "..KjJJJJkkjjjjJJJTTjjDDDjJJOHjHHjjjHHjjHHjjjjkkHHHHjK..",
    "..KjjjJJJJkkjjjjJJJTTjjDjJJOHjHHjHHjjHHjjjjkkHHHHjjjK..",
    "...KjjjjJJJJkkjjjjJJJTTjjJJOHjHHHjjHHjjjjkkHHHHjjjjK...",
    "....KKjjjjJJJJkkjjjjJJJTTJJOHjHjjHHjjjjkkHHHHjjjjKK....",
    "......KKjjjjJJJJkkjjjjJJJTTOHjjHHjjjjkkHHHHjjjjKK......",
    "........KKjjjjJJJJkkjjjjJJJOHHHjjjjkkHHHHjjjjKK........",
    "..........KKjjjjJJJJkkjjjjJOHjjjjkkHHHHjjjjKK..........",
    "............KKjjjjJJJJkkjjjjjjjkkHHHHjjjjKK............",
    "..............KKjjjjJJJJkkjjjkkHHHHjjjjKK..............",
    "................KKjjjjJJJJkkkHHHHjjjjKK................",
    "..................KKjjjjJJJOHHHjjjjKK..................",
    "....................KKjjjjJOHjjjjKK....................",
    "......................KKjjjjjjjKK......................",
    "........................KKjjjKK........................",
    "..........................KKK.........................."
  ] };
  const drawer = { x: 0, y: 22, rows: [
    "..........KK.................",
    "........KKIOKK...............",
    "......KKIIOOOOKK.............",
    "....KKIIOOHHOOOOKK...........",
    "..KKIIOOHjjjHHOOOOKK.........",
    ".KIIOOHJOHHHJHHHOOOOKK.......",
    "KIOOHHHjDHHjjHjOHHHOOOKK.....",
    "KjjOOOHHOHOHHHJDHDHHHOOOKK...",
    "KjjjjOOOHHDHHjjHjOjHHHHOOOKK.",
    "KjjjjjjOOOHHOHJHJDHDHHHHHOOTK",
    "KjjjjjjjjOOOHHHjjHHHHHHOOTTHK",
    "KjjjjjjjjjjOOOHHJHHHHOOTTHHHK",
    "KjjjjjjjjjjjjOOOHHHOOTTHHHHHK",
    "KjjjjjjjjjjjjjjOOOOTTHHHHHHHK",
    ".KKjjjjjjjjjjjjjjOTHHHHHHHHHK",
    "...KKjjjjjjjjjjjjjHHHHHHHHHHK",
    ".....KKjjjjjjjjjjjHHHHHHHHHHK",
    ".......KKjjjjjjjjjHHHHHHHHHHK",
    ".........KKjjjjjjjHHHHHHHHKK.",
    "...........KKjjjjjHHHHHHKK...",
    ".............KKjjjHHHHKK.....",
    "...............KKjHHKK.......",
    ".................KKK........."
  ] };
  const front = { x: 7, y: 21, rows: [
    "..KK..................",
    ".KTTKK................",
    "KjHTTTKK..............",
    "KjHTJJTTKK............",
    "KjHTOOJJTTKK..........",
    "KjHTOOOOJJTTKK........",
    "KjHTOOOOOYYGTTKK......",
    "KjHTOOJGYYYYGOTTKK....",
    "KjHTOOOYYYYYGGJJTTKK..",
    "KjHTOOFFYYYGGOHOJJTTK.",
    "KjHTJYFFYYYGGOHOOOJJTK",
    "KjjTHYYYYYGGOOHJOOOJHK",
    ".KjjjYYYYYGHOHOOOOOJHK",
    "..KKKjGGGGHHHHOOOOOJHK",
    ".....KKHHHHHHHOOOOOJHK",
    ".......KKjjjHHHJOOOJHK",
    ".........KKjjjHHJJOJHK",
    "...........KKjjjHHJJHK",
    ".............KKjjjHHHK",
    "...............KKjjjHK",
    ".................KKjK.",
    "...................K.."
  ] };
  const crank = { x: -7, y: -5, rows: [
    "....KKKKKKK....",
    "...KIIIITTOK...",
    "..KIIIIIITTOK..",
    ".KIIIIIIIIIOOK.",
    "KTIIIIIITTTOOJK",
    "KTTTTTTTTTOOJHK",
    "KOTTTTTTOOOJJHK",
    ".KOJJOOOOJJJHK.",
    "..KJOJJJJJHHK..",
    "...KHHHHHHHK...",
    "....KKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 20, 1, 1);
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const wind=Math.min(1,t/42),angle=Math.PI*(4*wind-.16);
    const x=29+Math.round(20*Math.cos(angle)),y=Math.round(4*Math.sin(angle));
    const pull=pulse(t,38,49,60,69);
    paint(mill);
    if(pull>0)each(drawer,(i,j,c)=>{
      if((i-1)+2*(j-28)>=0 && i-2*(j-28)<1+Math.round(21*pull))dot(i+Math.round(9*(1-pull)),j-Math.round(5*(1-pull)),c);
    });
    paint(front,-Math.round(9*pull),Math.round(5*pull));
    stroke(29,1,x,y,5,"H");
    stroke(29,0,x,y-1,3,"G");
    stroke(29,-1,x,y-2,1,"Y");
    stroke(x,y,x,y-3,4,"D");
    stroke(x,y,x,y-3,2,"O");
    paint(crank,x,y-3);
    return canvas;
  };
})();
return cafemill_iso;
},
function(){
const turnbalance_iso = (() => {
  // 行動順の天秤　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", I: "#ffdaac", J: "#aa5128",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const balance = { x: 11, y: 2, rows: [
    "..................KKK..................",
    ".................KYYGK.................",
    "................KYYYYGK................",
    "...............KYYYYGGOK...............",
    "...............KGYYGGOOK...............",
    ".............KKYGGGGGOHGKK.............",
    "............KYYYYOOOOHGGGOK............",
    "...........KGYYYWWHHHddGGOOK...........",
    "...........KYYYWWWWWWdddGGOK...........",
    "..........KGYYWnWWnWWdddcGOHK..........",
    "..........KGYdWnnnnWWdddcQOOK..........",
    "..........KGYdWWWWWWddddcQOHK..........",
    "..........KGYdWWWWWddddccQOHK..........",
    "..........KGGdddddddddcccQOHK..........",
    "..........KGGcdddddddcccQQHHK..........",
    "..........KOGGccddcccccQQHHHK..........",
    "...........KOGGccccccQQQHHHK...........",
    "...........KOOOOQQQQQQQHHHHK...........",
    "............KHOOOOOOOHHHHHK............",
    ".............KKHHHHHHHHHKK.............",
    "..............KHYHHHHHOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHYYYYYOOHK..............",
    "..............KHIIYYYIIHK..............",
    ".............KIYYYYYYYYYIK.............",
    ".............KYYYYYYYYYYYK.............",
    ".............KYYYYYYYYYYYK.............",
    ".............KGYYYYYYYYOOK.............",
    "............KKOGYYYYYGGHHKK............",
    "...........KIIOGGGGGGOOHHIIK...........",
    "..........KIYYYHGGGGGOOHYYYIK..........",
    ".......KKKIYYYYHGYYYGOOHYYYYIKKK.......",
    ".....KKGGGYYYYYHGGYGGOOHYYYYYGGGKK.....",
    "...KKGGGGGYYYYYHHGGGOOHHYYYYYOOGGGKK...",
    "..KGGGGGGOGYYYYYHHOOOHHYYYYYJOOOGGGGK..",
    ".KGGGGGGGOOYYYYYHHHHHHHYYYYOJOOOGGGGGK.",
    "KGGGGGGGGOOOYYYYYYHHHYYYGGOJJOOOGGGGGGK",
    "KYYYGGGGGGOOGGGYYYYYYYGGOJJJOOOGGGGYYYK",
    "KYYYYGGGGGGGGGGGGGGGGGOOOJJOOGGGGGYYYYK",
    "KOYYYYGGGGGGGGGGGGGGGGOOOOGGGGGGGYYYYHK",
    "KOOYYYYYGGGGGGGGGGGGGGGGGGGGGGGYYYYYHHK",
    "KJOOYYYYYYYYGGGGGGGGGGGGGGGYYYYYYYJHHHK",
    "KJJOYYYYYYYYYYYYYYYYYYYYYYYYYYYYJJJHHHK",
    ".KJJOYYYYYYYYYYYYYYYYYYYYYYOOOOJJJHHHK.",
    "..KJOOOYYYYYYYYYYYYYYYYYYOOOOOOJHHHHK..",
    "...KKOOOOOOOYYYYYYYYYYYYYOOJJJJHHHKK...",
    ".....KKOOOOOOOOOOOOOOOOOOJJJJJJHKK.....",
    ".......KKKKKOOOOOOOOOOOOOJJKKKKK.......",
    "............KKKKKKKKKKKKKKK............"
  ] };
  const hanger = { x: -13, y: -4, rows: [
    "............KKK............",
    "..........KKYYGKK..........",
    ".........KYYYYYGOK.........",
    ".........KYYYYGGOK.........",
    ".........KYYYGGGOK.........",
    ".........KGGGGGOHK.........",
    ".........KOOOOOHHK.........",
    "..........KHHHHHK..........",
    ".........KHYHYHHHK.........",
    ".........KHYHYHHHK.........",
    "........KHYHHKYHHHK........",
    "........KHYHHKYHHHK........",
    "........KYHHK.KYHHK........",
    ".......KHYHHK.KYHHHK.......",
    ".......KYHHHK.KHYHHK.......",
    "......KHYHHK...KYHHHK......",
    "......KHYHHK...KYHHHK......",
    "......KYHHK.....KYHHHK.....",
    ".....KHYHHK.....KYHHHK.....",
    ".....KYHHHK......KYHHK.....",
    "....KHYHHK.......KYHHHK....",
    "....KYHHHK.......KHYHHK....",
    "...KHYHHK.........KYHHHK...",
    "...KHYHHK.........KYHHHK...",
    "...KYHHK...........KYHHK...",
    "..KHYHHK.KKKKKKKKK.KYHHHK..",
    "..KYHHHKKJJJJJJJJJKKHYHHK..",
    ".KHYHJJJJGGGGGGGGGJJJJHHHK.",
    ".KJJJGGGGGGGGGGGGGGGGGJJJK.",
    "KJJGGGGGGGGGGGGGGGGGGGGGJJK",
    "KJJGGGGGGGGGGGGGGGGGGGGGJJK",
    "KJJGGGGGGGGGGGGGGGGGGGGGJJK",
    "KYYYJGGGGGGGGGGGGGGGGGJJJHK",
    "KGYYYYYJJGGGGGGGGGJJJJOOHHK",
    "KGGGYYYYYYYYYYYYJJGOOOOHHHK",
    ".KOGGGGGGGGGGGGGGOOOOHHHHK.",
    "..KKOOGGGGGGOOOOOOOHHHHKK..",
    "....KKOOOOOOOOOHHHHHHKK....",
    "......KKKHHHHHHHHHKKK......",
    ".........KKKKKKKKK........."
  ] };
  const bladeToken = { x: -11, y: 3, rows: [
    "..........KKKKKKK........",
    "........KKMMMMMMMKK......",
    "......KKRPRRRRRMMMMK.....",
    ".....KPPPPPPPRRRRKKMK....",
    "....KPPPPPPPPRKKKWWKMK...",
    "...KPPPPPPPPPKWWWWWKMMK..",
    "..KPPPPPPPPPKWWWWCWKMMMK.",
    ".KRPPPPPPPPPKWWWCWKREMMK.",
    ".KPPPPPPPPPKWWWCWWKREMMMK",
    "KRPPPPPPPPKWWWWCWWKREEMMK",
    "KRPPPPPPPPKWWWCWWKRREEMMK",
    "KRRPKKPPPKWWWCWWKRRREEMMK",
    "KRRKYGKPPKWWCWWKRRRREEMMK",
    "KRRKGYGKKWWCWWKRRRREEMMMK",
    "KRRRKGYYWWCWWWKRRRREEMMMK",
    "KRRRRKGGYGCWWKRRRREEEMMMK",
    "KRRRRRKGOYGWKRRRREEEMMMMK",
    "KRRRRRKOOOYYKRRREEEMMMMK.",
    ".KRRRKOYOWGGYKREEEEMMMMK.",
    ".KERRKYOOKKGGYKEEEMMMMK..",
    "..KEKYOOKRRKGKEEEMMMMK...",
    "...KOOOKEEEEKEEMMMMMK....",
    "....KOKEEEEEEMMMMMMK.....",
    ".....KMMEEMMMMMMMMK......",
    "......KKMMMMMMMMKK.......",
    "........KKKKKKKK........."
  ] };
  const guardToken = { x: -11, y: 3, rows: [
    "..........KKKKKKK........",
    "........KKaaaaaaaKK......",
    "......KKdcdddddaaaaK.....",
    ".....KcccccccdddcaaaK....",
    "....KcccccDDcddddcaaaK...",
    "...KccccDDAADDdddccaaaK..",
    "..KcccDDAAAWAADDddccaaaK.",
    ".KdcDDAAAWWnWWAADDccbaaK.",
    ".KcDAAAWWWWnAAWWAADcbaaaK",
    "KdcDAWWWWWWnAAAAWWDcbbaaK",
    "KdcDAWWWWWWnAAAAAADcbbaaK",
    "KddDAWWWWWWnAAAAAADcbbaaK",
    "KdddDAWWWWWnAAAAADccbbaaK",
    "KdddDAWWWWWnAAAAADcbbaaaK",
    "KdddDAWWWWWnAAAAADcbbaaaK",
    "KcddDAWWWWWnAAAAADbbbaaaK",
    "KcddDAAWWWWnAAAADbbbaaaaK",
    "KcccdDAAAWWnAAADbbbaaaaK.",
    ".KccccDAAAAnAAADbbbaaaaK.",
    ".KbccccDDAAnAADbbbaaaaK..",
    "..KbcccccDAAADbbbaaaaK...",
    "...KbbbbbbDDDbbaaaaaK....",
    "....KbbbbbbbbaaaaaaK.....",
    ".....KaabbaaaaaaaaK......",
    "......KKaaaaaaaaKK.......",
    "........KKKKKKKK........."
  ] };
  const pointer = { x: -7, y: -13, rows: [
    ".KKKKKKKKKKKKK.",
    "KSWWWWWWWWWWWSK",
    ".KSCCCCCCCCWSK.",
    "..KSWWWWWWWSK..",
    "...KSWWWWWSK...",
    "...KSSWWWSSK...",
    "....KSSWSSK....",
    ".....KSSSK.....",
    "......KSK......",
    ".......K......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const offset=Math.round(6*Math.sin((t+14)*Math.PI/32));
    const u=16+offset,v=12-offset;
    stroke(12,u,48,v,6,"H");
    stroke(12,u,48,v,4,"G");
    stroke(12,u-1,48,v-1,1,"Y");
    paint(balance);
    paint(hanger,12,u);
    paint(hanger,48,v);
    paint(bladeToken,12,u);
    paint(guardToken,48,v);
    const drop=Math.round(2*Math.sin(t*Math.PI/8));
    paint(pointer,offset>0?12:48,(offset>0?u:v)+drop);
    return canvas;
  };
})();
return turnbalance_iso;
},
function(){
const browserhistory_iso = (() => {
  // 閉じたタブを復元　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff"
  };
  const windowBack = { x: -5, y: -22, rows: [
    "..................................................K.......",
    "................................................KKbKK.....",
    "..............................................KKbbbbbKK...",
    "............................................KKbbbbbbbCbKK.",
    "..........................................KKbbbbbbbCbbbbbK",
    "........................................KKbbbbbbbCbbddcbbK",
    "......................................KKbbbbbbbCbbddddcbbK",
    "....................................KKbbbbbbbCbbddddddcbbK",
    "......................KKK.........KKbbbbbbbCbbddddddddcbbK",
    "....................KKbbbKK.....KKbbbbbbbCbbddddddddddcbbK",
    "..................KKbbbbbbbKK.KKbbbbbbbCbbddddddddddcccbbK",
    "................KKbbbbbbbCSSSKbbbbbbbCbbddddddddddccCCcbbK",
    "..............KKbbbbbbbCSSCSSSbbbbbCbbddddddddddccWWCCcbbK",
    "............KKbbbbbbbCSSWWCCCSbbbCbbddddddddddccWWWWCCcbbK",
    "..........KKbbbbbbbCSSWWCCCCCSbCbbddddddddddccWWWWWWCCcbbK",
    "........KKbbbbbbbCSSWWCCCCCCCSbbddddddddddccWWWWWWCCAAcbbK",
    "......KKbbbbbbbCSSWWCCCCCCCCCSddddddddddccWWWWWWCCAAAAcbbK",
    ".....KbbbbbbbCSSWWCCCCCCcCCCCSddddddddccWWWWWWCCAAAAWCcbbK",
    "....KbbbbbbCSSWWCCCCCCcccCCCCSddddddccWWWWWWCCAAAAWWWCcbbK",
    "...KbbbbbCSSWWCCCCCCccccCCCCCSddddccWWWWWWCCAAAAWWWWWCcbbK",
    "...KbbbbCSWWCCCCCCccccCCCCCCCSddccWWWWWWCCAAAAWWWWWWWCcbbK",
    "..KbbbbCSSCCCCCCccccCCCCCCCCCSccWWWWWWCCAAAAWWWWWWWWWCcbbK",
    "..KbbbbCSWCCCCccccCCCCCCCCCCCcWWWWWWCCAAAAWWWWWWWWWWWCcbbK",
    "..KbbbCSWCCCccccCCCCCCCCCCCCWWWWWWCCAAAAWWWWWWWWWWWWWCcbbK",
    "..KbbbCSWCCcccCCCCCCCCCCCCWWWWWWCCAAAAWWWWWWWWWWWWWWWCcbbK",
    "..KbbbCSWCCcCCCCCCCCCCCCWWWWWWCCAAAAWWWWWWWWWWWWWWWWWCcbbK",
    ".KbbbbCSWCCCCCCCCCCCCCWWWWWWCCAAAAWWWWWWWWWWWWWWWWWWWCcbbK",
    ".KbbbbCSWCCCCCCCCCCCWWWWWWCCAAAAWWWWWWWWWWWWWWWWWWWWWCcbbK",
    "KbbbbCbSCCCCCCCCCCCCWWWWCCAAAAWWWWWWWWWWWWWWCWWWWWWWWCcbbK",
    "KbbbbCcSCCCCCCCCbbCCWWCCAAAAWWWWWWWWWWWWWWCCCWWWWWWWWCcbbK",
    "KbbbCbcSCCCCCCCbbbCCCCAAAAWWWWWWCCWWWWWWCCCCWWWWWWWWWCcbbK",
    "KbbbCbcSCCCCbCCbbbCCAAAAWWWWWWCCCCWWWWCCCCWWWWWWWWWWWCcbbK",
    "KbbbCbcSCCbbbCCbCCAAAAWWWWWWCCCCWWWWCCCCWWWWWWWWWWWWCCcbbK",
    "KbbbCbcSCCbbbCCCAAAAWWWWWWCCCCWWWWCCCCWWWWWWWWWWWWCCccbbK.",
    "KbbbCbccCCbbCCAAAAWWWWWWCCCCWWWWCCCCWWWWWWWWWWWWCCccbbbbK.",
    "KbbbCbccCCCCAAAAWWWWWWCCCCWWWWCCCCWWWWWWWWWWWWCCccbbbbbK..",
    "KbbbCbccCCAAAAWWWWWWCCCCWWWWCCCCWWWWWWWWWWWWCCccbbbbbbK...",
    "KbbbCbccAAAAWWWWWWCCCCWWWWCCCCWWWWWWWWWWWWCCccbbbbbbKK....",
    "KbbbCbccAAWWWWWWCCCCWWWWCCCCWWWWWWWWWWWWCCccbbbbbbKK......",
    "KbbbCbccCWWWWWCCCCWWWWCCCCWWWWWWWWWWWWCCccbbbbbbKK........",
    "KbbbCbccCWWWCCCCWWWWCCCCWWWWCCWWWWWWCCccbbbbbbKK..........",
    "KbbbCbccCWWWCCWWWWCCCCWWWWCCCCWWWWCCccbbbbbbKK............",
    "KbbbCbccCWWWWWWWCCCCWWWWCCCCWWWWCCccbbbbbbKK..............",
    "KbbbCbccCWWWWWCCCCWWWWCCCCWWWWCCccbbbbbbKK................",
    "KbbbCbccCWWWCCCCWWWWCCCCWWWWCCccbbbbbbKK..................",
    "KbbbCbccCWWWCCWWWWCCCCWWWWCCccbbbbbbKK....................",
    "KbbbCbccCWWWWWWWCCCCWWWWCCccbbbbbbKK......................",
    "KbbbCbccCWWWWWCCCCWWWWCCccbbbbbbKK........................",
    "KbbbCbccCWWWCCCCWWWWCCccbbbbbbKK..........................",
    "KbbbCbccCWWWCCWWWWCCccbbbbbbKK............................",
    "KbbbCbccCWWWWWWWCCccbbbbbbKK..............................",
    "KbbbCbccCWWWWWCCccbbbbbbKK................................",
    "KbbbCbccCWWWCCccbbbbbbKK..................................",
    "KbbbCbccCWCCccbbbbbbKK....................................",
    "KabbCbccCCccbbbbbbKK......................................",
    "KaaaCbccccbbbbbbKK........................................",
    "KaaaabccbbbbbbKK..........................................",
    ".KaaabbbbbbbKK............................................",
    "..KKabbbbbKK..............................................",
    "....KKabKK................................................",
    "......KK.................................................."
  ] };
  const newTab = { x: 22, y: -26, rows: [
    "....................BBB.....",
    "..................BBAAABB...",
    "................BBAAAAAAAB..",
    "..............BBAAAAAAASSSB.",
    "............BBAAAAAAASSWSSSB",
    "..........BBAAAAAAASSWWWWWSB",
    "........BBAAAAAAASSWWWWWWWSB",
    "......BBAAAAAAASSWWWWWWWWWSB",
    "....BBAAAAAAASSWWWWWWWWWWWSB",
    "...BAAAAAAASSWWWWWWWWcWWWWSB",
    "..BAAAAAASSWWWWWWWWcccWWWWSB",
    ".BAAAAASSWWWWWWWWccccWWWWWSB",
    ".BAAAASWWWWWWWWccccWWWWWWWSB",
    "BAAAASSWWWWWWccccWWWWWWCCWSB",
    "BAAAASWWWWWccccWWWWWWCCCCWB.",
    "BAAASWWWWccccWWWWWWCCCCWWB..",
    "BAAASWWWcccWWWWWWCCCCWWBB...",
    "BAAASWWWcWWWWWWCCCCWWBB.....",
    "BAAASWWWWWWWWCCCCWWBB.......",
    "BAAASWWWWWWCCCCWWBB.........",
    "BAAASWWWWCCCCWWBB...........",
    "BAAASWWCCCCWWBB.............",
    "BAAASWCCCWWBB...............",
    "BAAASWCWWBB.................",
    ".BAASWWBB...................",
    "..BBSBB.....................",
    "....B......................."
  ] };
  const returning = { x: 16, y: -4, rows: [
    "...............K..............................",
    "..............KYK.............................",
    ".............KYYK.......KKKKKKKK..............",
    "............KYYYHK....KKOOOOOOOOKKK...........",
    "...........KYYYYHK..KKOGGYYYYYYYYGGK..........",
    "..........KGYWYYHKKKOGGYYGGGGGGGGYGGKK........",
    ".........KGYWYYGHKOGYYYGGGGGGGGGGGYGGGKK......",
    "........KGYWYYGGGGYYGGGGGGGGGGGGGGGYYGGOK.....",
    ".......KGYWYYGGGYYGGGGGGGGGGGGGGGGGGGYGGOK....",
    ".......KYYWYGGGGGGGGGGGGGGGOOOOGGGGGGGYGOK....",
    "......KYYWYGGGGGGGGGGGGGGOOOOOOOGGGGGGYGOOK...",
    ".....KYYWYYGGGGGGGGGGGGOOOOOOOOOOOGGGGGYGOK...",
    "....KYYWYYGGGGGGGGGGOOOOHHHHHHHHOOOGGGGYGOOK..",
    "...KGYWYYGGGGGGGGGOOOOHHHHHHHHHHHHOGGGGYGOOK..",
    "..KGYYYYGGGGGGGGOOOOHHHHHHHHHHHHHHHGGGGGGOOOK.",
    ".KGYYYYGGGGGGGGGOOHHHHHHHKKKKKKKKHHOGGGGGOOOK.",
    "KGYYYYGGGGGGGGGGHHHHHHHKK........KKGGGGGGOOOHK",
    "KGGYYGGGGGGGGGGGHHHHHKK..........KOGGGGGGOOHHK",
    "KOOOOGGGGGGGGGGGHHHKK............KGGGGGGGOOHHK",
    "KHHHHOOOOOOOGGGGHKK............KKGGGGGGGGOOHHK",
    ".KHHHHHHHHHHOOOOHK............KGGGGGGGGGOOHHK.",
    ".KHHHHHHHHHHHHHHHK..........KKGGGGGGGGGGOOHHK.",
    "..KKKKHHHHHHHHHHHK.........KOGGGGGGGGGGOOHHHK.",
    "......KKKKKKKHHHHK........KOOGGGGGGGGGOOOHHK..",
    ".............KKKK.........KOOGGGGGGGGOOOHHHK..",
    ".........................KOOOGGGGGGOOOOHHHK...",
    ".........................KHOOGGGGGOOOOHHHHK...",
    "..........................KOOOOOOOOOHHHHHK....",
    "..........................KHOOOOOOHHHHHHK.....",
    "...........................KHHOOHHHHHHHK......",
    "...........................KHHHHHHHHHKK.......",
    "............................KHHHHHHKK.........",
    ".............................KKHHKK...........",
    "...............................KK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 34, 1, 1);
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
    const k=(t+29)%60,restore=pulse(k,20,32,47,56),arrow=pulse(k,4,15,33,43);
    paint(windowBack);
    if(restore>0)each(newTab,(x,y,c)=>{
      const base=12-Math.floor((x+1)/2);
      dot(x,base+Math.round((y-base)*restore),c);
    });
    if(arrow>0)turn(returning,40,11,(1-arrow)*.8*180/Math.PI,-3,Math.round(4*(1-arrow)),true);
    if(k>30&&k<41)star(29,-15,3,"Y");
    return canvas;
  };
})();
return browserhistory_iso;
}
]);
