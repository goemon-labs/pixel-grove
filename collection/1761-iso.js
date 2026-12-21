window.pixelBatch("1761-iso",[
function(){
const tyrannosaurus_iso = (() => {
  // ティラノサウルス　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", M: "#7a1536", P: "#ff7f7d",
    O: "#cb7130", i: "#ffb198", V: "#175139", N: "#218044",
    U: "#47b844", L: "#9ae74d", l: "#cef58a", T: "#e5964e",
    F: "#fff2cf", I: "#ffe18c"
  };
  const tail = { x: -32, y: -10, rows: [
    ".KKK........................",
    "KNVVK.......................",
    "KNUNVKK.....................",
    "KVNLUVVK...............KK...",
    "KVNULUNVKKK........KKKKVVK..",
    ".KNNULLUNNNKKKKKKKKVUUUUVK..",
    ".KINUUULUUUUUUUUUUUUUUUUVK..",
    ".KVNNUUULLNNLLLNNUUUUUUUVK..",
    ".KVNNUUUUUUNUUUUNUUUUUUUVK..",
    "..KINNUUUUUUUUUUUUUUUUUUVVK.",
    "..KTNNUUUUUUUUUUUUUUUUUUVVK.",
    "...KINNNUUUUUUUUUUUUUUUUVVK.",
    "...KTINNNNUUUUUUUUUUUUUUVVK.",
    "....KIINNNNNNNNNNUUUUUUUVVK.",
    "....KTIINNNNNNNNNNNNNNVVVVK.",
    ".....KTIINNNNNNNNNNNNNVVVVK.",
    "......KTIIINNNNNNNNNNNNVVVK.",
    ".......KTTIIIIINNNNNNNNVVVK.",
    "........KVTIIIIIIIIINNNVVVK.",
    ".........KVTTIIIIIITTTTTVVVK",
    "..........KKVTTTIITTTTTTVVVK",
    "............KKVTTTTTTTTTTVVK",
    "..............KKVVVVTTTTTVVK",
    "................KKKKVVVVVVVK",
    "....................KKKKKKK."
  ] };
  const farLeg = { x: -3, y: 1, rows: [
    ".......KKKKK...........",
    ".....KKNNNNVKK.........",
    "....KNNNNNNNNVK........",
    "...KNNNNNNNNNNVK.......",
    "..KNNNNNNNNNNNVVK......",
    ".KNNNNNNNNNNNNVVVK.....",
    ".KNNNNNNNNNNNNVVVK.....",
    "KNNNNNNNNNNNNNVVVVK....",
    "KNNNNNNNNNNNNNVVVVK....",
    "KNNNNNNNNNNNNVVVVVK....",
    "KNNNNNNNNNNNNVVVVVK....",
    "KNNNNNNNNNNNVVVVVVK....",
    "KVNNNNNNNNVVVVVVVVK....",
    "KVVNVVVVVVVVVVVVVVK....",
    ".KVVVVVNNNNNNVVVVK.....",
    ".KVVVVVNNNNNNVVVVK.....",
    "..KVVVVNNNNNNVVVK......",
    "...KVVVNNNNNVVVK.......",
    "....KVVVNNNNVVKK.......",
    "....KVVVNNNNNVVVKKKK...",
    "....KVVVNNNNNNNNNVVVK..",
    ".....KVVNNNNNNNTTNNIIK.",
    ".....KVVVNNNNNTTTNIIIK.",
    ".....KVVVVVNNNTTTIIIIVK",
    "......KVVVVVVVVVVVVVVK.",
    ".......KKVVVVVVVVVVVK..",
    ".........KKKKKKKKKKK..."
  ] };
  const body = { x: -17, y: -16, rows: [
    "................KK...............",
    "...............KNNKK.............",
    ".............KKNNNNNKKK..........",
    "............KNNNNUUUNNNKK........",
    ".........KKKNNNUUUUUUUUNNKK......",
    ".......KKLLNNUUUUUUUUUUUNNNK.....",
    "......KLLNNLLLLLUUUUUUUUNNNK.....",
    ".....KLLNNVVLLLVVUUUUUUUUNNNK....",
    "....KLLNNVVVLLVVNUUUUUUUUUNNK....",
    "...KLNNLLVVLLLNNUUUUUUUUUUNNNK...",
    "..KLNNLLLNLLLUNUUUUUUTTTUUUNNK...",
    ".KLLLLLLLLLLUUUUUUUUUIITTTTTNNK..",
    "..LLLLLLLLUUUUUUUUUUUIIIITTTTNK..",
    ".ULLUULLUUUUUUUUUUUUUIIIIIITTNK..",
    ".LLLLUUUUUUUUUUUUUUUIIIIIIIIITNK.",
    "ULLLLUUUUUUUUUUUUUUUIIIIIIIIITTK.",
    "ULLLLUUUUUUUUUUUUUUUIIIIFFFFFITNK",
    "UULLLLUUUUUUUUUUUUUUIIIIFFFFFITTK",
    "UULLLLUUUUUUUUUUUUUUIIIIFFFFFITTK",
    "UUULLLLUUUUUUUUUUUUIIIIFFFFFFFITK",
    "UUUULLLUUUUUUUUUUUUIIIIFFFFFFFITK",
    "UUUUUUUUUUUUUUUUUUUIIIIFFFFFFFITK",
    "UUUUUUUUUUUUUUUUUUUIIIIFFFFFFFITK",
    "NUUUUUUUUUUUUUUUUUIIIIFFFFFFFITTK",
    ".UUUUUUUUUUUNNNNNTIIIIFFTTFFFITK.",
    ".NUUUUUUUUUUNNNNTTIIIIFFFFTTTTTK.",
    "..NNUUUUUUUUUNTTTTIIIIIFFFFFITK..",
    ".KNNNNUUUUUUNTTTTTIIIIIFFFFIITK..",
    "..KNNNNNNNNNTTTTTTIIIITTFIIITK...",
    "...KNNNNNNNTTTTTTIIIIIIITTTTK....",
    "....KNNNNNNTTTTTTIIIIIIIIITK.....",
    ".....KVNNNNNTTTTTIIIIIIITTK......",
    "......KVVVVVTTTTTTTTTTTTTK.......",
    ".......KKVVVTTTTTTTTTTTKK........",
    ".........KKKVVVTTTTTKKK..........",
    "............KKKKKKKK............."
  ] };
  const leg = { x: -20, y: -2, rows: [
    ".......KKKKKKK..........",
    ".....KKUUUUUUUKK........",
    "....KULLLLLLUUUUK.......",
    "...KLLLLLLLLUUUUUK......",
    "..KULLLLLLLLUUUUUNK.....",
    ".KULLLlllLLLUUUUUUNK....",
    ".KULLLLLLLLLUUUUUUNK....",
    ".KULLLLLLLLUUUUUUUNK....",
    "KUULLLLLLLLUUUUUUUNVK...",
    "KUULLLLLLUUUUUUUUNNVK...",
    "KUUNNUUNUUUUUUUUUNNVK...",
    "KUUNNUUNUUUUUUUUNNNVK...",
    "KUUUUUNUUUUUUUUUNNVVK...",
    ".KUUUUUUUUUUUUUNNVVK....",
    ".KUUUUUUUUUUUUNNNVVK....",
    ".KNUUUUUUUUUNNNNVVVK....",
    "..KNNUUUUUNNNNVVVVK.....",
    "...KNNNNNNNNNVVVVK......",
    "....KVNNNNVVVVVVK.......",
    ".....KUVVVVVVVKK........",
    ".....KUUUUUVVK..........",
    ".....KUUUUVVVK..........",
    "....KVUUUUVVK...........",
    "....KVNUUUVVK...........",
    "...KVVNUUNNVVKK.........",
    "...KVVNUUUNVVVVKKKK.....",
    "...KVVNUUUUUUVVVVVVKK...",
    "....KVNUUUUUUUUVVVVVVK..",
    "....KVNUUUUUUUUUNVVVIIK.",
    "....KVNNUUUUUUUUVIIVIFK.",
    "....KVVNNNUUVNUVIFFVFFVK",
    ".....KVVNNNNIIIVFFFIIVVK",
    "......KVVVNIFFFTIIVVVVVK",
    ".......KKVVIIIIVVVVVVKK.",
    ".........KKKKVVVVVKKK...",
    ".............KKKKK......"
  ] };
  const arm = { x: -4, y: 0, rows: [
    "...KKK...............",
    "..KNNNK..............",
    ".KUUUNNK.............",
    ".KUUUUNNK............",
    "KVUUUUNNK............",
    ".KVUUUUNNKKKKK.......",
    ".KVUUUUNNNNNNNK......",
    "..KVUUUUUUUUNNNKK....",
    "..KVUUUUUUUUULLUNKKK.",
    "...KVUUUUUUUVVVUUIIIK",
    "...KVVNNNNUVUNVVVVFIK",
    "....KVVVVVVUUIIKKKVIK",
    ".....KKVVVVVIFIK.KKK.",
    ".......KKKKKVIK......",
    "............KK......."
  ] };
  const lower = { x: 3, y: -11, rows: [
    "...KKKK.....................",
    "..KMMMMKKKKKKK..............",
    ".KKMMMMMMMMMMMKKKKKKK.......",
    "KVVMMMMMMMMMMMMMMMMMMKKKK...",
    "KVVMMMMMMMMMMMMMMMMMMMMMMK..",
    "KVVMMMMMMMMMMMMMMMMMMMMMMMK.",
    "KVVMMMMMMMMMMMMMMMMMMMMMMMK.",
    ".KVMMMMMMMMMMMMMMMMMMMFMMMMK",
    ".KVMMMMMMMPPPPPMMMMFMMFFMMMK",
    ".KVVMMMPPPPPPPPPPPFFMMFFMMK.",
    ".KVVVIMMMPPPPPPPPPFFIMMMMMVK",
    ".KVVVVIIIMMPPPPPPPPPPPPMMIVK",
    "..KVVVIIIIIMMPPPPPPPPMMMIIK.",
    "...KVVVVIIIIIMMMMMMMMMIIIVK.",
    "....KVVVVVIIIIIIIIIIIIIIVK..",
    ".....KKVVVVVVIIIIIIIIIVVK...",
    ".......KKVVVVVVVVVVVVVVK....",
    ".........KKKVVVVVVVVVKK.....",
    "............KKKKKKKKK......."
  ] };
  const head = { x: -6, y: -27, rows: [
    "..........KKKKKKKKKKK..................",
    "........KKLLLLLLLLUUUKK................",
    ".......KLLLllllLLLLLUUUK...............",
    ".....KKLLlFFFFllLLLLLUUUKK.............",
    "....KLLLlllllllLLLLLLUUUUNK............",
    "...KLLLlllllllLLLLLLLLLUUUNK...........",
    "...KLLLLllllLLLLLLLLLLLLLUUK...........",
    "..KLLLLLLLLLLLLLLLLLLLlLLLLNK..........",
    ".KLLLLLLLLLLLLLLLLLLLLLllLLLLKK........",
    ".KLLNNNVLLLLLNNNNLLLLLLLLlllLLLKK......",
    ".KLLNNNLLLLNNNNNNULLLLLLLLLLlllLLKK....",
    "KULNNNLLLLLNNNNUUULLLLLLLLLLLLLLLLLK...",
    "KULLLLLLLLNNNNUUUUULLLLLLLLLLLLLLLLNK..",
    "KUNNNLLLLLNNNUUUUUULNLLLLLLLLLLLLLNNK..",
    "KUNNLLLLLNNNUUUUUUUUUNLLLLLLLLLLLLKKNK.",
    "KUULLLLLLNNNUUUUUUUUUUNNLLLLLNNLLLKVUK.",
    "KUUULLLLLNNUUUUUUUUUUUUUNLLLNKKULUUUUK.",
    "KUUUUUUUNNUUUUUUUUUUUUUUNUUUUKKUUUUUUNK",
    ".KUUUUUPiiPPUUUUUUUUUUUUNUUUUUUUUUUUNNK",
    ".KUUUUUPPPPPUUUUUUUUUUUUUUUUUUUUUUUUNNK",
    ".KNUUUUNUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNK",
    "..KNUUNUUUUUUUIIIIIUUUUUUUUUUUUUUUIINNK",
    "...KNUNNNUIIIFFFFFFFIIIIIUUUUUIIIIIIIK.",
    "...KNNNNNNIIIIIIIWWWFFFFFFIIIIIIFWWIIK.",
    "....KNNNNNNIIIIIIIWWIIIWWWFFFWFFIWWIK..",
    ".....KKNNNNIINNNNIWIKKKWWWIIWWWIKWKK...",
    "......KNNNNNNNNNNNVVVNNNWWIKWWNKKK.....",
    ".......KKNNNVVVVVVVVVKKKWKKKWKKK.......",
    ".........KKKKKKKKKKKK...K...K.........."
  ] };
  const open = { x: 5, y: -18, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KKKKKK",
    "KOOOOK",
    ".KKKK."
  ] };
  const shut = { x: 4, y: -14, rows: [
    "....KKK",
    ".KKKKKK",
    "KKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const roar = pulse(t,4,17,23,38);
    const nod = -Math.round(2*roar);
    const wag = Math.sin(t*Math.PI/36);
    each(tail,(x,y,c)=>dot(x,y+Math.round(wag*Math.max(0,-15-x)*.25),c));
    paint(farLeg);
    paint(body);
    paint(leg);
    paint(arm,0,-Math.round(roar));
    turn(lower,8,-6,roar*.23*180/Math.PI,0,0,true);
    paint(head,0,nod);
    paint(t>=43&&t<46?shut:open,0,nod);
    return canvas;
  };
})();
return tyrannosaurus_iso;
},
function(){
const triceratops_iso = (() => {
  // トリケラトプス　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", P: "#ff7f7d", O: "#f1723c",
    H: "#922d27", i: "#ffb198", T: "#ffa356", F: "#fff2cf",
    I: "#ffe6a0", J: "#cd4829", j: "#632231"
  };
  const farFeet = { x: -15, y: 2, rows: [
    "..KKKKK.............................",
    ".KjjjjjKKKKKK.......................",
    ".KjHJJJJJJJHjK......................",
    ".KjHJJJJJJJHjK.........KKKKK........",
    ".KjHJJJJJJJHjK........KjjjjjKKKKKK..",
    ".KjHJJJJJJJHjK........KjHJJJJJJJHjK.",
    ".KjHJJJJJJHjK.........KjHJJJJJJJHjK.",
    ".KjJJJJJJJHjK.........KjHJJJJJJJHjK.",
    "KjHJJJJJJJHjK.........KjHJJJJJJJHjK.",
    "KjHJJJJJJJJHK.........KjHJJJJJJHjK..",
    "KjHJJJJJJJJHjK........KjJJJJJJJHjK..",
    "KjHJJJJJJJJJHK.......KjHJJJJJJJHjK..",
    "KjHHJJJJTTJIIjK......KjHJJJJJJJJHK..",
    "KjHHJJJTTTJIIjK......KjHJJJJJJJJHjK.",
    "KjjHHHHHHHHHHjK......KjHJJJJJJJJJHK.",
    ".KjjHHHHHHHjjK.......KjHHJJJJTTJIIjK",
    ".KjjjjjjjjjjK........KjHHJJJTTTJIIjK",
    "..KKjjjjjKKK.........KjjHHHHHHHHHHjK",
    "....KKKKK.............KjjHHHHHHHjjK.",
    "......................KjjjjjjjjjjK..",
    ".......................KKjjjjjKKK...",
    ".........................KKKKK......"
  ] };
  const back = { x: -32, y: -18, rows: [
    ".................KKKKKKKKKKKK..............",
    "..............KKKOOOOOOOOOOOJKKK...........",
    ".............KOOOOOOOOOOOOJOOOJJKK.........",
    "............KOOOTOOOOOOOOOOJOOOJJJKK.......",
    "...........KOOTTTTTTOOOOOOOOJOOOJJJJK......",
    "..........KOTTTTTIIIIITOOOOOJJOOOJJJJK.....",
    ".KKKK....KOOTTTIITTTTTTOOOOOJJJOOJJJJHK....",
    "KjjjjKK..KOOTTTTTTTTTTTOOOOOJJJOOJJJJJHK...",
    "KjJTjjjKKOOOTTTTTTTTOOOOOOOOJJJHOJJJJJHHK..",
    ".KjJTTJjjOOOOTTTOOOOOOOHOOOOJJJHOJJJJJHHK..",
    ".KjJJJTTOOOOOOOOOOOOOOOHHOOOJJJHHHHHHHHHHK.",
    ".KjjJJJJOOOOOOOOOOHOOOOOHHOJJJJHHHHHHHHHHK.",
    "..KjJJJJOOOOOOOOJJOHOOOOHHHJJJJHHHHHHHHHHjK",
    "..KjjJJJOOOOOOOOJJJJHOOOOHHJJJHHHHHHHHHHHjK",
    "...KjjJJOOOOOOOOOJJJJHJOOHHHJJHHjHHHHHHHHjK",
    "....KjjJJOOOTTOOOOJJJJHJJJHHJHHHjHHHHHHHHjK",
    "....KjjjJOTTTTTOOOJJJJJJJJJHHHHjjHHHHHHHjjK",
    ".....KjjjOTTTTTOOOOJJJJJJJJJHHHjHHHHHHHHjjK",
    "......KjOTTOOOOOOOOJHJJJJJJJHHjjHHHHHHHjjjK",
    ".......KOOTOOOOOOOJJJJJJJJJJJjjHHHHHHHHjjjK",
    ".......KOOOOOOOOOOJJHJJJJJJJJJjHHHHHHHHjjjK",
    ".......KOOOOOOOOOJJJHJJJJJJJJJOOJHHHHHHjjK.",
    ".......KOOOOOOOOJJJJHJJJJJJJOOOOOOJHHHHjjK.",
    ".......KJOOOOOOJJJJHHJJJJJJOOOOOOOJJHHHjK..",
    ".......KJJOOOOOJJJJjHJJJJJOOOOOOOOJJJHHjK..",
    ".......KKJJOOOJJJJJHKJJJJJOOOOOOOOJJJHHK...",
    ".......KKjJOOOJJJJjHKJJJJOOOOOOOOOJJJjHK...",
    ".......KKjHJJJJJJHHKHJJJJOOOOOOOOOJJJHHK...",
    ".......KKjJJJJJJHJjKHJJJJJOOOOOOOJJJHjHK...",
    "......KKjHJJJJJJJHjKHHHHHJOOOOOOJJJJHjHK...",
    "......KKjHJJJJJJJJHKHHHHHJJJOJJJJJJHHjHK...",
    "......KKjHJOOOOJJJHjKHHHHJJJJJJJJJHHjKHK...",
    "......KKjHJOOOOJJJJHKKKHHJJOJJJJJHHjjKK....",
    "......KKjHHOOJJJJJJTjKKKKKJOJJJJJJjjjKK....",
    "......KKjHTTTJJIIJTIjKK.KKJOJJJJJJJHjKK....",
    "......KKjjTTTHIIIHIIjKK.KKJJOJJJJJJjKK.....",
    ".......KKjjTTHIIIHITKK..KKJJOJJJJJJjKK.....",
    ".......KKjjjjjjjjjjKK..KKjHJOJJJJJHjKK.....",
    "........KKKjjjjjKKKK...KKjHJOOJJJJJHKK.....",
    ".........KKKKKKKKKK....KKjHJOOOOJJJHjKK....",
    "...........KKKKK.......KKjHJOOOOJJJJHKK....",
    ".......................KKjHHOOJJJJJJTjKK...",
    ".......................KKjHTTTJJIIJTIjKK...",
    ".......................KKjjTTTHIIIHIIjKK...",
    "........................KKjjTTHIIIHITKK....",
    "........................KKjjjjjjjjjjKK.....",
    ".........................KKKjjjjjKKKK......",
    "..........................KKKKKKKKKK.......",
    "............................KKKKK.........."
  ] };
  const frill = { x: -15, y: -26, rows: [
    "...................KKKKKKK................",
    "..................KjjjjjjjK...............",
    ".................KjjJJJJJJjKK.............",
    "................KjjJJIIITTJjjKKKKKKK......",
    "................KjjJIFFITTTOJjjjjjjjK.....",
    ".........KKKKKKKjjJIFFITTTTTOOJJJJJJjK....",
    "........KjjjjjjjjJJIITTTTTTTTOOOOOOOJjK...",
    ".......KjjJJJjjjjJTTTTTTTTTTTTIIIIIOOJK...",
    ".......KjJOOOJJJJTTTTTHTTTTTTTTTTTTIOJjK..",
    "......KjjOTIFIOOOTTTTTHHHTTTTTTTTTTIOOJjK.",
    ".....KjjJOIIITTTTTTTTHHHHHTTTTTTTTTHOOJjK.",
    ".....KjjJOTTTTTTTTTTTHHHHHHHTTTTTHHHOJjjK.",
    ".....KjjJOTTTTTTTTTTHHHHHHHHHHTHHHHHOJjK..",
    "....KjjJJOTTHTTTTTTTHHHHHHHHHHHHHHHHJJjK..",
    "...KKjjJJOTTHHHTTTTHHHHHHHHHHHHHHHHHJJjK..",
    ".KKjjjJJJOTTHHHHHTTHHHHHHHHHHHHHHHHHJjjK..",
    "KjjjJJJOOOTTHHHHHHHHHHHHHHHHHHHHHHHJJjK...",
    "KjJOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHJJJK...",
    "KjJOTOOOOOOOHHHHHHHHjjHHHHHHHHHHHHHJJJjK..",
    "KjjJOTOOOOOHHHHHHHjjjjjjjHHHHHHHHHHJJJJjK.",
    "KjjJOTOOOOOHHHHHHjjjjjjjjjjjjHHHHHHJJJJjK.",
    "KjjJJJTTOOOHHHHjjjjjjjjjjjjjjjjjHHHJJJJjjK",
    ".KjjJJHHOOOHHHjjjjjjjjjjjjjjjjjjjjJJJJjjK.",
    ".KjjJJHHHHOHjjjjjjjjjjjjjjjjjjjjjJJJJJjjK.",
    "..KjjJJHHHHjjjjjjjjjjjjjjjjjjjjjHJJJJjjK..",
    "..KjjJJHHHHjjjjjjjjjjjjjjjjjjjjHJJJJJjjK..",
    "...KjjJHHHHjjjjjjjjjjjjjjjjjjjHJJJJJjjK...",
    "...KjjJJHHHjjjjjjjjjjjjjjjjjjjJJJJJjjjK...",
    "....KjOJHHHjjjjjjjjjjjjjjjjjjJJJJJjjjK....",
    "...KjOOOHHHjjjjjjjjjjjjjjjjjHJJJjjjjK.....",
    "...KjOOOOOHjjjjjjjjjjjjjjjjHJJJjjjjK......",
    "..KjOOOOOOOjjjjjjjjjjjjjjjHJJJjjjKK.......",
    "...KjOOOOOOOjjjjjjjjjjjjjHJJjjjjK.........",
    "...KjjJOOOOOOjjjjjjjjjjjJJJjjjjK..........",
    "....KjjJJJJOOOjjjjjjjjJJJJjjjKK...........",
    "....KjjJJJJJJjjjjjjjjJJJjjjKK.............",
    ".....KjjJJJJJJJJJjjJJJJjjKK...............",
    ".....KjjjjjJJJJJJJJJJJjKK.................",
    "......KKKjjjjjjjjJJJjKK...................",
    ".........KKKKKKjjjjKK.....................",
    "...............KKKK......................."
  ] };
  const farHorn = { x: 12, y: -23, rows: [
    "................KK.",
    "...............KTTK",
    "..............KTFTK",
    ".............KTFFTK",
    "...........KKFFFTK.",
    "..........KTFFFFTK.",
    ".........KTFFFFFTK.",
    "........KTFWFFFTTK.",
    ".......KTFWFFFFTK..",
    "......KTFWFFFFTTK..",
    ".....KTFWFFFFFTTK..",
    "....KTTWFFFFFTTK...",
    "...KTTWFFFFFTTTK...",
    "..KTTFFFFFFFTTK....",
    ".KTTFFFFFFFTTTK....",
    "KTTFFFFFFFTTTK.....",
    ".KTTFFFFFTTTK......",
    "..KTTTFTTTTK.......",
    "..KTTTTTTKK........",
    "...KTTTTK..........",
    "....KKKK..........."
  ] };
  const head = { x: -4, y: -13, rows: [
    "..........KKKKKKKKKKK................",
    "........KKOOOOOOOOOOOKK..............",
    ".......KOOOOOOOOOOOOOOJK.............",
    ".....KKOOOTTOOOOOOOOOOOJKK...........",
    "....KOOOTTTTOOOOOOOOOOOOJJK..........",
    "...KOOOTTTOOOOTTTTTOOJJOJJJK.........",
    "..KOOOTTTOOOTTTTTTTTTOJJOJJHK........",
    "..KOOOTTOOOOTTTTTTTTTOOJJJJJK........",
    ".KOOOOTOOOOOTTTTTTTTTOOOJJJJHK.......",
    ".KOOOOTOOOOOOOTTTTTOOOOOJJJJHK.......",
    "KOOOOOOOOOOOOOOOOOOOOOOOJJJJJjK......",
    "KOOOOOOOOOOOOOOOOOOOOOOOJJJJJjK......",
    "KOOOOOOOOOOOOOOOOOOOOOOOJJJJJjK......",
    "KOOOOOOOOOOOOOOOOOOOOOOJJJJJJjK......",
    "KOOOOOOOJOOOOOOOOOOOOOJTTTTTTJK......",
    "KOOOOOOOJJOOOOOOOOOOOJTTTTTTTTTK.....",
    "KOOOOOOOJJJJOOOOOOOJTTTTTTTTTTTTKK...",
    "KJOOOOOOJJJJJJJJJJJTTTIIIIITTTTTTTK..",
    "KJJOOOOOJJJJJJJJJJTTIITTTTTTTTTTTTTK.",
    ".KJJOOOJJJJJJJJJJJTTTTTTTTHHTTTHHTTK.",
    ".KJJJJOJJiPPPJJJJJTTTTTTTHHKTTTjHTTjK",
    "..KJJJJJJPPPPJJJJJTTTTTTTTHHTTTHTTTjK",
    "..KHJJJJJJJJJJJJJHTOOTTTTTTTTTTTTTHHK",
    "...KHJJJJJJJJJJJJHHHTOOTTTTTTTOOHHHHK",
    "....KjHHJJJjjJJJJJHHHHHOOOOOOOHHHHHHK",
    ".....KKjHHHHjjjjjJJJIHHHHHHHHHHHIHHHK",
    ".......KjjjjjjjjjjIIIIIHHHHHHHIIIjHK.",
    "........KKjjjjjjjjjIIIIIIIIIIIIIjKK..",
    "..........KKKKKjjjjjjIIIIIIIIIjjK....",
    "...............KKKjjjjjjjjjjjjjK.....",
    "..................KKKKjjjjjKKKK......",
    "......................KKKKK.........."
  ] };
  const horns = { x: 0, y: -23, rows: [
    ".................KK..........",
    "................KFTK.........",
    "..............KKFFTK.........",
    ".............KFFFFTK.........",
    "............KFFWFTTK.........",
    "...........KFFWFFTK..........",
    "..........KFFWWFFTK..........",
    "........KKFWWWFFTTK..........",
    ".......KFFWWWFFFTK...........",
    "......KFFWWWWFFTTK...........",
    ".....KFFWWWWFFTTK............",
    "....KFFWWWWFFFTTK............",
    "...KFFWWWWFFFTTK.............",
    "...KFWWWWFFFTTTK..........KK.",
    "..KFWWWWFFFFTTK..........KTTK",
    ".KFFFWWFFFFTTK..........KTFTK",
    "KFFFFFFFFFTTK..........KTFFTK",
    "KTFFFFFFFTTTK.........KTFFFTK",
    ".KTFFFFTTTTK.........KTFWFFTK",
    "..KTTTTTTTK.........KTFWFFTTK",
    "...KKTTTKK.........KTTWFFFTTK",
    ".....KKK...........KTFWFFFTTK",
    "..................KTFWFFFTTTK",
    ".................KTFWFFFFTTK.",
    "................KTFFFFFFTTTK.",
    ".................KTFFFFTTTK..",
    "..................KTTTTTTTK..",
    "...................KKTTTKK...",
    ".....................KKK....."
  ] };
  const eye = { x: 9, y: 0, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KOOOK",
    ".KKK."
  ] };
  const blink = { x: 9, y: 2, rows: [
    "KK..K",
    "KKKKK",
    ".KKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
    const t = frame % 68;
    const lower = Math.round(4*pulse(t,3,21,26,44));
    paint(farFeet,0,1);
    paint(back);
    paint(frill,0,Math.round(lower*.75));
    paint(farHorn,0,lower);
    paint(head,0,lower);
    paint(horns,0,lower);
    paint(t>=22&&t<25?blink:eye,0,lower);
    return canvas;
  };
})();
return triceratops_iso;
},
function(){
const brachiosaurus_iso = (() => {
  // ブラキオサウルス　76コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", b: "#1c6199", a: "#183567",
    c: "#289fd2", p: "#ff84a9", i: "#ffb198", Z: "#1766a2",
    d: "#61dfff", I: "#ffda94", n: "#bdfff2", Q: "#235884"
  };
  const far = { x: -13, y: -3, rows: [
    ".........KK.......................",
    ".....KKKKaaK......................",
    "..KKKaaaaaaK......................",
    ".KaaaaaaaaaK......................",
    ".KaQQQQQQQaK.................KK...",
    ".KaQQQQQQQaK.............KKKKaaK..",
    ".KaQQQQQQQaK..........KKKaaaaaaK..",
    ".KaQQQQQQQaK.........KaaaaaaaaaK..",
    ".KaQQQQQQQaK.........KaQQQQQQQaK..",
    ".KaQQQQQQQaK.........KaQQQQQQQaK..",
    ".KaQQQQQQQaK.........KaQQQQQQQaK..",
    ".KaQQQQQQQaK.........KaQQQQQQQaK..",
    ".KaQQQQQQQaK.........KaQQQQQQQaK..",
    "KaQQQQQQQQaK.........KaQQQQQQQaK..",
    "KaQbbbbbbQaK.........KaQQQQQQQaK..",
    "KaQbbbbbbQaK.........KaQQQQQQQaK..",
    "KaQbbbbbbbQK.........KaQQQQQQQaK..",
    "KaQbbbbbbbQaK.......KaQQQQQQQQaK..",
    "KabbbbbbbIIQK.......KaQbbbbbbQaK..",
    "KabbbbIIbIIQaK......KaQbbbbbbQaK..",
    "KabbbbIIbbQQaK......KaQbbbbbbbQK..",
    "KaQbbbbQQQQaaK......KaQbbbbbbbQaK.",
    ".KaQQQQQaaaaK.......KabbbbbbbddQK.",
    "..KKaaaaaaKK........KabbbbddbddQaK",
    "....KKKKKK..........KabbbbddbbQQaK",
    "....................KaQbbbbQQQQaaK",
    ".....................KaQQQQQaaaaK.",
    "......................KKaaaaaaKK..",
    "........................KKKKKK...."
  ] };
  const body = { x: -32, y: -9, rows: [
    "................................KKKKKKKK.......",
    "......................KKKKKKKKKKccddccccK......",
    "....................KKcdddddddcddddddccccK.....",
    "..................KKdddddddddddddddddccccK.....",
    "................KKddddddddddddddddddddccccK....",
    ".K.............KdddddddddddddddddddddcccccK....",
    "KbK...........KddddddddddddnnnnddddddccccccK...",
    "KbbKK........KdddddddddddnndddddddddcccccccK...",
    "KacbbK......KcdddddddddnndnddddddddcccccccccK..",
    "KandbbKKK...KdddddddddndnndddddddddcccccccccK..",
    "KancdcbbbKKKcdddcdddnnnnddddddddddccccccccccaK.",
    "KabncddcccbbcddddddnnndddddddddddcccccccccccaK.",
    "KaancccddccccddddddddddddddddddcccccccccccccaaK",
    ".KabnccccddaaaaadddddddddddddccccccccccccccbaaK",
    ".KabnncccccbbbbbdddddZZddddcbbcccccccccccccbaaK",
    "..KabnnncccbbbbdddddZZZZdccbbbbccccccccccccbaaK",
    "..KaannnnccbbbdddddZZZZZZcccbbcccccccccccccaaaK",
    "...KabnnnnnbcccccdddZZZZcccccccccccccccccccaaaK",
    "....KabnnnnbccdccccccZZccccccccccccccccccccaaaK",
    ".....KabbnnbccdccccccccccbbbcccccccccccccccaaK.",
    "......KaabbbcddccccccbbccbbbccccccccccccccaaaK.",
    ".......KaaabcdccccbaabbbbbbaccccccccccccccaaK..",
    "........KKabcdccbbbaabbbbaaaccccccccccccccaaK..",
    ".........KKbcdccbbbaaKbaaaaacccdccccccccccaK...",
    ".........KKbcdccbbbaaKbaaaabcccdccccccccaaK....",
    ".........KKbcdccbbbaabaaaabbccdcccccccaaaK.....",
    ".........KKbcccccbbbabaaabbaccdccccccaaKK......",
    "........KKabcccccbbbbbKaaaaaKcdcccccbaaKK......",
    "........KKabcccccccbbbKaaaaaKbdcccbbbaaKK......",
    "........KKabbddccddbIIaKKKKKKbcdccbbbaaKK......",
    "........KKabIIIbIIIdIIaKK..KKbcccccbbbaKK......",
    ".........KKaIIIbIIIdIIaKK.KKabcccccbbbbaKK.....",
    ".........KKaaIIbIIIbbaaKK.KKabcccccccbbdKK.....",
    "..........KKaaaaaaaaaaKK..KKabbddccddbIIaKK....",
    "...........KKKaaaaaaKKK...KKabIIIbIIIdIIaKK....",
    "............KKKKKKKKKK.....KKaIIIbIIIdIIaKK....",
    "..............KKKKKK.......KKaaIIbIIIbbaaKK....",
    "............................KKaaaaaaaaaaKK.....",
    ".............................KKKaaaaaaKKK......",
    "..............................KKKKKKKKKK.......",
    "................................KKKKKK........."
  ] };
  const neck = { x: -4, y: -26, rows: [
    "...........KKKKK.......",
    "..........KaaaaaKKKKK..",
    "..........KabbbbaaaaaK.",
    "..........KabbbbbbbbaK.",
    ".........KabbbbbbbbbaK.",
    ".........KabbbbbbbbnaK.",
    ".........KbccbbbbnnnaK.",
    ".........KbccccnnnnnaK.",
    ".........KbccccccnnnaK.",
    "........KacnddcccnnnaK.",
    "........KbcnddcccnnnaaK",
    "........KbdnddcccnnnbaK",
    ".......KacdnddcccnnnbaK",
    ".......KadndddcccnnnbaK",
    "......KacdndddcccnnnnaK",
    "......KadndddccccnnnnaK",
    ".....KdddddddccccnnnnaK",
    "...KKddddddddccccnnnnaK",
    "..KbdddddddddccccnnnnaK",
    "..dddddddddddccccnnnnaK",
    ".dddddddddbbdccccnnnnaK",
    ".ddddddddbbbcccccnnnnaK",
    ".dddddddddbbcccccnnnnaK",
    ".ddddddddddccccccnnnnaK",
    ".ddddddddddcccccnnnnnaK",
    ".dddddddddccccccnnnnaK.",
    "ddddddddddccccccnnnnaK.",
    "ddddddddccccccccnnnnaK.",
    "ddddddccccccccccnnnnaK.",
    "ddddcccccccccccnnnnnaK.",
    "ddcccccccccccccnnnnbaK.",
    ".ccccccZcccccccnnnnbaK.",
    ".cccccZZZccccccnnnnaaK.",
    ".ccccZZZZZccccnnnnnaK..",
    ".cccccZZZcccccnnnnbaK..",
    "..cccccZccccccnnnnaaK..",
    "...ccccccccccnnnnbaK...",
    "...aaccccccccnnnbaaK...",
    "....aaccccccnnnbbaK....",
    ".....aabccccnnbbaK.....",
    "......aabbnnbbbaK......",
    ".......aaabbbaaK.......",
    ".........aaaaKK........",
    ".........KKKK.........."
  ] };
  const head = { x: 1, y: -31, rows: [
    ".........KKKKKKK.............",
    "......KKKddddddcKKK..........",
    ".....KddddnnnnnddccK.........",
    "....KdddnnWWWWnddddcK........",
    "...KddnnWWnnnnndddddcK.......",
    "..KdddnWnnnnnddddddddbK......",
    ".KddddnnnnnddddddddddbbK.....",
    ".KdddddddddddddddddddbbK.....",
    "KdddddddddddddddddddcbbaK....",
    "KddddddddddddddddddcccbaK....",
    "KcddddddbbdddddddccccccaK....",
    "KcddddddbbcccccccccnnncccKK..",
    "KcccddddbbcccccnnnnnnnnnccbK.",
    ".KcccccccbccccnnnnnQQnnnQnbK.",
    ".KbccccccbbccnnnnnnQQnnnQnbbK",
    "..KbcipppbbcnnnnnnnnnnnnnnnbK",
    "...KbppppbbnnnnQnnnnnnnnQnnbK",
    "....KbbbbbbcnnnnQQnnnnnnQnbbK",
    ".....KaaaabcnnnnnnQQQQQQnnbK.",
    "......KKKabccnnnnnnnnnnnnbbK.",
    ".........KKbbbbnnnnnnnnbbbK..",
    "...........KKbbbbbbbbbbbbK...",
    ".............KKbbbbbbbbKK....",
    "...............KKKKKKKK......"
  ] };
  const eye = { x: 10, y: -23, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KKKKK",
    "KbbbK",
    ".KKK."
  ] };
  const blink = { x: 10, y: -19, rows: [
    "KK..K",
    "KKKKK",
    ".KKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 76;
    const reach=pulse(t,3,21,26,53);
    const x=Math.round(reach*3), y=Math.round(reach*2);
    paint(far,1,1);
    paint(body);
    bend(neck,(_,v)=>Math.max(0,-v)*reach*.19);
    paint(head,x,y-2);
    paint(t>=19&&t<22?blink:eye,x,y-2);
    return canvas;
  };
})();
return brachiosaurus_iso;
},
function(){
const stegosaurus_iso = (() => {
  // ステゴサウルス　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", R: "#fa6131", M: "#8e2732",
    P: "#ff7f7d", G: "#ffb735", H: "#783b28", V: "#194139",
    N: "#277640", U: "#63bf46", L: "#c2e958", l: "#cef58a",
    T: "#288eee", F: "#fff2cf", I: "#ffda94", J: "#a64e29"
  };
  const legs = { x: -11, y: 2, rows: [
    ".KKKKKKKKK.........................",
    "KVVVVVVVVVK........................",
    "KVVVVVVVVVK........................",
    "KVVVVVVVVVK........................",
    "KVVVVVVVVVK........................",
    "KVVVVVVVVVK........................",
    "KVVVVVVVVVK............KKKKKKKKK...",
    "KVNNNVVVVVK...........KVVVVVVVVVK..",
    "KVNNNNNNVVK...........KVVVVVVVVVK..",
    "KVNNNNNNVVK...........KVVVVVVVVVK..",
    "KVNNNNNNNVK...........KVVVVVVVVVK..",
    "KVNNNNNNNVK...........KVVVVVVVVVK..",
    "KVNNNNNNNVVK..........KVVVVVVVVVK..",
    "KVNNNIINIIVK..........KVNNNVVVVVK..",
    "KVNNNIINIINVK.........KVNNNNNNVVK..",
    "KVNNNNNNNNVVK.........KVNNNNNNVVK..",
    "KVVNNNNNNVVVK.........KVNNNNNNNVK..",
    ".KVVVVVVVVVK..........KVNNNNNNNVK..",
    "..KKKKKKKKK...........KVNNNNNNNVVK.",
    "......................KVNNNIINIIVK.",
    "......................KVNNNIINIINVK",
    "......................KVNNNNNNNNVVK",
    "......................KVVNNNNNNVVVK",
    ".......................KVVVVVVVVVK.",
    "........................KKKKKKKKK.."
  ] };
  const plates = { x: -22, y: -28, rows: [
    "........................K........................",
    ".......................KMK.......................",
    "......................KMGMK......................",
    "...........K.........KMIGRK......................",
    "..........KMK......KKMGGGRMK.....................",
    ".........KMGMK....KMGGGGRRRMK....................",
    "........KMIGRMK..KMGGGGGRRRRK....................",
    "........KGGGRRMKKMGGGGGRRRRRMK....K..............",
    ".......KMGGGGRRKMGGGGGGRRRRRRMK..KMK.............",
    "......KMGGGGGRRKMGGGGGRRRRRRRMKKKMGMK............",
    ".....KMGGGGGGRRKMGGGGRRRRRRRRRKMGIGMK............",
    ".....KMGGGGGRRRKMRGGGRRRRRRRRKMGGGRRMK...........",
    ".....KMGGGGRRRRRKRGGRRRRRMRKKMGGGGRRMK...........",
    "...K.KMRGGGRRRRRKRGRRRRRRMKMGGGGGRRRRMK..........",
    "..KMK.KRGGRRRRRMKRRRRRRRMKMGGGGGRRRRRMK..........",
    "..KGMKKRGRRRRRRMKRRRRRRRRKMGGGGRRRRRRRMK..K......",
    ".KIGRRKRRRRRRRMRKRRRRRRRRKMGGGGRRRRRRRMKKKMK.....",
    ".KMGPRKRRRRRRRRRKMMRRRRRRRKRGGRRRRMRRRMKMMGK.....",
    "KMGPPPKRRRRRRRRRRKMMMMRRRRKRGGRRRRMRRKKMGIPMK....",
    "KMGPPPKMMRRRRRRRRKMMMMMMMMKRGRRRRMRKKMGGPPRMK....",
    "KMPPPRRKMMMMRRRRRKMMMMMMMMKRRRRRRRKMGGPPRRRRK....",
    "KMRPPRRKMMMMMMMMMKMMMMMMMMKRRRRRRKMGPPPRRMRRMK...",
    ".KRPRRRKMMMMMMMMMMKKKKKKKKKMMRRRRKMPPPRRRMRRMK...",
    ".KRRRRRKMMMMMMMMMMMMK......KMMMRRKMRPPRRMRRRMKK..",
    ".KMRRRRRKKKKKKKKKKKK.......KMMMMMMKRPRRRRRRKKMMK.",
    ".KMMMRRRRRMK...............KMMMMMMKRRRRRRKKMMGGK.",
    "..KMMMMMMMMK...............KMMMMMMKMRRRKKMGGGMPK.",
    "..KMMMMMMMMK................KKKKKKKMMMKMGGPPPMRMK",
    "..KMMMMMMMMK.......................KMMKMPPPRMRRMK",
    "...KKKKKKKK........................KMMMKRPRRRRRMK",
    "...................................KMMMKRPRRRRRMK",
    "....................................KKKKMRRRRRMMK",
    ".......................................KMMMRRRMMK",
    "........................................KMMMMMMK.",
    "........................................KMMMMMMK.",
    "........................................KMMMMMMK.",
    ".........................................KKKKKK.."
  ] };
  const tail = { x: -32, y: -14, rows: [
    "..K.......................",
    ".KFK......................",
    ".KFFK.....K...............",
    "..KFFKK..KIK..............",
    "..KFFFHK.KIHK.............",
    "...KFFFHKKIHK.......K.....",
    "...KFFFFHKIIHK....KKVK....",
    ".KKKHFFFHKIIHK...KVVVK....",
    "KNVKKFFFHHIIHHKKKVVVVK....",
    "KNULVHFFHHIIHHKVVVVNNVK...",
    ".KNULLHFHHIIHHVVUUNNNVK...",
    ".KNNUUHHHHHIHHUUUUNNNVK...",
    ".KNNUUULLHHHHHLUUUUNNVK...",
    ".KVNHHHHULLHHHUUUUUNNVK...",
    "..KNIIIHUUUUUUUUUUUNNVVK..",
    "..KIIIIUUHHUUUUUUUUNNVVK..",
    "..KIIIHNNFFFHUUUUUUUVVVK..",
    ".KIIIHINHFFFHUUUUUUUVVVK..",
    ".KIIKKVIFFFHNNNUUUUUVVVVK.",
    "KIKK..KHFFHHNNNNNNNNVVVVK.",
    ".K....KFFHHIINNNNNNNVVVVK.",
    ".....KHFHVVIIIINNNNNVVVVK.",
    ".....KFKKKKVVVIIIINNIVVVK.",
    "......K....KKVVVVVIIIVVVVK",
    ".............KKVVVVVVVVVVK",
    "...............KKKKKVVVVVK",
    "....................KKKKK."
  ] };
  const torso = { x: -21, y: -14, rows: [
    "................KKKKK...................",
    ".............KKKUUUUUKKKK...............",
    "...........KKUUULLLLLUUUUKKK............",
    ".........KKUULLLLLLLLLLLLUUUKK..........",
    ".......KKUULLLLllllLLLLLLLLUUUKK........",
    "......KULULLlllLLLLLLLLLLLLLUUUNK.......",
    ".....KULULllLLLLLLLLLLLLLLLLLLUUUK......",
    "....KULLllLLLLLLLLLLLLLLLLLLLLLLUNK.....",
    "...KULLLLLLLLLLLLLLLLLLLLLLLLLLLLUNK....",
    "..KULLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUNK...",
    "..KULULLLLLNNLLLLUUUUNNUUUUUUUUUUUUNK...",
    ".KUULULLLLNNNNUUUUUUNNNNUUUUUUUUUUUUNK..",
    ".KUULUUUULUNNUUNNUUUUNNUUUUUUUUUUUUUUK..",
    "KUUULUUUNNUUUUNNNNUUUUUUUUUUUUUUUUUUUUK.",
    "KUUUUUUNNNNUUUUNNUUNNUUUUUUUUUUUUUUUUUK.",
    "KUUULLLUNNUUUUUUUUUNNUUUUUUUUUUUUUUUUUK.",
    "KUULLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUK.",
    "KUUULLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KUULUUUUUUUUUVUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KUUULUUUUUUUUVNNNNNNUUUUNUUUUUUUUUUUVVVK",
    "KUUULUUUUUUUNVNNNNNNNNLLLNNUUUUUUVVVVVVK",
    "KNUUULUUUNNNNVNNNNNNNLLNNUUNUUVVVVVVVVK.",
    ".KUUUUUUNNNNVNNNNNNNLLNNNUUNUUUVVVVVKK..",
    ".KNNNUNNNNNNVIIIINNVLNNNNNUUNUUVVVVK....",
    ".KVNNUNNNVVVIIIIIIUVUUUNNNUUNUUIVVK.....",
    "KVVNVUVVVVVVIIIIIIUVUUUUUUUUNUVVVK......",
    "KVNNUUVVVNVVIIIIIIUVUUUUUUUUNUVVK.......",
    "KVNNUUUNNNVVVIIIIINVUUUUUUUNNVVK........",
    "KVNNUUUUNNNVVIIIIIIUUUUUUNNNVVK.........",
    "KVNNUUUUUUNITVVVVVVNNNUNNNNVVVK.........",
    "KVNNIINIITNIIVKKKKKVNNUNNNVVVK..........",
    "KVNIIINIIINIIVK..KVVNVUVVVVVVK..........",
    ".KVVIINIIINITK...KVNNUUVVVNVVK..........",
    "..KVVVVVVVVVVK...KVNNUUUNNNVVVK.........",
    "...KKKVVVVVKK....KVNNUUUUNNNVVK.........",
    "......KKKKK......KVNNUUUUUUNITVK........",
    ".................KVNNIINIITNIIVK........",
    ".................KVNIIINIIINIIVK........",
    "..................KVVIINIIINITK.........",
    "...................KVVVVVVVVVVK.........",
    "....................KKKVVVVVKK..........",
    ".......................KKKKK............"
  ] };
  const head = { x: 6, y: -2, rows: [
    "........KKKKKKKKK..........",
    "........VVLLLLUUUKKK.......",
    ".....UUULLLLLLLLLUUUK......",
    "UUUUUULLNLlllllLLLUUUK.....",
    "UUUUULNNllLLLLLLLLLLUUK....",
    "UUUUNNLLLLLLLLLLLLLLLUUK...",
    "UUUUNLLLLLLUUULLLLLUUUUK...",
    "UUUNUUULLUUUUUUUUUUUUUUNK..",
    "UUUUUUUUUUUUUUUUUUUUUUUNK..",
    "UNUUUUUUUUUUUUUUUUUUUUUNK..",
    "UNUUUUUUUUUUUUUUUUUUUUUNK..",
    "UUNUUUUUUUUUUUUUUUUUKNUNK..",
    ".UNUUUUUUUUUUUUUUUUUKNUKK..",
    "KVNUUUUPPPUUUUUUUIIIIUUVK..",
    ".KVNUUUPPPUUUUUIIIIIIIIIUK.",
    ".KVVNNUUUUUUIIIIIIIIIIIIUK.",
    "..KVVUNUUUIIIIIVIIIIIIIIIVK",
    "...KVVUUUUUIIIIVVIIIIIIVIVK",
    "....KKVNNUUIIIIIIVVVVVVIIVK",
    "......KVVVNNIIIIIIIIIIIIVVK",
    ".......KKVVVNIIIIIIIIIIVVK.",
    ".........KKVVVVIIIIIIIVVK..",
    "...........KKVVVVVVVVVVK...",
    ".............KKKVVVVKKK....",
    "................KKKK......."
  ] };
  const open = { x: 17, y: 5, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJJJK",
    ".KKK."
  ] };
  const shut = { x: 17, y: 8, rows: [
    "KK.KK",
    "KKKK.",
    ".KK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
    const t = frame % 66;
    const wag=Math.sin(t*Math.PI/33);
    paint(legs);
    paint(plates);
    each(tail,(x,y,c,i)=>dot(x,y-Math.round(wag*Math.max(0,17-i)*.25),c));
    paint(torso);
    paint(head);
    paint(t>=29&&t<32?shut:open);
    return canvas;
  };
})();
return stegosaurus_iso;
},
function(){
const pteranodon_iso = (() => {
  // プテラノドン　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", R: "#f33743",
    M: "#7a1536", P: "#ff7f7d", G: "#ffb735", Y: "#ffe673",
    O: "#cb7130", H: "#783b28", i: "#ffb198", T: "#e5964e",
    F: "#fff2cf", I: "#ffda94", J: "#a64e29", j: "#512535"
  };
  const backWing = { x: -14, y: -28, rows: [
    "................DD..............",
    "...............DTTDD............",
    "...............DDTTTDDD.........",
    "...............JJJTITTDDD.......",
    "................JJJTIITTDD......",
    "................JJJJOTIITHD.....",
    "...............DHJJJJOTTITHD....",
    "...............DHHJJJJOTTITOD...",
    "...............DHHJJJJJOTTITOD..",
    "..............DDHHHJJJJJOTTTTOD.",
    "..............DHHHHJJJJJJTTTTTD.",
    ".............DDHHHHJJJJJJOTTTTD.",
    "............DDHHHHHJJJJJJHHOOOOD",
    "...........DDHHHHHHJJHHHHJOOOOOD",
    "...........DDHHHHHHHHJJJJJOOOOOD",
    "..........DDHHHHHHHJJJJJJOOOOOJD",
    ".........DHHHHHHHHHJJJJJJOOOOODD",
    "........DHHHHHHHHHHJJJJJOOOOOJD.",
    "......DDHHHHHHHHHHHJJJJJOOOOODD.",
    ".....DHHHHHHHHHHHHHJJJJJOOOOJDD.",
    "...DDHHHHHHHHHHHHHHJJJJOOOOJDD..",
    ".DDHHHHHHHHHHHHHHHJJJJJOOOOJDD..",
    "DDHHHHHHHHHHHHHHHJJJJJOOOOJDD...",
    ".DDHHHHHHHHHHHHHJJJJJJOOJJHDD...",
    "..DDHHHHHHHHHHHJJJJJJJJJJHDD....",
    "...DDHHHHHHHHHJJJJJJJJJJHDDD....",
    "....DDHHHHHHHJJJJJJJJJJHDDD.....",
    ".....DDHHHHHJJJJJJJJJJHDDD......",
    "......DDHHHJJJJJJJJJJHHDDD......",
    ".......DDHHHHJJJJJJJHHDDD.......",
    "........DDHHHHHHHJJHHDDD........",
    ".........DDHHHHHHHHHDDD.........",
    "..........DDDDDHHHHDDDD.........",
    ".............DDDDDDDDD..........",
    "..................DDD..........."
  ] };
  const body = { x: -25, y: -12, rows: [
    "................................K.......",
    "...............................KOKK.....",
    "..............................KOOOOKK...",
    "....KKKKKKKKKKKKKKKKK........KOOOOOOOKK.",
    ".KKKHHHHHHjjjOOOOOOjjKKKK...KOOOOOOOOOOK",
    "KHHHHHHHOOOOOOOOOOOOOOOOOKKKOOOOOOOOOOOK",
    "KHTTTTTjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK",
    "KHHHHHjjjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK",
    ".KJJJJjjjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK",
    "..KKHHjjjOJJOOOOOOOOOOOOOOOOOOOJJJOOOOOK",
    "....KKjjjOOJJJJJOOOOOOOOOOOOJJJJJJJIIIIK",
    ".....KjjjIOOJJJJJJJJOOOOJJJJJJJJJJIIIIIK",
    ".....KjjjIOOOJJJJJJJJJJJJJJJJJJJJIIIIIIK",
    "......KjjjOOHHJJJJJJJJJJJJJJJJJJIIIIIIOK",
    "......KKHHHHJHHJJJJJJJJJJJJJJJJIIIIFIIOK",
    ".....KHHHHJJJJHHIIJJJJJJJJIIIIIIIFFFIIK.",
    "....KHHHJTTJJJJJHHIIIIIIIIIIIIIFFFFFIIjK",
    "...KHHJTTJJJJJJJJHHIIIIIIIIIIFFFFFFIIIjK",
    "...KJTIIJJJJJJJJHHHHIIIIIIIIFFFFFFFIIIjK",
    "..KHIIJJJJJJJJHHHHHIIIIIIIIIIFFFFFIIIIjK",
    ".KHJJJJJJJJJHHHHHIIIIIIIIIIIIIFFIIIIIIjK",
    "..KKHHHHHHHHHHHKjjjjIIIIIIIIIIIIIIIIIjjK",
    "....KKKKKKKKKKK.KKjjjjIIIIIIIIIIIIIIjjK.",
    "..................KKKjjjjjIIIIIIIIjjjK..",
    ".....................KKKjjjjjjjjjjjKK...",
    "........................KKKKKKKKKKK....."
  ] };
  const crest = { x: -16, y: -21, rows: [
    "...KKKKKKKKKKK..................",
    ".KKMMMMMMMMMMMKKKK..............",
    "KMMPPiiiiiiiPPPMMMKKKK..........",
    ".KMMRPPPPPPPiiiPPPRMMMKK........",
    "..KMMMRRRPPPPPPPPPPPPRMMKK......",
    "...KMMMRRRRRRRPPPPPPPPPRMMKK....",
    "....KMMMRRRRRRRRRRRRRRRRRRMMKK..",
    ".....KMMMMRRRRRRRRRRRRRRRRRRMMK.",
    "......KMMMMRRRRRRRRRRRRRRRRRRMMK",
    ".......KKMMMRRRRRRRRRRRRRRRRMMK.",
    ".........KMMMMRRRRRRRRRRRRRMMK..",
    "..........KKMMMMRRRRRRRRRRRMK...",
    "............KKMMMMRRRRRRRRMMK...",
    "..............KKMMMMRRRRRMMK....",
    "................KKMMMMRRMMK.....",
    "..................KKMMMMMK......",
    "....................KKMMK.......",
    "......................KK........"
  ] };
  const face = { x: -1, y: -17, rows: [
    "........KKKKKKK........",
    "......KKTTTTTTOKK......",
    ".....KTTIFFFFITOOK.....",
    "....KTIFFIIIIITTOOK....",
    "...KTIIIIIIIIITTOOOK...",
    "..KTTIIIIIIIITTTOOOJK..",
    ".KTTTIIIIIITTTTTOOOJHK.",
    ".KTTTTTTTTTTTTTTOOOJHK.",
    "KOTTTTTTTTTTTTTTOOOJHHK",
    "KTTTTTTTTTTTTTTOOOOJHHK",
    "KTTTTTTTTTTTTTOOOOOJHHK",
    "KOTTTTTTTTTTTTOOOOJJHHK",
    "KOTTTTTTTTTTOOOOOOJHHjK",
    "KOOTTTTTTTTFFFFFFFFFFjK",
    "KJOOOPPPPFFFFFFFFFFFFjK",
    ".KOOOPPPPFFFFFFFFFFFFFK",
    ".KJOOFFFFFFFFFFFFFFFFFK",
    "..KJFFFFFFFFFFFFFFFFFFK",
    "...KFIIFFFFFFFFFFFFFFK.",
    "....KFIIIFFFFFFFFFFFK..",
    "....KFIIIIIFFFFIIIFK...",
    ".....KFIIIIIIIIIIKK....",
    "......KIIIIIIIIFK......",
    ".......KKIIIIKKK.......",
    ".........KKKK.........."
  ] };
  const beak = { x: 10, y: -9, rows: [
    "........K..............",
    ".......KGK.............",
    "......KGYGKK...........",
    ".....KHYFYYOK..........",
    "....KHGYYFYYOK.........",
    "....KGYYYYFYGOK........",
    "...KGGYYYYYFYGOK.......",
    "..KHGYYHHYYYYYOK.......",
    ".KHGGGGGGGYYYYYOK......",
    ".KOOGGGGGGGYYYYGHK.....",
    ".KHOOOGGGGGGGYYYOK.....",
    "KHIIOOOOGGGGGGYYYOK....",
    "KHHIIIOOOGGGGGGYYYHK...",
    ".KHIIIIIOOOGGGGGGYOK...",
    "..KHIIIIIIOOOGGGGGYOK..",
    "...KHHIIIIIIOOOGGGGGHK.",
    "....KKHHIIIIIIIOOGGGOK.",
    "......KKKHHIIIIIIOOGGHK",
    ".........KKHHIIIIIIIOOK",
    "...........KKKHHHHHHHHK",
    "..............KKKKKKKK."
  ] };
  const frontWing = { x: -30, y: -14, rows: [
    ".............jjjjj................",
    "...........jjOTTTTTj..............",
    ".........jjOTIIIIIITjj............",
    ".......jjOIIIIIIIIIITjj...........",
    ".....jjOTIIIIIIIIIIIITjj..........",
    "....jjOIIIIIIIITTTIIIITj..........",
    "...jjTIIIITTTTTOOOTTIIITj.........",
    "...jTIITTTOOOOOHHOOTTTIIOj........",
    "..jTTTOOOOOHHHHjJHOOTTTTIOj.......",
    ".jHOOOOJHHHJJJJJjHOOOTTTTTO.......",
    "jHOOOHHHJJJJJHHHjJHOOOTTTTTO......",
    "jOOHHHHHHHHHHHHHHjHOOOOTTTTTO.....",
    "jjHHHHHHHHHHHHHHHjJHOOOTTTTTTj....",
    ".jHHHHHHjjjjHHHHHHjHJOOOTTTTTOj...",
    ".jHHjjjj...jjjjHHHjJHOOOOTTTTTOj..",
    ".jjj..........jHHHHjHJOOOOTTTTTO..",
    "..............jjHHHjJHJOOOOTTTTOj.",
    "...............jHHHHjJHOOOOOTTTTOj",
    "................jHHHjJHJOOOOOOOOjj",
    "................jHHHHHHHJJOOOOOjjj",
    ".................jHHHHHHHJJJOOHjjj",
    "..................jjHHHHHHHHHHjjj.",
    "...................jjjHHHHjjjjj...",
    ".....................jjjjjjjj.....",
    "......................jjjj........"
  ] };
  const open = { x: 9, y: -10, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJJJK",
    ".KKK."
  ] };
  const blink = { x: 8, y: -6, rows: [
    "KKKKKK",
    "KKKKKK"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 44, 1, 1);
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
    const t = frame % 32;
    const flap = (1-Math.cos(t*Math.PI/16))/2;
    const height = Math.round(-3*flap);
    turn(backWing,2,1,(.27+.17*flap)*180/Math.PI,-1,height-5,true);
    paint(body,0,height);
    paint(crest,0,height-1);
    paint(face,0,height);
    paint(t>=21&&t<23?blink:open,0,height);
    paint(beak,0,height);
    turn(frontWing,-3,4,(.065-1.44*flap)*180/Math.PI,0,height,true);
    return canvas;
  };
})();
return pteranodon_iso;
},
function(){
const ankylosaurus_iso = (() => {
  // アンキロサウルス　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#3b2335", W: "#fffef6", P: "#ff7f7d",
    O: "#c57135", H: "#773431", T: "#e9ac4a", F: "#fff2cf",
    I: "#ffdc85", J: "#a75133", j: "#592639"
  };
  const feet = { x: -12, y: 0, rows: [
    ".KKKKKKKKKK..........................",
    "KjjjjjjjjjjK.........................",
    "KjjjjjjjjjjK.........................",
    "KjHHHHHHHHjK.........................",
    "KjHHHHHHHHjK.........................",
    "KjHHHHHHHHjK.........................",
    "KjHHHHHHHHjK...........KKKKKKKKKK....",
    "KjjHHHHHHHjjK.........KjjjjjjjjjjK...",
    ".KjHHHHHHHHjK.........KjjjjjjjjjjK...",
    ".KjHHHHHHHHjK.........KjHHHHHHHHjK...",
    ".KjHHHHHHHHjK.........KjHHHHHHHHjK...",
    ".KjHHHHHHHHjK.........KjHHHHHHHHjK...",
    ".KjHHHHHHHHjK.........KjHHHHHHHHjK...",
    ".KjHHHHHHHHjK.........KjjHHHHHHHjjK..",
    ".KjjHHIIHIIHjK.........KjHHHHHHHHjK..",
    ".KjjHHIIHIIHHjK........KjHHHHHHHHjK..",
    "..KjHHHHHHHHHjK........KjHHHHHHHHjK..",
    "..KjHHHHHHHHjK.........KjHHHHHHHHjK..",
    "..KjjjjjjjjjjK.........KjHHHHHHHHjK..",
    "...KKKjjjjjKK..........KjHHHHHHHHjK..",
    "......KKKKK............KjjHHIIHIIHjK.",
    ".......................KjjHHIIHIIHHjK",
    "........................KjHHHHHHHHHjK",
    "........................KjHHHHHHHHjK.",
    "........................KjjjjjjjjjjK.",
    ".........................KKKjjjjjKK..",
    "............................KKKKK...."
  ] };
  const tail = { x: -34, y: -15, rows: [
    "......KKKKK................",
    ".....KJJJHHK...............",
    "...KKOOOOJJHKK.............",
    "..KOOTTTOOOJHjK............",
    ".KOTIIITTTOOHjK............",
    ".KOIIIIITTOOHjjK...........",
    "KJOTIIITTTOOHjjK...........",
    "KjOOOTTTOOOOHDjK.....KKK...",
    "KjjOOOOOOOOjJDjDKKKKKHHHK..",
    "KjjOOOOOOOjjJjDDKHHHHHHHK..",
    "KjjjjOOOjjjjDJDDOOOOOOOOK..",
    ".KjjjjjjjjjDjJDTTTTTTTOOK..",
    ".KjjjjjjjjjjjJDIIITTTTOOHK.",
    ".KjjjjjjjjjjJDDTTTTTTTOOHK.",
    "..KjjjjjjjjDJDTTTTTTTTTOHK.",
    "..KDjjjjjDDJDDTTTTTTTTTOOK.",
    "...KKDDDDDDDOOTTTTTTTTTOOK.",
    ".....KDDDDDOOOOOOOOOOOOOOK.",
    "......KKKKKHHOOOOOOOOOOOOHK",
    "...........KHHHOOOOOOOOOOHK",
    "............KKHHHOOOOOHHHHK",
    "..............KKHHHHHHHHHHK",
    "................KKHHHHHKKK.",
    "..................KKKKK...."
  ] };
  const body = { x: -23, y: -14, rows: [
    "................KKKKKKKKKKK...............",
    ".............KKKTTTTTTTTOOOKKK............",
    "..........KKKTTTTTTTTTTTTTTOOOKKK.........",
    ".........KTTTTTTTTTTTTTTTTTTOOOOOK........",
    ".......KKTTTTTTTTTTTTTTTTTTTTOOOOOKK......",
    "......KTTTTTTTTTTTTTTTTTTTTTTOOOOOOJK.....",
    ".....KTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJK....",
    "....KTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOJK...",
    "...KTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJHK..",
    "..KOTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJJjK.",
    "..KTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJJHK.",
    ".KOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOJJHjK",
    ".KOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJHjK",
    ".KOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJHjK",
    ".KOTTTTTOOTTTTTTTTTTTTTTTTTTTTTTTTOOJJHHjK",
    ".KOTTTTTTTOTTTTTTTTTTTTTTTTTTTTTTTTTJJHjjK",
    ".KOTTTTTTTOOTTTTTTTTTTTTTTTTTTTTTTTTTHHjjK",
    ".KTTTTTTTTOOJTTTTTTTTTTTTTTTTTTTTTTTTHjjjK",
    ".KTTTTTTTOOOJTTTTTTTTTTTTTTTTTTTTTTTHHjjjK",
    "KOTTTTTTTOOOJJTTTTTTTTTTTTTTTTTTTTTTHjjjjK",
    "KOTTTTTTOOOOJHTTTTTTTTTTTOOTTTTTTTTTjjjjK.",
    "KOOTTTOOOOOJJHTTTTTTTTTTTTTOTTTTTTTTjjjjK.",
    ".KOOOTOOOOJJJHTIIIIITTTTTTTOOTTTTTTjjjjK..",
    ".KOOOTOOOJJJHIIIIIITTTTTTTTOOJTTTTTjjjK...",
    ".KHJTOJJJJJHHIIIIIITTTTTTTOOOJTTTjjjjK....",
    "KHHOTJJJJHHHIIIIIIOTTTTTTTOOOJJjjjjjK.....",
    "KHHOIHHHHHOHIIIIIIOTTTTTTOOOOJHjjjKK......",
    "KHHOTTTTTOOOHIIIIIOOTTTOOOOOJJHjjK........",
    "KHHOTTTTOTOOIjjjIIIOOOTOOOOJJJHKK.........",
    "KHHOIIOIIIOFFHKKjjjOOOTOOOJJJHK...........",
    "KHHIIFOIFFOFFHK.KKKHJTOJJJJJHHK...........",
    "KHHOIIOIIFOIIHK..KHHOTJJJJHHHK............",
    ".KHHHHHHHHHHHK...KHHOIHHHHHOHK............",
    "..KKHHHHHHHKK....KHHOTTTTTOOOHK...........",
    "....KKKKKKK......KHHOTTTTOTOOIK...........",
    ".................KHHOIIOIIIOFFHK..........",
    ".................KHHIIFOIFFOFFHK..........",
    ".................KHHOIIOIIFOIIHK..........",
    "..................KHHHHHHHHHHHK...........",
    "...................KKHHHHHHHKK............",
    ".....................KKKKKKK.............."
  ] };
  const plates = { x: -24, y: -23, rows: [
    ".................KKKKKKK.....................",
    "................KjjjjjjjK....................",
    "...............KjJOOJOJHjK...................",
    "..............KjOOITOOJJHjKKKKKKK............",
    "........KKKKKKKjOOTTOOJJHjjjjjjjjK...........",
    ".......KjjjjjjjJJOOOOOJJJjJOOJOJHjK..........",
    "......KjJOOJOJHjOJJJJJJJjOOITOOJJHjK.........",
    ".....KjOOITOOJJHjJJJJJJHjOOTTOOJJHjK.........",
    ".....KjOOTTOOJJHjjjjjjjjJJOOOOOJJJDjK........",
    "....KjIjOOOOOJJJjOOOJOJJjOJJJJJJJjDjKKKKK....",
    "....KjIIjJJJJJJjOOOOOOJJJjJJJJJJHjjjjjjjjK...",
    "...KjTIIHjJJJJjOOOITOOOJJHjJJJHHjjJOOJOJHjK..",
    "...KjTIITjjJHjJOOOTTOOOJJHjjjjjjjOOITOOJJHjK.",
    "..KHjTIIITHHjjJJOOOOOOOJJjJOOJOJHjOTTOOJJHjK.",
    "..KjTTTIIIHjjjjjjOOOOOJJjOOITOOJJHjOOOOJJJDjK",
    ".KjTjHTIIIHjjJOJHjJJJJJJjOOTTOOJJHjJJJJJJjDjK",
    "KjOJJjHTTTHjTOOJJHjJJJJjJJOOOOOJJJDjJJJJHjDjK",
    "KjJOJJjHTTTjTOOJJHjHJHjjJOJJJJJJJjDjJJHHjDjK.",
    "KjJJJJJHHjjjOOOJJJDjjjjjjjJJJJJJHjDjHHjDDDjK.",
    ".KjHJHjjjjJJJJJJJjjJOOJOJHjJJJHHjDjDDDDDDjK..",
    "..KjjjIHIIHTjjjJHjOOITOOJJHjjjjjjjjjjjjjjK...",
    "..KjjjjTIIIITHjjjjjjjjOOJJHjJOOJOJHjDDDDK....",
    "...KjHjTTIIIITHjjJjIHjOOJJjOOITOOJJHjDDK.....",
    "...KjjjjTIIIIIITjJjTIIjJJJjOOTTOOJJHjDDK.....",
    "....KjjjjTTTTTTHjJjIIIHjJjJJOOOOOJJJDjK......",
    ".....KKjjjHTHTTjjjjTIITjjjJOJJJJJJJjDjK......",
    ".......KDjjjjjHjjjjTIIITHjJJJJJJJJHjDjK......",
    "........KKDDDjjjjjTTTIIIHjjJJJJJHHjDjK.......",
    "..........KKDDDDDDjHTIIIHjjjHHHHjDDDjK.......",
    "............KKKKDDDjHTTTHjDjDDDDDDDjK........",
    "................KKKKjHTTTjKKjjjjjjjK.........",
    "....................KHHjjjK.KKKKKKK..........",
    "....................KjjKKK...................",
    ".....................KK......................"
  ] };
  const head = { x: 0, y: -9, rows: [
    "..........KKKKKKK................",
    ".........KjjjjjjjK...............",
    "........KjOOOOOOJjKKKKKK.........",
    ".......KjOOOOOOOJJjjjjjjKK.......",
    "......KjOOITTOOOJJHjOOJJjjK......",
    ".KK..KjJOOTTTOOOOJHDjOOJJHjK.....",
    "KHHKKKjOOOOOOOOOJJHDjTOOOJjjK....",
    ".KTIHHjJOOOOOOOJJJHDjOOOOOHjK....",
    ".KHTIIjJOOOOOJJJJHjDjOOOOJHDjK...",
    "..KTTTjHJJJJJJJJHjDDjJJJJHjDjK...",
    "..KHTTTjHJJJJJHHjDDjJJJJHjDDjK...",
    "...KHTTTjHHHHHjDDDjJJJJHjjDjHK...",
    "...KHHTTTjDDDDDDDjHHHHHjDDDjJK...",
    "....KHTTTTjjjjjjjDjjjjDDDDjJJHK..",
    "....KHHTTTTTHHHTTjjDDDDDjjTOJHK..",
    "...KOTHHTTHHHHTTTTTjjjjjTTTTJHjK.",
    "...KOTHHHHHHHTTTTTTTTTTTTTTTTHjK.",
    "...KOTTHHHHHTTTTTTTTTTTTTTTTTOjK.",
    "..KKOOHHHHHTTTTTTTTTTTTTTTTTTTOK.",
    ".KIIIIIIHHTTTTTTTTTTTTIIHHIIHHOK.",
    "..KIIIIIIHTTTTTTTTTTTIIIHjIIHjIOK",
    "...KHIIIIIHTPPPPTTTIIIIIIIIIIIIOK",
    "....KHHIIIITPPPPTIIIIIIIIIIIIIIIK",
    ".....KHHHHHHTIIIIIIIIIIIIIIIIIIIK",
    "......KHHHHHIIIIIIIHIIIIIIIIIIHOK",
    ".......KHOOIIIIIIIIIHHIIIIIIIHIK.",
    "........KjHOOIIIIIIIIIHHHHHHHIK..",
    ".........KKjOOOIIIIIIIIIIIIIKK...",
    "...........KKjOOOIIIIIIOOOOK.....",
    ".............KKKKKOOOOOKKKK......",
    "..................KKKKK.........."
  ] };
  const open = { x: 16, y: 6, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJJJK",
    ".KKK."
  ] };
  const blink = { x: 16, y: 10, rows: [
    "KKKKKK",
    "KKKKKK"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const swing=pulse(t,2,17,20,36)-.29*pulse(t,34,41,43,51);
    paint(feet);
    each(tail,(x,y,c)=>{
      const amount=Math.max(0,Math.min(1,(-14-x)/8));
      dot(x+2,y+2-Math.round(9*swing*amount),c);
    });
    paint(body,3,0);
    paint(plates,3,0);
    paint(head);
    paint(t>=38&&t<41?blink:open);
    return canvas;
  };
})();
return ankylosaurus_iso;
},
function(){
const velociraptor_iso = (() => {
  // ヴェロキラプトル　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", B: "#3d5078", S: "#698db0",
    A: "#94d9e7", C: "#c5ffff", W: "#fffef6", P: "#ff7f7d",
    O: "#cb7130", a: "#262441", i: "#ffb198", T: "#e5964e",
    F: "#fff2cf", I: "#ffda94"
  };
  const farLeg = { x: 1, y: 0, rows: [
    ".KK..................",
    "KaaKKK...............",
    "KaaaaaKK.............",
    "KaaaaaaaK............",
    "KaaBaaaaaK...........",
    "KaaBBBaaaK...........",
    "KaaBBBBBaaK..........",
    ".KaBBBBBBaK..........",
    ".KaBBBBBBaaK.........",
    ".KaBBBBBBaaK.........",
    ".KaaBBBBBBaaK........",
    ".KaaBBBBBBaaK........",
    ".KaaBBBBBBaaK........",
    ".KaaBBBBBaaK.........",
    ".KaaBBBBaaaK.........",
    ".KaaBBaaaaK..........",
    ".KaaBSBaKK...........",
    "..KaaBSaaK...........",
    "..KaaBSBaK...........",
    "...KaaBSBaK..........",
    "...KaaBBSaaK.........",
    "....KaaBBSaKKK.......",
    "....KaaaBSBaaaKKK....",
    ".....KaaBBSSaaaaaK...",
    ".....KaaaBBBSTTBIIK..",
    "......KaaBBBTTTBIIIK.",
    "......KaaaBBBTTBIIaaK",
    ".......KaaaaaaaaaaaK.",
    "........KKaaaaaaaaK..",
    "..........KKKKKKKK..."
  ] };
  const body = { x: -32, y: -16, rows: [
    ".....................................K..........",
    "....................................KaKK........",
    "...................................KaaaaK.......",
    "..................................KaaBaaaK......",
    ".................................KaaBBBSaaKK....",
    ".................................KaaBBSSSaaaK...",
    "................................KaaBBSAAASBaaK..",
    ".............................KKKaaaBBASSSSSBaK..",
    "........................KKKKKaaaaaBBSASSSSFBaK..",
    "......................KKaaaaaaaaaaBSASSSSSFFaaK.",
    ".KKK...............KKKaaaaAAAAAAAASSASSSSSFFBaK.",
    "KaaaKKKK.........KKaaaaAAAAAAAAAASSASSSSSFFFFaK.",
    ".KBSSaaaKKKKKKKKKaaaAAAAAAAAAAAASSSSSSSSSFFFFaK.",
    ".KaBSAAAAaaaaaaaAAAAAAAAAAAAAAASSSSSSSSISFFFFFK.",
    "..KaBSSAAAAAAAAAAAAAAAAAAAAAADDDSSSSSSSSIFFFFFK.",
    "..KaaBBSSAADDAAAADDAAADDAASSSDDDSSSSSSSSIFFFFFaK",
    "...KaBBBSSSSDDAADDDAAADDDSSSSSDDSSSSSSSSFIIIIFaK",
    "...KaaBBBSSSDDDSDDDDSSSDDDSSSSSDSSSSSSSSFFFFFFaK",
    "....KaaBBBBSSDDSSDDSDSSSDDSSSSSDSSSSSSSSFFFFFFaK",
    ".....KaaBBBBBBBSSSDSSSSSSDSSSSSSSSSSSSSFFFFFFFK.",
    "......KKaaaBBBBBBBBBSSSSSSSSSSSSSSSSSSFFFFFFFFK.",
    "........KKaaaaaBBBBBBSSSSSSSSSSSSSSSSSFFFFFFFaK.",
    "..........KKKKaaaBBBBBBSSSSSSSSSSSSSSFFFFFFFFaK.",
    "..............KKaaaBBBBBBBSSSSSSSSSSFFFFIFFFaK..",
    "................KaaaaBBBBBBBBBBBSSSFFFIIFFFaaK..",
    ".................KKaaaaBBBBBBBBBBBFFIIFFFFFaK...",
    "...................KaaaaaBBBBBBBFFFIFFFFFFaK....",
    "....................KKaaaaaBBBBFFIIFFFFFFKK.....",
    "......................KKaaaaaBFIIFFFFFFaK.......",
    "........................KKaaaaaaaFFFFaaK........",
    "..........................KKaaaaaaaaaKK.........",
    "............................KKKKKKKKK..........."
  ] };
  const leg = { x: -18, y: -1, rows: [
    ".......KKKKK...............",
    ".....KKSSSSSKK.............",
    "....KAAAAAASSSK............",
    "...KAAAAAAASSSSK...........",
    "..KAAAACCCASSSSSK..........",
    "..KAACCAAAAASSSSK..........",
    ".KSAAAAAAAAASSSSBK.........",
    ".KSAAAAAAASSSSSSBK.........",
    ".KSAAAAAASSSSSSSBK.........",
    ".KSBAAAASSSSSSSBBK.........",
    ".KSSBBSSSSSSSSSBBK.........",
    ".KSSSSBSSSSSSSBBaK.........",
    ".KSSSSSBSSSSSSBBaK.........",
    "..KSSSSSSSSSBBBaaK.........",
    "..KBSSSSSSSBBBaaK..........",
    "...KBBSSBBBBBaaaK..........",
    "..KaSBBBBBBaaaaKKKKKK......",
    ".KaBAASaaaaaaaKKKKKKKKK....",
    "KaBASSSBBBaaaKKKDSSSDKKK...",
    "KaBSSSBBBaaaKKDSAAAASSDKK..",
    "KaBSSBBaaaKKKDSACSSSAASDKK.",
    "KaaSSSBBaKKKDACCSSSSSSSDKK.",
    ".KaBSSBBaaKDACSSSDDDDDSSDKK",
    ".KaaSSSBBKDSASSSSDKKKDDDDKK",
    "..KaBSSSBKDASSSSDDKKKKKDDKK",
    "..KaaBSSKDSASSSDDKK..KKKKK.",
    "...KaaBSKDASSSDDKK.....KK..",
    "....KaBKDSSSSSDDKK.........",
    "....KaaKDDDSSDDKaKK........",
    ".....KaBKKKDDDDKIaaK.......",
    ".....KaaBBIKKKKIIIBaK......",
    "......KaaBIIIBIIIBBaaK.....",
    ".......KaaaBBBBBBBBaaK.....",
    "........KKaaaaaaaaaaK......",
    "..........KKKKKKKKKK......."
  ] };
  const head = { x: -7, y: -28, rows: [
    "........KK...........................",
    ".......KaaKKK........................",
    "........KaBBaKK......................",
    "........KaaBBBaKK....................",
    "...KKKK..KaBASBBaKK..................",
    "..KaaaaKKKaaSAASSBaKK................",
    "...KBBBaaaaaBSSAAAABaKK..............",
    "....KBSBBBBaaaaSSSSSBaaK.............",
    "....KaBSSBBSBBSaaaAASBaaK............",
    "...KKKaBBSSBBSAAACCAASSaaK...........",
    ".KKaaaaaaAAAABBACCCCCCASaaK..........",
    "KaaaAAACCCCCCCCCCCCCCCCASaK..........",
    ".KaBSSAACCCCCCCCCCCAAAAAASaK.........",
    "..KaBBSSACCCCCCAAAAAAAAAAAAaKK.......",
    "...KaBBBBSSCCAAAAAAAAAAAAAAAaaKK.....",
    "....KaBBBBSSAAAAAAAAAAAAAAAAAAaaKK...",
    "....KaaaBBSSAASSSSSSSAAAAAAAAAAaaaK..",
    "....KaaaaBBAASSSSSSSSSSAAAAASDDaaDaK.",
    ".....KaaaBBAiPPPSSSSSSSSSSSSSDDSBDaK.",
    ".....KaaaBBBPPPPSSSSSSSSSSSSSSSSSSaaK",
    ".....KaaBBBBSSSSSSSDSSSSSSSSSSSSSSIDK",
    ".....KaaBBBSSSSSSSSIDDIIIIIIIIIIIIDIK",
    "......KaaBBSSSSIIIIIIIDDWWWIIIIDDDIaK",
    "......KaaBBSIIIIIIIIIIIIWWWDDDDIIIIK.",
    ".......KaaBBIIIIIIIIIIIIIWIIIIIIIaaK.",
    ".......KaaBBBIIIIIIIIIIIIWIIIIIaaKK..",
    "........KaaBBIIIIIIIaaaaaaaaaKKKK....",
    ".........KKaaIIaKKKKKKKKKKKKK........",
    "...........KKaKK.....................",
    ".............K......................."
  ] };
  const open = { x: 10, y: -16, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KKKKK",
    "KOOOK",
    ".KKK."
  ] };
  const blink = { x: 10, y: -13, rows: [
    "KK..K",
    "KKKK.",
    ".KKK."
  ] };
  const arm = { x: -1, y: 0, rows: [
    ".......A................",
    ".....AAAA...............",
    "....aAAAAA..............",
    "....SAAAAAA.............",
    "...aSAAAAAA.............",
    "...SAAAAAAAA...SSS......",
    "...SASAAAAAAASSSSSSa....",
    "..SASSSSBBBSSSSSSSSSII..",
    "..ASSSSBABBSSSSBIISBIIF.",
    ".SSSSBAASSSSSBBBIIIBaII.",
    ".SSBBABSBBBBBaaaaIFaaaIa",
    "SBBBBBSBBBBaa...aaIaaaaa",
    "BB..BSBBBa.......aa...a.",
    "....BBBa..........a.....",
    "...BBa..................",
    "...B...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
    const t = frame % 52;
    const lean=pulse(t,3,17,20,36);
    const fold=pulse(t,9,20,26,44);
    paint(farLeg);
    paint(body);
    paint(leg);
    const x=Math.round(3*lean), y=Math.round(2*lean);
    paint(head,x,y);
    paint(t>=19&&t<22?blink:open,x,y);
    turn(arm,5,1,.47*fold*180/Math.PI,-Math.round(fold*2),0,true);
    return canvas;
  };
})();
return velociraptor_iso;
},
function(){
const plesiosaurus_iso = (() => {
  // プレシオサウルス　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#30275d", A: "#b7c7e0", C: "#dfeefa",
    W: "#fffef6", a: "#29224b", c: "#198be8", i: "#adaaff",
    h: "#7674e5", g: "#5345a4", u: "#ffced5"
  };
  const farHind = { x: -18, y: -16, rows: [
    "DDD..........",
    "DDDDD........",
    "DDDDDD.......",
    "DghDDDDD.....",
    "DgghggDDD....",
    "DDgghggDDD...",
    "DDgghggDDD...",
    "DDggghggDDD..",
    ".DDggghggDD..",
    ".DDggghggDDD.",
    ".DDgggghggDD.",
    ".DDDggghggDD.",
    "..DDggggggDD.",
    "..DDggggggDD.",
    "..DDgggggggD.",
    "..DDgggggggDD",
    ".DDDgggggggDD",
    ".DDggggggggDD",
    ".DDggggggggDD",
    ".DDgggggggDDD",
    "DDDggggggDDD.",
    "DDDgggggDDDD.",
    "..DDDDDDDDD..",
    ".....DDDDDD..",
    "........DD..."
  ] };
  const farFore = { x: -14, y: -21, rows: [
    ".DD..................",
    ".DDDD................",
    "DggDDDD..............",
    "DDghggDDD............",
    ".DgghhggDD...........",
    ".DDghghhgDD..........",
    "..DgghghhgDD.........",
    "..DDgghghhgDD........",
    "...DgghghhhgDD.......",
    "...DDgghghhggDD......",
    "...DDggghghhggDD.....",
    "....DggghghhhggDD....",
    "....DDggghghhhgDD....",
    "....DDggggghhhggDD...",
    "....DDggggghhhhgDD...",
    ".....DgggggghhhggDD..",
    ".....DgggggggghhgDD..",
    ".....DDgggggggghggDD.",
    ".....DDgggggggggggDD.",
    ".....DDggggggggggggD.",
    ".....DDggggggggggggD.",
    "......DggggggggggggDD",
    "......DDgggggggggggDD",
    "......DDggggggggggggD",
    "......DDggggggggggggD",
    "......DDDgggggggggggD",
    "........DDDggggggggD.",
    "..........DDDgggggDD.",
    "............DDDggDD..",
    "..............DDDDD..",
    "................DD..."
  ] };
  const body = { x: -30, y: -7, rows: [
    ".................KKK.......................",
    ".KKKK.......KKKKKgggKKKKKK.................",
    "KgaaaKK...KKghhhhhhhhhhhhhKKK..............",
    "KghgaaaKKKghhhhhhiiiiiiiiihhhKKK...........",
    ".KghggaaaghhhhiiiiiiiiiiiiiiiihhKK.........",
    ".KghhhggghhhiiiiiiWWWWWWiiiiiiiihhK........",
    ".KgghhhhghhhiiiWWWiiiiiiiiiiiiiiihhK.......",
    ".KaChhhDghhhiiiiiiiiiiiiiiiiiiiiihhhKK.....",
    "..KgChhDghhhiiiiiiiiiiiiiiiiiiiiihhhhhK....",
    "..KaChhDghhhhiiggiiiigiiiiiiiiiiihhhhhgK...",
    "..KaaChAgghhhhggggiigggiiiiiiiihhhhhhhhK...",
    "...KaCCACgghghhgghhiigiiiiiihhhhhhhhhhhhK..",
    "....KaCDCCgggghhhhhghhhhhhhhhhhhhhhhhhhhgK.",
    ".....KaDACggghhhhhggghhhhhhhhhhhhhhhhhhhgK.",
    "......KaACCggghhhhhghhhhhhhhhhhhhhhhhhhhgK.",
    ".......KDACCCgghhhhhhhhhhhhhhhhhhhhhhhhhgDK",
    "........KDACCCggghhhhhhhhhhhhhhhhhhhhhhggDK",
    ".........KAACCCCgggghhhhhhhhhhhhhhhhhhgggDK",
    "..........KAACCCCgggggghhhhhhhhhhhhhggggCDK",
    "...........KDACCCCCCgggggggggggggggggggCCAK",
    "............KDAACCCCCCCggggggggggggggCCCCAK",
    ".............KDDAACCCCCCCCCCCgggCCCCCCCCADK",
    "..............KKDAAACCCCCCCCCCCCCCCCCCCAAK.",
    "................KKDDAAACCCCCCCCCCCCCCCAAK..",
    "..................KKKDAAAAACCCCCCCAAAAKK...",
    ".....................KKKDDAAAAAAAAAAKK.....",
    "........................KKKKKKKKKKKK......."
  ] };
  const neck = { x: -9, y: -22, rows: [
    "..................KKKK.....",
    "..............KKKKaaaaK....",
    ".............KaaaaaaaaaKK..",
    "............KaaggaaaaaaaaK.",
    "...........KaagghggggaaaaaK",
    "..........KaagghhhhgggggaK.",
    ".........KaaahhhhhhhhggaaK.",
    ".........KaahhhhhhhhggaaK..",
    ".........aahhiiihhhggAaK...",
    ".........aahiiCihhggAaK....",
    ".........ahhiCihhggAAaK....",
    ".........ahiCiihgggAaK.....",
    ".........ahiCihgggAAK......",
    ".........hiCiihgggAaK......",
    ".........hiCihhggAAaK......",
    ".........hiiihhhgCAaaK.....",
    ".........hiiihhhgCAAaK.....",
    ".........giiiihhgCCAaK.....",
    "........AgiiiihhggCAaK.....",
    "........AgiiiihhggCAaK.....",
    "........CCiiiihhggCAaaK....",
    ".......ACCihiiihhgCCAaK....",
    ".......CCihiiiihhggCAaK....",
    "iiiiiiiiiihiiiihhggCAaaK...",
    "..iihhhhhhiiiiihhggCCAaK...",
    "...hiiiiiiiiiihhhhgCCAaK...",
    "hhhhhhiiiiiiiihhhhgCCAaK...",
    "hhhhhhhhiiiiihhhhhgCCAAaK..",
    ".hhhhhhhhhhiihhhhhgCCCAaK..",
    ".hhhhhgghhhhhhhhhhgCCCAaK..",
    ".hhhhgggghhgghhhhhgCCCAaK..",
    "..hhhhgghhhgghhhhggCCCAaK..",
    "..hhghhhhhhhhhhhhggCCCaK...",
    ".ChhhhhhhhhhhhhhhgCCCAaK...",
    ".AghhhhhhhhhhhhhggCCCAaK...",
    "..ChhhhhhhhhhhgggCCCCaK....",
    "..AgggghhhhhggggCCCCAaK....",
    "...gggggggggggCCCCCAaK.....",
    "....CCCCCCCCCCCCCAAaaK.....",
    "....ACCCCCCCCCCCAAaaK......",
    ".....AAAAAAAAAAAaaaK.......",
    ".........AAAAAaaaKK........",
    ".........KaaaaaKK..........",
    "..........KKKKK............"
  ] };
  const face = { x: 1, y: -29, rows: [
    ".........KKKKKKK..............",
    "......KKKiiihhhhKKK...........",
    "....KKiiiiiiiiiiiiiKK.........",
    "...KhiiiiWWWWWiiiiiiiK........",
    "..KiiiiWWiiiiiiiiiiiigK.......",
    ".KhiiiWiiiiiiiiiiiiiiggK......",
    ".KiiiiiiiiiiiiiiiiiighgK......",
    "KhiiiiiiiiiiiiiiiiihhhgDK.....",
    "KhiihhiiiiiiiiiihhhhhhhhgKK...",
    "KhhihhhhhhhhhhhhhhhhhhhhhhgK..",
    "KhhhhhhhhhhhhhhhhhhhhhhhhhhgK.",
    "KhhhhhhhhhhhhhhhhhhhDDhhDhhgK.",
    "KhhhhhhhhhhhhhhhhhhhDDhhDhhhgK",
    "KhhhhhhhhhhhhhhhhhhhCCCCChhhgK",
    ".KhhhWuuuhhhhhhCCCCCCCCCCCCCgK",
    ".KgghuuuuhhhCCCDCCCCCCCCCCCCgK",
    "..KgghhhhCCCCCCCDDCCCCCCCDCCgK",
    "...KDggCCCCCCCCCCCDDDDDDDCCCK.",
    "....KKDDAAAACCCCCCCCCCCCCCCK..",
    "......KKgAAAAACCCCCCCCCCCgK...",
    "........KgAAAAAAAAAAAAggKK....",
    ".........KKgAAAAAAAAgKKK......",
    "...........KKKKKKKKKK........."
  ] };
  const eye = { x: 12, y: -22, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KKKKK",
    "KcccK",
    ".KKK."
  ] };
  const lid = { x: 12, y: -18, rows: [
    "KK..K",
    "KKKK.",
    ".KKK."
  ] };
  const rear = { x: -27, y: 7, rows: [
    ".............ahaa..",
    "...........aahihaa.",
    ".........aaahiihga.",
    "........aaghiihhhaa",
    ".......aahiiiihhgga",
    "......aahiiiihhgga.",
    "......ahiiiihhggaa.",
    ".....ahhiiihhggga..",
    "....ahhiihhhgggaa..",
    "...aghhihhhgggaa...",
    "..aahhhhhhgggaa....",
    "..ahhhhhgggaa......",
    ".aghhhgggaaa.......",
    "aahhgggaaa.........",
    ".gggaaaa...........",
    ".aaa..............."
  ] };
  const front = { x: -16, y: 7, rows: [
    "...............aa....",
    "............aaghhaa..",
    "..........aahhhhhgaa.",
    ".........ahiiiihhhgg.",
    ".......aahiCiiihhhgga",
    "......aahiCiiihhhhgga",
    ".....aahiCiiiihhhggaa",
    ".....ahiCiiiihhhgggaa",
    "....aahiiiiihhhhggga.",
    "....ahiiiiihhhhgggaa.",
    "....ahiiiihhhhgggaa..",
    "...aghiihhhhhggggaa..",
    "...ahiihhhhhggggaa...",
    "...ahihhhhhggggaa....",
    "..ahhhhhhhggggaa.....",
    "..ahhhhhggggaaa......",
    ".aghhhhgggaaa........",
    ".ahhhhggaaaa.........",
    "aghhggaaaa...........",
    "aggaaaaa.............",
    "..aaa................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const t = frame % 64;
    const wave=Math.sin(t*Math.PI/32);
    const paddle=Math.sin((t-7)*Math.PI/32);
    const dy=Math.round(1.5*wave);
    const dx=Math.round(2*paddle);
    turn(farHind,-13,6,(.24*paddle-.17)*180/Math.PI,-1,3,true);
    turn(farFore,-2,4,(.17*wave+.16)*180/Math.PI,-2,2,true);
    paint(body);
    bend(neck,(_,y)=>Math.max(0,-y)*.11*paddle);
    paint(face,dx,dy);
    paint(t>=39&&t<42?lid:eye,dx,dy);
    turn(rear,-13,10,.19*paddle*180/Math.PI,-3,1,true);
    turn(front,0,9,.26*wave*180/Math.PI,1,1,true);
    return canvas;
  };
})();
return plesiosaurus_iso;
},
function(){
const mammoth_iso = (() => {
  // マンモス　74コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", P: "#ff8980", O: "#cf672b",
    H: "#732c20", p: "#ff84a9", T: "#ef9845", F: "#fff2cf",
    I: "#ffda94", J: "#a74626", j: "#49202a"
  };
  const farLeg = { x: -17, y: -3, rows: [
    "..KKK...............................",
    ".KjjjKKKKKK.........................",
    ".KjjjjjjjjjKKKK.....................",
    ".KjjjjjjjjjjjjjK....................",
    ".KjjjjjjjjjjjjjK....................",
    ".KjjjjjjjjjjjjjK.....KKK............",
    ".KjjjjjjjjjjjjjK....KjjjKKKKKK......",
    ".KjjjjHjjjjjjjjK....KjjjjjjjjjKKKK..",
    ".KjjjHHjjjjjjjjK....KjjjjjjjjjjjjjK.",
    ".KjjHHHjjjjjjjjK....KjjjjjjjjjjjjjK.",
    "KjjjHHHjjjjjjjK.....KjjjjjjjjjjjjjK.",
    "KjjjHHHjjjjjjjK.....KjjjjjjjjjjjjjK.",
    "KjjjHHHjjjjjjjK.....KjjjjHjjjjjjjjK.",
    "KjjjHHHjjjjjjjK.....KjjjHHjjjjjjjjK.",
    "KjjHHHHjjjjjjjK.....KjjHHHjjjjjjjjK.",
    "KjjHHHHjjjjjjjK....KjjjHHHjjjjjjjK..",
    "KjjHHHjjjjjjjjjK...KjjjHHHjjjjjjjK..",
    "KjjHJJJjjHHjJIjK...KjjjHHHjjjjjjjK..",
    "KjjjJJJjjIIjIIjjK..KjjjHHHjjjjjjjK..",
    ".KjjjJJjjIIjIIjjK..KjjHHHHjjjjjjjK..",
    ".KjjJJJjjIIjIIjjK..KjjHHHHjjjjjjjK..",
    ".KjjjjjjjjjjjjjjK..KjjHHHjjjjjjjjjK.",
    "..KjjjjjjjjjjjjK...KjjHJJJjjHHjJIjK.",
    "...KKjjjjjjjjKK....KjjjJJJjjIIjIIjjK",
    ".....KKKKKKKK.......KjjjJJjjIIjIIjjK",
    "....................KjjJJJjjIIjIIjjK",
    "....................KjjjjjjjjjjjjjjK",
    ".....................KjjjjjjjjjjjjK.",
    "......................KKjjjjjjjjKK..",
    "........................KKKKKKKK...."
  ] };
  const body = { x: -32, y: -22, rows: [
    "...................KKKKKKKKK.................",
    "................KKKJJJJJJJJJKKK..............",
    "..............KKJOOOOOOOJJJJJJJKK............",
    "............KKOOOOOOOOOOOOJJJJJJJKK..........",
    "...........KOOOOOOOOOOOOOOOJJJJJJJJK.........",
    "..........KOOOOOTTTTTTTOOOOOJJJJJJJJK........",
    "........KKOOOOTTOOOOOOOOOOOOJJJJJJJJJKK......",
    ".......KJOOOTTIOOOOOOOOOOOOOOJJJJJJJJJHK.....",
    ".......KOOOTIIOOOOOOOOOOOOOOOJJJJJJJJJHK.....",
    "......KOOOTIOOOOOOOOOHOOOOOOOJJJJJJJJJJHK....",
    ".....KJOOTOOOOOOOOOOHHHHOOOOOJJJJJJJJJJHHK...",
    ".....KOOTOOOOOOOOJJJJHHHHHOOJJJJJJJJJJJHHK...",
    "....KJOOOOOOOOJJJJJJJHHHHHHHJJJJJJJJJJJHHHK..",
    "....KJOOOOOOOOJJJJJJJHHHHHHJHHJJJJJJJJJHHHK..",
    "...KJOOOOOOOOJJJJJJJJJHHHHJJHHJJJJJJJJJHHHjK.",
    "...KJOOOOOOOOJJJJJJJJJHHJJJJJHHJJJJJJJJHHHHK.",
    "..KJJOOOOOOOOJJHJJJJJJHJJJJJJHHJJJJJJJJHHHHjK",
    "..KJJOOOOOOOOJJHJJJJJJJJJJJJJHHJJJJJJJHHHHHjK",
    "..KJJOOOOOOJOJJHJJJJJJJJJJJJJJHHJJJJJJHHHHHjK",
    "..KJHOOOOJJJOJJHJJJJJJJJJJJJJJHHJJJJJJHHHHjjK",
    "..KJJJOOOJJOJJJHJJJJJJJJJJJJJJHHJJJJJHHHHHjjK",
    "..KJJJOOJJJOJJJHJJJJJJJJJJJJJJJHJJJJJHHHHHjjK",
    ".KjJJJOOJJJOJJJHJJJJJJJJJJJJJJJHHJJJHHHHHHjjK",
    ".KjjJJOJJJJOJJHJJJJJJJJJJJJJJJJHHJJHHHHHHjjjK",
    "KjjjJJOJJJJOJJHJJJJJJJJJJJJJJJJJHJJHHHHHHjjjK",
    "KjjjJJJJJJJOJHJJJJJJJJJJJJJJJJJJHHHHHHHHjjjjK",
    "KjjjHJJJJJOJJHJJJJJJOJJJJJJJJJJJHHHHHHHjjjjjK",
    "KjjjjJJJJJOJJJJJJJJJOJJJJJJJJJJJJHHHHHHjjjjK.",
    "KjHjjJJJJOJJJJJJJJJJOJJJJJJJJJJJJHHHHHjjjjjK.",
    "KjHjjJJJJJJJJJJJJJJOJJJJJJJJJJJJJHHjjjjjjjK..",
    "KjHKjJJJJHJJJHJJJjJOJJJJJJJJJJJJJJHjjjjjjjK..",
    "KjjKjJJHHJJJHHJJJjJJJJJJJJJJJJJJJJHjjjjjjK...",
    "KjjKjJHHHJJHHHJJjHJJJJJJJJJJJJJJJJHHjjjjjK...",
    ".KKjjHHHHJHHHJJjHHHJJJJJHJJJHHHJJJJHjjjjK....",
    "..KjjHHHHHHHHJjHHHHJJJHHHJJJHHHHHJJjjjjK.....",
    "..KjjHHHHjjHHjHHHjHJHHHHHHJHHHHHHHjjjjjK.....",
    "..KjjjjjjjjHHHHjjjHHHHHHjHJHHHHHHjjjjjK......",
    "..KjjJOJJHjHHjjjjjHHjjjjjHHHHHHHHjjjjjK......",
    "..KjjJOJOHjjjjjjjjjjjjjjHHHHjHHHjjjjjK.......",
    "..KjjJOJOHjjHHjjjjjjjjjjHHjjjHHjjjjjK........",
    "..KjjJTTTHHJJHTIjjjjjjjjjjjjjHjjjjjK.........",
    "..KjjITTTHIIIHIIjjKjjjjjjjjjHjjjjjK..........",
    "...KjIITTHIIIHIIjjKKKjjjOJJHHjjjjjK..........",
    "...KjjTTTHIIIHIIjjK.KjjHOJJHHHjHjjK..........",
    "...KjjHHHHHHHHjjjjK.KjjJOJJHHHHHjjK..........",
    "....KjjjjjjjjjjjjK..KjjJOJJHHHHHHjK..........",
    ".....KKjjjjjjjjKK...KjjJOJJHHHHHHjjK.........",
    ".......KKKKKKKK.....KjjOTTJHHJJHTIjK.........",
    "....................KjjITTTHIIIHIIjjK........",
    ".....................KjIITTHIIIHIIjjK........",
    ".....................KjjTTTHIIIHIIjjK........",
    ".....................KjjHHHHHHHHjjjjK........",
    "......................KjjjjjjjjjjjjK.........",
    ".......................KKjjjjjjjjKK..........",
    ".........................KKKKKKKK............"
  ] };
  const farTusk = { x: 11, y: 1, rows: [
    ".................K.",
    "................KOK",
    "................KIK",
    "...............KIIK",
    "...............KIIK",
    "..K...........KIIIK",
    ".KOKKK......KKKIIOK",
    ".KOOOHKKKKKKHOIIIOK",
    ".KOOOOOHHHOOIIIIIOK",
    "KHHOOOIIIIIIIIIIIHK",
    "KHHOOOOIIIIIIIIIOK.",
    ".KHOOOOIIIIIIIIOHK.",
    "..KHOOOOIIIIIOOHK..",
    "...KHHOOOOOOOOHK...",
    "....KHHHOOOOHHK....",
    ".....KKKHHHHKK.....",
    "........KKKK......."
  ] };
  const head = { x: -13, y: -31, rows: [
    "...................K...................",
    "..................KHK..................",
    ".................KHOHK.................",
    "................KHOOOK.................",
    "...............KHOTOOHK................",
    "..............KHOTTOOOHKKKK............",
    "......KKKKKKKKHHTTTTOOOHHHHKKK.........",
    ".....KHHHHHHHHHTTTITOOOOOOOHHHK........",
    ".....KOOOOHHHHTTTIITTTTOOOOOOHHK.......",
    ".....KOOOOOOOTTIIITTTTTTTTTTOOOHKK.....",
    ".....KOOTTTTTTITTITTTTTTTTTTTTOOHHK....",
    ".....KOOOTTTTITTTTTTTTTTTTTTTTTTOOHK...",
    ".....KHOOTTTTTTTTTTTTTOTTTTTTTTTTOOHK..",
    "....KJHOOOTTTTTTTTTTTOOOTTTOOOTTTOOHK..",
    "...KJOHOOOTTTTTOOTTOOOOOOTOOOOOOOTOOK..",
    "...KJOHOOOOTTOOOOTOOOOOOOOOOOOOOOOOOHK.",
    "..KJOOHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK.",
    "..KJOOJHOOOOOOOOOOOOOOOOOOOOOOOHOOOOHK.",
    ".KJJOOJHHOOOOOOOOOOOOOOOOHOOOOOHHHOOOK.",
    ".KJJOOJJHHOOOOOOOHOOOOOHHHHHOOHJHHHHOHK",
    ".KJJOOJJJHHOOHHHHHHOOOHHJJHHHHHJJJHHHHK",
    "KJJJHHJJJHHHHHHJJHHOOHJJJJJJHHJJJJJHHHK",
    "KJJJHHJJJJHHJJJOJJHHOJJJJJJJJJJJJJJJHjK",
    "KJJJHHJJJJJJJOOOJJJJJJJJJJJJJJJJJJJJHjK",
    "KJJJjHHJJJJJOJJOJJJJJJJJJJJJJJJJJJJJHjK",
    "KJJJjHHJJJJJJJOJJJJJJJJJJJJJJJJJJJJJjjK",
    "KJJJjHHJJJJJJJOJJJJJJJJJJJJJJJJJJJJJjjK",
    "KJJJjHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjjK",
    "KJJJjHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjjK",
    "KJJJjjHJJJJJJJJJJJJJJJJJJJJJJJJJJJHjjjK",
    ".KJJjjHJJJJJJJJJJJJJJJJJJJJJJJJJJJHjjK.",
    ".KJJjjHJJJJJJJJJJJJJJJJJJJJJJJJJJHjjjK.",
    ".KJJjjHHJJJJJJJJJJJJJJJJJJJJJJJJJHjjjK.",
    "..KJjjHHJJJJJJJJJPpppppJJJJJJJJJHHjjK..",
    "..KHjjHHJJJJJJJJJppppppJJJJJJJJJHjjjK..",
    "...KjjjHHJJJJJJJJJJJJJJJJJJJJJJHHjjK...",
    "...KjjjHHJJJJJJJJJJJJJJJJJJJJHHHjjjK...",
    "...KjjjHHJJJHJJJJJHHJJJJJHHHHHHHjjK....",
    "...KjjjHHHJJHJJJJHHJJJJHHHHHHHHjjK.....",
    "...KjjjjHHJHHHJHHHHJJHHHHHHHHHjjK......",
    "....KjjjHHHHHHHHHHHHHHHHHHHHjjjK.......",
    "....KjjjHHHHHHHHHHHHHHHHHHHjjjK........",
    ".....KjjjHHHHjjHHHHHHHHHjjjjjK.........",
    ".....KjjjHHjjjjHHHHHjjjjjjjKK..........",
    "......KjjjjjjjjjHHHjjjjjjKK............",
    "......KjjjKKjjjjHjjKKjjKK..............",
    ".......KKK..KjjjjjK..KK................",
    ".............KKjKK.....................",
    "...............K......................."
  ] };
  const ear = { x: -16, y: -17, rows: [
    ".......KKK.........",
    ".....KKjjjKKK......",
    "...KKjjjHHjjjK.....",
    "..KjjjHHJJJHjjKK...",
    "..KjHJOTTOOOHHjjK..",
    ".KjjHTTOOOOOOJHjjK.",
    ".KjHHOOOOJJOOOJHjK.",
    ".KjHJOOJJJHHJJJHjK.",
    ".KjHOJJJJHJJHHJHHjK",
    "KjjHJJJJHJJJJJJHHjK",
    "KjHHJJJHJJJJJJJHHjK",
    "KjHHHJJHJJJJJJJHHjK",
    "KjHHHJJJHJJJJJHHjjK",
    ".KjHHHJJHJJJJJHHjK.",
    ".KjHHHJJHJJJJHHHjK.",
    ".KjjHHHJJJJJJHHjjK.",
    ".KjjHHHJJJJJHHHjjK.",
    "..KjjHHHJJJJHHjjK..",
    "..KjjHHHJJJHHHjjK..",
    "...KjjHHHJJHHjjK...",
    "....KjHHHJHHjjK....",
    "....KjjHHHHHjjK....",
    ".....KjjjHHjjK.....",
    "......KjjjjjK......",
    ".......KKjjK.......",
    ".........KK........"
  ] };
  const eye = { x: 9, y: -8, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KKKKKK",
    "KOOOOK",
    ".KKKK."
  ] };
  const blink = { x: 9, y: -4, rows: [
    "KK...KK",
    "KKKKKK.",
    ".KKKK.."
  ] };
  const trunk = { x: 13, y: -7, rows: [
    "...jjjjjj....",
    "..jjHHHHHj...",
    "..jJJOOJJHj..",
    ".jHOOOOJJHjj.",
    "KjHOOOOJJHHjK",
    "KjHOOOOJJHHjK",
    "KjHOHHHHHHHjK",
    "KjHOOOOJJHHjK",
    "KjHOOOJJJHHjK",
    "KjjOOOJJJHHjK",
    ".KjOOOJJJHHK.",
    ".KjHOOJJJHjK.",
    ".KjOHHHHHHjK.",
    ".KjOOOJJHHjK.",
    ".KjHOOOJHHjK.",
    ".KjHOOOJHHjK.",
    ".KjHOHHJHHjK.",
    ".KjjOOOHHHjK.",
    ".KjjJOOOHHjjK",
    "..KjHOOOJHHjK",
    "..KjHJOOJHHjK",
    "..KjjJJJJHHjK",
    "..KjjJJJJHHjK",
    "...KjHJJHHjK.",
    "...KjjJHHHjK.",
    "...KjjjjHjK..",
    "....KKKjjjK..",
    ".......KKK..."
  ] };
  const nearTusk = { x: 2, y: 2, rows: [
    "........................K.",
    "...KK..................KHK",
    "..KHHKKK..............KHFK",
    ".KFWWWWHK.............KHFK",
    ".KTFWWWWHK............KFFK",
    ".KTFFWWWWHK..........KHWTK",
    "KHTTFWWWWWHK.........KFWTK",
    "KHHTFFWWWWHK........KHWFHK",
    "KHHTTFFWWWWHKK.....KKFWFHK",
    ".KHTTFFFWWWWWHKKKKKHHWFTHK",
    ".KHTTTFFFWWWWWWHHHFFWFFTHK",
    "..KTTTTFFFFWWWWWWFFWFFFTK.",
    "..KHTTTFFFFFFFFFFFFFFFTHK.",
    "...KHTTTFFFFFFFFFFFFFTTK..",
    "....KHTTTTFFFFFFFFFTTTHK..",
    ".....KHTTTTTFFFFTTTTTHK...",
    "......KHHTTTTTTTTTTHHK....",
    ".......KKHHTTTTHHHHKK.....",
    ".........KKHHHHHKKK.......",
    "...........KKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 74;
    const raise=pulse(t,2,19,25,49);
    paint(farLeg);
    paint(body);
    paint(farTusk,3,-11);
    paint(head);
    paint(ear);
    paint(t>=43&&t<46?blink:eye);
    paint(trunk);
    const dx=Math.round(raise*4), dy=Math.round(raise*10);
    const jointX=24+Math.round(dx*.42);
    const jointY=21-Math.round(dy*.36);
    const curve=[[19,12],[21,18],[jointX,jointY],[23+dx,21-dy]];
    for(const [radius,color] of [[4,"K"],[3,"H"],[2,"J"]]){
      for(let i=1;i<curve.length;i++){
        const [x,y]=curve[i-1], [u,v]=curve[i];
        for(let k=0;k<=8;k++){
          const a=Math.round(x+(u-x)*k/8), b=Math.round(y+(v-y)*k/8);
          for(let j=-radius;j<=radius;j++){
            const h=Math.floor(Math.sqrt((radius+.36)**2-j*j));
            span(a-h,b+j,2*h+1,color);
          }
        }
      }
    }
    disc("H",23+dx,21-dy,3);
    disc("O",23+dx,20-dy,3,2);
    span(22+dx,18-dy,3,"T");
    span(22+dx,19-dy,3,"j");
    span(22+dx,20-dy,3,"j");
    dot(21+dx,21-dy,"T");
    paint(nearTusk,-4,-1);
    return canvas;
  };
})();
return mammoth_iso;
},
function(){
const sabertooth_iso = (() => {
  // サーベルタイガー　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", P: "#ff7f7d",
    O: "#e2862c", H: "#7f3b22", s: "#ff9462", T: "#ffbd4d",
    F: "#ffefca", I: "#ffdf93", J: "#b85721", j: "#512535"
  };
  const far = { x: -16, y: -3, rows: [
    "........KKKKK.........................",
    "..KKKKKKHHHHHK........................",
    ".KHHHHHHHHHHHK........................",
    ".KHHHHHHHHHHHK........................",
    ".KHHHHHHHHHHHK........................",
    ".KHHHHHHHHHHHK........................",
    ".KHHHHHHHHHHHK........................",
    ".KHHHHHHHHHHK.................KKKKKK..",
    ".KHHHHHHHHHHK..........KKKKKKKHHHHHHK.",
    ".KHHHHHHHHHHK.........KHHHHHHHHHHHHHK.",
    "KHHHHHHHHHHHK.........KHHHHHHHHHHHHHK.",
    "KHHHHHHHHHHHK.........KHHHHHHHHHHHHHK.",
    "KHHHHHHHHHHHK.........KHHHHHHHHHHHHHK.",
    "KHHHHHHHHHHHHK........KHHHHHHHHHHHHHK.",
    "KHHHHHTHHHHHHK........KHHHHHHHHHHHHK..",
    "KHHHIIIIIIIHHHK.......KHHHHHHHHHHHHK..",
    "KHHIIIIIIIIIHHK.......KHHHHHHHHHHHHK..",
    "KHTIIIIHIIIHTHK......KHHHHHHHHHHHHHK..",
    ".KTIIIHIIIHITHK......KHHHHHHHHHHHHHK..",
    ".KTTIIHIIIHTTHK......KHHHHHHHHHHHHHK..",
    ".KHTTTHTTTHTHHK......KHHHHHHHHHHHHHHK.",
    "..KHHTTTTTHHHK.......KHHHHHTHHHHHHHHK.",
    "...KHHHHHHHKK........KHHHHIIIIIIIHHHHK",
    "....KKKKKKK..........KHHIIIIIIIIIIIHHK",
    ".....................KHHIIIIIHIIIHIHHK",
    "......................KTIIIIHIIIHIITHK",
    "......................KHTTIIHIIIHTTHHK",
    "......................KHTTTTHTTTHTTHHK",
    ".......................KHHTTTTTTTHHHK.",
    "........................KHHHHHHHHHKK..",
    ".........................KKKKKKKKK...."
  ] };
  const stance = { x: -32, y: -19, rows: [
    "...........................KKKKK...............",
    "........................KKKTTTTOKKK............",
    "..................KKKKKKTTTTTTTTTOOKK..........",
    ".............KKKKKOOOOTTHTTTTTTTTTTOOK.........",
    "....K......KKOOOOHHOOTTHHTTTTTTTTTTOOOK........",
    "..KKHKK..KKHHTTHHHHOTTHHHHTTTTTTTTTTOOOK.......",
    ".KHHHHHKKHHHHHTTHHHHTTTHHHTTTTTTTTTTOOOOK......",
    "KjHHHHHjTIHHHHTTHHHHTTTHHHHTTTTTTTTTOOOOOK.....",
    "KHHHHHHTIIIHHHHTTHHHHTTTHHHTTTTTTTTTOOOOOK.....",
    "KHHHHHOTIIIHHHHTTHHHHTTTHHHTTTTTTTTOOOOOOOK....",
    "KHHHHHTTIIIIHHHTTTHHHTTTTHHTTTTTTTTOOOOOOOK....",
    "KjHHjOTTIIIITHHTOTHHHTTTTHHTTTTTTTTOOOOOOOHK...",
    "KjjjjTTTTTTTTHHTOTTHHTTTTTHTTTTTTTOOOOOOOOJK...",
    ".KjOjTTTTTTTTTHTOTTHHTTTTTTTTTTTTOOOOOOOOOJK...",
    ".KjjjTTTTTTTTTTTOTTTHTTTTTTTTTTTOOOOOOOOOJHK...",
    "..KjjTTTTHHTTTTTOTTTTTTTTTTTTTTOOOOOOOOOOJHK...",
    "..KjjOHHHHHHTTTTOOTTTTTTTTTTTOOOOOOOOOOOOJHjK..",
    "...KjOHHHHHHHTTTOOOOTTTTTTTOOOOOOOOOOOOOJHHjK..",
    "...KjIOHHTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOJJHjjjK.",
    "...KjjOHTTTTTTJJOOOOOOOOOOOOOOOOOOOOOOOJHHjjjK.",
    "...KjjITTTTTTTTJJOOOOOOOOOOOOOOOOOOOOOJHHOjjjK.",
    "....KjjTTTTTTTTJJJOOOOOOOOOOOOOOOOOOOJHHHOjjjK.",
    "....KjjTTTTTTTTTJJJOOOOOOOOOOOOOOOOJJHHHOIjjjjK",
    "....KjjTTTTTTTTTTJJJOOOOOOOOOOOOOOJJHHHOOIjjjjK",
    "....KjjTTTTTTTTTTJJJJOOOOOOOOOOOOOJHHHOOIjjjjK.",
    "....KjJTTTTTTTJTTJJJJOOOOOOOOOOOOOOHHOOIIjjjjK.",
    "....KjTTTITTTJTTJJJJOOOOOOOOOOOOOOOOOOIIjjjjjK.",
    "....KjTTTITTTJJJJJJJOOOOOOOOOOOOOOOOIIIIjjjjK..",
    "....KjTTITTTJJJJJJJOOOOTTTTTTTOOOOOOIIIjjjjK...",
    "....KjTTITTTJJJJJJIIIIITTTTTTTOOOOOOOIjjjjjK...",
    "....KjTTITTTJJJJJIIIIIITTTTTTTOOOOOOOjjjjKK....",
    "...KjjTTITTTJJJJJKjjjIIOTTTTTTOOOOOOjjjjK......",
    "...KjJTTITTTJJJJK.KKjjjjTTTTTTOOOOOjjjKK.......",
    "...KjJTTTTTJJJJK....KKKjTTTTTTOOOOTJJjK........",
    "...KjJTTTTTTJJjjK.....KjTTTTTOOOOTTJJjK........",
    "...KjJTTTITTTJJjK.....KjTHHTTOOTTTTJJK.........",
    "...KjJTFFFFFFFJjjK....KjTTTHHHHTTTTJJK.........",
    "...KjJFFFFFFFFFJjK....KjTTTTOTTTTTJJjK.........",
    "...KjIFFFFHFFFHIjK...KjjTTTTTTTTTTJJjK.........",
    "....KIFFFHFFFHFIjK...KjJTTITTTTTTTJJjK.........",
    "....KIIFFHFFFHIIjK...KjJTTITTTTTTTJJjK.........",
    "....KjIIIHIIIHIjjK...KjJTTTITTTTTTJJjjK........",
    ".....KjjIIIIIjjjK....KjJTTTITTTTTTTJJjK........",
    "......KjjjjjjjKK.....KjJTTFFFFFFFFFJJjjK.......",
    ".......KKKKKKK.......KjJFFFFFFFFFFFFFJjK.......",
    ".....................KjJFFFFFFHFFFHFFJjK.......",
    "......................KIFFFFFHFFFHFFFIjK.......",
    "......................KjIIFFFHFFFHFIIJjK.......",
    "......................KjjIIIIHIIIHIIjjjK.......",
    ".......................KjjjIIIIIIIjjjjK........",
    "........................KjjjjjjjjjjjKK.........",
    ".........................KKKKKKKKKKK..........."
  ] };
  const backEar = { x: 12, y: -27, rows: [
    ".....KKKKKKK.....",
    "....KOOOOOOJK....",
    "...KOTTIIIIJJK...",
    "..KOTIITTOOOJJK..",
    ".KOTTHHHHHOOJJHK.",
    ".KOTHHHHHHHOJJJK.",
    "KJOHHHHHHHHHJJJjK",
    "KOOHHHHHHHHHJJJHK",
    "KOHHHHHHHHHHHJJHK",
    "KJHHHHHHHHHHHJHjK",
    "KJHHHHHHHHHHHJHjK",
    "KJHHHHHHHHHHHHHjK",
    "KJHHHHHHHHHHHHjjK",
    ".KJHHHHHHHHHHHjK.",
    ".KHHHHHHHHHHHjjK.",
    "..KHHHHHHHHjjjK..",
    "...KHHHHHHjjjK...",
    "....KjjjjjjjK....",
    ".....KKKKKKK....."
  ] };
  const face = { x: -12, y: -24, rows: [
    "....................KKKKK....................",
    "................KKKKTTTTTKKKK................",
    ".............KKKTTTTTHTIIIHHTKKK.............",
    "...........KKTTTTTIHHHHIIIIHHHOOKK...........",
    "..........KTTTTTTHFFFHHHIIIHHHHOOOK..........",
    ".........KTTTTTTFFHHHHHHHIIIHHHHIOOK.........",
    "........KTTTTIIFIIIHHHHHHHIIIHHHHOOOK........",
    ".......KTTTTIIIIIIIIHHHHHHHIIHHHHOOOOK.......",
    "......KTTTTIIIIIIIIIIIHHHHHTTTHHHHOOOOK......",
    ".....KTTTTTIIIIIIIIITTTHHHHTTTTHHHTTHOOK.....",
    "....KTTTTTIIIIIIIIIITTTTHHHHTTTTTHTTHHOJK....",
    "....KTTTTTTIIIIIIIITTTTTTHHHTTTTTTTTHHHJK....",
    "...KTTTTTTTIIIITIITTTTTTTTTHTTTTTTTTHHHHjK...",
    "...KTTTTHHHHHHTTTTTTTTTTTTTTTTTTTTTHHHHHJK...",
    "...KTTTTHHHHHHHTTTTTTTTTTTTTTTTTTTTHHHHHJK...",
    "..KTTTTTHHHHHHHHTTTTTTTTTTTTTTTTTTTHHHTTJjK..",
    "..KTTTTTTTHHHHHHHTTTTTTTTTTTTTTTTTTTTTTTJjK..",
    "..KTTTTTjjTOOOOHHHTTTTTTTTTTTTTTTTTTTTHHTjK..",
    "..KTTTTOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHHK..",
    "..KTTTTHHHHHHOOOTTTTTTTTTTTTTTTTTTTTTHHHHHK..",
    "..KOTTOOHHHHHHTTTTTTTTTTTTTTTTTTTTTTHHHHHjK..",
    "..KOTTOOOHHHHHHHTTTTTTTTTTTTTTTTTTTTDDDDDTK..",
    "..KOOOOOOOHHHHHHHTTTTTTTTTTFFFFFFFFDHHHHDDDK.",
    "..KOOOOOOTTTHHHHHHTTTTTTTFFFFFFFFFDDHHHHDDDDK",
    "...KOOOOOTTTTTTTOOPPPPPIFFFFFFFFFDDDDDDDDDDDK",
    "..KjOOOOTTTTTTTTOOPPPPPFFFFFFFFFFFDDDDDDDDDIK",
    "..KOOOOTTTTTTTTTOOTTIIFFFFFFFFFFFFFDDDDDDDIIK",
    ".KjOOOTTTTTTTTTOOOOIIIFFFFFHFFHFFFFFDDjDDFFIK",
    ".KOOjjTTTTTTTTOOOOIIIIFFFFFFHFFHFFFFFjjFFFFIK",
    "KjjKjTTTTTTTTOOOIIIIIIFFFFFFFFFFFFFFjFFjFjjIK",
    ".KKjjTTTTOOTOOOIIIIIIIFFFFFFFFFFjjjjFFFjjFIK.",
    "..KjTTOOOOTOOOIIIIIIIIIFFFFFFFFFFFFFFFFFFIK..",
    ".KjjOOOOOTjOOIIIIIIIIIIIFFFFFFFFFFFFFFFFIIK..",
    ".KjOOOjjjjjOIIIIIIIIIIIIIFFFFFFFFFFFFFIIIK...",
    "KjjjjjjjjjOOOIIIIIIIIIIIIIIFFFFFFFFFIIIIK....",
    ".KKKKKKKjjOOOOIIIIIIIIIIIIIIIIIIIIIIIIKK.....",
    "......KjjOOOjjjIIIIIIIIjjjjjIIIIIIKKKK.......",
    "......KjjjjjjjjKKIIIIjjjjKKKKKKKKK...........",
    ".....KjjjKKKKKK.KjjjjKKKK....................",
    "......KKK.......KjjjK........................",
    "................KjKK.........................",
    ".................K..........................."
  ] };
  const ear = { x: -11, y: -27, rows: [
    "......TTTTT......",
    "....TIIIIITTT....",
    "...TIIIIITIITO...",
    "..TIIIIIITTTTTO..",
    ".TIIIIIHHHTTTTOH.",
    ".TIIIHHHHHHHTTOH.",
    "TIIIHHHHTTHHHTOHH",
    "TTTHHHTTssTTHHOHH",
    "TTTHHHsssssssHOHH",
    "TTHHHssssssssHHHH",
    "TTHHHssssssssHHHj",
    "OTHHsssssssssHHHj",
    "OTTHHssssssssHHHj",
    ".OOHHHsssssssHHj.",
    ".HOOHHHsssssHHjj.",
    "..HHHHHHssHHHjj..",
    "...HHHHHHHHjjj...",
    "....HHHHHjjjj....",
    "......jjjjj......"
  ] };
  const teeth = { x: 11, y: 6, rows: [
    "KHHHFFFFHH.KjjjjjjK",
    "KIWWWWWWIK.KIFFFFIK",
    "KIWWWWWWIK.KIFFFFIK",
    "KIIWWWWWIK.KIFFFFIK",
    "KIIWWWWWIK.KIIFFFIK",
    "KIIWWWWWIK..KIFFFIK",
    "KIIWWWWWIK..KIFFFIK",
    ".KIIWWWWIK..KIFFFIK",
    ".KIIWWWWIK..KIFFFK.",
    ".KIIWWWWK...KIIFIK.",
    ".KIIIWWWK....KIFIK.",
    "..KIIWWIK....KIIIK.",
    "..KIIIWIK.....KIK..",
    "...KIIWIK.....KIK..",
    "....KIIK.......K...",
    "....KIIK...........",
    ".....KIK...........",
    "......K............"
  ] };
  const open = { x: 11, y: -9, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KKKKKK",
    "KJJJJK",
    ".KKKK."
  ] };
  const shut = { x: 11, y: -4, rows: [
    "KK..KK",
    "KKKKKK",
    ".KKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
    const t = frame % 66;
    const crouch=pulse(t,3,18,23,43);
    const lower=Math.round(3*crouch);
    paint(far);
    stretch(stance,0,26,1,1-.085*crouch);
    const tip=pulse(t,10,18,27,39);
    paint(backEar,Math.round(2*tip),lower+Math.round(2*tip));
    paint(face,0,lower);
    turn(ear,1,-13,-.74*tip*180/Math.PI,0,lower,true);
    paint(teeth,0,lower);
    paint(t>=20&&t<23?shut:open,0,lower);
    return canvas;
  };
})();
return sabertooth_iso;
}
]);
