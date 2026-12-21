window.pixelBatch("1611-iso",[
function(){
const twig_iso = (() => {
  // 小枝　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    I: "#ffd588"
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
    const bow=pulse(t,4,15,16,25)-.42*pulse(t,23,29,31,38);
    const x=(u,v)=>u+Math.min(0,v-31)*.11*bow;
    // 小さな梢は別の角度でたわむ
    const p=turn(41,21,.21*bow,41,21,42,14,39,9,35,7);
    for(let j=0;j<8;j+=2)p[j]-=Math.round(bow);
    tube("HHJOT",p[0],p[1],2.8,p[2],p[3],2.45,p[4],p[5],1.8,p[6],p[7],.8);
    line("T",1,p[0]-1,p[1],p[2]-1,p[3],p[4]-1,p[5],p[6],p[7]);
    // 手前の節から二股に分かれる
    tube("HHJOT",27,34,5.2,x(23,21),21,4.35,x(16,12),12,3.3);
    oval("H",x(16,12),12,3.9,2.75,.25);
    oval("T",x(16,12)-.3,11,3.2,1.65,.25);
    line("I",1,x(14,11),10,x(16,11),11);
    tube("HHJJOT",8,53,6.4,19,43,5.95,29,34,5.2,x(43,21),21,4.24,x(59,12),12,3.45);
    line("H",1,10,54,15,50,20,46);
    line("T",2,6,49,13,43,17,40);
    line("O",1,11,50,18,44,24,40);
    line("O",2,27,34,x(40,21),21,x(57,11),11);
    line("T",1,31,29,x(41,19),19,x(55,11),11);
    line("T",1,24,30,x(21,20),20,x(17,15),15);
    line("J",2,x(56,10),10,x(60,14),14);
    ball("HJOI",26,33,3.35,2.7,.36);
    dot("H",26,33);
    line("J",1,9,46,16,40,19,39);
    line("H",1,29,36,32,35,39,28);
    line("T",1,21,38,24,36,27,35);
    line("J",1,x(23,24),24,x(21,20),20,x(20,16),16);
    line("J",1,x(43,21),21,x(49,18),18,x(52,18),18);
    line("I",1,x(42,19),19,x(46,17),17);
    line("H",1,17,43,20,43,21,45);
    // 斜めの折れ口と年輪
    oval("H",8,53,6,5.5,.43);
    oval("T",7,53,5,4.65,.43);
    oval("I",6,52,3.6,3.35,.43);
    arc("O",1,7,53,2.3,2.1,1.2,6.1,.43);
    dot("J",7,53);
  }
  return function(frame = 0) {
    const t = frame % 46;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/46);
    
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
return twig_iso;
},
function(){
const deadtree_iso = (() => {
  // 枯れ木　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", H: "#805033", J: "#b5794b", T: "#e4ad6c"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    // 風を受ける順に西、中央、東の梢を描く
    function fork(x,y,v,pts){
      for(const p of pts){
        const coords=[];
        for(let j=0;j<p.length;j+=3)coords.push(...turn(x,y,v,p[j],p[j+1]),p[j+2]);
        tube("DHHJT",...coords);
      }
    }
    fork(15,24,.14*Math.sin(a),[
      [13,25,2.8,12,15,2.1,7,8,1.38,6,5,.75],
      [12,16,1.65,16,11,1.25,15,8,.74],
      [14,24,1.65,6,19,1.3,3,12,.8]
    ]);
    fork(36,15,.17*Math.sin(a-.55),[
      [36,16,3.6,32,9,2.45,26,9,1.6,23,6,.65],
      [33,11,2.1,33,4,1.35,30,3,.6],
      [36,15,3.2,42,8,1.9,43,4,.8]
    ]);
    fork(48,27,.14*Math.sin(a-1.25),[
      [48,28,2.5,52,19,2.45,57,14,1.5,59,9,.9],
      [52,19,1.8,51,12,1.45,51,8,.85],
      [51,26,1.9,58,22,1.25,60,16,.8]
    ]);
    // ねじれた主幹と枝の股
    tube("DDHHJ",31,34,4.7,29,24,3.45,23,19,2.6,22,14,1.65);
    tube("DDHHJ",33,36,7.4,47,28,4.6,56,24,3.5,61,19,1.9);
    tube("DDHHJ",33,44,9.4,29,35,7.7,20,30,4.15,12,25,4.4,6,18,1.95);
    tube("DDHHJJ",30,44,8,33,34,6.5,35,22,4.55,38,13,3.7,43,6,1.7);
    line("D",1,17,24,24,28,29,34);
    line("J",1,23,17,27,22,28,26);
    line("J",2,8,19,14,25,19,28,26,32);
    line("J",1,40,32,49,28,56,23);
    line("T",1,29,35,34,24,36,14,40,9);
    line("H",1,31,34,35,26,37,17);
    // 前後に張った根
    tube("DDHHJ",34,44,8.8,42,50,5.8,51,51,3.5,57,54,1.2);
    tube("DDHHJ",30,41,7.3,24,49,5.45,15,53,3.35,8,53,1.8);
    tube("DHHJJ",32,40,6.8,33,51,6.1,29,57,3.9,23,60,1.3);
    line("J",2,27,39,23,48,18,51,11,52);
    line("T",1,29,38,27,44,25,46);
    line("J",2,39,46,43,50,50,52);
    line("H",2,36,42,36,51,32,56);
    line("T",1,31,47,31,52,28,56);
    oval("H",34,37,3.4,4.35,.24);
    oval("D",35,37,2.3,3.45,.24);
    line("J",1,37,35,37,40,34,42);
    line("H",1,24,48,26,47,30,40,29,37);
    line("D",1,41,49,45,52,51,53);
    line("T",1,16,27,21,30,24,30);
    line("H",1,9,22,12,26,16,29);
    line("D",1,28,54,26,56,23,56);
    line("H",1,50,29,53,26,57,24);
    line("T",1,39,33,42,31,44,31);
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
return deadtree_iso;
},
function(){
const ivy_iso = (() => {
  // ツタ　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", V: "#083836", N: "#007948", U: "#31b23b", L: "#a2ec46"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const sway=y=>Math.sin(a-y*.05),shift=y=>Math.round((y+23)*.075*sway(y));
    // つるを下る波と、先で内側に巻いたひげ
    const stem=[];
    for(let j=0;j<=26;j++){
      const y=3+1.73*j;
      stem.push(30+shift((y-32)/1.2)-2.9*Math.sin(j*.35),y);
    }
    for(let i=0;i<=43;i++){
      const v=3.43-i*.208,r=13.5-i*.28,y=50+r*Math.sin(v);
      stem.push(42+shift((y-32)/1.2)+r*Math.cos(v),y);
    }
    line("V",4,...stem);
    line("N",2,...stem);
    line("U",1,...stem.map((n,i)=>i%2?n:n-1));
    function leaf(x,y,side,size,phase){
      const v=side*.115*sway(phase),u=x+shift(phase);
      function pts(...p){
        return turn(u,y,v,...p.map((n,i)=>i%2?y+n*size:u+side*size*n));
      }
      line("V",3,...pts(-2,1,6,4));
      const e=pts(1,0,10,2,15,-3,16,3,24,5,20,10,26,21,15,17,10,21,7,14,1,15,3,8);
      poly("V",...e.map((n,i)=>i%2?n+2:n));
      poly("N",...e);
      poly("U",...pts(2,1,10,3,14,-2,15,4,22,5,18,10,23,18,12,10,5,7));
      poly("U",...pts(11,11,13,15,10,19,8,13,4,13,8,11));
      line("L",1,...pts(3,3,12,9,21,16));
      line("L",1,...pts(12,9,14,5,18,5));
      line("L",1,...pts(11,9,10,13,11,15));
    }
    leaf(29,8,1,1.09,-20);
    leaf(31,15,-1,1.01,-14);
    leaf(32,26,1,.84,-4);
    leaf(29,40,-1,.79,7);
  }
  return function(frame = 0) {
    const t = frame % 66;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/66);
    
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
return ivy_iso;
},
function(){
const sunflowerseed_iso = (() => {
  // ひまわりの種　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 77, ox = 5, oy = 4;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#402535", B: "#5f5157", S: "#99847a", A: "#bda995",
    C: "#ebd6b8", W: "#fffef6", F: "#fff2cf"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function draw(t,a) {
    const roll=pulse(t,4,18,20,37)-.27*pulse(t,35,40,41,47);
    // 種の丸い底から尖った端へ。稜線を境に殻の色を落とす
    for(let y=1;y<=63;y++)for(let x=-1;x<=66;x++){
      const dx=x-12-(57-y)*.082*roll,dy=58-y;
      const u=(dx*.65+dy*.76)/69,v=.76*dx-.65*dy;
      if(u<=0||u>1)continue;
      const r=55*Math.sqrt(u)*(1-u)**1.12+.46;
      if(Math.abs(v)>r) continue;
      const b=v/r,z=Math.sqrt(1-b*b);
      const light=.75*z-.36*b+.22*u;
      let c=shade("KDDDDBB",b,1-2*u,z);
      const angle=Math.asin(b)-.136*roll+.11*Math.sin(u*6);
      if(u>.067&&u<.953&&Math.abs(b)<.97){
        const band=(angle>-.97&&angle<-.66)||(angle>-.16&&angle<.13)||(angle>.67&&angle<.91);
        if(band&&u>.075+.05*Math.abs(angle)&&u<.952-.034*Math.abs(angle)){
          c=light<.13?"D":light<.43?"B":light<.62?"S":light<.82?"A":light<.98?"C":"F";
          if(u>.31&&u<.69&&(Math.abs(angle+.8)<.07||Math.abs(angle+.05)<.09))c="W";
          if(u>.84||u<.16)c=light>.58?"S":"B";
        }
        if(Math.abs(angle+.42)<.034&&u>.24&&u<.83)c="S";
        if(Math.abs(angle-.42)<.03&&u>.13&&u<.67)c="B";
      }
      if(b>.91||u<.057||u>.955)c="D";
      if(u<.12&&u>.086&&b<-.5)c="S";
      dot(c,x,y);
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
return sunflowerseed_iso;
},
function(){
const petal_iso = (() => {
  // 花びら　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fff5ed", m: "#ab1c50", r: "#ed3273", p: "#ff80a1",
    u: "#ffbed0"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const sway=Math.sin(a),dy=Math.round(2.2*(1-Math.cos(a))),fold=Math.round(3*pulse(t,6,13,15,22));
    function p(...pts){
      return turn(32,29,.2*sway,...pts).map((v,i)=>v+(i%2?dy:Math.round(1.5*sway)));
    }
    // 裏から見える厚みと、二つに割れた柔らかな縁
    const shape=p(8,56,12,46,12,39,8,26,9,19,14,12,22,7,29,4,37,4,42,7,44,11,44,17,
      51,14,56,16,58,20,58-fold,26,55-fold,32,48,39,37,44,25,48,12,56);
    for(let z=3;z>=0;z--)poly(z===3?"m":z?"r":"p",...shape.map((n,i)=>n+(i%2?z:z*.35)));
    poly("u",...p(11,26,11,20,15,13,23,8,32,5,39,6,42,11,43,19,52,16,56,18,56-fold,26,51-fold,30,
      42,36,32,39,37,32,24,40,15,46));
    poly("r",...p(8,56,12,46,12,34,15,40,15,45,20,39,17,45,25,40,21,46,33,42,25,48,12,56));
    line("m",2,...p(9,57,14,52,22,47,27,46));
    curve("p",2,...p(14,48,15,34,24,22));
    curve("p",1,...p(16,46,24,34,33,24));
    curve("p",1,...p(23,43,36,38,45,26));
    curve("W",3,...p(14,26,13,16,29,8,36,9));
    line("W",1,...p(16,27,19,22,26,16));
    line("W",2,...p(49,18,53,18,54,21));
    if(fold>0){
      poly("p",...p(43,28,57-fold,23,56-fold,27,49,31));
      line("u",fold+1,...p(44-fold,27,55-fold,24));
      line("W",1,...p(45-fold,26,54-fold,23));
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
return petal_iso;
},
function(){
const poppy_iso = (() => {
  // ポピー　12fps・62コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", W: "#fffefa", M: "#901630", E: "#db1025",
    R: "#ff3826", P: "#ff865a", G: "#ffbf24", Y: "#fff18b", V: "#124135",
    N: "#167341", U: "#43b746", L: "#b1ed58", s: "#ff975a", t: "#ffdaaf"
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
    const breeze=Math.sin(a),x=31+Math.round(3*breeze),open=Math.round(2*pulse(t,3,17,20,40));
    const stem=y=>30+3*Math.sin((59-y)*.115)+.09*(59-y)*breeze;
    for(let y=59;y>=24;y--){
      const u=stem(y);
      rect("V",u-2,y,5,1);rect("N",u-2,y,3,1);dot("U",u-1,y);
      if(y%8===0)line("V",1,u+1,y,u+3,y-2);
      if(y%7===0)line("N",1,u-1,y,u-4,y-1);
    }
    // 後ろの花弁は上がり、両脇は外へ開く
    function petal(u,v,edge,light,glint){
      const pts=p=>p.map((n,i)=>n+(i%2?v:u));
      poly("M",...pts(edge).map((n,i)=>i%2?n+3:n));
      poly("E",...pts(edge));
      poly("R",...pts(light));
      line("P",2,...pts(glint));
    }
    petal(x,15-open,[-21,5,-18,-4,-12,-9,-6,-10,-2,-9,6,-12,13,-11,19,-7,21,1,18,7,5,12,-7,11],
      [-18,1,-15,-5,-9,-8,-2,-7,7,-11,14,-9,17,-5,16,0,9,1,4,6,-2,7,-9,3],
      [-13,-5,-8,-7,-3,-6]);
    line("s",2,x+3,8-open,x+8,6-open,x+12,7-open);
    petal(x-13-open,23+open,[-13,-6,-8,-10,-2,-10,6,-7,9,-3,8,10,4,14,-6,11,-10,9,-14,3],
      [-12,1,-12,-5,-7,-9,-1,-9,5,-6,7,-1,1,1,5,4,-4,9,-9,5],
      [-10,-4,-7,-7,-3,-6]);
    rect("t",x-21-open,16+open,3,2);
    petal(x+14+open,20+open,[-11,3,-7,-5,0,-9,7,-8,12,-5,13,1,11,7,7,11,5,14,-6,17,-11,11],
      [-9,2,-5,-5,0,-8,7,-7,11,-4,11,1,8,6,4,11,2,8,-5,8,-4,3],
      [-2,-6,3,-7,7,-5,8,-3]);
    rect("t",x+15+open,13+open,3,1);
    // 花芯の周りの黒いおしべ
    const y=23+Math.round(open*.5);
    oval("D",x+1,y,10.4,6.8,-.15);
    for(let i=0;i<13;i++){
      const v=i*2*Math.PI/13,u=x+1+10*Math.cos(v),w=y+6.8*Math.sin(v)-1.7*Math.cos(v);
      line("K",2,x+1,y,u,w);
      oval("K",u,w-1,1.95,1.75);
      if(i%3===0)dot("G",u,w-2);
    }
    ball("VNUULY",x+1,y-2,6.2,5.35,-.15);
    rect("L",x-1,y-5,4,2);
    petal(x+1,y+10,[-17,-3,-14,-7,-10,-8,-6,-5,1,-4,9,-8,14,-8,18,-4,15,3,10,6,6,6,1,8,-7,8,-14,5],
      [-16,-3,-12,-6,-8,-5,-2,-3,4,-3,10,-7,15,-5,14,-2,11,2,6,2,0,5,-8,5,-14,2],
      [-13,0,-10,2,-6,3]);
    line("P",1,x+8,y+11,x+12,y+9);
  }
  return function(frame = 0) {
    const t = frame % 62;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/62);
    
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
return poppy_iso;
},
function(){
const violetflower_iso = (() => {
  // スミレ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", M: "#7a1536", G: "#ffb735", Y: "#ffe673",
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58", f: "#41165b",
    g: "#6324a2", h: "#924ae4", i: "#e497ff"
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
    const tiltHead=.18*Math.sin(a),lag=.12*Math.sin(a-1.1);
    tube("VVNU",30,58,2.45,31,47,2.95,36,34,2.9);
    const leaf=(...v)=>turn(28,54,lag,...v);
    poly("V",...leaf(30,58,15,56,7,52,3,48,5,41,10,37,16,38,19,41,21,36,26,36,30,43));
    poly("N",...leaf(29,56,17,53,8,50,5,45,7,41,13,39,18,43,22,38,26,39,28,44));
    poly("U",...leaf(26,52,14,49,8,45,8,41,13,40,19,45,23,40,26,43));
    line("L",1,...leaf(28,55,20,48,18,42));
    line("L",1,...leaf(21,49,16,46,12,46));
    line("L",1,...leaf(23,49,24,44));
    // 五枚の花弁を奥から順に重ねる
    function p(...v){return turn(35,34,tiltHead,...v).map((n,i)=>i%2?n:n+Math.round(5*tiltHead));}
    for(const [x,y,r,h,s] of [[26,13,11.7,10.3,.35],[44,12,11,10.5,-.42],[20,25,12,9,.19],[50,24,11,10,.45],[36,36,12.4,9.4,-.2]]){
      const [u,v]=p(x,y),k=s+tiltHead;
      oval("f",u-1,v+2,r+.64,h+.95,k);
      oval("g",u,v,r+.49,h+.45,k);
      oval("h",u-1,v-1,r-1,h-1,k);
      oval("i",u-3,v-3,r*.62,h*.54,k);
    }
    poly("i",...p(13,22,29,19,35,20,41,19,55,22,46,27,38,32,34,39,24,31));
    for(const [x,y,u,v] of [[25,13,31,21],[40,12,38,20],[15,22,30,24],[55,24,42,23],[26,38,32,29],[37,41,36,29],[45,36,40,29]]){
      line("g",2,...p(x,y,u,v));
      line("f",1,...p((x+u)/2,(y+v)/2,u,v));
    }
    line("g",1,...p(31,34,29,36,28,39));
    line("g",1,...p(40,32,43,35,43,37));
    poly("W",...p(20,23,31,22,28,17,35,21,39,16,39,21,49,22,41,25,43,30,36,28,32,32,32,26));
    const [x,y]=p(36,24);
    oval("M",x,y+1,5.5,3.65,-.22);
    ball("GGYYW",x,y-1,5.3,3.72,-.21);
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
return violetflower_iso;
},
function(){
const mint_iso = (() => {
  // ミント　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", Y: "#dcffaf", F: "#fff2cf", V: "#00382f", N: "#008054",
    U: "#27bb58", L: "#98e646"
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
    const spread=pulse(t,3,18,25,46),sway=Math.sin(a-.8);
    tube("VVNU",30,60,2.1,33,46,2.8,30,35,2.35,32,19,2);
    function leaf(x,y,side,len,height,angle,young=false){
      const point=(u,v)=>turn(x,y,angle,x+side*len*u,y+v*height-2.5*Math.sin(Math.PI*u));
      const edge=[],mid=[];
      for(let i=0;i<=12;i++){
        const u=i/12,h=Math.sin(Math.PI*u)**.78*(i%2?.73:1);
        edge.push(...point(u,-h));mid.push(...point(u,0));
      }
      const face=[...edge];
      for(let i=11;i>=0;i--){
        const u=i/12,h=Math.sin(Math.PI*u)**.77*(i%2?.74:1);
        edge.push(...point(u,h));
        face.push(...point(u,.18*h));
      }
      poly("V",...edge.map((n,i)=>i%2?n+2:n));
      poly("N",...edge);
      line("V",1,...edge);
      poly(young?"L":"U",...face);
      line(young?"Y":"L",1,...mid);
      for(const u of [.16,.39,.62]){
        for(const v of [-1,1]){
          const h=(1-u*.6)*v;
          line(young?"Y":"L",1,...point(u,0),...point(u+.15,h*.34),...point(u+.21,h*.86));
          line("U",1,...point(u+.1,.15*v),...point(u+.19,.05*v));
        }
      }
      line("F",1,...point(.13,0),...point(.36,0));
      if(!young){
        line("Y",1,...point(.24,0),...point(.38,-.38),...point(.41,-.59));
        line("Y",1,...point(.4,0),...point(.57,.25));
      }
    }
    // 最初に上の対が開き、下の対は遅れて動く
    leaf(31,28,-1,24,7.2,.97-.28*spread,true);
    leaf(31,28,1,30,8.6,-.96+.32*spread,true);
    leaf(30,38,-1,30,9,.48-.1*sway);
    leaf(31,36,1,30,9,-.4+.12*sway);
    leaf(32,48,-1,24,7.4,.18-.12*Math.sin(a-1.4));
    leaf(32,48,1,24,7.3,-.18+.13*sway);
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
return mint_iso;
},
function(){
const sugarcane_iso = (() => {
  // サトウキビ　12fps・62コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", H: "#783b28", J: "#a64e29", T: "#e5964e",
    Y: "#ffe673", I: "#ffda94", F: "#fff2cf", V: "#124135", N: "#407326",
    U: "#92ba28", L: "#b1ed58", m: "#7d3238", y: "#be6951"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const right=(...p)=>turn(41,20,.16*Math.sin(a),...p);
    const left=(...p)=>turn(27,31,-.13*Math.sin(a-1),...p);
    poly("V",...right(39,17,46,11,52,11,58,15,63,23,56,20,49,20,42,25));
    poly("U",...right(40,17,48,12,55,14,61,21,53,18,49,18,42,22));
    line("L",1,...right(45,15,51,14,57,17));
    poly("V",...left(33,34,23,23,15,17,9,16,3,19,12,22,19,29,23,36));
    poly("N",...left(32,34,21,23,11,17,5,19,14,22,23,32,27,35));
    poly("U",...left(31,33,21,22,11,17,5,19,15,21,23,28));
    line("L",2,...left(6,19,12,18,18,21,23,25));
    // 左下から伸びる茎の丸み、節を巻く赤紫色
    for(let y=55;y>=10;y--){
      const x=22+.427*(55-y);
      if(y===55)oval("V",x,y,10.75,5.4,.22);
      for(let i=-10;i<=10;i++){
        const h=5.4*Math.sqrt(1-(i/10.75)**2);
        const c=i<-9||i>6?"N":i<-6||i>0?"U":"L";
        rect(c,Math.round(x)+i,y-2+i*.22+h,1,3);
      }
      if(y===46||y===29||y===14){
        for(let j=3;j>=0;j--){
          oval(j===3?"H":j?"m":"y",x-j*.39,y+j,11.6,5.85,.22);
        }
        arc("T",2,x,y,10.8,5.15,1.63,3.22,.22);
        arc("I",1,x,y,10.6,4.9,1.85,2.51,.22);
      }
    }
    for(const [x,y,h] of [[33,18,6],[26,34,8],[20,50,5]]){
      line("Y",1,x,y,x-h*.42,y+h);
      line("N",1,x+12,y+4,x+12-h*.42,y+4+h);
    }
    // 淡い黄色の切断面
    oval("N",41,10,11,6.8,.32);
    oval("L",41,9,10.1,6.45,.32);
    oval("Y",41,9,8.65,5.5,.32);
    oval("F",41,8,7.45,4.6,.32);
    line("I",1,42,8,45,10);
    line("Y",1,38,7,38,9);
    const light=pulse(t,12,18,19,25);
    if(light>0)spark("W",36,6,Math.round(4*light));
  }
  return function(frame = 0) {
    const t = frame % 62;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/62);
    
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
return sugarcane_iso;
},
function(){
const horsetail_iso = (() => {
  // つくし　12fps・62コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", j: "#541f25", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588", F: "#fff1c0"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const angle=.17*Math.sin(a),nod=Math.round(1.4*Math.sin(2*a));
    const x=y=>30+angle*Math.max(0,50-y)**2/54;
    // 細い茎に二段の濃い袴
    tube("HHJOTI",30,57,5.1,x(49),49,5.75,x(35),35,5.45,x(23),23,5.9);
    for(const v of [54,39]){
      const u=x(v);
      const p=(...q)=>q.map((n,i)=>i%2?n+v:n+u);
      poly("j",...p(-6,4,-11,-6,-10,-8,-5,-5,-2,-2,2,-1,8,-7,11,-7,7,3,4,6,-2,6));
      poly("H",...p(-7,1,-10,-7,-4,-3,0,0,5,-3,9,-6,7,0,3,4,-3,4));
      poly("J",...p(-6,1,-8,-5,-2,-1,0,2,4,-1,6,-2,2,4,-2,4));
      line("T",1,...p(-8,-5,-5,-3,-2,1,-2,3));
      line("O",1,...p(1,2,4,-1,7,-3));
    }
    line("I",2,x(32)-2,32,x(36)-2,36);
    line("I",2,28,45,28,51);
    line("F",1,28,46,28,48);
    // 頭の傾きに合わせて、六角形の胞子の列を描く
    const p=(...q)=>turn(30,23,angle,...q).map((n,i)=>n+(i%2?nod:Math.round(angle*13)));
    const [u,v]=p(30,16);
    ball("jHHJOT",u,v,12.5,15.6,-angle);
    for(let j=0;j<5;j++){
      const count=[2,3,4,3,2][j];
      for(let i=0;i<count;i++){
        const x=(i-(count-1)/2)*6.25,y=(j-2)*5.45-.014*x*x;
        const cell=(...q)=>p(...q.map((n,k)=>k%2?n+16+y:n+30+x));
        const c=x>3?"O":j===4?"J":"T";
        poly(c,...cell(0,-3,3,-1,3,2,0,3,-3,2,-3,-1));
        line("H",1,...cell(-3,-1,-3,2,0,3,3,2,3,-1));
        line(x>3?"T":"I",2,...cell(-2,0,-1,-1,1,-1));
        if(x<0&&j<3)line("F",1,...cell(-2,-1,0,-1));
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 62;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/62);
    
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
return horsetail_iso;
}
]);
