window.pixelBatch("1471-iso",[
function(){
const mallard_iso = (() => {
  // マガモ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", H: "#773a21", J: "#993c1d", O: "#da6327",
    T: "#e9a656", G: "#ffbf2f", Y: "#fff58e", V: "#0d3b2a", N: "#007449",
    U: "#109865", L: "#50cf76", b: "#2a56ae", c: "#258ee8"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const f=pulse(t,8,21,25,35),u=Math.round(2*f),v=Math.round(3*f);
    const wag=Math.sin(3*a);
    for(const [x,y] of [[42,54],[26,59]]){
      line("J",4,x-1,y-9,x,y);
      rim("O","H",x-2,y-2,x+4,y-3,x+10,y,x+8,y+2,x+2,y+3,x-4,y+1);
      line("G",2,x,y-1,x+4,y-1,x+7,y+1);
    }
    // くるりと巻いた尾を振る
    const end=10-Math.round(2.5*wag),h=20+Math.round(wag);
    poly("B",23,34,11,37,5,33,end-3,h+2,15,h+7,23,26);
    curve("D",4,11,32,end-11,h-2,end+9,h-8,end+3,h+4);
    curve("C",1,7,27,end-4,h-6,end+8,h-2,end+2,h+1);
    poly("W",10,28,20,31,14,34);
    // 栗色の胸、白い首輪と青い翼鏡
    ball("DBSACW",29,37,22.1,16.2,.32);
    ball("HHJJO",40,35,13.7,17.45,.22);
    curve("O",3,47,30,51,36,49,41);
    ball("DSAAC",24,36,16.4,11.65,.25);
    poly("S",10,31,20,33,31,40,23,42,11,38);
    line("W",3,12,34,21,36,28,39);
    line("b",4,12,37,21,39,27,41);
    line("c",2,13,37,22,39);
    line("C",2,15,41,25,44,32,41);
    curve("W",2,18,30,23,28,29,31);
    disk("C","W",39,23,10.7,5.8,6);
    arc("C",1,39,29,10.35,5.6,.25,2.8);
    const x=39+u,y=16+v;
    ball("VVNNU",x,y,15,14.05,.15);
    curve("U",4,x-12,y-3,x-6,y-15,x+6,y-10);
    line("L",2,x-8,y-7,x-3,y-11,x+1,y-11);
    line("Y",1,x-5,y-9,x-3,y-10);
    eye(x+4,y+1,3.35,t>=21&&t<=23);
    if(t<21||t>23)dot("O",x+4,y+4);
    poly("H",x+8,y+4,x+12,y+1,x+20,y+4,x+22,y+8,x+18,y+11,x+9,y+10,x+6,y+8);
    poly("G",x+7,y+6,x+11,y+1,x+20,y+5,x+21,y+7,x+15,y+9,x+8,y+8);
    line("Y",2,x+10,y+4,x+16,y+5);
    dot("H",x+15,y+4);
    line("J",1,x+10,y+8,x+18,y+8,x+21,y+7);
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
return mallard_iso;
},
function(){
const pheasant_iso = (() => {
  // キジ　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", B: "#605365", S: "#90849c", A: "#b9b6cc",
    W: "#fffef8", M: "#7e1933", R: "#f43c49", j: "#492338", H: "#733b29",
    J: "#9f5127", O: "#c86e37", T: "#f29c4f", G: "#ffbf2f", I: "#fdd590",
    V: "#113c2e", N: "#066346", U: "#119450", L: "#5cc868", Q: "#14314b",
    X: "#1ca69c"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const up=Math.round(4*pulse(t,8,18,26,41)),lag=pulse(t,14,24,31,46)-.55*pulse(t,43,51,53,63);
    const end=18+Math.round(3*lag)*1.35;
    for(const [x,y] of [[44,54],[33,59]]){
      line("D",4,x-1,y-11,x,y,x+6,y+1);
      line("S",2,x-2,y-10,x-1,y-1,x+6,y);
      line("B",2,x,y,x-4,y+2);
      line("A",1,x,y,x+2,y-1);
    }
    // 縞模様の長い尾
    poly("D",1,end,7,end,29,28,34,41,18,35);
    poly("H",2,end,23,26,33,38,20,34);
    poly("O",3,end,8,end+1,26,29,25,35);
    for(let j=0;j<4;j++){
      const u=8+j*4,y=end+(29-end)*((u-5)/21);
      line("B",2,u,y,u+1,y+j+2);
      line("T",1,u+2,y+1,u+3,y+2);
    }
    line("J",1,3,end+1,21,34);
    // 首と赤い顔
    tube("QVNUL",41,37,10.2,48,19-up,9.25);
    ball("QVNU",49,19-up,11.15,11.05,.18);
    poly("Q",40,16-up,37,5-up,51,10-up,56,17-up);
    line("N",2,40,9-up,49,12-up);
    oval("M",49,20-up,10.25,8.12,-.3);
    oval("R",49,19-up,9.35,7.2,-.24);
    oval("G",51,18-up,4.1,4.34);
    eye(51,18-up,3.15);
    poly("H",56,19-up,59,18-up,63,24-up,57,25-up,53,23-up);
    poly("I",56,20-up,59,19-up,62,23-up,54,22-up);
    line("G",1,56,22-up,61,23-up);
    curve("N",3,40,25-up,42,31-up,51,26-up);
    line("X",2,41,26-up,45,28-up);
    // 胸とまだらの翼
    ball("QVNNUL",37,38,17.6,13.5,.2);
    oval("N",45,35,8.5,9.55,.1);
    curve("U",3,44,29,51,32,48,41);
    line("L",1,48,31,49,35);
    ball("jHJOT",32,34,13.1,10.65,.22);
    poly("H",18,32,25,32,36,38,30,42,22,38);
    line("J",2,22,33,30,37);
    line("T",2,24,31,29,29,35,30);
    for(const [x,y] of [[29,28],[33,30],[38,29],[28,33],[32,35],[36,33],[38,37],[34,40],[25,35]]){
      line("H",2,x-1,y,x+1,y+1);
      dot("I",x+1,y);
    }
    arc("A",1,32,34,12,9.8,.12,1.44,.22);
  }
  return function(frame = 0) {
    const t = frame % 68;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/68);
    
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
return pheasant_iso;
},
function(){
const longtailedtit_iso = (() => {
  // シマエナガ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 4;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#675a70", S: "#9993ae", A: "#bbbdd7",
    C: "#ebeefa", W: "#fffefa", T: "#ca9064", I: "#ffd49b", F: "#fff3cc"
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
    const puff=pulse(t,5,18,24,38),lift=Math.round(5*pulse(t,12,22,29,40));
    const r=1+.065*puff,h=1+.04*puff,s=Math.round(puff);
    const top=23-3*lift;
    // 長い尾羽と両足
    poly("D",25,48,2,top+3,3,top,8,top+1,29,35);
    line("B",2,5,top+3,23,37);
    line("C",1,5,top+2,22,35);
    line("K",1,4,top+4,25,44);
    for(const [x,y] of [[47,54],[33,59]]){
      line("D",4,x-2,y-8,x,y,x+6,y+1);
      line("B",2,x,y,x-4,y+2);
      line("S",1,x,y-1,x+4,y);
      dot("S",x-2,y);
    }
    // 胸の羽毛と雪のように白い頬
    ball("SBACWW",37,33-s,22.4*r,21.86*h,.08);
    oval("C",38,34-s,21*r,19.5*h,.1);
    oval("W",39,31-s,20.7*r,19.75*h,.15);
    oval("W",41,36-s,18*r,14.95*h,-.12);
    arc("F",3,43,34-s,15,14,.75,2.33);
    arc("C",2,39,33-s,20,19,.33,1.17);
    curve("C",2,17,29,17,23,23,20);
    curve("C",2,25,28,25,36,32,37);
    line("C",1,53,36-s,56,34-s,58,31-s);
    // 手前の翼
    ball("DBTI",22,39-s,9.25*r,9.8*h,.38);
    poly("D",13,34,17,34,26,43,26,49,18,45,13,40);
    line("B",2,15,37,23,45);
    line("C",2,17,35,24,40);
    line("I",2,18,32-s,23,34-s,27,38-s);
    const blink=t>=19&&t<22;
    eye(37,28-s,2.75,blink);
    eye(53,26-s,2.15,blink);
    poly("K",45,32-s,48,30-s,52,32-s,49,35-s,46,34-s);
    line("B",1,46,32-s,49,31-s);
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
return longtailedtit_iso;
},
function(){
const pillbug_iso = (() => {
  // ダンゴムシ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#474563", S: "#777999", A: "#a6b4d0",
    C: "#daefff", W: "#fffef9"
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
    const f=pulse(t,8,26,42,62),phase=Math.round(7*f*f*(3-2*f)),k=phase/7;
    const z=1-k,theta=1.14+2*k,cy=39-6*k;
    // 節ごとの外縁を同じ中心角でたどり、頭と尾を下へ巻き込む
    function shell(s,r){
      const b=s*theta,w=10.3+14.8*r;
      const x=30+Math.sin(b)*(w+2*z)+s*3*z;
      const y=cy-Math.cos(b)*(w-3*z)+Math.sin(b)*z*9+z*5+k*(x-30)*.09;
      return [Math.round(x),Math.round(y)];
    }
  
    if(phase>=3){
      ball("DDBBS",29,34+z*2,15.1,phase>=5?13.7:10.8,-.12);
      arc("S",1,30,34,8.6,5,3.24,5.2,-.12);
      curve("D",2,21,35,26,42,35,40);
    }
    // 甲の厚みと重なり
    const strip=(c,left,right,inner,outer,dx=0,dy=0)=>{
      const p=[];
      for(let i=0;i<=5;i++)p.push(...shell(left+(right-left)*i/5,outer));
      for(let i=5;i>=0;i--)p.push(...shell(left+(right-left)*i/5,inner));
      poly(c,...p.map((n,i)=>n+(i%2?dy:dx)));
    };
    for(let i=0;i<9;i++){
      const lo=i*2/9-1,hi=(i+1)*2/9-1;
      strip("D",lo-.024,hi+.024,-.23,.96,-2,3);
    }
    for(let i=0;i<9;i++){
      const lo=i*2/9-1,hi=(i+1)*2/9-1;
      strip("D",lo,hi,-.08,1);
      strip("B",lo+.015,hi-.009,.04,.96);
      strip(i===8&&phase<6?"B":"S",lo+.035,hi-.018,.34,.91);
      if(i<=5){
        strip("A",lo+.04,hi-.028,.64,.88);
        if(i===2||i===3)strip("C",lo+.066,hi-.055,.73,.84);
      }
    }
    if(phase<4)for(let i=-3;i<=3;i++){
      const j=i/4.7,[x,y]=shell(j,.16);
      const h=10-1.65*phase;
      line("D",3,x,y+2,x-2,y+h-1,x-5,y+h);
      line("S",1,x-1,y+3,x-3,y+h-2,x-5,y+h-1);
    }
    if(phase<5){
      const [x,y]=shell(.93,.46);
      ball("DBBS",x,y,7.25,7.65,.34);
      const l=1-phase*.19;
      line("D",3,x+2,y-3,x+5*l,y-12*l,x+10*l,y-12*l);
      line("B",2,x+3,y-4,x+6*l,y-11*l,x+10*l,y-11*l);
      line("D",3,x+4,y+1,x+7*l,y-4*l,x+11*l,y-3*l);
      line("S",1,x+4,y+1,x+7*l,y-4*l,x+11*l,y-3*l);
      if(phase<=3)eye(x-1,y,2.65);
    }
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
return pillbug_iso;
},
function(){
const caterpillar_iso = (() => {
  // アオムシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#59587b", W: "#fffefd", H: "#733828", O: "#ca7026",
    T: "#ea9647", Y: "#f1fb80", V: "#12482e", N: "#18733a", U: "#39ad32",
    L: "#91df38"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const arch=.5-.5*Math.cos(a),lean=1.75*Math.sin(a);
    // 腹脚から順に寄せて縮み、頭を送り出す
    for(let i=0;i<5;i++){
      const x=Math.round(10+9.65*i+(2-i)*arch*1.9+lean);
      const y=23+Math.round(i*4.15-[0,7,14,10,2][i]*arch)-(i===4?5:0);
      const h=i===4?5:0,r=i===0?8.65:10.1;
      tube("HHO",x-1,y+6+h,2.35,x-1,y+11.5+h,2.1);
      oval("O",x-1,y+11+h,1.5,1.66);
      if(i<4){
        oval("V",x,y,r+.9,r+1.25,.23);
        ball("VNUULL",x,y-.35,r,r+.1,.23);
        curve("Y",3,x-4,y-6,x-8,y-2,x-6,y+3);
        curve("L",3,x-6,y+4,x-2,y+7,x+5,y+5);
        line("Y",2,x-4,y+3,x+2,y+4);
        line("Y",1,x-2,y-7,x+2,y-7);
      }else{
        ball("VVNUL",x,y,12.6,13.95,.17);
        oval("L",x+1,y-2,10.95,11.44,.21);
        oval("Y",x+4,y+4,8,5.1,-.08);
        curve("Y",3,x-9,y-4,x-5,y-12,x+1,y-11);
        line("W",2,x-6,y-8,x-4,y-9);
        eye(x+2,y-3,3.1);
        dot("B",x+3,y);
        oval("T",x-4,y+2,1.9,1.2,.18);
        oval("N",x+10,y+1,1.85,1.3);
        line("V",1,x+4,y+4,x+7,y+5,x+10,y+4);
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
return caterpillar_iso;
},
function(){
const tadpole_iso = (() => {
  // オタマジャクシ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#171527", D: "#2c273f", B: "#474668", S: "#6b79a0", A: "#afcdee",
    C: "#daefff", W: "#fffef9", b: "#2a56ae", w: "#bedcf9c8", x: "#8a9cce9c"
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
  function draw(t,a) {
    const dx=Math.round(1.35*Math.sin(a));
    // 光の透ける膜の内側に細い芯を通す
    for(let j=0;j<=33;j++){
      const wave=Math.sin(2*a+j*.168)*(33-j)*.229;
      const y=19+wave+j*.42,x=2+j+dx;
      const r=1.35+9.15*Math.sin(Math.PI*j/34);
      const top=Math.round(y-r),bottom=Math.round(y+r);
      for(let v=top;v<=bottom;v++){
        let c=Math.abs(v-y)<1+j*.17?v<y-1?"D":"K":v<y?"w":"x";
        if(v===top||v===bottom)c="D";
        else if(v===top+1)c="A";
        dot(c,x,v);
      }
      if(j>6&&j<17)dot("C",x,top+3);
    }
    const x=43+dx;
    ball("KDDDBS",x,35,18.45,17.65,.15);
    oval("D",x+2,36,15.45,14.3,.12);
    curve("B",2,x-9,42,x,50,x+11,44);
    curve("A",2,x-12,28,x-8,22,x-3,22);
    line("C",1,x-10,26,x-5,23);
    oval("B",x+6,34,6.15,5.95,-.16);
    oval("K",x+6,34,5.28,5.65,-.13);
    arc("b",1,x+6,34,4.55,4.6,.61,2.5,-.13);
    oval("W",x+4,32,1.44,1.64);
    dot("A",x+8,37);
    line("S",1,x+10,40,x+12,40);
  }
  return function(frame = 0) {
    const t = frame % 40;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/40);
    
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
return tadpole_iso;
},
function(){
const firefly_iso = (() => {
  // ホタル　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 77, ox = 5, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", T: "#ea9647", Y: "#ddff32", F: "#ffff92", N: "#0b753c",
    U: "#0faf4a", L: "#80f36b"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const y=Math.round(2*Math.sin(a)),phase=Math.round((.29+.29*Math.cos(t*Math.PI/3))/.14);
    const glow=pulse(t,3,13,20,34)+.7*pulse(t,36,43,45,55);
    // 斜め後ろの脚と上ばね
    for(const [x,h,u,v] of [[34,42,34,51],[40,45,47,49],[26,40,26,52]]){
      line("D",3,x,37+y,x-2,h+y,u,v+y);
      line("B",1,x-1,h+y,u-1,v-1+y);
    }
    tube("KDBS",37,29+y,6.7,25,20+y,8,16,17+y,4.25);
    tube("KDB",34,35+y,9.5,16,42+y,10.25);
    ball("NNUUL",16,45+y,9.65,8.12,.24);
    if(glow>.1){
      ball("ULYYF",16,45+y,9.55*glow,7.78*glow,.24);
      if(glow>.45)oval("W",14,43+y,4.85*glow,2.8*glow,.26);
    }
    // 後ろばねの先を上下に動かす
    const h=24-phase*3.65;
    tube("B",36,32,4.5,20,h+4,8.25,11+phase,h-1,6.8);
    tube("SACW",36,31,3.75,20,h+3,7.4,11+phase,h-1,5.9);
    line("S",1,34,31,22,h+6,13+phase,h+1);
    line("A",1,25,h+7,19,h+8,13+phase,h+4);
    line("W",2,12+phase,h-4,19+phase,h-2);
    tube("KDBS",35,34+y,5.2,19,35+y,6.8,10,34+y,3.1);
    line("A",2,15,33+y,22,31+y,28,31+y);
    ball("MERRP",37,33+y,10.95,10.55,.16);
    // 触角と黒い頭部
    for(const p of [[44,26,41,18,44,14],[52,29,56,21,61,22]]){
      line("D",3,...p.map((n,i)=>i%2?n+y:n));
      oval("B",p[4],p[5]+y,1.75);
    }
    ball("KDDDBS",48,33+y,11.75,10.6,.08);
    line("C",2,41,29+y,44,26+y);
    eye(52,33+y,4.35);
    line("T",1,50,36+y,53,36+y);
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
return firefly_iso;
},
function(){
const spider_iso = (() => {
  // クモ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", W: "#fffef8", P: "#ff956e", j: "#492338", H: "#713729",
    J: "#9f5735", O: "#da8252", T: "#f29c4f", I: "#fdd590"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const lift=Math.round(2*Math.sin(a));
    for(const far of [true,false]){
      const legs=far?[[26,22,26,9,31,3],[31,25,37,12,45,8],[39,27,49,19,57,19],[47,32,56,31,60,40]]:[[19,31,8,29,3,39],[22,34,13,37,9,48],[27,36,22,43,21,54],[32,39,32,50,38,59]];
      for(let j=0;j<4;j++){
        const [x,y,k,h,u,v]=legs[j];
        const pick=j===3?Math.max(0,Math.sin(2*a)*(far?1:-1)):0;
        const dy=-Math.round((far?2:6)*pick),dx=far?0:Math.round(9*pick);
        const q=h+Math.round(dy*.45);
        line("K",6,x,y,k,q,u+dx,v+dy);
        line("H",4,x,y,k,q,u+dx,v+dy);
        line("O",1,x,y-1,k,q-1,u+dx,v+dy-1);
        dot("T",k,q-1);
      }
      if(far){
        ball("jjHJO",23,26+lift,19.9,18.65,.15);
        oval("J",21,23+lift,15.6,13.55,.2);
        oval("O",18,21+lift,11.75,9.85,-.08);
        curve("T",3,11,20+lift,15,13+lift,22,14+lift);
        line("I",2,12,18+lift,17,15+lift);
      }
    }
    ball("jHJOO",41,37,16.35,14.65,.14);
    oval("H",44,39,12.8,9.65,-.18);
    eye(52,34,4.5);
    eye(38,35,5.95);
    oval("W",37,33,1.6);
    dot("J",40,38);
    oval("P",36,42,3.35,1.5,.15);
    oval("P",53,40,2.25,1.35,-.23);
    ball("jHJO",43,43,3.25,3.8);
    ball("jHJ",48,43,2.85,3.2);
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
return spider_iso;
},
function(){
const fly_iso = (() => {
  // ハエ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#7c1239", E: "#be1440", R: "#e83849",
    P: "#ff7369", Q: "#172b3c", Z: "#215968", X: "#419396"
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
    const beat=t<12||t>23?.76+.22*Math.cos(t*Math.PI/2):.9;
    const rub=Math.round(2*Math.sin(t*Math.PI/6));
    for(const p of [[25,32,16,38,12,50],[32,34,29,48,34,54],[21,35,12,41,3,45],[30,35,21,45,20,55]]){
      line("K",3,...p);
      line("B",1,...p);
    }
    for(const side of [-1,1]){
      const h=55+rub*side;
      line("K",2,40+5*side,39,43+4*side,53-side*4,60,h);
      line("B",1,43+4*side,53-side*4,60,h);
    }
    // 奥ばね、青黒い腹、胸
    const y=26-20*beat;
    tube("B",37,30,4.75,31,y+6,8.5,24,y,7.3);
    tube("SAC",36,30,3.6,31,y+6,7.5,24,y,6.4);
    line("A",1,35,27,28,y+5,23,y-2);
    ball("KQZZX",19,31,15.7,11.5,.29);
    for(let i=0;i<3;i++){
      const u=10+6*i,v=22+2*i;
      curve("Q",2,u,v,u-3,v+7,u+5,v+17);
    }
    ball("KDBS",33,34,13.45,12.75,.3);
    line("Z",2,25,39,29,43,33,43);
    // 赤い複眼を左右の奥行きに合わせる
    oval("K",49,34,12.35,12.85,-.18);
    ball("MMERP",53,32,8.55,11.65,-.22);
    ball("KDB",47,40,11.3,8.05);
    const v=31-15*beat;
    tube("B",33,32,4.1,19,v+5,9.55,10,v,7.65);
    tube("SACW",33,31,3.4,19,v+4.5,8.6,10,v,6.75);
    line("S",1,31,33,21,v+8,9,v+2);
    line("A",1,25,v+8,19,v+3,13,v+3);
    line("W",2,7,v-3,13,v-3,21,v);
    oval("K",43,35,12.95,13.6,.12);
    ball("MMERRP",43,35,12.05,12.75,.16);
    oval("P",40,30,6.4,5.9,.13);
    line("W",2,37,31,40,28,42,28);
    line("P",2,46,41,49,39);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/36);
    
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
return fly_iso;
},
function(){
const mosquito_iso = (() => {
  // 蚊　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#292237", B: "#514965", S: "#9089a6", A: "#abc2df",
    C: "#daefff", W: "#fffef9", H: "#733828"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const y=Math.round(2*Math.sin(a)),phase=Math.round(2+2*Math.sin(t*Math.PI/2)),pose=[0,1,2,1][t%4];
    const legs=[[26,29,13,33,4,43],[30,32,24,39,21,53],[39,33,48,40,53,53],[26,31,15,40,12,50],[32,34,29,44,31,57],[36,34,39,45,43,56]];
    for(let i=0;i<legs.length;i++){
      const [x,h,u,v,l,k]=legs[i],d=Math.round(1.6*Math.sin(a-i*.42));
      line("D",2,x,h+y,u,v+y,l+d,k+y,l+d+2,k+y);
      line("B",1,x,h+y,u,v+y);
      line("A",1,u-1,v+y,u,v+y);
    }
    // 立つ奥ばね
    const r=phase*2+y;
    tube("B",34,27+y,3.3,34,12+r,6.3,31,6+r,5.65);
    tube("SAC",33,27+y,2.5,33,12+r,5.7,31,6+r,4.6);
    line("A",1,34,25+y,34,15+r,31,8+r);
    // 細い腹の節と口吻
    tube("KDBS",6,21+y,3.6,14,24+y,5.5,29,30+y,4.4);
    for(let i=0;i<4;i++){
      const x=8+i*5,h=21+i*2+y;
      line("D",3,x,h-3,x-2,h+3);
      line("A",1,x,h-3,x-1,h+1);
    }
    ball("KDBS",33,28+y,10.25,9.7,.15);
    line("D",2,46,34+y,62,43+y);
    line("H",1,48,34+y,61,41+y);
    line("D",2,43,28+y,42,20+y,45,14+y);
    line("D",2,47,28+y,51,22+y,56,21+y);
    ball("DBSA",45,31+y,8.3,7.85,.05);
    eye(47,31+y,3.57);
    line("H",1,45,34+y,48,34+y);
    // 近い羽を三段階であおぐ
    const h=13-pose*4.2+y;
    tube("B",32,27+y,3.25,16,h+5,6.75,9+pose,h,5.35);
    tube("SACW",32,26+y,2.7,16,h+5,5.86,9+pose,h,4.35);
    line("S",1,30,26+y,18,h+7,10+pose,h+1);
    line("W",2,10+pose,h-2,15,h,21,h+4);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/36);
    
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
return mosquito_iso;
}
]);
