window.pixelBatch("401-iso",[
function(){
const liondance_iso = (() => {
  // 獅子舞の舞い手　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    p: "#ff635d", V: "#154336", N: "#237942", U: "#4db349",
    F: "#fff2ce", j: "#251728"
  };
  const mantle = { x: -1, y: 18, rows: [
    "............................KKK...............",
    "......................KKKKKKVVVK..............",
    "................KKKKKKVVVVVVVVVVKK............",
    "..........KKKKKKVVVVVVVNNNVVVVVVVVK...........",
    "......KKKKVVVVVVVNNNNNNNNNNNVVVVVVVK..........",
    ".....KVVVVVNNNNNNNNNNNNNNNNNNVVVVVVVK.........",
    ".....KVVNNNNNNNNNNNNNNNNNNNNNNNVVVVVVK........",
    "....KVVVNNUUUUUUNNNNNNNNNNNNNNNNVVVVVVKK......",
    "....KVVNNNUUUUUUUUUUUUUNNNNNNNNNNVVVVVVVK.....",
    "....KVVNNUUUUUUUUUUUUUNUNNNNNNNNNNNVVVVVVK....",
    "...KVVNNNUUUUUUUUUUUUUVUUUNNNNNNNNNNVVVVVVK...",
    "...KVVNNUUUUUUUUUUUUUNVUUUUUNNNNNNNNNNVVVVK...",
    "...KVNNNUUUUUUUUUUUUUVVNUUUUUUNNNNNNNNNVVVK...",
    "..KVVNNUUUUUUUUUUUUUNVNNUUUUUUUNNNNNNNNNVVVK..",
    "..KVVNNFFFUUUUUUUUUUVVNNUUUUUUUNNNNNNNNNVVVK..",
    ".KVVNFFUUFFUUUUUUUUNVVNNUUUUUUUNNNNNNNNNNVVK..",
    ".KVVFFUFUUFUUUUUUUUVVVNNUUUUUUUNNNNNFFFFNVVK..",
    ".KVFFUUFFFFUUUUUUUNVVVNNNFFFUUUNNFNFFNNFFNVVK.",
    "KVVFNUUUFFUUUUUUUUVVVNNNFUUFFUUUFFNFNFFNFNVVK.",
    "KVNFFUUUUUUUUUUUUNVVVNNFFUFUFUUFFNNFFNFFFNNVK.",
    "KVNNFFFUUNFUUUUUUVVVVNNFNUFFFUUFNNNNFFNNNNNVK.",
    "KVVNNUFFFFNNNNUUNVVVVNNFFUUUUUFFNNNNNNNNNNNNVK",
    "KVVVNUNNNNNNNNNNVVVVVNNNFFFFFFFUNNNVVVVNNNNNVK",
    "KVVVNNNNNNNVVVNNVVVVNNNNNNUUUUUUNNVVVVVVVVVVVK",
    "KVVVVNNVVVVVVVVVVVVVNNNNNNUUUNNNNVVVVVVVVVVKK.",
    ".KKKVVVVVVVVVVVVVVVVNNNNNNNNNNNVVVVVVVVVKKKK..",
    "....KKKKVVVVVKKKKVVVVNNNNNNNNNVVVVVVVKKKSWBK..",
    ".....KBBKKKKKWWSWKKKKVVVVVVVVVVVVKKKKWWWWBBK..",
    "......KBBWWWWWWWSWBK.KKKKVVVVKKKKKBBBBBBBBK...",
    ".......KBBBWWWWWWBBK.KWWWKKKKWWWWKKKKKKKKK....",
    "........KKBBBBBBBBK..KBWWWWWWWWWWWK...........",
    "..........KKKKKKKK...KBBWWWWWWWSWWWK..........",
    "......................KBBWWWWWWWSWBK..........",
    ".......................KBBBWWWWWWBBK..........",
    "........................KKBBBBBBBBK...........",
    "..........................KKKKKKKK............"
  ] };
  const jaw = { x: 23, y: 18, rows: [
    "......................KKKKK.......",
    "..............KKKKKKKKqqqqqK......",
    "......KKKKKKKKqqqqqqqqqqqqqqK.....",
    ".KKKKKqqqqqqqqqqqqqqqqqqqqqqqK....",
    "KqqqqqqqqqqqqqqqqqqqqqqqqqqqqqK...",
    "KMqqqqqqqqqqqqqqqqqqqqqqqqqqqqK...",
    "KMqqqqqqqqqqqqqqqqqqqqqqqqqqqqqKK.",
    "KMMqqqqqqqqqRRRRRRRRRqqqqqqHYYYYHK",
    "KMEEqqqqqRRRRRRRRRRRRRRRqqqHGGGGHK",
    "KMMEqqqqRRRRRRRRRRRRRRHYYYYHGGGGHK",
    "KMMMEqqRRRRRRRRRRRRRRRHGGGGHOOOOHK",
    "KMMMMEqHYYYYHRRRRHYYYYHGGGGHEEEMK.",
    "KMMMMEqHGGGGHYYYYHGGGGHOOOOHEEEMK.",
    "KMMMMMEHGGGGHGGGGHGGGGHEEEEPPEEMK.",
    ".KMMMMMHOOOOHGGGGHOOOOHEPPPEEMMK..",
    "..KKMMMMEEEEHOOOOHEEEEPPEMMMMMK...",
    "....KMMMMPPPPEEEEEEPPPMMMMMMKK....",
    ".....KKMMMMMMPPPPPPMMMMMMMKK......",
    ".......KKMMMMMMMMMMMMMMKKK........",
    ".........KKKKMMMMMMKKKK...........",
    ".............KKKKKK..............."
  ] };
  const mask = { x: -2, y: -1, rows: [
    ".................KKKKK........................................",
    "..............KKKWWWWCKKK.......KKKKKKK.......................",
    "............KKWWWWWWWWWCCKK.KKKKRRRRRRRKKKK...................",
    ".........KKKWWWjjjWWWWWCCAAKRRRRRRRRRRRRRRRKK.................",
    ".......KKWWWWWjMMMjjjWWCCCRpppppppPPPPRRRRRRRKK...............",
    "......KWWWWWWWjMPPMMMjjCRpppppppPPPPPPPPPPRRRREKK.............",
    ".....KWWWWWWWWjMRRPPPMMjppppppPPPPPPPPPPPPPPjjjjjKKK..........",
    "....KWWWWCWWWWjMRRRRRPMMjjppPPPPPPPPPPPPPPPjjjjjjjjjKK........",
    "...KWWWWWCWWWWjMMRRRRRPPMMjjjjjjjjPPPPPPPPPjjjjjjjjjjjKK......",
    "...KWWWWWACCWWjMMRRRRRRMPMMjjjjjjjjjjjjRRRPjjjjjjjjjjjjjK.....",
    "...KWWWWWWWWWWjMMMRRRRRRMMMjjjjjjjjjjjjjjRRRjjjjjjjjjjjjjK....",
    "..KCWWWWWWWWWWWjMMRRRRRRRMMjjjjjjjjjjjjjjjjRRjFFFFjjjjjjjjK...",
    "..KCWWWWWWWWWWWWjMMMRRRRRMMMjjjYjjjjjjjjjjjjjjFFFFFjjjjjjjK...",
    "..KCWWWWWWWWWWWWjMMMMMMMRRMMMjYFFFFFFjjjjjjjjjFFFjjWWqjjjjK...",
    "..KCCWWWWWWWWWWWWjMMMMMMMMMMjjYFFFFFFjYjjjjjjjYFFjjWWqGOjK....",
    "..KACWWWWWWWWWWWWWjMMMMMMMMMjYYFFFFjjWWqGjjjjjYYjjjjjqjOjK....",
    "..KWWWWWWWWWWWWWWWRjjMMMMMMMjYYFFFFjjWWqGGGOjGYYjjjjqqjHjK....",
    ".KCWCWWWWWWWWWWWWWRRRjjjjMMMjGYYYYjjjjjqjGOHjGjGqjjqqjjjjjK...",
    ".KWWCWWWWWWWWWWWWCRRRREEEjjjjGYYYYjjjjqqjGjjjjDjjjjqjBBBBDjK..",
    "KCWWCCWWWWWWWWWWCCERREjjjjjjjGGGGGqjjqqqjjBBBBBBBDDjBBBBBDDjK.",
    "KCWWCCCWWWCWWWCCCCCRRjGYYYGGGjGGGGGqqqjjBBBBBBBBBBDDBBBBBDDjK.",
    "KCWWACCCCCCCCCCCCCAEjGYYYYYGGGjGGGjjjjMMBBBBBBBBBDDDBBBjjjDqjK",
    "KCCWCACCCCCCCCCCAAAAjYYFFYYGGGjjjjMMMMRRBBBBBjjjjDDDDBDjjjqjK.",
    "KACCCAAACCCCCCCCCCCjGYFFFYGGGGOjRRRRRRRRDDBBBjjjjDDqHFFFFHqjK.",
    ".KAAWWAAAAAAAAAAAAAjGYFFYYGGGGOjRRRRRRRRqDDDDDDDDqqqHGGGGHRMjK",
    ".KSWWWAAAAAAAAAAAAAjGGYYYGOGGOOjPPPPPRRRRRqqqqqHFFFFHGGGGHRMjK",
    "..KWWWWSAAAAAAAAASSjGGGGGOGGGOHjRRRRRPPPPPPPRRqHGGGGHOOOOHMMjK",
    ".KCWWWWWSSSAASSSSSSjGGGGGGGGOOHjHFFFFHRRRRHFFFFHGGGGHHHHHHMMjK",
    ".KCWWWWWWWBSSSSBBBBBjGGGGGGOOHjMHGGGGHFFFFHGGGGHOOOOHMMMMMjjK.",
    ".KCWWWWWWWCCWBBBBBWWjOOOOOOHHHjMHGGGGHGGGGHGGGGHHHHHHMMjjjKK..",
    ".KCCCWWWCCCCWWWWWWWWWjHOOHHHHjjMHOOOOHGGGGHOOOOHMMMMMjjKKK....",
    ".KACCCCCCCACWWWWWWWWCCjjjjjjjKKjHHHHHHOOOOHHHHHHMMjjjKK.......",
    "..KAACCCAAACCWCWWWCCCCAAAASBK..KKjjjjHHHHHHMMMMjjjKKK.........",
    "..KAAAACCCCACCCCCCCCCAAAASSBK....KKKKKKKjjjjjjjKKK............",
    "...KAAAAAAASACCCCCCAAAAAASBK............KKKKKKK...............",
    "....KSSSSSSBAAAAACCCCCCSSBBK..................................",
    ".....KKBBBBBKAAAAAAAAASSBBK...................................",
    ".......KKKKK.KAAAAAASSSBBK....................................",
    "..............KSSSSSBBBBK.....................................",
    "...............KKBBBBBKK......................................",
    ".................KKKKK........................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const lift=Math.max(0,Math.min(1,(t-4)/5,(38-t)/6));
    const open=t>=7&&t<=35?Math.abs(Math.sin((t-7)*Math.PI/14)):0;
    const y=-Math.round(3*lift);
    paint(mantle);
    turn(jaw,23,26,.2*open*180/Math.PI,0,y,true);
    turn(mask,23,22,-.16*open*180/Math.PI,0,y,true);
    return canvas;
  };
})();
return liondance_iso;
},
function(){
const stormram_iso = (() => {
  // 雷雲ヒツジ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", J: "#aa5128",
    f: "#49266a"
  };
  const hooves = { x: 5, y: 25, rows: [
    "..................K..........................",
    "...............KKKSKKK.......................",
    "..............KSSSSSSSK......................",
    "..............KSSSSSSSK......................",
    "..............KSSSSSSSK................K.....",
    "..............KSSSSSBDK.............KKKSKKK..",
    "..............KSSSSSBDK............KSSSSSSSK.",
    ".....K........KSSYYYBDK............KSSSSSSSK.",
    "..KKKSKKK.....KYGGGGGYK............KSSSSSSSK.",
    ".KSSSSSSSK...KGGGGGGGGGK...........KSSSSSBDK.",
    ".KSSSSSSSK...KOGGGGGGGJK...........KSSSSSBDK.",
    ".KSSSSSSSK...KOTTGGGOJJK...K.......KSSYYYBDK.",
    ".KSSSSSBDK....KTTTTTOJK.KKKSKKK....KYGGGGGYK.",
    ".KSSSSSBDK....KSSTTTKDKKSSSSSSSK..KGGGGGGGGGK",
    ".KSSYYYBDK....KBBBSBKqKKSSSSSSSK..KOGGGGGGGJK",
    ".KYGGGGGYK....KBBBBBKqKKSSSSSSSK..KOTTGGGOJJK",
    "KGGGGGGGGGK....KKKBKKK.KSSSSSBDK...KTTTTTOJK.",
    "KOGGGGGGGJK.......K....KSSSSSBDK...KSSTTTKDK.",
    "KOTTGGGOJJK............KSSYYYBDK...KBBBSBKqK.",
    ".KTTTTTOJK.............KYGGGGGYK...KBBBBBKqK.",
    ".KSSTTTKDK............KGGGGGGGGGK...KKKBKKK..",
    ".KBBBSBKqK............KOGGGGGGGJK......K.....",
    ".KBBBBBKqK............KOTTGGGOJJK............",
    "..KKKBKKK..............KTTTTTOJK.............",
    ".....K.................KSSTTTKDK.............",
    ".......................KBBBSBKqK.............",
    ".......................KBBBBBKqK.............",
    "........................KKKBKKK..............",
    "...........................K................."
  ] };
  const ram = { x: -2, y: 0, rows: [
    "............................KKKKKKKK...........................",
    "..........................KKKKKKKKKKK.........KKKKKKKK.........",
    "..................KKKKK.KKKKJJJJJJJJKK......KKGGGGGGJJKKK......",
    "...............KKKBBBBBKKKJFFFFFFGGJJKK...KKGGYYYYYYGGGJJK.....",
    "..............KSSSSSSBBKJFFFFFFFFFYGJJKK.KGGYYYYYYYYYYYGJJK....",
    ".............KSSSSSSSSKFFFFFFFFFFFFYJJJKKGYYYYYYYYYYYYYYGJJK...",
    "............KSSSSSSSSKFFFFFYYYYYYFFFJGJJKGYYYYYYGGYYYYYYYGJJK..",
    "...........KSSSSSSSSKFFFFYYYYGGGGYFJFYGJJKYYYYGGOOGGGYYYYGJJHK.",
    "..........KBSSSAASSKOFFFYFFFGOOOOGYJFFYGJJKYYGOOOOOOOGYYYYGJJK.",
    ".........KKBSSSSSSSKJJJYYFFFOOOOOOGJFFFYGJJKGOOJJJJOOGYYYYGJJHK",
    ".......KKBBBBBBBSSKOFFFJYGOOOJJJJOOJYFYYGOJJKOJJHHHHHOGYYYGOJHK",
    "......KBSSSSSSBBBBKFFFYYJOOJJJHHHHJOGYYYGOJJKBBBBBHHHOGYYYGOJHK",
    ".....KSSSSSSSSBBBKOFFFYYGJJJHHHKKHJOOGGGOOJJKBBBBBBBBOGYYYGOJHK",
    "....KSSSSSSSSSBBBKOFFFYGOOJJHKKJJJJJJOOOOJJHKBBBBBBBBBDYYYGOJHK",
    "...KBSSAASSSSSBBBKOFFFYGOJJHKKOGGGGOJJOOJJHHKBBBBBBBBBBDYYGOJHK",
    "...KBSSSSSSSSSBBSKOFFFYGOJJHKOGOOOOGOJJJJHHKBBBBBBBBBBBBDYGOJHK",
    "..KBBSSSSSSSSBBSSKOFFFYGOJJKOGOOOOOOGOJJJJKBBBBBBBBBBBBBDDOJJHK",
    "..KBBSSSSSSBBBBSSKOFFFYGOJJHOGOOJJOOGOJJHJJKBBBBDDDBBBBBDDOJJHK",
    "..KBBBBBBBBBBBBSSKJJJJJJJJJHOOGOJJHOOGOJJJJKBBBBBBBDDDBBDDDJHHK",
    "..KBBBBBBBBBBBBSSKOGFFFYGJJHOOGOJJHOOOOJJHJKBBBBBBBBDDDDDDqHHK.",
    "..KBBBBSSBBBBBBffKOGFFFYGOJHHOOOJJHHOOOJJHJKBBBBBBBBDDDDqqqqK..",
    "...KBSSSSSSBBBfLLKOOGFFFYGJJHOOOJJHHHJJJHHJKBBBBBBBBDDDqqqqqK..",
    "..KBSSSSSSSBBfLLLKHOGFFFFGGJHHJJJHHFHHHHHJJKWYBBBBYYWWYqqqqqK..",
    ".KBSAASSSSSBBfLLLKHOOGFFFFFGGHHHHHFFYHHHOJJKYYYqBYYYYYGqqqDqK..",
    ".KSSSSSSSSSBfLLLLLKHOGYFFFFFJFHHHFFJYYGOJJHKGYYqqYYGGGqqqqDqK..",
    "KBSSSSSSSSBfLLLLLfKHOOGYYFFJFFFFFFYYJGOOJJHKYYqqqqYYGqqqqqDqK..",
    "KBBSSSSSSBfLLLLLfffKHOOGGYJFFFFYYYYYGJOJJHKqqqqqqqqqDqqqqqDqK..",
    "KBBBBBBBBSfLLLLLLLLKHHOOOGJYYYYYYGGGOJJJHHKqqqqqDDDDDDDDDDDqK..",
    "KBBBBBBBBfLLLLLLLLLfKHHOOJOGGGGGGOOOOJJHHKBBqqDDDDDDDDDDDDDqK..",
    "KBBBBBBBfffffLLLLLfDDKHHJOOOOOOOOOOOJJHHKDDDDqDDDKKDDDKKDDDqK..",
    ".KBBBBBBBSSSfLLLffBSSSKHHHJOOOOOOJJJJHHKDDDDDDDDDDKKDKKDDDDqK..",
    ".KfBBBBBBSSSLLLfBBBSSSAKKHHHJJJJJJHHHHKDDDDDDDDDDDDKKKDDDDqqK..",
    "..KffffBBBBfLLfBBBBSSSSSSKKHHHHHHHHKKKDDDDDDDDDDDDDDKDDDDDqqK..",
    "...KDffBBBfLfBBBBBBSSSSSSSSKKKKKKKKBBBqDDDDDDDDDDDKKDKKDqqqK...",
    "....KKDBBfffBBBBBBBBSSSSSSBBBBBBBBBBBBBBDDDDDDqDDDDPPDqqqqqK...",
    "......KKBffBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBqDDDDDDqqqqqqqqqKK....",
    ".......KfBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBqqqqqqqqqqqKKK......",
    "........KfBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBfffqqqqqKKK.........",
    ".........KffffffffBBBBBBBBBBBBBBBBBBBBBBBffffDDDKKK............",
    "..........KDffffDDBBBBBBBBBBBBBfffBBBBffffffDDDK...............",
    "...........KKDDDDDDBBBBBBBBBBfffffffffffffDDDDK................",
    ".............KKKKKKKffBBBBffffffDDDDfDDDDDDDDK.................",
    "....................KfffffffffDDDDKKKDDDDDKKK..................",
    ".....................KDDfDDDDDDDDK...KKKKK.....................",
    "......................KKKDDDDDKKK..............................",
    ".........................KKKKK................................."
  ] };
  const bolt = { x: 23, y: -10, rows: [
    "...................H.........",
    "..................HOH........",
    "..........H......HOOH........",
    ".........HOH....HOYOH........",
    "........HOOH...HOYWYH.....HH.",
    ".......HOYOH..HOYWWYH...HHOOH",
    ".......HYWYOHHOYWYWYHHHHOYOOH",
    "......HYWWYOHOYWYYWYHOOYYWYH.",
    ".....HYWYWYOOYWYYWYOOYYWWWYH.",
    "....HYWYOYWYYWYOYWYYYWWYWYH..",
    "...HOYWYOYWYWYHOYWYWWYYYWYH..",
    "..HOYWYOOYWWYHHOYWWYYHOYWYH..",
    "..HYWYHHOYWYH.HOOYYHHHYWYH...",
    ".HYWYH.HOOYH..HOOHH..HYWYH...",
    "HOHYH..HOOH....HH....HOYH....",
    ".H.H...HOH...........HOH.....",
    "........H.............H......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 48;
    const a=t*Math.PI/24;
    const y=Math.round(2*Math.cos(a)), charge=(1-Math.cos(a))/2;
    paint(hooves,0,y-Math.round(5*charge));
    paint(ram,0,y);
    if(t>13&&t<33&&t%5!==0){
      paint(bolt,0,y+3);
      star(t%2?27:46,6+y,2,"W");
    }
    return canvas;
  };
})();
return stormram_iso;
},
function(){
const platypus_iso = (() => {
  // 川辺のカモノハシ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", h: "#512531", T: "#ea9647",
    d: "#64ceff", I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff"
  };
  const tail = { x: 0, y: 5, rows: [
    "...KKKKKKKKK.............",
    "..KOOOOJJJJJKK...........",
    ".KOOOOOJJJJJJJKK.........",
    "KOOOTTTTTTJJJJJJKK.......",
    "KOOOOOJJJJTTJJJJJJK......",
    "KOOOOOJJJJJJJJJJJJJKK....",
    "KJJHHHHHHJJJJJJJJJJJJK...",
    "KJJJJJJJJHHJJJJJJJJJJJK..",
    "KJJJJJJJJJJHHJJJJJJJJJK..",
    ".KJJJJJJJJJJJHJJJJJJJJJK.",
    "..KJJJJJJJJJJJJHHJJJJJJJK",
    "..KJJJJJJJJJJJJJJHJJJJJJK",
    "...KHHJJJJJJJJJJJJJJJJJJK",
    "....KKHHHJJJJJJJJJJJJJJJK",
    "......KHHHHHJJJJJJJJJJJJK",
    ".......KKhHHHHHHJJJJJJJJK",
    ".........KKhhhHHHHHHJJJK.",
    "...........KKhhhhHHHHHK..",
    ".............KKKKKKKKK..."
  ] };
  const swimmer = { x: 7, y: -4, rows: [
    "............K...........................................",
    "..........KKKKK.........................................",
    ".........KKKHKKKK.......................................",
    "........KKHHOOOKKK......................................",
    ".......KKhHJOOOOOKKK....................................",
    ".......KKHHJOOOOOOKKKKKKKK..K...........................",
    ".......KKhHJJOOOOOOOKKKKKKKKKKK.........................",
    ".......KKhHHJJJOODDDDDDDDDKKHKKKK.......................",
    ".......KKhhHHJJDDBBBBSSDDKHHOOOKKK......................",
    "........KKhhhHDBBSBSBBBSKhHJOOOOOKKK....................",
    ".........KKhhhDBBSBBSBBBKHHJOOOOOOKKKKKKKK..............",
    "..........KKKhhDBBSBBSSBKhHJJOOOOOOOKKKKKKK.............",
    "...........KKKhJJJJJJJJJJJHHJJJOODDDDDDDDDKK............",
    ".........KKKJJJJJJJJJJJJJJJJOOOOOOOOOOJDDDDKK...........",
    "........KJJJOOOOOOOJJJJJJJOOOTTOOOOOOOOOJBDDKK..........",
    "......KKJJOOOOOOOOOOJJJJJOTTTTTTTOOOOOOOOJSDDKK.........",
    ".....KJJOOOOOOOOOOOOOJJOOTTTTTTTTTOOOOOOOOJJDDKK........",
    "....KJJOOOOOOOOJJJJJJJOOTTTTTTTTTTOOOOOOOOJJJDKK........",
    "...KJJOOOOOOJJJJJJJJJOOTTTTTTTTTTTOOOOOOOOJJJHDKK.......",
    "..KJJJOOOOOJJJJJJJJJJOOTTTTTTTTTTOOOOOOOOOJJJJKK........",
    "..KJJJOOOJJJJJJJJJJJOOOTTTTTTTTTTOOOOOOOOOIKKJHK........",
    ".KJJJJOOJJJJJJJJJJJJOOOTTTTTTTTIIIOOOOOOOIKKWKHK........",
    ".KJJJOJJJJJJJJJJJJJJOOOOTTTTTIIKKKIIOOOOIIKKKKIK........",
    "KJJJJJJJJJJJJJJJJJJOOOOOOOOOIIKKWWKIIOOOIKKHHKIhK.......",
    "KJJJJJJJJJJJJHHHHJJOOOOOOOOIIIKKWWKIIIKKKDDKKKKKKK......",
    "KJJJJJJJJJJJHJJJJJJOOOOOOOOIIIKKKKKIKKAAAAAAASBBKKKK....",
    "KJJJJJJJJJHHJJJJTTTOOOOOOOOIIIKHHHKKDAAAAACCCAASSBKKK...",
    "KJJJJJJJJHJJJJTTTTTJOOOOOOOIIIIKKKDDAAAAAAAAAAADDSSBKK..",
    "KJJJJJJJHJJJJTTTTTTTJOOOOOOIIIIIIKDSAAAADDAAAAADDSSSBKK.",
    "KJJJJJJJJJJJJTTTTTTTJJOOOOPPPPIIIIKSSAAADDAAAAAAASSSSKK.",
    ".KJJJJJJJJJJJTTTTTTTJJJJOOPPPPIIIIKSSSAAAAAAAAAASSSSSSKK",
    ".KJJJJJJJJJJJTTTTTTTTJJJJJJJJJJIIIKBSSSSAAAAAAASSSSSSSKK",
    "..KJJJJJJJJJJTTTTTTTTHJJJJJJJJJJJJKBBSSSSSSSSSSSSSSSSSKK",
    "..KHJJJJJJJJJJTTTTTTTTHJJJJJJJJJJJKDDDSSSSSSSSSSSSSSSBKK",
    "...KHHJJJJJJJJTTTTTTTTTHJJJJJJJJJJJKBBDDDSSSSSSSSSSDDBKK",
    "....KHHHHHJJJJJTTTTTTTTTTHHHJJHHHHHKDBBBBDDDDDDDDDDBBDKK",
    ".....KHHHHHHJJJJJTTTTTTTTThHHHHHHHhhKKDBBBBBBBBBBBBBDKK.",
    "......KKHHHHHHHJJJJTTTTTTTTThhhhhhhhhhKDDBBBBBBBBBDDKK..",
    "........KhHHHHHHHHHHHTTTTTTTTTTTTTTTTKKKKDDDDDDDDDKKK...",
    ".........KKKhhhHHHhhhhhhhTTTTTTTTTKKK..KKKKKKKKKKKKK....",
    "............KKKhhhhhhhhhhhKKKKKKKK.......KKKKKKKKK......",
    "...............KKKKKKKKKKK.............................."
  ] };
  const foot = { x: 2, y: 24, rows: [
    "...................K....",
    ".................KKHKK..",
    "...............KKOOOHHK.",
    "..............KOOOOOJHhK",
    "............KKOOOOOOJHHK",
    "......KKKKKKOOOOOOOJJHhK",
    ".....KDDDDDDDDDOOJJJHHhK",
    "....KDDDDSSBBBBDDJJHHhhK",
    "...KDDBSSBBBSBSBBDHhhhK.",
    "..KDDSSBBBBSBBSBBDhhhK..",
    ".KDDBBBBBSSBBSBBDhhKK...",
    ".KDBBBDBSBBBBSBBDhK.....",
    "KDDDDDDSBBBBBBBDDK......",
    ".KKKKKDDBBBDDBBDDK......",
    "......KDDDDKDDDDK.......",
    "......KDDKK.KKDDK.......",
    ".......KK.....KK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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
    const t = frame % 36;
    const a=t*Math.PI/18, y=Math.round(Math.sin(a*2));
    turn(tail,18,17,.25*Math.cos(a)*180/Math.PI,1,y,true);
    paint(swimmer,0,y);
    turn(foot,21,29,.53*Math.sin(a)*180/Math.PI,0,y,true);
    turn(foot,21,29,-.55*Math.sin(a)*180/Math.PI,16,y+4,true);
    for(let i=0;i<3;i++){
      const age=(t+i*6)%18;
      const x=18-age, v=24-Math.round(.8*age)-4*i;
      disc("d",x,v,2);
      disc("n",x,v,1);
      dot(x-1,v-1,"W");
    }
    return canvas;
  };
})();
return platypus_iso;
},
function(){
const kusarigama_iso = (() => {
  // 忍びの鎖鎌　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    m: "#571e33", p: "#ff635d"
  };
  const sickle = { x: 0, y: -1, rows: [
    ".........................KKKKKK.............................",
    ".......................KKGYGGGDK............................",
    "......................KYYYYYYGGGKK..........................",
    ".....................KYYYSSSBBGGGDKKKK......................",
    "....................KGYYSCCSSBBGGOBBDDKK....................",
    "....................KYYSCCSSSBBDGOBBBBDDKK..................",
    "...................KGYSCCSSBSBBDDOHWBBBBDDK.................",
    "...................KGGSSSSBSBBBDDOHCWWBBBBDKK...............",
    "...................KGGBSSSSBBBBDqOHCCWWWBBBBDKK.............",
    "...................KGGBBBBBBBBDDqOHCWWWWWWBBBBDK............",
    "..................KSGGDBBBBBBDDqqHHWWWWWCCWWBBBDK...........",
    ".................KBASGGDDBDDDDqqOHWWWWWCCCWWWBBBDK..........",
    ".................KASSOGGDDDDqqqOHHWWWWWCCWWCCWBBBDK.........",
    "................KSASSSOOOqqqqqHHHWWWWWCCWWWCCCWWBBDK........",
    "..............KKSASSSSSOOOOOHHHHAAWWWSSWWWCCCCCCWBBDK.......",
    ".............KOOOSSSSSSSBHHHHHWWAAAAAAWWWSCCCCCCCWBBDK......",
    "............KGYGOOOMMSSBBDDqWWWWWWWAAAAAACSSCCCCCCWBBDK.....",
    "............KGGYYGOOMMBBDDqWWWWWWWWWWWAAAAAASSCCCCAWBBDK....",
    "............KGGGGYGOOOMDDqqDDWWWWWWWWWWWAAAAAASCCCCWBBDK....",
    "...........KpHGGGGYYGOOOqqKKKKDDDWWWWWWWWWAAAAASCCCCWBBDK...",
    "...........KMHHOGGGGYYGOOK....KKKKKDWWWWWWWWAAAASSCCCWBDK...",
    "..........KBRMHHHGGGGGYGOOK........KKDWWWWWWWWAAAASCCWBBDK..",
    ".........KKRPPMMHHOGGGGGOOK..........KKKDWWWWWWWAAAAACWBDK..",
    "........KpRPPPPPMHHHOGGGOOK.............KKDWWWWWWAAAAAABBDK.",
    "........KMppPPPPPMEHHHOOOHK...............KKDWWWWWAAAAABBDK.",
    ".......KBRMPppPPREMMMHHHHHK.................KKDWWWWAAAAABDK.",
    "......KKRPPMMPpPREMMMmKKKK....................KDBWWWAAAABDK.",
    ".....KpRPPPPPMPREMMmmK.........................KDDWWWAAABDK.",
    ".....KMppPPPPPMEEMMmK...........................KKWWWWAABBDK",
    ".....KRMPppPPREMMMmmK.............................KWWWAABBDK",
    "..KKKRPPMMPpPREMMMmK..............................KDWWWAABDK",
    ".KOOOPPPPPMPREMMmmK................................KBWWAABDK",
    "KGYGOOOPPPPMEEMMmK..................................KWWWABDK",
    "KGGYYGOOPPREMMMmmK..................................KDWWBBDK",
    "KGGGGYGOOOREMMMmK....................................KBWBBDK",
    "KHGGGGYYGOOOMmmK.....................................KDWWDK.",
    "KHHOGGGGYYGOOmK.......................................KBWDK.",
    "KqHHHGGGGGYGOOK.......................................KDBDK.",
    "KqmmHHOGGGGGOOK.......................................KDDDK.",
    ".KqmmHHHOGGGOOK.......................................KDDK..",
    ".KqqmmmHHHOOOHK........................................KDK..",
    "..KqqmmmmHHHHHK........................................KDK..",
    "...KKqqqKKKKKK..........................................K...",
    ".....KKK...................................................."
  ] };
  const link = { x: -4, y: -5, rows: [
    "...KKK...",
    "..KACAK..",
    ".KACKBBK.",
    "KSCK.KDBK",
    "KBAK.KDBK",
    "KBAK.KDBK",
    "KBAK.KDBK",
    ".KSAKDBK.",
    "..KSBBK..",
    "...KKK..."
  ] };
  const weight = { x: -8, y: -8, rows: [
    "......KKKKK......",
    "....KKAASSSKK....",
    "...KAACCAASSBK...",
    "..KACCAAAASSSBK..",
    ".KACAWWWAASSSBBK.",
    "KSACWWCAAASSSBBDK",
    "KSCAWCAAASSSSBBDK",
    "KSAAAAAASSSSBBDDK",
    "KSSSSSSSSSSBBBDDK",
    "KSSSSSSSSSBBBDDqK",
    "KBSSSSSSSBBBDBDqK",
    "KBBBBBBBBBBDDBqqK",
    ".KBBBBBBBBDBBqqK.",
    "..KDDDDDDBBqqqK..",
    "...KDDDDDqqqqK...",
    "....KKqqqqqKK....",
    "......KKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const a=t*Math.PI/24;
    paint(sickle);
    let x=6,y=35;
    for(let i=0;i<3;i++){
      const angle=.61+.56*Math.sin(a-.23*i);
      x+=5*Math.sin(angle);
      y+=5*Math.cos(angle);
      turn(link,0,0,-angle*180/Math.PI,Math.round(x),Math.round(y));
    }
    paint(weight,Math.round(x+3),Math.round(y+3));
    return canvas;
  };
})();
return kusarigama_iso;
},
function(){
const pancakes_iso = (() => {
  // 重ねたホットケーキ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", V: "#154336",
    U: "#4db349", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff"
  };
  const plate = { x: -2, y: -3, rows: [
    "............................................KK.................",
    ".........................................KKKVVK................",
    ".......................................KKVVVVVVK...............",
    ".....................................KKVVVUVVVK................",
    "....................................KVVVUUVVKK.................",
    "...................................KVVUUVKKK...................",
    "...................................KVVUKK......................",
    "................................KKKRVUVK.......................",
    "...............................KPPPVVURK.......................",
    "..............................KPPPPVVVRRK......................",
    ".............................KPPWWWVVVRRRK.....................",
    "............................KRPPWWWPVRRRREK....................",
    ".......................HHHHHKRPPPPPRRRRRREK....................",
    "...................HHHHTTTTWKRRPPRRRRRRREEKH...................",
    "................HHHTTTTTOWWWKRRRRRRRRRREEMKTHHH................",
    "..............HHTTTTOTTWWWWWKRRRRRRRRREEMMKTTTTHH..............",
    "............HHTTTOTTTTTWWWWWWKRRRRRRREEMMKTOOOTTTHH............",
    "...........HTTTOTTTTTTWWWWWWCCKEEEEEEEMMKTTTTOOOTTTH...........",
    "..........HTTOOTTTTTTTWWWWWWWACKEEEMMMMKWCTTTTOOOOTTH..........",
    ".........HTTOOTTTTTTJWWWWWWWWWWAKKKMKKKWWWCTTTTOOOOTTH.........",
    "........HTTOOTTTTTJJWWWWCCWWWWWWCCCKAAWWWWCJJTTTOOOOTTH........",
    "........HTTOTTTTTJOWWWWCCCCCCCCCCCAAAAWWWCCAJJTTTOOOTTH........",
    "........HTOOTTTTOOWWWWWWWCCCCCCCAAAAWWWWWCCAOJJTTOOOOTH........",
    "........HTOOTTTOOOWWWWWWWWWAAAAAAAWWWWWCCCAAOOJJTOOOOTH........",
    "........HTOOOTOOOOWWWWWWWWWWWWWCWWWWWWCCCAAOOOOJOOOOOTH........",
    "........HTTOOOOOOOOCCCWWWWWWWWCCCCCCCCCCAAAOOOOJOOOOTTH........",
    "........HTTOOOOOOYYYCCCCCCCCCCCACCCCCCAAAAOOOOOOOOOOTTH........",
    "........HTTTOOOOYYYYYACCCCCCCCAAAAAAAAAOOOOOOOOOOOOTTJH........",
    "........HTTTTOOGGGYYYYYYGAAAAAAAOOOOOOOOOOOOOOOOOOTTJJHH.......",
    "........HTFTTTTOGGGGGGGOOOGGGGOOOOOOOOOOOOOOOOOOTTTJJJHH.......",
    "........HTTFIITTTOOOOGGGGGOOOOGGOOOOOOOOOOOGGOOTTOOJJJHH.......",
    "........HOTTFIIITTTTOOOOOOOOOOOOGGGYYYYYYGGOOOTOOOOJJJHH.......",
    "........HOOTIFIIIIITTTTTOOOOOOOOOOOGGGGOOOOOOTOOOOOJJJHH.......",
    ".........HOOIIFIIIIIIIITTTTHHOOOOOOOOOOOOOHHTTOOOOOJJHTH.......",
    ".........HHOOIIFIIIIIIIIIIIIIIIHHHHHHHHHTTTTTTOOOOJJHTTH.......",
    ".......KHHTHOTTIOFIIOIIIIIIIIIIIIIIIIITOTTTOTTOOIJJHTTJH.......",
    "......KHTHTTHTTTTITFFFOIIIIIIIIIIIIIITTTTTTTTTIIJJHTTJJHK......",
    "....KKcHTHTFTHHTTTTTIIFFFFFFIIIIIIIIIITTTIIIIIJJHHTTJJJHcKK....",
    "...KWccHTHTTFIIHHTTTTTTTTIIIFFFFFFIIIIIIIOOOOJHHTTOOJJJHccWK...",
    "..KWcccHTHOTTFIIIHHHTTTTTTTTTTTTTTTTTTOOOOOHHHTTOOOOJJJHcccWK..",
    "..KcccnHTHOOTIFIIIIIHHHHHTTTTTTTTTTTTTHHHHHTTTTOOOOOJJJHncccK..",
    ".KcccnnHTTHOOIIFIIIIIIIITHHHHHHHHHHHHHTTTTTTTTTOOOOOJJHWnncccK.",
    "KcccnnWHTTOHOOIIFIIIIIIIIIIIIIIIIIIIIIITTTTTTTTOOOOJJHWWWnncccK",
    "KcccnWWHTTTOHOTTIOFIIOIIIIIIIIIIIIIIIIITOTTTOTTOOIJJHHAWWWncccK",
    "KccnnWWHTTTTOHTTTTITFFFOIIIIIIIIIIIIIITTTTTTTTTIIJJHJHAWWWnnccK",
    "KccnnWWHTFTTTTHHTTTTTIIFFFFFFIIIIIIIIIITTTIIIIIJJHHJJHAWWWnnccK",
    "KccnnWWHTTFIITTTHHTTTTTTTTIIIFFFFFFIIIIIIIOOOOJHHOJJJHAWWWnnccK",
    "KcccnWWHOTTFIIITTTHHHTTTTTTTTTTTTTTTTTTOOOOOHHHOOOJJJHAWWWncccK",
    "KcccnnWHOOTIFIIIIITTTHHHHHTTTTTTTTTTTTTHHHHHTOOOOOJJJHWWWnncccK",
    "KccccnnWHOOIIFIIIIIIIITTTTHHHHHHHHHHHHHTTTTTTOOOOOJJHWWWnncccaK",
    "KcccWcnnWHOOIIFIIIIIIIIIIIIIIIIIIIIIITTTTTTTTOOOOJJHWWWnncccaaK",
    "KbcdcWWnnWHOTTIOFIIOIIIIIIIIIIIIIIIIITOTTTOTTOOIJJHWWWnncccdaaK",
    "KbbcdccWWnnHTTTTITFFFOIIIIIIIIIIIIIITTTTTTTTTIIJJHWWnnncccdaaaK",
    ".KbccdcccWWnHHTTTTTIIFFFFFFIIIIIIIIIITTTIIIIIJJHHWnddccccbaaaK.",
    "..KbcdddcccWWnHHTTTTTTTTIIIFFFFFFIIIIIIIOOOOJHHnnddccccdbbaaK..",
    "..KbbbddddcccWWWHHHTTTTTTTTTTTTTTTTTTOOOOOHHHndddccccdbbbaaaK..",
    "...KbbcdddddccccWWWHHHHHTTTTTTTTTTTTTHHHHHddddcccccdbbbbaaaK...",
    "....KKcccddddddcccccWWccHHHHHHHHHHHHHncdddccccccddcbbbaaaKK....",
    "......KccccddddddddcccccccccccccccccccccccccddcccccbaaaaK......",
    ".......KKccccdddddddddddddcccccccccccdddddccccccccaaaaKK.......",
    ".........KKccccccddddddddddddddddddddddddcccccbbbbaaKK.........",
    "...........KKccccccccddddddddddddddddddddcbbbbbbbbKK...........",
    ".............KKKKcccccccccccccccccccccccbbbbbbKKKK.............",
    ".................KKKKcccccccccccccccccccbbKKKK.................",
    ".....................KKKKKKKKKKKKKKKKKKKKK....................."
  ] };
  const syrup = { x: -1, y: -1, rows: [
    ".GGGH",
    "YGOOH",
    "GOOOH",
    ".OOH."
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
    const k=(t+24)%60;
    paint(plate);
    for(const [x,y,start,max] of [[32,29,0,16],[19,26,9,8],[39,28,15,6]]){
      const h=Math.max(0,Math.min(max,Math.floor((k-start)/2),59-k));
      for(let i=0;i<h;i++){
        line("H",x-1,y+i,x+3,y+i);
        line("O",x,y+i,x+2,y+i);
        dot(x,y+i,"G");
      }
      paint(syrup,x,y+h);
    }
    if(k>33&&k<40)paint(syrup,32,46+k-34);
    return canvas;
  };
})();
return pancakes_iso;
},
function(){
const citybus_iso = (() => {
  // 街のボンネットバス　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", E: "#bf1c39",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", b: "#2a56ae", a: "#202e63", Z: "#10959a",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    j: "#482333", n: "#bcf4ff", Q: "#0b5263"
  };
  const body = { x: -1, y: -2, rows: [
    "..................K..............................................",
    "................KKKKK............................................",
    "..............KKKKYKKKK..........................................",
    "............KKKKYYYYYKKKK........................................",
    "..........KKKKYYYYGYYYYKKKK......................................",
    "........KKKKYYYYGGGGGYYYYKKKK....................................",
    "......KKKKYYYYGGGGGGGGGYYYYKKKK..................................",
    "....KKKKYYYYGGGGGGYYGGGGGYYYYKKKK................................",
    "..KKKKYYYYGGIGGGGGGGYYGGGGGYYYYKKKK..............................",
    ".KKKYYYYGGGGGIIGGGGGGGYYGGGGGYYYYKKKK............................",
    "KKYYFYGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKKK..........................",
    "KKOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKKK........................",
    "KKOOOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKKK......................",
    ".KKOOOOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKKK....................",
    ".KTKKOOOOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKKK..................",
    ".KGQTKKOOOOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKKK................",
    ".KGQQQTKKOOOOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKKK..............",
    ".KGQnnQQTKKOOOOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKKK............",
    ".KGQWnndGQTKKOOOOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKKK..........",
    ".KGQWnndGQQQTKKOOOOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGYYYYKKK.........",
    ".KGQWdndGQnnQQTKKOOOOYYFFGGGGGGGGGGIIGGGGGGGYYGGGGGFFYYKK........",
    ".KGQddddGQWnndGQTKKOOOOYYFFGGGGGGGGGGIIGGGGGGGGGGFFYYYOKK........",
    ".KGQddddGQWnndGQQQTKKOOOOYYFFGGGGGGGGGGIIGGGGGGFFYYYOOOKK........",
    ".KGQZZddGQWdndGQnnQQTKKOOOOYYFFGGGGGGGGGGIIGGFFYYYOOOOKK.........",
    ".KGQZZZZGQddddGQWnndGjTKKOOOOYYFFGGGGGGGGGGFFYYYOOOOKKOK.........",
    ".KGGQQZZGQddddGQWnndGjjjTKKOOOOYYFFGGGGGGFFYYYOOOOKKOQOK.........",
    ".KYYGGQQGQZZddGQWdndGjjjjjTKKOOOOYYFFGGFFYYYOOOOKKOQQQOK.........",
    ".KbbYYGGGQZZZZGQddddGjjjjjjjTKKOOOOYYFFYYYOOOOKKOQQQdQOK.........",
    ".KbbbbYYGGQQZZGQddddGjjjjjjjjjTKKOOOOYYYOOOOKKOQQQdddQOK.........",
    ".KaabbbbYYGGQQGQZZddGjjjjjjjjjjjTKKOOOOOOOKKOQQQnddddQOK.........",
    ".KaaaabbbbYYGGGQZZZZGjjjjjjjjjjjjGTKKOOOKKOQQQQndddddQOK.........",
    ".KEEaaaabbbbYYGGQQZZGjjjjjjjjjjjjGQQTKKKOQQQWnQndddddQOK.........",
    ".KEEaaaaaabbbbYYGGQQGjjjjjjjjjjjjGQnQQOQQQnWnnQddddddQOK.........",
    ".KEEGGaaaaaabbbbYYGGGjjjjjjjjjjjjGQWndOQdnnWnnQddddddQOK.........",
    ".KGGGGGGaaaaaabbbbYYGjjjjjjjjjjjjGQWndOQdnWnnnQddddddQOK.........",
    ".KCCGGGGGGaaaaaabbbbYjjjjjjjjjjjjGQWndOQdnnnndQdddddZQKKK........",
    ".KCCCCGGGGGGaaaaaabbbjjjjjjjjjjjjGQdddOQdnnnndQdddZZKKGKKKK......",
    ".KHaCCCOGGGGGGaaaaaabjjjjjjjjjjjjGQdddOQdnnnddQdZZKKGGGGGKKKK....",
    ".KHHHaCOOOGGGGGGaaaaajjjjjjjjjjjjGQZddOQdnndddQZKKGGGGGGGGGKKKK..",
    "..KHHHHaOOOOGGGGGGaaajjjjjjjjjjjjGQZZZOQddddZZKKGGGGGGYGGGGGGKKK.",
    "...KKHHHHaOOOOGGGGGGajjjjjjjjjjjjGQQZZOQddZZKKGGGGGGYYGYYGGGGGYKK",
    ".....KKHHHHaOOOOGGGGGjjjjjjjjjjjjYGGQQOQZZKKGGGGGGYYGGGGGYYGYYOKK",
    ".......KKHHHHaOOOOGGGjSSjjjjjjjjjbYYGGOQKKGGGGGGYYGGGGGGGGYYOOOKK",
    ".........KKHHHHaOOOOGjBBSSjjjjjjjbbbYYKKGGGGGGYYGGGGGGGGYYOOOOOKK",
    "...........KKHHHHaOOOjBBBBSSjjjjjabbbKYGGGGGYYGGGGGGGGYYOOOOOOaKK",
    ".............KKHHHHaOjAABBBBSSjjjaaabKTYYGYYGGGGGGGGYYOOOOOFFYaKK",
    "...............KKHHHHaAAAABBBBSSjaaaaKTTTYYGGGGGGGYYOOOOOODFFYaKK",
    ".................KKHHHHaAAAABBBBjGaaaKTTTTTYYGGGYYOOOOOODDYFYYHKK",
    "...................KKHHHHaAAAABBjGGGaKaTTTTTTYYYOOOOOODDDSDYYGaKK",
    ".....................KKHHHHaAAAAjGGGGKaaaTTTTTGOOOOODDDSSDDHHHCKK",
    ".......................KKHHHHaAAjOGGGKaaaaaTTTGOOODDDSSDDSDCCAAKK",
    ".........................KKHHHHajOOOGKaaaaaaaTGFFYDSSDDSSCCAABBKK",
    "...........................KKHHHHaOOOKaaaaaaaaaFFYDDDSSCCAABBBBKK",
    ".............................KKHHHHaOKTaaaaaaaYFYYHSSCCAABBBBHKK.",
    "...............................KKHHHHKTTTaaaaaaYYGDCCAABBBBHKKK..",
    ".................................KKHHKHTTTTaaaaHHHCAABBBBHKKKK...",
    "...................................KKKHHHTTTTaaCCAABBBBHKKKK.....",
    ".....................................KKHHHHTTCCAABBBBHKKKK.......",
    "......................................KKKHHHHAABBBBHKKKK.........",
    ".......................................KKKKHHBBBBHKKKK...........",
    ".........................................KKKKBBHKKKK.............",
    "...........................................KKKKKKK...............",
    ".............................................KKK................."
  ] };
  const door = { x: 0, y: 13, rows: [
    "HHHHHH",
    "HAAAAH",
    "HQnnnH",
    "HQWnnH",
    "HQWnnH",
    "HQnnnH",
    "HQdddH",
    "HQdddH",
    "HQdddH",
    "HQdddH",
    "HQQQQH",
    "HAAAAH",
    "HbbbbH",
    "HbbbbH",
    "HbbbbH",
    "HbbbbH",
    "HAAAAH",
    "HGGGGH",
    "HGGGGH",
    "HGGGGH",
    "HGGGGH",
    "HHHHHH"
  ] };
  const wheel = { x: -7, y: -9, rows: [
    ".......KKKKK.....",
    ".....KKDDDDqK....",
    "...KKBBBBDDDqK...",
    "..KBBBBBBDDqqqK..",
    "..KBBBAAADDDqqqK.",
    ".KBBBCCCCADDqqqK.",
    ".KBBCCCCCASDqqqK.",
    "KDBBCCSSBASDqKqKK",
    "KDBACSSSBDSBqKKKK",
    "KDBACSSSBDSBqKKKK",
    "KDDAABBBBDSBqKKK.",
    "KqDDAABDDSBqKKKK.",
    ".KDDSSSSSBBqKKKK.",
    ".KqqDSSSBBqKKKK..",
    "..KqqqBBBKKKKK...",
    "..KKqqqqKKKKK....",
    "...KKKKKKKKK.....",
    ".....KKKKK......."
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
    const t = frame % 72;
    const k=(t+28)%72, park=k>=15&&k<=56;
    const gap=Math.round(4*Math.min(1,Math.max(0,(k-19)/9),Math.max(0,(53-k)/9)));
    const y=park?0:Math.round(.67*Math.sin(k*Math.PI/4));
    paint(body,0,y);
    for(const side of [0,1]){
      const w=6-gap;
      door.rows.forEach((row,j)=>{
        for(let i=0;i<w;i++){
          const x=side?31-i:20+i;
          dot(x,door.y+j+y+Math.floor((x-1)/2),row[Math.floor(i*6/w)]);
        }
      });
    }
    const roll=k<=15?k:k<=56?15:k-41;
    for(const x of [10,38]){
      const v=33+x/2;
      paint(wheel,x,v);
      for(let i=0;i<3;i++){
        const a=roll*Math.PI*4/31+i*Math.PI*2/3;
        line(i===0?"W":"B",x+Math.round(2*Math.cos(a)),v+Math.round(3*Math.sin(a)),x+Math.round(3*Math.cos(a)),v+Math.round(4*Math.sin(a)));
      }
    }
    return canvas;
  };
})();
return citybus_iso;
},
function(){
const pampas_iso = (() => {
  // 穂波のすすき　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", O: "#ca7026",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const left = { x: 0, y: 11, rows: [
    "...K...K......................",
    "..KFK.KIKK....................",
    "...KFKIFIOKK..................",
    "..KTTFIFIOIOK.................",
    "..KKTFTFIOFIKKK...............",
    ".KTTTTFIIOFIIOOK..............",
    "KTIIITTTIOIIFIOK..............",
    ".KTTTTTIIOIOFIOKK.............",
    "..KTOTTIOOIOIIOIOK............",
    ".KTIIIOOIOIFIIFIOK............",
    "..KTTTTTOIOIIOIOOK............",
    "..KOOOOOOOIIIOIOOOK...........",
    "..KTIIIITTIIIOIOIOK...........",
    "...KTTTTTTOIOIOOIOK...........",
    "....KTIOOOOOIIOOIOOK..........",
    ".....KTTTTTTIIOIOOOK..........",
    ".....KOOOOOOOOIIOIOK..........",
    "......KKTTTTTIIIOIOK..........",
    ".......KOOOTTTIIOIOK..........",
    "........KKKTTTTIIIOK..........",
    "...........KKOTTIIOK..........",
    ".............KKOOOOJK.........",
    "...............KKJGJK.........",
    ".................KJGJK........",
    ".................KJGJK........",
    "..................KJGJK.......",
    "..................KJGJK.......",
    "..................KJGJK.......",
    "...................KJGJK......",
    "...................KJGJK......",
    "....................KJGJK.....",
    "....................KJGJK.....",
    ".....................KJGJK....",
    ".....................KJGJK....",
    ".....................KJGJK....",
    "......................KJGJK...",
    "......................KJGJK...",
    ".......................KJGJK..",
    ".......................KJGJK..",
    ".......................KJGJK..",
    "........................KJGJK.",
    "........................KJGJK.",
    ".........................KJGJK",
    ".........................KJGJK",
    "..........................KJK.",
    "...........................K.."
  ] };
  const center = { x: 21, y: -2, rows: [
    "......K........",
    ".....KFK.......",
    ".....KFK.......",
    "...KKTFTKK.....",
    "..KTKTFTKIK....",
    ".KTITTFTIFIK...",
    ".KOTITFTFIOK...",
    ".KOOTTTTIIOIK..",
    "KTIOTTTIIOOFIK.",
    "KOTIOIIIOOFIOK.",
    "KOOTTOIOOOIOOK.",
    "KTOOTTOIOIOOIOK",
    "KOTOOOIIIOOIOOK",
    "KOOTTOOIOOIOOOK",
    "KTOOTTOIOIOOOIK",
    "KOTOOOIIIOOOIOK",
    "KOOTTOOIOOIIOOK",
    "KTOOTTOIOIIOOIK",
    ".KTOOOIIIOOOIOK",
    ".KOTTOOIOOIIOOK",
    ".KTOTTOIOIIOOK.",
    "..KTOOIIIOOOOK.",
    "..KOTTOIOOOIOK.",
    "...KOTTOIOIOK..",
    "...KOOOIIIOOK..",
    "...KOOOOIOOOK..",
    "....KOTOIOIOK..",
    "....KJOIIIOJK..",
    ".....KOOIOOK...",
    "......KOOOK....",
    "......KJGJK....",
    "......KJGJK....",
    "......KJGJK....",
    "......KJGJK....",
    "......KJGJK....",
    "......KJGJK....",
    "......KJGJK....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    ".....KJGJK.....",
    "....KJGJK......",
    "....KJGJK......",
    "....KJGJK......",
    "....KJGJK......",
    "....KJGJK......",
    "....KJGJK......",
    "....KJGJK......",
    ".....KJK.......",
    "......K........"
  ] };
  const right = { x: 25, y: 6, rows: [
    "....................KKK..K...",
    "...................KOOTKKFK..",
    "..................KTOTITFKK..",
    ".................KTIOTITFTIK.",
    "...............KKTTIOTTFTFFIK",
    "..............KOTITTOTFTTIIK.",
    ".............KKOTIOTOTTTIIOK.",
    "............KOOOTTOTOOTIOOOK.",
    "............KOTOOTOTOIOOFFIK.",
    "............KOTIOTOIIIIIIIOK.",
    "...........KTOOTOTOIIIIOOOK..",
    "...........KTIOTOIOIOOFFFIK..",
    "..........KKOTOTTOIIIIIIIOK..",
    ".........KOTOTOOOIOOOOOFIK...",
    ".........KOTOTTOIIIIIIIIK....",
    ".........KOTTOTOIIIIIOOOK....",
    ".........KOOTOIIIIFFFFIK.....",
    ".........KTOTOOIIIIIIIK......",
    ".........KTOOOIOOOOFIK.......",
    ".........KTTIIIIIIIIK........",
    ".........KTIIIIIIOKK.........",
    ".........KIIIIIOOOK..........",
    ".........KOIIOOOKK...........",
    "........KJOOOOKK.............",
    "........KJGJKK...............",
    ".......KJGJK.................",
    ".......KJGJK.................",
    ".......KJGJK.................",
    "......KJGJK..................",
    "......KJGJK..................",
    "......KJGJK..................",
    ".....KJGJK...................",
    ".....KJGJK...................",
    ".....KJGJK...................",
    "....KJGJK....................",
    "....KJGJK....................",
    "....KJGJK....................",
    "....KJGJK....................",
    "...KJGJK.....................",
    "...KJGJK.....................",
    "...KJGJK.....................",
    "..KJGJK......................",
    "..KJGJK......................",
    "..KJGJK......................",
    ".KJGJK.......................",
    ".KJGJK.......................",
    ".KJGJK.......................",
    "KJGJK........................",
    "KJGJK........................",
    ".KJK.........................",
    "..K.........................."
  ] };
  const leaves = { x: -2, y: 24, rows: [
    "...................K.............................K.........",
    "..................KVK..........................KKVK........",
    ".................KVLVK.......................KKVVLVK.......",
    ".................KVVLVK.....................KVVVLVK........",
    "..KKKK............KVLVVK..................KKVVLLVVK........",
    ".KVVVVKKKKKKKK....KVVLVVK...............KKVVVLNVVK.........",
    "KVLLLVVVVVVVVVKKKK.KVLLVVK............KKVVVVLNVVK..........",
    ".KVVULLLLVVVVVVVVVKKVVLLVVK..........KVVVVVLNNVK...........",
    "..KVVVUUULLLLVVVVVVKKVLLVVVK........KVVVVLLNNVVK...........",
    "...KKVVVUUUUULLLVVVVKVVLLVVVK......KVVVVVNNNVVK............",
    ".....KKVVVVUUUUULVVVKVVLLLVVVK....KVVVVVLVNVVVKK...........",
    ".......KKVVVVUUULUVVVKVVLLLVVVK...KVVVVLVNVVVVVVKK.........",
    ".........KKVVVVUULVVVVVVLLLVVVVKKKVVVLLVVVVVVVVLVVK........",
    "...........KKVVUULUVVVVVVLLLVVVKVVVVLUVVNVVVVVLULLVKK......",
    "............KVVVVULUVVVVVLLLVVVVVVVLUUVNVVVVVLUUUULVVK.....",
    "............KKVVVVULUVVVVVLLLVVVVLLUUVVNVVVVULUUVUULLVKK...",
    "..........KKVVLVVVVLUUVVVVLLLVVVLUUUVVNVVVVULUUVVVVUULVVK..",
    "........KKVVLLNLVVVVLUVVVVVLVVVULUUVVNNVVVULUUVVVKKVVULLVK.",
    "......KKVVLLNNNNLVVVVUUVVVVLVVVLUUVVVNVVVULUUVVVK..KKVVULVK",
    "....KKVVLLNNVVNNNLNVVVUUVVVVVVULUUVVNVVVULUUUVVK.....KKVVK.",
    "...KVVLLNNVVVVVNNLNNVVVUUVVVVVULUVVVVVVUULUUVVK........KK..",
    "..KVLLNVVVVKKVVVNNLVNVVVUVVVVUULUVVVVVUVLUUVVK.............",
    ".KVLNVVVKKK..KVVVVVVVVVVVUVVVULUVVVVVVVVVVVVK..............",
    "..KVVKKK......KVVLVVVVVVVVVVUULUVVVVVVVVVLVKK..............",
    "...KK.........KVLLLLVVVVVVVVUULUVVVVVVVNLNLVVK.............",
    "..............KVLLLLLLVVVVVUULUVVVVVVNLLNNNLLVK............",
    ".............KVLVLLLLLLLVVVVULUVVVVNNLNNNNVNNLVKK..........",
    "............KVLLVVVLLLLLLLVVVVVVVVNNLNNNVVVVVNLVVK.........",
    "............KVLVVVVVVLLLLLLLVVVVNNNLNNNVVVVKVVNLLVK........",
    "...........KVLVKKKVVVVLLLLLLVVNNNNLNNVVVVKK.KKVVNLVK.......",
    "..........KVLVVK..KKVVVVLLVVNNNNLLNNVVVKK.....KKVVLVK......",
    "..........KVLVK.....KKVVVVVNNNNLNNVVVVVK........KKVK.......",
    ".........KVLVK........KKVVVVNNLNNVVVVVK...........K........",
    "..........KVK...........KVVVVVNVVVVVKK.....................",
    "...........K.............KKVVVVVVVKK.......................",
    "...........................KKVVKKK.........................",
    ".............................KK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 60;
    const a=t*Math.PI/30;
    for(const [i,stem] of [left,center,right].entries()){
      each(stem,(x,y,c)=>{
        const dx=Math.round(.127*(54-y)*Math.sin(a-.45*i+y*.02));
        dot(x+dx,y,c);
      });
    }
    paint(leaves);
    if(t>12&&t<40){
      const x=34+Math.round(.7*(t-12)),y=6+Math.round(2*Math.sin(a*4));
      disc("I",x,y,1);
      line("F",x+1,y-1,x+3,y-2);
      dot(x+2,y,"W");
    }
    return canvas;
  };
})();
return pampas_iso;
},
function(){
const accordion_iso = (() => {
  // 旅のアコーディオン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", a: "#202e63", m: "#571e33",
    p: "#ff635d", F: "#fff2ce"
  };
  const keyboard = { x: -6, y: 10, rows: [
    "...............K.........",
    ".............KKpKK.......",
    "...........KKppPppKK.....",
    ".........KKppPPpPPppKK...",
    ".......KKppPPpppppPPppKK.",
    ".....KKppPPpppppppppPPRMK",
    "...KKppPPpppppppppppRRRMK",
    ".KKppPPpppppppppppRRGRRMK",
    "KPpPPpppppppppppRRGGRRRMK",
    "KMPPppppppppppRRGGRRWDRMK",
    "KMMMPPppppppRRGGRRWWWDRMK",
    "KMRMMMPPppRRGGRRWWWWBKRMK",
    "KMRRRMMMPMRGRRWWWWBBKKRMK",
    "KMRRRRRMMMRRWWWWBBKKWDRMK",
    "KMRPRRRRMMWWWWCCKKWWWDRMK",
    "KMRPRRRRMMWWCCDDWWWWBKRMK",
    "KMRPRRRRMMCCDDWWWWBBKKRMK",
    "KMRPRRRRMMDDWWWWBBKKWDRMK",
    "KMRPRRRRMMWWWWCCKKWWWDRMK",
    "KMRPRRRRMMWWCCDDWWWWCDRMK",
    "KMRPRRRRMMCCDDWWWWCCDDRMK",
    "KMRPRRRRMMDDWWWWCCDDWDRMK",
    "KMRPRRRRMMWWWWCCDDWWWDRMK",
    "KMRPRRRRMMWWCCDDWWWWBKRMK",
    "KMRPRRRRMMCCDDWWWWBBKKRMK",
    "KMRPRRRRMMDDWWWWBBKKWDRMK",
    "KMRPRRRRMMWWWWCCKKWWWDRMK",
    "KMRPRRRRMMWWCCDDWWWWBKRMK",
    "KMRPRRRRMMCCDDWWWWBBKKRMK",
    "KMRPRRRRMMDDWWWWBBKKWDRMK",
    "KMRPRRRRMMWWWWCCKKWWWDRMK",
    "KMRPRRRRMMWWCCDDWWWWBKRMK",
    "KMRPRRRRMMCCDDWWWWBBKKRMK",
    "KMRPRRRRMMDDWWWWBBKKWDRMK",
    "KMRPRRRRMMWWWWCCKKWWWDRMK",
    "KMRPRRRRMMWWCCDDWWWWCDRMK",
    "KMRPRRRRMMCCDDWWWWCCDDMMK",
    "KMRRRRRRMMDDWWWWCCDDGGMMK",
    "KMGRRRRRMMWWWWCCDDGGMMMMK",
    "KMRGGRRRMMWWCCDDGGMMMMmmK",
    "KMMRRGGRMMCCDDGGMMMMmmmK.",
    "KmMMMRRGMMDDGGMMMMmmmKK..",
    "KmmmMMMRMMMGMMMMmmmKK....",
    ".KmmmmMMMMMMMMmmmKK......",
    "..KKmmmmMMMMmmmKK........",
    "....KKmmmMmmmKK..........",
    "......KKmmmKK............",
    "........KKK.............."
  ] };
  const bass = { x: 22, y: 2, rows: [
    "...............KKK......",
    ".............KKpRMK.....",
    "...........KKpPPRMK.....",
    ".........KKpPPGRRMK.....",
    ".......KKpPPGGRRRMK.....",
    ".....KKpPPGGRRERRMK.....",
    "...KKpPPGGRREEERRMOK....",
    ".KKpPPGGRREEFWERROOOK...",
    "KPPPPGRREEEEFAERRHOOOK..",
    "KMPMPREEEEEEMMERRHOOOK..",
    "KMMMPRFWEEWEEEERRMHOOOK.",
    "KMMMPRFAEFAEEEERRMHOOOK.",
    "KMMMPRMMEFMEFWERRMKHOOOK",
    "KMMMPREEEMEEFAERRMKHOOOK",
    "KMMMPREEEEEEMMERRMKKOOOK",
    "KMMMPRFWEEWEEEERRMKKOOOK",
    "KMMMPRFAEFAEEEERRMKKOOOK",
    "KMMMPRMMEFMEFWERRMKKOOOK",
    "KMMMPREEEMEEFAERRMKKOOOK",
    "KMMMPREEEEEEMMERRMKKOOOK",
    "KMMMPRFWEEWEEEERRMKKOOOK",
    "KMMMPRFAEFAEEEERRMKKOOOK",
    "KMMMPRMMEFMEFWERRMKKOOOK",
    "KMMMPREEEMEEFAERRMKKOOOK",
    "KMMMPREEEEEEMMERRMKKOOOK",
    "KMMMPRFWEEWEEEERRMKKOOOK",
    "KMMMPRFAEFAEEEERRMKKOOOK",
    "KMMMPRMMEFMEFWERRMKOOOHK",
    "KMMMPREEEMEEFAERRMKOOOHK",
    "KMMMPREEEEEEMMERRMOOOHK.",
    "KMMMPRFWEEWEEEERRMOOOHK.",
    "KMMMPRFAEFAEEERRROOOHK..",
    "KMMMPRMMEFMERRGRMHOHHK..",
    "KMMMPREEEMRRGGMMMHHHK...",
    "KMMMRREERRGGMMMMEmKK....",
    "KMMMRRRRGGMMMMEmmmK.....",
    "KMMMRRGGMMMMEmmmmK......",
    "KMMMRGMMMMEmmmmKK.......",
    "KMMMMMMMEmmmmKK.........",
    "KMMMMMEmmmmKK...........",
    "KmMMEmmmmKK.............",
    "KmmmmmmKK...............",
    ".KmmmKK.................",
    "..KKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 11, 1, 1);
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
    const reach=Math.round(2.5+3.5*Math.cos(t*Math.PI/24));
    const left=16-reach, width=10+reach*2;
    for(let i=0;i<width;i++){
      const q=i*6/width%1;
      const d=Math.round(1.5*Math.abs(2*q-1));
      const ink=q<.21?"a":q<.48?"B":q<.76?"S":"D";
      const y=16-Math.floor(i*5/width);
      for(let j=0;j<7;j++){
        line(j===0?"K":q<.5?"S":"A",left+i-6+j,y-3+Math.floor(j/2)+d,left+i-6+j,y-2+Math.floor(j/2)+d);
      }
      for(let j=d;j<=33-d;j++){
        dot(left+i,y+j,j===33-d?"K":j===5||j===27?"G":ink);
      }
    }
    paint(bass,reach+1);
    paint(keyboard,-reach);
    const key=[1,3,4,2,5,3,6,4,2,3,1,0][Math.floor(t/4)];
    if(t%4<3)for(let x=4;x<11;x++){
      const y=25+key*4+Math.floor((x-3)*-.5);
      dot(x-reach,y,"S");
      dot(x-reach,y+1,"C");
    }
    return canvas;
  };
})();
return accordion_iso;
},
function(){
const buffboots_iso = (() => {
  // 移動速度アップ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", l: "#cef58a", Z: "#10959a",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    z: "#9cffe7"
  };
  const boot = { x: -2, y: -1, rows: [
    "............KKKKKKKKKKKKK...........................",
    "........KKKKLLLLLLLLLLLUUKKK........................",
    "......KKLLLLLLLVVVVVVVLLLLLUKK......................",
    ".....KLLLLLVVVVVVVVVVVVVVVLLLUKK....................",
    "....KLLLLVVVVVVDDDDDDDVVVVVVLLUUK...................",
    "...KLLLLVVVDDDDDDDDDDDDDDDVVVLLUK...................",
    "...KLLLLVDDDDDDDDDDDDDDDDDDDVLLUUK..................",
    "...KLLLLVDDDDDDDDDDDDDDDDDDDVLLUUK..................",
    "...KULLLLDDDDDDNNNNNNNNNDDDDLLUUUK..................",
    "...KUULLLLLDNNNNNNNNNNNNNNNLLUUUVK..................",
    "...KIUUULLLLLLLNNNNNNNNNLLLUUUUUIK..................",
    "...KGGGUUUULLLLLLLLLLLLUUUUUUUGGGK..................",
    "...KGGGGGUUUUUUULLLLLUUUUUUUGGGGGK..................",
    "...KOGGGGGGGUUUUUUUUUUUUUGGGGGGGHK..................",
    "...KOOGGGGGGGGGGGGGGGGGGGGGGGGGHHK..................",
    "...KNOTTGGGGGGGGGGGGGGGGGGGGGHHFFHK.................",
    "....KNTTTTTGGGGGGGGGGGGGGGOHFFFIIHK.................",
    ".....KUUTTTTTTTTTTTTTTHHHFFFHIIHHHK.................",
    "..KKKKVUUUUTTTTTTTTTTHHFFHIIIHHHVK..................",
    ".KGGGKVVNUUUUUUUUUUUUHHHIIHHHVVVVKKK................",
    "KGGGGGGGNUUVUUUUUUUUUHHHHHVVVVVVHFFHK...............",
    ".KGGGGGGGUUVUUUUUUUUUUHHHVVVVHFFFIIHK...............",
    ".KGGGGGGNUYYYGGUUUUUUUUUHHHFFFHIIHHHK...............",
    "..KGGGGGYYYYYYGGOUUUUUUHHFFHIIIHHHVKK...............",
    "...KGGGGGYYYUUYGGOUUUUUHHHIIHHHVVVVVVKK.............",
    "....KKGGYYUUUUNGGOUUUUUHHHHHVVVVVVHFFHVK............",
    ".....KGYYUUUUUNNGOHUUUUUHHHVVVVHFFFIIHVVK...........",
    ".....KGYYUUUUUNNGOHUUUUUNVHHHFFFHIIHHHVKK...........",
    ".....KGYYUUUUNNVOOHUUUUUNHHFFHIIIHHHVVUUUKKKK.......",
    ".....KGGGNUUNNNVOOHUUUUUUHHHIIHHHVVVVVLLUUUUNKK.....",
    ".....KOGGNNNNNVVOHHUUUUUUHHHHHVVVVVVVLLLLUUUUNNK....",
    ".....KVOGGNNVVVOHHUUUUUUUNHHHVVVVVVVLLLLLLUUUNNNK...",
    ".....KVOOOOVVVOHHHUUUUUUUNNNLLLLVVVLllllLLLLUUNNNK..",
    ".....KVNHOOOOHHHHUUUUUUUUNNULLLLLLLLLLLLllLLUNNNNNK.",
    ".....KVVVNHHHHHUVUUUUUUUUUNULLLLLLLLLLLLLLLLUNNNNNK.",
    ".....KOIVVVNNNNNUVVUUUUUUUUUULLLLLLLLLLLLLUUNNNNNNVK",
    ".....KOOOIVVVNNNNNUVVUUUUUUUUUUUUUUUUUUUUUUNNNNNNNVK",
    ".....KOOOOOIVVVVNNNNUVVUUUNUUUUUUUUUUUUUUNNNNNNNNVVK",
    ".....KOOOOOOOIVVVVNNNNUVVUUNUUUUUUUUUUUNNNNNNNNNVVVK",
    ".....KOOOOOOOOOIVVVVNNNNUVVNNNNUUUUUNNNNNNNNNNNVVVVK",
    ".....KHHJJOOOOOOOIVVVVNNNNUVNNNNNNNNNNNNNNNNNNVVVVVK",
    ".....KHHHHJJOOOOOOOIIVVVVNNNUNNNNNNNNNNNNNNNVVVVVVOK",
    "......KKHHHHJJJOOOOOOIIVVVVNNNNNNNNNNNNNNVVVVVVVVVOK",
    "........KKHHHHOJJOOOJJOIIVVVVNNNVVVVVVVVVVVVVVVVVVOK",
    "..........KKHHHHHJJJOOOOOIIVVVVVVVVVVVVVVVVVVVVVOOOK",
    "............KKKHHHHOOOOOOOOIIVVVVVVVVVVVVVVVVIOOOOOK",
    "...............KKHHKKOOOOOOOOIIVVVVVVVVVVVIIOOOOOHHK",
    ".................KK..KKHOOOOOOOIIIIIIIIIIIOOOOOHHHHK",
    ".......................KHHOOOOOOOOOOOOOOOOOOOHHHHHK.",
    "........................KHHHOOOOOOOOOOOOOOOHHHHHKK..",
    ".........................KKHHHOOOOOOOOOOOHHHHHKK....",
    "...........................KKHHHHHHHHHHHHHHHKK......",
    ".............................KKHHHHHHHHHHHKK........",
    "...............................KKKKKKKKKKK.........."
  ] };
  const speed = { x: -1, y: -1, rows: [
    "..........KKKK...........",
    ".........KHYYYK..........",
    "........KHYFFFYK.........",
    ".......KHYFYYYYYK........",
    "......KHYFYYYYYYYK.......",
    ".....KHFFYYYGYYYYYKK.....",
    "....KHFYYYYGGGGYYYYHK....",
    "...KHFYYYGGGHGGGGYYYHK...",
    "..KHYYYYGGGHHHHGGGGYYHK..",
    ".KHYYYYGGHHHKHHHGGGGGGHK.",
    "KHYYYYGGHHHK.KHHHGGGGGGHK",
    "KHYYGGGHHHK...KKHHHGGGGHK",
    "KHYGGGHHHK......KHHHGGGHK",
    "KHGGHHHKK........KHHHHGHK",
    "KHGHHHK...........KKHHHHK",
    "KHHHHK..............KHHHK",
    "KHHHK................KKK.",
    ".KKK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 36;
    const step=Math.sin(t%18*Math.PI/18);
    const x=Math.round(4*step),y=-Math.round(3*step);
    for(let i=0;i<3;i++){
      const w=Math.round((12-i%2*4)*step);
      if(!w)continue;
      line("Z",5+x-w,21+6*i,5+x,21+6*i);
      line("z",5+x-w,20+6*i,5+x,20+6*i);
    }
    turn(boot,25,38,.13*step*180/Math.PI,x,y,true);
    const rise=Math.round(3*Math.cos(t*Math.PI/18));
    paint(speed,33+x,rise-2);
    paint(speed,33+x,rise+8);
    return canvas;
  };
})();
return buffboots_iso;
},
function(){
const browsertabs_iso = (() => {
  // タブを切り替える　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", U: "#4db349", L: "#adec55",
    d: "#64ceff", F: "#fff2ce", J: "#aa5128", n: "#bcf4ff"
  };
  const frameArt = { x: -4, y: -11, rows: [
    "..................................................KK..........",
    "..............................................KKKKSSKK........",
    "...........................................KKKSSSSSSSSKK......",
    ".......................................KKKKSSSSSSSSSSSSSK.....",
    "......................................KSSSSSSSSSSSSSSSDDSKK...",
    "................................KKK...KSSSSSSSSSSSDDDDCDDDSK..",
    ".............................KKKSSSKKKSSSSSSSSSDDDCCCCCDDDBBK.",
    ".........................KKKKSSSSSSSSSSSSSSDDDDCCCCCCCAAADBBBK",
    "......................KKKSSSSSSSSSSSSSSSSSSCCCCCCCAAAAAAADSSBK",
    ".....................KSSSSSSSSSSSSSSDDDSSSDCCCCAAAAAAAAAADSSBK",
    "..............KKKKK.KSSSSSSSSSSSSDDDCCDDDBDAAAAAAASSSAAAADSSBK",
    "...........KKKSSSSSKKSSSSSSSSDDDDCCCCCDDDDAAAAASSSSSSAAAADSSBK",
    ".......KKKKSSSSSSSSSSSSSSSDDDCCCCCCCAAAADDAASSSSSSAAAAAAADSSBK",
    ".....KKSSSSSSSSSSSSSSSSSSDCCCCCCCAAAAAAADDAASSSAAAAAAAAAADSSBK",
    "....KSSSSSSSSSSSSSDDDDDSSDCCCAAAAAAAAAAADDAAAAAAAAAAAAAAADSSBK",
    "...KSSSSSSSSSSSDDDCCCDDDBAAAAAAAASSSAAAADDAAAAAAAAAAAAAAABSSBK",
    "...KSSSSSSSDDDDCCCCCCDADDAAAASSSSSSSAAAADDAAAAAAAAAAAABBBBSSBK",
    "...KSSSSSDDCCCCCCCAAAAADDAASSSSSSAAAAAAADDAAAAAAAABBBBAACBSSBK",
    "..KSSSSSDCCCCCCAAAAAAAADDAASSAAAAAAAAAAADDAAAAABBBAAAAAACBSSBK",
    ".KSSSSSSDCCAAAAAAASAAAADDAAAAAAAAAAAAAAADDABBBBAAAAAAAWWCBSSBK",
    "KSSSSSSSAAAAAAASSSSAAAADDAAAAAAAAAAAAAAABBBAAAAAAAWWWWWWCBSSBK",
    "KSSSSSSDAAASSSSSSSAAAAADDAAAAAAAAAAABBBBAAAAAAAWWWWWWWWWCBSSBK",
    "KSSSSSBDAASSSSSAAAAAAAADDAAAAAAAABBBAAAAAAAWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSDAASAAAAAAAAAAAADDAAAABBBBAAAAAAAWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSDAAAAAAAAAAAAAAADDBBBBAAAAAAAWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSDAAAAAAAAAAAAAABBBAAAAAAAAWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSDAAAAAAAAAABBBBAAAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSDAAAAAAABBBAAAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSDAAABBBBAAAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSDBBBAAAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSDBCAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSDBCAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCBSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCBBBSSSBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCBBBBSSSBBBBK",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCBBBSSSSBBBBBBK.",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCBBBBSSSBBBBBBBBBK..",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCBBBSSSSBBBBBBBBBBKK...",
    "KSSSSBSSBCWWWWWWWWWWWWWWWWWWWCCCCCCCBBBBSSSBBBBBBBBBBBKKK.....",
    "KSSSSBSSBCWWWWWWWWWWWWWWWCCCCCCCCBBBSSSSBBBBBBBBBBKKKK........",
    "KSSSSBSSBCWWWWWWWWWWWWCCCCCCCBBBBSSSBBBBBBBBBBBKKK............",
    "KSSSSBSSBCWWWWWWWWCCCCCCCBBBBSSSSBBBBBBBBBBKKKK...............",
    "KSSSSBSSBCWWWWWCCCCCCCBBBSSSSBBBBBBBBBBBKKK...................",
    "KSSSSBSSBCWCCCCCCCBBBBSSSBBBBBBBBBBBKKKK......................",
    "KSSSSBSSBCCCCCCBBBSSSSBBBBBBBBBBBKKK..........................",
    "KSSSSBSSBCCBBBBSSSBBBBBBBBBBBKKKK.............................",
    "KSSSSBSSBBBSSSSBBBBBBBBBBKKKK.................................",
    ".KSSSBSSSSSBBBBBBBBBBBKKK.....................................",
    "..KSSBSSBBBBBBBBBBKKKK........................................",
    "...KSBBBBBBBBBBKKK............................................",
    "....KSBBBBBKKKK...............................................",
    ".....KKBKKK...................................................",
    ".......K......................................................"
  ] };
  const tab = { x: -3, y: -6, rows: [
    "............KKKKK....",
    ".........KKKbbbbbKK..",
    ".....KKKKbbbbbaaaaaK.",
    "...KKbbbbbbaaannnndaK",
    "..KbbbbaaaaWWnnnnndaK",
    ".KbbbaaWWWWnnndddddaK",
    ".KbbanWnnnnddddddddaK",
    "KbbbdnndddddddddddcaK",
    "KbbaddddddddddnccccaK",
    "KbbadddddddnnnnccccaK",
    "KbbadddnnnnnnncccccaK",
    "KbbacccnnnnccccccccaK",
    "KbbacccccccccccccccaK",
    "KbbaccccccccccccccbaK",
    "KbbaccccccccccbbbbccK",
    "KbbacccccccbbbccccccK",
    "KbbacccbbbbcccccccKK.",
    "KbbabbbcccccccKKKK...",
    "KbbacccccccKKK.......",
    "KbbccccKKKK..........",
    ".KbcKKK..............",
    "..KK................."
  ] };
  const sun = { x: -12, y: -12, rows: [
    "............K............",
    "...........KOK...........",
    "..........KOOOK..........",
    ".....K....KOOOK....K.....",
    "....KOK...KOOOK...KOK....",
    "...KOOOK..KKOKK..KOOOK...",
    "....KOOOKKYYYGGKKOOOK....",
    ".....KOKYYYYYYGGOKOK.....",
    "......KYFFFYYYYGGOK......",
    "......KYFFFYYYGGGOK......",
    "..KKKKGYYYYYYYGGGOOKKKK..",
    ".KOOOKGYYYYYYGGGGOOKOOOK.",
    "KOOOOOGYYYYYGGGGOOJOOOOOK",
    ".KOOOKGGGGGGGGGOOOJKOOOK.",
    "..KKKKGGGGGGGGOOOJJKKKK..",
    "......KOGGGGOOOOJJK......",
    "......KOOOOOOOOJJJK......",
    ".....KOKJOOOJJJJJKOK.....",
    "....KOOOKKJJJJJKKOOOK....",
    "...KOOOK..KKOKK..KOOOK...",
    "....KOK...KOOOK...KOK....",
    ".....K....KOOOK....K.....",
    "..........KOOOK..........",
    "...........KOK...........",
    "............K............"
  ] };
  const leaf = { x: -12, y: -12, rows: [
    "....................KK..",
    ".................KKKVVK.",
    "...............KKVVVVVK.",
    "............KKKVVVVLLVK.",
    "..........KKVVVVLLLLUVK.",
    "........KKVVUULLLLLUUVK.",
    "......KKVVULLLLLLVUUUVVK",
    ".....KVVVLLLVLLLVVVUUVVK",
    "....KVVULLLLVLLVVVUUUVVK",
    "....KVULLLLLVLVVVUUUUVVK",
    "...KVULLLLLLVVVVUUUUUVVK",
    "...KVULLLLLLVVVUUUUUUVVK",
    "..KVVULLLLLVVVUUUUUUUVK.",
    "..KVVULLLLVVVUUUUUUUVVK.",
    "..KVVLLLUVVVUUUUUUUUVVK.",
    "..KVVLLUVVVUUUUUUUUVVK..",
    "...KVLUVVVVVVVVUUUUVVK..",
    "...KVUVVVUUUUUUUUUVVK...",
    "...KVVVVUUUUUUUUVVVK....",
    "...KVVVUUUUVVVVVVKK.....",
    "..KVVVVVVVVVVKKKK.......",
    ".KVVVKKKKKKKK...........",
    "KVVVK...................",
    ".KVK....................",
    "..K....................."
  ] };
  const moon = { x: -12, y: -10, rows: [
    "......KK..............",
    ".....KYYK.............",
    "....KYYK..............",
    "...KYYYK..............",
    "..KYYYFFK.............",
    ".KGYYFYK..............",
    ".KYYYFYK..............",
    "KGYYFYYK..............",
    "KGYYYYYK..............",
    "KGYYYYYYK.............",
    "KGGYYYYYK.............",
    "KGGGGYYYGK............",
    "KGGGGGGGGGK...........",
    "KOGGGGGGGGGKK.......K.",
    ".KOGGGGGGGGGGKKKKKKKJK",
    ".KOOGGGGGGGOOOOOOJJJJK",
    "..KOOOOOOOOOOOOOJJJJK.",
    "...KOOOOOOOOOOJJJJJK..",
    "....KOOOOOOOJJJJJJK...",
    ".....KJJJJJJJJJJJK....",
    "......KKJJJJJJJKK.....",
    "........KKKKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 20, 1, 1);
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
    const t = frame % 72;
    const i=Math.floor(t/24), k=t%24;
    const x=3+i*17;
    paint(frameArt);
    paint(tab,x,Math.floor((x-28)*-.28)-3+(k<6?Math.round(3*(1-k/6)):0));
    line("c",x+1,13+Math.floor((x-28)*-.28),x+15,13+Math.floor((x+15-28)*-.28));
    const y=k<6?3-Math.round(k/2):0;
    paint([sun,leaf,moon][i],29,25+y);
    if(i===2&&k>=6)star(34,19,k%8<4?2:1,"O","G");
    return canvas;
  };
})();
return browsertabs_iso;
}
]);
