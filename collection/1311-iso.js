window.pixelBatch("1311-iso",[
function(){
const fireextinguisher_iso = (() => {
  // 消火器　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478", U: "#4db349",
    I: "#ffdf9e"
  };
  const cylinder = { x: -29, y: 2, rows: [
    "................KKKKKKK..............................",
    "..............KKBBBBBBBKKKKKKKKKK....................",
    "............KKBBSSSSSSSSSSCCAAACCKKK.................",
    "...........KBBSSBBBBBBBBCAAAAAAAAACBKKK..............",
    "..........KBSSBBBBBBBBBCAAAAAAAAAAACBBBKK............",
    ".........KBSBBBBBBBBBBBAAKKKKKKKKKAASBBBBKK..........",
    ".........KBSBBBBDDDDDDDAKREEEEEEERKABSSBBBBKK........",
    "........KBSBBBDDDKKKKKDKREEEEEEEEERKDBBSSBBBBK.......",
    "........KBSBBBDKK.....KEEEEEEEEEEEEEKDDBBSSBBBKK.....",
    ".......KBSBBBDK.......KEEEEEEEEEEEEMKKDDDBBSBBBBKK...",
    ".......KBSBBBDK.....KKREEEEEEEEEEEMMKKKKDDDBSSBBBBK..",
    "......KBSBBBDK....KKRRREEEEEEEEEEEMMEMMKKKDDBBSSBBBK.",
    "......KBBBBBDK...KRRRRPWEEEEEEEEEMMRREEMK.KKDDBBSBBK.",
    "......KBBBBBK...KRRRPPWWWEEEEEEEEMRRRREEMK..KDDDBBBDK",
    "......KBBBBBK..KRRRPWWWWWPPRRRRRRRRRRRREEMK..KKDDDDK.",
    "......KBBBBBK.KRRRPWWWWPPPPRRRRRRRRRRRRREEMK...KKDK..",
    ".....KKBBBBBK.KRRRPWWWPPPPRRRRRRRRRRRRRREEMK.....K...",
    "...KKSSSSSBDK.KRRPPPPPPPPRRRRRRRRRRRRRRREEMMK........",
    "..KSSSSSSSSSK.KRRPPPPPPRRRRRRRRRRRRREEEEEEMMK........",
    "..KSSSSSSSSSDKKRRRPPPPRRRRRRRRRRRRRREEEEEEMMK........",
    "..KSSSSSSSSSDKKERRPWWPRRRRRRRRRRRRRREEEEEEMMK........",
    "..KBBSSSSSDDDKKEERPWWPRRRRRRRRRRRRRREEEEEEMMK........",
    "..KBBSSSBBDDDKKRERPWWPRRRRRRRRRRRRRREEEEEMMMK........",
    "..KDBSSSBBDDDKKRMRPWWPRRRRRRRRRRRRRREEEEMMMMK........",
    "..KDBSBBDDDDDKKRRRPWWPRRRRRRRRRRRRRREEEEMMMMK........",
    "..KDBSBBDDDDDKKRRRPWWPRRRRRRRRRRRRRREEEEMMMMK........",
    "..KDSBBBDDDDDKKRRRPWWPRRRRRRRRRRRRRREEEREMMMK........",
    "..KDSBBBDDDDDKKRRRPWWPRRRRRRRRRRRRRREEEREMMMK........",
    "..KBSBBBDDDDDKKRRRPPPPRRRRRRRRRRRRRREEEREMMMK........",
    ".KDBSBBBDDDDDDKRRRPPPPRRRRRRRRRRRRRREEEREMMMK........",
    ".KDBSBBBDDDDDDKRRRPIIPRRRRRRRRRRRRRREEEREMMMK........",
    ".KDBSBBBDDDDDDKRRRPIIPRRRRRRRRRRRRRREEEREMMMK........",
    ".KDSBBBDDDDDDDKRRRPIIPRRRRRRRRRRRRRREEEREMMMK........",
    ".KBSBBBDDDDDDDKRRRPPPPRRRRRRRRRRRRRREEEREMMMK........",
    ".KBSDDBBBDDDDDKRRRPPPPRRRRRRRRRRRRRREEEREMMMK........",
    "KDBBBBBBBBBBBDKRRRPPPPRRRRRRRRRRRRRREEEREMMMK........",
    "KBBBBBBBBBBBBBKRRRPPPPRRRRRRRRRRRRRREEEREMMMK........",
    "KBBBKKKKKKKBBBKRRRPPPPRRRRRRRRRRRRRREEEREMMMK........",
    "KBBKKKKKKKKKDDKRRRPPPPRRRRRRRRRRRRRREEEEEMMMK........",
    "KBBBKKKKKKKDDDKRRRPPPPRRRRRRRRRRRRRREEEEEMMMK........",
    ".KKKBBBBBBBKKKKRRRPPPPRRRRRRRRRRRRRREEEEEMMMK........",
    "....KKKKKKK...KRRRRRRRRRRRRRRRRRRRRREEEEEMMMK........",
    "..............KRRRRPRRRRRRRRRRRRRRRREEEEEEMMK........",
    "..............KRRRRRPPRRRRRRRRRRRRRREEEEEEMMK........",
    "..............KERRRRRRPPRRRRRRRRRRRRRRREEEMMK........",
    "..............KEERRRRRRRPPPRRRRRRRRRRRREEEMMK........",
    "..............KBERRRRRRRRRRRRRRRRRRRRRREEMMDK........",
    "..............KBBRRRRRRRRRRRRRRRRRRRRRMMMMDDK........",
    "..............KDBSRRRRRRRRRRRRRRRREEEEMMMDDDK........",
    "..............KDDSSSSRRRRRRRRRRRRREEEESDDDDDK........",
    "...............KDBSSSSSSSRRRRRRRRRSBBBBDDDDK.........",
    "................KBBBSSSSSSSSSSSSSSBBBBBDDDK..........",
    ".................KBBBBBBSSSSSSSSSSBDDDDDDK...........",
    "..................KKBBBBBBBBBBBBBBDDDDDKK............",
    "....................KKKKBBBBBBBBBBDKKKK..............",
    "........................KKKKKKKKKKK.................."
  ] };
  const lever = { x: -3, y: -6, rows: [
    ".................KKKKK......",
    ".............KKKKDDDDDKKKKK.",
    ".........KKKKDDDSSSSSSSBBBDK",
    ".......KKDDDDDSSBBBBBBBBBBDK",
    ".....KKDDDDBSSBBBBBBBBBBBBDK",
    "...KKDDDBSSSBBBBDDDDDDDDDDDK",
    ".KKDDDBSSBBBBBDDDDDDDDDDDDDK",
    "KDDDBSSBBBBBDDDDDDDDDDDDDDDK",
    "KDDDDBBBBDDDDDDDDKKKKKKKKKK.",
    ".KDDDBBDDDDDDDKKK...........",
    ".KDDDDDDDDDDKK..............",
    "..KDDDDDDKKK................",
    "..KDDDKKK...................",
    "...KKK......................"
  ] };
  const gauge = { x: -14, y: -4, rows: [
    "......KKKKKKK.......",
    ".....KSSSSSSSK......",
    "....KSSCCCCCSSK.....",
    "...KSCCCCCCCCCSK....",
    "..KSCCCCUUUUWCCSK...",
    ".KSSCCWUUUUUUWWSSK..",
    ".KSCCWRRUUUURRWWSDK.",
    ".KSCCRRRRRRRRRRWSDK.",
    "KBSCRRRWWWWWWRRRSBDK",
    "KBSCCRWWWWWWWWRWSBDK",
    "KBSCCWWWWWWWWWWWSBDK",
    ".KSSCWWWWWWWWWWWSDDK",
    ".KBSCWWWWWWWWWWWBDDK",
    ".KBBSCWWWWWWWWWBBDK.",
    "..KBBSSCWWWWWSBBDDK.",
    "...KBBSSSSSSSBBDDK..",
    "....KBBBBBBBBBDDK...",
    ".....KDDBBBDDDDK....",
    "......KKDDDDDKK.....",
    "........KKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 14, 1, 1);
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
    paint(cylinder);
    const press=pulse(t,6,13,20,32);
    turn(lever,0,5,Math.round(4*press)*3.5,0,0,true);
    paint(gauge);
    const a=-1.4-press*.85;
    stroke(-4,6,-4+Math.round(5*Math.cos(a)),6+Math.round(5*Math.sin(a)),1,"K");
    disc("D",-4,6,1);
    return canvas;
  };
})();
return fireextinguisher_iso;
},
function(){
const walloutlet_iso = (() => {
  // コンセント　62コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa"
  };
  const shell = { x: -25, y: -7, rows: [
    ".................................KKKKKK.......",
    ".............................KKKKAAAAAAKK.....",
    ".........................KKKKAAAAAAAAAAAAKK...",
    ".....................KKKKAAAAAAAAAAAAACCCCCK..",
    ".................KKKKAAAAAAAAAAAAACCCCWWWWWCK.",
    ".............KKKKAAAAAAAAAAAAACCCCWWWWWWWWAACK",
    ".........KKKKAAAAAAAAAAAAACCCCWWWWWWWWCCCAAACK",
    ".....KKKKAAAAAAAAAAAAACCCCWWWWWWWWCCCCCCCAAACK",
    "....KAAAAAAAAAAAAACCCCWWWWWWWWCCCCCCCCCCCAAACK",
    "...KBBBAAAAAAACCCCWWWWWWWWCCCCCCCCBBCCCCCAAACK",
    "..KBBBSSSACCCCWWWWWWWWCCCCCCCCBBBBSSSSCCCAAACK",
    ".KBBBSSSSCWWWWWWWWCCCCCCCCBBBBSSSSWCSSBCCAAACK",
    "KBBBSSSSCWWWWWCCCCCCCCBBBBSSSSWWWWWCAABCCAAACK",
    "KBBSSSSCWWCCCCCCCCBBBBSSSSWWWWWWWWWWAABCCAAACK",
    "KBBSSSCWWWCCCCCBBBSSSSWWWWWWWWSSSWWWAABCCAAACK",
    "KBBSSSCWWWCCCCSSSSWWWWWWWWWWSSKDSWWWAABCCAAACK",
    "KBBSSSCWWWCCCSCCWWWWWWSWWWWWSKKDSWWWAABCCAAACK",
    "KBBSCSCWWWCCCSCCWWSSSSSWWWWWSKKDSWWWAABCCAAACK",
    "KBBSCSCWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAACK",
    "KBBSCSCWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAACK",
    "KBBSCSCWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAACK",
    "KBBSCSCWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAACK",
    "KBBSCSCWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAACK",
    "KBBSCSCWWWCCAAWWWWSKKDSWWWWWSKDDSWWCAABCCAAACK",
    "KBBSCSCWWWCCAAWWWWSKKDSWWWWWSDCCWWCCCABCCAAACK",
    "KBBSCSCWWWCCAAWWWWSKKDSWWWWWWCCCCCCCSSCCCAAACK",
    "KBBSCSCWWWCCAAWWWWSDDDWWWWCCCCCCCCASSSCCCAAACK",
    "KBBSCSCWWWCCAAWWWWWCCCCCCCCCCCAAAASSCCCCCAAASK",
    "KBBSCSCWWWCCAACCWWCCCCCCCCAAAASSSSSCCCCCCAAASK",
    "KBBSCSCWWWCCAACCCCCCCCAAAASSSSSSSSCCCCCCCAAASK",
    "KBBSCSCWWWCCACCCCCAAAASSSSSSSSCCCCBBCCCCCAAASK",
    "KBBSCSCWWWCCBSSAAASSSSSSSSCCCCBBBBSSSSCCCAAASK",
    "KBBSCSCWWWCCCSCSSSSSSSCCCCBBBBSSSSWCSSBCCAAASK",
    "KBBSCSCWWWCCCCCCSSCCCCBBBBSSSSWWWWWCAABCCAAASK",
    "KBBSCSCWWWCCCCCCCCBBBBSSSSWWWWWWWWWWAABCCAAASK",
    "KBBSCSCWWWCCCCCBBBSSSSWWWWWWWWSSSWWWAABCCAAASK",
    "KBBSCSSWWWCCCCSSSSWWWWWWWWWWSSKDSWWWAABCCAAASK",
    "KBBSCSSWWWCCCSCCWWWWWWSWWWWWSKKDSWWWAABCCAAASK",
    "KBBSCSSWWWCCCSCCWWSSSSSWWWWWSKKDSWWWAABCCAAASK",
    "KBBSCSSWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAASK",
    "KBBSCSSWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAASK",
    "KBBSCSSWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAASK",
    "KBBSCSSWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAASK",
    "KBBSCSSWWWCCAAWWWWSKKDSWWWWWSKKDSWWWAABCCAAASK",
    "KBBSCSSWWWCCAAWWWWSKKDSWWWWWSKDDSWWCAABCCAAASK",
    "KBBSCSSWWWCCAAWWWWSKKDSWWWWWSDCCWWCCCABCCAAASK",
    "KBBSCSSWWWCCAAWWWWSKKDSWWWWWWCCCCCCCSSCCCAAASK",
    "KBBSCSSWWWCCAAWWWWSDDDWWWWCCCCCCCCASSSCCCAAASK",
    "KBBSCSSWWWCCAAWWWWWCCCCCCCCCCCAAAASSCCCCCAAASK",
    "KBBSCSSWWWCCAACCWWCCCCCCCCAAAASSSSSCCCCCCAAASK",
    "KBBSCSSWWWCCAACCCCCCCCAAAASSSSSSSSCCCCAAAAASK.",
    "KBBSCSSWWWCCACCCCCAAAASSSSSSSSCCCCAAAAAAAASK..",
    "KBBSCSSWWWCCBSSAAASSSSSSSSCCCCAAAAAAAAAAAAK...",
    "KBBSCSSWWWCCCSCSSSSSSSCCCCAAAAAAAAAAAASSSSK...",
    "KBBSCSSWWWCCCCCCSSCCCCAAAAAAAAAAAASSSSKKKK....",
    "KBBSCSSWWWCCCCCCCCAAAAAAAAAAAASSSSKKKK........",
    "KBBSCSSWWWCCCCAAAAAAAAAAAASSSSKKKK............",
    ".KBSSSSWWWAAAAAAAAAAAASSSSKKKK................",
    "..KBSSSAAAAAAAAAAASSSSKKKK....................",
    "...KBSSSAAAAAASSSSKKKK........................",
    "....KKSSSASSSSKKKK............................",
    "......KKSSKKKK................................",
    "........KK...................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 15, 1, 1);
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
    const t = frame % 62;
    paint(shell);
    const level=Math.floor(t*1.28)-10;
    each(shell,(x,y,c)=>{
      const v=y+Math.round(.012*(x+4)**2)-level;
      if(v>=0&&v<6&&(c==="A"||c==="C"||c==="S")){
        dot(x,y,c==="S"?"A":c==="A"?"C":"W");
      }
    });
    return canvas;
  };
})();
return walloutlet_iso;
},
function(){
const lightswitch_iso = (() => {
  // 照明スイッチ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa", V: "#0a4533",
    N: "#0b753c", L: "#80f36b", X: "#31d65c", z: "#c7ffdf"
  };
  const surround = { x: -26, y: -8, rows: [
    "....................................KKK.........",
    "................................KKKKAAAKK.......",
    ".............................KKKAAAAAAAAAKK.....",
    ".........................KKKKAAAAAAAAAAAASSKK...",
    "......................KKKAAAAAAAAAAAASSSSWSAAK..",
    "..................KKKKAAAAAAAAAAAASSSWWWWWAAAAK.",
    "..............KKKKAAAAAAAAAAAASSSSWWWWWWWWAAAAK.",
    "...........KKKAAAAAAAAAAAAASSSWWWWWWWWWWWWCCAASK",
    ".......KKKKAAAAAAAAAAAASSSSWWWWWWWWWWWWWWCCCAASK",
    ".....KKAAAAAAAAAAAASSSSWWWWWWWWWWWWWWSSSSCCCAASK",
    "....KAAAAAAAAAAASSSWWWWWWWWWWWWWWWSSSSSSSBCCAASK",
    "....KAAAAAAASSSSWWWWWWWWWWWWWWSSSSSSSDDDDBCCAASK",
    "...KAAAAAASSWWWWWWWWWWWWWWWSSSSSSSDDDDDDDBCCAASK",
    "..KAAAAAAAWWWWWWWWWWWWWSSSSSSSDDDDDDDDDDDBCCAASK",
    ".KAAAAAAAAWWWWWWWWWSSSSSSSSDDDDDDDDDDDDDDBCCAASK",
    ".KAAAAAAAWWWWWWWSSSSSSSDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSAAAAACWWSSSSSSSDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSACWWCCSSSSDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBCCAASK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCCCASSK",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDDDDSSSSCCCSAK.",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDDDDDSSSSSSSAAASK..",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDDDDSSSSSSSCCCCAAAAK..",
    "KBSSSSSWWWCBDDDDDDDDDDDDDDDSSSSSSSCCCAAAAAASK...",
    "KBSSSSSWWWCBDDDDDDDDDDDSSSSSSSCCCCAAAAAAASSK....",
    "KBSSSSSWWWCBDDDDDDDSSSSSSSSCCCAAAAAAASSSSSSK....",
    "KBSSSSSWWWCBDDDDSSSSSSSCCCCAAAAAAASSSSSSSKK.....",
    "KBSSSSSWWCCBSSSSSSSCCCCAAAAAAASSSSSSSKKKK.......",
    "KBSSSSSCCCCCSSSSCCCAAAAAAAASSSSSSSKKK...........",
    ".KBSSSSCCCCCCCCCAAAAAAASSSSSSSKKKK..............",
    "..KBSSSCCAACAAAAAAASSSSSSSSKKK..................",
    "..KBSSSAAAAAAAAASSSSSSSKKKK.....................",
    "...KKSSSASSASSSSSSSKKKK.........................",
    ".....KKSASSSSSSSKKK.............................",
    ".......KKSSSKKKK................................",
    ".........KKK...................................."
  ] };
  const paddle = { x: -14, y: 6, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCK.",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWSSSSSSSSSSSWWWWWWCBK",
    "KBWWWWWWWDDDDDDDDDDDWWWWWWCBK",
    "KBWWWWWWWDDDDDDDDDDDWWWWWWCBK",
    "KBWWWWWWWDDDDDDDDDDDWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBWWCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBWWCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBWWCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBWWCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBWWCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBWWCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBWWCCCCCCCCCCCCCCCCCCCCCACBK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCACBK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAABK",
    ".KSSSSSSSSSSSSSSSSSSSSSSSSSK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 16, 1, 1);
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
    const on=pulse(t,10,14,34,38);
    paint(surround);
    const offset=Math.round(2*on);
    const slope=x=>Math.ceil(x*.28);
    for(let x=-11;x<=11;x++){
      for(let k=0;k<offset;k++)dot(x,6+k-slope(x),"S");
      for(let k=0;k<2-offset;k++)dot(x,42+k-slope(x),"S");
    }
    each(paddle,(x,y,c)=>{
      const color=on>.5&&Math.abs(x)<11?(y>=29&&y<=37?"W":y<12&&y>=8?"C":c):c;
      dot(x,y+offset-slope(x),color);
    });
    const active=on>.5;
    for(let x=-4;x<=4;x++){
      const y=12+offset-slope(x);
      dot(x,y,active?(x<0&&x>-4?"W":"L"):"V");
      dot(x,y+1,active?"X":"N");
      if(active){dot(x,y+2,"N");dot(x,y+3,"z");}
    }
    if(active)for(let x=-8;x<8;x++)dot(x,36+offset-slope(x),"W");
    return canvas;
  };
})();
return lightswitch_iso;
},
function(){
const washbasin_iso = (() => {
  // 洗面台　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa", R: "#f43c49",
    c: "#336ad7", d: "#6f9fff", n: "#9cdbff"
  };
  const sink = { x: -30, y: -20, rows: [
    "....................................KKKKK....................",
    "...................................KWWcccK...................",
    "..........................KKKKKK..KcccccccK..................",
    "....................KKKKKKCCCCCCKKKAcccccAK..................",
    "..................KKCWWWWWWWWWWCCCKAAAAAAAK..................",
    "................KKCWWWWWWWWWWWWWWWKAAAAASBK..................",
    "..............KKCWWWWWWWWWWWWWWWWWKAAAAASBK..................",
    "........KKKKKKCWWWWWWWWWWWWWWWWWWWKAAAAASBKKKK...............",
    ".......KWWRRRKWWWWWWWWWWWWWWWWWWWWKBSSSSBDKWWWKKK............",
    "......KRRRRRRRKWWWWWWWWWWWWWWWWWWWKBSSSSBDKWWWWWWKK..........",
    "......KARRRRRAKWWWWWWWWWWWBBBBBBBBBKKKKKKKWWWWWWWWWK.........",
    ".....KKAAAAAAAKWWWWWWBBBBBBBBBBBBBBBBBBBBBWWWWWWWWWWKK.......",
    "....KWKAAAAASBKWWWBBBBBBSSSSSSSSSSSSSSSBBBBBBWWWWWWWWWK......",
    "...KWWKAAAAASBKBBBBSSSSSSSSSSSSSSSSSSSSSSSSSBBBBWWWWWWWK.....",
    "..KWWWKAAAAASBKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBWWWWWWK....",
    ".KWWWWKBSSSSBDKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBWWWWWWK...",
    ".KWWWWKBSSSSBDKSSSSSSSAAAAAAAAAAAAAAAAAAASSSSSSSSSBBWWWWWCK..",
    "KCCWWWWKKKKKKKSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSBBWWWWWCK.",
    "KWWCWWWWWBBSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSBBWWWWCK.",
    "KWWWWCWWWBSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSBWWWWCCK",
    "KWWWWWWWWSSSAAAAAAAAAAAAAACCCCCCCCCCCCCAAAAAAAAAAAASSSWWWWCCK",
    "KWWWWWWWWSSAAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASSWWWWCCK",
    "KWWWWWWWWSAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASWWWWCCK",
    "KWWWWWWWWSAAAAAACCCCCCCCCCWWWWAWAAAWWWWCCCCCCCCCCAAAASWWWWCCK",
    ".KWWWWWWWSAAAAACCCCCCCWWWWWWAWWDDDAAAWWWWWWCCCCCCCAAASWWWCCK.",
    ".KWWWWWWWWAAAACCCCCCWWWWWWWWAADDDDDAAWWWWWWWWCCCCCCAAWWWWCCK.",
    "..KWWWWWWWAAAACCCCCWWWWWWWWWAAADDDAAAWWWWWWWWWCCCCCAAWWWCCK..",
    "..KSWWWWWWWAAACCCCCWWWWWWWWWBBAAAAABBWWWWWWWWWCCCCCAWWWCCSK..",
    "...KSWWWWWWWAAACCCCWWWWWWWWWWBBBBBBBWWWWWWWWWWCCCCAWWWCCSK...",
    "...KSSCWWWWWWAAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAWWCCCSBK...",
    "....KSSCWWWWWWWAAACCCCWWWWWWWWWWWWWWWWWWWWWCCCCAWWWCCCSBK....",
    "....KSSSSCWWWWWWWWAAACCCCCWWWWWWWWWWWWWCCCCCAWWWWCCCSSBBK....",
    ".....KSSSSSCCWWWWWWWWWAAAACCCCCCCCCCCCCAAWWWWWCCCCSSSBBK.....",
    "......KSAASSSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSSSSSBK......",
    "......KSSAAASSSSCCCCWWWWWWWWWWWWWWWWWWWCCCCCCSSSSSSSBBK......",
    ".......KSAAAAWWSSSSSCCCCCCCCCCCCCCCCCCCCCSSSSSAASSSSBK.......",
    "........KSAAAWWWWWSSSSSSSSSSCCCCCCCCSSSSSSSAAAAASSSBK........",
    ".........KSAAAWWWWWWWWWWSSSSSSSSSSSSSCCCCCCAAAASSSBK.........",
    "..........KSAAWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAASSBK..........",
    "...........KSAAWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAASSBK...........",
    "............KBAAWWWWWWWWWWWWWWWWWCCCCCCCCCAAASSBK............",
    ".............KBBAWWWWWWWWWWWWWWWWCCCCCCCCAAASBBK.............",
    "..............KBBBWWWWWWWWWWWWWWWCCCCCCCCAABBBK..............",
    "...............KKBBSSSWWWWWWWWWWWCCCCCCSSSBBKK...............",
    ".................KKBBBSSAAAAAAAAAAAAASSBBBKK.................",
    "...................KKKBBBBBBAAAAABBBBBBKKK...................",
    ".....................KSSAWWWWCCCAAAASSSK.....................",
    ".....................KSSAWWWWCCCAAAASSSK.....................",
    ".....................KSSAWWWWCCCAAAASSSK.....................",
    ".....................KSSAWWWWCCCAAAASSSK.....................",
    "...................KKSSSAWWWWCCCAAAASSSSKK...................",
    "..................KCCSSAAWWWWCCCAAAASSSSCCK..................",
    "..................KCSSSAAWWWWCCCAAAASSSSSCK..................",
    "..................KSSSSAAWWWWCCCAAAASSSSSSK..................",
    "..................KSSSAAAWWWWCCCAAAASSSSSSK..................",
    "..................KSSSAAWWWWWCCCAAAAASSSSSK..................",
    "..................KASAAAWWWWCCCCCAAAASSSSBK..................",
    "..................KAWWAAWWWWCCCCCAAAASSSSBK..................",
    "..................KSSWWWWWWWCCCCCAAAAASSBBK..................",
    "..................KSSAWWWWWWWWWWWWAAAASBBBK..................",
    "...................KKAAAAAWWWWWWWWASSSBBKK...................",
    ".....................KAAAAAAAAAAAASSSSBK.....................",
    "......................KKKKAAAAAAAASKKKK......................",
    "..........................KKKKKKKKK.........................."
  ] };
  const tap = { x: -12, y: -21, rows: [
    ".....KKK...........",
    "....KBBBKK.........",
    "...KSAWBBBKK.......",
    ".KKSWWAWWBBBKK.....",
    "KWSWSSSSAWWBBBK....",
    "KASSSSSSSSAWWBBK...",
    "KDSSSBBSSSSSAWBBK..",
    "KADBBBDDBSSSASBBK..",
    "KADDDDDDDDBSSASBBK.",
    "KAAADASBKDDCAAAAACK",
    "KAAAAASBKKKAAAAAAAK",
    "KAAAAASBK.KAAAAAAAK",
    "KSSAAABDK.KAAAAASBK",
    "KSSSSSBDK.KADDDDDBK",
    ".KKSSSKK..KSDDDDDDK",
    "...KKK....KSDDDDDDK",
    "...........KKKKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 29, 1, 1);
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
    paint(sink);
    const flow=pulse(t,6,12,32,37);
    for(let layer=0;layer<3;layer++){
      const u=t-11-10*layer;
      if(u<0||u>16)continue;
      const width=2+Math.round(u*.7),height=1+Math.floor(u/7);
      for(let dx=-width;dx<=width;dx++){
        const h=Math.round(Math.sqrt(1-(dx/width)**2)*height);
        if(u<13||Math.abs(dx)>width/2){
          dot(2+dx,5+h,u<10?"d":"W");
          dot(2+dx,5-h,u<10?"n":"W");
        }
      }
    }
    if(flow>0){
      const len=Math.round(12*flow);
      for(let j=0;j<len;j++){
        const y=(t<32?-6:6-len)+j;
        line("d",1,y,3,y);
        dot(2,y,(t-y)%3?"W":"n");
      }
    }
    paint(tap);
    return canvas;
  };
})();
return washbasin_iso;
},
function(){
const curtains_iso = (() => {
  // カーテン　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", C: "#deefff",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", H: "#733828",
    b: "#1959be", a: "#143478", c: "#1f91f4", d: "#5dcaff",
    J: "#aa5128", n: "#abefff"
  };
  const rail = { x: -5, y: -4, rows: [
    "...KKK.....................................................KKK...",
    "..KYYGK...................................................KYYGK..",
    ".KYYYGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKYYYGGK.",
    "KGWWYGGJBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBGWWYGGJK",
    "KYWWYGGJWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCYWWYGGJK",
    "KGGGGGGJCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCGGGGGGJK",
    "KGGGGGJHBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBGGGGGJHK",
    "KGGGGGJHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGGGGJHK",
    ".KJJJJHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJJJHK.",
    "..KHHHK...................................................KHHHK..",
    "...KKK.....................................................KKK..."
  ] };
  const left = { x: 0, y: -2, rows: [
    ".....GGG.....GGG.....GGG....",
    "....JYYGJ...JYYGJ...JYYGJ...",
    "....JYGGJ...JYGGJ...JYGGJ...",
    "....JYGGJ...JYGGJ...JYGGJ...",
    "....JYGGJ...JYGGJ...JYGGJ...",
    "....JYGGJ...JYGGJ...JYGGJ...",
    "..bbJGGGJbbbJGGGJbbbJGGGJbba",
    "..dddJJJccdddJJJcccddJJJccca",
    "..ddddccccddddcccccddddcccca",
    "..cnnbbaabcnncbaaabcnncbaaba",
    "..cnnbbaabcnncbaaabcnncbaaba",
    "..cnnbaaabcnncbaaabcnncbaaba",
    "..cnnbaaabcnncbaaabcnncbaaba",
    "..cnnbaaabcnncbaaabcnncbaaba",
    "..cncbaaabcnncbaaabcnncbaaba",
    "..cdcbaaabcddcbaaabcddcbaaba",
    "..cdcbaaabcddcbaaabcddcbaaba",
    "..cdcbaaabcddcbaaabcddcbaaba",
    "..cdcbaaabcddcbaaabcddcbaaba",
    ".cdcbbaaabcdcbbaaabcdcbbaaba",
    ".cdcbbaaabcdcbbaaabcdcbbaaba",
    ".cdcbbaaabcdcbbaaabcdcbbaaba",
    ".cdcbbaaabcdcbbaaabcdcbbaaba",
    ".cdcbbaaabcdcbbaaabcdcbbaaba",
    ".cdcbbaaabcdcbbaaabcdcbbaaba",
    ".cdcbaaaabcdcbaaaabcdcbaaaba",
    ".cdcbaaaabcdcbaaaabcdcbaaaba",
    ".cdcbaaaabcdcbaaaabcdcbaaaba",
    ".cdcbaaaabcdcbaaaabcdcbaaaba",
    ".cdcbaaaabcdcbaaaabcdcbaaaba",
    ".cdcbaaaabcdcbaaaabcdcbaaaba",
    ".cdcbaaaabcdcbaaaabcdcbaaaba",
    ".cdcbaaaabcdcbaaaabcdcbaaaba",
    ".cccbaaaabcccbaaaabcccbaaaba",
    ".cccbaaaabcccbaaaabcccbaaaba",
    ".cccbaaaabcccbaaaabcccbaaaba",
    ".cccbaaaabcccbaaaabcccbaaaba",
    ".cccbaaaabcccbaaaabcccbaaaba",
    "cccbbaaabbcccbaaaabcccbaaaba",
    "cccbbaaabbcccbaaaabcccbaaaba",
    "cccbbaaabbcccbaaaabcccbaaaba",
    "cccbbaaabbcccbaaaabcccbaaaba",
    "cccbbaaabbcccbaaaabcccbaaaba",
    "cccbbaaabbcccbaaaabcccbaaaba",
    "cccbbaaabbcccbaaaabcccbaaaba",
    "cccbbaaaabcccbaaaabcccbaaaba",
    "bccbbaaaabcccbaaaabcccbaaaba",
    "bccbbaaaabcccbaaaabcccbaaaba",
    "bccbbaaaabcccbaaaabcccbaaaba",
    "bccbbaaaabcccbaaaabcccbaaaba",
    "bccbaaaaabcccaaaaabcccbaaaba",
    "bccba..aabccba..aabccca...ba",
    "bcba....abccb....aaccba....a",
    "bba......abba.....abba.....a",
    "aa.......aaa.......aa......."
  ] };
  const right = { x: 27, y: -2, rows: [
    "....GGG.....GGG.....GGG.....",
    "...JYYGJ...JYYGJ...JYYGJ....",
    "...JYGGJ...JYGGJ...JYGGJ....",
    "...JYGGJ...JYGGJ...JYGGJ....",
    "...JYGGJ...JYGGJ...JYGGJ....",
    "...JYGGJ...JYGGJ...JYGGJ....",
    "abbJGGGJbbbJGGGJbbbJGGGJbb..",
    "acccJJJddcccJJJdddccJJJddd..",
    "accccddddcccccddddccccdddd..",
    "abaabcnncbaaabcnncbaabbnnn..",
    "abaabcnncbaaabcnncbaaabnnn..",
    "abaabcnncbaaabcnncbaaabnnn..",
    "abaabcnncbaaabcnncbaaabnnn..",
    "abaabcnncbaaabcnncbaaabnnn..",
    "abaabcnncbaaabcnncbaaabnnn..",
    "abaabcddcbaaabcddcbaaabddd..",
    "abaabcddcbaaabcddcbaaabddd..",
    "abaabcddcbaaabcddcbaaabddd..",
    "abaabcddcbaaabcddcbaaabddd..",
    "abaabbddcbaaabbddcbaaabbddc.",
    "abaabbddcbaaabbddcbaaabbddc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcdcbaaaabcdcbaaaabcdc.",
    "abaaabcccbaaaabcccbaaaabccc.",
    "abaaabcccbaaaabcccbbaaabbccc",
    "abaaabcccbaaaabcccbbaaabbccc",
    "abaaabcccbaaaabcccbbaaabbccc",
    "abaaabcccbaaaabcccbbaaabbccc",
    "abaaabcccbaaaabcccbbaaabbccc",
    "abaaabcccbaaaabcccbbaaabbccc",
    "abaaabcccbaaaabcccbaaaabbccc",
    "abaaabcccbaaaabcccbaaaabbccc",
    "abaaabcccbaaaabcccbaaaabbccc",
    "abaaabcccbaaaabcccbaaaabbccb",
    "abaaabcccbaaaabcccbaaaabbccb",
    "abaaabcccbaaaabcccbaaaabbccb",
    "abaaabcccbaaaaacccbaaaaabccb",
    "ab...acccbaa..acccbaa..abccb",
    "a....abccaa....bccba....abcb",
    "a.....abba.....abba......abb",
    ".......aa.......aaa.......aa"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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
    const t = frame % 72;
    paint(rail);
    const slide=pulse(t,4,27,37,63);
    for(const side of [-1,1]){
      const panel=side<0?left:right,outer=side<0?0:54;
      for(const edge of [true,false])panel.rows.forEach((row,j)=>{
        const y=panel.y+j;
        const fold=Math.max(0,(y-7)/44);
        const lag=pulse(t-fold*6,4,27,37,63);
        const pull=Math.round(5*slide+fold*(5*lag+1.4*Math.sin(t*Math.PI/12)*lag));
        for(let i=0;i<row.length;i++){
          const x=panel.x+i;
          const dx=Math.round(pull*Math.abs(x-outer)/27);
          if(row[i]===".")continue;
          if(edge)disc("K",x+side*dx,y,1);
          else dot(x+side*dx,y,row[i]);
        }
      });
    }
    return canvas;
  };
})();
return curtains_iso;
},
function(){
const chandelier_iso = (() => {
  // シャンデリア　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", S: "#6888b9", A: "#acbfe0", C: "#dbf1ff",
    W: "#fffef9", G: "#ffbd19", Y: "#ffeb67", O: "#db7510",
    H: "#78311a", X: "#24cab9", T: "#ef9516", F: "#fff8cd",
    J: "#b44b15"
  };
  const brass = { x: -30, y: -4, rows: [
    "............................KKKK.............................",
    "...........................KGGGJK............................",
    "..........................KGYYYYJK...........................",
    "..........................KYGKKKJJK..........................",
    ".........................KGGGK.KGJK..........................",
    ".........................KGGK...KJJK.........................",
    ".........................KGGK...KJJK.........................",
    ".........................KJGK...KJJK.........................",
    "..........................KGGKKKJJK..........................",
    "..........................KJGJTJJJK..........................",
    "...........................KJJTJJK...........................",
    "............................KJTJK............................",
    "..........................KKYYYYYKK..........................",
    ".........................KYGGGGGGGYK.........................",
    "........................KGGGGGGGGGGGK........................",
    "........................KOGGGGGGGGGHK........................",
    "........................KJGGYYYGGOJHK........................",
    "....KKKKK...............KJYYYYYYGGOHK...............KKKKK....",
    "..KKYYGYYKK.............KYYWWYYYGGOOK.............KKYYGYYKK..",
    ".KGYYYYWWWGK...........KGYYWWYYYGGOOJK...........KGWWWYYYYGK.",
    "KGYYYYYYYYYGK..........KGYYYYYYGGGOOJK..........KGYYYYYYYYYGK",
    "KHGYYYYYYYGJK..........KGYYYYYGGGGOOJK..........KJGYYYYYYYGHK",
    "KHHJGGGGGOOJK..........KGGGGGGGGGOOJJK..........KJOOGGGGGJHHK",
    ".KHJGJJJGOOK...........KGGGGGGGGOOOJHK...........KOOGJJJGJHK.",
    "..KKJJJJJKK............KOGGGGOJJOOJJHK............KKJJJJJKK..",
    "...KJJJJJK.............KJOOOOOOJHJJHHK.............KJJJJJK...",
    "...KHJJJJK.....KKKKK....KJOOOOOJHJHHK....KKKKK.....KJJJJHK...",
    "...KHJJJJK...KKYYGYYKK...KKKKYGGKKKK...KKYYGYYKK...KJJJJHK...",
    "...KHJGGYK..KGYYYYWWWGKKKKJYYWYGGOJKKKKGWWWYYYYGK..KYGGJHK...",
    "...KHJJGYGKKGYYYYYYYYYGKGGYWWYYGGOOGGKGYYYYYYYYYGKKGYGJJHK...",
    "...KHHJGGYKKHGYYYYYYYGJKGGYYYYYGGOOHGKJGYYYYYYYGHKKYGGJHHK...",
    "....KHJJGYYKHHJGGGGGOOJKGGGGGGGGOOJHGKJOOGGGGGJHHKYYGJJHK....",
    "....KHHJJGGGKHJGJJJGOOKHHOGGGGGOOJJHHHKOOGJJJGJHKGGGJJHHK....",
    ".....KHHJJGGGKKJJJJJKKHHHHOOOOOOJJHHHHHKKJJJJJKKGGGJJHHK.....",
    "......KHHHHJJGKJJJJJKHHKKKKJJJJJHHKKKKHHKJJJJJKGJJHHHHK......",
    ".......KHHHHHHKHJJJJKKK....KKKKKKK....KKKJJJJHKHHHHHHK.......",
    "........KKKHHHKHJJJJK.....KKYYGYYKK.....KJJJJHKHHHKKK........",
    "...........KKKKHJGGYK....KGWWWYYYYGK....KYGGJHKKKK...........",
    "..............KHJJGGYK..KGYYYYYYYYYGK..KYGGJJHK..............",
    "..............KHHJGGYGKKKJGYYYYYYYGHKKKGYGGJHHK..............",
    "...............KHJJGGYYGKJOOGGGGGJHHKGYYGGJJHK...............",
    "...............KHHJJGGGYKYOOGJJJGJHOKYGGGJJHHK...............",
    "................KHHHJJGKYYYWJJJJJGOOJKGJJHHHK................",
    ".................KHHHHJKGYYWJJJJJGOOJKJHHHHK.................",
    "..................KKHHKOGGGGJJJJHOOJJHKHHKK..................",
    "....................KKHKGGGGJJJJHOOJHKHKK....................",
    "......................KKOOGGGOOOOJJHHKK......................",
    "........................KOOOOGGGJJHHK........................",
    ".........................KJGGGGGGGHK.........................",
    "..........................KOGGGGOHK..........................",
    "..........................KJOGGOHHK..........................",
    "..........................KJOOOJHHK..........................",
    "...........................KKOOJKK...........................",
    ".............................KKK............................."
  ] };
  const glass = { x: -4, y: -11, rows: [
    "....K....",
    "...KSK...",
    "..KSCSK..",
    ".KSCCCSK.",
    ".KCWWCSK.",
    "KSCWWCCSK",
    "KCWWWCASK",
    "KCWWCCASK",
    "KSCCCASSK",
    ".KSOOOSK.",
    "..KOOOK..",
    "...KKK..."
  ] };
  const bright = { x: -4, y: -11, rows: [
    "....K....",
    "...KGK...",
    "..KGYGK..",
    ".KGYYYGK.",
    ".KYFWYGK.",
    "KGWWWWYGK",
    "KYWWWWWYK",
    "KYWWWWWYK",
    "KGFFWFFGK",
    ".KGFFFGK.",
    "..KGGGK..",
    "...KKK..."
  ] };
  const prism = { x: -5, y: -1, rows: [
    ".....K.....",
    "....KTK....",
    "....KGK....",
    "...KSCSK...",
    "...KCWSK...",
    "..KSCWXSK..",
    ".KSCWWXCSK.",
    "KSCWWCXCCSK",
    ".KSCCXXCSK.",
    "..KSCXSSK..",
    "...KSCSK...",
    "....KSK....",
    ".....K....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 12, 1, 1);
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
    paint(brass);
    const phase=t*Math.PI/36;
    for(const [x,y,delay] of [[-24,15,0],[24,15,4],[-13,24,8],[13,24,11],[0,33,15]]){
      const power=pulse(t,delay,delay+8,41+delay,54+delay);
      paint(power>.56?bright:glass,x,y);
      if(power>.28){
        line("Y",x-2,y+1,x+2,y+1);
        if(power>.75)shine(x,y-4,3);
      }
    }
    for(const [x,y,delay] of [[-21,30,0],[21,30,1],[-12,38,2],[12,38,3],[0,47,4]]){
      const a=Math.sin(phase*2-delay*.47)*1.8;
      bend(prism,(j,row)=>x+a*row/8,y);
      if(t>=16+delay*4&&t<=20+delay*4)shine(x+Math.round(a*.5),y+4,2);
    }
    return canvas;
  };
})();
return chandelier_iso;
},
function(){
const locker_iso = (() => {
  // ロッカー　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#3b4f77", S: "#567caf",
    A: "#80a6ce", C: "#b8dcf2", W: "#fffef9"
  };
  const shell = { x: -15, y: -1, rows: [
    "...........................K...............",
    ".........................KKAKK.............",
    ".......................KKAAWWAKK...........",
    ".....................KKAAWWAAWWAKK.........",
    "...................KKAAWWAAAAAAWAAKK.......",
    ".................KKAAWWAAAAAAAAAAAAAKK.....",
    "...............KKAAWWAAAAAAAAAAAAAAAAAKK...",
    ".............KKAAWWAAAAAAAAAAAAAAAAAAAAAKK.",
    "...........KKAAWWAAAAAAAAAAAAAAAAAAAAAAAACK",
    ".........KKAAWWAAAAAAAAAAAAAAAAAAAAAAAACCSK",
    ".......KKAAWWAAAAAAAAAAAAAAAAAAAAAAAACCSKSK",
    ".....KKAAWWAAAAAAAAAAAAAAAAAAAAAAAACCSKKKSK",
    "...KKAAWWAAAAAAAAAAAAAAAAAAAAAAAACCSKKKKKSK",
    ".KKAAAAAAAAAAAAAAAAAAAAAAAAAAAACCSKKKKKKKSK",
    "KCAAAAAAAAAAAAAAAAAAAAAAAAAAACCSKKKKKKKKKSK",
    "KBACAAAAAAAAAAAAAAAAAAAAAAACCSKKKKKKKKKKKSK",
    "KBASSCAAAAAAAAAAAAAAAAAAACCSKKKKKKDKKKKKKSK",
    "KBASSSSCAAAAAAAAAAAAAAACCSKKKKKKDDDKKKKKKSK",
    "KBASSSSSSCAAAAAAAAAAACCSKKKKKKDDDDBKKKKKKSK",
    "KBASSSSSSSSCAAAAAAACCSKKKKKKDDDDBBDKKKKKKSK",
    "KBASSSSSSSSSCCAAACCSKKKKKKDDDDBBDDDKKKKKKSK",
    "KBASSSSSSSSSBBCCCSKKKKKKDDDDBBDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBAKKKKKKDDDDBBDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBAKKKKDDDDBBDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBAKKDDDDBBDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDBBDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDBBDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBABBDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDDDBKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDDDBBDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDDDBBDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDDDBBDDDDDKKKKKKSK",
    "KBASSSSSSSSSBBBADDDDDDDDDDBBDDDDDDDKKKKKSDK",
    "KBASSSSSSSSSBBBADDDDDDDDBBDDDDDDDDDKKKSADDK",
    "KBASSSSSSSSSBBBADDDDDDBBDDDDDDDDDDKKSAADDK.",
    "KBASSSSSSSSSBBBADDDDBBDDDDDDDDDDKKSAADDKK..",
    "KBSSSSSSSSSSBBBADDBBDDDDDDDDDDKKSAADDKK....",
    "KBBSSSSSSSSSBBBABBDDDDDDDDDDKKSAADDKK......",
    "KDBBBSSSSSSSBBBADDDDDDDDDDKKSAADDKK........",
    "KDDDBBBSSSSSBBBADDDDDDDDKKSAADDKK..........",
    ".KDDDDBBBSSSBBBADDDDDDKKSAADDKK............",
    "..KKDDDDBBBSBBBADDDDKKSAADDKK..............",
    "....KKDDDDBBBBBADDKKSAADDKK................",
    "......KKDDDDBBBAKKSAADDKK..................",
    "........KKDDBDBASAADDKK....................",
    "..........KKDDDDDDDKK......................",
    "............KKDDDKK........................",
    "..............KKK.........................."
  ] };
  const door = { x: -1, y: -1, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKK.",
    "KBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBCWWWWWWWCCCCCCCCCCCCSBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAABBBBBBBBBBBBBAAASBK",
    "KBCAAACCCCCCCCCCCCCAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAABBBBBBBBBBBBBAAASBK",
    "KBCAAACCCCCCCCCCCCCAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAABBBBBBBBBBBBBAAASBK",
    "KBCAAACCCCCCCCCCCCCAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAADDDDDDSBK",
    "KBCAAAAAAAAAAAAADBBBBDSBK",
    "KBCAAAAAAAAAAAAADBBBBDSBK",
    "KBCAAAAAAAAAAAAADBBBBDSBK",
    "KBCAAAAAAAAAAAAADBBBBDSBK",
    "KBCAAAAAAAAAAAAADBBBBDSBK",
    "KBCAAAAAAAAAAAAADBBBBDSBK",
    "KBCAAAAAAAAAAAAADBBBBDSBK",
    "KBCAAAAAAAAAAAAADBBBBDSBK",
    "KBCAAAAAAAAAAAAADBBBBDSBK",
    "KBCAAAAAAAAAASSADBBBBDSBK",
    "KBCAAAAAAAASSSAADDDDDDSBK",
    "KBCAAAAAASSSSAAAAAAAAASBK",
    "KBCAAAASSSSAAAAAAAAAAASBK",
    "KBCAASSSSAAAAAAAAAAAAASBK",
    "KBCSSABBBBBBBBBBBBBAAASBK",
    "KBCAAACCCCCCCCCCCCCAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAABBBBBBBBBBBBBAAASBK",
    "KBCAAACCCCCCCCCCCCCAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAABBBBBBBBBBBBBAAASBK",
    "KBAAAACCCCCCCCCCCCCAAASBK",
    "KBSSSSSSSSSSSSSSSSSSSSSBK",
    "KBSSSSSSSSSSSSSSSSSSSSSBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBK",
    ".KKKKKKKKKKKKKKKKKKKKKKK."
  ] };
  const pull = { x: -1, y: -1, rows: [
    "..KK..",
    ".KBBK.",
    "KBWCSK",
    "KBWSBK",
    "KBWSBK",
    "KBWSBK",
    "KBSSBK",
    ".KBBK.",
    "..KK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 9, 1, 1);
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
    const open=pulse(t,10,25,33,51);
    const grip=pulse(t,4,9,47,54);
    paint(shell);
    const dx=Math.round(5*open),width=24-dx;
    const angle=x=>Math.round(x*(-.5+.38*open));
    for(let x=0;x<=width;x++){
      const i=Math.round(x*24/width);
      for(let j=0;j<door.rows.length;j++){
        const c=door.rows[j][i];
        if(c!==".")dot(1+x,20+j+angle(x),c);
      }
    }
    const handle=18-Math.round(dx*.72);
    paint(pull,handle,37+angle(handle)+Math.round(2*grip));
    return canvas;
  };
})();
return locker_iso;
},
function(){
const safe_iso = (() => {
  // 金庫　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#26233c", B: "#344464", S: "#5c79a0",
    A: "#abc2df", C: "#daefff", W: "#fffef9", G: "#ffbf2f"
  };
  const vault = { x: -15, y: -6, rows: [
    ".......................................KKK...............",
    "....................................KKKCCCKK.............",
    ".................................KKKCCCSSSCCKK...........",
    "..............................KKKCCCSSSSSSSSCCKK.........",
    "...........................KKKCCCSSSSSSSSSSSSSCCKK.......",
    "........................KKKCCCSSSSSSSSSSSSSSSSSSSSKK.....",
    ".....................KKKCCCSSSSSSSSSSSSSSSSSSSSSSSSSKK.K.",
    "..................KKKCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKBK",
    "...............KKKCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBK",
    "............KKKCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBSSBBK",
    ".........KKKCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBSSSBBBBK",
    "......KKKCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBSSSBBBKBBBK",
    "...KKKCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBSSSBBBKKKKBBBK",
    ".KKSCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBSSSBBBKKKSSSKBBBK",
    "KASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCBBSSSBBBKKKSSSAASKBBBK",
    "KBAASSSSSSSSSSSSSSSSSSSSSSSSSSSCCCSSSBBBKKKSSSAAABBSKBBBK",
    "KBBBAASSSSSSSSSSSSSSSSSSSSSSCCCSSSBBBKKKSSSAAABBBBBSKBBBK",
    "KBBBBBAASSSSSSSSSSSSSSSSSCCCSSSBBBKKKSSSAAABBBBBBBBSKBBBK",
    "KBBBBBBBAASSSSSSSSSSSSCCCSSSBBBKKKSSSAAABBBBBBBBBBBSKBBBK",
    "KBBBBBBBBBAASSSSSSSCCCSSSBBBKKKSSSAAABBBBBBBBBBBBBBSKBBBK",
    "KBBBBBBBBBBBDASSBCCSSSBBBKKKSSSAAABBBBBBBBBBBBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBABSSSBBBKKKSSSAAABBBBBBBBBBBBBBBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBBBBBKKKSSSAAABBBBSSSBBBBBBBBBBBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBBBBKKSSAAABBBBSSSSSSSSSBBBBBBBBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBBBBKKSABBBBBSSSBBBBBBSSSSBBBBBBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBBBBKKSBBBBBSSBDDDDDDDDBSSSBBBBBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBKKKKKKKBBBSSBDDDDDDDDDDBSSSBBBAASBBBSKBBBK",
    "KBBBBBBBBBBBDBKCAAAAACKBSSBDDDDDDDDDDDDDSSBBAAAASBBSKBBBK",
    "KBBBBBBBBBBBDBKAAAAAAAKBSBDDDDDDDDDDDDDDDSSAAAAASBBSKBBBK",
    "KBBBBBBBBBBBDBKAWAAAAAKSSDDDDDDDDDDDDDDDDBSAAAASSBDSKBBBK",
    "KBBBBBBBBBBBDBKAWAAASBKSBDDDDDDDDDDDDDDDDDSAAASSSBDSKBBBK",
    "KBBBBBBBBBBBDBKAWAAASBKSBDDDDDDDDDDDDDDDDDSSSSSSBBDSKBBBK",
    "KBBBBBBBBBBBDBKAAAAASBKSDDDDDDDDDDDDDDDDDDBSSSBBBDBSKBBBK",
    "KBBBBBBBBBBBDBKAAAAASBKSDDDDDDDDDDDDDDDDDDDSBBBDDBBSKBBBK",
    "KBBBBBBBBBBBDBKAAAAASBKSDDDDDDDDDDDDDDDDDDDSKDDDBBBSKBBBK",
    "KBBBBBBBBBBBDBKSSSSSBDKSDDDDDDDDDDDDDDDDDDDSKBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBKSSSSSBDKSBDDDDDDDDDDDDDDDDDDSKBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBKKKKKKKBBBDDDDDDDDDDDDDDDDDBSKBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBBBBKKSBBBSDDDDDDDDDDDDDDDDDBKKBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBBBBKKSBBBKBDDDDDDDDDDDDDDDDSKKBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBBBBKKSBBBBSDDDDDDDDDDDDDDDBKKBBBBBBBSKBBBK",
    "KBBBBBBBBBBBDBBBBBKKSBBBBKSDDDDDDDDDDDDDBKKKBBBBBDDSKBBBK",
    "KBBBBBBBBBBBDBBBBBKKSBBBBBKSBDDDDDDDDDDBKKKBBBDDDDDSKBBBK",
    "KBBBBBBBBBBBDBBBBBKKSBBBBBBKKBDDDDDDDDBKKKKDDDDDDDDSKBBBK",
    "KBBBBBBBBBBBDBBKKKKKKKBBBBBBKKKBBBBBBKKKKDDDDDDDDKKKKBBBK",
    "KBBBBBBBBBBBDBKCAAAAACKBBBBBBBKKKKKKKKKKDDDDDDKKKKKKBBBDK",
    "KBBBBBBBBBBBDBKAAAAAAAKBBBBBBBBBKKKKKKDDDDDKKKKKKBBBDDDDK",
    "KBBBBBBBBBBBDBKAWAAAAAKBBBBBBBBDDDDDDDDDKKKKKKBBBDDDDDDDK",
    "KBBBBBBBBBBBDBKAWAAASBKBBBBBDDDDDDDDDKKKKKKBBBDDDDDDDDDDK",
    "KBBBBBBBBBBBDBKAWAAASBKBBDDDDDDDDDKKKKKKBBBDDDDDDDDDBDDDK",
    "KBBBBBBBBBBBDBKAAAAASBKDDDDDDDDKKKKKKBBBDDDDDDDDDBBBDDKK.",
    "KBBBBBBBBBBBDBKAAAAASBKDDDDDKKKKKKBBBDDDDDDDDDDDBDDDDDK..",
    "KBBBBBBBBBBBDBKAAAAASBKDDKKKKKKBBBDDDDDDDDDDDDDDDDDDDK...",
    "KBBBBBBBBBBBDBKSSSSSBDKKKKKKBBBDDDDDDDDDDDDDDKKKDKKKK....",
    "KDBBBBBBBBBBDBKSSSSSBDKKKBBBDDDDDDDDDDDDDDKKK...K........",
    "KDDDDDDDDBBBDBBKKKKKKKBBBDDDDDDDDDDDDDDKKK...............",
    ".KDDDDDDDBBBDBBBBBKBBBDDDDDDDDDDDDDDKKK..................",
    "..KKDDDDDBBBDBBBBBBDDDDDDDDDDDDDKKKK.....................",
    "...KDDDDDDBBDBBBDDDDDDDDDDDDDKKK.........................",
    "...KDDDDDDDDDBBDDDDDDDDDDDKKK............................",
    "....KKKKKKDDDDBDDDDBBDDKKK...............................",
    "..........KKDDDDBBBDDDK..................................",
    "............KKDDDDDDDDK..................................",
    "..............KKDDDDDK...................................",
    "................KKKKK...................................."
  ] };
  const hub = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "...KCCCAAK...",
    "..KWWCCCAAK..",
    ".KCWCCCCAAAK.",
    "KACCCCCAAAASK",
    "KACCCCAAAAASK",
    "KAAAAAAAAASBK",
    "KAAAAAAAAASBK",
    "KAAAAAAAASBBK",
    ".KAAAAASSBBK.",
    "..KSSSSSBBK..",
    "...KBBBBBK...",
    "....KKKKK...."
  ] };
  const grip = { x: 28, y: 18, rows: [
    ".........KKKK..",
    ".......KKSSSSK.",
    "....KKKSWWASSBK",
    "..KKWWWWASSSSBK",
    ".KWWAAASSSSBBBK",
    "KBAASSSSSBBBBK.",
    "KBSSSSBBBBBKK..",
    "KBBBBBBBBKK....",
    ".KBBBBKKK......",
    "..KKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 14, 1, 1);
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
    const t = frame % 72;
    paint(vault);
    const spin=2.8*pulse(t,3,16,19,32)-1.6*pulse(t,21,34,48,66);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6+spin;
      const dx=Math.cos(a),dy=Math.sin(a);
      stroke(18+Math.round(6*dx),28+Math.round(7*dy),18+Math.round(8*dx),28+Math.round(9*dy),i===0?2:1,i===0?"G":"A");
    }
    paint(hub,18,28);
    stroke(18,28,18+Math.round(3*Math.cos(spin)),28+Math.round(3*Math.sin(spin)),2,"B");
    const down=pulse(t,37,42,46,56);
    turn(grip,31,24,down*.7*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return safe_iso;
},
function(){
const spaceheater_iso = (() => {
  // 電気ストーブ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", G: "#ffbf2f", Y: "#fff28a",
    o: "#ff6b22", F: "#fff2ce"
  };
  const stove = { x: -11, y: -5, rows: [
    "...............................................KKK............",
    "............................................KKKSSSKK..........",
    ".........................................KKKSSSSAAAAKK........",
    "......................................KKKSSSSAAAAAAAAAKK......",
    "...................................KKKSSSSAAAAAAAAAAAAAAKK....",
    "................................KKKSSSSAAAAAAAAAAAAAAAAAAAKK..",
    ".............................KKKSSSSAAAAAAAAAAAAAAAAAAAAAWSSK.",
    "..........................KKKSSSSAWWAAAAAAAAAAAAAAAAAAWWWWCCAK",
    ".......................KKKSSSSAWWWAAAAAAAAAAAAAAAAAWWWWWWCCCAK",
    "....................KKKSSSSAWWWAAAAAAAAAAAAAAAAAWWWWWWCCCCCCAK",
    ".................KKKSSSSAWWWAAAAAAAAAAAAAAAAAWWWWWWCCCCCCCCCAK",
    "..............KKKSSSSAWWWAAAAAAAAAAAAAAAAAWWWWWWCCCCCCCCCCCCAK",
    "...........KKKSSSSWWWWAAAAAAAAAAAAAAAAAWWWWWWCCCCCCCCCCCCCCCAK",
    "........KKKSSSSWWWAAAAAAAAAAAAAAAAAAWWWWWWCCCAAACCCCSSSSSCCCAK",
    ".....KKKSSSSWWWAAAAAAAAAAAAAAAAAAWWWWWWCCCAAAKKBCCCSCCCAASCCAK",
    "..KKKSSSSWWWAAAAAAAAAAAAAAAAAAWWWWWWCCCAAAKKKDKBCCSCCDCAASSCAK",
    ".KSSSSWWWAAAAAAAAAAAAAAAAAAWWWWWWCCCAAAKKKDDDDKBCSAWCDCAASBSAK",
    ".KSAWWAAAAAAAAAAAAAAAAAAWWWWWWCCCAAAKKKDDDDDDDKBCSACWCDAASBSAK",
    "KBBAAAAAAAAAAAAAAAAAAWWWWWWCCCAAAKKKDDDDDDDDDDKBCSAAAADASSBSAK",
    "KBBBBAAAAAAAAAAAAAWWWWWWCCCAAAKKKDDDDDDDDDDDDDKBCSAAAAASSBDSAK",
    "KBBBSSSAAAAAAAAWWWWWWCCCAAAKKKDDDDDDDDDDDDDDDDKBCSSSSSSSBBDSAK",
    "KBBBSSSSSAAAWWWWWWCCCAAAKKKDDDDDDDDDDDDDDDDDDDKBCCSBSSBBDDSCAK",
    "KBBBSSSSSSSAWWWCCCAAAKKKDDDDDDDDDDDDDDDDDDDDDDKBCCCSDBDDDSCCAK",
    "KBBBSSSSSSSCWWWAAAKKKDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCSSSSSCCCAK",
    "KBBBSSSSSSSCWWABKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCBBBCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCBBBBBCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCBBBBBCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCBBCCCCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCDDDCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCDDDDDCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCDDDDDCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCDDCCCCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCCCCAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCAAAAK",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKBCCCCCCAAAAAAK.",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBBCCCAAAAAASSSK.",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDDDDKKKBBBWWCAAAAAASSSSSSK.",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDDDDKKKBBBWWWAAAAAASSSSSSSKK..",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDDDDKKKBBBWWWAAAAAASSSSSSSSSDK...",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDDDDKKKBBBWWWAAAAAASSSSSSSSSDDDDK...",
    "KBBBSSSSSSSCWWABKDDDDDDDDDDKKKBBBWWWAAAAAASSSSSSDDDDDDDDDDK...",
    "KBBBSSSSSSSCWWABKDDDDDDDKKKBBBWWWAAAAAASSSSSSKKKDDDDDDDDDK....",
    "KBBBSSSSSSSCWWABKDDDDKKKBBBWWWAAAAAASSSSSSKKK...KKDDDDKKK.....",
    "KBBBSSSSSSSCWWABKDKKKBBBWWWAAAAAASSSSSSKKK........KKKK........",
    "KBBBSSSSSSSCWWABKKBBBWWWAAAAAASSSSSSKKK.......................",
    "KBBBSSSSSSSCCCABBBWWWAAAAAASSSSSSKKK..........................",
    ".KBBSSSSSSSCCCACWWAAAAAASSSSSSKKK.............................",
    "..KBSSSSSSSCCCCAAAAAASSSSSSKKK................................",
    "...KDSSSSSSCAAAAAASSSSSSKKK...................................",
    "...KDDDSSSSAAAASSSSSSKKK......................................",
    "...KDDDDDSSASSSSSSSSSK........................................",
    "....KDDDDDDSSSSSSSDDDK........................................",
    ".....KKDDDDDDDSDDDDDDK........................................",
    ".......KKDDDDDDDDDDDDK........................................",
    ".........KKDDDDDDDKKK.........................................",
    "...........KKDDKKK............................................",
    ".............KK..............................................."
  ] };
  const grille = { x: 6, y: 10, rows: [
    "............................S",
    ".........................SSSA",
    "......................SSSSSSW",
    "...................SSSSSA...W",
    "................SSSSAS..W...W",
    ".............SSSASS.W...W...A",
    "..........SSSSSSW...W...W...A",
    ".......SSSSSA...W...W...A...A",
    "....SSSSAS..W...W...A...A...A",
    ".SSSASS.W...W...A...A...A...A",
    "SSSSW...W...W...A...A...A...A",
    "A...W...W...A...A...A...A...B",
    "W...W...A...A...A...A...AAAAA",
    "W...A...A...A...A...A.AABBBBA",
    "W...A...A...A...A..ABABBA...A",
    "A...A...A...A...BAABAB..A...A",
    "A...A...A...AAAAABB.A...A...A",
    "A...A...A.AABBBBA...A...A...A",
    "A...A..ABABBA...A...A...A...A",
    "A...BAABAB..A...A...A...A...A",
    "AAAAABB.A...A...A...A...A...A",
    "BBBBA...A...A...A...A...A...A",
    "A...A...A...A...A...A...A...A",
    "A...A...A...A...A...A...ASSSS",
    "A...A...A...A...A...A.SSASSS.",
    "A...A...A...A...A..SASSSS....",
    "A...A...A...A...ASSSSS.......",
    "A...A...A...ASSSSSS..........",
    "A...A...A.SSASSS.............",
    "A...A..SASSSS................",
    "A...ASSSSS...................",
    "ASSSSSS......................",
    "ASSS.........................",
    "S............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 13, 1, 1);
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
    const t = frame % 72;
    paint(stove);
    const cycle=(t+21)%72;
    for(let i=0;i<2;i++){
      const delay=i*9,y=i*11+28;
      const heat=pulse(cycle,3+delay,19+delay,34+delay,58+delay);
      const step=Math.round(heat*4);
      const body=["D","M","E","R","o"][step];
      const core=["B","R","o","G","Y"][step];
      for(let x=7;x<=34;x++){
        const h=y-Math.ceil(x/3);
        for(let k=-3;k<=3;k++)dot(x,h+k,Math.abs(k)<2?body:step>1?"M":"D");
        const highlight=step===4&&x>=9+cycle%19&&x<14+cycle%19;
        if(x>=8&&x<=33)dot(x,h,highlight?"F":core);
      }
      if(step>0)for(let x=42;x<45;x++)dot(x,37+6*i-Math.ceil(x/3),body);
    }
    paint(grille);
    return canvas;
  };
})();
return spaceheater_iso;
},
function(){
const humidifier_iso = (() => {
  // 加湿器　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#90bbe0", C: "#dbf1ff", W: "#fffef9", b: "#1957b7",
    c: "#128fea", U: "#4db349", L: "#adec55", Z: "#027c89",
    X: "#24cab9", d: "#48d4fc", n: "#9afaff"
  };
  const tank = { x: -24, y: -8, rows: [
    "....................KKKKKKKKK....................",
    ".................KKKWWCCCCCWWKK..................",
    "..............KKKWWCCSSSSSSSCCWKK................",
    "............KKWWWWCCSDDDDDDDSCCWWKK..............",
    "..........KKWWWWWCCSDDDDDDDDDSCCWWWKK............",
    ".........KWWWWWWWCCCSDDDDDDDSCCCWWWWWK...........",
    "........KWWWWWWWWACCCSSSSSSSCCCSWWWWWWK..........",
    "........KWWWWWWWWACCCCCCCCCCCAASWWWWWWSK.........",
    "........KWWWWWWWWAAACCCCCCCAASSSWWWWWWSSK........",
    ".......KnWWWWWWWWWAAAAAAAAAAASSWWWWWWWSSK........",
    "......KnnWWWWWWWWWWWAAAAAAAAAWWWWWWWWWSSK........",
    ".....KnnnnWWWWWWWWWWWWWWWWWWWWWWWWWWWSSnnKK......",
    "....KcnnnnCSWWWWWWWWWWWWWWWWWWWWWWWSSSnnncbK.....",
    "...KcnnnnnCWSSWWWWWWWWWWWWWWWWWWWSSSSnnnnncbK....",
    "...KdnnnnCWWWCSSSWWWWWWWWWWWWWSSSSSnnnnnnndbbK...",
    "..KcdnnnCWWWWCCCnSSSSSSSSSSSSSSSnnnnnnnnnndcbK...",
    "..KcdnnnCWWWCCCnnnnnndddddddddddddddnnnnnndcbbK..",
    "..KcdnnCWWWWCCCdddddddddddddddddddddddddnnncbbK..",
    ".KWcdnnCWWWCCCddddddddddddddddddddddddddddncbbWK.",
    "KWWcdnnCWWCCCdddddddddddddddddddddddddddddncbbWWK",
    "KWWcddnCWCCCCdddddXXXXXXXXXXXXXXXdddddddddndbbWWK",
    "KWWccdnCCCCCXXXXXXXXXXXXXXXXXXXXXXXXXXXdddndbbWWK",
    "KWWbccdCCCXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXdbbbWWK",
    "KWWXcccCWWCXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXbXWWK",
    "KAWXbccCWWCXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXbXWAK",
    "KAAZXbcXCCXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZAAK",
    "KWAWZXbbcXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXbXZWABK",
    "KWAAZZXXbcccXXXXXXXXXXXXXXXXXXXXXXXXXXXbbXXZZAABK",
    "KWWAAZZXXbbccccccdXXXXXXXXXXXXXXXcccbbbbXXZZAABBK",
    "KWWWAAZZZXXXbbcccccccccccccccccccbbbbXXXZZZAABBBK",
    "KWWWWWAAZZZZXXbbbbcccccccccccbbbbbbXXZZZZAACSBBBK",
    "KWWWWWWAAZZZZZZZXXXbbbbbbbbbbbXXXZZZZZZZAACCSBBBK",
    "KCWWWWWWWWAAZZZZZZZZZZZZZZZZZZZZZZZZZAACCCCCSBBBK",
    "KCWWWWWWWWWWWAAZZZZZZZZZZZZZZZZZZZAAWWWCCCCCSBBK.",
    ".KCWWWWWWWWWWWWWWAAAAZZZZZZZAAAAWWWWWWCCCCCCSBBK.",
    ".KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCBBAK.",
    ".KSCCWWWWWWWWWWWWWWWWWWWWWWSDDDDDDDWCCCCCCCCBASK.",
    "..KACCCWWWWWWWWWWWWWWWWWWWDDDDDDDDDSCCCCCCCBAAK..",
    "..KSACCCWWWWWWWWWWWWWWWWWSDDDDDDDSSSCCCCCCAAASK..",
    "...KSACCCCCWWWWWWWWWWWWWWSSSSSSSSSSCCCCCCAAASK...",
    "...KSSAACCCCCCCWWWWWWWWWWWSSSSSSSSCCCCCAAAASSK...",
    "...KSSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSBK...",
    "....KSSSAAAAACCCCCCCCCCCCCCCCCCCCCAAAAAAASSBK....",
    "....KSSASAAAAAAAACCCCCCCCCCCCCAAAAAAAAAASSBBK....",
    ".....KSSASSAAAAAAAAAAAAAAAAAAAAAAAAAAASSBBBK.....",
    "......KSAAASSSAAAAAAAAAAAAAAAAAAAAASSSBBBBK......",
    ".......KKAAAAASSSSAAAAAAAAAAAAASSSSASBBBKK.......",
    ".........KKAAAAAAASSSSSSSSSSSSSASSSSSBKK.........",
    "...........KKAAAAAAAAAAAAAAAAASSSSSSKK...........",
    ".............KKKKAAAAAAAAAAAAASSKKKK.............",
    ".................KKKKKKKKKKKKKKK................."
  ] };
  const mist = { x: -4, y: -3, rows: [
    "...CCC...",
    "..CWWWC..",
    ".CWWWWWC.",
    "CWWWWWWCA",
    ".CCWWWCA.",
    "..CCCAA..",
    "...CC...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 29, 1, 1);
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
    paint(tank);
    const cycle=(t+23)%60;
    const power=pulse(cycle,2,6,37,41);
    if(power>0)line(power>.6?"L":"U",4,29,8,29);
    for(let i=0;i<6;i++){
      const age=cycle-(4+i*6);
      if(age<0||age>=19)continue;
      const x=Math.round(Math.sin(i*1.7+age/6)*age/4);
      const y=-5-Math.round(age*.82);
      const scale=.35+pulse(age,0,7,11,18)*.72;
      stretch(mist,0,0,scale,scale,x,y);
      if(age>11&&age<16)line("W",x+4,y-1,x+5,y-1);
    }
    return canvas;
  };
})();
return humidifier_iso;
}
]);
