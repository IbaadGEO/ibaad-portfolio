import {yearStats,shortDate} from '/wrapped/stats.js';

const SLIDE=5.4,COUNT=5,DURATION=SLIDE*COUNT,FPS=30;
const PREVIEW={landscape:[1280,720],portrait:[720,1280]},FULL={landscape:[1920,1080],portrait:[1080,1920]};
const MEDIABUNNY='https://cdn.jsdelivr.net/npm/mediabunny@1.66.5/+esm';
const $=id=>document.getElementById(id);
const canvas=$('film'),status=$('status'),scrub=$('scrub'),playBtn=$('play'),exportBtn=$('export');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>1-Math.pow(1-clamp(x),3);
const pop=x=>{x=clamp(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);};

const data=await (await fetch('/wrapped/data.json')).json();
const s=yearStats(data.days);
const plural=(n,w)=>`${n.toLocaleString('en-GB')} ${w}${n===1?'':'s'}`;
$('summary').textContent=`${data.year} on GitHub for @${data.user}: ${plural(s.total,'contribution')} on ${plural(s.active,'day')}. Longest streak ${plural(s.streak.length,'day')}. Busiest weekday ${s.bestWeekday}. Top languages ${data.languages.map(l=>`${l.name} ${l.share}%`).join(', ')}.`;

// Each slide: background shape, six-stop palette (dark to bright), accent and typeface.
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const SLIDES=[
  {pal:['#05060a','#121634','#33287a','#8a6cf0','#c8f03c','#f4ffd0'],accent:'#c8f03c',font:'Clash Display'},
  {pal:['#03080a','#06262b','#0c5458','#1c9e86','#7ee0b0','#eafff4'],accent:'#7ee0b0',font:'Cabinet Grotesk'},
  {pal:['#0a0503','#2b0e07','#6a2210','#c24e1c','#ff9a3c','#ffe7b8'],accent:'#ffb15c',font:'Instrument Serif'},
  {pal:['#07040a','#260a2b','#62125a','#c02a84','#ff6fb5','#ffe0f0'],accent:'#ff8cc6',font:'Clash Display'},
  {pal:['#020510','#071838','#11367f','#2d6ad8','#7fb4ff','#eaf3ff'],accent:'#9cc6ff',font:'Cabinet Grotesk'},
].map(x=>({...x,ramp:new Float32Array(x.pal.flatMap(hex))}));

