window.pixelBatch("1841-iso",[
function(){
const chainsaw_iso = (() => {
  // チェーンソー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211925", D: "#343144", B: "#514f64", S: "#828ea9", A: "#adc0da",
    C: "#dde8f4", W: "#fffcf5", M: "#7e1933", R: "#f53a49", H: "#783725",
    J: "#a84e29", O: "#ec5a17", T: "#ff9332", I: "#ffdc98"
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
  function draw(t,a) {
    const run=pulse(t,2,10,34,44),v=Math.round(run*(t%2?1:-1)*.6);
    const p=Math.max(0,Math.min(1,(t-2)/42)),dist=Math.round(36*p*p*(3-2*p));
    const edge=(x,h)=>[32+x*.91,33+v+.455*x+h*.9];
    line("K",14,...edge(-5,0),...edge(24,0));
    line("B",12,...edge(-5,0),...edge(24,0));
    line("A",10,...edge(-5,0),...edge(24,0));
    line("C",4,...edge(-4,-1.8),...edge(24,-1.8));
    line("S",2,...edge(-4,2),...edge(23,2));
    line("W",1,...edge(4,-3),...edge(21,-3));
    ball("BSAW",...edge(23,0),2.61,2.83,.25);
    for(let j=0;j<24;j++){
      const d=(4*j+dist)%96,r=(d-32)*Math.PI/22;
      const u=d<32?d-8:d<54?24+6.9*Math.sin(r):24-(d-54);
      const h=d<32?-7:d<54?-7*Math.cos(r):7;
      if(u<-.5)continue;
      const [x,y]=edge(u,h);
      oval("K",x,y,2.08,2.19);
      line("S",1,x-1,y,x,y-1);
    }
    line("D",4,17,19+v,6,14+v,2,17+v,2,29+v,13,34+v,19,33+v);
    line("B",2,3,16+v,6,13+v,17,18+v);
    line("S",1,2,17+v,3,26+v);
    rect("",4,19+v,4,8);
    block("B","D","K",18,26+v,18,10,6,"D");
    block("T","O","J",18,12+v,18,10,17,"H");
    panel("I",10,18+v,16,2,.5);
    panel("H",26,26+v,10,4,-.5);
    panel("O",27,28+v,9,10,-.5);
    panel("J",11,20+v,13,13,.5);
    panel("O",12,21+v,11,10,.5);
    for(let j=0;j<3;j++)panel("H",13,22+j*3+v,8,1,.5);
    ball("HOMR",26,32+v,6.4,7.01,.27);
    ball("DBSAC",26,31+v,4.43,4.73,.31);
    dot("W",25,29+v);
    line("D",6,13,20+v,13,10+v,22,6+v,28,8+v,28,19+v);
    line("B",3,12,18+v,12,9+v,21,5+v,26,7+v);
    line("S",1,13,9+v,21,5+v);
    panel("D",26,12+v,10,11,-.5);
    panel("B",27,12+v,8,2,-.5);
    panel("S",29,12+v,5,1,-.5);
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
return chainsaw_iso;
},
function(){
const scissorjack_iso = (() => {
  // ジャッキ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d1726", D: "#403047", B: "#474864", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", H: "#783725", J: "#ba5318", O: "#cf722e",
    G: "#ffb121", Y: "#fff86a", I: "#ffdc98"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const lift=pulse(t,4,30,40,66);
    const y=35-Math.round(4*lift),x=Math.round(.91*Math.sqrt(23**2-(13+5*lift)**2));
    const top=2*y-49;
    function plate(v,l){
      block("S","B","D",32-l/2+4,v-l/4-2,l,8,5,"D");
      line("A",1,32-l/2-3,v-l/4+2,32+l/2-4,v+l/4+2);
      line("C",1,32-l/2+5,v-l/4-1,32+l/2+3,v+l/4-2);
      line("B",1,32-l/2,v-l/4+1,32+l/2,v+l/4+1);
    }
    plate(50,23);
    for(const [ox,oy] of [[.5,-.25],[-1.5,.75]]){
      for(const j of [49,top])for(const side of [-1,1]){
        const u=32+ox,v=j+oy,r=u+side*x,h=y+oy+side*x*.5;
        line("K",7,u,v,r,h);
        line("H",6,u,v,r,h);
        line(ox>0?"O":"G",5,u,v-1,r,h-1);
        line(ox>0?"J":"Y",1,u,v-3,r,h-3);
        line("O",1,u,v+1,r,h+1);
      }
    }
    line("D",5,7,y-12,56,y+12);
    line("S",3,7,y-12,56,y+12);
    for(let i=-24+Math.round(lift*20)%4;i<=22;i+=4){
      line("B",1,31+i,y+i/2+1,33+i,y+i/2-1);
      line("C",1,32+i,y+i/2+1,34+i,y+i/2-1);
    }
    tube("DBSA",53,y+10.5,4.43,57,y+12.5,4.03);
    oval("D",58,y+13,2.83,3.86,-.48);
    dot("S",58,y+12);
    for(const k of [-x,x]){
      const u=31+k,v=y+k*.5+.5;
      ball("HJOOGY",u,v,6.43,6.54,.29);
      ball("DBSAW",u-1,v,3.88,4.05,.25);
      dot("W",u-2,v-1);
    }
    block("S","B","D",32,46,6,7,4,"D");
    panel("A",26,49,4,1,.5);
    block("B","D","D",31,top-5,7,6,5,"D");
    plate(top-5,20);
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
return scissorjack_iso;
},
function(){
const unicycle_iso = (() => {
  // 一輪車　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#31293a", B: "#525366", S: "#8188a1", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", M: "#7e1933", E: "#be1833", R: "#f53a49",
    P: "#ff837f", O: "#cf722e", Y: "#fff38b"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const lean=.071*Math.sin(2*a);
    const p=(...q)=>turn(32,42,lean,...q);
    function pedal(near){
      const x=32+(near?-4:4),v=42+(near?2:-2);
      const u=x+(near?1:-1)*9.8*Math.cos(a),y=v+(u-x)*.36+(near?1:-1)*11.4*Math.sin(a);
      line(near?"K":"D",4,x,v,u,y);
      line(near?"A":"B",2,x,v,u,y);
      const j=near?-4:4;
      line("D",3,u,y,u+j,y-j*.5);
      block("B","D","K",u+j-1,y-4-j*.5,5,7,3,"K");
      panel("O",u+j-7,y+1-j*.5,4,1,.5);
      line("Y",1,u+j-3,y+.5-j*.5,u+j-1,y-.5-j*.5);
    }
    pedal(false);
    line("B",4,...p(32,20,37,24,37,40));
    for(let j=0;j<10;j++){
      const b=a+j*Math.PI/5,u=Math.cos(b)*13.56;
      line(j%2?"S":"B",1,32,42,32+u,42+16*Math.sin(b)+u*.36);
    }
    arc("K",5,34,41,14.48,17.1,0,6.29,.36);
    arc("B",4,34,41,14.48,17.1,0,6.29,.36);
    arc("S",2,34,41,14.48,17.1,3.61,5.74,.36);
    arc("D",5,31,43,14.48,17.1,0,6.29,.36);
    arc("K",2,30,43,14.92,17.21,.25,2.66,.36);
    arc("A",1,31,42,11.88,14.88,0,6.3,.36);
    tube("DBSSA",...p(32,12),3.56,...p(32,21),3.11,...p(27,26),2.24,27,44,2.12);
    line("W",1,...p(31,16,31,20,26,25,26,39));
    rim("D","K",...p(24,9,40,15,37,19,28,17));
    rim("M","K",...p(16,6,22,3,31,9,42,12,47,11,46,18,42,21,29,17,19,12));
    poly("R",...p(16,5,22,2,33,8,41,11,47,11,44,16,38,16,26,12,18,8));
    line("P",2,...p(18,5,22,4,29,8,37,11));
    line("E",1,...p(18,8,23,11,37,16,43,17));
    pedal(true);
    ball("DBSSA",27,44,4.31,4.85,.24);
    dot("W",26,42);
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
        const color = x===size ? "" : ink[i] || ([i-1,i+1,i-size,i+size].every(n=>!ink[n] || "BS".includes(ink[n]))) ? ink[i] :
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
return unicycle_iso;
},
function(){
const lawnmower_iso = (() => {
  // 芝刈り機　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#2c2533", B: "#505364", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", E: "#be1833", R: "#f53a49", P: "#ff837f",
    V: "#164837", N: "#1c883d", U: "#45bf3f", L: "#baf55a", Q: "#104566",
    Z: "#108398"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const spin=a*2,v=Math.round(.7*Math.cos(5*spin))-3;
    function wheel(x,y,near){
      oval("K",x+4,y-2,6.51,8.3,.39);
      oval("B",x+2,y-1,6.47,8.31,.39);
      oval("D",x,y,6.59,8.28,.39);
      arc("S",1,x+2,y-1,6.23,8.18,3.82,5.16,.39);
      if(!near)return;
      for(let j=0;j<3;j++){
        const b=spin+j*Math.PI*2/3,u=4.96*Math.cos(b);
        oval("B",x+u,y+6.22*Math.sin(b)+u*.39,1.23,1.51);
      }
      ball("BSAWC",x,y,3.57,4.28,.35);
      oval("D",x,y,1.4,1.66);
    }
    wheel(29,32,false);wheel(52,43,false);
    const h=6+v;
    line("D",4,33,34,h+13,5,h+1,11,18,41);
    line("B",2,32,32,h+12,5);
    line("S",1,31,31,h+11,6);
    line("S",2,17,39,h,12);
    line("D",5,h,11,h+13,4);
    line("B",2,h,10,h+13,3);
    line("S",1,h+1,9,h+11,4);
    block("Z","Q","V",31,26,26,17,9,"V");
    block("U","N","V",31,23,26,17,8,"V");
    line("L",1,15,32,31,24,55,36);
    panel("L",18,33,21,2,.5);
    panel("U",41,45,15,3,-.5);
    panel("N",41,48,15,2,-.5);
    panel("Q",20,42,17,2,.5);
    block("B","D","B",32,20+v,18,13,10,"K");
    block("B","D","D",32,17+v,18,13,5,"D");
    panel("S",20,25+v,16,1,.5);
    for(let j=0;j<3;j++)panel("S",39,33+v+j*2,8,1,-.5);
    for(let j=0;j<4;j++)line("D",1,28+2*j,21+v+j,34+2*j,18+v+j);
    panel("S",20,29+v,4,6,.5);
    block("P","R","E",27,25+v,7,5,8,"E");
    disk("R","E",31,19+v,4.06,2.24,2);
    line("P",1,28,18+v,32,18+v);
    wheel(15,41,true);wheel(39,53,true);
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
return lawnmower_iso;
},
function(){
const benchvise_iso = (() => {
  // 万力　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", a: "#152e60", b: "#184dac", c: "#2886da",
    d: "#59d4ff"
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
    const close=pulse(t,4,29,38,64),shift=Math.round(9*close);
    const u=41-shift,v=14-shift*.5;
    const b=.3+close*Math.PI*1.25,dx=Math.round(5*Math.sin(b)),dy=Math.round(13*Math.cos(b));
    // 共回りしない低い台と固定側
    disk("S","D",26,48,22.36,8.39,5,.14);
    arc("A",1,26,48,21.8,8.07,.98,3.15,.14);
    disk("b","a",26,44,16.26,7.93,5,.16);
    block("c","b","a",20,20,24,15,11,"a");
    panel("c",6,29,19,10,.5);
    panel("a",6,37,19,3,.5);
    block("C","S","B",23,18,19,10,7,"D");
    panel("A",14,25,17,2,.5);
    panel("B",14,30,17,2,.5);
    block("c","b","a",21,7,8,17,21,"a");
    panel("c",5,17,6,16,.5);
    panel("d",5,18,2,12,.5);
    panel("b",13,21,15,5,-.5);
    block("C","S","B",21,2,9,18,7,"D");
    line("W",1,3,11,12,15.5);
    line("A",1,12,15.5,30,6.5);
    panel("A",12,16,17,4,-.5);
    panel("S",12,19,17,1,-.5);
    block("C","S","B",27,22,14,11,7,"D");
    panel("A",17,30,12,2,.5);
    panel("B",17,34,12,1,.5);
    // 送りねじと可動あご
    block("d","b","a",u,v+5,8,17,19,"a");
    panel("c",u-16,v+15,6,13,.5);
    panel("d",u-16,v+16,2,11,.5);
    panel("b",u-8,v+18,15,10,-.5);
    block("C","S","B",u,v,9,18,7,"D");
    line("W",1,u-18,v+9,u-9,v+13.5);
    line("A",1,u-9,v+13.5,u+9,v+4.5);
    panel("A",u-8,v+15,16,1,-.5);
    ball("BSAC",u-13,v+24,2.94,3.02,.39);
    tube("DBSAC",u+1,v+21,5,u+11,v+26,4.32);
    oval("D",u+11,v+26,3.71,4.35,-.36);
    const x=u+12,y=v+26;
    line("D",5,x-dx,y-dy,x+dx,y+dy);
    line("S",3,x-dx,y-dy,x+dx,y+dy);
    line("W",1,x-dx-1,y-dy,x+dx-1,y+dy);
    for(let j of [-1,1])ball("DBSAW",x+j*dx,y+j*dy,3.87,4.14);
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
return benchvise_iso;
},
function(){
const hotel_iso = (() => {
  // ホテル　12fps・96コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281923", D: "#403047", S: "#8393b4", A: "#afc3e2", C: "#dfefff",
    W: "#fffcf5", M: "#851834", E: "#cd1d39", R: "#f83d43", P: "#ff837f",
    H: "#754336", J: "#a84e29", O: "#cf722e", T: "#ef9945", G: "#ffbd32",
    Y: "#fff38b", I: "#eebd7d", F: "#ffe4b0", a: "#192d61", b: "#2262a8",
    d: "#57c6f4", n: "#bffbff", t: "#ffd893", w: "#bb8160"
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
    block("A","S","D",39,32,21,37,2,"D");
    line("C",1,4,51,23,60,58,43);
    block("I","w","F",39,5,19,35,30,"H");
    panel("I",4,25,18,2,.5);
    for(let level=0;level<3;level++){
      for(let i=0;i<2;i++){
        const x=6+8*i,y=25+level*9+4*i;
        panel("H",x-1,y-1,7,8,.5);
        panel("a",x,y,5,6,.5);
        panel("b",x+1,y+1,4,4,.5);
        line("d",1,x+1,y+3,x+3,y+2);
        panel("I",x-1,y+6,7,1,.5);
      }
      panel("w",23,32+9*level,35,1);
    }
    const windows=[[0,0],[3,1],[1,1],[0,2],[2,0],[3,0]];
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      if(j===2&&(i===1||i===2))continue;
      const id=windows.findIndex(([col,row])=>col===i&&row===j);
      const phase=(t+96-id*10)%96,on=id>=0&&phase>6&&phase<43;
      const x=25+9*i,y=33-i*4.5+9*j;
      panel("H",x-1,y-1,7,8);
      panel(on?"O":"b",x,y,5,6);
      panel(on?"G":"d",x,y,5,4);
      panel(on?"Y":"n",x+1,y+1,2,2);
      dot(on?"W":"C",x+3,y-1);
      panel("t",x-1,y+6,7,1);
    }
    block("R","M","E",39,1,20,36,4,"H");
    line("P",1,3,19,39,1,59,11);
    line("T",1,23,33,59,15);
    block("E","M","J",42,7,6,18,5,"M");
    panel("E",31,20,17,3);
    line("G",1,30,25,48,16);
    ball("OTGY",39,18,2.64,2.65);
    panel("H",32,47,17,11);
    panel("a",34,47,13,10);
    panel("b",35,46,11,10);
    panel("d",35,47,11,6);
    for(let j=0;j<4;j++){
      const u=Math.round(5*Math.sin(2*a+j*Math.PI/2));
      line(j%2?"a":"C",1,40+u,44-u*.5,40+u,51-u*.5);
    }
    for(let x of [30,49]){
      rect("H",x,51-(x-30)*.5,3,9);
      rect("t",x+1,51-(x-30)*.5,1,9);
    }
    poly("M",31,44,48,35,53,38,53,41,32,52,27,49,27,47);
    poly("R",31,43,48,35,53,38,32,49,27,47);
    poly("P",31,43,35,41,32,48,28,46);
    line("T",1,32,51,53,40);
    panel("D",23,62,35,2);
    panel("A",23,61,35,1);
    panel("S",3,51,20,2,.5);
  }
  return function(frame = 0) {
    const t = frame % 96;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/96);
    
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
return hotel_iso;
},
function(){
const postoffice_iso = (() => {
  // 郵便局　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#403047", B: "#565576", S: "#8094ac", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", M: "#8c162c", E: "#d11d30", R: "#ff3932",
    P: "#ff8e76", H: "#783725", G: "#ffbd32", Q: "#104566", a: "#192d61",
    b: "#2453aa", c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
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
    block("A","B","S",42,29,18,40,3,"B");
    block("C","A","W",42,10,17,38,20,"B");
    panel("S",5,32,15,16,.5);
    panel("A",6,32,13,15,.5);
    panel("M",4,43,17,5,.5);
    panel("E",21,51,38,5);
    panel("P",21,51,38,1);
    line("C",1,23,58,59,40);
    panel("S",21,38,38,2);
    panel("M",25,39,11,14);
    panel("E",26,40,9,12);
    panel("R",26,40,9,5);
    panel("M",27,41,7,4);
    panel("K",27,42,7,2);
    panel("P",26,40,9,1);
    panel("G",28,47,5,2);
    panel("H",27,49,7,1);
    panel("B",39,31,17,21);
    panel("Q",40,32,15,19);
    panel("b",40,32,15,2);
    const open=Math.round(6*pulse(t,15,32,41,58));
    for(let i=0;i<16;i++){
      const j=i+(i<8?-open:open);
      if(j<0||j>=16)continue;
      const x=40+j,y=34-j*.5,k=i%8;
      rect(k===7?"B":k===0?"A":"c",x,y,1,16);
      if(k===0||k===7)continue;
      rect("d",x,y+1,1,10);
      if(k>1&&k<6)rect(k===2?"W":"n",x,y+8-k,1,2);
      rect("A",x,y+14,1,1);
    }
    block("R","M","E",42,3,18,40,7,"M");
    line("P",1,3,23,42,3,59,12);
    panel("R",23,33,36,3);
    line("P",1,22,32,60,13);
    panel("M",27,20,23,16);
    panel("H",27,20,2,16,.5);
    panel("M",29,21,24,16);
    panel("W",30,22,22,12);
    line("A",1,31,33,40,22,50,23);
    line("C",1,32,33,41,22,50,24);
    const lift=pulse(t,4,18,32,46);
    for(let i=0;i<21;i++){
      const x=31+i,y=23-.5*i,l=Math.round((10-Math.abs(i-10))*.76*(1-1.85*lift));
      rect(l<0?"C":"W",x,Math.min(y,y+l),1,Math.abs(l)+1);
      line("M",2,x,y+l,x,y+l);
    }
    line("M",1,30,21,51,10);
    line("M",1,30,35,51,24);
    line("M",1,30,22,31,23,41,18+Math.round(7.6*(1-1.85*lift)),51,13,52,11);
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
return postoffice_iso;
},
function(){
const pharmacy_iso = (() => {
  // 薬局　12fps・80コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", B: "#565576", S: "#8393b4", A: "#afc3e2", C: "#dfefff",
    W: "#fffcf5", V: "#06453e", N: "#007e55", U: "#15c270", L: "#71f5a3",
    Q: "#123553", Z: "#107f91", X: "#33c6cd", z: "#9effeb", a: "#192d61",
    b: "#2453aa", c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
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
    const light=pulse(t,0,19,36,59),gap=Math.round(5*pulse(t,17,32,49,64));
    block("A","S","B",44,29,16,42,3,"B");
    block("C","A","W",44,12,14,40,18,"B");
    panel("S",4,38,14,9,.5);
    panel("C",5,37,12,7,.5);
    panel("A",18,54,40,3);
    panel("S",18,57,40,2);
    panel("C",18,56,40,1);
    panel("Q",18,39,40,3);
    panel("Q",30,34,17,19);
    panel("a",31,35,15,17);
    for(const dir of [-1,1]){
      const u=dir<0?20:48,v=41-(u-18)*.5;
      panel("Q",u,v,9,13);
      panel("Z",u+1,v+1,7,11);
      panel("X",u+1,v+1,7,7);
      panel("z",u+2,v+1,6,5);
      panel("n",u+2,v+8,5,3);
      panel("W",u+3,v+2,2,3,-1.5);
      for(let i=0;i<7-gap;i++){
        const x=38+dir*(gap+i+1),y=35-.5*(x-30);
        rect(i===0?"Q":"c",x,y,1,16);
        if(i<=0)continue;
        rect("d",x,y,1,11);
        if(i<5)rect(i===1?"W":"n",x,y+7-i,1,2);
        dot("n",x,y+12);
      }
    }
    block("W","N","U",44,7,15,41,5,"V");
    panel("L",20,36,38,1);
    poly("V",18,38,59,17,62,21,62,24,21,45,17,43);
    poly("N",18,37,59,16,62,21,21,42);
    for(let i=0;i<7;i++){
      const x=18+6*i,y=37-3*i;
      poly(i%2?"C":"U",x,y,x+5,y-2.5,x+8,y+1,x+3,y+4);
      panel(i%2?"A":"N",x+3,y+5,5,2);
    }
    line("L",1,18,37,59,16);
    line("V",1,21,44,61,24);
    for(let i=0;i<7;i++)panel(i%2?"A":"N",21+6*i,41-3*i,6,2);
    panel("N",27,13,20,20);
    panel("V",27,13,3,20,.5);
    panel("V",29,14,20,20);
    panel("W",30,15,18,17);
    line("V",1,29,33,48,23.5);
    panel("V",32,19,15,8);
    panel("V",36,13,7,16);
    for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
      if(Math.abs(i)>2&&Math.abs(j)>2)continue;
      const glow=Math.abs(j)<=light*6;
      const c=glow?(j===0?"z":j<0?"L":"U"):"N";
      const x=39+i,y=19+j-.5*i;
      dot("V",x,y+1);
      dot(c,x,y);
    }
  }
  return function(frame = 0) {
    const t = frame % 80;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/80);
    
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
return pharmacy_iso;
},
function(){
const silo_iso = (() => {
  // サイロ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", E: "#e03b2f", R: "#da4a2b", j: "#4f232c",
    H: "#701f26", J: "#ae3522", O: "#e9642f", T: "#ff9453"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    disk("A","B",29,53,18.21,7.77,2);
    arc("C",1,29,53,17.89,7.6,1.52,2.46);
    oval("j",29,50,17.14,7.41);
    for(let i=-17;i<=17;i++){
      const f=i/17.35,z=Math.sqrt(1-f*f),b=Math.asin(f);
      const seam=Math.round(b*17+30)%5===0;
      const c=seam?(i>4?"H":"J"):(i< -15?"J":i<-5?"O":i<5?"R":i<13?"J":"H");
      rect(c,29+i,15+Math.round(7*z),1,36);
      if(i< -3&&i> -15&&Math.round(b*17+29)%5===0)rect("T",29+i,21,1,33);
    }
    for(const [j,y] of [22,31,41].entries()){
      const x=-15+t-j*7;
      for(let i=-17;i<=17;i++){
        const v=y+Math.round(7.3*Math.sqrt(1-(i/17.51)**2));
        rect("D",29+i,v,1,4);
        rect(i< -15||i>11?"S":i<2?"A":"S",29+i,v,1,3);
        dot("C",29+i,v);
        if(x>=-15&&x<6&&i>=x&&i<x+4)rect("W",29+i,v+1,1,2);
      }
    }
    disk("A","B",29,15,20.43,8,2);
    ball("BSAAC",29,15,20.24,11.17);
    arc("S",1,29,16,20,7.55,.17,2.96);
    for(let j of [-1,0,1]){
      curve("S",1,29+j*4,7,29+j*12,13,29+j*14,23-Math.abs(j)*2);
    }
    curve("W",2,23,9,19,11,16,18);
    disk("D","B",29,4,7.46,2.55,5);
    for(let j=0;j<2;j++){
      const x=23+(Math.floor(t/2)+j*5)%10;
      line("A",1,x,5,x,8);
    }
    disk("C","S",29,2.5,7.64,2.24,1);
    line("W",1,24,3,30,2);
    for(let i=0;i<7;i++){
      const y=20+i*6;
      line("D",3,43,y,54,y-5.5);
      line("A",1,43,y-1,54,y-6.5);
    }
    for(const [x,y] of [[44,18],[54,13]]){
      rect("D",x-1,y-1,4,42);
      rect("S",x,y,2,40);
      rect("C",x,y,1,39);
      line("B",3,x-3,y-2,x+1,y);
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
return silo_iso;
},
function(){
const watchtower_iso = (() => {
  // 見張り塔　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", j: "#431e25", H: "#692e20", J: "#a04923",
    O: "#c86e28", T: "#ef9b40", G: "#ffbd32", Y: "#fff38b", I: "#ffd386"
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
    const open=pulse(t,8,25,48,66);
    function log(x,y,u,v,r){
      line("j",r+2,x,y,u,v);
      line("J",r,x,y,u,v);
      line("O",1,x-1,y-1,u-1,v-1);
    }
    log(31,23,31,43,4);
    log(18,28,31,42,2);
    log(31,41,44,30,2);
    log(18,26,14,50,5);
    log(45,27,50,51,5);
    log(17,48,32,38,3);
    log(16,36,31,55,3);
    log(33,39,48,48,3);
    log(48,34,33,54,3);
    log(32,34,32,58,5);
    block("O","H","J",32,15,19,19,4,"j");
    line("T",1,14,25,32,34,50,25);
    panel("H",17,15,15,15,.5);
    panel("J",32,22,15,15);
    for(let i=0;i<4;i++){
      panel("j",18+4*i,16+2*i,1,11,.5);
      panel("H",33+4*i,22-2*i,1,11);
    }
    panel("j",33,24,12,11);
    if(open>0){
      panel("O",34,25,10,9);
      oval("G",39,26,4.43,4.11,-.5);
      oval("Y",39+Math.round(Math.sin(t*1.2)),26,2.18,2.54,-.5);
    }
    const w=Math.round(11*(1-.81*open));
    panel("j",33,24,w+1,11);
    panel("J",34,25,w-1,8);
    if(w>2)line("T",2,34,32,33+w-1,25-(w-1)*.5);
    for(const [x,y] of [[13,25],[20,29],[26,32],[32,35],[46,28],[51,25]]){
      rect("H",x-1,y-8,3,9);
      rect("T",x-1,y-8,1,7);
    }
    log(12,17,32,27,2);
    log(46,20,51,17,2);
    rect("J",48,15,3,4);
    line("T",1,12,17,32,27);
    line("O",1,13,24,31,33);
    poly("j",8,11,32,3,56,11,55,13,32,24,9,13);
    poly("J",8,11,32,1,56,11,32,22);
    poly("O",8,11,32,1,32,22);
    for(const x of [14,20,26,32,38,44,50]){
      const h=22-Math.abs(32-x)/2;
      line(x<32?"J":"H",1,32,2,x,h);
      line(x<32?"T":"O",1,32,2,x+1,h-1);
    }
    line("T",1,8,11,32,1);
    line("H",1,8,12,32,23,56,12);
    for(let j=0;j<5;j++){
      const v=36+5*j;
      line("j",4,34+j*.22,v+j,44+j*.22,v+j-5);
      line("O",2,34,v+j,44,v+j-5);
      line("I",1,34,v+j-1,44,v+j-6);
    }
    log(34,35,35,61,2);
    log(44,30,45,57,2);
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
return watchtower_iso;
}
]);
