window.pixelBatch("1-16bit",[
function(){
const knight_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828"
  };

  const cape = { x: 7, y: 38, rows: [
    "..................KKKKK......",
    "..............KKKKKKKKKK.....",
    "..........KKKKKKKKKMMMKKK....",
    "........KKKKKKKMMMEEMMMKKK...",
    ".......KKKKMMMERRREMMMMMKKK..",
    ".....KKKKMMRRRRRREMMMMMMMKK..",
    "....KKKKRRPPRRREEMMMMMMMMKKK.",
    "...KKKRPPPRRRREEEMMMMMMMMMKKK",
    "..KKKRRRRRRREEEEMMMMMMMMMMMKK",
    "..KKMRRRRRREEEEMMMMMMMMMMMKKK",
    "..KKRRRRRREEEEMMMMMMMMMMMMKK.",
    ".KKKRREEEEEEEEEMMMMMMMMMMKKK.",
    ".KKREEEEEEEEEEEMMMMMMMMMKKK..",
    ".KKEEEMMMMMEEEEEMMMMMMMMKK...",
    "KKKEEMMMMMMMMEEEMMMMMMMKKK...",
    "KKEEMMMMKMMMMMMEEMMMMMMKK....",
    "KKEMMMKKKKMMMMMMMMMMMMKKK....",
    "KKMMKKKKKKKKMMMMMMMMMKKK.....",
    "KKKKKKK..KKKKMMMMMMMMKK......",
    ".KKKK......KKKKKMMMMKKK......",
    "............KKKKKKKKKK.......",
    "...............KKKKKK........"
  ] };

  const armor = { x: 18, y: 36, rows: [
    "........KKKKKKKKKKKKKKK........",
    "......KKKKKKKKKKKKKKKKKKK......",
    ".....KKKKMMMMMMMMMMMMMKKKK.....",
    "....KKKMMMMMMMMMMMMMMMMMKKK....",
    "...KKKMEEHEEEEEEMMMMMMMMMKKK...",
    "..KKKEEHGGGHRRREEEEEEEEEEMKKK..",
    "..KKMMEGYYGGPPPRRRRRRRRRMMMKK..",
    "..KKDMHGYYGGHRRRRRRRRREEMMKKK..",
    ".KKKDWMGGGGGRRRRRRRREEEMMKKK...",
    ".KKDSWWHGGGHEEEEEEEEEMMMKKK....",
    "KKKDSAAADHMMMMMEEEEMMMMMKK.....",
    "KKDGGGGGGOOOSDAASSSCCCBBKK.....",
    "KKKDDDDDDDDDDDKKKKKKCCBBKKK....",
    ".KKDDDDDDDDKKKYYYGGKDDDDDKK....",
    ".KKKBCCABBBKHKGHHHGKHHHDDKK....",
    ".KKKKCCABBBKHKGHHHGKHHHDDKK....",
    ".KKKKAAABBBKDKGGGGGKDDDDDKKK...",
    ".KKKKKBBBKKKAKKKKKKKCCABBBKK...",
    "..KKKKKKKKKAAAAASSSCCCABBBKK...",
    "...KKKKKKBBBBBAASSSABBBBBDKK...",
    "....KKKDDDBBBBBBBBBBBBBDDDKK...",
    "....KKBBCCCAABBKKKBBBCCCAAKKKK.",
    "...KKKSSCCCAASBKKKBSSCCCAASKKKK",
    "...KKBSSSSSBBBBKKKBSSSSSBBBBBKK",
    "...KKBDDDDDDDDBKKKBDDDDDDDDBBKK",
    "...KKBBBBBBBBBBKKKBBBBBBBBBBBKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const plume = { x: 7, y: 8, rows: [
    "..........KKKKKKKKKKKKK........",
    "........KKKKKKKKKKKKKKKKK......",
    "......KKKKKRRRRRRRRRRRKKKKK....",
    "....KKKKKRRRWWWPPPPPRRREKKKK...",
    "...KKKKRRRPPPPPPPPRRRRRRREKKK..",
    "...KKRRRPPPPPPRRRRRRRRRRRREKK..",
    "..KKKRRPPPRRRRRRRRRRRRRRRREKKK.",
    "..KKERRRRRRRRRREEEEEMMMRRRREKK.",
    ".KKKRRRRRRRRREEEEEMMMMMMMMREKKK",
    ".KKERRRRREREEEEEMMMMMMMMMMEEEKK",
    ".KKRRRREEEEEEEEKKKKKKEMMMMEEKKK",
    "KKKRREEEEEEEEEKKKKKKKKEEMMEKKK.",
    "KKEEEEKEEEKEEKKK....KKKKEKKKK..",
    "KKEEKKEEKKKEKKK......KKKKKKK...",
    "KKKKKKEKKKKKKK.........KKK.....",
    ".KKKKKKKK.KKK..................",
    ".....KKK......................."
  ] };

  const helm = { x: 17, y: 15, rows: [
    "...........KKKKKKKKK..............",
    "..........KKKKKKKKKKK.............",
    "..........KKGYYGGOOKKKK...........",
    ".......KKKKKGYYGGOOKKKKKKK........",
    "......KKKKKACCCCCCCAASKKKKK.......",
    "....KKKKACCCCCCCCCCCCSSSSKKK......",
    "...KKKKCCCCWWWWWWWCCCCSSSSKKK.....",
    "..KKKACCCWWWWWWWWCCCCCSSSSSKKK....",
    "..KKACCCWWWWWWWWCCCCCCCSSSSSKKK...",
    ".KKKCCCWWWWWWWCCCCCCCCCSSSSSSKKK..",
    ".KKACCWWWWWWCCCCCCCCCCCSSSSSSSKK..",
    "KKKACCWWWWWCCCCCCCCCCCCCSSSSSSKKK.",
    "KKAACWWDDDDDCCDDDDDDDDDDDDDDDDDKKK",
    "KKAACWDDGGODDDDSSSWWWWWWWWWAAAADKK",
    "KKAACDDYYGGODDSKKKKKKKKKKKKKKKKKKK",
    "KKSAADGYYGGGODKDDDDDDKKKKKKKKKKKKK",
    "KKSAADGGGHHGODKKKKKKKKKKKKKKKKKKKK",
    "KKBSADOGGHHOODKKKKKKKKKKKKKKKKKKKK",
    "KKKSADDOGGOODDAKKKKKKKKKKKKKKKADKK",
    ".KKBSADDOOODDSSAAAAAAACCCSSCCCAKKK",
    ".KKBBSSDDDDDSSSAABAABACBCSSCCCAKK.",
    ".KKKBBSSAAADSSSAABAABACBCSSCCCSKK.",
    "..KKKBBSSSSDSSSAABAABACBCSSCCSDKK.",
    "...KKKBBSSSDDSSSAAAAAACCCSSCSDKKK.",
    "....KKKBBBBSDDDSSSAAAACCCSSSDKKK..",
    ".....KKKKBBBBBDDDSSSSSSSSSSDKKK...",
    "......KKKKKKBBBBDDDDDDDDDDDKKK....",
    "........KKKKKKKKKKKKKKKKKKKKK.....",
    "...........KKKKKKKKKKKKKKKKK......"
  ] };

  const sword = { x: 39, y: 30, rows: [
    "....................KKKK.",
    ".................KKKKKKKK",
    "...............KKKKKKCCKK",
    "..............KKKKCCCCCKK",
    ".............KKKCWWCCSBKK",
    "............KKKCWWWCSSBKK",
    "...........KKKCWWWCSSSKKK",
    "..........KKKCWWWCSSSBKK.",
    ".........KKKBWWWCSSSSBKK.",
    "........KKKBWWWCSSASBKKK.",
    "......KKKKBCWWCSSASBKKK..",
    "......KKKKCWWWSSASBKKK...",
    "......KKKCWWWCSASBKKK....",
    ".....KKKCWWWCSASBKKK.....",
    "....KKKCWWWCSASBKKK......",
    "...KKKCWWWCSASSKKK.......",
    "..KKKBWWWCSASSKKK........",
    ".KKKBCWWCSASSKKK.........",
    ".KKBCCCCSASSKKK..........",
    ".KKCCCCSASSKKK...........",
    "KKKBCCSSSSKKK............",
    "KKBBBBCSSKKK.............",
    "KKBBBBBBKKK..............",
    "KKBBBKKKKK...............",
    "KKKKKKKKK................",
    ".KKKKK..................."
  ] };

  const grip = { x: 35, y: 42, rows: [
    ".....KKKKKK........",
    "....KKKKKKKK.......",
    "....KKYYYOKKKKKK...",
    "....KKYYYOOKKKKKK..",
    "....KKOGGGHHHHHKK..",
    "...KKKKOGHYYGHHKK..",
    "..KKKKKKKHYYGHHKK..",
    ".KKKKKAAAKKGGHOKKK.",
    ".KKKKAWWWAKKHGOOKKK",
    ".KKKAAWWWAAKGGGOOKK",
    ".KKKBAAAAABKOGGGOKK",
    "KKKKBBAASSBKKOGGOKK",
    "KKOKKBBBSSKKKKKKKKK",
    "KKOGKKBBBKKKKKKKKK.",
    "KKOOOOKKKKKKK......",
    "KKKOOOKKKKKK.......",
    ".KKKKKKKKK.........",
    "..KKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function flutter(part, phase, amplitude) {
    const width = part.rows[0].length;
    for (let i = 0; i < width; i++) {
      const flex = 1 - i / width;
      const dy = Math.round(amplitude * flex * Math.sin(phase - flex * 2.7));
      part.rows.forEach((row, j) => dot(part.x + i, part.y + j + dy, row[i]));
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wind = frame % 24 * Math.PI / 12;
    flutter(cape, wind, 2.4);
    paint(armor);
    flutter(plume, wind + 1.65, 1.8);
    paint(helm);
    paint(sword, 2);
    paint(grip, 2);

    const t = frame % 48;
    if (t >= 10 && t <= 19) {
      const x = 52 + t - 10, y = 45 - (t - 10);
      const radius = [0,1,3,5,3,2,1,3,1,0][t - 10];
      if (radius >= 3) {
        for (const dx of [-1, 1]) {
          for (const dy of [-1, 1]) dot(x + dx, y + dy, "W");
        }
      }
      for (let i = -radius; i <= radius; i++) {
        dot(x + i, y, "W");
        dot(x, y + i, "W");
      }
    }
    return canvas;
  };
})();
return knight_16bit;
},
function(){
const fox_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#ff8d69", G: "#ff9c32", H: "#733828", T: "#bd4825",
    F: "#f47a24", J: "#ffcf6a", L: "#dfac87", I: "#fff0cc",
    Q: "#f58962"
  };

  const tail = { x: 10, y: 24, rows: [
    "......KKK..................",
    ".....KKKKKK................",
    ".....KKIKKKKK..............",
    ".....KKIIIKKKKK............",
    ".....KKIWIIIKKKK...........",
    "....KKKIWWWIIIKKK..........",
    "....KKLIWWWWWIIKKK.........",
    "....KKLIWWWWIIIIKK.........",
    "...KKKIIWWWIIIIIKKK........",
    "...KKLIWWWIIIIIIIKK........",
    "..KKKIIWWWIIIIIIIKK........",
    "..KKIIIIWIIIIIIIIKK........",
    ".KKKIIIIIIIIIIIIIKK........",
    ".KKLLIIIIIIIIIIIIKK........",
    "KKKLLIIIIIIIIIIILKK........",
    "KKLLLLIIILIIIILLLKK........",
    "KKLLLLIIILLIIILLLKKK.......",
    "KKLLLLIILLLLLILLLLKK.......",
    "KKLLLLIILLLLLLLGGLKK.......",
    "KKLLLLILLGGGLLLGGFKK.......",
    "KKLLFFLLLGGGGGLGGFKKK......",
    "KKTTTFLLGGGGGGGGGFKKKK.....",
    "KKTTTFFLGGGGGGGGGFFTKKKK...",
    "KKTTTFFFGGGGGGGGGFFTTKKKK..",
    "KKTTTFFFFGGGGGGGGFFFTTTKKK.",
    "KKKTTTFFFGGGGGGGGGGFFTTTKKK",
    ".KKTTTFFFFGGGGGGGGGFFFTTTKK",
    ".KKTTTTFFFGGGGGGGGFFFFTTTKK",
    ".KKKTTTFFFFGGGGGGFFFFFTTTKK",
    "..KKTTTTFFFFFGGFFFFFFFTTTKK",
    "..KKKTTTTFFFFFFFFFFFFFTTTKK",
    "...KKKTTTTTFFFFFFFFFFFTTTKK",
    "....KKKTTTTTTFFFFFFFFFTTTKK",
    ".....KKKTTTTTTTTTFFFFFTTTKK",
    "......KKKTTTTTTTTTTTTTTTTKK",
    ".......KKKTTTTTTTTTTTTTTTKK",
    "........KKKKTTTTTTTTTTTTTKK",
    ".........KKKKKTTTTTTTTTTTKK",
    "...........KKKKKKKKKKKKKKKK",
    ".............KKKKKKKKKKKKK."
  ] };

  const body = { x: 26, y: 30, rows: [
    "...........KKK....................",
    "..........KKKKKK..................",
    "..........KKFKKKKK................",
    "..........KKFFFKKKKK..............",
    "..........KKFFFFFKKKKK............",
    "..........KKFFFFFFFKKKKK..........",
    "..........KKFFFFFFFFFKKKKK........",
    "..........KKFFFFFFFFFFFKKKK.......",
    ".........KKKFFFLLLLLLLLLLKKKK.....",
    "........KKKFFFFLLLLLLLLLLLKKKK....",
    "........KKFFFFFLLIIIIILLLLLLKKK...",
    ".......KKKFFFFFLLIIIIIIIIIILLKKK..",
    "......KKKFFFFFLLLIIIIIIIIIILLLKK..",
    ".....KKKFFFFFFLLIIIIIIIIIIIILKKK..",
    ".....KKFFFFFFFLLIIIIIIIIIIIILKK...",
    "....KKKFFGFFFFLLIIIIIIIIIIIILKKK..",
    "...KKKGGJJJJGFFLLIIIIWWIIILLLLKK..",
    "..KKKGGJJJGGGGFFLLIIIWWWWILHKKKK..",
    ".KKKGGJJJGGGGGGFLLLIIIWWWILHKKK...",
    ".KKFGJJJGGGGGGGFFLIIIIIIIILHKK....",
    "KKKGGJJFFFFFGGGTFLLIIIIIILLHKK....",
    "KKTFGGFFFFFFFGGTTLLLLIIIILLHKK....",
    "KKTFFFFFFFFFFFGTTTLLLIIILLHHKK....",
    "KKTFFFFFFFFFFFFTTTTLLLIILHHHKK....",
    "KKTFFFFFFFFFFFFTTTTLLLILHHHHKK....",
    "KKTFFFFFFFFFFFFDDTTFLLLHDDDDKK....",
    "KKKTFFFFFFFFFFKDDDDDLLHHDDDDKKK...",
    ".KKTTFFFFFFHHFKKDDDDDFFKKDDDKKKKK.",
    ".KKKTTTTTHHHHHKKDDDDDDTKKDDDDHKKKK",
    "..KKKTTTTDBBBDKKDDDBBBBKKDDDBBBDKK",
    "...KKTTTTDDDDDKKDDDDDDDKKDDDDDDDKK",
    "...KKKKHDDDDDDKKDDDDDDDKKDDDDDDDKK",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const head = { x: 29, y: 11, rows: [
    ".....KKK.............................",
    "...KKKKKKK................KKK........",
    "..KKKKDKKKK.............KKKKKK.......",
    "..KKDDDDDKKK...........KKKKDKK.......",
    "..KKDDDDDDKKKK........KKKDDDKK.......",
    "..KKDDDDDDDKKKK......KKKDDDDKK.......",
    "..KKDDDDFDDDDKKK....KKKDDDDDKK.......",
    "..KKDDFFFGFDDDKKK..KKKDDDDDDKK.......",
    "..KKDFFGGGGFFDDKK.KKKDDDDTDDKK.......",
    "..KKDFFHGGGGGFDKKKKKDDDTTTDDKK.......",
    "..KKDFFHHGGGGGFDKKKDDDTTTHDDKK.......",
    "..KKDFFHQHHGGGGFDKDDTTTHHHDDKK.......",
    "..KKDDFHQQHHGGGGDGGGFHHHHHTDKK.......",
    "..KKDDFFQQQHHGGGGDJJJJJFHHTDKK.......",
    "..KKDDFFHQQQHGGGGFJJJJJJJFTDKK.......",
    "..KKKDFFHQQQHHGGGGJJGGGJJJGDKK.......",
    "...KKDFFHQFQQHFGGGJJJGGGGGGGKKK......",
    "...KKKDFHFFQFFFGGGGGGGGGGGGGFKK......",
    "...KKKDFFFFFFFFGGGGGGGGGGGGGFKKK.....",
    "..KKKFGFFFFFFFFGGGGGGGGGGGGGGFKK.....",
    "..KKFTFFGGFFFFGGGGGGGGGGGGGGGFKKKKKK.",
    ".KKKTTTTFFFGGGGGGGGGGGGGGGGGGFFKKKKKK",
    ".KKFTTTTTFFFFGGGGGGGGGGGGGGGIIKBBBKKK",
    "KKKTTTTTTFLFFFLGGGGGGGGGGGIIWWKKKKKKK",
    "KKTTTTTTLLIILFLRRRRGGGGGIIWWWWKKKKKKK",
    "KKKKFTLLIIIIIILRRRRGGGIIWWWWWWWKKKKKK",
    ".KKFLLIIIIIIIIIIIIIIIIIIIIIIIHHHKKKKK",
    ".KKKFLLLIIIIIIIIIIIIIIIIIIHHHIIILKKK.",
    "..KKKKFLLLLIIIIIIIIIIIIIIIIIIILLKKK..",
    "...KKKKKFLLLLLLIIIIIIIIIIIIILLKKKK...",
    ".....KKKKKKLLLLLLLLLLLLLLLLLLKKKK....",
    ".......KKKKKKKKKKLLLLLLLLKKKKKK......",
    "..........KKKKKKKKKKKKKKKKKKKK.......",
    "................KKKKKKKKKK..........."
  ] };

  const eye = { x: 48, y: 28, rows: [
    "..KKK.",
    ".KKKKK",
    "KKWWKK",
    "KKWWKK",
    "KKKKKK",
    ".KDDDK",
    ".KHHHK",
    "..KKK."
  ] };

  const closed = { x: 49, y: 32, rows: [
    "K...K",
    "KKKKK",
    ".KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sway = Math.round(4 * Math.sin((frame % 32) * Math.PI / 16 - 0.8));
    const bends = sway < 0 ? [14, 10, 8, 5] : [16, 8, 5, 3];
    tail.rows.forEach((row, j) => {
      let dx = Math.round(-3 * Math.min(1, (39 - j) / 14));
      for (let k = 0; k < Math.abs(sway); k++) {
        if (j < bends[k]) dx += Math.sign(sway);
      }
      for (let i = 0; i < row.length; i++) {
        dot(tail.x + i + dx, tail.y + j, row[i]);
      }
    });
    paint(body);
    paint(head);
    const blink = frame % 48;
    paint(blink === 31 || blink === 32 ? closed : eye);
    return canvas;
  };
})();
return fox_16bit;
},
function(){
const mushroom_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", H: "#733828", U: "#c57848",
    L: "#f3bb79", I: "#ffebba", V: "#226337", N: "#51b543",
    Z: "#aae85b"
  };

  const stem = { x: 20, y: 32, rows: [
    ".....KKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKK....",
    "....KKUUUUUUUUUUUUUUUUUKK....",
    "....KKUUUUUUUUUUUUUUUUUKK....",
    "...KKKUUUUUUUUUUUUUUUUUKKK...",
    "...KKUUUUUUUUUUUUUUUUUUUKK...",
    "...KKUUUUUUUUUUUUUUUUUUUKK...",
    "...KKUUUUUUUUUUUUUUUUUUUKK...",
    "..KKKUUUUUUUUUUUUUUUUUUUKKK..",
    "..KKUUUUUUUUUUUUUUUUUUUUUKK..",
    "..KKUUUUUUUUUUUUUUUUUUUUUKK..",
    "..KKUULLLLLLLLLLLLLLLLLUUKK..",
    ".KKKULLLLLLLLLLLLLLLLLLUUKKK.",
    ".KKULLLLLLLLLLLLLLLLLLLUUUKK.",
    ".KKLIIIWWWWWIIIIIIIIIILLUUKK.",
    "KKKLIIIWWWWIIIIIIIIIIILLUUKKK",
    "KKLIIIWWWWWIIIIIIIIIIIILLUUKK",
    "KKLIIIWWWWWIIIIIIIIIIIILLUUKK",
    "KKLIIWWWWWWIIIIIIIIILIILLUUKK",
    "KKLIIWWWWWIIIIIIIIIILIILLUUKK",
    "KKLIIWWWWWIIIIIIILLILIILLUUKK",
    "KKKLIIWWWWIIIIIIILLILILLUUKKK",
    ".KKLIIWWWWIIIIIIILLIIILLUUKK.",
    ".KKKLIIIWWIIIIIIILLIILLUUKKK.",
    "..KKKLIIIIIIIIIIIIIILLUUKKK..",
    "...KKKULIIIIIIIIIILLUUUKKK...",
    "....KKKUULIIIIIILLUUUUKKK....",
    ".....KKKKKUUUUUUUUUKKKKK.....",
    "......KKKKKKKKKKKKKKKKK......",
    ".........KKKKKKKKKKK........."
  ] };

  const cap = { x: 8, y: 9, rows: [
    ".....................KKKKKKKKKKK.....................",
    ".................KKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKRRRRRRREEKKKKKKKK..............",
    ".............KKKKKRRRRRRRRRRRRRRREEKKKKK.............",
    "...........KKKKRRRRRRRPPPRRRRRRRRRREEEKKKK...........",
    "..........KKKKRRRRRPPPPPIIIIRRRRRRRRREEKKKK..........",
    "........KKKKRRRRRPPPPPIWWWWWIILRRRRRRREEEKKKK........",
    ".......KKKKRRRRWWPPPPIWWWWWWWIILRRRPPRREEEKKKK.......",
    "......KKKRRRRWWWWWPRRIWWWWWWWIIIRRRPPRRRREEMKKK......",
    ".....KKKRRRRWWWWWRRREIWWWWWWWIIIERRRRRRRRIIEMKKK.....",
    ".....KKRRRRWWWWWRRRREIIIWWWIIIILERRRRRRRIWIILMKK.....",
    "....KKKRRRWWWWWRRRRRELLIIIIIIILLERRRRRRIWWWIILKKK....",
    "...KKKRRRWWWWWRRRRRRRELLLLLLLLLERRRRRRRWWWWWILMKKK...",
    "...KKRRRRPIIRRRRRWWRRREEELLLEEERRRRRRREWWWWWIIEMKK...",
    "..KKKRRRRIWIIIRRRWWRRRREEEEEEERRRRRRRREWWWWWIIEMKKK..",
    "..KKRRRRWWWWWILRRRRRRRRRRRRRRRRRRRRRRREIWWWIILEEMKK..",
    ".KKKRRRRWWWWWIIRRRRRRRRRRRRRRRRRRRRRRREIIIIIILEEMKKK.",
    ".KKRRRRIWWWWWIILRRRRRRRRRRIIIILRRRRRRRELIIIILLEEEMKK.",
    ".KKRRRRIWWWWWIILRRRRRRRRRWWWWWIIRRRRRRRELLLLLEEEEMKK.",
    "KKKRRRRLIWWWIIILRPPPRRRRIWWWWWIILRRRRRREEELEEEEEEMKKK",
    "KKERRRREIIIIIILERPPPRRRRIWWWWWIIIRRRRRRREEEEERRRRMMKK",
    "KKERRRRELIIIILLERRRRRRREIWWWWWIILERRRPPRRRRRRRRRRRMKK",
    "KKRERRRRELLLLLERRRRRRRREIIWWWIIILERRRPPRRRRRRRRRREMKK",
    "KKEEEEEREEELEEERRRRRRRRELIIIIIILLERRRRRRRRRRRREEEEEKK",
    "KKEEEEEEEEEEEERRRRRRRRRRELLIIILLERRRRRRREEEEEEEEEEMKK",
    "KKMMEEEEEEEEEEEEEEEEEEEEEELLLLLEEEEEEEEEEEEEEEEEEMMKK",
    "KKHMHMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMHMHKK",
    "KKKHUHHHHMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMHHHHUHKKK",
    ".KKKHUUUUHHHHHHMMMMMMMMMMMMMMMMMMMMMMMHHHHHHUUUUHKKK.",
    "..KKKHHLLUUHUUUHHHHHHHHHHHHHHHHHHHHHHHUUUHUULLHHKKK..",
    "...KKKKHLLHLLLLUUUHUUUUUUUUUUUUUUUHUUULLLLHLLHKKKK...",
    "....KKKKHHHLLLLLLHLLLLLLHLLLHLLLLLLHLLLLLLHHHKKKK....",
    "......KKKKKHHHLLHLLLLLLHLLLLLHLLLLLLHLLHHHKKKKK......",
    ".......KKKKKKKHHHHHLLLHLLLLLLLHLLLHHHHHKKKKKKK.......",
    "..........KKKKKKKKKHHHHHHHHHHHHHHHKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..................KKKKKKKKKKKKKKKKK.................."
  ] };

  const leaves = { x: 9, y: 41, rows: [
    ".........KKKK..........",
    "........KKKKKKKK.......",
    ".......KKKKKKKKKK......",
    ".......KKKNNKKKKKKK....",
    ".......KKKNZNNVKKKKK...",
    ".......KKKVNZZNNKKKKK..",
    ".......KKKVNNZZZNVKKKK.",
    "....KKKKKKVNNZZZZNVKKK.",
    ".KKKKKKKKKKKNNVZZNVKKKK",
    "KKKKKVVVVKKKKNNVZZNVKKK",
    "KNNNZZZZZVVKKKKVNNNVKKK",
    "KKNNZZZZZZZZVKKKVNVVKKK",
    ".KKNNNNNNZZZNVKKKNVVKKK",
    ".KKVNNNNVNNNNNVKKVVKKKK",
    ".KKKVNNNNVVNNNNVKKVKKK.",
    "..KKKVNNNNNVVNNVVKKKKK.",
    "...KKKVVNNNNNVVNVKKKK..",
    "....KKKKVVVVVVVVVKKKK..",
    ".....KKKKKKKVVVVVKKK...",
    "......KKKKKKKKKKKKK....",
    ".........KKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    // Short anticipation, lift, then a softer rebound.
    const dy = [0,1,2,2,0,-2,-3,-3,-3,-2,-1,1,2,1,0,-1,-1,0][t] || 0;
    const squash = dy > 0 ? 1 : 0;
    paint(stem);
    const width = cap.rows[0].length + 2 * squash;
    const height = cap.rows.length - squash;
    for (let y = 0; y < height; y++) {
      const row = cap.rows[Math.floor((y + 0.5) * cap.rows.length / height)];
      for (let x = 0; x < width; x++) {
        const color = row[Math.floor((x + 0.5) * row.length / width)];
        dot(cap.x - squash + x, cap.y + dy + squash + y, color);
      }
    }
    paint(leaves);
    return canvas;
  };
})();
return mushroom_16bit;
},
function(){
const key_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", N: "#2345b6",
    U: "#1487f2", T: "#4aecff"
  };

  const key = { x: 7, y: 8, rows: [
    "..........................................KKKK...........",
    ".........................................KKKKKK..........",
    "........................................KKKYYKK..........",
    ".......................................KKKYYYKKK.........",
    "......................................KKKYYYGGKKK........",
    ".....................................KKKYYYGGGGKKK.......",
    "....................................KKKYYYGGGGOGKKK......",
    "...................................KKKWWYGGGGGGGGKKK.....",
    "..................................KKKWWWGGGGOGGGGGKKK....",
    ".................................KKKWWWGGGGOGGYYGGGKKK...",
    "................................KKKWWWGGGGOOOGYYYGGGKKK..",
    "...............................KKKWWWGGGGOOOOOGYYYGGGKKK.",
    "..............................KKKYWWGGGGOOOOOKKGYYYGOOKKK",
    "..........................KKKKKKYYYGGGGOOOOOKKKKGYYOOOHKK",
    ".........................KKKKKKYYYGGGGOOOOOKKKKKKGOOOHKKK",
    "........................KKKHKKYYYGGGGOGOOOKKK..KKKOOHKKK.",
    ".......................KKKHOHYYYGGGGGGGGOKKK....KKKHKKK..",
    "......................KKKHOOOHYGGGGOGGGGGKKK.....KKKKK...",
    ".....................KKKHWWOOOHGGGOGGYYGGGKKK.....KKK....",
    "....................KKKHOWWWOOOHGOOOGYYYGGGKKK...........",
    "...................KKKKKHOWWWOOOHOOOOGYYYGGGKKK..........",
    ".................KKKKHGGGGGHWWOOOHOOKKGYYYGOOKKK.........",
    "..........KKKKKKKKKKGYYYYYGGGWGOOOHKKKKGYYOOOHKK.........",
    "........KKKKKKKKKKHGYYYYYYYGGGHGOOOHKKKKGOOOHKKK.........",
    ".......KKKKYYYYYYYGYYDDDDDDDGGGGGOOOHKKKKOOHKKK..........",
    "......KKKYYYYYGGGHYYDDNTTTTDDGGHGGOOOHKKKKHKKK...........",
    ".....KKKYYYWWWWGHYYDDWWWTTUUDDGGHGGOOOHKKKKKK............",
    "....KKKYYWWWWWWGHYYDTWWWTTUUNDGGHGGGOHKKKKKK.............",
    "...KKKYWWWWWWWWGHYYDTWWTTUUUUDGGHOGGHKKK.................",
    "..KKKYWWWWWWWOOOHYYDNTTTUUUUNDGGHHOHKKK..................",
    "..KKYYWWWWGOOHHHHYYDNTTUUUUTNDGGHKHKKK...................",
    ".KKKYWWWWWOHHKKKHOYDNTUUUUTNNDGOHKKKK....................",
    ".KKYWWWWWOHKKKKKHHGDDNNNUUNNDDGHHKKK.....................",
    ".KKYYGWWOHKKKKKKKHOGDDNNNNNDDGOHKKK......................",
    "KKKYYGGOHKKK...KKKHOGDDDDDDDGOHKKK.......................",
    "KKGWWWGOYKK.....KKHHOOGGGGGOOHHKK........................",
    "KKGWWWOHKKK.....KKKKHHOOOOOHHKKKK........................",
    "KKGWWWOYKK.......KKKKHHHHHHHGKKK.........................",
    "KKGYGGOYKK.........KKKKYOGGGGKK..........................",
    "KKGYGGOYKK..........KKKYOGGGGKK..........................",
    "KKOYYGOYKKK.........KKKYOGGGOKK..........................",
    "KKOGYGGYYKK.........KKYYGGGGOKK..........................",
    "KKKGYGGOYKKK.......KKKYOGGGGKKK..........................",
    ".KKOGYGGYYKKKK...KKKKYYGGGGOKK...........................",
    ".KKOGGYGOYYKKKKKKKKKYYOGGGGOKK...........................",
    ".KKKOGYYGOYYYKKKKKYYYOGGGGOKKK...........................",
    "..KKKOYYYGGYYYYYYYYYGGGGGOKKK............................",
    "...KKOOYYYGGGYYYYYGGGGGGOOKK.............................",
    "...KKKOOYYYGGGGGGGGGGGGOOKKK.............................",
    "....KKKKOYYYYYYYGGGGGOOKKKK..............................",
    ".....KKKKOOOOGGGGGOOOOKKKK...............................",
    ".......KKKKKOOOOOOOKKKKK.................................",
    "........KKKKKKKKKKKKKKK..................................",
    "...........KKKKKKKKK....................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const sweep = (t - 5) * 7 - 55;
    key.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        const d = i - j - sweep;
        if (Math.abs(d) < 5 && "OGY".includes(color)) {
          color = Math.abs(d) < 2 ? "W" : "Y";
        }
        dot(key.x + i, key.y + j, color);
      }
    });
    const radius = [1, 2, 4, 3, 1][t - 10];
    if (radius) {
      for (let i = -radius; i <= radius; i++) {
        dot(29 + i, 34, "W");
        dot(29, 34 + i, "W");
      }
      if (radius >= 3) dot(34, 38, "W");
    }
    return canvas;
  };
})();
return key_16bit;
},
function(){
const ship_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", N: "#234190", U: "#399df5",
    T: "#1e73d6", L: "#89e7ff", V: "#9f4628", J: "#dd7436"
  };

  const flag = { x: 16, y: 12, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKK",
    "KKRRRRRRRRRRRRRRRRRRRRKK",
    "KKKRRRRRRRPPPPPPPPPRRRKK",
    ".KKKKRRRRRRRRRRRRRRRRRKK",
    "..KKKKRRRRRRRRRRRRRRRRKK",
    ".KKKKRRRRRRRRRRRRRRRRRKK",
    "KKKEEEEEEEEEEEEEEEEEEEKK",
    "KKEEEEEEEEEEEEEMMMMMMMKK",
    "KKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const mast = { x: 11, y: 8, rows: [
    "........................KKKKK......",
    ".......................KKKKKKK.....",
    ".......................KKYYGKK.....",
    ".......................KKYYGKK.....",
    ".......................KKGGGKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".KKKKKKKKKKKKKKKKKKKKKKKKOHHKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKOHHKKKKKKK",
    "KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKOHHKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKOHHKKKKKK.",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKOHHKK.....",
    ".......................KKHHHKK.....",
    ".......................KKHHHKK.....",
    ".......................KKKKKKK.....",
    "........................KKKKK......"
  ] };

  const jib = { x: 40, y: 23, rows: [
    ".KKK...................",
    "KKKKK..................",
    "KKSKKK.................",
    "KKSSKKK................",
    "KKKCSKKK...............",
    ".KKCCSKKK..............",
    ".KKCWCSKKK.............",
    ".KKKWWCSKK.............",
    "..KKCWWCKKK............",
    "..KKCWWWSKKK...........",
    "..KKCCWWCSKKK..........",
    "..KKKCWWWCSKKK.........",
    "...KKCCWWWCSKKK........",
    "...KKCCWWWWCSKKK.......",
    "...KKCCWWWWWCSKKK......",
    "...KKSCWWWWWWCSKKK.....",
    "...KKSCWWWWWWCCSKKK....",
    "...KKSCWWWWWWWCSSKK....",
    "...KKSCWWWWWWWWCSKKK...",
    "..KKKCCWWWWWWWWWCSKKK..",
    "..KKSCCWWWWWCCCCCCSKKK.",
    "..KKSCCCCCCCCCCCCCCSKKK",
    "..KKCCCCCCCCCCCSSSSSSKK",
    ".KKKCCCCSSSSSSSSSSKKKKK",
    ".KKSSSSSSSSSKKKKKKKKKK.",
    ".KKSSSKKKKKKKKKKKKK....",
    ".KKKKKKKKKKKK..........",
    "..KKKKK................"
  ] };

  const mainSail = { x: 10, y: 24, rows: [
    "...JJYYYJJJJJJJJJJJJJJJJJJJJGGGOO..",
    "...OOYYYOOOOOOOOOOOOOOOOOOOOGGGOO..",
    "...KKNNNNNAAAANNNNNNAAAANNNNNKKK...",
    "...KKKUUUUUWWWWUUUUUUWWWWUUUNNKK...",
    "....KKUUUUUWWWWUUUUUUWWWWUUUNNKKK..",
    "....KKKUULLLWWWWUUULLLWWWWUUUNNKK..",
    "....KKUUULLWWWWWUUULLWWWWWUUUNNKKK.",
    "....KKKUUUUUWWWWWUUUUUWWWWWUUUNNKK.",
    ".....KKUUUUUWWWWWUUUUUWWWWWUUUNNKK.",
    ".....KKUUUUUWWWWWUUUUUWWWWWUUUNNKKK",
    ".....KKKTTTTTWWWWWTTTTTWWWWWTTTNNKK",
    "......KKTTTTTWWWWWTTTTTWWWWWTTTNNKK",
    ".....KKKUUUUUWWWWWUUUUUWWWWWTTTNNKK",
    ".....KKUUUUUWWWWWUUUUUUWWWWWTTTNNKK",
    ".....KKTTTTTCCCCCTTTTTTCCCCCTTTNNKK",
    ".....KKTTTTTCCCCCTTTTTTCCCCCTTTNNKK",
    "....KKKTTTTTCCCCCTTTTTTCCCCCTTTNNKK",
    "....KKTTTTTCCCCCTTTTTTCCCCCTTTNNKKK",
    "....KKTTTTTCCCCCTTTTTTCCCCCTTTNNKK.",
    "...KKKTTTTTCCCCCTTTTTTCCCCCTTTNNKK.",
    "..KKKTTTTTCCAAANNNNNNAAACCTTTNNKKK.",
    ".KKKTTTNNNAAAAANNNNNAAAAANNNTNNKK..",
    ".KKNNNNNNAAAAANNNNNAAAAANNNNNNKKK..",
    "KKKNNNNNNAAKKKKKKKKKKKAANNNNNNKK...",
    "KKNNNKKKKKKKKKKKKKKKKKKKKKNNNKKK...",
    "KKKKKKKKKKKK.........KKKKKKKKKK....",
    ".KKKKK...................KKKKK....."
  ] };

  const hull = { x: 9, y: 45, rows: [
    "..................................................KKKKKK.",
    ".KKKKKKKKKKKK.................................KKKKKKKKKKK",
    "KKKKKKKKKKKKKKK..........................KKKKKKKKKKGGGGKK",
    "KKOGYYYYYYGGKKKKK....................KKKKKKKKKKYYYYGGGGKK",
    "KKOGGGGGGGGGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKGYYYYGGGGGOOKKK",
    "KKKOOOOOOOOGGGGGKKKKKKKKKKKKKKKKKKKKKKGGGGGGGGGGOOOOOOKK.",
    ".KKOOOOOOOOOOGGGYYYYYYYYYYYGGGGGGGGGGGGGGGGOOOOOOOOHHKKK.",
    ".KKKHJJJJJJOOOOGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOJGOOHKKK..",
    "..KKHVJJJJJJGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJGOOOHKK...",
    "..KKKHVJJJJOKKKOOOOOOOGGGOOOOOOOGGGOOOOJJJJJJJGOOOHKKK...",
    "...KKHVVJJOKABKKOJJJJOKKKOJJJJJOKKKOJJJJJJJJJGOOOHKKK....",
    "...KKHHVVJOKBBKKOJJJOKABKKOJJJOKABKKOJJJJJJJVGOOVKKK.....",
    "...KKKHVVVOKKKKKOJJJOKBBKKOJJJOKBBKKOJJJVHHHGOOVKKK......",
    "....KKHHVHHOKKKOHHHHOKKKKKOJJJOKKKKKOHHHHVVGOOOKKK.......",
    "....KKKHVVVVOOOVVVVVVOKKKOHHHHHOKKKOHVVVVVGOOOKKK........",
    ".....KKHHVVVVVVVVVVVVVOOOVVVVVVVOOOVVVVVVVOOOKKK.........",
    ".....KKKHHHVHHHHHHHHHHHHHVVVVVVVVVVVVVVVHOOOKKK..........",
    "......KKKHHHHVVVVVVVVVVVVHHHHHHHHHHHHHHHVOOKKK...........",
    ".......KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK............",
    "........KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKK.............",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wave = frame % 36 * Math.PI / 18;
    const dy = Math.round(1.7 * Math.sin(wave));
    const dx = Math.round(0.9 * Math.sin(wave * 2));
    const wind = frame % 18 * Math.PI / 9;
    const width = flag.rows[0].length;
    for (let i = 0; i < width; i++) {
      const flex = Math.min(0.8, 1 - i / width);
      const lift = Math.round(1.7 * flex * Math.sin(wind - 4 * flex + 2));
      flag.rows.forEach((row, j) => dot(flag.x + i + dx, flag.y + j + dy + lift - 4, row[i]));
    }
    paint(mast, dx, dy);
    paint(jib, dx, dy);
    paint(mainSail, dx, dy);
    paint(hull, dx, dy);
    return canvas;
  };
})();
return ship_16bit;
},
function(){
const mail_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#595575", S: "#868eb0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", T: "#accff7", V: "#c1abb5", I: "#ffeed1"
  };

  const envelope = { x: 6, y: 12, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKKKK...",
    "..KKKKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCKKKK..",
    "..KKCCCCWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKK.",
    ".KKKCCCWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK.",
    ".KKCCCCWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKK",
    "KKKCCCWWWWWWWWWWWWTTTTTTTTTTTTTTTTTTTTTTTTTTTTTCCBKK",
    "KKBSSTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTSSBKK",
    "KKIBSSSTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTSSSBVKK",
    "KKIWBSSSTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTSSSBVVKK",
    "KKIWWWBSSTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTSSBIIVVKK",
    "KKIWWWIBSSSTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTSSSBIIIVVKK",
    "KKIWWWIIBSSSTTTTTTTTTTTTTTTTTTTTTTTTTTTTSSSBIIIIVVKK",
    "KKIWWWIIIBBSSTTTTTTTTTTTTTTTTTTTTTTTTTTSSBBIIIIIVVKK",
    "KKIWWWIIIIIBSSSTTTTTTTTTTTTTTTTTTTTTTSSSBIIIIIIIVVKK",
    "KKIWWWIIIIIIBSSSTTTTTTTTTTTTTTTTTTTTSSSBIIIIIIIIVVKK",
    "KKIWWWIIIIIIIBBSSTTTTTTTTTTTTTTTTTTSSBBIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIIBBSSSTTTTTTTTTTTTTTSSSBBIIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIIIBBSSSTTTTTTTTTTTTSSSBBIIIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIIIIIBBSSTTTTTTTTTTSSBBIIIIIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIIIIIIBBSSSTTTTTTSSSBBIIIIIIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIIIIIIIBBSSSSSSSSSSBBIIIIIIIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIIIIIIBBBBBSSSSSSBBBBBIIIIIIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIIIIIBBIIIBBBBBBBBIIIBBIIIIIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIIIBBBWWIIIBBBBBBIIIIWWBBIIIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIIBBBWWWIIIIIIIIIIIIIWWWBBIIIIIIIIIIVVKK",
    "KKIWWWIIIIIIIBBBWWWIIIIIIIIIIIIIIIWWWBBIIIIIIIIIVVKK",
    "KKIWWWIIIIIBBBWWWWIIIIIIIIIIIIIIIIIWWWBBBIIIIIIIVVKK",
    "KKIWWWIIIIBBBWWWWIIIIIIIIIIIIIIIIIIIWWWWBBIIIIIIVVKK",
    "KKIWWWIIIBBBWWWIIIIIIIIIIIIIIIIIIIIIIWWWWBBIIIIIVVKK",
    "KKIWWWIIBBBWWWIIIIIIIIIIIIIIIIIIIIIIIIIWWWBBIIIIVVKK",
    "KKIIIIBBBBWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWBBBIIVVKK",
    "KKSIIBBBWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWIBBBVVVKK",
    "KKSSBBBWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIVVVVVSSSSVVKK",
    "KKSSSBWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIVVVVVVSSSSVKKK",
    "KKKSSVWWVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVSSSSKKK.",
    ".KKKSSVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK..",
    "..KKKKSVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const seal = { x: 22, y: 27, rows: [
    "...KKKKK...KKKKK...",
    "..KKKKKKK.KKKKKKK..",
    ".KKKRRRKKKKKRRRKKK.",
    "KKKRRRRRKKKRPPRRKKK",
    "KKRRWWWRRKRRRREEEKK",
    "KKRRWWWRRKRRRREEEKK",
    "KKRRWWWRRRRRREEEMKK",
    "KKERRRRRRRRREEEMMKK",
    "KKKEERRRRRREEEMMKKK",
    ".KKKMEERRREEEMMKKK.",
    "..KKKMMEEEEEMMKKK..",
    "...KKKMMEEEMMKKK...",
    "....KKKMMMMMKKK....",
    ".....KKKMMMKKK.....",
    "......KKKKKKK......",
    ".......KKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(envelope);
    const t = frame % 32;
    const lift = [0,-1,-3,-4,-4,-3,-1,0,1,0,-1,-1,0][t] || 0;
    paint(seal, 0, lift);
    return canvas;
  };
})();
return mail_16bit;
},
function(){
const bell_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#401c24", W: "#fffefd", G: "#f5a826",
    Y: "#fff28a", O: "#d37c27", H: "#773125", T: "#ffcf36",
    V: "#99451f"
  };

  const bell = { x: 10, y: 7, rows: [
    "....................KKKKKKKK....................",
    "...................KKKKKKKKKK...................",
    "..................KKKGYYGGGKKK..................",
    ".................KKKGWWWGGGGKKK.................",
    "................KKKWWYYGGGGGGKKK................",
    "................KKGWWYGHHGGGGGKK................",
    "...............KKKYYYHKKKKHGGGKKK...............",
    "...............KKOYYHK....KHGGOKK...............",
    "...............KKOGGKK....KKGGOKK...............",
    "...............KKOGGKK....KKGGOKK...............",
    "...............KKKOGHKKKKKKHGOKKK...............",
    "..............KKKKOOGOOOOOOGOOKKKK..............",
    ".............KKKKOTTTTTTTTTOOOOKKKK.............",
    "............KKKOTTTTTTTTTTTTTOOOOKKK............",
    "..........KKKKTTTTTTTTTTTTTTTTTGOOKKK...........",
    ".........KKKKTTTWWWWWWTTTTTTTTTGGOOKKK..........",
    ".........KKTTTTYWWWWWWTTTTTTTTTTGGGOKKK.........",
    "........KKKTTTWWWWWWWWTTTTTTTTTTGGGGOKKK........",
    "........KKTTTWWWWWWWWWTTTTTTTTTTTGGGGOKK........",
    ".......KKKTTTWWWWWWWWWTTTTTTTTTTTGGGGOKKK.......",
    ".......KKTTTYWWWWWWTTTTTTTTTTTTTTTGGGGOKK.......",
    "......KKKTTTYWWWWWWTTTTTTTTTTTTTTTGGGGOKKK......",
    "......KKOTTTYWWWWWWTTTTTTTTTTTTTTTGGGGOOKK......",
    "......KKOTTYYWWWWWWTTTTTTTTTTTTTTTGGGGGOKK......",
    "......KKOTTYYYYTTTTTTTTTTTTTTTTTTTGGGGGOKK......",
    "......KKOTTTTTTTTTTTTTTTTTTTTTTTTTGGGGGOKK......",
    ".....KKKOTTTTTTTTTTTTTTTTTTTTTTTTTGGGGGOKKK.....",
    ".....KKOOTTTTTTTTTTTTTTTTTTTTTTTTTGGGGGOOKK.....",
    ".....KKOOTTTTTTTTTTTTTTTTTTTTTTTTTGGGGGOOKK.....",
    ".....KKOTTTTTTTTTTTTTTTTTTTTTTTTTTGGGGGOOKK.....",
    ".....KKOTTTTTTTTTTTTTTTTTTTTTTTTTTGGGGGOOKK.....",
    ".....KKOTTTTTTTTTTOOOOOOOOOOOOOOOOOOGGGOOKKK....",
    "....KKKOTTGGGTWWWWWTTTTTTTTTTTTTTTTGGGOOOOKK....",
    "....KKOOGGTTTYWWWWWTTTTTTTTTTTTTTTTTTTGGOOKKK...",
    "...KKKGGTYYYWWWWWWWTTTTTTTTTTTTTTTTTTTTTGGOKK...",
    "..KKKGGTYYYYWWWWWWWTTTTTTTTTTTTTTTTTTTTTGGGKKK..",
    ".KKKGTYYYYYYWWWWWWWTTTTTTTTTTTTTTTTTTTTTGGGGKKK.",
    "KKKGTYYYYYTTWWWWWWWTTTTTTTTTTTTTTTTTTTTTGGGGGKKK",
    "KKGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGGGGKK",
    "KKGTTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKK",
    "KKGTTGGOOOOOODDDDDDDDDDDDDDDDDDDDDDOOOOOOGGGGGKK",
    "KKGGGOOODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOOOGGGKK",
    "KKGOOODDDDDDHHHHHHHHHHHHHHHHHHHHHHHHDDDDDDOOOGKK",
    "KKOOODDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDDOOOKK",
    "KKKOHHDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDHHOOKK",
    ".KKKOHHHHVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVHHHHOKKKK",
    "..KKKOHHHVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVHHHOKKKK.",
    "...KKKKOOOOGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOKKKK...",
    "....KKKKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKKKK....",
    "......KKKKKKKKKOOOOOOOOOOOOOOOOOOKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "..............KKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const clapper = { x: 26, y: 46, rows: [
    "....KKKKKKKK....",
    "...KKKKKKKKKK...",
    "..KKKOGGGOOKKK..",
    ".KKKGTTTGGGOKKK.",
    "KKKTTTTTTTGGOKKK",
    "KKTTWWWTTTTGGOKK",
    "KKTTWWWTTTTGGOKK",
    "KKTTTTTTTTTGGOKK",
    "KKTTTTTTTTTGGOKK",
    "KKTTTTTTTTTGGOKK",
    "KKOTTTTTTTGGOOKK",
    "KKKOGTTTYYYOOKKK",
    ".KKKOOGGGOOOKKK.",
    "..KKKOOOOOOKKK..",
    "...KKKKKKKKKK...",
    "....KKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  // Two integer shears keep the pixel grid solid around the top loop.
  function swing(part, lean) {
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      const shift = Math.round((y - 12) * lean);
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i + shift;
        dot(x, y - Math.round((x - 34) * lean), row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const angles = [0,2,5,7,6,3,-2,-6,-8,-6,-2,2,5,5,3,0,-3,-3,-2,0,1,1];
    const lean = (angles[t] || 0) * Math.PI / 180;
    swing(bell, lean);
    swing(clapper, (angles[t - 1] || 0) * Math.PI / 240);
    return canvas;
  };
})();
return bell_16bit;
},
function(){
const cart_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#666685", S: "#9fa5c3",
    C: "#f0f3ff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980"
  };

  const cart = { x: 15, y: 11, rows: [
    ".KKKKKKK........................................",
    "KKKKKKKKK.......................................",
    "KKSSSSSKKK......................................",
    "KKSSSSSSKKK.....................................",
    "KKSSSSCCSKKK....................................",
    "KKSSSSCCSSKK....................................",
    "KKSSSSCCSSKK....................................",
    "KKKKKKCCSSKK....................................",
    "KKCCCBBCSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKWCCBBSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSKK",
    "KKKWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK",
    ".KKWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    ".KKWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKKK",
    ".KKWWCCDDDDDDDWSDDDDDDDWSDDDDDDDWSDDDDDDDCSKKKK.",
    ".KKWWCCD.....DWSD.....DWSD.....DWSD....DWSSKKK..",
    ".KKKCWCD.....DWSD.....DWSD.....DWSD....DWSSKKK..",
    "..KKSWCD.....DWSD.....DWSD.....DWSD....DWSSKKK..",
    "..KKWWCD.....DWSD.....DWSD.....DWSD....DWSKKK...",
    "..KKWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKKK...",
    "..KKCCWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKKK...",
    "..KKKSWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCSKK....",
    "...KKWWWSDDDDDDWSDDDDDDWSDDDDDDWSDDDDDDCSSKK....",
    "...KKWWWSD....DWSD....DWSD....DWSD...DWCSKKK....",
    "...KKWWWSD....DWSD....DWSD....DWSD...DWKKKK.....",
    "...KKCCWSD....DWSD....DWSD....DWSD...DWKKKK.....",
    "...KKKSWSD....DWSD....DWSD....DWSD...DWKKK......",
    "....KKWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSCKKK......",
    "....KKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSKKKK......",
    "....KKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSKKKK......",
    "...KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.......",
    "..KKKKKCCSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..KKSCCCSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "..KKCCCSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..KKCCSSSWWWWWWWWWWWWWWWWWWWWWWWWWWSSKKK........",
    "..KKSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKKK.......",
    "..KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCSSKK.......",
    "..KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCSKK.......",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSSKK.......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..................................KKKKKK........"
  ] };

  const grip = { x: 7, y: 10, rows: [
    "...KKKKKKKKKKK...",
    "..KKKKKKKKKKKKK..",
    ".KKKPPPPPPPPMKKK.",
    "KKKRRWWWRRRREEKKK",
    "KKMRWWRRRRRREEMKK",
    "KKMRRRRRRRRREEMKK",
    "KKMEEEEEEEEEEEKKK",
    "KKKMMMMMMMMMMMKK.",
    ".KKKMMMMMKKKKKKK.",
    "..KKKKKKKKKKKKK..",
    "...KKKKKKK......."
  ] };

  const wheel = { x: 17, y: 48, rows: [
    "..KKKKKKKK..",
    ".KKKKKKKKKK.",
    "KKKDSSSSDKKK",
    "KKDSSSSSSDKK",
    "KKBSSCCSSBKK",
    "KKBSCCCCSBKK",
    "KKBSCCCCSBKK",
    "KKDBSCCSBDKK",
    "KKDDBSSBDDKK",
    "KKKDDDDDDKKK",
    ".KKKKKKKKKK.",
    "..KKKKKKKK.."
  ] };

  const hub = { x: 22, y: 53, rows: [
    "WW",
    "WW"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase = frame % 36 * Math.PI / 18;
    const travel = Math.round(3.5 * Math.sin(phase));
    const angle = 0.85 * Math.sin(phase) - 0.6;
    paint(cart, travel);
    paint(grip, travel);
    for (const offset of [0, 24]) {
      paint(wheel, travel + offset);
      const x = Math.round(2 * Math.sin(angle));
      const y = -Math.round(2 * Math.cos(angle));
      paint(hub, travel + offset + x, y);
      for (const radius of [2, 3]) {
        const rimX = wheel.x + 5 + travel + offset - Math.round(radius * Math.sin(angle));
        const rimY = wheel.y + 5 + Math.round(radius * Math.cos(angle));
        dot(rimX, rimY, "B");
        dot(rimX + 1, rimY, "B");
      }
    }
    return canvas;
  };
})();
return cart_16bit;
},
function(){
const heart_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#ff404c", E: "#b61736",
    P: "#ff8980", T: "#d01c45"
  };

  const heart = { x: 8, y: 12, rows: [
    "........KKKKKKKKKKK..........KKKKKKKKKKK........",
    ".......KKKKKKKKKKKKK........KKKKKKKKKKKKK.......",
    ".....KKKKRRRRRRRRRKKKK....KKKKRRRRRRRRRKKKK.....",
    "...KKKKKKRRRRRRRRRKKKKK..KKKKKRRRRRRRRRKKKKKK...",
    "..KKKKRRRRRRRRRRRRRRRKKKKKKRRRRRRRRRRRRRRRKKKK..",
    "..KKRRRRRRWWWWWWRRRRRRKKKKRRRRPPPPRRRRRRRRRRKK..",
    ".KKKRRRRRRWWWWWWRRRRRRKKKKRRRRPPPPRRRRRRRRRRKKK.",
    ".KKRRRRRRRWWWWWWRRRRRRRKKRRRRRPPPPRRRRRRRRRRRKK.",
    "KKKRRRWWWWWWWWWWRRRRRRRKKRRPPPRRRRRRRRRRRRRRRKKK",
    "KKRRRRWWWWWWWWWWRRRRRRRKKRRPPPRRRRRRRRRRRRRREEKK",
    "KKRRRRWWWWWWWWWWRRRRRRRRRRRPPPRRRRRRRRRRRRRREEKK",
    "KKRRRRWWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEKK",
    "KKRRRRWWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKRRRRWWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKEEEEWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKEEEEWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKEEEEWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKEEEEWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKEEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEETTKK",
    "KKKEEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEETKKK",
    ".KKEEEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRREEETTTTKK.",
    ".KKEEEEEEEERRRRRRRRRRRRRRRRRRRRRRRRRREEEETTTTKK.",
    ".KKKEEEEEEEEERRRRRRRRRRRRRRRRRRRRRREEEETTTTTKKK.",
    "..KKEEEEEEEEEERRRRRRRRRRRRRRRRRRRREEEEETTTTTKK..",
    "..KKKKEEEEEEEEERRRRRRRRRRRRRRRRRREEEETTTTTKKKK..",
    "...KKKEEEEEEEEEEERRRRRRRRRRRRRREEEEEETTTTTKKK...",
    "....KKKKEEEEEEEEEEEEEEEEEEEEEEEEEEETTTTTKKKK....",
    ".....KKKEEEEEEEEEEEEEEEEEEEEEEEEEEETTTTTKKK.....",
    "......KKKKEEEEEEEEEEEEEEEEEEEEEETTTTTTKKKK......",
    ".......KKKEEEEEEEEEEEEEEEEEEEEEETTTTTTKKK.......",
    "........KKKKKEEEEEEEEEEEEEEEEETTTTTKKKKK........",
    ".........KKKKEEEEEEEEEEEEEEEEETTTTTKKKK.........",
    "...........KKKKKEEEEEEEEEEEETTTTKKKKK...........",
    "............KKKKEEEEEEEEEEEETTTTKKKK............",
    "..............KKKKKEEEEEEETTTKKKKK..............",
    "...............KKKKEEEEEEETTTKKKK...............",
    ".................KKKKKEETTKKKKK.................",
    "..................KKKKEETTKKKK..................",
    "....................KKKKKKKK....................",
    ".....................KKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const beat = [0,1,2,2,1,0,0,1,1,0][frame % 24] || 0;
    const width = heart.rows[0].length + 2 + beat * 2;
    const height = heart.rows.length + beat * 2;
    for (let y = 0; y < height; y++) {
      const row = heart.rows[Math.floor((y + 0.5) * heart.rows.length / height)];
      for (let x = 0; x < width; x++) {
        const color = row[Math.floor((x + 0.5) * row.length / width)];
        dot(heart.x + x - beat, heart.y + y - beat, color);
      }
    }
    return canvas;
  };
})();
return heart_16bit;
},
function(){
const search_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#3b527d", S: "#70a4e2",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#5f3027", V: "#9c4e2c", J: "#ec8b3d",
    F: "#ffbf65", T: "#8ec4f4", L: "#a6d8fb"
  };

  const handle = { x: 32, y: 33, rows: [
    ".......KKK................",
    "......KKKKK...............",
    ".....KKKKKKK..............",
    "....KKKKKKKKKKK...........",
    "...KKKKKOKKKKKKK..........",
    "..KKKKKOOOKGGOKKK.........",
    ".KKKKKOOOOGGGOKKK.........",
    "KKKKKOOOOGYYOKKKK.........",
    "KKKKOOOOGWWYKKHKKKK.......",
    "KKKKKOOGYWWKKJVHKKKK......",
    ".KKKKKGYYYKKYYYVHHKKK.....",
    "..KKKGGYYKKOYYYJVHHKKK....",
    "...KKGGOKKVOOFFFJVHHKKK...",
    "...KKOOKKHHVOOFFFJVHHKKK..",
    "...KKKKKKHHHVOOFFFJVVHKKK.",
    "....KKKKKKHHVVOOFFFJVVHKKK",
    ".....KKKKKKHHVVOOFFFJVVHKK",
    ".........KKKHHVVOOJJJJVHKK",
    "..........KKKHHVVOJJJJJHKK",
    "...........KKHHHVVOOJJJHKK",
    "...........KKKHHHVVVJJJHKK",
    "............KKKHHHVVHHHKKK",
    ".............KKKHHHHHKKKK.",
    "..............KKKKKKKKKK..",
    "...............KKKKKKK...."
  ] };

  const glass = { x: 6, y: 7, rows: [
    "...............KKKKKKKKKKK...............",
    "............KKKKKKKKKKKKKKKKK............",
    "..........KKKKKKHGGGGGGGGKKKKKK..........",
    ".........KKKKOWWWWGGGGGGGGGOKKKK.........",
    ".......KKKKOYYWOOOOOOOOOOOOYGOKKKK.......",
    "......KKKKYYWWODDDDDDDDDDDOOOYGKKKK......",
    ".....KKKOYWWODDBBBBSSSBBBBDDOOOGOKKK.....",
    "....KKKGYWWWDBBSSSSTTTTSSSBBDDOOGOKKK....",
    "....KKOYWWWDBSSSTTTLLLTTTTSSBDDOOGOKK....",
    "...KKKYWWWBBSSTLLLLLLLLLLTTTSBBDOOGKKK...",
    "..KKKYWWWBBSSWWWWWWWLLLLLLLTTTBBDOOOKKK..",
    "..KKGWWWDBSSTWWWWWWWLLLLLLLLTTTBDDOGOKK..",
    ".KKKYWWDBSSTLWWWWWWWLLLLLLLLLTTTBDOOOKKK.",
    ".KKOWODBSSTLLWWWWWWWLLLLLLLLLLTTSBDOGOKK.",
    ".KKGWODBSWWWWWWWWWWWLLLLLLLLLLLTTBDOGGKK.",
    "KKKYWDBSSWWWWWWWWWWWLLLLLLLLLLLTTSBDGGKKK",
    "KKOYODBSSWWWWWWLLLLLLLLLLLLLLLLTTTBDGGOKK",
    "KKGYODBSTWWWWWWLLLLLLLLLLLLLLLLLTTBDGGOKK",
    "KKGYODBSTWWWWWWLLLLLLLLLLLLLLLLLTTBDGGOKK",
    "KKGYODSSTWWWWWWLLLLLLLLLLLLLLLLLTTSDGGOKK",
    "KKGYODSSTWWWWWWLLLLLLLLLLLLLLLLLTTSDGGOKK",
    "KKGYODSSTLLLLLLLLLLLLLLLLLLLLLLLTTSDGGOKK",
    "KKOYODBSTLLLLLLLLLLLLLLLLLLLLLLLTTBDGGOKK",
    "KKOGODBSTLLLLLLLLLLLLLLLLLLLLLLTTTBDGGOKK",
    "KKHGYDBSSTLLLLLLLLLLLLLLLLLLWWWTTTBDGGHKK",
    "KKKGYDBSSTLLLLLLLLLLLLLLLLLLWWWTTSBDGOKKK",
    ".KKOGODBSTTLLLLLLLLLLLLLLLLLWWWTTBDOGOKK.",
    ".KKHGYDBSSTTLLLLLLLLLLLLLWWWWTTTSBDGOHKK.",
    ".KKKOGODBSSTTLLLLLLLLLLLLWWWWTTTBDOGOKKK.",
    "..KKHGGDDBSSTTLLLLLLLLCCCWWWWTTBDDWOHKK..",
    "..KKKHGGDBBSSTTLLLLLLLCCCCCTTTBBDWOHKKK..",
    "...KKKOGGDBBSSTTTTTLLLTTTTTTSBBDWYYKKK...",
    "....KKHOGGDDBSSSTTTTTTTTTTSSBDDWYYYKK....",
    "....KKKHOGGDDBBSSSSTTTTSSSBBDDWYYYKKK....",
    ".....KKKHHGGGDDBBBBSSSBBBBDDYWYYHKKK.....",
    "......KKKKHOGGGDDDDDDDDDDDYYWYYKKKK......",
    ".......KKKKHHOOWWWWWWWWWWYYYYHKKKK.......",
    ".........KKKKHHYYYYYYYYYYYYHKKKK.........",
    "..........KKKKKKHHHHHHHHHKKKKKK..........",
    "............KKKKKKKKKKKKKKKKK............",
    "...............KKKKKKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(handle);
    const t = frame % 42;
    const stripe = 3 * t - 20;
    glass.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if ("LTS".includes(color)) {
          const distance = i + Math.floor(j / 2) - stripe;
          if (Math.abs(distance) <= 2) color = "W";
          else if (Math.abs(distance) <= 4 || distance === 7) color = "C";
        }
        dot(glass.x + i, glass.y + j, color);
      }
    });
    return canvas;
  };
})();
return search_16bit;
}
]);