// --- WebGL: one fragment shader draws every slide, with the words as a texture on top.
const gl=canvas.getContext('webgl',{preserveDrawingBuffer:true,antialias:false});
if(!gl){status.textContent='This browser has WebGL turned off, so the video cannot play.';throw new Error('no webgl');}
const FRAG=`precision highp float;
varying vec2 v;uniform vec2 res;uniform float time,fade,portrait;uniform int shape;uniform vec3 pal[6];uniform sampler2D txt,shd;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 ramp(float x){x=clamp(x,0.,1.)*5.;vec3 c=pal[0];for(int i=0;i<5;i++)c=mix(c,pal[i+1],clamp(x-float(i),0.,1.));return c;}
void main(){
  vec2 p=(v-.5)*res/min(res.x,res.y)*2.;
  float band=abs(v.y-.5)*2.,f;
  if(shape==0){float d=length(p*vec2(.55,1.));f=pow(.5+.5*sin(9.*log(d+.04)-time*1.8),5.)*(.12+.95*band*band)+.06;}
  else if(shape==1){f=(.5+.5*sin(p.x*2.2+time*.5+sin(p.y*2.6-time*.8)*1.2))*(.12+.75*band*band);}
  else if(shape==2){f=pow(.5+.5*sin(p.x*6.+sin(p.y*1.4+time*.7)*2.2),3.)*(.1+.9*band);}
  else if(shape==3){f=0.;for(int i=0;i<5;i++){float k=float(i);vec2 c=vec2(sin(time*.31+k*1.7)*1.5,cos(time*.23+k*2.3)*1.3);f+=.06/(.04+dot(p-c,p-c));}f=clamp(f,0.,1.)*(.3+.7*band);}
  else{vec2 c=portrait>.5?vec2(0.,-1.05):vec2(res.x/min(res.x,res.y)*.5,0.);vec2 q=(p-c)/.78;float r=length(q);
    if(r<1.){vec3 n=vec3(q,sqrt(1.-r*r));float lon=atan(n.x,n.z)+time*.35,lat=asin(n.y);
      float g=max(smoothstep(.92,1.,cos(lon*9.)),smoothstep(.92,1.,cos(lat*9.)));f=.25+.35*n.z+.4*g*n.z;}
    else f=.55*exp(-(r-1.)*5.)+.05*band;}
  vec3 col=ramp(f);
  col*=1.-.35*dot(v-.5,v-.5)*2.;
  col+=(hash(v*res+fract(time*7.)*91.)-.5)*.07;
  col*=1.-.78*texture2D(shd,v).a;
  vec4 t=texture2D(txt,v);col=mix(col,t.rgb,t.a);
  gl_FragColor=vec4(col*fade,1.);
}`;
const VERT='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const prog=gl.createProgram();
for(const [type,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
  gl.attachShader(prog,sh);
}
gl.linkProgram(prog);gl.useProgram(prog);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const U=Object.fromEntries(['res','time','fade','portrait','shape','pal','txt','shd'].map(n=>[n,gl.getUniformLocation(prog,n==='pal'?'pal[0]':n)]));
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
const textures=[0,1].map(unit=>{
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  for(const [k,val] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,val);
  return t;
});
gl.uniform1i(U.txt,0);gl.uniform1i(U.shd,1);

// --- 2D layers: words and charts, plus a blurred eighth-size copy used as their shadow.
const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
const shadow=document.createElement('canvas'),sctx=shadow.getContext('2d');
const canFilter='filter' in sctx;

const avatar=new Image();avatar.crossOrigin='anonymous';
const avatarReady=new Promise(r=>{avatar.onload=()=>r(true);avatar.onerror=()=>r(false);});
avatar.src=data.avatar+(data.avatar.includes('?')?'&':'?')+'s=460';
await Promise.all([avatarReady,document.fonts.ready,...['600 40px "Clash Display"','900 40px "Cabinet Grotesk"','700 40px "Cabinet Grotesk"','italic 40px "Instrument Serif"'].map(f=>document.fonts.load(f).catch(()=>{}))]);
const hasAvatar=avatar.complete&&avatar.naturalWidth>0;

let W,H,S,portrait;
function setSize([w,h]){canvas.width=layer.width=W=w;canvas.height=layer.height=H=h;shadow.width=Math.ceil(w/8);shadow.height=Math.ceil(h/8);S=Math.min(w,h)/1080;portrait=h>w;gl.viewport(0,0,w,h);}

const font=(weight,size,family)=>`${weight} ${Math.round(size*S)}px "${family}", Arial, sans-serif`;
function text(str,x,y,f,color='#f4f5ff',align='center'){ctx.font=f;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y);}
function fadeIn(local,at,dur=.6){ctx.globalAlpha=ease((local-at)/dur);}

// Odometer: each digit rolls as the one below it passes 9 → 0.
function ticker(value,total,x,y,size,family,weight,color){
  const digits=String(total).length;
  ctx.save();ctx.font=font(weight,size,family);ctx.fillStyle=color;ctx.textBaseline='middle';ctx.textAlign='center';
  const cw=ctx.measureText('0').width*1.02,h=size*S*1.05,left=x-cw*digits/2;
  ctx.beginPath();ctx.rect(left-cw,y-h/2,cw*(digits+2),h);ctx.clip();
  for(let k=0;k<digits;k++){
    const place=10**(digits-1-k),cur=Math.floor(value/place)%10;
    const below=value%place,roll=place===1?value%1:(below>=place-1?value%1:0);
    const cx=left+cw*(k+.5);
    if(value<place&&k<digits-1&&cur===0&&roll===0)continue;
    ctx.fillText(cur,cx,y-roll*h);ctx.fillText((cur+1)%10,cx,y+(1-roll)*h);
  }
  ctx.restore();
}

const year=data.year,first=new Date(Date.UTC(year,0,1)),offset=(first.getUTCDay()+6)%7;
const maxDay=Math.max(1,...data.days.map(d=>d.count)),maxWeekday=Math.max(1,...s.weekdays);
const lang=data.languages;

