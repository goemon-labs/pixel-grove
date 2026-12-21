window.pixelBatch("1691-iso",[
function(){
const battle_iso = (() => {
  // 戦闘　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5", A: "#accafa",
    C: "#def3ff", W: "#ffffff", M: "#871742", E: "#c31838", R: "#fa3447",
    P: "#ff8a79", H: "#773520", O: "#e67926", G: "#ffbf24", Y: "#fff18b",
    F: "#fff4d0", b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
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
    const pull=pulse(t,3,10,11,16),hit=pulse(t,15,17,18,24);
    const r=-Math.PI/4-.52*pull+.038*hit,reach=.96*(1-.15*pull);
    const cs=Math.cos(r)*reach,sn=Math.sin(r)*reach,shift=Math.round(hit*2-pull*14);
    for(const side of [1,-1]){
      // 刃の中心線と両側の面。手前の一本を後に重ねる
      function point(u,v,h=0){
        const dx=side*(u*cs-v*sn+shift);
        return [32+dx-h,31+u*sn+v*cs-dx*.125-h*.54];
      }
      function face(c,h,...q){
        const p=[];
        for(let i=0;i<q.length;i+=2)p.push(...point(q[i],q[i+1],h));
        poly(c,...p);
      }
      face("K",2,-20,-6,24,-6,35,0,24,6,-20,6);
      face("D",1,-20,-5,24,-6,35,0,24,6,-20,6);
      face("K",0,-19,-6,24,-6,35,0,25,6,-19,6);
      face("B",0,-20,-5,24,-5,34,0,24,5,-20,5);
      face("A",0,-19,-4,24,-4,33,0,24,3,-19,3);
      face("C",0,-19,-4,24,-4,33,0,-19,0);
      face("W",0,-18,-3,23,-3,31,0,-18,-1);
      face("S",0,-18,3,24,3,33,0,24,5,-18,5);
      line("C",1,...point(-17,0),...point(28,0));
      const guard=point(-19,0),pommel=point(-32,0);
      line("K",10,...point(-18,0),...pommel);
      line("M",8,...point(-18,0),...pommel);
      line("E",6,...point(-20,-.5),...pommel);
      line("R",4,...point(-21,-1),...point(-31,-1));
      line("P",2,...point(-22,-2),...point(-29,-2));
      oval("H",...pommel,5.22,5.12);
      ball("HOGYF",pommel[0]-.52,pommel[1]-.56,4.36,4.45);
      for(const [c,width,h] of [["K",7,1],["H",6,0],["O",4,0],["G",3,1]]){
        line(c,width,...point(-18,-10,h),...point(-20,-5,h),...point(-19,0,h),...point(-20,6,h),...point(-18,10,h));
      }
      line("Y",1,...point(-17,-10),...point(-19,-6),...point(-19,-3));
      oval("H",...guard,6.12,6.34);
      ball("HOGYY",guard[0]-.4,guard[1]-.45,5.37,5.23);
      oval("b",...guard,3.42,3.46);
      ball("bcdn",guard[0],guard[1]-.43,2.91,2.7);
      dot("W",guard[0]-1,guard[1]-2);
    }
    if(t>=16&&t<=23){
      const rad=Math.round(7+1.98*(t-16));
      for(const [u,v] of [[0,-1],[1,0],[0,1],[-1,0]]){
        const x=32+u*rad,y=31+v*rad-.125*u*rad;
        oval("O",x,y,Math.max(1.07,2.73*hit));
        spark("Y",x,y,Math.max(1,Math.round(hit*3.8)));
        dot("W",x,y);
      }
      if(t<20){
        oval("G",32,31,4.63*hit);
        spark("W",32,31,Math.round(hit*7));
      }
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
        const color = x===size ? "" : ink[i] || (t>=16 && t<=23 && (y-oy-31)**2+(x-ox-32)**2<555 && [i-1,i+1,i-size,i+size].every(n=>!ink[n] || "YOW".includes(ink[n]))) ? ink[i] :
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
return battle_iso;
},
function(){
const inventory_iso = (() => {
  // 持ち物　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", W: "#fffefa", j: "#541f25", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", G: "#ffbf55", Y: "#fff393",
    I: "#ffd588", F: "#fff1c0", a: "#1b2b61", b: "#1a54b2", c: "#198be8",
    d: "#55cdff", n: "#bdffff"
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
    const open=pulse(t,3,14,38,51),choice=pulse(t,14,23,26,34);
    const s=-.3,lid=14+Math.round(7*(1-open)),rise=Math.round(8*(1-open));
    // 奥側の起きるふたと留め革
    rim("H","D",4,38,4,lid+2,8,lid-2,43,lid-13,49,lid-10,49,34,19,45);
    line("T",2,6,lid+2,10,lid-1,43,lid-11,47,lid-9);
    line("G",1,10,lid-1,20,lid-4);
    line("O",2,8,lid+4,11,lid+1,42,lid-8,46,lid-6,46,26);
    panel("J",11,lid+4,33,13,s);
    panel("j",20,lid-7,12,10,s);
    panel("O",21,lid-7,10,8,s);
    panel("Y",21,lid-7,10,2,s);
    panel("H",23,lid-4,6,4,s);
    // 袋の口と両脇
    rim("H","D",3,32,7,27,43,16,58,22,62,29,60,46,55,51,21,62,6,55,2,49);
    poly("j",5,32,43,18,56,25,55,35,20,46,5,40);
    ball("jHJOT",55,38,6.94,12.24,-.22);
    ball("jHJOT",10,44,8.33,12.52,.24);
    line("G",3,3,39,14,44);
    line("H",1,6,50,10,54,16,55);
    line("G",2,56,31,61,33);
    // 二段三列のマスと移動する青枠
    const base=20+rise;
    panel("j",12,base,39,29-rise,s);
    panel("J",13,base,37,27-rise,s);
    panel("G",14,base,36,2,s);
    panel("Y",15,base,12,1,s);
    function cell(x,y,sel){
      panel(sel?"a":"H",x,y,11,12,s);
      panel(sel?"b":"O",x+1,y,10,10,s);
      panel(sel?"n":"I",x+2,y+1,8,8,s);
      panel(sel?"d":"F",x+2,y+(sel?5:1),8,sel?4:2,s);
      if(sel)panel("W",x+3,y+1,5,2,s);
    }
    for(let j=0;j<2;j++)for(let k=0;k<3;k++)cell(14+12*k,base+2+12*j-3.6*k,false);
    cell(14+Math.round(24*choice),base+2-Math.round(7.2*choice),true);
    // 手前の革と真鍮の金具
    rim("j","D",12,43,55,29,59,32,59,48,56,52,20,63,15,60);
    panel("H",16,43,41,17,s);
    panel("J",17,45,39,13,s);
    panel("O",18,46,36,10,s);
    line("T",1,19,46,53,36);
    line("T",1,19,54,21,56,53,46);
    line("H",2,13,43,55,31);
    line("H",2,14,44,15,56,19,60);
    line("T",1,16,46,16,53);
    for(const x of [21,52])ball("OGY",x,49+(x-21)*s,1.44);
    panel("j",30,40,13,11,s);
    panel("O",31,40,11,9,s);
    panel("G",32,41,10,6,s);
    panel("F",32,41,10,2,s);
    panel("H",34,44,6,3,s);
    line("I",2,36,41,36,44);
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
return inventory_iso;
},
function(){
const cooldown_iso = (() => {
  // 再使用待ち　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5", C: "#def3ff",
    W: "#ffffff", a: "#12286e", c: "#108cf1", d: "#40cdff", n: "#9af4ff",
    f: "#39207b", g: "#5420c5", h: "#764af4", i: "#ac8afd"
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
  function draw(t,a) {
    const time=(t+13)%54,fill=Math.min(1,time/42),s=-.241;
    // 側面の厚みと銀の面取り
    for(let k=8;k>=0;k--){
      const x=36-k,y=34-.5*k;
      oval(k===8?"D":k>5?"B":"S",x,y,26.62,28.04,s);
      arc("D",2,x,y,25.47,27.1,.62,2.61,s);
    }
    arc("C",3,30,31,25.1,27,3.48,5.28,s);
    arc("B",2,31,32,25.27,27.34,2.42,3.14,s);
    oval("B",36,34,26.73,28.53,s);
    oval("C",36,33,25.92,27.22,s);
    arc("W",4,36,33,24.07,25.5,3.27,4.83,s);
    arc("S",3,36,34,24.65,26.25,.05,2.54,s);
    arc("W",1,36,34,25.32,26.44,.23,1.15,s);
    oval("a",36,34,22.84,24.04,s);
    // 青紫のガラス面に沿って十二時から進む境界
    oval("f",36,34,21.2,22.72,s);
    oval("g",35,33,19.85,20.91,s);
    oval("h",35,32,18.91,19.86,s);
    oval("c",36,34,13.12,14.31,s);
    arc("d",3,36,34,11.93,12.47,3.06,6.28,s);
    arc("n",3,35,34,10.21,10.88,3.5,5.37,s);
    arc("i",3,36,34,17.71,18.94,3.24,4.82,s);
    arc("W",2,36,33,17.4,18.67,3.72,4.24,s);
    arc("a",1,36,34,22.07,23.38,0,Math.PI*2,s);
    line("C",1,18,33,20,29);
    for(let i=-21;i<=21;i++){
      for(let j=-24;j<=24;j++){
        const u=i/21.35,v=(j-s*i)/22.74;
        if(u*u+v*v>1)continue;
        if(u*u+v*v>.91)dot("f",36+i,34+j);
        const angle=(Math.atan2(u,-v)/(Math.PI*2)+1)%1;
        if(angle>=fill)dot(v<-.43?"B":"D",36+i,34+j);
      }
    }
    if(fill<1){
      const b=fill*2*Math.PI,x=20*Math.sin(b),y=-21.36*Math.cos(b)+s*x;
      line("i",2,36,34,36+x,34+y);
      line("W",1,36,34,36+x,34+y);
      dot("W",36,34);
      spark("W",36+x,34+y,2);
    }else{
      const flash=pulse(time,41,45,47,53);
      arc(flash>.6?"W":"n",flash>=.5?3:1,36,34,23.76,25.38,0,2*Math.PI,s);
    }
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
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
return cooldown_iso;
},
function(){
const poisonstatus_iso = (() => {
  // 毒状態　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", C: "#def3ff", W: "#ffffff", f: "#401364", g: "#672097",
    h: "#9a40d7", i: "#e48cff"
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
  function draw(t,a) {
    const beat=Math.sin(a),w=1-.04*beat,h=1+.06*beat;
    const tip=32-h*29,base=32+8*h;
    // しずくの外面。先端からふくらみへ反射をつなぐ
    for(let y=Math.round(tip);y<=base+21.1*h;y++){
      const f=Math.max(0,(y-tip)/(base-tip));
      const v=(y-base)/(21.35*h);
      const wide=Math.round(w*23.4)+.47;
      const r=f<1?1.63+(wide-1.63)*(f*f*(3-2*f)*.77+f*.23):wide*Math.sqrt(Math.max(0,1-v*v));
      const cx=32-5*(1-Math.min(1,f))**1.24;
      for(let x=Math.ceil(cx-r);x<=cx+r;x++){
        const u=(x-cx)/r,z=Math.sqrt(Math.max(0,1-u*u));
        const light=.58*z-.18*u-.24*Math.abs(v+.36)-.15*Math.max(v,0);
        dot(light<.1?"f":light<.29?"g":light<.51?"h":"i",x,y);
      }
    }
    const p=(...q)=>q.map((n,j)=>32+(n-32)*(j%2?h:w));
    curve("i",3,...p(25,16,21,21,14,26,14,35));
    line("W",2,...p(20,22,17,27,15,31));
    line("W",2,...p(14,35,14,37));
    curve("h",2,...p(34,16,40,22,45,27));
    curve("i",1,...p(35,18,39,22,43,25));
    arc("h",2,32,base,18.36*w,16.23*h,.35,1.29);
    for(let k=0;k<3;k++){
      const age=(t+k*8)%24,j=14-age;
      const x=32+(k===1?-1:1)*(17.3-Math.abs(j)*(j<0?1.22:.38)),y=32+j*1.21;
      oval("i",x,y,k?1.45:2.39);
      dot("W",x,y);
    }
    // 少し右を向いた浮き彫り
    const flash=t>=17&&t<24,light=flash?"W":"C",shadow=flash?"W":"i";
    oval("K",34,38,13.75,11.86,-.18);
    panel("K",25,42,19,12,-.18);
    oval("f",34,38,12.75,11.26,-.18);
    panel("f",26,43,17,10,-.18);
    oval(shadow,35,37,11.94,10.65,-.18);
    oval(light,36,37,11.12,9.67,-.18);
    oval("W",34,32,6.22,3.42,-.24);
    panel(light,28,43,16,8,-.18);
    for(const x of [32,38])rect("f",x,x===32?46:45,2,5);
    oval("f",31,39,3.72,3.47,-.19);
    oval("f",41,37,3.43,3.58,-.18);
    poly("g",36,40,34,44,39,43);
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
return poisonstatus_iso;
},
function(){
const zoomout_iso = (() => {
  // 縮小　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", A: "#accafa", C: "#def3ff",
    W: "#ffffff", a: "#12286e", b: "#1252ba", c: "#108cf1", d: "#40cdff",
    n: "#9af4ff"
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
    const press=pulse(t,5,10,15,22),scale=1-.25*pulse(t,8,18,23,35);
    const x=38-12*scale,y=37-12*scale,s=-.24;
    // エナメルの持ち手と銀の継ぎ目
    line("D",13,34,34,55,55);
    line("a",11,37,36,55,54);
    line("b",8,41,39,56,53);
    line("c",4,44,40,56,52);
    line("d",2,46,42,52,48);
    oval("D",55,55,5.8,4.66,-.59);
    oval("a",55,55,4.64,3.37,-.56);
    line("b",1,52,56,57,52);
    line("B",5,33,41,41,34);
    line("A",2,34,40,41,34);
    // グリップに近い支点へレンズが縮む
    const r=22.17*scale,h=22.48*scale;
    for(let j=5;j>=0;j--){
      oval(j===5?"D":j>=3?"B":"A",x-j,y-.5*j,r,h,s);
      arc("D",2,x-j,y-.5*j,r-1.82,h-1.81,.27,2.35,s);
    }
    arc("C",2,x-4,y-2,r-1.95,h-1.95,3.58,5.42,s);
    oval("B",x,y,r,h,s);
    oval("A",x-.66,y-.87,r-1.14,h-1.18,s);
    oval("C",x-1.23,y-1.51,r-1.85,h-2.03,s);
    arc("W",2,x,y,r-2.31,h-2.32,3.17,4.88,s);
    oval("a",x,y,r-3.07,h-3.32,s);
    oval("b",x,y+1,r-4,h-4,s);
    ball("bcccddnn",x,y,r-5,h-5,s);
    arc("d",2,x,y,r-6.8,h-6.7,.52,1.71,s);
    arc("W",3,x,y,r-8.2,h-8.1,3.58,4.4,s);
    oval("W",x-7*scale,y-7*scale,2.41*scale,1.83*scale,-.5);
    const dx=Math.round(12.69*scale),u=Math.round(x)-dx,v=Math.round(y+dx*.24+press*2);
    const thick=Math.round(scale*6);
    panel("a",u,v-2,dx*2+1,thick+2,s);
    panel("b",u,v-3,dx*2,thick-1,s);
    panel("c",u,v-3,dx*2,1,s);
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
return zoomout_iso;
},
function(){
const textcursor_iso = (() => {
  // 文字入力カーソル　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", W: "#ffffff", a: "#12286e", b: "#1252ba", c: "#108cf1",
    d: "#40cdff", n: "#9af4ff"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const step=pulse(t,8,13,24,31),x=27+Math.round(10*step);
    const s=-.25;
    // 軸の上下で分岐する二組のセリフ
    function cap(sign,k){
      const p=(...q)=>{
        const pts=[];
        for(let j=0;j<q.length;j+=2){
          const u=q[j],v=q[j+1];
          pts.push(x+u-k,Math.round(32+sign*(25-v)+s*u-.5*k));
        }
        return pts;
      };
      const edge=p(-16,0,-8,0,0,4,8,0,16,0,16,8,8,8,4,12,-4,12,-8,8,-16,8);
      poly(k===5?"a":k>1?"b":"a",...edge);
      if(k===2)line("c",1,...p(-16,0,-7,0,-1,4));
      if(k)return;
      rim("b","a",...edge);
      poly("c",...p(-14,2,-7,2,0,6,7,2,14,2,14,5,8,5,1,10,-2,9,-9,5,-14,5));
      line("n",1,...p(-14,2,-8,2,-4,4));
      line("d",1,...p(5,3,8,2,14,2));
      line("a",1,...p(-15,7,-8,7,-4,10));
    }
    for(let j=5;j>=0;j--){
      rect(j===5?"a":j>1?"b":"a",x-4-j,14-.5*j,9,36);
      cap(-1,j);
      cap(1,j);
    }
    panel("b",x-3,17,7,33,s);
    panel("c",x-3,17,3,33,s);
    rect("d",x-3,19,1,27);
    rect("W",x-3,20,1,5);
    line("d",2,x-2,47,x-7,52,x-13,54);
    line("n",1,x-10,53,x-14,54);
    line("c",1,x+6,52,x+14,50);
    // 明るい帯が上端から下端へ渡る
    for(let u=x-21;u<=x+16;u++){
      for(let v=1;v<64;v++){
        const row=(v-7-(u-x)*s)*.96;
        if(Math.abs(row-(t-1)*2)>=9)continue;
        const c=at(u,v);
        if(c==="a"||c==="b"||c==="c")dot(c==="a"?"c":c==="b"?"d":"n",u,v);
      }
    }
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
return textcursor_iso;
},
function(){
const erasertool_iso = (() => {
  // 描画を消す　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", W: "#ffffff", M: "#871742", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff", m: "#991647",
    r: "#da3973", p: "#ff84a9", u: "#ffced5"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const rub=pulse(t,4,22,25,43),back=pulse(t,23,30,36,43);
    const dx=Math.round(6*rub),lift=Math.round(5*back);
    const fresh=Math.max(0,Math.min(1,(t-32)/14));
    const start=t<=32?Math.round(30*(t<25?rub:1)):0;
    const end=t<=32?30:Math.round(30*fresh);
    for(let i=start;i<end;i++){
      const y=52+Math.round(.18*i);
      rect("a",4+i,y,1,4);
      dot("c",4+i,y+1);
      dot("b",4+i,y+2);
    }
    const p=(...q)=>q.map((v,i)=>v+(i%2?-lift:dx));
    // 桃色のゴム。手前の面の角を落とす
    rim("m","D",...p(3,35,18,22,38,33,38,44,24,54,20,55,4,47,3,44));
    poly("r",...p(4,37,21,45,21,53,5,45));
    poly("p",...p(5,38,18,44,18,47,6,41));
    line("M",1,...p(4,45,20,53,23,53));
    poly("r",...p(21,44,37,32,37,38,22,51));
    poly("p",...p(3,35,18,21,38,32,22,45));
    poly("u",...p(4,35,18,22,25,26,11,39));
    line("W",2,...p(6,35,16,26));
    line("r",1,...p(22,44,34,33));
    line("u",1,...p(4,36,22,45));
    // 奥の青いスリーブと縁の段差
    rim("a","D",...p(15,22,34,5,39,5,56,14,56,26,36,44,34,44,34,33));
    poly("b",...p(35,32,55,15,55,25,35,42));
    line("a",1,...p(39,35,53,23));
    line("c",1,...p(38,40,53,27));
    poly("c",...p(16,22,35,6,39,6,55,14,35,32));
    poly("d",...p(17,22,36,6,40,7,47,11,27,27));
    line("n",3,...p(22,22,38,9));
    line("W",2,...p(32,13,37,9));
    line("a",2,...p(16,23,35,33,35,42));
    line("b",1,...p(19,23,35,31));
    line("c",1,...p(35,31,54,15));
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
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
return erasertool_iso;
},
function(){
const filltool_iso = (() => {
  // 塗りつぶし　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5", A: "#accafa",
    C: "#def3ff", W: "#ffffff", Q: "#10446e", Z: "#008695", X: "#16d9b2",
    n: "#9af4ff"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const pour=pulse(t,3,13,20,31);
    const p=(...q)=>turn(26,32,.19*pour,...q);
    const angle=.64+.19*pour;
    const point=(x,y,u,v)=>[x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle)];
    function ring(c,x,y,r,h){
      const cs=Math.cos(angle),sn=Math.sin(angle);
      for(let i=-20;i<=20;i++)for(let j=-19;j<=19;j++){
        const u=(cs*i+sn*j)/r,v=(cs*j-sn*i)/h;
        if(u*u+v*v<=1)dot(c,x+i,y+j);
      }
    }
    const [x,y]=p(38,19),[u,v]=p(18,39);
    // 下部の縁から銀色の側板へ
    ring("D",u,v,18.86,7.48);
    for(let j=-18;j<=18;j++){
      const b=Math.sqrt(1-(j/18.74)**2);
      const col=j<-17?"B":j<-14?"S":j<-10?"A":j<-4?"C":j<2?"A":j<5?"W":j<11?"B":j<16?"S":"D";
      line(col,2,...point(u,v,j*.98,b*6.4-2),...point(x,y,1.16*j,b*7.82));
    }
    line("B",3,...p(5,31,4,36,9,44,20,51,26,52));
    line("A",1,...p(6,35,10,42,17,47,22,49));
    line("W",3,...p(10,35,18,26));
    // 楕円の口。塗料が手前の縁を越えて流れる
    ring("D",x,y,22.78,10.74);
    ring("C",x,y-1,21.86,9.38);
    ring("B",x,y-1,19.38,7.39);
    ring("D",x,y-1,17.48,5.63);
    poly("Q",...p(25,22,35,18,46,20,54,24,57,35,50,31,39,29,31,31,25,28));
    poly("Z",...p(26,21,36,18,48,20,55,26,56,33,50,29,39,27,30,30,25,27));
    poly("X",...p(26,21,35,17,45,19,53,24,55,30,49,26,37,24,30,28,25,26));
    line("n",3,...p(28,23,35,20,41,20));
    line("W",1,...p(31,21,37,19));
    line("S",1,...p(27,12,31,11,34,12));
    line("W",2,...p(34,8,42,13));
    // 固定した持ち手と留め金
    oval("D",24,37,5.67,5.82,-.14);
    ball("DBSAC",24,36,4.66,4.42,-.18);
    line("K",4,24,37,18,11,22,5,27,4,31,7);
    line("S",2,24,37,18,11,22,5,27,4,31,7);
    line("W",1,21,27,18,12,21,7);
    dot("C",25,36);
    function drop(x,y,w,h){
      if(w<.45||h<.4)return;
      poly("Q",x,y-h*1.48,x+w*.92,y-h*.12,x-w*.98,y);
      ball("QQZZXX",x,y,w,h*.83);
      poly("Z",x,y-h*1.26,x+.73*w,y,x-.77*w,y+.22*h);
      poly("X",x-.09*w,y-h*.94,x+.51*w,y,x-.6*w,y+.23*h);
      oval("X",x-.04*w,y+.06*h,.62*w,.46*h);
      oval("n",x-w*.36,y-h*.13,.27*w,.41*h,.25);
      dot("W",x-w*.34,y-h*.23);
    }
    if(t<24){
      const fall=Math.max(0,(t-10)/14);
      drop(56,43+Math.round(5*pour+8*fall**2),5.82,7.24);
    }else if(t<32){
      const splash=pulse(t,23,26,27,32),k=(32-t)/8;
      drop(55,62-3*k,5.82*(1+.5*splash),3.4*k);
    }else{
      const form=Math.min(1,Math.max(0,(t-35)/14));
      drop(56,33+10*form,5.82*form,7.24*form);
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
return filltool_iso;
},
function(){
const alignleft_iso = (() => {
  // 左揃え　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 7, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", W: "#ffffff", a: "#12286e", b: "#1252ba", c: "#108cf1",
    d: "#40cdff", n: "#9af4ff"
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
  function draw(t,a) {
    const first=pulse(t,3,14,18,23),second=pulse(t,7,16,21,28);
    const s=1/3;
    for(const [j,len,dx] of [[0,51,0],[1,30,Math.round(10*first)],[2,43,Math.round(6*second)],[3,27,0]]){
      const x=7+dx,y=6+14*j+Math.round(dx*s);
      const v=y+len*s;
      // 角を丸めた棒の底、端面、光の当たる上面
      line("a",9,x+2,y+1,x+len+2,v+1);
      line("b",8,x+1,y+1,x+len+1,v+1);
      line("b",8,x,y,x+len,v);
      line("c",7,x-1,y-1,x+len,v-1);
      line("d",3,x-1,y-3,x+len,v-3);
      line("n",3,x-1,y-3,x+Math.round(len*.26),y-3+Math.round(len*.26)*s);
      line("W",1,x-1,y-4,x+5,y-2);
      line("d",2,x+len-1,v-3,x+len+2,v-2);
      line("b",1,x+len+4,v,x+len+3,v+2,x+len+2,v+3);
      if(t>=28&&t<36&&Math.abs((t-28)*5-j*11)<7)
        line("W",2,x-1,y-1,x+6,y+1);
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
return alignleft_iso;
},
function(){
const pictureinpicture_iso = (() => {
  // ピクチャーインピクチャー　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5", A: "#accafa",
    C: "#def3ff", W: "#ffffff", Q: "#10446e", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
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
  function draw(t,a) {
    const scale=1-.34*pulse(t,3,20,29,44),lift=Math.round(3.62*pulse(t,29,34,35,42));
    const s=-1/3;
    const edge=x=>Math.round((x-8)*s);
    function slab(c,x,y,w,h,r){
      for(let i=0;i<w;i++){
        const u=Math.max(0,r-i,r-w+1+i);
        const pad=Math.round(r-Math.sqrt(Math.max(0,r*r-u*u)));
        rect(c,x+i,y+edge(x+i)-edge(x)+pad,1,h-2*pad);
      }
    }
    // 紺の画面。奥行きのある筐体と映り込み
    for(let j=6;j>=0;j--){
      slab(j>3?"D":"B",8-j,22-Math.round(j*.5),55,41,6);
      slab(j>3?"S":"A",8-j,22-Math.round(j*.5),55,8,3);
    }
    slab("D",8,22,55,41,5);
    slab("B",8,22,55,39,5);
    slab("S",9,22,53,38,5);
    slab("K",11,24,49,34,4);
    slab("C",12,21,45,1,0);
    slab("W",12,21,18,1,0);
    line("A",1,9,26,9,53);
    for(let i=0;i<45;i++)for(let j=0;j<30;j++){
      if(Math.min(i,44-i)+Math.min(j,29-j)<2)continue;
      const d=i+j;
      let c=d<8?"A":d<19?"S":d<33?"B":"a";
      if(d===5)c="C";
      if(d>=25&&d<=27&&i>5&&j>4)c="S";
      if(j>=26)c="Q";
      if(j===29)c="D";
      dot(c,13+i,26+edge(13+i)-edge(13)+j);
    }
    // 右下を固定して縮小する小窓
    const w=Math.round(36*scale),h=Math.round(27*scale);
    const x=60-w,y=43-h-Math.round(s*w)-lift;
    for(let k=4;k>0;k--)slab(k===4?"K":"B",x-k,y+edge(x-k)-edge(x)-k,w,h,4);
    slab("a",x,y,w,h,4);
    slab("b",x,y,w-1,h-2,3);
    slab("c",x+2,y, w-5,2,1);
    for(let i=2;i<w-3;i++)for(let j=2;j<h-4;j++){
      if(Math.min(i-2,w-4-i)+Math.min(j-2,h-5-j)<1)continue;
      const f=i/w+j/h;
      const c=f<.54?"n":f<1?"d":f<1.48?"c":"d";
      dot(c,x+i,y+edge(x+i)-edge(x)+j);
    }
    slab("W",x+4,y+1,Math.round(w*.23),1,0);
    const pt=(u,v,k)=>[x+u*w+k,y+v*h+s*u*w+k];
    for(const [k,c] of [[2,"a"],[1,"C"],[0,"W"]]){
      poly(c,...pt(.36,.2,k),...pt(.724,.46,k),...pt(.36,.722,k));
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
return pictureinpicture_iso;
}
]);
