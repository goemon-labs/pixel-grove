window.pixelBatch("1821-iso",[
function(){
const carnation_iso = (() => {
  // カーネーション　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", M: "#831733", E: "#c81130", R: "#f72b42", P: "#ff6c69",
    V: "#144832", N: "#1a7c42", U: "#45b547", L: "#aced55", u: "#ffba98"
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
    const s=Math.sin(a),wind=.14*s,x=Math.round(2*s),spread=.16*(1+Math.sin(a-.44));
    const stem=(...p)=>p.map((v,j)=>j%2?v:v+(57-p[j+1])*s/11);
    tube("VVNNU",32,59,2.17,32+s,46,2.13,32+2.6*s,31,2.44);
    rim("N","V",...stem(32,52,24,43,17,39,7,39,13,44,23,47,32,55));
    line("U",2,...stem(10,40,17,40,24,44,30,50));
    line("L",1,...stem(10,40,18,41,21,43));
    rim("U","V",...stem(34,50,39,45,47,42,57,43,48,47,42,50,34,54));
    line("N",2,...stem(34,53,43,48,53,44));
    line("L",1,...stem(37,48,46,43,55,43));
    ball("VVNNU",32+x,33,7.51,8.32);
    line("U",2,28+x,36,32+x,39);
    const tilt=(...p)=>turn(32,34,wind,...p).map((v,j)=>j%2?v:v+x);
    ball("MMEER",...tilt(32,20),20.52,15.43,wind+.14);
    function frill(cx,cy,w,h,angle,step,outer){
      const p=(...q)=>outer?turn(32+outer*6,30,angle,...q).map((v,j)=>j%2?v+outer*Math.round(s):v+x):tilt(...turn(cx,cy,angle,...q));
      const edge=[];
      for(let i=-w;i<=w;i++){
        const y=cy+Math.round(4*(i/w)**2+1.05*Math.sin(i*1.83+step)+.86*Math.sin(i*.81));
        edge.push(cx+i,y);
      }
      const shape=[...edge,cx+w-3,cy+h-3,cx+2,cy+h,cx-4,cy+h-1,cx-w+2,cy+h-3];
      rim("E","M",...p(...shape));
      poly("R",...p(...edge,cx+2,cy+h-2,cx-5,cy+h-3));
      line("M",1,...p(...edge.map((v,j)=>j%2?v-1:v)));
      line("P",1,...p(...edge));
      for(let j=4;j<edge.length-4;j+=8){
        const u=edge[j],v=edge[j+1];
        line(j%3?"u":"P",1,...p(u-1,v+1,u,v,u+2,v+2));
        line("E",1,...p(u+2,v+3,(u+cx)/2,cy+h-3));
      }
    }
    frill(31,5,10,9,.12,3);
    frill(21,10,9,11,-.36,2);
    frill(43,12,9,11,.32,1);
    frill(33,12,10,10,.22,3);
    frill(22,16,9,12,.1,4);
    frill(39,20,10,10,-.12,2);
    frill(14,22,7,10,wind-spread,4,-1);
    frill(50,23,7,10,wind+spread,5,1);
    frill(30,23,11,12,.21,1);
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
return carnation_iso;
},
function(){
const rapeseed_iso = (() => {
  // 菜の花　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", j: "#472426", J: "#a84e29", O: "#df7119", G: "#ffb91f",
    Y: "#fff532", F: "#fffed6", V: "#144832", N: "#1a7c42", U: "#45b547",
    L: "#aced55", v: "#8ace38"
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
  function draw(t,a) {
    const drift=y=>Math.sin(a+y*.04)*(24-y)*.077;
    const pos=(...q)=>q.map((v,j)=>j%2?v:v+drift(q[j+1]-32));
    tube("VVNNU",32,60,2.8,32+drift(6),38,3,32+drift(-21),11,1.77);
    rim("N","V",...pos(31,50,21,49,14,46,6,38,13,38,12,35,22,35,27,39,32,46));
    poly("U",...pos(10,39,19,39,16,36,23,37,30,44,28,47,22,46));
    line("L",2,...pos(13,39,22,42,27,45));
    rim("N","V",...pos(34,55,39,47,47,43,54,42,53,44,58,45,53,51,44,55,35,57));
    poly("U",...pos(36,53,41,48,48,45,55,45,48,50));
    line("L",1,...pos(37,53,46,47,53,46));
    for(const [i,j] of [[19,22],[28,12],[39,17],[43,25],[32,9]]){
      line("N",3,...pos(32,38,i,j));
      line("U",1,...pos(31,37,i-1,j));
    }
    for(const [x,y,lag] of [[-10,-9,-1],[8,-8,-1],[-1,-4,-1],[-5,-16,3],[6,-14,13],[0,-20,24]]){
      const open=lag<0?1:pulse(t-lag,0,10,40,54);
      const X=32+x*1.26+Math.round(drift(y)),Y=32+y*1.18+x*.14;
      if(open<.4){
        ball("VVNUvL",X,Y,6.04,5.45,.15);
        ball("NUvLY",X-.85,Y-1,4.45,4.62);
        line("Y",2,X-1,Y-4,X-2,Y-2);
      }
      if(open<=.2)continue;
      for(let layer=0;layer<=1;layer++){
        for(let k of [3,2,0,1]){
          const r=.14+x*.035+k*Math.PI/2;
          const u=X+Math.cos(r)*4.72*open,v=Y+Math.sin(r)*4.31*open;
          if(!layer)oval("J",u,v+.65,4.75*open,4.65*open,.14);
          else{
            ball("OGGYY",u,v,3.89*open,3.79*open,.14);
            if(open>.65)line("F",1,u-1,v-2,u-2,v-1);
          }
        }
      }
      oval("O",X+.5,Y,2.6*open,2.36*open);
      line("G",2,X-1,Y,X+1,Y-1);
      dot("F",X-1,Y-1);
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
return rapeseed_iso;
},
function(){
const aloe_iso = (() => {
  // アロエ　12fps・80コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", I: "#fff6b7", F: "#fff1ca", V: "#0a413c", N: "#157552",
    U: "#42ae59", L: "#9dda57"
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
    function blade(lag,x,y,cx,cy,bx,by,w){
      const drift=v=>Math.max(0,50-v)*.068*Math.sin(a-lag+(v-32)*.033);
      function p(k,f=0){
        const q=1-k,u=x*q*q+2*cx*k*q+bx*k*k,v=y*q*q+2*cy*k*q+by*k*k;
        const dx=q*(cx-x)+k*(bx-cx),dy=q*(cy-y)+k*(by-cy),l=Math.max(1,Math.hypot(dx,dy));
        const r=(.35+.86*w*Math.sin(k*2.25))*f;
        return [u+drift(v)+r*dy/l,v-r*dx/l];
      }
      function fold(c,r0,r1){
        const strip=[];
        for(let j=0;j<=16;j++)strip.push(...p(j/16,r0));
        for(let j=16;j>=0;j--)strip.push(...p(j/16,r1));
        poly(c,...strip);
      }
      fold("V",-1.08,1.08);
      fold("N",-.85,.76);
      fold("U",-.71,-.08);
      const ridge=[];
      for(let j=1;j<=12;j++)ridge.push(...p(j/16,-.59));
      line("L",1,...ridge);
      for(let j=2;j<=9;j+=2){
        const k=j*.09;
        line("I",1,...p(k,-1),...p(k-.04,-1.27));
        line("F",1,...p(k+.06,1),...p(k+.02,1.25));
        dot("L",...p(k+.01,.43));
        if(j>2)dot("I",...p(k+.08,-.26));
      }
    }
    blade(1.5,21,6,30,12,32,47,7);
    blade(1.5,41,2,32,16,34,45,8);
    blade(0,5,16,24,18,29,50,8);
    blade(.5,58,11,41,17,36,51,8.2);
    blade(1.9,4,40,19,30,30,53,8.4);
    blade(1.9,59,43,46,32,32,55,8.3);
    blade(1.9,31,26,29,40,33,58,8);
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
return aloe_iso;
},
function(){
const camellia_iso = (() => {
  // ツバキ　12fps・76コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1823", M: "#8e102e", E: "#c20c28", R: "#f33039", P: "#ff7170",
    G: "#ffbd32", Y: "#fff38b", F: "#fff1ca", V: "#103934", N: "#146348",
    U: "#219052", L: "#80da7f", u: "#ffcedc"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const nod=pulse(t,6,27,35,55);
    rim("N","V",30,40,20,35,11,38,6,44,6,53,4,61,15,59,23,56,29,50);
    poly("U",6,58,8,46,14,40,25,41);
    line("V",2,6,59,15,51,27,43);
    line("U",1,15,54,22,47,26,46);
    line("L",1,10,49,13,45);
    rim("N","V",24,40,37,34,50,33,57,39,63,48,54,51,44,52,35,49);
    poly("U",33,41,45,35,53,37,61,47,45,45);
    line("V",2,31,39,48,44,61,48);
    line("U",1,43,49,38,45,48,48);
    const x=Math.round(51+5*Math.sin(a));
    line("L",2,x,41+(x-51)*.32,x+3,42+(x-51)*.32);
    function p(...q){return turn(30,40,.105*nod,...q).map((v,i)=>i%2?v+Math.round(2*nod):v)}
    function petal(x,y,r,h,s,light){
      ball(light?"MERRRPP":"MMEERRR",...p(x,y),r,h,s+.105*nod);
      arc(light?"u":"P",1,...p(x,y),r-2,h-2,3.83,4.48,s+.105*nod);
    }
    ball("MMEER",...p(29,25),24.7,20.33,.18);
    petal(16,18,12.46,11.71,-.18,true);
    petal(29,13,13.54,10.56,.09,true);
    petal(43,22,11.69,12.95,.29,false);
    petal(16,30,13.33,11.25,.35,false);
    petal(37,34,15.55,11.7,-.22,false);
    oval("M",...p(30,25),16.62,13.27,.1);
    petal(29,21,14.84,10.44,-.06,false);
    arc("E",1,...p(29,21),14.84,10.44,3.5,5.25,-.06+.105*nod);
    arc("P",1,...p(29,21),13.84,9.44,3.85,4.75,-.06+.105*nod);
    oval("E",...p(31,26),11.47,10.68);
    for(const [i,j] of [[-1,-4],[4,-3],[-5,-3],[8,1],[-8,0],[0,0],[5,3],[-4,3],[1,5]]){
      const u=31+i,v=21+j;
      line("G",1,...p(31+i*.47,34,u,v));
      if(i%2)line("Y",1,...p(31+i*.47,31,u-1,v));
      oval("Y",...p(u,v),1.41,1.45);
      dot("F",...p(u-1,v-1));
    }
    rim("R","M",...p(14,27,23,29,30,34,40,32,45,28,43,36,36,40,24,40,18,36));
    line("P",2,...p(15,27,22,29,29,34,35,33,41,31));
    line("E",2,...p(18,33,26,38,34,39,41,35));
  }
  return function(frame = 0) {
    const t = frame % 76;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/76);
    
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
return camellia_iso;
},
function(){
const branchcoral_iso = (() => {
  // 枝サンゴ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#351c2f", M: "#8c2246", E: "#d02b49", R: "#fe564c", P: "#ffae79",
    Y: "#fff38b", F: "#fff1ca", s: "#ff9a61"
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
    function arm(...points){tube("MMEERRs",...points)}
    arm(32,51,7.26,22,38,5.41,19,27,4.13,13,22,3.59,13,14,3.49);
    arm(18,30,4.42,9,27,3.63,8,20,3.21);
    arm(19,30,4,21,24,3.64,21,11,3.53);
    arm(35,49,6.4,47,36,5.2,47,22,4.5,49,11,3.58);
    arm(47,36,4,55,30,3.6,57,21,3.01);
    arm(48,23,3.96,55,18,3.82,56,14,3.48);
    arm(33,50,7.51,34,36,5.96,37,24,4.67,37,8,4.04);
    arm(36,29,3.76,28,21,3.63,27,12,3.09);
    arm(34,36,4.75,42,26,3.58,42,17,3.01);
    arm(32,49,5.39,21,44,4.59,11,45,3.99,6,37,3.08);
    arm(19,44,3.83,14,39,3.16,15,32,3);
    ball("MMEERRs",31,53,15.75,6.63,.14);
    line("R",3,21,53,29,49,31,45);
    for(const [x,y] of [[7,40],[14,46],[17,34],[20,25],[12,18],[10,28],[21,14],[29,19],[30,51],[35,25],[34,35],[38,13],[39,31],[36,46],[45,40],[49,26],[57,25],[46,33],[26,40],[38,54],[24,54]]){
      dot("M",x,y);
      dot("s",x,y+1);
    }
    const tips=[[6,36],[8,20],[13,14],[21,11],[27,12],[37,8],[42,17],[49,11],[56,14],[57,21]];
    tips.forEach(([x,y],i)=>{
      const b=pulse((t+72-i*5)%72,0,7,13,24);
      oval("P",x,y-1,1.78,1.48);
      if(b<=.1)return;
      for(const j of [-1,0,1]){
        const v=y-2-b*(j?2:4);
        line("Y",2,x,y-1,x+j*b*3.5,v);
        dot("F",x+j*b*3.5,v);
      }
      dot("P",x,y-1);
    });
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
return branchcoral_iso;
},
function(){
const clay_iso = (() => {
  // 粘土　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#341a24", j: "#6a2e2c", H: "#91402d", J: "#b95332", O: "#d97445",
    T: "#f59563", I: "#ffc693"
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
  function draw(t,a) {
    const press=pulse(t,4,21,28,51);
    const p=(...q)=>q.map((n,i)=>i%2?50+(n-50)*(1-.18*press):32+(n-32)*(1+.108*press));
    const layer=(c,...q)=>poly(c,...p(...q));
    layer("j",5,39,7,27,13,20,17,12,24,8,32,9,40,14,47,14,55,22,56,32,59,40,57,46,50,50,40,53,25,53,12,49,6,44);
    layer("H",6,40,8,29,18,19,44,17,54,25,55,33,58,39,54,45,43,49,24,50,13,47);
    layer("J",7,34,12,24,22,18,45,17,54,26,53,32,56,38,51,42,40,44,33,48,20,45,11,42);
    layer("O",8,33,10,25,15,20,18,13,24,9,31,10,39,15,47,15,54,23,53,26,46,24,36,29,27,35,15,38,10,36);
    layer("T",10,31,13,24,17,20,20,14,24,12,30,12,36,16,44,17,47,20,39,23,32,29,21,30,15,34);
    layer("J",21,17,25,14,29,14,36,18,43,18,37,22,31,24,27,23);
    layer("H",22,17,26,15,29,15,35,19,39,19,37,20,30,19,27,17);
    line("I",2,...p(12,30,14,26,17,23));
    line("I",1,...p(19,16,24,12,28,12));
    line("I",1,...p(36,23,42,20,46,20));
    curve("H",2,...p(13,37,30,43,38,22,53,28));
    layer("O",21,40,31,37,40,31,48,30,52,32,41,34,31,41);
    line("T",1,...p(35,36,43,32,49,32));
    line("j",1,...p(37,52,39,48,43,45,42,42,46,40));
    line("j",1,...p(16,49,19,46,17,43));
    line("O",1,...p(38,47,41,45,40,43));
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
return clay_iso;
},
function(){
const amber_iso = (() => {
  // 琥珀　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 76, ox = 5, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#3d1924", W: "#fffcf5", j: "#772229", H: "#a3341e", J: "#cd4b0f",
    O: "#eb6d08", T: "#ff9012", G: "#ffbe1c", Y: "#fff15b", I: "#ffdb76",
    F: "#fff3a6"
  };
  const ink = new Array(size*size);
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const p=(...q)=>turn(32,38,Math.sin(a)*.09,...q);
    function facet(c,...q){poly(c,...p(...q))}
    facet("j",5,36,9,21,16,13,27,7,40,5,49,9,57,18,60,30,58,43,52,51,41,57,28,60,17,56,8,48);
    facet("H",6,35,10,21,27,8,42,6,53,15,58,26,57,41,51,50,41,55,28,58,18,54,9,47);
    facet("J",9,29,17,14,34,7,44,8,54,17,57,26,54,40,49,48,38,54,23,54,13,48,8,39);
    facet("O",10,37,13,21,22,13,37,7,45,9,54,18,55,30,50,42,40,48,27,51,16,46);
    facet("T",11,32,14,21,22,14,36,8,44,9,50,15,54,24,50,35,42,45,34,48,23,48,14,42);
    facet("G",12,32,17,20,24,14,35,10,43,11,50,17,52,25,44,39,35,46,22,45,15,40);
    facet("Y",13,32,17,21,26,14,38,11,44,13,52,21,43,17,35,18,24,23,16,36);
    facet("J",16,36,21,27,28,22,40,18,47,21,48,28,42,36,30,42,21,42);
    facet("O",18,36,23,28,32,23,41,20,46,23,44,29,38,36,28,40,19,39);
    const i=32+Math.round(2*Math.cos(a)),j=32+Math.round(1.6*Math.sin(a));
    oval("T",i,j,8.84,4.31,-.54);
    arc("G",1,i,j,8,4,3.14,5.36,-.52);
    line("I",1,i-6,j+2,i-4,j-1,i,j-4);
    curve("Y",2,...p(24,45,41,46,50,28));
    line("I",1,...p(29,48,37,46,44,41));
    line("T",1,...p(42,51,51,43,54,35));
    line("G",2,...p(17,38,21,31,25,27));
    for(const [x,y,r] of [[19,37,1.8],[23,33,1],[32,24,1.8],[39,33,2.2],[43,25,1.4],[29,42,1.3],[48,40,1]]){
      const [u,v]=p(x,y);
      oval("H",u,v,r,r*.96);
      oval("O",u,v,r*.68,r*.57);
      line("F",1,u-r,v,u-.5,v-.9,u+.6,v-1);
      dot("G",u+1,v+1);
    }
    line("F",3,...p(16,28,19,22,26,17,32,15));
    line("W",2,...p(19,23,23,20,25,19));
    line("I",2,...p(36,13,41,13,45,15));
    dot("W",...p(17,30));
    const r=Math.round(3*pulse(t,12,18,20,25));
    if(r>0){spark("W",25,19,r+2);oval("W",25,19,r*.72,r*.73);}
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
return amber_iso;
},
function(){
const obsidian_iso = (() => {
  // 黒曜石　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#160f22", D: "#30243f", B: "#53487c", S: "#8c7fca", A: "#c4baf9",
    C: "#e9dbff", W: "#fffcf5", q: "#342e53"
  };
  const ink = new Array(size*size);
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
    poly("K",5,47,10,30,18,19,41,2,46,8,49,22,57,36,58,47,53,54,38,61,20,60,8,54);
    poly("D",6,46,15,28,37,14,41,4,47,21,56,37,56,47,49,54,36,59,20,57,9,52);
    poly("q",7,43,12,29,18,21,41,3,36,21,27,31,30,44,20,44);
    poly("B",9,39,13,29,20,20,41,3,33,17,24,27,19,39);
    poly("S",14,30,20,20,41,3,34,12,24,21);
    line("A",1,18,24,24,18,40,4);
    poly("K",19,40,29,24,38,14,40,5,42,15,37,28,31,41,35,53,27,50);
    poly("B",23,38,26,30,32,24,29,35,31,45);
    line("S",1,24,38,26,32,28,29);
    poly("q",42,5,45,11,47,23,55,37,44,31,39,33,42,22);
    poly("B",43,11,46,24,53,35,47,31,43,22);
    line("S",1,44,18,46,25,50,30);
    line("K",1,32,41,39,28,40,23);
    poly("K",33,51,36,41,44,33,52,35,56,39,53,50,46,55,35,57);
    poly("q",33,50,37,40,44,33,51,35,54,40,48,37,42,38,37,44);
    curve("B",2,35,48,41,30,52,37);
    curve("S",1,40,38,44,33,49,35);
    curve("A",1,41,38,44,35,46,35);
    curve("B",1,39,49,44,37,51,39);
    curve("q",1,43,53,47,43,52,43);
    poly("K",6,48,10,39,20,39,25,47,32,55,25,58,13,54);
    poly("q",8,47,11,40,17,41,24,50,30,55,20,54);
    line("B",2,11,40,17,42,24,51);
    line("S",1,11,40,15,40,19,43);
    line("A",1,10,43,11,41,13,41);
    curve("B",1,12,45,17,46,20,52);
    line("q",1,37,58,47,54,55,47);
    const sweep=t*2-34;
    for(let y=3;y<60;y++){
      const x0=32+sweep-Math.round((y-32)*.48);
      for(let i=0;i<=5;i++){
        const c=at(x0+i,y);
        if(c==="A"||c==="S")dot(i<3?"W":"C",x0+i,y);
        if(c==="B")dot("S",x0+i,y);
      }
    }
    if(t>34&&t<46)spark("C",44,35,Math.round(2*Math.sin((t-34)*Math.PI/12)));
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
return obsidian_iso;
},
function(){
const fossil_iso = (() => {
  // 化石　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301e28", W: "#fffcf5", j: "#54332e", H: "#805039", J: "#9a6041",
    O: "#b58056", T: "#d8a165", Y: "#fff38b", I: "#f4d590", F: "#ffeeb8",
    w: "#e8c082"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const edge=[3,29,8,20,17,15,20,11,36,7,48,9,57,17,55,23,61,28,60,36,52,41,47,46,35,49,26,48,23,45,15,45,8,41,3,34];
    for(let j=10;j>0;j--)poly(j===10?"j":"H",...edge.map((v,i)=>i%2?v+j:v));
    panel("J",9,39,15,9,.35);
    panel("J",26,45,9,12,.12);
    panel("j",47,46,2,8);
    line("j",1,8,42,8,48,12,51);
    line("j",2,53,41,51,44,52,50);
    line("O",1,27,50,32,51,32,56);
    rim("O","H",...edge);
    poly("T",5,30,10,21,20,16,24,12,35,9,47,11,54,17,52,25,59,29,57,34,49,40,45,44,35,47,27,45,26,42,16,42,9,38);
    line("I",2,6,30,10,22,17,18);
    line("I",1,20,16,24,12,32,10);
    line("O",1,45,10,44,14,49,17);
    for(const [u,v] of [[10,34],[15,38],[13,25],[30,44],[44,13],[41,43],[50,22],[52,35],[55,30],[39,12]]){
      line("O",1,u,v,u+1,v);
      dot("I",u+1,v+1);
    }
    // 石の面に沿って殻が立ち上がる
    function point(i,s=0){
      const b=i*.13-2.45,r=1.2+i*.206+s,u=r*Math.cos(b);
      return [29+u,25+r*.8*Math.sin(b)+u*.16];
    }
    for(let i=0;i<=76;i++){
      const [x,y]=point(i),r=1.2+i*.072;
      oval("H",x,y+2,r+1.3,r*.9+1);
      oval("j",x,y+1,r+.9,r*.88+.9);
    }
    for(let i=0;i<=76;i++){
      const [x,y]=point(i),r=1.2+i*.071;
      ball("HJTwwIF",x,y,r,r*.87);
    }
    const step=Math.floor((t-4)*.6);
    for(let i=11;i<=76;i+=3){
      const w=.55+i*.055,j=step-(i-11)/3;
      line("J",1,...point(i,-w),...point(i,w));
      line(j<0||j>3?"F":j<2?"W":"Y",j>=0&&j<=3?2:1,...point(i+.64,-w*.84),...point(i+.77,w*.79));
    }
    const [u,v]=point(76);
    oval("H",u,v,5.52,3.63,-.37);
    arc("I",1,u,v,5.56,3.6,3.45,6.1,-.37);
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
return fossil_iso;
},
function(){
const sandpile_iso = (() => {
  // 砂の山　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#402431", H: "#95512e", J: "#bd6f31", O: "#db8834", T: "#f4ac42",
    G: "#ffc659", I: "#ffe08a", F: "#fff3be"
  };
  const ink = new Array(size*size);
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    oval("H",31,43,28.32,9.57,.14);
    poly("J",3,40,14,31,26,15,32,13,37,15,50,32,59,40,61,45,57,48,43,52,29,52,14,48,5,44);
    poly("O",4,40,15,30,27,15,32,13,36,15,48,31,60,43,56,46,42,50,24,49,9,44);
    poly("T",6,39,17,29,27,16,31,13,36,15,41,26,48,37,56,45,42,47,28,47,14,44,6,42);
    poly("G",5,40,17,30,27,15,32,13,35,16,37,26,41,36,48,44,36,45,24,43,14,42);
    poly("I",7,39,19,28,27,16,32,14,35,16,31,20,28,28,28,31,23,33,20,38);
    poly("G",13,40,22,32,26,31,21,35);
    line("F",2,17,32,22,27,28,17,32,15,34,16);
    line("I",2,10,40,19,41,25,40);
    for(let j=0;j<112;j++){
      const x=5+(j*101%53),y=15+((j*j*23+3*j)%37);
      const c=at(x,y),colors={J:"O",O:"J",G:"T",T:"G",I:j%3?"G":"F"};
      if(colors[c])dot(colors[c],x,y);
    }
    for(const [x,y] of [[2,45],[8,47],[10,46],[16,50],[18,51],[27,54],[49,52],[57,49],[61,47]]){
      rect("O",x,y,2,1);
      dot("I",x,y-1);
    }
    for(let j=0;j<5;j++){
      const u=((t+[0,5,13,20,26][j])%30)/30;
      const x=34+Math.round(22*u+Math.sin(3.14*u)*(j%3-2)*2);
      const y=16+Math.round(30*u+Math.sin(u*3.1)*(j%3));
      if(j%2&&u<.9){
        oval("J",x,y,1.96,1.88);
        dot("H",x+1,y+1);
        line("O",1,x-1,y,x+1,y);
      }
      rect("I",x-1,y-1,2,1);
    }
    const settle=Math.round(pulse(t,4,29,34,56)*4);
    rect("T",52,46,2+settle,1);
    rect("O",53,47,settle,1);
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
return sandpile_iso;
}
]);
