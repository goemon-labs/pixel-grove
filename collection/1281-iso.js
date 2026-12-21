window.pixelBatch("1281-iso",[
function(){
const hamster_plain_iso = (() => {
  // ハムスター　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", C: "#ebd9d4", W: "#fffefa", M: "#7e1933", P: "#fb8371",
    H: "#77422d", J: "#aa4920", O: "#d96c26", T: "#fa9c37", I: "#ffce71",
    F: "#fff1c6", p: "#ffb79e"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function draw(t,a) {
    const puff=pulse(t,5,16,21,31)+.7*pulse(t,34,42,46,55);
    const blink=pulse(t,18,20,22,24)+pulse(t,48,49,50,52);
    const nose=t%16<7?Math.round(Math.sin((t%16)*2)):0;
    // 腰を下ろした丸い胴と奥の脚
    function foot(x,y){
      oval("H",x,y,6.55,4.2,-.14);
      oval("P",x,y,5.7,3.5,-.14);
      oval("p",x,y-1,5.35,2.7,-.14);
      line("F",1,x-3,y-2,x,y-3,x+2,y-3);
      line("P",1,x+2,y,x+2,y+1);
    }
    foot(49,55);
    ball("HJOTTI",27,39,23.9,21.3,.17);
    ball("CCWWWW",37,47,16.35,12.8,-.24);
    oval("O",17,46,12.65,10.6,.28);
    oval("T",17,45,11.9,9.4,.28);
    oval("I",16,44,9.4,8.85,.25);
    foot(28,60);
    tube("HCFp",50,42,4.4,46,46,3.4);
    // 蜂蜜色の頭と大小の耳
    ball("HOTII",44,11,10.55,9.7,.14);
    oval("J",45,11,7.55,6.65,.3);
    oval("p",45,12,6.55,5.65,.3);
    ball("JOTTII",35,26,22.55,19.4,-.17);
    poly("F",38,31,42,20,42,14,46,17,49,26,55,28,54,35,40,39);
    ball("JOTII",19,16,11.15,10.85,-.15);
    oval("J",20,17,8.25,8.6,-.13);
    oval("P",20,18,7.55,7.65,-.18);
    oval("p",21,19,6.65,6.4,-.18);
    line("F",1,11,14,13,10,17,8);
    poly("T",14,24,20,20,25,22,29,20,35,25,35,31,16,32);
    // 向こうの頬と口元
    oval("C",46,35,13.65,8.55,-.23);
    oval("W",47,33,12.7,8.2,-.18);
    oval("p",55,32,2.55,1.7);
    line("H",1,48,35,48,37,45,39,43,38);
    line("H",1,48,37,50,38,52,37);
    // 手前の頬は目元を支点に膨らませる
    const w=13.1+2.8*puff,h=10.45+1.55*puff;
    const x=39-w,y=35+.35*puff;
    oval("H",x,y+.4,w+.8,h+.8,.12);
    oval("C",x,y,w,h,.12);
    oval("W",x,y-1,w-.4,h-1.05,.12);
    oval("F",x-1,y-4,w-2.75,5.9,.1);
    oval("p",x+2,y,5.25,2.7);
    line("P",1,x,y,x+4,y);
    line("W",1,x+1,y-2,x+3,y-2);
    line("H",1,x-w-1,y-1,x-7,y);
    line("H",1,x-w,y+4,x-8,y+3);
    for(const [u,v,r] of [[36,29,3.6],[53,25,3]]){
      if(blink>.8){
        if(u===36)line("W",1,38,30,38,31);
        curve("K",2,u-r,v+1,u,v-3,u+r,v);
      }
      else{
        const z=(r+1)*(1-blink);
        oval("K",u,v,r,z,-.12);
        line("J",1,u-1,v+z-1,u+1,v+z-1);
        rect("W",u,v-Math.max(1,Math.floor(z*.54)),2,2);
      }
    }
    oval("H",48,34+nose,3.45,1.95);
    poly("M",45,33+nose,51,33+nose,48,36+nose);
    line("p",1,46,33+nose,49,33+nose);
    // そろえた前足
    oval("H",48,46,5.25,3.15,-.26);
    oval("p",48,45,4.55,2.85,-.26);
    oval("H",37,46,8.75,5.1,-.29);
    oval("I",37,45.5,8.1,4.7,-.27);
    oval("F",36,45,6.8,4.15,-.27);
    oval("H",41,44,5.1,3.9,-.18);
    oval("p",41,44,4.6,3.75,-.18);
    line("P",1,43,44,45,44);
    line("W",1,39,42,41,41);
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
return hamster_plain_iso;
},
function(){
const beaver_plain_iso = (() => {
  // ビーバー　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", B: "#605365", S: "#cc9677", A: "#b9b6cc",
    W: "#fffef8", j: "#451f21", H: "#5c2721", J: "#823d25", O: "#a65a30",
    T: "#cd7b40", I: "#ffd691", k: "#875645"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function draw(t,a) {
    const sweep=pulse(t,4,20,23,43)+.35*pulse(t,44,49,49,56);
    const h=Math.round(6*sweep);
    const shut=pulse(t,19,21,23,25)+pulse(t,48,49,49,51);
    // 平たい尾。上げるにつれ根元へ向かって格子を傾ける
    function tail(...p){
      return p.map((v,i)=>i%2?v-(h+4)*Math.max(0,(22-p[i-1])/20):v-1);
    }
    poly("D",...tail(1,26,5,22,11,22,23,29,25,41,14,40,6,36,1,31));
    poly("H",...tail(2,26,6,22,10,23,22,30,24,38,14,38,6,34,2,30));
    poly("k",...tail(2,26,7,23,14,25,19,30,17,36,9,34,4,30));
    for(const q of [[2,29,8,23],[5,32,12,25],[9,35,16,27],[14,37,19,32],[4,25,14,35],[9,24,19,34],[3,30,7,34]])line("H",1,...tail(...q));
    line("S",1,...tail(4,25,6,24,8,24));
    // 四肢を半歩ずらし、伏せた腹を重ねる
    function foot(x,y){
      oval("j",x,y,5.35,3.25,.16);
      oval("H",x,y-1,4.85,2.8,.15);
      line("J",1,x-2,y-2,x+1,y-2);
      for(const n of [0,3])line("j",1,x+n,y,x+n,y+2);
    }
    foot(32,39);
    foot(53,47);
    ball("jHJJOO",33,34,17.6,16.9,.27);
    oval("H",26,38,9.8,10.7);
    oval("J",26,37,9.45,9.9);
    arc("O",3,26,37,8.35,9.65,2.75,4.6);
    curve("T",2,18,30,20,22,30,20);
    line("O",2,20,41,22,43,25,44);
    foot(27,48);
    tube("jHJ",37,40,4.65,40,49,4.3);
    foot(43,52);
    // 栗色の顔、小さな耳
    ball("jHJOT",51,15,6.5,6.35);
    oval("H",52,16,4.1,4.3);
    ball("jHJOOOT",45,29,16.9,15.7,-.07);
    curve("T",2,36,19,44,11,52,18);
    line("O",1,30,33,33,37,36,38);
    ball("HJOT",33,20,6.85,6.85);
    oval("H",34,21,4.65,4.8);
    oval("J",34,22,3.65,4.15);
    arc("T",1,33,20,5.9,5.9,3.05,5.75);
    poly("O",31,26,35,23,41,23,43,28,37,30);
    curve("J",2,30,30,32,36,37,38);
    line("T",1,36,33,39,34);
    line("J",1,38,26,41,24);
    oval("j",52,38,8.7,5.4,-.26);
    for(const [x,y] of [[49,39],[54,38]]){
      panel("D",x-1,y-1,6,9,-.12);
      panel("A",x,y,4,7,-.12);
      panel("W",x,y,3,6,-.12);
    }
    oval("T",50,34,11.85,6.8,-.12);
    oval("I",50,35,10.65,5.3,-.14);
    line("J",1,55,35,54,37,49,39,47,38);
    dot("J",45,34);dot("J",47,36);dot("J",50,34);
    ball("DDDDB",57,32,5.55,4.25,-.14);
    line("B",1,54,31,56,30,58,30);
    line("A",1,55,30,57,30);
    if(shut>.8)curve("K",2,40,30,43,27,47,29);
    else{
      const r=4*(1-shut);
      oval("K",44,28,3.45,r);
      rect("W",44,28-r*.72,2,2);
      line("J",1,43,28+r-1,45,28+r-1);
    }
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
return beaver_plain_iso;
},
function(){
const guineapig_iso = (() => {
  // モルモット　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#312632", B: "#534457", S: "#736475", A: "#bbbdd7",
    C: "#ebeefa", W: "#fffefa", P: "#ef7c71", H: "#77422d", J: "#a95c31",
    O: "#d58a4e", F: "#fff3cc", p: "#ffb4a1", u: "#ffcedc"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const breath=.5-.5*Math.cos(4*a),b=-Math.round(1.5*breath);
    const sniff=Math.round(Math.sin(t*Math.PI/3)*pulse(t%30,2,5,13,17));
    function paw(x,y){
      oval("H",x,y,5.85,3.65,.15);
      oval("P",x+.5,y,5.25,3.15,.15);
      oval("p",x+1,y-.65,4.85,2.45,.07);
      line("F",1,x-1,y-2,x+2,y-2);
      line("P",1,x+2,y,x+2,y+2);
    }
    paw(33,39);
    paw(54,47);
    paw(16,45);
    paw(39,53);
    const y=29+.5*b;
    // 胴の奥に丸みを残した黒い斑、中央の白い毛
    ball("BSAACCWW",26,y,24.55,18.85+.9*breath,.27);
    ball("DBBSS",20,27+.5*b,18.75,17.95+.85*breath,.05);
    poly("S",2,25+b,5,18+b,13,11+b,21,10+b,24,13+b,10,20+b,5,28+b);
    poly("B",6,22+b,14,15+b,25,14+b,29,18+b,25,22+b,28,26+b,23,30,25,33,21,38,18,42,10,39,5,33);
    poly("D",4,27,10,33,16,35,20,33,22,37,18,41,12,41,6,36);
    arc("S",3,22,28+b,16.5,15.8,3.35,4.5);
    line("S",2,4,21+b,8,15+b,13,12+b);
    line("A",1,9,19+b,14,15+b,18,14+b);
    poly("W",20,11+b,28,11+b,35,14+b,43,19+b,51,26,52,44,41,49,29,47,20,42,23,37,22,30,26,27,24,20+b,27,17+b);
    poly("C",19,42,31,45,46,44,47,48,36,50,27,47);
    poly("J",28,17+b,37,15+b,47,17+b,44,35,39,40,30,41,27,38,29,34,26,31,30,26);
    poly("O",27,17+b,34,14+b,43,16+b,44,24+b,37,31,33,30,32,34,29,31,31,25);
    // 顔に回る茶の斑と垂れ耳
    ball("HJJOO",48,20+b,8.35,7.45,.18);
    ball("SACCWWW",44,32+b*.5,17.55,16.35+breath*.75,.13);
    poly("J",27,22+b,33,24+b,32,30,36,35,34,39,31,40,28,38,25,39,26,34,24,30,26,27);
    poly("O",26,25+b,31,26+b,31,32,34,35,31,37,28,35,27,32,25,30);
    poly("O",27,29+b,32,18+b,40,15+b,47,16+b,51,21+b,45,21+b,41,26+b,37,31+b,34,37,30,37);
    poly("B",34,26+b,39,21+b,46,22+b,50,27+b,49,34+b,42,37+b,37,35+b);
    poly("D",37,28+b,39,23+b,45,23+b,48,26+b,44,32+b,37,33+b);
    oval("D",33,25+b,7.65,6.25,.29);
    oval("B",33,24+b,7.1,5.5,.29);
    line("D",2,38,28+b,42,28+b);
    oval("p",34,25+b,4.05,3.95,.35);
    poly("D",35,21+b,39,22+b,39,31+b,35,27+b);
    line("S",1,27,21+b,31,19+b,34,20+b);
    if(t===21||t===22||t===47)curve("K",2,41,31+b,44,29+b,48,31+b);
    else{
      eye(45,30+b,3.6);
      line("J",1,43,33+b,46,33+b);
    }
    oval("p",40,38+b,3.45,1.65);
    line("A",1,47,39,50,40);
    const n=Math.round(b*.5)+sniff;
    oval("W",53,38+n,8.35,5.65,-.2);
    line("B",1,57,39+n,56,41+n,53,42+n,51,41+n);
    line("H",1,57,39+n,58,41+n,60,40+n);
    oval("H",58,37+n,4.1,3.1);
    oval("P",58,36+n,4.05,2.8);
    line("u",1,55,35+n,58,34+n,60,35+n);
    line("A",1,48,40+n,51,40+n);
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
return guineapig_iso;
},
function(){
const ferret_iso = (() => {
  // フェレット　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#4f343c", B: "#66464a", S: "#98705d", C: "#ecd1ad",
    W: "#ffffec", P: "#fc9373", H: "#77422d", O: "#d58a4e", F: "#ffedc4",
    p: "#ffbfa5", w: "#c79e78"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function draw(t,a) {
    const reach=pulse(t,4,17,23,35)+.5*pulse(t,36,42,44,50);
    const dx=Math.round(reach*2),dy=-Math.round(reach*3),lift=Math.round(3*pulse(t,13,28,33,45));
    // 先が上を向く長い尾
    tube("DDBBS",18,35,4.6,10,35-lift,4.35,5,31-lift,4.25,4,23-lift,3.7,5,17-lift,3.1,7,14-lift,2.25);
    curve("S",1,9,33-lift,1,27-lift,5,19-lift);
    function leg(x,y,u,v,front){
      tube(front?"DDBBS":"DDB",x,y,4.4,u-2,v-5,3.1,u,v-1,3.5);
      oval("D",u+1,v,5.85,3.1,.08);
      if(front){
        oval("B",u,v-1,4.65,2.35,.08);
        line("S",1,u+1,v-2,u+3,v-2);
      }
    }
    leg(26,31,30,43,false);
    leg(43,36,48,50,false);
    // しなやかな背と腹の下へ落ちる陰
    tube("BBSwwCC",19,30,8.8,25,29,9.7,35,33,8.6,41,36,8.25);
    curve("F",3,14,26,20,18,29,23,36,28);
    poly("S",16,33,21,29,26,31,32,36,38,36,42,42,35,43,24,39,16,39);
    leg(17,34,17,46,true);
    leg(36,37,35,53,true);
    oval("B",18,35,6.3,6.9);
    oval("S",19,33,5.45,5.5);
    line("w",1,15,32,18,29,20,29);
    // 首が伸びたぶんだけ淡い胸を広げる
    tube("BSwCCF",39,33,9.1,45+dx,26+dy,8.65);
    poly("S",29,22,35,20,41+dx,18+dy,41,30);
    const x=47+dx,y=26+dy;
    ball("DBSwC",x+6,y-10,5.9,5.2);
    ball("BSwwC",x-1,y,13.45,12.6,-.14);
    oval("D",x-9,y-7,7.65,7.55);
    oval("F",x-9,y-8,7.25,6.95);
    oval("p",x-8,y-7,4.45,4.6);
    oval("C",x-2,y-9,1.65,2.45);
    line("P",1,x-11,y-9,x-9,y-11,x-7,y-11);
    // 目の上の白い帯とマスク
    poly("F",x-10,y+2,x-5,y-6,x+2,y-5,x+6,y-8,x+11,y-4,x+13,y+3,x+10,y+9,x+2,y+11,x-7,y+8);
    poly("D",x-11,y+1,x-6,y-3,x+2,y-3,x+5,y,x+9,y-4,x+12,y-2,x+12,y+3,x+4,y+5,x-4,y+7,x-10,y+5);
    oval("B",x-5,y+2,5.65,4.55,-.23);
    if(t===26||t===27||t===49)curve("K",2,x-5,y+2,x-2,y+1,x+1,y+2);
    else{
      oval("K",x-2,y+1,2.9,3.6);
      rect("W",x-2,y-1,2,2);
      dot("O",x-2,y+3);
    }
    oval("F",x+6,y+6,8.45,5.15,-.15);
    oval("W",x+7,y+5,6.35,3.65,-.14);
    line("H",1,x+9,y+5,x+8,y+8,x+5,y+8);
    oval("D",x+11,y+3,3.45,2.6);
    line("B",1,x+9,y+2,x+11,y+1);
    line("P",1,x-5,y+7,x-2,y+7);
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
return ferret_iso;
},
function(){
const leopard_iso = (() => {
  // ヒョウ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#37202a", W: "#fffef8", H: "#733b29", J: "#9f5127",
    O: "#c86e37", T: "#ef8b20", G: "#ffbe24", I: "#ffdc71", F: "#fff0c1",
    U: "#71a340", p: "#ffac92"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function draw(t,a) {
    const s=Math.round(3*Math.sin(a-.52)),dy=Math.round(2*Math.sin(a));
    const blink=pulse(t,21,23,24,26)+pulse(t,52,53,54,56);
    // 尾は腰から左へ一度下がり、先端をくるりと返す
    const u=8+s;
    curve("D",7,21,39,u,44+dy,u-1,28+dy,u,20+dy);
    curve("T",4,21,39,u,43+dy,u-1,28+dy,u,20+dy);
    curve("D",7,u,22+dy,u,11+dy,u+11,11+dy,u+8,16+dy);
    curve("T",4,u,21+dy,u,14+dy,u+6,12+dy,u+8,15+dy);
    line("D",4,u+7,16+dy,u+8,15+dy);
    line("I",2,u-1,19+dy,u-2,25+dy);
    line("D",3,u-2,26+dy,u+2,25+dy);
    line("D",3,u,35+dy,u+5,32+dy);
    line("H",2,13+s*.75,40+dy,16+s*.75,36+dy);
    function paw(x,y,front){
      oval("D",x,y,6.4,4.25,.12);
      oval(front?"I":"H",x,y-.6,5.9,3.65,.11);
      oval(front?"F":"O",x,y-1,5.35,2.75,.1);
      for(const i of [-1,3])line(front?"O":"H",1,x+i,y,x+i,y+2);
    }
    // 奥側の脚は日陰
    tube("DHJO",30,35,5.7,30,43,3.8,33,49,3.5);
    paw(34,49,false);
    tube("DHJO",48,35,4.95,49,47,3.95,52,51,4);
    paw(53,51,false);
    ball("HOTTGI",33,34,17.95,12.45,.29);
    oval("F",35,41,10.4,4.6,.15);
    tube("JOTG",21,36,6.1,19,47,4.15,21,52,4.65);
    ball("OTTGI",24,35,8.85,9.9);
    tube("JOTG",40,37,6.65,39,43,5.6,40,49,4.55,41,56,4.8);
    paw(23,53,true);
    paw(43,57,true);
    // 輪状の斑を胴と手足へ
    function rosette(x,y,r){
      oval("D",x,y,r,r*.96,.12);
      oval("T",x,y,r*.52,r*.48,.13);
      dot("G",x+r*.52,y);
    }
    rosette(23,33,3.85);
    rosette(31,37,2.9);
    rosette(26,26,2.15);
    oval("D",18,44,2.25,1.75);
    line("D",2,38,45,40,46);
    line("D",2,17,38,19,39);
    // 丸耳のふちと奥の耳
    ball("DHOT",52,12,7.4,6.6);
    oval("D",53,13,4.5,4.7);
    ball("HOTGGI",45,26,16.65,16.3,.06);
    oval("D",33,14,8.45,8.7,.18);
    oval("T",33,14,7.4,7.65,.18);
    oval("H",34,15,5.55,5.75,.18);
    oval("p",34,16,4.55,4.85,.18);
    arc("I",1,33,14,6.7,6.65,2.85,5.38,.18);
    poly("T",28,20,33,19,38,21,41,18,42,26,34,29,28,28);
    poly("I",38,21,42,15,50,15,55,19,58,26,51,25,45,30);
    rosette(36,29,2.55);
    rosette(45,16,2.6);
    oval("H",52,18,1.65,1.8);
    oval("J",55,23,1.5,2.2,-.15);
    line("D",1,39,19,40,21);
    line("O",1,31,23,34,24);
    oval("F",50,34,12.75,7.65,-.13);
    oval("W",54,33,9.35,5.3,-.15);
    line("H",1,57,32,55,35,52,36,50,35);
    line("H",1,55,35,57,36,59,34);
    oval("D",58,30,4.7,3.15,-.15);
    dot("H",46,32);dot("H",43,34);dot("H",47,35);
    if(blink>.8)curve("D",2,42,26,46,28,50,26);
    else{
      const r=4.15*(1-blink);
      oval("K",46,25,3.9,r);
      line("U",1,44,25+r-1,48,25+r-1);
      rect("W",46,25-Math.ceil(r*.52),2,2);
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
return leopard_iso;
},
function(){
const owl_plain_iso = (() => {
  // フクロウ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", W: "#fffef8", H: "#733b29", J: "#9f5127",
    O: "#c86e37", T: "#de893e", G: "#ffb31c", Y: "#ffdd54", I: "#ffd48a",
    F: "#ffebbf"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const lean=pulse(t,5,17,28,39)-.65*pulse(t,39,48,56,65);
    const shut=pulse(t,24,26,27,29)+pulse(t,55,57,59,62);
    const nod=Math.round(3*lean),dx=Math.round(nod*.32);
    function toes(x,y){
      oval("H",x,y,6.9,4.25,-.18);
      for(let i=-1;i<=1;i++){
        const u=x+i*4,v=y-i;
        oval("G",u,v,2.25,3.4,-.17);
        line("Y",1,u-1,v-2,u+1,v-2);
        line("O",1,u+2,v,u+2,v+2);
        dot("O",u+1,v+3);
      }
    }
    toes(46,55);
    toes(27,59);
    ball("HJJOT",29,40,21.35,17.65);
    ball("HJJO",48,40,6.1,11.75,-.29);
    ball("TOIIFF",36,44,14.75,12.5,-.15);
    for(const [x,y] of [[31,45],[41,43],[37,50]]){
      line("T",2,x-2,y,x,y+2,x+2,y-1);
      dot("O",x,y+2);
    }
    oval("H",16,42,9.45,12.9,-.47);
    oval("J",16,42,8.7,11.85,-.47);
    oval("O",16,39,7.2,8.35,-.47);
    line("T",2,11,43,13,39,18,36);
    line("J",1,16,44,21,40);
    line("H",1,10,51,14,49,18,46);
    // 頭の輪郭を傾け、目とくちばしは顔盤に沿わせる
    const x=32+dx,s=-.045+.047*nod;
    function face(...p){return p.map((v,i)=>i%2?v+(p[i-1]-32)*.047*nod:v+dx);}
    ball("DHHJOOT",x,23,24.9,20.1,s);
    poly("O",...face(11,18,15,11,26,6,38,6,47,11,51,17,33,28,17,26));
    poly("T",...face(14,17,22,9,33,6,40,8,44,11,38,10,35,13,30,10,24,14));
    const left=27+Math.round(-.34*nod),right=23+Math.round(.54*nod);
    oval("I",x+14,right+1,10.55,13.65,s);
    oval("F",x+15,right+1,9.65,12.6,s);
    oval("F",x-6,left,15.4,13.8,s);
    oval("W",x-6,left+2,13.85,11.25,s);
    oval("W",x+14,right+4,8.65,9.45,s);
    poly("O",...face(18,12,27,13,36,19,45,11,47,14,37,24,34,22,27,16));
    line("I",1,...face(19,12,29,16,36,21));
    // 金色の両眼とまぶた
    for(const [u,v,r] of [[x-4,left,9.6],[x+15,right,8.15]]){
      oval("H",u,v,r+1.15,r+1.4);
      oval(shut>.5?"F":"O",u,v,r+.2,r+.05);
      arc("H",1,u,v,r+.8,r+1,Math.PI,2*Math.PI);
      if(shut>.5){
        curve("D",2,u-r*.72,v+1,u,v+6,u+r*.71,v+1);
      }else{
        oval("G",u,v,r-.42,r-.3);
        oval("Y",u-.7,v-.7,r-1.35,r-1.5);
        oval("K",u+.8,v,r*.68,r*.84);
        rect("W",u-2,v-5,3,3);
        rect("I",u+3,v+3,2,2);
      }
    }
    rim("T","H",...face(34,33,38,29,42,32,40,36,38,38));
    line("I",1,...face(36,32,38,31,40,32));
    line("J",1,...face(36,35,38,37,40,35));
    dot("H",...face(39,37));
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
return owl_plain_iso;
},
function(){
const budgie_iso = (() => {
  // セキセイインコ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", D: "#26303b", B: "#675a70", W: "#fffefa", H: "#77422d",
    J: "#a95c31", T: "#f5b671", G: "#fcbf1e", Y: "#ffeb24", I: "#ffde9b",
    F: "#fffeb0", V: "#12482e", N: "#258333", U: "#4dbf30", L: "#9ee524",
    Q: "#134461", Z: "#068d94", X: "#2ee8c6", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", h: "#777afa", p: "#ffbfa5"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const bob=pulse(t,6,11,12,19)+pulse(t,20,24,25,31),x=43+Math.round(bob),y=19+Math.round(3*bob);
    const h=-Math.round(2*Math.sin(2*a));
    // 青緑の細い尾と両足
    poly("Q",19,31,35,39,9,59+h,2,59+h,4,53+h);
    poly("Z",20,37,27,39,5,57+h,4,54+h);
    line("X",1,6,54+h,14,47+h,20,44);
    line("N",1,10,55+h,25,42);
    function toes(u,v){
      line("H",5,u-1,v-8,u,v,u+6,v-1);
      line("H",4,u-5,v+1,u,v,u+4,v+1);
      line("p",3,u-1,v-6,u,v);
      line("p",2,u-5,v,u,v-1,u+5,v-2);
      line("p",1,u+1,v-1,u+4,v+1);
    }
    toes(46,52);
    toes(31,58);
    // 日向の胸と一番手前の翼
    ball("VNUULL",33,35,18.6,18.9,.17);
    oval("L",41,38,11.45,12.3,-.31);
    arc("Y",2,41,39,9.25,10.15,-.65,.79);
    poly("V",10,49,15,29,22,19,33,17,39,30,35,40,26,46);
    poly("N",12,47,18,27,25,19,35,24,34,36,26,44);
    poly("L",17,38,20,25,27,22,34,28,31,36,23,42);
    for(const [u,v] of [[19,29],[18,34],[16,39]]){
      line("D",2,u,v-2,u+3,v+1,u+6,v,u+10,v+3,u+15,v+1);
    }
    line("Q",3,12,47,19,43,24,39);
    line("N",2,16,41,23,33);
    line("D",2,14,39,18,40,21,36,24,38);
    line("L",1,16,37,18,38,21,35);
    line("V",2,22,46,30,38);
    // 黄色い顔に回り込む後頭部の波模様
    ball("VNNULL",x-2,y+2,17.95,17.8,-.14);
    oval("G",x+4,y,13.7,15.25,-.18);
    oval("Y",x+3,y-1,14.3,15.75,-.18);
    poly("L",x-17,y-5,x-12,y-12,x-3,y-16,x+5,y-16,x-1,y-11,x-7,y-1,x-9,y+9,x-15,y+4);
    for(let j=0;j<3;j++){
      const u=x-15+j*4,v=y-3-j*4;
      line("D",2,u,v,u+3,v+3,u+4,v+3);
    }
    line("F",2,x-7,y-2,x+1,y-12,x+8,y-14);
    oval("Y",x-1,y-6,1.6);
    oval("b",x-4,y+6,4.35,4.2);
    poly("h",x-7,y+5,x-5,y+2,x-2,y+3,x-1,y+7,x-4,y+8);
    dot("W",x-5,y+4);
    for(const i of [1,6])oval("D",x+i,y+10,1.4,1.65);
    if(t===11||t===12||t===42||t===43)curve("D",2,x,y-1,x+4,y+3,x+8,y-1);
    else{
      oval("W",x+4,y-2,5.2,5.4);
      oval("B",x+4,y-2,4.55,4.45);
      oval("K",x+4.5,y-2,3.9,4.2);
      rect("W",x+4,y-4,2,2);
      line("J",1,x+3,y+1,x+6,y+1);
    }
    rim("T","H",x+10,y+3,x+16,y+2,x+18,y+8,x+15,y+12,x+11,y+9);
    poly("I",x+11,y+4,x+15,y+4,x+16,y+8,x+14,y+9);
    oval("b",x+13,y+2,4.55,3.1);
    oval("c",x+13,y+1,4.2,2.7);
    line("d",1,x+11,y,x+14,y);
    dot("Q",x+14,y+1);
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
return budgie_iso;
},
function(){
const stagbeetle_plain_iso = (() => {
  // クワガタムシ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f1426", D: "#492c34", B: "#805e65", A: "#c6a2a1", W: "#fffef8",
    H: "#643336", J: "#733e3a", O: "#995549", T: "#c77958", I: "#ffc394"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const spread=Math.round(6*(pulse(t,3,14,16,21)+.7*pulse(t,24,32,33,39)));
    const twitch=Math.round(2*Math.sin(t*Math.PI/7));
    // 頭を起点に、背とあごを右手前へ向ける
    function plane(...p){
      const out=[];
      for(let i=0;i<p.length;i+=2){
        const u=p[i],v=p[i+1];
        out.push(37+.91*u-.49*v,31+.455*u+.78*v);
      }
      return out;
    }
    for(const side of [-1,1]){
      const start=side>0?9:6;
      line("K",2,...plane(1,side*6,start+twitch,side*17));
      line("H",1,...plane(1,side*6,start+twitch,side*17));
      line("K",2,...plane(start+twitch,side*17,start+3+twitch,side*20));
    }
    // 脚を六本、腿と細い先を折って配置する
    for(const [u,v,j,k,m,n,r,s] of [[-26,-5,-25,-17,-32,-18,-34,-17],[-13,-6,-11,-18,-9,-23,-6,-24],[-5,-7,-3,-18,2,-22,3,-24],[-23,6,-25,16,-27,18,-30,17],[-13,6,-14,18,-11,22,-9,25],[-5,6,-3,17,2,19,4,21]]){
      line("K",3,...plane(u,v,j,k,m,n));
      line("D",2,...plane(u,v,j,k,m,n));
      line("B",1,...plane(u,v,j,k));
      line("K",2,...plane(m,n,r,s));
    }
    // 上翅に細く走る反射と正中線
    oval("K",17,22,15.65,12.9,.26);
    ball("DHJJOO",17,20,15.15,12.45,.26);
    poly("H",...plane(-36,0,-14,0,-13,10,-22,14,-30,10,-35,6));
    line("K",1,...plane(-37,0,-13,0));
    curve("T",2,5,17,8,10,17,11);
    line("I",1,7,15,10,13,13,13);
    line("O",1,6,21,8,25,12,28);
    oval("K",28,26,8.45,12.55,.35);
    oval("D",29,25,8.25,12,.42);
    oval("H",28,23,7.15,10.55,.44);
    poly("O",...plane(-16,-10,-9,-10,-7,-6,-15,-7));
    line("A",1,...plane(-15,-9,-10,-9));
    ball("KDDHH",37,30,8.4,9.8,-.18);
    line("J",2,...plane(-4,-6,0,-7,3,-5));
    curve("D",2,32,22,31,30,26,34);
    oval("K",34,35,2.6,2.6);
    dot("W",34,34);
    // 付け根から角度を変え、向かい合う内歯を残す
    for(const side of [-1,1]){
      function jaw(...p){
        const q=[];
        for(let i=0;i<p.length;i+=2){
          const u=p[i],v=p[i+1];
          q.push(u*.92,side*(v+spread*(u-4)/17));
        }
        return plane(...q);
      }
      rim("D","K",...jaw(2,3,6,9,12,12,18,11,22,8,24,3,22,1,19,5,17,2,15,6,12,7,10,2,8,5,5,3));
      line(side<0?"B":"H",2,...jaw(5,7,11,10,16,10,20,8,22,5));
      line(side<0?"A":"B",1,...jaw(7,8,11,9,15,9));
    }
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
return stagbeetle_plain_iso;
},
function(){
const cicada_iso = (() => {
  // セミ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#3c2631", B: "#4d4459", S: "#9a8d91", A: "#dac4a0",
    C: "#fff2cd", W: "#fffef8", H: "#643727", J: "#92502b", O: "#cb6c21",
    T: "#feb23b", I: "#ffdf89", x: "#bba589c9"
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const buzz=t%3===1&&t<31,lift=Math.round(1.5*Math.sin(a))-(buzz?1:0);
    // 腹の奥と手前の脚
    for(const points of [[25,24,24,19,31,16],[36,25,39,19,46,18],[49,32,55,26,59,28],[23,30,18,39,21,43,26,43],[36,34,32,43,34,49,40,49],[48,37,47,47,50,51,56,51]]){
      line("K",4,...points);
      line("D",2,...points);
      line("J",1,...points.slice(0,4));
    }
    const u=buzz?3:0,v=buzz?1:0;
    tube("KDHHJ",10+u,23+v,5.8,23+u,27+v,10.65,38,31,10.7);
    for(let i=0;i<4;i++){
      const x=13+u+5*i,y=25+v+2*i;
      curve("J",2,x+2,y-5,x-4,y+2,x+1,y+8);
      line("T",1,x,y+3,x+1,y+5);
    }
    oval("K",44,29,15.65,13.9,.24);
    ball("DHJJOO",42,27,14.3,12.45,.25);
    oval("O",42,22,8.65,5.2,.16);
    line("T",2,35,22,41,19,44,20);
    line("H",2,45,18,46,22,44,26);
    oval("K",54,25,6.75,7.55,.31);
    oval("D",55,25,6.15,6.45,.31);
    oval("H",51,34,10.65,9.5,.12);
    oval("O",53,35,8.75,7.55,.05);
    line("H",1,54,40,57,40);
    line("J",2,55,37,59,37);
    line("T",1,51,35,53,37);
    line("H",1,56,32,59,33);
    arc("J",1,54,26,6,6,4.1,5.65);
    line("C",1,54,21,55,21);
    oval("K",46,30,7.8,8.9,.14);
    oval("T",46,29,6.65,7.8,.12);
    oval("D",46,29,6,7.12,.12);
    rect("W",43,24,3,3);
    rect("C",49,30,2,2);
    // 遠い側の翅が先に見え、下側で近い翅が重なる
    function wing(...p){return p.map((w,i)=>i%2?w+lift:w);}
    rim("x","B",...wing(5,16,7,13,15,10,27,10,35,14,40,20,37,24,28,22,17,23,10,20));
    line("A",1,...wing(7,14,17,12,27,11,35,15,39,19));
    line("C",1,...wing(10,13,17,11,23,11));
    line("S",1,...wing(10,16,21,17,26,13,28,20,36,21));
    line("B",1,...wing(23,11,21,17,15,21));
    rim("x","B",...wing(2,29,6,22,16,19,27,19,37,22,40,26,35,31,21,36,9,37,4,35));
    poly("A",...wing(3,28,7,22,16,19,26,20,33,23,25,25,14,24,6,28));
    line("C",2,...wing(4,27,8,23,15,20,22,20));
    line("W",1,...wing(6,25,10,22,15,21));
    line("B",1,...wing(3,32,12,27,21,27,29,25,38,25));
    line("S",1,...wing(7,34,14,30,21,27,22,21));
    line("B",1,...wing(13,27,10,23));
    line("B",1,...wing(28,20,30,25,26,29,13,35));
    line("S",1,...wing(19,28,21,31,30,31));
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
return cicada_iso;
},
function(){
const earthworm_iso = (() => {
  // ミミズ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321524", P: "#ef6c74", O: "#db6846", I: "#ffb47b", F: "#ffdfb4",
    m: "#982443", r: "#cf3e59", p: "#ffa095", u: "#ffceb5"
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function draw(t,a) {
    const body=[];
    for(let i=0;i<=30;i++){
      const u=i/30,slide=Math.sin(a-6*u);
      const arch=.5-.5*Math.cos(u*Math.PI*3.1);
      const x=6+48*u+2.05*slide;
      const y=42+7*u-17*arch-21*u**8+3*Math.cos(a-7*u);
      const band=i>=19&&i<=23;
      const r=2+2.65*Math.min(1,i/6)+(band?1.5:0)+.68*Math.cos(a-6*u);
      body.push([x,y,r]);
    }
    // 波の山から頭に向かう節。手前の環帯で太さを変える
    tube("mmrrPPp",...body.flat());
    tube("OOIIu",...body.slice(19,24).flat());
    for(let i=3;i<29;i+=3){
      if(i>=19&&i<=23)continue;
      const [x,y,r]=body[i],[u,v]=body[i-1],[s,h]=body[i+1];
      const b=Math.atan2(h-v,s-u),co=Math.cos(b),si=Math.sin(b);
      const p=[];
      for(let j=-4;j<=4;j++){
        const side=j*.215*r,f=.19*r*(1-(j/4)**2);
        p.push(x-side*si+f*co,y+side*co+f*si);
      }
      line("r",1,...p);
      line("m",1,...p.slice(-4));
      dot("p",x-r*.38,y-r*.64);
    }
    for(const i of [4,7,10,13,16,20,21,22,24,28,30]){
      const [x,y,r]=body[i];
      oval(i===30?"u":i>=19&&i<=23?"F":"p",x-r*.35,y-r*.58,1.2,1.05);
    }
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
return earthworm_iso;
}
]);
