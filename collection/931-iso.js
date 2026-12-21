window.pixelBatch("931-iso",[
function(){
const mountain_iso = (() => {
  // 山　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231f38", D: "#3e3958", B: "#545d84", S: "#758eb1", A: "#98b7d6",
    C: "#c8e6ff", W: "#fffefd"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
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
  function draw(t,a) {
    // 稜線を境に手前の谷、右の岩壁、日を受ける左斜面を分ける
    poly("D",1,41,9,32,14,26,18,18,23,14,29,5,32,3,36,6,43,18,48,22,53,32,62,41,61,46,52,51,44,51,35,57,24,55,14,50,7,49,1,46);
    poly("B",2,42,10,32,14,27,20,18,32,5,42,22,50,29,53,35,61,42,56,47,48,46,41,50,34,54,27,51,19,49,10,45);
    poly("S",2,41,12,31,20,18,31,7,27,25,21,34,19,43,14,47,6,44);
    poly("A",4,41,13,33,22,21,25,21,21,30,17,32,11,41);
    poly("B",8,43,16,38,19,33,18,41,14,45);
    poly("D",16,49,25,40,29,27,32,19,34,28,31,39,28,44,25,50);
    poly("S",19,48,25,35,29,27,27,37,29,36,26,43);
    poly("A",16,46,21,39,23,38,20,44);
    poly("D",32,18,43,28,49,38,56,43,49,42,42,38,47,45,51,49,43,48,37,42,33,35);
    poly("S",30,22,35,31,35,38,39,46,35,54,27,51,32,44);
    poly("A",32,34,32,44,29,49,34,51,35,46);
    poly("S",38,20,48,26,52,34,60,41,52,39,45,32);
    line("B",2,39,25,42,30,46,33);
    line("S",1,4,44,10,46,16,47);
    line("D",1,5,46,9,48,15,48);
    line("D",1,46,48,51,50,57,46);
    // 頂雪
    poly("C",12,32,17,23,19,18,24,14,29,5,32,3,36,6,43,18,48,22,51,29,43,24,39,22,40,26,33,19,31,29,27,23,23,30,23,24,18,30,19,26);
    poly("A",32,4,36,7,42,18,47,22,51,29,44,24,37,19,39,25,33,19,31,26);
    poly("W",16,26,21,18,24,15,29,6,32,4,34,9,34,14,31,11,28,18,26,16,22,22,22,20);
    line("C",2,35,9,38,16,41,20);
    line("W",1,14,30,18,24,21,22);
    if(t>=6&&t<30){
      const u=t-6,s=Math.sin(u*Math.PI/24);
      const x=Math.round(22+.7*u),y=23-Math.round(5*s),r=Math.round(2.3*s);
      if(r){
        oval("A",x,y,r+.45);
        line("A",1,x-r-1,y,x+r+1,y);
        line("A",1,x,y-r-1,x,y+r+1);
        oval("C",x,y,r-.4);
        line("W",1,x-r,y,x+r,y);
        line("W",1,x,y-r,x,y+r);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    draw(t, 2*Math.PI*t/64);
    
    ctx.clearRect(0, 0, size, size);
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
return mountain_iso;
},
function(){
const hill_iso = (() => {
  // 丘　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1a242a", Y: "#cbf875", V: "#124933", N: "#167c3a", U: "#46b737",
    L: "#93dc3e"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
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
    // 奥に丸い頂、手前に向かって広がる裾
    for(let x=1;x<=62;x++){
      const u=(x-31.5)/31;
      const top=12+28*Math.pow(Math.abs(u),1.95)+1.55*u;
      const foot=39+15.7*Math.sqrt(1-u*u)+2*u+.9*Math.cos(x*.44);
      for(let y=Math.round(top);y<=foot;y++){
        const k=(y-top)/(foot-top);
        const noise=(Math.sin(x*.8+y*.75)+Math.cos(x*1.6-y*.7))*.019;
        const d=k*.85+.5*u+.21*u*u+noise;
        let c=d<.065?"Y":d<.45?"L":d<.73?"U":d<1.13?"N":"V";
        if(y>foot-3)c=u<-.25?"N":"V";
        else if(y>foot-6&&c==="U")c="N";
        dot(c,x,y);
      }
    }
    poly("N",30,48,42,35,40,42,50,39,47,45,54,44,49,49,44,50,39,49);
    poly("U",42,41,47,37,46,40,49,39,46,43);
    for(const [x,y] of [[11,36],[16,39],[21,44],[26,34],[30,30],[36,27],[23,27],[46,31],[52,40],[36,46]]){
      const c=x<32?"L":"N";
      line(c,1,x-2,y-1,x,y+1,x+3,y-2);
      line(x<32?"Y":"U",1,x+1,y-2,x+2,y-3);
    }
    const clumps=[[10,31,6],[17,22,14],[26,17,22],[36,17,33],[46,24,42],[54,34,48]];
    for(const [x,y,k] of clumps){
      const sway=Math.sin(2*a-k*.16)+.6*Math.sin(a-k*.12);
      const d=Math.round(sway*1.5);
      for(let i=-1;i<2;i++){
        const u=x+i*2.4,v=y+Math.abs(i)*Math.sign(x-31)*i;
        const tx=u+i*2+d,ty=v-(i===0?6:4);
        poly(x<35?"U":"N",u-2,v-1,tx,ty,u+2,v+1,u,v+2);
        line(x<36?"L":"N",1,u,v,tx,ty+1);
        line(x<36?"Y":"U",1,u+1,v-1,tx+1,ty+2);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    draw(t, 2*Math.PI*t/56);
    
    ctx.clearRect(0, 0, size, size);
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
return hill_iso;
},
function(){
const cave_iso = (() => {
  // 洞窟　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1a1526", D: "#342839", B: "#54485a", S: "#7d7482", A: "#a9a3a0",
    C: "#d6d2bd", W: "#fffefd", Z: "#10959a", d: "#64ceff", n: "#bcf4ff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    // 岩山の背と入口の切り立った前面
    poly("D",1,42,3,30,7,24,10,14,18,9,29,4,40,6,48,12,54,15,59,24,62,37,62,43,26,61,15,58,3,51);
    poly("B",1,42,5,25,13,14,27,7,37,7,50,16,32,21,20,37,18,56,4,49);
    poly("S",6,31,10,17,23,12,28,14,18,26,16,37,12,34);
    poly("K",23,54,25,37,30,27,37,22,43,20,49,25,54,40,53,44,28,57);
    poly("D",24,54,36,45,50,39,53,43,28,57);
    poly("B",24,55,43,46,51,40,55,43,29,57,27,56);
    // 岩の上面を明るく、手前の断面を紫灰色に
    function rock(x,y,w,h,light){
      const edge=[x-w,y-h*.3,x-w*.55,y-h,x+w*.37,y-h,x+w,y-h*.4,x+w*.9,y+h*.54,x+w*.15,y+h,x-w*.8,y+h*.6];
      rim("B","D",...edge);
      poly(light?"A":"S",x-w+1,y-h*.3,x-w*.5,y-h+1,x+w*.35,y-h+1,x+w-1,y-h*.4,x+w*.2,y,x-w*.36,y+1);
      poly(light?"S":"B",x-w+1,y,x-w*.38,y+1,x+w*.18,y+1,x+w*.14,y+h-1,x-w*.68,y+h*.5);
      line(light?"C":"A",1,x-w*.6,y-h*.55,x-w*.25,y-h+2,x+w*.14,y-h+2);
      line("D",1,x+w*.9,y+h*.35,x+w*.15,y+h-1);
    }
    rock(15,19,8,7,false);
    rock(10,31,7,9,false);
    rock(27,12,11,7,true);
    rock(12,44,10,10,false);
    rock(21,33,8,10,true);
    rock(28,22,10,9,true);
    rock(48,17,8,8,false);
    rock(54,25,6,8,true);
    rock(56,37,6,8,false);
    rock(39,14,10,9,true);
    rock(21,48,8,11,true);
    poly("S",4,49,9,46,13,47,11,51);
    line("A",1,6,48,9,47);
    // 一滴が育って落ち、入口に沿って二手に分かれる
    if(t<22){
      const r=Math.round(2*pulse(t,2,17,22,24));
      if(r){oval("d",38,22+r,r+.2,r+.5);dot("W",37,22+r);}
    }else if(t<32){
      const y=Math.round(26+.23*(t-22)**2);
      poly("d",38,y-5,41,y,39,y+3,36,y+3,35,y+1);
      oval("Z",38,y+1,3.1,2.7);
      oval("d",38,y,2.6,2.3);
      line("W",1,37,y,38,y-2);
    }else if(t<40){
      const w=t-31;
      for(const side of [-1,1]){
        const u=side*w,v=side*(w-Math.min(w,4));
        line("d",1,38+u,49-u*.5,38+v,49-v*.5);
        if(w<5)dot("n",38+u+side,46-u*.5-w%3);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    draw(t, 2*Math.PI*t/52);
    
    ctx.clearRect(0, 0, size, size);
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
return cave_iso;
},
function(){
const pond_iso = (() => {
  // 池　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#713328", O: "#b86d35", I: "#e7be72",
    Z: "#137d88", X: "#49decc", z: "#9cffe7", b: "#1061bd", c: "#1999e9",
    d: "#38d3ed", n: "#a4f7ff"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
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
    const bank=[1,30,4,25,12,21,18,15,26,13,36,14,41,17,45,21,55,24,61,29,63,35,60,40,51,43,46,48,38,50,28,48,24,45,14,44,6,40,2,36];
    function contour(c,sx,sy,dy){
      poly(c,...bank.map((q,i)=>i%2?32+(q-32)*sy+dy:32+(q-32)*sx));
    }
    // 低い土手の陰から浅瀬、深い中央へ
    contour("H",1,1,3);
    contour("O",1,1,1);
    contour("I",.98,.97,0);
    contour("O",.922,.85,-.4);
    contour("Z",.88,.81,.55);
    contour("X",.85,.76,1.4);
    contour("z",.8,.7,1.6);
    contour("d",.77,.65,1.3);
    poly("c",11,33,15,28,22,26,26,22,36,21,41,27,49,28,54,32,50,37,45,38,40,42,32,41,28,38,17,38);
    poly("b",15,32,25,28,29,25,34,25,40,30,47,31,48,34,39,37,34,39,25,35,17,35);
    line("z",1,14,29,19,27,22,27);
    line("n",1,36,44,41,44,45,41);
    line("W",1,9,32,13,32);
    line("n",1,43,26,48,26);
    line("d",1,27,26,31,25,34,25);
    line("O",1,12,41,18,43,22,43);
    line("H",1,48,47,51,45,55,44);
    function ripple(x,y,step){
      if(step>22)return;
      const rx=1+Math.floor(step/2),ry=Math.round(rx*.4),c=step>14?"d":"n";
      for(let i=-rx;i<=rx;i++){
        const v=Math.round(ry*Math.sqrt(1-i*i/(rx*rx)));
        if(step<16||i< -3)dot(c,x+i,y-v);
        if(step<13||i>1)dot(i>0&&i<5&&step<14?"W":c,x+i,y+v);
      }
    }
    ripple(24,31,t);ripple(39,34,(t+33)%60);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    draw(t, 2*Math.PI*t/60);
    
    ctx.clearRect(0, 0, size, size);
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
return pond_iso;
},
function(){
const stream_iso = (() => {
  // 川　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 1;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#703d29", J: "#995b30", O: "#cf883d",
    I: "#edd183", F: "#fff2ce", Z: "#197484", X: "#47cada", z: "#a9f0f2",
    b: "#1372d7", c: "#1498e6", d: "#3fccea", n: "#9becff"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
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
    function point(d,u,h=0){
      const x=39+10*Math.cos(d*.132+.58)-.42*d+u;
      return [x,6+1.12*d+(x-32)*.5+h];
    }
    // 左右の土手を同じ曲線に沿わせ、手前では川幅を広げる
    function strip(c,l,r,h){
      const p=[];
      for(let k=0;k<=25;k++){
        const d=k*1.96,w=9+d*.251;
        p.push(...point(d,w*l,h));
      }
      for(let k=25;k>=0;k--){
        const d=k*1.96,w=9+d*.251;
        p.push(...point(d,w*r,h));
      }
      poly(c,...p);
    }
    strip("H",-1,1,3);
    strip("J",-1,1,2);
    strip("O",-1,1,1);
    strip("I",-1,1,0);
    strip("J",-.84,.86,0);
    strip("Z",-.81,.79,1);
    strip("X",-.77,.78,1.3);
    strip("z",-.67,.71,1);
    strip("d",-.63,.65,1);
    strip("c",-.51,.51,1);
    strip("b",-.3,.3,1);
    for(const [d,q] of [[6,-.87],[12,.79],[22,-.54],[31,.57],[37,-.65],[41,.8]]){
      const u=q*(9+d*.251);
      line(Math.abs(q)>.76?"F":"z",1,...point(d,u,.5),...point(d+2,u,.5));
    }
    for(let i=0;i<6;i++){
      const d=(t+9*i)%52;
      if(d<1||d>48)continue;
      const u=(i%3-1)*(d*.09+1);
      const w=Math.min(2+Math.round(d/13),d,49-d);
      const c=i%2?"n":"W";
      line(c,1,...point(d,u-w,1),...point(d,u,1),...point(d-.7,u+w,1));
      if(d>=18&&d<47)line("d",1,...point(d+1,u-2,1),...point(d+1,u+w-2,1));
    }
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    draw(t, 2*Math.PI*t/52);
    
    ctx.clearRect(0, 0, size, size);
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
return stream_iso;
},
function(){
const island_iso = (() => {
  // 島　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", O: "#ae602b", T: "#efa846", Y: "#d3f373",
    I: "#ffdb78", F: "#fff1b5", V: "#154934", N: "#237b38", U: "#57b638",
    L: "#9ddc4a", Z: "#145770", X: "#24aac5", z: "#69e0e2"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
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
    const tide=Math.sin(a),lap=Math.round(1.3*tide);
    const coast=[3,34,7,28,13,26,19,19,29,15,38,17,44,21,49,27,58,30,61,35,59,40,49,44,44,49,35,51,26,48,14,47,6,42];
    function layer(c,sx,sy,y){
      const q=coast.map((v,i)=>i%2?33+(v-33)*sy+y:32+(v-32)*sx);
      poly(c,...q);
    }
    // 砂浜に沿って寄せる波
    const sx=.995+.042*tide,sy=1+.058*tide;
    layer("Z",sx,sy,2);
    layer("X",sx,sy,1);
    layer("z",sx*.96,sy*.94,1);
    layer("W",sx*.9,sy*.86,1);
    layer("O",.83,.78,0);
    layer("T",.83,.8,-1);
    layer("I",.8,.77,-2);
    layer("F",.74,.64,-3);
    line("T",1,16,41,20,42,23,42);
    line("T",1,38,43,41,42);
    line("I",1,42,38,47,35,50,35);
    // 中央の低い緑
    poly("O",14,32,17,26,24,22,34,21,43,24,49,29,49,33,41,37,37,40,27,38,21,38,15,35);
    poly("N",14,31,17,25,22,21,29,19,36,20,42,23,46,28,49,30,48,32,40,35,37,38,28,36,22,36,16,34);
    poly("U",15,30,18,24,24,21,33,20,39,22,44,25,45,31,40,32,36,35,30,33,23,34,19,33);
    poly("L",16,31,21,22,26,21,32,20,38,22,41,24,36,24,30,31,30,28,25,31,20,31);
    poly("Y",20,28,23,24,30,21,36,21,29,23,26,26);
    line("U",1,32,27,34,25,36,25);
    line("Y",1,21,29,24,28);
    line("N",1,37,33,41,29,42,27);
    line("U",1,23,32,26,30,28,30);
    line("W",1,12,45+lap,16,46+lap);
    line("W",1,34,49+lap,38,49+lap);
    line("W",1,51+lap,41,55+lap,39);
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    draw(t, 2*Math.PI*t/56);
    
    ctx.clearRect(0, 0, size, size);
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
return island_iso;
},
function(){
const cliff_iso = (() => {
  // 崖　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211c28", D: "#3c2930", H: "#624138", J: "#885442", O: "#ac7350",
    T: "#e3a774", Y: "#daf781", V: "#18482d", N: "#2a8037", U: "#5fba37",
    L: "#9ade48"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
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
    const top=[3,17,13,11,18,11,29,5,37,6,45,10,50,10,60,15,60,20,52,24,47,23,41,28,34,28,30,32,19,28,13,24,6,23];
    poly("D",4,17,59,15,59,37,61,45,55,50,48,51,42,56,35,57,30,61,21,58,16,54,7,52,3,49,6,37);
    // 左の斜面に段差、右は垂直に裂けた岩
    poly("J",5,19,31,25,30,59,20,56,15,52,8,51,4,48,8,36);
    poly("O",6,21,14,25,14,35,11,40,9,47,5,46,8,36);
    poly("T",7,23,11,27,11,34,9,37);
    poly("H",13,25,18,26,17,35,14,40,15,52,9,49,11,42,14,35);
    poly("O",19,28,29,29,28,37,25,42,26,55,18,52,16,44,20,39);
    poly("T",19,30,24,34,21,39,20,43,18,43);
    line("H",1,28,33,27,42,23,46,24,50);
    poly("H",31,31,59,17,58,36,60,44,54,47,47,48,42,53,34,55,31,58);
    poly("J",33,29,40,27,40,36,36,42,35,51,32,54);
    poly("J",44,25,51,23,49,31,51,40,46,44,44,49,41,50,44,39,43,36);
    poly("J",53,25,58,20,55,34,58,40,53,43,54,37,52,31);
    line("D",2,42,29,41,38,38,41,38,49,35,55);
    line("D",1,50,26,52,34,51,42,48,46,48,49);
    line("O",1,45,28,45,35,47,37);
    line("H",1,16,48,20,49,23,48);
    poly("O",36,43,39,40,42,41,41,44,37,46);
    line("H",1,36,46,41,44);
    // 芝の厚みと上面
    poly("V",...top.map((v,i)=>v+3*(i%2)));
    poly("N",...top.map((v,i)=>v+1*(i%2)));
    poly("U",...top);
    poly("L",4,17,13,12,20,12,30,6,38,7,47,12,55,14,44,16,39,21,30,20,23,24,14,21,7,21);
    line("Y",1,6,16,13,12,18,12);
    line("Y",1,22,12,30,8,35,8);
    line("L",1,19,24,28,28,34,26);
    for(const [x,y,k] of [[13,15,10],[24,11,18],[39,12,31],[51,16,41]]){
      const wind=Math.sin(a-k*.2);
      for(let i=-1;i<=1;i++){
        const u=x+i*3,v=y+(i%2);
        const end=u+2*i+Math.round(wind*2);
        poly("N",u-1,v,end,v-5+Math.abs(i),u+2,v);
        line(i===1?"U":"L",1,u,v,end,v-4+Math.abs(i));
        dot("Y",end,v-5+Math.abs(i));
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    draw(t, 2*Math.PI*t/48);
    
    ctx.clearRect(0, 0, size, size);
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
return cliff_iso;
},
function(){
const dune_iso = (() => {
  // 砂丘　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321d27", W: "#fffefd", H: "#8a3e22", O: "#c56621", T: "#e78a2c",
    G: "#ffb338", Y: "#ffda67", I: "#ffe78f", F: "#fff5be"
  };
  const ink = new Array(size*size);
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
  function draw(t,a) {
    // 風上は緩やかに、風下は右へ急に落ちる
    poly("H",1,42,9,36,17,26,27,16,36,11,41,12,47,23,51,31,56,36,62,39,62,44,54,48,41,48,30,54,17,52,7,48,1,46);
    poly("O",1,42,10,36,17,25,26,17,37,11,41,12,49,28,54,35,62,39,61,42,52,46,41,46,32,51,21,51,9,47,2,45);
    poly("T",12,45,22,30,39,12,46,24,52,35,60,40,52,42,43,40,36,45,25,48);
    poly("G",2,42,10,35,17,25,26,16,36,11,41,12,37,21,34,32,35,39,30,47,21,49,9,46);
    poly("Y",2,42,12,33,22,20,33,13,41,12,33,23,32,34,27,41,15,46,7,45);
    poly("I",6,41,14,34,24,19,32,14,39,12,28,23,20,33,13,38);
    curve("F",2,11,37,17,32,24,15,38,12);
    curve("I",2,23,44,37,39,28,29,38,17);
    curve("G",1,9,42,20,36,27,28);
    curve("G",1,17,42,23,39,28,34);
    curve("T",1,16,46,25,43,28,39);
    line("O",1,37,29,43,26,46,27);
    line("O",1,40,34,44,32,49,33);
    line("G",1,35,40,42,37,50,38);
    for(const offset of [0,19,40]){
      const k=(t+offset)%60;
      if(k>19)continue;
      const x=20+k,y=23-Math.round(11*Math.sin(k*Math.PI/40));
      rect(k<8?"I":"F",x,y,k<14?3:2,1);
      if(k>7&&k<18)rect("W",x-4,y+2,2,1);
    }
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    draw(t, 2*Math.PI*t/60);
    
    ctx.clearRect(0, 0, size, size);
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
return dune_iso;
},
function(){
const stonepath_iso = (() => {
  // 石畳　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 3, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271c2c", D: "#473643", B: "#635669", S: "#928797", A: "#ada4a2",
    C: "#cebfaf", W: "#fff4d1", y: "#9e8c88"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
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
    function project(u,v,z=0){return [16+u-v,15+(u+v)*.5+z];}
    // 奥から六段。目地が揃いすぎないよう段ごとに石の幅を変える
    const rows=[[-10,-3,4,10],[-11,-6,2,11],[-12,-4,5,12],[-13,-7,1,8,13],[-15,-8,0,7,15],[-16,-9,-1,9,16]];
    const shades=["A","y","S","A","S","y","A"];
    for(let j=0;j<6;j++){
      const u=6*j,depth=5,elapsed=t-5*j;
      for(let i=0;i<rows[j].length-1;i++){
        const v=rows[j][i],r=rows[j][i+1];
        const points=[u+1,v,u+depth-1,v,u+depth,v+1,u+depth,r-1,u+depth-1,r,u+1,r,u,r-1,u,v+1];
        function stone(c,z){
          const q=[];
          for(let k=0;k<points.length;k+=2)q.push(...project(points[k],points[k+1],z));
          poly(c,...q);
        }
        stone("D",3);
        stone("B",2);
        stone("D",1);
        stone(shades[(i*3+j*2)%7],0);
        line("D",1,...project(u+depth,v+1,1),...project(u+depth,r-1,1));
        line("B",1,...project(u+1,v),...project(u+depth-1,v));
        line("B",1,...project(u+depth,v+1),...project(u+depth,r-1),...project(u+depth-1,r));
        line("B",1,...project(u+1,r),...project(u+depth-1,r));
        line("C",1,...project(u+1,v),...project(u,v+1),...project(u,r-1));
        if((i+j)%2===0)line("C",1,...project(u+2,r-2),...project(u+3,r-2));
        if(elapsed>=0&&elapsed<=14){
          for(let k=v+1;k<r;k++){
            const [x,y]=project(u,k);
            if(Math.abs(k+elapsed*2.8-20)<5)dot("W",x,y);
          }
        }
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    draw(t, 2*Math.PI*t/56);
    
    ctx.clearRect(0, 0, size, size);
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
return stonepath_iso;
},
function(){
const bridge_iso = (() => {
  // 木の橋　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#3f2224", H: "#622924", J: "#904324", O: "#b86431",
    T: "#e99545", I: "#ffd886"
  };
  const ink = new Array(size*size);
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
    const weight=pulse(t,5,15,19,29)+.62*pulse(t,31,37,39,48);
    function point(u,v,h=0){return [23+u-v,18+(u+v)/2-h];}
    function timber(u,v,h,w,d,thick,light,middle,dark){
      const [x,y]=point(u,v,h);
      block(light,middle,dark,x,y,w,d,thick,"H");
    }
    function post(u,v){
      timber(u-2,v-2,15,4,4,23,"T","O","J");
      line("H",1,...point(u+2,v+2,13),...point(u+2,v+2,-8));
      line("T",1,...point(u-1,v+2,12),...point(u-1,v+2,-3));
      timber(u-2,v-2,16,4,4,3,"I","T","O");
      line("T",1,...point(u-2,v+2,16),...point(u+2,v+2,16),...point(u+2,v-2,16));
      const [cx,cy]=point(u,v,16);
      rect("I",cx-1,cy-2,3,2);
      line("H",1,cx-4,cy+3,cx,cy+5,cx+4,cy+3);
    }
    function rail(v){
      timber(0,v-1,11,36,2,3,"T","O","J");
      line("I",1,...point(0,v+1,11),...point(36,v+1,11));
      line("H",1,...point(2,v+1,8),...point(34,v+1,8));
    }
    // 奥の欄干、桁、板、手前の欄干
    rail(0);post(0,0);
    timber(0,1,-2,36,4,5,"J","H","D");
    timber(0,13,-2,36,4,5,"J","J","H");
    line("O",1,...point(4,17,-4),...point(32,17,-4));
    for(let i=0;i<9;i++){
      const d=4*i;
      const dip=Math.round(1.8*weight*Math.max(0,1-((d-16)/15)**2));
      timber(d,0,-dip,4,18,2,i%3?"T":"O","J","H");
      line("I",1,...point(d,1,-dip),...point(d,17,-dip));
      line("J",1,...point(d+3,1,-dip),...point(d+3,17,-dip));
      if(!(i%3))line("T",1,...point(d+2,4+i%3,-dip),...point(d+2,9+i%4,-dip));
    }
    post(36,0);
    rail(18);
    post(0,18);post(36,18);
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    draw(t, 2*Math.PI*t/64);
    
    ctx.clearRect(0, 0, size, size);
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
return bridge_iso;
}
]);
