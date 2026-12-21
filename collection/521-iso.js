window.pixelBatch("521-iso",[
function(){
const sumo_iso = (() => {
  // 土俵入りの力士　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    P: "#ff8980", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    q: "#363047", b: "#2a56ae", s: "#f39964", a: "#202e63",
    t: "#ffdab3", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e"
  };
  const plant = { x: 26, y: 31, rows: [
    "......KKKKK..................",
    "....KKsssssKK................",
    "...KsIIIIIsssKK..............",
    "..KtIIIIIIIIsssKK............",
    "..KIIIIIIIIIIIsssKK..........",
    ".KtIIIIIIIIIIIIIsssKK........",
    ".KtIIIIIIIIIIIIIIIsssKK......",
    "KHtIIIIIIIIIIIIIIIIIsssK.....",
    "KHtIIIIIIIIIIIIIIIIIItssK....",
    "KHttIIIIIIIIIIIIIIIIIIssK....",
    ".KHttIIIIIIIIIIIIIIIIItssK...",
    ".KHtttIIIIIIIIIIIIIIIItssK...",
    "..KHttttIIIIIIIIIIIIIItssHK..",
    "..KHHsttttIIIIIIIIIIIItssHK..",
    "...KHHHsttIIIIIIIIIIIttssHK..",
    "....KKHHHtIIIIIIIIIIItssHK...",
    "......KKHIIIIIIIIIIIttssHK...",
    ".......KtIIIIIIItttttssHK....",
    ".......KtIIIttttttttttttsKK..",
    "......KHtItttttttttttttttssK.",
    "......KHtttttttttttttttttssHK",
    "......KHttttttttttttttttsssHK",
    ".......KHttttttttttttsssssHHK",
    ".......KHtssttttttssssssHHssK",
    "........KHssssssssssHHHsHsssK",
    "........KHHHssssHHHHHssssssK.",
    ".........KKHHHHssssssssssKK..",
    "...........KKHHHKKKKKKKKK....",
    ".............KKK............."
  ] };
  const foot = { x: 2, y: 34, rows: [
    ".............KKKKKKK......",
    ".........KKKKsssssssKK....",
    "......KKKsssIIIIIIIsssK...",
    "....KKssIIIIIIIIIIIItssK..",
    "...KsIIIIIIIIIIIIIIIIssK..",
    "..KtIIIIIIIIIIIIIIIIItssK.",
    "..KIIIIIIIIIIIIIIIIIItssK.",
    ".KtIIIIIIIIIIIIIIIIIItssHK",
    ".KtIIIIIIIIIIIIIIIIIItssHK",
    "KHtIIIIIIIIIIIIIIIIIttssHK",
    "KHtIIIIIIIIIIIIIIIIttssHK.",
    "KHtIIIIIIIIIIIIItttttssHK.",
    "KHtIIIIIIIIIIttttttsssHK..",
    "KHttIIIIIIIIItttssssHHHK..",
    ".KHtIIIIIIIIIIsssHHHHKK...",
    ".KHtIIIIIttttttssHHKK.....",
    ".KHtIttttttttttttsKK......",
    ".KHtttttttttttttttssK.....",
    ".KHtttttttttttttttssK.....",
    ".KtttttttttttttttsssHK....",
    "..KttttttttttttsssHHK.....",
    ".KssssttsttsssssHHHHK.....",
    "..KssssssssssHHHHHsK......",
    "..KsssssssHHHHssssK.......",
    "...KKssssssssssHKK........",
    "....KHHHsssssHHHK.........",
    ".....KKHHHHHHHKK..........",
    ".......KKHHHKK............",
    ".........KKK.............."
  ] };
  const wrestler = { x: 1, y: -3, rows: [
    "...................KKKKKKK..........................",
    ".................KKqqqqqqqKK........................",
    "................KqqBBBBBBDqqK.......................",
    "...............KqBBBBBBBBBDDqK......................",
    "..............KqBBBBBBBBBDDDDqK.....................",
    ".............KqBBBBBBBBBBDDDDqqKK...................",
    ".............KqBBBBBBBBBDDDDDDqqqKK.................",
    "............KqDBBBBBBBBDDDDqqBBDDqqKK...............",
    ".............KqqDBBBDDDDDDqqBBBBDDDqqK..............",
    "...........KKqBDqqDDDDDDqqqqBBBBBDDDDqKK............",
    "..........KqqBBBBqqqqqqqqqqBBBBBBBDDDDqqK...........",
    ".........KqBBBBBBBGGGGGGGGBBBBBBBBDDDDDqqK..........",
    ".........KqBBBBBBBBBBBBBBBBBBBBBBBDDDDDDqK..........",
    "........KqBBBBBBBBBBBBBBBBtttttttttDDDDDDqK.........",
    ".......KqBBBBBBBBBBBBBBtIIIIIIItttttttDDDqqK........",
    ".......KqBBBBBBBBBBBBtIIIIIIIIIIItttttttDqqK........",
    "......KqBBBBBBBBBBBBIIIIIIIIIIIIIttttttttqqqK.......",
    "......KqBBBBBBBBBBBIIIIIIIIIIIIIIIttttttttqqK.......",
    "......KqBBBBBBBBBBIIIIIIIIIIIIIIIIttttttqqqqqK......",
    "......KqBBBBBBBBBtIIqqIIIIIIIIIIItttttqqqqqsqK......",
    ".....KqDDBBBBBBBtIIqqqqqIIIIIIIIItttqqqqqqtssqK.....",
    "......KqDBBBBBBBtIIIqqqqqqIIIIIItttqqqqqtttssqK.....",
    "......KqDDBttttstIIIIIqqqqqqIIItttqqqqtttttssHqK....",
    "......KqDDttttttstIIIIIIqqqqqItttttqttqqttsssHqK....",
    "......KqDtttttttsstIIIIIIIqqtttttttttqqWqtsssHqK....",
    ".......KqtttttttssttttttqqtttttttttttqqqqssssHqK....",
    "......KqtttttttsssHttttqqWqttttttttttqDDqsssHHqK....",
    "......KHHHHHHHtsssHttttqqqqtttttttttttqqssssHHqsK...",
    ".....KHstttsssHssHHttttqDDqttttttttttttsPPPPHHqttK..",
    "....KHtttttttssHHHttttttqqttttttttttttssPPPPHqFttsK.",
    "...KHtttttttttssHHPPPPPtttttttttttttsssssHHHHqFttsK.",
    "..KHHtttttttttssHHPPPPPtttttttttttssssssHHHHqFssssHK",
    "..KHtttttttttttsHHstttttttttttttHHHHssHHHHHqFtttssHK",
    ".KHHtttttttttttsHHqsssttttttssHHsssssHHHHHqtttttssHK",
    ".KHttttttttttttsHHqqsssssssssssssssHHHHHHqttttsssHHK",
    ".KHttttttttttttsHHIIqHsssssssssHHHHHHHHHqsssssssHHHK",
    ".KHtttttttttttssHHtttqqHHHHHHHHHHHHHHHqqIIssssHHHsHK",
    "KHHtttttttttttsssHHttttqqqHHHHHHHHHqqqIIIIIIHHHIssHK",
    "KHttttttttttttttsssHttttttqqqqqqqqqttttIIIIIIIItssHK",
    "KHtttttttttttFFFFFttHtttttttttttttHHsttttIIIIIItssHK",
    "KHttttttttttFFFFFFttsHttttttttttttsHHHsttttIItttssHK",
    "KHttttttttttFFFFFFtttsHtttttttttsssssHHHsttttttssHK.",
    "KHHttttttttFFFFsFFtttsHtttttttsssssssHHHHHssssssHHK.",
    "KHHttttttttFFFFFssttssHssttssssssssHHHHHHHHHHHHHHK..",
    "KHHHttttttttFFFFttssssHssssssssssHHHHHHHaaaHHHHKK...",
    ".KHHHstttttttttttttssHHsssssssHHHHHHHqqqqaaKKKK.....",
    "..KHHHHsttttttttttssHHHqqqHHHHHqqqqqqaaaaqaK........",
    "...KHHHHHstsstttsssHHHHaaaqqqqqaaaaaabbbbqK.........",
    "....KHHHHHHsssssssHHHHbbbaaaaaabbbbbbaaaaaqK........",
    ".....KKHHHHHHHHHHHHHHaaaabbbbbbbbbaaaaaaaaqK........",
    ".......KKHHHHHHHHHHHaaaaabGGGGGGGbaaaaaaaaaqK.......",
    ".........KKHHHHHHHHaaaaaabbbbbbbbbaaaaaaaaaqK.......",
    "...........KKKKKKaqqqaaaaabbbbbbbbaaaaaaaqqK........",
    ".................KKKKqqaaabbbbbbbbaaaqqqqKK.........",
    ".....................KqaaabbbbbbbbaqqKKKK...........",
    "......................KqaaaaaabbbbaqK...............",
    "......................KqaaaaaaaaaaqK................",
    ".......................KqqqqqaaaaaqK................",
    "........................KKKKKqqqqqK.................",
    ".............................KKKKK.................."
  ] };
  const dust = { x: 0, y: 49, rows: [
    "........OOOOO...",
    ".......OFFFFIO..",
    "....OOOFFFFFIIO.",
    "..OOFFFFFFFFIITO",
    ".OFFFFIFFFFIIITO",
    ".OFFFFIIFIIIITTO",
    "OIIFFFFIIIIITTO.",
    ".OIIIIIITTTTTO..",
    ".OTTTTTTTTOOOO..",
    "..OOOOOOOOOOO...",
    "....OOOOOOO....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 11, 1, 1);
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
    const t = frame % 60;
    const k=(t+21)%60;
    const lift=Math.max(0,Math.min(1,(k-8)/13,(35-k)/5));
    const squat=Math.max(0,1-Math.abs(k-36)/7);
    paint(plant);
    turn(foot,22,42,1.34*lift*180/Math.PI,-Math.round(6*lift),-2-Math.round(4*lift),true);
    turn(wrestler,27,39,.18*lift*180/Math.PI,Math.round(3*lift),Math.round(4*squat-lift+1),true);
    if(k>=35&&k<45){
      const d=k-35;
      paint(dust,3-d,-1-Math.round(Math.sin(d*.3)*3));
      disc("I",15+d,57-Math.round(4*Math.sin(d*.3)),2);
    }
    return canvas;
  };
})();
return sumo_iso;
},
function(){
const quartzslug_iso = (() => {
  // 水晶のナメクジ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", q: "#363047", m: "#981859",
    p: "#ff90b5", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    u: "#ffcedc", r: "#de4180", f: "#49266a"
  };
  const body = { x: 2, y: 20, rows: [
    "...........................................K...........",
    "....................KK...................KKfK..........",
    "..................KKffKKKK..............KffffK.........",
    "................KKffffffffKKKK........KKffffffK........",
    "...............KffffffffffffffKKKK..KKiiiiiiiiiKK......",
    ".............KKfffffffffffffffffffKKiiiiiiiiiiiiiK.....",
    "...........KKffffffffffffffffggggggiiiiiiiiiiiiiiiK....",
    "..........KffffffffffffgggggggggggiiiiiiiiiiiiiiiiiK...",
    ".........KfffffffggggggggggggggggiiiiiiiiiiiiiiiiiihK..",
    "........KffffhhhhhhhhhhhhhhhhhhhiiiiiiiiiiiiiiiiiiihgK.",
    ".......KfffhhhhhhhhhhhhhhhhhhhhhiiiiiiiiiiiiiiiiiiiihK.",
    ".....KKffhhhhhhhhhhhhhhhhhhhhhhhiiiiiiiiiiiiiiiiiiihhK.",
    "....KffhhhhhhhhhhhhhhhhhhhhhhhhiiiiiiiiiiiiiiiiiiiihhgK",
    "...KfhhhhhhhhhhhhhhhhhhhhhhhhhhiiiiiiiiiiiuuuuuuuppphgK",
    ".KKhhhhhhiiiiiiihhhhhhhhhhhhhhhiiiiiiiiuuuuuuuuuuppphgK",
    "KhiiiiiiiiiiiiiiiihhhhhhhhhhhhhiiiippppuuuuuuuuuuuuuugK",
    "KfghiiiiiiiiiiWWWiiiihhhhhhhhhhiiiippppuumuuuuumuuuuugK",
    ".KfgghiiiiiiiiWWWiiiiiihhhhhhhhhiiiiuuuuuumuummuuuuuuK.",
    "..KffgghhiiiiiiiiiiiiiiiiihhhhhhiiiiuuuuuuummuuuuuuugK.",
    "...KffggghhiiiiiiiiiiiiiiiiihhhhhiiiuuuuuuuuuuuuuuuggfK",
    "....KffgggghhhiiiiiiiiiiiiiWWWWWihiiiuuuuuuuuuuuuuggffK",
    ".....KKffgggghhhiiiiiiiiiiiWWWWWiihhiiiuuuuuuuuggggfffK",
    ".......KffggggghhhhiiiiiiiiiiiiiiiihhhhhhhhhhgggggfffK.",
    "........KfffggggghhhhhhiiiiiiiiiiiiighhhhhggggggggffK..",
    ".........KffffffgggggggghhiiiiiiiiiiiiggggggggggfffK...",
    "..........KKfffffffggggggggggiiiiiiiiiiiiiigggffffK....",
    "............KKKKffffffgggggggggggiiiigggggggffffKK.....",
    "................KKKfffffffggggggggggggggggfffffK.......",
    "...................KKKKfffffffffffffffffffffffK........",
    ".......................KKKffffffffffffffffKKKK.........",
    "..........................KKKKfffffKKKKKKK.............",
    "..............................KKKKK...................."
  ] };
  const quartz = { x: 4, y: 1, rows: [
    "..................K...............",
    ".................KfK..............",
    "................KfmfK.............",
    "...............KfmmrfK............",
    "...............KfmprrfK...........",
    "..............KfmuprrfK...........",
    ".............KfmuuprrrfK..........",
    ".............KfmuuurrrmfK.........",
    "............KfmuuuurrrrmfK........",
    "...........KfmpuuuWprrrmfK........",
    "...........KfmuuuWWprrrrmfK.......",
    "..........KfmpuuuWWurrrrmmfK......",
    ".KK.......KfruuuWWWurrrrrmfK......",
    "KffKK.....KfrppWWWWprrrrrmfK......",
    "KffffKK...KfrpWWWWpprrrrrmfK.K....",
    ".KrpfffKKKfmrpWWWWpprrrrrmfKKfK...",
    ".KrrppfffffmmWWWWpprrrrrrmfKffK...",
    ".KfrpppffffmmWWWppprrrrrrmffrufK..",
    ".KfrrppppffmpWWpppprrrrrrmfruufK..",
    "..KfrrppppfmpWWpppprrrrrmmfuuufK..",
    "..KfrrppppfmpWppppprrrrrmmfuurrfK.",
    "..KfrrrpppfmpppppprrrrrrmmfuurrfK.",
    "..KffrrrpfmmpppppprrrrrrmmfurrrrK.",
    "...KfrrrrfmmpppppprrrrrrmmfurrrffK",
    "...KffrrrfmmmppppprrrrrrmmfrrrrffK",
    "...KffffrfmmmmpppprrrrrrmmfrrrffK.",
    "....KKfffrfmmmppprrrrrrmmmfrrrffK.",
    "......KKffrfmmmpprrrrrmmmmfrrffK..",
    "........KKfffmmmprrrrmmmmfrrfffK..",
    "..........KKffmmmrrrmmmmfrrrffK...",
    "............KKfmmmrmmmmfrrrffK....",
    "..............KfmmmmmffrrrrffK....",
    "...............KfmmmfrrrrrffK.....",
    "................KfmfrrrrffffK.....",
    "................KrfrfffffffK......",
    ".................KfffffffKK.......",
    ".................KfffKKKK.........",
    "..................KKK............."
  ] };
  const eyeA = { x: 26, y: 2, rows: [
    ".........K..........",
    "......KKKhKKK.......",
    "....KKiiiiihhKK.....",
    "...KiiiiiiiihhhK....",
    "..KiiiiWWWWWWWhgK...",
    ".KiiiiWWWWWWWWWggK..",
    ".KiiiWWWWWWqqqWWgK..",
    "KhiiWWWWWWqqqqqWifK.",
    "KhiiWWWWWqqqWWqqWfK.",
    "KhiiWWWWWqqqWWqqifK.",
    "KhhWWWWWWqqqqqqqiiK.",
    "KhhhWWWWWqqqqqqqifK.",
    "KhhhWWWWWqqfffqqifK.",
    "KghhWWWWWWqqqqqiifK.",
    ".KghhWWWWWWqqqiifK..",
    ".KggggiWWiiiiiiffK..",
    "..KggggiiiiiiiffK...",
    "...KfggggfffffffK...",
    "....KKfffffffiggK...",
    "......KKffiiiihgfK..",
    "........KhhiiihgfK..",
    "........KfhiiiiggK..",
    "........KfhiiiihgfK.",
    ".........KhhiiihgfK.",
    ".........KfhiiiiggK.",
    ".........KfhiiiihgfK",
    "..........KhhiiihgfK",
    "..........KfhiiihgfK",
    "..........KfhhhhhgfK",
    "...........KfhhhggfK",
    "...........KfffffffK",
    "............KfffffK.",
    ".............KKKKK.."
  ] };
  const eyeB = { x: 43, y: 0, rows: [
    ".....KKKKKKK.....",
    "....KhiiiihhK....",
    "...KiiiiiihhhK...",
    "..KiiiiWWWWWhgK..",
    ".KiiiiWWWWqqqhgK.",
    ".KiiiWWWWqqqqqgK.",
    "KhiiWWWWqqqWWqqfK",
    "KhiiWWWWqqqWWqqfK",
    "KhhiWWWWqqqqqqqfK",
    "KhhhWWWWqqqqqqqfK",
    "KghhWWWWqqfffqqfK",
    ".KhhhWWWWqqqqqfK.",
    ".KgghhiWWiqqqffK.",
    "..KggggiiiiiffK..",
    "..KhfgggfffffK...",
    "..KhifffffffK....",
    "..KhiiihggfK.....",
    "..KhiiihgffK.....",
    "..KiiiihgfK......",
    ".KhiiiihgfK......",
    ".KhiiihhgfK......",
    ".KhiiihggfK......",
    ".KhiiihgffK......",
    ".KiiiihgfK.......",
    "KhiiiihgfK.......",
    "KhiiihhgfK.......",
    "KhiiihggfK.......",
    "KhiiihgffK.......",
    "KhhhhhgfK........",
    "KfhhhggfK........",
    "KfffffffK........",
    ".KfffffK.........",
    "..KKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 16, 1, 1);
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
    const t = frame % 54;
    const a=t*Math.PI/27;
    const x=Math.round(2*Math.sin(a)),y=Math.round(2*Math.cos(a));
    turn(eyeA,41,28,-.13*Math.sin(a)*180/Math.PI,x,y,true);
    turn(eyeB,47,28,.15*Math.sin(a+1)*180/Math.PI,x,y,true);
    const w=body.rows[0].length,h=body.rows.length;
    for(let j=y;j<h;j++){
      const row=body.rows[Math.floor((j-y)*h/(h-y))];
      for(let i=-x;i<w+x;i++){
        const c=row[Math.floor((i+x)*w/(w+2*x))];
        if(c!==".")dot(body.x+i,body.y+j,c);
      }
    }
    const bump=Math.round(1.5*Math.sin(a-1)+y*.4);
    paint(quartz,-x,bump);
    for(const [u,v,time] of [[9,19,3],[21,9,15],[33,17,27]]){
      if(t>time&&t<time+8)star(u-x,v+bump,2,"W");
    }
    return canvas;
  };
})();
return quartzslug_iso;
},
function(){
const robin_iso = (() => {
  // 赤胸のコマドリ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", h: "#512531", o: "#ff6b22",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const bird = { x: 0, y: 1, rows: [
    "................................KKKKK........................",
    "............................KKKKOOOOOKKKK....................",
    "..........................KKTTTTTTTTOOOOOKK..................",
    "........................KKTTTTTTTTTTTTOOOOOKK................",
    ".K.....................KTTTTTTTTTTTTTTTOOOOOJK...............",
    "KHK...................KTTTTTTTIIIIIIIITOOOOOOJK..............",
    "KHHKK................KTTTTTTIITTTTTTTTIIOOOOOJJK.............",
    "KHHHHK..............KTTTTTIITTTTTTTTTTTTIIOOOOJJK............",
    "KHHJHHK............KOTTTIITTTTTTTTTTTTTTOOOOOOJJJK...........",
    ".KHJJHHKK..........KTTTTTTTTTTTTTTTTTTooooOOOOJJJK...........",
    ".KHJJJHHHKK......KKOTTTTTTTTTTTTTTTTTTTTToooOOJJJHK..........",
    ".KHHTJJHHHHKKKK.KTITTTTTTTTTTTTTTTTTTTTTTTooooJJJJK..........",
    ".KHHJTJJHHHHHHHKIIOTTTTTTTTTTTTGGGGTTHHHHHTToooJJJHK.........",
    ".KHHJJTJJJJJHHHIIIOTTTTTTTTTTTGGGGGGHKKKKKHTooooJJHK.........",
    ".KHHJJJTTJJJJJIIIIOOTTTTTTTTTGGGGGGHKKKWWWKHTooooJHK.........",
    "..KHHJJJJTJJJTIhhhhhhhhhhTTTGGGGGGGKKKKWWWKKTTooooHK.........",
    "..KHHJJJJJTTTIhHHHHHHHHHHhTGGGGGGGHKKKKKKKKKHTooooHK.........",
    "..KHHJJJJJJJThHHHOOOHJJHHHhGGGGGGGHKKKKKKKKKHToooooK.........",
    "..KHHHJJJJJhhHHHOOOOOOOOHHHhGGGGGGHKKKKKKKKKHGGooKKK.........",
    "...KKHHHJJhHHHJOOOOOOOOOOHHHhGGGGGGKKKKKKKKKGGGKKHHKKK.......",
    ".....KKHHhHHHJOOOTTTTTOOOOJHhGGGGGGHKKJJJKKHGGKHGGHHKKK......",
    ".......KhHHHJOOTTOOOOOOOOOJJHhGGGGGGHKKKKKHTTTKHGGGGHHKK.....",
    ".....KKhHHHJOTTOOOOJJJJOOOOJJHhGGGGGTHHHHHTTTTKHGGGGGGHKKK...",
    "....KhhHHHJTTOOOJJJJJJJJJJJJHHHhGGTTTTTTTTTTTTKHGGGGGGGGKKK..",
    "...KhHHHHJTOJJJJJJHHHHJJJJJHHHhGGTTTTTTTTTTTTTKHHHHHHGGGGGKK.",
    "..KhHHHHJJJJJJJJHHJJJJJJJJHHHHhGGTTTTTTTTTTTTTKHHHHHHHHHHHHKK",
    ".KhHHHHJJJJJJJHHJJJJJJJJJHHHHhGGTTTTTTTTTTTTTooKKKKKKKKKKKKK.",
    ".KhHHHJJJJJJHHJHJJJJJTTJHHHHhTGGTTTTTTTTTTTTooooooooKKKKKKK..",
    ".KhHHJJJJHHHHHHJJJJTTJHHHHHhTTGTTTTTTTTTTTTToooooooK.........",
    ".KhHHHHHHHHHHHJJJTTHHHHHHHHhoTTTTTTTTTTTTToooooooooK.........",
    ".KhHHHHHHHHHHJJHHHHHHHHHHHhoooTTTTTTTTTTToooooooooK..........",
    ".KhHHHHHhHHHHHHHHHHHHHHHhhoooooooTTTTTooooooooooooK..........",
    ".KhHHhhhHHHHHHHHHHHHhhhhIIoooooooooooooooooooooooK...........",
    "..KhhKKhHHHHHHHhhhhhFFFFFFFooooOOoooooooooooooooOK...........",
    "...KKKhHHHhhhhhOIFFFFFFFFFFFoooooOOOooooOOOooooOOK...........",
    "......KhhhKKKJJOOIFFFFFFFFFFFoooooooOOOOooooooOOK............",
    ".......KKK...KJJJIIFFFFFFFFFFFFooooooooooooooOOOK............",
    "..............KJJJIIIIIFFFFFFIIIIoooooooooOOOOOK.............",
    "...............KJJJIIIIIIIIIIIIIIIIIIIIOOOOOOOK..............",
    "................KHJJOIIIIIIIIIIIIIIIOOOOOOOOOK...............",
    ".................KKHHHOOIIIIIIIIOOOOOOOOOOOKK................",
    "...................KKHHHOOOOOOOOOOOOOOOOOKK..................",
    ".....................KKKHHHHOOOOOOOOOKKKK....................",
    "........................KKKKKKKKKKKKK........................"
  ] };
  const lower = { x: 46, y: 23, rows: [
    ".KKK.........",
    "KHHHKKKKK....",
    "KHTTTTHHHKKK.",
    ".KTTTTTTTTHHK",
    ".KHTTTTTHHHK.",
    ".KHTTHHHHKK..",
    "..KHHHHKK....",
    "..KHHKK......",
    "...KK........"
  ] };
  const feet = { x: 20, y: 32, rows: [
    "...................K.......",
    "..................KHK......",
    ".................KHHHK.....",
    "....K............KHHHK.....",
    "...KHK...........KHHHK.....",
    "..KHHHK.........KHHHK......",
    "..KHHHK.........KHHHK......",
    "..KHHHK.........KHHHK......",
    ".KHHHK..........KHHHK......",
    ".KHHHK..........KHHHK......",
    ".KHHHK.........KHHHK.......",
    ".KHHHK.........KHHHKKKK....",
    ".KHHHK.........KHHTTHHHKK..",
    "KHHHK..........KHHHHTTHHHK.",
    "KHHHKKKK.......KHHHHHHTTHHK",
    "KHHTTHHHKK.....KHHHKKKKHHK.",
    "KHHHHTTHHHK.....KHK....KK..",
    "KHHHHHHTTHHK.....K.........",
    "KHHHKKKKHHK................",
    ".KHK....KK.................",
    "..K........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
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
    const t = frame % 48;
    const a=Math.PI*Math.min(t,19)/19;
    const y=-Math.round(Math.sin(a)*10),dx=Math.round(Math.sin(2*a)*2);
    const chirp=Math.max(0,1-Math.abs(t-27)/4,1-Math.abs(t-37)/4);
    paint(feet,dx,y+Math.round(.34*y));
    turn(lower,47,25,.55*chirp*180/Math.PI,dx,y,true);
    paint(bird,dx,y);
    if(chirp>.5)line("P",49,28,51,28);
    return canvas;
  };
})();
return robin_iso;
},
function(){
const grapnel_iso = (() => {
  // 忍びの鉤縄　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", J: "#aa5128"
  };
  const coil = { x: 0, y: 30, rows: [
    "...............KKKKKKKKKKKKK...............",
    "............KKKHHHHHHHHHHHHHKKK............",
    "..........KKHHHGGGGGGGGGGGGGHHHKK..........",
    ".........KHHGGGGGGGJGGGGGGJGGGGHHK.........",
    ".......KKHGGGGGGGGJGGGGGGJGGGGGGGHKK.......",
    "......KHHGGGGJGGGJYGGGGGJYGGGGGJGGHHK......",
    ".....KHGGGGGJGGGGGGGJJJGGGGGGGJGGGGGHK.....",
    ".....KHGGJGJYGGJJJJJJJJJJJJJGJYGGGGGHK.....",
    "....KHGGJGGGGJJJJJJJHHHJJJJJJJGGGGGJGHK....",
    "...KHGGJYGGJJJJHHHHHGGJHHHHHJJJJGGJGGGHK...",
    "...KHGGGGGGJJHHGGGJJJGGGGGGGHHJJGJYGGGHK...",
    "..KHHGGGJGJHHJJJJJJJJJJJJJJGJYHHJGGGJGHK...",
    ".KHGHGGJGGGHJJJJJJHHHJJJJJJJJGGHGGGJGGHK...",
    "KHGGHGJYGGGHHHHHHHJYGHHHHHHJJJHHGGJYGGHK...",
    "KHGGHJOOOOJOOHHGGGGGGJJJGGGHHHOOOJOOOJHK...",
    "KHGGHJJOOJOOOOOHHHHHJJJHHHHHOOOOJOOOJJHHK..",
    "KHGGJHJOJYOOOOOHHHOOHHHOOOOOJOOJYOOOJHJGHK.",
    "KHGJYGHJJOOOOOHGHHHOOOJOOOOJOOOOOOJJHHGGGHK",
    "KHJOOOHJJJOOOJYGGHHOOJOOOOJYOOOOOJJJHHGGGHK",
    "KHJJOOJHHJJJOOYGGHHOJYOOOOOOOOOJJJHHJHGJGHK",
    ".KHJJJYOOHJJJHYGGHOOOOOOOOOOJJJJJHJJHGJGGHK",
    "..KHJJOOOOHHJYGGHHJJJJJJJJJJJJJHHJJHGJYGGHK",
    "..KHHJJOOOOJHYGGHHJJJJJJJJJJHHHOJJHOJOOOJHK",
    "..KHJHJJJJOOOYGGHHHHHHHHHHHHOJJJJHOJOOOJJHK",
    "...KHJHJJJJJJYGGHHOOOOOOOOJJJJJJHOJYOOJJHK.",
    "....KHJHHHJJYGGGHHJJJJJJJJJJJHHHOOOOOJJHK..",
    ".....KHJJJHHYGGHHJJJJJJJJJHHHYOOOOOJJJHK...",
    "......KHJJJJYGGHHHHHHHHHHHOOOOOOOJJJJHK....",
    ".......KHHJJGGGHHOOOOOOOOOOOOOJJJJJHHK.....",
    "........KKHHJGHHJJJJJJJJJJJJJJJJJHHKK......",
    "..........KKHHHJJJJJJJJJJJJJJJHHHKK........",
    "............KKKHHHHHHHHHHHHHHHKKK..........",
    "...............KKKKKKKKKKKKKKK............."
  ] };
  const hook = { x: 21, y: -2, rows: [
    "............KKKK...........................",
    "...........KqqqqKKK........................",
    ".........KKqBBBBqqqKKK.....................",
    "........KqqBAABBBBBqqqKK...................",
    ".......KqBBABBAAABBBBBqqKK.................",
    "......KqBAABBBBBBAAABBBBqqK................",
    ".....KqBABBBBDDDDBBBAABBBBqK.KKK...........",
    "....KqDABBBDDDDDDDDDBBAABBBqKqqqKK.........",
    "....KqBABBDDDqqqqDDDDDBBABBYYYYYGOK........",
    "...KqDABBBDqqKKKKqqqqqqqqqYYWWYYGGOK.......",
    "...KqDABBDDqK..KKKqqBBBBBBYYWWYYGGOKKK.....",
    "...KqBABBDqK.KKqqqBBAAAAAGYYYYYGGGOHqqK....",
    "..KqDABBBDqKKqqBBBAABBBBqGYYYYGGGOOHBBqK...",
    "..KqAABBDDqKqBBAAABBBBDqCGGGGGGGGOOHBBDqK..",
    "..KqWAAAAqqqBAABBBBBDDqCCWGGGGGOOOHABBBqK..",
    ".KqAWAAADqBBABBBBDDDDqCCWCOOOOOOHHHBABBDqK.",
    ".KqWAADDqBAABBBDDDDDqCCWCCAHHHHHHHDDABBBqK.",
    "KqAWAqqqBABBBBDDDqqqCCWCCAABBDDqBqqDBABBDqK",
    "KqAqqKqDABBBDDDqqKqCCWCCAABBDDqBBDqDDABBDqK",
    ".KqKKKqDABBDDDqKKqACWCCAABBDDqABBDqqDABBDqK",
    "..K..KqDABBDqqK.KqCCWCAABBDDqDABBBqqDABBDqK",
    ".....KqDABBDqKKKqCCWCCABBDDqqDBABBDqDABBDqK",
    ".....KqAABBDqqqqCCWCCAABBDqKqDDABBDqDABBDqK",
    ".....KqWAAAqGGGCCWCCAABBDqK.KqBABBDqDABBDqK",
    "....KqAWAAAqGYGGWCCAABBDDqKKqDABBBDqDABBDqK",
    "....KqWAADDqqqYGGCAABBDDqK.KqDABBDDqDABBDqK",
    "...KqAWAqqqGGGqqGGABBDDqK..KqBABBDqqBABBDqK",
    "...KqAqqqGGGGGGGqYGBDDqK..KqDABBBDqDABBBDqK",
    "....KqKqGGGHHHGGGqYGDqK.KKKqBABBDDqAABBDDqK",
    ".....KqGGHHHHHHHGGqYGqKKqqqBABBBDqqWAAAAqK.",
    ".....KqGGHYYGHHHGGqGGqKqBBBABBBDDqAWAAADqK.",
    ".....KqGGYYYYGHHGGqGGqqAAAABBBDDqqWAADDqK..",
    ".....KqGGYYYGGHHGGqqqKqWAAAABDDqqAWAqqqK...",
    ".....KqGGGGGGJHHGGqKKqAWAAADDDqKqAqqKKK....",
    "......KqGGJJJHGGGqK.KqWAADDDDqK.KqKK.......",
    ".......KqGGGGGGGqK.KqAWAqqqqqK...K.........",
    "........KqqGGGqqK..KqAqqKKKKK..............",
    ".........KKqqqKK....KqKK...................",
    "...........KKK.......K....................."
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
    const k=(t+23)%60;
    const pull=Math.max(0,Math.min(1,(k-8)/7,(52-k)/20));
    const x=Math.round((pull-1)*17),y=Math.round((1-pull)*12);
    paint(coil);
    for(const [r,c] of [[3,"K"],[2,"O"],[1,"G"]]){
      for(let j=0;j<=24;j++){
        const u=j/24;
        const rx=Math.round(19+(14+x)*u+(1-pull)*12*Math.sin(Math.PI*u));
        const ry=Math.round(50+(y-21)*u);
        disc(c,rx,ry,r);
      }
    }
    turn(hook,33,29,.35*(pull-1)*180/Math.PI,x,y,true);
    if(k>14&&k<20)star(49,7,2,"W");
    return canvas;
  };
})();
return grapnel_iso;
},
function(){
const fruitcrepe_iso = (() => {
  // いちごのクレープ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    m: "#981859", p: "#ff90b5", V: "#154336", T: "#ea9647",
    u: "#ffcedc", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    r: "#de4180"
  };
  const cone = { x: -1, y: -1, rows: [
    "..............................KK......................",
    "...................KKK.....KKKVVK.....................",
    "..................KVVVKKKKKVVVVVVK....................",
    ".................KVVVVVVVVVVVVVVVVKK......KKKKK.......",
    ".................KVVVVVVVVVVVVVVVVVVKKK..KHHHHHKK.....",
    "........KKKKK...KVVVVVVVVVVVVVVVVVVVVVVKKHFFFFFHHK....",
    "......KKHHHHHKK..KVVVVVVVVVVVVVVVVVVVKKHHFFWFFFFFHK...",
    ".....KHHFFFFFHHK..KMVVVVVVVRRVVVVRRRRKHFFFWYYYYFFFHK..",
    "....KHFFFFFWFFFHKKMRRFFVVRRRRRRRRRRRRHFFWWYYYYYYFFOHK.",
    "...KHFFFYYWYYFFFHMRRRFFRRRRRRRRRRRRRHIFWYYYYYYYYYFFHK.",
    "...KHFFYWWYYYYYFFHMRRRRRRRRRRRRRRRRRHFYYYYYYYYYYYFFOHK",
    "..KHFFYWYYYYYYYYFIHMRRRRRRRRRRRRRRRHIFYYYOYYOOYYYYFIHK",
    ".KHOFFYYYYYYYYYYYFHMMRRRRRRRRRRRRRRHFFYYYYIIYYYYYYFIHK",
    ".KHOFFYYYOYYOOYYYFIHMMRRRRRRRRRRRRMHFYYYYYYOYYYYYYFIHK",
    ".KHIFYYYYYIIYYYYYFFHMMMRRRRRRRRRRMHIFYYYYOYYOYYYYFFIHK",
    ".KHIFYYYYYYOYYYYYYFHWMMMRRRRRRRRMMHIFYYYYYYYYYYYYFIOHK",
    ".KHIFFYYYOYYOYYYYYFIHMMMMRRRRRRMMMHIFFYYYYYYYYYYYFIOHK",
    ".KHOIFYYYYYYYYYYYFFIHWMMMMRRRRRMMWHIFFYYYYYYYYYYFIIHK.",
    ".KHOIFYYYYYYYYYYYFFIHWWMMMMRRRMMWWHOIFFYYYYYYYYFFIOHK.",
    ".KWHIIFYYYYYYYYYYFFOHWWMMMMMRMMMWWHOIFFFYYYYYFFFIIOHJK",
    ".KWHOIFFYYYYYYYYFFIOHWWWMMMMMMMWWWHOOIFFFFFFFFIIIOHJJK",
    "KJWHOIIFFFYYYYYFFFIOHWWWWWWWWWWWWWWHOOIIFFFFFIIIOHSJK.",
    ".KCWHOIIFFFFFFFFFIOOHWWWWWWWWWWWWCCHOOOIIIIIIIOOHSSJK.",
    ".KCCWHOIIIFFFFFIIOOHWWWWWWWWWWWCCCCCHOOOOOOOOOOHSSSK..",
    "..KCCWHOOIIIIIIIOOHWWWWWWWWWCCCCCCCCCHHOOOOOOHHSSSJK..",
    "..KCCCCHOOOOOOOOOOHWWWWWWCCCCCCCCCCCCCAHHHHHHSSSSSK...",
    "...KCCCCHHOOOOOOHHCCCCCCCCCCCCCCCCCAAAAAAAASSSSSSJK...",
    "....KACCCCHHHHHHCCCCCCCCCCCCCCCCCAAAAAAAASSSSSSSJK....",
    "....KJAACCCCCCCCCCCCCCCCCCCCCAAAAAAAAAASSSSSSSSJJK....",
    ".....KJJAAAAACCCCCCCCCCAAAAAAAAAAAAAASSSSSSSSIJJK.....",
    ".....KJJJSAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSSSIJJJK.....",
    "......KJJJIISAAAAAAAAAAAAAAASSSSSSSSSSSSSIIIIJJK......",
    "......KJJJJIIIISSSSSSSSSSSSSSSSSSSSSSSIIIIIIJJJK......",
    ".......KJJJJIIIIIIISSSSSSSSSSSSSSSIIIIIIIIIJJJJK......",
    "........KJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJK.......",
    "........KJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJK.......",
    ".........KJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJK........",
    ".........KJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJK........",
    "..........KJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIJJJK.........",
    "...........KJJJJIIIIIIIIIIIIIIIIIIIIIIIIJJJJK.........",
    "...........KJJJJJIIIIIIIIIIIIIIIIIIIIIIIJJJK..........",
    "............KJJJJJIIIIIIIIIIIIIIIIIIIIIJJJJK..........",
    "............KJJJJJJIIIIIIIIIIIIIIIIIIIIJJJK...........",
    ".............KJJJJJIIIIIIIIIIIIIIIIIIIJJJJK...........",
    "..............KJJJJJIIIIIIIIIIIIIIIIIIJJJK............",
    "..............KJJJJJJIIIIIIIIIIIIIIIIJJJJK............",
    "...............KJJJJJJIIIIIIIIIIIIIIJJJJK.............",
    "...............KJJJJJJIIIIIIIIIIIIIIJJJJK.............",
    "................KJJJJJJIIIIIIIIIIIIJJJJJK.............",
    ".................KJJJJJJIIIIIIIIIIIJJJJK..............",
    ".................KJJJJJJJIIIIIIIIIJJJJJK..............",
    "..................KJJJJJJJIIIIIIIIJJJJK...............",
    "..................KJJJJJJJJIIIIIIJJJJJK...............",
    "...................KJJJJJJJIIIIIIJJJJK................",
    "...................KJJJJJJJJIIIIJJJJJK................",
    "....................KJJJJJJJJIIIJJJJK.................",
    ".....................KJJJJJJJJIJJJJJK.................",
    ".....................KJJJJJJJJJJJJJK..................",
    "......................KJJJJJJJJJJJJK..................",
    "......................KJJJJJJJJJJJK...................",
    ".......................KJJJJJJJJJJK...................",
    "........................KKKKKKKKKK...................."
  ] };
  const cream = { x: 18, y: 0, rows: [
    "................S............",
    "...........SSSSSWS...........",
    ".........SSWWWWWWCS..........",
    "........SWWWCWWWCCS..........",
    ".......SWWCWWWWWCCCS.........",
    "......SWWCWWWWWCCCCS.........",
    "......SWWWWWWWWCCCWSS........",
    "......SWCWWWWCCCCCWCCS.......",
    "......SWWWCCCCCCCCWCCCS......",
    "......SCCCCCCCCCAAWWCCS......",
    "......SWCCCAAAAAAWWWCCS......",
    "......SWWAAAAAAACCCCCCS......",
    ".....SWWWWAAAACCCCCCAACS.....",
    "....SWWWWCCCCCCCCAAAACCCS....",
    "...SWWWCCCCCCAAAAAAACCCCS....",
    "..SWWWWWCCAAAAAAAACCCCCCSS...",
    ".SWWWWWWWWAAAAAACCCCCCACCCS..",
    ".SWWWWWWWWWCCCCCCCAAAAWCCCCS.",
    "SWWWWWWCCCCCCCCAAAAAWWWCCCCCS",
    "SWWWCCCCCCCAAAAAAAAWWWWCCCCS.",
    "SWCCCCCCAAAAAAAAAWWWCCCCCCCS.",
    "SWWCAAAAAAAAAAWWCCCCCCCCAAS..",
    "SCWWWWWWWWWWWCCCCCCCAAAAASS..",
    "SCWWWWWWWCCCCCCCCAAAAAAASSS..",
    "SWWWWWCCCCCCCAAAAAAAAAASSS...",
    ".SCCCCCCCCAAAAAAAAAAAASSSS...",
    ".SACCCAAAAAAAAAACAAAAASSSS...",
    "..SACAAAAAACCCCCAAAASSSSS....",
    "...SACCCCCCCCAAAAAASSSSS.....",
    "....SAAAAAAAAAAAAASSSSS......",
    ".....SAAAAAAAAASSSSSSS.......",
    "......SSSSSSSSSSSSSSS........",
    ".......SSSSSSSSSSSSS.........",
    "..........SSSSSSS............"
  ] };
  const berry = { x: 7, y: 9, rows: [
    "............KKK.........",
    "........KKKKMMMKK.......",
    ".....KKKMMMMRRRMMKK.....",
    "....KMMMRRRRRRRRRMMKK...",
    "...KMRRRRRRRPPPPRRRMMK..",
    "...KRRRPWWWPPPPPYRRRRMK.",
    "..KMRRPPWWWuuuuuMPRRRMK.",
    ".KMRRRPPPuuuuuuuuPPRRMK.",
    ".KMRRPPuuuuuuuuuuPPPRRMK",
    "KMRRPPPPuuuuuuuuPPPPRRMK",
    ".KMRRYPPPuuuuuuuPPPRRRMK",
    ".KMMRMPPPPuuuuuuPPYRRRMK",
    "..KMRRRRPPPuuuuuPPMRRMK.",
    "...KMRRRRPPPuuuPPPRRRMK.",
    "...KMMRRYRPPPuuPPRRRMK..",
    "....KMMRMRRPPPuPPRRMMK..",
    ".....KMRRRRRPPPPRRRMK...",
    ".....KMMRRRRPPYPRRMK....",
    "......KMMRRYRPMRRRMK....",
    ".......KMMRMRRPRRMK.....",
    ".......KMMMRRRRRMK......",
    "........KMMMMRRRMK......",
    ".........KMMMMRMK.......",
    "..........KKMMMMK.......",
    "............KKMK........",
    "..............K........."
  ] };
  const paper = { x: 0, y: 16, rows: [
    "...................................................K.",
    ".................................................KKOK",
    "...............................................KKOTOK",
    "..............................................KOTTTK.",
    ".K..........................................KKOTTFOK.",
    "KOKK......................................KKOTTFFTK..",
    ".KFOKK...................................KOTTFFTTOK..",
    ".KOFFOKK...............................KKOTTFTTTTK...",
    "..KTIFFOKK...........................KKOTTFFTTJJOK...",
    "..KOTIIFFOKK.......................KKOOTFFJJJJTTK....",
    "...KTIIIIFFOKK....................KOOTFJJJTTTTTOK....",
    "...KOTIIIIIFFOKK................KKOOTJJTTTTTTTTK.....",
    "....KTIIIIIIIFFOKK............KKOOTJJTTTTTTTTTOK.....",
    "....KOTIIIIIIIIFFOKK.........KOOOJJTTTTTTTTTTTK......",
    ".....KTIIIIIIIIIIFFOKK.....KKOOJJTTTTTTTTTTTmOK......",
    ".....KOTIIIIIIIIIIIFFOKK.KKOOTJFTTTTTTTTTTmmmOK......",
    "......KTIIIIIIIIIIIIIFFOKOOOJJTIITTTTTTTmmmmOK.......",
    "......KOTIIIIIIIIIIIIIIFFOJJIIITTTTTTTmmmrrmOK.......",
    ".......KTIIIIIIIIIIIIIIIJJIIITTTTTTTmmmrrrrOK........",
    "........KmmmIIIIIIIIIIJJIIITTTTTTTmmmrrrrrmOK........",
    "........KOmrrmmmIIIIIJIIITTTTTTTmmmrrrrrrrOK.........",
    ".........KmmpprrrmmmJIITTTTTTTmmmrrrrrrrWmOK.........",
    ".........KOmrpppprrrrmmmTTTTmmmrrrrrrrWWWWK..........",
    "..........KmmpppppppprrrrmmmmrrrrrrrWWWWWOK..........",
    "..........KOmrWWppppppprrrrrrrrrrrWWWWWWOK...........",
    "...........KmWWWWWWpppprrrrGGGrrWWWWWWrmOK...........",
    "...........KOmWWWWWWWWWrrrYYYYGWWWWWrrrOK............",
    "............KmmpWWWWWWWWWYYYYYGGWWrrrrmOK............",
    "............KOmmpppWWWWWGYYYYGGOHrrrrrmK.............",
    ".............KTmpppppppWGYYYGGGOHrrrrmOK.............",
    "..............KmmpppppppGGGGGGOOHrrrrmOK.............",
    "..............KTmppppppppGGGOOOHrrrrmOK..............",
    "...............KmmppppppprOOOHHrrrrrmOK..............",
    "...............KOmppppppprrHHHrrrrrmOK...............",
    "................KmmpppppprrrrrrrrrrmOK...............",
    "................KOmpppppprrrrrrrrrmOK................",
    ".................KOmpppppprrrrrrrrmOK................",
    ".................KOmmrpppprrrrrrrmOK.................",
    "..................KOmrrrpprrrrrrrmOK.................",
    "..................KOmmrrrrrrrrrrmOK..................",
    "...................KOmrrrrrrrrrrmOK..................",
    "...................KOmmrrrrrmmmmOK...................",
    "....................KOmmmmmmmmmmOK...................",
    ".....................KmmmmmmmmOKK....................",
    "......................KmmmOOOKK......................",
    ".......................KKKKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 11, 1, 1);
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
    const t = frame % 54;
    const dip=(.5-.5*Math.cos(t*Math.PI/27))**2;
    paint(cone);
    paint(cream,Math.round(dip),2-Math.round(5*dip));
    turn(berry,18,20,.21*dip*180/Math.PI,Math.round(2*dip),Math.round(7*dip),true);
    paint(paper);
    return canvas;
  };
})();
return fruitcrepe_iso;
},
function(){
const cementmixer_iso = (() => {
  // ミキサー車　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", V: "#154336",
    T: "#ea9647", d: "#64ceff", n: "#bcf4ff"
  };
  const chassis = { x: 5, y: 12, rows: [
    ".......................................KK................",
    ".....................................KKnnKK..............",
    ".....K.............................KKnnnnnnKK............",
    "....KVKK.........................KKnnnnnnnnnnKK..........",
    "....KVVVK........K.............KKnnnnnnnnnnnnnnKK........",
    "....KVVVVKK....KKBKK.........KKnnnnnnnnnnnnnnnnnnKK......",
    "...KVVVVVVVK.KKBBBBBKK.....KKnnnnnnnnnnnnnnnnnnnnnnKK....",
    "...KVVVVVVVVKBBBBBBBBBKK.KKnnnnnnnnnnnnnnnnnnnnnnnnnnKK..",
    "...KVVVVVVVVBBBBBBBBBBBBKWnnnnnnnnnnnnnnnnnnnnnnnnnnnWWK.",
    "...KVVVVVVVVBBBBBBBBBBBBKcWWnnnnnnnnnnnnnnnnnnnnnnnWWccK.",
    "...KVVVVVVVVBBBBBBBBBBBBKcccWWnnnnnnnnnnnnnnnnnnnWWccacK.",
    "..KVVVVVVVVVBBBBBBBBBBBBKcccccWWnnnnnnnnnnnnnnnWWccaaacK.",
    ".KKVVVVVVVVVVBBBBBBBBBBBKccaacccWWnnnnnnnnnnnWWccaaadacK.",
    "KABVVVVVVVVVVBBBBBBBBBBBKccaaaacccWWnnnnnnnWWccaaadddacK.",
    "KVAAVVVVVVVVVBBBBBBBBBBBKccaddaaacccWWnnnWWccaaadndddacK.",
    "KVVVAKKKVVVVVBBBBBBBBBBBKccaddddaaacccWWWccaaadnnndddacK.",
    "KVGKKBBDKKVVVBBBBBBBBBBBKccadddnddaaaccbcaaadnnnnddddacK.",
    "KOKBBBBBBDKVVVBBBBBBBBBBKccaddndnnddaccbaadnnWnnnddddacK.",
    "KKBBBBBBBDDKVVVVBBBBBBBBKccadnddddndaccbannnWnnndddddacK.",
    "KBBqqqqqBDDqKVVVVVBBBBBBKccaddddddddaccbannWnnnndddddacK.",
    "KBqqCCAqqDDqKVVVVVVVBBBBKccaaaddddddaccbanWnnnndddddaacK.",
    "KqqCCCAAqqDqKVVVVKKKVVBBKccccaaaddddaccbannnnnndddaaaccK.",
    "KqqCSSBAqqDqKGGKKBBDKKVVKWcccccaaaddaccbannnnnddaaaccWWK.",
    "KqACSSBSBqDqKOKBBBBBBDKVKcWWcccccaaaaccbannnndaaaccWWccK.",
    "KqqABBDSqqqqKKBBBBBBBDDKKbbcWWcccccaaccbanndaaaccWWGGGcKK",
    "KqqSSSSBqqqqKBBqqqqqBDDqKbbbbcWWcccccccbadaaaccWWccGGGAKK",
    ".KqqBBBqqqqKKBqqCCAqqDDqKbbbbbbcWWcccccbaaaccWWccaaGGGcKK",
    "..KqqqqqqqKqKqqCCCAAqqDqKbbbbbbbbcWWcccbaccWWccaacAAcccKK",
    "...KKqqqKKKKKqqCSSBAqqDqKbbbbbbbbbKKKWcbcWWccaacAaaccccKK",
    ".....KKK....KqACSSBSBqDqKabbbbbbKKBBDKKWGGGGccAaaccccaaKK",
    "............KqqABBDSqqqqKaaabbbKBBBBBBDKGGGGAaaccccaaaaKK",
    "............KqqSSSSBqqqqKKaaaaKBBBBBBBBDKGGGcccccaaaaKKDK",
    ".............KqqBBBqqqqKVVKKaKBBqqqqqBBDDKcccccaaaaKKDDqK",
    "..............KqqqqqqqKqqqVVKBqqqCCAqqqDDqKccaaaaKKDDqqqK",
    "...............KKqqqKKKKqqqqKBqCCCCCASqDDqKaaaaKKDDqqqqK.",
    ".................KKK....KKqqKqqCCCCCASqqDqKaaKKDDqqqqKK..",
    "..........................KKKqACCSSBASBqDqKKKDDqqqqKK....",
    "............................KqACCSSBASBqqqKDDqqqqKKK.....",
    "............................KqSAABBDSSBqqqKqqqqKKKK......",
    "............................KqqAAAASSBqqqqKqqKKKK........",
    ".............................KqBSSSSBBqqqKqKK............",
    ".............................KqqqBBBqqqqKKK..............",
    "..............................KKqqqqqqqKK................",
    "................................KKqqqKK..................",
    "..................................KKK...................."
  ] };
  const drum = { x: 2, y: 0, rows: [
    "...........KKKKKKKKKKK................",
    ".........KKWWWWWWWWWWWKK..............",
    ".......KKWWWWWWWWWWWWWWWK.............",
    "......KWWWWWWWWWWWWBBWWWWKK...........",
    ".....KWWWWWWWWWBBBBBBBWWWWWK..........",
    "....KCCWWWWWWBBBBBBABWWWWWWWKK........",
    "...KCCCCCWWWBBBBBAAWWWWWWWWWWWK.......",
    "..KCCCCCCCWBBBBAAWWWWWWWWWWWWWWK......",
    ".KACCCCCCCBBBAAWWWWWWWWWWWWWWWWWK.....",
    ".KAACCCCCBBBAWWWWWWWWWWWWWWWWWWWWK....",
    "KAAAACCCBBBACCCWWWWWWWWWWWWWWWWWWWK...",
    "KAAAAACBBBACCCCCWWWWWWWWWWWWWWWWWWK...",
    "KAAAAABBBACCCCCCCCWWWWWWWWWWWWWWWWK...",
    "KAAAAABBACCCCCCCCCCWWWWWWWWWWWWWWWWK..",
    "KAAAABBBAAACCCCCCCCWWWWWWWWWWWWWWWBBK.",
    "KAAAABBAAAAAACCCCCCCWWWWWWWWWWWWBBBBBK",
    "KSSAABBAAAAAACACCCCCCCWWWWWWWWBBBBBBAK",
    "KSSSBBBAAAAAAAAACCCCCCCWWWWWWBBBBBAAK.",
    "KSSSBBBAAAAAAAAAAACACCCCWWWBBBBBAAWK..",
    "KSSSBBAAAAAAAAAAAACACCCCCBBBBBAAWCCK..",
    "KSSBBBASSAAAAAAAAAAACCCCBBBBAACCCCCK..",
    "KSSBBBSSSASAAAAAAAAAACCBBBAACCCCCCAK..",
    ".KSSBSSSSSSASAAAAAAAAABBBACCCCCAAAAK..",
    ".KSSSSSSSSSSSSSAAAAAABBBAAAAAAAAAASK..",
    ".KSSSSSSSSSSSSSSSASAABBBAAAAAAAASSSK..",
    "..KSSSSSSSSSSSSSSSSSBBBAAAAAAASSSSK...",
    "...KBSSSSSSSSSSSSSSBBBAAAASSSSSSSBK...",
    "....KBSSSSSSSSSSSSBBBASSSSSSSSSBBK....",
    ".....KBBSSSSSSSSSBBBASSSSSSSBBBBK.....",
    "......KKBSSSSSSSSBBBASSSSBBBBBBK......",
    "........KBBBBSSBBBBABBBBBBBBBBK.......",
    ".........KKBBBBBBBABBBBBBBBBBK........",
    "...........KBBBBBBBBBBBBBBBKK.........",
    "............KKBBBBBBBBBBKKK...........",
    "..............KKKKKKKKKK.............."
  ] };
  const chute = { x: 1, y: 8, rows: [
    ".KK..............",
    "KSSKKK...........",
    "KSSSSSK..........",
    "KDSWSSSK.........",
    "KDSWWSSSK........",
    "KDSWWWSSDK.......",
    "KDSWWWWSSDK......",
    ".KDSWWWWSSDK.....",
    ".KDSSWWWWSSKKK...",
    ".KDDSSWWWYYYGGK..",
    ".KDDDSSWYYYYYGOK.",
    ".KDDDDSSYYYYYGGK.",
    ".KDDDDDGYYYYGGOOK",
    "..KDDDDGYYYGGGOHK",
    "...KKDDGGGGGGOOHK",
    ".....KDDGGGGOOHK.",
    "......KDOOOOOHHK.",
    ".......KKHHHHHK..",
    ".........KKKKK..."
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
    const t = frame % 48;
    paint(chassis);
    each(drum,(x,y,c)=>{
      const stripe=(x-.58*y-.016*(y-17)**2+96+t)%12;
      if(stripe<5&&x>8&&x<37&&"SACW".includes(c))c=c==="W"?"G":c==="C"?"T":"O";
      dot(x,y,c);
    });
    const lower=Math.max(0,Math.min(1,(t-8)/10,(40-t)/12));
    turn(chute,12,21,-1.1*lower*180/Math.PI,2,1,true);
    return canvas;
  };
})();
return cementmixer_iso;
},
function(){
const pinecone_iso = (() => {
  // 森の松ぼっくり　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#ca7026", H: "#733828", V: "#154336",
    U: "#4db349", L: "#adec55", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const core = { x: -2, y: 4, rows: [
    "............................K................................",
    "...........................KjK...............................",
    "..........K...............KjjjK..............................",
    ".........KUK.............KjjjjjK.............................",
    "........KUUUK............KjjjjjjK............................",
    "........KUUUK...........KjjjjjjjjK...........................",
    ".........KUUUK.........KjjjjjjjjjjK................K.........",
    ".........KUUUK........KjjjjjjjjjjjjK..............KUK........",
    "..K.......KUUUK......KjjjjjjjjjjjjjjK............KUUUK.......",
    ".KUK......KUUUK......KjjjjjjjjjjjjjjjK...........KUUUK.......",
    "KUUUK.....KVUUUK....KjjjjjjjjjjjjjjjjjK.........KUUUK........",
    "KUUUK.....KVULUK...KjjjjjjjjjjjjjjjjjjjK........KUUUK........",
    ".KUUUK....KVVULUK.KjjjjjjjjjjjjjjjjjjjjjK......KUUUK......K..",
    ".KUUUK....KVVULUKKjjjjjjjjjjjjjjjjjjjjjjK......KUUUK.....KUK.",
    "..KUUUK...KVVVULUKjjjjjjjjjjjjjjjjjjjjjjjK....KUUUVK....KUUUK",
    "..KUUUK...KVVVUULjjjjjjjjjjjjjjjjjjjjjjjjK....KULUVK....KUUUK",
    "..KVUUUK...KVVUUjjjjjjjjjjjjjjjjjjjjjjjjjjK..KULUVVK...KUUUK.",
    "..KVULUK...KVVVUjjjjjjjjjjjjjjjjjjjjjjjjjjK..KULUVVK...KUUUK.",
    "..KVVULUK..KVVVjjjjjjjjjjjjjjjjjjjjjjjjjjjK.KULUVVVK..KUUUK..",
    "..KVVULUK..KVVVjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKLUUVVVK..KUUUK..",
    "..KVVVULUK..KVVjjjjjjjjjjjjjjjjjjjjjjjjjjjjKULUVVVK..KUUUVK..",
    "..KVVVUULK..KVjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjLUUVVVK..KULUVK..",
    "...KVVVULUK..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjUUVVVVK.KULUVVK..",
    "...KVVVVULUK.KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjUVVVVVK.KULUVVK..",
    "...KVVVVVULUKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVVVVK.KULUVVVK..",
    "...KVVVVVULUKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVVVK..KLUUVUVK..",
    "....KVVVVVULUjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVVK.KKULUVUUUK..",
    ".....KVVVVVUjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVKKUULUVVUUUK..",
    "......KKVVVVjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKUULUVVUUUK...",
    "........KVVVjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjUUULVVVUUUK...",
    ".........KVjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjUULVVVUUUK....",
    "..........KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjUVVVVVUUUK....",
    "..........KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjUVVVVVUUUVK....",
    ".........KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVVVVVKULUVK....",
    ".........KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVVVVKKULUVVK....",
    "..........KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVVVK.KULUVVK....",
    "..........KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVKKKKULUVVVK....",
    "...........KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKKUULUUVVVK....",
    "............KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKUUUUULUVVVK.....",
    "............KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjUUUUULVVVVVK.....",
    ".............KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjUUUUULVVVVVVK.....",
    "..............KjjjjjjjjjjjjjjjjjjjjjjjjjjjjUUVVVLVVVVVVK.....",
    "..............KjjjjjjjjjjjjjjjjjjjjjjjjjjjUVVVVLVVVVKKK......",
    "...............KjjjjjjjjjjjjjjjjjjjjjjjjjjVVVVKKKKKK.........",
    "................KjjjjjjjjjjjjjjjjjjjjjjjjKKKKK...............",
    "................KjjjjjjjjjjjjjjjjjjjjjjKK....................",
    ".................KjjjjjjjjjjjjjjjjjjjjK......................",
    "..................KKjjjjjjjjjjjjjjjjKK.......................",
    "....................KKKjjjjjjjjjjjKK.........................",
    "......................KJJJjjjjjjjK...........................",
    ".....................KjJJJJJHjjKK............................",
    ".....................KJJJJJHHjjK.............................",
    ".....................KJJJJJHHjK..............................",
    ".....................KjJJJHHjjK..............................",
    ".....................KjHJHHHjK...............................",
    ".....................KjjjjjjjK...............................",
    "......................KjjjjjK................................",
    ".......................KKKKK................................."
  ] };
  const tip = { x: 17, y: 1, rows: [
    "........KK.........",
    ".......KjjKKK......",
    ".....KKjHHjjjKK....",
    "....KjjHHOOHHjjK...",
    "...KjHHOTTTOOHHjK..",
    "..KjHOTIIIITTTOjK..",
    "..KjHTITTTTTTOOHjK.",
    ".KjHOITTTTTTOOOOjK.",
    ".KjHTTTTTTOOOOOOHjK",
    ".KjTTTTOOOOOOOOJHjK",
    "KjHOOOOOOOOOOOJJHjK",
    "KjHHHOOOOOOOJJJHjK.",
    "KjHHHHHJJOOHHHJHjK.",
    ".KjHHJJHHHHJJJJjK..",
    ".KjHHJJJJJJJJJHjK..",
    ".KjHHHJJJJJJJJjK...",
    "..KjHHHHJJJJJHjK...",
    "..KjHHHHHHJJHjK....",
    "...KjHHHHHHHHjK....",
    "....KjjHHHHHjK.....",
    ".....KKjjHHjK......",
    ".......KKjjK.......",
    ".........KK........"
  ] };
  const crown = { x: 9, y: 8, rows: [
    "........KK..............KK.........",
    ".......KjjKKK..........KjjKKK......",
    ".....KKjHHjjjKK......KKjHHjjjKK....",
    "....KjjHHOOHHjjKKK..KjjHHJJHHjjK...",
    "...KjHHOTTTOOHHjjjKKjHHJOOOJJHHjK..",
    "..KjHOTIIIITTTOjHHjjHJOTTTTOOOJjK..",
    "..KjHTITTTTTTjjHHOOjHOTOOOOOOJJHjK.",
    ".KjHOITTTTTTjHHOTTjHJTOOOOOOJJJJjK.",
    ".KjHTTTTTTOjHOTIIIjHOOOOOOJJJJJJHjK",
    ".KjTTTTOOOOjHTITTTjOOOOJJJJJJJJJHjK",
    "KjHOOOOOOOjHOITTTjHJJJJJJJJJJJJJHjK",
    "KjHHHOOOOOjHTTTTTjHHHJJJJJJJJJJHjK.",
    "KjHHHHHJJOjTTTTOOjHHHHHJJJJHHHJHjK.",
    ".KjHHJJHHjHOOOOOOOjHHJJHHHHJJJJjK..",
    ".KjHHJJJJjHHHOOOOOjHHJJJJJJJJJHjK..",
    ".KjHHHJJJjHHHHHJJOjHHHJJJJJJJJjK...",
    "..KjHHHHJJjHHJJHHHHjHHHHJJJJJHjK...",
    "..KjHHHHHHjHHJJJJJJjHHHHHHJJHjK....",
    "...KjHHHHHjHHHJJJJJJjHHHHHHHHjK....",
    "....KjjHHHHjHHHHJJJJJjjHHHHHjK.....",
    ".....KKjjHHjHHHHHHJJHjKjjHHjK......",
    ".......KKjjKjHHHHHHHHjKKKjjK.......",
    ".........KK.KjjHHHHHjK...KK........",
    ".............KKjjHHjK..............",
    "...............KKjjK...............",
    ".................KK................"
  ] };
  const middle = { x: 7, y: 16, rows: [
    "........KK...................KK.........",
    ".......KjjKKK...............KjjKKK......",
    ".....KKjHHjjjKK...........KKjHHjjjKK....",
    "....KjjHHOOHHjjKK.....KK.KjjHHJJHHjjK...",
    "...KjHHOTTTOOHHjjKKK.KjjKjHHJOOOJJHHjK..",
    "..KjHOTIIIITTTjHHjjjKjHHjHJOTTTTOOOJjK..",
    "..KjHTITTTTTjjHHOOHjjHHOjHOTOOOOOOJJHjK.",
    ".KjHOITTTTTjHHOTTTjHHOTjHJTOOOOOOJJJJjK.",
    ".KjHTTTTTTjHOTIIIjHOTIIjHOOOOOOJJJJJJHjK",
    ".KjTTTTOOOjHTITTTjHTITTjOOOOJJJJJJJJJHjK",
    "KjHOOOOOOjHOITTTjHOITTjHJJJJJJJJJJJJJHjK",
    "KjHHHOOOOjHTTTTTjHTTTTjHHHJJJJJJJJJJHjK.",
    "KjHHHHHJJjTTTTOOjTTTTOjHHHHHJJJJHHHJHjK.",
    ".KjHHJJHjHOOOOOjHOOOOOOjHHJJHHHHJJJJjK..",
    ".KjHHJJJjHHHOOOjHHHOOOOjHHJJJJJJJJJHjK..",
    ".KjHHHJJjHHHHHJjHHHHHJJjHHHJJJJJJJJjK...",
    "..KjHHHHJjHHJJHHjHHJJHHHjHHHHJJJJJHjK...",
    "..KjHHHHHjHHJJJJjHHJJJJJjHHHHHHJJHjK....",
    "...KjHHHHjHHHJJJjHHHJJJJJjHHHHHHHHjK....",
    "....KjjHHHjHHHHJJjHHHHJJJJjjHHHHHjK.....",
    ".....KKjjHjHHHHHHjHHHHHHJJHjjjHHjK......",
    ".......KKjjjHHHHHHjHHHHHHHHjKKjjK.......",
    ".........KKKjjHHHHHjjHHHHHjK..KK........",
    "............KKjjHHjKKjjHHjK.............",
    "..............KKjjK..KKjjK..............",
    "................KK.....KK..............."
  ] };
  const low = { x: 5, y: 25, rows: [
    "........KK......................KK.........",
    ".......KjjKKK..................KjjKKK......",
    ".....KKjHHjjjKKK..........KK.KKjHHjjjKK....",
    "....KjjHHOOHHjjjKKK......KjjKjjHHJJHHjjK...",
    "...KjHHOTTTOOjHHjjjKK..KKjHHjHHJOOOJJHHjK..",
    "..KjHOTIIIIjjHHOOHHjjKKjjHHjHJOTTTTOOOJjK..",
    "..KjHTITTTjHHOTTTOOHjjjHHJOjHOTOOOOOOJJHjK.",
    ".KjHOITTTjHOTIIIITTjHjHJOTjHJTOOOOOOJJJJjK.",
    ".KjHTTTTTjHTITTTTjjHHjHOTOjHOOOOOOJJJJJJHjK",
    ".KjTTTTOjHOITTTTjHHOjHJTOOjOOOOJJJJJJJJJHjK",
    "KjHOOOOOjHTTTTTjHOTIjHOOOjHJJJJJJJJJJJJJHjK",
    "KjHHHOOOjTTTTOOjHTITjOOOOjHHHJJJJJJJJJJHjK.",
    "KjHHHHHjHOOOOOjHOITjHJJJJjHHHHHJJJJHHHJHjK.",
    ".KjHHJJjHHHOOOjHTTTjHHHJJJjHHJJHHHHJJJJjK..",
    ".KjHHJJjHHHHHJjTTTTjHHHHHJjHHJJJJJJJJJHjK..",
    ".KjHHHJJjHHJJjHOOOOOjHHJJHjHHHJJJJJJJJjK...",
    "..KjHHHHjHHJJjHHHOOOjHHJJJJjHHHHJJJJJHjK...",
    "..KjHHHHjHHHJjHHHHHJjHHHJJJjHHHHHHJJHjK....",
    "...KjHHHHjHHHHjHHJJHHjHHHHJJjHHHHHHHHjK....",
    "....KjjHHjHHHHjHHJJJJjHHHHHHJjjHHHHHjK.....",
    ".....KKjjHjHHHjHHHJJJJjHHHHHHHHjjHHjK......",
    ".......KKjjjjHHjHHHHJJJjjHHHHHjKKjjK.......",
    ".........KKKKjjjHHHHHHJJHjjHHjK..KK........",
    ".............KKjjHHHHHHHHjKjjK.............",
    "...............KKjjHHHHHjK.KK..............",
    ".................KKjjHHjK..................",
    "...................KKjjK...................",
    ".....................KK...................."
  ] };
  const base = { x: 9, y: 35, rows: [
    "........KK..............KK.........",
    ".......KjjKKK..........KjjKKK......",
    ".....KKjHHjjjKK......KKjHHjjjKK....",
    "....KjjHHOOHHjjKKK..KjjHHJJHHjjK...",
    "...KjHHOTTTOOHHjjjKKjHHJOOOJJHHjK..",
    "..KjHOTIIIITTTOjHHjjHJOTTTTOOOJjK..",
    "..KjHTITTTTTTjjHHOOjHOTOOOOOOJJHjK.",
    ".KjHOITTTTTTjHHOTTjHJTOOOOOOJJJJjK.",
    ".KjHTTTTTTOjHOTIIIjHOOOOOOJJJJJJHjK",
    ".KjTTTTOOOOjHTITTTjOOOOJJJJJJJJJHjK",
    "KjHOOOOOOOjHOITTTjHJJJJJJJJJJJJJHjK",
    "KjHHHOOOOOjHTTTTTjHHHJJJJJJJJJJHjK.",
    "KjHHHHHJJOjTTTTOOjHHHHHJJJJHHHJHjK.",
    ".KjHHJJHHjHOOOOOOOjHHJJHHHHJJJJjK..",
    ".KjHHJJJJjHHHOOOOOjHHJJJJJJJJJHjK..",
    ".KjHHHJJJjHHHHHJJOjHHHJJJJJJJJjK...",
    "..KjHHHHJJjHHJJHHHHjHHHHJJJJJHjK...",
    "..KjHHHHHHjHHJJJJJJjHHHHHHJJHjK....",
    "...KjHHHHHjHHHJJJJJJjHHHHHHHHjK....",
    "....KjjHHHHjHHHHJJJJJjjHHHHHjK.....",
    ".....KKjjHHjHHHHHHJJHjKjjHHjK......",
    ".......KKjjKjHHHHHHHHjKKKjjK.......",
    ".........KK.KjjHHHHHjK...KK........",
    ".............KKjjHHjK..............",
    "...............KKjjK...............",
    ".................KK................"
  ] };
  const seed = { x: -7, y: -10, rows: [
    ".............HH..",
    "..........HHHOOH.",
    ".........HOOIIIIH",
    "........HOOIIIIIH",
    ".......HOOIIIIIIH",
    "......HOOIIIIIIOH",
    ".....HOOIIIIIIIOH",
    "....HOOIIIITIIOH.",
    "...HOOIIIITIIOOH.",
    "...HOOIITTIIOOH..",
    ".HHTTOITIIIOOH...",
    "HTTTTTOJIIOOH....",
    "HTTTTOOJIOOH.....",
    "HTTTOOOJOOH......",
    "HOOOOOJHOH.......",
    "HJJJJJHHH........",
    ".HHHHHHH.........",
    "...HHH..........."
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
    const k=(t+36)%72;
    paint(core);
    [tip,crown,middle,low,base].forEach((part,i)=>{
      const spread=Math.max(0,Math.min(1,(k-26+5*i)/9,(70-k-3*i)/9));
      const h=part.rows.length,lift=Math.round(spread*3);
      for(let j=-lift;j<h;j++){
        const v=Math.floor((j+lift)*h/(h+lift));
        const row=part.rows[v];
        const width=1+(1-v/h)*spread*.29;
        const half=Math.ceil(row.length*width/2);
        for(let dx=-half;dx<=half;dx++){
          const u=Math.round(26+dx/width)-part.x;
          if(row[u]&&row[u]!==".")dot(26+dx,part.y+j,row[u]);
        }
      }
    });
    if(k>=30&&k<56){
      const age=k-30;
      turn(seed,0,0,age*.29*180/Math.PI,40+Math.round(age*.41),33+Math.round(age*.64-6*Math.sin(age*.24)));
    }
    return canvas;
  };
})();
return pinecone_iso;
},
function(){
const handplane_iso = (() => {
  // 木工のかんな　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", O: "#ca7026",
    H: "#733828", h: "#512531", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const plane = { x: -2, y: 0, rows: [
    ".........KKKKKK..........................................",
    "........KKKKKKKKKK.......................................",
    ".......KKHJJHHHKKKKKK...KK...............................",
    "......KKJJJJJJJHHHKKKKKKKKK..............................",
    ".....KKJJJJJJJJJJJHHHKKKADKK.............................",
    "....KKhJJJJJTTJJJJJJKKAAAADKK............................",
    "....KKJJJTTTJJTTJJJKAAAAAADKK............................",
    "...KKhJJJTJJJJJJTKKAAAAAAAADKK...........................",
    "...KKJJJJTJJJJJKKAAAAAAABBADKK...........................",
    "...KKhJJTJJJJJKAAAAAWACAABBBDKK..........................",
    "...KKhJJTJJJJKAAAAWWWWACABBBBKK..........................",
    "...KKhhJJJJJJKDAWWWWWWACAABBBDKK.........................",
    "....KKhJJJJJJJKAAWWWWWWACABBBBKK.........................",
    "....KKhhJJJJJJKDAWWWWWWACJJBBBDKK........................",
    ".....KKhJJJJJJJKAAWWWWWJJJTTBBBKK........................",
    ".....KKhhJJJJJJKDAWWWJCCATJJBBBDKK.......................",
    "......KKhJOJJJJJKAAJJCCCCAJJJBBBKK.......................",
    "......KKhJOJJJJKKJTTCCCCAASJJJBBBKK......................",
    "......KKhJOJJJKJTTJJACCAASBJJJBBBKK......................",
    "......KKJJJOJJJKJJJJAAAASSBJJJJBBBKK.....................",
    "......KKJJJOJJJKJJJJJSSSSBJJJBBBBBKK.....................",
    "......KKJJJOJJJHKJJJJJBBBJJBBBBBBBBKK....................",
    ".....KKhJJJOJJJHhKJJJJJJJBBBBBBBBBBBKK...................",
    "....KKKJJJJOJJHHhKJJJJJBBBBBBBBBBBBBKK....KKKKK..........",
    "..KKKKKJJJOJJJHHhOKJJBBBBBBBBBBBABBBBKK.KKKKKKKKK........",
    ".KKKIIKhJJOJJHHhhOOKBBBBBBBBBBAAAABBBKKKKKOOOOOKKK.......",
    "KKFIIIKhJJJJJHHhOOOOKBBBBBBBWWAAAABBBBKKTTTIITOOOKK......",
    "KKJOFIKhhHJHHHhhTOOOKBBBBBWWWWAAAAABBBKTTIITTIIIOOKK.....",
    "KKJOIOKhhhhhhhhHHTTTJKBBAWWWWAAAADDBBKTIITTTTOOOOOJKK....",
    "KKJOOIIKKhhhhhHHHHOJJJKDAAWAAAADDDDKKOOTTTTTOOOOOOJHKK...",
    "KKJOOOOIIKKhhhhHHHOJJJKDAAAAADDDDKKIKOOOOOOOOOOOOOJHKK...",
    "KKJOOTOOOIIKKhhhhHOJhhhKDAADDDDDKIIIKOOOOOOOOOOOOJHHKK...",
    "KKJOOOTTOOOIIKKhhhhhhhKKDDDDDDKKIIIIIKOOOOOOOOOJJJHKK....",
    "KKJJOOOOTTOOOIIKKhhhKKIIKDDDKKIIIIIIIIKOOOOOOJJJHHKK.....",
    "KKJJJJOOOOTTOOOIIKKKIIIIKDKKIIIIIIIIIIKOJJJJJJHHHJKK.....",
    "KKHHHJJJOOOOTTOOOIIIFIIIIKIIIIIIIIIIIIKOTTHHHHHOJJKKK....",
    "KKHWWHHJJJOOOOTTOOOOIIIIIIIIIIIIIIIIIIKOTTTTTTOOJJKKKKK..",
    ".KKHHWWHHJJJOOOOTTOOOOOIIIIIIIIIIIIIIIKOTTTTTTOOJJKIIKKK.",
    ".KBKKHHWWHHJJJOOOOTTOOOOOIIIIIIIIIIIIIKJTTTTTTOOJHKIIIFKK",
    ".KDBBKKHHWWHHJJJOOOOTTOOOOOIIIIIIIIIIIKJOTTTTTOOHHKIFFTKK",
    ".KDDDBBKKHHWWHHJJJOOOOTTOOOOOIFIIIIIIIIKOOOOOOJJHKFFTTTKK",
    "..KDDDDBBKKHHWWHHJJJOOOOTTTOOOIIFIIIIIIIKOOOOOJJKFTJJTTKK",
    "...KKDDDDBBKKHHWWHHJJJOOOOOTTOOOIIFIIIIIIKKKKKKKTJJTTTTKK",
    ".....KKDDDDBBKKHHWWHHJJJOOOOOTTTOOIIFIIIIIIIFFTJJTTTTTTKK",
    ".......KKDDDDBBKKHHWWHHJJJOOOOOOTTOOIOFIIIFFTJJTTTTTTTTKK",
    ".........KKDDDDBBKKHHWWHHJJJOOOOOOOOOOOOFFTJJTTTTTTTTTTKK",
    "...........KKDDDDBBKKHHWWHHJJJOOOOOOOOOOIJJTTTTTTTTTTTHKK",
    ".............KKDDDDBBKKHHWWHHJJJOOOOOOOOITTTTTTTTTTTHHWKK",
    "...............KKDDDDBBKKHHWWHHJJJOOOOOOITTTTTTTTTHHWWHKK",
    ".................KKDDDDBBKKHHWWHHJJJOOOOITTTTTTTHHWWHHKK.",
    "...................KKDDDDBBKKHHWWHHJJJOOITTTTTHHWWHHKKAK.",
    ".....................KKDDDDBBKKHHWWHHJJJITTTHHWWHHKKAADK.",
    ".......................KKDDDDBBKKHHWWHHJITHHWWHHKKAADDDK.",
    ".........................KKDDDDBBKKHHWWHHHWWHHKKAADDDDK..",
    "...........................KKDDDDBBKKHHWWWHHKKAADDDDKK...",
    ".............................KKDDDDBBKKHHHKKAADDDDKK.....",
    "...............................KKDDDDBBKKKAADDDDKK.......",
    ".................................KKDDDDBCADDDDKK.........",
    "...................................KKDDDDDDDKK...........",
    ".....................................KKDDDKK.............",
    ".......................................KKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const k=(t+27)%48;
    const stroke=Math.max(0,Math.min(1,(k-4)/22,(46-k)/8));
    const shift=Math.round(stroke*7),dy=Math.round(shift/2);
    paint(plane,shift,dy);
    const end=Math.round(70*Math.max(0,Math.min(1,(k-4)/24)));
    const start=Math.max(0,(k-32)*7);
    for(const [radius,color] of [[3,"H"],[2,"T"],[1,"F"]]){
      for(let j=start;j<end;j++){
        const a=(j-12)*.143;
        const r=9-.117*(j-12);
        const x=j<12?27+Math.round(j*.42):32+Math.round(r*Math.sin(a));
        const y=j<12?32-j:11+Math.round(r*Math.cos(a));
        disc(color,x+shift,y+dy,radius);
      }
    }
    return canvas;
  };
})();
return handplane_iso;
},
function(){
const criticalgem_iso = (() => {
  // 会心の一撃　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", a: "#202e63",
    e: "#9d2037", j: "#ffd29e"
  };
  const target = { x: 3, y: 3, rows: [
    ".........................K..........................",
    "........................KEK.........................",
    ".......................KPPEK........................",
    "......................KPPEPEKK......................",
    ".....................KPPPEEPEEK.....................",
    "....................KPPPPREEPPEK....................",
    "...................KPPPPRREEEEPEK...................",
    "..................KPPPPPRREEEEEPEK..................",
    ".................KPPPWPPRMEEEEEEPEKK................",
    "................KPPWWPPRMMMEEEEEEPEEK...............",
    "...............KPWWPPPPMMMMMMEEEEEPEEK..............",
    "..............KPWWWPPPMMMRMMMMEEEEEPEEK.............",
    ".............KPWWWPPPMMMRRRRMMMEEEEEPPEK............",
    "............KPWWWPPPMMMRRRRRRMMMMEEEEEPEKK..........",
    "...........KPWWWPPPMMMRRRRRRRRMMMMEEEEEPEEK.........",
    "..........KPWWWPPPMMMRRRRRRRRRRRMMMEEEEEPEEK........",
    ".........KPWWWPPPMMMRRRRRYRRRRRRRMMMEEEEEPEEK.......",
    "........KPWWWPPPMMMRRRRRYYYRRRRRRRMMMMEEEEPEEK......",
    ".......KPWWWPPPMMMRRRRRYYYYYYRRRRRRRMMMEEEEPPEKK....",
    "......KPWWWPPPMMMRRRRRYYYEYYYYRRRRRRRMMMEEEEEPEEK...",
    ".....KPWWWPPPMMMRRRRRYYYREEYYYYRRRRRRRMMMMEEEEPEEK..",
    "....KPWWWPPPMMMRRRRRYYYRREEEEYYYYRRRRRRRMMMEEEEPEEK.",
    "...KPWWWPPPMMMRRRRRYYYYRREEEEEYYYYEEEEEEEMMMEEEMMMMK",
    "..KPPPWPPPMMMRRRRRYYYYRRREEEEEEGGGGEEEEEMMMMMMMMMMeK",
    ".KPPPPPRRMMMRRRRRGGGGRRRREEEEEGGGGEEEEEMMMMMMMMMMeeK",
    "KEEEEEEEMMMRRRRRRRGGGGRRREEEEGGGGEEEEEMMMMMMMMMMeeeK",
    "KMEEEEEEEMMMRRRRRRRGGGGRREEEGGGGEEEEEMMMMMMMMMMeeejK",
    "KMMEEEEEEEMMMRRRRRRRGGGGREEGGGGEEEEEMMMMMMMMMMeeejjK",
    "KMMMEEEEEEEMMMMRRRRRRGGGGEGGGEEEEEEMMMMMMMMMMeeejjK.",
    "KjMMMMEEEEEEEMMMRRRRRRRGGGGGEEEEEEMMMMMMMMMMeeejjK..",
    "KjjMMMMEEEEEEEMMMRRRRRRRGGGEEEEEEEMMMMMMMMMeeejjK...",
    ".KjjMMMMEEEEEEEMMMRRRRRRRGEEEEEEEMMMMMMMMMeeejjK....",
    "..KjjjMMMEEEEEEEMMMMRRRRRREEEEEEMMMMMMMMMeeejjK.....",
    "...KjjjMMMEEEEEEEMMMMRRRRREEEEEMMMMMMMMMeeejjK......",
    "....KKjjMMMMEEEEEEEMMMRRRREEEEMMMMMMMMMeeejjK.......",
    "......KjjMMMMEEEEEEEMMMRRREEEMMMMMMMMMeeejjK........",
    ".......KjjMMMMEEEEEEEMMMMREEMMMMMMMMMeeejjK.........",
    "........KjjjMMMEEEEEEEMMMMEMMMMMMMMMeeejjK..........",
    ".........KjjjMMMEEEEEEEMMMMMMMMMMMMeeejjK...........",
    "..........KKjjMMMMEEEEEEEMMMMMMMMMeeejjK............",
    "............KjjMMMMEEEEEEEMEMMMMMeeejjK.............",
    ".............KjjMMMMEEEEEEEMMMMMeeejjK..............",
    "..............KjjjMMMEEEEEEMMMMeeejjK...............",
    "...............KjjjMMMEEEEEMMMeeejjK................",
    "................KKjjMMMMEEEMMeeejjK.................",
    "..................KjjMMMMEEMeeejjK..................",
    "...................KjjMMMMEeeejjK...................",
    "....................KjjjMMeeejjK....................",
    ".....................KjjjMeejjK.....................",
    "......................KKjjejjK......................",
    "........................KjjjK.......................",
    ".........................KjK........................",
    "..........................K........................."
  ] };
  const slash = { x: 0, y: 0, rows: [
    "........................................................a",
    "......................................................aa.",
    ".....................................................aaB.",
    "...................................................aaBW..",
    "..................................................aaBWB..",
    ".................................................aBBWB...",
    "...............................................aBBBWW....",
    "..............................................aBBCWWB....",
    "............................................aBBBWWWB.....",
    "...........................................aBBBWWWBa.....",
    "..........................................aBBBWWWWa......",
    ".........................................aBBBWWWWB.......",
    "........................................aBBBWWWWBa.......",
    ".......................................aBBBWWWWBa........",
    "......................................aBBBWWWWWBa........",
    ".....................................aBBBWWWWWBa.........",
    "....................................aBBCWWWWWBa..........",
    "..................................aBBBWWWWWWBa...........",
    ".................................aBBBWWWWWWBa............",
    "................................aBBBWWWWWWBa.............",
    "...............................aBBBWWWWWWBa..............",
    "..............................aBBBWWWWWWBa...............",
    ".............................aBBBWWWWWWBa................",
    "............................aBBBWWWWWWBa.................",
    "...........................aBBCWWWWWWBa..................",
    "..........................aBBCWWWWWWBa...................",
    ".........................aBBCWWWWWWBa....................",
    "........................aBBWWWWWWWBa.....................",
    ".......................aBBWWWWWWWBa......................",
    "......................aBBWWWWWWCBa.......................",
    ".....................aBBWWWWWWCBBa.......................",
    "....................aBBWWWWWWCBBa........................",
    "..................aBBBWWWWWWCBBa.........................",
    ".................aBBCWWWWWWCBBa..........................",
    "................aBBCWWWWWWCBBa...........................",
    "...............aBBCWWWWWWCBBa............................",
    "..............aBBWWWWWWWCBBa.............................",
    ".............aBBWWWWWWWCBBa..............................",
    "............aBBWWWWWWWCBBa...............................",
    "...........aBBWWWWWWWCBBa................................",
    "..........aBBWWWWWWWCBBa.................................",
    "..........aBWWWWWWWCBBa..................................",
    ".........aBWWWWWWWCBBa...................................",
    "........aaBWWWWWWCBBa....................................",
    "........aBWWWWWCCBBa.....................................",
    ".......aBWWWWWCCBBa......................................",
    "......aaBWWWWCBBaa.......................................",
    "......aBWWWWCBBa.........................................",
    ".....aBCWWWBBa...........................................",
    ".....aCWWWBBa............................................",
    "....aBWWBBB..............................................",
    "...aaCWBBa...............................................",
    "...aCWBB.................................................",
    "..aBBB...................................................",
    ".aaBB....................................................",
    ".aB......................................................",
    "a........................................................"
  ] };
  const flare = { x: -3, y: -25, rows: [
    "...O....",
    "...G....",
    "...GO...",
    "..OGO...",
    "..OGG...",
    "..GYG...",
    "..GYGO..",
    "..GYGO..",
    "..GYGG..",
    ".OGYGG..",
    ".OGGYGO.",
    ".OGGYGO.",
    ".GGGYGG.",
    ".GGGYGG.",
    "OGGGYGGO",
    "OGGGGGOO",
    "OOGGGGO.",
    ".OGGGOO.",
    "..OGOO..",
    "....O..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 48;
    const k=(t+14)%48;
    const hit=Math.max(0,Math.min(1,(k-12)/5,(42-k)/13));
    const offset=Math.round(hit*5);
    each(target,(x,y,c)=>{
      const side=x+y<56?-1:1;
      const edge=offset&&(x+y===55||x+y===56);
      dot(x+side*offset,y+side*Math.round(hit*2),edge?"Y":c);
    });
    if(k>=14&&k<=25){
      const pulse=Math.round(4*Math.sin((k-14)*Math.PI/11));
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+.2;
        turn(flare,0,0,a*180/Math.PI,28+Math.round(pulse*Math.sin(a)),27-Math.round(pulse*Math.cos(a)));
      }
      disc("Y",28,27,pulse+2);
      star(28,27,pulse+5,"W");
    }
    if(k>=6&&k<=17){
      const head=(k-6)*7;
      each(slash,(x,y,c,i,j)=>{if(j<=head&&j>=head-48)dot(x,y,c);});
    }
    return canvas;
  };
})();
return criticalgem_iso;
},
function(){
const pipette_iso = (() => {
  // 色を選択　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", Z: "#10959a", X: "#3bd7bf", z: "#9cffe7",
    Q: "#0b5263"
  };
  const sample = { x: 0, y: 38, rows: [
    "............KKKKKKKKKKKKK............",
    ".........KKKCCCCCCCCCCCCCKKK.........",
    "......KKKCCCCQQQQQQQQQQQCCCCKKK......",
    ".....KCCCQQQQQQQQQQQQQQQQQQQCCCK.....",
    "...KKCCQQQQQQQZZZZZZZZZQQQQQQQCCKK...",
    "..KCCCQQQQXXXXzzzXXXXXXXXZZQQQQCCCK..",
    ".KCCCQQQXXzzzzXXXXXXXXXXXXXZZQQQCCCK.",
    ".KCCQQXXWWWXXXXXXXXXXXXXXXXXXZZQQCCK.",
    "KCCQQXzzWWWXXXXXXXXXXXXXXXXXXXZZQQCCK",
    "KCCQXXXXXXXXXXXXXXXXXXXXXXXXXXXZQQCCK",
    "KWWQXXXXXXXXXXXXXXXXXXXXXXXXXXXZZQWWK",
    "KWWQXXXXXXXXXXXXXXXXXXXXXXXXXXzZZQWWK",
    "KWWQZXXXXXXXXXXXXXXXXXXXXXXXzzZZZQWWK",
    "KAWWQZXXXXXXXXXXXXXXXXXXXXzzXZZZQWWBK",
    "KSWWWZZZXXXXXXXXXXXXXXXXXXXZZZZZWWWBK",
    "KSAWWWZZZZXXXXXXXXXXXXXXXZZZZZZWWWBBK",
    ".KSWWWWQZZZZZZZZZZZZZZZZZZZZZQWWSSBK.",
    ".KSSAWWWWQZZZZZZZZZZZZZZZZZQWWWSBBBK.",
    "..KSAAWWWWWWWQZZZZZZZZZQWWWWAASBBBK..",
    "...KKAAAAWWWWWWWWWWWWWWWWAAASBBBKK...",
    ".....KAAAAAAWWWWWWWWWWWWASSSSBBK.....",
    "......KKKAAAAAAAAAAAAAAASSSSKKK......",
    ".........KKKAAAAAAAAAAAASKKK.........",
    "............KKKKKKKKKKKKK............"
  ] };
  const tube = { x: 14, y: -3, rows: [
    "..................................KKKKK..........",
    "................................KKKKKKKKK........",
    "..............................KKKKaaaaaKKKK......",
    ".............................KKKbbbbbbbaaKKK.....",
    "............................KKabbbbbbbbbaaaKK....",
    "...........................KKabbbbbbbbbbbaaaKK...",
    "..........................KKabbbbbbbbbbbbbaaaKK..",
    ".........................KKabbbbbbCbbbbbbbbaaKK..",
    "........................KKabbbbbbCccbbbbbbbaaaKK.",
    "................KKKK...KKabbbbbcCcccbbbbbbbaaaKK.",
    "...............KKKKKKK.KKbbbbbcCccccbbbbbbbaaaKK.",
    "..............KKBAAAKKKKabbbbcCccccbbbbbbbbaaaKK.",
    ".............KKBBAWWAAKKbbbbcCcccccbbbbbbbbaaaaKK",
    ".............KKBBAWWWWAAKbbcccccccbbbbbbbbbaaaKK.",
    ".............KKBBBAWWWWAAKcccccccbbbbbbbbbaaaaKK.",
    "..............KKBBAWWWWWAAKKccccbbbbbbbbbaaaaaKK.",
    "..............KKBBBAWWWWWAAAKccbbbbbbbbbaaaaaaKK.",
    "...............KKBSAAWWWWWAAAKbbbbbbbbbbaaaaaKK..",
    "...............KKBBSAAWWWWWAAAKbbbbbbbbaaaaaaKK..",
    "................KKBBSAAWWWWWAAAKbbbbbbaaaaaaKK...",
    "................KBKBBSAAWWWWWAAAKbbbbaaaaaaKK....",
    "...............KBBKBBBSAAWWWWWAAAKbbaaaaaaKK.....",
    "..............KBBBAKBBBSAAWWWWAAAKbaaaaaaaKK.....",
    "..............KBBACKKBBBSAAWWWWAAAKaaaaaaKK......",
    ".............KBBACCKaKBBBSAAAWWAAAAKaaaaKK.......",
    "............KBBACCWCKaKBBBSAAAAAAAAAKaaKK........",
    "...........KBBACCWCWKaaKBBBSAAAAAAAAKaKK.........",
    "..........KBBACCCWWCCKaaKBBBSAAAAAAAAKK..........",
    ".........KBBACCCWCWCCCKaaKBBBSAAAAAAAKK..........",
    "........KBBACCCWCWCCCCCKKaKBBBSAAAAAAAKK.........",
    ".......KBBACCCWCWCCCCCCCCKKKKBBSBAAAAAKK.........",
    "......KBBACCCWCWCCCCCCCCCAAAAKBBBBBAAAKK.........",
    ".....KBBACCCWCWCCCCCCCCCAAAAABKKBBBBBBKK.........",
    ".....KBBCCCWCWCCCCCCCCCAAAAABBKKKKBBBKK..........",
    ".....KBBCCWCWCCCCCCCCCAAAAABBK..KKKKKK...........",
    "....KBBACWCWCCCCCCCCCAAAABBBK.....KKK............",
    "....KBBACCWCCCCCCCCCAAAABBBK.....................",
    "....KBBACCCCCCCCCCAAAAABBBK......................",
    "...KBBAACCCCCCCCCAAAAABBBK.......................",
    "...KBBACCCCCCCCCAAAAABBBK........................",
    "..KBBAACCCCCCCCAAAABBBKK.........................",
    "..KBAACCCCCCAAAAAABBBK...........................",
    ".KBAACCCAAAAAAAAABBBK............................",
    ".KBAACCAAABBBBBBBBBK.............................",
    "KBAACAAAABBBBBBKKKK..............................",
    ".KBAAAAABBKKKKK..................................",
    "..KBAAABBK.......................................",
    "...KBABKK........................................",
    "....KBK..........................................",
    ".....K..........................................."
  ] };
  const liquid = { x: 18, y: 22, rows: [
    "..............Z..........",
    ".............ZXZZ........",
    "............ZXXXzZ.......",
    "...........ZXXXzXZZ......",
    "..........ZXXXzXXXXZZ....",
    ".........ZXXWzXXXXXXZZ...",
    "........ZXXWzXXXXXXXXZZZ.",
    ".......ZXXWzXXXXXXXXZZZZZ",
    "......ZXXWzXXXXXXXXZZZZZ.",
    ".....ZXXWzXXXXXXXXZZZZZ..",
    ".....ZXXzXXXXXXXXZZZZ....",
    ".....ZXzXXXXXXXXZZZZ.....",
    ".....ZzXXXXXXXXZZZZ......",
    ".....XXXXXXXXXZZZZ.......",
    "....XXXXXXXXXZZZZ........",
    "...XXXXXXXXXZZZ..........",
    "...XXZZZZZZZZZ...........",
    "..XXZZ...................",
    ".XZZZ....................",
    "XZZZ.....................",
    ".ZZ......................",
    ".Z......................."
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const k=(t+30)%54;
    const y=Math.round(6*Math.max(0,Math.min(1,(k-2)/7,(30-k)/8)));
    paint(sample);
    paint(tube,0,y);
    const fill=Math.round(22*Math.max(0,Math.min(1,(k-9)/10,(42-k)/9)));
    each(liquid,(x,v,c)=>{if(v>43-fill)dot(x,v+y,c);});
    if(k>=35&&k<45){
      const u=k-35;
      const v=43+Math.round(u*u/14);
      disc("Q",18,v,3);
      disc("X",18,v,2);
      dot(17,v-1,"W");
    }
    if(k>=45&&k<51)line("z",14,48,21,48);
    return canvas;
  };
})();
return pipette_iso;
}
]);