const draw=[
  // 0: hello
  (l,{accent,font:fam})=>{
    const r=(portrait?230:200)*S,cy=H/2,cx=W/2,p=pop((l-.2)/.9);
    fadeIn(l,.1);text(`@${data.user}`,cx,cy-r-95*S,font(600,portrait?84:70,fam));
    ctx.globalAlpha=1;ctx.save();ctx.translate(cx,cy);ctx.scale(p,p);
    ctx.beginPath();ctx.arc(0,0,r+8*S,0,Math.PI*2);ctx.fillStyle=accent;ctx.fill();
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
    if(hasAvatar)ctx.drawImage(avatar,-r,-r,2*r,2*r);else{ctx.fillStyle='#1a1d2e';ctx.fill();text(data.user[0].toUpperCase(),0,0,font(600,200,fam));}
    ctx.restore();
    fadeIn(l,.9);text(`${year} in code`,cx,cy+r+90*S,font(600,portrait?64:54,fam),accent);
  },
  // 1: the big number over the calendar grid
  (l,{accent,font:fam})=>{
    const cols=Math.ceil((offset+data.days.length)/7),gw=W*(portrait?.9:.78),cell=gw/cols,gh=cell*7;
    const gx=(W-gw)/2,gy=portrait?H*.62:H*.6;
    data.days.forEach((d,i)=>{
      const j=i+offset,c=Math.floor(j/7),row=j%7,k=pop((l-.2-1.8*i/data.days.length)/.35);
      if(k<=0)return;const sz=cell*.78*k;
      ctx.globalAlpha=1;ctx.fillStyle=d.count?accent:'#ffffff';ctx.globalAlpha=d.count?.35+.65*Math.sqrt(d.count/maxDay):.1;
      ctx.fillRect(gx+c*cell+(cell-sz)/2,gy+row*cell+(cell-sz)/2,sz,sz);
    });
    ctx.globalAlpha=1;
    ticker(s.total*ease((l-.3)/2.4),s.total,W/2,(portrait?H*.36:H*.3),portrait?300:250,fam,900,'#f4f5ff');
    fadeIn(l,.6);text(`contributions in ${year}`,W/2,portrait?H*.36+190*S:H*.3+160*S,font(700,portrait?52:44,fam),accent);
    fadeIn(l,2.4);
    const line=[`Longest streak ${plural(s.streak.length,'day')}`,`Best day ${s.bestDay.count} on ${shortDate(s.bestDay.date)}`,`Active on ${Math.round(s.share*100)}% of days`];
    if(portrait)line.forEach((t,i)=>text(t,W/2,gy+gh+(80+i*58)*S,font(700,42,fam)));
    else text(line.join('   ·   '),W/2,gy+gh+70*S,font(700,38,fam));
  },
  // 2: weekly rhythm
  (l,{accent,font:fam})=>{
    fadeIn(l,.1);text(`You're a ${s.bestWeekday} person`,W/2,portrait?H*.26:H*.22,font('italic',portrait?104:110,fam));
    const bw=(portrait?.095:.07)*W,gap=bw*.45,total=7*bw+6*gap,x0=(W-total)/2,base=portrait?H*.68:H*.7,maxH=portrait?H*.3:H*.36;
    s.weekdays.forEach((v,i)=>{
      const h=Math.max(6*S,maxH*(v/maxWeekday)*ease((l-.4-i*.12)/1.1)),x=x0+i*(bw+gap);
      ctx.globalAlpha=1;ctx.fillStyle=v===maxWeekday?accent:'#ffe7b8';ctx.globalAlpha=v===maxWeekday?1:.55;
      ctx.beginPath();ctx.roundRect(x,base-h,bw,h,[bw*.25,bw*.25,4*S,4*S]);ctx.fill();
      ctx.globalAlpha=ease((l-.4)/.6);text('MTWTFSS'[i],x+bw/2,base+44*S,font(700,34,'Cabinet Grotesk'));
    });
    fadeIn(l,2.2);
    const wk=s.bestWeek.start?`Best week from ${shortDate(s.bestWeek.start)} (${s.bestWeek.count})`:'';
    if(portrait){text(`Best month ${s.bestMonth.name}`,W/2,base+130*S,font(700,44,'Cabinet Grotesk'),accent);text(wk,W/2,base+190*S,font(700,44,'Cabinet Grotesk'));}
    else text(`Best month ${s.bestMonth.name}   ·   ${wk}`,W/2,base+115*S,font(700,40,'Cabinet Grotesk'));
  },
  // 3: the streak
  (l,{accent,font:fam})=>{
    const cy=portrait?H*.42:H*.44,k=pop((l-.2)/.8);
    ctx.save();ctx.translate(W/2,cy);ctx.scale(k,k);text(String(s.streak.length),0,0,font(700,portrait?520:470,fam));ctx.restore();
    fadeIn(l,.8);text(s.streak.length===1?'day in a row':'days in a row',W/2,cy+(portrait?300:270)*S,font(600,portrait?72:62,fam),accent);
    if(s.streak.start){fadeIn(l,1.3);text(`${shortDate(s.streak.start)} – ${shortDate(s.streak.end)}`,W/2,cy+(portrait?385:350)*S,font(700,44,'Cabinet Grotesk'));}
    if(data.split){fadeIn(l,2.2);text(`${plural(data.split.commits,'commit')}  ·  ${plural(data.split.prs,'pull request')}  ·  ${plural(data.split.reviews,'review')} this year`,W/2,portrait?H*.86:H*.9,font(700,portrait?36:36,'Cabinet Grotesk'),'#ffe0f0');}
  },
  // 4: languages and sign-off; text sits clear of the globe
  (l,{accent,font:fam})=>{
    const x=portrait?W/2:W*.09,align=portrait?'center':'left',top=portrait?H*.16:H*.24;
    fadeIn(l,.1);text(lang.length?`Mostly ${lang[0].name}`:'Code all year',x,top,font(800,portrait?92:96,fam),'#f4f5ff',align);
    const bw=portrait?W*.7:W*.36,bx=portrait?(W-bw)/2:x;
    lang.forEach((g,i)=>{
      const y=top+(150+i*112)*S,k=ease((l-.6-i*.25)/1);
      ctx.globalAlpha=ease((l-.5-i*.25)/.5);
      text(g.name,bx,y,font(700,42,fam),'#eaf3ff','left');text(`${g.share}%`,bx+bw,y,font(800,42,fam),accent,'right');
      ctx.fillStyle='#ffffff22';ctx.fillRect(bx,y+32*S,bw,10*S);ctx.fillStyle=g.color||accent;ctx.fillRect(bx,y+32*S,bw*g.share/100*k,10*S);
    });
    const after=top+(150+lang.length*112+40)*S;
    if(data.topRepo){fadeIn(l,1.8);text(`Most commits went to ${data.topRepo}`,x,after,font(700,40,fam),accent,align);}
    fadeIn(l,3);text(`See you in ${year+1}  ·  @${data.user}`,x,portrait?H*.6:H*.82,font(600,46,'Clash Display'),'#f4f5ff',align);
  },
];

