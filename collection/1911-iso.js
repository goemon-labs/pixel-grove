window.pixelBatch("1911-iso",[
function(){
const gasbottle_iso = (() => {
  // ガスボンベ　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    E: "#bf1c39", M: "#7a1536", P: "#ff7f7d", G: "#ffc523",
    Y: "#ffed76", O: "#d97a12", H: "#883b20", J: "#ad531d"
  };
  const tank = { x: -22, y: -31, rows: [
    ".................KKKKKKKKKKK.................",
    ".............KKKKAAAAAAAAASSKKKK.............",
    "...........KKAACCCCCCCCCCCCAAASSKK...........",
    "..........KACCWWWWWWWWWWWWWCCCAASBK..........",
    ".........KCCWWWWWCAAASSSSAAACCCCAASK.........",
    "........KCWWWCSSBBBBBBBBBBBBBBBACCASK........",
    ".......KAWWCSSBBBBBBBBDDDDDDDDDBBAAABK.......",
    ".......KASWASKKKKKKKKKKKKKKKKKKKBSBBBK.......",
    ".......KASWASK.................KBSBBDK.......",
    ".......KSSWASK.................KBSBBDK.......",
    ".......KBSWASK.....KKKKKKK.....KBSBBDK.......",
    "........KSWASK.KKKKCCCAAAAKKKK.KBSBBK........",
    "........KSWASKKAKKKKKKKKKKKKKSKKBSBBK........",
    "........KSWASKKKAAAAAAAAAAASSKKKBSBBK........",
    "........KSWASACCCWWWWWWWWCCCAASSBSBBK........",
    ".......KKSWACWWWWWWCCCCCCCCCCCCASBBBKK.......",
    "......KAKSCWWWCSBBBBBBBBBBBBBBACCASBKBK......",
    ".....KACKAWWASSSBBBBBBDDDDDDDBBBSAABKABK.....",
    "....KAACKAWCSBBBKKKKKKKKKKKKKDDDDSABKAABK....",
    "...KAAACKACWAKKKCCCCCCCCCCCCCKKKBASBKAASDK...",
    "..KAAACCKSACWCAKCCCCCCCCCCCCCKSAASBDKAASDDK..",
    ".KAAAACCKBSSAACKCCCCCCCCCCCCAKASBDDDKADSDDDK.",
    ".KAAAACCCKBSSBSKCCCCCCCCCCCAAKBDDDDKABDSDDDK.",
    ".KAAAACCCCKBBSSKCCCCCCCCCAAAAKBBDDKABBBSDDDK.",
    ".KAAAACCCCCKKBBKAACAAAAAAAAAAKDDKKASBBBSBDDK.",
    ".KAAAACCCCCCAKKAAAAAAAAAAAAAAAKKASSSBBBSBBDK.",
    ".KAAAAACCCWWAACCCAAAAAAAAAAAAAAAASSSBBBSBBDK.",
    ".KAAAAACCCWWACCCCCCCCAAAAAAAAAAAASSSSSBSBBDK.",
    ".KAAAAAACCWWACCCCCCCCAAAAAAAAAAAAASSSSBSBBDK.",
    ".KAAAAAACCWWACCCCCCCCAAAAAAAAAAAAASSSSBSBBDK.",
    ".KAAAAAACCWWCCCCCCCCCAAAAAAAAAAAAASSSSBSBBDK.",
    "KAAAAAAACCWWCCCCCCCCCAAAAAAAAAAAAASSSSBSBBDAK",
    "KAAAAAAACCWWCCCCCCCCCAAAAAAAAAAAAASSSSBSBBDAK",
    "KASAAAAACCWWCCCCCCCCCAAAAAAAAAAAAASSSSBSBBSAK",
    "KBASAAAACCWWCCCCCCCCCAAAAAAAAAAAAASSSSBSBSADK",
    "KBBASAAACCWWCCCCCCCCCAAAAAAAAAAAAASSSSBSSADDK",
    ".KBBASSACCWWCCCCCCCCCAAAAAAAAAAAAASSSSSSADDK.",
    ".KKBBWASSSWWCCCCCCCCCAAAAAAAAAAAAASSSSAADDKK.",
    ".KAKBSWWAASSSSSCCCCCCAAAAAAAAASSSSSAAADDDKDK.",
    ".KAAKSSSWWWWAASSSSSSSSSSSSSSSSSAAAABDDDDKBDK.",
    ".KAAAKKSSSSSWWWAAAAAAAAAAAAAAAAABBBBDDKKBBDK.",
    ".KAAAAAKKKSSSSSSSSSSSAAASSSSSBBBBBBKKKBSBBDK.",
    ".KAAAAAACCKKKSSSSSSSSSSSSSSSSBBBKKKSSSBSBBDK.",
    ".KAAAAAACCWWCKKKKKKKKSSSKKKKKKKKAASSSSBSBBDK.",
    ".KAAAAAACCWWCCCCCCCCCKKKAAAAAAAAAASSSSBSBBDK.",
    ".KAAAAAAAWWWCCCCCCCCCAAAAAAAAAAAAASSSSBSBBDK.",
    ".KAAAAAAAAAACCCCCCCCCAAAAAAAAAAAAASSSSBSBBDK.",
    "..KAAAAAAAAACCCCCCCCCAAAAAAAAAAAAASSSSBSBBK..",
    "..KAAAAAAAAACCCCCCCCCAAAAAAAAAAAAASSSSBBBDK..",
    "...KAAAAAAAACCCCCCCCCAAAAAAAAAAAAASSSSBBBK...",
    "...KAAAAAAAACCCCCCCCCAAAAAAAAAAAAASSSSBBDK...",
    "....KAAAAAAACCCCCCCCCAAAAAAAAAAAAAAASSBBK....",
    ".....KAAAAAAAAACCCCCCAAAAAAAAAAAAASSSSBK.....",
    "......KAAAAACCCAAAAAAAAAAAAAAAAAAASSSBK......",
    "......KKAAAAACCCCCCCCAAAAAAAAAAAAASSSKK......",
    "......KBKAAAACCCCCCCCAAAAAAAAAAAASSSKDK......",
    "......KDBKKKACCCCCCCCAAAAAAAAAAAAKKKDDK......",
    "......KDBBBBKKKCCCCCCAAAAAAAAAKKKDDDDDK......",
    ".......KDBBBSSSKKKKKKKAKKKKKKKDDDDDDDK.......",
    ".......KDDDBSSSSSSSSSSKSSBBBBBDDDDDDDK.......",
    "........KDDDDSSSSSSSSSSSSBBBBBDDDDDDK........",
    ".........KKDDDBBBSSSSSSSSBBBDDDDDDKK.........",
    "...........KKDBBBBBBBBBDDDDDDDDDKK...........",
    ".............KKKKBBBBBBDDDDDKKKK.............",
    ".................KKKKKKKKKKK................."
  ] };
  const valve = { x: -5, y: -24, rows: [
    "....KKK..........",
    "...KOOOK.........",
    "..KOOOOOK........",
    "..KOOOOHK........",
    ".KYOOOOHYK.......",
    "KYGOOOOHGYK......",
    "KGGJOOOHOGKKKK...",
    "KGYJOOJHYYOGGYK..",
    "KGYGOOJOOOGYYJJK.",
    "KGYGGOOOOGGJJHJJK",
    "KGYGGOOHOGGJHHHJK",
    "KOGGGOOOHGGJHHHJK",
    "KOOOOOOOOGGJHHHJK",
    ".KOOOOOJJGGJJHJJK",
    "..KKKKKKKKGGJJJK.",
    "..........KGGGK..",
    "...........KKK..."
  ] };
  const knob = { x: -8, y: -26, rows: [
    ".....KKKKKKK.....",
    "..KKKPPPPPPPKKK..",
    ".KPPRRRRRRRRRPPK.",
    "KPRWWWPRMMRRRRRPK",
    "KRRPPPRRMMRRRRRRK",
    "KRRRRRRRRRRRRRRRK",
    "KERRRRRRRRRRRRRMK",
    "KEEERRRRRRRREMMMK",
    ".KEERRRRREEEEMMK.",
    "..KKKRRRREEEKKK..",
    ".....KKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
    const t = frame % 42;
    const twist=pulse(t,3,18,21,36);
    paint(tank);
    paint(valve);
    stretch(knob,0,-19,1-.53*twist,1);
    span(-13+Math.round(5*twist),-9,4,"W");
    span(-14+Math.round(5*twist),-8,3,"W");
    return canvas;
  };
})();
return gasbottle_iso;
},
function(){
const gatevalve_iso = (() => {
  // 仕切り弁　46コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    E: "#bd1734", M: "#7a1536", P: "#ff7f7d", G: "#ffc523",
    Y: "#ffed76", O: "#ca7026", H: "#883b20", b: "#1a54b2",
    a: "#1b2b61", c: "#198be8", d: "#55cdff", J: "#ad531d",
    n: "#bdffff"
  };
  const stem = { x: -4, y: -21, rows: [
    ".KKKKKKK.",
    "KBAAABBBK",
    "KBAAWBDDK",
    "KBWWDDBBK",
    "KDDAABBBK",
    "KBAAWBDDK",
    "KBWWDDBBK",
    "KDDAABBBK",
    "KBAAWBDDK",
    "KBWWDDBBK",
    "KDDAABBBK",
    "KBAAWBDDK",
    "KBWWDDBBK",
    "KDDAABBBK",
    "KBAAWBDDK",
    "KBWWDDBBK",
    "KDDAABBBK",
    "KBAAWBDDK",
    "KBWWDDBBK",
    "KDDAABBBK",
    "KBAAWBDDK",
    "KBWWDDBBK",
    "KDDKKKKK.",
    ".KK......"
  ] };
  const valve = { x: -32, y: -15, rows: [
    "..........KKKKKKK................................................",
    "........KKddcccccKK..............................................",
    ".......KddddddcccccKK............................................",
    "......KdddddddddcccccK...........................................",
    ".....KdddddnnddddcccccK..........................................",
    "....KdddddnddnnaaacccccK.........................................",
    "...KnnddnndddaaddcaacccK.........................................",
    "...KddnndddaaddddddcaacbK....KKKKKKK.............................",
    "..KddddnnnaddddddddddcaaK.KKKdddddddKKK..........................",
    "..KdddndddaddddddddddddcKKddcYYYGYYYcddKK........................",
    ".KddddnddanndddddddddddKddYYGGGGGGGGGYYddK.......................",
    ".KdddnddanndnnddddnnddKdcYGGGGGGGGGGGGGYcdK......................",
    ".KdddnddaddnndnnddddnKddcGGGGGGGGGGGGGGGcddK.....................",
    ".KddndddaddddnndnndddKcccGGYYYGGGGGGGGGGcccK.....................",
    ".KccdddadddddddnndnnKCcccGGGGGGGGGGGGGGHcccCK....................",
    "KcccccdadddddddddnnKCCbncJGGGGGGGGGGGJJHccaCCK...................",
    ".KcccccaccdddddddddKAAbbnJGGGGGGGGGGJHHHcaaAAK.....KK............",
    ".KcccccaccccdddddddKAAabccGGGGGGGGGJJHHaaaaAAK..KKKddKKK.........",
    ".KbbcaaaccccccdddddKSAaacccccGGGGGGJbbbaaaaADK.KdddddddcKK.......",
    ".KbbaSAaabccccccddKcSSAabbccccccccccbbbaaaADDKKdddddddddacKK.....",
    "..KaaCWaaaabccccccKcBSAAbbbbbcccccccaaaaaABDKddddddddaaaaaaaK....",
    "..KaaaabbaaaabccccKcBBAAAAbbbbbbbbbaaaaABBBDKdddddddanBnncccaK...",
    "...KaaaaaaaaaaabccKccBSAAAAAAbbbbbbaASSSBBDKddddddaanAWBcccccaK..",
    "....KaaaaaaaaaaaabKcccSSSAAAAAAAAAAASSSSDDKdddddddanccBaaaccccaK.",
    ".....KKaaaaaaaaaaaKccccSSSSSAAAAAAAASBBBDKnndddddacncaaKKaacccaK.",
    ".......KKaaaaaaaaaKccccccSSSSSSSSSSSBBBBbKddnnddacncaDDDKKKaccaK.",
    ".........KKKKKKK..KcccccccccSSSSSSSSBccbbKddddnaancaDDDDDKKacccaK",
    "..................KbccccccccccccccccccbbKddddddaccaDDDDDDKKaBccaK",
    "...................KcccccccccccccccccbbbKddddddaccDDDDDDDDKAWBcaK",
    "...................KbcccccccccccccccbbbbKdddddaccaDDDDDDDDKaBccaK",
    "....................KbccccccccccccbbbbbKddddddaccaDDDDDDDKKacccaK",
    "....................KbbcccccccccbbbbbccKddddddacBDDDDDDDDKKaccaK.",
    ".....................KbbbbbbbbbbbbbccbaKdddddacAWBDDDDDDDKKaccaK.",
    "......................KbbbbbbbbbbbbbaaaKccdddaccBaDDDDDDKKaaccaK.",
    ".......................KbbbbbbbbbbaaaaaKccccdaccaaDDDDDKKKabcaK..",
    "........................KaaabbaaaaaaaaaaKccccacccaKDDDKKKabccaK..",
    ".........................KKaaaaaaaaaaaKKKbbccacccaKKKKKKKbccaaK..",
    "...........................KKaaaaaaaKK..KbbbbcaccaKKKKKKbcccaK...",
    ".............................KKKKKKK.....KbbbbacccaaKKBbcccaK....",
    "..........................................KabbaccccabAWBccaK.....",
    "...........................................KaabacccbccBccaaK.....",
    "............................................KKaaacccccccaKK......",
    "..............................................KKaaaaaaaaK........",
    "................................................KKKaaKKK.........",
    "...................................................KK............"
  ] };
  const wheel = { x: -20, y: -10, rows: [
    "................KKKKKKKKK................",
    "...........KKKKKRRRRRRRRRKKKKK...........",
    "........KKKRRRRRPPPPPPRRRRRRREKKK........",
    "......KKRRPPPPPPPPPPPPPPPPPPRRRREKK......",
    "....KKRPWWWWPPPPPPPPPPPPPPPPPPPRRREKK....",
    "...KRPPWPPPPPPRRRRREEEERRRRRRPPPPRRREK...",
    "..KRPWWPPPREEEEEEEMMMMMMMMMMMMRRRPPRREK..",
    ".KRPWPPREEEMMMMMMMMMMMMMMMMMMMMMMRRRRRMK.",
    ".KPPPPREMMMKKKKKKKKKKKKKKKKKKKMMMMMRRREK.",
    "KRPPPREMKKK...................KKKMMMRRRMK",
    "KRPPPEMK.........................KMMRRRMK",
    "KRPPPRK...........................KMRRRMK",
    "KERPPPEK.........................KMRRREMK",
    "KERRPPPRKKK...................KKKERRREMMK",
    ".KERRPPPPRRKKKKKKKKKKKKKKKKKKKMERRRREMMK.",
    ".KEEERRRPPPRRRREEMMMMMMMMEERRRRRRREMMMMK.",
    "..KMEEERRRRRRRRRRRRRRRRRRRPPPPREEMMMMMK..",
    "...KMMEEEERRRPPPPPPPPPPPPPREEEMMMMMMMK...",
    "....KKMMEEEMMEEEEEEEEEEEEMMMMMMMMMMKK....",
    "......KKMMMEEEEEMMMMMMMMMMMMMMMMMKK......",
    "........KKKMMMMMEEMMMMMMMMMMMMKKK........",
    "...........KKKKKMMMMMMMMMKKKKK...........",
    "................KKKKKKKKK................"
  ] };
  const nut = { x: -5, y: -4, rows: [
    "...KKKKK...",
    ".KKYGGGYKK.",
    "KYYWWYGGGYK",
    "KGGGGHHGGGK",
    "KGGGGGGGGGK",
    "KOGGGGGGJHK",
    "KJOGGGGOHHK",
    "KJOOOOOJHHK",
    ".KKOOOOJKK.",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 43, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const lift=pulse(t,3,18,26,43);
    const y=-22-Math.round(3*lift);
    paint(stem,0,y+20);
    paint(valve);
    for(const [size,color] of [[5,"K"],[3,"R"],[1,"P"]]){
      for(let i=0;i<3;i++){
        const a=i*Math.PI*2/3+lift*3.3;
        stroke(0,y,Math.round(16*Math.cos(a)),y+Math.round(7*Math.sin(a)),size,color);
      }
    }
    paint(wheel,0,y);
    paint(nut,0,y);
    return canvas;
  };
})();
return gatevalve_iso;
},
function(){
const piston_iso = (() => {
  // エンジンピストン　12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const cx = 41, rx = 18.5, asp = 0.44, ry = rx * asp;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 24;
    const ang = (t / 24) * Math.PI * 2;
    // Piston moves straight up/down; rod bottom big-end draws a circle!
    const crankX = Math.sin(ang) * 6.5;
    const crankY = -Math.cos(ang) * 4.5;
    const shiftY = Math.round(-4.0 * Math.cos(ang));

    // 1. Connecting rod extending down from wrist pin to circular big-end bearing hole
    const topX = cx, topY = 39 + shiftY;
    const botX = cx + crankX, botY = 63 + crankY * 0.45;
    const rLen = Math.hypot(botX - topX, botY - topY);
    const ux = (botX - topX) / rLen, uy = (botY - topY) / rLen;
    const nx = -uy, ny = ux;
    for (let s = 0; s <= rLen; s += 0.6) {
      const px = topX + ux * s, py = topY + uy * s;
      const hw = 4.2 + (s / rLen) * 1.4;
      for (let d = -hw; d <= hw; d += 0.6) {
        const edge = Math.abs(d) > hw - 1.3;
        let c = edge ? (d < 0 ? "C" : "B") : (Math.abs(d) < 1.7 ? "B" : "A");
        if (d < -1.8 && !edge) c = "W";
        put(px + nx * d, py + ny * d, -2 + (hw - Math.abs(d)) * 0.1, c);
      }
    }
    // Bottom bearing ring with clean circular hole!
    const brOut = 8.4, brIn = 4.4;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > brOut || d < brIn) continue;
        let c = "A";
        if (d < brIn + 1.4) c = dy < 0 ? "D" : "S";
        else if (d > brOut - 1.3) c = dx + dy < 0 ? "C" : "D";
        else if (dx + dy < -2) c = "W";
        else if (dx + dy > 3) c = "B";
        put(botX + dx, botY + dy, 0.5 + (brOut - d) * 0.1, c);
      }
    }

    // 2. Isometric cylindrical silver piston body (top crown at topY, bottom skirt cut arch!)
    const topY0 = 19 + shiftY;
    const cylBot = 45 + shiftY;
    for (let y = Math.floor(topY0); y <= Math.ceil(cylBot + ry + 1); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const arcTop = topY0 + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const arcBot = cylBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y < arcTop - 0.5 || y > arcBot) continue;

        // Subtle curved bottom skirt cutout showing depth
        const depth = y - arcTop;
        let c;
        if (depth > 4.2 && depth < 6.4) c = u < -0.55 ? "B" : "D";
        else if (depth > 8.6 && depth < 10.8) c = u < -0.55 ? "B" : "D";
        else if (depth > 13.0 && depth < 15.2) c = u < -0.55 ? "B" : "D";
        else {
          if (u < -0.55) c = "W";
          else if (u < -0.15) c = "C";
          else if (u < 0.35) c = "A";
          else if (u < 0.72) c = "S";
          else c = "B";
        }
        // Subtle skirt recess bottom rim highlight
        if (y > arcBot - 1.5) c = u < 0 ? "A" : "D";
        put(x, y, 5 + (1 - Math.abs(u)) * 3, c);
      }
    }

    // 3. Round side wrist-pin boss on front cylinder wall
    const pinY = 39 + shiftY;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.6) continue;
        let c = "S";
        if (d > 3.5) c = dx + dy < 0 ? "C" : "D";
        else if (d < 2.2) c = "D";
        else c = dx + dy < 0 ? "A" : "B";
        put(cx + dx, pinY + dy, 10 + (4.6 - d) * 0.2, c);
      }
    }

    // 4. Flat metallic top crown ellipse (2:1 isometric!)
    for (let y = Math.floor(topY0 - ry - 1); y <= Math.ceil(topY0 + ry + 1); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - topY0) / ry;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        let c = "C";
        if (rr > 0.84) c = u + v < 0 ? "W" : "S";
        else if (u + v < -0.35) c = "W";
        else if (Math.abs(u * 0.7 + v * 0.7) < 0.28) c = "W";
        else if (u + v > 0.45) c = "S";
        else c = "A";
        put(x, y, 12, c);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return piston_iso;
},
function(){
const woodscrew_iso = (() => {
  // 木ねじ　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Axis from lower-left sharp tip to upper-right flat Phillips head
  const dir = [0.76, -0.60, 0.25];
  const dl = Math.hypot(dir[0], dir[1], dir[2]);
  const ax = dir.map(v => v / dl);
  const u0 = [ax[1], -ax[0], 0];
  const ul = Math.hypot(u0[0], u0[1], u0[2]);
  const e1 = u0.map(v => v / ul);
  const e2 = [
    ax[1] * e1[2] - ax[2] * e1[1],
    ax[2] * e1[0] - ax[0] * e1[2],
    ax[0] * e1[1] - ax[1] * e1[0]
  ];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 44;
    const twist = pulse(t, 4, 17, 23, 39);
    const shift = -3.8 * twist;
    const spin = twist * Math.PI * 2.0;

    const ox = 41 + ax[0] * shift, oy = 41 + ax[1] * shift;

    // 1. Tapered threaded shaft (s: -35 tip -> +17 neck -> +26 countersunk head)
    for (let s = -34.5; s <= 26.0; s += 0.45) {
      let baseR = 5.2;
      let isThread = false;
      let isNeck = false;
      let isHead = false;
      if (s < -16) {
        baseR = Math.max(0.7, 5.0 * ((s + 34.5) / 18.5));
      } else if (s < 12) {
        baseR = 5.2;
      } else if (s < 19) {
        baseR = 5.2 + ((s - 12) / 7.0) * 9.8;
        isNeck = true;
      } else {
        baseR = 15.0;
        isHead = true;
      }

      const angStep = baseR > 8 ? 0.14 : 0.22;
      for (let a = 0; a < Math.PI * 2; a += angStep) {
        const rx = e1[0] * Math.cos(a) + e2[0] * Math.sin(a);
        const ry = e1[1] * Math.cos(a) + e2[1] * Math.sin(a);
        const rz = e1[2] * Math.cos(a) + e2[2] * Math.sin(a);
        if (rz < -0.2) continue;

        let rad = baseR;
        isThread = false;
        if (s > -26 && s < 10) {
          // Coarse helical wood screw thread ridge rotating with `spin`!
          const helix = Math.sin(s * 0.92 + a - spin);
          if (helix > 0.35) {
            rad += 2.35 * ((helix - 0.35) / 0.65) * Math.min(1, (s + 26) / 6);
            isThread = true;
          }
        }
        const px = ox + ax[0] * s + rx * rad;
        const py = oy + ax[1] * s + ry * rad;
        const pz = ax[2] * s + rz * rad;
        const lit = -0.5 * rx - 0.65 * ry + 0.55 * rz;
        let c = "S";
        if (isThread) c = lit > 0.45 ? "W" : lit > 0.1 ? "C" : lit > -0.2 ? "A" : "B";
        else if (isHead) c = lit > 0.4 ? "C" : lit > -0.1 ? "A" : "S";
        else if (isNeck) c = lit > 0.45 ? "C" : lit > 0.05 ? "A" : "B";
        else c = lit > 0.4 ? "A" : lit > -0.1 ? "S" : lit > -0.45 ? "B" : "D";
        put(px, py, pz, c);
      }
    }

    // 2. Round upper-right flat head face with rotating Phillips (+) cross groove!
    const hx = ox + ax[0] * 26.0, hy = oy + ax[1] * 26.0, hz = ax[2] * 26.0;
    const hRad = 15.0;
    for (let u = -hRad; u <= hRad; u += 0.55) {
      for (let v = -hRad; v <= hRad; v += 0.55) {
        const d = Math.hypot(u, v);
        if (d > hRad) continue;
        // Rotate local (u, v) to spin the + slot cleanly
        const cS = Math.cos(spin), sS = Math.sin(spin);
        const ru = u * cS + v * sS;
        const rv = -u * sS + v * cS;
        const inCross = (Math.abs(ru) < 2.6 && Math.abs(rv) < 8.4) || (Math.abs(rv) < 2.6 && Math.abs(ru) < 8.4);
        let c = "C";
        if (inCross) {
          c = (Math.abs(ru) < 1.2 && Math.abs(rv) < 1.2) ? "K" : "D";
        } else if (d > hRad - 1.5) {
          c = u + v < 0 ? "W" : "S";
        } else if (u + v < -4) c = "W";
        else if (u + v > 6) c = "S";
        else c = "A";
        const px = hx + e1[0] * u + e2[0] * v;
        const py = hy + e1[1] * u + e2[1] * v;
        const pz = hz + e1[2] * u + e2[2] * v + 0.6;
        put(px, py, pz, c);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woodscrew_iso;
},
function(){
const flatwasher_iso = (() => {
  // 平座金　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 41, cy = 40;
  const outRx = 30.5, inRx = 14.2;

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 46;
    const rock = pulse(t, 3, 17, 22, 41);
    const asp = 0.56 - 0.16 * rock; // tilts forward and rises smoothly!
    const outRy = outRx * asp, inRy = inRx * asp;
    const thick = 4.2 + rock * 2.2;
    const bandX = -32 + (t / 46) * 76;

    // 1. Outer lower side thickness wall (front half)
    for (let y = Math.floor(cy); y <= Math.ceil(cy + outRy + thick + 1); y++) {
      for (let x = Math.ceil(cx - outRx); x <= Math.floor(cx + outRx); x++) {
        const u = (x - cx) / outRx;
        if (Math.abs(u) > 1) continue;
        const rimTop = cy + Math.sqrt(Math.max(0, 1 - u * u)) * outRy;
        const rimBot = rimTop + thick;
        if (y < rimTop || y > rimBot) continue;
        const c = u < -0.5 ? "C" : u < -0.1 ? "A" : u < 0.45 ? "S" : "B";
        ink[y * size + x] = y > rimBot - 1.2 ? "D" : c;
      }
    }

    // 2. Inner hole back side thickness wall (visible inside upper half of the big center hole!)
    for (let y = Math.floor(cy - inRy); y <= Math.ceil(cy + inRy * 0.4 + thick); y++) {
      for (let x = Math.ceil(cx - inRx); x <= Math.floor(cx + inRx); x++) {
        const u = (x - cx) / inRx;
        if (Math.abs(u) > 1) continue;
        const holeTop = cy - Math.sqrt(Math.max(0, 1 - u * u)) * inRy;
        const holeInnerBot = holeTop + thick;
        if (y < holeTop || y > holeInnerBot) continue;
        // Stop inside front edge of the hole!
        const frontHoleY = cy + Math.sqrt(Math.max(0, 1 - u * u)) * inRy;
        if (y > frontHoleY) continue;
        ink[y * size + x] = u < -0.35 ? "D" : u < 0.35 ? "B" : "S";
      }
    }

    // 3. Flat brushed metallic washer ring top face (clean center hole!)
    for (let y = Math.floor(cy - outRy - 1); y <= Math.ceil(cy + outRy + 1); y++) {
      for (let x = Math.ceil(cx - outRx - 1); x <= Math.floor(cx + outRx + 1); x++) {
        const ox = (x - cx) / outRx, oy = (y - cy) / outRy;
        const ro2 = ox * ox + oy * oy;
        if (ro2 > 1) continue;
        const ix = (x - cx) / inRx, iy = (y - cy) / inRy;
        if (ix * ix + iy * iy < 1) continue;

        const ang = Math.atan2(oy, ox);
        const sheen = Math.cos(ang * 2 + 1.0); // brushed radial metallic sheen
        let c = sheen > 0.35 ? "C" : sheen > -0.2 ? "A" : "S";
        if (ro2 > 0.89) c = ox + oy < 0 ? "W" : "S";
        else if (ix * ix + iy * iy < 1.25) c = oy < 0 ? "B" : "W";

        // Crisp traveling light band sweeping left->right across washer surface!
        const distBand = Math.abs((x - cx) + (y - cy) * 0.4 - bandX);
        if (distBand < 3.6) c = "W";
        else if (distBand < 6.4) c = "C";

        ink[y * size + x] = c;
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flatwasher_iso;
},
function(){
const whetstone_iso = (() => {
  // 砥石　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#281524", B: "#575677", S: "#818db3", A: "#acbfdf", W: "#fffefa",
    P: "#ff7f7d", H: "#71303a", J: "#954336", O: "#ce6042",
    T: "#ffad78", I: "#ffce99", s: "#fa9366", t: "#ffdbba", o: "#ec5632",
    Q: "#104967", c: "#198be8", d: "#55cdff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Whetstone aligned along 2:1 iso u-axis pointing upper-right!
  // Let x = cx + u - v, y = cy - (u + v) * 0.5? Wait: standard iso with long u going upper-right:
  // x = cx + u + v, y = cy - u*0.5 + v*0.5 - z
  const HU = 22.0, HV = 11.2, HZ = 16.0;
  const cx = 41, cy = 50;
  function proj(u, v, z) {
    return [cx + u + v, cy - u * 0.5 + v * 0.5 - z, -u + v + z * 0.04];
  }

  function grain(a, b) {
    const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return n - Math.floor(n);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 42;

    // Front-left end face (u = -HU) and front-right long face (v = +HV)
    for (let z = 0; z <= HZ; z += 0.65) {
      const isGray = z < 5.6;
      // Left-front short face (u = -HU)
      for (let v = -HV; v <= HV; v += 0.65) {
        const g = grain(v * 2, z * 2);
        let c;
        if (isGray) c = g > 0.7 ? "A" : z < 1.8 ? "B" : "S";
        else c = z > HZ - 1.6 ? "T" : g > 0.78 ? "O" : g < 0.2 ? "H" : "J";
        const [sx, sy, sz] = proj(-HU, v, z);
        put(sx, sy, sz, c);
      }
      // Right-front long face (v = +HV)
      for (let u = -HU; u <= HU; u += 0.65) {
        const g = grain(u * 2, z * 2);
        let c;
        if (isGray) c = g > 0.78 ? "S" : "B";
        else c = z > HZ - 1.6 ? "O" : g > 0.8 ? "J" : g < 0.25 ? "H" : "o";
        const [sx, sy, sz] = proj(u, HV, z);
        put(sx, sy, sz, c);
      }
    }

    // Wet reddish-brown top surface (z = HZ) with subtle stone grain + moving wet glint!
    const glintU = -28 + (t / 42) * 58;
    for (let u = -HU; u <= HU; u += 0.6) {
      for (let v = -HV; v <= HV; v += 0.6) {
        const g = grain(u * 1.7, v * 2.1);
        const edge = Math.abs(u) > HU - 1.4 || Math.abs(v) > HV - 1.4;
        let c = "O";
        if (edge) c = (u < 0 || v < 0) ? "I" : "s";
        else if (g > 0.84) c = "T";
        else if (g < 0.14) c = "J";
        else if (u < -8 && v < -2) c = "s";
        else c = "O";
        // Soft glossy wet highlight band sweeping down-left -> upper-right
        const gd = Math.abs(u - glintU);
        if (gd < 2.1) c = "W";
        else if (gd < 4.5) c = "t";
        else if (gd < 6.4 && v < 4) c = "I";

        const [sx, sy, sz] = proj(u, v, HZ);
        put(sx, sy, sz + 0.1, c);
      }
    }

    // Cute water droplet beading & rolling down the front-left stone edge!
    const dLife = pulse(t, 5, 13, 28, 37);
    if (dLife > 0.25) {
      const slide = pulse(t, 12, 32, 36, 42);
      const du = -12, dv = HV + 0.7, dz = HZ - 1.5 - slide * 12.5;
      const [dx, dy, dzs] = proj(du, dv, dz);
      const dr = 2.6 * dLife;
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox, oy * 0.85);
          if (d > dr) continue;
          let c = "c";
          if (ox < -0.5 && oy < -0.5) c = "W";
          else if (oy > 0.8 || ox > 1.0) c = "Q";
          else if (oy < 0) c = "d";
          put(dx + ox, dy + oy, dzs + 3, c);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whetstone_iso;
},
function(){
const tweezers_iso = (() => {
  // ピンセット　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 40;
    const sq = pulse(t, 3, 10, 12, 18) + pulse(t, 19, 25, 27, 36);
    const spread = 0.145 * (1 - sq * 0.88); // pinches closed twice per loop!

    // Joined heel at lower-left pointing toward upper-right
    const jx = 18, jy = 62;
    const baseAng = -0.68;

    function drawBlade(side, angOff, zOff) {
      const ang = baseAng + angOff;
      const ux = Math.cos(ang), uy = Math.sin(ang);
      const nx = -uy, ny = ux;
      const len = 62;
      for (let s = 0; s <= len; s += 0.55) {
        const q = s / len;
        // Blade narrows cleanly from flat joined base toward sharp pointed tip
        const hw = q < 0.72 ? 3.2 - q * 0.8 : Math.max(0.55, 2.62 * (1 - (q - 0.72) / 0.28));
        const gripBand = s > 20 && s < 38 && Math.floor(s) % 3 === 0;
        for (let d = -hw; d <= hw; d += 0.55) {
          const px = jx + ux * s + nx * d;
          const py = jy + uy * s + ny * d;
          let c = side < 0 ? "C" : "A";
          if (side < 0) {
            if (d < -hw * 0.35) c = "W";
            else if (gripBand && Math.abs(d) < hw * 0.7) c = "S";
            else if (d > hw * 0.55) c = "S";
          } else {
            if (gripBand && Math.abs(d) < hw * 0.7) c = "D";
            else if (d < -hw * 0.35) c = "C";
            else if (d > hw * 0.45) c = "B";
            else c = "A";
          }
          // Extruded 3D side edge thickness (lower-right dark bevel)
          put(px + 2.0, py + 2.2, zOff - 1.5, side < 0 ? "S" : "B");
          put(px, py, zOff + (side < 0 ? 2 : 0), c);
        }
      }
    }

    // Draw back blade (+spread) and front blade (-spread)
    drawBlade(1, spread, 0);
    drawBlade(-1, -spread, 5);

    // Smooth curved welded rear heel joining both blades at lower-left
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.8) continue;
        let c = dx + dy < -1.5 ? "C" : dx + dy > 2.0 ? "B" : "A";
        put(jx + dx + 1.5, jy + dy + 1.5, 1, "B");
        put(jx + dx, jy + dy, 8, c);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tweezers_iso;
},
function(){
const pipewrench_iso = (() => {
  // パイプレンチ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function bar3D(x0, y0, x1, y1, hw, thick, zBase, shadeFn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    const nx = -uy, ny = ux;
    const ex = 3.2, ey = 2.8;
    for (let s = 0; s <= len; s += 0.6) {
      for (let d = -hw; d <= hw; d += 0.6) {
        const px = x0 + ux * s + nx * d;
        const py = y0 + uy * s + ny * d;
        const cFront = shadeFn("front", s / len, d / hw);
        const cSide = shadeFn("side", s / len, d / hw);
        put(px + ex, py + ey, zBase - thick, cSide);
        put(px + ex * 0.5, py + ey * 0.5, zBase - thick * 0.5, cSide);
        put(px, py, zBase + 1, cFront);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 40;
    const close = pulse(t, 3, 16, 22, 37);
    const jawShift = 5.0 * close;

    // 1. Movable right-angle silver upper hook jaw sliding inward toward fixed lower jaw!
    const hx = 51 - jawShift * 0.68, hy = 29 + jawShift * 0.68;
    // Shank sliding inside collar
    bar3D(35 - jawShift * 0.68, 43 + jawShift * 0.68, hx, hy, 4.4, 3, 3.5, (f, s, d) => {
      if (f === "side") return "B";
      return d < -0.35 ? "C" : d > 0.45 ? "B" : "A";
    });
    // Right-angle hook head curving down-right with serrated teeth!
    bar3D(hx - 1, hy - 1, hx + 15, hy + 13, 4.8, 3.5, 4.0, (f, s, d) => {
      if (f === "side") return "D";
      if (d < -0.45) return s < 0.7 ? "W" : "C";
      if (d > 0.62 && s > 0.25 && Math.floor(s * 12) % 2 === 0) return "D"; // serrated teeth!
      return d > 0.4 ? "S" : "A";
    });

    // 2. Heavy red ergonomic wrench handle extending lower-left -> upper-right housing!
    bar3D(14, 65, 46, 33, 4.8, 4, 6.0, (f, s, d) => {
      if (f === "side") return "M";
      if (s < 0.14) {
        // Hanging hole hint near handle end
        if (Math.hypot((s - 0.08) * 14, d) < 0.55) return "K";
      }
      return d < -0.42 ? "P" : d > 0.45 ? "E" : "R";
    });
    // Wide chunky red housing collar cradling the movable jaw & nut wheel
    bar3D(36, 44, 51, 30, 8.2, 4.5, 6.5, (f, s, d) => {
      if (f === "side") return "M";
      if (Math.abs(d) > 0.75) return d < 0 ? "P" : "M";
      if (s > 0.28 && s < 0.72 && Math.abs(d) < 0.55) return "K"; // dark slot window for wheel!
      return d < -0.25 ? "P" : "R";
    });
    // Fixed lower jaw head protruding right-down facing the movable hook teeth!
    bar3D(45, 36, 56, 46, 4.2, 3.8, 5.5, (f, s, d) => {
      if (f === "side") return "B";
      if (d < -0.58 && s > 0.15 && Math.floor(s * 10) % 2 === 0) return "D";
      return d < -0.2 ? "C" : d > 0.45 ? "B" : "A";
    });

    // 3. Dark knurled adjustment nut wheel spinning inside collar window
    const wx = 43.5, wy = 37.5;
    for (let s = -4.8; s <= 4.8; s += 0.7) {
      const kShift = (close * 8) % 2;
      const stripe = Math.floor(s + kShift) % 2 === 0;
      for (let d = -3.6; d <= 3.6; d += 0.7) {
        const px = wx + s * 0.7 + d * 0.7;
        const py = wy - s * 0.7 + d * 0.7;
        put(px, py, 11, stripe ? (d < -1 ? "S" : "B") : "D");
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pipewrench_iso;
},
function(){
const staplegun_iso = (() => {
  // タッカー　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    M: "#7a1536", R: "#f33743", P: "#ff7f7d"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 38, cy = 46;
  function proj(u, d, z) {
    // u: left->right along gun body, d: depth back-right, z: up
    return [cx + u * 0.96 + d * 0.72, cy + u * 0.22 - z + d * 0.36, -d + u * 0.04 + z * 0.02];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 42;
    const squeeze = pulse(t, 4, 12, 15, 23) + pulse(t, 24, 30, 32, 39);
    const kick = (t === 13 || t === 31) ? 2.5 : 0;

    // 1. Lower-right metallic staple outlet anvil foot (kicks down slightly on fire!)
    for (let u = 16; u <= 24; u += 0.7) {
      for (let d = 0; d <= 9; d += 0.7) {
        for (let z = -19 - kick; z <= -12; z += 0.7) {
          const [sx, sy, sz] = proj(u, d, z);
          const c = d < 1 ? "A" : z < -17 - kick ? "D" : "B";
          put(sx, sy, sz - 0.5, c);
        }
      }
    }

    // 2. Chunky right-facing isometric silver staple gun body with large hollow hand cut-out!
    const zLift = kick * 0.8;
    const depth = 11.0;
    function inBody(u, z) {
      if (u < -26 || u > 24 || z < -13 || z > 15) return false;
      // Sloped upper-front bevel
      if (u > 14 && z > 15 - (u - 14) * 0.5) return false;
      if (u < -20 && z > 15 - (-20 - u) * 0.6) return false;
      // Hollow rectangular grip window showing background straight through!
      if (u > -17 && u < 7 && z > -5 && z < 8) return false;
      return true;
    }

    for (let d = depth; d >= 0; d -= 0.9) {
      const isFront = d < 0.8;
      for (let z = -13; z <= 15; z += 0.7) {
        for (let u = -26; u <= 24; u += 0.7) {
          if (!inBody(u, z)) continue;
          // Only draw interior/outer walls on back slices for speed!
          if (!isFront && d < depth - 0.8) {
            const edge = !inBody(u + 0.8, z) || !inBody(u - 0.8, z) || !inBody(u, z + 0.8) || !inBody(u, z - 0.8);
            if (!edge) continue;
          }
          let c = "A";
          if (!isFront) {
            c = z > 13 ? "C" : (u > 22 ? "S" : "B");
          } else {
            if (z > 13.0) c = "W";
            else if (z < -10.5) c = "D";
            else if (z < -6.5) c = "S";
            else if (u > 15 && z > -4 && z < 6) c = "C";
            else if (u > 18) c = "S";
            else if (u > -4 && u < 4 && z > -9 && z < -5) c = "R"; // red safety rivet accent!
            else if (z > 8) c = "C";
            else c = "A";
          }
          const [sx, sy, sz] = proj(u, d, z + zLift);
          put(sx, sy, sz, c);
        }
      }
    }

    // 3. Red hinged squeeze handle lever floating up-left from rear-top pivot!
    const pivotU = 13, pivotZ = 15 + zLift;
    const leverAng = 0.44 * (1 - squeeze * 0.78); // positive tilts up-left!
    const cL = Math.cos(leverAng), sL = Math.sin(leverAng);
    for (let s = 0; s <= 35; s += 0.65) {
      for (let d = 1.0; d <= 9.5; d += 0.95) {
        const u = pivotU - s * cL;
        const z = pivotZ + s * sL;
        for (let th = 0; th <= 4.6; th += 0.7) {
          const isTop = th > 3.2;
          const isSide = d > 8.2;
          const c = isTop ? (s > 24 ? "P" : "P") : isSide ? "M" : th < 1.2 ? "M" : "R";
          const [sx, sy, sz] = proj(u, d, z + th);
          put(sx, sy, sz + 0.5, c);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return staplegun_iso;
},
function(){
const hosereel_iso = (() => {
  // ホースリール　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff",
    H: "#773520", J: "#af5126", O: "#e67926", G: "#ffbf24", Y: "#fff18b",
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Isometric drum axis runs from front-left (x-, y+) to back-right (x+, y-)
  const cx = 36, cy = 43;
  function proj(u, v, z) {
    // u: along spool axle toward back-right, v: perpendicular front-right, z: up
    return [cx + u * 0.78 + v * 0.65, cy - u * 0.42 + v * 0.36 - z, -u + v * 0.7 + z * 0.06];
  }

  function frameTube(x0, y0, z0, x1, y1, z1, r, colHi, colLo) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const q = i / steps;
      const [sx, sy, sz] = proj(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, z0 + (z1 - z0) * q);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        put(sx + dx, sy + dy, sz + (r - Math.hypot(dx, dy)) * 0.2, dx + dy < -0.5 ? colHi : colLo);
      }
    }
  }

  function drawFlange(uPos, outerR, rot) {
    const thick = 2.6;
    for (let u = uPos; u <= uPos + thick; u += 0.9) {
      for (let z = -outerR; z <= outerR; z += 0.8) {
        for (let v = -outerR; v <= outerR; v += 0.8) {
          const r = Math.hypot(v, z);
          if (r > outerR) continue;
          const isFront = u < uPos + 0.9;
          const ang = Math.atan2(z, v) + rot;
          const spoke = Math.abs(Math.sin(ang * 3)) < 0.25 && r > 5 && r < outerR - 3.5;
          let c = "b";
          if (isFront) {
            if (r > outerR - 2.2) c = (z - v > 0) ? "n" : "c";
            else if (spoke) c = "a";
            else if (r < 6.0) c = "d";
            else c = (z > 4 ? "d" : z < -6 ? "b" : "c");
          } else {
            c = r > outerR - 2 ? "b" : "a";
          }
          const [sx, sy, sz] = proj(u, v, z);
          put(sx, sy, sz + (isFront ? 0.3 : 0), c);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const reelIn = pulse(t, 1, 20, 27, 47);
    const rot = reelIn * Math.PI * 2;

    // 1. Isometric tubular dark metallic stand frame (bottom sled + back handle arch)
    frameTube(-18, -14, -19, 14, -14, -19, 2.1, "A", "B");
    frameTube(-18, 14, -19, 14, 14, -19, 2.1, "A", "B");
    frameTube(-18, -14, -19, -18, 14, -19, 2.1, "C", "B");
    frameTube(14, -14, -19, 14, 14, -19, 2.1, "S", "D");
    // Uprights holding axle
    frameTube(-14, 0, -19, -14, 0, 0, 2.2, "C", "B");
    frameTube(12, 0, -19, 12, 0, 0, 2.2, "S", "D");
    // Top carry handle behind spool
    frameTube(-16, -11, -18, -16, -11, 18, 2.0, "A", "B");
    frameTube(12, -11, -18, 12, -11, 18, 2.0, "S", "D");
    frameTube(-16, -11, 18, 12, -11, 18, 2.2, "W", "S");

    // 2. Back blue spool flange
    drawFlange(7.5, 16.5, rot);

    // 3. Coiled bright green garden hose wrapped between flanges (5 snug ribbed coils!)
    for (let i = 0; i < 5; i++) {
      const u = -8.0 + i * 3.4;
      const coilR = 13.6 + (i % 2) * 0.4;
      for (let a = 0; a < Math.PI * 2; a += 0.12) {
        const v = Math.cos(a) * coilR;
        const z = Math.sin(a) * coilR;
        const [sx, sy, sz] = proj(u, v, z);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy > 4.6) continue;
          const lit = Math.sin(a) - Math.cos(a) * 0.3;
          let c = lit > 0.5 ? "L" : lit > -0.2 ? "U" : lit > -0.65 ? "N" : "V";
          if (dy > 1.2) c = "V";
          put(sx + dx, sy + dy, sz + (2 - Math.hypot(dx, dy)) * 0.25, c);
        }
      }
    }

    // 4. Short green hose tail extending RIGHT with brass nozzle (retracts in/out as crank turns!)
    const ext = 27.5 - reelIn * 10.5;
    for (let s = 0; s <= ext; s += 0.8) {
      const q = s / Math.max(1, ext);
      const [sx, sy, sz] = proj(2, 12 + s, -12 - Math.sin(q * Math.PI) * 2.2);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4.8) continue;
        put(sx + dx, sy + dy, sz + 5, dy < -0.5 ? "L" : dy > 1.1 ? "V" : "U");
      }
    }
    // Brass spray nozzle tip
    const [nx, ny, nz] = proj(2, 12 + ext + 3.5, -12);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (Math.abs(dy) > 2.4 + (dx > 0 ? 0.5 : -0.2)) continue;
      put(nx + dx, ny + dy, nz + 6, dy < -0.8 ? "Y" : dy < 0.8 ? "G" : dy < 2 ? "O" : "H");
    }

    // 5. Front blue spool flange
    drawFlange(-12.5, 16.5, rot);

    // 6. Rotating front crank arm & grip knob
    const cv = Math.cos(rot + 0.5) * 10.5, cz = Math.sin(rot + 0.5) * 10.5;
    frameTube(-14.5, 0, 0, -14.5, cv, cz, 2.1, "W", "A");
    // Handle knob protruding forward-left
    frameTube(-14.5, cv, cz, -20.5, cv, cz, 2.7, "d", "a");

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hosereel_iso;
}
]);
