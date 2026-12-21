window.pixelBatch("1851-iso",[
function(){
const flyingsaucer_iso = (() => {
  // 空飛ぶ円盤　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#514d7e", S: "#8784b4", A: "#babce0",
    C: "#dfefff", W: "#fffcf5", R: "#f53a49", Y: "#fff38b", a: "#242159",
    b: "#4438a2", c: "#326df7", d: "#3dc7ff", n: "#92fffe", m: "#981859"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const tilt=.1*Math.sin(a),dy=Math.round(2*Math.cos(2*a)),s=.14+tilt;
    const p=(...q)=>turn(32,32,tilt,...q).map((v,i)=>i%2?v+dy:v);
    const [bx,by]=p(32,49+(t%4<2?1:0));
    disk("a","b",bx,by,9.53,3.93,2,s);
    oval("c",bx,by+2,8.42,3.75,s);
    oval("d",bx,by+3,6.89,2.53,s);
    line("n",2,bx-5,by+3-5*s,bx+2,by+3+2*s);
    const [u,v]=p(32,34);
    ball("DBBSA",u,v+4,26,12.61,s);
    arc("D",1,u,v+6,23.5,8.63,.37,2.73,s);
    arc("S",1,u,v+7,22.1,8.91,.78,2.47,s);
    disk("A","D",u,v,30.16,10.51,4,s);
    ball("BSAAC",u,v-1,30.27,10.58,s);
    arc("W",1,u,v-1,28.56,9.21,3.54,4.76,s);
    arc("S",2,u,v,28.34,9.04,.22,2.74,s);
    const [x,y]=p(32,29);
    disk("B","b",x,y+1,18.92,7.54,2,s);
    ball("abbcdd",x,y-4,16.74,15.51,s);
    arc("c",2,x,y-3,15.73,14.11,4.88,6.34,s);
    arc("d",1,x,y-3,16.13,14.68,4.64,5.39,s);
    arc("n",4,x,y-4,13.27,11.67,3.49,4.49,s);
    arc("W",2,x,y-4,12.43,11.49,3.82,4.33,s);
    oval("n",x-8,y-8,2.72,2.33,s);
    arc("B",4,x,y+1,16.84,6.59,0,3.16,s);
    arc("A",3,x,y,16.94,6.54,0,3.16,s);
    arc("C",1,x,y-1,16.81,6.39,1.12,2.89,s);
    for(const [j,dx] of [-24,-13,0,13,24].entries()){
      const z=v+Math.sqrt(1-(dx/30)**2)*10+s*dx,lit=(t+24-j*4)%24<8;
      oval("D",u+dx,z,3.7,2.85,s);
      oval(lit?"R":"m",u+dx,z-.6,2.72,1.93,s);
      if(lit){
        oval("Y",u+dx,z-.7,2.17,1.43,s);
        dot("W",u+dx-1,z-1);
      }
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
return flyingsaucer_iso;
},
function(){
const tank_iso = (() => {
  // 戦車　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 7, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#302b33", B: "#575261", S: "#89848a", A: "#afc3e2",
    G: "#ffbd32", V: "#1e372e", N: "#3b6137", U: "#74943e", L: "#b1c961",
    Q: "#1b353a", z: "#97ffde"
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
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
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
    const v=Math.round(.81*Math.sin(5*a))-2,elev=-.2*pulse(t,7,23,33,51);
    function track(x,y,near){
      line("K",14,x,y,x+27,y+13.5);
      line("D",12,x,y,x+27,y+13.5);
      if(!near)return;
      for(let i=0;i<5;i++){
        const u=x+i*6.75,h=y+i*3.375;
        oval("K",u,h,3.72,4.69,.4);
        ball("DBSS",u,h,3.17,3.98,.4);
        oval("N",u,h,2.27,2.46,.4);
        const q=2*Math.cos(3*a);
        line("L",1,u+q-1,h+2.2*Math.sin(3*a)+.4*q,u+q,h+2.2*Math.sin(3*a)+.4*q);
        dot("D",u,h);
      }
      for(let i=0;i<8;i++){
        const j=i*4-t%4;
        line("B",2,x+j,y+5+j*.5,x+j+1,y+6+j*.5);
        line("S",1,x+j,y+6+j*.5,x+j+1,y+7+j*.5);
      }
    }
    track(24,29,false);
    for(let i=0;i<2;i++){
      const h=44+i*4+t%4;
      for(let j=0;j<=8;j++)if(at(47+j,h-j*.5)==="D")dot("B",47+j,h-j*.5);
    }
    block("N","V","Q",24,17,29,14,10,"V");
    track(9,37,true);
    block("U","N","V",23,14+v,33,20,7,"V");
    line("L",1,4,24+v,35,39.5+v);
    panel("V",8,29+v,23,3,.5);
    panel("N",36,42+v,20,3);
    panel("Q",37,41+v,19,2);
    panel("G",49,36+v,5,2);
    poly("U",5,24+v,24,15+v,48,26+v,36,39+v);
    line("L",1,5,25+v,36,40.5+v);
    line("L",1,8,23+v,25,15+v,48,26+v);
    disk("U","V",26,22+v,15.44,7.86,4,.18);
    block("L","N","V",25,8+v,14,14,9,"Q");
    panel("U",12,16+v,12,4,.5);
    panel("U",25,22+v,14,6);
    panel("Q",17,19+v,8,3,.5);
    panel("z",18,20+v,4,1,.5);
    disk("U","V",23,12+v,7.54,3.2,3,.18);
    arc("L",1,23,12+v,6.73,2.64,3.16,5.36,.18);
    const p=(...q)=>turn(34,20,elev,...q).map((n,i)=>i%2?n+v:n);
    line("K",7,...p(34,20,58,32));
    line("N",5,...p(34,20,58,32));
    line("U",2,...p(34,19,58,31));
    for(const j of [0,21]){
      const x=34+j,y=20+j*.5;
      tube("QVNUL",...p(x,y),4.08,...p(x+4,y+2),4.08);
    }
    oval("Q",...p(59,32.5),3.15,4.26,-.5);
    oval("D",...p(59,32.5),1.85,2.7,-.5);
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
return tank_iso;
},
function(){
const harvester_iso = (() => {
  // コンバイン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#261b28", D: "#403047", B: "#505069", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", M: "#801932", E: "#c11c32", R: "#f33c3b",
    P: "#ff9281", H: "#783725", O: "#cf722e", T: "#ef9945", G: "#ffbd32",
    I: "#ffdc98", a: "#192d61", c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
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
  function draw(t,a) {
    function tire(x,y,r,spin){
      oval("K",x+4,y-2,r*.85,r,.34);
      oval("B",x+2,y-1,r*.86,r,.34);
      oval("D",x,y,r*.88,r,.34);
      arc("S",1,x+2,y-1,r*.84,r,3.85,5.36,.34);
      for(let j=0;j<6;j++){
        const b=spin+j*Math.PI/3,u=(r-2)*.85*Math.cos(b);
        oval("B",x+u,y+u*.34+(r-2)*Math.sin(b),1.29,1.51);
      }
      ball("BSAAC",x,y,r*.48,r*.53,.34);
      oval(r>9?"E":"D",x,y,r*.25,r*.29,.34);
      dot(r>9?"R":"A",x-1,y-1);
    }
    block("E","M","D",20,14,24,15,13,"D");
    block("P","R","E",18,10,13,15,16,"M");
    block("B","D","D",16,6,12,14,6,"D");
    panel("P",4,21,10,3,.5);
    panel("M",4,30,12,3,.5);
    panel("G",5,30,7,2,.5);
    block("T","H","O",15,5,9,10,2,"D");
    line("I",1,6,10,15,5);
    block("R","E","M",31,15,14,15,13,"M");
    block("a","a","a",30,6,14,14,18,"D");
    panel("c",17,15,11,14,.5);
    panel("d",17,15,10,9,.5);
    panel("a",22,16,2,15,.5);
    panel("n",18,16,2,6,.5);
    panel("c",31,20,12,14);
    panel("d",31,20,12,9);
    poly("n",32,25,36,19,40,17,34,25);
    line("W",1,33,22,36,18);
    panel("a",31,31,11,2);
    block("R","E","M",30,2,15,15,4,"M");
    panel("P",16,10,12,1,.5);
    panel("G",39,13,5,2);
    tire(9,38,6.48,3*a);
    tire(26,44,10.37,2*a);
    // 横方向のリール軸を2つの側輪で受ける
    block("R","M","E",48,37,12,19,5,"M");
    line("P",1,41,52,60,43);
    line("D",3,39,44,56,35.5);
    for(const [x,y] of [[55,36],[39,44]]){
      arc("D",3,x,y,6.81,8.26,0,6.29,.31);
      arc("T",1,x,y,6.81,8.26,0,6.29,.31);
      for(let j=0;j<6;j++){
        const b=a+j*Math.PI/3,u=6.7*Math.cos(b),v=8.3*Math.sin(b)+.31*u;
        if(x===55){
          line("H",3,x+u,y+v,x+u-16,y+v+8);
          line("G",1,x+u,y+v-1,x+u-16,y+v+7);
        }
        line("D",3,x,y,x+u,y+v);
        line("I",1,x,y,x+u,y+v);
        oval("O",x+u,y+v,1.52,1.38);
      }
    }
    ball("DBS",55,36,2.67,2.88,.24);
    line("K",5,32,48,39,44);
    line("R",2,32,48,39,44);
    ball("DBSAC",39,44,3.37,3.63,.24);
    dot("W",38,43);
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
return harvester_iso;
},
function(){
const sled_iso = (() => {
  // そり　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291826", D: "#403047", M: "#7e1933", E: "#be1833", R: "#f53a49",
    P: "#ff837f", H: "#73322d", J: "#ae4f2c", O: "#dc7c30", T: "#fab555",
    I: "#ffe896", F: "#fff1ca"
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
  function draw(t,a) {
    const travel=pulse(t,1,21,27,55),dx=Math.round(5*travel);
    const lift=pulse(t,10,18,23,33)-.31*pulse(t,32,36,37,42);
    function p(x,y,seat=false){
      const u=x-30;
      const flex=seat?.94*Math.max(0,1-Math.abs(u+7)/19):0;
      return [x+dx,y+Math.round((flex-.1*Math.max(0,u+8))*lift)];
    }
    function runner(x,y,near){
      const q=(...a)=>a.flatMap(u=>p(x+u,y+.5*u));
      const arcPts=[...q(0,14,28,33),...p(x+37,y+17),...p(x+39,y+13),...p(x+38,y+7),...p(x+36,y+4)];
      line("D",7,...arcPts);
      line(near?"H":"M",5,...arcPts);
      line(near?"T":"J",4,...arcPts.map((v,i)=>i%2?v-1:v));
      line(near?"F":"O",1,...arcPts.map((v,i)=>i%2?v-2:v));
      line(near?"O":"H",1,...arcPts.slice(0,8));
    }
    function support(x,y){
      const l=(u,v)=>p(x+u,y+.5*u-v);
      line("M",4,...l(6,9),...l(27,6));
      line("R",2,...l(6,9),...l(27,6));
      for(const j of [5,26]){
        line("M",6,...l(j,0),...l(j,11));
        line("R",3,...l(j-1,1),...l(j-1,10));
        line("P",1,...l(j-2,4),...l(j-2,10));
      }
    }
    runner(16,22,false);
    support(16,22);
    support(4,29);
    for(let j=3;j>=0;j--){
      const x=3+4*j,y=14-2*j;
      const point=(u,d)=>p(x+u,y+u*.5+d,true);
      const face=(z)=>[...point(0,z),...point(13,z),...point(30,z)];
      const back=[...p(x+34,y+13,true),...p(x+17,y+4.5,true),...p(x+4,y-2,true)];
      poly("H",...face(0),...point(30,5),...point(13,5),...point(0,5));
      poly("J",...point(30,0),...point(30,5),...p(x+34,y+18),...p(x+34,y+13));
      poly(j%2?"T":"O",...face(0),...back);
      line("I",1,...face(0));
      line("H",1,...back);
      dot("H",...point(5,0));
      dot("H",...point(26,0));
    }
    runner(4,29,true);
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
return sled_iso;
},
function(){
const chairlift_iso = (() => {
  // スキーリフト　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 7, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201c2b", D: "#403047", B: "#565576", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", a: "#1b305c", b: "#1e489f", c: "#277ce6",
    d: "#65cafe", n: "#bffbff"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const swing=.096*Math.sin(2*a),lift=pulse(t,6,24,31,52);
    const p=(...q)=>turn(32,7,swing,...q);
    line("K",8,...p(32,6,15,15,12,20,12,42,30,55));
    line("S",6,...p(32,6,15,15,12,20,12,42,30,55));
    line("C",2,...p(31,5,14,14,11,19,11,38));
    line("B",1,...p(34,8,17,17,15,22,15,40));
    tube("DBSAC",...p(26,4),4.13,...p(41,11),4.34);
    line("D",3,...p(34,5,31,11));
    line("W",1,...p(26,2,30,4));
    oval("B",...p(41,11),2.89,4.34,-.5);
    oval("D",...p(41,11),1.61,2.68,-.5);
    rim("D","K",...p(12,43,34,33,54,43,54,49,32,60,12,50));
    poly("S",...p(13,45,32,55,53,45,53,48,32,59,13,49));
    rim("a","a",...p(11,29,33,18,38,20,40,36,16,48,11,45));
    poly("b",...p(13,29,34,19,37,21,39,35,17,47,15,45));
    poly("c",...p(16,31,37,21,38,32,18,43));
    poly("d",...p(13,29,34,19,37,21,16,31));
    line("n",1,...p(14,29,34,19));
    rim("b","a",...p(15,45,38,34,54,42,54,48,32,58,15,49));
    poly("d",...p(15,45,37,34,53,42,32,53));
    poly("c",...p(16,45,37,35,42,37,26,45,22,48));
    line("n",1,...p(27,49,32,52,49,43));
    line("a",1,...p(32,54,32,57));
    const g=(...q)=>{
      const pts=[];
      for(let j=0;j<q.length;j+=2){
        const d=(q[j]-15-(q[j+1]-36)*2)*.5;
        pts.push(...turn(15+d,36-.5*d,-.43*lift,q[j],q[j+1]));
      }
      return p(...pts);
    };
    line("K",6,...g(15,36,34,45,56,34,39,25));
    line("B",4,...g(15,36,34,45,56,34,39,25));
    line("A",1,...g(15,34,34,43,55,33,40,25));
    line("D",5,...g(36,44,54,35));
    line("S",1,...g(37,42,52,35));
    ball("DBSAW",...p(15,36),4.14,4.51);
    dot("W",...p(14,34));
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
return chairlift_iso;
},
function(){
const washboard_iso = (() => {
  // 洗濯板　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 12, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301d28", H: "#713522", J: "#9e512a", O: "#cb7634", T: "#e9a14a",
    I: "#ffd687", F: "#fff4c4"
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
    const d=pulse(t,4,25,31,55),sy=1-.11*d;
    function p(...q){
      const pts=[];
      for(let j=0;j<q.length;j+=2){
        const x=q[j],y=q[j+1];
        pts.push(14+x+(4-y*.08)*d,60-(45-y)*sy-x*.5);
      }
      return pts;
    }
    const outline=p(0,3,3,0,29,0,32,3,32,43,30,46,3,46,0,43);
    for(let j=5;j>0;j--)poly("H",...outline.map((v,i)=>v-j*(i%2?.5:1)));
    poly("O",...p(0,3,3,0,29,0,32,3),...p(32,3,29,0,3,0,0,3).map((v,i)=>v-(i%2?2.5:5)));
    line("T",1,...p(2,0,28,0).map((v,i)=>v-(i%2?1:2)));
    rim("J","H",...outline);
    poly("T",...p(1,2,3,1,29,1,31,3,31,42,29,44,2,44,1,42));
    line("I",1,...p(2,6,2,41,5,43,19,43));
    line("O",2,...p(29,10,29,41,27,42));
    const [x,y]=p(16,6);
    oval("I",x,y+1,8.95,3.64*sy,-.5);
    oval("H",x,y,8.72,3.53*sy,-.5);
    oval("",x-1,y-.8,7.51,3.15*sy,-.5);
    poly("H",...p(4,11,27,11,27,41,4,41));
    for(let i=0;i<8;i++){
      const u=11.4+3.72*i,k=Math.round(t/3-i);
      line("J",3,...p(5,u+1,26,u+1));
      line("O",2,...p(6,u+.43,25,u+.43));
      line("T",1,...p(6,u,25,u));
      if(k>=0&&k<=6)line(k===3?"F":"I",1,...p(7+2*k,u,12+2*k,u));
    }
    line("I",1,...p(5,2,11,2));
    line("J",1,...p(27,6,28,9));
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
return washboard_iso;
},
function(){
const ironingboard_iso = (() => {
  // アイロン台　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241e32", D: "#403047", B: "#565576", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", Q: "#1f426c", Z: "#206894", c: "#539fe4",
    d: "#87d9ff", n: "#bcf5ff"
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
    const lower=pulse(t,4,26,38,65),v=Math.round(7*lower);
    const height=27-v,run=Math.round(Math.sqrt(40**2-height**2)*.417);
    for(let side of [-1,1]){
      const x=26+side*run,y=25+side*run*.5+v;
      const u=26-side*run,b=52-side*run*.5;
      line("D",6,x,y,u,b);
      line(side===1?"A":"B",4,x,y,u,b);
      line(side===1?"W":"S",1,x-1,y-1,u-1,b-1);
      line("D",6,u-5,b+2.5,u+7,b-3.5);
      line("S",3,u-5,b+1.5,u+6,b-4);
      line("A",1,u-4,b+1,u+4,b-3);
      line("B",3,u-5,b+2,u-3,b+1);
    }
    ball("DBSAW",26,38+v*.5,4.15,4.39,.32);
    dot("W",25,36+v*.5);
    const p=(...q)=>q.map((n,j)=>j%2?n+v-3:n);
    const shape=[3,14,5,11,16,6,21,7,51,22,60,29,61,32,58,35,53,36,43,35,36,33,5,18];
    for(let j=5;j>=0;j--)poly(j===5?"D":j>2?"Q":"Z",...shape.map((n,i)=>i%2?n+v+j-3:n));
    poly("d",...p(...shape));
    poly("n",...p(5,14,16,7,20,7,49,22,58,30,41,26,18,14,9,16));
    poly("c",...p(4,16,10,18,36,30,50,34,59,33,54,36,40,35));
    line("W",2,...p(8,13,16,9,20,9,31,15));
    line("n",1,...p(5,16,36,31,47,34));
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
return ironingboard_iso;
},
function(){
const windowblinds_iso = (() => {
  // ブラインド　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#363048", B: "#59617b", S: "#839ab1", A: "#b3c7df",
    C: "#deeaf5", W: "#fffdfa", T: "#ef9945", I: "#ffdc98"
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
    const open=pulse(t,3,22,33,55);
    block("C","B","S",47,5,6,42,4,"B");
    panel("A",11,29,42,3);
    panel("S",11,29,42,1);
    for(let x of [14,46])panel("B",x,30-(x-11)*.5,4,2);
    for(let x of [16,45]){
      rect("B",x,31-.5*(x-12),1,34);
      rect("A",x+1,31-.5*(x-12),1,34);
    }
    for(let i=0;i<7;i++){
      const y=32+5*i,h=open>.68?3:Math.round(6-2.46*open);
      panel("B",11,y,41,h);
      panel(h===3?"W":"C",12,y+.5,39,h-2);
      if(h>3){
        panel("W",12,y+.5,37,1);
        panel("A",15,y-1,2,h-2);
        panel("A",45,y-16,2,h-2);
      }
    }
    panel("D",11,66,41,2);
    panel("S",11,66,41,1);
    const drop=Math.round(6*open);
    line("B",2,54,9,54,36+drop);
    line("D",1,55,11,55,36+drop);
    oval("D",55,39+drop,3.39,4.66,-.24);
    oval("T",55,39+drop,2.37,3.35,-.24);
    line("I",2,54,37+drop,54,40+drop);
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
        const color = x===size ? "" : ink[i] || (y-oy>32-.5*(x-ox-11) && y-oy<66-.5*(x-ox-11) && x-ox>11 && x-ox<51) ? ink[i] :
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
return windowblinds_iso;
},
function(){
const doorknob_iso = (() => {
  // ドアノブ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321b25", W: "#fffcf5", H: "#743525", J: "#a44e25", O: "#c37523",
    T: "#e39935", G: "#ffc346", Y: "#ffdd65", I: "#ffe991", F: "#fff3c8"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const spin=pulse(t,4,21,31,50);
    oval("H",20,26,17.89,22.95,-.39);
    oval("O",21,26,17.71,22.48,-.39);
    arc("I",2,20,26,16.9,21.72,3.2,5.48,-.39);
    oval("J",24,28,17.64,22.62,-.39);
    oval("T",24,28,16.68,21.41,-.39);
    arc("G",3,24,28,15.91,20.97,2.8,5.25,-.39);
    arc("F",1,24,28,16.22,21.17,3.57,4.69,-.39);
    oval("O",24,28,13.28,17.57,-.39);
    arc("J",1,24,28,13.55,17.53,2.1,5.19,-.39);
    tube("HJOTTGY",23,27,8.21,35,33,8.73);
    oval("H",42,37,19.75,18.93,-.22);
    ball("HJOTGYI",42,36,19.51,19.42,-.22);
    arc("O",1,42,36,19.41,19.27,2.85,4.04,-.22);
    arc("G",2,42,36,18.15,18.2,.37,2.25,-.22);
    arc("Y",1,42,36,16.73,16.21,.66,2.11,-.22);
    oval("T",50,40,10.34,12.89,-.36);
    oval("I",51,40,9.68,12.21,-.36);
    oval("O",51,40,7.82,10.76,-.36);
    oval("G",52,41,7.45,10.03,-.36);
    arc("F",1,51,40,8.92,11.25,3.8,5.42,-.36);
    const slot=(...q)=>turn(51,40,1.15*spin,...q);
    line("F",5,...slot(52,36,52,46));
    line("J",5,...slot(51,34,51,45));
    line("K",3,...slot(51,35,51,44));
    dot("H",...slot(52,40));
    const shine=(...q)=>turn(42,36,.34*spin,...q);
    line("F",5,...shine(29,31,32,26,38,23));
    line("W",3,...shine(31,28,34,25,38,24));
    line("Y",2,...shine(30,34,34,33));
    dot("W",...shine(39,22));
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
return doorknob_iso;
},
function(){
const powerstrip_iso = (() => {
  // 電源タップ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 3;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221c2a", D: "#403047", B: "#515675", S: "#8293b5", A: "#b2c5e0",
    C: "#deeafa", W: "#fffcf5", M: "#7e1933", E: "#be1833", R: "#f53a49",
    P: "#ff837f", G: "#ffbd32", Y: "#fff38b", F: "#fff1ca", o: "#ff6b22"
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
  function draw(t,a) {
    const push=pulse(t,6,16,36,46),on=push>.55;
    curve("B",6,17,47,0,43,15,31,4,23);
    curve("C",4,17,46,4,42,13,31,4,23);
    curve("W",1,17,45,0,41,15,30,4,22);
    line("S",2,13,43,19,46);
    const shape=[8,39,10,36,47,17.5,51,18,61,23,62,26,60,28,22,47,18,47,9,42];
    for(let j=9;j>=0;j--)poly(j>7?"B":j>2?"S":j?"A":"C",...shape.map((n,i)=>i%2?n+j:n));
    panel("A",10,44,9,6,.5);
    line("C",1,22,48,60,29);
    line("W",2,10,40,10,38,48,19);
    line("W",1,12,41,20,45,27,42);
    for(let j=0;j<3;j++){
      const x=18+j*9.5,y=40.5-j*4.75;
      oval("W",x,y,5.35,4.14,-.1);
      for(const k of [-1,1]){
        const u=x+1.91*k,v=y-k;
        line("A",2,u-1,v-1,u+1,v+1);
        line("D",2,u-1.5,v-1,u+1.5,v+1);
      }
    }
    const f=Math.round(push);
    poly("D",41,28,51,23,59,27,49,32);
    poly("M",42,27,51,22,58,25,49,30,49,32,42,29);
    poly(on?"o":"R",42,27+f,51,22+f,58,25+f,49,30+f);
    line(on?"G":"E",1,43,28+f,49,31+f,57,27+f);
    line(on?"F":"P",2,44,27+f,51,23+f);
    line(on?"Y":"W",1,50,26+f,53,27+f);
    if(t>14&&t<39)spark("Y",47,28,Math.round(2*pulse(t,14,18,20,25)));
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
return powerstrip_iso;
}
]);