// The player is a pure function of time: any moment can be drawn on demand.
function render(t){
  t=clamp(t,0,DURATION-1e-3);
  const i=Math.floor(t/SLIDE),l=t-i*SLIDE,slide=SLIDES[i];
  ctx.clearRect(0,0,W,H);ctx.globalAlpha=1;
  draw[i](l,slide);
  ctx.globalAlpha=1;
  sctx.clearRect(0,0,shadow.width,shadow.height);
  if(canFilter)sctx.filter=`blur(${Math.max(1,3*S)}px)`;
  for(let k=0;k<3;k++)sctx.drawImage(layer,0,0,shadow.width,shadow.height);
  // Story progress bar goes on top, without a shadow.
  const pad=34*S,gap=10*S,seg=(W-2*pad-gap*(COUNT-1))/COUNT;
  for(let k=0;k<COUNT;k++){
    ctx.fillStyle='#ffffff40';ctx.fillRect(pad+k*(seg+gap),pad,seg,6*S);
    ctx.fillStyle='#ffffff';ctx.fillRect(pad+k*(seg+gap),pad,seg*(k<i?1:k>i?0:l/SLIDE),6*S);
  }
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,layer);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,textures[1]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,shadow);
  gl.uniform2f(U.res,W,H);gl.uniform1f(U.time,t);gl.uniform1f(U.portrait,portrait?1:0);gl.uniform1i(U.shape,i);gl.uniform3fv(U.pal,slide.ramp);
  gl.uniform1f(U.fade,Math.min(clamp(l/.35),i===COUNT-1?clamp((SLIDE-l)/.8):clamp((SLIDE-l)/.35)));
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}

