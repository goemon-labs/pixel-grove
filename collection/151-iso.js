window.pixelBatch("151-iso",[
function(){
const beekeeper_iso = (() => {
  // 養蜂家　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", w: "#dec0a1",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const keeper = { x: -1, y: -1, rows: [
    "..................KKKKKKKKK......................",
    "..............KKKKGGGGGGGGGKKKK..................",
    "............KKGYYYYYYYYYGGGGGGGKK................",
    "...........KGYYYYYYYYYYYYGGGGGGGGK...............",
    ".........KKYYYYYYYYYYYYYYYGGGGGGGGKK.............",
    "........KGYYYYYFFFFFFYYYYYGGGGGGGGGOK............",
    ".......KGYYYYFFYYYYYYYYYYYGGGGGGGGGOOK...........",
    ".....KKIGYYFFYYYYYYYYYYYYYGGGGGGGGGGOIKK.........",
    "....KIIGYYYYYYYYYYYYYYYYYGGGGGGGGGGGOOIIK........",
    "...KIIIGGGGYYYYYYYYYYYYGGGGGGGGGGGGGOOIIIK.......",
    "..KIIIGGGGGYYYYYYYYYYGGGGGGGGGGGGGGGGOHIIIK......",
    ".KIIIYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHYIIIK.....",
    "KIIIYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYIIIK....",
    "KIIIYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYIIIK....",
    "KYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYK....",
    "KYYYYYOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOYYYYYK....",
    "KYYYYYOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOYYYYYK....",
    "KOYYYYYOOGGGGGGGGGGGGGGGGGGGGGGGGGGGOOYYYYYHK....",
    "KOOYYYYYOOOGGGGGGGGGGGGGGGGGGGGGGGOOOYYYYYHHK....",
    ".KOOYYYYYOOOOOGGGGGGGGGGGGGGGGGOOOOOYYYYYHHK.....",
    "..KOOYYYYYYYOOOOOOOOOOOOOOOOOOOOOOYYYYYYHHK......",
    "..KKOGGYYYYYYYOOOOOOOOOOOOOOOOOYYYYYYYHHHKK......",
    "..KCKGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYOHHHHKDK......",
    "..KCCKKGGGGGGYYYYYYYYYYYYYYYYYYYOOOOHHKKwwK......",
    "..KCCCWKKKGGGGGGGGGGGGGGGGGGGOOOOOOKKKBSSSK......",
    "..KCCCWBWBKKKGGGGGGGGGGGGGGGGOOOKKKSKKSwwwK......",
    "..KCCCWBWBBDDKKKKKKKKKKKKKKKKKKKSSBKKWKwwwK......",
    "..KCCCWBWBBDDDBwwHBHHwBwKKBSSSBwwwBKKKKwwwK......",
    "..KCCCWBBWBDDDSSwHSHwwSKKWKwwwSwwwSKDDKSSSK......",
    "..KCCCWWBWBDDDBwSSBHwwBKKKKwwwBwwwBSKKBwwwK......",
    "..KCCCWWBWBBDDBDwwBwSSBKDDKwwwBSSSBwwwBwwSK......",
    "..KCCCWWBWBBDDSDwwSwwwSwKKSSSSSwwwSwwwSwwSK......",
    "..KCCCWWWBWBBDBDDwBwwwBwwwBwwwBwwwBwwwBSSSK......",
    "..KCCCWWWWBWBBBDDDBSwwBwwwBwwDDDDwBSSSBSSSK......",
    "..KACCWWWWWWBBBDDDSwSSSSwwSwwwSSSSSwwwASSSK......",
    "..KACCWWWWWWWBBBDDBDwwBwSSBSSSBwwwBwwAASSSK......",
    "...KACWWWWWWWBBBBDBDDDBwwwBwwwBwwwBDAAASSKSK.....",
    "...KAAWWWWWWWWBBBBBDDDSDDwSwwwSwDDBAAAASSKSSK....",
    "....KACWWWWWWWWWBBBBBBBDDDBDDDBBBCCAAASSKWCSSK...",
    "...KAKCCCWWWWWWWWWWBBBBBBBBBBBCCCCCASSSKWWWCSSK..",
    "...KACKCCCCWWWWWWWWWWWWWWWWWCCCCCCSSSSKWWWWWASSK.",
    "...KACWKKCCCCCCWWWWWWWWWWWWWCCAAAASSKKWWWWWWCSSK.",
    "...KAAWWWKKCCCCCCCCCCCCCCCCCAAAAAAKKAACWWWWWASSBK",
    "...KBACWWWWKKKKCCCCCCCCCCCCCAAKKKKBBSAACWWWCASSBK",
    "...KBAAWWWCWWWWKKKKKKKKKKKKKKKCCCAABBBAAACAAASSBK",
    "....KBACWWCWWWWWCSSWWWWWWWWWCCCCCAAAABBAAAAASSBK.",
    "....KBACWWWCCWWWCASBWWWWWWWWCCCCCAAAASBBSSSSSBBK.",
    ".....KAAWWWWWCWWCASBWWWWWWWWCCCCCAAAASSBBBBBBBK..",
    ".....KBBCWWWWWWWCASBWWWWWWWWCCCCCAAASSKKKBBBKK...",
    ".....KBABBWWWWWWAASBWWWWWWWWCCCCCAASSBK..KKK.....",
    "......KBACBBWWWCBBSBWWWWWWWWCCCCASSSBBK..........",
    "......KBAAACBBBBASSBWWWWWWWWAAAAASSSBBK..........",
    "......KABAAAAAAASSBCCCCCCCCAAAAASSSSBBK..........",
    "......KSBBSAAASSSBBCCCCCCCCAAAAASSSSBBKK.........",
    "......KSSBBBBBBBBBCCCCCCCCCAAAAASSSSBBKIK........",
    ".......KSSCBBBBBCCCCCCCCCCCAAAAASSSBBKTTIK.......",
    "........KSAAACCCCCCCCCCCCCCAAAAABBBBKTTTTK.......",
    ".........KAAAAAAACCCCCCCCCCASSSSBBBKTTTTTK.......",
    "..........KKKAAAAAAAAAAAAAASSSSSKKKTTTTTHK.......",
    "..........KKIKKKKAAAAAAAAAASKKKKTTTTTTJJHK.......",
    ".........KITTTTTTKKKKKKKKKKKOTTTTTTTOOHHHK.......",
    "........KITTTTTTTTTTTTTIK.KOOOOOOOOOJJHHK........",
    "........KTTTTTTTTTTTTTTTK..KKOOOOOOOJJKK.........",
    "........KTTTTTTTTTTTTTTTK....KKKKKKKKK...........",
    "........KOTTTTTTTTTTTTTHK........................",
    "........KJTTTTTTTTTTTJJHK........................",
    "........KJOOTTTTTTTOOHHHK........................",
    ".........KOOOOOOOOOJJHHK.........................",
    "..........KKOOOOOOOJJKK..........................",
    "............KKKKKKKKK............................"
  ] };
  const comb = { x: -6, y: -10, rows: [
    ".......................................K.......",
    "....................................KKKHKK.....",
    "..................................KKHHHHHjK....",
    "...............................KKKHHHHjjjjK....",
    "............................KKKHHHHHjjTTTjK....",
    "..........................KKHHHHHjjjTTHHKKK....",
    ".......................KKKHHHHjjjTTTHHKKYYGKK..",
    ".....................KKHHHHHjjTTTHHHOKYYYYYGOK.",
    "..................KKKHHHHjjjTTHHHGOOYKYYYYYGOK.",
    "...............KKKHHHHHjjTTTHHOGGOYYKGYYYYGGOHK",
    ".............KKHHHHHjjjTTHHHOOYOGOYYKGYYYGGGOHK",
    "..........KKKHHHHjjjTTTHHGGGYYGOGOGGKOGGGGGOOHK",
    ".......KKKHHHHHjjTTTHHHOOOGOYYGOGGOOOKGGGGOOHK.",
    ".....KKHHHHHjjjTTHHHGGOYYOGOGGOGGGGOYKHOOOOHHK.",
    "....KHHHHjjjTTTHHOOGGOYYGOGOOOOOGGOYYGKKHHHKK..",
    "...KHHHjjTTTHHHGOYYOGOYGGGGGGOYYOGOYGGGHKKK....",
    "...KHHjTTHHHOGGOYYGOGOGOOOGGOYYGOGOGOOHHOjK....",
    "...KHHjOHGOOYOGOYGGOGGOOOYOGOYGGOGGOHHOOOjK....",
    "...KHHjOHOYYGOGOGOOGGGGYYGOGOGOOGHHHOOOYOjK....",
    "...KHHjOHOYYGOGGOOOOOGOYYGOGGOHHHOOOOOJJjjK....",
    "...KHHjOHOGGOGGGGYYYOGOGGOGGHHOOOOOOJJjjjK.....",
    "...KHHjOHGOOOOGGOYYGOGOOOHHHOOOOOJJJjjKKK......",
    "...KKKKKKGGOYYOGOGGGGGGHHOOOOOJJJjjjKK.........",
    "..KKYYYGGKKYYGOGOOOOHHHOOOOOJJjjjKKK...........",
    ".KGYYYYYGOJKGGOGGHHHOOOOOJJJjjKKK..............",
    ".KYYOOYGGGOKOOGHHOOOOOOJJjjjKK.................",
    "KGYYYYOOGOOJKHHOOOOOJJJjjKKK...................",
    "KGGGGGGGOOJHKOOOOJJJjjjKK......................",
    "KOGGGGGOOJJHKOOJJjjjKKK........................",
    ".KOOOOOOJJHKJJJjjKKK...........................",
    ".KJJOOJJJHHKjjjKK..............................",
    "..KKHHHHHKKjKKK................................",
    "...KKKKKKKKK...................................",
    "....KHjKK......................................",
    ".....KK........................................"
  ] };
  const bee = { x: 44, y: 10, rows: [
    ".KKK..KKK...",
    ".KCCKKWWWK.K",
    ".KCCCKWWK.K.",
    "..KKGGKKKK..",
    ".KGKKGGKKGK.",
    "KGGKKGGKKWK.",
    "..GKKGGKKKK.",
    "...KKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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
    const lift = Math.round(6*Math.max(0,Math.sin(t*Math.PI/28)));
    paint(keeper);
    paint(comb,15,39-lift);
    const angle = t*Math.PI/28;
    paint(bee,Math.round(4*Math.cos(angle)),Math.round(7*Math.sin(angle*2)));
    return canvas;
  };
})();
return beekeeper_iso;
},
function(){
const kraken_iso = (() => {
  // 小さなクラーケン　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", p: "#ff90b5",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", u: "#ffcedc",
    r: "#de4180", f: "#49266a"
  };
  const arms = { x: -4, y: 10, rows: [
    "..........................................................KKKKKKK........",
    ".........................................................KgggggggK.......",
    "........................................................KhhhhgggggK......",
    ".......................................................KfhhhhhhhgggK.....",
    "..........KKK..........................................KhhhhhhhhggffK....",
    ".........KgggKK.......................................KfhhhhhhhhggffK....",
    ".......KKhhhgggK......................................KfhhhggggggfffK....",
    "......KghhhhhhggK.....................................KfhhhggfffffgfK....",
    ".....KhhhhhhhhhggK....................................KffgggfffffggfK....",
    "....KhhhhhhhhhhggfK....................................KfffffppphggfK....",
    "...KffhhhhgghhhggfK..........................KKKKKKKKKKKgfffhpuphggfK....",
    "...KffhhhggffgggffK.........................KgggggggggghhhhhrppKKKffK....",
    "...KfffgggfffffffK.........................KhhhhhhhhhhhhhhhhhrKgggKKK....",
    "...KfhfffffggfffK.........................KhhhhhhhhhhhhhppphhKhhhggggK...",
    "...KffhppphgggKK.........................KfhhhhhhhhhhhhhpuphKhhhhhhgggK..",
    "....KfhpuphhhggKKKKKK....................KfhhhhhhhhhhhhrpppKhhhhhhhhgggK.",
    "....KfrppprhhhgggggggKKKKKKK.............KffhKKKKKhhhhhhrrKfhhhhhhhhggffK",
    "....KKKKKKKhhhhhhhhhggggggggK.............KfKgggggKKKKggggKfhhhgghhhggffK",
    "....KggggggKpphhhhhhhhhhKKKKgK.............KhhhhhgggggKKKKKffgggffgggfffK",
    "...KhhhhhhggKphhhhhhhhKKggggKgKKK....KKK..KhhhhhhhhhhgggggKKffffffffffgfK",
    "..KfhhhhhhggfKrhhhhKKKghhhhggKgggK..KgggKKfhhhhhhhhhhhhhhgghhfffhpppfgffK",
    "..KhhhhhhhggfKhhhKKgghhhhhhhKhhhggKKhhhggKfhhhhhhhhhhhhhhhhhhhhhhpupggfK.",
    ".KfhhhhggggffKKKKghhhhhhhhhKhhhhhgKhhhhhggKfhhhhhhhhhhhhhhhhhhhhrppprffK.",
    "KffhhhggffffgggghhhhhhhhhhKfhhhhhKfhhhhhggfKfgghhhhhhhhhhhhhppphhrrrffK..",
    "KffhhhggfffhhhhhhhhhhhhhhhKfhhhhhKfhhhhhhggKffffggghhhhhhhhhpupgggfffK...",
    "KfffgggffhhhhhhhhhhhhhhhhgKfhhhhhKfhhhhhhggfKfffffffggghhhhrppprffffK....",
    ".KffffffhhhhhhhppphhhhhgggKfhhhhhKffhhhhhhggKKKKffffffffggggrrrfffKK.....",
    "..KffffhhppphhhpuphhggggffKfhhhhhgKfhhhhhhggfK..KKKKffffffffffffKK.......",
    "...KffhhhpuphhrppprggfffffKhhhhhhgKffhhhhhhggK......KKKKffffffKK.........",
    "....KffgrppprggrrrgfffffKKfhhhhhhggKfhhhhhhggfK......KKKKKKKKK...........",
    ".....KfffrrrfffffffffKKK.KfhhhhhggfKffhhhhhhggK.....KgggKK...............",
    "......KffffffffffffKK....KfhhhhhggfKKfhhhhhhggfK...KhhhgggK..............",
    ".......KKKKKKKKKKKK......KfhhhhhggfKKffhhhhhhggK..KfhhhhhggK.............",
    "..................KKK....KhhhhhhggfK.KfhhhhhhgggK.KfhhhhhhggK............",
    ".................KgggK..KfhhhhhhggfK.KffhppphhhggKKffhhhhhggfK...........",
    "................KhhhggK.KhhhhhhggffK..KfhpuphhhhggggffhhhhggfK...........",
    "...............KhhhhggfKfhhhhpppgfK...KfrppprhhhhhhhhhhhhggffK...........",
    "..............KfhhhhggfKhhhhhpupffK....KfrrrhhhhhhhhhhhhhggfK............",
    "..............KhhhhggffhhhhhrppprK......KffhhhppphhfhhhhggffK............",
    ".............KfhhhhggfhhhhhhhrrrfK.......KffghpuphhfpppggffK.............",
    ".............KfhhhhhgghhhhhhggffK.........KffrppprhfpupgfffK.............",
    ".............KffhhhhhgghhpppggfK...........KffrrrggrppprffK..............",
    "..............KffhhhhggfhpupgffK............KKffffffrrrffK...............",
    "...............KffhpppgfrppprfK...............KfffffffffK................",
    "...............KfffpupffgrrrfK.................KKKKKKKKK.................",
    "................KfrppprgffffK............................................",
    ".................KfrrrfffffK.............................................",
    "..................KfffffKKK..............................................",
    "...................KKKKK................................................."
  ] };
  const head = { x: 9, y: 0, rows: [
    ".................KKKKKKKKKKK.................",
    "..............KKKhhhhhhhhhhhKKK..............",
    "............KKhhhhhhhhhhhhhhhhhKK............",
    "..........KKhhhhhiiiiiihhhhhhhhhhKK..........",
    ".........KhhhhiiiiiiiiiiiiihhhhhhhgK.........",
    ".......KKhhWWWWWiiiiiiiiiiihhhhhhhhgKK.......",
    "......KhhhWWWWWWWiiiiiiiiiihhhhhhhhhggK......",
    ".....KhhhWWWWWWWiiiiiiiihhhhhhhhhhhhhggK.....",
    ".....KhhWWWWWWWiiiiiiiihhhhhhhhhhhhhhggK.....",
    "....KhhiiWWWWWiiiiiiiihhhhhhhhhhhhhhhgggK....",
    "...KhhhiiiiiiiiiiiiiihhhhhhhhhhhhhhhhggggK...",
    "...KhhhiiiiiiiiiiiiiihhhhhhhhhhhhhhhhggggK...",
    "..KhhhhiiiiiiiiiiiiihhhhhhhhhhhhhhhhhgggggK..",
    "..KhhhhhiiiiiiiiiiihhhhhhhhhhhhhhhhhhgggggK..",
    ".KhhhhhhhiiiiiiiihhhhhhhhhhhhhhhhhhhhgggggfK.",
    ".KhhhhhhhhiiiiihhhhhhhhhhhhhhhhhhhhhhhggggfK.",
    ".KhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhgggfK.",
    "KhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhggffK",
    "KhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhgffK",
    "KhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhffK",
    "KhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhKKKhhhffK",
    "KhhhgghhhhhhhhhhhhhhhhhhhhhhhhhhhhhKKWWKhhhfK",
    "KhhhgghhhhhhhhhhhhhhKKKhhhhhhhhhhhhKKWWKhhhfK",
    "KghhhhhhhhhhhhhhhhhKKWWKhhhhhhhhhhhKKKKKhhhfK",
    ".KhhhhhghhhhhhhhhhhKKWWKhhhhhhhhhhhKgggKhhhK.",
    ".KhhhhhhghhhhhhhhhhKKKKKhhhhhhhhhhhhKKKhhhhK.",
    ".KghhghhghhhhhhhhhhKgggKhhDhhhDhhhhhppppphhK.",
    "..KghhghhghhhhhhhhhhKKKhhhhDrDhhhhhhppppphhK.",
    "..KgghhgghhhhpppppphhhhhhhhDDDhhhhhhhhhhhhK..",
    "...KggghhhhhhpppppphhhhhhhhhhhhhhhhhhhhhhhK..",
    "...KggggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhK...",
    "....KgggggggggghhhhhhhhhhhhhhhhhhhhhhhhhK....",
    ".....KgggggggggghhhhhhhhhhhhhhhhhhhhhhhK.....",
    ".....KfgggggggggghhhhhhhhhhhhhhhhhhhhhfK.....",
    "......KfgggggggggghhhhhhhhhhhhhhhhhhhfK......",
    ".......KKfgggggggggghhhhhhhhhhhhhhhfKK.......",
    ".........KffffffgfffffffhhhhhhhffffK.........",
    "..........KKfffffffffffffffffffffKK..........",
    "............KKfffffffffffffffffKK............",
    "..............KKKfffffffffffKKK..............",
    ".................KKKKKKKKKKK................."
  ] };
  const left = { x: -1, y: 29, rows: [
    "........K........................",
    "......KKgKK................K.....",
    ".....KhggggKKK...........KKgKK...",
    "....KhhhhhggggK.........KhhhggK..",
    "...KhhhhhhhhhggK.......KhhhhhggK.",
    "..KhhhhhhhhhhhggK.....KhhhhhhhgfK",
    ".KhhfhhhhhhhhhggK.....KhhhhhhhggK",
    "KhhhhfhhhhhhhhggfK...KhhhhhhhhggK",
    "KhhhhffghhhhhhggfK...KhhhhhhhhgfK",
    "KhhhhhfffhhhhhggfK...KhhhhhhhggfK",
    "KhhhhhhhffhhhggfK..KKhhhhhhhhggfK",
    "KhhhhhhhgffgggffKKKhhhhhhhhhhgfK.",
    "KhhhhhhhhgfffffgghhhhhhhhpppggfK.",
    "KhhhhhhhhhhhfhhhhhhhhhhhhpupgffK.",
    "KfhhhhhhhhhhhhhhhhhhhhhhrppprfK..",
    "KffhhhppphhhhhhhhhhhhppphrrrffK..",
    ".KffhhpuphhhhhhhhhhhhpuphggffK...",
    "..KffrppprhhhhhhhhhhrppprfffK....",
    "...KffrrrhhppphhppphhrrrfffK.....",
    "....KffhhhhpuphhpupggffffKK......",
    ".....KfffgrppprrppprfffKK........",
    "......KffffrrrffrrrffKK..........",
    ".......KKKKKKKKKKKKKK............"
  ] };
  const right = { x: 37, y: 25, rows: [
    ".................KKKKKK.......",
    "................KhhghggKKK....",
    "...............KhhhhgghhggK...",
    "..............KhhhhhhgfhhggK..",
    ".............KhhhhhhhgghhggfK.",
    "............KhhhhhhhhgfhhhggK.",
    "...KKKKK....KhhhhhhhggfhhhggfK",
    "..KhhhggK...KhhhhhhhgffhhhhgfK",
    ".KhhhhhggKK.KfhhhhhhgghhhhhgfK",
    "KfhhhhhhhggKKffhhhhhgfhhhhhgfK",
    "KhhhhhhhhhhggKffhhhggfhhhhggfK",
    "KfhhhhhhhhhhhghfffgfffhpppggfK",
    "KfhhhhhhhhhhhhhhfffffhhpupgffK",
    "KffhhppphhhhhhhhhhhhhhrppprfK.",
    ".KffhpuphhhhhhhhhhhhhhhrrrffK.",
    "..KfrppprhhhhhhhhhhhpppggffK..",
    "...KfrrrhhppphhhhhhhpupgffK...",
    "....KffffgpuphhppphrppprfK....",
    ".....KKffrppprhpupffrrrfK.....",
    ".......KKfrrrfrppprfffKK......",
    ".........KKffffrrrKKKK........",
    "...........KKKKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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
    const phase = t*Math.PI/20;
    paint(arms);
    paint(head,0,Math.round(Math.sin(phase*2)));
    turn(left,26,36,0.63*Math.max(0,Math.sin(phase))*180/Math.PI,0,1,true);
    turn(right,42,36,0.63*Math.min(0,Math.sin(phase))*180/Math.PI,0,1,true);
    return canvas;
  };
})();
return kraken_iso;
},
function(){
const seal_iso = (() => {
  // ボール遊びのアザラシ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", Y: "#fff28a"
  };
  const seal = { x: -2, y: 16, rows: [
    "................................KKKKKKKKKKKKK....................",
    "..............................KKWWWWWWWWWWWCCKK..................",
    "............................KKWWWWWWWWWWWWWWCCCKK................",
    "...........................KWWWWWWWWWWWWWWWWWCCCAK...............",
    "..........................KWWWWWWWWWWWWWWWWWWWCCCAK..............",
    ".........................KWWWWWWWWWWWWWWWWWWKKCCCCAKKKKKK........",
    "........................KWWWWWWWWWWWWWWWWWWKKWKCCCAAKKKKKKK......",
    ".......................KWWWWWWWWWWWWWWWWWWWKKKKCCCKKWWBKKKKK.....",
    "......................KWWWWWWWWWWWWWWWWWWWWKBBKCCCBBBBBBBKKK.....",
    "......................KWWWWWWWWKKKWWWWWWWWWWKKWWWKKKBBBKKKKKK....",
    ".....................KWWWWWWWWKKWWKWWWWCCWWWWWWWWWKKKKKKKKKK.....",
    ".....................KWWWWWWWWKKWWKWWWWWWWWWWWWWWWKKKKDKKKKK.BBB.",
    ".....................KWWWWWWWWKKKKKWWWWWWWWWBWWWWWWWKKDKKBBBB....",
    ".....................KWWWWWWWWKBBBKWWWWWWBBBWWBWWWWWWWDWWCCK.....",
    ".....................KCWWWWWWWWKKKWWWBBBBWWWBWWWWWWWWDWWWBBB.....",
    "......KKK............KCWWWWWWWWWWWBBBWWWWWWWBDWWWWWWWDWWWDK.BBBB.",
    ".....KACCKK..........KCCWWWWWPPPPPPWWWWWWWBBWWDWWWWDDWDDDWK......",
    "....KACCCCCK........KKCCCCWWWPPPPPPWCWWWBBWWWWWDDDDWWWWWWWK......",
    "...KBACCCCCCK.....KKCKACCCCCCCCCCCCCCWBBWWWWWWWWWWWWWWWWWWK......",
    "...KBACCCCCCCK...KCCWWKACCCCCCCCCCCCCBWWWWWWWWWWWWWWWWWWWK.......",
    "...KBACCCCCCCCK.KCWWWWKAACCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWK.......",
    "...KBACCCCCCCCAKCWWWWAAKAAAACCCCCCCCAAAWWWWWWWWWWWWWWWWWK........",
    "...KBAACCCCCCCKCCWWWWAAAKAAAAAAAAAAAAAAAAWWWWWWWWWWWWWKK.........",
    "...KBBACCCCCCKCCWWWWWAAAAKSAAAAAAAAAAAAASCCWWWWWWWWWKK...........",
    "....KBAACCCCKCCCWWWWWWWWWSKSSSAAAAAASSSSSSSSBCCCCCKKK............",
    "....KBBAACCCKCCCWSSSWWWWWWCKSSSSSSSSSSSSSSBBBBBBBKWWWK...........",
    "....KBBAACCKACCCSSSSSWWWWWCWKKBBSSSSSSBBBBBBBBBKKWWWWKK..........",
    ".....KBBAACKCCCCCSSSWWWWWWCWWWKKBBBBBBBBBBBBBKKWWWWWWKSK.........",
    "..KKKCCCSAAKCCCCCCWWKKKKBBSCWWWWKKKKKKKKKKKKKWWWWWWWWKCCK........",
    ".KCCCCCCCCCKACCCCCCKACCCKKSCWWWWWWWWWWWWWWWWWWWWWWWWWKCCCKK......",
    "KSCCCCCCCCCKACCCCCKACCCCCCKKWWWWWWWWWWWWWWWWWWWWWWWWWKCCCCSK.....",
    "KSCCCAACCCCKAACCCCKACCCCCCCCKWWWWWWWWWWWWWWWWWWWWWWWWKCCCCCSK....",
    "KSSCCCCAAAAKAAACCCKACCCCCWCCCKWWWWWWWWWWWWWWWWWWWWWWWKCCCCCCSK...",
    ".KSSCCCCCCCKAAAACCKAACCCCCWCCCKWWWWWWWWWWWWWWWWWWWWWWKCCCCCCCK...",
    "..KSSSCCCCCKAAAAAAKBACCCCCCWWCCKWWWWWWWWWWWWWWWWWWWWWKCCCCCCCCK..",
    "...KSSSSSCCCKAAAAAKBAACCCCCCCWCCKWWWWWWWWWWWWWWWWWWWKCCCCCCCCCSK.",
    "....KKSSSSSSKAAAAAAKBACCCCCCCCWCCKWWWWWWWWWWWWWWWWWWKCCCCCCCCCCK.",
    "......KKSSSSSKAAAAAKBAACCCCCCCCCCCKWWWWWWWWWWWWWWWWKSSCCCCCCCCCSK",
    "........KKKKSSKAAAAAKBAACCCCCCCCCCCKWWWWWWWWWWWWWWKKSSSSCCCCCCCSK",
    "............KKKKSAAAAKBAACCCCCCCCCCAKWWWWWWWWWWWWWK.KKSSSSSSCCSSK",
    "................KSSAAKBBAACCCCCCACCCKWWWWWWWWWWWKK....KKSSSSSSSK.",
    ".................KSSSSKBBAACCCCCCACCAKWWWWWWWWWK........KKKKKKK..",
    "..................KKBSSKBBAACCCCCCACCKSWWWWWWSK..................",
    "....................KKBBKBBAACCCCCCACAKSSSSKKK...................",
    "......................KKKKBBAAACCCCCAAKKKKK......................",
    ".........................KKKBBAAACCCAAK..........................",
    "............................KBBAAAAAAAK..........................",
    ".............................KKBBBAAABK..........................",
    "...............................KKBBBBK...........................",
    ".................................KKKK............................"
  ] };
  const ball = { x: 41, y: 0, rows: [
    "........KKKKKKK........",
    "......KKWWWWWWCKK......",
    ".....KPPWWWWWWWCCK.....",
    "....KPPPPPWWWWWWCRK....",
    "...KPPPPWWPWWWWWCREK...",
    "..KPPPWWWWPPWWWWCREEK..",
    ".KRPPWWWWWPRRWWWRREEMK.",
    ".KPPPWWWWPPRRRYYYREEMK.",
    "KRPPPWWPPPRRRYYYYYEEMMK",
    "KRRPPPPWWWWWWYYYYYEEMMK",
    "KRWWWWWWWWWWWYYYYYAASMK",
    "KWWWWWWWWWWWWCYYYAASSBK",
    "KCWWWWWWWWWCCRRREAASSBK",
    "KCWWWWWWWWCCCRREEASSBBK",
    "KCCCWWWCCCCCRREEESSSBBK",
    ".KCCCCCCCCCREEEEMMSBBK.",
    ".KACCCCCCCAEEEEMMMBBBK.",
    "..KAAAAAAAEEEEMMMMBBK..",
    "...KAAAAAEEEMMMMMMBK...",
    "....KSSSMMMMMMMMMMK....",
    ".....KSMMMMMMMMMMK.....",
    "......KKMMMMMMMKK......",
    "........KKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 17, 1, 1);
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
    const age = t%20;
    const height = Math.round(8*age*(20-age)/100);
    paint(seal);
    turn(ball,52,11,t*9,0,-height,true);
    return canvas;
  };
})();
return seal_iso;
},
function(){
const leatherarmor_iso = (() => {
  // 旅人の革鎧　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", J: "#aa5128",
    j: "#482333"
  };
  const vest = { x: 10, y: 1, rows: [
    "..................KKKKKKK.....................",
    "..............KKKKTTTTTTTKKKK.................",
    "............KKTTTOOjjjjjOOTTTKKKK.............",
    "...........KTTOjjjjjjjjjjjjjOTTjjK............",
    "..........KTOjjjjjjKKKKKjjjjjjOTjjKKK.........",
    ".........KTOjjjKKKKKKKKKKKKKjjjOTHHHHKK.......",
    "........KTTjjjKKKKKKKKKKKKKKKjjjTTjjjjjK......",
    ".......KjOOjjKKKKKKKKKKKKKKKKKjjOjHHHjjjK.....",
    ".....KKjjOOjjKKKKKKKKKKKKKKKKKjjjHHHHHjjK.....",
    "....KjjjjJOOjKKKKKKKKKKKKKKKKKjOTHHHHHjjK.....",
    "..KKjjjjjJJGOjKKKKKKKKKKKKKKKjOTHHHHHHjjK.....",
    ".KjjjjjjjJGGYYOKKKKKKKKKKKKKOOjTHHHHHjjjjK....",
    "KjjjjjHHHHJGGGYYOOOKKKKKOOOOOHTHHHHHHjjHjK....",
    "KjjjHHHHHHHOGGGGYYOOOOOOOJJJJTHHHHHHjjjHjK....",
    "KjjjHHHHHHHJOOGGGGYYOOOOOJJJTHHHHHHjjjOHHjK...",
    ".KjjHHHHOOOJJJOOGGGGYYOOOJJjTHHHHHjjjOOJHjK...",
    ".KjjHOOOOOOOJJJJJJGGGGYYOHYTHHHHHHjjjOOJHHK...",
    ".KjjjHOOOOOOOOJJJJJJGGGGYYTHHHHHHjjjOOOJJHjK..",
    ".KjjjHOOOOOOOOOOOOJJJJGGGjTHHHHHjjjTOOOJJHHK..",
    ".KjjjHHOOOJJOTTOOOOOOOOOGYHHHHHjjjTOOJJJJHHK..",
    ".KjjjHHHOOJJJJJTTTOOOOOOYGYYHHHjjjOJJJJJHHHjK.",
    "..KjjHHHOOJJJJJJJJTTTOOYGHGGYYjjjOJJJJJJHHjjK.",
    "..KjjHHHHOJJJJJJJJJJOTGYHHHHGGYGJJJJJJJJHHjjK.",
    "..KjjHHHHHOJJJJJJJJJJGYHHHHHHHGjJJJJJJJJHHjK..",
    "..KjjjHHHHOJJJJJJJJJGYHHHHHHHGjJJJJJJJJHHjjK..",
    "..KjjjHHHHHJJJJJJJJJTGGHHHHHGGJJJJJJJJJHHjjK..",
    "..KjjjHHHHHJJJJJJJJJTHHGGHHGGjJJJJJJJJJHHjK...",
    "...KjjHHHHHJJJJJJJJTHHHHGGGGjJJJJJJJJJJHjjK...",
    "...KjjHHHHHJJJJJJJTHHHHHHjGjJJJJJJJJJJHHjjK...",
    "...KjjHHHHHJJJJJJTHHHHHHjjjJJJJJJJJJJJHHjK....",
    "...KjjHHHHHJJJJJTHHHHHHjjjjJJJJJJJJJJJHjjK....",
    "...KjjjHHHHJJJJTHHHHHHjjjjJJJJJJJJJJJJHjjK....",
    "...KjjjHHHHJJJTHHHHHHjjjjJJJJJJJJJJjjOjjjK....",
    "...KjjOOjjHJTTHHHHHHjjjjJJJJJJJJJjjOOHHHjjK...",
    "..KjjHHHOOOOjjHHHHHjjjjJJJJJJJJjjOOHHHHHHjK...",
    "..KjHHHHHHHHOOOOjjjjjjjjjjjjjjjOOHHYYGHHHjK...",
    "..KjHHHHHHHHHHHHOOOjYYYYYYYYYGOjHHHYYGHHHjK...",
    "..KjHHHHHHHHHYYGHHHjGGGGGGGGGGOjHHHGGOHHjjK...",
    "..KjjHHHHHHHHYYGHHHjGGjjjjjjGGOjHHHHHHjjjjK...",
    "...KjjjHHHHHHGGOHHHjGGjjjjjjGGOjHHHHjjjHjjK...",
    "...KjHjjjjjHHHHHHHHjGGjjjjGGGGOjHHjjjJJHjjK...",
    "...KjHHHHHjjjjjHHHHjGGjjjjjjGGOjjjjJJJJHHjjK..",
    "..KjjHHHHHjjjjjjjjjjGGGGGGGGGGOjjJJjJJJJHjjK..",
    "..KjjjHHHjjjjJJJJJjjGGGGGGGGGGOjJJJjJJJJHjjK..",
    "..KjHjjjjjjjJJJJJJJjOOOOOOOOOOOjJJJjJYYGHHjK..",
    "..KjHHjjjjjjJJJJJJJjOOOOOOOOOOOjJJJjJYYGJHjjK.",
    ".KjjHHYYGHJjJJJJJJJJjjjjjjjjjjjJJJJJjGGOJOjjK.",
    ".KjjHOYYGHjJJJJJJJJJJJJJJJJJJJJJJJJJjJJOOHHjK.",
    ".KjHHHGGOOjHJJJJJJJJJJJJJJJJJJJJJJJJjOOHHHHjjK",
    ".KjHHHHHHHjOOHJJJJJJJJJJJJJJJJJJJJJOjHHHHHjjjK",
    "KjjjjHHHHHHHHOOOJJJJJJJJYYGJJJJJJOOHHHHHjjjjK.",
    "KjjjjjjjHHHHHHHHOOOJJJJJYYGJJJJOOHHHHHjjjjKK..",
    ".KKjjjjjjjjjHHHHHHHOOOJJGGOJJOOHHHHHjjjjKK....",
    "...KKKjjjjjjjjjHHHHHHHOOOJJOOHHHHHjjjjKK......",
    "......KKKjjjjjjjjjHHHHHHHOOHHHHHjjjjKK........",
    ".........KKKjjjjjjjjjjHHHHHHHHjjjjjK..........",
    "............KKKKjjjjjjjjjHHHjjjjjKK...........",
    "................KKKjjjjjjjjjjjjKK.............",
    "...................KKKjjjjjjjKK...............",
    "......................KKKjjKK.................",
    ".........................KK..................."
  ] };
  const near = { x: 0, y: 8, rows: [
    ".........KKKKKKK.........",
    "......KKKOTOOOOOKKK......",
    ".....KOTTTTTTTOOOOOK.....",
    "....KTTTTTTTTTTOOOOOK....",
    "...KTTTTTTTTTTTOOOOOOK...",
    "..KTTTTTTTTTTTTOOOOOOJK..",
    ".KOTTTTTTTTTTTOOOOOOOJJK.",
    ".KOTTTTTTTTTTTOOOOOOOJJK.",
    ".KOTTTTTTTTTTOOOOOOOOJJK.",
    "KOOOTTTTTTTOOOOOOOOOOJJHK",
    "KOOOOOOOOOOOOOOOOOOOJJJHK",
    "KOOOOOOOOOOOOOOOOOOOJJHHK",
    "KOOOOOOOOOOOOOOOOOOJJJHHK",
    "KJOOOOOOOOOOOOOOOOJJJHHJK",
    "KJOYYGOOOOOOOOOOJJYYGHHJK",
    "KGJYYGOOOOOOOOJJJJYYGHJJK",
    "KOGGGOOOOOOYYGJJJHGGOJJOK",
    "KOOJGJJJJJJYYGJHHHHHJGGOK",
    "KJOOJGGHJJJGGOHHHHHGGOHjK",
    "KJOOOOOGGGGHHHHHGGGOOHHjK",
    "KHHOOOOOOOOGGGGGOJJJHHjjK",
    "KHHJOOOOOOOOOOOOJJJJHjjjK",
    ".KKJJJJJOOOOOOOOJHHHjjKK.",
    "...KJJJJJJJJJJJJHHHHjK...",
    "....KKKKJJJJJJJJHKKKK....",
    "........KKKKKKKKK........"
  ] };
  const far = { x: 39, y: 0, rows: [
    ".........KKKKKKK.........",
    "......KKKOTOOOOOKKK......",
    ".....KOTTTTTTTOOOOOK.....",
    "....KTTTTTTTTTTOOOOOK....",
    "...KTTTTTTTTTTTOOOOOOK...",
    "..KTTTTTTTTTTTTOOOOOOJK..",
    ".KOTTTTTTTTTTTOOOOOOOJJK.",
    ".KOTTTTTTTTTTTOOOOOOOJJK.",
    ".KOTTTTTTTTTTOOOOOOOOJJK.",
    "KOOOTTTTTTTOOOOOOOOOOJJHK",
    "KOOOOOOOOOOOOOOOOOOOJJJHK",
    "KOOOOOOOOOOOOOOOOOOOJJHHK",
    "KOOOOOOOOOOOOOOOOOOJJJHHK",
    "KJOOOOOOOOOOOOOOOOJJJHHJK",
    "KJOYYGOOOOOOOOOOJJYYGHHJK",
    "KGJYYGOOOOOOOOJJJJYYGHJJK",
    "KOGGGOOOOOOYYGJJJHGGOJJOK",
    "KOOJGJJJJJJYYGJHHHHHJGGOK",
    "KJOOJGGHJJJGGOHHHHHGGOHjK",
    "KJOOOOOGGGGHHHHHGGGOOHHjK",
    "KHHOOOOOOOOGGGGGOJJJHHjjK",
    "KHHJOOOOOOOOOOOOJJJJHjjjK",
    ".KKJJJJJOOOOOOOOJHHHjjKK.",
    "...KJJJJJJJJJJJJHHHHjK...",
    "....KKKKJJJJJJJJHKKKK....",
    "........KKKKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const t = frame % 40;
    const lift = Math.round(3*Math.max(0,Math.sin(t*Math.PI/20)));
    paint(far,0,-lift);
    paint(vest);
    paint(near,0,-lift);
    if (t>=12 && t<24) star(29+t-12,37,3-Math.abs(3-(t-12)%6),"W");
    return canvas;
  };
})();
return leatherarmor_iso;
},
function(){
const tempura_iso = (() => {
  // えび天　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", F: "#fff2ce",
    J: "#a84d2f"
  };
  const shrimp = { x: -3, y: -3, rows: [
    "......................................................KK..............",
    "..................................................KKKKMMK.............",
    "...............................................KKKMMMRRMK.............",
    "..............................................KMMMRRRRRMK.............",
    ".............................................KMMRRRRPRRMK.............",
    ".............................................KMMRRPPRRRMK.............",
    "............................................KMMRPPPPRRMMK.............",
    "............................................KMMPPPPRRRMMK.............",
    ".........................................KKKMMRPPPPRRRMMK.............",
    "......................................KKKHHHKKKPPPRRRRMMK.............",
    "....................................KKHHHJJJHHHKKPRRRMMK...KKK........",
    "...................................KHHYFYYGYGGGHHKRRRMMK.KKMMMKKKK....",
    "................................KKKHJFFFFYYGYYGGJHKRMMKKKMMMMMMMMMKKK.",
    "...............................KHHHGYFFFYYGGTYYGGJHKMMMMMMMRMMRMMMMMMK",
    "..............................KHYFYYYYYYYGYYTYYYGGJHKMMRRMMMRRRRRRRMK.",
    ".............................KHFFFFYGGYGGYFTOGGGTTGHHKMMMRRRRRRPRRMMK.",
    "............................KHFFFFFYYGGGGGTOGGGGTTTJHKRRRRRRRPPRRMMK..",
    "...........................KHYFFFFYYYYYTTOOTGGGGTTTOHHKRRRRPPRRRRMK...",
    "...........................KHGYYYYYYYFGOYYYTTTTTTTTHHHKRRPPRRRRRMK....",
    "..........................KHHGGYYYGGGGTOYYYTTTTTTTOHJHKPPRRRRRRMMK....",
    ".........................KHYFYGGGGGGGTOYYYGGGTTTOGGGTTHKRRRRRRMMK.....",
    "........................KHFFFYYGGGGGGGTTYGGGGTTTTGGGTTOHKRRRMMMK......",
    ".......................KHYFFYFYGOOGGGGGTTGGGGTTTOTTTTTOHKMMMMKK.......",
    ".......................KHYYYGYGGGGGGYYTTTTTTTTTTHTTTTOHHKMMMK.........",
    "......................KKHGGYGGGGTGGYFGTTTTTTYYTOHOOOHHHKMMKK..........",
    "..................KKKKHHYFGGGGGTTTTGTTTTTTTYFOOHGGTTHHKKKK............",
    ".................KHHHHJFFFFTTTOOTTTTTTTTOOHGHHHGGGTTTHK...............",
    "................KHYFYYFFFYYYYGGYYTTTTTTGGGTTGTGGGGTTTOHK..............",
    "..............KKHFFFFYFFYFYYYGGTGGOOOOTGGGTTOTTTTTTTTHHK..............",
    ".............KHHYFFFYGYYGYYYGGGGGGGHHHTTTTTTOTTTTTTTOHHK..............",
    "........KKKKKHYFYYYYYGGYYYGGGGTGGGGTTTTTTTTOHOTTTTOOHHK...............",
    ".......KHHHHHFFFGGYGGGGGGGGYYTTTTTTTTTHOOOHHTTJHOHHHHK................",
    "......KHYFYYYFFFYGYYGGTGGGYFTOTTTTTTTOHGGGTTTTOHHHHHK.................",
    ".....KHFFFFYYYYYYYFTTOOYOOGGGTTTTTTOOHTTTTTTTOHHHKKK..................",
    "....KHYFFFYYYYYGGGGTOYFYYTGGGTTOHOHHHTTTTTTTOOHHK.....................",
    "...KHHYYYYYYFGGGGGTOFFFFYTTTTTTOYGGGGTTTTTTOOHHK......................",
    "..KHYFGGYGGGYFYYGOOYFFFYYTTTTTOHYYGGGGGTTOOHHHK.......................",
    ".KHFFFFGYYGFFFFYYGYYYYYYGGOOOHHYFGGGGGGTTTHHHK........................",
    "KHYFFFYYFTYFFFYYGGTGGYGGGGTOYYGGGGTGGGGTTTOHK.........................",
    "KHYYYYYGGGYYYYYGGGTYGGGGGTOYYGGGTTTTTTTTTTHHK.........................",
    "KHGGYGGGGTGGYGGGGTOYYGGGTTYGTGGGTTOTTTTTTOHHK.........................",
    "KHHGGGGGTOYGGGGGGGGTTGGGTTOGTTTTTTOTOTTOOHHK..........................",
    "KHOGTTTYFYYGTTTYYGGTTTTTTTOGTTTTTOHTHOHHHHK...........................",
    "KHOGGOFFFFYYGYYFGGGTTTTTTOHTTOOOHHTOHHHHHK............................",
    "KHOTGYFFFYYGGTGTTTTTTOOOHHGGTTTTTOOHHKKKK.............................",
    "KHOTGYYYYYGGGTTTTTTTTOHGGGGTTTTOHHHHK.................................",
    "KHOTGGGYGGGGTOYTTTTOOHYYGGGTTTTOHHHK..................................",
    "KHHOTGGGGGGTOYGGHOHHHYFTTTTTTTOHHKK...................................",
    "KHHOOGGTTYYOGGGGGGGOOGTTTTTTTOOHHK....................................",
    "KHHHYFFYYFGGGGGGTTGGTTTTTTTTOOHHK.....................................",
    ".KHYFFFYGTOOTGGGTTOGTTTOOOOOHHHK......................................",
    ".KHYYYYGGTGGTTTTTTOGTTTOHHHHHHK.......................................",
    ".KHGGGGGTOGGTTTTTOHTTTTHHHHHHK........................................",
    "..KHTTTOOGGGGOOOHHTTTTOHHKKKK.........................................",
    "...KHHHHTTTTTTTTHTTTOOHHK.............................................",
    "....KKHHTTTTTTTOHHOHHHHK..............................................",
    "......KKHTTTTOOHHHHHHHK...............................................",
    "........KHHOHHHHKKKKKK................................................",
    ".........KHHHHHK......................................................",
    "..........KKKKK......................................................."
  ] };
  const steam = { x: 13, y: 2, rows: [
    ".CC..",
    "CCW..",
    "CWW..",
    "CWW..",
    ".WWC.",
    "..WWC",
    "..WWC",
    "...WC",
    "..WWC",
    ".CWW.",
    ".WW..",
    "CWW..",
    "CW...",
    "CC..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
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
    paint(shrimp);
    for (const [x,y,start] of [[5,31,3],[24,22,11],[36,34,21]]) {
      const age = t-start;
      if (age<0 || age>10) continue;
      const dy = Math.round(age*(age-10)/3);
      disc("O",x,y+dy,2);
      disc("Y",x,y+dy-1,1);
    }
    const age = t%18;
    each(steam,(x,y,c,i,j)=>{
      if (j<8-age || j>23-age) return;
      dot(x+Math.round(Math.sin((age+j)/3)),y-Math.floor(age/3),c);
    });
    return canvas;
  };
})();
return tempura_iso;
},
function(){
const bicycle_iso = (() => {
  // 街乗り自転車　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", O: "#ca7026", H: "#733828",
    X: "#3bd7bf", T: "#ea9647", J: "#aa5128", j: "#482333",
    z: "#9cffe7", Q: "#0b5263"
  };
  const rim = { x: -13, y: -17, rows: [
    ".........KKKKKK..............",
    ".......KKDDDDDDKK............",
    ".....KKDDDDDDDDDDKK..........",
    "....KDDDSSSSSDDDDDDK.........",
    "...KDDSSSSSSSSSDDDDDK........",
    "..KDDSSSAAAAASSSSDDDDK.......",
    "..KDSSSAADKKKAASSSDDDDK......",
    ".KDDSSADKK...KKAASSDDDDK.....",
    ".KDBSADDK......KKASSDDDDK....",
    ".KDBBADK.........KASSDDDK....",
    ".KDBADDK..........KASDDDDK...",
    "KDBBADDK..........KASSDDDK...",
    "KDBBADDK...........KASDDDDK..",
    "KDBBADDK...........KASSDDDK..",
    "KDBBADDK............KASDDDDK.",
    ".KDBADDK............KASSDDDK.",
    ".KDBADDK.............KBBDDDK.",
    ".KDBADDK.............KABDDDK.",
    ".KDBBDDDK............KABDDDK.",
    ".KDBBADDK............KABDDDDK",
    "..KDBADDDK...........KABBDDDK",
    "..KDBBADDK...........KABBDDDK",
    "...KDBADDDK..........KABBDDDK",
    "...KDBBADDK..........KABBDDK.",
    "....KDBADDDK.........KABDDDK.",
    "....KDBBADDDKK......KABBDDDK.",
    ".....KDBBADDDDKK....KABBDDDK.",
    "......KDBBAADDDDKKKKABBDDDK..",
    ".......KDBBBAADDDDAABBBDDDK..",
    "........KDBBBBAAAAABBBDDDK...",
    ".........KDDBBBBBBBBBDDDK....",
    "..........KKDDBBBBBDDDDK.....",
    "............KKDDDDDDDKK......",
    "..............KKKKKKK........"
  ] };
  const cycle = { x: 9, y: 4, rows: [
    "..KKKKKKKKK.............................................",
    ".KOOOOOOOOHKK...........................................",
    ".KOTTTTTTTOOHKK.........................................",
    "KHOOOOOOOOTTOOHKK.......................................",
    "KHOOOOOOOOOOTTOOHKK......................KKK............",
    ".KHHHOOOOOOOOOOOOOHK...................KKHHHK...........",
    "..KKHHHHHHOOOOOHHHK..................KKHHHHHK...........",
    "....KKHHHHHHHHHHHK.................KKBHHHHHHK...........",
    "......KKKKKHHHHHK................KKBBBHHHHHK............",
    "........KDDKKKKK...............KKBSSSBHHHKK.............",
    ".........KDDDK...............KKBBBSSSBBKK...............",
    ".........KDDDK.............KKTHHHBSSSKK.................",
    ".........KDDDK............KTTHHHHBSSSK..................",
    ".........KDDDK...........KTHHHHHHKSSSAK.................",
    "..........KDDDK..........KHHHHHHKKSSSAAK.....KK.........",
    "..........KDDDK..........KHHHHKK.KSSSAAK...KKOOKK.......",
    "..........KDDDK...........KKKK....KDAAAK.KKOOjjOOKK.....",
    "...........KDKKK...................KAAAKKOOjjjjjjOOKK...",
    "...........KKQXQK..................KAKKOOjjjjjHHHjjOOKK.",
    "..........KQXXXXK..................KKOOjjjjjHHHHHHHHjTTK",
    "........KKQXXXzQQK................KTOjjjjjHHHHHHHHHTTOOK",
    "......KKQXXXXXQzzQK...............KJTTjjHHHHHHHHHTTOOOOK",
    ".....KQXXXXXQQXXXzQK..............KJOJTTjHHHHHHTTOOTOOOK",
    "..KKKQXXXXXQKKQXXXzQKK............KJOJOJTTjHHTTOTOOTOOOK",
    ".KCCAXXXXQKK.KKQXXXzzQKKKKKKKKKKKKKJOJOJOJTTTOOOTOOTOOOK",
    "KCCCABXQKK...KKXQQXXXzzzzzzQQQQQQQKJOJOJOJJOOTOOTOOTOHHK",
    "KACAABDDKK....KQXXQXXXXXXXXzzzzzzzKHOJOJOJJOOTOOTOOTHOOK",
    "KBAABDXXDDKK...KXXXQXXXXXXXXXXXXXXKJOHOJOJJOOTOOTHHTOOOK",
    ".KBDDXXXXQDDKKKKQXXXQQXXXXXXXXXXXXKJOJOHOJJOOTOHTOOTOHHK",
    "..KKDDXXXXXQDDDKKXXXKKQQQQQQQQQQQQKHJJOJOHJOOTHOTOOHHHHK",
    "....KKDQXXXXQKKDDXXXQKKKKKKQXXXQKKKHHHJJOJHHHTOOOHHHHKK.",
    "......KDQXXXXXQKKDDXXKKKKKQXXXQKDADKHHHHJJJOOTOHHHHKK...",
    ".......KDKQXXXXXQKXAAASSQQXXXQKKDDDKKKHHHHJOOHHHHKK.....",
    "........KDKQXXXXXQAAAAASSXXXQK..KKK..KKKHHHHHHHKK.......",
    ".........KDDKQXXXAAAKKKSSBXQK........KQXKKHHHKK.........",
    "..........KKDKKQSAAKKKKKSBDK..........KQXzKKK...........",
    "............KDKKSAKKKKKKKBBK..........KQXXzQK...........",
    ".............KDKSAKKKKKKKBDK..........KQXXzQK...........",
    "..............KDSSKKKKKKKBDK...........KQXXzQK..........",
    "...............KBSSKKKKKBDDK...........KQXXzQK..........",
    "................KBBBKKKBDDK.............KQXzXQK.........",
    ".................KBBBBDDDK..............KQXCCAK.........",
    "..................KDDDDDK................KCCCABK........",
    "...................KKKKK.................KACAADK........",
    ".........................................KBAABDK........",
    "..........................................KBDDK.........",
    "...........................................KKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 24;
    const angle = t*Math.PI/12;
    for (const [cx,cy] of [[12,30],[53,47]]) {
      for (let j=0;j<5;j++) {
        const a = angle+j*Math.PI*2/5;
        const dx = 10*Math.cos(a);
        line("S",cx,cy,cx+Math.round(dx),cy+Math.round(12*Math.sin(a)+dx*0.38));
      }
      paint(rim,cx,cy);
    }
    paint(cycle);
    const dx = Math.round(6*Math.cos(angle));
    const dy = Math.round(7*Math.sin(angle)+0.38*dx);
    line("D",29,40,29+dx,40+dy,2);
    line("H",26+dx,42+dy,32+dx,39+dy,2);
    line("T",27+dx,42+dy,32+dx,40+dy);
    disc("A",30,41,1);
    return canvas;
  };
})();
return bicycle_iso;
},
function(){
const bambooshoot_iso = (() => {
  // 顔を出すたけのこ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const sprout = { x: 1, y: 5, rows: [
    "........................K.......................",
    ".......................KHK......................",
    "......................KHLHK.....................",
    ".....................KHLLLHK....................",
    "....................KHLLLLLHK...................",
    "...................KHLLLLLLLHK..................",
    "..................KHLLLLLLLLLHK.................",
    ".................KNLLLLLLLLLLLHK................",
    "................KNNLLLLLLLLLLULHK...............",
    "................KNHLLLLLLLLLLUULHK..............",
    "...............KNHOHLLLLLLLLLUUUHK..............",
    "..............KHNOIOLLLLLLLLLLHULHK.............",
    ".............KHNHITIOLLLLLLLGHTUUHK.............",
    "............KHHNOITITOGLLLLLHTJHUUHK............",
    "...........KHHNOITTTIOGGGLLHHTJJUUUK............",
    "...........KHOOITTTTTIONGGHHTJJJHUUHK...........",
    "..........KHHGOITTTTTITONHHHTJJJJUUUHK..........",
    "..........KHGOITTTTTTTITOHJTJJJJJHUUHK..........",
    ".........KHOGOTHJTTTTTTITOTJJJJJJHUOHHK.........",
    ".........KHGGOHOHTTTTTTITHTJJJJJJJUOOHK.........",
    "........KHOGHHOIOOTTJTTTHTOJJJJJJJHHOHHK........",
    "........KHGGHOITIOOTJTTHTTTOJJJJJHHTOOHK........",
    ".......KHOOOOITTTIOOOJTHJTTOOJJHHHTJHOHHK.......",
    ".......KHOOOITTTTTIOOOHTJTOOOOHHTTJJJOHHK.......",
    "......KHHOOITTTTTTTIOOOOTJOOHHHTJJJJJHOHHK......",
    "......KHOOITTTTTTTTTITOOOJHHHHTJJJJJJJOHHK......",
    ".....KHHOITTTTTTTTTTTITOOOHHJTJJJJJJJJHOHK......",
    ".....KHHOTTJTTTTTTTTTTITOOHTTJJJJJJJJJHOHHK.....",
    "....KHHOOOTJHTTTTTTTTTTIHHTOOJJJJJJJJJJOOHK.....",
    "....KHHHOOTHOOTJTTTTTTTHITOOOOOJJJJJJJJHOHK.....",
    "...KHHHHOOHOIOOOTTTTTHHTTTTOOOOOJJJJJJJHHOHK....",
    "...KHHOHOOOITITOOOTJHTTTTTTOOOOOOOJJJHHHTOHK....",
    "..KHHHOHOIITTTIIOOOOTTTTTTOOOOOOOOHHHHTTJHHHK...",
    "..KHHHHOITTTTTTTIOOOOOTTTTOOOOOOHHHHTTJJJJHHK...",
    "..KHHOOITTTTTTTTTITOOOOOTTOOOOHHHHTTJJJJJJHHK...",
    "..KHOIITTTTTTTTTTTIIOOOOOOOHHHHHTTJJJJJJJJJHHK..",
    "..KOITTTTTTTTTTTTTTTITOOOOOOHHTTJJJJJJJJJJJHHK..",
    "..KOTTJTTTTTTTTTTTTTTITOOHHHTTJJJJJJJJJJJJJHHK..",
    "..KOOTJTTTTTTTTTTTTTTTIHHOTTOOOOJJJJJJJJJJJJHHK.",
    ".KHOOTTJTTJTTTTTTTTTTHHTITOOOOOOOOJJJJJJJJJJHHK.",
    ".KHOOTTJTTJTTTTTTTTHHTTTTTTOOOOOOOOOJJJJJJJJHHK.",
    ".KHOOOTTTTTJTTJTHHHTTTTTTTTOOOOOOOOOOOJJJJJJJHHK",
    ".KJOOOTTTTTJTTJHTTTTTTTTTTOOOOOOOOOOOOOOJJJJJHHK",
    ".KJOOOOOOTTTHHTJTTTTTTTTTTOOOOOOOOOOOOOJJJJJJJHK",
    ".KJOOOOOOOHHOTTJTTTTTTTTTTOOOOOOOOOOOJJJJJJJJJHK",
    "KHJOOOOOOOOOOOOOOOTTTTTTTOOOOOOOOOOJJJJJJJJJJHK.",
    "KHJOOOOOOOOOOOOOOOOOOOTTTOOOOOOOOJJJJJJJJJJJHHK.",
    "KHHHHJOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK.",
    ".KKHHHHHHJJOOOOOOOOOOOOOOOOOOJJJJJJJJJJJJHHHKK..",
    "...KIIHHHHHHHJJJOOOOOOOOOOOJJJJJJJJJJJHHHHHK....",
    "...KIIIHHHHHHHHHHJJJJOOOOJJJJJJJHHHHHHHHIIIK....",
    "...KTIIIHHHHHHHHHHHHHJJJJJHHHHHHHHHHHHIIIIHK....",
    "....KIIIFFFFHHHHHHHHHHHHHHHHHHHHHFFIIIIIIIK.....",
    ".....KIIIFFFFFFFFFHHHHHHHHFFFFFFFFIIIIIIIK......",
    "......KIIIFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIK.......",
    ".......KKIIIFFFFFFFFFFFFFFFFFFFIIIIIIIKK........",
    ".........KKIIIIFFFFFFFFFFFFFIIIIIIIIKK..........",
    "...........KKKKIIIIIIIIIIIIIIIIIKKKK............",
    "...............KKKKKKKKKKKKKKKKK................"
  ] };
  const blade = { x: 9, y: -6, rows: [
    ".KK..............",
    "KVVKK............",
    "KVUVVKK..........",
    "KVULUVVKK........",
    ".KVULUUVVKK......",
    ".KVUULUUUVVK.....",
    ".KVUUULLUUVVK....",
    ".KVUUUUULUUVK....",
    "..KVUUUUULUUVK...",
    "..KVUUUUUULUVVK..",
    "..KVVUUUUULUUVK..",
    "...KVVUUUUULUVVK.",
    "....KVUUUUULUUVK.",
    ".....KVUUUUULUVK.",
    "......KVUUUULUVK.",
    ".......KVVUUULUVK",
    "........KVVVVUUVK",
    ".........KKVVVVVK",
    "...........KKKVVK",
    "..............KK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 8, 1, 1);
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
    const spread = (1-Math.cos((t+30)*Math.PI/30))/2;
    const height = sprout.rows.length-16+Math.round(16*spread);
    const dy = sprout.rows.length-height;
    for (let j=0;j<height;j++) {
      const row = sprout.rows[j>=height-9 ? j+dy : Math.floor(j*(sprout.rows.length-9)/(height-9))];
      for (let i=0;i<row.length;i++) {
        if (row[i]!==".") dot(sprout.x+i,sprout.y+dy+j,row[i]);
      }
    }
    turn(blade,24,12,(0.52-spread)*180/Math.PI,0,dy,true);
    turn(blade,24,12,(0.86+0.88*spread)*180/Math.PI,0,dy,true);
    return canvas;
  };
})();
return bambooshoot_iso;
},
function(){
const anvilstone_iso = (() => {
  // 砥石の研磨台　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", h: "#512531",
    o: "#ff6b22", T: "#ea9647", J: "#aa5128", j: "#482333"
  };
  const bench = { x: -2, y: 18, rows: [
    ".................KKK....................................",
    "...............KKOOOKK..................................",
    ".............KKOOOOOOOKK................................",
    "............KTTOOOOOOOTTK...............................",
    "............KHHTTOOOTTJJK...............................",
    "............KHHHHTTTKKJJK...............................",
    "............KHTHHHKKOOKKK...............................",
    "............KHTHKKOOOOOOKK......................KKK.....",
    "............KHKKOOOOOOOOOOKK..................KKOOOKK...",
    "............KKOOOOOOOOOOOOOOKK..............KKOOOOOOOKK.",
    "..........KKOOOOOOOOOOOOOOOOOOKK...........KTTOOOOOOOTTK",
    "........KKOOOOOOOOOOOOOOOOOOOOOOKK.........KHHTTOOOTTJJK",
    ".....KKKOOOOOOOOOOOOOOOOOOOOOOOOOOKK.......KHHHHTTTJJJJK",
    "...KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK.....KHTHHHOJJJJJK",
    ".KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK...KHTHHHOJJJJJK",
    "KKTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK.KHTHHHOJJJJJK",
    "KKHHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKHTHHHOJJJJJK",
    "KKHHHHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKHHHOJJJJJK",
    "KKHHHHHHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKHOJJJJJK",
    "KKjjHHHHHHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKJJJJJK",
    "KKjjjjHHHHHHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKJJJK",
    "KHKKjjjjHHHHHHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKJK",
    "KHTHKKjjjjHHHHHHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTKK",
    "KHTHHHKKjjjjHHHHHHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTJKK",
    "KHTHHHOJKKjjjjHHHHHHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOTTJJJKK",
    "KHTHHHOJJJKKjjjjHHHHHHTTOOOOOOOOOOOOOOOOOOOOOOOTTJJJJJKK",
    "KHTHHHOJJJJJKKjjjjHHHHHHTTOOOOOOOOOOOOOOOOOOOTTJJJJJJjKK",
    "KHTHKKKKKJJJK.KKjjjjHHHHHHTTOOOOOOOOOOOOOOOTTJJJJJJjjjKK",
    "KHTKJJHOOKKKK...KKjjjjHHHHHHTTOOOOOOOOOOOTTJJJJJJjjjjKJK",
    "KHKJJCCAJOOOOKKKK.KKjjjjHHHHHHTTOOOOOOOTTJJJJJJjjjjKKjjK",
    "KHKjJCABJJJJJOOOOKKKKKjjjjHHHHHHTTOOOTTJJJJJJjjjjKKjjjjK",
    "KHKjjBBDJJJJJJJJJOOOOKKKKjjjHHHHHHTTTJJJJJJjjjjKKjjjjKK.",
    "KHTKjjjjjjJJJJJJJJJJJOOOOKKKKjHHHHHOJJJJJjjjjKKKjjjKK...",
    "KHHHKKjjjjjjjjJJJJJJJJJJJOOOOKKKKHHOJJJjjjjKKK..KKK.....",
    "KjjHHHKKKKjjjjjjjjJJJJJJJJJJJOOOOKKKKjjjjKKJJK..........",
    "KjjjjHOJjjKKKKjjjjjjjJJJJJJJJJJJJOOOOKKKKJJJJK..........",
    ".KKjjjjjjjKK..KKKKjjjjjjjJJJJJJJJJJJJOOKKJJJJK..........",
    "...KKjjjKK........KKKjjjjjjjjJJJJJJJJJJHHKJJJK..........",
    ".....KKK.............KKKKjjjjjjjjJJJJCCAHjKJJK..........",
    ".........................KKKKjjjjjjjjCABHjKJJK..........",
    ".............................KKKKjjjjBBDjjKJJK..........",
    ".................................KKKKjjjjKJJJK..........",
    ".................................KjjHKKKKJJjjK..........",
    ".................................KjjjjHOJjjjjK..........",
    "..................................KKjjjjjjjKK...........",
    "....................................KKjjjKK.............",
    "......................................KKK..............."
  ] };
  const stone = { x: 2, y: -2, rows: [
    "...................KKKKKK.........................",
    "...............KKKKAAAAAAKKK......................",
    ".............KKAAAAAAAAAAAAAKKK...................",
    "............KAAAAAAAAAAAAAAAAAAKK.................",
    "..........KKAAAAAAAAAAAAAAAAAAAAAKKK..............",
    ".........KAAAAAAAAAAAAAAAAAAAACCCCCAKK............",
    "........KAAAAAAAAAAAAAAAAACCCCCCCCAAAAKK..........",
    ".......KAAAAAAAAAAAAAAAACCCCCCCCAAAAAAAAKK........",
    "......KAAAAAAAAAAAAAAAACCCCCCCAASSSAAAAAAAK.......",
    ".....KAAAAAAAAAAAAAAACCCCCCCSSSSSSSSSSAAAAAK......",
    ".....KAAAAAAAAAAAAAACCCCCCSSSSSSSSSSSSSSAAAAK.....",
    "....KAAAAAAAAAAAAAACCCCCASSSSSSSSSSSSSSSSAAAAK....",
    "....KAAAAAAAAAAAAACCCCAASSSSSSSSSSSSSSSSSSAAAK....",
    "...KAAAAAAAAAAAAACCCAABSSSSSSSSSSSSSSSSSSSSAAAK...",
    "...KAAAAAAAAAAAAACAAAASSSSSSSSSSSSSSSSSSSSSSAAK...",
    "..KSSSAAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSBSSK..",
    "..KSSSSSSAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSK..",
    ".KSSSSSSSSSAAAAAAAABSSSSSSSSSSSSSSSSSSSSSSSSSBSSK.",
    ".KSSSSSSSSSSSSAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.",
    ".KSSSSSSSSSSSSAAAABSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.",
    ".KSSSSSSSSSSSSAAAASSSSSSSSSSSDDBBBBSSSSSSSSSSSBSK.",
    ".KSSSSSSSSSSSAAAABSSSSBSSSSSDBBBBBBBBSSSSSSSSSBSK.",
    ".KBBSSSSSSSSSAAAASSSSSSSSSSDBBBBBBBBBSSSSSSSSSBBBK",
    "KBBBBBBSSSSSSAAAASSSSSSSSSDDBBBBBBBBBBSSSSSSSSBBBK",
    "KBBBBBBBBSSSSAAABSSSSBSSSSDBBBBBBBBBBBSSSSSSSSSBBK",
    "KBBBBBBBBBBBSAAABSSSSSSSSDDBBBBBBBBBBBSSSSSSSSBBBK",
    "KBBBBBBBBBBBBAAABSSSSSSSSDDBBBBBBBBBBBSSSSSSSSBBK.",
    ".KBBBBBBBBBBAAAABSSSSSSSSDDBBBBBBBBBBBSSSSSSSSBBK.",
    ".KBBBBBBBBBBAAAASSSSSSSSSDDBBBBBBBBBBBSSSBSSSSBBK.",
    ".KBBBBBBBBBBAAAABSSSSSSSSDDBBBBBBBBBBDSSSBSSSSBDK.",
    ".KDDBBBBBBBBAAAABSSSSSSSSDDDBBBBBBBBBSSSSBSSSSBDK.",
    ".KDDDDDBBBBBBASSBSSSSSSSSDDDBBBBBBBBDSSSBSSSSBDDK.",
    "..KDDDDDDBBBBSSSBSSSSBSSSSDDDDBBBBDDSSSSBSSSSBDK..",
    "..KDDDDDDDDDBSSSBSSSSBSSSSSDDDDDDDDSSSSBBSSSBBDK..",
    "...KDDDDDDDDDSSSBSSSSSBSSSSSDDDDDDSSSSSBSSSSBDK...",
    "...KDDDDDDDDDSSSSBSSSSBSSSSSSSSSSSSSSSBSSSSBBDK...",
    "....KDDDDDDDDDSSSBSSSSSBSSSSSSSSSSSSSBSSSSSBDK....",
    "....KDDDDDDDDDSSBBBSSSSBBSSSSSSSSSSBBSSSSSBBDK....",
    ".....KDDDDDDDDDBBBBSSSSSBBBSSSSSSBBBSSSSSBBDK.....",
    "......KDDDDDDDDBBBBBSSSSSSBBBBBBBBBSSSSSBBDDK.....",
    ".......KDDDDDDDDBBBBBSSSSSSSSBBBSSSSSSSBBDDK......",
    "........KKDDDDDDBBBBBBSSSSSSSSSSSSSSSSBBBDK.......",
    "..........KKDDDDDBBBBBBSSSSSSSSSSSSSSBBDDK........",
    "............KKDDDDBDDDBBBSSSSSSSSSSBBBDDK.........",
    "..............KKKDDDDDDBBBBBSSSBBBBBDDKK..........",
    ".................KKDDDDDDBBBBBBBBBDDDK............",
    "...................KKKDDDDDDDDDDDDDKK.............",
    "......................KKKDDDDDDKKKK...............",
    ".........................KKKKKK..................."
  ] };
  const knife = { x: -4, y: -4, rows: [
    "..KKKKKK..............................",
    ".KJTTJJJKKK...........................",
    "KHTTTTTTJJJKKK........................",
    "KOOTTTTTTTTJJJKKK.KKK.................",
    "KHOOOTTYYTTTTTJJJKDDDK................",
    "KHJOOOOYYTTTTTTTJJDDDKKK..............",
    "KHHHJOOOOOOTTTTTTDDDDBBBKK............",
    ".KHHHHHJOOOOOOTTODDDDCCBBBKK..........",
    "..KKHHHHHHJOOOOODDDDCCCCCCBBKKK.......",
    "....KKBHHHHHHJOODDDDWWWCCCCCBBBKK.....",
    ".....KBBBBHHHHHDDDDHAAAWWWWCCCCBBKK...",
    "......KKBBBBBHHDDDDAAAAAAACWWWCCCCBKK.",
    "........KKKKBBBDDDAAAAAAAAAACCWWAAACBK",
    "............KKKDDDAAAAAAAAAAAAAAACBBK.",
    "...............KKKBBBBBAAAAAAAABBBBK..",
    "..................KKKKBBBBBBBBBBBBK...",
    "......................KKKKKKKKKKKK...."
  ] };
  const handle = { x: 32, y: 20, rows: [
    "...KKKK........................",
    "..KHHHHKK......................",
    ".KJOOJHHHKK....................",
    "KhJJJOOJHHHKK..................",
    "KhJJJJJOOJHHHK.................",
    "KhhHJJJJJOOJHHK................",
    ".KhhhHJJJJJOJHHK...............",
    "..KhhhhHJJJOJHHhK..............",
    "...KKhhhhHJJOJHHK..............",
    ".....KKhhhJJOJHHhK.............",
    ".......KKhhJJOJHHK.............",
    ".........KhJJOJHHhK............",
    ".........KhhJJYYOOKKK..........",
    "..........KhJYYYYYYOOKK........",
    "..........KhHGYYYYYYYOOKKK.....",
    "...........KHGGGYYYYYYYYOOKK...",
    "...........KHHOGGGGYYYYYYOOOK..",
    "............KHHHOOGGGYYYOOOOOK.",
    ".............KHHHHHOGGGGOOOOOHK",
    "..............KKHHHHHOOOOOOOOOK",
    "................KKKHHHHHOOOOOHK",
    "...................KKHHHOOOOOK.",
    ".....................KKKHOOOK..",
    "........................KKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const t = frame % 36;
    const angle = t*Math.PI/18;
    paint(bench);
    paint(stone);
    // 楕円に沿う砥石の筋
    for (const [start,r,len,c] of [[0,13,5,"A"],[2,8,4,"B"],[3,12,7,"A"],[4.6,14,3,"C"],[5.4,9,4,"B"]]) {
      for (let j=0;j<len;j++) {
        const a = angle+start+j/r;
        const x = r*Math.cos(a);
        dot(33+Math.round(x),24+Math.round(r*1.18*Math.sin(a)-0.18*x),c);
      }
    }
    paint(knife);
    paint(handle,0,Math.round(3*Math.sin(angle)));
    for (let i=0;i<5;i++) {
      const age = (t+i*5)%12;
      if (age<7) {
        const x = 27+age*2;
        const y = 7-Math.round((i+1)*age/4);
        disc("o",x,y,1);
        dot(x,y,"Y");
      }
    }
    return canvas;
  };
})();
return anvilstone_iso;
},
function(){
const chessknight_iso = (() => {
  // チェスのナイト　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", y: "#9b7d71", F: "#fff2ce", I: "#ffdf9e"
  };
  const knight = { x: 0, y: 0, rows: [
    "..............................K.........................",
    ".............K...............KyK........................",
    "............KyKK..........KKKyIyK.......................",
    "............KyIyKK.KKKKKKKBKyIIIK.......................",
    ".............KIIIyKKBBBBBBKyIIIIyK......................",
    ".............KyIIAIyKKSSSSKIIIIIIyK.....................",
    ".............KyIIAAIyyKKSKyIIIIFIIK.....................",
    "...........KKKyIIIAAIIyyKyIIIIFFIIyKK...................",
    "..........KBBBKyIIAAAIIIyIIIIFFFIIIIyKK.................",
    ".........KBBBSKyIIAAAAAIIIIIFFFFFIIIIIyKK...............",
    ".........KBBSSKyyIIWAAAAIIIFFFFFFIIIIIIIyK..............",
    "........KBBBSSKyyIIWWAAAAIFFFFFFFFIIIIIIyyK.............",
    "........KBBSSSSKyIIIWWWAAAFFFFFFFFFFFIIIIyK.............",
    ".......KBBSSSSAKyyIIWWWWAFFFFFFFFFFFFFFIIyyK............",
    "......KBBSSSAABKyyIIWWWWFFFFFFFFFFFFFFFIIIyK............",
    "......KBBSAABBSKyyAIWWWWFFFFFFyyyFFFFFFFIIyyK...........",
    ".....KBBAASBSSSSKAAIIWWWFFFFFFFFFyyyyFFFIIIyK...........",
    ".....KBASBBSSSSSKAAIIWWFFFFFFFFFFFFBFyFFFIIyyK..........",
    "....KBBBBSSSSSSKAAAAIWWFFFFFFFFFFBBWBByFFIIIyK..........",
    "....KBBSSSSSSSKAAAAAIIWFFFFFFFFFFBBBBBFFFFIIyyKK........",
    "....KBBSSSSSAAKAASAAIIWFFFFFFFFFFBBBBBFFFFIIIIyyK.......",
    "....KBBBSSAABKAAASAAIIFFFFFFIFFFFFFBFFFFFFFFIIIyyK......",
    "....KBBBAASBKAAAASAAAIFFFFFFFIFFFFFFFFFFFFFFFIIIyyK.....",
    ".....KBASBBKAAAAASAAAIFFFFFFFFIIFFFFFFFFFFFFFFyyIIyKK...",
    ".....KBBBSSKAAAASAAAAIFFFFFIFFFFIIIIIFFFFFFFyyFFFIIyyK..",
    ".....KBBSSKAAAAASAAAAIIFFFFFIIIFFFFFFFFFFFyyFFFFFFIIIyK.",
    ".....KBBSSKAAAAASAAAyIIFFFFFIIIIIIIFFFFFFFFFFFFFFFFFIIyK",
    ".....KBSSSKAAAAASAAAIIIFWFFFIIyyIIIIIIFFFFFFFFFFFyyyFIyK",
    ".....KBSAAKAAAASAAAAIIIFWFFFFIIyyyIIIIIIFFFFFFFFFyyyFIyK",
    ".....KBASKAAAAASAAAAIIIFFWFFFIIKKyyyyIIIIFFFFFFFFyyyFIyK",
    ".....KBBBKAAAAASAAAyIIIFFWFFFFIIKKKKyyyIIIFFFFFFFFFFIIyK",
    ".....KBSSKAAAAASAAAIIIFFFWFFFFIIyK..KKyyyIIFFFFFSFFFIIyK",
    "....KBSSSKAAAASAAAAIIIFFFWFFFFIIIK....KKyyIIIFFFSFFFIyK.",
    "....KBSSSKAAAASAAAyIIIFFFFWFFFFIIyK.....KyyIIISSFFFIyK..",
    "....KBSSAKAAAASAAAyIIFFFFFWFFFFIIIyK.....KyISSIFFIIIyK..",
    "....KSSAKAAAASAAAAIIIFFFFFWFFFFFIIyK.....KyyIIIIIIIyK...",
    "....KSSBKAAAASAAAAIIFFFFFFWFFFFFIIIyK.....KyyIIIIIyK....",
    "....KSBSKAAAASAAAIIIFFFFFFFWFFFFFIIIyK.....KyyyyyyK.....",
    "...KBBSSKAAAASAAAIIIFFFFFFFWFFFFFIIIyK......KKKKKK......",
    "...KBBSSKAAASAAAAIIFFFFFFFFWFFFFFFIIIyK.................",
    "...KBBSSKAAASAAAAIIFFFFFFFFFWFFFFFIIIIK.................",
    "...KBBBKAAAAAAAIIIIIIIIIIIIIIIIIFFFIIIyK................",
    "....KBBKAAAIIIIIIIIIIIIIIIIIIIIIIIIIIIIK................",
    ".....KBKAIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIyK...............",
    "......KBIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIK...............",
    ".....KWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWyK..............",
    "...KKWWFIIIFFIIIIIIIIIIIIIIIIIIIIFFIIIIFyKKK............",
    "..KWWWWFFIIIIFFFFIIIIIIIIIIIIIFFFIIIIIFFKWWWK...........",
    ".KWWFFFAFFFIIIIIIFFFFFFFFFFFFFIIIIIIFFFSFFFWWK..........",
    "KWWWFFFFAAFFFFFIIIIIIIIIIIIIIIIIFFFFFSSFFFFWWWK.........",
    "KWWWIFFFFSIIIFFFFFFFFFFFFFFFFFFFFFSSSSFFFFyWWWK.........",
    "KFFFIIFFFFSSSIIIIIIIFFFFFFFIAAAAAASSSFFFFyyFFFK.........",
    "KFFFAIIFFFFFFSSSSSSSIIIIIIISSSSSSSFFFFFFyyyFFFK.........",
    "KFFFAAIFFFFFFFFFFSSSSSSSSSSSSSFFFFFFFFAAyyyFFFK.........",
    "KIFFFAAFFFFFFFFFFFFFFFFFFFFFFFFFFFFIAAAAyyFFFBK.........",
    "KIIFFFAIIFFFFFFFFFFFFFFFFFFFFFIIIIIIAAyyyFFFBBK.........",
    "KIIIFFFIIIIIFFFFFFFFFFFFFFFFFIIIIIIyyyyyFFSBBBK.........",
    "KSIIFFFFFIIIIIIIIFFFFFFFFFFFFIAAAAAyyyFFSSSBBBK.........",
    "KSSIFFFFFFFFIIIIIIIIIIIIIIIIIAAAAAAFFFSSSSSBBBK.........",
    ".KSSSFFFFFFFFFFFFIIIIIIIIIIIIAFFFFIIIISSSSBBBK..........",
    "..KSSIIFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIISSBBBBK...........",
    "...KKIIIIFFFFFFFFFFFFFFFFFFFFFIIIIIIIIBBBBKK............",
    ".....KKIIIIIIFFFFFFFFFFFFFFFFFIIIISSSBBBKK..............",
    ".......KKIIIIIIIIIIIIIIIIIIIIISSSSSSSBKK................",
    ".........KKKKIIIIIIIIIIIIIIIIISSSSKKKK..................",
    ".............KKKKKKKKKKKKKKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 15, 1, 1);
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
    const t = frame % 40;
    const lift = t<14 ? Math.round(t*(14-t)/8) : 0;
    const dx = Math.round(2*Math.sin(t*Math.PI/20));
    each(knight,(x,y,c,i,j)=>{
      const sweep = Math.abs(i+j/2-(t-14)*4);
      const glint = sweep<2 && (c==="F" || c==="I");
      dot(x+dx,y-lift,glint ? "W" : c);
    });
    return canvas;
  };
})();
return chessknight_iso;
},
function(){
const locationglobe_iso = (() => {
  // 言語の地球儀　96コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", N: "#237942", U: "#4db349",
    L: "#adec55", d: "#64ceff", n: "#bcf4ff"
  };
  const sea = { x: -30, y: -30, rows: [
    "........................KKKKKKKKKKKKK........................",
    ".....................KKKcccccccccccccKKK.....................",
    "..................KKKcccccccccccccccccccKKK..................",
    "................KKcccccccccccccccccccccccccKK................",
    "...............KccccccccccccccccccccccccccccbK...............",
    ".............KKcccccccccccccccccccccccccccccccKK.............",
    "............KccccccccccccccccccccccccccccccccccbK............",
    "...........KccccccccccccccccccccccccccccccccccccbK...........",
    "..........KccccccccccccccccccccccccccccccccccccccbK..........",
    ".........KccccccccdddddddccccccccccccccccccccccccbbK.........",
    "........KcccccccddddddddddccccccccccccccccccccccccbbK........",
    ".......KccccccdddddddddddddcccccccccccccccccccccccbbbK.......",
    "......KccccccddddddddddddddccccccccccccccccccccccccbbbK......",
    ".....KccccccddddddddddddddddcccccccccccccccccccccccbbbbK.....",
    ".....KccccccddddddddddddddddcccccccccccccccccccccccbbbbK.....",
    "....KccccccdddddddddddddddddccccccccccccccccccccccccbbbbK....",
    "...KcccccccdddddddddddddddddccccccccccccccccccccccccbbbbaK...",
    "...KcccccccddddddddddddddddcccccccccccccccccccccccccbbbbaK...",
    "..KccccccccddddddddddddddddcccccccccccccccccccccccccbbbbbaK..",
    "..KccccccccdddddddddddddddccccccccccccccccccccccccccbbbbbaK..",
    "..KccccccccdddddddddddddddccccccccccccccccccccccccccbbbbbaK..",
    ".KcccccccccddddddddddddddcccccccccccccccccccccccccccbbbbbaaK.",
    ".KccccccccccddddddddddddccccccccccccccccccccccccccccbbbbbaaK.",
    ".KccccccccccdddddddddddcccccccccccccccccccccccccccccbbbbbaaK.",
    "KcccccccccccccdddddddcccccccccccccccccccccccccccccccbbbbbaaaK",
    "KcccccccccccccccccccccccccccccccccccccccccccccccccccbbbbbaaaK",
    "KccccccccccccccccccccccccccccccccccccccccccccccccccbbbbbbaaaK",
    "KccccccccccccccccccccccccccccccccccccccccccccccccccbbbbbbaaaK",
    "KccccccccccccccccccccccccccccccccccccccccccccccccccbbbbbbaaaK",
    "KcccccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbaaaK",
    "KcccccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbaaaK",
    "KccccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbaaaaK",
    "KccccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbaaaaK",
    "KcccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbbaaaaK",
    "KcccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbaaaaaK",
    "KccccccccccccccccccccccccccccccccccccccccccccccbbbbbbbbaaaaaK",
    "KbccccccccccccccccccccccccccccccccccccccccccccbbbbbbbbaaaaaaK",
    ".KcccccccccccccccccccccccccccccccccccccccccccbbbbbbbbbaaaaaK.",
    ".KcccccccccccccccccccccccccccccccccccccccccccbbbbbbbbaaaaaaK.",
    ".KccccccccccccccccccccccccccccccccccccccccccbbbbbbbbbaaaaaaK.",
    "..KccccccccccccccccccccccccccccccccccccccccbbbbbbbbbaaaaaaK..",
    "..KcccccccccccccccccccccccccccccccccccccccbbbbbbbbbaaaaaaaK..",
    "..KbcccccccccccccccccccccccccccccccccccccbbbbbbbbbaaaaaaaaK..",
    "...KbccccccccccccccccccccccccccccccccccbbbbbbbbbbbaaaaaaaK...",
    "...KbbccccccccccccccccccccccccccccccccbbbbbbbbbbbaaaaaaaaK...",
    "....KbbcccccccccccccccccccccccccccccbbbbbbbbbbbbaaaaaaaaK....",
    ".....KbbcccccccccccccccccccccccccccbbbbbbbbbbbbaaaaaaaaK.....",
    ".....KbbbccccccccccccccccccccccccbbbbbbbbbbbbbaaaaaaaaaK.....",
    "......KbbbbcccccccccccccccccccbbbbbbbbbbbbbbaaaaaaaaaaK......",
    ".......KbbbbbbcccccccccccccbbbbbbbbbbbbbbbbaaaaaaaaaaK.......",
    "........KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaK........",
    ".........KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaK.........",
    "..........KbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaK..........",
    "...........KabbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaK...........",
    "............KaabbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaK............",
    ".............KKaaabbbbbbbbbbbbaaaaaaaaaaaaaaaaKK.............",
    "...............KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK...............",
    "................KKaaaaaaaaaaaaaaaaaaaaaaaaaKK................",
    "..................KKKaaaaaaaaaaaaaaaaaaaKKK..................",
    ".....................KKKaaaaaaaaaaaaaKKK.....................",
    "........................KKKKKKKKKKKKK........................"
  ] };
  const continents = { x: -1, y: 2, rows: [
    "...................................NNNNN.........................................................",
    "...............NN.............NNNNNUUUUUN........................................................",
    ".....NNN.....NNUUNN.....NNN..NUUUUUUUUUUUN.......................................................",
    "....NUUUNNNNNUUUUUUNNNNNUUUN..NUUUUUUUUUUUN..................NNN..........NN.....................",
    "...NUUUUUUUUUUUUUUUUUUUUUUUUN..NUUUUUUUUUUUN...............NNUUUNNNN....NNUUNN...................",
    "..NUUUUULLUUUUUUUULLLUUUUUUUUN..NUUUUUUUUUN..............NNUUUUUUUUUNNNNUUUUUUNN...NN............",
    "..NUUUULLLLLLUUULLLLLLLUUUUUUNN..NUUUUUUUN..............NUUUUUUUUUUUUUUUUUUUULUUNNNUUNN..........",
    ".NUUULLLLLLLLLLLLLLLLLLLLUUUUUUNNNUUUUUUN...............NUULLLLLLLLLUUUUUUULLLLLUUUUUUUNN........",
    "NUUULLLLLLLLLLLLLLLLLLLLUUUUUUUUUUNUUUUN................NULLLLLLLLLLLLUUULLLLLLLLUUUUUUUUNN......",
    "NUUUUULLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNN............NNNNNULLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUNN....",
    ".NUUUUUULLLLLLLLLLLLLLUUUUUUUUUUUUUNN.............NUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUN...",
    ".NUUUUUUUULLLLLLLLLLLUUUUUUUUUUUUUN.............NNUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUN..",
    ".NUUUUUUUULLLLLLLLLLUUUUUUUUNNUUUN.............NUUUUUUULLLLUUULLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUN...",
    "..NUUUUUUUULLLLLLLLLUUUUUUUUN.NNN.............NUUUUUUUUUUUUUUUUULLLLLLLUUUUUUUUUUUUUUUUUUUUNN....",
    "..NUUUUUUUULLLLLLLLLUUUUUUUN.................NUUUUUUUUUUUUUUUUUUUULLLUUUUUUUUUUUUUUUUUUUUNN......",
    "...NNNUUUUUUULLLLLLUUUUUUUUN..................NNNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUN........",
    "......NNNUUUUUUUULLUUUUUUNN.......................NUUUUUUUUUNNNUUUUUUUUUUUUUUUUUUUUUUUUUN........",
    "........NUUUUUUUUUUUUUUUN.......................NNUUUULLLUUN...NUUUUUUUUUUUUUUUUUUUUUUUN.........",
    ".........NUUUUUUUUUUUUUN.......................NUUULLLLLLLUUN...NNUUUUUUUUUUUUUUNNNNNNN..........",
    ".........NUUUUUUUUUUUUUN......................NUUULLLLLLLLLUN.....NUUUUUUUUUUUUN.................",
    "..........NUUUUUUUUUUUN.......................NUULLLLLLLLLLUUNN....NNNNNNUUUUUUN.................",
    "..........NUUUUUUNUUUUN......................NUULLLLLLLLLLLLUUUNN........NUUUUN..................",
    "...........NUUUUUNNNUN.......................NUULLLLLLLLLLLLLUUUUNN......NUUUUN..................",
    "............NUUUUUN.N.......................NUUULLLLLLLLLLLLUUUUUUUN......NUUN...................",
    ".............NNUUUUN..NNN...................NUUUUUUULLLLLLUUUUUUUUN........NUN...................",
    "...............NUUUUNNUUUNNN.................NNUUUUUUUUUUUUUUUUUUUN.........N...NNN..............",
    "................NUUUUUULUUUUN..................NNNUUUUUUUUUUUUUUUN.............NUUUN.............",
    ".................NUUULLLLLUUUN....................NNUUUUUUUUUUUUUN............NUUUUUN............",
    ".................NUULLLLLLLLUUNN...................NUUUUUUUUUUUUN..............NUUUN.....N.......",
    ".................NUULLLLLLLLLUUUNNNN................NUUUUUUUUUUUN...............NNN....NNUNN.....",
    ".................NUUULLLLLLLLUUUUUUUNN..............NUUUUUUUUUUUN.....................NUUUUUN....",
    "..................NUULLLLLLLUUUUUUUUUUN.............NUUUUUUUUUUUN.N.................NNUUUUUUUNN..",
    "..................NUULLLLLLLUUUUUUUUUUN.............NUUUUUUUUUUN.NUN..............NNULLLLLUUUUUN.",
    "..................NUUUUULLLUUUUUUUUUUN..............NUUUUUUUUUUNNUUUN............NUULLLLLLLUUUUUN",
    "..................NUUUUUUUUUUUUUUUUUUN...............NUUUUUUUUUNNUUUN............NUUULLLLLUUUUUUN",
    "...................NUUUUUUUUUUUUUUUUN................NUUUUUUUUN.NUUUN...........NUUUUUUUUUUUUUUN.",
    "....................NNUUUUUUUUUUUUUN.................NUUUUUUUN...NUN............NUUUUUUUUUUUUUUN.",
    "......................NUUUUUUUUUUUN..................NUUUUUNN.....N..............NUUUUUUNNNUUUN..",
    "......................NUUUUUUUUUUN...................NUUUUN.......................NNUUNN...NNN...",
    "......................NUUUUUUUUNN.....................NNNN..........................NN...........",
    "......................NUUUUUUUN..................................................................",
    ".......................NUUUUUUN..................................................................",
    ".......................NUUUUUN...................................................................",
    ".......................NUUUUUN...................................................................",
    ".......................NUUUUN....................................................................",
    ".......................NUUUUN....................................................................",
    "........................NUUUN....................................................................",
    ".........................NUUUN...................................................................",
    "..........................NNUN...................................................................",
    "............................N...................................................................."
  ] };
  const clouds = { x: 4, y: 11, rows: [
    "....WWWWWWWWWWW.....................................................................",
    "...WWWWWWWWWWWWWW...................................................................",
    "WWWWWWWWWWWWWWWWW...................................................................",
    ".CCWWWWWWWWWWWCCCC..................................................................",
    "...CCCCCCCCCCCCC....................................................................",
    "....................................................................................",
    "........................................................................WWWWWWWWWW..",
    "........................................................................WWWWWWWWWWW.",
    "......................................................................WWWWWWWWWWWWW.",
    ".......................................................................CCWWWWWWWCCCC",
    ".........................................................................CCCCCCCCC..",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "..............................................WWWWWWWWWWWWW.........................",
    "............................................WWWWWWWWWWWWWWWWW.......................",
    "........................................WWWWWWWWWWWWWWWWWWWWW.......................",
    ".........................................CCCWWWWWWWWWWWWWCCCCC......................",
    "............................................CCCCCCCCCCCCCCC.........................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "......................WWWWWWWWWW....................................................",
    "......................WWWWWWWWWWWW..................................................",
    "...................WWWWWWWWWWWWWWW..................................................",
    "....................CCWWWWWWWWWCCCC.................................................",
    "......................CCCCCCCCCCC..................................................."
  ] };
  const glare = { x: -23, y: -23, rows: [
    "...........n......",
    ".........nnnn.nnn.",
    ".......nnnnnnnnnnn",
    "......nnWWWn..nnn.",
    ".....nWWWWnn......",
    "....nWWWWWn.......",
    "...nWWWWWn........",
    "..nWWWWWn.........",
    ".nnWWWWn..........",
    ".nWWWnn...........",
    "nnnnnn............",
    "nnnn..............",
    ".n................",
    "..................",
    "nnn...............",
    "nnn...............",
    "nnn..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 37, 1, 1);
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
    const t = frame % 96;
    paint(sea);
    const lag = Math.round(5*Math.sin(t*Math.PI/48));
    for (let y=-28;y<=28;y++) for (let x=-28;x<=28;x++) {
      const z2 = 28*28-x*x-y*y;
      if (z2<=0) continue;
      const z = Math.sqrt(z2);
      // 自転軸を傾け、北半球を少し上から見る。
      const u = 0.98*x+0.2*y, v = 0.98*y-0.2*x;
      const row = Math.round(26+25*(v*0.98-0.2*z)/28);
      const longitude = Math.round(24+Math.atan2(u,0.98*z+0.2*v)*48/Math.PI);
      for (const layer of [continents,clouds]) {
        const column = (longitude+192-t+(layer===clouds ? lag : 0))%96;
        let color = layer.rows[row-layer.y]?.[column-layer.x];
        if (!color || color===".") continue;
        if (x+y>18 || z<9) {
          if (color==="U") color="N";
          if (color==="L") color="U";
          if (color==="W") color="C";
        }
        dot(x,y,color);
      }
    }
    paint(glare);
    return canvas;
  };
})();
return locationglobe_iso;
}
]);
