window.pixelBatch("951-iso",[
function(){
const broccoli_iso = (() => {
  // ブロッコリー　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#52b33b", T: "#9bda51", G: "#258e3c", Y: "#ecf7a7",
    V: "#0e4029", N: "#146132", U: "#77b643", L: "#b3dc63"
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
    const sway=(y,phase)=>Math.round((40-y)*.067*Math.sin(a+phase));
    const k=Math.round(.95*Math.sin(a));
    // 茎の分岐と切り口
    tube("VNUULL",30,50,8.2,31,42,8,33+k,31,10);
    tube("VNUUL",31,44,6,20+k,36,5.8,13+k,30,5.8);
    tube("VNUUL",34,44,6,46+k,35,5.7,51+k,29,5.3);
    poly("L",23+k,36,29,38,30,32,36,33,34,41,35,53,24,52,26,43);
    curve("Y",2,27,52,30,41,22+k,38);
    line("U",2,36,42,42,37,46+k,36);
    oval("V",30,55,8.85,4.9,.16);
    oval("L",30,55,7.95,3.65,.16);
    oval("Y",29,55,6.5,2.7,.16);
    // 房ごとに少しずつずらして、つぼみを小さな塊で重ねる
    function crown(cx,y,r,phase,light){
      const x=cx+sway(y,phase);
      oval("V",x,y+1,r+.3,r*.81,.14);
      ball(light?"VNNGGGOO":"VVNNGGO",x,y,r+.2,r*.8,.14);
      for(const [u,v,s] of [[-.63,-.34,.33],[-.24,-.58,.36],[.16,-.56,.33],[.54,-.33,.34],[.78,.06,.23],[-.8,.08,.25],[.16,.07,.32],[-.32,-.11,.31],[-.44,.42,.25],[.4,.42,.27]]){
        const tx=x+Math.round(u*r),ty=y+Math.round(v*r)+Math.round(u);
        ball(v>.29?"VNNGG":light&&u<.4?"NGGOOOT":"NNGGOO",tx,ty,r*s+.15,r*s*.85+.12);
        if(v<.18&&u<.3)line(light?"T":"O",1,tx-1,ty-1,tx,ty-1.7);
      }
    }
    crown(31,14,13.5,-.32,true);
    crown(19,18,11.8,.25,true);
    crown(45,18,12.3,-.2,false);
    crown(15,26,11.25,.5,true);
    crown(50,28,10.8,0,false);
    crown(32,28+Math.round(.62*Math.cos(a)),15.55,.2,true);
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
return broccoli_iso;
},
function(){
const pumpkin_iso = (() => {
  // かぼちゃ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#543720", O: "#95712e", T: "#daa44e", Y: "#c4e862",
    I: "#ffe083", V: "#092d27", N: "#105132", U: "#2d9b46", L: "#7dd150",
    Z: "#15704b"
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
    const roll=pulse(t,4,12,15,22)-.8*pulse(t,17,25,27,35)+.36*pulse(t,31,38,39,46);
    const k=Math.round(3.7*roll);
    const center=32+k;
    // 扁平な球の上面から下端へ回り込む溝
    for(let j=10;j<59;j++){
      const u0=32+(55-j)*.075*roll;
      for(let i=1;i<=63;i++){
        const u=(i-u0)/28.55,v=(j-34-(i-32)*.075*roll)/22.4;
        const z=Math.sqrt(Math.max(.025,1-u*u-v*v));
        const angle=Math.atan2(u,.72*v+.695*z)+.14;
        const rib=Math.cos(angle*9),ridge=Math.sin(angle*9);
        const radial=u*u+v*v+.062*(.36-rib);
        if(radial>1.009)continue;
        const brightness=.62*z-.45*u-.41*v+.115*rib-.19*ridge;
        let c=brightness<-.06?"V":brightness<.23?"N":brightness<.46?"Z":"U";
        const stripe=Math.sin(angle*9-.56);
        if(stripe>.93&&rib>-.89&&brightness>.22&&z>.28)c=brightness>.62?"Y":"L";
        else if(stripe>.72&&brightness>.53&&z>.38)c="L";
        if(brightness>1&&rib>.15)c="L";
        if(rib<-.83)c=brightness>.6?"Z":brightness>.37?"N":"V";
        if(radial>.96)c=brightness>.38?"N":"V";
        dot(c,i,j);
      }
    }
    // くぼみから伸びる太く短い茎
    oval("V",center,19,9.8,4.45,.15);
    rim("O","H",center-8,18,center-3,14,center-2,8,center+3,4,center+9,4,center+11,8,center+4,13,center+5,17,center+8,21,center+2,20,center-1,23,center-4,19);
    poly("T",center-6,18,center-2,15,center,8,center+6,7,center+2,12,center+2,17,center,20,center-2,17);
    oval("H",center+6,6,4.7,2.66,.26);
    oval("I",center+6,6,3.25,1.65,.26);
    line("I",1,center,9,center-1,14);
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
return pumpkin_iso;
},
function(){
const corn_iso = (() => {
  // とうもろこし　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#87391b", O: "#b9580a", T: "#ef8708",
    G: "#ffb608", Y: "#ffdf30", F: "#fff39b", V: "#0b4429", N: "#208336",
    U: "#59b62f", L: "#99dc40"
  };
  const ink = new Array(size*size);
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
    const wind=Math.sin(a),delay=Math.sin(a-1.4);
    const left=Math.round(2.4*wind),right=Math.round(2.5*delay);
    tube("VNUU",25,55,6,29,46,8);
    tube("HOTGG",29,40,11.2,34,29,14.8,38,16,11.5,39,10,6.35);
    // 奥へ小さくなり、左右の縁で回り込む粒
    for(let r=0;r<10;r++){
      const y=8+4.05*r,x=39-r*1.1;
      const w=Math.min(1,.52+.16*r,1.3-.04*r);
      for(let j=-2;j<=2;j++){
        const u=x+5.25*w*j,v=y+j*1.1+.36*j*j;
        const c=j<0?"OTGYYF":j===0?"OTGYYY":j===1?"OTGGY":"HOOTTG";
        ball(c,u,v,(j===2||j===-2?2.5:3.05)*w,2.38,.19);
        if(j<1&&r%3!==1&&r>0)line("F",1,u-1,v-1,u,v-1);
        if(j===1&&r%2===1)dot("Y",u,v-1);
        if(j===0||j===-1)line("T",1,u-1,v+2,u+1,v+2);
      }
    }
    if(t<29)for(let j=5;j<=47;j++)for(let i=15;i<52;i++){
      if(at(i,j)==="Y"&&Math.abs(Math.round(t*1.5)-j+5-Math.round((i-34)*.3))<=1)dot("W",i,j);
    }
    // 左右にめくれた皮
    function leaf(side,...p){
      return p.map((v,i)=>i%2?v:v+Math.round((52-p[i+1])/35*(side?right:left)));
    }
    rim("N","V",...leaf(false,24,55,16,48,12,39,12,29,8,15,16,22,23,33,27,43,29,52));
    poly("U",...leaf(false,25,52,17,44,14,35,14,27,10,19,18,26,24,37));
    poly("L",...leaf(false,24,46,17,35,15,26,22,35));
    line("F",1,...leaf(false,16,29,20,37,22,39));
    rim("N","V",...leaf(true,25,54,29,43,44,34,52,25,56,15,56,28,52,39,44,48,34,53));
    poly("U",...leaf(true,27,52,32,43,44,36,53,26,55,21,53,32,46,41,37,48));
    poly("L",...leaf(true,30,48,35,42,46,35,52,29,47,38,39,43));
    line("F",1,...leaf(true,32,45,40,40,45,36));
    rim("U","V",17,49,30,52,30,58,25,62,17,60,15,57);
    oval("N",22,58,6.85,3.2,.25);
    oval("L",22,59,6.3,2.3,.25);
    line("N",1,18,56,24,58,29,57);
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
return corn_iso;
},
function(){
const cheese_iso = (() => {
  // チーズ　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#994021", O: "#db7011", T: "#f99c10", G: "#ffbe14",
    Y: "#ffdf39", I: "#ffec73", F: "#fffab7"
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
  function draw(t,a) {
    const squash=pulse(t,0,4,5,8)-.5*pulse(t,6,8,10,12)+1.15*pulse(t,14,16,17,20)-.35*pulse(t,18,21,22,27);
    const jump=t>=6&&t<=16?Math.round(4*Math.sin((t-6)*Math.PI/10)):0;
    const sx=1+.04*squash,sy=1-.105*squash;
    function point(...p){
      return p.map((q,i)=>i%2?54+(q-54)*sy-jump:32+(q-32)*sx);
    }
    // 手前の切り口と、左奥に回り込む丸み
    poly("H",...point(4,24,61,29,61,50,60,53,14,50,6,46,4,43));
    poly("O",...point(4,23,61,28,60,51,16,48,8,45,4,41));
    poly("T",...point(6,25,60,29,60,49,14,47,8,44,6,40));
    poly("G",...point(11,27,60,30,60,47,17,46,11,43));
    line("Y",1,...point(9,28,9,39,12,43,16,44));
    poly("Y",...point(4,24,5,19,9,14,18,9,24,9,61,28,60,30,13,28,7,26));
    poly("I",...point(5,23,7,18,14,13,21,10,25,10,41,19,29,17,17,20,12,26));
    line("F",2,...point(6,22,8,18,14,14,22,11));
    line("F",1,...point(7,25,14,27,60,29));
    line("O",1,...point(26,10,61,28));
    function hole(u,v,r,h,isTop){
      const [x,y]=point(u,v);
      const slope=isTop?-.18:.06;
      oval(isTop?"F":"Y",x,y+1,r*sx+.45,h*sy+.4,slope);
      oval("O",x,y,r*sx,h*sy,slope);
      oval("H",x-.15,y-.5,r*sx-.55,h*sy-.55,slope);
      oval(isTop?"T":"O",x+.4,y+.68,r*sx-.6,Math.max(.85,h*sy-1.04),slope);
    }
    hole(22,17,6,3.2,true);
    hole(16,23,2.3,1.6,true);
    hole(37,22,3.6,2.2,true);
    hole(19,36,4.55,5,false);
    hole(29,32,1.55,1.8,false);
    hole(35,41,2.65,2.95,false);
    hole(47,37,5.45,5.55,false);
    hole(56,44,1.85,2.15,false);
  }
  return function(frame = 0) {
    const t = frame % 44;
    ink.fill("");
    draw(t, 2*Math.PI*t/44);
    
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
return cheese_iso;
},
function(){
const rawmeat_iso = (() => {
  // 生肉　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#741432", E: "#ad1233", R: "#f33249",
    P: "#ff8791", I: "#ffd2b7", F: "#fff1d8"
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
    // 切り口の外周に沿う脂身、厚い側面
    const edge=[2,29,5,23,11,19,25,15,34,10,45,10,53,13,59,19,62,27,60,34,54,39,46,42,34,42,29,40,21,45,12,45,6,41,2,35];
    function cut(c,z,scale=1){
      poly(c,...edge.map((v,i)=>i%2?27+scale*(v-27)+z:32+scale*(v-32)));
    }
    cut("M",10);cut("M",8);cut("E",6);cut("R",3);
    poly("P",2,32,15,40,25,40,20,49,14,51,7,48,3,44);
    poly("M",29,38,35,40,34,49,29,47,24,51,27,45);
    line("E",2,42,43,44,49);
    line("M",1,50,44,49,49);
    cut("I",1);cut("F",0);
    cut("P",0,.87);cut("R",-.6,.805);
    // 肉の筋は白い縁から中心へ細くつなぐ
    poly("F",19,19,23,17,25,21,34,27,46,31,49,33,36,31,27,27,17,36,11,37,15,34,23,26);
    poly("I",26,20,33,23,42,24,51,28,39,26,31,25);
    poly("P",31,15,35,18,45,21,53,26,48,21,38,17);
    curve("P",2,8,32,12,26,21,23);
    curve("E",2,11,39,18,42,24,36);
    curve("E",2,28,33,35,40,47,36);
    curve("E",2,50,34,61,29,53,20);
    curve("P",1,30,30,38,35,44,34);
    curve("F",1,21,37,23,36,25,34);
    // 表面に沿って移動する柔らかな照り
    const x=Math.round(2.1*Math.sin(a)),y=Math.round(1.5*Math.cos(a));
    curve("I",2,31+x,18+y,34+x,14+y,42+x,16+y);
    line("W",2,34+x,16+y,39+x,15+y);
    oval("F",45+x,18+y,1.55,1.15);
    curve("I",2,10+x,31+y,14+x,26+y,18+x,26+y);
    line("W",1,12+x,29+y,15+x,27+y);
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
return rawmeat_iso;
},
function(){
const milk_iso = (() => {
  // 牛乳　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 5, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#42557c", S: "#7795be", A: "#aec7e8",
    C: "#dfeef7", W: "#fffefd", a: "#142d61", b: "#134ca3", c: "#1980eb",
    d: "#4dbaf9"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const unfolding=pulse(t,7,16,32,43);
    const w=Math.round(6*unfolding);
    // 白い面と青い帯を折り目でつなぐ
    block("S","W","A",32,12,18,18,32,"B");
    poly("C",14,21,17,23,17,54,14,53);
    poly("S",32,30,34,29,34,61,32,62);
    poly("c",14,42,32,51,32,62,14,53);
    poly("d",16,44,31,52,31,59,16,51);
    poly("b",32,51,50,42,50,53,32,62);
    line("a",1,32,52,32,62,50,53);
    line("c",1,34,51,49,43);
    line("C",1,17,45,29,51);
    line("C",1,16,25,30,32);
    line("B",1,32,30,32,51);
    line("a",1,14,53,32,62);
    // 屋根と合わせ目
    rim("c","a",14,21,23,6,41,15,32,30);
    poly("d",17,21,24,9,38,16,31,27);
    line("W",1,18,20,23,12);
    rim("C","B",23,1,41,10,41,15,23,6);
    poly("W",24,2,40,10,40,12,24,4);
    // 折り込んだ三角から注ぎ口を押し開く
    if(unfolding<.45){
      rim("A","B",32,30,41+w,15,50,21);
      poly("W",34,28,41+w,16,48,21,41+w,20);
      poly("S",35,27,41+w,20,48,21);
      line("C",1,41+w,21,41+w,24);
    }else{
      const r=48+w,h=20-Math.round(4*unfolding);
      poly("S",32,30,41,15,50,21);
      rim("A","B",32,30,39,18,r-3,h-2,r+3,h+2,50,25,41,28);
      poly("C",33,29,40,19,46,24,42,27);
      poly("W",41,15,r-3,h-3,r+3,h+1,46,24,39,18);
      poly("D",42,17,r-3,h-1,r+1,h+1,46,22);
      line("B",1,46,24,41,28);
      line("C",1,43,16,r-4,h-2);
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
return milk_iso;
},
function(){
const rice_iso = (() => {
  // ご飯　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#384266", S: "#6c80a4", A: "#a7bfd9", C: "#dae7f9",
    W: "#fffef6", I: "#8da2c297", F: "#f9f8f4db", a: "#1d2b64", b: "#1d50af",
    c: "#2081e6", d: "#44b9ff"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    // 湯気だけは輪郭を付けず、ご飯の後ろから立ち上らせる
    for(const [x,delay] of [[20,0],[32,14],[43,25]]){
      const p=(t+delay)%32;
      if(p>=22)continue;
      const y=18-Math.round(p*.47),length=Math.min(8,p,22-p);
      for(let v=-length;v<=0;v++){
        const sway=Math.round(1.1*Math.sin(p*.24+v*.45));
        ctx.fillStyle=palette.I;
        ctx.fillRect(ox+x+sway-1,oy+y+v,2,1);
        if(v> -length+1){
          ctx.fillStyle=palette.F;
          ctx.fillRect(ox+x+sway,oy+y+v,2,1);
        }
      }
    }
    // 高台と青い茶碗
    disk("b","a",32,54,14.3,6.5,3);
    oval("c",32,55,13.7,6.1);
    arc("d",1,32,55,12.5,5.25,1.78,2.72);
    for(let j=0;j<26;j++){
      const q=j/26,w=28.6*Math.sqrt(1-.86*q*q);
      for(let i=Math.ceil(-w);i<=w;i++){
        const u=i/w,b=q*.85+u*.24;
        let c=b>.76?"a":b>.57?"b":b>.36?"c":"d";
        if(q>.5&&(u<-.82||u>.84))c="b";
        if(q<.5&&Math.abs(u)<.92)c="C";
        dot(c,32+i,32+j);
      }
    }
    arc("b",2,32,33,27.1,22,.1,3.04);
    oval("B",32,32,29.1,14.7);
    oval("C",32,31,29,14.1);
    oval("S",32,31,27.6,12.7);
    arc("C",3,32,32,27.45,13.2,.3,2.88);
    arc("W",1,32,32,27.85,13.2,1.14,2.85);
    arc("d",1,32,34,27.25,13.45,1.32,2.57);
    // 粒の重なり
    ball("SACCCWWW",32,28,25.3,15.95,.035);
    for(const [x,y] of [[10,28],[13,24],[16,21],[21,18],[26,16],[30,14.65],[36,15],[42,18],[47,20],[52,24],[55,29],[51,35],[46,38],[38,41],[30,41],[23,40],[15,36]]){
      ball(y<26?"CWWWW":y>36?"SACCW":"ACWWW",x,y,3.1,2.05,x%3===0?-.3:.3);
    }
    for(let i=0;i<24;i++){
      const angle=i*2.4,r=Math.sqrt(i/24);
      const x=31+Math.cos(angle)*r*21,y=28+Math.sin(angle)*r*12;
      const k=i%2?1:-1;
      line(y>33?"A":"C",1,x-1,y,x+1,y+k);
      line("W",1,x-1,y-1,x+1,y+k-1);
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
return rice_iso;
},
function(){
const baguette_iso = (() => {
  // フランスパン　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#742b1c", J: "#9f4319", O: "#d2691c", T: "#ec9328",
    G: "#ffb442", I: "#ffcf75", F: "#fff5bb"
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
    const hit=pulse(t,1,7,9,15)-.4*pulse(t,11,16,17,23);
    const tail=pulse(t,5,11,13,19)-.4*pulse(t,15,20,21,27);
    const spring=x=>(x<32?hit:tail)*3*((x-32)/28)**2;
    // 外皮を長軸に沿ってふくらませ、両端は少し細く
    for(let i=1;i<=63;i++)for(let j=6;j<=58;j++){
      const y=j+spring(i);
      const u=((i-32)*.894-(y-32)*.447)/33.4;
      const v=((i-32)*.447+(y-32)*.894)/10.85;
      const r=(u**4+v*v);
      if(r>1)continue;
      const z=Math.sqrt(1-r),b=.64*z-.24*u-.53*v;
      let c=b<-.14?"H":b<.06?"J":b<.35?"O":b<.65?"T":b<.83?"G":"I";
      if(r>.88)c=v<0?"O":"H";
      dot(c,i,j);
    }
    // 焼き目から開く斜めの切れ込み
    for(const x of [15,25,35,45]){
      const y=32-(x-32)*.5-spring(x);
      curve("O",4,x-4,y-5,x+1,y-3,x+7,y+1);
      curve("I",4,x-5,y-6,x+1,y-4,x+6,y);
      curve("F",2,x-5,y-6,x,y-6,x+4,y-1);
      line("G",1,x+4,y+3,x+6,y+2);
    }
    line("T",2,7,46-spring(7),10,48-spring(10));
    line("I",1,48,17-spring(48),53,16-spring(53));
  }
  return function(frame = 0) {
    const t = frame % 44;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/44);
    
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
return baguette_iso;
},
function(){
const cookie_iso = (() => {
  // クッキー　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#361723", H: "#632826", J: "#934025", O: "#bf5f20",
    T: "#de8828", G: "#f8b042", I: "#ffce6b", F: "#ffecae"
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
    const amount=pulse(t,1,12,15,21)-.6*pulse(t,17,24,25,34)+.28*pulse(t,30,36,37,44);
    const x=32+Math.round(amount*1.5),y=29,tilt=.11-.1*amount;
    // 丸い縁は手前に厚みを残して傾ける
    disk("O","J",x,y,29.25,18.5,9,tilt);
    oval("O",x,y+6,29.35,18.7,tilt);
    oval("T",x,y+2,29.3,19.1,tilt);
    oval("G",x,y,28.6,18.45,tilt);
    oval("I",x-1,y-1,27.3,17.3,tilt);
    arc("F",2,x,y,26.9,17.2,3.3,4.96,tilt);
    arc("G",1,x,y,26,16.6,.12,2.34,tilt);
    for(const i of [-25,-22,-16,-9,-5,4,9,11,18,24]){
      const v=y+Math.sqrt(1-(i/29.4)**2)*18.4+tilt*i;
      line("J",1,x+i,v+6,x+i+1,v+5);
      dot("G",x+i,v+3);
    }
    // チップと生地のくぼみは同じ角度だけ転がる
    function point(u,v){
      const [dx,dy]=turn(0,0,-amount*.18,u,v);
      return [x+dx,y+dy*.64+dx*tilt-1];
    }
    for(const [u,v] of [[-12,-18],[16,-9],[-8,-7],[-2,-12],[20,7],[5,9],[2,20],[-20,1],[-14,6],[-6,15]]){
      const [m,n]=point(u,v);
      line("T",1,m,n,m+1,n);
      dot("F",m-1,n+1);
    }
    for(const [u,v,r] of [[-14,-9,3.9],[0,-18,2.6],[11,-11,3.4],[18,1,3.3],[9,12,3.15],[-4,0,4.8],[-17,7,2.55],[-9,16,3.75]]){
      const [m,n]=point(u,v);
      oval("G",m,n+1,r+1,r*.83,.16);
      oval("j",m,n,r+.15,r*.87,.16);
      ball("jHHHJ",m-.25,n-.7,r-.2,r*.87,.16);
      line("O",1,m-r*.57,n-1,m-1,n-2);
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
return cookie_iso;
},
function(){
const butter_iso = (() => {
  // バター　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", J: "#965923", O: "#dc872b", T: "#eca939",
    G: "#ffc04a", Y: "#ffea91", I: "#ffda6a", F: "#fff3b0"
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
    const press=pulse(t,3,12,14,22)-.38*pulse(t,18,23,24,31);
    const w=1+.043*press,h=1-.092*press;
    function pt(...p){
      return p.map((v,i)=>i%2?55+(v-55)*h:32+(v-32)*w);
    }
    // 左面と右面を丸い角でつなぐ
    poly("J",...pt(4,21,62,27,62,41,60,44,40,54,35,54,4,39,2,36,2,23));
    poly("T",...pt(3,22,61,27,61,41,58,44,39,53,35,53,4,38,3,35));
    poly("G",...pt(38,36,61,25,61,39,59,42,40,51,38,51));
    poly("I",...pt(4,23,37,36,37,52,34,51,6,37,4,35));
    poly("Y",...pt(5,24,35,38,35,50,32,49,6,36));
    line("F",2,...pt(6,26,6,34,9,36));
    line("Y",2,...pt(37,38,37,51));
    line("I",1,...pt(40,49,57,41));
    poly("F",...pt(2,22,4,19,23,10,29,10,60,25,62,27,61,29,40,39,35,39,5,25));
    poly("Y",...pt(4,21,24,11,29,11,58,25,59,27,39,37,34,37));
    line("W",2,...pt(5,20,23,11,27,11));
    for(let i=0;i<3;i++){
      const x=15+9*i,y=24+4.5*i;
      line("F",2,...pt(x,y-1,x+15,y-8.5));
      line("I",1,...pt(x,y+1,x+15,y-6.5));
    }
    line("F",1,...pt(40,40,60,30));
    line("F",1,...pt(36,40,36,49));
    if(t<30){
      const x=7+Math.round(t*.88),y=23+(x-7)*.5;
      line("W",2,...pt(x,y,x+6,y+3));
      dot("W",...pt(x+8,y+4));
    }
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
return butter_iso;
}
]);