// --- Playback
let format=innerWidth<innerHeight?'portrait':'landscape',time=0,playing=false,last=0,busy=false;
function applyFormat(){
  setSize(PREVIEW[format]);$('frame').classList.toggle('portrait',format==='portrait');
  document.querySelectorAll('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.format===format)));
  render(time);
}
function setPlaying(on){playing=on;playBtn.firstChild.textContent=on?'Pause':'Play';playBtn.lastChild.textContent=on?'❚❚':'▶';if(on){last=performance.now();requestAnimationFrame(tick);}}
function tick(now){
  if(!playing||busy)return;
  time+=(now-last)/1000;last=now;
  if(time>=DURATION){time=DURATION-1e-3;render(time);scrub.value=time;setPlaying(false);time=0;return;}
  scrub.value=time;render(time);requestAnimationFrame(tick);
}
playBtn.onclick=()=>setPlaying(!playing);
scrub.oninput=()=>{time=Number(scrub.value);render(time);};
document.querySelectorAll('[data-format]').forEach(b=>b.onclick=()=>{if(!busy){format=b.dataset.format;applyFormat();}});

// --- Export: step time at 30fps and encode every frame, however long each takes.
exportBtn.onclick=async()=>{
  if(busy)return;busy=true;setPlaying(false);exportBtn.disabled=true;
  const [w,h]=FULL[format],name=`${data.user}-${year}-in-code-${format==='portrait'?'9x16':'16x9'}`;
  setSize([w,h]);
  try{
    status.textContent='Loading the encoder…';
    const mb=await import(MEDIABUNNY);
    if('VideoEncoder' in window&&await mb.canEncodeVideo('avc',{width:w,height:h})){
      const output=new mb.Output({format:new mb.Mp4OutputFormat(),target:new mb.BufferTarget()});
      const source=new mb.CanvasSource(canvas,{codec:'avc',bitrate:10e6});
      output.addVideoTrack(source,{frameRate:FPS});
      await output.start();
      const frames=Math.round(DURATION*FPS);
      for(let f=0;f<frames;f++){
        render(f/FPS);await source.add(f/FPS,1/FPS);
        if(f%15===0)status.textContent=`Rendering frame ${f} of ${frames}…`;
      }
      await output.finalize();
      save(new Blob([output.target.buffer],{type:'video/mp4'}),name+'.mp4');
    }else await recordRealTime(name);
    status.textContent='Done. The video is in your downloads.';
  }catch(e){console.error(e);status.textContent='The export failed in this browser. Try a recent Chrome, Edge or Safari.';}
  finally{busy=false;exportBtn.disabled=false;setSize(PREVIEW[format]);render(time);}
};
// Fallback where WebCodecs is missing: record the canvas in real time.
async function recordRealTime(name){
  const type=['video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  const rec=new MediaRecorder(canvas.captureStream(FPS),{mimeType:type,videoBitsPerSecond:12e6}),chunks=[];
  rec.ondataavailable=e=>chunks.push(e.data);
  const stopped=new Promise(r=>rec.onstop=r);
  rec.start();const start=performance.now();
  status.textContent='Recording in real time (27 seconds). Keep this tab open.';
  await new Promise(done=>{const step=()=>{const t=(performance.now()-start)/1000;render(t);if(t<DURATION)requestAnimationFrame(step);else done();};requestAnimationFrame(step);});
  rec.stop();await stopped;
  save(new Blob(chunks,{type}),name+(type.startsWith('video/mp4')?'.mp4':'.webm'));
}
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);}

applyFormat();
if(matchMedia('(prefers-reduced-motion: reduce)').matches){time=SLIDE+3;scrub.value=time;render(time);}
else setPlaying(true);
