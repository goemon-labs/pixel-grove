window.pixelBatch("1011-iso",[
function(){
const school_iso = (() => {
  // 学校　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5", A: "#9dbbdb",
    C: "#dcf1ff", W: "#fffefc", M: "#78192e", E: "#ba2333", R: "#f43a41",
    P: "#ff7c67", j: "#4d2128", H: "#7d3b22", J: "#ae5530", O: "#ce7546",
    T: "#e9995b", G: "#ffbf2f", I: "#f5c78b", F: "#ffeac3", a: "#183359",
    b: "#145b9a", c: "#229bed", d: "#5cdcff", n: "#bcfaff", w: "#da976d"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    block("I","w","F",47,7,14,44,23,"H");
    panel("O",3,30,14,2,.5);
    panel("S",3,50,14,3,.5);
    panel("B",17,57,45,3);
    for(let i=0;i<3;i++)panel("I",17,38+i*9,45,1);
    for(const x of [6,11])for(const dy of [0,9]){
      const y=33+(x-6)/2+dy;
      panel("H",x,y,4,7,.5);
      panel("b",x+1,y+1,3,5,.5);
      panel("c",x+1,y+1,2,3,.5);
    }
    // 左右の校舎に並んだ二段の教室窓。
    for(const x of [19,24,29,47,52,57])for(const dy of [0,9]) {
      const y=39-(x-17)/2+dy;
      panel("J",x-1,y,6,8);
      panel("a",x,y,4,7);
      panel("c",x,y+1,3,5);
      panel("d",x,y+1,3,3);
      panel("n",x,y+1,1,2);
      panel("b",x,y+4,4,1);
      if(t<31)for(let i=0;i<3;i++)for(let j=1;j<6;j++){
        const b=x-17+i+Math.round((15+dy+j)/2)-2*t-7;
        if(b>=0&&b<=2&&j!==4)dot(b===2?"C":"W",x+i,y+j-i*.5);
      }
    }
    poly("M",1,28,47,5,63,13,63,16,17,39,1,31);
    poly("E",1,28,8,20,18,35,17,37);
    poly("R",8,20,54,-3,63,12,17,35);
    line("P",2,9,20,54,-2);
    line("E",2,16,33,61,11);
    line("P",1,17,35,62,13);
    // 手前に張り出す時計塔。
    panel("J",30,29,5,24,.5);
    panel("F",35,30,16,24);
    poly("F",35,31,42,15,50,21,50,26);
    panel("w",35,39,16,3);
    panel("R",35,38,16,2);
    panel("H",37,42,12,12);
    for(const x of [38,43]){
      const v=43-(x-37)*.5;
      panel("J",x,v,5,10);
      panel("c",x,v,4,5);
      panel("d",x,v,4,2);
      rect("G",x===38?41:44,v+6,1,2);
    }
    panel("C",35,53,16,2);
    poly("M",23,23,32,5,43,11,34,30);
    poly("E",22,22,31,4,42,10,33,28);
    poly("R",31,4,40,12,52,20,42,10);
    line("P",2,31,4,42,10);
    line("M",2,34,29,42,11,52,20);
    line("R",2,33,27,42,9,52,18);
    oval("H",42,26,6.6,7,-.3);
    oval("W",42,26,5.4,5.7,-.3);
    const theta=Math.floor(t/3)*Math.PI/12;
    line("H",2,42,26,45,27);
    line("K",1,42,26,42+4*Math.sin(theta),26-4*Math.cos(theta)-1.3*Math.sin(theta));
    oval("M",42,26,1.15);
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/72);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return school_iso;
},
function(){
const hospital_iso = (() => {
  // 病院　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", G: "#ffbf2f", Q: "#125066", Z: "#058884",
    X: "#24d3b3", z: "#9affdf", a: "#1a436c", b: "#126ca0", c: "#309ce6",
    d: "#60daff", n: "#bcf4ff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const open=Math.round(5*pulse(t,5,15,29,42));
    // 右棟の手前に玄関の高い棟、さらに左棟を重ねる。
    function wing(x,y){
      block("C","A","W",x,y+3,14,14,22);
      block("z","Z","X",x,y,14,14,3);
      panel("Q",x-14,y+10,14,1,.5);
      panel("Z",x,y+17,15,1);
      panel("S",x-14,y+30,14,3,.5);
      panel("B",x,y+37,15,3);
      for(let row=0;row<3;row++) {
        const dy=7*row;
        for(const d of [1,8]) {
          panel("S",x-14+d,y+12+dy+d/2,5,5,.5);
          panel("a",x-14+d,y+12+dy+d/2,4,5,.5);
          panel("b",x-13+d,y+13+dy+d/2,3,3,.5);
          panel("c",x-13+d,y+13+dy+d/2,2,2,.5);
          const v=y+18+dy-d/2;
          panel("a",x+d,v,6,5);
          panel("c",x+d+1,v+1,5,4);
          panel("d",x+d+1,v+1,5,2);
          panel("n",x+d+1,v+1,2,1);
        }
      }
    }
    wing(48,5);
    block("C","A","W",32,4,18,18,35,"S");
    block("z","Z","X",32,1,18,18,4,"Q");
    panel("z",32,19,19,1);
    line("Z",1,32,1,50,10,50,14);
    line("W",1,16,10,32,2,46,9);
    panel("Q",35,30,13,4);
    panel("Q",39,24,5,13);
    panel("X",35,29,12,3);
    panel("X",39,23,4,12);
    panel("z",35,29,12,1);
    line("z",1,39,24,39,31);
    for(const x of [34,40,46]){
      const y=37-(x-34)/2;
      panel("b",x,y,4,6);
      panel("d",x,y+1,3,4);
      panel("n",x,y+1,2,2);
    }
    panel("S",32,55,19,3);
    panel("D",35,45,13,10);
    for(let i=0;i<12;i++) {
      const y=45-i/2;
      if(i<6-open||i>=6+open){
        const offset=i<6?i+open:i-open;
        panel("c",35+i,y,1,9);
        panel("d",35+i,y,1,5);
        if(offset===5||offset===6)panel("a",35+i,y,1,9);
        else if(offset%3===1)panel("n",35+i,y+1,1,3);
      }
    }
    panel("C",32,46,3,9);
    panel("C",47,39,3,9);
    block("z","Z","X",50,33,3,18,3,"Q");
    panel(open?"z":"G",42,42,4,2);
    wing(16,21);
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return hospital_iso;
},
function(){
const apartment_iso = (() => {
  // マンション　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 7, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5", A: "#9dbbdb",
    H: "#7d3b22", J: "#ae5530", O: "#ce7546", T: "#e9995b", G: "#ffbf2f",
    Y: "#fff28a", I: "#f5c78b", F: "#ffeac3", a: "#183359", b: "#145b9a",
    c: "#229bed", d: "#5cdcff", w: "#da976d"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const rooms=[[2,0],[0,2],[1,1],[2,3],[0,0],[1,3],[2,2],[0,1]];
    block("S","O","w",43,1,16,36,32);
    panel("B",7,50,16,3,.5);
    panel("S",23,58,37,3);
    block("A","B","S",43,0,17,37,3,"D");
    poly("B",43,2,56,8,23,25,10,18);
    line("S",1,10,18,43,2,56,8);
    for(let r=0;r<4;r++){
      const v=8*r;
      for(const x of [10,16]){
        panel("J",x,23+v+(x-10)/2,4,6,.5);
        panel("a",x,24+v+(x-10)/2,3,4,.5);
        panel("c",x+1,25+v+(x-10)/2,2,2,.5);
      }
      for(let col=0;col<3;col++){
        const x=24+9*col,y=29+v-4.5*col;
        const i=rooms.findIndex(([c,row])=>c===col&&row===r);
        const lit=i>=0&&t>=4+5*i&&t<45+5*i;
        panel("H",x,y,8,7);
        panel(lit?"G":"b",x+1,y+1,6,5);
        panel(lit?"Y":"c",x+1,y+1,6,3);
        panel(lit?"F":"d",x+2,y+1,2,3);
        panel(lit?"F":"d",x+5,y-1,1,2);
        panel("J",x+4,y-1,1,6);
        panel("I",x+7,y-3,2,7);
      }
      // 手前に延びるベランダの床と手すり。
      block("I","J","w",51,20+v,3,28,2);
      panel("I",26,35+v,29,2);
      panel("F",26,35+v,29,1);
      panel("H",26,37+v,29,1);
      for(let i=0;i<4;i++)panel("O",26+9*i,35+v-4.5*i,1,2);
    }
    // 右端の独立した階段室
    block("I","J","I",60,11,3,9,33,"H");
    block("A","B","S",59,9,4,10,3,"D");
    line("A",1,50,14,59,10,61,11);
    for(let i=0;i<4;i++){
      const y=19+8*i;
      panel("H",55,y,6,6);
      panel(i===3?"b":"w",56,y,4,5);
      panel(i===3?"d":"a",56,y+2,4,3);
      if(i<3)panel("T",55,y+6,6,1);
    }
  }
  return function(frame = 0) {
    const t = frame % 84;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/84);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return apartment_iso;
},
function(){
const officetower_iso = (() => {
  // オフィスビル　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#18203d", B: "#32365d", S: "#596595", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", a: "#163374", b: "#144399", c: "#1975c7",
    d: "#41bdf5", n: "#95ebff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    block("B","D","D",27,3,24,14,41);
    block("S","B","D",27,2,24,14,2);
    poly("B",27,4,47,14,37,19,17,9);
    line("A",1,13,9,27,2,50,14);
    line("C",1,17,8,27,3,31,5);
    line("S",1,37,21,51,14,51,54);
    panel("a",16,13,18,34,.5);
    for(let j=0;j<6;j++) {
      for(let i=0;i<3;i++) {
        const x=16+6*i,y=14+5*j+3*i;
        for(let u=0;u<5;u++) for(let v=0;v<4;v++) {
          const d=6*i+u+Math.round((j*6+v)/2)-t;
          let color=v===0?"b":j<2?"d":j<5?"c":"b";
          if(u<2&&v===1)color=j<4?"n":"d";
          if(t<38&&d>=0&&d<=2)color=d===2?"C":"W";
          dot(color,x+u,y+Math.round(u/2)+v);
        }
      }
      for(const x of [39,45]) {
        const y=23+5*j-(x-39)/2;
        panel("a",x,y,5,4);
        panel("b",x,y+1,4,3);
        panel("c",x,y+1,1,3);
      }
    }
    rect("S",13,10,2,37);
    rect("A",14,11,1,36);
    rect("B",35,21,2,39);
    rect("S",36,22,1,37);
    rect("B",50,16,1,39);
    panel("S",13,42,24,2,.5);
    panel("B",37,54,15,2);
    for(const x of [17,29]) {
      panel("c",x,46+(x-17)/2,5,5,.5);
      panel("d",x,46+(x-17)/2,2,5,.5);
    }
    panel("S",12,48,26,3,.5);
    panel("B",38,61,15,3);
    panel("D",12,50,26,1,.5);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return officetower_iso;
},
function(){
const bank_iso = (() => {
  // 銀行　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", j: "#482333", H: "#753921", J: "#aa5626",
    O: "#ca7336", T: "#ef9215", G: "#ffc429", Y: "#ffef75"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    block("S","A","B",42,8,14,38,28,"B");
    panel("B",4,29,14,22,.5);
    for(const x of [6,12]) panel("S",x,30+(x-4)/2,4,19,.5);
    panel("S",18,34,39,20);
    // 階段は横の明るい踏み面と青灰の段差で描き分ける。
    poly("B",15,51,53,32,62,38,62,42,23,61,15,57);
    for(let i=3;i>=0;i--) {
      const x=18+2*i,y=51+Math.round(2.6*i);
      panel("B",x-3,y-1,4,3,.5);
      panel("A",x,y+1,39,2);
      panel("W",x,y,39,1);
    }
    panel("D",30,34,15,15);
    panel("j",31,35,13,14);
    for(const x of [32,38]){
      panel("H",x,35-(x-31)/2,5,13);
      panel("J",x+1,36-(x-31)/2,4,11);
    }
    rect("G",35,41,1,4);
    rect("G",39,39,1,4);
    // 四本の石柱。
    for(const x of [20,28,46,54]) {
      const y=33-(x-20)/2;
      block("C","A","S",x,y+16,4,4,2);
      disk("C","A",x,y+2,3.1,1.9,17);
      rect("W",x-2,y+2,2,17);
      rect("C",x,y+4,2,16);
      rect("S",x+3,y+2,1,17);
      block("W","C","A",x,y-1,4,4,3);
      line("W",1,x-3,y+3,x,y+4,x+3,y+3);
    }
    panel("S",3,25,16,5,.5);
    panel("C",19,33,40,5);
    panel("W",19,33,40,2);
    panel("B",19,37,40,1);
    poly("S",2,25,23,1,39,9,18,34);
    poly("A",2,24,22,0,38,8,18,32);
    poly("W",17,33,38,8,59,12,59,14,17,35);
    poly("A",23,29,38,12,53,15);
    poly("C",28,26,38,14,49,16);
    line("W",2,23,1,38,8,58,12);
    line("C",1,3,24,22,1,36,8);
    line("S",1,17,33,58,13);
    oval("H",39,18,5.8,6.1,-.22);
    ball("JTGYY",39,17,5.3,5.4,-.22);
    arc("G",1,39,17,4.4,4.6,-1.32,4.6,-.22);
    if(t>=5&&t<=17) for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      const d=i+Math.round(j/2)+21-2*t;
      if(i*i+j*j<=26&&d>=0&&d<=2)dot(d===2?"Y":"W",39+i,17+j);
    }
    const r=Math.round(2*pulse(t,19,23,24,28));
    if(r)spark("W",35,42,r);
    if(t>=27&&t<=35)spark("W",39,40,Math.round(2*pulse(t,27,30,31,35)));
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/52);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return bank_iso;
},
function(){
const factory_iso = (() => {
  // 工場　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5", A: "#9dbbdb",
    C: "#dcf1ff", H: "#68262b", J: "#9e3928", O: "#cd5336", T: "#ff8b56",
    G: "#ffbf2f", Y: "#fff28a", I: "#f5c78b", F: "#ffeac3", a: "#183359",
    b: "#145b9a", c: "#229bed", d: "#5cdcff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    for(const [x,y,lag] of [[7,8,0],[18,11,17]]){
      for(const age of [0,18]){
        const u=(t+lag+age)%36,s=.78*pulse(u,-2,10,18,34);
        if(s>.13){
          const i=x+Math.round(u/6),j=y-2-Math.round(u/4);
          ball("SAAAC",i,j,5.4*s,2.8*s);
          ball("AAC",i+1.8*s,j-1*s,3.4*s,2.2*s);
        }
      }
      disk("H","J",x,y,4.45,2.3,24);
      rect("O",x-3,y+1,4,18);
      rect("H",x+3,y+1,2,15);
      panel("F",x-3,y+5,4,4,.25);
      panel("I",x+1,y+6,3,4,-.33);
      disk("A","D",x,y,5.2,2.5,3);
      oval("B",x,y,3.1,1.45);
      line("C",1,x-4,y,x-1,y-1);
    }
    block("O","J","O",43,12,18,40,16);
    panel("H",3,34,18,2,.5);
    panel("B",3,47,18,4,.5);
    panel("S",21,56,41,4);
    for(let i=0;i<3;i++){
      const x=23+i*7,y=45-i*3.5;
      panel("H",x,y,6,9);
      panel("a",x+1,y,5,7);
      panel("c",x+1,y+1,4,5);
      panel("d",x+1,y+1,2,3);
      panel("b",x+3,y,1,6);
    }
    panel("H",44,32,16,16);
    panel("D",45,33,14,15);
    for(let i=0;i<5;i++){
      panel("S",46,35+i*2,12,2);
      panel("A",46,35+i*2,12,1);
    }
    panel("G",49,31,6,1);
    for(let i=2;i>=0;i--){
      const x=21+14*i,y=41-7*i;
      poly("B",x,y,x+13,y-15,x+13,y-6);
      poly("b",x+4,y-4,x+11,y-12,x+11,y-7);
      line("c",2,x+7,y-7,x+10,y-10);
      poly("S",x-18,y-9,x-5,y-24,x+13,y-15,x,y);
      poly("A",x-17,y-11,x-5,y-23,x+10,y-15,x,y-3);
      line("C",1,x-5,y-24,x+12,y-15);
      line("B",2,x-18,y-9,x,y,x+13,y-15);
    }
    line("D",2,20,42,62,21);
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/72);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return factory_iso;
},
function(){
const church_iso = (() => {
  // 教会　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5", A: "#9dbbdb",
    C: "#dcf1ff", W: "#fffefc", R: "#f43a41", H: "#7d3b22", J: "#ae5530",
    O: "#ce7546", T: "#e9995b", G: "#ffbf2f", Y: "#fff28a", F: "#ffeac3",
    X: "#3bd7bf", a: "#142553", b: "#284f99", c: "#347dd6", d: "#73d9ff",
    h: "#9c6cfa"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    block("C","A","W",37,20,20,34,15);
    panel("S",3,50,20,4,.5);
    panel("B",23,60,35,4);
    for(const x of [7,15]){
      const y=42+(x-7)/2;
      oval("B",x,y,2.4,5,.22);
      oval("b",x,y,1.45,4,.2);
      line("c",1,x,y-3,x,y+2);
    }
    poly("W",23,47,40,22,57,30,57,33);
    for(const x of [28,52]){
      const y=52-(x-28)/2;
      oval("B",x,y,3.25,5.65,-.25);
      oval("c",x,y,2,4.3,-.25);
      rect("b",x,y-4,1,9);
      rect("d",x-1,y-2,1,4);
    }
    oval("H",40,47,6.4,6,-.22);
    panel("H",34,49,13,7);
    panel("J",35,49,11,7);
    oval("J",40,47,5.4,4.6,-.25);
    line("H",1,40,42,40,53);
    line("O",2,37,46,37,53);
    rect("G",38,48,1,2);
    rect("G",42,46,1,2);
    // 尖塔と突き出す青い切妻。
    poly("a",1,37,19,11,40,22,60,29,60,32,40,26,22,49,1,40);
    poly("c",1,36,19,11,40,21,22,46);
    poly("b",3,37,19,15,38,23,22,45);
    line("d",1,2,36,19,12);
    block("C","A","W",29,12,8,8,9);
    panel("b",28,20,10,2);
    poly("a",17,18,29,6,41,17,41,20,29,26,17,20);
    poly("b",18,18,29,6,39,17,29,23);
    poly("c",18,18,29,6,29,23);
    line("d",2,21,17,28,8);
    line("H",4,29,2,29,11);
    line("H",4,25,5,33,5);
    line("G",2,29,2,29,11);
    line("G",2,25,5,33,5);
    line("Y",1,28,3,28,7);
    line("a",3,21,46,40,20,59,30);
    line("c",2,20,45,40,18,59,28);
    line("d",1,23,41,39,18);
    oval("H",40,35,6.25,6.2,-.25);
    oval("a",40,35,5.5,5.5,-.25);
    for(const [i,x,y,c] of [[0,38,33,"R"],[1,42,32,"d"],[2,42,37,"h"],[3,38,38,"X"]]){
      oval(c,x,y,1.95,2.1,-.26);
      const phase=(t-12*i+56)%56;
      if(phase<14)oval(phase<6?"W":"Y",x,y,1.5);
      if(phase>=2&&phase<=5)spark("W",x,y,2);
    }
    oval("G",40,35,1.4);
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return church_iso;
},
function(){
const library_iso = (() => {
  // 図書館　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5", A: "#9dbbdb",
    C: "#dcf1ff", W: "#fffefc", E: "#ba2333", R: "#f43a41", j: "#4d2128",
    H: "#7d3b22", J: "#9e4129", O: "#c4603d", T: "#ef9a5b", G: "#ffbf2f",
    I: "#f5c78b", F: "#ffeac3", X: "#3bd7bf", a: "#183359", c: "#229bed",
    d: "#5cdcff", h: "#9c6cfa", w: "#da976d"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const open=pulse(t,4,21,30,49),q=Math.PI*open;
    block("T","J","O",44,11,16,42,22);
    panel("B",2,51,16,4,.5);
    panel("A",18,59,43,4);
    panel("S",18,62,43,1);
    for(let i=0;i<4;i++) {
      const x=4+3*(i%2);
      panel("O",x,37+i*4,4,1,.5);
      panel("H",x+6,40+i*4,4,1,.5);
    }
    block("J","H","J",44,7,17,43,5,"j");
    panel("T",18,39,44,1);
    line("O",1,4,28,44,8,59,16);
    for(const x of [26,53]){
      const y=45-(x-26)/2;
      // アーチ窓の奥に二段の書棚。
      for(const [c,r] of [["I",6],["H",5],["a",4]]) {
        oval(c,x,y,r+.2,r+.4,-.32);
        panel(c,x-r,y+r/2,2*r+1,11);
      }
      line("c",2,x-3,y,x,y-4,x+3,y-2);
      line("a",1,x,y-4,x,y);
      for(let j=0;j<2;j++){
        const v=y+4*j;
        panel("w",x-4,v+2,9,1);
        for(let i=0;i<5;i++) {
          const u=x-3+Math.round(i*1.5);
          rect("RXFdh"[(i+j)%5],u,v+1-(u-x)/2,1,3);
        }
      }
      panel("I",x-5,y+12,11,1);
    }
    panel("H",34,39,12,13);
    panel("T",35,39,10,12);
    panel("J",36,39,8,12);
    for(const x of [36,41])panel("c",x,40-(x-36)*.5,3,5);
    rect("G",38,46,1,2);
    rect("G",41,45,1,2);
    panel("W",33,52,14,2);
    // 開いた本の看板。右の一枚が背を軸に左へ移る。
    poly("j",24,20,34,16,39,17,45,10,53,8,55,24,41,34,24,37);
    poly("E",25,21,34,18,39,19,45,12,53,10,53,24,40,33,25,35);
    poly("F",26,19,34,16,39,18,39,31,34,30,26,33);
    poly("W",26,19,33,16,38,18,38,28,33,27,26,30);
    poly("I",39,18,45,11,52,8,52,22,45,25,39,31);
    line("F",1,40,27,46,22,51,20);
    line("w",1,42,28,47,24,51,22);
    if(open>.5)poly("T",27,21,38,17,39,31,28,32);
    const u=39+Math.round(13*Math.cos(q)),v=18-Math.round(7*Math.sin(q)+5*Math.cos(q)+3);
    poly(open<.5?"C":"F",39,18,u,v-2,u,v+11,39,31);
    poly("W",39,18,u,v-2,u,v+8,39,28);
    line("T",1,39,21,39,30);
    if(open>.2&&open<.8)line("S",1,u,v-1,u,v+11);
    line("I",1,27,30,33,27,38,28);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return library_iso;
},
function(){
const keep_iso = (() => {
  // 天守閣　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#718bb2", A: "#9ab6cd",
    C: "#daefff", W: "#fffef9", H: "#733828", G: "#ffbf2f", Y: "#fff28a",
    a: "#17244b", b: "#234373", c: "#4285b8"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    poly("B",6,49,11,39,53,34,59,43,27,59);
    poly("S",27,59,28,49,53,34,59,43);
    for(let i=0;i<3;i++) {
      const l=6+2*i,r=58-2*i,y=58-3*i;
      line("B",1,27,y,r,y-(r-27)/2);
      line("S",1,l,y-(27-l)/2,27,y);
      for(let x=29+(i%2)*4;x<r-1;x+=8){
        const v=y-(x-27)/2;
        line("B",1,x,v,x-1,v-2);
        line("A",1,x+1,v-1,Math.min(x+5,r),v-3);
      }
      for(let x=24-(i%2)*4;x>l+1;x-=8)line("D",1,x,y-(27-x)/2,x+1,y-(27-x)/2-2);
    }
    // 石垣から順に三層の白壁、入母屋の瓦、反った軒を組む。
    function tier(l,r,y) {
      const f=28,vl=y-(f-l)/2,vr=y-(r-f)/2;
      poly("A",l+4,vl,l+4,vl+9,f,y+10,f,y);
      poly("W",f,y,f,y+8,r-4,vr+8,r-4,vr);
      for(let x=f+3;x<r-6;x+=6)panel("D",x,y+4-(x-f)/2,3,4);
      for(let x=f-5;x>l+3;x-=5)panel("B",x,y+3-(f-x)/2,2,4,.5);
      const u=l+5,v=vl-7,b=r-8,k=vr-6;
      poly("a",l,vl-4,u,v,b,k,r,vr-4,r-1,vr+2,f,y+3,l+2,vl+2);
      poly("b",l,vl-4,l+6,vl-3,u+4,v-1,b,k,r-4,vr-2,r,vr-4,r-3,vr,f,y,l+3,vl);
      for(let x=l+6;x<f;x+=4)line("c",1,x,vl+(x-l)/2-1,x+1,vl+(x-l)/2-5);
      for(let x=f+2;x<r-4;x+=4)line("c",1,x,y-(x-f)/2-1,x-2,y-(x-f)/2-5);
      line("S",1,l,vl-4,l+4,vl,f,y,r-4,vr,r,vr-4);
      line("D",1,l+1,vl,l+5,vl+3,f,y+3,r-4,vr+3,r-1,vr);
    }
    tier(2,62,40);
    function gable(x,y){
      poly("C",x-9,y+5,x,y-8,x+10,y-5);
      poly("W",x-5,y+3,x,y-7,x+8,y-4);
      panel("B",x-1,y-4,3,5);
      line("a",3,x-10,y+5,x,y-9,x+10,y-5);
      line("c",1,x-10,y+4,x,y-10,x+10,y-6);
    }
      tier(7,56,29);
      tier(13,50,18);
    gable(43,33);
    gable(40,22);
    poly("b",16,9,21,10,39,2,47,5,29,16);
    line("c",1,20,10,38,2);
    line("D",2,23,10,39,2);
    for(const [x,y,d,k] of [[23,9,-1,5],[39,3,1,25]]){
      line("H",4,x,y,x+3*d,y-1,x+4*d,y-4);
      line("G",2,x,y,x+3*d,y-2,x+5*d,y-4);
      line("Y",1,x,y-1,x+3*d,y-3);
      const r=Math.round(3*pulse(t,k,k+5,k+7,k+14));
      if(r)spark("W",x+2*d,y-2,r);
    }
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/64);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return keep_iso;
},
function(){
const shrine_iso = (() => {
  // 神社　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", S: "#797fa5", W: "#fffefc", M: "#78192e",
    E: "#ba2333", R: "#ff522d", j: "#4d2128", H: "#7d3b22", J: "#ae5530",
    O: "#ce7546", T: "#e9995b", G: "#ffbf2f", Y: "#fff28a", I: "#f5c78b",
    F: "#ffeac3", V: "#10323a", N: "#116050", Q: "#084042", Z: "#148579",
    X: "#55ceb0"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    block("O","H","J",42,20,16,34,17);
    panel("H",24,46,34,15);
    panel("J",26,44,30,16);
    for(const x of [25,34,46,54]){
      const y=42-(x-25)/2;
      panel("M",x,y,5,17);
      panel("R",x+1,y,3,16);
      panel("I",x+1,y,1,15);
    }
    for(const x of [10,17]){
      panel("M",x,35+(x-10)/2,5,19,.5);
      panel("R",x+1,35+(x-10)/2,2,19,.5);
    }
    panel("T",38,42,8,11);
    panel("J",41,40,2,11);
    panel("H",8,53,16,3,.5);
    panel("O",24,59,35,3);
    panel("T",24,59,35,2);
    panel("H",24,61,35,1);
    poly("H",34,54,51,46,58,53,40,63,34,60);
    for(let i=0;i<4;i++){
      panel("J",34+2*i,53+2*i,18,3);
      panel("I",34+2*i,53+2*i,18,1);
    }
    panel("E",22,37,38,5);
    panel("R",23,38,37,2);
    // 深緑の反り屋根。瓦の面と軒裏を分ける。
    poly("V",2,20,35,3,63,13,61,23,25,42,5,32);
    poly("N",2,20,8,22,13,17,15,13,43,1,51,10,58,14,63,13,59,19,26,37,8,27);
    poly("Q",3,24,9,23,16,15,22,27,25,36,10,29);
    poly("Z",15,14,43,1,47,8,23,23);
    for(let i=0;i<5;i++) {
      const x=18+i*6,y=14-i*3;
      curve("N",1,x,y,x+7,y+13,x+15,y+17);
    }
    line("X",1,4,22,10,22,16,15);
    line("Z",2,3,24,7,28,25,37,57,21,62,16);
    line("G",1,7,30,25,39,58,22);
    poly("E",26,36,40,14,57,20);
    poly("F",29,34,40,17,53,21);
    poly("R",34,31,40,22,47,24);
    line("V",4,25,35,40,12,57,19);
    line("N",2,25,33,40,11,57,17);
    line("X",1,27,29,39,12);
    line("G",2,33,8,47,17);
    line("G",2,34,21,46,4);
    line("Y",1,35,8,42,13);
    // 縄のたわみごとに紙垂を下げ、先にだけ風を通す。
    curve("H",4,27,40,44,43,57,25);
    curve("G",3,27,39,44,42,57,24);
    curve("I",1,27,38,44,41,57,23);
    for(const [i,x,y] of [[0,30,40],[1,38,39],[2,46,36],[3,53,30]]) {
      const wind=.26*Math.sin(a-.52*i)+.08*Math.sin(2*a);
      for(let j=0;j<10;j++) {
        const k=x+Math.round(j*wind)+(j===3||j===7?1:0);
        rect("H",k-2,y+j,5,1);
        rect(j===4||j===8?"S":"W",k-1,y+j,3,1);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/48);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return shrine_iso;
}
]);
